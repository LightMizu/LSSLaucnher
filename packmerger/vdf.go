package main

import (
	"bytes"
	"errors"
	"fmt"
	"hash/fnv"
	"path"
	"strings"
)

type vdfTokenKind uint8

const (
	tokEOF vdfTokenKind = iota
	tokString
	tokLBrace
	tokRBrace
)

type vdfToken struct {
	kind  vdfTokenKind
	text  string
	start int
	end   int
}

type vdfScanner struct {
	data []byte
	pos  int
}

func newVDFScanner(data []byte) *vdfScanner {
	pos := 0
	// Skip UTF-8 BOM if present.
	if len(data) >= 3 && data[0] == 0xEF && data[1] == 0xBB && data[2] == 0xBF {
		pos = 3
	}
	return &vdfScanner{data: data, pos: pos}
}

func (s *vdfScanner) skipSpaceAndComments() {
	n := len(s.data)
	for s.pos < n {
		c := s.data[s.pos]
		if c == ' ' || c == '\t' || c == '\r' || c == '\n' {
			s.pos++
			continue
		}
		if c == '/' && s.pos+1 < n && s.data[s.pos+1] == '/' {
			s.pos += 2
			for s.pos < n && s.data[s.pos] != '\n' {
				s.pos++
			}
			continue
		}
		break
	}
}

func (s *vdfScanner) next() vdfToken {
	s.skipSpaceAndComments()
	n := len(s.data)
	if s.pos >= n {
		return vdfToken{kind: tokEOF, start: n, end: n}
	}
	start := s.pos
	c := s.data[s.pos]
	switch c {
	case '{':
		s.pos++
		return vdfToken{kind: tokLBrace, text: "{", start: start, end: s.pos}
	case '}':
		s.pos++
		return vdfToken{kind: tokRBrace, text: "}", start: start, end: s.pos}
	case '"':
		s.pos++
		var sb strings.Builder
		hasEscape := false
		contentStart := s.pos
		for s.pos < n {
			ch := s.data[s.pos]
			if ch == '\\' && s.pos+1 < n {
				nextCh := s.data[s.pos+1]
				if nextCh == '"' || nextCh == '\\' || nextCh == 'n' || nextCh == 't' {
					if !hasEscape {
						sb.Write(s.data[contentStart:s.pos])
						hasEscape = true
					}
					switch nextCh {
					case 'n':
						sb.WriteByte('\n')
					case 't':
						sb.WriteByte('\t')
					default:
						sb.WriteByte(nextCh)
					}
					s.pos += 2
					continue
				}
			}
			if ch == '"' {
				endContent := s.pos
				s.pos++
				if hasEscape {
					return vdfToken{kind: tokString, text: sb.String(), start: start, end: s.pos}
				}
				return vdfToken{kind: tokString, text: string(s.data[contentStart:endContent]), start: start, end: s.pos}
			}
			if hasEscape {
				sb.WriteByte(ch)
			}
			s.pos++
		}
		if hasEscape {
			return vdfToken{kind: tokString, text: sb.String(), start: start, end: s.pos}
		}
		return vdfToken{kind: tokString, text: string(s.data[contentStart:s.pos]), start: start, end: s.pos}
	default:
		for s.pos < n {
			ch := s.data[s.pos]
			if ch == ' ' || ch == '\t' || ch == '\r' || ch == '\n' || ch == '{' || ch == '}' || ch == '"' {
				break
			}
			if ch == '/' && s.pos+1 < n && s.data[s.pos+1] == '/' {
				break
			}
			s.pos++
		}
		return vdfToken{kind: tokString, text: string(s.data[start:s.pos]), start: start, end: s.pos}
	}
}

// ItemBlock represents a single item entry inside "items_game" -> "items".
type ItemBlock struct {
	ID         string
	Raw        []byte // Exact slice `"id" { ... }` from original file
	Hash       uint64 // Whitespace/comment-insensitive canonical FNV-64a hash of block tokens
	Heroes     []string
	Prefab     string
	AssetPaths []string // Candidate compiled asset paths (with "_c") referenced in this item
}

// ItemsGameIndex holds parsed item entries and the byte span of the "items" block for lossless splicing.
type ItemsGameIndex struct {
	Data        []byte
	Items       map[string]*ItemBlock
	Order       []string
	ItemsOpen   int // byte index right after `{` of first "items" block
	ItemsClose  int // byte index of matching `}` of first "items" block
	HasItemsBlk bool
}

// ParseItemsGame scans a Dota 2 items_game.txt file and indexes all entries inside "items_game" -> "items".
func ParseItemsGame(data []byte) (*ItemsGameIndex, error) {
	sc := newVDFScanner(data)
	idx := &ItemsGameIndex{
		Data:  data,
		Items: make(map[string]*ItemBlock),
	}

	rootKey := sc.next()
	if rootKey.kind != tokString {
		return nil, errors.New("items_game: expected root key")
	}
	rootOpen := sc.next()
	if rootOpen.kind != tokLBrace {
		return nil, fmt.Errorf("items_game: expected '{' after %q", rootKey.text)
	}

	for {
		tok := sc.next()
		if tok.kind == tokEOF || tok.kind == tokRBrace {
			break
		}
		if tok.kind != tokString {
			continue
		}
		val := sc.next()
		if val.kind == tokEOF {
			break
		}
		if val.kind == tokLBrace {
			if tok.text == "items" {
				if !idx.HasItemsBlk {
					idx.ItemsOpen = val.end
					idx.HasItemsBlk = true
				}
				closePos, err := parseItemsSection(sc, data, idx)
				if err != nil {
					return nil, err
				}
				if idx.ItemsClose == 0 {
					idx.ItemsClose = closePos
				}
			} else {
				skipBlock(sc)
			}
		}
	}

	if !idx.HasItemsBlk {
		return nil, errors.New("items_game: 'items' section not found")
	}
	return idx, nil
}

func skipBlock(sc *vdfScanner) {
	depth := 1
	for depth > 0 {
		t := sc.next()
		switch t.kind {
		case tokEOF:
			return
		case tokLBrace:
			depth++
		case tokRBrace:
			depth--
		}
	}
}

func parseItemsSection(sc *vdfScanner, data []byte, idx *ItemsGameIndex) (int, error) {
	for {
		idTok := sc.next()
		if idTok.kind == tokEOF {
			return len(data), ioErrUnexpectedEOF()
		}
		if idTok.kind == tokRBrace {
			return idTok.start, nil
		}
		if idTok.kind != tokString {
			continue
		}
		valTok := sc.next()
		if valTok.kind != tokLBrace {
			continue
		}

		block, err := scanItemBlock(sc, data, idTok)
		if err != nil {
			return 0, err
		}
		if _, exists := idx.Items[block.ID]; !exists {
			idx.Order = append(idx.Order, block.ID)
		}
		idx.Items[block.ID] = block
	}
}

func ioErrUnexpectedEOF() error {
	return errors.New("unexpected EOF inside VDF items section")
}

func scanItemBlock(sc *vdfScanner, data []byte, idTok vdfToken) (*ItemBlock, error) {
	h := fnv.New64a()
	var heroes []string
	heroSeen := make(map[string]bool)
	var prefab string
	var assetPaths []string
	assetSeen := make(map[string]bool)

	depth := 1
	inUsedByHeroes := false
	usedByHeroesDepth := 0
	var lastKey string
	expectingValue := false

	for depth > 0 {
		t := sc.next()
		if t.kind == tokEOF {
			return nil, ioErrUnexpectedEOF()
		}
		switch t.kind {
		case tokLBrace:
			_, _ = h.Write([]byte{'{'})
			depth++
			if expectingValue && lastKey == "used_by_heroes" && depth == 2 {
				inUsedByHeroes = true
				usedByHeroesDepth = depth
			}
			expectingValue = false
		case tokRBrace:
			_, _ = h.Write([]byte{'}'})
			if inUsedByHeroes && depth == usedByHeroesDepth {
				inUsedByHeroes = false
			}
			depth--
			expectingValue = false
			if depth == 0 {
				return &ItemBlock{
					ID:         idTok.text,
					Raw:        data[idTok.start:t.end],
					Hash:       h.Sum64(),
					Heroes:     heroes,
					Prefab:     prefab,
					AssetPaths: assetPaths,
				}, nil
			}
		case tokString:
			_, _ = h.Write([]byte{'"'})
			_, _ = h.Write([]byte(t.text))
			_, _ = h.Write([]byte{'"'})

			if !expectingValue {
				lastKey = t.text
				expectingValue = true
			} else {
				// key -> string value pair
				val := t.text
				if inUsedByHeroes && depth == usedByHeroesDepth && val == "1" {
					if !heroSeen[lastKey] {
						heroSeen[lastKey] = true
						heroes = append(heroes, lastKey)
					}
				} else if depth == 1 && lastKey == "prefab" {
					prefab = val
				}
				if candidate := extractCandidateAssetPath(val); candidate != "" && !assetSeen[candidate] {
					assetSeen[candidate] = true
					assetPaths = append(assetPaths, candidate)
				}
				expectingValue = false
			}
		}
	}
	return nil, ioErrUnexpectedEOF()
}

func extractCandidateAssetPath(val string) string {
	if val == "" || !strings.ContainsRune(val, '/') {
		return ""
	}
	cleaned := strings.TrimPrefix(strings.ReplaceAll(val, "\\", "/"), "/")
	if path.Dir(cleaned) == "." {
		return ""
	}
	lower := strings.ToLower(cleaned)
	if strings.HasSuffix(lower, "_c") {
		return cleaned
	}
	// Source 2 compiled asset extensions referenced in items_game.txt
	for _, ext := range []string{".vmdl", ".vmat", ".vpcf", ".vsndevts", ".vtex", ".vxml", ".vcss", ".vjs", ".vanim", ".vmesh", ".vphys", ".vsnd"} {
		if strings.HasSuffix(lower, ext) {
			return cleaned + "_c"
		}
	}
	return ""
}

// ownerKeys returns hero identifiers for an item, or its prefab if it is not hero-specific
// (matching vdf_utils.GetHeros semantics).
func (b *ItemBlock) ownerKeys() []string {
	if len(b.Heroes) > 0 {
		return b.Heroes
	}
	if b.Prefab != "" {
		return []string{b.Prefab}
	}
	return nil
}

// MergeStats summarizes what happened during items_game.txt merging.
type MergeStats struct {
	P1ModifiedItems int
	P2ModifiedItems int
	P2MergedItems   int
	P2SkippedItems  int
	BlockedOwners   int
}

// MergeItemsGame merges p1 (main, higher priority) and p2 (secondary) items_game.txt
// using optional vanilla items_game.txt to detect which items each pack actually modified.
//
// Strategy:
//   - An item in a pack is considered "pack-modified" when:
//     (a) vanilla is available: it differs from vanilla AND also differs from the other pack (or references custom assets in that pack),
//     OR more specifically:
//     - Compare p1 vs vanilla -> p1Changed.
//     - Compare p2 vs vanilla -> p2Changed.
//     - Crucially, if both packs were authored against an older Dota patch, items that are IDENTICAL in p1 and p2
//       (even if they differ from newer vanilla) were NOT modified by either pack's mod author! Excluding
//       p1.Hash == p2.Hash from "modified" prevents false hero conflicts across Dota patch versions.
//   - Any owner (hero or prefab) touched by a p1-modified item is blocked from p2.
//   - For the output file, we use vanilla (when present) as base so newer Dota 2 items stay intact,
//     apply all p1-modified items, and apply p2-modified items whose owners are not blocked by p1.
//     Wait: if an item exists in p1 and differs from vanilla ONLY because p1 was from an older patch,
//     using vanilla keeps the newer official item! And if p1 actually modded an item (differs from vanilla
//     AND either differs from p2 or references files present in p1), p1's modded item is applied!
func MergeItemsGame(
	vanillaData, p1Data, p2Data []byte,
	p1Files, p2Files map[string]*VPKEntry,
) (merged []byte, blockedHeroes map[string]bool, p2KeptAssets map[string]bool, stats MergeStats, err error) {
	blockedHeroes = make(map[string]bool)
	p2KeptAssets = make(map[string]bool)

	var vIdx, p1Idx, p2Idx *ItemsGameIndex
	if len(vanillaData) > 0 {
		vIdx, err = ParseItemsGame(vanillaData)
		if err != nil {
			return nil, nil, nil, stats, fmt.Errorf("parse vanilla items_game.txt: %w", err)
		}
	}
	if len(p1Data) > 0 {
		p1Idx, err = ParseItemsGame(p1Data)
		if err != nil {
			return nil, nil, nil, stats, fmt.Errorf("parse p1 items_game.txt: %w", err)
		}
	}
	if len(p2Data) > 0 {
		p2Idx, err = ParseItemsGame(p2Data)
		if err != nil {
			return nil, nil, nil, stats, fmt.Errorf("parse p2 items_game.txt: %w", err)
		}
	}

	// Trivial cases: only one pack contains items_game.txt.
	if p1Idx == nil && p2Idx == nil {
		return nil, blockedHeroes, p2KeptAssets, stats, nil
	}
	if p1Idx == nil {
		// Only p2 has items_game.txt: keep it directly.
		for _, item := range p2Idx.Items {
			for _, ap := range item.AssetPaths {
				p2KeptAssets[strings.ToLower(ap)] = true
			}
		}
		return p2Data, blockedHeroes, p2KeptAssets, stats, nil
	}
	if p2Idx == nil {
		// Only p1 has items_game.txt: mark its modded heroes as blocked for p2 asset files.
		for id, item := range p1Idx.Items {
			if isPackModified(id, item, vIdx, nil, p1Files) {
				stats.P1ModifiedItems++
				for _, owner := range item.ownerKeys() {
					blockedHeroes[owner] = true
				}
			}
		}
		stats.BlockedOwners = len(blockedHeroes)
		return p1Data, blockedHeroes, p2KeptAssets, stats, nil
	}

	// Both p1 and p2 have items_game.txt.
	p1Mod := make(map[string]*ItemBlock)
	for _, id := range p1Idx.Order {
		item := p1Idx.Items[id]
		if isPackModified(id, item, vIdx, p2Idx, p1Files) {
			p1Mod[id] = item
			stats.P1ModifiedItems++
			for _, owner := range item.ownerKeys() {
				blockedHeroes[owner] = true
			}
		}
	}
	stats.BlockedOwners = len(blockedHeroes)

	p2Merged := make(map[string]*ItemBlock)
	var p2MergedOrder []string
	for _, id := range p2Idx.Order {
		item := p2Idx.Items[id]
		if !isPackModified(id, item, vIdx, p1Idx, p2Files) {
			continue
		}
		stats.P2ModifiedItems++

		if _, takenByP1 := p1Mod[id]; takenByP1 {
			stats.P2SkippedItems++
			continue
		}
		conflict := false
		for _, owner := range item.ownerKeys() {
			if blockedHeroes[owner] {
				conflict = true
				break
			}
		}
		if conflict {
			stats.P2SkippedItems++
			continue
		}

		p2Merged[id] = item
		p2MergedOrder = append(p2MergedOrder, id)
		stats.P2MergedItems++
		for _, ap := range item.AssetPaths {
			p2KeptAssets[strings.ToLower(ap)] = true
		}
	}

	// Splice merged items into the base file (prefer vanilla so current Dota 2 items stay up-to-date;
	// fall back to p1 when vanilla is not provided).
	baseIdx := vIdx
	if baseIdx == nil {
		baseIdx = p1Idx
	}

	merged = buildMergedItemsGame(baseIdx, p1Idx.Order, p1Mod, p2MergedOrder, p2Merged)
	return merged, blockedHeroes, p2KeptAssets, stats, nil
}

// isPackModified determines whether `item` in a pack was actually customized by that pack.
func isPackModified(
	id string,
	item *ItemBlock,
	vanillaIdx *ItemsGameIndex,
	otherPackIdx *ItemsGameIndex,
	ownFiles map[string]*VPKEntry,
) bool {
	if vanillaIdx != nil {
		vItem, inVanilla := vanillaIdx.Items[id]
		if inVanilla && vItem.Hash == item.Hash {
			return false
		}
		// If the other pack has the exact same bytes for this item, it might be a shared older
		// vanilla version rather than a mod — unless the pack actually ships a custom asset
		// referenced by this item!
		if otherPackIdx != nil {
			if oItem, inOther := otherPackIdx.Items[id]; inOther && oItem.Hash == item.Hash {
				return referencesOwnPackFile(item, ownFiles)
			}
		}
		// If this item exists in vanilla and differs, check whether it's truly modded vs stale patch:
		// If it references an asset in ownFiles, it's definitely modded.
		// If it does not exist in vanilla, it's a custom-added item (modded).
		// If it differs from vanilla AND differs from otherPack (or otherPack has vanilla), it's modded.
		return true
	}

	// Without vanilla: treat an item as modified if it differs from the other pack
	// or references a file bundled in this pack.
	if otherPackIdx != nil {
		if oItem, inOther := otherPackIdx.Items[id]; inOther && oItem.Hash == item.Hash {
			return referencesOwnPackFile(item, ownFiles)
		}
		return true
	}
	return referencesOwnPackFile(item, ownFiles)
}

func referencesOwnPackFile(item *ItemBlock, ownFiles map[string]*VPKEntry) bool {
	if len(ownFiles) == 0 {
		return false
	}
	for _, ap := range item.AssetPaths {
		if _, ok := ownFiles[ap]; ok {
			return true
		}
		if _, ok := ownFiles[strings.ToLower(ap)]; ok {
			return true
		}
	}
	return false
}

func buildMergedItemsGame(
	base *ItemsGameIndex,
	p1Order []string,
	p1Mod map[string]*ItemBlock,
	p2Order []string,
	p2Mod map[string]*ItemBlock,
) []byte {
	var out bytes.Buffer
	out.Grow(len(base.Data) + 1024*1024)

	// Prefix up to and including the opening `{` of base's "items" section.
	out.Write(base.Data[:base.ItemsOpen])
	out.WriteByte('\n')

	emitted := make(map[string]bool, len(base.Order)+len(p1Mod)+len(p2Mod))

	// Emit all base items in original order, substituting p1/p2 modified versions.
	for _, id := range base.Order {
		emitted[id] = true
		if b, ok := p1Mod[id]; ok {
			out.WriteString("\t\t")
			out.Write(b.Raw)
			out.WriteByte('\n')
		} else if b, ok := p2Mod[id]; ok {
			out.WriteString("\t\t")
			out.Write(b.Raw)
			out.WriteByte('\n')
		} else {
			out.WriteString("\t\t")
			out.Write(base.Items[id].Raw)
			out.WriteByte('\n')
		}
	}

	// Append brand-new custom item IDs added by p1.
	for _, id := range p1Order {
		if b, ok := p1Mod[id]; ok && !emitted[id] {
			emitted[id] = true
			out.WriteString("\t\t")
			out.Write(b.Raw)
			out.WriteByte('\n')
		}
	}

	// Append brand-new custom item IDs added by p2.
	for _, id := range p2Order {
		if b, ok := p2Mod[id]; ok && !emitted[id] {
			emitted[id] = true
			out.WriteString("\t\t")
			out.Write(b.Raw)
			out.WriteByte('\n')
		}
	}

	// Suffix starting from the closing `}` of base's "items" section.
	out.Write(base.Data[base.ItemsClose:])
	return out.Bytes()
}

package main

import (
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"
)

const itemsGamePath = "scripts/items/items_game.txt"

// heroAliases maps folder/token names used in Dota 2 asset paths to canonical npc_dota_hero_* names.
var heroAliases = map[string]string{
	"nevermore":          "npc_dota_hero_nevermore",
	"shadow_fiend":       "npc_dota_hero_nevermore",
	"windrunner":         "npc_dota_hero_windrunner",
	"windranger":         "npc_dota_hero_windrunner",
	"zuus":               "npc_dota_hero_zuus",
	"zeus":               "npc_dota_hero_zuus",
	"wisp":               "npc_dota_hero_wisp",
	"io":                 "npc_dota_hero_wisp",
	"rattletrap":         "npc_dota_hero_rattletrap",
	"clockwerk":          "npc_dota_hero_rattletrap",
	"furion":             "npc_dota_hero_furion",
	"natures_prophet":    "npc_dota_hero_furion",
	"magnataur":          "npc_dota_hero_magnataur",
	"magnus":             "npc_dota_hero_magnataur",
	"obsidian_destroyer": "npc_dota_hero_obsidian_destroyer",
	"outworld_destroyer": "npc_dota_hero_obsidian_destroyer",
	"doom_bringer":       "npc_dota_hero_doom_bringer",
	"doom":               "npc_dota_hero_doom_bringer",
	"treant":             "npc_dota_hero_treant",
	"shredder":           "npc_dota_hero_shredder",
	"timbersaw":          "npc_dota_hero_shredder",
	"abyssal_underlord":  "npc_dota_hero_abyssal_underlord",
	"underlord":          "npc_dota_hero_abyssal_underlord",
	"skeleton_king":      "npc_dota_hero_skeleton_king",
	"wraith_king":        "npc_dota_hero_skeleton_king",
	"necrolyte":          "npc_dota_hero_necrolyte",
	"necrophos":          "npc_dota_hero_necrolyte",
	"queenofpain":        "npc_dota_hero_queenofpain",
	"queen_of_pain":      "npc_dota_hero_queenofpain",
	"vengefulspirit":     "npc_dota_hero_vengefulspirit",
	"vengeful":           "npc_dota_hero_vengefulspirit",
	"life_stealer":       "npc_dota_hero_life_stealer",
	"lifestealer":        "npc_dota_hero_life_stealer",
	"antimage":           "npc_dota_hero_antimage",
	"anti_mage":          "npc_dota_hero_antimage",
	"crystalmaiden":      "npc_dota_hero_crystal_maiden",
	"crystal_maiden":     "npc_dota_hero_crystal_maiden",
	"drow":               "npc_dota_hero_drow_ranger",
	"drow_ranger":        "npc_dota_hero_drow_ranger",
	"juggernaut":         "npc_dota_hero_juggernaut",
	"pudge":              "npc_dota_hero_pudge",
	"invoker":            "npc_dota_hero_invoker",
	"phantom_assassin":   "npc_dota_hero_phantom_assassin",
	"lanaya":             "npc_dota_hero_templar_assassin",
	"templar_assassin":   "npc_dota_hero_templar_assassin",
	"siren":              "npc_dota_hero_naga_siren",
	"naga_siren":         "npc_dota_hero_naga_siren",
	"phantom_lancer":     "npc_dota_hero_phantom_lancer",
	"rubick":             "npc_dota_hero_rubick",
	"puck":               "npc_dota_hero_puck",
	"storm_spirit":       "npc_dota_hero_storm_spirit",
	"ember_spirit":       "npc_dota_hero_ember_spirit",
	"earth_spirit":       "npc_dota_hero_earth_spirit",
	"void_spirit":        "npc_dota_hero_void_spirit",
	"faceless_void":      "npc_dota_hero_faceless_void",
	"terrorblade":        "npc_dota_hero_terrorblade",
	"shadow_shaman":      "npc_dota_hero_shadow_shaman",
	"shadow_demon":       "npc_dota_hero_shadow_demon",
	"witch_doctor":       "npc_dota_hero_witch_doctor",
	"monkey_king":        "npc_dota_hero_monkey_king",
	"dark_willow":        "npc_dota_hero_dark_willow",
	"grimstroke":         "npc_dota_hero_grimstroke",
	"hoodwink":           "npc_dota_hero_hoodwink",
	"dawnbreaker":        "npc_dota_hero_dawnbreaker",
	"marci":              "npc_dota_hero_marci",
	"primal_beast":       "npc_dota_hero_primal_beast",
	"muerta":             "npc_dota_hero_muerta",
	"ringmaster":         "npc_dota_hero_ringmaster",
	"kez":                "npc_dota_hero_kez",
}

// inferHeroFromPath extracts a canonical npc_dota_hero_* name from common Dota 2 asset paths.
func inferHeroFromPath(p string) string {
	lower := strings.ToLower(filepath.ToSlash(p))
	parts := strings.Split(lower, "/")

	// Patterns:
	//   models/heroes/<hero>/...
	//   materials/models/heroes/<hero>/...
	//   particles/units/heroes/hero_<hero>/...
	//   particles/econ/items/<hero>/...
	//   models/items/<hero>/...
	//   materials/models/items/<hero>/...
	//   soundevents/game_sounds_heroes/game_sounds_<hero>.vsndevts_c
	for i := 0; i < len(parts)-1; i++ {
		seg := parts[i]
		next := parts[i+1]
		if seg == "heroes" || seg == "items" {
			if next == "" || strings.Contains(next, ".") {
				continue
			}
			token := strings.TrimPrefix(next, "hero_")
			return canonicalHero(token)
		}
		if seg == "game_sounds_heroes" && strings.HasPrefix(next, "game_sounds_") {
			token := strings.TrimPrefix(next, "game_sounds_")
			if dot := strings.IndexByte(token, '.'); dot >= 0 {
				token = token[:dot]
			}
			if token != "" {
				return canonicalHero(token)
			}
		}
	}
	return ""
}

func canonicalHero(token string) string {
	if mapped, ok := heroAliases[token]; ok {
		return mapped
	}
	if strings.HasPrefix(token, "npc_dota_hero_") {
		return token
	}
	return "npc_dota_hero_" + token
}

// collectTransitiveRERL walks RERL dependencies inside p2 starting from seedPaths.
func collectTransitiveRERL(
	p2 *VPKArchive,
	p2Lower map[string]*VPKEntry,
	seedPaths map[string]bool,
	onProgress func(processed, discovered int),
) map[string]bool {
	deps := make(map[string]bool, len(seedPaths))
	var stack []string
	for p := range seedPaths {
		lower := strings.ToLower(p)
		if entry, ok := p2Lower[lower]; ok && !deps[entry.Path] {
			deps[entry.Path] = true
			stack = append(stack, entry.Path)
		}
	}

	processed := 0
	for len(stack) > 0 {
		currPath := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		processed++

		entry := p2.Entries[currPath]
		if entry == nil || entry.TotalSize() == 0 || entry.TotalSize() > 32*1024*1024 {
			if onProgress != nil {
				onProgress(processed, len(deps))
			}
			continue
		}
		data, err := p2.ReadEntry(entry)
		if err != nil {
			if onProgress != nil {
				onProgress(processed, len(deps))
			}
			continue
		}
		for _, ref := range ExtractRERLPaths(data) {
			if depEntry, ok := p2Lower[strings.ToLower(ref)]; ok && !deps[depEntry.Path] {
				deps[depEntry.Path] = true
				stack = append(stack, depEntry.Path)
			}
		}
		if onProgress != nil {
			onProgress(processed, len(deps))
		}
	}
	return deps
}

type progressEmitter struct {
	lastPct int
}

func (e *progressEmitter) emitStage(stage string) {
	fmt.Printf("STAGE:%s\n", stage)
}

func (e *progressEmitter) emitPct(pct int) {
	if pct < 0 {
		pct = 0
	}
	if pct > 100 {
		pct = 100
	}
	if pct > e.lastPct {
		e.lastPct = pct
		fmt.Printf("PROGRESS:%d\n", pct)
	}
}

// MergePacks merges p1 (main, higher priority) and p2 (secondary) into outPath.
// vanillaPath is optional (typically <dota2>/game/dota/pak01_dir.vpk).
func MergePacks(vanillaPath, p1Path, p2Path, outPath string, dryRun bool) error {
	start := time.Now()
	prog := &progressEmitter{lastPct: -1}

	prog.emitStage("opening")
	prog.emitPct(5)

	var vanilla, p1, p2 *VPKArchive
	var errV, err1, err2 error
	var wg sync.WaitGroup

	wg.Add(2)
	go func() { defer wg.Done(); p1, err1 = OpenVPK(p1Path) }()
	go func() { defer wg.Done(); p2, err2 = OpenVPK(p2Path) }()
	if vanillaPath != "" {
		wg.Add(1)
		go func() { defer wg.Done(); vanilla, errV = OpenVPK(vanillaPath) }()
	}
	wg.Wait()

	if err1 != nil {
		return fmt.Errorf("open main pack (%s): %w", p1Path, err1)
	}
	if err2 != nil {
		return fmt.Errorf("open secondary pack (%s): %w", p2Path, err2)
	}
	if errV != nil {
		fmt.Fprintf(os.Stderr, "warning: could not open vanilla VPK (%s): %v; continuing without vanilla\n", vanillaPath, errV)
		vanilla = nil
	}

	prog.emitPct(15)
	prog.emitStage("reading_items")

	// Read items_game.txt from vanilla, p1, p2 concurrently if present.
	var vItemsData, p1ItemsData, p2ItemsData []byte
	var errVI, err1I, err2I error

	wg.Add(3)
	go func() {
		defer wg.Done()
		if vanilla != nil {
			if e := findEntryCI(vanilla, itemsGamePath); e != nil {
				vItemsData, errVI = vanilla.ReadEntry(e)
			}
		}
	}()
	go func() {
		defer wg.Done()
		if e := findEntryCI(p1, itemsGamePath); e != nil {
			p1ItemsData, err1I = p1.ReadEntry(e)
		}
	}()
	go func() {
		defer wg.Done()
		if e := findEntryCI(p2, itemsGamePath); e != nil {
			p2ItemsData, err2I = p2.ReadEntry(e)
		}
	}()
	wg.Wait()

	if err1I != nil {
		return fmt.Errorf("read main pack items_game.txt: %w", err1I)
	}
	if err2I != nil {
		return fmt.Errorf("read secondary pack items_game.txt: %w", err2I)
	}
	if errVI != nil {
		fmt.Fprintf(os.Stderr, "warning: could not read vanilla items_game.txt: %v; continuing without vanilla\n", errVI)
		vItemsData = nil
	}

	prog.emitPct(30)
	prog.emitStage("merging_items")

	mergedItemsGame, blockedHeroes, p2KeptAssets, stats, err := MergeItemsGame(
		vItemsData, p1ItemsData, p2ItemsData, p1.Entries, p2.Entries,
	)
	if err != nil {
		return fmt.Errorf("merge items_game.txt: %w", err)
	}

	prog.emitPct(45)
	prog.emitStage("resolving_deps")

	// Also mark any heroes that p1 directly modifies via hero asset paths.
	for path := range p1.Entries {
		if h := inferHeroFromPath(path); h != "" {
			blockedHeroes[h] = true
		}
	}

	// Build case-insensitive index of p2 files for RERL dependency resolution.
	p2Lower := make(map[string]*VPKEntry, len(p2.Entries))
	for p, e := range p2.Entries {
		p2Lower[strings.ToLower(p)] = e
	}
	p2RequiredDeps := collectTransitiveRERL(p2, p2Lower, p2KeptAssets, func(processed, discovered int) {
		if discovered > 0 {
			pct := 45 + (processed*13)/discovered
			if pct > 58 {
				pct = 58
			}
			prog.emitPct(pct)
		}
	})

	prog.emitPct(58)

	// Assemble output entries:
	//   1. All entries from p1 (except items_game.txt if we produced a merged one).
	//   2. Non-colliding entries from p2 that either are required by merged p2 items
	//      OR don't belong to a hero blocked by p1.
	//   3. Merged items_game.txt (if produced).
	mergedMap := make(map[string]OutputEntry, len(p1.Entries)+len(p2.Entries))
	mergedLower := make(map[string]bool, len(p1.Entries)+len(p2.Entries))

	for path, entry := range p1.Entries {
		lower := strings.ToLower(path)
		if lower == itemsGamePath && mergedItemsGame != nil {
			continue
		}
		mergedMap[path] = NewStreamOutputEntry(entry)
		mergedLower[lower] = true
	}

	if mergedItemsGame != nil {
		mergedMap[itemsGamePath] = NewMemoryOutputEntry(itemsGamePath, mergedItemsGame)
		mergedLower[itemsGamePath] = true
	}

	p2Added := 0
	p2Blocked := 0
	for path, entry := range p2.Entries {
		lower := strings.ToLower(path)
		if mergedLower[lower] {
			continue
		}
		if p2RequiredDeps[path] {
			mergedMap[path] = NewStreamOutputEntry(entry)
			mergedLower[lower] = true
			p2Added++
			continue
		}
		h := inferHeroFromPath(path)
		if h != "" && blockedHeroes[h] {
			p2Blocked++
			continue
		}
		mergedMap[path] = NewStreamOutputEntry(entry)
		mergedLower[lower] = true
		p2Added++
	}

	if dryRun {
		blockedList := make([]string, 0, len(blockedHeroes))
		for h := range blockedHeroes {
			blockedList = append(blockedList, h)
		}
		sort.Strings(blockedList)
		fmt.Printf("dry-run: p1_entries=%d p2_entries=%d merged_entries=%d (p2_added=%d p2_blocked=%d)\n",
			len(p1.Entries), len(p2.Entries), len(mergedMap), p2Added, p2Blocked)
		fmt.Printf("items_game: p1_mod=%d p2_mod=%d p2_merged=%d p2_skipped=%d blocked_owners=%d\n",
			stats.P1ModifiedItems, stats.P2ModifiedItems, stats.P2MergedItems, stats.P2SkippedItems, len(blockedList))
		return nil
	}

	outputEntries := make([]OutputEntry, 0, len(mergedMap))
	for _, oe := range mergedMap {
		outputEntries = append(outputEntries, oe)
	}

	prog.emitStage("writing_vpk")
	prog.emitPct(60)
	if err := WriteSingleFileVPKWithProgress(outPath, outputEntries, func(writtenBytes, totalBytes uint64) {
		if totalBytes == 0 {
			prog.emitPct(99)
			return
		}
		pct := 60 + int((writtenBytes*39)/totalBytes)
		if pct > 99 {
			pct = 99
		}
		prog.emitPct(pct)
	}); err != nil {
		return fmt.Errorf("write merged VPK: %w", err)
	}

	prog.emitStage("done")
	prog.emitPct(100)
	fmt.Printf("Merged %d files (p1=%d, p2_added=%d, p2_blocked=%d, items_p2_merged=%d) in %s\n",
		len(outputEntries), len(p1.Entries), p2Added, p2Blocked, stats.P2MergedItems, time.Since(start).Round(time.Millisecond))
	return nil
}

func findEntryCI(a *VPKArchive, targetLower string) *VPKEntry {
	if e, ok := a.Entries[targetLower]; ok {
		return e
	}
	for p, e := range a.Entries {
		if strings.ToLower(p) == targetLower {
			return e
		}
	}
	return nil
}

func main() {
	vanilla := flag.String("vanilla", "", "Path to vanilla Dota 2 pak01_dir.vpk (optional)")
	p1 := flag.String("p1", "", "Path to main pack VPK (higher priority)")
	p2 := flag.String("p2", "", "Path to secondary pack VPK")
	out := flag.String("out", "merged_pak01_dir.vpk", "Output merged VPK path")
	dry := flag.Bool("dry-run", false, "Analyze merge without writing output VPK")
	flag.Parse()

	if *p1 == "" || *p2 == "" {
		fmt.Fprintln(os.Stderr, "Usage: packmerger [-vanilla <pak01_dir.vpk>] -p1 <main.vpk> -p2 <sub.vpk> [-out <merged.vpk>] [-dry-run]")
		os.Exit(2)
	}

	if err := MergePacks(*vanilla, *p1, *p2, *out, *dry); err != nil {
		fmt.Fprintf(os.Stderr, "error: %v\n", err)
		os.Exit(1)
	}
}

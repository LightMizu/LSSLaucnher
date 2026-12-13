package main

import (
	"encoding/binary"
	"path/filepath"
	"strings"
	"testing"
)

func buildTestVPK(t *testing.T, path string, files map[string][]byte) {
	t.Helper()
	entries := make([]OutputEntry, 0, len(files))
	for p, data := range files {
		entries = append(entries, NewMemoryOutputEntry(p, data))
	}
	if err := WriteSingleFileVPK(path, entries); err != nil {
		t.Fatalf("WriteSingleFileVPK(%s): %v", path, err)
	}
}

func TestVPKRoundTrip(t *testing.T) {
	dir := t.TempDir()
	vpkPath := filepath.Join(dir, "sample.vpk")
	want := map[string][]byte{
		"scripts/items/items_game.txt":           []byte(`"items_game" { "items" {} }`),
		"models/heroes/pudge/hook.vmdl_c":        []byte("fake-model-bytes"),
		"rootfile.txt":                           []byte("root-data"),
		"particles/econ/items/zuus/arcana.vpcf_c": []byte("particle-bytes"),
	}
	buildTestVPK(t, vpkPath, want)

	arc, err := OpenVPK(vpkPath)
	if err != nil {
		t.Fatalf("OpenVPK: %v", err)
	}
	if len(arc.Entries) != len(want) {
		t.Fatalf("entries = %d, want %d", len(arc.Entries), len(want))
	}
	for p, wantBytes := range want {
		e, ok := arc.Entries[p]
		if !ok {
			t.Fatalf("missing entry %q", p)
		}
		got, err := arc.ReadEntry(e)
		if err != nil {
			t.Fatalf("ReadEntry(%q): %v", p, err)
		}
		if string(got) != string(wantBytes) {
			t.Fatalf("entry %q = %q, want %q", p, string(got), string(wantBytes))
		}
	}
}

func TestMergePacksPriorityAndItemsGameMerge(t *testing.T) {
	dir := t.TempDir()

	vanillaItems := `"items_game"
{
	"items"
	{
		"1"
		{
			"name" "Vanilla Pudge Hook"
			"used_by_heroes"
			{
				"npc_dota_hero_pudge" "1"
			}
			"model_player" "models/heroes/pudge/vanilla.vmdl"
		}
		"2"
		{
			"name" "Vanilla Jugg Sword"
			"used_by_heroes"
			{
				"npc_dota_hero_juggernaut" "1"
			}
			"model_player" "models/heroes/juggernaut/vanilla.vmdl"
		}
		"3"
		{
			"name" "Unchanged Older Patch Item"
			"used_by_heroes"
			{
				"npc_dota_hero_juggernaut" "1"
			}
			"tag" "new_vanilla_tag"
		}
	}
}
`
	// p1 modifies Pudge (item 1) and keeps older-vanilla version of item 3.
	p1Items := `"items_game"{
	"items"
	{
		"1"
		{
			"name" "P1 Custom Pudge Hook"
			"used_by_heroes"
			{
				"npc_dota_hero_pudge" "1"
			}
			"model_player" "models/heroes/pudge/p1_hook.vmdl"
		}
		"2"
		{
			"name" "Vanilla Jugg Sword"
			"used_by_heroes"
			{
				"npc_dota_hero_juggernaut" "1"
			}
			"model_player" "models/heroes/juggernaut/vanilla.vmdl"
		}
		"3"
		{
			"name" "Unchanged Older Patch Item"
			"used_by_heroes"
			{
				"npc_dota_hero_juggernaut" "1"
			}
			"tag" "old_vanilla_tag"
		}
	}
}
`
	// p2 modifies BOTH Pudge (item 1 -> should lose to p1) and Juggernaut (item 2 -> should win and merge!).
	// p2 also has the same older-vanilla item 3 as p1, so item 3 must NOT falsely block Juggernaut!
	p2Items := `"items_game"{
	"items"
	{
		"1"
		{
			"name" "P2 Conflicting Pudge Hook"
			"used_by_heroes"
			{
				"npc_dota_hero_pudge" "1"
			}
			"model_player" "models/heroes/pudge/p2_hook.vmdl"
		}
		"2"
		{
			"name" "P2 Custom Jugg Sword"
			"used_by_heroes"
			{
				"npc_dota_hero_juggernaut" "1"
			}
			"model_player" "models/heroes/juggernaut/p2_sword.vmdl"
		}
		"3"
		{
			"name" "Unchanged Older Patch Item"
			"used_by_heroes"
			{
				"npc_dota_hero_juggernaut" "1"
			}
			"tag" "old_vanilla_tag"
		}
	}
}
`

	vanillaPath := filepath.Join(dir, "pak01_dir.vpk")
	p1Path := filepath.Join(dir, "p1.vpk")
	p2Path := filepath.Join(dir, "p2.vpk")
	outPath := filepath.Join(dir, "merged.vpk")

	buildTestVPK(t, vanillaPath, map[string][]byte{
		itemsGamePath: []byte(vanillaItems),
	})
	buildTestVPK(t, p1Path, map[string][]byte{
		itemsGamePath:                        []byte(p1Items),
		"models/heroes/pudge/p1_hook.vmdl_c": []byte("p1-hook"),
	})
	buildTestVPK(t, p2Path, map[string][]byte{
		itemsGamePath:                             []byte(p2Items),
		"models/heroes/pudge/p2_hook.vmdl_c":      []byte("p2-hook-blocked"),
		"models/heroes/juggernaut/p2_sword.vmdl_c": []byte("p2-sword"),
		"particles/global_effect.vpcf_c":          []byte("global-fx"),
	})

	if err := MergePacks(vanillaPath, p1Path, p2Path, outPath, false); err != nil {
		t.Fatalf("MergePacks: %v", err)
	}

	merged, err := OpenVPK(outPath)
	if err != nil {
		t.Fatalf("OpenVPK(merged): %v", err)
	}

	// Pudge from p1 kept, Pudge from p2 blocked, Juggernaut + global fx from p2 added.
	if _, ok := merged.Entries["models/heroes/pudge/p1_hook.vmdl_c"]; !ok {
		t.Fatalf("expected p1 pudge asset")
	}
	if _, ok := merged.Entries["models/heroes/pudge/p2_hook.vmdl_c"]; ok {
		t.Fatalf("expected p2 conflicting pudge asset to be blocked")
	}
	if _, ok := merged.Entries["models/heroes/juggernaut/p2_sword.vmdl_c"]; !ok {
		t.Fatalf("expected p2 juggernaut asset to be merged")
	}
	if _, ok := merged.Entries["particles/global_effect.vpcf_c"]; !ok {
		t.Fatalf("expected p2 global asset to be merged")
	}

	igEntry := merged.Entries[itemsGamePath]
	if igEntry == nil {
		t.Fatalf("missing merged items_game.txt")
	}
	igBytes, err := merged.ReadEntry(igEntry)
	if err != nil {
		t.Fatalf("ReadEntry(items_game.txt): %v", err)
	}
	igText := string(igBytes)
	if !strings.Contains(igText, "P1 Custom Pudge Hook") {
		t.Fatalf("merged items_game.txt missing p1 item")
	}
	if strings.Contains(igText, "P2 Conflicting Pudge Hook") {
		t.Fatalf("merged items_game.txt should not contain conflicting p2 item")
	}
	if !strings.Contains(igText, "P2 Custom Jugg Sword") {
		t.Fatalf("merged items_game.txt missing non-conflicting p2 item")
	}
	if !strings.Contains(igText, "new_vanilla_tag") {
		t.Fatalf("merged items_game.txt should preserve newer vanilla item")
	}
}

func TestExtractRERLPaths(t *testing.T) {
	// Build a minimal synthetic Source 2 resource file with one RERL block.
	payload := append([]byte("materials/custom/tex.vmat\x00models/custom/mesh.vmdl\x00"), 0)
	buf := make([]byte, 16+12+len(payload))
	binary.LittleEndian.PutUint32(buf[0:4], uint32(len(buf)))
	binary.LittleEndian.PutUint32(buf[8:12], 8) // BlockOffset relative to offset 8 -> table at 16
	binary.LittleEndian.PutUint32(buf[12:16], 1)
	copy(buf[16:20], []byte("RERL"))
	// relOffset from offsetFieldPos (20) to payloadStart (28) = 8
	binary.LittleEndian.PutUint32(buf[20:24], 8)
	binary.LittleEndian.PutUint32(buf[24:28], uint32(len(payload)))
	copy(buf[28:], payload)

	got := ExtractRERLPaths(buf)
	if len(got) != 2 || got[0] != "materials/custom/tex.vmat_c" || got[1] != "models/custom/mesh.vmdl_c" {
		t.Fatalf("ExtractRERLPaths = %v", got)
	}
}

func TestInferHeroFromPathUnit(t *testing.T) {
	cases := map[string]string{
		"models/heroes/nevermore/sf.vmdl_c":                              "npc_dota_hero_nevermore",
		"particles/units/heroes/hero_zuus/bolt.vpcf_c":                   "npc_dota_hero_zuus",
		"particles/econ/items/windrunner/arcana/bow.vpcf_c":              "npc_dota_hero_windrunner",
		"models/items/juggernaut/sword.vmdl_c":                           "npc_dota_hero_juggernaut",
		"soundevents/game_sounds_heroes/game_sounds_pudge.vsndevts_c":    "npc_dota_hero_pudge",
		"particles/generic_gameplay/xp_fountain_progress_ring.vpcf_c":    "",
		"scripts/items/items_game.txt":                                   "",
	}
	for p, want := range cases {
		if got := inferHeroFromPath(p); got != want {
			t.Errorf("inferHeroFromPath(%q) = %q, want %q", p, got, want)
		}
	}
}

func TestParseItemsGameHandlesCommentsEscapesAndBOM(t *testing.T) {
	raw := "\xef\xbb\xbf// header comment\n\"items_game\"{\n\t// inline\n\t\"items\"{\n\t\t\"10\"{\n\t\t\t\"name\" \"Hero's \\\"Blade\\\"\"\n\t\t\t\"used_by_heroes\"{\"npc_dota_hero_antimage\" \"1\"}\n\t\t\t\"model_player\" \"models/heroes/antimage/blade.vmdl\"\n\t\t}\n\t}\n}\n"
	idx, err := ParseItemsGame([]byte(raw))
	if err != nil {
		t.Fatalf("ParseItemsGame: %v", err)
	}
	item := idx.Items["10"]
	if item == nil {
		t.Fatalf("item 10 not parsed")
	}
	if len(item.Heroes) != 1 || item.Heroes[0] != "npc_dota_hero_antimage" {
		t.Fatalf("heroes = %v", item.Heroes)
	}
	if len(item.AssetPaths) != 1 || item.AssetPaths[0] != "models/heroes/antimage/blade.vmdl_c" {
		t.Fatalf("assetPaths = %v", item.AssetPaths)
	}
}

func TestMergePacksWithoutVanillaAndSingleItemsGame(t *testing.T) {
	dir := t.TempDir()
	p1Path := filepath.Join(dir, "p1.vpk")
	p2Path := filepath.Join(dir, "p2.vpk")
	outPath := filepath.Join(dir, "merged.vpk")

	// Only p2 has items_game.txt; p1 only overrides one texture file.
	buildTestVPK(t, p1Path, map[string][]byte{
		"materials/shared/ground.vmat_c": []byte("p1-ground"),
	})
	buildTestVPK(t, p2Path, map[string][]byte{
		itemsGamePath:                    []byte(`"items_game"{"items"{"5"{"prefab" "ward"}}}`),
		"materials/shared/ground.vmat_c": []byte("p2-ground"),
		"models/wards/custom.vmdl_c":     []byte("p2-ward"),
	})

	if err := MergePacks("", p1Path, p2Path, outPath, false); err != nil {
		t.Fatalf("MergePacks without vanilla: %v", err)
	}
	merged, err := OpenVPK(outPath)
	if err != nil {
		t.Fatalf("OpenVPK: %v", err)
	}
	ground, err := merged.ReadEntry(merged.Entries["materials/shared/ground.vmat_c"])
	if err != nil || string(ground) != "p1-ground" {
		t.Fatalf("expected p1 priority on colliding file, got %q err=%v", string(ground), err)
	}
	if _, ok := merged.Entries[itemsGamePath]; !ok {
		t.Fatalf("expected items_game.txt from p2")
	}
	if _, ok := merged.Entries["models/wards/custom.vmdl_c"]; !ok {
		t.Fatalf("expected non-colliding asset from p2")
	}
}

func TestWriteSingleFileVPKWithProgressReportsMonotonicBytes(t *testing.T) {
	dir := t.TempDir()
	outPath := filepath.Join(dir, "prog.vpk")
	chunkA := make([]byte, 2*1024*1024)
	chunkB := make([]byte, 2*1024*1024)
	for i := range chunkA {
		chunkA[i] = byte(i % 251)
		chunkB[i] = byte((i + 7) % 251)
	}
	entries := []OutputEntry{
		NewMemoryOutputEntry("models/a.vmdl_c", chunkA),
		NewMemoryOutputEntry("models/b.vmdl_c", chunkB),
	}

	var calls int
	var lastWritten uint64
	var seenTotal uint64
	err := WriteSingleFileVPKWithProgress(outPath, entries, func(written, total uint64) {
		calls++
		if written < lastWritten {
			t.Fatalf("progress went backwards: %d < %d", written, lastWritten)
		}
		lastWritten = written
		seenTotal = total
	})
	if err != nil {
		t.Fatalf("WriteSingleFileVPKWithProgress: %v", err)
	}
	wantTotal := uint64(len(chunkA) + len(chunkB))
	if calls < 2 {
		t.Fatalf("expected multiple progress updates, got %d", calls)
	}
	if seenTotal != wantTotal || lastWritten != wantTotal {
		t.Fatalf("final progress = (%d/%d), want (%d/%d)", lastWritten, seenTotal, wantTotal, wantTotal)
	}
}


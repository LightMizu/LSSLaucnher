package main

import (
	"crypto/md5"
	"encoding/binary"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

func buildCLIBinary(t *testing.T) string {
	t.Helper()
	binName := "packmerger"
	if runtime.GOOS == "windows" {
		binName += ".exe"
	}
	binPath := filepath.Join(t.TempDir(), binName)
	cmd := exec.Command("go", "build", "-o", binPath, ".")
	out, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("go build failed: %v\n%s", err, string(out))
	}
	return binPath
}

func TestPackMergerCLIE2E(t *testing.T) {
	binPath := buildCLIBinary(t)
	dir := t.TempDir()

	// 1. Missing required flags -> exit code 2.
	cmdMissing := exec.Command(binPath)
	if err := cmdMissing.Run(); err == nil {
		t.Fatalf("expected non-zero exit when flags are missing")
	} else if exitErr, ok := err.(*exec.ExitError); !ok || exitErr.ExitCode() != 2 {
		t.Fatalf("expected exit code 2, got %v", err)
	}

	// 2. Build realistic vanilla, p1, p2 VPKs.
	vanillaPath := filepath.Join(dir, "pak01_dir.vpk")
	p1Path := filepath.Join(dir, "p1.vpk")
	p2Path := filepath.Join(dir, "p2.vpk")
	outPath := filepath.Join(dir, "merged.vpk")

	buildTestVPK(t, vanillaPath, map[string][]byte{
		itemsGamePath: []byte(`"items_game" { "items" { "1" { "name" "V1" "used_by_heroes" { "npc_dota_hero_pudge" "1" } } "2" { "name" "V2" "used_by_heroes" { "npc_dota_hero_axe" "1" } } } }`),
	})
	buildTestVPK(t, p1Path, map[string][]byte{
		itemsGamePath:                     []byte(`"items_game" { "items" { "1" { "name" "P1_PUDGE" "used_by_heroes" { "npc_dota_hero_pudge" "1" } } "2" { "name" "V2" "used_by_heroes" { "npc_dota_hero_axe" "1" } } } }`),
		"models/heroes/pudge/hook.vmdl_c": []byte("p1-hook"),
	})
	buildTestVPK(t, p2Path, map[string][]byte{
		itemsGamePath:                       []byte(`"items_game" { "items" { "1" { "name" "P2_PUDGE" "used_by_heroes" { "npc_dota_hero_pudge" "1" } } "2" { "name" "P2_AXE" "used_by_heroes" { "npc_dota_hero_axe" "1" } } } }`),
		"models/heroes/pudge/hook2.vmdl_c":  []byte("p2-pudge-blocked"),
		"models/heroes/axe/immortal.vmdl_c": []byte("p2-axe-kept"),
	})

	// 3. Dry-run succeeds without creating output file.
	dryCmd := exec.Command(binPath, "-dry-run", "-vanilla", vanillaPath, "-p1", p1Path, "-p2", p2Path, "-out", outPath)
	dryOut, err := dryCmd.CombinedOutput()
	if err != nil {
		t.Fatalf("dry-run failed: %v\n%s", err, string(dryOut))
	}
	if !strings.Contains(string(dryOut), "dry-run:") {
		t.Fatalf("expected dry-run summary in output, got: %s", string(dryOut))
	}
	if _, err := os.Stat(outPath); !os.IsNotExist(err) {
		t.Fatalf("dry-run must not write output file")
	}

	// 4. Full merge via CLI produces valid VPK v2 with verified MD5 checksums.
	mergeCmd := exec.Command(binPath, "-vanilla", vanillaPath, "-p1", p1Path, "-p2", p2Path, "-out", outPath)
	mergeOut, err := mergeCmd.CombinedOutput()
	if err != nil {
		t.Fatalf("merge CLI failed: %v\n%s", err, string(mergeOut))
	}
	if !strings.Contains(string(mergeOut), "PROGRESS:100") {
		t.Fatalf("expected PROGRESS:100 in output, got: %s", string(mergeOut))
	}

	raw, err := os.ReadFile(outPath)
	if err != nil {
		t.Fatalf("read merged VPK: %v", err)
	}
	treeLen := binary.LittleEndian.Uint32(raw[8:12])
	fdataLen := binary.LittleEndian.Uint32(raw[12:16])
	othMD5Start := 28 + treeLen + fdataLen
	treeMD5 := md5.Sum(raw[28 : 28+treeLen])
	if string(treeMD5[:]) != string(raw[othMD5Start:othMD5Start+16]) {
		t.Fatalf("output VPK tree MD5 mismatch")
	}
	whole := md5.Sum(raw[:othMD5Start+32])
	if string(whole[:]) != string(raw[othMD5Start+32:othMD5Start+48]) {
		t.Fatalf("output VPK whole-file MD5 mismatch")
	}

	// 5. Corrupted input VPK -> exit code 1.
	badPath := filepath.Join(dir, "bad.vpk")
	if err := os.WriteFile(badPath, []byte("corrupt"), 0o644); err != nil {
		t.Fatal(err)
	}
	badCmd := exec.Command(binPath, "-p1", badPath, "-p2", p2Path, "-out", filepath.Join(dir, "bad_out.vpk"))
	if err := badCmd.Run(); err == nil {
		t.Fatalf("expected error on corrupt VPK")
	} else if exitErr, ok := err.(*exec.ExitError); !ok || exitErr.ExitCode() != 1 {
		t.Fatalf("expected exit code 1, got %v", err)
	}
}

package main

import (
	"bytes"
	"encoding/binary"
)

// ExtractRERLPaths parses a compiled Source 2 resource file (e.g. .vmdl_c, .vmat_c, .vpcf_c)
// and returns all referenced external resource paths (with "_c" suffix) from its RERL block.
func ExtractRERLPaths(data []byte) []string {
	if len(data) < 16 {
		return nil
	}
	blockOffset := binary.LittleEndian.Uint32(data[8:12])
	blockCount := binary.LittleEndian.Uint32(data[12:16])

	blockTablePos := uint64(8) + uint64(blockOffset)
	if blockCount == 0 || blockCount > 4096 {
		return nil
	}
	if blockTablePos+uint64(blockCount)*12 > uint64(len(data)) {
		return nil
	}

	var result []string
	seen := make(map[string]bool)

	for i := uint32(0); i < blockCount; i++ {
		entryPos := blockTablePos + uint64(i)*12
		if !bytes.Equal(data[entryPos:entryPos+4], []byte("RERL")) {
			continue
		}
		relOffset := binary.LittleEndian.Uint32(data[entryPos+4 : entryPos+8])
		blockSize := binary.LittleEndian.Uint32(data[entryPos+8 : entryPos+12])
		if blockSize == 0 {
			continue
		}
		payloadStart := entryPos + 4 + uint64(relOffset)
		payloadEnd := payloadStart + uint64(blockSize)
		if payloadEnd > uint64(len(data)) {
			continue
		}

		payload := data[payloadStart:payloadEnd]
		var buf []byte
		valid := true
		for _, b := range payload {
			if b == 0 {
				if valid && len(buf) > 1 && bytes.IndexByte(buf, '/') >= 0 {
					p := string(buf) + "_c"
					if !seen[p] {
						seen[p] = true
						result = append(result, p)
					}
				}
				buf = buf[:0]
				valid = true
			} else if b >= 33 && b < 127 && valid {
				buf = append(buf, b)
			} else {
				buf = buf[:0]
				valid = false
			}
		}
	}
	return result
}

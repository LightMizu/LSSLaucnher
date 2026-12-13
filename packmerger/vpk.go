package main

import (
	"bufio"
	"bytes"
	"crypto/md5"
	"encoding/binary"
	"errors"
	"fmt"
	"hash/crc32"
	"io"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

const (
	vpkSignature        uint32 = 0x55aa1234
	vpkDirArchiveIndex  uint16 = 0x7fff
	vpkEntryTerminator  uint16 = 0xffff
	vpkMaxFileDataBytes uint64 = 0xffffffff
)

// VPKEntry stores lightweight metadata for a single file inside a VPK archive.
// Payload bytes are streamed lazily from disk to keep memory usage low.
type VPKEntry struct {
	Path         string
	Ext          string
	Dir          string
	Name         string
	CRC          uint32
	ArchiveIndex uint16
	Offset       uint32
	Length       uint32
	Preload      []byte
	Source       *VPKArchive
}

// TotalSize returns the uncompressed byte length of the entry.
func (e *VPKEntry) TotalSize() uint64 {
	return uint64(len(e.Preload)) + uint64(e.Length)
}

// VPKArchive represents an opened VPK v1/v2 archive (single-file or multi-chunk _dir.vpk).
type VPKArchive struct {
	Path       string
	Version    uint32
	HeaderSize int64
	TreeSize   uint32
	Entries    map[string]*VPKEntry
}

// OpenVPK parses the VPK directory tree without loading entry payloads into memory.
func OpenVPK(path string) (*VPKArchive, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	var sig, ver, treeSize uint32
	if err := binary.Read(f, binary.LittleEndian, &sig); err != nil {
		return nil, fmt.Errorf("read VPK signature: %w", err)
	}
	if sig != vpkSignature {
		return nil, fmt.Errorf("unsupported VPK signature: 0x%08x", sig)
	}
	if err := binary.Read(f, binary.LittleEndian, &ver); err != nil {
		return nil, fmt.Errorf("read VPK version: %w", err)
	}
	if err := binary.Read(f, binary.LittleEndian, &treeSize); err != nil {
		return nil, fmt.Errorf("read VPK tree size: %w", err)
	}

	headerSize := int64(12)
	switch ver {
	case 1:
	case 2:
		var v2 [4]uint32
		if err := binary.Read(f, binary.LittleEndian, &v2); err != nil {
			return nil, fmt.Errorf("read VPK v2 header: %w", err)
		}
		headerSize = 28
	default:
		return nil, fmt.Errorf("unsupported VPK version: %d", ver)
	}

	tree := make([]byte, treeSize)
	if _, err := io.ReadFull(f, tree); err != nil {
		return nil, fmt.Errorf("read VPK directory tree: %w", err)
	}

	archive := &VPKArchive{
		Path:       path,
		Version:    ver,
		HeaderSize: headerSize,
		TreeSize:   treeSize,
		Entries:    make(map[string]*VPKEntry),
	}

	pos := 0
	readStr := func() (string, error) {
		if pos >= len(tree) {
			return "", io.ErrUnexpectedEOF
		}
		nul := bytes.IndexByte(tree[pos:], 0)
		if nul < 0 {
			return "", io.ErrUnexpectedEOF
		}
		s := string(tree[pos : pos+nul])
		pos += nul + 1
		return s, nil
	}

	for {
		ext, err := readStr()
		if err != nil {
			return nil, fmt.Errorf("parse VPK extension: %w", err)
		}
		if ext == "" {
			break
		}
		for {
			dir, err := readStr()
			if err != nil {
				return nil, fmt.Errorf("parse VPK directory: %w", err)
			}
			if dir == "" {
				break
			}
			for {
				name, err := readStr()
				if err != nil {
					return nil, fmt.Errorf("parse VPK filename: %w", err)
				}
				if name == "" {
					break
				}
				if pos+18 > len(tree) {
					return nil, io.ErrUnexpectedEOF
				}
				crc := binary.LittleEndian.Uint32(tree[pos : pos+4])
				preloadBytes := binary.LittleEndian.Uint16(tree[pos+4 : pos+6])
				archiveIndex := binary.LittleEndian.Uint16(tree[pos+6 : pos+8])
				entryOffset := binary.LittleEndian.Uint32(tree[pos+8 : pos+12])
				entryLength := binary.LittleEndian.Uint32(tree[pos+12 : pos+16])
				terminator := binary.LittleEndian.Uint16(tree[pos+16 : pos+18])
				pos += 18

				if terminator != vpkEntryTerminator {
					return nil, fmt.Errorf("malformed VPK entry terminator: 0x%04x", terminator)
				}
				if pos+int(preloadBytes) > len(tree) {
					return nil, io.ErrUnexpectedEOF
				}

				var preload []byte
				if preloadBytes > 0 {
					preload = make([]byte, preloadBytes)
					copy(preload, tree[pos:pos+int(preloadBytes)])
					pos += int(preloadBytes)
				}

				fullPath := formatVPKPath(dir, name, ext)
				archive.Entries[fullPath] = &VPKEntry{
					Path:         fullPath,
					Ext:          ext,
					Dir:          dir,
					Name:         name,
					CRC:          crc,
					ArchiveIndex: archiveIndex,
					Offset:       entryOffset,
					Length:       entryLength,
					Preload:      preload,
					Source:       archive,
				}
			}
		}
	}

	return archive, nil
}

func formatVPKPath(dir, name, ext string) string {
	var b strings.Builder
	if dir != "" && dir != " " {
		b.WriteString(strings.Trim(dir, "/"))
		b.WriteByte('/')
	}
	b.WriteString(name)
	if ext != "" && ext != " " {
		b.WriteByte('.')
		b.WriteString(ext)
	}
	return b.String()
}

func splitVPKPath(fullPath string) (ext, dir, name string) {
	cleaned := strings.TrimPrefix(filepath.ToSlash(fullPath), "/")
	lastSlash := strings.LastIndexByte(cleaned, '/')
	var base string
	if lastSlash < 0 {
		dir = " "
		base = cleaned
	} else {
		dir = cleaned[:lastSlash]
		base = cleaned[lastSlash+1:]
	}
	lastDot := strings.LastIndexByte(base, '.')
	if lastDot < 0 {
		ext = " "
		name = base
	} else {
		name = base[:lastDot]
		ext = base[lastDot+1:]
		if ext == "" {
			ext = " "
		}
	}
	return ext, dir, name
}

func (a *VPKArchive) chunkPath(archiveIndex uint16) string {
	if archiveIndex == vpkDirArchiveIndex {
		return a.Path
	}
	suffix := fmt.Sprintf("_%03d.vpk", archiveIndex)
	if strings.HasSuffix(a.Path, "_dir.vpk") {
		return strings.TrimSuffix(a.Path, "_dir.vpk") + suffix
	}
	return strings.TrimSuffix(a.Path, ".vpk") + suffix
}

// ReadEntry loads a single VPK entry's full payload into memory.
func (a *VPKArchive) ReadEntry(entry *VPKEntry) ([]byte, error) {
	if entry == nil {
		return nil, errors.New("nil VPK entry")
	}
	out := make([]byte, 0, entry.TotalSize())
	if len(entry.Preload) > 0 {
		out = append(out, entry.Preload...)
	}
	if entry.Length == 0 {
		return out, nil
	}

	chunkFile := a.chunkPath(entry.ArchiveIndex)
	f, err := os.Open(chunkFile)
	if err != nil {
		return nil, fmt.Errorf("open VPK chunk %s: %w", chunkFile, err)
	}
	defer f.Close()

	offset := int64(entry.Offset)
	if entry.ArchiveIndex == vpkDirArchiveIndex {
		offset += a.HeaderSize + int64(a.TreeSize)
	}
	if _, err := f.Seek(offset, io.SeekStart); err != nil {
		return nil, fmt.Errorf("seek VPK entry %s: %w", entry.Path, err)
	}

	buf := make([]byte, entry.Length)
	if _, err := io.ReadFull(f, buf); err != nil {
		return nil, fmt.Errorf("read VPK entry %s: %w", entry.Path, err)
	}
	out = append(out, buf...)
	return out, nil
}

// OutputEntry describes an entry to write into the merged VPK.
// Either Data is set (in-memory synthesized file) or FromEntry is set (streamed from disk).
type OutputEntry struct {
	Path      string
	Ext       string
	Dir       string
	Name      string
	CRC       uint32
	Size      uint32
	Data      []byte
	FromEntry *VPKEntry
}

// NewMemoryOutputEntry creates an OutputEntry backed by an in-memory byte slice.
func NewMemoryOutputEntry(fullPath string, data []byte) OutputEntry {
	ext, dir, name := splitVPKPath(fullPath)
	return OutputEntry{
		Path: fullPath,
		Ext:  ext,
		Dir:  dir,
		Name: name,
		CRC:  crc32.ChecksumIEEE(data),
		Size: uint32(len(data)),
		Data: data,
	}
}

// NewStreamOutputEntry creates an OutputEntry streamed from an existing VPKEntry.
func NewStreamOutputEntry(e *VPKEntry) OutputEntry {
	return OutputEntry{
		Path:      e.Path,
		Ext:       e.Ext,
		Dir:       e.Dir,
		Name:      e.Name,
		CRC:       e.CRC,
		Size:      uint32(e.TotalSize()),
		FromEntry: e,
	}
}

type fileHandleCache struct {
	files map[string]*os.File
}

func newFileHandleCache() *fileHandleCache {
	return &fileHandleCache{files: make(map[string]*os.File)}
}

func (c *fileHandleCache) get(path string) (*os.File, error) {
	if f, ok := c.files[path]; ok {
		return f, nil
	}
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	c.files[path] = f
	return f, nil
}

func (c *fileHandleCache) closeAll() {
	for _, f := range c.files {
		_ = f.Close()
	}
}

type progressTrackerWriter struct {
	w       io.Writer
	written uint64
	total   uint64
	onProg  func(writtenBytes, totalBytes uint64)
}

func (p *progressTrackerWriter) Write(b []byte) (int, error) {
	n, err := p.w.Write(b)
	if n > 0 {
		p.written += uint64(n)
		if p.onProg != nil {
			p.onProg(p.written, p.total)
		}
	}
	return n, err
}

// WriteSingleFileVPK streams all entries into a valid Valve VPK v2 archive atomically.
func WriteSingleFileVPK(outPath string, entries []OutputEntry) error {
	return WriteSingleFileVPKWithProgress(outPath, entries, nil)
}

// WriteSingleFileVPKWithProgress streams all entries into a valid Valve VPK v2 archive
// atomically, invoking onProgress as entry payload bytes are written.
func WriteSingleFileVPKWithProgress(
	outPath string,
	entries []OutputEntry,
	onProgress func(writtenBytes, totalBytes uint64),
) error {
	if len(entries) == 0 {
		return errors.New("cannot write empty VPK archive")
	}

	// Sort entries deterministically by (Ext, Dir, Name) to build a compact VPK tree.
	sort.Slice(entries, func(i, j int) bool {
		if entries[i].Ext != entries[j].Ext {
			return entries[i].Ext < entries[j].Ext
		}
		if entries[i].Dir != entries[j].Dir {
			return entries[i].Dir < entries[j].Dir
		}
		return entries[i].Name < entries[j].Name
	})

	// Compute offsets and verify total payload fits within uint32 VPK v2 limit.
	var totalData uint64
	offsets := make([]uint32, len(entries))
	for i := range entries {
		offsets[i] = uint32(totalData)
		totalData += uint64(entries[i].Size)
		if totalData > vpkMaxFileDataBytes {
			return fmt.Errorf("merged VPK exceeds 4 GiB VPK v2 single-file limit (%d bytes)", totalData)
		}
	}

	// Serialize directory tree into memory.
	var treeBuf bytes.Buffer
	i := 0
	for i < len(entries) {
		ext := entries[i].Ext
		treeBuf.WriteString(ext)
		treeBuf.WriteByte(0)

		for i < len(entries) && entries[i].Ext == ext {
			dir := entries[i].Dir
			treeBuf.WriteString(dir)
			treeBuf.WriteByte(0)

			for i < len(entries) && entries[i].Ext == ext && entries[i].Dir == dir {
				e := entries[i]
				treeBuf.WriteString(e.Name)
				treeBuf.WriteByte(0)

				var meta [18]byte
				binary.LittleEndian.PutUint32(meta[0:4], e.CRC)
				binary.LittleEndian.PutUint16(meta[4:6], 0) // PreloadBytes
				binary.LittleEndian.PutUint16(meta[6:8], vpkDirArchiveIndex)
				binary.LittleEndian.PutUint32(meta[8:12], offsets[i])
				binary.LittleEndian.PutUint32(meta[12:16], e.Size)
				binary.LittleEndian.PutUint16(meta[16:18], vpkEntryTerminator)
				treeBuf.Write(meta[:])
				i++
			}
			treeBuf.WriteByte(0) // end of filenames in dir
		}
		treeBuf.WriteByte(0) // end of dirs in ext
	}
	treeBuf.WriteByte(0) // end of extensions

	treeBytes := treeBuf.Bytes()

	// Build VPK v2 header (28 bytes).
	var header [28]byte
	binary.LittleEndian.PutUint32(header[0:4], vpkSignature)
	binary.LittleEndian.PutUint32(header[4:8], 2) // version 2
	binary.LittleEndian.PutUint32(header[8:12], uint32(len(treeBytes)))
	binary.LittleEndian.PutUint32(header[12:16], uint32(totalData))
	binary.LittleEndian.PutUint32(header[16:20], 0)  // ArchiveMD5SectionSize
	binary.LittleEndian.PutUint32(header[20:24], 48) // OtherMD5SectionSize (3 * 16)
	binary.LittleEndian.PutUint32(header[24:28], 0)  // SignatureSectionSize

	// Write to a sibling temp file first, then atomically rename.
	outDir := filepath.Dir(outPath)
	if err := os.MkdirAll(outDir, 0o755); err != nil {
		return fmt.Errorf("create output directory: %w", err)
	}
	tmpFile, err := os.CreateTemp(outDir, ".packmerger-*.tmp")
	if err != nil {
		return fmt.Errorf("create temp output file: %w", err)
	}
	tmpPath := tmpFile.Name()
	success := false
	defer func() {
		if !success {
			_ = tmpFile.Close()
			_ = os.Remove(tmpPath)
		}
	}()

	bw := bufio.NewWriterSize(tmpFile, 4*1024*1024)
	wholeHash := md5.New()
	mw := io.MultiWriter(bw, wholeHash)

	if _, err := mw.Write(header[:]); err != nil {
		return err
	}
	if _, err := mw.Write(treeBytes); err != nil {
		return err
	}

	handles := newFileHandleCache()
	defer handles.closeAll()

	var payloadWriter io.Writer = mw
	if onProgress != nil {
		payloadWriter = &progressTrackerWriter{
			w:      mw,
			total:  totalData,
			onProg: onProgress,
		}
	}

	copyBuf := make([]byte, 1024*1024)
	for idx := range entries {
		e := &entries[idx]
		if e.Data != nil {
			if _, err := payloadWriter.Write(e.Data); err != nil {
				return fmt.Errorf("write entry %s: %w", e.Path, err)
			}
			continue
		}
		src := e.FromEntry
		if src == nil || src.Source == nil {
			return fmt.Errorf("entry %s has no data source", e.Path)
		}
		if len(src.Preload) > 0 {
			if _, err := payloadWriter.Write(src.Preload); err != nil {
				return fmt.Errorf("write preload %s: %w", e.Path, err)
			}
		}
		if src.Length > 0 {
			chunkPath := src.Source.chunkPath(src.ArchiveIndex)
			sf, err := handles.get(chunkPath)
			if err != nil {
				return fmt.Errorf("open source chunk %s: %w", chunkPath, err)
			}
			offset := int64(src.Offset)
			if src.ArchiveIndex == vpkDirArchiveIndex {
				offset += src.Source.HeaderSize + int64(src.Source.TreeSize)
			}
			sr := io.NewSectionReader(sf, offset, int64(src.Length))
			if _, err := io.CopyBuffer(payloadWriter, sr, copyBuf); err != nil {
				return fmt.Errorf("copy entry %s: %w", e.Path, err)
			}
		}
	}
	if onProgress != nil {
		onProgress(totalData, totalData)
	}

	// Compute Valve VPK v2 OtherMD5 section (48 bytes).
	treeMD5 := md5.Sum(treeBytes)
	emptyArchiveMD5 := md5.Sum(nil)
	if _, err := wholeHash.Write(treeMD5[:]); err != nil {
		return err
	}
	if _, err := wholeHash.Write(emptyArchiveMD5[:]); err != nil {
		return err
	}
	wholeMD5 := wholeHash.Sum(nil)

	if _, err := bw.Write(treeMD5[:]); err != nil {
		return err
	}
	if _, err := bw.Write(emptyArchiveMD5[:]); err != nil {
		return err
	}
	if _, err := bw.Write(wholeMD5); err != nil {
		return err
	}

	if err := bw.Flush(); err != nil {
		return err
	}
	if err := tmpFile.Close(); err != nil {
		return err
	}
	if err := os.Rename(tmpPath, outPath); err != nil {
		// On Windows os.Rename fails if outPath exists; remove and retry.
		_ = os.Remove(outPath)
		if err2 := os.Rename(tmpPath, outPath); err2 != nil {
			return fmt.Errorf("rename output VPK: %w", err2)
		}
	}
	success = true
	return nil
}

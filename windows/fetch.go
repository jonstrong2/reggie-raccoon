package main

import (
	"bytes"
	"compress/gzip"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// Keeps one good copy of the game on the computer. Asks the web whether there is a newer one,
// and only swaps it in once every byte of it has arrived.
type shelf struct{ dir string }

const (
	same = iota
	fresh
	offline
)

func (s shelf) page() string { return filepath.Join(s.dir, "game.html") }
func (s shelf) tag() string  { return filepath.Join(s.dir, "game.tag") }
func (s shelf) part() string { return filepath.Join(s.dir, "game.part") }

// game gives the stored copy, or nothing if there is no whole one.
func (s shelf) game() []byte {
	b, err := os.ReadFile(s.page())
	if err != nil || !whole(b) {
		return nil
	}
	return b
}

func (s shelf) update(address string, at func(got, all int64)) int {
	q, err := http.NewRequest("GET", address, nil)
	if err != nil {
		return offline
	}
	q.Header.Set("Accept-Encoding", "gzip")
	q.Header.Set("Cache-Control", "no-cache")
	if old, err := os.ReadFile(s.tag()); err == nil && len(old) > 0 && s.game() != nil {
		q.Header.Set("If-None-Match", string(old))
	}
	t := http.DefaultTransport.(*http.Transport).Clone()
	t.ResponseHeaderTimeout = 8 * time.Second
	t.TLSHandshakeTimeout = 8 * time.Second
	r, err := (&http.Client{Transport: t}).Do(q)
	if err != nil {
		return offline
	}
	defer r.Body.Close()
	if r.StatusCode == http.StatusNotModified {
		return same
	}
	if r.StatusCode != http.StatusOK {
		return offline
	}
	// a connection that goes quiet for 20 seconds is given up on, however long the whole download takes
	quiet := time.AfterFunc(20*time.Second, func() { r.Body.Close() })
	defer quiet.Stop()
	var wire bytes.Buffer
	b := make([]byte, 64<<10)
	for {
		n, err := r.Body.Read(b)
		wire.Write(b[:n])
		quiet.Reset(20 * time.Second)
		at(int64(wire.Len()), r.ContentLength)
		if err == io.EOF {
			break
		}
		if err != nil {
			return offline
		}
	}
	page := wire.Bytes()
	if strings.EqualFold(r.Header.Get("Content-Encoding"), "gzip") {
		z, err := gzip.NewReader(&wire)
		if err != nil {
			return offline
		}
		if page, err = io.ReadAll(z); err != nil {
			return offline
		}
	}
	if !whole(page) || os.MkdirAll(s.dir, 0o755) != nil {
		return offline
	}
	if os.WriteFile(s.part(), page, 0o644) != nil {
		os.Remove(s.part())
		return offline
	}
	os.Remove(s.tag())
	if os.Rename(s.part(), s.page()) != nil {
		os.Remove(s.part())
		return offline
	}
	os.WriteFile(s.tag(), []byte(r.Header.Get("ETag")), 0o644)
	return fresh
}

// Starts like the game and ends like a page: not half a download, and not a hotel's sign-in screen either.
func whole(b []byte) bool {
	return len(b) > 1000000 && bytes.Contains(b[:300], []byte("Reggie Raccoon")) && bytes.HasSuffix(bytes.TrimSpace(b[len(b)-200:]), []byte("</html>"))
}

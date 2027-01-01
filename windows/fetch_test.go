package main

import (
	"bytes"
	"compress/gzip"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
)

func TestUpdate(t *testing.T) {
	game := func(v string) []byte {
		return []byte("<!DOCTYPE html><title>Reggie Raccoon 64</title>" + v + string(bytes.Repeat([]byte("0123456789"), 200000)) + "</html>\n")
	}
	body, mode, etag, full := game("one"), "", `W/"1"`, 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if mode == "500" {
			w.WriteHeader(500)
			return
		}
		if r.Header.Get("If-None-Match") == etag {
			w.WriteHeader(304)
			return
		}
		full++
		b := body
		if mode == "login" {
			b = []byte("<html>Hotel wifi sign in</html>")
		}
		w.Header().Set("ETag", etag)
		if mode == "gz" || mode == "cutgz" {
			var z bytes.Buffer
			g := gzip.NewWriter(&z)
			g.Write(b)
			g.Close()
			b = z.Bytes()
			w.Header().Set("Content-Encoding", "gzip")
		}
		w.Header().Set("Content-Length", fmt.Sprint(len(b)))
		if mode == "cut" || mode == "cutgz" {
			b = b[:len(b)/2]
		}
		w.Write(b)
	}))
	s := shelf{t.TempDir() + "/Reggie Raccoon"}
	var got, all int64
	at := func(g, a int64) { got, all = g, a }
	want := func(name string, code int, page []byte) {
		t.Helper()
		if c := s.update(srv.URL, at); c != code || !bytes.Equal(s.game(), page) {
			t.Errorf("%s: code %d, have %d bytes", name, c, len(s.game()))
		}
		if _, err := os.Stat(s.part()); err == nil {
			t.Errorf("%s: half a file left behind", name)
		}
	}
	for _, mode = range []string{"500", "login", "cut", "cutgz"} {
		want("first run, "+mode, offline, nil)
	}
	mode = "gz"
	want("first run", fresh, body)
	if got != all || got == 0 {
		t.Error("progress", got, all)
	}
	n := full
	want("nothing new", same, body)
	if full != n {
		t.Error("downloaded again for nothing")
	}
	one := body
	body, etag = game("two"), `W/"2"`
	for _, mode = range []string{"500", "login", "cut", "cutgz"} {
		want("new version, "+mode, offline, one)
	}
	mode = ""
	want("new version", fresh, body)
	want("and remembered", same, body)
	os.WriteFile(s.page(), body[:len(body)/2], 0o644)
	want("damaged copy is fetched again", fresh, body)
	srv.Close()
	want("no connection", offline, body)
}

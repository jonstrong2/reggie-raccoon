package main

import (
	"os"
	"testing"
)

// LIVE=1 go test: against the real site
func TestLive(t *testing.T) {
	if os.Getenv("LIVE") == "" {
		t.Skip()
	}
	s := shelf{t.TempDir()}
	nop := func(int64, int64) {}
	if s.update("https://jonstrong2.github.io/reggie-raccoon/", nop) != fresh || s.game() == nil {
		t.Fatal("not fetched")
	}
	if s.update("https://jonstrong2.github.io/reggie-raccoon/", nop) != same {
		t.Error("fetched twice")
	}
}

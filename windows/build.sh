#!/bin/bash
# Builds Reggie.exe on any computer with Go. Nothing from Windows is needed.
set -e; cd "$(dirname "$0")"
go run github.com/tc-hib/go-winres@v0.3.3 make --in winres/winres.json --arch amd64
GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-s -w -H windowsgui $LDX" -o "${OUT:-../Reggie.exe}" .
rm -f rsrc_windows_*.syso; ls -l "${OUT:-../Reggie.exe}"

//go:build windows

// The whole app is a frame for the game: the newest copy from the web, full screen from the first moment.
// It draws with the Edge engine that is already part of Windows, so there is no browser to carry along.
package main

import (
	_ "embed"
	"encoding/base64"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"
	"time"
	"unsafe"

	"github.com/wailsapp/go-webview2/pkg/edge"
	"github.com/wailsapp/go-webview2/webviewloader"
	"golang.org/x/sys/windows"
)

//go:embed start.html
var startPage string

//go:embed splash.jpg
var splash []byte

const home, title = "https://jonstrong2.github.io/reggie-raccoon/", "Reggie Raccoon"

// Only a test build sets these.
var source, engineArgs = home, ""

var (
	user32, kernel32, gdi32, shlwapi = windows.NewLazySystemDLL("user32.dll"), windows.NewLazySystemDLL("kernel32.dll"), windows.NewLazySystemDLL("gdi32.dll"), windows.NewLazySystemDLL("shlwapi.dll")

	view                                  *edge.Chromium
	window                                uintptr
	games                                 shelf
	ready, started, failed, windowed, had bool
	jobs                                  = make(chan func(), 64)
	kept                                  [][]uint16
)

type rect struct{ L, T, R, B int32 }
type point struct{ X, Y int32 }
type monitor struct {
	Size       uint32
	Whole, Use rect
	Flags      uint32
}
type class struct {
	Size, Style                        uint32
	Proc                               uintptr
	ClsExtra, WndExtra                 int32
	Instance, Icon, Cursor, Background uintptr
	Menu, Name                         *uint16
	Small                              uintptr
}
type message struct {
	Window         uintptr
	Message        uint32
	WParam, LParam uintptr
	Time           uint32
	Point          point
	Private        uint32
}

const (
	wmDestroy, wmMove, wmSize, wmActivate = 0x02, 0x03, 0x05, 0x06
	wmJob                                 = 0x8001
	popup, framed                         = 0x80000000, 0x00CF0000
)

//go:uintptrescapes
func call(d *windows.LazyDLL, name string, a ...uintptr) uintptr {
	r, _, _ := d.NewProc(name).Call(a...)
	return r
}

// text gives Windows a string. They are few, and are kept so that none is cleared away while it is being read.
func text(s string) uintptr {
	u, _ := windows.UTF16FromString(s)
	kept = append(kept, u)
	return uintptr(unsafe.Pointer(&u[0]))
}

// method calls a COM object by its place in the interface.
//
//go:uintptrescapes
func method(object unsafe.Pointer, place uintptr, a ...uintptr) uintptr {
	at := *(*unsafe.Pointer)(object)
	r, _, _ := syscall.SyscallN(*(*uintptr)(unsafe.Add(at, place*unsafe.Sizeof(place))), append([]uintptr{uintptr(object)}, a...)...)
	return r
}

// later runs f on the window's own thread, the only one that may touch the page.
func later(f func()) { jobs <- f; call(user32, "PostMessageW", window, wmJob, 0, 0) }

func main() {
	runtime.LockOSThread()
	// a second click on the icon brings back the game that is already open
	if _, err := windows.CreateMutex(nil, false, windows.StringToUTF16Ptr("ReggieRaccoonGame")); err == windows.ERROR_ALREADY_EXISTS {
		if w := call(user32, "FindWindowW", text("ReggieRaccoon"), 0); w != 0 {
			if call(user32, "IsIconic", w) != 0 {
				call(user32, "ShowWindow", w, 9)
			}
			call(user32, "SetForegroundWindow", w)
		}
		return
	}
	if v, err := webviewloader.GetAvailableCoreWebView2BrowserVersionString(""); err != nil || v == "" {
		if ask("Reggie needs a free part of Windows called WebView2, and this computer does not have it yet.\n\nGet it from Microsoft now? Run what it downloads, then open Reggie again.", 0x44) == 6 {
			open("https://go.microsoft.com/fwlink/p/?LinkId=2124703")
		}
		return
	}
	cache, err := os.UserCacheDir()
	if err != nil {
		cache = os.TempDir()
	}
	games = shelf{filepath.Join(cache, title)}
	os.MkdirAll(games.dir, 0o755)
	had = games.game() != nil

	makeWindow()
	call(kernel32, "SetThreadExecutionState", 0x80000003) // a controller does not count as being at the computer: keep the screen on

	view = edge.NewChromium()
	view.DataPath = filepath.Join(games.dir, "Saves")
	view.AdditionalBrowserArgs = append([]string{"--autoplay-policy=no-user-gesture-required"}, strings.Fields(engineArgs)...)
	view.SetErrorCallback(func(err error) { ask("Reggie could not start.\n\n"+err.Error(), 0x10) })
	view.MessageCallback = func(m string, _ *edge.ICoreWebView2, _ *edge.ICoreWebView2WebMessageReceivedEventArgs) { hear(m) }
	view.WebResourceRequestedCallback = serve
	view.ProcessFailedCallback = func(_ *edge.ICoreWebView2, a *edge.ICoreWebView2ProcessFailedEventArgs) {
		k, _ := a.GetProcessFailedKind()
		if k == edge.COREWEBVIEW2_PROCESS_FAILED_KIND_BROWSER_PROCESS_EXITED {
			ask("The part of Windows that draws the game has stopped. Open Reggie again to carry on from your last save.", 0x30)
			os.Exit(1)
		}
		if k == edge.COREWEBVIEW2_PROCESS_FAILED_KIND_RENDER_PROCESS_EXITED {
			later(func() { view.Navigate(home) })
		}
	}
	view.AcceleratorKeyCallback = func(key uint) bool {
		if key == 0x7A { // F11
			later(toggle)
			return true
		}
		return false
	}
	view.Embed(window)
	view.SetBackgroundColour(0x10, 0x0c, 0x18, 255)
	if s, err := view.GetSettings(); err == nil {
		s.PutAreDefaultContextMenusEnabled(false)
		s.PutAreDevToolsEnabled(false)
		s.PutIsStatusBarEnabled(false)
		s.PutIsZoomControlEnabled(false)
		s.PutIsPinchZoomEnabled(false)
		s.PutIsSwipeNavigationEnabled(false)
		s.PutAreBrowserAcceleratorKeysEnabled(false)
	}
	view.Init("window.ReggieApp = { quit() { chrome.webview.postMessage('quit'); } };")
	view.AddWebResourceRequestedFilter(home+"*", edge.COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL)
	view.Resize()
	view.Navigate(home + "start")

	var m message
	for int32(call(user32, "GetMessageW", uintptr(unsafe.Pointer(&m)), 0, 0, 0)) > 0 {
		call(user32, "TranslateMessage", uintptr(unsafe.Pointer(&m)))
		call(user32, "DispatchMessageW", uintptr(unsafe.Pointer(&m)))
	}
}

// What the page can say.
func hear(m string) {
	switch m {
	case "quit":
		later(func() { call(user32, "DestroyWindow", window) })
	case "ready": // the picture is up
		view.Focus()
		if !ready {
			ready = true
			look()
		}
	case "press": // nobody has to wait for a download if there is a copy to play already
		if !started && failed {
			look()
		} else if !started && had {
			play()
		}
	}
}

func say(t string, k float64) { view.Eval(fmt.Sprintf("say(%q, %.3f)", t, k)) }

func look() {
	failed = false
	if !had {
		say("Getting the game...", 0)
	}
	go func() {
		var next time.Time
		games.update(source, func(got, all int64) {
			if time.Now().Before(next) {
				return
			}
			next = time.Now().Add(100 * time.Millisecond)
			later(func() { progress(got, all) })
		})
		later(func() {
			if started {
				return
			}
			if had = games.game() != nil; had {
				play()
			} else {
				failed = true
				say("No internet. The game has to be fetched once before it can be played.\nPress any button to try again", 0)
			}
		})
	}()
}

func progress(got, all int64) {
	if started {
		return
	}
	t, k := "Getting the game  ", 0.0
	if had {
		t = "New version  "
	}
	if all > 0 {
		k = float64(got) / float64(all)
		t += fmt.Sprintf("%.0f%%", k*100)
	} else {
		t += fmt.Sprintf("%d MB", got/1000000)
	}
	if had {
		t += "\nPress any button to play the one you have"
	}
	say(t, k)
}

func play() { started = true; view.Navigate(home) }

// The address is the real one, so saves work as they do on the web, but the page comes from the copy on the computer.
func serve(q *edge.ICoreWebView2WebResourceRequest, a *edge.ICoreWebView2WebResourceRequestedEventArgs) {
	u, err := q.GetUri()
	if err != nil {
		return
	}
	u, _, _ = strings.Cut(u, "#")
	u, _, _ = strings.Cut(u, "?")
	body, code, reason := []byte(nil), 404, "Not Found"
	switch u {
	case home + "start":
		body = []byte(strings.Replace(startPage, "@PICTURE@", base64.StdEncoding.EncodeToString(splash), 1))
	case home, home + "index.html":
		body = games.game()
	}
	if body != nil {
		code, reason = 200, "OK"
	} else {
		body = []byte("nothing here")
	}
	// (the library's own CreateWebResourceResponse loses the body)
	stream := call(shlwapi, "SHCreateMemStream", uintptr(unsafe.Pointer(&body[0])), uintptr(len(body)))
	if stream == 0 {
		return
	}
	var r *edge.ICoreWebView2WebResourceResponse
	method(unsafe.Pointer(view.Environment()), 4, stream, uintptr(code), text(reason), text("Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store"), uintptr(unsafe.Pointer(&r)))
	method(*(*unsafe.Pointer)(unsafe.Pointer(&stream)), 2) // the response holds on to it now
	if r != nil {
		a.PutResponse(r)
		method(unsafe.Pointer(r), 2)
	}
}

// ---- the window

func here() rect {
	m := monitor{Size: uint32(unsafe.Sizeof(monitor{}))}
	call(user32, "GetMonitorInfoW", call(user32, "MonitorFromWindow", window, 1), uintptr(unsafe.Pointer(&m)))
	return m.Whole
}

func makeWindow() {
	me := call(kernel32, "GetModuleHandleW", 0)
	c := class{Proc: syscall.NewCallback(proc), Instance: me, Icon: call(user32, "LoadIconW", me, 1), Cursor: call(user32, "LoadCursorW", 0, 32512), Background: call(gdi32, "CreateSolidBrush", 0x180c10)}
	c.Name, _ = windows.UTF16PtrFromString("ReggieRaccoon")
	c.Small = c.Icon
	c.Size = uint32(unsafe.Sizeof(c))
	call(user32, "RegisterClassExW", uintptr(unsafe.Pointer(&c)))
	r := here()
	window = call(user32, "CreateWindowExW", 0, text("ReggieRaccoon"), text(title), popup, uintptr(r.L), uintptr(r.T), uintptr(r.R-r.L), uintptr(r.B-r.T), 0, 0, me, 0)
	call(user32, "ShowWindow", window, 5)
	call(user32, "SetForegroundWindow", window)
	call(user32, "UpdateWindow", window)
}

// toggle goes between the whole screen and an ordinary window.
func toggle() {
	const style = ^uintptr(15) // GWL_STYLE, -16
	windowed = !windowed
	r := here()
	if windowed {
		w, h := (r.R-r.L)*3/4, (r.B-r.T)*3/4
		call(user32, "SetWindowLongPtrW", window, style, framed|0x10000000)
		call(user32, "SetWindowPos", window, 0, uintptr(r.L+(r.R-r.L-w)/2), uintptr(r.T+(r.B-r.T-h)/2), uintptr(w), uintptr(h), 0x24)
	} else {
		call(user32, "SetWindowLongPtrW", window, style, popup|0x10000000)
		call(user32, "SetWindowPos", window, 0, uintptr(r.L), uintptr(r.T), uintptr(r.R-r.L), uintptr(r.B-r.T), 0x24)
	}
	view.Focus()
}

func proc(w uintptr, m uint32, wp, lp uintptr) uintptr {
	up := view != nil && view.GetController() != nil
	switch m {
	case wmJob:
		for {
			select {
			case f := <-jobs:
				f()
				continue
			default:
			}
			return 0
		}
	case wmSize:
		if up && wp == 1 { // out of sight: the game pauses its sound by itself
			view.Hide()
		} else if up {
			view.Show()
			view.Resize()
		}
		return 0
	case wmMove:
		if up {
			view.NotifyParentWindowPositionChanged()
		}
	case wmActivate:
		if up && wp&0xffff != 0 && wp>>16 == 0 {
			view.Focus()
		}
		return 0
	case wmDestroy:
		if up { // closed in good order, so that the last save is on the disk
			view.ShuttingDown()
			method(unsafe.Pointer(view.GetController()), 24) // Close
		}
		call(user32, "PostQuitMessage", 0)
		return 0
	}
	return call(user32, "DefWindowProcW", w, uintptr(m), wp, lp)
}

func ask(t string, kind uintptr) uintptr {
	return call(user32, "MessageBoxW", window, text(t), text(title), kind)
}
func open(u string) {
	windows.ShellExecute(0, nil, windows.StringToUTF16Ptr(u), nil, nil, windows.SW_SHOWNORMAL)
}

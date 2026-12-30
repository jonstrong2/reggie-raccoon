import base64, pathlib, sys
r = pathlib.Path(__file__).parent
s = (r/'src/shell.html').read_text()
three = (r/'vendor/three.min.js').read_text().replace('</script', '<\\/script')
game = (r/'src/game.js').read_text() + (r/'src/world.js').read_text() + (r/'src/coop.js').read_text() + (r/'src/game2.js').read_text() + (r/'src/sewer.js').read_text()
s = s.replace('/*THREE*/', three, 1).replace('/*GAME*/', game, 1)
mp3 = lambda n: base64.b64encode((r/'music'/n).read_bytes()).decode()
s = s.replace('/*HUB*/', mp3('hub.mp3'), 1).replace('/*LEVEL*/', mp3('trailer-park.mp3'), 1).replace('/*SEWER*/', mp3('sewer.mp3'), 1)
(r/(sys.argv[1] if len(sys.argv) > 1 else 'index.html')).write_text(s)

import pathlib
r = pathlib.Path(__file__).parent
s = (r/'src/shell.html').read_text()
three = (r/'vendor/three.min.js').read_text().replace('</script', '<\\/script')
game = (r/'src/game.js').read_text() + (r/'src/world.js').read_text() + (r/'src/game2.js').read_text()
s = s.replace('/*THREE*/', three, 1).replace('/*GAME*/', game, 1)
(r/'index.html').write_text(s)

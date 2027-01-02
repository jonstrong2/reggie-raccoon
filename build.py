import base64, pathlib, re
r = pathlib.Path(__file__).parent
s = (r/'src/shell.html').read_text()
three = (r/'vendor/three.min.js').read_text().replace('</script', '<\\/script')
game = (r/'src/game.js').read_text() + (r/'src/world.js').read_text() + (r/'src/shape.js').read_text() + (r/'src/game2.js').read_text() + (r/'src/sewer.js').read_text() + (r/'src/snow.js').read_text() + (r/'src/dump.js').read_text() + (r/'src/diner.js').read_text() + (r/'src/bay.js').read_text() + (r/'src/deep.js').read_text() + (r/'src/face.js').read_text() + (r/'src/skate.js').read_text() + (r/'src/quests.js').read_text() + (r/'src/items.js').read_text() + (r/'src/rabid.js').read_text() + (r/'src/cave.js').read_text() + (r/'src/cellar.js').read_text() + (r/'src/factory.js').read_text() + (r/'src/gates.js').read_text() + (r/'src/park.js').read_text() + (r/'src/castle.js').read_text() + (r/'src/cast.js').read_text() + (r/'src/night.js').read_text() + (r/'src/dusk.js').read_text() + (r/'src/beasts.js').read_text() + (r/'src/buck.js').read_text() + (r/'src/pound.js').read_text() + (r/'src/fate.js').read_text() + (r/'src/menu.js').read_text() + (r/'src/mux.js').read_text() + (r/'src/dev.js').read_text() + (r/'src/opener.js').read_text() + (r/'src/start.js').read_text()

# Every level adds its textures to the one list, TX. Two with the same name and the newer quietly repaints the older one's level, so that stops the build.
def texture_names(code):
    names = re.findall(r'\bTX\.(\w+) = ', code)
    for m in re.finditer(r'(?:Object\.assign\(TX, |const TX = )\{', code):
        i, depth, fresh = m.end(), 1, True
        while depth:
            c = code[i]; k = re.match(r'\s*(?://.*\n\s*)*(\w+):', code[i:]) if fresh and depth == 1 else None
            if k: names.append(k.group(1)); i += k.end(); fresh = False; continue
            if c in '"\'`': i = code.index(c, i + 1)
            elif c in '([{': depth += 1
            elif c in ')]}': depth -= 1
            fresh = c == ',' and depth == 1; i += 1
    return names
names = texture_names(game); twice = sorted({n for n in names if names.count(n) > 1})
if twice: raise SystemExit('two textures share a name: ' + ', '.join(twice))
game = game.replace('"/*OPENERCUE*/"', (r/'opener/cue-game.json').read_text(), 1)
s = s.replace('/*THREE*/', three, 1).replace('/*GAME*/', game, 1)
mp3 = lambda n: base64.b64encode((r/'music'/n).read_bytes()).decode()
s = s.replace('/*HUB*/', mp3('hub.mp3'), 1).replace('/*LEVEL*/', mp3('trailer-park.mp3'), 1).replace('/*SEWER*/', mp3('sewer.mp3'), 1).replace('/*SNOW*/', mp3('snow.mp3'), 1).replace('/*DUMP*/', mp3('dump.mp3'), 1).replace('/*DINER*/', mp3('diner.mp3'), 1).replace('/*BAY*/', mp3('bay.mp3'), 1).replace('/*BOSS*/', mp3('boss.mp3'), 1).replace('/*RABID*/', mp3('rabid.mp3'), 1).replace('/*SKATE*/', mp3('skate.mp3'), 1).replace('/*CASTLE*/', mp3('castle.mp3'), 1).replace('/*OPENERMUSIC*/', mp3('opener-music.mp3'), 1).replace('/*OPENERSOUNDS*/', mp3('opener-sounds.mp3'), 1)
(r/'index.html').write_text(s)
print(len(names), 'textures, no name used twice')

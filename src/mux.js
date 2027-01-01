/* ---------- putting a finished video in order ----------
   A browser writes an MP4 as it goes, in pieces of a second or so, each with its own little index, and the only length on the label is the first piece's.
   Players cope, but galleries and editors believe the label. So when he stops, the pieces' indexes are gathered into one, at the front, with the true length.
   The picture and the sound are not touched, only moved along. A WebM has no length at all, and gets one. */
const Mux = {
  async mp4(blob) {
    const bytes = async (a, z) => new DataView(await blob.slice(a, z).arrayBuffer()), name = (d, p) => String.fromCharCode(d.getUint8(p), d.getUint8(p + 1), d.getUint8(p + 2), d.getUint8(p + 3)), big = (d, p) => d.getUint32(p) * 4294967296 + d.getUint32(p + 4);
    const boxes = (d, a, z) => { const l = []; while (a + 8 <= z) { const n = d.getUint32(a); if (n < 8) break; l.push({ t: name(d, a + 4), a, p: a + 8, z: a + n }); a += n; } return l; }, kid = (d, b, t) => boxes(d, b.p, b.z).find(q => q.t === t);
    let ftyp, moov, out = 0; const tracks = new Map(), data = [], where = [];       // where: each mdat's old place, and its place among the new data
    const moofs = []; for (let a = 0; a + 8 <= blob.size;) {
      const h = await bytes(a, a + 16), t = name(h, 4); let n = h.getUint32(0), head = 8; if (n === 1) { n = big(h, 8); head = 16; } else if (!n) n = blob.size - a; if (n < head) break; const z = Math.min(blob.size, a + n);
      if (t === 'ftyp') ftyp = blob.slice(a, z); else if (t === 'moov') moov = await bytes(a, z); else if (t === 'moof') moofs.push([a, await bytes(a, z)]); else if (t === 'mdat') { where.push({ a: a + head, z, out }); data.push(blob.slice(a + head, z)); out += z - a - head; } a += n;
    }
    if (!ftyp || !moov || !moofs.length) return blob;
    const M = boxes(moov, 8, moov.byteLength), mvhd = M.find(b => b.t === 'mvhd'), scale = moov.getUint32(mvhd.p + (moov.getUint8(mvhd.p) ? 20 : 12));
    for (const b of M) if (b.t === 'trak') {
      const tkhd = kid(moov, b, 'tkhd'), mdia = kid(moov, b, 'mdia'), mdhd = kid(moov, mdia, 'mdhd'), id = moov.getUint32(tkhd.p + (moov.getUint8(tkhd.p) ? 20 : 12)); tracks.set(id, { tkhd, mdia, mdhd, scale: moov.getUint32(mdhd.p + (moov.getUint8(mdhd.p) ? 20 : 12)), dur: [], size: [], cto: [], key: [], chunks: [], first: null, end: 0, def: [0, 0, 0] });
    }
    for (const b of M) if (b.t === 'mvex') for (const q of boxes(moov, b.p, b.z)) if (q.t === 'trex') { const T = tracks.get(moov.getUint32(q.p + 4)); if (T) T.def = [12, 16, 20].map(o => moov.getUint32(q.p + o)); }
    for (const [at, d] of moofs) for (const f of boxes(d, 8, d.byteLength)) if (f.t === 'traf') {
      const th = kid(d, f, 'tfhd'), fl = d.getUint32(th.p) & 0xffffff, T = tracks.get(d.getUint32(th.p + 4)), td = kid(d, f, 'tfdt'); let p = th.p + 8, base = at; if (!T) continue; const def = T.def.slice();
      if (fl & 1) { base = big(d, p); p += 8; } if (fl & 2) p += 4; [8, 16, 32].forEach((bit, i) => { if (fl & bit) { def[i] = d.getUint32(p); p += 4; } });
      if (td) { const t = d.getUint8(td.p) ? big(d, td.p + 4) : d.getUint32(td.p + 4); if (T.first === null) T.first = T.end = t; else if (t > T.end && T.dur.length) { T.dur[T.dur.length - 1] += t - T.end; T.end = t; } } if (T.first === null) T.first = 0;
      let next = base; for (const r of boxes(d, f.p, f.z)) if (r.t === 'trun') {
        const v = d.getUint8(r.p), g = d.getUint32(r.p) & 0xffffff; const n = d.getUint32(r.p + 4); let q = r.p + 8, off = next, ff = null; if (g & 1) { off = base + d.getInt32(q); q += 4; } if (g & 4) { ff = d.getUint32(q); q += 4; }
        const m = where.find(w => off >= w.a && off < w.z), c = { off: m ? off - m.a + m.out : 0, n: 0 };
        for (let i = 0; i < n; i++) {
          let [du, sz, sf] = def, ct = 0; if (i === 0 && ff !== null) sf = ff; if (g & 0x100) { du = d.getUint32(q); q += 4; } if (g & 0x200) { sz = d.getUint32(q); q += 4; } if (g & 0x400) { sf = d.getUint32(q); q += 4; } if (g & 0x800) { ct = v ? d.getInt32(q) : d.getUint32(q); q += 4; }
          if (!m || off + sz > m.z) break; off += sz; c.n++; T.dur.push(du); T.size.push(sz); T.cto.push(ct); T.key.push(!(sf & 0x10000)); T.end += du;      // a piece cut short keeps what is whole
        }
        next = off; if (c.n) T.chunks.push(c);
      }
    }
    // and the new index
    const u32 = (...l) => { const b = new Uint8Array(l.length * 4), d = new DataView(b.buffer); l.forEach((n, i) => d.setUint32(i * 4, n >>> 0)); return b; }, size = p => p.reduce((n, q) => n + q.byteLength, 0), copy = (a, z) => new Uint8Array(moov.buffer.slice(a, z));
    const box = (t, ...parts) => { const b = new Uint8Array(8 + size(parts)); new DataView(b.buffer).setUint32(0, b.length); for (let i = 0; i < 4; i++) b[4 + i] = t.charCodeAt(i); let p = 8; for (const q of parts) { b.set(q, p); p += q.byteLength; } return b; };
    const timed = (b, at, n) => { const c = copy(b.a, b.z), d = new DataView(c.buffer), o = at[c[8] ? 1 : 0] + 8; if (c[8]) { d.setUint32(o, Math.floor(n / 4294967296)); d.setUint32(o + 4, n >>> 0); } else d.setUint32(o, n); return c; }, runs = l => { const r = []; for (const n of l) if (r.length && r[r.length - 1] === n) r[r.length - 2]++; else r.push(1, n); return r; };
    const all = [...tracks.values()].filter(T => T.size.length); if (!all.length) return blob; const zero = Math.min(...all.map(T => T.first / T.scale)); for (const T of all) { T.wait = Math.round((T.first / T.scale - zero) * scale); T.long = Math.round((T.end - T.first) / T.scale * scale); }
    const index = shift => box('moov', timed(mvhd, [16, 24], Math.max(...all.map(T => T.wait + T.long))), ...all.map(T => {
      const minf = kid(moov, T.mdia, 'minf'), stbl = kid(moov, minf, 'stbl'), stsd = kid(moov, stbl, 'stsd'), du = runs(T.dur), ct = runs(T.cto), sc = []; T.chunks.forEach((c, i) => { if (!i || c.n !== T.chunks[i - 1].n) sc.push(i + 1, c.n, 1); }); const keys = []; T.key.forEach((k, i) => { if (k) keys.push(i + 1); });
      const table = [copy(stsd.a, stsd.z), box('stts', u32(0, du.length / 2), u32Of(du))]; if (keys.length < T.key.length) table.push(box('stss', u32(0, keys.length), u32Of(keys))); if (T.cto.some(c => c)) table.push(box('ctts', u32(0x1000000, ct.length / 2), u32Of(ct)));
      table.push(box('stsc', u32(0, sc.length / 3), u32Of(sc)), box('stsz', u32(0, 0, T.size.length), u32Of(T.size)), box('stco', u32(0, T.chunks.length), u32Of(T.chunks.map(c => c.off + shift))));
      const rest = (b, not) => boxes(moov, b.p, b.z).filter(q => !not.includes(q.t)).map(q => copy(q.a, q.z));
      return box('trak', timed(T.tkhd, [20, 28], T.wait + T.long), ...(T.wait ? [box('edts', box('elst', u32(0, 2, T.wait, 0xffffffff, 0x10000, T.long, 0, 0x10000)))] : []), box('mdia', timed(T.mdhd, [16, 24], T.end - T.first), ...rest(T.mdia, ['mdhd', 'minf']), box('minf', ...rest(minf, ['stbl']), box('stbl', ...table))));
    }));
    function u32Of(l) { const d = new DataView(new ArrayBuffer(l.length * 4)); for (let i = 0; i < l.length; i++) d.setUint32(i * 4, l[i] >>> 0); return new Uint8Array(d.buffer); }
    const len = index(0).length, head = u32(out + 8, 0x6d646174); return new Blob([ftyp, index(ftyp.size + len + 8), head, ...data], { type: 'video/mp4' });
  },
  async webm(blob, secs) {
    const b = new Uint8Array(await blob.slice(0, 4096).arrayBuffer()); let p = 0; const num = raw => { let n = 1; while (n < 9 && !(b[p] & (0x100 >> n))) n++; let v = raw ? b[p] : b[p] & ((0x100 >> n) - 1), ones = (b[p] | (0x100 >> n) | 0) === (0x100 >> n) * 2 - 1; for (let i = 1; i < n; i++) { v = v * 256 + b[p + i]; ones = ones && b[p + i] === 255; } p += n; return raw || !ones ? v : -1; };
    if (num(true) !== 0x1A45DFA3) return blob; p = num() + p; if (num(true) !== 0x18538067 || num() !== -1) return blob;      // only the open-ended kind: nothing in it counts on where anything else is
    while (p < b.length - 12) {
      const a = p, id = num(true), n = num(), z = p + n; if (n < 0) return blob; if (id !== 0x1549A966) { if (id === 0x114D9B74) return blob; p = z; continue; }
      let s = p, unit = 1e6; while (p < z) { const k = num(true), m = num(); if (k === 0x4489) return blob; if (k === 0x2AD7B1) { unit = 0; for (let i = 0; i < m; i++) unit = unit * 256 + b[p + i]; } p += m; }
      const add = new Uint8Array(11); add.set([0x44, 0x89, 0x88]); new DataView(add.buffer).setFloat64(3, secs * 1e9 / unit); const size = new Uint8Array(12); size.set([0x15, 0x49, 0xA9, 0x66, 1]); new DataView(size.buffer).setUint32(8, n + 11);
      return new Blob([blob.slice(0, a), size, blob.slice(s, z), add, blob.slice(z)], { type: 'video/webm' });
    }
    return blob;
  }
};

/* 픽셀 아트: 외부 이미지 없이 코드로 타일, 캐릭터, 사진을 그린다. 타일 크기 16px. */
(function (P) {
  const T = 16;
  P.T = T;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };

  /* ───────── 캐릭터 ───────── */
  function drawHuman(x, o, dir, f) {
    const p = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
    const eye = o.zombie ? '#d0453a' : '#191414', shoe = '#15161a';
    p(3, 14, 10, 2, 'rgba(0,0,0,.35)');
    const lift = [0, f === 1 ? 1 : 0, f === 2 ? 1 : 0];
    if (dir === 'down' || dir === 'up') {
      p(5, 11, 2, 3 - lift[1], o.pants); p(9, 11, 2, 3 - lift[2], o.pants);
      p(5, 13 - lift[1], 2, 1, shoe); p(9, 13 - lift[2], 2, 1, shoe);
      p(4, 7, 8, 5, o.shirt); p(11, 7, 1, 5, o.shirt2); p(4, 11, 8, 1, o.shirt2);
      if (o.zombie && dir === 'down') { p(3, 8, 2, 2, o.shirt2); p(11, 8, 2, 2, o.shirt2); p(4, 10, 2, 2, o.skin); p(10, 10, 2, 2, o.skin); p(6, 9, 3, 2, o.accent); }
      else {
        const sw = f === 0 ? 0 : (f === 1 ? 1 : -1);
        p(3, 7 + Math.max(0, sw), 1, 4, o.shirt2); p(12, 7 + Math.max(0, -sw), 1, 4, o.shirt2);
        p(3, 11 + Math.max(0, sw), 1, 1, o.skin); p(12, 11 + Math.max(0, -sw), 1, 1, o.skin);
      }
      if (o.tie && dir === 'down') { p(7, 7, 2, 1, '#f4f6f8'); p(7, 8, 2, 3, o.accent); }
      if (o.bag) { if (dir === 'down') p(12, 8, 2, 4, o.bag); else p(2, 8, 2, 4, o.bag); }
      if (dir === 'down') {
        p(4, 1, 8, 3, o.hair); p(5, 3, 6, 4, o.skin); p(4, 3, 1, 3, o.hair); p(11, 3, 1, 3, o.hair);
        p(5, 3, 3, 1, o.hair); if (o.hairStyle !== 'messy') p(10, 3, 1, 1, o.hair);
        if (o.hairStyle === 'pony' || o.hairStyle === 'bob') { p(4, 4, 1, 4, o.hair); p(11, 4, 1, 4, o.hair); }
        if (o.hairStyle === 'messy') { p(6, 0, 1, 1, o.hair); p(9, 0, 2, 1, o.hair); }
        p(6, 5, 1, 1, eye); p(9, 5, 1, 1, eye);
        if (o.zombie) p(7, 6, 2, 1, '#5b2a26');
      } else {
        p(4, 1, 8, 6, o.hair); p(3, 4, 1, 1, o.skin); p(12, 4, 1, 1, o.skin);
        if (o.hairStyle === 'pony') { p(7, 6, 2, 3, o.hair); p(7, 5, 2, 1, o.accent); }
        if (o.hairStyle === 'bob') p(4, 6, 8, 1, o.hair);
      }
    } else { // left (right는 뒤집어서 만든다)
      const a = f === 1 ? -1 : f === 2 ? 1 : 0;
      p(6 + a, 11, 2, 3, o.pants); p(8 - a, 11, 2, 3, o.pants);
      p(5 + a, 13, 3, 1, shoe); p(7 - a, 13, 3, 1, shoe);
      p(5, 7, 6, 5, o.shirt); p(10, 7, 1, 5, o.shirt2);
      if (o.bag) p(10, 8, 2, 4, o.bag);
      if (o.zombie) { p(2, 8, 4, 2, o.shirt2); p(1, 8, 2, 2, o.skin); }
      else { p(7 - a, 8, 2, 3, o.shirt2); p(7 - a, 11, 2, 1, o.skin); }
      if (o.tie) p(5, 8, 1, 3, o.accent);
      p(5, 1, 6, 3, o.hair); p(5, 3, 4, 4, o.skin); p(9, 3, 2, 4, o.hair); p(4, 5, 1, 1, o.skin);
      if (o.hairStyle === 'pony') { p(11, 3, 2, 4, o.hair); p(11, 3, 1, 1, o.accent); }
      if (o.hairStyle === 'bob') p(9, 3, 2, 5, o.hair);
      p(6, 5, 1, 1, eye);
    }
  }
  P.makeChar = function (o) {
    const out = {};
    ['down', 'up', 'left'].forEach(d => {
      out[d] = [0, 1, 2].map(f => { const [c, x] = mk(16, 16); drawHuman(x, o, d, f); return c; });
    });
    out.right = out.left.map(src => { const [c, x] = mk(16, 16); x.translate(16, 0); x.scale(-1, 1); x.drawImage(src, 0, 0); return c; });
    return out;
  };

  /* ───────── 타일 ───────── */
  const BUILD = 'HBSCMAGYNJIWV';
  const DOORS = 'RDZQPK';
  const WALK_BASE = { '.': 1, ':': 1, ';': 1, '+': 1, ',': 1, '"': 1, 'f': 1, 'o': 1, 'k': 1, 'j': 1, 'z': 1 };
  const INTERIOR = 'fokj';
  const roofH = ['#5b3131', '#3d4754', '#523d2f', '#3e4b3b', '#4a3b4d'];
  const carCol = ['#7a2b2b', '#2b4a7a', '#bfc1bc', '#2d2f33', '#5a6b3a', '#8a6a2a'];

  function at(g, x, y) { return (g[y] && g[y][x]) || 'B'; }
  function baseFor(g, x, y) {
    const c = at(g, x, y);
    if (WALK_BASE[c]) return c;
    for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0], [1, 1], [-1, 1]]) { const n = at(g, x + dx, y + dy); if (WALK_BASE[n]) return n; }
    return ',';
  }

  function ground(x, c, gx, gy) {
    const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const r = (k) => P.hash(gx, gy, k);
    if ('.:;+'.includes(c)) {
      p(0, 0, T, T, '#292d33');
      for (let i = 0; i < 4; i++) p(Math.floor(r(i) * 15), Math.floor(r(i + 9) * 15), 1, 1, i % 2 ? '#31363d' : '#24282d');
      if (c === ':') { p(2, 7, 8, 2, '#a88f45'); }
      if (c === ';') { p(7, 3, 2, 8, '#a88f45'); }
      if (c === '+') {
        const vertRoad = gx >= 21 && gx <= 25;
        for (let i = 1; i < 16; i += 5) vertRoad ? p(i, 0, 3, 16, '#8e949a') : p(0, i, 16, 3, '#8e949a');
      }
    } else if (c === ',') {
      p(0, 0, T, T, '#58574f'); p(0, 0, T, 1, '#4b4a44'); p(0, 8, T, 1, '#4b4a44'); p(gy % 2 ? 4 : 12, 0, 1, 8, '#4b4a44'); p(gy % 2 ? 12 : 4, 8, 1, 8, '#4b4a44');
      if (r(3) < 0.3) p(Math.floor(r(4) * 13), Math.floor(r(5) * 13), 2, 1, '#63625a');
    } else if (c === '"') {
      p(0, 0, T, T, '#233b27');
      for (let i = 0; i < 6; i++) p(Math.floor(r(i) * 15), Math.floor(r(i + 7) * 14), 1, 2, i % 2 ? '#2e5234' : '#1b2f1f');
    } else if (c === 'f') {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) p(i * 8, j * 8, 8, 8, (i + j + gx + gy) % 2 ? '#b9c0c4' : '#cdd3d6');
    } else if (c === 'o') {
      p(0, 0, T, T, '#6a6157'); p(0, 5, T, 1, '#5a5249'); p(0, 11, T, 1, '#5a5249'); p(Math.floor(r(1) * 14), 0, 1, 5, '#5a5249');
    } else if (c === 'k') {
      p(0, 0, T, T, '#7c828b'); p(0, 0, T, 1, '#6e747c'); p(0, 0, 1, T, '#6e747c'); if (r(2) < 0.2) p(3, 3, 5, 1, '#8f959e');
    } else if (c === 'j') {
      p(0, 0, T, T, '#7a5a3e'); for (let i = 0; i < 16; i += 4) p(0, i, T, 1, '#664a32'); p(((gy * 5) % 12) + 2, 0, 1, T, '#6e5038'); if (r(6) < 0.15) p(Math.floor(r(7) * 12), Math.floor(r(8) * 12), 3, 1, '#8a6a4c');
    } else if (c === 'z') {
      p(0, 0, T, T, '#4a4d50'); p(0, 15, T, 1, '#3e4144'); p(15, 0, 1, T, '#3e4144');
      for (let i = 0; i < 3; i++) p(Math.floor(r(i) * 15), Math.floor(r(i + 4) * 15), 1, 1, '#55595c');
      if (r(9) < 0.08) { p(4, 6, 7, 4, '#2c2a26'); p(6, 9, 3, 2, '#2c2a26'); }
    }
  }

  function decor(x, c, gx, gy) {
    const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const v = P.hash(gx, gy, 77);
    if (!'.:;+,'.includes(c)) return;
    if (v < 0.035) { p(4, 6, 6, 4, '#4f1a1a'); p(3, 8, 2, 2, '#4f1a1a'); p(10, 5, 2, 2, '#4f1a1a'); }
    else if (v < 0.07) { p(5, 5, 5, 4, '#b8b5aa'); p(6, 6, 3, 1, '#8f8c82'); }
    else if (v < 0.09) { p(3, 9, 3, 2, '#6b5a44'); p(9, 4, 2, 2, '#5d5d58'); }
  }

  function building(x, g, c, gx, gy) {
    const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const below = at(g, gx, gy + 1), above = at(g, gx, gy - 1);
    const facade = !BUILD.includes(below) && below !== 'w' && !DOORS.includes(below) && !INTERIOR.includes(below) && !'mlyFhr'.includes(below);
    let roof = '#353a42', edge = '#454b54';
    if (c === 'H') { roof = roofH[Math.floor(P.hash(Math.floor(gx / 3), Math.floor(gy / 3), 5) * roofH.length)]; edge = '#00000033'; }
    if (c === 'S') { roof = '#2d4a52'; edge = '#3a5e68'; }
    if (c === 'C') { roof = '#1c2536'; edge = '#2b3a52'; }
    if (c === 'M') { roof = '#3d424a'; edge = '#50565f'; }
    const R2 = { A: ['#2f5a5e', '#3d7277'], G: ['#232c44', '#34405e'], Y: ['#c9ccd0', '#e2e4e6'], N: ['#6b4b3a', '#7f5c48'], J: ['#3e4a3a', '#53624d'], I: ['#5a5f6b', '#6d7380'], W: ['#5b5045', '#6e6255'], V: ['#7a3a2a', '#954a36'] }[c];
    if (R2) { roof = R2[0]; edge = R2[1]; }
    p(0, 0, T, T, roof);
    if (c === 'H') { for (let i = 3; i < 16; i += 4) p(0, i, T, 1, '#00000026'); }
    if (c === 'B' && P.hash(gx, gy, 9) > 0.86) { p(4, 4, 7, 5, '#5b6169'); p(5, 5, 5, 1, '#3f444b'); p(5, 7, 5, 1, '#3f444b'); }
    if (c === 'C') { p(0, 7, T, 1, '#26324a'); p(7, 0, 1, T, '#26324a'); }
    if (c === 'Y' && (gx + gy) % 9 === 0) { p(6, 3, 4, 10, '#d9473b'); p(3, 6, 10, 4, '#d9473b'); }
    if (c === 'W') { for (let i = 1; i < 16; i += 3) p(i, 0, 1, T, '#00000022'); }
    if ((c === 'I' || c === 'N') && P.hash(gx, gy, 14) > 0.8) { p(3, 3, 10, 9, '#00000026'); }
    if (!BUILD.includes(above) || above !== c) p(0, 0, T, 1, edge);
    if (facade) {
      const wall = { H: '#8a7f72', B: '#646a72', S: '#e6ebe6', C: '#2a3850', M: '#565c66', A: '#dfe7e3', G: '#3a4660', Y: '#e9ecee', N: '#b39a7a', J: '#d8d5c9', I: '#9aa0aa', W: '#7d7364', V: '#d9d2c4' }[c];
      p(0, 9, T, 7, wall); p(0, 9, T, 1, '#00000040');
      if (c === 'S') { p(0, 10, T, 2, '#1fa37a'); p(0, 12, T, 1, '#2b6fd0'); p(2, 13, 12, 3, '#9fc7d8'); }
      else if (c === 'M') { p(0, 10, T, 2, '#d9822b'); p(3, 12, 10, 3, '#2a2e35'); }
      else if (c === 'A') { p(0, 10, T, 2, '#2fa36b'); if (gx % 3 === 0) { p(6, 12, 4, 1, '#2fa36b'); p(7, 11, 2, 3, '#2fa36b'); } else p(2, 12, 12, 3, '#9fc7d8'); }
      else if (c === 'G') { p(0, 10, T, 2, '#2b5bd0'); p(0, 12, T, 1, '#e24a3b'); p(3, 13, 4, 2, '#1a2230'); p(9, 13, 4, 2, '#1a2230'); }
      else if (c === 'Y') { p(0, 10, T, 1, '#d9473b'); p(3, 12, 4, 3, '#9fc7d8'); p(9, 12, 4, 3, '#9fc7d8'); }
      else if (c === 'J') { p(0, 10, T, 2, '#e8a23a'); p(2, 12, 12, 3, '#9fc7d8'); }
      else if (c === 'V') { p(0, 10, T, 2, '#e24a3b'); p(2, 12, 12, 3, '#3a3f46'); }
      else if (c === 'W') { p(1, 11, 14, 5, '#5b5248'); for (let i = 12; i < 16; i += 2) p(1, i, 14, 1, '#4b443b'); }
      else {
        const lit = P.hash(gx, gy, 11) < (c === 'C' ? 0.3 : 0.22);
        p(3, 11, 4, 3, lit ? '#e7c96a' : '#1a2230'); p(9, 11, 4, 3, P.hash(gx, gy, 12) < 0.15 ? '#e7c96a' : '#1a2230');
      }
    }
  }

  function object(x, g, c, gx, gy) {
    const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    if (c === 'w') { p(0, 0, T, T, '#34373e'); if ('fok'.includes(at(g, gx, gy + 1))) p(0, 10, T, 6, '#b9bdb8'); p(0, 0, T, 1, '#44484f'); return; }
    if (c === 'h') { p(1, 2, 14, 12, '#7f868d'); p(1, 2, 14, 2, '#9aa1a8'); for (let i = 0; i < 4; i++) p(2 + i * 3, 5, 2, 3, ['#d0483b', '#e7c24a', '#3d8fd1', '#4fb07c'][(i + gx) % 4]); p(2, 9, 12, 1, '#5f666d'); p(3, 10, 3, 3, '#d9d9d0'); p(9, 10, 4, 3, '#c97a3d'); return; }
    if (c === 'v') { p(2, 1, 12, 14, '#a52d27'); p(3, 2, 7, 8, '#8fc5d6'); p(4, 4, 6, 1, '#5d8a99'); p(6, 3, 1, 6, '#e8f6fa'); p(11, 3, 2, 4, '#2a2e35'); p(4, 11, 6, 2, '#1a1c20'); return; }
    if (c === 'b') { p(3, 5, 10, 9, '#2f5a3a'); p(2, 3, 12, 3, '#3d7350'); p(4, 7, 1, 6, '#264a30'); p(8, 7, 1, 6, '#264a30'); return; }
    if (c === 'T') { p(7, 10, 2, 5, '#4a3523'); x.fillStyle = '#183e23'; x.beginPath(); x.arc(8, 7, 7, 0, 7); x.fill(); x.fillStyle = '#245a32'; x.beginPath(); x.arc(6, 5, 4, 0, 7); x.fill(); p(5, 3, 2, 1, '#327042'); return; }
    if (c === '=') { p(0, 5, T, 1, '#6e7880'); p(0, 10, T, 1, '#6e7880'); for (let i = 1; i < 16; i += 5) p(i, 3, 1, 10, '#808a92'); return; }
    if (c === 'L') { p(6, 13, 4, 2, '#3c4148'); p(7, 4, 2, 10, '#3c4148'); p(5, 2, 6, 3, '#5d636b'); p(6, 4, 4, 1, '#ffe9a8'); return; }
    if (c === 'r') {
      const inLobby = baseFor(g, gx, gy) === 'k';
      if (inLobby) { p(0, 3, T, 11, '#5b4636'); p(0, 3, T, 3, '#7a604b'); p(0, 13, T, 1, '#3e2f24'); }
      else { p(1, 5, 14, 2, '#7a5a3c'); p(1, 8, 14, 2, '#7a5a3c'); p(2, 10, 1, 4, '#3a3a3a'); p(13, 10, 1, 4, '#3a3a3a'); }
      return;
    }
    if (c === 'e') { p(1, 1, 14, 14, '#9aa1aa'); p(7, 1, 2, 14, '#6b727b'); p(5, 0, 6, 1, '#d9822b'); return; }
    if (c === 'X') { p(1, 2, 7, 6, '#7a5b3a'); p(8, 6, 7, 8, '#6b4e31'); p(2, 9, 6, 5, '#80613f'); p(1, 4, 7, 1, '#5b4229'); p(8, 9, 7, 1, '#5b4229'); p(0, 1, 16, 2, '#8a8f94'); return; }
    if (c === 'E') { p(0, 0, T, T, '#0e0f12'); for (let i = 0; i < 5; i++) p(0, i * 3, T, 2, ['#4a4e55', '#3c4047', '#2f3238', '#23262b', '#181a1e'][i]); return; }
    if (c === 'U') { for (let i = 0; i < 5; i++) p(1, 3 + i * 2.5, 14, 2, ['#c9ced4', '#b4b9bf', '#9ea3a9', '#898e94', '#747980'][i]); p(4, 0, 8, 3, '#2bb673'); p(5, 1, 6, 1, '#d6ffe9'); return; }
    if (c === 'F') { p(2, 1, 12, 14, '#d9dde0'); p(2, 1, 12, 1, '#f2f4f5'); p(3, 7, 10, 1, '#9aa1a8'); p(11, 3, 1, 3, '#7f868d'); p(11, 9, 1, 3, '#7f868d'); p(2, 14, 12, 1, '#6b7177'); return; }
    if (c === 'm') { p(1, 2, 14, 13, '#6b5440'); p(1, 2, 14, 1, '#8a6c52'); p(8, 3, 1, 11, '#4b3a2c'); p(2, 8, 13, 1, '#4b3a2c'); p(6, 5, 1, 2, '#c9b28a'); p(10, 5, 1, 2, '#c9b28a'); p(6, 10, 1, 2, '#c9b28a'); p(10, 10, 1, 2, '#c9b28a'); return; }
    if (c === 'l') { p(1, 1, 14, 14, '#5d6f80'); p(1, 1, 14, 1, '#7a8c9c'); p(5, 1, 1, 14, '#475766'); p(10, 1, 1, 14, '#475766'); for (const a of [2, 7, 12]) { p(a, 3, 2, 1, '#2d3742'); p(a, 5, 2, 1, '#2d3742'); p(a + 1, 8, 1, 2, '#c9ced4'); } return; }
    if (c === 'x') { p(1, 3, 14, 12, '#8a6a42'); p(1, 3, 14, 2, '#a5825a'); p(1, 8, 14, 1, '#6b5132'); p(7, 3, 2, 12, '#c9b07a'); p(1, 14, 14, 1, '#5b4428'); return; }
    if (c === 'y') { p(1, 2, 14, 13, '#c9ced4'); p(2, 3, 12, 4, '#f1f3f4'); p(1, 7, 14, 8, '#6d8fb2'); p(1, 7, 14, 1, '#86a6c6'); p(1, 14, 14, 1, '#4b5a6b'); return; }
    if (c === 'g') { p(4, 2, 8, 13, '#d9473b'); p(5, 3, 6, 4, '#1a1c20'); p(6, 4, 4, 1, '#6bd18a'); p(12, 5, 2, 7, '#2a2e35'); p(4, 14, 8, 1, '#7a2a24'); return; }
    if (c === 'O') { p(3, 4, 10, 10, '#3b4148'); p(3, 4, 10, 1, '#565e67'); p(5, 6, 6, 5, '#d9d9cf'); p(6, 8, 1, 2, '#2a2e35'); p(9, 8, 1, 2, '#2a2e35'); p(11, 5, 1, 1, '#ffcf4a'); return; }
    if (c === 'u') { p(1, 5, 14, 10, '#3f5d4e'); p(1, 5, 14, 2, '#5b8270'); p(1, 9, 14, 1, '#2c4337'); p(7, 7, 2, 3, '#d9c27a'); p(1, 14, 14, 1, '#22342b'); return; }
    if (c === 'c') {
      const col = carCol[Math.floor(P.hash(gx, gy, 3) * carCol.length)];
      p(1, 2, 30, 12, col); p(1, 2, 30, 1, '#ffffff22'); p(9, 3, 5, 10, '#1b2634'); p(14, 4, 8, 8, col); p(22, 4, 4, 8, '#1b2634');
      p(30, 3, 1, 2, '#f3e7a8'); p(30, 11, 1, 2, '#f3e7a8'); p(1, 3, 1, 2, '#c0392b'); p(1, 11, 1, 2, '#c0392b'); p(3, 14, 26, 1, '#00000055');
      if (P.hash(gx, gy, 4) < 0.5) { p(23, 5, 2, 2, '#9fb3c4'); p(24, 7, 1, 2, '#9fb3c4'); }
    }
  }

  // 맵 전체를 한 장의 캔버스로 미리 그린다 (문은 상태에 따라 world.js에서 따로 그림).
  P.renderMap = function () {
    const g = P.map.grid, W = P.map.W, H = P.map.H;
    const [c, x] = mk(W * T, H * T);
    for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
      const ch = g[gy][gx];
      x.save(); x.translate(gx * T, gy * T);
      if (BUILD.includes(ch)) building(x, g, ch, gx, gy);
      else {
        const b = WALK_BASE[ch] ? ch : baseFor(g, gx, gy);
        ground(x, b, gx, gy);
        if (WALK_BASE[ch]) decor(x, ch, gx, gy);
      }
      x.restore();
    }
    // 오브젝트는 바닥 위에 (자동차는 2칸이라 나중에)
    for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
      const ch = g[gy][gx];
      if (!BUILD.includes(ch) && !WALK_BASE[ch] && !DOORS.includes(ch)) { x.save(); x.translate(gx * T, gy * T); object(x, g, ch, gx, gy); x.restore(); }
    }
    return c;
  };

  // 문 (상태에 따라 열림/닫힘)
  P.drawDoor = function (x, ch, open, sx, sy) {
    const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(sx + a, sy + b, w, h); };
    if (ch === 'R') { if (open) { p(0, 0, T, T, '#4a433c'); p(0, 0, 2, T, '#6b737a'); } else { p(0, 0, T, T, '#6b737a'); p(1, 1, 14, 14, '#7c858c'); p(11, 7, 2, 2, '#d8d2b0'); p(0, 15, T, 1, '#3a3f44'); } }
    if (ch === 'D') { if (open) { p(0, 0, T, T, '#7c828b'); p(0, 0, 2, T, '#9ab3c2'); } else { p(0, 0, T, T, '#3e5566'); p(2, 1, 12, 14, '#7fa6b8'); p(4, 3, 2, 8, '#c9e2ec'); p(12, 7, 1, 3, '#d9d9d9'); } }
    if (ch === 'Q') { if (open) { p(0, 0, T, T, '#3a2f26'); p(0, 0, 3, T, '#7a5a3c'); } else { p(0, 0, T, T, '#6b4a30'); p(1, 1, 14, 14, '#7a5a3c'); p(3, 3, 10, 4, '#6b4a30'); p(3, 9, 10, 4, '#6b4a30'); p(12, 7, 2, 2, '#d8c27a'); } }
    if (ch === 'P') { if (open) { p(0, 0, T, T, '#2a2420'); p(1, 12, 6, 2, '#7a5b3a'); p(9, 2, 5, 2, '#7a5b3a'); } else { p(0, 0, T, T, '#2a2420'); p(0, 2, T, 3, '#8a6a42'); p(0, 7, T, 3, '#7a5b3a'); p(0, 12, T, 3, '#8a6a42'); p(3, 3, 1, 1, '#c9ced4'); p(12, 8, 1, 1, '#c9ced4'); p(5, 13, 1, 1, '#c9ced4'); } }
    if (ch === 'K') { if (!open) { p(1, 4, 14, 9, '#e8e2d0'); for (let i = 1; i < 15; i += 4) p(i, 4, 2, 9, '#d9473b'); p(1, 13, 2, 3, '#55595e'); p(13, 13, 2, 3, '#55595e'); } }
    if (ch === 'Z') { if (open) { p(0, 0, T, T, '#121315'); p(0, 0, T, 3, '#8a8f94'); } else { p(0, 0, T, T, '#8a8f94'); for (let i = 1; i < 16; i += 3) p(0, i, T, 1, '#6b7075'); p(0, 14, T, 2, '#55595e'); } }
  };

  /* ───────── 사진 (갤러리) ───────── */
  P.photoInfo = {
    old_track: { cap: '2022.05 · 체대 운동장', text: '시온이 학교 기록을 깬 날. 다들 뒤풀이 간다는데 시온은 굳이 나랑 운동장을 한 바퀴 더 걸었다.' },
    old_grad: { cap: '2023.02 · 내 졸업식', text: '시온이 꽃다발을 들고 왔다. 꽃을 고르는 데 한 시간 걸렸다고 했다.' },
    old_ticket: { cap: '2024.11 · 정기전 티켓', text: '체육대학교 농구 정기전. 시온 등번호 7. 끝내 가지 못한 경기다.' }
  };
  P.drawPhoto = function (id) {
    const [c, x] = mk(96, 72);
    const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const me = P.makeChar(Object.assign({}, P.playerSprite, { shirt: '#8a9bb0', shirt2: '#74859a', tie: false, bag: null }));
    const si = P.makeChar(P.characters.sion.sprite);
    if (id === 'old_track') {
      ['#f3b071', '#e98d6a', '#c96f72', '#8d5a7c', '#5b4a72'].forEach((col, i) => p(0, i * 8, 96, 8, col));
      p(70, 14, 12, 12, '#ffe3a1');
      p(0, 40, 96, 32, '#b5543f'); for (let i = 44; i < 72; i += 7) p(0, i, 96, 1, '#efe3d6');
      p(0, 38, 96, 3, '#3f6b45');
      x.drawImage(me.down[0], 28, 30, 32, 32); x.drawImage(si.down[0], 50, 28, 32, 32);
    } else if (id === 'old_grad') {
      p(0, 0, 96, 72, '#9fb6c9'); p(0, 0, 96, 30, '#c7d7e2'); p(8, 10, 80, 30, '#d9d2c4'); for (let i = 14; i < 88; i += 10) p(i, 14, 5, 8, '#7d8fa1');
      p(0, 46, 96, 26, '#6f8a5a');
      const gown = P.makeChar(Object.assign({}, P.playerSprite, { shirt: '#1c1d24', shirt2: '#121318', tie: false, bag: null }));
      x.drawImage(gown.down[0], 26, 32, 32, 32); x.drawImage(si.down[0], 50, 32, 32, 32);
      p(31, 30, 22, 3, '#121318'); p(41, 28, 4, 2, '#121318');
      p(56, 46, 10, 8, '#e9789a'); p(58, 44, 3, 3, '#f6d26b'); p(62, 45, 3, 3, '#ffffff'); p(59, 53, 4, 6, '#3f7a45');
    } else {
      p(0, 0, 96, 72, '#2c2622'); p(8, 14, 80, 44, '#efe3c7'); p(66, 14, 1, 44, '#b9a98a');
      for (let i = 16; i < 56; i += 4) p(66, i, 1, 2, '#efe3c7');
      p(12, 18, 50, 6, '#1f4a7a'); p(12, 28, 40, 3, '#6b5a44'); p(12, 34, 30, 3, '#6b5a44'); p(12, 46, 22, 6, '#c0392b');
      x.fillStyle = '#1f4a7a'; x.font = 'bold 12px monospace'; x.fillText('#7', 72, 42);
    }
    return c.toDataURL('image/png');
  };
})(window.POL);

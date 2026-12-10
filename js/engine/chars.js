/* 인물 도트 (32×32 픽셀).
   평면 색으로 밑그림을 그린 뒤 자동으로 1px 어두운 외곽선을 두르고, 발밑에 그림자를 깐다.
   방향: down, up, left (right는 left를 뒤집어 만든다).
   걷기 프레임: 0 서기, 1 왼발, 2 지나감, 3 오른발 → 걸을 때는 1,2,3,2 순서로 돈다.
   자세: reach[방향] 팔 뻗기·붙잡기 1장, crouch[방향] 웅크리기 4장.
   외형 옵션 (o): skin, hair, hairStyle(neat·short·spiky·messy·pony·bob·long), shirt, shirt2, pants, shoe,
     accent, outfit(office·track·vest·police·gown·hoodie·uniform), tie, bag, hat(police·beanie·bandage),
     tall, skirt, zombie, blood, eye */
(function (P) {
  const S = 32;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };

  // 색을 어둡게(k<0) 또는 밝게(k>0)
  function tone(hex, k) {
    let h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h.slice(0, 6), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
  }
  P.tone = tone;

  // 불투명 픽셀 둘레에 외곽선
  function outline(c, col) {
    const x = c.getContext('2d'), d = x.getImageData(0, 0, S, S).data;
    const solid = (i, j) => i >= 0 && j >= 0 && i < S && j < S && d[(j * S + i) * 4 + 3] > 140;
    x.fillStyle = col;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      if (!solid(i, j) && (solid(i - 1, j) || solid(i + 1, j) || solid(i, j - 1) || solid(i, j + 1))) x.fillRect(i, j, 1, 1);
    }
  }

  function figure(x, o, dir, f, pose) {
    const p = (a, b, w, h, c) => { if (w > 0 && h > 0) { x.fillStyle = c; x.fillRect(a, b, w, h); } };
    const Z = !!o.zombie;
    const skin = o.skin, skD = tone(skin, -0.16), skL = tone(skin, 0.12);
    const hair = o.hair, hD = tone(hair, -0.3), hL = tone(hair, 0.28);
    const sh = o.shirt, shD = tone(sh, -0.2), shL = tone(sh, 0.14);
    const s2 = o.shirt2 || shD;
    const pa = o.pants, paD = tone(pa, -0.25), paL = tone(pa, 0.12);
    const shoe = o.shoe || '#1b1c22', shoeL = tone(shoe, 0.25);
    const eye = o.eye || '#1a1416';
    const blood = '#7a1c18', bloodL = '#a3302a';
    const bob = (f === 1 || f === 3) ? 1 : 0;
    const up = o.tall ? 1 : 0;           // 키가 큰 인물은 머리가 1px 위
    const hy = 3 - up + bob;              // 머리 위쪽
    const ty = 14 - up + bob;             // 몸통 위쪽
    const tb = 22 + bob;                  // 몸통 아래(허리)
    const side = dir === 'left';
    const reach = pose === 'reach';
    const zs = Z ? 1 : 0;                 // 좀비는 고개를 숙인다

    /* ── 다리 ── */
    if (!side) {
      const lift = [[0, 0], [1, -1], [0, 0], [-1, 1]][f]; // 왼다리, 오른다리 길이 차 (아래쪽 시점은 앞으로 나온 다리가 길다)
      const lb = dir === 'down' ? 27 + lift[0] : 27 - lift[0], rb = dir === 'down' ? 27 + lift[1] : 27 - lift[1];
      const leg = (lx, bottom) => {
        if (o.outfit === 'gown' || o.skirt) { p(lx, tb + 1, 4, bottom - tb, skin); p(lx + 3, tb + 1, 1, bottom - tb, skD); }
        else { p(lx, tb + 1, 4, bottom - tb, pa); p(lx + 3, tb + 1, 1, bottom - tb, paD); p(lx, tb + 1, 1, bottom - tb, paL); }
        if (o.outfit === 'gown') { p(lx, bottom, 4, 2, tone(skin, 0.05)); p(lx, bottom + 1, 4, 1, skD); }
        else { p(lx, bottom, 4, 2, shoe); p(lx, bottom, 4, 1, shoeL); }
      };
      leg(11, lb); leg(17, rb);
      if (o.outfit !== 'gown' && !o.skirt) p(11, tb, 10, 2, pa); // 골반
    } else {
      const L = [[13, 15], [10, 17], [14, 14], [17, 11]][f]; // [앞다리 x, 뒷다리 x]
      const leg = (lx, back) => {
        const c = o.outfit === 'gown' || o.skirt ? (back ? skD : skin) : (back ? paD : pa);
        p(lx, tb + 1, 4, 27 - tb, c);
        if (o.outfit === 'gown') p(lx - 1, 27, 5, 2, back ? skD : tone(skin, 0.05));
        else { p(lx - 1, 27, 5, 2, back ? tone(shoe, -0.2) : shoe); if (!back) p(lx - 1, 27, 5, 1, shoeL); }
      };
      leg(L[1], true); leg(L[0], false);
      if (o.outfit !== 'gown' && !o.skirt) p(12, tb, 8, 2, pa);
    }

    /* ── 뒤쪽 팔 (옆모습) ── */
    if (side) {
      const sw = [0, 2, 0, -2][f];
      if (Z || reach) { p(9, ty + 3, 6, 2, tone(o.outfit === 'gown' ? sh : s2, -0.25)); p(reach ? 5 : 7, ty + 3, reach ? 4 : 2, 2, skD); }
      else { p(16 + sw, ty + 1, 3, 6, tone(s2, -0.25)); p(16 + sw, ty + 7, 3, 2, skD); }
    }

    /* ── 몸통 ── */
    if (!side) {
      p(11, ty, 10, 1, sh); p(10, ty + 1, 12, tb - ty - 1, sh);
      p(20, ty + 1, 2, tb - ty - 1, shD); p(10, ty + 1, 1, tb - ty - 2, shL); p(10, tb - 1, 12, 1, shD);
      if (o.outfit === 'gown') { p(9, tb - 3, 14, 4, sh); p(20, tb - 3, 3, 4, shD); for (let i = 0; i < 4; i++) p(11 + i * 3, ty + 3 + (i % 2) * 3, 1, 1, s2); p(11 + 1, tb - 1, 1, 1, s2); }
      if (o.skirt) { p(10, tb - 1, 12, 4, o.skirt); p(19, tb - 1, 3, 4, tone(o.skirt, -0.2)); }
    } else {
      p(12, ty, 7, 1, sh); p(12, ty + 1, 8, tb - ty - 1, sh); p(18, ty + 1, 2, tb - ty - 1, shD); p(12, tb - 1, 8, 1, shD);
      if (o.outfit === 'gown') { p(11, tb - 3, 10, 4, sh); p(18, tb - 3, 3, 4, shD); p(14, ty + 4, 1, 1, s2); p(16, ty + 7, 1, 1, s2); }
      if (o.skirt) { p(11, tb - 1, 10, 4, o.skirt); p(18, tb - 1, 3, 4, tone(o.skirt, -0.2)); }
    }

    /* ── 옷 디테일 ── */
    const front = dir === 'down';
    if (o.outfit === 'office' || o.tie) {
      if (front) { p(13, ty, 6, 2, '#f2f4f6'); p(15, ty + 1, 2, 1, '#d9dde2'); }
      if (o.tie && front) { p(15, ty + 1, 2, 1, tone(o.accent, -0.2)); p(15, ty + 2, 2, 5, o.accent); p(16, ty + 2, 1, 5, tone(o.accent, -0.25)); p(15, ty + 7, 2, 1, tone(o.accent, -0.25)); if (Z) { p(14, ty + 2, 1, 2, o.accent); } }
      if (o.tie && side) { p(12, ty + 1, 1, 5, o.accent); }
      if (front) { p(15, ty + 9, 1, 1, shD); p(15, ty + 11, 1, 1, shD); } // 단추
    }
    if (o.outfit === 'track') {
      if (front) { p(15, ty, 2, tb - ty, tone(sh, 0.35)); p(13, ty, 6, 1, s2); }
      if (side) p(12, ty, 2, 2, s2);
    }
    if (o.outfit === 'vest') {
      if (front) { p(13, ty, 6, tb - ty - 1, s2); p(13, ty, 1, tb - ty - 1, tone(s2, -0.12)); p(18, ty + 3, 2, 2, o.accent); }
      else if (side) { p(12, ty, 2, tb - ty - 1, s2); }
      else { p(10, ty, 12, 2, s2); }
    }
    if (o.outfit === 'police') {
      const neon = '#c9df3c', neonD = '#9fb12b';
      if (!side) { p(10, ty + 2, 12, 6, neon); p(20, ty + 2, 2, 6, neonD); p(10, ty + 5, 12, 1, '#e8eef0'); if (front) { p(15, ty, 2, tb - ty, tone(sh, -0.3)); p(12, ty + 3, 2, 1, '#e0b84a'); } }
      else { p(12, ty + 2, 8, 6, neon); p(18, ty + 2, 2, 6, neonD); p(12, ty + 5, 8, 1, '#e8eef0'); }
      if (!side) p(10, tb - 2, 12, 1, '#16181c'); else p(12, tb - 2, 8, 1, '#16181c'); // 벨트
    }
    if (o.outfit === 'hoodie') {
      if (front) { p(12, ty, 8, 2, shD); p(14, ty + 2, 1, 3, '#e6e6e6'); p(17, ty + 2, 1, 3, '#e6e6e6'); p(12, tb - 5, 8, 3, shD); p(12, tb - 5, 8, 1, tone(sh, -0.3)); }
      if (dir === 'up') { p(11, ty - 1, 10, 4, shD); p(12, ty, 8, 2, tone(sh, -0.3)); }
    }
    if (o.outfit === 'uniform' && front) { p(13, ty, 6, 2, '#f2f4f6'); p(15, ty + 1, 2, 3, o.accent); }
    // 가방 끈 (메신저백)
    if (o.bag && !Z) {
      if (front) { for (let i = 0; i < 8; i++) p(20 - i, ty + 1 + i, 2, 1, tone(o.bag, -0.1)); }
      else if (dir === 'up') { for (let i = 0; i < 8; i++) p(11 + i, ty + 1 + i, 2, 1, tone(o.bag, -0.1)); }
    }
    // 좀비: 찢어진 옷, 피
    if (Z) {
      if (!side) { p(12, ty + 6, 2, 1, skin); p(18, ty + 4, 1, 2, skin); p(16, tb - 2, 3, 1, skin); }
      else { p(14, ty + 5, 2, 1, skin); }
      const bl = o.blood || 0;
      if (!side) { p(13, ty + 2, 3, 2, blood); p(12, ty + 4, 2, 1, bloodL); if (bl > 1) { p(18, ty + 7, 2, 2, blood); p(11, tb - 2, 2, 1, blood); } }
      else { p(13, ty + 2, 2, 3, blood); }
    }

    /* ── 팔 ── */
    const sleeve = o.outfit === 'gown' ? sh : (o.outfit === 'vest' ? s2 : o.outfit === 'police' ? '#c9df3c' : sh);
    const slD = tone(sleeve, -0.2);
    if (!side) {
      if (Z || reach) {
        // 앞으로 뻗은 팔: 위쪽 시점은 몸 앞(아래)으로, 등 시점은 위로
        const ext = reach ? 4 : 2;
        if (front) {
          p(8, ty + 1, 3, 4, sleeve); p(21, ty + 1, 3, 4, slD);
          p(9, ty + 5, 3, 3 + ext, tone(sleeve, -0.05)); p(20, ty + 5, 3, 3 + ext, slD);
          p(9, ty + 8 + ext, 3, 2, skin); p(20, ty + 8 + ext, 3, 2, skD);
          if (reach) { p(9, ty + 10 + ext, 1, 1, skin); p(11, ty + 10 + ext, 1, 1, skin); p(20, ty + 10 + ext, 1, 1, skD); p(22, ty + 10 + ext, 1, 1, skD); }
        } else {
          p(8, ty + 1, 3, 4, sleeve); p(21, ty + 1, 3, 4, slD);
          p(7, ty - 2 - ext, 3, 4, sleeve); p(22, ty - 2 - ext, 3, 4, slD); p(7, ty - 4 - ext, 3, 2, skin); p(22, ty - 4 - ext, 3, 2, skD);
        }
      } else {
        const sw = [[0, 0], [1, -1], [0, 0], [-1, 1]][f]; // 다리와 반대로 흔든다
        const la = front ? -sw[0] : sw[0], ra = front ? -sw[1] : sw[1];
        p(7, ty + 1, 3, 6 + la, sleeve); p(7, ty + 1, 1, 5 + la, tone(sleeve, 0.12)); p(7, ty + 7 + la, 3, 2, skin);
        p(22, ty + 1, 3, 6 + ra, slD); p(22, ty + 7 + ra, 3, 2, skD);
        if (o.outfit === 'track') { p(7, ty + 1, 1, 6 + la, s2); p(24, ty + 1, 1, 6 + ra, s2); }
        if (o.bag && front) { p(6, ty + 5, 4, 5, o.bag); p(6, ty + 5, 4, 1, tone(o.bag, 0.2)); p(6, ty + 9, 4, 1, tone(o.bag, -0.3)); }
      }
    } else {
      const sw = [0, -2, 0, 2][f];
      if (Z || reach) {
        const len = reach ? 9 : 6;
        p(14 - len, ty + 2, len + 2, 3, sleeve); p(14 - len, ty + 4, len + 2, 1, slD); p(12 - len, ty + 2, 2, 3, skin);
        if (reach) { p(11 - len, ty + 2, 1, 1, skin); p(11 - len, ty + 4, 1, 1, skin); }
      } else {
        p(14 + sw, ty + 1, 3, 6, sleeve); p(16 + sw, ty + 1, 1, 6, slD); p(14 + sw, ty + 7, 3, 2, skin);
        if (o.outfit === 'track') p(14 + sw, ty + 1, 1, 6, s2);
        if (o.bag) { p(18, ty + 5, 3, 5, o.bag); p(18, ty + 5, 3, 1, tone(o.bag, 0.2)); }
      }
    }

    /* ── 머리 ── */
    const H = hy + zs;
    if (!side) {
      const back = dir === 'up';
      // 얼굴(또는 뒤통수) 바탕
      p(11, H, 10, 1, skin); p(10, H + 1, 12, 9, skin); p(11, H + 10, 10, 1, skin);
      p(21, H + 1, 1, 9, skD); p(11, H + 10, 10, 1, skD);
      p(9, H + 5, 1, 2, skD); p(22, H + 5, 1, 2, skD); // 귀
      p(14, H + 11, 4, 1, skD); // 목
      if (!back) {
        // 눈썹, 눈, 입
        const eyeW = Z ? '#d8d2b4' : eye;
        p(12, H + 4, 3, 1, hD); p(18, H + 4, 3, 1, hD);
        p(12, H + 6, 2, 2, eyeW); p(18, H + 6, 2, 2, eyeW);
        if (Z) { p(13, H + 7, 1, 1, '#b3261c'); p(18, H + 7, 1, 1, '#b3261c'); p(15, H + 8, 2, 2, '#2c1010'); p(15, H + 9, 1, 1, bloodL); p(11, H + 7, 1, 2, tone(skin, -0.3)); p(20, H + 2, 1, 2, tone(skin, -0.3)); }
        else { p(12, H + 6, 1, 1, '#ffffff'); p(18, H + 6, 1, 1, '#ffffff'); p(15, H + 9, 2, 1, tone(skin, -0.32)); if (o.blush) { p(11, H + 8, 1, 1, '#e79a94'); p(20, H + 8, 1, 1, '#e79a94'); } }
        p(15, H + 7, 1, 1, skD); // 코
      }
      // 머리카락
      const st = o.hairStyle || 'short';
      p(12, H - 1, 8, 1, hair); p(11, H, 10, 1, hair); p(10, H + 1, 12, back ? 8 : 3, hair);
      p(10, H + 1, 1, back ? 8 : 5, hair); p(21, H + 1, 1, back ? 8 : 5, hD);
      if (back) { p(11, H + 9, 10, 1, hD); p(12, H + 1, 1, 6, hL); p(13, H, 2, 1, hL); }
      else {
        p(13, H, 3, 1, hL); p(12, H + 1, 2, 1, hL);
        if (st === 'neat') { p(11, H + 4, 6, 1, hair); p(11, H + 4, 2, 1, hair); p(17, H + 4, 1, 1, hD); }
        else if (st === 'short') { p(11, H + 4, 1, 1, hair); p(13, H + 4, 2, 1, hair); p(16, H + 4, 1, 1, hair); p(19, H + 4, 2, 1, hair); }
        else if (st === 'spiky') { p(11, H + 4, 2, 1, hair); p(14, H + 4, 1, 1, hair); p(16, H + 4, 2, 1, hair); p(20, H + 4, 1, 1, hair); }
        else if (st === 'bob') { p(11, H + 4, 10, 1, hair); }
        else if (st === 'pony') { p(11, H + 4, 4, 1, hair); p(18, H + 4, 3, 1, hair); }
        else if (st === 'long') { p(11, H + 4, 3, 1, hair); p(17, H + 4, 4, 1, hair); }
        else if (st === 'messy') { p(12, H + 4, 1, 1, hair); p(15, H + 4, 2, 1, hair); p(19, H + 4, 1, 1, hair); }
      }
      if (st === 'spiky') { p(12, H - 2, 1, 1, hair); p(15, H - 2, 2, 1, hair); p(19, H - 2, 1, 1, hair); p(22, H + 1, 1, 1, hair); }
      if (st === 'messy') { p(11, H - 2, 1, 1, hair); p(17, H - 2, 1, 1, hair); p(9, H + 2, 1, 2, hair); p(22, H + 3, 1, 2, hair); }
      if (st === 'bob') { p(9, H + 2, 2, 9, hair); p(21, H + 2, 2, 9, hD); if (back) p(10, H + 9, 12, 2, hair); }
      if (st === 'long') { p(8, H + 3, 3, 13, hair); p(21, H + 3, 3, 13, hD); if (back) p(10, H + 9, 12, 8, hair); }
      if (st === 'pony') { if (back) { p(14, H + 9, 4, 8, hair); p(15, H + 9, 1, 7, hL); p(14, H + 8, 4, 1, o.accent || '#d0d0d0'); } else { p(22, H + 4, 2, 6, hD); } }
      // 모자
      if (o.hat === 'police') {
        p(10, H - 2, 12, 5, '#1d2a4a'); p(10, H + 2, 12, 1, '#121a30'); p(12, H - 2, 8, 1, '#2a3a62');
        if (!back) { p(15, H - 1, 2, 2, '#e0b84a'); p(9, H + 3, 14, 1, '#0d1220'); }
      } else if (o.hat === 'beanie') {
        p(10, H - 2, 12, 5, o.accent); p(10, H + 2, 12, 1, tone(o.accent, -0.25)); p(12, H - 3, 8, 1, o.accent); p(13, H - 1, 2, 1, tone(o.accent, 0.25));
      } else if (o.hat === 'bandage') {
        p(10, H + 2, 12, 2, '#e8e6de'); p(10, H + 3, 12, 1, '#c9c6bb'); p(18, H + 2, 2, 1, blood);
      }
    } else {
      // 옆모습 (왼쪽을 본다)
      p(11, H, 8, 1, skin); p(10, H + 1, 10, 9, skin); p(11, H + 10, 8, 1, skD); p(18, H + 1, 2, 9, skD);
      p(9, H + 6, 1, 2, skin); // 코
      p(14, H + 11, 4, 1, skD);
      const eyeW = Z ? '#d8d2b4' : eye;
      p(11, H + 4, 3, 1, hD);
      p(11, H + 6, 2, 2, eyeW);
      if (Z) { p(11, H + 7, 1, 1, '#b3261c'); p(10, H + 9, 2, 1, '#2c1010'); } else { p(11, H + 6, 1, 1, '#ffffff'); p(10, H + 9, 2, 1, tone(skin, -0.3)); }
      p(16, H + 5, 2, 3, skD); // 귀
      const st = o.hairStyle || 'short';
      p(12, H - 1, 8, 1, hair); p(10, H, 11, 1, hair); p(10, H + 1, 12, 3, hair); p(15, H + 1, 7, 4, hair); p(18, H + 4, 4, 5, hair); p(20, H + 1, 2, 8, hD);
      p(10, H + 4, 2, 1, hair); p(13, H, 3, 1, hL); p(11, H + 1, 2, 1, hL);
      if (st === 'spiky') { p(12, H - 2, 1, 1, hair); p(16, H - 2, 2, 1, hair); p(21, H - 1, 1, 1, hair); }
      if (st === 'messy') { p(14, H - 2, 1, 1, hair); p(22, H + 2, 1, 2, hair); p(19, H + 9, 2, 1, hair); }
      if (st === 'bob') { p(15, H + 4, 7, 7, hair); p(20, H + 4, 2, 7, hD); }
      if (st === 'long') { p(15, H + 4, 7, 13, hair); p(20, H + 4, 2, 13, hD); }
      if (st === 'pony') { p(21, H + 3, 3, 8, hair); p(22, H + 4, 1, 6, hL); p(21, H + 2, 2, 1, o.accent || '#d0d0d0'); }
      if (o.hat === 'police') { p(10, H - 2, 12, 5, '#1d2a4a'); p(10, H + 2, 12, 1, '#121a30'); p(7, H + 3, 6, 1, '#0d1220'); p(12, H - 1, 2, 2, '#e0b84a'); }
      else if (o.hat === 'beanie') { p(10, H - 2, 12, 5, o.accent); p(10, H + 2, 12, 1, tone(o.accent, -0.25)); }
      else if (o.hat === 'bandage') { p(10, H + 2, 12, 2, '#e8e6de'); p(13, H + 2, 2, 1, blood); }
      if (Z) p(13, H + 8, 2, 1, tone(skin, -0.3));
    }
  }

  function frame(o, dir, f, pose) {
    const [fc, fx] = mk(S, S);
    figure(fx, o, dir, f, pose);
    outline(fc, o.zombie ? '#0f0d0c' : '#120e12');
    const [c, x] = mk(S, S);
    x.fillStyle = 'rgba(0,0,0,.32)'; x.fillRect(10, 28, 12, 3); x.fillRect(12, 31, 8, 1); x.fillRect(9, 29, 14, 1);
    x.drawImage(fc, 0, 0);
    return c;
  }
  const flip = src => { const [c, x] = mk(S, S); x.translate(S, 0); x.scale(-1, 1); x.drawImage(src, 0, 0); return c; };
  // 웅크리기: 윗몸을 4px 내리고 다리를 접는다
  function crouchOf(src) {
    const [c, x] = mk(S, S);
    x.drawImage(src, 0, 23, S, 9, 0, 26, S, 6);
    x.drawImage(src, 0, 0, S, 23, 0, 4, S, 23);
    return c;
  }

  P.makeChar = function (o) {
    const out = { reach: {}, crouch: {} };
    ['down', 'up', 'left'].forEach(d => {
      out[d] = [0, 1, 2, 3].map(f => frame(o, d, f));
      out.reach[d] = frame(o, d, 0, 'reach');
    });
    out.right = out.left.map(flip);
    out.reach.right = flip(out.reach.left);
    ['down', 'up', 'left', 'right'].forEach(d => { out.crouch[d] = out[d].map(crouchOf); });
    return out;
  };
  // 걸을 때 프레임 순서
  P.walkFrame = t => [1, 2, 3, 2][Math.floor(t) % 4];
})(window.POL);

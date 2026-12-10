/* 오프닝 영상: 그날 밤 회사에서 무슨 일이 있었는지 픽셀 장면 여섯 개로 보여 준다.
   클릭·Space·Enter·E: 다음 (자막이 다 안 나왔으면 먼저 다 보여 줌) · Esc: 건너뛰기 */
(function (P) {
  const CW = 640, CH = 360, T = 32;
  let rider = null, el = null, cv = null, x = null, idx = 0, t0 = 0, raf = 0, typed = 0, done = null, scenes = [];

  const p = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
  const txt = (s, a, b, c, size, align) => { x.font = `${size || 10}px "Galmuri11","Galmuri9",monospace`; x.textAlign = align || 'left'; x.fillStyle = c; x.fillText(s, a, b); x.textAlign = 'left'; };
  const glow = (gx, gy, r, col) => { const g = x.createRadialGradient(gx, gy, 0, gx, gy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(gx - r, gy - r, r * 2, r * 2); };
  const dark = a => { x.fillStyle = `rgba(3,6,14,${a})`; x.fillRect(0, 0, CW, CH); };
  // 월드 지도 일부를 잘라 배경으로 (tx, ty: 왼쪽 위 칸)
  // 2배로 확대해서 그린다 (z): 지도 조각과 인물 모두
  const Z = 2;
  const crop = (tx, ty) => { x.imageSmoothingEnabled = false; x.drawImage(P.W.mapCanvas(), tx * T, ty * T, CW / Z, CH / Z, 0, 0, CW, CH); };
  const spr = (img, wx, wy, tx, ty) => x.drawImage(img, Math.round(((wx - tx) * T - 16) * Z), Math.round(((wy - ty) * T - 26) * Z), 32 * Z, 32 * Z);
  const sx = (wx, tx) => (wx - tx) * T * Z;

  const SCENES = [
    { time: '21:40', cap: '주간 보고 자료를 붙잡고 남아 있던 야근. 7층에는 나와 박 대리, 신입 하은 씨, 그리고 회의실의 팀장님뿐이었다.',
      draw(t) {
        const oy = 64, tx = 8.6 + Math.min(1, t / 8) * 0.6, ty = oy + 6.4;
        crop(tx, ty);
        const S = P.sprites;
        spr(S.player.up[0], 11.5, oy + 10.6, tx, ty);
        spr(S.cw.park.up[0], 17.5, oy + 10.6, tx, ty);
        spr(S.cw.yoon.down[0], 16.5, oy + 7.5, tx, ty);
        dark(0.6);
        x.globalCompositeOperation = 'lighter';
        glow(sx(11.5, tx), sx(oy + 9.4, ty), 130, 'rgba(120,170,230,0.32)');
        glow(sx(17.5, tx), sx(oy + 9.4, ty), 100, 'rgba(120,170,230,0.2)');
        glow(sx(16.5, tx), sx(oy + 8.4, ty), 90, 'rgba(120,170,230,0.16)');
        x.globalCompositeOperation = 'source-over';
        if (Math.floor(t * 2) % 2) p(sx(11.4, tx), sx(oy + 9.25, ty), 6, 2, '#cfe6ff'); // 깜빡이는 커서
      } },
    { time: '22:05', cap: '탕비실 TV에서 속보가 흘러나왔다. 「서울 도심 곳곳에서 원인 불명의 폭력 사태… 시민 여러분은 실내에 머무르시고…」',
      draw(t) {
        p(0, 0, CW, CH, '#141820');
        for (let i = 0; i < CW; i += 32) p(i, 0, 1, CH, '#181d26');
        p(0, 280, CW, 80, '#20252e');
        // TV
        const fx = 120, fy = 40, fw = 400, fh = 225;
        p(fx - 10, fy - 10, fw + 20, fh + 20, '#0b0d10'); p(fx - 10, fy - 10, fw + 20, 2, '#2a2f36');
        const fl = 0.85 + Math.sin(t * 23) * 0.05;
        p(fx, fy, fw, fh, `rgba(40,62,96,${fl})`);
        p(fx, fy, fw, 40, '#1c2c46');
        p(fx + 14, fy + 12, 60, 18, '#d9473b'); txt('속보', fx + 44, fy + 26, '#fff', 12, 'center');
        txt('LIVE', fx + fw - 50, fy + 26, '#ff6b5c', 10);
        // 앵커 실루엣과 뒤의 화면
        p(fx + 230, fy + 60, 150, 100, '#2d4466');
        for (let i = 0; i < 6; i++) p(fx + 240 + i * 22, fy + 120 - (i % 3) * 14, 14, 40 + (i % 3) * 14, '#22344f');
        if (Math.floor(t * 3) % 2) p(fx + 300, fy + 90, 6, 6, '#ff5a4a');
        p(fx + 70, fy + 80, 60, 70, '#1a2233'); p(fx + 85, fy + 58, 30, 30, '#c9a488'); p(fx + 83, fy + 54, 34, 10, '#1e1a1c'); p(fx + 95, fy + 96, 10, 30, '#8a2a2a');
        // 아래 자막띠
        p(fx, fy + fh - 46, fw, 46, '#0c1626'); p(fx, fy + fh - 46, fw, 3, '#d9473b');
        const tick = '서울 전역 원인 불명 폭력 사태 · 외출 자제 당부 · 강남·종로 일대 교통 통제 · 낯선 사람과의 접촉을 피하십시오 · ';
        x.save(); x.beginPath(); x.rect(fx, fy + fh - 43, fw, 43); x.clip();
        txt(tick + tick, fx + fw - ((t * 70) % 900), fy + fh - 18, '#ffffff', 13);
        x.restore();
        glow(320, 150, 300, 'rgba(70,110,170,0.12)');
      } },
    { time: '22:21', cap: '창밖으로 사이렌이 끝없이 울렸다. 큰길의 불빛이 하나둘 멈춰 섰다.',
      draw(t) {
        p(0, 0, CW, CH, '#0a0f1a');
        for (let i = 0; i < 40; i++) { const h = 40 + ((i * 37) % 120), w = 20 + ((i * 13) % 24), bx = (i * 29) % 680 - 20; p(bx, 250 - h, w, h + 40, i % 2 ? '#0f1724' : '#121b2a'); for (let k = 0; k < 6; k++) if ((i * 7 + k * 3) % 5 === 0) p(bx + 4 + (k % 2) * 8, 256 - h + Math.floor(k / 2) * 14, 3, 4, '#e7c96a'); }
        p(0, 270, CW, 90, '#1a1d22');
        for (let i = 0; i < 9; i++) { const cx = 30 + i * 72, cy = 300 + (i % 2) * 18; p(cx, cy, 30, 10, '#2a2d33'); p(cx + 26, cy + 2, 4, 3, '#f3e7a8'); }
        // 경광등
        [[120, 296], [380, 314], [520, 300]].forEach(([a, b], i) => { const on = Math.floor(t * 6 + i) % 2; glow(a, b, 70, on ? 'rgba(230,60,50,0.45)' : 'rgba(60,110,240,0.45)'); p(a - 4, b - 3, 8, 4, on ? '#ff5a4a' : '#5a8aff'); });
        // 연기
        for (let i = 0; i < 5; i++) glow(200 + i * 14 + Math.sin(t + i) * 6, 200 - i * 26 - (t * 8) % 30, 40, 'rgba(90,90,100,0.18)');
        // 창틀
        p(0, 0, CW, 14, '#3a3f48'); p(0, CH - 20, CW, 20, '#8d939c'); for (let i = 0; i <= 4; i++) p(i * 160 - 4, 0, 8, CH, '#3a3f48');
        // 유리에 비친 내 모습
        x.globalAlpha = 0.16; x.drawImage(P.sprites.player.down[0], 280, 150, 96, 96); x.globalAlpha = 1;
      } },
    { time: '22:29', cap: '1층에서 비명이 올라왔다. 바닥에 쓰러져 있던 경비 아저씨가… 천천히 일어났다.',
      draw(t) {
        const tx = 46, ty = 6.2;
        crop(tx, ty);
        const g = P.sprites.zombies.guard;
        const gx = sx(51, tx), gy = sx(9.5, ty);
        x.save(); x.translate(gx, gy); x.scale(Z, Z);
        if (t < 1.6) { x.translate(0, -4); x.rotate(Math.PI / 2); x.drawImage(g.down[0], -16, -26); }
        else x.drawImage(t < 2.4 ? g.down[0] : g.reach.right, -16, -26);
        x.restore();
        // 도망치는 사람
        const run = Math.min(1, t / 3);
        if (!rider) rider = P.makeChar({ skin: '#dcb492', hair: '#2a2420', shirt: '#d9a83a', shirt2: '#8a6a2a', pants: '#2c2f36', accent: '#2a2a2e', hairStyle: 'short', outfit: 'hoodie', hat: 'beanie' });
        spr(rider.left[P.walkFrame(t * 8)], 57 - run * 8, 11.4, tx, ty); // 배달 왔다가 도망치는 사람
        dark(0.55);
        glow(gx, gy - 20, 120, 'rgba(160,40,40,0.25)');
        for (let i = 0; i < 4; i++) p(gx - 44 + i * 26 + (i % 2) * 6, gy + 8 + (i % 2) * 10, 10, 6, '#5a1414');
        if (t > 2.4 && Math.floor(t * 8) % 2) { p(gx - 3, gy - 92, 6, 16, '#ff2a2a'); p(gx - 3, gy - 72, 6, 6, '#ff2a2a'); }
        if (Math.floor(t * 9) % 7 === 0) { x.fillStyle = 'rgba(255,255,255,0.04)'; x.fillRect(0, 0, CW, CH); }
      } },
    { time: '22:31', cap: '그리고 사무실의 모든 휴대폰이 한꺼번에 울리기 시작했다.',
      draw(t) {
        p(0, 0, CW, CH, '#07090d');
        const shake = Math.sin(t * 60) * (t % 1.2 < 0.5 ? 2 : 0);
        const ox = 220 + shake, oy = 20;
        p(ox - 6, oy - 6, 212, 352, '#1a1c20'); p(ox, oy, 200, 340, '#0c0e12');
        txt('22:31', ox + 100, oy + 64, '#e8edf0', 30, 'center');
        txt('12월 9일', ox + 100, oy + 84, '#8a9098', 10, 'center');
        const cards = [
          ['#d2493d', '긴급재난문자', '서울 전역에서 원인 불명의 폭력 사태가…'],
          ['#1fb39b', '도란톡 · 해온물산 영업2팀', '오미경 과장: 다들 뉴스 봤어요?'],
          ['#3e7bfa', '메시지 · 차시온', '살아 있으면 답장해.']
        ];
        cards.forEach((c, i) => {
          const at = 0.5 + i * 0.9; if (t < at) return;
          const a = Math.min(1, (t - at) * 4), cy = oy + 110 + i * 62 + (1 - a) * 10;
          x.globalAlpha = a;
          p(ox + 10, cy, 180, 52, '#1c1f25'); p(ox + 10, cy, 3, 52, c[0]);
          txt(c[1], ox + 20, cy + 18, '#aab1ba', 9);
          txt(c[2].length > 17 ? c[2].slice(0, 17) + '…' : c[2], ox + 20, cy + 38, '#ffffff', 11);
          x.globalAlpha = 1;
        });
        // 주변 책상의 다른 휴대폰들도 울린다
        [[60, 260], [540, 90], [120, 80], [560, 280]].forEach(([a, b], i) => { if (Math.floor(t * 5 + i) % 2) { p(a, b, 24, 40, '#1c1f25'); p(a + 3, b + 4, 18, 30, ['#d2493d', '#1fb39b', '#3e7bfa', '#d2493d'][i]); glow(a + 12, b + 20, 40, 'rgba(255,255,255,0.08)'); } else p(a, b, 24, 40, '#14161a'); });
      } },
    { time: '', cap: '', title: true,
      draw(t) {
        p(0, 0, CW, CH, '#05080d');
        x.globalAlpha = Math.min(1, t * 0.8);
        txt('CHAPTER 01', CW / 2, 160, '#9be5c9', 14, 'center');
        txt((P.chapters[1] && P.chapters[1].title) || '', CW / 2, 200, '#ffffff', 30, 'center');
        txt('THE PROOF OF LIFE · 생존 신고', CW / 2, 240, '#6f8086', 10, 'center');
        x.globalAlpha = 1;
      } }
  ];

  function frame(now) {
    if (!el) return;
    const t = (now - t0) / 1000, sc = scenes[idx];
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    sc.draw(t);
    if (t < 0.4) { x.fillStyle = `rgba(0,0,0,${1 - t / 0.4})`; x.fillRect(0, 0, CW, CH); }
    // 자막 타자
    const full = sc.cap;
    typed = Math.min(full.length, typed + 0.9);
    el.querySelector('.cscap').textContent = full.slice(0, Math.floor(typed));
    el.querySelector('.cstime').textContent = sc.time;
    el.classList.toggle('typing', typed < full.length);
    raf = requestAnimationFrame(frame);
  }
  function go(i) {
    idx = i; t0 = performance.now(); typed = 0;
    el.querySelector('.csdots').innerHTML = scenes.map((_, k) => `<i class="${k === idx ? 'on' : ''}"></i>`).join('');
    el.querySelector('.csnext').textContent = idx === scenes.length - 1 ? '시작하기' : '다음';
  }
  function next() {
    if (!el) return;
    const full = scenes[idx].cap;
    if (typed < full.length) { typed = full.length; return; }
    if (idx < scenes.length - 1) go(idx + 1); else finish();
  }
  function finish() {
    if (!el) return;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey, true);
    el.remove(); el = null;
    const d = done; done = null;
    if (d) d();
  }
  function onKey(e) {
    if (!el) return;
    if (['Space', 'Enter', 'KeyE', 'ArrowRight'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) next(); }
    else if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(); }
  }

  P.cutscene = function (onDone) {
    if (el) finish();
    done = onDone; scenes = SCENES;
    el = document.createElement('div');
    el.className = 'cutscene';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '오프닝');
    el.innerHTML = `<canvas width="${CW}" height="${CH}" aria-hidden="true"></canvas><div class="csbar"><b class="cstime"></b><p class="cscap" aria-live="polite"></p></div>
      <div class="csctl"><span class="csdots"></span><button type="button" class="csnext">다음</button><button type="button" class="csskip">건너뛰기 <kbd>Esc</kbd></button></div>`;
    P.$('stage').appendChild(el);
    cv = el.querySelector('canvas'); x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    el.querySelector('canvas').addEventListener('click', next);
    el.querySelector('.csnext').addEventListener('click', next);
    el.querySelector('.csskip').addEventListener('click', finish);
    document.addEventListener('keydown', onKey, true);
    go(0);
    raf = requestAnimationFrame(frame);
    el.querySelector('.csnext').focus();
  };
  P.cutsceneOn = () => !!el;
})(window.POL);

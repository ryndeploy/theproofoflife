/* 월드: 이동, 충돌, 카메라, 조명, 조사(상호작용), 체력 */
(function (P) {
  const W = P.W = { keys: {}, running: false, iframes: 0, flash: 0, walk: 0, hint: null };
  const T = 16;
  let cv, x, lightCv, lx, mapCv, lamps = [];

  W.init = function () {
    cv = P.$('game'); x = cv.getContext('2d');
    lightCv = document.createElement('canvas'); lx = lightCv.getContext('2d');
    mapCv = P.renderMap();
    P.sprites = {
      player: P.makeChar(P.playerSprite),
      zombie: P.makeChar(P.zombieSprite),
      seoyun: P.makeChar(P.characters.seoyun.sprite)
    };
    lamps = [];
    P.map.grid.forEach((row, y) => row.forEach((c, i) => { if (c === 'L') lamps.push({ x: i + 0.5, y: y + 0.3 }); }));
    W.resize();
    new ResizeObserver(W.resize).observe(P.$('world'));
  };

  W.resize = function () {
    const el = P.$('world'), cw = el.clientWidth, ch = el.clientHeight;
    if (!cw || !ch) return;
    const scale = P.clamp(Math.round(cw / 380), 2, 5);
    cv.width = Math.ceil(cw / scale); cv.height = Math.ceil(ch / scale);
    lightCv.width = cv.width; lightCv.height = cv.height;
    x.imageSmoothingEnabled = false;
  };

  /* ── 충돌 ── */
  W.tile = (tx, ty) => (P.map.grid[ty] && P.map.grid[ty][tx]) || 'B';
  W.solidTile = function (tx, ty) {
    const c = W.tile(tx, ty);
    if (P.DOORS[c]) return !P.state.flags[P.DOORS[c]];
    return P.SOLID.has(c);
  };
  W.solidAt = (fx, fy) => W.solidTile(Math.floor(fx), Math.floor(fy));
  function blocked(px, py, r) {
    return W.solidAt(px - r, py - r * 0.5) || W.solidAt(px + r, py - r * 0.5) || W.solidAt(px - r, py + r) || W.solidAt(px + r, py + r);
  }
  W.moveBody = function (o, dx, dy, r) {
    if (dx && !blocked(o.x + dx, o.y, r)) o.x += dx;
    if (dy && !blocked(o.x, o.y + dy, r)) o.y += dy;
  };

  /* ── 매 프레임 갱신 ── */
  W.update = function (dt) {
    const s = P.state, k = W.keys;
    let mx = (k.right ? 1 : 0) - (k.left ? 1 : 0), my = (k.down ? 1 : 0) - (k.up ? 1 : 0);
    const moving = mx || my;
    W.running = !!(k.run && moving && s.stamina > 3);
    if (moving) {
      const len = Math.hypot(mx, my); mx /= len; my /= len;
      const sp = (W.running ? 4.6 : 3.0) * dt;
      const o = { x: s.px, y: s.py };
      W.moveBody(o, mx * sp, my * sp, 0.3);
      W.walk += Math.hypot(o.x - s.px, o.y - s.py);
      s.px = o.x; s.py = o.y;
      s.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
    }
    s.stamina = P.clamp(s.stamina + (W.running ? -28 : 14) * dt, 0, 100);
    if (W.iframes > 0) W.iframes -= dt;
    if (W.flash > 0) W.flash -= dt;

    const z = P.zoneAt(s.px, s.py);
    if (z !== s.zone) { s.zone = z; P.$('zone').textContent = z; P.$('pos').textContent = '구역 · ' + z; }
    s.visited[Math.floor(s.px / 2) + ',' + Math.floor(s.py / 2)] = 1;
    W.hint = W.findTarget();
  };

  /* ── 조사 대상 찾기: 바라보는 칸 → 주변 지점 ── */
  const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  W.findTarget = function () {
    const s = P.state, [dx, dy] = DIRV[s.dir];
    const cands = [[Math.floor(s.px + dx * 0.8), Math.floor(s.py + dy * 0.8)], [Math.floor(s.px), Math.floor(s.py)]];
    for (const [tx, ty] of cands) {
      const t = targetAt(tx, ty); if (t) return t;
    }
    // 주변 1칸 (대각선 포함)
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const tx = Math.floor(s.px) + ox, ty = Math.floor(s.py) + oy;
      if (Math.hypot(tx + 0.5 - s.px, ty + 0.5 - s.py) > 1.15) continue;
      const t = targetAt(tx, ty); if (t) return t;
    }
    if (s.flags.store_open && Math.hypot(s.px - 34.5, s.py - 7) < 1.4) return { kind: 'npc', id: 'seoyun', tx: 34, ty: 6 };
    return null;
  };
  function targetAt(tx, ty) {
    const s = P.state;
    const spot = P.spots.find(p => p.x === tx && p.y === ty);
    if (spot && !s.taken[spot.id]) return { kind: 'spot', spot, tx, ty };
    const c = W.tile(tx, ty);
    if ('RDZEUXe'.includes(c)) {
      if (P.DOORS[c] && s.flags[P.DOORS[c]]) return null;
      return { kind: 'tile', c, tx, ty };
    }
    if (s.flags.store_open && tx === 34 && ty === 6) return { kind: 'npc', id: 'seoyun', tx, ty };
    return null;
  }

  W.say = function (t, talk) {
    const e = P.$('prompt');
    e.textContent = P.fmt(t);
    e.classList.toggle('talk', !!talk);
  };

  W.interact = function () {
    const s = P.state, t = W.findTarget();
    if (!t) { W.say('주변을 살펴봤지만 특별한 것은 없다.'); return; }
    if (t.kind === 'spot') {
      const sp = t.spot;
      s.taken[sp.id] = true;
      W.say(sp.text);
      if (sp.item) W.give(sp.item);
      P.save();
      return;
    }
    if (t.kind === 'npc') { talkSeoyun(); return; }
    const c = t.c;
    if (c === 'R') {
      if (!s.flags.seoyun_known) { W.say('철문이 안에서 잠겨 있다. 안쪽에서 희미하게 인기척이 난다.'); return; }
      W.say('똑, 똑, 똑.');
      setTimeout(() => {
        P.setFlag('store_open', true); P.setFlag('met_seoyun', true);
        if (s.flags.promise_seoyun) { P.relation.change('seoyun', { trust: 5 }); P.setFlag('kept_promise_seoyun', true); }
        W.say('철컥, 문이 열린다. 서윤: "{name} 씨…! 진짜 왔네요. 빨리 들어와요."', true);
        P.story.addNote('서윤과 합류했다. 창고는 안에서 잠글 수 있어 당분간 안전하다.');
        P.save();
      }, 1300);
      return;
    }
    if (c === 'X') { W.say('진열대와 상자로 입구를 막아 놨다. 이쪽으로는 못 들어간다.'); return; }
    if (c === 'D') {
      if (s.inv.includes('card')) {
        P.setFlag('company_open', true); P.beep('item');
        W.say('사원증을 찍었다. 삑, 하고 유리문이 열린다.'); P.toast('출입문 열림');
        P.save();
      } else W.say('회사 출입문이 잠겨 있다. 사원증이 있어야 열린다.');
      return;
    }
    if (c === 'Z') {
      if (s.inv.includes('crowbar')) {
        P.setFlag('shutter_open', true); P.beep('hit');
        W.say('쇠지렛대로 셔터 아래를 비틀어 올렸다. 끼이익, 쇳소리가 역 안까지 울린다.');
        P.risk(6); P.save();
      } else W.say('셔터가 내려와 있다. 틈을 벌릴 도구가 있으면 열 수 있을 것 같다.');
      return;
    }
    if (c === 'E') { W.say('계단 아래는 칠흑같이 어둡다. 아라는 이 아래 매표소에 있다. 이어지는 이야기는 2챕터에서 열린다.'); return; }
    if (c === 'e') { W.say('엘리베이터는 멈춰 있다. 버튼을 눌러도 아무 반응이 없다.'); return; }
    if (c === 'U') { P.story.tryFinish(); return; }
  }

  function talkSeoyun() {
    const s = P.state;
    if (!s.flags.seoyun_gift) {
      P.setFlag('seoyun_gift', true);
      W.say('서윤: "이거 가져가요. 카운터에서 챙겨 둔 거예요. 저는 여기서 버틸게요. 연락은 계속해요."', true);
      W.give('powerbank');
      setTimeout(() => W.give('water'), 600);
      P.save();
    } else {
      const lines = ['서윤: "밖에 아직 많아요? …조심해요."', '서윤: "단체방 알림은 켜 둘게요."', '서윤: "이 동네 지리는 제가 좀 알아요. 회사 쪽은 광장으로 가요."'];
      W.say(lines[Math.floor(Math.random() * lines.length)], true);
    }
  }

  W.give = function (id) {
    const s = P.state;
    if (!s.inv.includes(id) || !P.items[id].key) s.inv.push(id);
    P.toast('아이템 획득 · ' + P.items[id].name);
    P.beep('item');
    P.ui && P.ui.inv();
  };

  W.useItem = function (idx) {
    const s = P.state, id = s.inv[idx];
    if (!id) return;
    const it = P.items[id];
    if (!it.use) { W.say(it.name + ' · ' + it.desc); return; }
    if (it.use.hp) {
      if (s.hp >= 100) { W.say('지금은 다친 데가 없다.'); return; }
      s.hp = Math.min(100, s.hp + it.use.hp);
    }
    if (it.use.battery) {
      if (s.battery >= 98) { W.say('배터리가 이미 가득 차 있다.'); return; }
      s.battery = Math.min(100, s.battery + it.use.battery);
    }
    s.inv.splice(idx, 1);
    W.say(it.name + '을(를) 사용했다. ' + it.desc);
    P.toast(it.name + ' 사용');
    P.ui && P.ui.inv(); P.save();
  };

  W.hurt = function (dmg, src) {
    const s = P.state;
    s.hp = Math.max(0, s.hp - dmg);
    W.iframes = 1.4; W.flash = 0.35;
    if (src) { const d = Math.hypot(s.px - src.x, s.py - src.y) || 1; const o = { x: s.px, y: s.py }; W.moveBody(o, (s.px - src.x) / d * 0.7, (s.py - src.y) / d * 0.7, 0.3); s.px = o.x; s.py = o.y; }
    P.risk(4); P.beep('hit');
    W.say(s.hp > 30 ? '감염자에게 붙잡혔다! 거리를 벌려야 한다.' : '숨이 턱 막힌다. 더 맞으면 위험하다.');
    if (s.hp <= 0) P.gameOver();
  };

  /* ── 그리기 ── */
  W.render = function () {
    const s = P.state, vw = cv.width, vh = cv.height;
    const cx = P.clamp(Math.round(s.px * T - vw / 2), 0, P.map.W * T - vw);
    const cy = P.clamp(Math.round(s.py * T - vh / 2), 0, P.map.H * T - vh);
    x.fillStyle = '#05080d'; x.fillRect(0, 0, vw, vh);
    x.drawImage(mapCv, cx, cy, vw, vh, 0, 0, vw, vh);
    // 문
    [[35, 5, 'R'], [45, 9, 'D'], [45, 10, 'D'], [35, 28, 'Z'], [36, 28, 'Z']].forEach(([tx, ty, c]) => P.drawDoor(x, c, !!s.flags[P.DOORS[c]], tx * T - cx, ty * T - cy));
    // 바닥에 떨어진 아이템 반짝임
    const tm = performance.now() / 1000;
    P.spots.forEach(sp => { if (sp.floor && !s.taken[sp.id]) { const a = 0.5 + Math.sin(tm * 4) * 0.5; x.fillStyle = `rgba(255,240,170,${0.4 + a * 0.6})`; x.fillRect(sp.x * T - cx + 5, sp.y * T - cy + 7, 6, 4); x.fillStyle = '#2b4f7a'; x.fillRect(sp.x * T - cx + 6, sp.y * T - cy + 8, 2, 2); } });
    // 서윤 (창고)
    x.drawImage(P.sprites.seoyun.down[0], Math.round(34.5 * T - cx - 8), Math.round(6.9 * T - cy - 13));
    P.Z.draw(x, cx, cy);
    // 플레이어
    const moving = W.keys.left || W.keys.right || W.keys.up || W.keys.down;
    const f = moving ? (Math.floor(W.walk * 3) % 2 ? 1 : 2) : 0;
    if (!(W.iframes > 0 && Math.floor(tm * 12) % 2)) x.drawImage(P.sprites.player[s.dir][f], Math.round(s.px * T - cx - 8), Math.round(s.py * T - cy - 13));

    // 조명: 어둠을 깔고 빛이 닿는 곳만 지운다
    lx.globalCompositeOperation = 'source-over';
    lx.clearRect(0, 0, vw, vh);
    lx.fillStyle = 'rgba(3,6,14,0.8)'; lx.fillRect(0, 0, vw, vh);
    lx.globalCompositeOperation = 'destination-out';
    const hole = (wx, wy, r, a) => { const gx = wx * T - cx, gy = wy * T - cy; if (gx < -r * T || gy < -r * T || gx > vw + r * T || gy > vh + r * T) return; const g = lx.createRadialGradient(gx, gy, 0, gx, gy, r * T); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.fillRect(gx - r * T, gy - r * T, r * T * 2, r * T * 2); };
    const [dx, dy] = DIRV[s.dir];
    hole(s.px, s.py - 0.3, 3.2, 0.9);
    if (s.light) hole(s.px + dx * 2.2, s.py - 0.3 + dy * 2.2, 4.6, 0.95);
    lamps.forEach((l, i) => hole(l.x, l.y + 0.5, 3.1, (i % 5 === 2 && Math.sin(tm * 9 + i) > 0.6) ? 0.35 : 0.8));
    hole(35, 10, 4.5, 0.55); hole(53.5, 9, 6, 0.45); hole(60.5, 14.5, 1.6, 0.7);
    x.drawImage(lightCv, 0, 0);
    // 가로등의 따뜻한 빛
    x.globalCompositeOperation = 'lighter';
    lamps.forEach(l => { const gx = l.x * T - cx, gy = l.y * T - cy + 8; if (gx < -50 || gy < -50 || gx > vw + 50 || gy > vh + 50) return; const g = x.createRadialGradient(gx, gy, 0, gx, gy, 40); g.addColorStop(0, 'rgba(255,200,120,0.16)'); g.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = g; x.fillRect(gx - 40, gy - 40, 80, 80); });
    x.globalCompositeOperation = 'source-over';
    // 조사 가능 표시
    if (W.hint) { const hx = Math.round(s.px * T - cx), hy = Math.round(s.py * T - cy - 22); x.fillStyle = '#0b1018'; x.fillRect(hx - 5, hy - 6, 11, 10); x.fillStyle = '#9be5c9'; x.fillRect(hx - 4, hy - 5, 9, 8); x.fillStyle = '#0b1018'; x.fillRect(hx - 2, hy - 3, 4, 1); x.fillRect(hx - 2, hy - 3, 1, 5); x.fillRect(hx - 2, hy - 1, 3, 1); x.fillRect(hx - 2, hy + 1, 4, 1); }
    // 피격 붉은 화면
    if (W.flash > 0) { x.fillStyle = `rgba(200,30,30,${W.flash})`; x.fillRect(0, 0, vw, vh); }
    if (s.threat > 0.5) { const g = x.createRadialGradient(vw / 2, vh / 2, vh * 0.3, vw / 2, vh / 2, vh * 0.8); g.addColorStop(0, 'rgba(120,0,0,0)'); g.addColorStop(1, `rgba(120,0,0,${(s.threat - 0.5) * 0.7})`); x.fillStyle = g; x.fillRect(0, 0, vw, vh); }
  };

  W.canvas = () => cv;
  W.mapCanvas = () => mapCv;
})(window.POL);

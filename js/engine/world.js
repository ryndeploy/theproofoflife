/* 월드: 이동, 충돌, 카메라, 조명, 조사(문·잠금·수색·거점·사람), 피격.
   캔버스는 실제 화면 해상도로 그리고, 픽셀 아트는 정수 배율로 확대해 선명하게 보인다. */
(function (P) {
  const W = P.W = { keys: {}, running: false, iframes: 0, flash: 0, walk: 0, hint: null, search: null, z: 3, vw: 400, vh: 300, crouch: false, grab: null, shoveCd: 0, shoveFx: 0 };
  const T = P.T; // 한 칸 32px
  let cv, x, lightCv, lx, mapCv, lamps = [], doors = [];

  W.init = function () {
    cv = P.$('game'); x = cv.getContext('2d');
    lightCv = document.createElement('canvas'); lx = lightCv.getContext('2d');
    mapCv = P.renderMap();
    P.sprites = {
      player: P.makeChar(P.playerSprite),
      zombie: P.makeChar(P.zombieSprite),
      zombies: Object.fromEntries(Object.keys(P.zombieKinds).map(k => [k, P.makeChar(P.zombieKinds[k])])),
      seoyun: P.makeChar(P.characters.seoyun.sprite),
      cw: Object.fromEntries(Object.keys(P.COWORKERS).map(k => [k, P.makeChar(P.COWORKERS[k].sprite)])),
      student: P.makeChar({ skin: '#ecc6a6', hair: '#2a2220', shirt: '#2b3350', shirt2: '#e9ecef', pants: '#6b6b70', accent: '#a8323a', hairStyle: 'messy', outfit: 'office', tie: true, bag: '#5a4636' })
    };
    lamps = []; doors = [];
    P.map.grid.forEach((row, y) => row.forEach((c, i) => {
      if (c === 'L') lamps.push({ x: i + 0.5, y: y + 0.3 });
      if ('RDZQPK!'.includes(c)) doors.push({ x: i, y, c });
    }));
    W.resize();
    new ResizeObserver(W.resize).observe(P.$('world'));
  };

  W.resize = function () {
    if (!cv) return;
    const el = P.$('world');
    const cw = el.clientWidth, ch = el.clientHeight;
    if (!cw || !ch) return;
    const k = (P.stageScale || 1) * (window.devicePixelRatio || 1);
    const dw = Math.round(cw * k), dh = Math.round(ch * k);
    if (cv.width !== dw || cv.height !== dh) { cv.width = dw; cv.height = dh; }
    W.z = Math.max(1, Math.round(dh / 600));
    W.vw = dw / W.z; W.vh = dh / W.z;
    lightCv.width = Math.ceil(W.vw) + 1; lightCv.height = Math.ceil(W.vh) + 1;
  };

  /* ── 충돌 ── */
  W.tile = (tx, ty) => (P.map.grid[ty] && P.map.grid[ty][tx]) || 'B';
  W.doorOpen = function (c, tx, ty) {
    const s = P.state;
    if (c === 'K') return !s.flags.road_closed;
    const f = P.doorFlag(c, tx, ty);
    return f ? !!s.flags[f] : true;
  };
  W.solidTile = function (tx, ty) {
    const c = W.tile(tx, ty);
    if ('RDZQPK!'.includes(c)) return !W.doorOpen(c, tx, ty);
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

  /* ── 매 프레임 ── */
  W.update = function (dt) {
    const s = P.state, k = W.keys;
    let mx = (k.right ? 1 : 0) - (k.left ? 1 : 0), my = (k.down ? 1 : 0) - (k.up ? 1 : 0);
    if (W.grab) { mx = 0; my = 0; }
    const moving = !!(mx || my);
    W.moving = moving;
    const tired = s.hunger >= 70 || s.thirst >= 70 || s.infection >= 60;
    W.running = !!(k.run && moving && s.stamina > 3);
    if (W.running && W.crouch) { W.crouch = false; } // 달리면 웅크리기가 풀린다
    if (moving) {
      const len = Math.hypot(mx, my); mx /= len; my /= len;
      const heavy = P.inv.weight() > P.inv.cap() * 0.85 ? 0.85 : 1;
      const sp = (W.running ? 4.6 : W.crouch ? 1.7 : 3.0) * heavy * dt;
      const o = { x: s.px, y: s.py };
      W.moveBody(o, mx * sp, my * sp, 0.3);
      W.walk += Math.hypot(o.x - s.px, o.y - s.py);
      s.px = o.x; s.py = o.y;
      s.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
    }
    s.stamina = P.clamp(s.stamina + (W.running ? -28 : (tired ? 7 : 14)) * dt, 0, 100);
    if (W.iframes > 0) W.iframes -= dt;
    if (W.flash > 0) W.flash -= dt;
    if (W.shoveCd > 0) W.shoveCd -= dt;
    if (W.shoveFx > 0) W.shoveFx -= dt;
    if (W.fade > 0) W.fade = Math.max(0, W.fade - dt * 1.4);
    updateGrab(dt);

    // 수색 진행
    const sr = W.search;
    if (sr) {
      if (moving) { W.search = null; W.say('수색을 멈췄다.'); }
      else if (P.Z.chasing > 0) { W.search = null; W.say('감염자가 달려든다! 수색을 멈췄다.'); }
      else {
        sr.t += dt;
        if (!sr.half && sr.t > sr.total / 2) { sr.half = true; P.Z.noise(s.px, s.py, sr.def.noise); }
        if (sr.t >= sr.total) finishSearch(sr);
      }
    }

    const z = P.zoneAt(s.px, s.py);
    if (z !== s.zone) { s.zone = z; P.$('zone').textContent = z; }
    s.visited[Math.floor(s.px / 2) + ',' + Math.floor(s.py / 2)] = 1;
    W.hint = W.findTarget();
  };

  /* ── 조사 대상 ── */
  const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function people() {
    const s = P.state, out = P.trade.npcs();
    if (s.flags.store_open) out.push({ kind: 'npc', id: 'seoyun', x: 34.5, y: 6.9 });
    Object.keys(P.COWORKERS).forEach(id => { const p = P.COWORKERS[id].pos(s); if (p) out.push({ kind: 'cw', id, x: p.x, y: p.y, label: P.j(P.COWORKERS[id].name, '과') + ' 대화' }); });
    return out;
  }
  W.findTarget = function () {
    const s = P.state, [dx, dy] = DIRV[s.dir];
    const near = people().filter(n => Math.hypot(n.x - s.px, n.y - s.py) < 1.4).sort((a, b) => Math.hypot(a.x - s.px, a.y - s.py) - Math.hypot(b.x - s.px, b.y - s.py))[0];
    if (near) return near;
    const cands = [[Math.floor(s.px + dx * 0.8), Math.floor(s.py + dy * 0.8)], [Math.floor(s.px), Math.floor(s.py)]];
    for (const [tx, ty] of cands) { const t = targetAt(tx, ty); if (t) return t; }
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const tx = Math.floor(s.px) + ox, ty = Math.floor(s.py) + oy;
      if (Math.hypot(tx + 0.5 - s.px, ty + 0.5 - s.py) > 1.15) continue;
      const t = targetAt(tx, ty); if (t) return t;
    }
    return null;
  };
  function targetAt(tx, ty) {
    const s = P.state;
    const spot = P.spots.find(p => p.x === tx && p.y === ty);
    if (spot && !s.taken[spot.id]) return { kind: 'spot', spot, tx, ty, label: '살펴보기' };
    const pile = s.containers['g:' + tx + ',' + ty];
    if (pile && pile.length) return { kind: 'pile', id: 'g:' + tx + ',' + ty, tx, ty, label: '내려놓은 물건' };
    const c = W.tile(tx, ty);
    if ('RDZQPK!'.includes(c)) {
      if (W.doorOpen(c, tx, ty)) return null;
      return { kind: 'tile', c, tx, ty, label: { R: '뒷문', D: '출입문', Z: '셔터', Q: '잠긴 문', P: '판자', K: '통제 구간', '!': '회의실 문' }[c] };
    }
    if ('XEeU<>'.includes(c)) return { kind: 'tile', c, tx, ty, label: { X: '바리케이드', E: '지하 계단', e: '엘리베이터', U: '비상계단', '<': '비상계단 · 1층으로', '>': '위층 계단' }[c] };
    if (c === 'u') { const id = Object.keys(s.bases).find(b => s.bases[b].x === tx && s.bases[b].y === ty); if (id) return { kind: 'base', id, tx, ty, label: '보관함' }; }
    if (c === 'O') return { kind: 'tile', c, tx, ty, label: '콘센트' };
    const cont = P.inv.containerAt(tx, ty);
    if (cont) {
      const done = s.containers[cont.id];
      return { kind: 'cont', cont, tx, ty, label: done ? (done.length ? cont.def.name + ' · 남은 물건' : cont.def.name + ' · 빈 곳') : cont.def.name + ' 뒤지기' };
    }
    return null;
  }

  W.say = function (t, talk) {
    const e = P.$('prompt');
    e.textContent = P.fmt(t);
    e.classList.toggle('talk', !!talk);
  };

  W.interact = function () {
    const s = P.state, t = W.findTarget();
    if (W.search) return;
    if (W.grab) { W.say('붙잡혀 있다! A·D를 번갈아 눌러 뿌리쳐!'); return; }
    if (!t) { W.say('주변을 살펴봤지만 특별한 것은 없다.'); return; }
    if (t.kind === 'spot') {
      const sp = t.spot;
      if (sp.item && P.inv.give(sp.item, 1) < 1) return;
      if (sp.items) { // 여러 개: 하나라도 못 들면 남겨 둔다
        let all = true;
        sp.items.forEach(([id, n]) => { const got = P.inv.give(id, n); if (id === 'flashlight' && got) s.flashCharge = Math.max(s.flashCharge, 60); if (got < n) all = false; });
        if (!all) return;
      }
      s.taken[sp.id] = true;
      W.say(sp.text);
      P.save();
      return;
    }
    if (t.kind === 'pile') { P.ui.openLoot(t.id, '내려놓은 물건'); return; }
    if (t.kind === 'npc') { talkSeoyun(); return; }
    if (t.kind === 'cw') { P.ui.talk(P.COWORKERS[t.id].talk(s)); return; }
    if (t.kind === 'trader') { P.ui.openTrade(t.id); return; }
    if (t.kind === 'rescue') { P.trade.rescueMeet(t.id); return; }
    if (t.kind === 'base') { P.ui.openBase(t.id); return; }
    if (t.kind === 'cont') { startSearch(t.cont); return; }
    const c = t.c;
    if (c === 'R') {
      if (!s.flags.seoyun_known) { W.say('철문이 안에서 잠겨 있다. 안쪽에서 희미하게 인기척이 난다.'); return; }
      W.say('똑, 똑, 똑.');
      setTimeout(() => {
        P.setFlag('store_open', true); P.setFlag('met_seoyun', true);
        if (s.flags.promise_seoyun) { P.relation.change('seoyun', { trust: 5 }); P.setFlag('kept_promise_seoyun', true); }
        W.say('철컥, 문이 열린다. 서윤: "{name} 씨…! 진짜 왔네요. 빨리 들어와요."', true);
        P.story.addNote('서윤과 합류했다. 창고는 안에서 잠글 수 있어 당분간 안전하다. 창고 보관함을 거점으로 쓸 수 있다.');
        P.save();
      }, 1300);
      return;
    }
    if (c === 'X') { W.say('진열대와 상자로 입구를 막아 놨다. 이쪽으로는 못 들어간다.'); return; }
    if (c === 'D') {
      if (s.px > t.tx + 0.5) { // 안쪽에서는 버튼으로 연다
        P.setFlag('company_open', true); P.beep('item');
        W.say('안쪽 개폐 버튼을 눌렀다. 유리문이 스르륵 열린다. 밤공기와 함께 멀리서 사이렌 소리가 들어온다.');
        P.save(); return;
      }
      if (P.inv.has('card')) {
        P.setFlag('company_open', true); P.beep('item');
        W.say('사원증을 찍었다. 삑, 하고 유리문이 열린다.'); P.toast('출입문 열림');
        P.save();
      } else W.say('회사 출입문이 잠겨 있다. 사원증이 있어야 열린다.');
      return;
    }
    if (c === 'Z') {
      if (P.inv.has('crowbar')) {
        P.setFlag('shutter_open', true); P.beep('hit');
        W.say('쇠지렛대로 셔터 아래를 비틀어 올렸다. 끼이익, 쇳소리가 역 안까지 울린다.');
        P.Z.noise(s.px, s.py, 8);
        P.risk(6); P.save();
      } else W.say('셔터가 내려와 있다. 틈을 벌릴 도구가 있으면 열 수 있을 것 같다.');
      return;
    }
    if (c === 'Q') {
      const lock = P.LOCKS[t.tx + ',' + t.ty];
      if (!lock) { W.say('문이 잠겨 있다.'); return; }
      const tool = lock.need.find(id => P.inv.has(id));
      if (!tool) { W.say(lock.text); return; }
      P.setFlag(P.doorFlag('Q', t.tx, t.ty), true); P.beep('item');
      if (tool === 'screwdriver') { P.Z.noise(s.px, s.py, 4); W.say(lock.name + ' 손잡이 나사를 드라이버로 풀었다. 문이 열린다.'); }
      else W.say(P.j(P.items[tool].name, '으로') + ' ' + P.j(lock.name, '을') + ' 열었다.');
      P.save(); return;
    }
    if (c === 'P') {
      if (!P.inv.has('hammer')) { W.say('판자가 못으로 단단히 박혀 있다. 망치가 있으면 뜯어낼 수 있겠다.'); return; }
      P.setFlag(P.doorFlag('P', t.tx, t.ty), true); P.beep('hit');
      P.Z.noise(s.px, s.py, 9);
      W.say('망치로 판자를 뜯어냈다. 쾅, 쾅. 소리가 멀리까지 퍼진다.');
      P.save(); return;
    }
    if (c === 'K') { W.say('군 통제 바리케이드. 철조망까지 둘러쳐져 지나갈 수 없다. 통제가 풀렸다는 뉴스가 나오면 지나갈 수 있다.'); return; }
    if (c === 'O') {
      if (!P.POWERED[s.zone]) W.say('전기가 끊긴 콘센트다.');
      else if (!P.inv.has('cable')) W.say(P.POWERED[s.zone] + ' 덕분에 전기가 들어온다. 충전 케이블이 있으면 휴대폰을 충전할 수 있다.');
      else W.say('케이블로 휴대폰을 콘센트에 연결했다. 가까이 있는 동안 충전된다.');
      return;
    }
    if (c === 'E') { W.say('계단 아래는 칠흑같이 어둡다. 아라는 이 아래 매표소에 있다. 이어지는 이야기는 2챕터에서 열린다.'); return; }
    if (c === 'e') { W.say('엘리베이터는 멈춰 있다. 버튼을 눌러도 아무 반응이 없다.'); return; }
    if (c === 'U') { P.story.tryFinish(); return; }
    if (c === '!') { P.ui.talk(P.bossTalk(s)); return; }
    if (c === '>') { W.say('위층으로 가는 계단은 방화 셔터가 내려와 있다. 꿈쩍도 하지 않는다.'); return; }
    if (c === '<') { goDown(); return; }
  };

  /* ── 7층 → 1층: 비상계단 (사원증을 찍어야 계단실 문이 열린다) ── */
  function goDown() {
    const s = P.state;
    if (!P.inv.has('card')) { W.say('계단실 문 옆 카드 리더기. 사원증을 찍어야 열린다. 사원증은 내 자리에 두고 왔다.'); return; }
    const n = P.CHECKLIST.filter(c => c.ids.some(id => P.inv.has(id))).length;
    const go = () => {
      W.fade = 1; W.iframes = 2.5; // 내려오자마자 붙잡히지 않게
      s.px = 59.4; s.py = 14.5; s.dir = 'left';
      P.setFlag('left_office', true);
      const with_ = [s.flags.yoon_with && '하은', s.flags.park_with && '박 대리'].filter(Boolean);
      W.say('삑. 사원증을 찍고 계단을 일곱 층 내려왔다.' + (with_.length ? ' ' + P.j(with_.length > 1 ? P.j(with_[0], '과') + ' ' + with_[1] : with_[0], '이') + ' 뒤따라 내려온다.' : ''));
      P.beep('item'); P.save();
    };
    if (n < 6) {
      P.ui.talk({ lines: [`아직 챙길 것이 남았다. (${n}/6)`, '내려가면 다시 7층으로 올라오기 어렵다.'], choices: [{ text: '그래도 내려간다', fn: go }, { text: '조금 더 둘러본다' }] });
      return;
    }
    go();
  }

  /* ── 수색 ── */
  function startSearch(cont) {
    const s = P.state;
    if (s.containers[cont.id]) {
      if (!s.containers[cont.id].length) { W.say('이미 뒤진 ' + cont.def.name + '이다. 남은 게 없다.'); return; }
      P.ui.openLoot(cont.id, cont.def.name); return;
    }
    if (cont.c === 'c' && P.hash(cont.tx, cont.ty, 21) < 0.5 && !P.inv.has('screwdriver') && !P.inv.has('crowbar')) {
      W.say('트렁크가 잠겨 있다. 드라이버나 쇠지렛대가 있으면 열 수 있겠다.'); return;
    }
    if (P.Z.chasing > 0) { W.say('쫓기는 중에는 뒤질 수 없다.'); return; }
    W.search = { cont, def: cont.def, t: 0, total: cont.def.time };
    P.Z.noise(s.px, s.py, cont.def.noise * 0.6);
    W.say(P.j(cont.def.name, '을') + ' 뒤지는 중…' + (cont.def.noise >= 6 ? ' 소리가 크게 난다.' : ''));
  }
  function finishSearch(sr) {
    const s = P.state, c = sr.cont;
    W.search = null;
    const got = P.inv.roll(c.table);
    s.containers[c.id] = got;
    if (!got.length) { W.say(pickLine(['샅샅이 뒤졌지만 쓸 만한 건 없었다. 누가 먼저 털어 간 것 같다.', '텅 비어 있다. 흩어진 포장지만 남았다.', '아무것도 없다.'])); P.save(); return; }
    W.say(c.def.name + '에서 ' + P.j(got.map(e => P.items[e.id].name + (e.n > 1 ? ' ×' + e.n : '')).join(', '), '을') + ' 찾았다.');
    P.ui.openLoot(c.id, c.def.name);
    P.save();
  }
  const pickLine = a => a[Math.floor(Math.random() * a.length)];

  function talkSeoyun() {
    const s = P.state;
    if (!s.flags.seoyun_gift) {
      P.setFlag('seoyun_gift', true);
      W.say('서윤: "이거 가져가요. 카운터에서 챙겨 둔 거예요. 창고 안쪽 보관함은 같이 써요. 연락은 계속해요."', true);
      P.inv.give('powerbank', 1);
      setTimeout(() => P.inv.give('water', 1), 600);
      P.save(); return;
    }
    const req = s.flags.seoyun_req;
    if ((req === 'yes' || req === 'later') && !s.flags.seoyun_req_done) {
      if (P.inv.has('bandage')) {
        P.inv.remove('bandage', 1);
        P.setFlag('seoyun_req_done', true);
        P.relation.change('seoyun', { trust: 6 });
        W.say('서윤: "살았다… 고마워요. 약속한 거예요." 서윤이 손에 붕대를 감으며 컵라면 두 개를 내민다.', true);
        setTimeout(() => P.inv.give('instant', 2), 500);
        P.save(); return;
      }
      W.say('서윤: "붕대는… 아직이죠? 괜찮아요. 찾으면 가져다줘요."', true); return;
    }
    const lines = ['서윤: "밖에 아직 많아요? …조심해요."', '서윤: "보관함에 넣어 둔 건 제가 지키고 있을게요."', '서윤: "이 동네 지리는 제가 좀 알아요. 회사 쪽은 광장으로 가요."', '서윤: "커뮤니티 거래는 조심해요. 물건부터 꼭 확인하고요."'];
    W.say(pickLine(lines), true);
  }

  W.give = (id, n) => P.inv.give(id, n || 1);
  W.useItem = function (idx) { const q = P.inv.quick()[idx]; if (q) P.inv.use(q.id); };

  /* ── 붙잡힘 → 뿌리치기 ──
     좀비가 팔을 뻗은 뒤에도 가까이 있으면 붙잡힌다. A·D(←·→)를 번갈아 눌러 게이지를 채우면 뿌리친다. */
  const GRAB_TIME = 2.2;
  W.grabbed = function (z) {
    const s = P.state;
    z.state = 'grab';
    if (W.grab) { W.grab.zs.push(z); W.say('한 마리가 더 달라붙었다! 더 세게 뿌리쳐!'); return; }
    W.grab = { zs: [z], t: GRAB_TIME, g: 0, last: null };
    W.search = null; W.crouch = false;
    P.beep('hit'); W.flash = 0.18;
    s.risk = Math.min(100, s.risk + 2);
    W.say('붙잡혔다! A·D를 번갈아 눌러 뿌리쳐!');
  };
  W.mash = function (side) {
    const gr = W.grab; if (!gr || side === gr.last) return;
    gr.last = side;
    gr.g = Math.min(1, gr.g + (gr.zs.length > 1 ? 0.085 : 0.13));
    if (gr.g >= 1) breakFree();
  };
  function breakFree() {
    const s = P.state, gr = W.grab; W.grab = null;
    gr.zs.forEach(z => P.Z.push(z, 1.1, 1.5));
    s.stamina = Math.max(0, s.stamina - 15);
    W.iframes = Math.max(W.iframes, 0.6);
    P.Z.noise(s.px, s.py, 2);
    W.say('뿌리쳤다! 지금 거리를 벌려야 한다.');
  }
  function updateGrab(dt) {
    const gr = W.grab; if (!gr) return;
    gr.g = Math.max(0, gr.g - dt * 0.05);
    gr.t -= dt;
    if (gr.t <= 0) {
      W.grab = null;
      const z = gr.zs[0];
      gr.zs.forEach(o => { o.state = 'chase'; o.cd = 1.2; });
      W.hurt(15, z, '물렸다! 거리를 벌려야 한다.');
    }
  }
  /* ── 밀치기 (Q): 앞의 감염자를 밀어내 잠깐 비틀거리게 한다 ── */
  W.shove = function () {
    const s = P.state;
    if (W.grab) { W.say('붙잡혀서 밀칠 수 없다. A·D를 번갈아 눌러 뿌리쳐!'); return; }
    if (W.shoveCd > 0) return;
    if (s.stamina < 25) { W.say('숨이 차서 밀칠 힘이 없다.'); return; }
    const [fx, fy] = DIRV[s.dir];
    const hit = P.zombies.filter(z => {
      const dx = z.x - s.px, dy = z.y - s.py, d = Math.hypot(dx, dy);
      return d < 0.7 || (d < 1.3 && (dx * fx + dy * fy) / (d || 1) > 0.2);
    });
    W.shoveCd = 1.2; W.shoveFx = 0.2;
    if (!hit.length) { s.stamina -= 8; W.say('허공을 밀었다.'); return; }
    s.stamina -= 25;
    hit.forEach(z => P.Z.push(z, 1.0, 1.2));
    P.Z.noise(s.px, s.py, 2);
    W.say(hit.length > 1 ? '감염자들을 밀쳐냈다!' : '감염자를 밀쳐냈다!');
  };
  /* ── 웅크리기 (C): 느리게 움직이는 대신 덜 들킨다 ── */
  W.toggleCrouch = function () {
    if (W.grab) return;
    W.crouch = !W.crouch;
    W.say(W.crouch ? '몸을 낮췄다. 천천히 움직이면 감염자가 잘 알아채지 못한다.' + (P.state.light || P.state.flashOn ? ' 불빛도 끄면 더 안전하다.' : '') : '몸을 일으켰다.');
  };

  W.hurt = function (dmg, src, msg) {
    const s = P.state;
    s.hp = Math.max(0, s.hp - dmg);
    W.iframes = 1.4; W.flash = 0.35; W.search = null;
    if (src) { const d = Math.hypot(s.px - src.x, s.py - src.y) || 1; const o = { x: s.px, y: s.py }; W.moveBody(o, (s.px - src.x) / d * 0.7, (s.py - src.y) / d * 0.7, 0.3); s.px = o.x; s.py = o.y; }
    P.surv.onHit();
    P.risk(4); P.beep('hit');
    W.say(s.hp > 30 ? (msg || '감염자에게 당했다! 거리를 벌려야 한다.') : '숨이 턱 막힌다. 더 맞으면 위험하다.');
    if (s.hp <= 0) P.gameOver('hurt');
  };

  /* ── 그리기 ── */
  const npcSpr = {};
  function npcSprite(n) {
    if (n.kind === 'rescue') return P.sprites.student;
    if (!npcSpr[n.who]) npcSpr[n.who] = P.makeChar({ skin: '#dcb492', hair: '#2a2420', shirt: P.tone('#6a6a6e', (n.color.charCodeAt(2) % 5 - 2) * 0.06), shirt2: '#1f262c', pants: '#2c2d32', accent: '#2a2a2e', hairStyle: 'short', outfit: 'hoodie', hat: 'beanie', bag: '#4a3e34' });
    return npcSpr[n.who];
  }

  W.render = function () {
    const s = P.state, z = W.z, vw = W.vw, vh = W.vh;
    const R = v => Math.round(v * z) / z;
    // 카메라는 지금 있는 곳(바깥 또는 7층) 안에서만 움직인다. 그곳이 화면보다 좁으면 가운데에 둔다
    const A = P.areaAt(s.px, s.py);
    const cam = (p, a0, a1, v) => (a1 - a0) * T <= v ? (a0 + a1) / 2 * T - v / 2 : P.clamp(p * T - v / 2, a0 * T, a1 * T - v);
    const cx = R(cam(s.px, A.x0, A.x1, vw));
    const cy = R(cam(s.py, A.y0, A.y1, vh));
    const tm = performance.now() / 1000;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.fillStyle = '#05080d'; x.fillRect(0, 0, cv.width, cv.height);
    x.setTransform(z, 0, 0, z, 0, 0);
    { // 지도 그림 밖(음수 좌표 등)은 잘라서 그린다
      const sx = Math.max(0, cx), sy = Math.max(0, cy), ex = Math.min(mapCv.width, cx + vw), ey = Math.min(mapCv.height, cy + vh);
      if (ex > sx && ey > sy) x.drawImage(mapCv, sx, sy, ex - sx, ey - sy, sx - cx, sy - cy, ex - sx, ey - sy);
    }
    const on = (tx, ty) => tx * T - cx > -64 && ty * T - cy > -64 && tx * T - cx < vw + 32 && ty * T - cy < vh + 32;
    // 작은 표시는 예전 16px 단위로 그린다 (q: 16px 단위 좌표 변환)
    const u16 = () => x.setTransform(z * T / 16, 0, 0, z * T / 16, 0, 0), u32 = () => x.setTransform(z, 0, 0, z, 0, 0);
    const qx = cx * 16 / T, qy = cy * 16 / T;
    // 문
    doors.forEach(d => { if (on(d.x, d.y)) P.drawDoor(x, d.c, W.doorOpen(d.c, d.x, d.y), d.x * T - cx, d.y * T - cy); });
    // 이미 뒤진 곳은 어둡게, 남은 물건이 있으면 점 표시
    u16();
    Object.keys(s.containers).forEach(k => {
      if (k.startsWith('g:')) return;
      const [tx, ty] = k.split(',').map(Number);
      if (!on(tx, ty)) return;
      const list = s.containers[k];
      if (!list.length) { x.fillStyle = 'rgba(0,0,0,.38)'; x.fillRect(tx * 16 - qx + 1, ty * 16 - qy + 1, 14, 14); }
      else { x.fillStyle = '#f2c94c'; x.fillRect(tx * 16 - qx + 12, ty * 16 - qy + 2, 2, 2); }
    });
    // 내려놓은 물건 꾸러미
    P.inv.piles().forEach(k => { const [tx, ty] = k.slice(2).split(',').map(Number); if (!on(tx, ty)) return; const px = tx * 16 - qx, py = ty * 16 - qy; x.fillStyle = '#5b4a36'; x.fillRect(px + 4, py + 7, 8, 7); x.fillStyle = '#7a6448'; x.fillRect(px + 5, py + 6, 6, 2); x.fillStyle = '#2b2219'; x.fillRect(px + 7, py + 5, 2, 2); });
    // 바닥 아이템 반짝임
    P.spots.forEach(sp => { if (sp.glint && !s.taken[sp.id] && on(sp.x, sp.y)) { const a = 0.5 + Math.sin(tm * 3 + sp.x) * 0.5, gx = sp.x * 16 - qx + 11, gy = sp.y * 16 - qy + 1; x.fillStyle = `rgba(255,244,190,${0.35 + a * 0.65})`; x.fillRect(gx, gy + 1, 3, 1); x.fillRect(gx + 1, gy, 1, 3); } });
    P.spots.forEach(sp => { if (sp.floor && !s.taken[sp.id] && on(sp.x, sp.y)) { const a = 0.5 + Math.sin(tm * 4) * 0.5; x.fillStyle = `rgba(255,240,170,${0.4 + a * 0.6})`; x.fillRect(sp.x * 16 - qx + 5, sp.y * 16 - qy + 7, 6, 4); x.fillStyle = '#2b4f7a'; x.fillRect(sp.x * 16 - qx + 6, sp.y * 16 - qy + 8, 2, 2); } });
    u32();
    // 사람들 (서윤, 거래 상대, 구조 요청자)
    if (s.flags.store_open) x.drawImage(P.sprites.seoyun.down[0], R(34.5 * T - cx - 16), R(6.9 * T - cy - 26));
    Object.keys(P.COWORKERS).forEach(id => {
      const p = P.COWORKERS[id].pos(s); if (!p || !on(p.x, p.y)) return;
      const sp = P.sprites.cw[id], dir = Math.abs(s.px - p.x) > Math.abs(s.py - p.y) ? (s.px > p.x ? 'right' : 'left') : (s.py > p.y ? 'down' : 'up');
      const near = Math.hypot(s.px - p.x, s.py - p.y) < 4;
      x.drawImage(id === 'park' && !s.flags.park_healed && !s.flags.left_office ? sp.crouch[near ? dir : 'down'][0] : sp[near ? dir : 'down'][0], R(p.x * T - cx - 16), R(p.y * T - cy - 26));
      if (!s.flags[id + '_met'] && !s.flags.left_office) { x.fillStyle = '#9be5c9'; x.fillRect(R(p.x * T - cx - 2), R(p.y * T - cy - 36 + Math.sin(tm * 4) * 2), 5, 5); }
    });
    P.trade.npcs().forEach(n => {
      if (!on(n.x, n.y)) return;
      const sp = npcSprite(n), dir = Math.abs(s.px - n.x) > Math.abs(s.py - n.y) ? (s.px > n.x ? 'right' : 'left') : (s.py > n.y ? 'down' : 'up');
      x.drawImage(sp[dir][0], R(n.x * T - cx - 16), R(n.y * T - cy - 26));
      x.fillStyle = n.kind === 'rescue' ? '#ff6b6b' : '#f2c94c'; x.fillRect(R(n.x * T - cx - 2), R(n.y * T - cy - 36 + Math.sin(tm * 4) * 2), 5, 5);
    });
    P.Z.draw(x, cx, cy);
    // 플레이어
    const f = W.moving ? P.walkFrame(W.walk * (W.crouch ? 6 : 4)) : 0;
    const psx = R(s.px * T - cx - 16) + (W.grab ? Math.round(Math.sin(tm * 40)) : 0), psy = R(s.py * T - cy - 26);
    if (!(W.iframes > 0 && !W.grab && Math.floor(tm * 12) % 2)) {
      const ps = P.sprites.player;
      x.drawImage(W.crouch ? ps.crouch[s.dir][f] : ps[s.dir][f], psx, psy);
    }
    if (W.shoveFx > 0) { // 밀치기: 바라보는 쪽으로 짧은 호
      const [fx, fy] = DIRV[s.dir], a = W.shoveFx / 0.2;
      x.fillStyle = `rgba(230,240,236,${a * 0.8})`;
      const ox = s.px * T - cx + fx * 20, oy = s.py * T - cy - 10 + fy * 16;
      if (fx) { x.fillRect(R(ox), R(oy - 9), 3, 18); x.fillRect(R(ox - fx * 2), R(oy - 12), 3, 3); x.fillRect(R(ox - fx * 2), R(oy + 9), 3, 3); }
      else { x.fillRect(R(ox - 9), R(oy), 18, 3); x.fillRect(R(ox - 12), R(oy - fy * 2), 3, 3); x.fillRect(R(ox + 9), R(oy - fy * 2), 3, 3); }
    }

    // 조명: 저해상도 빛 지도를 만들어 부드럽게 확대해서 덮는다
    lx.globalCompositeOperation = 'source-over';
    lx.clearRect(0, 0, lightCv.width, lightCv.height);
    lx.fillStyle = 'rgba(3,6,14,0.8)'; lx.fillRect(0, 0, lightCv.width, lightCv.height);
    lx.globalCompositeOperation = 'destination-out';
    const hole = (wx, wy, r, a) => { const gx = wx * T - cx, gy = wy * T - cy; if (gx < -r * T || gy < -r * T || gx > vw + r * T || gy > vh + r * T) return; const g = lx.createRadialGradient(gx, gy, 0, gx, gy, r * T); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.fillRect(gx - r * T, gy - r * T, r * T * 2, r * T * 2); };
    const [dx, dy] = DIRV[s.dir];
    hole(s.px, s.py - 0.3, 3.2, 0.9);
    if (s.light || s.flashOn) hole(s.px + dx * 2.2, s.py - 0.3 + dy * 2.2, s.flashOn ? 5.2 : 4.6, 0.95);
    lamps.forEach((l, i) => hole(l.x, l.y + 0.5, 3.1, (i % 5 === 2 && Math.sin(tm * 9 + i) > 0.6) ? 0.35 : 0.8));
    hole(35, 10, 4.5, 0.55); hole(53.5, 9, 6, 0.45); hole(60.5, 14.5, 1.6, 0.7); hole(84, 13, 5, 0.42); hole(84, 54, 6, 0.4); hole(90, 59, 2.2, 0.5);
    if (s.flags.store_open) hole(35, 6.5, 2.4, 0.6);
    (P.LIGHTS || []).forEach((l, i) => hole(l.x, l.y, l.r, l.flicker && Math.sin(tm * (5 + l.flicker * 2) + i) > 0.75 ? l.a * 0.3 : l.a));
    x.imageSmoothingEnabled = true;
    x.drawImage(lightCv, 0, 0);
    // 가로등의 따뜻한 빛
    x.globalCompositeOperation = 'lighter';
    lamps.forEach(l => { const gx = l.x * T - cx, gy = l.y * T - cy + 16; if (gx < -100 || gy < -100 || gx > vw + 100 || gy > vh + 100) return; const g = x.createRadialGradient(gx, gy, 0, gx, gy, 80); g.addColorStop(0, 'rgba(255,200,120,0.16)'); g.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = g; x.fillRect(gx - 80, gy - 80, 160, 160); });
    x.globalCompositeOperation = 'source-over';
    x.imageSmoothingEnabled = false;

    // 머리 위 표시: 조사 대상 이름, 수색 진행
    u16();
    const hx = s.px * 16 - qx, hy = s.py * 16 - qy - 22;
    if (W.grab) {
      const gr = W.grab, bw = 40, bx = Math.round(hx - bw / 2), by = Math.round(hy - 10);
      x.fillStyle = 'rgba(8,12,18,.9)'; x.fillRect(bx - 2, by - 2, bw + 4, 19);
      x.fillStyle = '#3a1616'; x.fillRect(bx, by, bw, 4);
      x.fillStyle = '#9be5c9'; x.fillRect(bx, by, Math.round(bw * gr.g), 4);
      x.fillStyle = '#ff6b5c'; x.fillRect(bx, by + 5, Math.round(bw * Math.max(0, gr.t) / GRAB_TIME), 1);
      x.font = '8px "Galmuri9", "Galmuri11", monospace';
      const blink = Math.floor(tm * 8) % 2;
      x.fillStyle = gr.last === 'left' ? '#55666d' : (blink ? '#9be5c9' : '#e8f1ee'); x.fillText('A', bx + 6, by + 14);
      x.fillStyle = gr.last === 'right' ? '#55666d' : (blink ? '#e8f1ee' : '#9be5c9'); x.fillText('D', bx + bw - 11, by + 14);
      x.fillStyle = '#e8f1ee'; x.fillText('↔', bx + bw / 2 - 4, by + 14);
    } else if (W.search) {
      const p = Math.min(1, W.search.t / W.search.total);
      x.fillStyle = '#0b1018'; x.fillRect(hx - 13, hy - 2, 26, 6);
      x.fillStyle = '#9be5c9'; x.fillRect(hx - 12, hy - 1, 24 * p, 4);
    } else if (W.hint && !P.paused && !P.ui.panelOpen()) {
      const label = W.hint.label || ({ npc: '서윤과 대화', trader: '거래하기', rescue: '말 걸기' }[W.hint.kind]) || (W.hint.kind === 'spot' ? '챙기기' : '조사');
      x.font = '8px "Galmuri9", "Galmuri11", monospace';
      const tw = Math.ceil(x.measureText(label).width) + 16, bx = Math.round(hx - tw / 2);
      x.fillStyle = 'rgba(8,12,18,.88)'; x.fillRect(bx, hy - 7, tw, 12);
      x.fillStyle = '#9be5c9'; x.fillRect(bx + 2, hy - 5, 9, 8);
      x.fillStyle = '#0b1018'; x.fillText('E', bx + 4, hy + 2);
      x.fillStyle = '#e8f1ee'; x.fillText(label, bx + 13, hy + 2);
    }
    u32();
    // 피격, 위험, 감염
    if (W.flash > 0) { x.fillStyle = `rgba(200,30,30,${W.flash})`; x.fillRect(0, 0, vw, vh); }
    if (W.fade > 0) { x.fillStyle = `rgba(0,0,0,${Math.min(1, W.fade)})`; x.fillRect(0, 0, vw, vh); }
    const danger = Math.max(s.threat > 0.5 ? (s.threat - 0.5) * 0.7 : 0, s.infection >= 60 ? (s.infection - 60) / 120 : 0, s.hp < 25 ? (25 - s.hp) / 60 : 0);
    if (danger > 0) { const g = x.createRadialGradient(vw / 2, vh / 2, vh * 0.3, vw / 2, vh / 2, vh * 0.8); g.addColorStop(0, 'rgba(120,0,0,0)'); g.addColorStop(1, `rgba(120,0,0,${danger})`); x.fillStyle = g; x.fillRect(0, 0, vw, vh); }
    x.setTransform(1, 0, 0, 1, 0, 0);
  };

  W.canvas = () => cv;
  W.mapCanvas = () => mapCv;
})(window.POL);

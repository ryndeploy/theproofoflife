/* 메인: 타이틀, 이름 입력, 게임 루프, HUD, 입력, 게임 오버, 챕터 종료 */
(function (P) {
  const $ = P.$, esc = P.esc;
  P.paused = true;
  let autosave = 0, hudCache = {};

  /* ── 공용 ── */
  P.risk = n => { P.state.risk = P.clamp(P.state.risk + n, 0, 100); };
  P.ui = {
    inv() {
      const s = P.state, e = $('inv');
      if (!s.inv.length) { e.innerHTML = '<span class="empty">가진 것 없음</span>'; return; }
      e.innerHTML = s.inv.map((id, i) => `<button type="button" data-use="${i}" title="${esc(P.items[id].desc)}"><kbd>${i + 1}</kbd>${esc(P.items[id].name)}</button>`).join('');
    }
  };
  const set = (id, v, prop) => { const k = id + (prop || ''); if (hudCache[k] === v) return; hudCache[k] = v; if (prop) $(id).style[prop] = v; else $(id).textContent = v; };
  function hud() {
    const s = P.state;
    set('hp', Math.round(s.hp)); set('hpBar', s.hp + '%', 'width');
    set('st', Math.round(s.stamina)); set('stBar', s.stamina + '%', 'width');
    const t = P.clock(s.minutes); set('hudTime', t);
    set('hudBat', Math.round(s.battery));
    const lv = s.threat > 0.75 ? 2 : s.threat > 0.35 ? 1 : 0;
    if (hudCache.lv !== lv) { hudCache.lv = lv; const e = $('threat'); e.textContent = '위험 · ' + ['낮음', '주의', '추격당하는 중'][lv]; e.className = 'threat ' + ['', 'mid', 'high'][lv]; }
    if (hudCache.light !== s.light) { hudCache.light = s.light; $('btnLight').classList.toggle('on', s.light); }
    P.phone.status();
  }

  /* ── 오버레이 ── */
  const ov = $('overlay');
  function show(html) { ov.innerHTML = html; ov.classList.add('on'); P.paused = true; }
  function hide() { ov.classList.remove('on'); ov.innerHTML = ''; P.paused = false; }

  function titleScene() {
    const c = document.createElement('canvas'); c.width = 320; c.height = 140;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(P.W.mapCanvas(), 0, 96, 320, 140, 0, 0, 320, 140);
    const pl = P.sprites.player.down[0]; x.drawImage(pl, 44, 40);
    const z = P.sprites.zombie;
    x.drawImage(z.left[1], 170, 52); x.drawImage(z.down[1], 230, 30);
    x.fillStyle = 'rgba(3,6,14,.72)'; x.fillRect(0, 0, 320, 140);
    const g = x.createRadialGradient(52, 50, 0, 52, 50, 60); g.addColorStop(0, 'rgba(255,230,170,.32)'); g.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = g; x.fillRect(0, 0, 320, 140);
    x.drawImage(pl, 44, 40);
    return c.toDataURL('image/png');
  }

  function titleScreen() {
    const sv = P.loadSave();
    show(`<div class="ovcard"><h1 class="logo">THE PROOF<br>OF LIFE</h1><div class="ko">생 존 신 고</div>
      <img class="scene" alt="밤의 골목에 선 주인공과 멀리 다가오는 감염자들" src="${titleScene()}">
      <p>세상이 끝난 밤, 2년 동안 연락하지 않던 친구에게서 메시지가 왔다.<br>"살아 있으면 답장해."</p>
      <div class="ovbtns">${sv ? `<button type="button" class="main" id="ovCont">이어하기 · ${esc(sv.name)} · ${P.clock(sv.minutes)} ${esc(sv.zone || '')}</button>` : ''}<button type="button" class="${sv ? '' : 'main'}" id="ovNew">새 게임</button></div></div>`);
    $('ovNew').onclick = () => sv ? confirmNew() : nameScreen();
    if (sv) $('ovCont').onclick = () => boot(sv, false);
  }
  function confirmNew() {
    show(`<div class="dialog"><p style="font-size:13px;line-height:1.8">새 게임을 시작하면 이어하던 기록이 지워져.<br>정말 처음부터 시작할까?</p><div class="ovbtns"><button type="button" class="main" id="ovYes">처음부터 시작</button><button type="button" id="ovNo">돌아가기</button></div></div>`);
    $('ovYes').onclick = () => { P.clearSave(); nameScreen(); };
    $('ovNo').onclick = titleScreen;
  }
  function nameScreen() {
    show(`<div class="ovcard"><div class="ko">PROFILE</div><p>26세, 중소기업 사무직 회사원.<br>오늘도 야근을 마치고 집으로 가던 길이었다.</p>
      <form class="nameform" id="nameForm" autocomplete="off"><label for="nameIn" style="font-size:13px">내 이름</label>
      <input id="nameIn" maxlength="6" placeholder="친구들이 부르는 이름" aria-describedby="nameMsg">
      <small id="nameMsg">최대 6자. 메시지와 전화에서 이 이름으로 불린다.</small>
      <button type="submit" id="nameGo" disabled>이 이름으로 시작</button></form></div>`);
    const inp = $('nameIn'), go = $('nameGo'), msg = $('nameMsg');
    inp.focus();
    inp.addEventListener('input', () => {
      const v = inp.value.trim();
      const bad = /[<>{}\\]/.test(v);
      go.disabled = !v || bad;
      msg.className = bad ? 'err' : '';
      msg.textContent = bad ? '이름에 쓸 수 없는 기호가 있어.' : v ? `시온이 "${v}${P.hasBatchim(v) ? '아' : '야'}" 하고 부를 거야.` : '최대 6자. 메시지와 전화에서 이 이름으로 불린다.';
    });
    $('nameForm').addEventListener('submit', e => { e.preventDefault(); if (!go.disabled) introScreen(inp.value.trim()); });
  }
  function introScreen(name) {
    const ch = P.chapters[1];
    show(`<div class="ovcard"><div class="ko">CHAPTER 01</div><h2 class="logo" style="font-size:34px">${esc(ch.title)}</h2>${ch.intro.map(l => `<p style="margin:8px auto">${esc(l)}</p>`).join('')}
      <div class="ovbtns"><button type="button" class="main" id="ovStart">시작하기</button></div><p style="font-size:11px">이동 WASD·방향키 · 달리기 Shift · 조사 E · 손전등 F</p></div>`);
    $('ovStart').onclick = () => boot(P.newState(name), true);
  }

  function boot(state, fresh) {
    P.state = state;
    if (!fresh && state.hp <= 0) state.hp = 40;
    P.Z.init(fresh ? null : state.zombies);
    hudCache = {};
    $('zone').textContent = state.zone; $('pos').textContent = '구역 · ' + state.zone;
    $('phonedim').style.opacity = state.settings.saver ? 0.28 : 0;
    P.ui.inv(); P.phone.home(); P.phone.refresh();
    P.W.say(fresh ? '퇴근길 골목. 휴대폰이 요란하게 울린다.' : '이어서 진행한다. 지금 할 일: ' + P.story.goal());
    hide();
    P.save();
    P.beep('msg');
  }

  P.gameOver = function () {
    P.paused = true;
    const sv = P.loadSave();
    setTimeout(() => {
      show(`<div class="ovcard"><div class="ko" style="color:#ff8a7c">SIGNAL LOST</div><h2 class="logo" style="font-size:34px">신호 끊김</h2><p>휴대폰 화면 위로 "읽지 않은 메시지"가 계속 쌓여 간다.</p><div class="ovbtns">${sv ? '<button type="button" class="main" id="ovRetry">마지막 저장에서 다시</button>' : ''}<button type="button" id="ovTitle">타이틀로</button></div></div>`);
      if (sv) $('ovRetry').onclick = () => boot(P.loadSave(), false);
      $('ovTitle').onclick = titleScreen;
    }, 700);
  };

  P.chapterEnd = function () {
    const s = P.state;
    if (s.chapterDone) return;
    s.chapterDone = true; P.save();
    const r = P.relation.summary(), end = P.relation.pickEnding();
    const route = { together: '모두와 옥상에서 버틴다', sion: '시온에게만 약속했다', ara: '아라부터 구하기로 했다' }[s.flags.ch1_route] || '-';
    show(`<div class="ovcard"><div class="ko">CHAPTER 01 COMPLETE</div><h2 class="logo" style="font-size:34px">끊긴 신호</h2>
      <p>${esc(s.name)}의 첫 번째 밤이 지나가고 있다. 옥상으로 이어지는 비상계단 위에서, 누군가 오고 있다.</p>
      <div class="ovstats"><div>시온과의 관계<b>${esc(r.sion.status)}</b>신뢰 ${Math.round(r.sion.trust)} · 호감 ${Math.round(r.sion.affection)}</div><div>마지막 선택<b>${esc(route)}</b>선택 ${s.log.length}번</div><div>한서윤<b>${esc(r.seoyun.status)}</b>신뢰 ${Math.round(r.seoyun.trust)}</div><div>강아라<b>${esc(r.ara.status)}</b>신뢰 ${Math.round(r.ara.trust)}</div></div>
      <p>${end && end.who === 'sion' ? `지금 이대로라면… <b style="color:#9be5c9">「${esc(end.title)}」</b><br>` : '엔딩은 마지막 챕터까지 쌓인 선택으로 결정됩니다.<br>'}2챕터 「출입 기록」에서 이어집니다.</p>
      <div class="ovbtns"><button type="button" class="main" id="ovRoam">계속 둘러보기</button><button type="button" id="ovReset">처음부터 다시</button></div></div>`);
    $('ovRoam').onclick = hide;
    $('ovReset').onclick = () => { P.clearSave(); location.reload(); };
  };

  /* ── 입력 ── */
  const KEYMAP = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', shift: 'run' };
  function toggleLight() {
    const s = P.state; if (!s) return;
    if (!s.light && s.battery <= 2) { P.W.say('배터리가 거의 없어서 손전등을 켤 수 없다.'); return; }
    s.light = !s.light; P.W.say(s.light ? '휴대폰 손전등을 켰다. 멀리까지 보이지만 배터리가 빨리 닳는다.' : '손전등을 껐다.');
  }
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,textarea') || !P.state || P.paused) return;
    const k = e.key.toLowerCase();
    if (KEYMAP[k]) { P.W.keys[KEYMAP[k]] = true; if (k.startsWith('arrow')) e.preventDefault(); return; }
    if (e.repeat) return;
    if (k === 'e') P.W.interact();
    else if (k === 'f') toggleLight();
    else if (k === 'escape') P.phone.back();
    else if (/^[1-9]$/.test(k)) P.W.useItem(+k - 1);
  });
  document.addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (KEYMAP[k]) P.W.keys[KEYMAP[k]] = false; });
  window.addEventListener('blur', () => { P.W.keys = {}; });
  document.querySelectorAll('#dpad button').forEach(b => {
    const d = b.dataset.dir;
    const on = e => { e.preventDefault(); P.W.keys[d] = true; b.classList.add('held'); try { b.setPointerCapture(e.pointerId); } catch (er) { } };
    const off = () => { P.W.keys[d] = false; b.classList.remove('held'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  });
  $('btnInteract').onclick = () => P.state && !P.paused && P.W.interact();
  $('btnPhone').onclick = () => P.state && P.phone.open('messages');
  $('btnLight').onclick = toggleLight;
  $('inv').addEventListener('click', e => { const b = e.target.closest('[data-use]'); if (b && !P.paused) P.W.useItem(+b.dataset.use); });

  /* ── 루프 ── */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const s = P.state;
    if (s && !P.paused) {
      s.elapsed += dt * 1000;
      s.minutes += dt / 6;
      const drain = (s.settings.saver ? 1 / 160 : 1 / 80) + (s.light ? 1 / 20 : 0);
      s.battery = Math.max(1, s.battery - drain * dt);
      if (s.light && s.battery <= 1.5) { s.light = false; P.toast('배터리 부족 · 손전등 꺼짐'); }
      P.W.update(dt); P.Z.update(dt); P.story.update(dt);
      autosave -= dt;
      if (autosave <= 0 && s.threat < 0.3 && s.hp > 0) { autosave = 15; P.save(); }
    }
    if (s) { P.W.render(); P.phone.tick(dt); hud(); }
    requestAnimationFrame(frame);
  }

  /* ── 기존 프로토타입 함수 이름 유지 ── */
  window.move = (dx, dy) => { if (!P.state) return; const o = { x: P.state.px, y: P.state.py }; P.W.moveBody(o, dx * 0.45, dy * 0.45, 0.3); P.state.px = o.x; P.state.py = o.y; };
  window.interact = () => P.W.interact();
  window.usePhone = () => P.phone.open('messages');
  window.say = t => P.toast(t);
  window.openApp = id => P.phone.open(id);
  window.closeApp = () => P.phone.home();
  window.finalChoice = () => P.story.tryFinish();
  window.finishEnding = () => P.chapterEnd();
  window.resetGame = () => { P.clearSave(); location.reload(); };
  window.save = () => P.save();
  window.load = () => { const s = P.loadSave(); if (s) boot(s, false); };

  P.W.init();
  P.phone.init();
  titleScreen();
  requestAnimationFrame(frame);
})(window.POL);

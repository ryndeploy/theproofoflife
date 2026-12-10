/* 월드 위 패널: 소지품, 수색 결과, 거점 보관함, 거래 현장, 종이 지도. 그리고 HUD. */
(function (P) {
  const U = P.ui = {};
  const $ = P.$, esc = P.esc;
  let panel = null; // { type, id, title, x, y, cat, check }
  let hud = {};

  U.panelOpen = () => !!panel;
  U.close = function () { panel = null; $('panel').classList.remove('on'); $('panel').innerHTML = ''; };

  const itemRow = (e, btns, extra) => {
    const d = P.items[e.id];
    return `<div class="irow ${d.junk ? 'junk' : ''}"><span class="iname"><b>${esc(d.name)}</b>${e.n > 1 ? `<em>×${e.n}</em>` : ''}<small>${esc(P.ITEM_CATS[d.cat])} · ${(d.w * e.n).toFixed(2).replace(/\.?0+$/, '')}kg${extra ? ' · ' + extra : ''}</small><small class="desc">${esc(d.desc)}</small></span><span class="ibtns">${btns}</span></div>`;
  };
  const wbar = () => { const w = P.inv.weight(), c = P.inv.cap(); return `<div class="wbar ${w > c * 0.85 ? 'heavy' : ''}"><span>무게 ${w.toFixed(1)} / ${c}kg</span><i><b style="width:${Math.min(100, w / c * 100)}%"></b></i></div>`; };

  function render() {
    const el = $('panel');
    if (!panel) return;
    const s = P.state;
    let html = '';
    if (panel.type === 'inv') {
      const cats = ['all'].concat(Object.keys(P.ITEM_CATS));
      const list = s.inv.filter(e => panel.cat === 'all' || P.items[e.id].cat === panel.cat);
      const st = [];
      st.push(`허기 ${Math.round(s.hunger)}`, `갈증 ${Math.round(s.thirst)}`);
      if (s.bleeding) st.push('<b class="red">출혈</b>');
      if (s.infection > 0) st.push(`<b class="${s.infection >= 50 ? 'red' : 'amber'}">감염 ${Math.round(s.infection)}%</b>`);
      if (s.minutes < s.abxUntil) st.push('<b class="mint">항생제 효과</b>');
      if (P.inv.has('flashlight')) st.push(`손전등 ${Math.round(s.flashCharge)}%`);
      html = `<div class="phead"><b>소지품</b><span class="pst">${st.join(' · ')}</span><button type="button" data-ui="close" aria-label="닫기">✕</button></div>${wbar()}
        <div class="ptabs">${cats.map(c => `<button type="button" class="${panel.cat === c ? 'on' : ''}" data-ui="cat" data-arg="${c}">${c === 'all' ? '전체' : P.ITEM_CATS[c]}</button>`).join('')}</div>
        <div class="plist">${list.length ? list.map(e => { const d = P.items[e.id]; return itemRow(e, (d.use ? `<button type="button" data-ui="use" data-arg="${e.id}">사용</button>` : '') + (d.key ? '<span class="tag">필수</span>' : `<button type="button" data-ui="drop" data-arg="${e.id}">버리기</button>`)); }).join('') : '<p class="pempty">이 분류에는 가진 것이 없다.</p>'}</div>
        <div class="pfoot">I / Tab 닫기 · 숫자 1~5 빠른 사용 · 가방이 있으면 6kg 더 들 수 있다</div>`;
    } else if (panel.type === 'loot') {
      const list = s.containers[panel.id] || [];
      html = `<div class="phead"><b>${esc(panel.title)}</b><button type="button" data-ui="close" aria-label="닫기">✕</button></div>${wbar()}
        <div class="plist">${list.length ? list.map(e => itemRow(e, `<button type="button" data-ui="take" data-arg="${e.id}">가져가기</button>`)).join('') : '<p class="pempty">남은 것이 없다.</p>'}</div>
        ${list.length ? '<div class="pact"><button type="button" class="pri" data-ui="takeall">모두 가져가기</button></div>' : ''}`;
    } else if (panel.type === 'base') {
      const b = s.bases[panel.id], isBase = s.base === panel.id;
      const store = panel.id === 'store' && s.flags.met_seoyun && s.alive.seoyun;
      const raid = b.raided ? `<div class="pwarn">누군가 다녀갔다. ${esc(P.j(b.raided.map(P.trade.nm).join(', '), '이'))} 사라졌다.</div>` : '';
      if (b.raided) b.raided = null;
      const canBoost = (P.inv.has('hammer') || P.inv.has('tape')) && s.minutes - s.baseBoostAt > 10;
      html = `<div class="phead"><b>${esc(b.name)} 보관함</b>${isBase ? '<span class="tag mint">내 거점</span>' : ''}<button type="button" data-ui="close" aria-label="닫기">✕</button></div>
        <div class="safety"><span>안전도 ${Math.round(b.safety)}</span><i><b style="width:${b.safety}%;background:${b.safety < 40 ? '#ff6b5e' : b.safety < 65 ? '#f0c36b' : '#5fd39a'}"></b></i><small>${b.safety < 40 ? '위험 · 자리를 비우면 약탈당할 수 있다' : '물건을 두고 자리를 비우면 조금씩 떨어진다'}</small></div>${raid}
        <div class="pact">${isBase ? '<button type="button" data-ui="unbase">거점 포기</button>' : '<button type="button" class="pri" data-ui="setbase">거점으로 지정</button>'}<button type="button" data-ui="boost" ${canBoost ? '' : 'disabled'}>${P.inv.has('hammer') ? '망치로 보강 (+20)' : P.inv.has('tape') ? '테이프로 보강 (+12)' : '보강하려면 망치나 테이프 필요'}</button></div>
        <div class="pcols"><div><h5>보관함</h5><div class="plist">${b.items.length ? b.items.map(e => itemRow(e, `<button type="button" data-ui="btake" data-arg="${e.id}">꺼내기</button>`)).join('') : '<p class="pempty">비어 있다.</p>'}</div></div>
        <div><h5>내 소지품</h5>${wbar()}<div class="plist">${s.inv.filter(e => !P.items[e.id].key).map(e => itemRow(e, `<button type="button" data-ui="bput" data-arg="${e.id}">넣기</button>${store ? `<button type="button" data-ui="share" data-arg="${e.id}">서윤에게</button>` : ''}`)).join('') || '<p class="pempty">넣을 물건이 없다.</p>'}</div></div></div>`;
    } else if (panel.type === 'trade') {
      const d = s.deals.find(x => x.id === panel.id);
      if (!d || d.status !== 'set') { U.close(); return; }
      const t = P.TRADERS[d.trader];
      const has = P.inv.has(d.pay[0], d.pay[1]);
      const btns = d.revealed
        ? `<button type="button" data-ui="tswap">그래도 교환</button><button type="button" class="pri" data-ui="tcancel">거래 취소</button>`
        : d.checked
          ? `<button type="button" class="pri" data-ui="tswap" ${has ? '' : 'disabled'}>교환하기</button><button type="button" data-ui="tcancel">거래 취소</button>`
          : `<button type="button" class="pri" data-ui="tswap" ${has ? '' : 'disabled'}>바로 교환</button><button type="button" data-ui="tcheck">물건 먼저 확인</button><button type="button" data-ui="tcancel">거래 취소</button>`;
      html = `<div class="phead"><b>거래 · ${esc(P.who(d.trader).name)}</b><span class="pst">커뮤니티 ${esc(t.handle)}</span><button type="button" data-ui="close" aria-label="닫기">✕</button></div>
        <div class="tswap"><div><small>받을 것</small><b>${esc(P.trade.nm(d.get))}</b></div><i>⇄</i><div><small>줄 것</small><b>${esc(P.trade.nm(d.pay))}</b>${has ? '' : '<small class="red">모자람</small>'}</div></div>
        <p class="pnote">${d.revealed ? '받을 물건이 말한 것과 다르다.' : d.checked ? '물건 상태를 확인했다.' : '모르는 사람과의 거래다. 물건을 먼저 확인하면 속을 위험이 줄지만, 상대가 기분 나빠할 수도 있다.'}</p>
        <div class="pact">${btns}</div>`;
    } else if (panel.type === 'map') {
      html = `<div class="phead"><b>종이 지도</b><span class="pst">GPS 없음 · 내 위치는 직접 찾아야 한다</span><button type="button" data-ui="close" aria-label="닫기">✕</button></div><div class="papermap"><canvas id="paperCv"></canvas></div><div class="pfoot">M 닫기 · 커뮤니티 글과 쪽지로 알게 된 장소가 표시된다</div>`;
    }
    el.innerHTML = html;
    el.className = 'panel on ' + panel.type;
    if (panel.type === 'map') P.drawMap($('paperCv'), { paper: true, labels: true, k: 6 });
  }

  U.openInv = function () { if (panel && panel.type === 'inv') { U.close(); return; } panel = { type: 'inv', cat: 'all' }; render(); };
  U.openLoot = function (id, title) { const s = P.state; panel = { type: 'loot', id, title, x: s.px, y: s.py }; render(); };
  U.openBase = function (id) { const s = P.state; panel = { type: 'base', id, x: s.px, y: s.py }; render(); };
  U.openTrade = function (id) { const s = P.state; panel = { type: 'trade', id, x: s.px, y: s.py }; render(); };
  U.openMap = function () {
    if (panel && panel.type === 'map') { U.close(); return; }
    if (!P.inv.has('papermap')) { P.W.say('종이 지도가 없다. 마트 계산대나 주유소, 경찰서 책상에서 찾을 수 있을지도 모른다.'); return; }
    panel = { type: 'map' }; render();
  };
  U.refresh = function () { U.quick(); if (panel && panel.type !== 'map') render(); };

  // 멀어지면 보관함·거래 패널은 닫힌다
  U.update = function () {
    if (!panel || panel.x == null) return;
    const s = P.state;
    if (Math.hypot(s.px - panel.x, s.py - panel.y) > 1.6) U.close();
  };

  $('panel').addEventListener('click', e => {
    const b = e.target.closest('[data-ui]'); if (!b || !P.state) return;
    const a = b.dataset.ui, arg = b.dataset.arg, s = P.state;
    switch (a) {
      case 'close': U.close(); return;
      case 'cat': panel.cat = arg; break;
      case 'use': P.inv.use(arg); break;
      case 'drop': P.inv.drop(arg, 1); break;
      case 'take': { const n = P.inv.take(s.containers[panel.id], arg); if (n) P.toast('획득 · ' + P.items[arg].name + (n > 1 ? ' ×' + n : '')); break; }
      case 'takeall': { const r = P.inv.takeAll(s.containers[panel.id]); if (r.any) P.toast('모두 챙겼다'); if (r.full) P.W.say('다 들 수가 없다. 무거운 것은 두고 가야 한다.'); break; }
      case 'btake': P.inv.take(s.bases[panel.id].items, arg); break;
      case 'bput': P.inv.put(s.bases[panel.id].items, arg, P.inv.count(arg)); break;
      case 'share': {
        if (P.inv.remove(arg, 1)) {
          P.relation.change('seoyun', { trust: 3 });
          P.W.say('서윤에게 ' + P.j(P.items[arg].name, '을') + ' 건넸다. 서윤: "…고마워요. 이건 안 잊을게요."', true);
        }
        break;
      }
      case 'setbase': s.base = panel.id; P.toast('거점 지정 · ' + s.bases[panel.id].name); break;
      case 'unbase': s.base = null; P.toast('거점을 포기했다'); break;
      case 'boost': {
        const bb = s.bases[panel.id];
        if (P.inv.has('hammer')) {
          bb.safety = Math.min(100, bb.safety + 20); s.baseBoostAt = s.minutes;
          P.Z.noise(s.px, s.py, 6); P.beep('hit');
          P.W.say('남은 판자와 못으로 입구를 덧댔다. 망치 소리가 울린다.');
        } else if (P.inv.has('tape')) {
          P.inv.remove('tape', 1);
          bb.safety = Math.min(100, bb.safety + 12); s.baseBoostAt = s.minutes;
          P.Z.noise(s.px, s.py, 2);
          P.W.say('박스테이프로 문틈과 손잡이를 칭칭 감았다. 소리는 거의 나지 않았다.');
        }
        break;
      }
      case 'tswap': case 'tcheck': case 'tcancel': {
        const r = P.trade.meet(panel.id, a === 'tswap' ? 'swap' : a === 'tcheck' ? 'check' : 'cancel');
        if (r && r.done) { U.close(); P.ui.quick(); P.phone.refresh(); return; }
        break;
      }
    }
    P.save(); render(); U.quick();
  });

  /* ── 대화 상자: 동료, 회의실 문 너머, 확인 질문 ──
     spec: { lines:[], choices:[{ text, if(s), take:[id,n], give:[id,n], flags, note, reply:[], fn }], first:{flag:값} }
     열려 있는 동안 게임은 멈춘다. 숫자 키로 고르고, 선택지가 없으면 E·Space·Esc로 닫는다. */
  let talkSpec = null;
  U.talking = () => !!talkSpec;
  U.talk = function (spec) {
    if (!spec || !P.state) return;
    const s = P.state;
    if (spec.first) Object.keys(spec.first).forEach(k => { if (!s.flags[k]) P.setFlag(k, spec.first[k]); });
    talkSpec = spec; P.paused = true; P.W.keys = {};
    const ch = (spec.choices || []).filter(c => !c.if || c.if(s));
    spec._ch = ch;
    const el = $('talk');
    el.innerHTML = `<div class="tlines">${spec.lines.map(l => `<p>${esc(P.fmt(l))}</p>`).join('')}</div><div class="tchoices">${ch.length
      ? ch.map((c, i) => `<button type="button" data-tc="${i}"><kbd>${i + 1}</kbd>${esc(P.fmt(c.text))}</button>`).join('')
      : '<button type="button" data-tc="x"><kbd>E</kbd>닫기</button>'}</div>`;
    el.classList.add('on');
  };
  U.closeTalk = () => closeTalk();
  function closeTalk() { talkSpec = null; $('talk').classList.remove('on'); $('talk').innerHTML = ''; P.paused = false; }
  function pickTalk(i) {
    const sp = talkSpec; if (!sp) return;
    const c = sp._ch[i];
    closeTalk();
    if (!c) return;
    if (c.take) P.inv.remove(c.take[0], c.take[1]);
    if (c.give) P.inv.give(c.give[0], c.give[1]);
    if (c.flags) Object.keys(c.flags).forEach(k => P.setFlag(k, c.flags[k]));
    if (c.note) P.story.addNote(c.note);
    if (c.fn) c.fn();
    if (c.reply) U.talk({ lines: c.reply });
    U.quick(); P.save();
  }
  $('talk').addEventListener('click', e => {
    const b = e.target.closest('[data-tc]'); if (!b) return;
    if (b.dataset.tc === 'x') closeTalk(); else pickTalk(+b.dataset.tc);
  });
  document.addEventListener('keydown', e => {
    if (!talkSpec || e.repeat) return;
    const c = e.code, n = talkSpec._ch.length;
    if (/^Digit[1-9]$/.test(c) && +c.slice(5) <= n) { e.preventDefault(); e.stopPropagation(); pickTalk(+c.slice(5) - 1); return; }
    if (c === 'Escape' || (!n && (c === 'KeyE' || c === 'Space' || c === 'Enter'))) { e.preventDefault(); e.stopPropagation(); closeTalk(); }
  }, true);

  /* ── 빠른 사용 칸 ── */
  U.quick = function () {
    const s = P.state, e = $('inv');
    if (!s) return;
    const q = P.inv.quick();
    e.innerHTML = q.length ? q.map((it, i) => `<button type="button" data-use="${i}" title="${esc(P.items[it.id].desc)}"><kbd>${i + 1}</kbd>${esc(P.items[it.id].name)}${it.n > 1 ? `<em>${it.n}</em>` : ''}</button>`).join('') : '<span class="empty">쓸 수 있는 소모품 없음</span>';
    e.insertAdjacentHTML('beforeend', `<button type="button" class="bag" data-bag="1"><kbd>I</kbd>소지품 ${P.inv.weight().toFixed(1)}/${P.inv.cap()}kg</button>`);
  };
  U.inv = U.quick;
  $('inv').addEventListener('click', e => {
    if (!P.state || P.paused) return;
    const b = e.target.closest('[data-use]'); if (b) { P.W.useItem(+b.dataset.use); return; }
    if (e.target.closest('[data-bag]')) U.openInv();
  });

  /* ── HUD ── */
  const set = (id, v, prop) => { const k = id + (prop || ''); if (hud[k] === v) return; hud[k] = v; if (prop) $(id).style[prop] = v; else $(id).textContent = v; };
  const setH = (id, v) => { if (hud[id] === v) return; hud[id] = v; $(id).innerHTML = v; };
  U.resetHud = () => { hud = {}; };
  U.hud = function () {
    const s = P.state;
    set('hp', Math.round(s.hp)); set('hpBar', s.hp + '%', 'width');
    set('st', Math.round(s.stamina)); set('stBar', s.stamina + '%', 'width');
    set('hu', Math.round(s.hunger)); set('huBar', s.hunger + '%', 'width');
    set('th', Math.round(s.thirst)); set('thBar', s.thirst + '%', 'width');
    set('hudTime', P.clock(s.minutes));
    const lv = s.threat > 0.75 ? 2 : s.threat > 0.35 ? 1 : 0;
    if (hud.lv !== lv) { hud.lv = lv; const e = $('threat'); e.textContent = '위험 · ' + ['낮음', '주의', '추격당하는 중'][lv]; e.className = 'threat ' + ['', 'mid', 'high'][lv]; }
    const chips = [];
    if (s.bleeding) chips.push('<i class="chip red">출혈</i>');
    if (s.infection > 0) chips.push(`<i class="chip ${s.infection >= 50 ? 'red' : 'amber'}">감염 ${Math.round(s.infection)}%</i>`);
    if (s.minutes < s.abxUntil) chips.push('<i class="chip mint">항생제</i>');
    if (s.hunger >= 70) chips.push('<i class="chip amber">배고픔</i>');
    if (s.thirst >= 70) chips.push('<i class="chip amber">목마름</i>');
    if (s.flashOn) chips.push(`<i class="chip">손전등 ${Math.round(s.flashCharge)}%</i>`);
    if (P.W.crouch) chips.push('<i class="chip mint">웅크림</i>');
    if (P.W.grab) chips.push('<i class="chip red">붙잡힘</i>');
    if (s.phone.outlet) chips.push('<i class="chip mint">충전 중</i>');
    setH('chips', chips.join(''));
    // 7층을 떠나기 전: 챙길 것
    const showCL = s.flags.office_start && !s.flags.left_office;
    let cl = '';
    if (showCL) {
      const rows = P.CHECKLIST.map(c => ({ c, ok: c.ids.some(id => P.inv.has(id)) }));
      cl = `<h6>챙길 것 ${rows.filter(r => r.ok).length}/${rows.length}</h6>` + rows.map(r => `<div class="${r.ok ? 'ok' : ''}"><i>${r.ok ? '✓' : '·'}</i>${esc(r.c.label)}<small>${r.ok ? '' : esc(r.c.hint)}</small></div>`).join('');
    }
    setH('checklist', cl);
    if (hud.cl !== showCL) { hud.cl = showCL; $('checklist').classList.toggle('on', showCL); }
    const net = P.surv.dead() ? '꺼짐' : s.phone.airplane ? '비행기 모드' : P.surv.online() ? (P.surv.wifiOk() ? 'Wi-Fi' : '긴급망') : '끊김';
    if (hud.net !== net) { hud.net = net; const e = $('signal'); e.textContent = net; e.className = net === '긴급망' || net === 'Wi-Fi' ? 'ok' : 'weak'; }
    if (hud.crouch !== P.W.crouch) { hud.crouch = P.W.crouch; $('btnCrouch').classList.toggle('on', hud.crouch); }
    if (hud.light !== (s.light || s.flashOn)) { hud.light = s.light || s.flashOn; $('btnLight').classList.toggle('on', hud.light); }
    const wk = P.inv.weight().toFixed(1) + '/' + P.inv.cap();
    if (hud.w !== wk) { hud.w = wk; U.quick(); }
  };
})(window.POL);

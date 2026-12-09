/* 스마트폰: 홈 화면, 앱 화면 전환, 메시지·전화·연락처·갤러리·카메라·지도·메모·시계·설정 */
(function (P) {
  const PH = P.phone = { cur: null };
  const C = () => P.characters;
  const esc = P.esc;

  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    calls: svg('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>'),
    messages: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>'),
    contacts: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    gallery: svg('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>'),
    camera: svg('<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>'),
    map: svg('<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
    notes: svg('<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h4"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    settings: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
    files: svg('<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    wallet: svg('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'),
    store: svg('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    folder: svg('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
    radio: svg('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l10-5"/><circle cx="15" cy="14" r="3"/><path d="M6 13h4M6 16h4"/>')
  };
  const APPS = {
    clock: { label: '시계', bg: '#f3f5f1', fg: '#344047', title: '시계' },
    map: { label: '지도', bg: '#e9f3ec', fg: '#2c8a5a', title: '지도' },
    notes: { label: '메모', bg: '#fff0ae', fg: '#776139', title: '메모' },
    gallery: { label: '갤러리', bg: '#e94c83', fg: '#fff', title: '갤러리' },
    camera: { label: '카메라', bg: '#d9534f', fg: '#fff', title: '카메라' },
    contacts: { label: '연락처', bg: '#f08c3a', fg: '#fff', title: '연락처' },
    settings: { label: '설정', bg: '#536d83', fg: '#fff', title: '설정' },
    files: { label: '내 파일', bg: '#f6c544', fg: '#fff', title: '내 파일' },
    wallet: { label: 'Wallet', bg: '#2188d9', fg: '#fff', title: 'Wallet' },
    store: { label: 'Store', bg: '#8b5cf6', fg: '#fff', title: 'Galaxy Store' },
    folder: { label: 'Samsung', bg: '#f3f5f1', fg: '#3b5bd9', title: 'Samsung' },
    radio: { label: '재난방송', bg: '#2d3a45', fg: '#ffcf6b', title: '재난방송' },
    calls: { label: '전화', bg: '#16ad78', fg: '#fff', title: '전화' },
    messages: { label: '메시지', bg: '#2f7cf6', fg: '#fff', title: '메시지' }
  };
  const GRID = ['clock', 'map', 'notes', 'gallery', 'camera', 'contacts', 'settings', 'files', 'wallet', 'store', 'folder', 'radio'];
  const DOCK = ['calls', 'messages', 'camera', 'contacts'];
  const appBtn = (id, withLabel) => `<button type="button" class="app" data-act="open" data-arg="${id}" aria-label="${APPS[id].label}"><span class="ico" style="background:${APPS[id].bg};color:${APPS[id].fg}">${ICON[id]}</span>${withLabel ? `<label>${APPS[id].label}</label>` : ''}<span class="badge" data-badge="${id}"></span></button>`;

  const photoCache = {};
  const photoSrc = id => photoCache[id] || (photoCache[id] = P.drawPhoto(id));
  const avatar = (who, cls) => { const c = C()[who] || C().me; return `<div class="avatar ${cls || ''}" style="background:${c.color}">${esc(c.initials)}</div>`; };
  let camCv = null, dialed = '', confirmClear = false, callTab = 'log';

  PH.init = function () {
    P.$('appgrid').innerHTML = GRID.map(id => appBtn(id, true)).join('');
    P.$('dock').innerHTML = DOCK.map(id => appBtn(id, false)).join('');
    P.$('phone').addEventListener('click', onClick);
    P.$('appBack').addEventListener('click', PH.back);
    P.$('banner').addEventListener('click', () => { const b = P.$('banner'); b.classList.remove('on'); if (b._go) PH.open(b._go.app, b._go.arg); });
  };

  PH.isViewing = th => PH.cur && PH.cur.app === 'thread' && PH.cur.arg === th;

  PH.open = function (app, arg) {
    PH.cur = { app, arg };
    if (app === 'thread') P.state.unread[arg] = 0;
    P.$('banner').classList.remove('on');
    confirmClear = false;
    P.$('launcher').style.display = 'none';
    P.$('appview').classList.add('active');
    P.$('phone').classList.add('light-ui');
    PH.render(true);
    if (P.state.battery > 1) P.state.battery = Math.max(1, P.state.battery - 0.05);
  };
  PH.home = function () {
    PH.cur = null;
    P.$('appview').classList.remove('active');
    P.$('launcher').style.display = 'block';
    P.$('phone').classList.remove('light-ui');
    PH.badges();
  };
  PH.back = function () {
    const c = PH.cur;
    if (!c) return;
    if (c.app === 'thread') PH.open('messages');
    else if (c.app === 'contact') PH.open('contacts');
    else if (c.app === 'photo') PH.open('gallery');
    else PH.home();
  };

  PH.notify = function (title, text, go) {
    const b = P.$('banner');
    b.innerHTML = `<small>${esc(title)} · 지금</small>${esc(text.length > 60 ? text.slice(0, 60) + '…' : text)}`;
    b._go = go; b.classList.add('on');
    clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), 3800);
    PH.badges();
  };

  PH.badges = function () {
    const s = P.state; if (!s) return;
    const msgs = Object.values(s.unread).reduce((a, b) => a + b, 0);
    const missed = s.calls.filter(c => c.type === 'missed' && !c.seen).length;
    document.querySelectorAll('[data-badge]').forEach(e => {
      const n = e.dataset.badge === 'messages' ? msgs : e.dataset.badge === 'calls' ? missed : 0;
      e.textContent = n; e.classList.toggle('on', n > 0);
    });
  };

  PH.refresh = function () { PH.badges(); PH.renderCall(); if (PH.cur) PH.render(false); };

  /* ── 화면 그리기 ── */
  let lastSig = '';
  PH.render = function (fresh) {
    const c = PH.cur; if (!c) return;
    const box = P.$('appContent');
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
    const prevTop = box.scrollTop;
    const v = VIEWS[c.app] ? VIEWS[c.app](c.arg) : { title: APPS[c.app] ? APPS[c.app].title : c.app, html: '<p class="hint">현재 사용할 수 있는 데이터가 없어.</p>' };
    P.$('appTitle').textContent = v.title;
    P.$('appSub').textContent = v.sub || '';
    box.innerHTML = v.html;
    P.$('appExtra').innerHTML = v.extra || '';
    if (c.app === 'thread') { if (fresh || atBottom) box.scrollTop = box.scrollHeight; else box.scrollTop = prevTop; }
    else box.scrollTop = fresh ? 0 : prevTop;
    if (c.app === 'camera') camCv = box.querySelector('canvas');
    if (c.app === 'map') drawMap(box.querySelector('canvas'));
    lastSig = sig();
  };
  function sig() {
    const s = P.state, c = PH.cur;
    if (!c || c.app !== 'thread') return '';
    return typingFor(c.arg) + '|' + (s.threads[c.arg] || []).length + '|' + (s.pending[c.arg] || '');
  }
  function typingFor(th) {
    const s = P.state;
    const q = s.queue.find(q => q.a.type === 'msg' && q.a.thread === th && q.a.from !== 'me');
    return q && q.t - s.elapsed < 2600 ? q.a.from : '';
  }

  // 매 프레임 호출: 카메라 미리보기, 타이핑 표시 갱신
  let tickT = 0;
  PH.tick = function (dt) {
    if (PH.cur && PH.cur.app === 'camera' && camCv) {
      const src = P.W.canvas(), x = camCv.getContext('2d');
      x.imageSmoothingEnabled = false;
      const w = Math.min(src.width, src.height * 0.75), h = w / 0.75;
      x.drawImage(src, (src.width - w) / 2, (src.height - h) / 2, w, h, 0, 0, camCv.width, camCv.height);
      x.fillStyle = '#ffffffaa'; x.font = '8px monospace'; x.fillText(P.clock(P.state.minutes), 6, 12);
    }
    tickT -= dt;
    if (tickT <= 0) {
      tickT = 0.3;
      if (PH.cur && PH.cur.app === 'thread' && sig() !== lastSig) PH.render(false);
      if (PH.cur && PH.cur.app === 'clock') { const e = document.getElementById('bigTime'); if (e) e.textContent = P.clock(P.state.minutes); }
      if (P.state.incoming) PH.renderCall();
    }
  };

  /* ── 통화 화면 ── */
  let callSig = '';
  PH.renderCall = function () {
    const s = P.state, el = P.$('callscreen');
    if (!s) return;
    const sg = JSON.stringify([s.incoming && s.incoming.id, s.call && s.call.lines.length, s.call && s.call.pending]);
    if (sg === callSig) return;
    callSig = sg;
    if (s.incoming || s.call) P.$('banner').classList.remove('on');
    if (s.incoming) {
      const who = C()[s.incoming.from];
      el.innerHTML = `<div class="st">수신 전화</div>${avatar(s.incoming.from, 'ring')}<h3>${esc(who.name)}</h3><div class="st">휴대전화 ${esc(who.phone)}</div><div class="lines"></div><div class="callbtns"><button type="button" class="dec" data-act="decline">거절</button><button type="button" class="acc" data-act="accept">받기</button></div>`;
      el.classList.add('on');
    } else if (s.call) {
      const who = C()[s.call.from];
      const n = s.call.pending && P.story.node(s.call.pending);
      el.innerHTML = `<div class="st">통화 중</div><h3>${esc(who.name)}</h3><div class="lines" id="callLines">${s.call.lines.map(l => `<div class="ln ${l.from === 'me' ? 'me' : ''}"><b>${l.from === 'me' ? '나' : esc(who.short)}</b>${esc(l.text)}</div>`).join('')}</div>${n ? n.choices.map((c, i) => `<button type="button" class="choice ${c.silent ? 'silent' : ''}" data-act="choose" data-arg="${s.call.pending}|${i}">${esc(P.fmt(c.text))}</button>`).join('') : '<div class="st">…</div>'}`;
      el.classList.add('on');
      const ln = document.getElementById('callLines'); if (ln) ln.scrollTop = ln.scrollHeight;
    } else { el.classList.remove('on'); el.innerHTML = ''; }
  };

  /* ── 지도 ── */
  function drawMap(c) {
    if (!c) return;
    const s = P.state, g = P.map.grid, k = 3;
    c.width = P.map.W * k; c.height = P.map.H * k;
    const x = c.getContext('2d');
    const col = ch => 'HBSCMw'.includes(ch) ? ({ S: '#5c8f9a', C: '#3d5576', M: '#8a7a6a' }[ch] || '#9aa39a') : '.:;+'.includes(ch) ? '#f4f1ea' : ch === '"' || ch === 'T' ? '#b9d3ac' : '#e3e1d8';
    g.forEach((row, y) => row.forEach((ch, i) => { x.fillStyle = col(ch); x.fillRect(i * k, y * k, k, k); }));
    // 가 보지 않은 곳은 흐리게
    x.fillStyle = 'rgba(70,82,90,.55)';
    for (let y = 0; y < P.map.H; y += 2) for (let i = 0; i < P.map.W; i += 2) if (!s.visited[(i / 2) + ',' + (y / 2)]) x.fillRect(i * k, y * k, 2 * k, 2 * k);
    const pin = (px, py, color) => { x.fillStyle = '#fff'; x.fillRect(px * k - 4, py * k - 4, 8, 8); x.fillStyle = color; x.fillRect(px * k - 3, py * k - 3, 6, 6); };
    if (s.flags.seoyun_known) pin(35, 7, '#b0566a');
    if (s.flags.ara_known) pin(36, 30, '#c27a2c');
    if (s.flags.call2_done) pin(53, 8, '#2f7a5f');
    pin(s.px, s.py, '#2f7cf6');
  }

  /* ── 앱별 화면 ── */
  const VIEWS = {
    messages() {
      const s = P.state;
      const order = Object.keys(s.threads).filter(t => s.threads[t].some(m => m.text || m.sys));
      order.sort((a, b) => lastIdx(b) - lastIdx(a));
      function lastIdx(t) { const f = s.threads[t].map(m => m._o || 0); return Math.max(0, ...f); }
      const rows = order.map(t => {
        const list = s.threads[t].filter(m => m.text || m.sys), last = list[list.length - 1];
        const nm = t === 'group' ? `${C().group.name} <span class="pill gray">4</span>` : esc(C()[t].name);
        const u = s.unread[t] || 0, wait = s.pending[t];
        return `<button type="button" class="contact" data-act="thread" data-arg="${t}">${avatar(t)}<div class="meta"><b>${nm}</b><span>${esc(P.fmt(last.text || last.sys))}</span></div><div class="side2">${esc(last.time || '')}${u ? `<span class="cnt">${u}</span>` : wait ? '<span class="pill">답장 대기</span>' : ''}</div></button>`;
      }).join('');
      return { title: '메시지', html: rows || '<p class="hint">대화가 없어.</p>' };
    },
    thread(t) {
      const s = P.state, list = s.threads[t] || [];
      const isGroup = t === 'group';
      let html = list.map(m => {
        if (m.div) return `<div class="divider">${esc(m.div)}</div>`;
        if (m.sys) return `<div class="sys">${esc(m.sys)}</div>`;
        if (m.from === 'me') return `<div class="msg me"><div class="tm">${m.read ? '' : '<div class="rd">1</div>'}${esc(m.time || '')}</div><div class="col"><div class="bub">${esc(P.fmt(m.text))}</div></div></div>`;
        const who = C()[m.from] || C().me;
        return `<div class="msg ${m.from === 'alert' ? 'alert' : ''}">${avatar(m.from, 'av')}<div class="col">${isGroup ? `<div class="nm">${esc(who.short || who.name)}</div>` : ''}<div class="bub">${esc(P.fmt(m.text))}</div></div><div class="tm">${esc(m.time || '')}</div></div>`;
      }).join('');
      const tp = typingFor(t);
      if (tp) html += `<div class="typing"><i></i><i></i><i></i> ${esc((C()[tp] || {}).short || '')} 입력 중…</div>`;
      let extra = '';
      const pid = s.pending[t];
      if (pid) {
        const n = P.story.node(pid);
        extra = '<p class="hint">어떻게 답장할까?</p>' + n.choices.map((c, i) => `<button type="button" class="choice ${c.silent ? 'silent' : ''}" data-act="choose" data-arg="${pid}|${i}">${esc(P.fmt(c.text))}</button>`).join('');
      } else if (t === 'alert') extra = '<p class="hint">발신 전용 번호입니다.</p>';
      const nm = isGroup ? C().group.name : C()[t].name;
      return { title: nm, sub: isGroup ? '4명' : '', html, extra };
    },
    calls() {
      const s = P.state;
      s.calls.forEach(c => (c.seen = true));
      const tabs = `<div class="tabs"><button type="button" class="${callTab === 'log' ? 'on' : ''}" data-act="calltab" data-arg="log">최근 기록</button><button type="button" class="${callTab === 'pad' ? 'on' : ''}" data-act="calltab" data-arg="pad">키패드</button></div>`;
      if (callTab === 'pad') {
        const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
        return { title: '전화', html: tabs + `<div class="dial">${esc(dialed) || '&nbsp;'}</div><div class="keypad">${keys.map(k => `<button type="button" data-act="key" data-arg="${k}">${k}</button>`).join('')}</div>`, extra: `<div class="row"><button type="button" class="choice" data-act="key" data-arg="del" style="width:30%;text-align:center">지우기</button><button type="button" class="choice primary" data-act="dial" style="width:66%">통화</button></div>` };
      }
      const lab = { missed: ['부재중', 'red'], in: ['수신', ''], out: ['발신', 'gray'], declined: ['거절', 'gray'], fail: ['연결 안 됨', 'gray'] };
      const rows = s.calls.map(c => { const nm = C()[c.who] ? C()[c.who].name : c.who; const l = lab[c.type]; return `<button type="button" class="contact" data-act="dialto" data-arg="${esc(c.who)}">${C()[c.who] ? avatar(c.who) : '<div class="avatar">☎</div>'}<div class="meta"><b style="${c.type === 'missed' ? 'color:#c0392b' : ''}">${esc(nm)}</b><span>${esc(c.time)}${c.dur ? ' · ' + esc(c.dur) : ''}</span></div><span class="pill ${l[1]}">${l[0]}</span></button>`; }).join('');
      return { title: '전화', html: tabs + rows };
    },
    contacts() {
      const s = P.state;
      const list = ['sion', 'seoyun'].concat(s.flags.ara_known ? ['ara'] : []);
      const rows = list.map(k => { const c = C()[k]; const alive = s.alive[k]; return `<button type="button" class="contact" data-act="contact" data-arg="${k}">${avatar(k)}<div class="meta"><b>${esc(c.name)}</b><span>${esc(c.role)}</span></div><span class="pill ${alive ? '' : 'red'}">${alive ? '생존' : '연락 두절'}</span></button>`; }).join('');
      return { title: '연락처', sub: list.length + '명', html: `<div class="card"><div class="row"><b>${esc(s.name)}</b><span class="pill gray">내 프로필</span></div><span style="color:#6d7b82">26 · 회사원 · 010-****-1209</span></div>` + rows + (s.flags.ara_known ? '' : '<p class="hint">단체방에서 새로운 연락처를 얻을 수 있다.</p>') };
    },
    contact(k) {
      const s = P.state, c = C()[k], r = s.rel[k];
      const st = P.relation.status(k);
      return {
        title: c.name, html: `<div style="text-align:center;padding:10px 0 4px">${avatar(k, 'lg')}<h3 style="margin:10px 0 2px">${esc(c.name)}</h3><div style="color:#6d7b82;font-size:12px">${c.age} · ${esc(c.role)}<br>${esc(c.phone)}</div></div>
        <div class="card"><div class="row"><h4>관계</h4><span class="pill">${esc(st)}</span></div>
        <div class="row"><span>신뢰도</span><b>${Math.round(r.trust)}</b></div><div class="meter"><b style="width:${r.trust}%"></b></div>
        ${c.romance ? `<div class="row"><span>호감도</span><b>${Math.round(r.affection)}</b></div><div class="meter pink"><b style="width:${r.affection}%"></b></div>` : ''}
        <div style="color:#55656c">${esc(c.bio)}</div></div>`,
        extra: `<div class="row"><button type="button" class="choice" style="text-align:center" data-act="thread" data-arg="${k}">메시지</button><button type="button" class="choice" style="text-align:center" data-act="dialto" data-arg="${k}">전화</button></div>`
      };
    },
    gallery() {
      const s = P.state;
      const all = s.shots.map((sh, i) => ({ src: sh.src, id: 'shot:' + i })).reverse().concat(s.photos.map(id => ({ src: photoSrc(id), id })));
      return { title: '갤러리', sub: all.length + '장', html: `<div class="photos">${all.map(p => `<button type="button" data-act="photo" data-arg="${p.id}"><img alt="" src="${p.src}"></button>`).join('')}</div><p class="hint">오래된 사진은 대학 시절 백업 폴더에서 복구된 것이다.</p>` };
    },
    photo(id) {
      const s = P.state;
      if (id.startsWith('shot:')) { const sh = s.shots[+id.slice(5)]; return { title: '사진', html: `<div class="viewer"><img alt="" src="${sh.src}"><p><b>${esc(sh.time)}</b> · ${esc(sh.zone)}<br>오늘 밤 내가 찍은 사진.</p></div>` }; }
      const info = P.photoInfo[id];
      return { title: info.cap, html: `<div class="viewer"><img alt="" src="${photoSrc(id)}"><p><b>${esc(info.cap)}</b><br>${esc(info.text)}</p></div>` };
    },
    camera() {
      return { title: '카메라', html: `<div class="cam"><canvas width="120" height="160"></canvas><div class="flash" id="camFlash"></div><button type="button" class="shutter" data-act="shoot" aria-label="촬영"></button></div><p class="hint">지금 서 있는 곳이 화면에 비친다. 사진은 갤러리에 저장된다. (배터리 1% 사용)</p>` };
    },
    map() {
      const s = P.state;
      return { title: '지도', sub: s.zone, html: `<div class="mapbox"><canvas></canvas></div><div class="legend"><span><i style="background:#2f7cf6"></i>내 위치</span>${s.flags.seoyun_known ? '<span><i style="background:#b0566a"></i>서윤 · 편의점 창고</span>' : ''}${s.flags.ara_known ? '<span><i style="background:#c27a2c"></i>아라 · 지하철역</span>' : ''}${s.flags.call2_done ? '<span><i style="background:#2f7a5f"></i>회사 옥상 · 합류 지점</span>' : ''}</div><p class="hint">GPS 신호가 불안정해 가 본 곳만 지도에 표시된다.</p>` };
    },
    notes() {
      const s = P.state;
      return { title: '메모', html: `<div class="card"><h4>지금 할 일</h4>${esc(P.story.goal())}</div>` + s.notes.map(n => `<div class="note"><small>${esc(n.time)}</small>${esc(n.text)}</div>`).join('') + `<div class="card"><h4>가진 것</h4>${s.inv.map(i => esc(P.items[i].name)).join(', ') || '없음'}</div>` };
    },
    clock() {
      const s = P.state;
      const left = (24 * 60 + 7 * 60 + 32) - (s.minutes < 12 * 60 ? s.minutes + 1440 : s.minutes);
      return { title: '시계', html: `<div class="bigclock"><b id="bigTime">${P.clock(s.minutes)}</b><span>12월 9일 수요일 · 1일차 밤</span></div><div class="card"><div class="row"><span>일출</span><b>07:32</b></div><div class="row"><span>남은 시간</span><b>${Math.floor(left / 60)}시간 ${left % 60}분</b></div></div><div class="card"><div class="row"><span>06:40 출근 알람</span><span class="pill gray">꺼짐</span></div></div>` };
    },
    settings() {
      const s = P.state, st = s.settings;
      const tg = (k, label, sub) => `<button type="button" class="toggle ${st[k] ? 'on' : ''}" data-act="toggle" data-arg="${k}"><span>${label}<br><small style="color:#7d8a90">${sub}</small></span><i></i></button>`;
      return {
        title: '설정', html: `<div class="card"><div class="row"><h4>배터리</h4><b>${Math.round(s.battery)}%</b></div><div class="meter"><b style="width:${s.battery}%;background:${s.battery < 20 ? '#d9534f' : '#3f9b7a'}"></b></div><span style="color:#6d7b82">손전등을 켜면 배터리가 훨씬 빨리 닳는다.</span></div>
        <div class="card">${tg('saver', '절전 모드', '배터리 소모 절반 · 화면 어둡게 · 알림음 끔')}${tg('sound', '알림 소리', '메시지와 전화 소리')}${tg('fast', '빠른 대화', '상대가 답장하는 시간 단축')}</div>
        <div class="card"><div class="row"><span>네트워크</span><b>긴급 통신망 (불안정)</b></div><div class="row"><span>사용자</span><b>${esc(s.name)}</b></div><div class="row"><span>마지막 저장</span><b>${s.savedAt ? new Date(s.savedAt).toLocaleTimeString('ko-KR') : '없음'}</b></div></div>`,
        extra: confirmClear ? `<p class="hint">저장 데이터를 지우고 처음부터 시작할까? 되돌릴 수 없다.</p><div class="row"><button type="button" class="choice" style="text-align:center" data-act="clearno">취소</button><button type="button" class="choice danger" data-act="clearyes">지우고 처음부터</button></div>` : `<div class="row"><button type="button" class="choice" style="text-align:center" data-act="savenow">지금 저장</button><button type="button" class="choice danger" data-act="clearask">저장 데이터 삭제</button></div>`
      };
    },
    files() {
      return { title: '내 파일', html: ['주간보고_1209_최종.xlsx · 48KB', '주간보고_1209_최종_진짜최종.xlsx · 49KB', '사원증_재발급신청서.pdf · 120KB', '대학_사진백업 · 폴더'].map((f, i) => `<button type="button" class="contact" ${i === 3 ? 'data-act="open" data-arg="gallery"' : 'data-act="nofile"'}><div class="avatar" style="background:#f6c544">${i === 3 ? '▤' : '▦'}</div><div class="meta"><b>${esc(f.split(' · ')[0])}</b><span>${esc(f.split(' · ')[1])}</span></div></button>`).join('') };
    },
    wallet() {
      const s = P.state, has = s.inv.includes('card');
      return { title: 'Wallet', html: `<div class="card" style="background:linear-gradient(135deg,#21324d,#3a5b8a);color:#fff"><h4>사원증 · 모바일 연동</h4>${has ? '실물 사원증 확보 · 출입 가능' : '실물 사원증 분실 · 모바일 출입은 서버 오류'}</div><div class="card" style="background:linear-gradient(135deg,#2a7a5a,#58b08a);color:#fff"><h4>교통카드</h4>잔액 12,400원 · 지하철 운행 중단</div><div class="card"><h4>지갑 속</h4><img alt="" src="${photoSrc('old_track')}" style="width:100%;border-radius:8px;image-rendering:pixelated"><span style="color:#6d7b82">폴라로이드. 시온과 찍은 사진이 아직 지갑에 있다.</span></div>` };
    },
    store() { return { title: 'Galaxy Store', html: '<p class="hint">네트워크에 연결할 수 없습니다. 긴급 통신망에서는 일부 서비스만 사용할 수 있습니다.</p>' }; },
    folder() {
      const steps = Math.round(P.W.walk * 1.6 + 4210);
      return { title: 'Samsung', html: `<div class="card"><h4>Samsung Health</h4><div class="row"><span>오늘 걸음 수</span><b>${steps.toLocaleString('ko-KR')}보</b></div><div class="row"><span>심박수</span><b>${Math.round(78 + P.state.threat * 60)} bpm</b></div></div><div class="card"><h4>Samsung Notes</h4>'메모' 앱과 동기화됨</div>` };
    },
    radio() {
      const s = P.state;
      const lines = ['서울시 전역에 외출 자제 권고가 내려졌습니다.', '현재 일부 지역의 통신이 원활하지 않습니다. 긴급 통신망을 이용해 주십시오.', '물린 상처가 있는 사람과의 접촉을 피하십시오.', '구조 헬기는 고층 건물 옥상의 착륙장을 우선 확인하고 있습니다.'];
      return { title: '재난방송', sub: 'FM 95.1', html: lines.map((l, i) => `<div class="note" style="border-color:#d9822b"><small>${P.clock(s.minutes - (lines.length - i) * 7)}</small>${esc(l)}</div>`).join('') };
    }
  };

  /* ── 클릭 처리 ── */
  function onClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b || !P.state) return;
    const act = b.dataset.act, arg = b.dataset.arg, s = P.state;
    switch (act) {
      case 'open': PH.open(arg); break;
      case 'thread': PH.open('thread', arg); break;
      case 'contact': PH.open('contact', arg); break;
      case 'photo': PH.open('photo', arg); break;
      case 'choose': { const [id, i] = arg.split('|'); P.story.choose(id, +i); break; }
      case 'accept': P.story.accept(); break;
      case 'decline': P.story.miss(true); break;
      case 'calltab': callTab = arg; PH.render(true); break;
      case 'key': dialed = arg === 'del' ? dialed.slice(0, -1) : (dialed + arg).slice(0, 13); PH.render(false); break;
      case 'dial': if (dialed) { outgoing(dialed); dialed = ''; } break;
      case 'dialto': outgoing(arg); break;
      case 'shoot': shoot(); break;
      case 'toggle': s.settings[arg] = !s.settings[arg]; P.$('phonedim').style.opacity = s.settings.saver ? 0.28 : 0; PH.render(false); P.save(); break;
      case 'savenow': P.toast(P.save() ? '저장했어.' : '저장할 수 없는 환경이야.'); PH.render(false); break;
      case 'clearask': confirmClear = true; PH.render(false); break;
      case 'clearno': confirmClear = false; PH.render(false); break;
      case 'clearyes': P.clearSave(); location.reload(); break;
      case 'nofile': P.toast('파일을 열 수 있는 앱이 응답하지 않습니다.'); break;
    }
  }

  function outgoing(who) {
    const s = P.state, c = C()[who];
    const name = c ? c.name : who;
    const busy = /^(112|119|1588|120)/.test(who) ? '통화량이 많아 연결할 수 없습니다.' : '상대방의 전화기가 꺼져 있거나 기지국이 혼잡합니다.';
    s.calls.unshift({ who, type: 'fail', time: P.clock(s.minutes) });
    P.toast(name + ' · ' + busy);
    PH.render(false);
  }

  function shoot() {
    const s = P.state;
    if (!camCv) return;
    s.shots.push({ src: camCv.toDataURL('image/png'), time: P.clock(s.minutes), zone: s.zone });
    if (s.shots.length > 9) s.shots.shift();
    s.battery = Math.max(1, s.battery - 1);
    const f = document.getElementById('camFlash'); if (f) { f.style.opacity = 0.9; setTimeout(() => (f.style.opacity = 0), 60); }
    P.toast('사진을 갤러리에 저장했어.');
    P.save();
  }

  // 상태 표시줄
  PH.status = function () {
    const s = P.state, t = P.clock(s.minutes), b = Math.round(s.battery);
    P.$('sbTime').textContent = t; P.$('lwTime').textContent = t; P.$('sbBat').textContent = b;
  };
})(window.POL);

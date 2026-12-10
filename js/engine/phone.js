/* 스마트폰 (One UI 다크 스타일)
   홈 화면, 상태 표시줄, 빠른 설정 패널, 알림 배너, 앱 화면, 통화 화면, 화면 꺼짐(AOD)과 방전 화면. */
(function (P) {
  const PH = P.phone = { cur: null };
  const esc = P.esc;
  const S = () => P.state;

  /* ── 아이콘 ── */
  const svg = (d, fill) => `<svg viewBox="0 0 24 24" ${fill ? 'fill="currentColor" stroke="none"' : 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${d}</svg>`;
  const I = {
    calls: svg('<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>', 1),
    messages: svg('<path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.6 1.4 5 3.7 6.5L5 21.5l4.1-2.2c.9.2 1.9.3 2.9.3 5.5 0 10-3.8 10-8.5S17.5 3 12 3z"/>', 1),
    camera: svg('<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>'),
    settings: svg('<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    map: svg('<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
    notes: svg('<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h4"/>'),
    gallery: svg('<path d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5L12 14.4 7.5 16.8l.9-5L4.8 8.3l5-.7z"/>', 1),
    contacts: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0z"/>', 1),
    community: svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'),
    news: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h6M7 16h8"/>'),
    files: svg('<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', 1),
    wallet: svg('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'),
    folder: svg('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
    store: svg('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    care: svg('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M10 3V2h4v1"/><path d="M12 8l-2 4h4l-2 4"/>'),
    back: svg('<path d="M15 5l-7 7 7 7"/>'),
    more: svg('<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>', 1),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
    down: svg('<path d="M7 10l5 5 5-5"/>'),
    img: svg('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    send: svg('<path d="M3 11.5L21 3l-6.5 18-3-7.5z"/>', 1),
    wifi: svg('<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5.5 12a10 10 0 0 1 13 0"/><path d="M9 15.5a5 5 0 0 1 6 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>'),
    data: svg('<path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4"/>'),
    flash: svg('<path d="M8 2h8l-2 6h-4z"/><path d="M10 8h4v13h-4z"/>'),
    bell: svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    leaf: svg('<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4"/><path d="M8 12h6"/>'),
    plane: svg('<path d="M21 15.5l-8-4.5V5a1.5 1.5 0 0 0-3 0v6l-8 4.5V17l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-4.5l8 2.5z"/>', 1),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>'),
    video: svg('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>'),
    star: svg('<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>', 1),
    group: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14a5.5 5.5 0 0 1 6.5 5.5"/>'),
    person: svg('<circle cx="12" cy="9" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', 1),
    block: svg('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'),
    report: svg('<path d="M5 21V4h11l-1.5 4L16 12H5"/>'),
    inArrow: svg('<path d="M17 7L7 17M7 9v8h8"/>'),
    outArrow: svg('<path d="M7 17L17 7M9 7h8v8"/>'),
    missArrow: svg('<path d="M3 7l7 7 4-4 7 7"/><path d="M3 12V7h5"/>'),
    del: svg('<path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
    power: svg('<path d="M12 3v9"/><path d="M6.3 7a8 8 0 1 0 11.4 0"/>'),
    lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    warn: svg('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>'),
    home: svg('<rect x="6" y="6" width="12" height="12" rx="4"/>'),
    recents: svg('<path d="M7 5v14M12 5v14M17 5v14"/>'),
    navback: svg('<path d="M15 5l-7 7 7 7"/>'),
    keypad: svg('<circle cx="6" cy="5" r="1.4"/><circle cx="12" cy="5" r="1.4"/><circle cx="18" cy="5" r="1.4"/><circle cx="6" cy="11" r="1.4"/><circle cx="12" cy="11" r="1.4"/><circle cx="18" cy="11" r="1.4"/><circle cx="6" cy="17" r="1.4"/><circle cx="12" cy="17" r="1.4"/><circle cx="18" cy="17" r="1.4"/><circle cx="12" cy="22" r="1.4"/>', 1)
  };
  // 도란톡 (가상의 메신저): 말풍선 두 개
  I.doran = svg('<path d="M9.5 4C5.4 4 2 6.7 2 10c0 1.9 1.1 3.6 2.9 4.7L4.2 18l3.4-1.9c.6.1 1.2.2 1.9.2 4.1 0 7.5-2.7 7.5-6.1S13.6 4 9.5 4z"/><path d="M18.6 9.6c.1.4.1.7.1 1.1 0 3.9-3.7 7-8.4 7.4 1.3 1.2 3.2 1.9 5.3 1.9.6 0 1.1-.1 1.6-.2l3 1.6-.6-2.8C21.1 17.6 22 16.2 22 14.6c0-2-1.4-3.8-3.4-5z" opacity=".75"/>', 1);
  I.pin = svg('<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>');
  I.megaphone = svg('<path d="M3 10v4h3l7 4V6L6 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>');
  PH.icon = I;

  const APPS = {
    clock: { label: '시계', bg: '#3d4a73', title: '시계' },
    map: { label: '지도', bg: '#2f9e6e', title: '지도' },
    notes: { label: 'Samsung Notes', bg: '#f2a93b', title: '메모' },
    gallery: { label: '갤러리', bg: '#e8446d', title: '갤러리' },
    contacts: { label: '연락처', bg: '#f07b2e', title: '연락처' },
    community: { label: '동네생존', bg: '#7a5af5', title: '동네생존' },
    news: { label: '뉴스', bg: '#3b6fe0', title: '뉴스' },
    files: { label: '내 파일', bg: '#e9b630', title: '내 파일' },
    wallet: { label: 'Wallet', bg: '#1f7fd6', title: 'Wallet' },
    folder: { label: 'Samsung', bg: '#2a2d35', title: 'Samsung' },
    store: { label: 'Galaxy Store', bg: '#b33f8c', title: 'Galaxy Store' },
    care: { label: '디바이스 케어', bg: '#1aa37a', title: '디바이스 케어' },
    calls: { label: '전화', bg: '#21a663', title: '전화' },
    messages: { label: '메시지', bg: '#3e7bfa', title: '메시지' },
    doran: { label: '도란톡', bg: '#1fb39b', title: '도란톡' },
    camera: { label: '카메라', bg: '#e0473f', title: '카메라' },
    settings: { label: '설정', bg: '#6c7686', title: '설정' }
  };
  const GRID = ['clock', 'map', 'notes', 'gallery', 'contacts', 'community', 'news', 'files', 'wallet', 'folder', 'store', 'care'];
  const DOCK = ['calls', 'messages', 'doran', 'camera', 'settings'];
  // 메신저(도란톡)로 오가는 대화방인지: 챕터 데이터의 messenger 목록
  const isDoran = th => { const ch = P.chapters[(S() || {}).chapter || 1]; return !!(ch && ch.messenger && ch.messenger.includes(th)); };
  PH.isDoran = isDoran;

  // 저장된 일반 연락처 (전화는 걸리지 않는다)
  const EXTRA = {
    boss: { name: '김 팀장님', phone: '010-2213-4830', color: '#5d6f8a', memo: '회사' },
    landlord: { name: '집주인', phone: '010-7734-1102', color: '#7a6a5a', memo: '월세 매달 25일' },
    gym: { name: '동네 헬스장', phone: '02-917-2280', color: '#4e7a6a', memo: '' },
    laundry: { name: '세탁소', phone: '02-944-1317', color: '#7a5a7a', memo: '정장 맡김' },
    daeri: { name: '박 대리', phone: '010-6620-9183', color: '#6a7a8a', memo: '회사' }
  };
  const nameOf = id => (P.characters[id] && P.characters[id].phone ? P.characters[id].name : EXTRA[id] ? EXTRA[id].name : P.who(id).name);
  const phoneOf = id => (P.characters[id] && P.characters[id].phone) || (EXTRA[id] && EXTRA[id].phone) || P.who(id).number || id;
  const colorOf = id => (P.characters[id] && P.characters[id].color) || (EXTRA[id] && EXTRA[id].color) || P.who(id).color || '#55606b';

  const appBtn = (id, label) => `<button type="button" class="app" data-act="open" data-arg="${id}" aria-label="${APPS[id].label}"><span class="ico" style="background:${APPS[id].bg}">${I[id]}</span>${label ? `<label>${APPS[id].label}</label>` : ''}<span class="badge" data-badge="${id}"></span></button>`;
  const avatar = (who, cls) => {
    const c = P.characters[who], e = EXTRA[who], w = P.who(who);
    if (c && c.initials) return `<span class="avatar ${cls || ''}" style="background:${c.color}">${esc(c.initials)}</span>`;
    if (e) return `<span class="avatar ${cls || ''}" style="background:${e.color}">${esc(e.name.replace(/[^가-힣A-Za-z]/g, '').slice(0, 1))}</span>`;
    if (w.unknown || !w.initials) return `<span class="avatar unk ${cls || ''}">${I.person}</span>`;
    return `<span class="avatar ${cls || ''}" style="background:${w.color}">${esc(w.initials)}</span>`;
  };
  // 도란톡 단체방 프로필: 대화에 나온 사람 네 명을 2×2로
  const groupAvatar = (t, cls) => {
    if (!P.GROUPS[t]) return avatar(t, 'sq ' + (cls || ''));
    const who = [];
    (S().threads[t] || []).forEach(m => { if (m.from && m.from !== 'me' && !who.includes(m.from) && P.characters[m.from]) who.push(m.from); });
    return `<span class="gav ${cls || ''}">${who.slice(0, 4).map(w => `<i style="background:${P.characters[w].color}">${esc(P.characters[w].initials.slice(0, 1))}</i>`).join('')}</span>`;
  };
  // "22:41" → "오후 10:41"
  PH.ampm = function (t) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(t || '');
    if (!m) return t || '';
    const h = +m[1];
    return (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + m[2];
  };

  const photoCache = {};
  const photoSrc = id => photoCache[id] || (photoCache[id] = P.drawPhoto(id));
  let camCv = null, dialed = '', confirmClear = false, confirmSlot = 0, callTab = 'recent', comTab = 'board', openNews = -1, sheetOpen = null, qOpen = false;
  let postForm = { give: '', gn: 1, want: 'water', wn: 1, place: 'plaza' };
  let lastTouch = performance.now();
  const notes = []; // 알림 기록 (빠른 설정 패널 아래에 표시)

  /* ── 초기화 ── */
  PH.init = function () {
    P.$('appgrid').innerHTML = GRID.map(id => appBtn(id, true)).join('');
    P.$('dock').innerHTML = DOCK.map(id => appBtn(id, false)).join('');
    const ph = P.$('phone');
    ph.addEventListener('click', onClick);
    ph.addEventListener('input', onInput);
    ph.addEventListener('change', onInput);
    ph.addEventListener('pointerdown', () => { lastTouch = performance.now(); }, true);
    P.$('pwrBtn').addEventListener('click', PH.power);
    initPull();
  };

  PH.isViewing = th => PH.cur && PH.cur.app === 'thread' && PH.cur.arg === th && S().phone.screen && !S().call && !S().incoming;

  PH.open = function (app, arg) {
    const s = S();
    if (!s || P.surv.dead()) return;
    if (!s.phone.screen) PH.wake();
    if (s.battery <= 15 && P.surv.LOCKED_LOW.includes(app)) { PH.cur = { app: 'locked', arg: app }; }
    else PH.cur = { app, arg };
    if (app === 'thread') { s.unread[arg] = 0; s.readT[arg] = s.elapsed; clearNote('m:' + arg); }
    if (app === 'calls' || app === 'news') clearNote(app === 'calls' ? 'c:' : 'news');
    sheetOpen = null; confirmClear = false; confirmSlot = 0; PH.closePanel();
    P.$('launcher').classList.add('hide');
    P.$('appview').classList.add('active');
    PH.render(true);
    PH.badges();
  };
  PH.home = function () {
    PH.cur = null; sheetOpen = null;
    P.$('appview').classList.remove('active');
    P.$('launcher').classList.remove('hide');
    P.$('sheet').classList.remove('on');
    PH.badges();
  };
  PH.back = function () {
    if (qOpen) { PH.closePanel(); return; }
    if (sheetOpen) { sheetOpen = null; P.$('sheet').classList.remove('on'); return; }
    const c = PH.cur;
    if (!c) return;
    if (c.app === 'thread') PH.open(isDoran(c.arg) ? 'doran' : 'messages');
    else if (c.app === 'contact') PH.open(c.from || 'contacts');
    else if (c.app === 'photo') PH.open('gallery');
    else if (c.app === 'post') { comTab = 'board'; PH.open('community'); }
    else PH.home();
  };

  /* ── 알림 (배너 최대 3개, 같은 대화는 합쳐서 최신 내용으로) ── */
  PH.notify = function (n) {
    const s = S();
    if (!s || P.surv.dead()) return;
    if (!s.phone.screen) PH.wake(true);
    const now = P.clock(s.minutes);
    let rec = notes.find(x => x.key === n.key);
    if (rec) { rec.count++; rec.text = n.text; rec.time = now; notes.splice(notes.indexOf(rec), 1); notes.unshift(rec); }
    else { rec = Object.assign({ count: 1, time: now }, n); notes.unshift(rec); if (notes.length > 20) notes.pop(); }
    PH.badges();
    if (s.incoming || s.call) return;
    const box = P.$('banners');
    let b = box.querySelector(`[data-key="${CSS.escape(n.key)}"]`);
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'banner'; b.dataset.key = n.key; box.prepend(b); }
    else box.prepend(b);
    const tApp = n.app === 'thread' ? (isDoran(n.arg) ? 'doran' : 'messages') : n.app;
    const app = APPS[tApp] || APPS.messages;
    const more = rec.count > 1 ? `<em>메시지 ${rec.count}개</em>` : '';
    b.innerHTML = `<div class="bhead"><span class="bico" style="background:${app.bg}">${I[n.app === 'thread' ? tApp : (n.icon || n.app)] || I.messages}</span>${esc(app.label)} · 지금${more}</div><div class="bbody">${n.from ? avatar(n.from, 'sm') : ''}<div><b>${esc(n.title)}</b><span>${esc(P.fmt(n.text))}</span></div></div>`;
    b.onclick = () => { b.remove(); if (n.app === 'thread') PH.open('thread', n.arg); else PH.open(n.app, n.arg); };
    b.classList.remove('out'); void b.offsetWidth; b.classList.add('in');
    clearTimeout(b._t); b._t = setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 260); }, 5200);
    while (box.children.length > 3) box.lastChild.remove();
  };
  function clearNote(prefix) {
    for (let i = notes.length - 1; i >= 0; i--) if (notes[i].key.startsWith(prefix)) notes.splice(i, 1);
    P.$('banners').querySelectorAll('.banner').forEach(b => { if (b.dataset.key.startsWith(prefix)) b.remove(); });
  }

  PH.badges = function () {
    const s = S(); if (!s) return;
    const msgs = Object.keys(s.unread).reduce((a, k) => a + (s.blocked[k] || isDoran(k) ? 0 : s.unread[k]), 0);
    const doran = Object.keys(s.unread).reduce((a, k) => a + (isDoran(k) ? s.unread[k] : 0), 0);
    const missed = s.calls.filter(c => c.type === 'missed' && !c.seen).length;
    const posts = s.posts.filter(id => !s.postsRead[id]).length;
    const news = s.news.length - s.newsRead;
    const map = { messages: msgs, doran, calls: missed, community: posts, news: Math.max(0, news) };
    document.querySelectorAll('[data-badge]').forEach(e => {
      const n = map[e.dataset.badge] || 0;
      e.textContent = n > 99 ? '99+' : n; e.classList.toggle('on', n > 0);
    });
    const aodN = P.$('aodNotes');
    if (aodN) aodN.innerHTML = (msgs ? `<span>${I.messages}${msgs}</span>` : '') + (doran ? `<span>${I.doran}${doran}</span>` : '') + (missed ? `<span>${I.calls}${missed}</span>` : '');
  };

  PH.refresh = function () { PH.badges(); PH.renderCall(); if (PH.cur && S().phone.screen) PH.render(false); if (qOpen) renderPanel(); PH.status(); };

  /* ── 화면 켜기/끄기, 방전 ── */
  PH.power = function () {
    const s = S(); if (!s) return;
    lastTouch = performance.now();
    if (P.surv.dead()) { flashEmpty(); return; }
    if (s.phone.screen) { s.phone.screen = false; s.light = false; PH.closePanel(); }
    else PH.wake();
    PH.status();
  };
  PH.wake = function (byNote) {
    const s = S(); if (!s || P.surv.dead()) return;
    s.phone.screen = true; lastTouch = performance.now();
    if (!byNote && PH.cur) PH.render(false);
    PH.status();
  };
  function flashEmpty() {
    const a = P.$('aod');
    a.classList.add('empty');
    setTimeout(() => a.classList.remove('empty'), 1600);
  }

  /* ── 상태 표시줄 + AOD ── */
  let stSig = '';
  PH.status = function () {
    const s = S(); if (!s) return;
    const t = P.clock(s.minutes), b = Math.max(0, Math.round(s.battery)), ph = s.phone;
    const dead = P.surv.dead(), wifi = P.surv.wifiOk();
    const charging = ph.charging > 0 || ph.outlet;
    const sig = [t, b, dead, ph.screen, ph.airplane, ph.data, wifi, charging, s.light, ph.bright, s.settings.saver].join('|');
    if (sig === stSig) return;
    stSig = sig;
    P.$('sbTime').textContent = t;
    const lw = P.$('lwTime'); if (lw) lw.textContent = t;
    const net = ph.airplane ? `<i class="sbi">${I.plane}</i>` : `${wifi ? `<i class="sbi">${I.wifi}</i>` : ''}${ph.data ? '<b class="lte">LTE</b>' : ''}<i class="bars"><u style="height:30%"></u><u style="height:50%"></u><u style="height:70%" class="${ph.data ? '' : 'off'}"></u><u style="height:95%" class="off"></u></i>`;
    P.$('sbIcons').innerHTML = `${s.light ? `<i class="sbi">${I.flash}</i>` : ''}${net}<span class="bat ${b <= 15 ? 'low' : ''} ${charging ? 'chg' : ''}"><i style="width:${b}%"></i></span><span>${b}%</span>`;
    P.$('phone').classList.toggle('off', !ph.screen || dead);
    P.$('phone').classList.toggle('dead', dead);
    P.$('aodTime').textContent = t;
    P.$('aodBat').textContent = (charging ? '충전 중 · ' : '') + b + '%';
    const dim = dead ? 0 : (1 - ph.bright) * 0.6 + (s.settings.saver ? 0.12 : 0);
    P.$('phonedim').style.opacity = dim.toFixed(2);
    const hb = P.$('hudBat'); if (hb) hb.textContent = b + '%' + (charging ? ' ⚡' : '');
  };

  /* ── 화면 그리기 ── */
  let lastSig = '';
  PH.render = function (fresh) {
    const c = PH.cur; if (!c) return;
    const box = P.$('appContent');
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
    const prevTop = box.scrollTop;
    const v = (VIEWS[c.app] || (() => ({ title: c.app, html: '' })))(c.arg);
    P.$('apphead').innerHTML = v.head || `<button type="button" class="hbtn" data-act="back" aria-label="뒤로">${I.back}</button><h2>${esc(v.title)}</h2><span class="hsp"></span>${v.actions || `<button type="button" class="hbtn" data-act="noop" aria-label="더 보기">${I.more}</button>`}`;
    P.$('appview').className = 'appview active ' + (v.cls || '');
    box.innerHTML = (v.big ? `<div class="bigtitle"><h1>${esc(v.big)}</h1>${v.bigSub ? `<p>${v.bigSub}</p>` : ''}</div>` : '') + v.html;
    P.$('appFoot').innerHTML = v.foot || '';
    if (c.app === 'thread') { if (fresh || atBottom) box.scrollTop = box.scrollHeight; else box.scrollTop = prevTop; }
    else box.scrollTop = fresh ? 0 : prevTop;
    camCv = c.app === 'camera' ? box.querySelector('canvas') : null;
    if (c.app === 'map') P.drawMap(box.querySelector('canvas'), { gps: true });
    renderSheet();
    lastSig = sig();
  };
  function sig() {
    const s = S(), c = PH.cur;
    if (!c || c.app !== 'thread') return '';
    return typingFor(c.arg) + '|' + (s.threads[c.arg] || []).length + '|' + JSON.stringify(s.pending[c.arg] || '');
  }
  function typingFor(th) {
    const s = S();
    if (!P.surv.online()) return '';
    const q = s.queue.find(q => q.a.type === 'msg' && q.a.thread === th && q.a.from !== 'me');
    return q && q.t - s.elapsed < 2600 ? q.a.from : '';
  }

  /* ── 답장 선택지 시트: 입력창을 누르면 열린다 ── */
  function choicesFor(th) {
    const s = S(), p = s.pending[th];
    if (!p) return null;
    if (p.custom) return p.choices.map((c, i) => ({ c, i })).filter(o => !o.c.silent);
    const n = P.story.node(p);
    return n ? n.choices.map((c, i) => ({ c, i })).filter(o => !o.c.silent) : null;
  }
  function renderSheet() {
    const el = P.$('sheet');
    const c = PH.cur;
    if (!sheetOpen || !c || c.app !== 'thread' || c.arg !== sheetOpen) { el.classList.remove('on'); el.innerHTML = ''; if (sheetOpen && (!c || c.arg !== sheetOpen)) sheetOpen = null; return; }
    const list = choicesFor(sheetOpen);
    if (!list || !list.length) { sheetOpen = null; el.classList.remove('on'); el.innerHTML = ''; return; }
    const p = S().pending[sheetOpen];
    el.innerHTML = `<div class="grab"></div>${list.map(o => `<button type="button" class="reply" data-act="choose" data-arg="${esc(p.custom ? sheetOpen : p)}|${o.i}|${esc(sheetOpen)}"><span>${esc(P.fmt(o.c.text))}</span>${I.send}</button>`).join('')}`;
    el.classList.add('on');
  }

  /* ── 매 프레임 ── */
  let tickT = 0;
  PH.tick = function (dt) {
    const s = S();
    if (PH.cur && PH.cur.app === 'camera' && camCv && s.phone.screen) {
      const src = P.W.canvas(), x = camCv.getContext('2d');
      x.imageSmoothingEnabled = false;
      const w = Math.min(src.width, src.height * 0.75), h = w / 0.75;
      x.drawImage(src, (src.width - w) / 2, (src.height - h) / 2, w, h, 0, 0, camCv.width, camCv.height);
      x.fillStyle = '#ffffffcc'; x.font = '11px sans-serif'; x.fillText(P.clock(s.minutes), 8, 16);
    }
    tickT -= dt;
    if (tickT <= 0) {
      tickT = 0.3;
      const c = PH.cur;
      if (c && c.app === 'thread' && sig() !== lastSig) PH.render(false);
      if (c && c.app === 'clock') { const e = document.getElementById('bigTime'); if (e) e.textContent = P.clock(s.minutes); }
      if (c && ['map', 'care', 'news'].includes(c.app) || (c && c.app === 'community' && comTab !== 'mine')) { PH._slow = (PH._slow || 0) + 1; if (PH._slow % 5 === 0) PH.render(false); }
      if (s.incoming || s.call || s.outgoing) PH.renderCall();
      if (s.outgoing && s.elapsed - s.outgoing.t > 4500) endOutgoing();
      // 자동 화면 꺼짐 (2분 동안 휴대폰을 만지지 않으면)
      if (s.phone.autoOff && s.phone.screen && !s.incoming && !s.call && !qOpen && performance.now() - lastTouch > 120000) { s.phone.screen = false; s.light = false; }
      PH.status();
    }
  };

  /* ── 통화 화면 ── */
  let callSig = '';
  PH.renderCall = function () {
    const s = S(), el = P.$('callscreen');
    if (!s) return;
    const sg = JSON.stringify([s.incoming && s.incoming.id, s.call && s.call.lines.length, s.call && s.call.pending, s.outgoing && s.outgoing.who, s.outgoing && s.outgoing.fail]);
    if (sg === callSig) return;
    callSig = sg;
    if (s.incoming || s.call || s.outgoing) P.$('banners').innerHTML = '';
    if (s.incoming) {
      const who = s.incoming.from;
      el.innerHTML = `<div class="cs-top"><div class="st">휴대전화</div><h3>${esc(nameOf(who))}</h3><div class="st">${esc(phoneOf(who))}</div></div>${avatar(who, 'xl ring')}<div class="callbtns"><button type="button" class="dec" data-act="decline" aria-label="거절">${I.calls}</button><button type="button" class="acc" data-act="accept" aria-label="받기">${I.calls}</button></div><div class="st small">받기 또는 거절</div>`;
      el.classList.add('on');
    } else if (s.call) {
      const who = s.call.from;
      const n = s.call.pending && P.story.node(s.call.pending);
      const sec = Math.floor((s.elapsed - s.call.start) / 1000);
      el.innerHTML = `<div class="cs-top"><h3>${esc(nameOf(who))}</h3><div class="st">${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}</div></div><div class="lines" id="callLines">${s.call.lines.map(l => `<div class="ln ${l.from === 'me' ? 'me' : ''}"><b>${l.from === 'me' ? '나' : esc(P.characters[who] ? P.characters[who].short : nameOf(who))}</b>${esc(l.text)}</div>`).join('')}</div><div class="callopts">${n ? n.choices.filter(c => !c.silent).map(c => `<button type="button" class="copt" data-act="choose" data-arg="${s.call.pending}|${n.choices.indexOf(c)}">${esc(P.fmt(c.text))}</button>`).join('') : '<div class="st">…</div>'}</div>`;
      el.classList.add('on');
      const ln = document.getElementById('callLines'); if (ln) ln.scrollTop = ln.scrollHeight;
    } else if (s.outgoing) {
      const o = s.outgoing;
      el.innerHTML = `<div class="cs-top"><div class="st">${o.fail ? esc(o.fail) : '전화 거는 중…'}</div><h3>${esc(nameOf(o.who))}</h3><div class="st">${esc(phoneOf(o.who))}</div></div>${avatar(o.who, 'xl')}<div class="callbtns one"><button type="button" class="dec" data-act="endout" aria-label="종료">${I.calls}</button></div>`;
      el.classList.add('on');
    } else { el.classList.remove('on'); el.innerHTML = ''; }
  };
  function outgoing(who) {
    const s = S();
    if (s.incoming || s.call) return;
    s.outgoing = { who, t: s.elapsed };
    if (!P.surv.online()) s.outgoing.fail = '모바일 네트워크를 사용할 수 없습니다';
    callSig = ''; PH.renderCall();
  }
  function endOutgoing() {
    const s = S(), o = s.outgoing; if (!o) return;
    const known = P.characters[o.who] || EXTRA[o.who];
    s.calls.unshift({ who: o.who, type: 'out', day: '오늘', time: P.clock(s.minutes), dur: '연결 안 됨' });
    s.outgoing = null; callSig = ''; PH.renderCall();
    P.toast(/^(112|119)/.test(o.who) ? '통화량이 많아 연결할 수 없습니다' : known ? '상대방의 전화기가 꺼져 있거나 기지국이 혼잡합니다' : '연결할 수 없는 번호입니다');
    PH.render(false); P.save();
  }

  /* ── 지도 그리기 (휴대폰 지도 앱, 종이 지도 공용) ── */
  P.drawMap = function (c, o) {
    if (!c) return;
    o = o || {};
    const s = S(), g = P.map.grid, k = o.k || 4;
    const MH = P.map.outH || P.map.H; // 지도는 바깥만 (7층은 그리지 않는다)
    c.width = P.map.W * k; c.height = MH * k;
    const x = c.getContext('2d');
    const paper = o.paper;
    const col = ch => {
      if ('HBSCMAGYNJIWVw'.includes(ch)) return paper ? '#cbbf9f' : ({ S: '#3d7f8c', C: '#3d5576', M: '#7a6a5a', A: '#3d8a7a', G: '#3d4f86', Y: '#8a8f98', N: '#7a6047', J: '#4f6a45', I: '#5d6270', W: '#6a5f50', V: '#8a4a3a' }[ch] || '#3a3f48');
      if ('.:;+K'.includes(ch)) return paper ? '#f3ead2' : '#5a5f66';
      if (ch === '"' || ch === 'T') return paper ? '#cfd9b4' : '#2f4a35';
      return paper ? '#e8ddc0' : '#44484f';
    };
    g.forEach((row, y) => { if (y < MH) row.forEach((ch, i) => { x.fillStyle = col(ch); x.fillRect(i * k, y * k, k, k); }); });
    if (s.flags.road_closed) { x.fillStyle = '#ff4d4d'; [[20, 40, 7, 1], [45, 42, 1, 6]].forEach(([a, b, w, h]) => x.fillRect(a * k, b * k, w * k, h * k)); }
    if (o.gps) {
      x.fillStyle = 'rgba(8,10,14,.55)';
      for (let y = 0; y < MH; y += 2) for (let i = 0; i < P.map.W; i += 2) if (!s.visited[(i / 2) + ',' + (y / 2)]) x.fillRect(i * k, y * k, 2 * k, 2 * k);
    }
    const pin = (px, py, color, label) => {
      x.fillStyle = '#0008'; x.beginPath(); x.arc(px * k, py * k + 1, k * 1.9, 0, 7); x.fill();
      x.fillStyle = color; x.beginPath(); x.arc(px * k, py * k, k * 1.6, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(px * k, py * k, k * 0.6, 0, 7); x.fill();
      if (label && o.labels) { x.font = `${k * 2.4}px sans-serif`; x.fillStyle = paper ? '#3a2f22' : '#fff'; x.fillText(label, px * k + k * 2.2, py * k + k); }
    };
    PH.pins().forEach(p => pin(p.x, p.y, p.color, p.name));
    if (o.gps) {
      const mp = P.mapPos(s.px, s.py);
      x.fillStyle = '#3e7bfa55'; x.beginPath(); x.arc(mp.x * k, mp.y * k, k * 3.4, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(mp.x * k, mp.y * k, k * 1.5, 0, 7); x.fill();
      x.fillStyle = '#3e7bfa'; x.beginPath(); x.arc(mp.x * k, mp.y * k, k * 1.05, 0, 7); x.fill();
    }
  };
  PH.pins = function () {
    const s = S(), out = [];
    if (s.flags.seoyun_known) out.push({ x: 35, y: 7, color: '#e06a86', name: '서윤 · 편의점 창고' });
    if (s.flags.ara_known) out.push({ x: 36, y: 30, color: '#e3a05c', name: '아라 · 지하철역' });
    if (s.flags.call2_done) out.push({ x: 53, y: 8, color: '#5bbf96', name: '회사 옥상 · 합류 지점' });
    if (s.base) { const b = s.bases[s.base]; out.push({ x: b.x, y: b.y, color: '#9be5c9', name: '내 거점 · ' + b.name }); }
    Object.keys(s.markers).forEach(k => out.push(s.markers[k]));
    return out;
  };

  /* ── 공통 조각 ── */
  const head = (title, opts) => `<button type="button" class="hbtn" data-act="back" aria-label="뒤로">${I.back}</button><h2>${esc(title)}</h2><span class="hsp"></span>${(opts || '')}`;
  const searchBtn = `<button type="button" class="hbtn" data-act="noop" aria-label="검색">${I.search}</button>`;
  const moreBtn = `<button type="button" class="hbtn" data-act="noop" aria-label="더 보기">${I.more}</button>`;
  const offlineCard = () => `<div class="ocard warnc">${I.warn}<div><b>네트워크에 연결되어 있지 않습니다</b><span>${S().phone.airplane ? '비행기 탑재 모드가 켜져 있습니다.' : '모바일 데이터 또는 Wi-Fi를 켜 주세요.'}</span></div></div>`;
  // 설정 › 저장 칸: 칸마다 기록 요약과 저장 버튼. 이미 기록이 있으면 한 번 더 눌러 덮어쓴다
  function slotRows() {
    let h = '';
    for (let n = 1; n <= P.saves.COUNT; n++) {
      const m = P.saves.label(P.saves.meta(P.saves.readSlot(n)));
      const ask = confirmSlot === n;
      h += `<div class="lrow slotrow"><span class="lmain"><b>칸 ${n}${m ? ' · ' + esc(m.title) : ''}</b><small>${ask ? '이 칸의 기록을 지금 기록으로 덮어쓸까요?' : m ? esc(m.sub) + (m.when ? ' · ' + m.when : '') : '비어 있음'}</small></span>${ask ? `<button type="button" class="btn sm" data-act="slotno">취소</button><button type="button" class="btn sm danger" data-act="slotsave" data-arg="${n}">덮어쓰기</button>` : `<button type="button" class="btn sm" data-act="slotsave" data-arg="${n}">저장</button>`}</div>`;
    }
    return h;
  }
  const toggle = (on, act, arg, label, sub) => `<button type="button" class="tgl ${on ? 'on' : ''}" data-act="${act}" data-arg="${arg}"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><i></i></button>`;
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const initial = n => { const c = n.charCodeAt(0); if (c >= 0xac00 && c <= 0xd7a3) { const ch = CHO[Math.floor((c - 0xac00) / 588)]; return { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' }[ch] || ch; } return '#'; };

  function contactList() {
    const s = S();
    const ids = ['sion', 'seoyun'].concat(s.flags.ara_known ? ['ara'] : []).concat(Object.keys(EXTRA));
    Object.keys(P.TRADERS).forEach(t => { if (s.flags['known_' + t] && !s.blocked[t]) ids.push(t); });
    return ids.map(id => ({ id, name: nameOf(id) })).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  }
  function contactsHtml(from) {
    const s = S(), list = contactList();
    const groups = {};
    list.forEach(c => { const k = initial(c.name); (groups[k] = groups[k] || []).push(c); });
    const row = c => `<button type="button" class="lrow" data-act="contact" data-arg="${c.id}" data-from="${from}">${avatar(c.id)}<span class="lmain"><b>${esc(c.name)}</b></span></button>`;
    return `<div class="searchbar">${I.search}<span>검색</span></div>
      <div class="lcard"><button type="button" class="lrow big" data-act="noop">${avatar('me', 'lg')}<span class="lmain"><b>${esc(s.name)}</b><small>내 프로필</small></span></button></div>
      <h4 class="ghead">즐겨찾는 연락처</h4><div class="lcard">${row({ id: 'sion', name: nameOf('sion') })}</div>
      <div class="lcard"><button type="button" class="lrow" data-act="noop"><span class="ricon">${I.group}</span><span class="lmain"><b>그룹</b></span></button></div>
      ${Object.keys(groups).sort((a, b) => a.localeCompare(b, 'ko')).map(k => `<h4 class="ghead">${k}</h4><div class="lcard">${groups[k].map(row).join('')}</div>`).join('')}`;
  }

  /* ── 앱별 화면 ── */
  const VIEWS = {
    locked(app) {
      return { title: APPS[app].title, html: `<div class="empty-state">${I.lock}<b>배터리가 15% 이하입니다</b><span>배터리를 아끼기 위해 ${esc(APPS[app].title)} 앱을 사용할 수 없습니다. 보조배터리나 전기가 들어오는 콘센트로 충전하세요.</span></div>` };
    },
    messages() {
      const s = S();
      const order = Object.keys(s.threads).filter(t => !s.blocked[t] && !isDoran(t) && s.threads[t].some(m => m.text || m.sys));
      const lastIdx = t => Math.max(0, ...s.threads[t].map(m => m._o || 0));
      order.sort((a, b) => lastIdx(b) - lastIdx(a));
      const total = order.reduce((a, t) => a + (s.unread[t] || 0), 0);
      const rows = order.map(t => {
        const list = s.threads[t].filter(m => m.text || m.sys), last = list[list.length - 1];
        const u = s.unread[t] || 0;
        const nm = t === 'group' ? `${esc(P.characters.group.name)} <small class="cnt">4</small>` : esc(P.who(t).name);
        return `<button type="button" class="lrow msgrow ${u ? 'unread' : ''}" data-act="thread" data-arg="${t}">${avatar(t)}<span class="lmain"><b>${nm}</b><span>${esc(P.fmt(last.text || last.sys))}</span></span><span class="lside"><small>${esc(PH.ampm(last.time || ''))}</small>${u ? `<i class="ub">${u}</i>` : ''}</span></button>`;
      }).join('');
      return {
        title: '메시지', big: '메시지', bigSub: total ? `읽지 않은 메시지 ${total}개` : '',
        actions: searchBtn + moreBtn,
        html: (P.surv.online() ? '' : offlineCard()) + `<div class="lcard">${rows || '<p class="hint">대화가 없습니다.</p>'}</div>`
      };
    },
    doran() {
      const s = S(), ch = P.chapters[s.chapter], notice = (ch && ch.notice) || {};
      const order = Object.keys(s.threads).filter(t => isDoran(t) && s.threads[t].some(m => m.text || m.sys));
      const lastIdx = t => Math.max(0, ...s.threads[t].map(m => m._o || 0));
      order.sort((a, b) => (notice[b] ? 1 : 0) - (notice[a] ? 1 : 0) || lastIdx(b) - lastIdx(a));
      const rows = order.map(t => {
        const list = s.threads[t].filter(m => m.text || m.sys), last = list[list.length - 1];
        const u = s.unread[t] || 0, n = P.GROUPS[t];
        return `<button type="button" class="lrow drow ${u ? 'unread' : ''}" data-act="thread" data-arg="${t}">${groupAvatar(t)}<span class="lmain"><b>${esc(P.who(t).name)}${n ? ` <small class="cnt">${n}</small>` : ''}${notice[t] ? `<i class="dpin">${I.pin}</i>` : ''}</b><span>${esc(P.fmt(last.text || last.sys))}</span></span><span class="lside"><small>${esc(PH.ampm(last.time || ''))}</small>${u ? `<i class="ub dub">${u > 300 ? '300+' : u}</i>` : ''}</span></button>`;
      }).join('');
      return {
        cls: 'doranlist',
        head: `<h2 class="dtitle">채팅</h2><span class="hsp"></span>${searchBtn}<button type="button" class="hbtn" data-act="noop" aria-label="새 채팅">${I.plus}</button>`,
        html: (P.surv.online() ? '' : offlineCard()) + `<div class="dbanner"><b>${esc(P.COMPANY.app)}</b> · 오늘도 도란도란</div><div class="dlist">${rows || '<p class="hint">대화가 없습니다.</p>'}</div>`,
        foot: `<nav class="dnav"><button type="button" data-act="noop">${I.person}<span>친구</span></button><button type="button" class="on" data-act="noop">${I.doran}<span>채팅</span></button><button type="button" data-act="noop">${I.group}<span>오픈채팅</span></button><button type="button" data-act="noop">${I.more}<span>더보기</span></button></nav>`
      };
    },
    thread(t) {
      const s = S(), list = s.threads[t] || [];
      const isGroup = !!P.GROUPS[t], w = P.who(t), dor = isDoran(t);
      let html = '';
      if (w.unknown) html += `<div class="ocard warnc unk">${I.warn}<div><b>저장되지 않은 번호입니다</b><span>모르는 사람이 보낸 메시지입니다. 링크를 누르거나 개인 정보를 보내지 마세요.</span><div class="obtns"><button type="button" data-act="block" data-arg="${t}">${I.block}수신 차단</button><button type="button" data-act="report" data-arg="${t}">${I.report}메시지 신고</button></div></div></div>`;
      html += list.map(m => {
        if (m.div) return `<div class="divider"><span>${esc(m.div)}</span></div>`;
        if (m.sys) return `<div class="sys">${esc(m.sys)}</div>`;
        if (m.from === 'me') return `<div class="msg me"><div class="tm">${m.read ? '' : `<b class="rd">${isGroup ? P.GROUPS[t] - 1 : 1}</b>`}${esc(PH.ampm(m.time || ''))}</div><div class="bub">${esc(P.fmt(m.text))}</div></div>`;
        const who = P.characters[m.from] || P.who(m.from);
        return `<div class="msg ${m.from === 'alert' ? 'alert' : ''}">${isGroup || dor ? avatar(m.from, 'av') : ''}<div class="col">${isGroup ? `<div class="nm">${esc(who.short || who.name)}</div>` : ''}<div class="bub">${esc(P.fmt(m.text))}</div></div><div class="tm">${esc(PH.ampm(m.time || ''))}</div></div>`;
      }).join('');
      const tp = typingFor(t);
      if (tp) html += `<div class="msg typing">${isGroup ? avatar(tp, 'av') : ''}<div class="bub"><i></i><i></i><i></i></div></div>`;
      const nm = w.name;
      const ch = P.chapters[s.chapter], notice = dor && ch && ch.notice && ch.notice[t];
      if (notice) html = `<div class="dnotice">${I.megaphone}<span>${esc(notice)}</span>${I.down}</div>` + html;
      const ready = !!(choicesFor(t) || []).length;
      const foot = t === 'alert'
        ? '<div class="noreply">이 번호로는 답장할 수 없습니다.</div>'
        : `<div class="inputbar"><button type="button" class="ib" data-act="noop" aria-label="갤러리">${I.img}</button><button type="button" class="ib" data-act="noop" aria-label="카메라">${I.camera}</button><button type="button" class="ib" data-act="noop" aria-label="더하기">${I.plus}</button><button type="button" class="mfield ${ready ? 'ready' : ''}" data-act="field" data-arg="${t}">메시지 입력</button><button type="button" class="ib mic" data-act="field" data-arg="${t}" aria-label="음성 입력">${I.mic}</button></div>`;
      return {
        cls: 'thread' + (dor ? ' doran' : ''),
        head: `<button type="button" class="hbtn" data-act="back" aria-label="뒤로">${I.back}</button>${dor ? groupAvatar(t, 'hd') : avatar(t, 'hd')}<div class="tname"><b>${esc(nm)}${isGroup ? ` <small>${P.GROUPS[t]}</small>` : ''}</b>${w.unknown ? `<small>${esc(w.number)}</small>` : ''}</div><button type="button" class="hbtn" data-act="noop" aria-label="펼치기">${I.down}</button><span class="hsp"></span><button type="button" class="hbtn" data-act="${P.characters[t] && P.characters[t].phone ? 'dialto' : 'noop'}" data-arg="${t}" aria-label="전화">${I.calls}</button>${moreBtn}`,
        html, foot
      };
    },
    calls() {
      const s = S();
      s.calls.forEach(c => (c.seen = true));
      const tabs = `<div class="pilltabs">${[['pad', '키패드'], ['recent', '최근기록'], ['contacts', '연락처']].map(([k, l]) => `<button type="button" class="${callTab === k ? 'on' : ''}" data-act="calltab" data-arg="${k}">${l}</button>`).join('')}</div>`;
      if (callTab === 'pad') {
        const keys = [['1', '', ''], ['2', 'ABC', 'ㄱㅋ'], ['3', 'DEF', 'ㄴㄹ'], ['4', 'GHI', 'ㄷㅌ'], ['5', 'JKL', 'ㅂㅍ'], ['6', 'MNO', 'ㅅㅎ'], ['7', 'PQRS', 'ㅈㅊ'], ['8', 'TUV', 'ㅇㅁ'], ['9', 'WXYZ', 'ㅣㆍㅡ'], ['*', '', ''], ['0', '+', ''], ['#', '', '']];
        const match = dialed ? contactList().find(c => phoneOf(c.id).replace(/-/g, '').startsWith(dialed.replace(/-/g, ''))) : null;
        return {
          cls: 'calls', head: `<span class="hsp"></span>${moreBtn}`,
          html: `<div class="dialwrap"><div class="dial">${esc(dialed) || '&nbsp;'}</div><div class="dialmatch">${match ? esc(match.name) + ' · ' + esc(phoneOf(match.id)) : '&nbsp;'}</div><div class="keypad">${keys.map(([n, a, b]) => `<button type="button" data-act="key" data-arg="${n}"><b>${n}</b><small>${a}${b ? ' ' + b : ''}</small></button>`).join('')}</div><div class="dialrow"><span></span><button type="button" class="callbig" data-act="dial" aria-label="통화">${I.calls}</button><button type="button" class="hbtn" data-act="key" data-arg="del" aria-label="지우기">${I.del}</button></div></div>`,
          foot: tabs
        };
      }
      if (callTab === 'contacts') return { cls: 'calls', big: '연락처', bigSub: `전화번호가 저장된 연락처 ${contactList().length}개`, head: `<span class="hsp"></span>${searchBtn}${moreBtn}`, html: contactsHtml('calls'), foot: tabs };
      const groups = [];
      s.calls.forEach(c => { const d = c.day || '오늘'; let g = groups.find(x => x.d === d); if (!g) groups.push(g = { d, list: [] }); g.list.push(c); });
      const ic = { missed: I.missArrow, in: I.inArrow, out: I.outArrow, declined: I.inArrow, fail: I.outArrow };
      const html = groups.map(g => `<h4 class="ghead">${esc(g.d)}</h4><div class="lcard">${g.list.map(c => `<button type="button" class="lrow callrow" data-act="dialto" data-arg="${esc(c.who)}">${avatar(c.who)}<span class="lmain"><b class="${c.type === 'missed' ? 'miss' : ''}">${esc(nameOf(c.who))}</b><span><i class="ci ${c.type}">${ic[c.type] || ''}</i>휴대전화${c.dur ? ' · ' + esc(c.dur) : ''}${c.type === 'declined' ? ' · 거절함' : ''}</span></span><span class="lside"><small>${esc(PH.ampm(c.time))}</small></span></button>`).join('')}</div>`).join('');
      return { cls: 'calls', big: '최근기록', head: `<span class="hsp"></span>${searchBtn}${moreBtn}`, html, foot: tabs };
    },
    contacts() { return { title: '연락처', big: '연락처', bigSub: `전화번호가 저장된 연락처 ${contactList().length}개`, actions: `<button type="button" class="hbtn" data-act="noop" aria-label="추가">${I.plus}</button>${searchBtn}${moreBtn}`, html: contactsHtml('contacts') }; },
    contact(k) {
      const s = S(), c = P.characters[k], r = s.rel[k];
      const rel = c && c.rel ? `<div class="lcard pad"><div class="row"><b>관계</b><span class="pill">${esc(P.relation.status(k))}</span></div>
        <div class="row"><span>신뢰도</span><b>${Math.round(r.trust)}</b></div><div class="meter"><b style="width:${r.trust}%"></b></div>
        ${c.romance ? `<div class="row"><span>호감도</span><b>${Math.round(r.affection)}</b></div><div class="meter pink"><b style="width:${r.affection}%"></b></div>` : ''}
        <p class="muted">${esc(c.bio)}</p></div>` : '';
      const trader = P.TRADERS[k] ? `<div class="lcard pad"><div class="row"><b>커뮤니티 거래 상대</b><span class="pill">${esc(P.TRADERS[k].handle)}</span></div><div class="row"><span>신뢰</span><b>${Math.round((r || { trust: 40 }).trust)}</b></div></div>` : '';
      return {
        title: '', html: `<div class="profile">${avatar(k, 'xl')}<h3>${esc(nameOf(k))}</h3><p>${c && c.role ? esc(c.age + ' · ' + c.role) : EXTRA[k] && EXTRA[k].memo ? esc(EXTRA[k].memo) : ''}</p></div>
          <div class="actrow"><button type="button" data-act="dialto" data-arg="${k}">${I.calls}<span>통화</span></button><button type="button" data-act="${s.threads[k] ? 'thread' : 'noop'}" data-arg="${k}">${I.messages}<span>메시지</span></button><button type="button" data-act="noop">${I.video}<span>영상통화</span></button></div>
          <div class="lcard pad"><div class="row"><span>${I.calls}</span><span class="grow">${esc(phoneOf(k))}<small class="muted"> · 휴대전화</small></span></div></div>${rel}${trader}`
      };
    },
    gallery() {
      const s = S();
      const all = s.shots.map((sh, i) => ({ src: sh.src, id: 'shot:' + i })).reverse().concat(s.photos.map(id => ({ src: photoSrc(id), id })));
      return { title: '갤러리', big: '사진', bigSub: `${all.length}장`, html: `<div class="photos">${all.map(p => `<button type="button" data-act="photo" data-arg="${p.id}"><img alt="" src="${p.src}"></button>`).join('')}</div><p class="hint">오래된 사진은 대학 시절 백업 폴더에서 복구된 것이다.</p>` };
    },
    photo(id) {
      const s = S();
      if (id.startsWith('shot:')) { const sh = s.shots[+id.slice(5)]; return { title: '사진', html: `<div class="viewer"><img alt="" src="${sh.src}"><p><b>${esc(PH.ampm(sh.time))}</b> · ${esc(sh.zone)}<br>오늘 밤 내가 찍은 사진.</p></div>` }; }
      const info = P.photoInfo[id];
      return { title: info.cap, html: `<div class="viewer"><img alt="" src="${photoSrc(id)}"><p><b>${esc(info.cap)}</b><br>${esc(info.text)}</p></div>` };
    },
    camera() {
      return { cls: 'cam', head: `<button type="button" class="hbtn" data-act="back" aria-label="뒤로">${I.back}</button><span class="hsp"></span>`, html: `<div class="cam"><canvas width="240" height="320"></canvas><div class="flash" id="camFlash"></div></div><div class="camrow"><span></span><button type="button" class="shutter" data-act="shoot" aria-label="촬영"></button><span></span></div><p class="hint">사진은 갤러리에 저장된다. 촬영할 때마다 배터리 1%.</p>` };
    },
    map() {
      const s = S();
      const pins = PH.pins();
      return { title: '지도', html: `<div class="mapbox"><canvas></canvas></div><div class="lcard pad legend">${pins.length ? pins.map(p => `<span><i style="background:${p.color}"></i>${esc(p.name)}</span>`).join('') : '<span class="muted">표시된 장소가 없다. 커뮤니티 글과 쪽지에서 정보를 얻을 수 있다.</span>'}</div><p class="hint">GPS 신호가 불안정해 가 본 곳만 밝게 표시된다. 현재 위치 · ${esc(s.zone)}</p>` };
    },
    notes() {
      const s = S();
      return { title: '메모', big: '모든 노트', html: `<div class="lcard pad goal"><b>지금 할 일</b><p>${esc(P.story.goal())}</p></div>` + s.notes.map(n => `<div class="note"><small>${esc(n.time)}</small>${esc(n.text)}</div>`).join('') };
    },
    clock() {
      const s = S();
      const left = (24 * 60 + 7 * 60 + 32) - (s.minutes % 1440 < 12 * 60 ? s.minutes % 1440 + 1440 : s.minutes % 1440);
      return { title: '시계', html: `<div class="bigclock"><b id="bigTime">${P.clock(s.minutes)}</b><span>12월 9일 수요일 · 서울</span></div><div class="lcard pad"><div class="row"><span>일출</span><b>오전 7:32</b></div><div class="row"><span>해 뜰 때까지</span><b>${Math.floor(left / 60)}시간 ${Math.round(left % 60)}분</b></div></div><div class="lcard pad"><div class="row"><span><b style="font-size:22px;font-weight:400">오전 6:40</b><br><small class="muted">출근 알람 · 월~금</small></span><span class="pill gray">꺼짐</span></div></div>` };
    },
    settings() {
      const s = S(), st = s.settings, ph = s.phone;
      const wifiTxt = ph.wifi ? (P.surv.wifiOk() ? (P.POWERED[s.zone] + ' 네트워크에 연결됨') : '사용 가능한 네트워크 없음') : '꺼짐';
      return {
        title: '설정', big: '설정', actions: searchBtn,
        html: `<div class="lcard"><button type="button" class="lrow big" data-act="noop">${avatar('me', 'lg')}<span class="lmain"><b>${esc(s.name)}</b><small>Samsung 계정 · 26세 회사원</small></span></button></div>
        <h4 class="ghead">연결</h4><div class="lcard">${toggle(ph.wifi, 'ptoggle', 'wifi', 'Wi-Fi', wifiTxt)}${toggle(ph.data, 'ptoggle', 'data', '모바일 데이터', ph.data ? '긴급 통신망 (불안정)' : '꺼짐 · 메시지를 받을 수 없습니다')}${toggle(ph.airplane, 'ptoggle', 'airplane', '비행기 탑승 모드', '통화와 메시지 수신이 멈춥니다')}</div>
        <h4 class="ghead">디스플레이</h4><div class="lcard pad"><div class="row"><span>밝기</span><b>${Math.round(ph.bright * 100)}%</b></div><input type="range" class="slider" min="10" max="100" value="${Math.round(ph.bright * 100)}" data-input="bright" aria-label="밝기"></div><div class="lcard">${toggle(ph.autoOff, 'ptoggle', 'autoOff', '화면 자동 꺼짐', '2분 동안 사용하지 않으면 화면을 끕니다')}</div>
        <h4 class="ghead">배터리</h4><div class="lcard"><button type="button" class="lrow" data-act="open" data-arg="care"><span class="ricon">${I.care}</span><span class="lmain"><b>배터리 ${Math.round(s.battery)}%</b><small>${ph.charging > 0 || ph.outlet ? '충전 중' : '앱별 사용량 보기'}</small></span></button>${toggle(st.saver, 'toggle', 'saver', '절전 모드', '배터리 소모를 줄이고 화면을 어둡게 합니다')}</div>
        <h4 class="ghead">소리 및 게임</h4><div class="lcard">${toggle(st.sound, 'toggle', 'sound', '알림 소리', '메시지와 전화 소리')}${toggle(st.fast, 'toggle', 'fast', '빠른 대화', '상대가 답장하는 시간을 줄입니다')}<button type="button" class="lrow" data-act="gamesettings"><span class="lmain"><b>게임 설정</b><small>창 화면·전체 화면, 소리 크기</small></span></button></div>
        <h4 class="ghead">저장</h4><div class="lcard pad"><div class="row"><span>마지막 저장</span><b>${s.savedAt ? new Date(s.savedAt).toLocaleTimeString('ko-KR') : '없음'}</b></div>
        ${confirmClear ? `<p class="hint">저장 데이터를 지우고 처음부터 시작할까요? 되돌릴 수 없습니다.</p><div class="btnrow"><button type="button" class="btn" data-act="clearno">취소</button><button type="button" class="btn danger" data-act="clearyes">지우고 처음부터</button></div>` : `<div class="btnrow"><button type="button" class="btn" data-act="savenow">지금 저장</button><button type="button" class="btn danger" data-act="clearask">저장 데이터 삭제</button></div>`}</div>
        <h4 class="ghead">저장 칸</h4><div class="lcard">${slotRows()}</div>
        <div class="lcard"><button type="button" class="lrow" data-act="exportsave"><span class="lmain"><b>내보내기</b><small>파일이나 저장 코드로 기록을 옮겨 둡니다</small></span></button></div>`
      };
    },
    care() {
      const s = S(), ph = s.phone;
      const u = Object.keys(s.usage).map(k => ({ k, v: s.usage[k] })).filter(o => o.v > 0.05).sort((a, b) => b.v - a.v);
      const total = u.reduce((a, o) => a + o.v, 0) || 1;
      const rate = s.light ? 1 / 25 + 1 / 120 : 1 / 110;
      const left = Math.round(s.battery / rate / 6);
      const chg = ph.charging > 0 ? '보조배터리로 충전 중' : ph.outlet ? '콘센트로 충전 중' : '충전기 연결 안 됨';
      return {
        title: '배터리', html: `<div class="batbig"><b>${Math.round(s.battery)}%</b><span>${chg}</span><div class="meter big"><b style="width:${s.battery}%;background:${s.battery <= 15 ? '#ff6159' : '#4fd38a'}"></b></div><small class="muted">현재 사용량으로 약 ${Math.floor(left / 60)}시간 ${left % 60}분 사용 가능 (게임 시간)</small></div>
        <div class="lcard">${toggle(s.settings.saver, 'toggle', 'saver', '절전 모드', '배터리 사용 시간을 늘립니다')}</div>
        <h4 class="ghead">앱별 배터리 사용량</h4><div class="lcard pad">${u.length ? u.map(o => `<div class="row"><span>${esc(P.surv.APP_NAME[o.k] || o.k)}</span><b>${Math.round(o.v / total * 100)}%</b></div><div class="meter"><b style="width:${o.v / total * 100}%"></b></div>`).join('') : '<p class="muted">아직 기록이 없습니다.</p>'}</div>
        <p class="hint">카메라, 지도, 손전등이 배터리를 가장 많이 쓴다. 15% 이하에서는 카메라·지도·커뮤니티를 쓸 수 없다.</p>`
      };
    },
    files() {
      return { title: '내 파일', big: '내 파일', html: `<div class="lcard">${['주간보고_1209_최종.xlsx · 48KB', '주간보고_1209_최종_진짜최종.xlsx · 49KB', '사원증_재발급신청서.pdf · 120KB', '대학_사진백업 · 폴더'].map((f, i) => `<button type="button" class="lrow" ${i === 3 ? 'data-act="open" data-arg="gallery"' : 'data-act="nofile"'}><span class="ricon" style="color:#e9b630">${I.files}</span><span class="lmain"><b>${esc(f.split(' · ')[0])}</b><small>${esc(f.split(' · ')[1])}</small></span></button>`).join('')}</div>` };
    },
    wallet() {
      const has = P.inv.has('card');
      return { title: 'Wallet', html: `<div class="wcard" style="background:linear-gradient(135deg,#21324d,#3a5b8a)"><b>사원증 · 모바일 연동</b><span>${has ? '실물 사원증 확보 · 출입 가능' : '실물 사원증 분실 · 모바일 출입은 서버 오류'}</span></div><div class="wcard" style="background:linear-gradient(135deg,#1f6a4e,#3d9a73)"><b>교통카드</b><span>잔액 12,400원 · 지하철 운행 중단</span></div><div class="lcard pad"><b>지갑 속</b><img alt="" src="${photoSrc('old_track')}" class="wimg"><p class="muted">폴라로이드. 시온과 찍은 사진이 아직 지갑에 있다.</p></div>` };
    },
    store() { return { title: 'Galaxy Store', html: '<div class="empty-state">' + I.store + '<b>연결할 수 없음</b><span>긴급 통신망에서는 일부 서비스만 사용할 수 있습니다.</span></div>' }; },
    folder() {
      const s = S(), steps = Math.round(P.W.walk * 1.6 + 4210);
      return { title: 'Samsung Health', html: `<div class="lcard pad"><b>오늘</b><div class="row"><span>걸음 수</span><b>${steps.toLocaleString('ko-KR')}보</b></div><div class="row"><span>심박수</span><b>${Math.round(78 + s.threat * 60 + (s.infection > 50 ? 18 : 0))} bpm</b></div><div class="row"><span>체온</span><b>${(36.5 + s.infection / 40).toFixed(1)}℃</b></div></div><div class="lcard pad"><b>식단 기록</b><div class="row"><span>허기</span><b>${Math.round(s.hunger)}</b></div><div class="meter"><b style="width:${s.hunger}%;background:#f2a93b"></b></div><div class="row"><span>갈증</span><b>${Math.round(s.thirst)}</b></div><div class="meter"><b style="width:${s.thirst}%;background:#4fa3ff"></b></div></div>` };
    },
    news() {
      const s = S();
      s.newsRead = s.news.length;
      if (!P.surv.online()) return { title: '뉴스', html: offlineCard() };
      const items = s.news.slice().reverse().map(i => ({ i, n: P.NEWS[i] }));
      return {
        title: '뉴스', big: '속보', bigSub: '긴급 통신망 뉴스',
        html: items.map(({ i, n }) => `<button type="button" class="newsrow ${openNews === i ? 'open' : ''}" data-act="newsopen" data-arg="${i}"><small>${esc(PH.ampm(P.clock(n.at)))}${n.effect ? ' · <em>지도 반영</em>' : ''}</small><b>${esc(n.title)}</b>${openNews === i ? `<p>${esc(n.body)}</p>` : ''}</button>`).join('')
      };
    },
    community() {
      const s = S();
      const tabs = `<div class="segtabs">${[['board', '게시판'], ['trade', '거래'], ['mine', '내 거래']].map(([k, l]) => `<button type="button" class="${comTab === k ? 'on' : ''}" data-act="comtab" data-arg="${k}">${l}</button>`).join('')}</div>`;
      const top = `<div class="comtop"><b>동네생존</b><span>서울 북부 · 내 평판 <em>${Math.round(s.rep)}</em></span></div>`;
      if (!P.surv.online()) return { title: '동네생존', html: top + offlineCard() };
      let body = '';
      if (comTab === 'board') {
        const posts = s.posts.map(id => P.POSTS.find(p => p.id === id)).reverse();
        body = posts.length ? `<div class="lcard">${posts.map(p => `<button type="button" class="lrow post ${s.postsRead[p.id] ? '' : 'new'}" data-act="post" data-arg="${p.id}"><span class="lmain"><b>${s.postsRead[p.id] ? '' : '<i class="nb">N</i>'}${esc(p.title)}</b><small>${esc(p.by)} · ${esc(PH.ampm(P.clock(p.at)))} · 댓글 ${p.comments}</small></span></button>`).join('')}</div>` : '<p class="hint">아직 올라온 글이 없다.</p>';
      } else if (comTab === 'trade') {
        const open = s.listings.filter(l => !l.taken && !l.mine && P.trade.traderVisible(l.by));
        body = open.length ? open.map(l => {
          const can = P.inv.has(l.want[0], l.want[1]);
          return `<div class="tcard"><div class="row"><b>${esc(P.TRADERS[l.by].handle)}</b><small class="muted">마감 ${esc(PH.ampm(P.clock(l.exp)))}</small></div><div class="swap"><span><small>드림</small>${esc(P.trade.nm(l.give))}</span><i>⇄</i><span><small>구함</small>${esc(P.trade.nm(l.want))}</span></div><div class="row"><small class="muted">${I.map} ${esc(P.MEET[l.place].name)}</small><button type="button" class="btn sm ${can ? 'pri' : ''}" data-act="offer" data-arg="${l.id}" ${can ? '' : 'disabled'}>${can ? '거래 제안' : '물건 부족'}</button></div></div>`;
        }).join('') : '<p class="hint">지금 올라온 거래글이 없다.</p>';
      } else {
        const st = { set: ['약속', ''], done: ['완료', 'ok'], noshow: ['상대 안 나옴', 'gray'], missed: ['약속 어김', 'red'], cancel: ['취소', 'gray'], fled: ['물건 뺏김', 'red'], fled_safe: ['상대 도주', 'gray'], faked: ['가짜 물건', 'red'] };
        const deals = s.deals.slice().reverse();
        const mine = s.listings.filter(l => l.mine && !l.taken);
        const giveOpts = s.inv.filter(e => !P.items[e.id].key).map(e => `<option value="${e.id}" ${postForm.give === e.id ? 'selected' : ''}>${esc(P.items[e.id].name)} (${e.n})</option>`).join('');
        const wantOpts = ['water', 'canned', 'instant', 'bandage', 'antibiotics', 'antiseptic', 'powerbank', 'cable', 'aa', 'medkit', 'hammer', 'screwdriver', 'backpack', 'mask'].map(id => `<option value="${id}" ${postForm.want === id ? 'selected' : ''}>${esc(P.items[id].name)}</option>`).join('');
        const placeOpts = Object.keys(P.MEET).map(k => `<option value="${k}" ${postForm.place === k ? 'selected' : ''}>${esc(P.MEET[k].name)}</option>`).join('');
        body = `<h4 class="ghead">거래 약속</h4>` + (deals.length ? deals.map(d => `<div class="tcard"><div class="row"><b>${esc(P.who(d.trader).name)}</b><span class="pill ${st[d.status][1]}">${st[d.status][0]}</span></div><div class="swap"><span><small>받을 것</small>${esc(P.trade.nm(d.get))}</span><i>⇄</i><span><small>줄 것</small>${esc(P.trade.nm(d.pay))}</span></div><div class="row"><small class="muted">${esc(P.MEET[d.place].name)} · ${esc(PH.ampm(P.clock(d.at)))}</small>${d.status === 'set' ? `<button type="button" class="btn sm" data-act="dealcancel" data-arg="${d.id}">약속 취소</button>` : ''}</div></div>`).join('') : '<p class="hint">약속한 거래가 없다.</p>')
          + (mine.length ? `<h4 class="ghead">내가 올린 글</h4>` + mine.map(l => `<div class="tcard"><div class="swap"><span><small>드림</small>${esc(P.trade.nm(l.give))}</span><i>⇄</i><span><small>구함</small>${esc(P.trade.nm(l.want))}</span></div><div class="row"><small class="muted">${esc(P.MEET[l.place].name)}</small><button type="button" class="btn sm" data-act="unlist" data-arg="${l.id}">글 내리기</button></div></div>`).join('') : '')
          + `<h4 class="ghead">새 거래글</h4><div class="lcard pad form">${giveOpts ? `<label>드릴 물건<select data-input="pf.give">${postForm.give ? '' : '<option value="">선택</option>'}${giveOpts}</select></label><label>개수<select data-input="pf.gn">${[1, 2, 3].map(n => `<option ${postForm.gn === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>구하는 물건<select data-input="pf.want">${wantOpts}</select></label><label>개수<select data-input="pf.wn">${[1, 2, 3].map(n => `<option ${postForm.wn === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>만날 곳<select data-input="pf.place">${placeOpts}</select></label><button type="button" class="btn pri" data-act="postlisting">올리기</button>` : '<p class="muted">거래할 물건이 없다.</p>'}</div>`;
      }
      return { title: '동네생존', html: top + tabs + body };
    },
    post(id) {
      const s = S(), p = P.POSTS.find(x => x.id === id);
      if (!s.postsRead[id]) { s.postsRead[id] = true; if (p.reveal) P.trade.mark(p.reveal); }
      return { title: '게시판', html: `<div class="lcard pad article"><h3>${esc(p.title)}</h3><small class="muted">${esc(p.by)} · ${esc(PH.ampm(P.clock(p.at)))}</small><p>${esc(p.body)}</p>${p.reveal ? `<div class="pill">${I.map} 지도에 표시됨 · ${esc(P.PLACES[p.reveal].name)}</div>` : ''}<small class="muted">댓글 ${p.comments}개</small></div>` };
    }
  };

  /* ── 빠른 설정 패널 (상태 표시줄을 아래로 끌어내린다) ── */
  function renderPanel() {
    const s = S(), ph = s.phone, el = P.$('qpanel');
    const tile = (on, arg, icon, label, sub) => `<button type="button" class="qt ${on ? 'on' : ''}" data-act="qtoggle" data-arg="${arg}"><i>${icon}</i><span><b>${label}</b><small>${sub}</small></span></button>`;
    const wifiSub = ph.wifi ? (P.surv.wifiOk() ? '연결됨' : '네트워크 없음') : '꺼짐';
    const b = Math.round(s.battery);
    el.innerHTML = `<div class="qtop"><b>${P.clock(s.minutes)}</b><span>12월 9일 (수)</span><span class="hsp"></span><button type="button" class="hbtn" data-act="power" aria-label="화면 끄기">${I.power}</button><button type="button" class="hbtn" data-act="qsettings" aria-label="설정">${I.gear}</button></div>
      <div class="qgrid">${tile(ph.wifi, 'wifi', I.wifi, 'Wi-Fi', wifiSub)}${tile(ph.data, 'data', I.data, '모바일 데이터', ph.data ? 'LTE' : '꺼짐')}${tile(s.light, 'light', I.flash, '손전등', s.light ? '켜짐' : '꺼짐')}${tile(s.settings.sound, 'sound', I.bell, '소리', s.settings.sound ? '소리' : '무음')}${tile(s.settings.saver, 'saver', I.leaf, '절전 모드', s.settings.saver ? '켜짐' : '꺼짐')}${tile(ph.airplane, 'airplane', I.plane, '비행기 탑승 모드', ph.airplane ? '켜짐' : '꺼짐')}</div>
      <div class="qbright">${I.sun}<input type="range" class="slider" min="10" max="100" value="${Math.round(ph.bright * 100)}" data-input="bright" aria-label="밝기"></div>
      <div class="qbat"><span class="bat ${b <= 15 ? 'low' : ''}"><i style="width:${b}%"></i></span>배터리 ${b}%${ph.charging > 0 ? ' · 보조배터리 충전 중' : ph.outlet ? ' · 콘센트 충전 중' : ''}</div>
      <div class="qnotes">${notes.length ? notes.map((n, i) => `<button type="button" class="qn" data-act="qnote" data-arg="${i}"><span class="bico" style="background:${(APPS[n.app === 'thread' ? 'messages' : n.app] || APPS.messages).bg}">${I[n.app === 'thread' ? 'messages' : (n.icon || n.app)] || I.messages}</span><span class="lmain"><b>${esc(n.title)}${n.count > 1 ? ` <small>${n.count}</small>` : ''}</b><span>${esc(P.fmt(n.text))}</span></span><small>${esc(PH.ampm(n.time))}</small></button>`).join('') + '<button type="button" class="qclear" data-act="qclear">모두 지우기</button>' : '<p class="qempty">알림 없음</p>'}</div>
      <div class="qhandle" data-act="qclose"></div>`;
  }
  PH.openPanel = function () {
    const s = S(); if (!s || P.surv.dead() || !s.phone.screen) return;
    qOpen = true; renderPanel();
    const el = P.$('qpanel'); el.style.transform = ''; el.classList.add('on');
  };
  PH.closePanel = function () {
    qOpen = false;
    const el = P.$('qpanel'); el.style.transform = ''; el.classList.remove('on');
  };
  function initPull() {
    const bar = P.$('statusbar'), el = P.$('qpanel');
    let y0 = null, dragging = false;
    const scale = () => P.stageScale || 1;
    bar.addEventListener('pointerdown', e => { y0 = e.clientY; dragging = false; try { bar.setPointerCapture(e.pointerId); } catch (er) { } });
    bar.addEventListener('pointermove', e => {
      if (y0 == null) return;
      const dy = (e.clientY - y0) / scale();
      if (dy > 8 && !qOpen) { dragging = true; renderPanel(); el.classList.add('on', 'drag'); }
      if (dragging) el.style.transform = `translateY(${Math.min(0, -100 + dy / el.offsetHeight * 100)}%)`;
    });
    const end = e => {
      if (y0 == null) return;
      const dy = (e.clientY - y0) / scale();
      y0 = null; el.classList.remove('drag');
      if (dragging) { dragging = false; if (dy > 60) PH.openPanel(); else PH.closePanel(); }
      else if (Math.abs(dy) < 6) { if (qOpen) PH.closePanel(); else PH.openPanel(); }
    };
    bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
    // 패널을 위로 밀어 닫기
    let py = null;
    el.addEventListener('pointerdown', e => { if (e.target.closest('input')) return; py = e.clientY; });
    el.addEventListener('pointerup', e => { if (py != null && (py - e.clientY) / scale() > 50) PH.closePanel(); py = null; });
  }

  /* ── 입력 처리 ── */
  function onInput(e) {
    const t = e.target, k = t.dataset && t.dataset.input;
    if (!k || !S()) return;
    const s = S();
    if (k === 'bright') { s.phone.bright = (+t.value) / 100; PH.status(); return; }
    if (k.startsWith('pf.')) { const f = k.slice(3); postForm[f] = (f === 'gn' || f === 'wn') ? +t.value : t.value; }
  }

  function onClick(e) {
    const b = e.target.closest('[data-act]');
    const s = S();
    if (!s) return;
    lastTouch = performance.now();
    if (P.surv.dead()) { flashEmpty(); return; }
    if (!s.phone.screen) { if (e.target.closest('#aod')) PH.wake(); return; }
    if (!b) { if (sheetOpen && !e.target.closest('#sheet')) { sheetOpen = null; renderSheet(); } return; }
    const act = b.dataset.act, arg = b.dataset.arg;
    switch (act) {
      case 'open': PH.open(arg); break;
      case 'back': PH.back(); break;
      case 'navhome': PH.closePanel(); PH.home(); break;
      case 'navrecent': P.toast('최근 앱이 없습니다'); break;
      case 'noop': break;
      case 'thread': PH.open('thread', arg); break;
      case 'contact': PH.open('contact', arg); PH.cur.from = b.dataset.from || 'contacts'; break;
      case 'photo': PH.open('photo', arg); break;
      case 'field': {
        const list = choicesFor(arg);
        if (!list || !list.length) break;
        if (!P.surv.online()) { P.toast('네트워크에 연결되어 있지 않습니다'); break; }
        sheetOpen = sheetOpen === arg ? null : arg; renderSheet(); break;
      }
      case 'choose': {
        const [id, i, th] = arg.split('|');
        sheetOpen = null; P.$('sheet').classList.remove('on');
        P.story.choose(id, +i, th); break;
      }
      case 'accept': P.story.accept(); break;
      case 'decline': P.story.miss(true); break;
      case 'endout': endOutgoing(); break;
      case 'calltab': callTab = arg; PH.render(true); break;
      case 'key': dialed = arg === 'del' ? dialed.slice(0, -1) : (dialed + arg).slice(0, 13); PH.render(false); break;
      case 'dial': if (dialed) { const m = contactList().find(c => phoneOf(c.id).replace(/-/g, '') === dialed); outgoing(m ? m.id : dialed); dialed = ''; } break;
      case 'dialto': if (P.characters[arg] && !P.characters[arg].phone && arg !== 'me') break; outgoing(arg); break;
      case 'shoot': shoot(); break;
      case 'toggle': s.settings[arg] = !s.settings[arg]; PH.render(false); PH.status(); P.save(); break;
      case 'ptoggle': s.phone[arg] = !s.phone[arg]; if (arg === 'airplane' && s.phone.airplane && s.incoming) P.story.miss(false); PH.render(false); PH.status(); P.save(); break;
      case 'qtoggle':
        if (arg === 'light') P.toggleLight(true);
        else if (arg === 'sound' || arg === 'saver') s.settings[arg] = !s.settings[arg];
        else s.phone[arg] = !s.phone[arg];
        renderPanel(); PH.status(); if (PH.cur) PH.render(false); break;
      case 'qsettings': PH.closePanel(); PH.open('settings'); break;
      case 'qclose': PH.closePanel(); break;
      case 'qclear': notes.length = 0; renderPanel(); break;
      case 'qnote': { const n = notes[+arg]; if (n) { notes.splice(+arg, 1); PH.closePanel(); if (n.app === 'thread') PH.open('thread', n.arg); else PH.open(n.app, n.arg); } break; }
      case 'power': PH.closePanel(); PH.power(); break;
      case 'savenow': P.toast(P.save() ? '저장했습니다' : '저장할 수 없는 환경입니다'); PH.render(false); break;
      case 'clearask': confirmClear = true; PH.render(false); break;
      case 'slotsave': {
        const n = +arg;
        if (P.saves.readSlot(n) && confirmSlot !== n) { confirmSlot = n; PH.render(false); break; }
        confirmSlot = 0;
        P.toast(P.saves.toSlot(n) ? `칸 ${n}에 저장했습니다` : '저장할 수 없는 환경입니다');
        PH.render(false); break;
      }
      case 'slotno': confirmSlot = 0; PH.render(false); break;
      case 'exportsave': P.exportFromGame(); break;
      case 'gamesettings': P.settingsFromGame(); break;
      case 'clearno': confirmClear = false; PH.render(false); break;
      case 'clearyes': P.clearSave(); location.reload(); break;
      case 'nofile': P.toast('파일을 열 수 있는 앱이 응답하지 않습니다'); break;
      case 'block': P.trade.block(arg); PH.open('messages'); break;
      case 'report': P.trade.report(arg); PH.open('messages'); break;
      case 'comtab': comTab = arg; PH.render(true); break;
      case 'post': PH.open('post', arg); break;
      case 'offer': P.trade.offer(arg); PH.render(false); break;
      case 'dealcancel': P.trade.cancel(arg); PH.render(false); break;
      case 'unlist': s.listings = s.listings.filter(l => l.id !== arg); PH.render(false); P.save(); break;
      case 'postlisting': if (postForm.give && P.trade.post(postForm.give, postForm.gn, postForm.want, postForm.wn, postForm.place)) { postForm.give = ''; PH.render(false); } else if (!postForm.give) P.toast('드릴 물건을 고르세요'); break;
      case 'newsopen': openNews = openNews === +arg ? -1 : +arg; PH.render(false); break;
    }
  }

  function shoot() {
    const s = S();
    if (!camCv) return;
    s.shots.push({ src: camCv.toDataURL('image/png'), time: P.clock(s.minutes), zone: s.zone });
    if (s.shots.length > 9) s.shots.shift();
    s.battery = Math.max(0.5, s.battery - 1); s.usage.camera = (s.usage.camera || 0) + 1;
    const f = document.getElementById('camFlash'); if (f) { f.style.opacity = 0.9; setTimeout(() => (f.style.opacity = 0), 60); }
    P.toast('갤러리에 저장했습니다');
    P.save();
  }
})(window.POL);

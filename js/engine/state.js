/* 게임 상태 생성, 저장, 불러오기. 저장 데이터는 이 브라우저의 localStorage에만 남는다. */
(function (P) {
  const KEY = 'proofOfLifeSave_v2', OLD = 'proofOfLifeSave_v1';

  P.newState = function (name) {
    const ch = P.chapters[1];
    const threads = {};
    Object.keys(ch.history).forEach(k => { threads[k] = ch.history[k].map(m => Object.assign({}, m)); });
    const rel = {};
    Object.keys(P.characters).forEach(k => { if (P.characters[k].rel) rel[k] = Object.assign({}, P.characters[k].rel); });
    Object.keys(P.TRADERS).forEach(k => { rel[k] = { trust: 40, affection: 0 }; });
    return {
      v: 2, name, savedAt: 0,
      chapter: 1, chapterDone: false,
      px: P.map.start.x, py: P.map.start.y, dir: (ch.start && ch.start.dir) || 'down',
      hp: 80, stamina: 100,
      hunger: 25, thirst: 30, bleeding: false, infection: 0, abxUntil: 0,
      battery: 100, light: false, flashOn: false, flashCharge: 0, usage: {},
      phone: { screen: true, wifi: false, data: true, airplane: false, bright: 0.7, charging: 0, outlet: false, autoOff: true },
      minutes: (ch.start && ch.start.minutes) || 22 * 60 + 38, elapsed: 0,
      inv: [{ id: 'polaroid', n: 1 }], taken: {}, containers: {},
      bases: { store: { name: '편의점 창고', safety: 80, items: [], x: 39, y: 6 }, house: { name: '골목 주택', safety: 55, items: [], x: 15, y: 9 }, apt: { name: '아파트 101호', safety: 60, items: [], x: 53, y: 56 }, police: { name: '경찰서 무기고', safety: 85, items: [], x: 89, y: 15 }, hospital: { name: '병원 응급실', safety: 50, items: [], x: 90, y: 59 } },
      base: null, baseBoostAt: -999,
      flags: Object.assign({}, ch.start && ch.start.flags), flagT: {}, firedEvents: {},
      rel, alive: { sion: true, seoyun: true, ara: true },
      risk: 20, threat: 0, zone: P.zoneAt(P.map.start.x, P.map.start.y),
      threads, unread: {}, pending: {}, pendingT: {}, readT: {}, queue: [],
      incoming: null, call: null,
      calls: [
        { who: 'boss', type: 'in', day: '어제', time: '18:02', dur: '4:12' },
        { who: 'seoyun', type: 'in', day: '12월 2일', time: '21:40', dur: '0:48' },
        { who: 'landlord', type: 'out', day: '12월 1일', time: '10:15', dur: '1:03' },
        { who: 'sion', type: 'missed', day: '2024년 11월 9일', time: '21:12', seen: true }
      ],
      notes: [{ time: '12.08', text: '내일 아침 9시 주간 보고. 자료 최종본 확인할 것.' }],
      photos: ['old_track', 'old_grad', 'old_ticket'],
      shots: [], visited: {}, markers: {},
      posts: [], postsRead: {}, news: [], newsRead: 0,
      listings: [], deals: [], rep: 50, listingSeq: 0, nextListing: 22 * 60 + 50,
      rescues: {}, memoIdx: 0, blocked: {},
      settings: { saver: false, sound: true, fast: false },
      zombies: null, log: []
    };
  };

  P.save = function () {
    if (!P.state) return false;
    try {
      P.state.savedAt = Date.now();
      if (P.zombies) P.state.zombies = P.zombies.map(z => ({ x: z.x, y: z.y, hx: z.hx, hy: z.hy, r: z.r, kind: z.kind }));
      localStorage.setItem(KEY, JSON.stringify(P.state));
      return true;
    } catch (e) { return false; }
  };

  // 1차 묶음 저장 데이터(v1)를 새 형식으로 옮긴다.
  function migrate(o) {
    const s = P.newState(o.name);
    ['chapter', 'chapterDone', 'px', 'py', 'dir', 'hp', 'minutes', 'elapsed', 'taken', 'flags', 'flagT', 'firedEvents', 'alive', 'risk', 'zone', 'threads', 'unread', 'pending', 'notes', 'shots', 'visited', 'log', 'settings'].forEach(k => { if (o[k] !== undefined) s[k] = o[k]; });
    Object.keys(o.rel || {}).forEach(k => { s.rel[k] = o.rel[k]; });
    s.inv = [];
    (o.inv || []).forEach(id => P.inv && P.inv.add(id, 1, s));
    s.battery = Math.max(o.battery || 55, 40);
    s.queue = []; s.zombies = null;
    return s;
  }

  // 저장 형식이 조금 바뀌어도 빠진 값을 채운다
  function fill(s) {
    const d = P.newState(s.name);
    Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
    Object.keys(d.phone).forEach(k => { if (s.phone[k] === undefined) s.phone[k] = d.phone[k]; });
    return s;
  }
  P.loadSave = function () {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 2 && s.name) return fill(s);
      const o = JSON.parse(localStorage.getItem(OLD));
      if (o && o.v === 1 && o.name) return migrate(o);
    } catch (e) { /* 저장 데이터가 없거나 손상됨 */ }
    return null;
  };
  // 파일·코드·저장 칸에서 읽은 데이터를 검사하고 지금 형식으로 맞춘다. 맞지 않으면 null.
  P.normalizeSave = function (o) {
    try {
      if (!o || typeof o !== 'object' || typeof o.name !== 'string') return null;
      const name = o.name.trim();
      if (!name || name.length > 12 || /[<>{}\\]/.test(name)) return null;
      if (o.v === 2) {
        if (!o.phone || typeof o.phone !== 'object' || !Array.isArray(o.inv) || typeof o.flags !== 'object') return null;
        return fill(o);
      }
      if (o.v === 1) return migrate(o);
    } catch (e) { /* 형식이 다름 */ }
    return null;
  };
  // 불러온 기록을 자동 저장 자리에 그대로 쓴다
  P.writeSave = function (s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
  };
  P.clearSave = function () { try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch (e) { } };

  P.setFlag = function (k, v) {
    P.state.flags[k] = v;
    P.state.flagT[k] = P.state.elapsed;
  };
  P.incFlag = function (k, n) { P.setFlag(k, (P.state.flags[k] || 0) + n); };

  // 메시지 상대 정보 (등장인물, 거래 상대, 모르는 번호)
  P.who = function (id) {
    const c = P.characters[id];
    if (c) return c;
    const t = P.TRADERS[id];
    if (t) {
      const known = P.state && P.state.flags['known_' + id];
      return { name: known ? t.handle : t.number, short: t.handle, initials: known ? t.handle.slice(0, 1) : '', color: t.color, number: t.number, unknown: !known };
    }
    if (id && id.startsWith('r_')) { const r = P.RESCUES.find(x => x.id === id); return { name: r.number, short: '모르는 번호', initials: '', color: '#5d6670', number: r.number, unknown: true }; }
    return { name: id, short: id, initials: '', color: '#5d6670' };
  };
})(window.POL);

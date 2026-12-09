/* 게임 상태 생성, 저장, 불러오기. 저장 데이터는 이 브라우저의 localStorage에만 남는다. */
(function (P) {
  const KEY = 'proofOfLifeSave_v1';

  P.newState = function (name) {
    const ch = P.chapters[1];
    const threads = {};
    Object.keys(ch.history).forEach(k => { threads[k] = ch.history[k].map(m => Object.assign({}, m)); });
    const rel = {};
    Object.keys(P.characters).forEach(k => { if (P.characters[k].rel) rel[k] = Object.assign({}, P.characters[k].rel); });
    return {
      v: 1, name, savedAt: 0,
      chapter: 1, chapterDone: false,
      px: P.map.start.x, py: P.map.start.y, dir: 'down',
      hp: 80, stamina: 100, battery: 55, light: false,
      minutes: 22 * 60 + 38, elapsed: 0,
      inv: ['polaroid'], taken: {},
      flags: {}, flagT: {}, firedEvents: {},
      rel, alive: { sion: true, seoyun: true, ara: true },
      risk: 20, threat: 0, zone: '골목',
      threads, unread: {}, pending: {}, queue: [],
      incoming: null, call: null,
      calls: [
        { who: 'sion', type: 'missed', time: '2024.11.09 21:12' },
        { who: 'seoyun', type: 'in', time: '12.02 21:40', dur: '0:48' }
      ],
      notes: [{ time: '12.08', text: '내일 아침 9시 주간 보고. 자료 최종본 확인할 것.' }],
      photos: ['old_track', 'old_grad', 'old_ticket'],
      shots: [],
      visited: {},
      settings: { saver: false, sound: true, fast: false },
      zombies: null,
      log: []
    };
  };

  P.save = function () {
    if (!P.state) return false;
    try {
      P.state.savedAt = Date.now();
      if (P.zombies) P.state.zombies = P.zombies.map(z => ({ x: z.x, y: z.y, hx: z.hx, hy: z.hy, r: z.r }));
      localStorage.setItem(KEY, JSON.stringify(P.state));
      return true;
    } catch (e) { return false; }
  };
  P.loadSave = function () {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1 && s.name) return s;
    } catch (e) { /* 저장 데이터가 없거나 손상됨 */ }
    return null;
  };
  P.clearSave = function () { try { localStorage.removeItem(KEY); } catch (e) { } };

  // 플래그 설정 (설정 시각도 함께 기록해 이벤트 조건에서 쓸 수 있게 한다)
  P.setFlag = function (k, v) {
    P.state.flags[k] = v;
    P.state.flagT[k] = P.state.elapsed;
  };
  P.incFlag = function (k, n) { P.setFlag(k, (P.state.flags[k] || 0) + n); };
})(window.POL);

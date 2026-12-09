/* 커뮤니티와 월드의 연결: 정보 게시글, 뉴스, 거래 게시판, 거래 약속(정직/잠수/도주/가짜), 구조 요청, 거점 안전도와 약탈.
   모든 진행 상태는 state에 저장되고, 시각은 게임 시각(분) 기준이다. */
(function (P) {
  const T = P.trade = {};
  const it = id => P.items[id];
  let timer = 0, seq = 0;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const nm = (pair) => it(pair[0]).name + (pair[1] > 1 ? ' ' + pair[1] + '개' : '');

  /* ── 지도 표시 ── */
  T.mark = function (key, custom) {
    const s = P.state;
    const m = custom || (P.PLACES[key] && Object.assign({}, P.PLACES[key]));
    if (!m) return;
    const isNew = !s.markers[key];
    s.markers[key] = m;
    if (isNew && !custom) P.toast('지도에 표시됨 · ' + m.name);
  };
  T.unmark = key => { delete P.state.markers[key]; };

  T.traderVisible = id => { const t = P.TRADERS[id], s = P.state; return t && !s.blocked[id] && (!t.hidden || s.flags['trader_' + id]); };

  T.init = function () {
    const s = P.state;
    if (s.flags.seeded) return;
    s.flags.seeded = true;
    P.SEED_LISTINGS.forEach(l => s.listings.push({ id: 'L' + (s.listingSeq++), by: l.by, give: l.give.slice(), want: l.want.slice(), place: l.place, exp: s.minutes + l.mins }));
    // 시작 시각에 이미 올라와 있던 뉴스는 알림 없이 둔다
    P.NEWS.forEach((n, i) => { if (n.at <= s.minutes) s.news.push(i); });
  };

  /* ── 매 0.5초 ── */
  T.update = function (dt) {
    timer -= dt;
    if (timer > 0) return;
    const step = 0.5 - timer; timer = 0.5;
    const s = P.state, now = s.minutes, online = P.surv.online();

    P.POSTS.forEach(p => { if (now >= p.at && !s.posts.includes(p.id)) s.posts.push(p.id); });
    P.NEWS.forEach((n, i) => {
      if (now < n.at || s.news.includes(i)) return;
      s.news.push(i);
      if (n.effect) {
        P.setFlag(n.effect.flag, n.effect.v);
        if (n.effect.marker) T.mark(n.effect.marker);
        if (n.effect.unmarker) T.unmark(n.effect.unmarker);
      }
      if (online) P.phone.notify({ key: 'news', app: 'news', title: '뉴스 속보', text: n.title, icon: 'news' });
    });

    // 구조 요청
    P.RESCUES.forEach(r => {
      const st = s.rescues[r.id];
      if (!st && now >= r.at && online) {
        s.rescues[r.id] = { status: 'sent', deadline: r.at + r.limit };
        const acts = r.msgs.map(t => ({ type: 'msg', thread: r.id, from: r.id, text: t }));
        acts.push({ type: 'trade', op: 'rescueAsk', id: r.id, wait: 500 });
        P.story.schedule(acts, 500);
      } else if (st && !['saved', 'late'].includes(st.status) && now > st.deadline) {
        st.status = 'late'; T.unmark('rescue_' + r.id);
      }
    });

    // 거래글: 만료, 새 글
    s.listings = s.listings.filter(l => l.taken || now <= l.exp || l.mine);
    if (now >= s.nextListing) {
      s.nextListing = now + 10 + Math.random() * 10;
      const open = s.listings.filter(l => !l.taken && !l.mine).length;
      const ids = Object.keys(P.TRADERS).filter(T.traderVisible);
      if (open < 7 && ids.length) {
        const by = pick(ids), t = P.TRADERS[by];
        const g = pick(t.has); let w = pick(t.likes); if (w === g) w = t.likes.find(x => x !== g) || 'water';
        s.listings.push({ id: 'L' + (s.listingSeq++), by, give: [g, rnd(1, 2)], want: [w, rnd(1, 2)], place: pick(Object.keys(P.MEET)), exp: now + rnd(40, 70) });
      }
    }

    // 거래 약속
    s.deals.forEach(d => {
      if (d.status !== 'set') return;
      if (now > d.at + 20) {
        if (d.outcome === 'noshow') { d.status = 'noshow'; T.unmark('meet_' + d.id); return; }
        d.status = 'missed'; T.unmark('meet_' + d.id);
        s.rep = P.clamp(s.rep - 5, 0, 100);
        P.relation.change(d.trader, { trust: -12 });
        P.story.schedule([{ type: 'msg', thread: d.trader, from: d.trader, text: pick(['안 오시네요. 시간 버렸네.', '약속 장소에 30분 있었어요. 다신 연락하지 마세요.', '…장난치신 거죠?']) }], 800);
      }
    });

    // 거점: 안전도 감소, 약탈
    const gm = step / 6;
    Object.keys(s.bases).forEach(id => {
      const b = s.bases[id];
      const near = Math.hypot(s.px - b.x, s.py - b.y) < 6;
      if (near) b.safety = Math.min(100, b.safety + gm * 1);
      else if (b.items.length) b.safety = Math.max(0, b.safety - gm * (s.base === id ? 0.15 : 0.3));
      b.next = b.next || now + 10;
      if (now >= b.next) {
        b.next = now + 10;
        if (!near && b.items.length && b.safety < 40 && Math.random() < (40 - b.safety) / 50) T.raid(id);
      }
    });
  };

  T.raid = function (id) {
    const s = P.state, b = s.bases[id];
    const frac = 0.3 + Math.random() * 0.2;
    const lost = [];
    b.items.forEach(e => { const k = Math.ceil(e.n * frac); if (Math.random() < 0.7 || e.n > 1) { e.n -= k; lost.push([e.id, k]); } });
    b.items = b.items.filter(e => e.n > 0);
    if (!lost.length) return;
    b.safety = Math.min(100, b.safety + 25);
    b.raided = lost;
    if (id === 'store' && s.flags.met_seoyun && s.alive.seoyun) {
      P.story.schedule([
        { type: 'msg', thread: 'seoyun', from: 'seoyun', text: '{name} 씨… 아까 누가 뒷문을 따고 들어왔었어요.' },
        { type: 'msg', thread: 'seoyun', from: 'seoyun', text: '저는 냉장고 뒤에 숨어 있어서 괜찮아요. 근데 보관함에서 ' + lost.map(nm).join(', ') + ' 가져갔어요.' }
      ], 1500);
      b.raidTold = true;
    }
  };

  /* ── 큐에서 실행되는 거래 액션 ── */
  T.exec = function (a) {
    const s = P.state;
    if (a.op === 'rescueAsk') {
      setChoices(a.id, 'rescue', a.id, [
        { text: '지금 갈게요. 문 꼭 막고 있어요.', act: 'rescue_yes' },
        { text: '미안해요. 지금은 갈 수 없어요.', act: 'rescue_no' },
        { text: '', act: 'rescue_ignore', silent: true }
      ]);
    } else if (a.op === 'listingReply') {
      const l = s.listings.find(x => x.id === a.listing);
      if (!l || l.taken) return;
      const by = a.by, t = P.TRADERS[by];
      const at = Math.ceil(s.minutes) + rnd(10, 16);
      l.pendingBy = by; l.pendingAt = at;
      P.story.schedule([
        { type: 'msg', thread: by, from: by, text: '커뮤니티 거래글 보고 연락드려요. ' + nm(l.give) + ' 아직 있어요?' },
        { type: 'msg', thread: by, from: by, text: nm(l.want) + ' 드릴게요. ' + P.MEET[l.place].name + '에서 ' + P.clock(at) + ' 어때요?' },
        { type: 'trade', op: 'listingAsk', listing: l.id, by, wait: 400 }
      ], 0);
      void t;
    } else if (a.op === 'listingAsk') {
      setChoices(a.by, 'listing', a.listing, [
        { text: '좋아요. 그때 봬요.', act: 'listing_yes' },
        { text: '죄송해요. 다른 분이랑 하기로 했어요.', act: 'listing_no' },
        { text: '', act: 'listing_ignore', silent: true }
      ]);
    } else if (a.op === 'mark') T.mark(a.key, a.m);
  };

  function setChoices(thread, kind, ref, choices) {
    const s = P.state;
    s.pending[thread] = { custom: true, kind, ref, choices };
    s.pendingT[thread] = s.elapsed;
    P.phone.refresh();
  }

  // 커스텀 선택지 처리 (story.choose에서 넘어온다)
  T.choose = function (thread, idx) {
    const s = P.state, p = s.pending[thread];
    if (!p || !p.custom) return;
    const c = p.choices[idx]; if (!c) return;
    delete s.pending[thread];
    if (!c.silent) P.story.pushMsg(thread, { from: 'me', text: c.text, read: false });
    const r = P.RESCUES.find(x => x.id === p.ref);
    switch (c.act) {
      case 'rescue_yes':
        s.rescues[p.ref].status = 'accepted';
        T.mark('rescue_' + p.ref, { x: r.x, y: r.y, name: '구조 요청 · 학교 보건실', color: '#ff6b6b' });
        P.toast('지도에 표시됨 · 학교 보건실');
        P.story.schedule([{ type: 'msg', thread: p.ref, from: p.ref, text: '진짜요…? 학교 건물 동쪽 끝 보건실이에요. 빨리요.' }], 900);
        break;
      case 'rescue_no':
        s.rescues[p.ref].status = 'declined';
        P.story.schedule([{ type: 'msg', thread: p.ref, from: p.ref, text: '…네.' }], 1600);
        break;
      case 'rescue_ignore': s.rescues[p.ref].status = 'ignored'; break;
      case 'listing_yes': {
        const l = s.listings.find(x => x.id === p.ref);
        if (!l) break;
        if (!P.inv.has(l.give[0], l.give[1])) { P.story.schedule([{ type: 'msg', thread, from: thread, text: '근데 물건 아직 있는 거 맞죠? 확인하고 갈게요.' }], 1200); }
        l.taken = true;
        makeDeal(thread, l.want, l.give, l.place, l.pendingAt, l.id);
        P.story.schedule([{ type: 'msg', thread, from: thread, text: '네 그때 봬요.' }], 1100);
        break;
      }
      case 'listing_no': {
        const l = s.listings.find(x => x.id === p.ref);
        if (l) { l.pendingBy = null; l.replyQueued = false; }
        P.story.schedule([{ type: 'msg', thread, from: thread, text: '아 네 ㅠ' }], 1200);
        break;
      }
    }
    P.phone.refresh(); P.save();
  };

  // 거래 결과 판정: 상대의 정직함 + 내 평판 + 상대와의 신뢰
  function rollOutcome(by) {
    const s = P.state, t = P.TRADERS[by], tr = (s.rel[by] || { trust: 40 }).trust;
    const p = P.clamp(t.honesty + (s.rep - 50) / 150 + (tr - 40) / 150, 0.03, 0.98);
    if (Math.random() < p) return 'honest';
    return pick(['noshow', 'flee', 'fake']);
  }
  function makeDeal(by, get, pay, place, at, listingId) {
    const s = P.state;
    const d = { id: 'D' + (s.listingSeq++), trader: by, get: get.slice(), pay: pay.slice(), place, at, outcome: rollOutcome(by), status: 'set', listing: listingId };
    s.deals.push(d);
    const m = P.MEET[place];
    T.mark('meet_' + d.id, { x: m.x, y: m.y, name: '거래 · ' + m.name + ' ' + P.clock(at), color: '#f2c94c' });
    return d;
  }

  // 게시판 글에 거래 제안
  T.offer = function (listingId) {
    const s = P.state, l = s.listings.find(x => x.id === listingId);
    if (!l || l.taken) return;
    if (!P.surv.online()) { P.toast('네트워크에 연결되어 있지 않습니다'); return; }
    if (!P.inv.has(l.want[0], l.want[1])) { P.toast('줄 물건이 부족하다 · ' + nm(l.want)); return; }
    l.taken = true;
    const at = Math.ceil(s.minutes) + rnd(8, 15);
    const d = makeDeal(l.by, l.give, l.want, l.place, at, l.id);
    P.story.schedule([
      { type: 'msg', thread: l.by, from: 'me', text: '커뮤니티 거래글 보고 연락드려요. ' + nm(l.want) + ' 드릴 수 있어요.', wait: 0 },
      { type: 'msg', thread: l.by, from: l.by, text: '좋아요. ' + P.MEET[l.place].name + '에서 ' + P.clock(at) + '에 봐요.' },
      { type: 'msg', thread: l.by, from: l.by, text: pick(['늦으면 안 기다립니다.', '혼자 오세요.', '물건 확인은 현장에서 해요.']) }
    ], 0);
    P.toast('거래 약속 · ' + P.MEET[l.place].name + ' ' + P.clock(at));
    P.save();
    return d;
  };

  // 내가 거래글 올리기
  T.post = function (give, gn, want, wn, place) {
    const s = P.state;
    if (!P.surv.online()) { P.toast('네트워크에 연결되어 있지 않습니다'); return false; }
    if (!P.inv.has(give, gn)) { P.toast('가진 물건이 부족하다'); return false; }
    const l = { id: 'L' + (s.listingSeq++), by: 'me', mine: true, give: [give, gn], want: [want, wn], place, exp: s.minutes + 60 };
    s.listings.push(l);
    // 1~3분(게임 시각) 뒤 누군가 연락해 온다
    const ids = Object.keys(P.TRADERS).filter(T.traderVisible);
    const by = ids.find(i => P.TRADERS[i].likes.includes(give)) || pick(ids);
    l.replyQueued = true;
    P.story.schedule([{ type: 'trade', op: 'listingReply', listing: l.id, by, wait: rnd(6000, 18000) }], 0);
    P.toast('거래글을 올렸다');
    P.save();
    return true;
  };

  T.cancel = function (dealId) {
    const s = P.state, d = s.deals.find(x => x.id === dealId);
    if (!d || d.status !== 'set') return;
    d.status = 'cancel'; T.unmark('meet_' + d.id);
    s.rep = P.clamp(s.rep - 1, 0, 100);
    P.story.schedule([{ type: 'msg', thread: d.trader, from: 'me', text: '죄송해요. 거래 못 할 것 같아요.', wait: 0 }, { type: 'msg', thread: d.trader, from: d.trader, text: pick(['아 네.', '알겠습니다.', '…네.']) }], 0);
    P.save();
  };

  T.block = function (thread, quiet) {
    const s = P.state;
    s.blocked[thread] = true;
    delete s.pending[thread];
    s.deals.forEach(d => { if (d.trader === thread && d.status === 'set') { d.status = 'cancel'; T.unmark('meet_' + d.id); } });
    s.listings = s.listings.filter(l => l.by !== thread);
    if (!quiet) P.toast('수신 차단했습니다');
    P.save();
  };
  T.report = function (thread) {
    const t = P.TRADERS[thread];
    if (t && t.honesty < 0.4) { P.state.rep = P.clamp(P.state.rep + 3, 0, 100); P.toast('신고 완료 · 커뮤니티에 주의 글이 공유됐다'); }
    else P.toast('신고했습니다');
    T.block(thread, true);
  };

  /* ── 월드에 나타나는 사람들 ── */
  T.npcs = function () {
    const s = P.state, out = [];
    s.deals.forEach(d => {
      if (d.status !== 'set' || d.outcome === 'noshow') return;
      if (s.minutes < d.at - 4) return;
      const m = P.MEET[d.place];
      out.push({ kind: 'trader', id: d.id, who: d.trader, x: m.x, y: m.y, color: P.TRADERS[d.trader].color });
    });
    P.RESCUES.forEach(r => {
      const st = s.rescues[r.id];
      if (st && !['saved', 'late'].includes(st.status)) out.push({ kind: 'rescue', id: r.id, who: r.id, x: r.x + 0.5, y: r.y + 0.6, color: '#c9a640' });
    });
    return out;
  };

  // 구조 요청한 사람을 만났을 때
  T.rescueMeet = function (id) {
    const s = P.state, r = P.RESCUES.find(x => x.id === id), st = s.rescues[id];
    if (!st || st.status === 'saved') return;
    st.status = 'saved';
    T.unmark('rescue_' + id);
    P.W.say('보건실 침대 뒤에서 교복 차림의 학생이 고개를 든다. "' + r.thanks[0] + '"', true);
    r.reward.forEach(([iid, n], i) => setTimeout(() => P.inv.give(iid, n), 500 + i * 500));
    s.rep = P.clamp(s.rep + 5, 0, 100);
    P.setFlag('trader_' + r.trader, true); P.setFlag('known_' + r.trader, true);
    P.setFlag('rescued_' + id, true);
    P.story.schedule([{ type: 'msg', thread: id, from: id, text: r.thanks[1], wait: 6000 }], 0);
    P.story.addNote('학교 보건실에 갇혀 있던 학생을 구했다. 커뮤니티에서 "학교지킴이"로 거래할 수 있다.');
    P.save();
  };

  // 약속 장소에서의 거래
  T.meet = function (dealId, mode) {
    const s = P.state, d = s.deals.find(x => x.id === dealId);
    if (!d || d.status !== 'set') return { done: true };
    const leave = (status, text, relD, repD) => {
      d.status = status; T.unmark('meet_' + d.id);
      if (relD) P.relation.change(d.trader, { trust: relD });
      if (repD) s.rep = P.clamp(s.rep + repD, 0, 100);
      P.W.say(text, true); P.save();
      return { done: true, text };
    };
    if (mode === 'cancel') return leave('cancel', '거래를 그만두겠다고 하자 상대는 말없이 골목 안으로 사라졌다.', -4, -1);
    if (mode === 'check') {
      d.checked = true;
      if (d.outcome === 'flee') return leave('fled_safe', '물건부터 보여 달라고 하자 상대가 머뭇거리더니 그대로 달아났다. 잃은 건 없다.', -30, 0);
      if (d.outcome === 'fake') { d.revealed = true; P.W.say(fakeText(d.get[0]), true); return { revealed: true }; }
      P.W.say('상대가 가방을 열어 보여 준다. ' + nm(d.get) + '. 진짜다.', true);
      return { ok: true };
    }
    // 교환
    if (!P.inv.has(d.pay[0], d.pay[1])) { P.W.say('건넬 ' + P.j(nm(d.pay), '이') + ' 모자란다.'); return { short: true }; }
    P.inv.remove(d.pay[0], d.pay[1]);
    if (d.outcome === 'flee') return leave('fled', '물건을 건네자마자 상대가 낚아채 달아났다! ' + P.j(nm(d.pay), '을') + ' 잃었다.', -40, 0);
    if (d.outcome === 'fake') {
      const junk = it(d.get[0]).cat === 'elec' ? 'junk_bank' : 'junk_can';
      P.inv.give(junk, d.get[1], true);
      return leave('faked', d.revealed ? '알면서도 바꿨다. 손에 남은 건 ' + it(junk).name + '뿐이다.' : '받은 걸 다시 보니 ' + it(junk).name + '이다. 속았다.', -40, 0);
    }
    P.inv.give(d.get[0], d.get[1]);
    P.setFlag('known_' + d.trader, true);
    P.story.schedule([{ type: 'msg', thread: d.trader, from: d.trader, text: pick(['거래 감사했어요. 또 연락드릴게요.', '깔끔하네요. 다음에도 부탁해요.', '조심히 가세요.']), wait: 4000 }], 0);
    return leave('done', '서로 물건을 확인하고 바꿨다. ' + P.j(nm(d.get), '을') + ' 받았다.', 8, 2);
  };
  function fakeText(id) {
    const c = it(id).cat;
    if (c === 'food') return '통조림을 들어 보니 이상하게 가볍다. 흔들어도 소리가 안 난다. 가짜다.';
    if (c === 'elec') return '보조배터리 버튼을 눌러도 불이 들어오지 않는다. 고장 난 물건이다.';
    if (c === 'med') return '상자를 열어 보니 내용물이 비어 있다. 겉포장뿐이다.';
    return '물건 상태가 이상하다. 말한 것과 다르다.';
  }

  T.nm = nm;
})(window.POL);

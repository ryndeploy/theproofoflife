/* 스토리 엔진: 이벤트 조건 확인, 예약된 액션 실행, 대화 노드와 선택 처리.
   예약 큐(state.queue)는 게임 경과 시간 기준이라 저장 후 불러와도 이어서 진행된다. */
(function (P) {
  const S = P.story = {};
  let seq = 0, evTimer = 0;

  S.ch = () => P.chapters[P.state.chapter];
  S.node = id => S.ch().nodes[id];
  const typing = t => { const d = Math.min(3400, 650 + String(t).length * 38); return P.state.settings.fast ? d * 0.45 : d; };

  // 액션 목록을 순서대로 예약한다. 상대가 보내는 메시지는 타이핑 시간만큼 늦게 도착한다.
  S.schedule = function (actions, delay) {
    const s = P.state;
    let t = s.elapsed + (delay || 0);
    actions.forEach(a => {
      const auto = (a.type === 'msg' && a.from !== 'me') || a.type === 'callline' ? typing(a.text) : 0;
      t += a.wait != null ? a.wait + (a.type === 'msg' && a.from !== 'me' ? 400 : 0) : auto;
      const c = Object.assign({}, a); delete c.wait;
      s.queue.push({ t, n: seq++, a: c });
    });
    s.queue.sort((p, q) => p.t - q.t || p.n - q.n);
    return t;
  };

  // 노드 전달: 대사들을 예약하고, 끝에 선택지를 띄운다.
  S.deliver = function (id) {
    const n = S.node(id);
    if (!n) return;
    const acts = n.lines.map(l => l.sys ? { type: 'sys', thread: n.thread, text: l.sys, wait: 700 }
      : n.thread === 'call' ? { type: 'callline', from: l.from, text: l.text }
      : { type: 'msg', thread: n.thread, from: l.from, text: l.text });
    if (n.choices) acts.push({ type: 'choices', id, wait: 350 });
    else if (n.goto) acts.push({ type: 'node', id: n.goto, wait: 600 });
    else if (n.after) acts.push(...n.after);
    S.schedule(acts, 300);
  };

  S.pushMsg = function (thread, m) {
    const s = P.state;
    if (s.blocked[thread]) return;
    const list = s.threads[thread] || (s.threads[thread] = []);
    m.time = m.time || P.clock(s.minutes);
    if (m.text) m.text = P.fmt(m.text);
    s.msgSeq = (s.msgSeq || 0) + 1; m._o = s.msgSeq;
    list.push(m);
    if (m.from && m.from !== 'me') {
      list.forEach(x => { if (x.from === 'me') x.read = true; });
      if (!P.phone.isViewing(thread)) {
        s.unread[thread] = (s.unread[thread] || 0) + 1;
        const who = P.who(thread).name;
        const sender = thread === 'group' ? (P.characters[m.from] ? P.characters[m.from].short + ': ' : '') : '';
        P.phone.notify({ key: 'm:' + thread, app: 'thread', arg: thread, title: who, text: sender + m.text, from: thread });
      } else s.readT[thread] = s.elapsed;
      P.beep('msg');
    }
    P.phone.refresh();
  };

  S.addNote = function (text) {
    const s = P.state;
    const t = P.fmt(text);
    if (s.notes.some(n => n.text === t)) return;
    s.notes.unshift({ time: P.clock(s.minutes), text: t });
    P.toast('메모에 기록됨');
    P.phone.refresh();
  };

  S.exec = function (a) {
    const s = P.state;
    switch (a.type) {
      case 'msg': S.pushMsg(a.thread, { from: a.from, text: a.text, time: a.time, read: a.from === 'me' ? false : undefined }); break;
      case 'sys': S.pushMsg(a.thread, { sys: P.fmt(a.text) }); break;
      case 'node': S.deliver(a.id); break;
      case 'choices': {
        const n = S.node(a.id);
        if (n.thread === 'call') { if (s.call) s.call.pending = a.id; }
        else { s.pending[n.thread] = a.id; s.pendingT[n.thread] = s.elapsed; }
        P.phone.refresh(); break;
      }
      case 'call':
        if (s.incoming || s.call) { S.schedule([Object.assign({}, a, { wait: 4000 })]); break; }
        s.incoming = { id: a.id, from: S.node(a.id).from, t: s.elapsed };
        if (P.surv.dead()) { S.miss(false); break; }
        P.phone.wake(); P.beep('call'); P.phone.refresh(); break;
      case 'callline': if (s.call) { s.call.lines.push({ from: a.from, text: P.fmt(a.text) }); P.phone.refresh(); } break;
      case 'hangup': S.hangup(); break;
      case 'note': S.addNote(a.text); break;
      case 'flag': P.setFlag(a.k, a.v); break;
      case 'say': P.W.say(a.text); break;
      case 'toast': P.toast(P.fmt(a.text)); break;
      case 'item': case 'give': P.inv.give(a.id, a.n || 1); break;
      case 'take': P.inv.remove(a.id, a.n || 1); P.ui.refresh(); break;
      case 'marker': P.trade.mark(a.key, a.m); break;
      case 'trade': P.trade.exec(a); break;
      case 'rel': P.relation.change(a.who, a); break;
      case 'chapterEnd': P.chapterEnd(); break;
    }
  };

  // 상대에게서 오는 것(메시지, 전화)은 네트워크가 끊기면 다시 연결될 때까지 도착하지 않는다.
  const incomingNet = a => (a.type === 'msg' && a.from !== 'me') || a.type === 'call';
  S.update = function (dt) {
    const s = P.state;
    const online = P.surv.online();
    while (s.queue.length && s.queue[0].t <= s.elapsed) {
      const a = s.queue[0].a;
      if (incomingNet(a) && !online) {
        if (a.type === 'call' && P.surv.dead()) { s.queue.shift(); S.exec(a); continue; }
        break;
      }
      s.queue.shift(); S.exec(a);
    }
    // 수신 전화는 20초 동안 울린다
    if (s.incoming && s.elapsed - s.incoming.t > 20000) S.miss(false);
    // 읽고도 답하지 않으면(약 40초), 아예 읽지 않으면(약 90초) 답장하지 않은 것으로 처리된다.
    Object.keys(s.pending).forEach(th => {
      const p = s.pending[th];
      const choices = p && p.custom ? p.choices : (S.node(p) || {}).choices;
      if (!choices) return;
      const si = choices.findIndex(c => c.silent);
      if (si < 0) return;
      const since = s.pendingT[th] || 0, read = (s.readT[th] || 0) >= since;
      const wait = read ? 40000 : 90000;
      const from = read ? Math.max(since, s.readT[th] || 0) : since;
      if (P.phone.isViewing(th) && !read) s.readT[th] = s.elapsed;
      if (s.elapsed - from > wait) S.choose(p.custom ? th : p, si, th);
    });
    evTimer -= dt;
    if (evTimer <= 0) {
      evTimer = 0.25;
      S.ch().events.forEach(ev => {
        if (s.firedEvents[ev.id]) return;
        let ok = false;
        try { ok = ev.when(s); } catch (e) { ok = false; }
        if (ok) { s.firedEvents[ev.id] = s.elapsed; S.schedule(ev.actions); }
      });
    }
  };

  /* ── 선택 ── */
  S.choose = function (id, idx, thread) {
    const s = P.state;
    if (thread && s.pending[thread] && s.pending[thread].custom) { P.trade.choose(thread, idx); return; }
    const n = S.node(id), c = n && n.choices[idx];
    if (!c) return;
    if (n.thread === 'call') {
      if (!s.call || s.call.pending !== id) return;
      s.call.pending = null;
      if (!c.silent) s.call.lines.push({ from: 'me', text: P.fmt(c.send || c.text) });
    } else {
      if (s.pending[n.thread] !== id) return;
      delete s.pending[n.thread];
      if (!c.silent && c.send !== '') S.pushMsg(n.thread, { from: 'me', text: c.send || c.text, read: false });
    }
    if (c.rel) Object.keys(c.rel).forEach(w => P.relation.change(w, c.rel[w]));
    if (c.flags) Object.keys(c.flags).forEach(k => P.setFlag(k, c.flags[k]));
    if (c.inc) Object.keys(c.inc).forEach(k => P.incFlag(k, c.inc[k]));
    s.log.push({ node: id, choice: idx, text: P.fmt(c.text), at: P.clock(s.minutes) });
    const acts = (c.then || []).slice();
    if (c.next) acts.push({ type: 'node', id: c.next });
    if (n.after) acts.push(...n.after);
    S.schedule(acts, 700);
    P.phone.refresh();
    P.save();
  };

  /* ── 전화 ── */
  S.accept = function () {
    const s = P.state, inc = s.incoming;
    if (!inc) return;
    s.incoming = null;
    s.call = { id: inc.id, from: inc.from, lines: [], pending: null, start: s.elapsed };
    S.deliver(inc.id);
    P.phone.refresh();
  };
  S.miss = function (declined) {
    const s = P.state, inc = s.incoming;
    if (!inc) return;
    s.incoming = null;
    s.calls.unshift({ who: inc.from, type: declined ? 'declined' : 'missed', day: '오늘', time: P.clock(s.minutes) });
    if (!declined && !P.surv.dead()) P.phone.notify({ key: 'c:' + inc.from, app: 'calls', title: '부재중 전화', text: P.who(inc.from).name, icon: 'calls' });
    const n = S.node(inc.id);
    if (n.onMiss) S.schedule(n.onMiss);
    P.phone.refresh(); P.save();
  };
  S.hangup = function () {
    const s = P.state;
    if (!s.call) return;
    const sec = Math.max(1, Math.round((s.elapsed - s.call.start) / 1000 * 10));
    s.calls.unshift({ who: s.call.from, type: 'in', day: '오늘', time: P.clock(s.minutes), dur: Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') });
    s.call = null;
    P.phone.refresh(); P.save();
  };

  /* ── 챕터 마무리 (프로토타입의 finalChoice 자리) ── */
  S.tryFinish = function () {
    const s = P.state, ch = S.ch();
    if (s.chapterDone) { P.W.say('옥상으로 이어지는 비상계단. 2챕터에서 이어진다.'); return; }
    if (s.flags.final_started) { P.phone.open('thread', 'group'); return; }
    if (!ch.canFinish(s)) { P.W.say(ch.finishBlocked(s)); return; }
    P.setFlag('final_started', true);
    P.W.say('비상계단 앞. 위층으로 올라가기 전에 단체방이 연달아 울린다.');
    S.deliver(ch.finalNode);
    setTimeout(() => P.phone.open('thread', 'group'), 400);
    P.save();
  };

  // 현재 목표 (메모 앱 상단)
  S.goal = function () {
    const f = P.state.flags, has = id => P.inv.has(id);
    if (P.state.chapterDone) return '1챕터 완료. 2챕터 「출입 기록」을 기다리는 중.';
    if (f.final_started) return '단체방에 마지막 답장을 보낸다.';
    if (f.call2_done) return has('card') ? '회사 로비 안쪽 비상계단(초록 EXIT)으로 간다.' : '사원증을 찾아 회사 출입문을 연다. 골목 옆길을 다시 살펴보자.';
    if (f.met_seoyun) return '큰길로 나가 시온의 연락을 기다린다.';
    if (f.seoyun_known) return '편의점 뒷길로 가서 뒷문에 노크 세 번.';
    if (f.goal_store) return '큰길을 피해 편의점 뒷길로 간다.';
    return '휴대폰을 확인한다.';
  };
})(window.POL);

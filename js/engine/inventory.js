/* 소지품: 수량·무게 관리, 사용, 버리기, 수색(획득 표), 땅에 떨어진 물건, 거점 보관함 */
(function (P) {
  const I = P.inv = {};
  const S = s => s || P.state;
  const it = id => P.items[id];

  I.count = (id, s) => { const e = S(s).inv.find(x => x.id === id); return e ? e.n : 0; };
  I.has = (id, n, s) => I.count(id, s) >= (n || 1);
  I.cap = s => 8 + (I.has('backpack', 1, s) ? 6 : 0);
  I.weight = s => S(s).inv.reduce((a, e) => a + it(e.id).w * e.n, 0);

  // 들 수 있는 만큼만 넣고, 실제로 넣은 개수를 돌려준다.
  I.add = function (id, n, s) {
    s = S(s); n = n || 1;
    const d = it(id); if (!d) return 0;
    if (d.key && I.has(id, 1, s)) return n; // 열쇠류는 하나만 (이미 있으면 가진 걸로 친다)
    let room = n;
    if (id !== 'backpack') room = Math.min(n, Math.floor((I.cap(s) - I.weight(s) + 1e-6) / d.w));
    if (d.key) room = Math.min(room, 1);
    if (room <= 0) return 0;
    const e = s.inv.find(x => x.id === id);
    if (e) e.n += room; else s.inv.push({ id, n: room });
    if (id === 'flashlight' && !s.flags.got_flashlight) { s.flags.got_flashlight = true; s.flashCharge = Math.max(s.flashCharge, 60); }
    return room;
  };
  I.remove = function (id, n, s) {
    s = S(s); n = n || 1;
    const e = s.inv.find(x => x.id === id);
    if (!e) return 0;
    const k = Math.min(n, e.n);
    e.n -= k;
    if (e.n <= 0) s.inv.splice(s.inv.indexOf(e), 1);
    if (id === 'flashlight' && !I.has('flashlight', 1, s) && s.flashOn) s.flashOn = false;
    return k;
  };

  // 월드에서 얻기: 알림 + 무게 초과 안내
  I.give = function (id, n, quiet) {
    n = n || 1;
    const got = I.add(id, n);
    if (got > 0 && !quiet) { P.toast('획득 · ' + it(id).name + (got > 1 ? ' ×' + got : '')); P.beep('item'); }
    if (got < n) P.W.say('너무 무거워서 ' + P.j(it(id).name, '을') + ' 더 들 수 없다. (' + I.weight().toFixed(1) + '/' + I.cap() + 'kg)');
    P.ui && P.ui.refresh();
    return got;
  };

  // 사용 효과
  I.use = function (id) {
    const s = P.state, d = it(id);
    if (!d || !I.has(id)) return false;
    const u = d.use;
    if (!u) { P.W.say(d.name + ' · ' + d.desc); return false; }
    if (u.charge) {
      if (s.battery >= 98) { P.W.say('휴대폰 배터리가 이미 가득 차 있다.'); return false; }
      s.phone.charging += u.charge;
      P.W.say('보조배터리를 연결했다. 휴대폰이 천천히 충전된다.');
    } else if (u.flash) {
      if (!I.has('flashlight')) { P.W.say('건전지를 넣을 손전등이 없다.'); return false; }
      if (s.flashCharge >= 95) { P.W.say('손전등 건전지는 아직 충분하다.'); return false; }
      s.flashCharge = Math.min(100, s.flashCharge + u.flash);
      P.W.say('손전등 건전지를 갈았다. (' + Math.round(s.flashCharge) + '%)');
    } else if (u.read) {
      const m = P.MEMOS[s.memoIdx % P.MEMOS.length]; s.memoIdx++;
      P.story.addNote(m.text);
      if (m.marker) P.trade.mark(m.marker);
      P.W.say('쪽지를 펼쳤다. ' + m.text);
    } else {
      const need = (u.hunger && s.hunger > 4) || (u.thirst && s.thirst > 4 && u.thirst < 0) || (u.hp && s.hp < 100) || (u.bleed === false && s.bleeding) || (u.infection && s.infection > 0) || u.abx || (u.stamina && s.stamina < 90);
      if (!need) { P.W.say(u.hunger ? '지금은 배가 고프지 않다.' : u.thirst ? '지금은 목마르지 않다.' : '지금은 쓸 필요가 없다.'); return false; }
      if (u.hunger) s.hunger = P.clamp(s.hunger + u.hunger, 0, 100);
      if (u.thirst) s.thirst = P.clamp(s.thirst + u.thirst, 0, 100);
      if (u.hp) s.hp = P.clamp(s.hp + u.hp, 0, 100);
      if (u.bleed === false) s.bleeding = false;
      if (u.infection) s.infection = P.clamp(s.infection + u.infection, 0, 100);
      if (u.abx) s.abxUntil = s.minutes + u.abx;
      if (u.stamina) s.stamina = P.clamp(s.stamina + u.stamina, 0, 100);
      P.W.say(P.j(d.name, '을') + ' 썼다. ' + d.desc);
    }
    I.remove(id, 1);
    P.toast(d.name + ' 사용');
    P.ui && P.ui.refresh(); P.save();
    return true;
  };

  // 버리기: 발밑에 꾸러미로 남는다 (다시 주울 수 있음)
  I.drop = function (id, n) {
    const s = P.state, d = it(id);
    if (!d || d.key) { P.W.say('이건 버릴 수 없다.'); return; }
    const k = I.remove(id, n || 1);
    if (!k) return;
    const key = 'g:' + Math.floor(s.px) + ',' + Math.floor(s.py);
    const pile = s.containers[key] || (s.containers[key] = []);
    I.merge(pile, id, k);
    P.W.say(d.name + (k > 1 ? ' ' + k + '개' : '') + '를 내려놓았다.');
    P.ui && P.ui.refresh(); P.save();
  };
  I.merge = function (list, id, n) { const e = list.find(x => x.id === id); if (e) e.n += n; else list.push({ id, n }); };
  I.piles = () => Object.keys(P.state.containers).filter(k => k.startsWith('g:') && P.state.containers[k].length);

  // 빠른 사용 칸: 쓸 수 있는 소모품 앞에서부터 5개
  I.quick = () => P.state.inv.filter(e => it(e.id).use).slice(0, 5);

  /* ── 수색 ── */
  I.containerAt = function (tx, ty) {
    let c = P.W.tile(tx, ty);
    if (c === 'd') { tx -= 1; c = 'c'; }
    const def = P.CONTAINER[c];
    if (!def) return null;
    const zone = P.zoneAt(tx + 0.5, ty + 0.5);
    const table = P.lootTableFor(zone, c);
    if (!table) return null;
    return { id: tx + ',' + ty, c, tx, ty, def, table, zone };
  };

  I.roll = function (name) {
    const t = P.LOOT[name], out = [];
    if (!t || Math.random() < t.empty) return out;
    const rolls = t.rolls[0] + Math.floor(Math.random() * (t.rolls[1] - t.rolls[0] + 1));
    const total = t.table.reduce((a, r) => a + r[1], 0);
    for (let i = 0; i < rolls; i++) {
      let r = Math.random() * total, row = t.table[0];
      for (const x of t.table) { r -= x[1]; if (r <= 0) { row = x; break; } }
      const n = row[2] + Math.floor(Math.random() * (row[3] - row[2] + 1));
      if (it(row[0]).key && (I.has(row[0]) || out.some(o => o.id === row[0]))) continue;
      I.merge(out, row[0], n);
    }
    return out;
  };

  // 목록(보관함·꾸러미)에서 소지품으로 옮기기
  I.take = function (list, id, n) {
    const e = list.find(x => x.id === id);
    if (!e) return 0;
    const got = I.add(id, Math.min(n || e.n, e.n));
    e.n -= got;
    if (e.n <= 0) list.splice(list.indexOf(e), 1);
    if (got) P.beep('item');
    else P.W.say('너무 무겁다. 뭔가를 내려놓아야 한다. (' + I.weight().toFixed(1) + '/' + I.cap() + 'kg)');
    return got;
  };
  I.takeAll = function (list) {
    let any = 0, full = false;
    list.slice().forEach(e => { const k = I.take(list, e.id, e.n); any += k; if (list.includes(e)) full = true; });
    return { any, full };
  };
  I.put = function (list, id, n) {
    if (it(id).key) { P.W.say('이건 몸에 지니고 있어야 한다.'); return 0; }
    const k = I.remove(id, n || 1);
    if (k) I.merge(list, id, k);
    return k;
  };
})(window.POL);

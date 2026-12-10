/* 좀비 AI: 배회 → 발견 시 추격 → 놓치면 제자리로 복귀 */
(function (P) {
  const Z = P.Z = {};
  const SPEED = { wander: 0.75, chase: 2.45, back: 1.1 };

  Z.init = function (saved) {
    const src = saved && saved.length ? saved : P.zombieSpawns.map(s => ({ x: s.x, y: s.y, hx: s.x, hy: s.y, r: s.r, kind: s.kind }));
    P.zombies = src.map((s, i) => ({ x: s.x, y: s.y, hx: s.hx, hy: s.hy, r: s.r, kind: s.kind, state: 'wander', tx: s.x, ty: s.y, wait: Math.random() * 2, lost: 0, dir: 'down', anim: i * 0.37, groan: Math.random() * 6 }));
  };

  // 두 점 사이에 벽이 없는지 (시야)
  Z.los = function (ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d * 3);
    for (let i = 1; i < n; i++) { const t = i / n; if (P.W.solidAt(ax + (bx - ax) * t, ay + (by - ay) * t)) return false; }
    return true;
  };

  /* 상태: wander(배회) → spot(발견, 멈칫) → chase(추격) → windup(팔 뻗기) → 붙잡기 또는 헛손질
     stagger(밀려서 비틀), grab(붙잡는 중), alert(소리 난 곳으로), back(제자리로) */
  const SPOT_T = 0.6, WINDUP_T = 0.45, REACH = 0.95, GRAB_R = 1.05, MISS_CD = 1.0;
  Z.hunting = z => z.state === 'spot' || z.state === 'chase' || z.state === 'windup' || z.state === 'grab';

  Z.update = function (dt) {
    const s = P.state, W = P.W;
    let threat = 0, chasing = 0;
    P.zombies.forEach(z => {
      const dx = s.px - z.x, dy = s.py - z.y, d = Math.hypot(dx, dy);
      if (z.cd > 0) z.cd -= dt;
      const lit = s.light || s.flashOn;
      let hear = W.running ? 7.5 : (lit ? 5.5 : 4.2);
      if (W.crouch) hear *= lit ? 0.62 : 0.5; // 웅크리면 덜 들킨다 (불까지 끄면 더)
      if (!Z.hunting(z) && z.state !== 'stagger' && d < hear && Z.los(z.x, z.y, s.px, s.py)) {
        z.state = 'spot'; z.spotT = SPOT_T; z.lost = 0; s.risk = Math.min(100, s.risk + 1);
      }
      let tx = z.tx, ty = z.ty, sp = SPEED.wander, move = true;
      const face = () => { z.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); };
      if (z.state === 'spot') {
        move = false; face();
        z.spotT -= dt; if (z.spotT <= 0) z.state = 'chase';
      } else if (z.state === 'windup') {
        move = false; face();
        z.wT -= dt;
        if (z.wT <= 0) {
          if (d < GRAB_R && !W.grab && W.iframes <= 0) W.grabbed(z);
          else if (d < GRAB_R && W.grab && W.grab.zs.indexOf(z) < 0 && W.grab.zs.length < 2) W.grabbed(z);
          else { z.state = 'chase'; z.cd = MISS_CD; }
        }
      } else if (z.state === 'grab') {
        move = false; face();
        if (!W.grab || W.grab.zs.indexOf(z) < 0) { z.state = 'chase'; z.cd = MISS_CD; }
      } else if (z.state === 'stagger') {
        move = false; z.stT -= dt; z.anim += dt * 2;
        if (z.stT <= 0) z.state = d < 9 && Z.los(z.x, z.y, s.px, s.py) ? 'chase' : 'back';
      } else if (z.state === 'chase') {
        sp = SPEED.chase; tx = s.px; ty = s.py;
        if (d > 11 || !Z.los(z.x, z.y, s.px, s.py)) z.lost += dt; else z.lost = 0;
        if (z.lost > 3.5) z.state = 'back';
        else if (d < REACH && !(z.cd > 0) && W.iframes <= 0) { z.state = 'windup'; z.wT = WINDUP_T; move = false; face(); }
      } else if (z.state === 'alert') {
        // 소리가 난 곳으로 가 본다
        sp = 1.5; tx = z.ax; ty = z.ay;
        z.alertT -= dt;
        if (Math.hypot(z.ax - z.x, z.ay - z.y) < 0.6 || z.alertT <= 0) { z.state = 'back'; }
      } else if (z.state === 'back') {
        sp = SPEED.back; tx = z.hx; ty = z.hy;
        if (Math.hypot(z.hx - z.x, z.hy - z.y) < 0.4) { z.state = 'wander'; z.tx = z.x; z.ty = z.y; }
      } else {
        z.wait -= dt;
        if (z.wait <= 0 && Math.hypot(z.tx - z.x, z.ty - z.y) < 0.2) {
          const a = Math.random() * 6.283, r = Math.random() * z.r;
          const nx = z.hx + Math.cos(a) * r, ny = z.hy + Math.sin(a) * r;
          if (!P.W.solidAt(nx, ny)) { z.tx = nx; z.ty = ny; }
          z.wait = 1 + Math.random() * 2.5;
        }
      }
      if (Z.hunting(z)) chasing++;
      const mx = tx - z.x, my = ty - z.y, md = Math.hypot(mx, my);
      if (move && md > 0.05) {
        // 추격할 때는 플레이어 몸에 겹치지 않게 조금 앞에서 멈춘다
        const step = Math.min(z.state === 'chase' ? Math.max(0, md - 0.55) : md, sp * dt);
        if (step > 0) P.W.moveBody(z, mx / md * step, my / md * step, 0.28);
        z.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
        z.anim += dt * (z.state === 'chase' ? 7 : 3);
      }
      const t = Z.hunting(z) ? 1 : z.state === 'stagger' ? 0.7 : P.clamp(1 - d / 7, 0, 1) * 0.6;
      threat = Math.max(threat, t);
    });
    s.threat += (threat - s.threat) * Math.min(1, dt * 3);
    Z.chasing = chasing;
  };

  // 밀치기·뿌리치기: 플레이어에게서 멀어지는 쪽으로 밀고 잠깐 비틀거리게 한다
  Z.push = function (z, dist, t) {
    const s = P.state;
    const dx = z.x - s.px, dy = z.y - s.py, d = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < 6; i++) P.W.moveBody(z, dx / d * dist / 6, dy / d * dist / 6, 0.28);
    z.state = 'stagger'; z.stT = t; z.cd = Math.max(z.cd || 0, 0.6);
  };

  // 소음: 반경 안의 감염자가 소리 난 곳으로 몰려온다
  Z.noise = function (x, y, r) {
    let n = 0;
    P.zombies.forEach(z => {
      if (z.state === 'chase') return;
      if (P.areaAt(z.x, z.y) !== P.areaAt(x, y)) return; // 7층과 바깥은 소리가 닿지 않는다
      if (Math.hypot(z.x - x, z.y - y) <= r) { z.state = 'alert'; z.ax = x + (Math.random() - 0.5); z.ay = y + (Math.random() - 0.5); z.alertT = 8; n++; }
    });
    return n;
  };

  // 감염자 종류: 출몰 구역으로 정한다
  Z.kindAt = function (x, y, i) {
    const zn = P.zoneAt(x, y);
    if (zn.indexOf('경찰') >= 0) return 'police';
    if (zn === '병원' || zn === '약국') return 'patient';
    if (zn.indexOf('회사') >= 0 || zn.indexOf('7층') >= 0 || zn === '편의점 거리') return i % 3 ? 'office' : 'casual';
    return i % 2 ? 'casual' : 'office';
  };

  Z.draw = function (x, cx, cy) {
    const T = P.T, zm = P.W.z, tm = performance.now() / 1000;
    const R = v => Math.round(v * zm) / zm;
    const marks = [];
    P.zombies.forEach((z, i) => {
      let sx = R(z.x * T - cx - 16), sy = R(z.y * T - cy - 26);
      if (sx < -40 || sy < -40 || sx > P.W.vw + 40 || sy > P.W.vh + 40) return;
      if (!z.kind) z.kind = Z.kindAt(z.hx, z.hy, i);
      const spr = P.sprites.zombies[z.kind] || P.sprites.zombie;
      if (z.state === 'stagger') sx += Math.round(Math.sin(tm * 18) * 2);
      if (z.state === 'grab') sy += Math.round(Math.sin(tm * 30));
      let img;
      if (z.state === 'grab' || (z.state === 'windup' && z.wT < WINDUP_T * 0.6)) img = spr.reach[z.dir];
      else if (z.state === 'spot' || z.state === 'windup' || z.state === 'stagger') img = spr[z.dir][0];
      else img = spr[z.dir][P.walkFrame(z.anim * 1.4)];
      x.drawImage(img, sx, sy);
      marks.push([z, z.x * 16 - cx / 2, z.y * 16 - cy / 2]);
    });
    // 머리 위 표시 (16px 단위로): 노랑 = 의심·발견, 빨강 = 추격, 빨강 깜빡 = 공격 직전, 회색 = 비틀
    x.setTransform(zm * 2, 0, 0, zm * 2, 0, 0);
    const p = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
    marks.forEach(([z, mx, my]) => {
      const sx = Math.round(mx - 8), sy = Math.round(my - 13);
      const mark = (c) => { p(sx + 7, sy - 6, 2, 4, c); p(sx + 7, sy - 1, 2, 1, c); };
      if (z.state === 'alert') { p(sx + 7, sy - 4, 2, 2, '#f0c36b'); }
      else if (z.state === 'spot') mark('#ffd84a');
      else if (z.state === 'chase') mark('#ff5a4a');
      else if (z.state === 'windup') { if (Math.floor(tm * 16) % 2) mark('#ff2a2a'); }
      else if (z.state === 'grab') mark('#ff2a2a');
      else if (z.state === 'stagger') { const a = tm * 8; p(sx + 7 + Math.round(Math.cos(a) * 4), sy - 3 + Math.round(Math.sin(a) * 2), 2, 2, '#c9d1d4'); p(sx + 7 - Math.round(Math.cos(a) * 4), sy - 3 - Math.round(Math.sin(a) * 2), 2, 2, '#c9d1d4'); }
    });
    x.setTransform(zm, 0, 0, zm, 0, 0);
  };
})(window.POL);

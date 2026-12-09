/* 좀비 AI: 배회 → 발견 시 추격 → 놓치면 제자리로 복귀 */
(function (P) {
  const Z = P.Z = {};
  const SPEED = { wander: 0.75, chase: 2.45, back: 1.1 };

  Z.init = function (saved) {
    const src = saved && saved.length ? saved : P.zombieSpawns.map(s => ({ x: s.x, y: s.y, hx: s.x, hy: s.y, r: s.r }));
    P.zombies = src.map((s, i) => ({ x: s.x, y: s.y, hx: s.hx, hy: s.hy, r: s.r, state: 'wander', tx: s.x, ty: s.y, wait: Math.random() * 2, lost: 0, dir: 'down', anim: i * 0.37, groan: Math.random() * 6 }));
  };

  // 두 점 사이에 벽이 없는지 (시야)
  Z.los = function (ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d * 3);
    for (let i = 1; i < n; i++) { const t = i / n; if (P.W.solidAt(ax + (bx - ax) * t, ay + (by - ay) * t)) return false; }
    return true;
  };

  Z.update = function (dt) {
    const s = P.state;
    let threat = 0, chasing = 0;
    P.zombies.forEach(z => {
      const dx = s.px - z.x, dy = s.py - z.y, d = Math.hypot(dx, dy);
      const lit = s.light || s.flashOn;
      const hear = P.W.running ? 7.5 : (lit ? 5.5 : 4.2);
      if (z.state !== 'chase' && d < hear && Z.los(z.x, z.y, s.px, s.py)) {
        z.state = 'chase'; z.lost = 0; s.risk = Math.min(100, s.risk + 1);
      }
      let tx = z.tx, ty = z.ty, sp = SPEED.wander;
      if (z.state === 'chase') {
        sp = SPEED.chase; tx = s.px; ty = s.py;
        if (d > 11 || !Z.los(z.x, z.y, s.px, s.py)) z.lost += dt; else z.lost = 0;
        if (z.lost > 3.5) { z.state = 'back'; }
        chasing++;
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
      const mx = tx - z.x, my = ty - z.y, md = Math.hypot(mx, my);
      if (md > 0.05) {
        const step = Math.min(md, sp * dt);
        P.W.moveBody(z, mx / md * step, my / md * step, 0.28);
        z.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
        z.anim += dt * (z.state === 'chase' ? 7 : 3);
      }
      // 접촉 피해
      if (d < 0.62 && P.W.iframes <= 0) P.W.hurt(10, z);
      const t = z.state === 'chase' ? 1 : P.clamp(1 - d / 7, 0, 1) * 0.6;
      threat = Math.max(threat, t);
    });
    s.threat += (threat - s.threat) * Math.min(1, dt * 3);
    Z.chasing = chasing;
  };

  // 소음: 반경 안의 감염자가 소리 난 곳으로 몰려온다
  Z.noise = function (x, y, r) {
    let n = 0;
    P.zombies.forEach(z => {
      if (z.state === 'chase') return;
      if (Math.hypot(z.x - x, z.y - y) <= r) { z.state = 'alert'; z.ax = x + (Math.random() - 0.5); z.ay = y + (Math.random() - 0.5); z.alertT = 8; n++; }
    });
    return n;
  };

  Z.draw = function (x, cx, cy) {
    const spr = P.sprites.zombie;
    P.zombies.forEach(z => {
      const sx = Math.round(z.x * P.T - cx - 8), sy = Math.round(z.y * P.T - cy - 13);
      if (sx < -20 || sy < -20 || sx > P.W.vw + 20 || sy > P.W.vh + 20) return;
      const f = Math.abs(z.anim % 2) < 1 ? 1 : 2;
      x.drawImage(spr[z.dir][f], sx, sy);
      if (z.state === 'alert') { x.fillStyle = '#f0c36b'; x.fillRect(sx + 7, sy - 4, 2, 2); }
      if (z.state === 'chase') { x.fillStyle = '#ff5a4a'; x.fillRect(sx + 7, sy - 4, 2, 3); x.fillRect(sx + 7, sy, 2, 1); }
    });
  };
})(window.POL);

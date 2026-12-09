/* 생존 수치: 허기, 갈증, 출혈, 감염, 휴대폰 배터리(앱별 소모, 충전, 방전) */
(function (P) {
  const SV = P.surv = {};
  const warned = {};

  // 앱별 배터리 소모 (%/초, 화면이 켜져 있을 때)
  SV.APP_DRAIN = { home: 1 / 120, messages: 1 / 90, thread: 1 / 90, calls: 1 / 70, contacts: 1 / 110, contact: 1 / 110, camera: 1 / 15, map: 1 / 20, community: 1 / 35, post: 1 / 35, news: 1 / 45, gallery: 1 / 80, photo: 1 / 80 };
  SV.APP_NAME = { home: '홈 화면', messages: '메시지', thread: '메시지', calls: '전화', call: '통화', contacts: '연락처', contact: '연락처', camera: '카메라', map: '지도', community: '동네생존', post: '동네생존', news: '뉴스', gallery: '갤러리', photo: '갤러리', light: '손전등', standby: '대기 상태', net: '모바일 네트워크' };
  SV.LOCKED_LOW = ['camera', 'map', 'community', 'post'];

  SV.wifiOk = () => { const s = P.state; return s.phone.wifi && !s.phone.airplane && !!P.POWERED[s.zone]; };
  SV.online = () => { const s = P.state; return s.battery > 0 && s.phone.power !== false && !s.phone.airplane && (s.phone.data || SV.wifiOk()); };
  SV.dead = () => P.state.battery <= 0;
  SV.nearOutlet = function () {
    const s = P.state;
    if (!P.POWERED[s.zone]) return false;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (P.W.tile(Math.floor(s.px) + x, Math.floor(s.py) + y) === 'O' && Math.hypot(Math.floor(s.px) + x + 0.5 - s.px, Math.floor(s.py) + y + 0.5 - s.py) < 1.9) return true;
    return false;
  };

  function warn(key, on, text) {
    if (on && !warned[key]) { warned[key] = true; P.W.say(text); P.toast(text.split('.')[0]); }
    if (!on) warned[key] = false;
  }

  SV.update = function (dt) {
    const s = P.state, gm = dt / 6;
    const inv = P.inv;
    // 허기·갈증 (게임 시간 4시간 / 3시간에 바닥)
    s.hunger = P.clamp(s.hunger + gm * 100 / 240, 0, 100);
    s.thirst = P.clamp(s.thirst + gm * 100 / 180, 0, 100);
    warn('hunger', s.hunger >= 70, '배가 고파서 힘이 빠진다. 먹을 것을 찾아야 한다.');
    warn('thirst', s.thirst >= 70, '목이 바짝 마른다. 물이 필요하다.');
    if (s.hunger >= 100 || s.thirst >= 100) { s.hp -= dt * 0.5; warn('starve', true, s.thirst >= 100 ? '탈수 증세가 온다. 체력이 계속 떨어진다.' : '허기로 눈앞이 흐려진다. 체력이 계속 떨어진다.'); } else warned.starve = false;
    // 출혈
    if (s.bleeding) s.hp -= dt / 3;
    // 감염: 한번 시작되면 항생제 효과가 없는 동안 계속 오른다
    if (s.infection > 0 && s.minutes > s.abxUntil) s.infection = Math.min(100, s.infection + gm * (inv.has('mask') ? 0.32 : 0.5));
    warn('inf50', s.infection >= 50, '열이 오른다. 물린 상처 주변이 검게 번진다. 항생제가 필요하다.');
    warn('inf80', s.infection >= 80, '손끝이 떨리고 시야가 흐려진다. 이대로면 위험하다.');
    if (s.hp <= 0) { s.hp = 0; P.gameOver(s.bleeding ? 'bleed' : 'hurt'); return; }
    if (s.infection >= 100) { P.gameOver('infection'); return; }

    SV.battery(dt);
    // 손전등(물건)
    if (s.flashOn) {
      s.flashCharge = Math.max(0, s.flashCharge - dt / 4);
      if (s.flashCharge <= 0) { s.flashOn = false; P.W.say('손전등 불빛이 껌뻑이다 꺼졌다. 건전지가 다 됐다.'); }
    }
  };

  SV.battery = function (dt) {
    const s = P.state, ph = s.phone;
    const before = s.battery;
    if (!SV.dead()) {
      let app = 'standby', rate = 1 / 400;
      if (ph.screen) {
        app = P.phone.cur ? P.phone.cur.app : 'home';
        rate = (SV.APP_DRAIN[app] || 1 / 100);
        if (s.call) { app = 'call'; rate = 1 / 45; }
        rate *= 0.6 + ph.bright * 0.8;
      }
      if (s.settings.saver) rate *= 0.55;
      const use = (k, r) => { s.usage[k] = (s.usage[k] || 0) + r * dt; s.battery -= r * dt; };
      use(app, rate);
      if (!ph.airplane && ph.data) use('net', 1 / 600);
      if (s.light) use('light', 1 / 25);
    }
    // 충전: 보조배터리(남은 충전량), 콘센트(전기 들어오는 건물 + 케이블)
    ph.outlet = P.inv.has('cable') && SV.nearOutlet();
    if (ph.charging > 0 && s.battery < 100) { const k = Math.min(ph.charging, dt * 1); ph.charging -= k; s.battery += k; }
    if (ph.outlet && s.battery < 100) s.battery += dt * 1.2;
    s.battery = P.clamp(s.battery, 0, 100);
    if (s.battery >= 100) ph.charging = 0;

    if (before > 0 && s.battery <= 0) SV.die();
    if (before <= 0 && s.battery >= 3) SV.boot();
    if (before > 15 && s.battery <= 15) { P.toast('배터리 15% · 일부 앱 사용 제한'); if (P.phone.cur && SV.LOCKED_LOW.includes(P.phone.cur.app)) P.phone.home(); }
    if (before > 5 && s.battery <= 5) P.toast('배터리 5% · 곧 꺼집니다');
    if (s.light && s.battery <= 2) { s.light = false; P.toast('배터리 부족 · 손전등 꺼짐'); }
  };

  SV.die = function () {
    const s = P.state;
    s.light = false; s.phone.screen = false;
    if (s.incoming) P.story.miss(false);
    P.W.say('휴대폰 화면이 꺼졌다. 배터리가 완전히 바닥났다. 보조배터리나 전기가 들어오는 콘센트가 필요하다.');
    P.phone.refresh(); P.phone.home();
  };
  SV.boot = function () {
    const s = P.state;
    s.phone.screen = true;
    P.toast('휴대폰이 다시 켜졌다');
    P.phone.wake(); P.phone.refresh();
  };

  // 피격: 출혈·감염 판정 (장갑, 방수복, 마스크로 확률이 줄어든다)
  SV.onHit = function () {
    const s = P.state, inv = P.inv;
    let bleed = 0.45 - (inv.has('gloves') ? 0.15 : 0) - (inv.has('raincoat') ? 0.15 : 0);
    if (Math.random() < bleed && !s.bleeding) { s.bleeding = true; P.toast('출혈 · 붕대가 필요하다'); }
    const inf = 9 + Math.random() * 6 - (inv.has('gloves') ? 4 : 0);
    s.infection = Math.min(100, s.infection + inf);
  };
})(window.POL);

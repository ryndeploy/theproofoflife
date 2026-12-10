/* 공용 도구: 모든 파일이 window.POL 네임스페이스를 공유한다. */
window.POL = window.POL || {};
(function (P) {
  P.$ = id => document.getElementById(id);
  P.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  P.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 이름 끝 받침 판별 (한글이 아니면 자음으로 끝나는지로 근사)
  P.hasBatchim = function (w) {
    if (!w) return false;
    const c = w.charCodeAt(w.length - 1);
    if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28 !== 0;
    return /[bcdfgjklmnpqrstvxz]$/i.test(w);
  };
  const JOSA = { '아': ['아', '야'], '이': ['이', '가'], '은': ['은', '는'], '을': ['을', '를'], '과': ['과', '와'], '이랑': ['이랑', '랑'], '이야': ['이야', '야'], '이에요': ['이에요', '예요'], '으로': ['으로', '로'] };

  // 단어 뒤에 알맞은 조사를 붙인다: P.j('항생제', '을') → '항생제를'. 숫자로 끝나도 읽는 소리로 판단한다
  P.j = function (w, key) {
    w = String(w); const p = JOSA[key]; if (!p) return w + key;
    const last = w.replace(/\s+$/, '').slice(-1);
    let bat;
    if (/[0-9]/.test(last)) bat = '013678'.includes(last);
    else bat = P.hasBatchim(last);
    if (key === '으로' && bat) { const c = last.charCodeAt(0); if (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 === 8) bat = false; }
    return w + (bat ? p[0] : p[1]);
  };
  // {name}, {name:아}, {name:이} … 를 플레이어 이름과 알맞은 조사로 바꾼다.
  P.fmt = function (t) {
    const n = (P.state && P.state.name) || '';
    return String(t).replace(/\{name(?::([^}]+))?\}/g, (m, j) => {
      if (!j) return n;
      const p = JOSA[j];
      if (!p) return n + j;
      return n + (P.hasBatchim(n) ? p[0] : p[1]);
    });
  };

  // 게임 내 시각(분) → "22:41"
  P.clock = function (min) {
    const m = Math.floor(min) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  };

  // 결정적 난수 (맵 장식이 매번 같게)
  P.hash = function (x, y, s) {
    let h = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  let toastTimer = 0;
  P.toast = function (t) {
    const e = P.$('toast');
    e.textContent = t;
    e.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (e.style.display = 'none'), 2000);
  };

  // 효과음 (사용자 클릭 이후에만 재생 가능)
  let actx = null;
  // test: 설정 화면에서 들어 보기 (게임 중이 아니어도 울린다)
  P.beep = function (kind, test) {
    const o = P.opts || { sound: true, volume: 70 };
    if (!o.sound || !o.volume) return;
    if (!test && (!P.state || !P.state.settings.sound || P.state.settings.saver)) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      const f = { msg: [880, 1175], call: [660, 880], hit: [140, 90], item: [990, 1320] }[kind] || [800, 800];
      o.type = kind === 'hit' ? 'square' : 'sine';
      o.frequency.setValueAtTime(f[0], actx.currentTime);
      o.frequency.setValueAtTime(f[1], actx.currentTime + 0.08);
      g.gain.setValueAtTime(0.0001 + 0.09 * o.volume / 100, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.22);
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 0.24);
    } catch (e) { /* 소리가 막혀 있어도 게임은 계속 */ }
  };
})(window.POL);

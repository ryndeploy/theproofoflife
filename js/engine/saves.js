/* 저장 칸 3개, 내보내기(파일·저장 코드), 불러오기(파일·저장 코드). 화면은 main.js가 그린다. */
(function (P) {
  const SLOT = n => 'proofOfLifeSlot_' + n;
  const PREFIX = 'POL2:';
  const SV = P.saves = { COUNT: 3 };

  SV.meta = s => s ? { name: s.name, chapter: s.chapter || 1, minutes: s.minutes, zone: s.zone || '', savedAt: s.savedAt || 0 } : null;
  SV.label = function (m) {
    if (!m) return '';
    const d = m.savedAt ? new Date(m.savedAt) : null;
    const when = d ? `${d.getMonth() + 1}.${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
    return { title: `${m.name} · CH${String(m.chapter).padStart(2, '0')}`, sub: `${P.clock(m.minutes)} ${m.zone}`.trim(), when };
  };

  SV.readSlot = function (n) {
    try { return P.normalizeSave(JSON.parse(localStorage.getItem(SLOT(n)))); } catch (e) { return null; }
  };
  // 게임 중: 지금 상태를 자동 저장한 뒤 칸에도 복사
  SV.toSlot = function (n) {
    if (!P.state || !P.save()) return false;
    try { localStorage.setItem(SLOT(n), JSON.stringify(P.state)); return true; } catch (e) { return false; }
  };

  // 저장 코드: 한글이 깨지지 않도록 UTF-8로 바꾼 뒤 base64
  SV.encode = function (s) {
    const bytes = new TextEncoder().encode(JSON.stringify(s));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return PREFIX + btoa(bin);
  };
  // 파일 내용이나 붙여 넣은 코드를 상태로. 실패하면 null
  SV.parse = function (text) {
    try {
      const t = String(text || '').trim();
      let o = null;
      if (t.startsWith(PREFIX)) {
        const bin = atob(t.slice(PREFIX.length).replace(/\s+/g, ''));
        const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
        o = JSON.parse(new TextDecoder().decode(bytes));
      } else if (t.startsWith('{')) o = JSON.parse(t);
      return P.normalizeSave(o);
    } catch (e) { return null; }
  };

  SV.fileName = function (s) {
    const d = new Date(), p = x => String(x).padStart(2, '0');
    // 한글 파일 이름이 깨지는 브라우저가 있어 영문·숫자만 쓴다 (이름은 파일 안에 들어 있다)
    return `proof-of-life_ch${p(s.chapter || 1)}_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
  };
  // 파일로 내려받기. 다운로드가 막힌 환경에서는 조용히 실패할 수 있어 저장 코드도 함께 보여 준다
  SV.download = function (s) {
    try {
      const blob = new Blob([JSON.stringify(s, null, 1)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = SV.fileName(s);
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return true;
    } catch (e) { return false; }
  };
  SV.copy = async function (text, ta) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* 클립보드 권한 없음 */ }
    try { ta.focus(); ta.select(); return document.execCommand('copy'); } catch (e) { return false; }
  };
})(window.POL);

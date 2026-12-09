/* 관계 시스템: 신뢰도, 호감도, 관계 상태, 엔딩 판정 */
(function (P) {
  const R = P.relation = {};

  R.change = function (who, d) {
    const r = P.state.rel[who];
    if (!r) return;
    if (d.trust) r.trust = P.clamp(r.trust + d.trust, 0, 100);
    if (d.affection) r.affection = P.clamp(r.affection + d.affection, 0, 100);
  };

  // 시온과의 관계 상태: 수치와 누적 선택(플래그)으로 결정
  R.status = function (who) {
    const s = P.state, r = s.rel[who];
    if (!r) return '';
    if (who !== 'sion') {
      if (r.trust >= 70) return '든든한 동료';
      if (r.trust >= 50) return '믿을 만한 사이';
      if (r.trust >= 35) return '아는 사이';
      return '경계';
    }
    if (s.flags.lovers) return '연인';
    if ((s.flags.conflict_seed || 0) >= 2 && r.trust < 50) return '갈등';
    if (r.trust >= 65 && r.affection >= 60) return '서로 의지함';
    if (r.trust >= 55) return '다시 가까워지는 중';
    if (r.trust < 35) return '멀어짐';
    return '어색한 오랜 친구';
  };

  R.summary = function () {
    const o = {};
    Object.keys(P.state.rel).forEach(k => { o[k] = Object.assign({ status: R.status(k) }, P.state.rel[k]); });
    return o;
  };

  R.pickEnding = function () {
    const r = R.summary();
    return P.endings.find(e => { try { return e.when(r, P.state); } catch (err) { return false; } });
  };
})(window.POL);

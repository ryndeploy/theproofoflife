/* 엔딩 데이터. 최종 챕터에서 P.relation.pickEnding()이 위에서부터 조건을 확인해 첫 번째로 맞는 엔딩을 고른다.
   (1차 묶음에서는 판정 구조만 연결되어 있고, 마지막 챕터는 3차 묶음에서 연결된다.)
   r = 관계 요약 { sion:{trust,affection,status}, seoyun:{...}, ara:{...} }, s = 게임 상태 */
POL.endings = [
  { id: 'unreached', who: 'sion', title: '닿지 않은 손',
    when: (r, s) => !s.alive.sion || s.hp <= 0,
    desc: '조금만 더 빨랐더라면. 휴대폰 화면에는 보내지 못한 메시지가 남아 있다.' },
  { id: 'dawn_together', who: 'sion', title: '함께 맞는 새벽',
    when: (r, s) => s.flags.confessed && r.sion.trust >= 70 && r.sion.affection >= 70 && s.hp > 0 && s.risk < 60,
    desc: '서로의 마음을 인정한 두 사람은 옥상에서 새벽을 맞는다. 헬기 소리가 가까워진다.' },
  { id: 'shelter', who: 'sion', title: '둘이 만든 피난처',
    when: (r, s) => r.sion.trust >= 65 && r.sion.affection >= 55 && Object.values(s.alive).filter(Boolean).length >= 3 && s.flags.ch1_route === 'together',
    desc: '구조를 기다리는 대신, 남은 사람들과 함께 살아갈 곳을 만든다. 그 중심에는 서로가 있다.' },
  { id: 'late_confession', who: 'sion', title: '늦은 고백',
    when: (r, s) => s.flags.confessed && s.risk >= 60,
    desc: '마음을 확인한 밤은 너무 짧았다. 마지막 메시지에는 끝내 "1"이 사라지지 않았다.' },
  { id: 'still_friends', who: 'sion', title: '그래도 친구',
    when: (r, s) => r.sion.trust >= 60 && !s.flags.confessed && (s.flags.hid_feeling || 0) >= 2,
    desc: '살아남았고, 곁에 있다. 다만 하지 못한 말은 이번에도 하지 못했다.' },
  { id: 'apart', who: 'sion', title: '각자의 길',
    when: (r, s) => r.sion.trust < 35 || (s.flags.conflict_seed || 0) >= 3,
    desc: '서운함은 끝내 풀리지 않았다. 두 사람은 서로 다른 방향으로 걸어간다.' },
  { id: 'seoyun_companion', who: 'seoyun', title: '창고의 불빛',
    when: (r, s) => r.seoyun.trust >= 70 && r.sion.trust < 50,
    desc: '서윤과 함께 편의점 창고를 거점으로 버틴다. 든든한 동료가 생겼다.' },
  { id: 'ara_companion', who: 'ara', title: '지하의 약속',
    when: (r, s) => r.ara.trust >= 70 && r.sion.trust < 50,
    desc: '아라와 함께 지하철 선로를 따라 도시를 빠져나간다. 아라는 시온의 이야기를 마저 들려준다.' },
  { id: 'alone', who: null, title: '마지막 수신',
    when: () => true,
    desc: '혼자 남은 밤. 휴대폰이 마지막으로 진동한다.' }
];

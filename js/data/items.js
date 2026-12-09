/* 아이템 데이터. use가 있으면 인벤토리에서 눌러 사용할 수 있다. */
POL.items = {
  card: { name: '사원증', icon: 'ID', desc: '내 사원증. 회사 출입문을 열 수 있다.', key: true },
  water: { name: '생수', icon: '水', desc: '체력 +10', use: { hp: 10 } },
  bandage: { name: '붕대', icon: '+', desc: '체력 +30', use: { hp: 30 } },
  powerbank: { name: '보조배터리', icon: '⚡', desc: '휴대폰 배터리 +40%', use: { battery: 40 } },
  crowbar: { name: '쇠지렛대', icon: '⌐', desc: '내려간 셔터를 비틀어 열 수 있다.', key: true },
  polaroid: { name: '폴라로이드', icon: '▣', desc: '지갑 속 오래된 사진. 시온과 둘이 찍었다.', key: true }
};

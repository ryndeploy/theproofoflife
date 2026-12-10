/* 수색 데이터: 장소(구역)와 수색 지점 종류에 따라 다른 획득 표를 쓴다.
   table: [아이템, 가중치, 최소, 최대], empty: 이미 털려 있을 확률, rolls: 뽑는 횟수,
   time: 수색 시간(초), noise: 소리가 퍼지는 반경(칸) */
POL.LOOT = {
  conv_shelf: { empty: 0.45, rolls: [1, 2], table: [['snack', 4, 1, 2], ['instant', 3, 1, 1], ['bread', 2, 1, 1], ['water', 2, 1, 1], ['drink', 3, 1, 1], ['canned', 1, 1, 1], ['aa', 1, 1, 2]] },
  conv_counter: { empty: 0.3, rolls: [1, 2], table: [['powerbank', 1, 1, 1], ['cable', 2, 1, 1], ['lighter', 2, 1, 1], ['painkiller', 1, 1, 1], ['snack', 2, 1, 1]] },
  mart_shelf: { empty: 0.4, rolls: [1, 2], table: [['canned', 3, 1, 2], ['instant', 3, 1, 2], ['snack', 3, 1, 2], ['bread', 2, 1, 1], ['water', 3, 1, 2], ['drink', 2, 1, 1], ['lighter', 1, 1, 1], ['aa', 1, 1, 2], ['gloves', 1, 1, 1]] },
  mart_fridge: { empty: 0.35, rolls: [1, 2], table: [['drink', 3, 1, 2], ['water', 3, 1, 2], ['bread', 1, 1, 1]] },
  mart_counter: { empty: 0.3, rolls: [1, 1], table: [['powerbank', 1, 1, 1], ['cable', 2, 1, 1], ['backpack', 1, 1, 1], ['papermap', 1, 1, 1]] },
  pharm_shelf: { empty: 0.35, rolls: [1, 2], table: [['bandage', 4, 1, 2], ['antiseptic', 3, 1, 1], ['painkiller', 3, 1, 2], ['mask', 2, 1, 1], ['antibiotics', 1, 1, 1]] },
  pharm_cabinet: { empty: 0.2, rolls: [1, 2], table: [['antibiotics', 3, 1, 1], ['medkit', 1, 1, 1], ['antiseptic', 2, 1, 1], ['painkiller', 2, 1, 1]] },
  hosp_cabinet: { empty: 0.3, rolls: [1, 2], table: [['medkit', 2, 1, 1], ['bandage', 3, 1, 2], ['antiseptic', 3, 1, 1], ['antibiotics', 2, 1, 1], ['painkiller', 2, 1, 1], ['mask', 2, 1, 1]] },
  hosp_bed: { empty: 0.6, rolls: [1, 1], table: [['painkiller', 1, 1, 1], ['bandage', 1, 1, 1], ['drink', 1, 1, 1]] },
  hosp_desk: { empty: 0.4, rolls: [1, 1], table: [['cable', 2, 1, 1], ['powerbank', 1, 1, 1], ['snack', 1, 1, 1]] },
  house_fridge: { empty: 0.35, rolls: [1, 2], table: [['canned', 2, 1, 1], ['bread', 2, 1, 1], ['water', 2, 1, 1], ['drink', 2, 1, 1]] },
  house_cabinet: { empty: 0.35, rolls: [1, 2], table: [['bandage', 1, 1, 1], ['aa', 2, 1, 2], ['lighter', 1, 1, 1], ['screwdriver', 1, 1, 1], ['canned', 1, 1, 1], ['raincoat', 1, 1, 1], ['memo', 1, 1, 1]] },
  house_bed: { empty: 0.6, rolls: [1, 1], table: [['snack', 1, 1, 1], ['painkiller', 1, 1, 1], ['aa', 1, 1, 1]] },
  office_desk: { empty: 0.4, rolls: [1, 2], table: [['aa', 2, 1, 2], ['cable', 3, 1, 1], ['powerbank', 1, 1, 1], ['snack', 2, 1, 1], ['painkiller', 1, 1, 1]] },
  office_locker: { empty: 0.35, rolls: [1, 1], table: [['backpack', 1, 1, 1], ['raincoat', 1, 1, 1], ['powerbank', 1, 1, 1], ['drink', 1, 1, 1], ['gloves', 1, 1, 1]] },
  office_cabinet: { empty: 0.4, rolls: [1, 1], table: [['aa', 2, 1, 2], ['cable', 2, 1, 1], ['painkiller', 1, 1, 1], ['tape', 1, 1, 1], ['memo', 1, 1, 1]] },
  office_boss: { empty: 0.2, rolls: [1, 2], table: [['painkiller', 2, 1, 1], ['drink', 2, 1, 1], ['powerbank', 1, 1, 1], ['snack', 1, 1, 1]] },
  office_meet: { empty: 0.6, rolls: [1, 1], table: [['drink', 2, 1, 2], ['snack', 2, 1, 1], ['water', 1, 1, 1]] },
  office_pantry: { empty: 0.3, rolls: [1, 2], table: [['instant', 2, 1, 1], ['snack', 3, 1, 2], ['coffee', 3, 1, 3], ['drink', 2, 1, 1]] },
  office_supply: { empty: 0.2, rolls: [1, 2], table: [['tape', 2, 1, 1], ['aa', 3, 1, 2], ['cutter', 1, 1, 1], ['gloves', 2, 1, 1], ['mask', 2, 1, 1]] },
  office_wash: { empty: 0.5, rolls: [1, 1], table: [['mask', 1, 1, 1], ['painkiller', 1, 1, 1]] },
  guard_desk: { empty: 0.2, rolls: [1, 2], table: [['flashlight', 1, 1, 1], ['aa', 2, 1, 2], ['cable', 1, 1, 1], ['papermap', 2, 1, 1]] },
  school_desk: { empty: 0.45, rolls: [1, 1], table: [['snack', 2, 1, 1], ['drink', 1, 1, 1], ['aa', 1, 1, 1], ['papermap', 1, 1, 1], ['memo', 1, 1, 1]] },
  school_cabinet: { empty: 0.25, rolls: [1, 2], table: [['bandage', 3, 1, 2], ['antiseptic', 2, 1, 1], ['painkiller', 2, 1, 1], ['mask', 1, 1, 1]] },
  police_desk: { empty: 0.35, rolls: [1, 2], table: [['flashlight', 2, 1, 1], ['aa', 2, 1, 2], ['cable', 1, 1, 1], ['papermap', 1, 1, 1], ['key_house', 1, 1, 1]] },
  police_locker: { empty: 0.35, rolls: [1, 1], table: [['gloves', 2, 1, 1], ['raincoat', 2, 1, 1], ['mask', 1, 1, 1], ['flashlight', 1, 1, 1], ['backpack', 1, 1, 1]] },
  armory: { empty: 0.1, rolls: [1, 2], table: [['medkit', 2, 1, 1], ['flashlight', 2, 1, 1], ['gloves', 1, 1, 1], ['aa', 2, 2, 3], ['hammer', 1, 1, 1]] },
  station_locker: { empty: 0.5, rolls: [1, 1], table: [['backpack', 1, 1, 1], ['drink', 2, 1, 1], ['snack', 2, 1, 1], ['powerbank', 1, 1, 1], ['raincoat', 1, 1, 1]] },
  gas_shelf: { empty: 0.4, rolls: [1, 2], table: [['snack', 3, 1, 2], ['drink', 3, 1, 1], ['lighter', 3, 1, 1], ['canned', 1, 1, 1], ['papermap', 2, 1, 1]] },
  gas_counter: { empty: 0.3, rolls: [1, 1], table: [['aa', 2, 1, 2], ['powerbank', 1, 1, 1], ['cable', 1, 1, 1]] },
  warehouse_crate: { empty: 0.25, rolls: [2, 3], table: [['canned', 3, 1, 2], ['water', 3, 1, 2], ['hammer', 1, 1, 1], ['screwdriver', 2, 1, 1], ['cable', 1, 1, 1], ['aa', 2, 1, 2], ['raincoat', 1, 1, 1], ['fuel', 1, 1, 1]] },
  car_trunk: { empty: 0.5, rolls: [1, 1], table: [['screwdriver', 2, 1, 1], ['hammer', 1, 1, 1], ['fuel', 2, 1, 1], ['water', 1, 1, 1], ['papermap', 1, 1, 1], ['raincoat', 1, 1, 1]] },
  vending: { empty: 0.55, rolls: [1, 1], table: [['drink', 3, 1, 1], ['water', 2, 1, 1], ['snack', 2, 1, 1]] },
  trash: { empty: 0.75, rolls: [1, 1], table: [['snack', 1, 1, 1], ['water', 1, 1, 1], ['memo', 1, 1, 1]] }
};

// 수색 지점 종류: 타일 문자 → 이름, 시간, 소음
POL.CONTAINER = {
  h: { name: '진열대', time: 1.2, noise: 3.5 },
  F: { name: '냉장고', time: 1.0, noise: 3 },
  r: { name: '책상', time: 1.4, noise: 3 },
  m: { name: '수납장', time: 1.6, noise: 3.5 },
  l: { name: '사물함', time: 1.8, noise: 6 },
  x: { name: '상자', time: 2.2, noise: 6 },
  c: { name: '자동차 트렁크', time: 2.0, noise: 6 },
  d: { name: '자동차 트렁크', time: 2.0, noise: 6 },
  y: { name: '침대', time: 1.2, noise: 2.5 },
  v: { name: '자판기', time: 1.0, noise: 4 },
  b: { name: '쓰레기통', time: 1.0, noise: 3 }
};

// 구역 + 지점 종류 → 획득 표 이름
POL.lootTableFor = function (zone, ch) {
  const Z = {
    '편의점 안': { h: 'conv_shelf', r: 'conv_counter' },
    '마트': { h: 'mart_shelf', F: 'mart_fridge', r: 'mart_counter' },
    '약국': { h: 'pharm_shelf', m: 'pharm_cabinet', r: 'pharm_shelf' },
    '병원': { m: 'hosp_cabinet', y: 'hosp_bed', r: 'hosp_desk' },
    '주택': { F: 'house_fridge', m: 'house_cabinet', y: 'house_bed' },
    '아파트': { F: 'house_fridge', m: 'house_cabinet', y: 'house_bed' },
    '회사 로비': { r: 'office_desk', l: 'office_locker' },
    '경비실': { r: 'guard_desk', l: 'police_locker', m: 'office_cabinet' },
    '7층 사무실': { r: 'office_desk', l: 'office_locker', m: 'office_cabinet' },
    '7층 팀장실': { r: 'office_boss', m: 'office_cabinet', l: 'office_locker' },
    '7층 회의실': { r: 'office_meet', m: 'office_cabinet' },
    '7층 탕비실': { m: 'office_pantry', F: 'mart_fridge', r: 'office_meet' },
    '7층 비품실': { m: 'office_supply', x: 'office_supply' },
    '7층 화장실': { m: 'office_wash' },
    '학교': { r: 'school_desk', m: 'school_cabinet', y: 'hosp_bed', l: 'station_locker' },
    '경찰서': { r: 'police_desk', l: 'police_locker' },
    '경찰서 무기고': { l: 'armory' },
    '지하철역 안': { l: 'station_locker', r: 'conv_counter' },
    '주유소': { h: 'gas_shelf', r: 'gas_counter', F: 'mart_fridge' },
    '창고': { x: 'warehouse_crate', l: 'police_locker' }
  };
  if (Z[zone] && Z[zone][ch]) return Z[zone][ch];
  if (ch === 'c' || ch === 'd') return 'car_trunk';
  if (ch === 'v') return 'vending';
  if (ch === 'b') return 'trash';
  return null;
};

// 구겨진 쪽지 내용 (읽으면 메모와 지도에 반영)
POL.MEMOS = [
  { text: '"경찰서 무기고 카드는 2층 당직실 책상에. 1층 뒤쪽 책상에 복사본 있음" — 누군가의 쪽지', marker: 'police' },
  { text: '"창고 판자 뒤에 물 상자 많음. 망치 필요" — 누군가의 쪽지', marker: 'warehouse' },
  { text: '"병원 응급실 콘센트 살아 있음. 케이블 챙길 것" — 누군가의 쪽지', marker: 'hospital' },
  { text: '"약국 뒷문 자물쇠 허술함. 드라이버로 열림" — 누군가의 쪽지', marker: 'pharmacy' }
];

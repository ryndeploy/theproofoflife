/* 아이템 데이터.
   cat: food 식량 / water 식수 / med 의료품 / tool 도구 / elec 전자기기 / gear 생존 장비 / misc 기타
   w: 무게(kg), use: 사용 효과, key: 열쇠류(버릴 수 없음), gear: 가지고만 있어도 효과, junk: 쓸모없는 가짜 물건 */
POL.ITEM_CATS = { food: '식량', water: '식수', med: '의료품', tool: '도구', elec: '전자기기', gear: '생존 장비', misc: '기타' };
POL.items = {
  canned: { name: '통조림', cat: 'food', w: 0.4, desc: '허기 -35', use: { hunger: -35 } },
  instant: { name: '컵라면', cat: 'food', w: 0.25, desc: '허기 -25 · 갈증 +8', use: { hunger: -25, thirst: 8 } },
  snack: { name: '과자', cat: 'food', w: 0.1, desc: '허기 -10', use: { hunger: -10 } },
  bread: { name: '빵', cat: 'food', w: 0.2, desc: '허기 -18', use: { hunger: -18 } },
  water: { name: '생수', cat: 'water', w: 0.5, desc: '갈증 -35', use: { thirst: -35 } },
  drink: { name: '음료수', cat: 'water', w: 0.35, desc: '갈증 -20 · 허기 -4', use: { thirst: -20, hunger: -4 } },
  bandage: { name: '붕대', cat: 'med', w: 0.1, desc: '출혈 멈춤 · 체력 +8', use: { bleed: false, hp: 8 } },
  antiseptic: { name: '소독약', cat: 'med', w: 0.2, desc: '감염 -20', use: { infection: -20 } },
  painkiller: { name: '진통제', cat: 'med', w: 0.05, desc: '체력 +15', use: { hp: 15 } },
  medkit: { name: '응급키트', cat: 'med', w: 0.8, desc: '체력 +45 · 출혈 멈춤 · 감염 -10', use: { hp: 45, bleed: false, infection: -10 } },
  antibiotics: { name: '항생제', cat: 'med', w: 0.05, desc: '감염 -40 · 한 시간 동안 감염 진행 멈춤', use: { infection: -40, abx: 60 } },
  flashlight: { name: '손전등', cat: 'tool', w: 0.3, desc: '휴대폰 배터리 없이 앞을 비춘다. 건전지로 충전.', key: true },
  lighter: { name: '라이터', cat: 'tool', w: 0.05, desc: '불빛이 필요한 어두운 곳에서 쓴다.' },
  screwdriver: { name: '드라이버', cat: 'tool', w: 0.15, desc: '간단한 잠금장치를 풀 수 있다.' },
  hammer: { name: '망치', cat: 'tool', w: 0.7, desc: '판자 바리케이드를 부수거나 거점을 보강한다.' },
  crowbar: { name: '쇠지렛대', cat: 'tool', w: 0.9, desc: '내려간 셔터를 비틀어 열 수 있다.' },
  powerbank: { name: '보조배터리', cat: 'elec', w: 0.25, desc: '휴대폰을 천천히 40% 충전한다.', use: { charge: 40 } },
  cable: { name: '충전 케이블', cat: 'elec', w: 0.05, desc: '전기가 들어오는 콘센트에서 휴대폰을 충전한다.' },
  aa: { name: '건전지', cat: 'elec', w: 0.05, desc: '손전등 +50%', use: { flash: 50 } },
  backpack: { name: '가방', cat: 'gear', w: 0.6, desc: '가지고 있으면 소지 한도 +6kg', gear: true, key: true },
  gloves: { name: '장갑', cat: 'gear', w: 0.1, desc: '가지고 있으면 물렸을 때 감염과 출혈 위험이 줄어든다.', gear: true },
  mask: { name: '마스크', cat: 'gear', w: 0.05, desc: '가지고 있으면 감염 진행이 느려진다.', gear: true },
  raincoat: { name: '방수복', cat: 'gear', w: 0.4, desc: '가지고 있으면 출혈 위험이 줄어든다.', gear: true },
  card: { name: '사원증', cat: 'misc', w: 0.02, desc: '내 사원증. 회사 출입문을 연다.', key: true },
  police_card: { name: '경찰서 출입 카드', cat: 'misc', w: 0.02, desc: '경찰서 무기고 문을 연다.', key: true },
  key_house: { name: '집 열쇠', cat: 'misc', w: 0.02, desc: '어느 집 현관 열쇠. 골목 주택과 아파트 1층 세대가 열린다.', key: true },
  papermap: { name: '종이 지도', cat: 'misc', w: 0.1, desc: '휴대폰 없이 지도를 본다 (M).', key: true },
  memo: { name: '구겨진 쪽지', cat: 'misc', w: 0.01, desc: '누군가 남긴 쪽지. 읽으면 메모 앱에 기록된다.', use: { read: true } },
  fuel: { name: '연료통', cat: 'misc', w: 1.5, desc: '쓸 데는 없지만 거래 가치가 높다.' },
  polaroid: { name: '폴라로이드', cat: 'misc', w: 0.01, desc: '지갑 속 오래된 사진. 시온과 둘이 찍었다.', key: true },
  junk_can: { name: '빈 깡통', cat: 'misc', w: 0.1, desc: '속이 빈 통조림이었다.', junk: true },
  junk_bank: { name: '고장 난 보조배터리', cat: 'misc', w: 0.25, desc: '불이 들어오지 않는다.', junk: true }
};

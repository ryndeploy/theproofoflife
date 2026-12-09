/* 커뮤니티 앱 데이터: 거래 상대, 정보 게시글, 뉴스, 구조 요청.
   honesty: 정직할 확률의 바탕값 (0~1). 실제 결과는 플레이어 평판과 상대와의 신뢰가 더해져 정해진다. */
POL.TRADERS = {
  t_neighbor: { handle: '동네주민_04', number: '010-7712-3094', honesty: 0.92, color: '#5a8f6e', likes: ['water', 'canned', 'bandage'], has: ['powerbank', 'cable', 'aa', 'bread'] },
  t_clerk: { handle: '편돌이', number: '010-2281-5530', honesty: 0.8, color: '#4f7cc9', likes: ['painkiller', 'antiseptic', 'cable'], has: ['snack', 'instant', 'drink', 'lighter'] },
  t_pharm: { handle: '약사아님', number: '010-9045-1187', honesty: 0.6, color: '#3aa5a5', likes: ['canned', 'water', 'fuel'], has: ['antibiotics', 'antiseptic', 'bandage', 'mask'] },
  t_bear: { handle: '강북곰', number: '010-3326-7741', honesty: 0.35, color: '#8a6a4a', likes: ['powerbank', 'medkit', 'fuel'], has: ['canned', 'water', 'hammer', 'backpack'] },
  t_anon: { handle: '익명3921', number: '010-6603-2919', honesty: 0.15, color: '#6b6b7a', likes: ['powerbank', 'antibiotics', 'medkit'], has: ['medkit', 'powerbank', 'flashlight'] },
  t_king: { handle: '생존왕', number: '010-8150-4462', honesty: 0.5, color: '#b0702f', likes: ['fuel', 'hammer', 'canned'], has: ['papermap', 'gloves', 'raincoat', 'screwdriver'] },
  t_student: { handle: '학교지킴이', number: '010-4471-2208', honesty: 1, color: '#c9a640', likes: ['water', 'snack'], has: ['medkit', 'mask', 'antiseptic'], hidden: true }
};

// 처음부터 올라와 있는 거래글
POL.SEED_LISTINGS = [
  { by: 't_neighbor', give: ['powerbank', 1], want: ['water', 2], place: 'alley_back', mins: 50 },
  { by: 't_clerk', give: ['instant', 2], want: ['painkiller', 1], place: 'plaza', mins: 40 },
  { by: 't_anon', give: ['medkit', 1], want: ['powerbank', 1], place: 'parking', mins: 45 },
  { by: 't_pharm', give: ['antibiotics', 1], want: ['canned', 2], place: 'pharmacy', mins: 60 }
];

// 정보 게시글: at(게임 시각, 분)이 되면 올라온다. 글을 열면 reveal 장소가 지도에 표시된다.
POL.POSTS = [
  { id: 'p_pharm', at: 22 * 60 + 40, by: '익명', title: '약국 아직 안 털린 듯', body: '큰길 동쪽 약국요. 문에 자물쇠 걸려 있는데 허술함. 드라이버 같은 거 있으면 열릴 듯?', reveal: 'pharmacy', comments: 7 },
  { id: 'p_police', at: 22 * 60 + 52, by: '야간근무', title: '경찰서 1층 불 켜져 있어요', body: '발전기 돌아가는 소리 남. 콘센트 살아 있으면 폰 충전 가능할지도. 안에 몇 마리 있음 조심.', reveal: 'police', comments: 12 },
  { id: 'p_mart', at: 23 * 60 + 5, by: '카더라', title: '마트 냉장고 쪽은 남아 있대요', body: '남쪽 큰길 마트. 입구 쪽은 다 털렸는데 안쪽 냉장고랑 계산대는 아직이라고 들음.', reveal: 'mart', comments: 4 },
  { id: 'p_gas', at: 23 * 60 + 18, by: '경고', title: '주유소 매점 들어가지 마세요', body: '안에 숨어 있다가 튀어나옴. 차 트렁크 털 거면 바깥쪽만.', reveal: 'gas', comments: 9 },
  { id: 'p_hosp', at: 23 * 60 + 35, by: '간호학과', title: '병원 응급실 발전기 소리 남', body: '응급실 안쪽 콘센트 살아 있을 거예요. 약품 수납장도 확인해 보세요.', reveal: 'hospital', comments: 15 },
  { id: 'p_ware', at: 23 * 60 + 50, by: '택배기사', title: '창고에 생수 박스 있음', body: '주유소 아래 물류창고. 입구를 판자로 막아 놔서 망치 있어야 들어감.', reveal: 'warehouse', comments: 6 },
  { id: 'p_apt', at: 0 * 60 + 10 + 1440, by: '101동주민', title: '아파트 1층 빈집 있어요', body: '101호는 열쇠 있어야 하고 옆집은 판자로 막아 놨어요. 저는 이미 떠났습니다.', reveal: 'apartment', comments: 3 }
];

// 뉴스: at에 올라오고, effect가 있으면 월드에 실제로 반영된다.
POL.NEWS = [
  { at: 22 * 60 + 38, title: '[긴급] 서울 전역 원인 불명 폭력 사태', body: '정부는 외출 자제를 권고했습니다. 물린 상처가 있는 사람과의 접촉을 피하십시오.' },
  { at: 22 * 60 + 55, title: '통신 혼잡… 긴급 통신망 운영', body: '일부 지역에서 문자와 통화가 지연됩니다. 배터리를 아껴 쓰십시오.' },
  { at: 23 * 60 + 10, title: '[속보] 남쪽 큰길 군 통제 시작', body: '학교 앞 사거리와 마트 앞 구간의 통행이 금지됩니다. 우회하십시오.', effect: { flag: 'road_closed', v: true, marker: 'road_closed' } },
  { at: 23 * 60 + 40, title: '구조 헬기, 고층 건물 옥상 우선 확인', body: '헬기 착륙장이 있는 건물 옥상에서 구조 신호를 보내십시오.' },
  { at: 0 * 60 + 5 + 1440, title: '약국·병원 약품 사재기 주의', body: '항생제와 소독약을 노린 약탈이 늘고 있습니다.' },
  { at: 0 * 60 + 40 + 1440, title: '남쪽 큰길 통제 해제', body: '군 병력이 철수했습니다. 해당 구간은 여전히 위험합니다.', effect: { flag: 'road_closed', v: false, unmarker: 'road_closed' } }
];

// 구조 요청 (모르는 번호에서 온다)
POL.RESCUES = [
  { id: 'r_school', at: 23 * 60 + 25, number: '010-4471-2208', place: 'school_nurse', x: 16, y: 51, limit: 30,
    msgs: ['살려주세요', '학교 보건실에 갇혀 있어요 문 밖에 그것들이 있어요', '누구라도 좋아요 제발'],
    thanks: ['진짜 와 주셨네요… 고맙습니다.', '이거 가져가세요. 보건실에서 챙긴 거예요. 저는 커뮤니티에서 학교지킴이로 활동할게요.'],
    reward: [['medkit', 1], ['mask', 1]], trader: 't_student' }
];

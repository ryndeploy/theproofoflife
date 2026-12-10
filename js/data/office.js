/* 회사 데이터: (주)해온물산 7층 영업2팀 사무실, 1층 경비실, 동료들.
   7층은 같은 격자의 아래쪽(y 64~81)에 따로 그려 둔다. 바깥 지도와는 이어지지 않고, 비상계단으로만 오간다.
   7층 전용 타일: q 카펫  n 창문 벽  a 구급함  < 내려가는 계단  > 올라가는 계단(방화 셔터)  ! 회의실 문  # 빈 곳 */
(function (P) {
  P.COMPANY = { name: '(주)해온물산', team: '영업2팀', floor: '7층', app: '도란톡' };

  const g = P.map.grid, MW = P.map.W;
  const OX = 0, OY = 64, OW = 34, OH = 18;
  P.map.outH = 64;
  for (let y = OY; y < OY + OH; y++) g[y] = new Array(MW).fill('#');
  P.map.H = g.length;
  const R = (x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[OY + j][OX + i] = ch; };
  const S = (x, y, ch) => R(x, y, 1, 1, ch);
  const at = (x, y) => ({ x: OX + x, y: OY + y }); // 7층 안쪽 좌표 → 월드 좌표

  // 벽과 바닥
  R(0, 0, OW, OH, 'w');
  R(1, 1, 7, 5, 'j');    // 팀장실 (나무 바닥)
  R(1, 7, 7, 6, 'q');    // 회의실
  R(9, 1, 16, 13, 'q');  // 사무실
  R(26, 1, 7, 4, 'k');   // 탕비실
  R(26, 6, 7, 4, 'k');   // 비품실
  R(26, 11, 7, 2, 'k');  // 화장실
  R(1, 14, 32, 3, 'k');  // 복도
  R(1, 0, 7, 1, 'n'); R(9, 0, 16, 1, 'n'); R(26, 0, 7, 1, 'n'); // 창문
  S(8, 3, 'j'); S(8, 10, '!'); S(25, 2, 'k'); S(25, 8, 'k'); S(25, 12, 'k'); // 문
  // 팀장실
  R(3, 2, 3, 1, 'r'); S(1, 1, 'm'); S(7, 1, 'm'); S(1, 5, 'T'); S(7, 5, 'l');
  // 회의실
  R(3, 9, 4, 2, 'r'); S(1, 7, 'm'); S(7, 12, 'T');
  // 사무실 책상 네 덩어리, 사물함, 복합기, 화분
  R(10, 3, 4, 2, 'r'); R(16, 3, 4, 2, 'r'); R(10, 8, 4, 2, 'r'); R(16, 8, 4, 2, 'r');
  R(22, 5, 1, 4, 'l'); S(22, 1, 'm'); S(23, 1, 'm'); S(9, 1, 'T'); S(24, 1, 'T'); S(24, 12, 'T'); S(9, 12, 'O');
  // 탕비실
  S(26, 1, 'm'); S(27, 1, 'm'); S(30, 1, 'v'); S(32, 1, 'F'); R(28, 3, 2, 1, 'r');
  // 비품실
  S(26, 6, 'm'); S(27, 6, 'm'); S(28, 6, 'm'); S(32, 6, 'x'); R(31, 8, 2, 2, 'x');
  // 화장실
  S(31, 11, 'm'); S(32, 11, 'm');
  // 복도: 엘리베이터, 구급함, 정수기, 계단
  R(12, 16, 2, 1, 'e'); S(20, 16, 'a'); S(24, 16, 'v'); S(1, 14, 'T'); S(1, 16, 'T');
  S(32, 15, '<'); S(32, 14, '>');

  // ── 1층 로비 경비실 (바깥 지도의 회사 건물 안)
  const G = P.map.grid;
  const gS = (x, y, ch) => { G[y][x] = ch; };
  for (let x = 46; x <= 49; x++) gS(x, 6, 'w');
  for (let y = 3; y <= 5; y++) gS(49, y, 'w');
  for (let y = 3; y <= 5; y++) for (let x = 46; x <= 48; x++) gS(x, y, 'k');
  gS(47, 6, 'k');
  gS(46, 3, 'm'); gS(47, 3, 'r'); gS(48, 3, 'l');

  P.map.start = { x: at(11.5, 10.6).x, y: at(11.5, 10.6).y };
  P.officeArea = { x0: OX, y0: OY, x1: OX + OW, y1: OY + OH };
  P.outArea = { x0: 0, y0: 0, x1: MW, y1: 64 };
  P.inOffice = (x, y) => y >= OY;
  P.areaAt = (x, y) => (P.inOffice(x, y) ? P.officeArea : P.outArea);
  // 지도 앱에서 보일 위치 (7층에 있으면 회사 건물 위치)
  P.mapPos = (x, y) => (P.inOffice(x, y) ? { x: 53, y: 9 } : { x, y });

  P.SOLID.add('#'); P.SOLID.add('n'); P.SOLID.add('a');
  const baseDoor = P.doorFlag;
  P.doorFlag = (c, x, y) => (c === '!' ? 'meeting_open' : baseDoor(c, x, y));

  // 구역
  const baseZone = P.zoneAt;
  P.zoneAt = function (x, y) {
    if (y < OY) {
      if (x >= 46 && x < 49 && y >= 3 && y < 6) return '경비실';
      return baseZone(x, y);
    }
    const lx = x - OX, ly = y - OY;
    if (ly >= 14) return '7층 복도';
    if (lx < 8.5 && ly < 6) return '7층 팀장실';
    if (lx < 8.5) return '7층 회의실';
    if (lx >= 25.5 && ly < 5) return '7층 탕비실';
    if (lx >= 25.5 && ly < 10) return '7층 비품실';
    if (lx >= 25.5) return '7층 화장실';
    return '7층 사무실';
  };
  Object.assign(P.POWERED, { '7층 사무실': '비상 전원', '7층 탕비실': '비상 전원', '경비실': '비상 발전기' });

  // 챙길 것 (7층을 떠나기 전 체크리스트)
  P.CHECKLIST = [
    { label: '사원증', ids: ['card'], hint: '내 자리 책상' },
    { label: '손전등', ids: ['flashlight'], hint: '비품실' },
    { label: '물', ids: ['water', 'drink'], hint: '탕비실 냉장고' },
    { label: '먹을 것', ids: ['instant', 'snack', 'bread', 'canned'], hint: '탕비실 찬장' },
    { label: '충전할 것', ids: ['powerbank', 'cable'], hint: '책상 서랍' },
    { label: '응급용품', ids: ['bandage', 'antiseptic'], hint: '복도 구급함' }
  ];

  // 7층 고정 수색 지점 (items: 한 번에 여러 개)
  const sp = (id, lx, ly, items, text) => ({ id, x: OX + lx, y: OY + ly, items, text, glint: true });
  P.spots.push(
    sp('o_mydesk', 11, 9, [['card', 1], ['cable', 1]], '내 자리. 모니터 옆에 사원증과 충전 케이블이 그대로 있다. 주간 보고 파일은 아직 저장도 안 했다.'),
    sp('o_parkdesk', 12, 9, [['powerbank', 1]], '박 대리 자리 서랍에 보조배터리가 있다. "급하면 써" 라고 쓴 포스트잇이 붙어 있다.'),
    sp('o_fridge', 32, 1, [['water', 2]], '탕비실 냉장고. 생수 두 병을 챙겼다.'),
    sp('o_cupboard', 27, 1, [['instant', 2], ['snack', 1]], '찬장에 컵라면과 과자가 남아 있다.'),
    sp('o_coffee', 30, 1, [['coffee', 3]], '커피 머신 옆 커피믹스를 한 줌 주머니에 넣었다.'),
    sp('o_tape', 26, 6, [['tape', 1]], '비품실 선반에서 박스테이프를 챙겼다.'),
    sp('o_flash', 27, 6, [['flashlight', 1], ['aa', 2]], '비상용 손전등과 건전지. 정전 대비용이라던 게 진짜 쓰일 줄은 몰랐다.'),
    sp('o_cutter', 28, 6, [['cutter', 1]], '서랍에서 커터칼을 챙겼다. 날이 약해 무기로는 못 쓴다.'),
    sp('o_firstaid', 20, 16, [['bandage', 2], ['antiseptic', 1]], '복도 구급함. 붕대 두 개와 소독약이 있다.'),
    { id: 'seccard', x: 47, y: 3, items: [['sec_card', 1]], text: '경비실 책상 둘째 서랍. 보안 마스터 카드가 있다. 계단실과 옥상 문까지 열리는 카드다.', glint: true }
  );

  // 7층·로비 감염자 (kind를 정해 둔다)
  P.zombieSpawns.push(
    { x: OX + 5.5, y: OY + 15.5, r: 2.5, kind: 'office' },
    { x: 51, y: 8.5, r: 2.2, kind: 'guard' },
    { x: 53, y: 12.6, r: 1.8, kind: 'office' }
  );

  // 7층 조명: 비상등과 탕비실 TV
  P.LIGHTS = [
    { x: at(13.5, 5.5).x, y: at(13.5, 5.5).y, r: 3.4, a: 0.62 },
    { x: at(18.5, 5.5).x, y: at(18.5, 5.5).y, r: 3.4, a: 0.55, flicker: 1 },
    { x: at(13.5, 11).x, y: at(13.5, 11).y, r: 3.2, a: 0.6 },
    { x: at(18.5, 11).x, y: at(18.5, 11).y, r: 3, a: 0.5 },
    { x: at(4.5, 3).x, y: at(4.5, 3).y, r: 2.6, a: 0.45 },
    { x: at(29, 2.5).x, y: at(29, 2.5).y, r: 2.8, a: 0.55, flicker: 2 },
    { x: at(29, 8).x, y: at(29, 8).y, r: 2.4, a: 0.4 },
    { x: at(31.5, 15).x, y: at(31.5, 15).y, r: 2.2, a: 0.6 },
    { x: at(16, 15.5).x, y: at(16, 15.5).y, r: 3, a: 0.4, flicker: 3 },
    { x: at(5, 15.5).x, y: at(5, 15.5).y, r: 2.6, a: 0.35 },
    { x: 47.5, y: 4.5, r: 2, a: 0.5 }
  ];

  /* ── 동료 NPC ──
     pos(s): 지금 서 있는 곳 (없으면 null)
     talk(s): 대화. lines(대사), choices[{ text, if(s), take:[id,n], give:[id,n], flags, note, reply }] */
  const has = (id, n) => P.inv.has(id, n);
  P.COWORKERS = {
    yoon: {
      name: '윤하은', title: '사원',
      sprite: { skin: '#eec7a8', hair: '#3a2a22', shirt: '#e9e4dc', shirt2: '#c9c2b8', pants: '#3a3f4a', accent: '#c96a7a', hairStyle: 'long', outfit: 'office', blush: true },
      pos(s) {
        if (!s.flags.left_office) return { x: OX + 26.7, y: OY + 4.4 }; // 탕비실 구석 (냉장고·찬장 앞을 막지 않게)
        if (s.flags.yoon_with) return { x: 52.2, y: 4.9 };
        return null;
      },
      talk(s) {
        if (s.flags.left_office) return { lines: ['하은: "선배, 조심하세요. 저는 박 대리님이랑 데스크 뒤에 숨어 있을게요."', '"밖에 나가면… 꼭 연락 주세요."'] };
        if (s.flags.yoon_with) return { lines: ['하은: "계단 내려가실 때 말씀만 하세요. 바로 따라갈게요."'] };
        if (s.flags.yoon_stay) return { lines: ['하은: "문 잠그고 있을게요. 선배… 꼭 연락 주세요."'] };
        return {
          lines: s.flags.yoon_met ? ['하은: "선배… 저 어떻게 해요?"'] : ['하은: "서, 선배…? 진짜 선배 맞죠?"', '"아까 복도에서 누가… 사람을 물었어요. 무서워서 여기 숨어 있었어요."'],
          first: { yoon_met: true },
          choices: [
            { text: '같이 가자. 혼자 있는 것보다 나아.', flags: { yoon_with: true }, reply: ['하은: "네…! 선배 뒤에 꼭 붙어 있을게요."'] },
            { text: '여기 문 잠그고 숨어 있어. 구조 소식 들리면 연락할게.', flags: { yoon_stay: true }, reply: ['하은: "…네. 꼭 연락 주세요. 꼭이요."'] },
            { text: '과자라도 먹어. 손 떨리잖아.', if: () => has('snack') && !s.flags.yoon_snack, take: ['snack', 1], flags: { yoon_snack: true }, reply: ['하은: "…감사해요. 조금 진정됐어요."'] }
          ]
        };
      }
    },
    park: {
      name: '박정우', title: '대리',
      sprite: { skin: '#e0b894', hair: '#1f1b1a', shirt: '#b9c6d6', shirt2: '#9aa8ba', pants: '#33363e', accent: '#7a3a3a', hairStyle: 'short', outfit: 'office', tie: true },
      pos(s) {
        if (!s.flags.left_office) return { x: OX + 28.5, y: OY + 15.3 };
        if (s.flags.park_with) return { x: 53.8, y: 4.9 };
        return null;
      },
      talk(s) {
        if (s.flags.left_office) return { lines: ['박 대리: "여긴 우리가 지킬게. 너는 네 할 일 해."', '"아, 그리고… 고마웠다."'] };
        if (s.flags.park_with) return { lines: ['박 대리: "계단 앞에서 불러. 부축 좀 부탁할게."'] };
        if (s.flags.park_stay) return { lines: ['박 대리: "화장실 문 잠그고 버틸게. 연락해."'] };
        if (s.flags.park_left) return { lines: ['박 대리: "…가라니까. 뒤돌아보지 말고."'] };
        if (s.flags.park_healed) return {
          lines: ['박 대리: "붕대 덕분에 이제 좀 걸을 만하다."', '"어떻게 할래?"'],
          choices: [
            { text: '같이 내려가요. 부축할게요.', flags: { park_with: true }, reply: ['박 대리: "고맙다. 계단 앞에서 불러."'] },
            { text: '여기서 문 잠그고 기다리세요. 구조대 오면 알릴게요.', flags: { park_stay: true }, reply: ['박 대리: "그래. 화장실 문 잠그고 버틸게."'] }
          ]
        };
        return {
          lines: s.flags.park_met ? ['박 대리: "의무함은 복도 가운데쯤에 있을 거야…"'] : ['박 대리: "{name} 씨…! 살아 있었네."', '"계단에서 구르다가 다리를 접질렸어. 피도 좀 나고."'],
          first: { park_met: true },
          choices: [
            { text: '붕대 감아 드릴게요.', if: () => has('bandage'), take: ['bandage', 1], flags: { park_healed: true }, reply: ['박 대리: "…훨씬 낫다. 이제 걸을 수는 있겠어."', '(한 번 더 말을 걸면 어떻게 할지 정할 수 있다)'] },
            { text: '붕대 찾아올게요. 조금만 버티세요.', if: () => !has('bandage'), flags: { park_wait: true }, reply: ['박 대리: "구급함이 복도 가운데쯤 있을 거야. 조심해."'] },
            { text: '먼저 갈게요. …미안해요.', flags: { park_left: true }, reply: ['박 대리: "…그래. 가. 나 때문에 늦으면 안 되지."'] }
          ]
        };
      }
    }
  };

  // 회의실 문 너머의 김 팀장 (문은 끝까지 열리지 않는다)
  P.bossTalk = function (s) {
    if (s.flags.boss_talked) return { lines: ['김 팀장: "아직 안 갔어? …빨리 가."'] };
    return {
      lines: ['(회의실 문 너머로 김 팀장 목소리가 들린다)', '김 팀장: "누구야. …{name} 씨?"', '"문 못 열어. 밖에 뭐가 돌아다니는지 봤잖아."'],
      choices: [
        { text: '팀장님, 같이 나가요. 여기 있으면 고립돼요.', flags: { boss_talked: true, boss_hint: true }, note: '김 팀장: 밤에는 경비실 책상 서랍의 보안 마스터 카드가 있어야 계단실·옥상 문이 열린다.',
          reply: ['김 팀장: "난 여기서 구조 기다릴 거야. 너도 괜히 나가지 마."', '"…정 나갈 거면, 1층 경비실 책상 서랍에 마스터 카드 있어. 밤엔 그게 있어야 계단실이 열려."'] },
        { text: '물이라도 문 앞에 두고 갈게요.', if: () => has('water'), take: ['water', 1], flags: { boss_talked: true, boss_hint: true, boss_water: true }, note: '김 팀장: 경비실 보안 마스터 카드면 옥상까지 다 열린다.',
          reply: ['김 팀장: "……고맙다."', '문틈으로 쪽지가 밀려 나온다. "경비실 마스터 카드. 옥상까지 다 열린다."'] },
        { text: '알겠어요. 문 꼭 잠그고 계세요.', flags: { boss_talked: true }, reply: ['김 팀장: "그래. …너도 살아."'] }
      ]
    };
  };
})(window.POL);

/* CHAPTER 01 · 끊긴 신호
   스토리 데이터만 담는다. 엔진(js/engine/story.js)이 읽어서 실행한다.
   - history: 게임 시작 전부터 있던 대화 기록
   - nodes: 대화 묶음. lines를 보낸 뒤 choices를 보여 준다.
       choice: text(선택지), send(실제로 보낼 말, 없으면 text), silent(읽고 답하지 않음),
               rel{인물:{trust,affection}}, flags{키:값}, inc{키:증가량}, then[액션], next(다음 노드)
   - events: when(s)이 참이 되면 actions를 한 번 실행한다.
   텍스트 안의 {name}, {name:아}, {name:이} 등은 플레이어 이름과 조사로 바뀐다. */
POL.chapters = POL.chapters || {};
const P_has = (s, id) => s.inv.some(e => e.id === id);
POL.chapters[1] = {
  id: 1,
  title: '끊긴 신호',
  intro: ['22:38. 퇴근길.', '집까지 세 블록 남은 골목에서, 휴대폰이 동시에 울리기 시작했다.', '사람들이 비명을 지르며 큰길 쪽에서 달려왔다.'],

  history: {
    alert: [],
    sion: [
      { div: '2024년 11월 3일 일요일' },
      { from: 'sion', text: '이번 주 경기 보러 올 거지?', time: '19:02' },
      { from: 'me', text: '미안 이번 주도 야근이라 ㅠ\n다음엔 꼭 갈게', time: '23:48', read: true },
      { from: 'sion', text: '응.', time: '23:49' },
      { div: '2025년 3월 9일 일요일' },
      { from: 'sion', text: '복학 신청했다.', time: '14:20' },
      { from: 'sion', text: '너는 요즘 뭐 하고 사냐', time: '14:21' },
      { div: '오늘' }
    ],
    seoyun: [
      { div: '12월 2일 화요일' },
      { from: 'seoyun', text: '{name} 씨 우산 두고 가셨어요 ㅋㅋ\n카운터 밑에 둘게요', time: '21:14' },
      { from: 'me', text: '앗 감사해요! 내일 찾으러 갈게요', time: '21:30', read: true },
      { div: '오늘' }
    ],
    group: []
  },

  nodes: {
    /* ───── 시온: 첫 연락 ───── */
    sion_1: {
      thread: 'sion',
      lines: [{ from: 'sion', text: '{name:아}' }, { from: 'sion', text: '살아 있으면 답장해.' }],
      choices: [
        { text: '살아 있어. 너는? 괜찮아?', rel: { sion: { trust: 6, affection: 3 } }, flags: { sion_first: 'warm', sion_replied: true }, next: 'sion_2' },
        { text: '…갑자기 무슨 일이야. 2년 만에.', rel: { sion: { trust: 2, affection: -1 } }, flags: { sion_first: 'cold', sion_replied: true }, next: 'sion_2b' },
        { text: '(읽고 답하지 않는다)', silent: true, rel: { sion: { trust: -4, affection: -2 } }, flags: { sion_first: 'ignore' }, then: [{ type: 'call', id: 'call_sion_1', wait: 6000 }] }
      ]
    },
    sion_2: {
      thread: 'sion',
      lines: [{ from: 'sion', text: '난 학교 체육관. 아직은 괜찮아.' }, { from: 'sion', text: '너 어디야. 회사?' }],
      choices: [
        { text: '퇴근하다가 집 앞 골목에 갇혔어.', rel: { sion: { trust: 3 } }, next: 'sion_3' },
        { text: '괜찮아. 혼자 어떻게든 해 볼게.', rel: { sion: { trust: -2, affection: 1 } }, inc: { hid_feeling: 1 }, next: 'sion_3h' }
      ]
    },
    sion_2b: {
      thread: 'sion',
      lines: [{ from: 'sion', text: '2년 만인 거 알아.' }, { from: 'sion', text: '따지는 건 나중에 해. 지금 어디야.' }],
      choices: [
        { text: '퇴근하다가 집 앞 골목에 갇혔어.', rel: { sion: { trust: 3 } }, next: 'sion_3' },
        { text: '괜찮아. 혼자 어떻게든 해 볼게.', rel: { sion: { trust: -2, affection: 1 } }, inc: { hid_feeling: 1 }, next: 'sion_3h' }
      ]
    },
    sion_3h: {
      thread: 'sion',
      lines: [{ from: 'sion', text: '어떻게든은 무슨.' }, { from: 'sion', text: '너 겁나면 말 길어지는 거 알아. 지금 짧잖아.' }],
      goto: 'sion_3'
    },
    sion_3: {
      thread: 'sion',
      lines: [
        { from: 'sion', text: '골목에서 큰길로 나가지 마. 큰길은 이미 끝났어.' },
        { from: 'sion', text: '편의점 쪽은 뒷길로 돌아. 정문은 다 막혔을 거야.' },
        { from: 'sion', text: '나도 그쪽으로 가 볼게. 시간 좀 걸려.' }
      ],
      choices: [
        { text: '오지 마. 너까지 위험해져.', rel: { sion: { trust: 1, affection: 2 } }, flags: { told_dont_come: true },
          then: [{ type: 'msg', thread: 'sion', from: 'sion', text: '그런 말 할 거면 처음부터 연락 안 했어.' }] },
        { text: '…기다릴게.', rel: { sion: { trust: 2, affection: 4 } }, flags: { will_wait: true },
          then: [{ type: 'msg', thread: 'sion', from: 'sion', text: '응. 폰 꺼지지 않게 해.' }] },
        { text: '왜 이제 와서 신경 써?', rel: { sion: { trust: -3, affection: 1 } }, inc: { conflict_seed: 1 },
          then: [{ type: 'msg', thread: 'sion', from: 'sion', text: '……' }, { type: 'msg', thread: 'sion', from: 'sion', text: '살아서 물어봐. 그럼 대답해 줄게.' }] }
      ],
      after: [
        { type: 'note', text: '시온: 큰길은 위험. 편의점은 뒷길로. 정문은 막힘.' },
        { type: 'flag', k: 'goal_store', v: true },
        { type: 'say', text: '시온의 말대로 큰길을 피해서 편의점 뒷길로 가 보자.', wait: 600 }
      ]
    },

    /* ───── 시온: 답장하지 않았을 때 걸려 오는 전화 ───── */
    call_sion_1: {
      thread: 'call', from: 'sion',
      lines: [{ from: 'sion', text: '……받네.' }, { from: 'sion', text: '읽었으면서 왜 답 안 해.' }],
      choices: [
        { text: '미안. 손이 떨려서.', rel: { sion: { trust: 3, affection: 2 } }, flags: { sion_replied: true },
          then: [{ type: 'callline', from: 'sion', text: '…됐어. 살아 있으면 됐어.' }] },
        { text: '할 말이 없었어.', rel: { sion: { trust: -3, affection: -1 } }, inc: { conflict_seed: 1 }, flags: { sion_replied: true },
          then: [{ type: 'callline', from: 'sion', text: '할 말 없어도 살아 있는 건 알려야지.' }] }
      ],
      after: [
        { type: 'callline', from: 'sion', text: '골목이지. 자세한 건 문자로 보낼게. 끊어.', wait: 1400 },
        { type: 'hangup', wait: 1600 },
        { type: 'node', id: 'sion_3', wait: 2500 }
      ],
      onMiss: [
        { type: 'msg', thread: 'sion', from: 'sion', text: '받아.', wait: 2500 },
        { type: 'msg', thread: 'sion', from: 'sion', text: '…알았어. 읽음 표시는 떴으니까 살아는 있는 거네.', wait: 3500 },
        { type: 'flag', k: 'sion_call1_missed', v: true },
        { type: 'node', id: 'sion_3', wait: 2500 }
      ]
    },

    /* ───── 서윤: 편의점 창고 ───── */
    seoyun_1: {
      thread: 'seoyun',
      lines: [
        { from: 'seoyun', text: '{name} 씨 아직 그 동네예요?' },
        { from: 'seoyun', text: '저 편의점 창고에 숨어 있어요. 정문은 진열대로 막아 놨어요.' },
        { from: 'seoyun', text: '뒷문은 안에서 잠갔어요. 오시면 노크 세 번 해 주세요.' }
      ],
      choices: [
        { text: '지금 갈게요. 조금만 버텨요.', rel: { seoyun: { trust: 6 } }, flags: { promise_seoyun: true },
          then: [{ type: 'msg', thread: 'seoyun', from: 'seoyun', text: '네. 진짜 오셔야 돼요.' }] },
        { text: '혼자예요? 다친 데는 없어요?', rel: { seoyun: { trust: 4, affection: 2 } },
          then: [{ type: 'msg', thread: 'seoyun', from: 'seoyun', text: '혼자예요. 안 다쳤어요. 무서운 것만 빼면요.' }] },
        { text: '저도 지금 위험해서… 미안해요.', rel: { seoyun: { trust: -5 } }, flags: { seoyun_refused: true },
          then: [{ type: 'msg', thread: 'seoyun', from: 'seoyun', text: '…아니에요. 그래도 혹시 오시게 되면 노크 세 번이요.' }] }
      ],
      after: [
        { type: 'note', text: '서윤: 편의점 창고. 뒷문에서 노크 세 번.' },
        { type: 'flag', k: 'seoyun_known', v: true }
      ]
    },

    /* ───── 단체방 ───── */
    group_1: {
      thread: 'group',
      lines: [
        { sys: '{name}님이 한서윤님, 차시온님을 초대했습니다.' },
        { from: 'seoyun', text: '와… 사람이다. 안녕하세요.' },
        { from: 'sion', text: '차시온. {name} 친구.' },
        { from: 'sion', text: '학교 후배 하나 연락 됐어. 초대할게.' },
        { sys: '차시온님이 강아라님을 초대했습니다.' },
        { from: 'ara', text: '선배!! 저 지하철역이에요. 셔터가 내려와서 못 나가요 ㅠㅠ' },
        { from: 'ara', text: '근데 {name} 선배면… 그 {name} 선배예요? 시온 선배가 맨날 얘기하던?' },
        { from: 'sion', text: '강아라.' },
        { from: 'ara', text: '넵 조용히 하겠습니다' }
      ],
      choices: [
        { text: '맨날 얘기했다고?', rel: { sion: { affection: 3 }, ara: { trust: 2 } }, flags: { asked_about_talk: true },
          then: [{ type: 'msg', thread: 'group', from: 'ara', text: '아 그게… 살아서 만나면 말씀드릴게요!!' }, { type: 'msg', thread: 'group', from: 'sion', text: '다들 배터리 아껴.' }] },
        { text: '다들 살아 있어서 다행이다. 위치 공유하자.', rel: { sion: { trust: 2 }, seoyun: { trust: 3 }, ara: { trust: 3 } }, flags: { shared_location: true },
          then: [{ type: 'msg', thread: 'group', from: 'seoyun', text: '저는 편의점 창고요. 지금은 {name} 씨랑 같이 있어요.' }, { type: 'msg', thread: 'group', from: 'ara', text: '저는 역 안쪽 매표소요. 셔터만 열리면 나갈 수 있어요.' }] },
        { text: '(읽고 답하지 않는다)', silent: true, rel: { sion: { trust: -2 }, ara: { trust: -2 }, seoyun: { trust: -1 } },
          then: [{ type: 'msg', thread: 'group', from: 'sion', text: '{name}, 읽었으면 대답해.' }] }
      ],
      after: [
        { type: 'note', text: '아라: 지하철역 매표소. 셔터를 열려면 지렛대 같은 도구가 필요하다.' },
        { type: 'flag', k: 'ara_known', v: true }
      ]
    },

    /* ───── 서윤: 물물교환 부탁 ───── */
    seoyun_req: {
      thread: 'seoyun',
      lines: [
        { from: 'seoyun', text: '{name} 씨, 혹시 붕대 있어요?' },
        { from: 'seoyun', text: '박스 뜯다가 손을 좀 베였어요. 피가 잘 안 멈춰요.' },
        { from: 'seoyun', text: '대신 창고에 컵라면 있어요. 들르면 바꿔요.' }
      ],
      choices: [
        { text: '있어요. 금방 들를게요.', rel: { seoyun: { trust: 3 } }, flags: { seoyun_req: 'yes' },
          then: [{ type: 'msg', thread: 'seoyun', from: 'seoyun', text: '고마워요. 문은 노크 세 번이요.' }, { type: 'note', text: '서윤: 붕대 1개가 필요하다. 창고에서 컵라면 2개와 바꾸기로 했다.' }] },
        { text: '지금은 없어요. 찾으면 가져갈게요.', rel: { seoyun: { trust: 1 } }, flags: { seoyun_req: 'later' },
          then: [{ type: 'msg', thread: 'seoyun', from: 'seoyun', text: '네… 약국 쪽에 있을지도 몰라요.' }, { type: 'note', text: '서윤: 붕대가 필요하다. 약국이나 공원 벤치를 찾아볼 것.' }] },
        { text: '(읽고 답하지 않는다)', silent: true, rel: { seoyun: { trust: -4 } }, flags: { seoyun_req: 'ignored' } }
      ]
    },

    /* ───── 셔터를 열었을 때 ───── */
    ara_shutter: {
      thread: 'group',
      lines: [{ from: 'ara', text: '방금 위에서 쇳소리 났어요!! 선배예요??' }],
      choices: [
        { text: '응, 셔터 열었어. 조금만 기다려.', rel: { ara: { trust: 6 } }, flags: { ara_waiting: true },
          then: [{ type: 'msg', thread: 'group', from: 'ara', text: '살았다… 근데 아래 너무 어두워요. 내려오실 때 조심하세요.' }] },
        { text: '지금은 못 내려가. 위치만 확인했어.', rel: { ara: { trust: 1 } },
          then: [{ type: 'msg', thread: 'group', from: 'ara', text: '알겠어요. 저 여기서 안 움직일게요.' }] }
      ]
    },

    /* ───── 시온: 교차로에서 걸려 오는 전화 ───── */
    call_sion_2: {
      thread: 'call', from: 'sion',
      lines: [
        { from: 'sion', text: '{name}. 나 지금 학교에서 나왔어.' },
        { from: 'sion', text: '너희 회사 건물 옥상에 헬기 착륙장 있다고 했었지.' },
        { from: 'sion', text: '거기서 만나자. 구조 헬기 무전이 잡혔다는 얘기가 있어.' }
      ],
      choices: [
        { text: '그걸 아직 기억해?', rel: { sion: { affection: 5 } }, flags: { remembered: true },
          then: [{ type: 'callline', from: 'sion', text: '네가 한 말은 대충 다 기억해.' }] },
        { text: '알았어. 회사로 갈게.', rel: { sion: { trust: 3 } },
          then: [{ type: 'callline', from: 'sion', text: '사원증 있지? 없으면 문 못 열어.' }] },
        { text: '아라는? 아라부터 구해야 하는 거 아니야?', rel: { sion: { trust: 2 }, ara: { trust: 3 } }, flags: { ara_first: true },
          then: [{ type: 'callline', from: 'sion', text: '…너는 그런 걸 먼저 생각하더라. 예전부터.' }, { type: 'callline', from: 'sion', text: '아라는 내가 연락 계속할게. 일단 너부터 안전한 데로 가.' }] }
      ],
      after: [
        { type: 'callline', from: 'sion', text: '옥상에서 보자. 이번엔 약속 지켜.', wait: 1400 },
        { type: 'hangup', wait: 1800 },
        { type: 'note', text: '시온: 회사 옥상 헬기 착륙장에서 합류. 사원증으로 출입문을 연다. 비상계단은 로비 오른쪽 안.' },
        { type: 'flag', k: 'call2_done', v: true },
        { type: 'say', text: '회사로 가자. 출입문은 광장 쪽이다.', wait: 400 }
      ],
      onMiss: [
        { type: 'msg', thread: 'sion', from: 'sion', text: '전화 좀 받아.', wait: 2000 },
        { type: 'msg', thread: 'sion', from: 'sion', text: '너희 회사 옥상. 헬기 착륙장. 거기서 만나. 사원증 챙기고.', wait: 3000 },
        { type: 'note', text: '시온: 회사 옥상에서 합류. 사원증 필요. 비상계단은 로비 오른쪽 안.' },
        { type: 'flag', k: 'call2_done', v: true },
        { type: 'flag', k: 'call2_missed', v: true }
      ]
    },

    /* ───── 챕터 마지막 선택 (프로토타입의 finalChoice 구조를 이어받음) ───── */
    ch1_final: {
      thread: 'group',
      lines: [
        { from: 'seoyun', text: '{name} 씨, 회사 들어갔어요?' },
        { from: 'ara', text: '옥상에 헬기 온대요? 진짜요?' },
        { from: 'sion', text: '난 20분이면 도착해.' }
      ],
      choices: [
        { text: '다들 회사 옥상으로 와. 같이 버티자.', rel: { seoyun: { trust: 5 }, ara: { trust: 5 }, sion: { trust: 2 } }, flags: { ch1_route: 'together' }, then: [{ type: 'chapterEnd', wait: 2500 }] },
        { text: '시온에게만 따로: 먼저 올라가 있을게. 꼭 와.', send: '', rel: { sion: { affection: 5, trust: 2 } }, flags: { ch1_route: 'sion' },
          then: [{ type: 'msg', thread: 'sion', from: 'me', text: '먼저 올라가 있을게. 꼭 와.' }, { type: 'msg', thread: 'sion', from: 'sion', text: '응. 이번엔 내가 안 늦어.', wait: 2200 }, { type: 'chapterEnd', wait: 2800 }] },
        { text: '아라부터 데리러 가자. 셔터는 내가 열 수 있어.', rel: { ara: { trust: 8 }, sion: { trust: 3, affection: -1 } }, flags: { ch1_route: 'ara' }, then: [{ type: 'chapterEnd', wait: 2500 }] }
      ]
    }
  },

  events: [
    { id: 'e_alert', when: s => true, actions: [
      { type: 'msg', thread: 'alert', from: 'alert', time: '22:38', text: '[긴급재난문자] 서울 전역에서 원인 불명의 폭력 사태가 발생했습니다. 외출을 자제하고 실내에 머무르십시오. 낯선 사람과의 접촉을 피하십시오. -행정안전부', wait: 1200 },
      { type: 'node', id: 'sion_1', wait: 5000 }
    ] },
    { id: 'e_photo_hint', when: s => s.elapsed > 40000, actions: [
      { type: 'say', text: '지갑 속 폴라로이드가 만져진다. 갤러리에도 그때 사진이 남아 있을 것이다.' }
    ] },
    { id: 'e_card', when: s => P_has(s, 'card'), actions: [
      { type: 'note', text: '사원증 확보. 회사 출입문을 열 수 있다.' }
    ] },
    { id: 'e_seoyun', when: s => s.flags.goal_store || s.zone === '편의점 거리' || s.elapsed > 150000, actions: [
      { type: 'node', id: 'seoyun_1', wait: 1500 }
    ] },
    { id: 'e_group', when: s => s.flags.met_seoyun, actions: [
      { type: 'node', id: 'group_1', wait: 4000 }
    ] },
    { id: 'e_call2', when: s => s.flags.met_seoyun && s.firedEvents.e_group && s.flagT.met_seoyun && s.elapsed - s.flagT.met_seoyun > 20000 && !['골목', '주택', '편의점 거리', '편의점 안'].includes(s.zone), actions: [
      { type: 'call', id: 'call_sion_2', wait: 800 }
    ] },
    { id: 'e_seoyun_req', when: s => s.flags.met_seoyun && s.flagT.met_seoyun && s.elapsed - s.flagT.met_seoyun > 70000, actions: [
      { type: 'node', id: 'seoyun_req' }
    ] },
    { id: 'e_shutter', when: s => s.flags.shutter_open && s.flags.ara_known, actions: [
      { type: 'node', id: 'ara_shutter', wait: 1500 }
    ] },
    { id: 'e_lowbat', when: s => s.battery <= 15, actions: [
      { type: 'toast', text: '배터리 부족 · 15% 남음' },
      { type: 'msg', thread: 'sion', from: 'sion', text: '배터리 얼마 남았어. 손전등 계속 켜지 마.', wait: 3000 }
    ] }
  ],

  // 챕터 종료 조건: 로비 안쪽 비상계단(U)을 조사할 때 확인한다.
  canFinish: s => s.flags.call2_done && s.firedEvents.e_group,
  finishBlocked: s => !s.flags.met_seoyun ? '올라가기 전에 서윤이 마음에 걸린다. 편의점 창고부터 들러야 한다.' : '비상계단이다. 시온과 어디서 만날지 아직 정하지 못했다.',
  finalNode: 'ch1_final'
};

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
  intro: ['22:31. (주)해온물산 7층, 영업2팀.', '주간 보고 자료를 붙잡고 남아 있던 야근.', '회사 밖에서, 세상이 끝나고 있었다.'],
  // 새 게임 시작: 7층 내 자리 앞에서
  start: { dir: 'up', minutes: 22 * 60 + 31, flags: { office_start: true } },
  startSay: '7층 영업2팀 사무실. 휴대폰이 쉴 새 없이 울린다.',
  // 메신저(도란톡)로 오가는 대화방. 나머지(시온·서윤 1:1, 재난문자)는 문자 앱
  messenger: ['office', 'group'],
  notice: { office: '공지 · 금요일 오전 9시 주간 보고. 자료는 공유 폴더 「영업2팀/주간보고」에 올려 주세요.' },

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
    group: [],
    office: [
      { div: '12월 8일 월요일' },
      { from: 'boss', text: '이번 주 주간 보고 금요일 9시. 자료 늦지 않게.', time: '09:02' },
      { from: 'oh', text: '넵', time: '09:03' },
      { from: 'lee', text: '넵 알겠습니다', time: '09:05' },
      { div: '오늘' },
      { from: 'oh', text: '저 오늘 아이 픽업 때문에 6시에 먼저 들어가요 ㅠ 내일 뵐게요', time: '17:58' },
      { from: 'lee', text: '고생하셨습니다~ 저도 들어갑니다', time: '18:31' },
      { from: 'daeri', text: '{name} 씨랑 저랑 하은 씨는 오늘 야근이요 ㅠㅠ', time: '18:40' },
      { from: 'yoon', text: '저녁 뭐 시킬까요? 저 떡볶이 먹고 싶어요', time: '18:41' },
      { from: 'me', text: '안 매운 걸로 부탁해요…', time: '18:42', read: true },
      { from: 'boss', text: '나도 9시까지 있는다. 보고서 초안 나오면 회의실로 가져와.', time: '19:10' }
    ]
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
        { text: '응. 야근하다가 7층에 갇혔어.', rel: { sion: { trust: 3 } }, next: 'sion_3' },
        { text: '괜찮아. 혼자 어떻게든 해 볼게.', rel: { sion: { trust: -2, affection: 1 } }, inc: { hid_feeling: 1 }, next: 'sion_3h' }
      ]
    },
    sion_2b: {
      thread: 'sion',
      lines: [{ from: 'sion', text: '2년 만인 거 알아.' }, { from: 'sion', text: '따지는 건 나중에 해. 지금 어디야.' }],
      choices: [
        { text: '응. 야근하다가 7층에 갇혔어.', rel: { sion: { trust: 3 } }, next: 'sion_3' },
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
        { from: 'sion', text: '건물 밖은 아직 나오지 마. 큰길은 이미 끝났어.' },
        { from: 'sion', text: '버틸 거 먼저 챙겨. 물, 먹을 거, 배터리. 손전등 있으면 손전등.' },
        { from: 'sion', text: '나오게 되면 큰길 말고 뒷길로 돌아. 편의점 쪽 뒷길.' },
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
        { type: 'note', text: '시온: 건물 밖 큰길은 위험. 먼저 물·먹을 것·배터리·손전등을 챙길 것. 나가면 편의점 쪽 뒷길로.' },
        { type: 'flag', k: 'goal_store', v: true },
        { type: 'say', text: '시온 말대로 7층부터 뒤져서 버틸 것을 챙기자. 챙길 것 목록은 왼쪽 위에 있다.', wait: 600 }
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
        { type: 'callline', from: 'sion', text: '회사지. 자세한 건 문자로 보낼게. 끊어.', wait: 1400 },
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
        { from: 'seoyun', text: '{name} 씨 혹시 아직 회사예요? 맨날 이 시간에 가게 앞 지나가셨잖아요.' },
        { from: 'seoyun', text: '저 편의점 창고에 숨어 있어요. 정문은 진열대로 막아 놨어요.' },
        { from: 'seoyun', text: '뒷문은 안에서 잠갔어요. 근처 오시면 노크 세 번 해 주세요.' }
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
          then: [{ type: 'callline', from: 'sion', text: '옥상 문은 어떻게 열어. 밤엔 잠겨 있을 거 아냐.' }, { type: 'callline', from: 'sion', text: '방법 찾아. 너 그런 거 잘하잖아.' }] },
        { text: '아라는? 아라부터 구해야 하는 거 아니야?', rel: { sion: { trust: 2 }, ara: { trust: 3 } }, flags: { ara_first: true },
          then: [{ type: 'callline', from: 'sion', text: '…너는 그런 걸 먼저 생각하더라. 예전부터.' }, { type: 'callline', from: 'sion', text: '아라는 내가 연락 계속할게. 일단 너부터 안전한 데로 가.' }] }
      ],
      after: [
        { type: 'callline', from: 'sion', text: '옥상에서 보자. 이번엔 약속 지켜.', wait: 1400 },
        { type: 'hangup', wait: 1800 },
        { type: 'note', text: '시온: 회사 옥상 헬기 착륙장에서 합류. 로비 오른쪽 안 비상계단(초록 EXIT)으로 올라간다. 밤에는 경비실 보안 마스터 카드가 있어야 계단실 문이 열린다.' },
        { type: 'flag', k: 'call2_done', v: true },
        { type: 'say', text: '다시 회사로 가자. 출입문은 광장 쪽이다.', wait: 400 }
      ],
      onMiss: [
        { type: 'msg', thread: 'sion', from: 'sion', text: '전화 좀 받아.', wait: 2000 },
        { type: 'msg', thread: 'sion', from: 'sion', text: '너희 회사 옥상. 헬기 착륙장. 거기서 만나.', wait: 3000 },
        { type: 'note', text: '시온: 회사 옥상에서 합류. 로비 오른쪽 안 비상계단으로. 밤에는 경비실 보안 마스터 카드가 필요하다.' },
        { type: 'flag', k: 'call2_done', v: true },
        { type: 'flag', k: 'call2_missed', v: true }
      ]
    },

    /* ───── 회사 단체방 (도란톡 · 해온물산 영업2팀) ───── */
    office_1: {
      thread: 'office',
      lines: [
        { from: 'oh', text: '다들 뉴스 봤어요? 강남 쪽 지금 난리래요' },
        { from: 'lee', text: '저 집인데 창밖에 사람들이 막 뛰어다녀요' },
        { from: 'lee', text: '회사에 아직 남은 사람 있어요??' },
        { from: 'daeri', text: '7층이요. 계단에서 굴러서 다리 다쳤어요. 화장실 앞 복도' },
        { from: 'daeri', text: '로비 경비 아저씨가 이상해요. 사람을 물었어요. 진짜로' },
        { from: 'yoon', text: '저 탕비실이에요… 무서워서 못 나가겠어요' }
      ],
      choices: [
        { text: '저도 7층 자리예요. 다들 움직이지 말고 있어요.', flags: { office_reply: 'calm' },
          then: [{ type: 'msg', thread: 'office', from: 'oh', text: '{name} 씨 있어서 다행이다…' }, { type: 'msg', thread: 'office', from: 'yoon', text: '선배 탕비실로 와 주시면 안 돼요…?' }] },
        { text: '팀장님은요? 연락 되세요?', flags: { office_reply: 'boss' },
          then: [{ type: 'msg', thread: 'office', from: 'oh', text: '아까 팀장님 회의실 들어가시는 거 봤어요' }] },
        { text: '(읽고 답하지 않는다)', silent: true,
          then: [{ type: 'msg', thread: 'office', from: 'daeri', text: '{name} 씨 읽었으면 대답 좀 해 봐요' }] }
      ],
      after: [
        { type: 'msg', thread: 'office', from: 'boss', text: '회의실이다. 문 잠갔다. 다들 아무도 문 열지 마라.', wait: 3200 },
        { type: 'note', text: '7층: 박 대리(화장실 앞 복도, 다리 부상) · 하은(탕비실) · 김 팀장(회의실, 문 잠금)' },
        { type: 'flag', k: 'office_known', v: true }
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
      { type: 'msg', thread: 'alert', from: 'alert', time: '22:31', text: '[긴급재난문자] 서울 전역에서 원인 불명의 폭력 사태가 발생했습니다. 외출을 자제하고 실내에 머무르십시오. 낯선 사람과의 접촉을 피하십시오. -행정안전부', wait: 1200 },
      { type: 'node', id: 'sion_1', wait: 5000 }
    ] },
    { id: 'e_photo_hint', when: s => s.elapsed > 40000, actions: [
      { type: 'say', text: '지갑 속 폴라로이드가 만져진다. 갤러리에도 그때 사진이 남아 있을 것이다.' }
    ] },
    { id: 'e_card', when: s => P_has(s, 'card'), actions: [
      { type: 'note', text: s => s.flags.office_start ? '사원증 확보. 7층 비상계단 문을 열 수 있다.' : '사원증 확보. 회사 출입문을 열 수 있다.' }
    ] },
    /* 회사 (새 게임은 7층에서 시작한다. office_start가 없는 예전 기록에서는 열리지 않는다) */
    { id: 'e_office_1', when: s => s.flags.office_start, actions: [{ type: 'node', id: 'office_1', wait: 2600 }] },
    { id: 'e_seccard', when: s => P_has(s, 'sec_card'), actions: [{ type: 'note', text: '보안 마스터 카드 확보. 로비 비상계단으로 옥상까지 올라갈 수 있다.' }] },
    { id: 'e_lobby', when: s => s.flags.left_office, actions: [
      { type: 'say', text: s => '1층 로비. 비상등만 깜빡인다. 경비실 쪽에서 뭔가 끌리는 소리가 난다.' + (s.flags.yoon_with || s.flags.park_with ? ' 함께 내려온 동료는 안내 데스크 뒤에 몸을 숨겼다.' : ''), wait: 500 }
    ] },
    { id: 'e_outside', when: s => s.flags.left_office && s.py < 64 && !['회사 로비', '경비실'].includes(s.zone), actions: [{ type: 'flag', k: 'left_building', v: true }] },
    { id: 'e_off_yoon_with', when: s => s.flags.left_office && s.flags.yoon_with, actions: [
      { type: 'msg', thread: 'office', from: 'yoon', text: '저 {name} 선배랑 같이 1층 내려왔어요!', wait: 6000 },
      { type: 'msg', thread: 'office', from: 'oh', text: '하은 씨 다행이다 ㅠㅠ 둘 다 조심해요' }
    ] },
    { id: 'e_off_yoon_stay', when: s => s.flags.left_office && s.flags.yoon_stay && s.elapsed - s.flagT.left_office > 40000, actions: [
      { type: 'msg', thread: 'office', from: 'yoon', text: '탕비실 문 잠갔어요. 근데 문 앞에서 뭔가 긁는 소리가 나요' },
      { type: 'msg', thread: 'office', from: 'yoon', text: '선배 꼭 연락 주세요', wait: 5000 }
    ] },
    { id: 'e_off_yoon_none', when: s => s.flags.left_office && !s.flags.yoon_with && !s.flags.yoon_stay && s.elapsed - s.flagT.left_office > 55000, actions: [
      { type: 'msg', thread: 'office', from: 'yoon', text: '선배… 혹시 벌써 내려가셨어요?' },
      { type: 'msg', thread: 'office', from: 'yoon', text: '저 아직 탕비실이에요', wait: 4000 }
    ] },
    { id: 'e_off_park_with', when: s => s.flags.left_office && s.flags.park_with, actions: [
      { type: 'msg', thread: 'office', from: 'daeri', text: '{name} 씨 덕에 1층까지 왔다. 다리는 버틸 만해', wait: 12000 }
    ] },
    { id: 'e_off_park_stay', when: s => s.flags.left_office && s.flags.park_stay && s.elapsed - s.flagT.left_office > 30000, actions: [
      { type: 'msg', thread: 'office', from: 'daeri', text: '화장실 잠그고 버티는 중. 붕대 덕분에 피는 멈췄어' }
    ] },
    { id: 'e_off_park_none', when: s => s.flags.left_office && !s.flags.park_with && !s.flags.park_stay && s.elapsed - s.flagT.left_office > 70000, actions: [
      { type: 'msg', thread: 'office', from: 'daeri', text: '{name} 씨 나갔구나. 잘했어' },
      { type: 'msg', thread: 'office', from: 'daeri', text: '살아. 꼭', wait: 3000 }
    ] },
    { id: 'e_off_boss', when: s => s.flags.left_building && s.elapsed - s.flagT.left_building > 30000, actions: [
      { type: 'msg', thread: 'office', from: 'boss', text: s => s.flags.boss_water ? '물 고맙다. 밖은 어떠냐' : '밖으로 나간 사람 있으면 상황 좀 알려라' },
      { type: 'msg', thread: 'office', from: 'oh', text: '저희 아파트도 정전이에요. 다들 배터리 아끼세요', wait: 5000 }
    ] },
    { id: 'e_off_lee', when: s => s.flags.left_building && s.elapsed - s.flagT.left_building > 100000, actions: [
      { type: 'msg', thread: 'office', from: 'lee', text: '아파트 1층 현관이 뚫린 것 같아요' },
      { type: 'msg', thread: 'office', from: 'lee', text: '문 막고 있을게요', wait: 3000 },
      { type: 'msg', thread: 'office', from: 'oh', text: '준서 씨? 괜찮아요?', wait: 60000 },
      { type: 'msg', thread: 'office', from: 'oh', text: '준서 씨 대답 좀 해 봐요', wait: 20000 }
    ] },
    { id: 'e_seoyun', when: s => s.flags.office_start ? (s.flags.left_building || s.elapsed > 420000) : (s.flags.goal_store || s.zone === '편의점 거리' || s.elapsed > 150000), actions: [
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
  canFinish: s => s.flags.call2_done && s.firedEvents.e_group && (!s.flags.office_start || P_has(s, 'sec_card')),
  finishBlocked: s => s.flags.office_start && !s.flags.left_building ? '방금 내려온 계단실이다. 문은 안쪽에서만 열리고, 바깥에서는 카드가 있어야 열린다.'
    : !s.flags.met_seoyun ? '올라가기 전에 서윤이 마음에 걸린다. 편의점 창고부터 들러야 한다.'
      : !s.flags.call2_done ? '비상계단이다. 시온과 어디서 만날지 아직 정하지 못했다.'
        : '카드 리더기에 사원증을 찍어도 빨간 불만 들어온다. 밤에는 경비실 보안 마스터 카드가 있어야 한다.',
  finalNode: 'ch1_final',

  // 지금 할 일 (메모 앱 위쪽, 이어하기 안내)
  goal(s) {
    const f = s.flags, has = id => P_has(s, id);
    if (s.chapterDone) return '1챕터 완료. 2챕터 「출입 기록」을 기다리는 중.';
    if (f.final_started) return '단체방에 마지막 답장을 보낸다.';
    if (f.office_start && !f.left_office) {
      const n = POL.CHECKLIST.filter(c => c.ids.some(has)).length;
      if (!has('card')) return `7층에서 버틸 것을 챙긴다 (${n}/6). 사원증은 내 자리 책상에 있다.`;
      return n < 4 ? `7층에서 버틸 것을 더 챙긴다 (${n}/6). 다 챙기면 복도 끝 비상계단(EXIT)으로.` : '복도 끝 비상계단(EXIT)으로 1층까지 내려간다.';
    }
    if (f.office_start && !f.left_building) return '로비를 빠져나간다. 출입문은 서쪽 유리문.' + (has('sec_card') ? '' : ' 왼쪽 위 경비실도 살펴볼 만하다.');
    if (f.call2_done) {
      if (f.office_start) return has('sec_card') ? '회사 로비 안쪽 비상계단(초록 EXIT)으로 옥상까지 올라간다.' : '회사 1층 경비실에서 보안 마스터 카드를 찾는다. 그래야 비상계단이 열린다.';
      return has('card') ? '회사 로비 안쪽 비상계단(초록 EXIT)으로 간다.' : '사원증을 찾아 회사 출입문을 연다. 골목 옆길을 다시 살펴보자.';
    }
    if (f.met_seoyun) return '큰길로 나가 시온의 연락을 기다린다.';
    if (f.seoyun_known) return '편의점 뒷길로 가서 뒷문에 노크 세 번.';
    if (f.goal_store) return '큰길을 피해 편의점 뒷길로 간다.';
    return f.left_building ? '건물 밖이다. 큰길은 피하고, 휴대폰으로 연락을 확인한다.' : '휴대폰을 확인한다.';
  }
};

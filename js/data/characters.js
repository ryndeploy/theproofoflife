/* 등장인물 데이터. 새 캐릭터는 여기에 추가하고, 관계 수치 초기값은 rel에 둔다. */
POL.characters = {
  me: { name: '나', initials: '나', color: '#4d6b78' },
  sion: {
    name: '차시온', short: '시온', age: 26, initials: '시온', color: '#2f7a5f',
    role: '체육대학교 재학생', phone: '010-4127-0913', romance: true,
    bio: '대학 시절부터 알고 지낸 오래된 친구. 직설적이고 무뚝뚝하지만 가까운 사람에게는 다정하다.',
    rel: { trust: 40, affection: 35 },
    sprite: { skin: '#e2b896', hair: '#16141a', shirt: '#2f6b52', shirt2: '#24523f', pants: '#25262c', accent: '#d8d8d0', hairStyle: 'short' }
  },
  seoyun: {
    name: '한서윤', short: '서윤', age: 25, initials: '서윤', color: '#b0566a',
    role: '편의점 아르바이트', phone: '010-8830-2271',
    bio: '같은 동네 편의점에서 일한다. 관찰력이 좋고 상황 파악이 빠르다.',
    rel: { trust: 50, affection: 10 },
    sprite: { skin: '#eac3a4', hair: '#3b2620', shirt: '#3f8a6e', shirt2: '#eceae2', pants: '#2d3240', accent: '#f0d36b', hairStyle: 'pony' }
  },
  ara: {
    name: '강아라', short: '아라', age: 22, initials: '아라', color: '#c27a2c',
    role: '체육대학교 후배', phone: '010-5562-1048',
    bio: '시온과 같은 체육대학교에 다니는 후배. 시온의 과거를 알고 있다.',
    rel: { trust: 45, affection: 10 },
    sprite: { skin: '#e8bd98', hair: '#5a3524', shirt: '#2c4f8a', shirt2: '#e6e6e6', pants: '#1f2230', accent: '#ffffff', hairStyle: 'bob' }
  },
  alert: { name: '긴급재난문자', initials: '!', color: '#d2493d' },
  group: { name: '생존자 단체방', initials: '4', color: '#5a6f9c' }
};

// 주인공(플레이어) 스프라이트: 퇴근길 사무직 회사원
POL.playerSprite = { skin: '#e8c2a0', hair: '#231d1c', shirt: '#dfe4ea', shirt2: '#c3cad3', pants: '#2c3340', accent: '#3a4f78', hairStyle: 'short', tie: true, bag: '#3a2f2a' };
POL.zombieSprite = { skin: '#8fa088', hair: '#2a2622', shirt: '#5d5348', shirt2: '#4b4239', pants: '#33332f', accent: '#7a2a24', hairStyle: 'messy', zombie: true };

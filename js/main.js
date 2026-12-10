/* 메인: 타이틀, 이름 입력, 게임 루프, HUD, 입력, 게임 오버, 챕터 종료 */
(function (P) {
  const $ = P.$, esc = P.esc;
  P.paused = true;
  let autosave = 0;

  /* ── 공용 ── */
  P.risk = n => { P.state.risk = P.clamp(P.state.risk + n, 0, 100); };

  /* ── 화면 맞춤: 16:9(1920×1080) 고정. 창에 맞춰 가장 크게 띄우고,
        창 비율이 16:9가 아니면 가운데에 두고 남는 곳은 비워 둔다(검정). ── */
  const BASE_W = 1920, BASE_H = 1080;
  function fit() {
    const st = $('stage');
    const vw = window.innerWidth, vh = window.innerHeight;
    const k = Math.min(vw / BASE_W, vh / BASE_H);
    P.stageScale = k;
    st.style.width = BASE_W + 'px';
    st.style.height = BASE_H + 'px';
    st.style.left = Math.round((vw - BASE_W * k) / 2) + 'px';
    st.style.top = Math.round((vh - BASE_H * k) / 2) + 'px'; // 가운데: 남는 위아래·좌우는 쓰지 않는 검은 공간
    st.style.transform = `scale(${k})`;
    $('rotateHint').classList.toggle('on', vh > vw * 1.05);
    if (P.W && P.W.resize) P.W.resize();
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 120));
  fit();

  /* ── 전체화면 (F10 또는 오른쪽 위 버튼). 막힌 환경이면 안내만 ── */
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  let noteT = 0;
  function fsNote(text) {
    const n = $('fsNote'); n.textContent = text; n.classList.add('on');
    clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 4200);
  }
  P.fullscreen = function (want, quiet) {
    const on = !!fsEl();
    if (want === undefined) want = !on;
    if (want === on) return;
    try {
      if (want) {
        const el = document.documentElement;
        const req = el.requestFullscreen || el.webkitRequestFullscreen;
        if (!req || (document.fullscreenEnabled === false && !document.webkitFullscreenEnabled)) throw new Error('blocked');
        const r = req.call(el);
        if (r && r.catch) r.catch(() => { if (!quiet) fsNote('이 화면에서는 전체화면이 막혀 있습니다. 새 탭에서 열면 전체화면으로 할 수 있어요.'); });
      } else (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } catch (e) { if (!quiet) fsNote('이 화면에서는 전체화면이 막혀 있습니다. 새 탭에서 열면 전체화면으로 할 수 있어요.'); }
  };
  /* ── 게임 설정 (저장 기록과 따로, 이 브라우저에 보관): 화면 모드, 소리 ── */
  const OPT_KEY = 'proofOfLifeOptions';
  P.opts = { display: 'full', sound: true, volume: 70 };
  try {
    const o = JSON.parse(localStorage.getItem(OPT_KEY) || 'null');
    if (o && typeof o === 'object') {
      if (o.display === 'full' || o.display === 'window') P.opts.display = o.display;
      if (typeof o.sound === 'boolean') P.opts.sound = o.sound;
      if (Number.isFinite(o.volume)) P.opts.volume = P.clamp(Math.round(o.volume), 0, 100);
    }
  } catch (e) { /* 읽지 못하면 기본값 */ }
  P.setOpt = function (k, v) {
    P.opts[k] = v;
    try { localStorage.setItem(OPT_KEY, JSON.stringify(P.opts)); } catch (e) { /* 저장이 막혀도 이번 실행에는 적용 */ }
  };
  // 게임을 시작·이어할 때: 전체 화면으로 골라 두었으면 전체화면을 시도한다
  P.applyDisplay = () => { if (P.opts.display === 'full') P.fullscreen(true, true); };
  let setRefresh = null; // 설정 화면이 열려 있으면 화면 모드 표시를 새로 그린다

  const fsSync = () => { $('fsBtn').classList.toggle('on', !!fsEl()); $('fsBtn').setAttribute('aria-label', fsEl() ? '전체화면 끝내기 (F10)' : '전체화면 (F10)'); P.setOpt('display', fsEl() ? 'full' : 'window'); if (setRefresh) setRefresh(); setTimeout(fit, 60); };
  document.addEventListener('fullscreenchange', fsSync);
  document.addEventListener('webkitfullscreenchange', fsSync);
  $('fsBtn').addEventListener('click', e => { e.currentTarget.blur(); P.fullscreen(); });

  /* ── 오버레이 ── */
  const ov = $('overlay');
  function show(html) { setRefresh = null; ov.innerHTML = html; ov.classList.add('on'); P.paused = true; }
  function hide() { setRefresh = null; ov.classList.remove('on'); ov.innerHTML = ''; P.paused = false; }

  function titleScene() {
    const c = document.createElement('canvas'); c.width = 640; c.height = 280;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(P.W.mapCanvas(), 0, 192, 640, 280, 0, 0, 640, 280);
    const pl = P.sprites.player.down[0];
    const zs = P.sprites.zombies;
    x.drawImage(zs.office.left[1], 340, 104); x.drawImage(zs.casual.down[1], 460, 60); x.drawImage(zs.office.reach.left, 400, 150);
    x.fillStyle = 'rgba(3,6,14,.72)'; x.fillRect(0, 0, 640, 280);
    const g = x.createRadialGradient(104, 100, 0, 104, 100, 120); g.addColorStop(0, 'rgba(255,230,170,.32)'); g.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = g; x.fillRect(0, 0, 640, 280);
    x.drawImage(pl, 88, 80);
    return c.toDataURL('image/png');
  }

  function titleScreen() {
    const sv = P.loadSave();
    show(`<div class="ovcard"><h1 class="logo">THE PROOF<br>OF LIFE</h1><div class="ko">생 존 신 고</div>
      <img class="scene" alt="밤의 골목에 선 주인공과 멀리 다가오는 감염자들" src="${titleScene()}">
      <p>세상이 끝난 밤, 2년 동안 연락하지 않던 친구에게서 메시지가 왔다.<br>"살아 있으면 답장해."</p>
      <div class="ovbtns"><button type="button" class="main" id="ovCont" ${sv ? '' : 'disabled'}>${sv ? `이어하기 · ${esc(sv.name)} · ${P.clock(sv.minutes)} ${esc(sv.zone || '')}` : '이어하기 · 저장 없음'}</button>
      <button type="button" id="ovNew">새 게임</button>
      <button type="button" id="ovOpening" class="thin">오프닝 영상 보기</button>
      <div class="pair"><button type="button" id="ovLoad">불러오기</button><button type="button" id="ovExport" ${sv ? '' : 'disabled'}>내보내기</button><button type="button" id="ovSet">설정</button></div></div></div>`);
    $('ovNew').onclick = () => sv ? confirmNew() : nameScreen();
    if (sv) $('ovCont').onclick = () => { P.applyDisplay(); boot(sv, false); };
    $('ovLoad').onclick = loadScreen;
    $('ovOpening').onclick = () => P.cutscene(titleScreen);
    $('ovSet').onclick = () => settingsScreen(titleScreen);
    if (sv) $('ovExport').onclick = () => exportScreen(sv, titleScreen);
    (sv ? $('ovCont') : $('ovNew')).focus();
  }

  /* ── 불러오기: 저장 칸 3개, 파일, 저장 코드 ── */
  function loadScreen() {
    let rows = '';
    for (let n = 1; n <= P.saves.COUNT; n++) {
      const m = P.saves.label(P.saves.meta(P.saves.readSlot(n)));
      rows += `<div class="slot"><span class="no">칸 ${n}</span>${m ? `<div class="info"><b>${esc(m.title)}</b><span>${esc(m.sub)}${m.when ? ' · 저장 ' + m.when : ''}</span></div><button type="button" data-slot="${n}">불러오기</button>` : `<div class="info empty"><b>비어 있음</b><span>게임 중 휴대폰 설정 › 저장에서 칸에 저장할 수 있어요.</span></div><button type="button" disabled>불러오기</button>`}</div>`;
    }
    show(`<div class="ovcard wide"><div class="ko">불러오기</div>
      <div class="slots">${rows}</div>
      <div class="ovsec">파일이나 저장 코드로 불러오기</div>
      <div class="ovrow"><button type="button" id="ldFile">파일 선택 (.json)</button></div>
      <input type="file" id="ldInput" accept=".json,application/json,text/plain" hidden>
      <textarea class="codebox" id="ldCode" placeholder="내보내기에서 복사한 저장 코드(POL2:…)를 붙여 넣으세요" aria-label="저장 코드" style="margin-top:12px"></textarea>
      <div class="ovrow"><button type="button" class="main" id="ldGo">코드로 불러오기</button><button type="button" id="ldBack">돌아가기</button></div>
      <p class="ovmsg" id="ldMsg" role="status"></p></div>`);
    const msg = (t, err) => { const m = $('ldMsg'); m.textContent = t; m.className = 'ovmsg' + (err ? ' err' : ''); };
    ov.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => {
      const st = P.saves.readSlot(+b.dataset.slot);
      st ? confirmLoad(st, `칸 ${b.dataset.slot}`) : msg('이 칸의 기록을 읽을 수 없어요.', true);
    });
    $('ldFile').onclick = () => $('ldInput').click();
    $('ldInput').onchange = e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (f.size > 4 * 1024 * 1024) { msg('파일이 너무 커요. 이 게임에서 내보낸 파일인지 확인해 주세요.', true); return; }
      const rd = new FileReader();
      rd.onload = () => { const st = P.saves.parse(rd.result); st ? confirmLoad(st, '파일') : msg('이 게임의 저장 파일이 아니거나 손상되었어요.', true); };
      rd.onerror = () => msg('파일을 읽지 못했어요.', true);
      rd.readAsText(f);
    };
    $('ldGo').onclick = () => {
      const t = $('ldCode').value;
      if (!t.trim()) { msg('저장 코드를 붙여 넣어 주세요.', true); return; }
      const st = P.saves.parse(t);
      st ? confirmLoad(st, '저장 코드') : msg('저장 코드가 올바르지 않아요. 처음부터 끝까지 빠짐없이 붙여 넣었는지 확인해 주세요.', true);
    };
    $('ldBack').onclick = titleScreen;
  }
  function confirmLoad(st, from) {
    const cur = P.loadSave();
    const m = P.saves.label(P.saves.meta(st));
    const go = () => { P.writeSave(st); P.applyDisplay(); boot(P.loadSave() || st, false); };
    if (!cur) { go(); return; }
    const c = P.saves.label(P.saves.meta(cur));
    show(`<div class="dialog"><p style="font-size:15px;line-height:1.8">${esc(from)}에서 읽은 기록으로 바꿀까?<br>불러올 기록: <b>${esc(m.title)} · ${esc(m.sub)}</b><br>지금 이어하던 기록: <b>${esc(c.title)} · ${esc(c.sub)}</b><br><span style="color:#8d9ba1">바뀌기 전 기록이 필요하면 먼저 내보내기를 해 두세요.</span></p>
      <div class="ovbtns"><button type="button" class="main" id="ovYes">불러오기</button><button type="button" id="ovExp">지금 기록 먼저 내보내기</button><button type="button" id="ovNo">돌아가기</button></div></div>`);
    $('ovYes').onclick = go;
    $('ovExp').onclick = () => exportScreen(cur, () => confirmLoad(st, from));
    $('ovNo').onclick = loadScreen;
  }

  /* ── 내보내기: 파일 내려받기 + 저장 코드(다운로드가 막힌 환경용) ── */
  function exportScreen(st, back) {
    const code = P.saves.encode(st);
    const m = P.saves.label(P.saves.meta(st));
    show(`<div class="ovcard wide"><div class="ko">내보내기</div>
      <p style="margin:12px auto">${esc(m.title)} · ${esc(m.sub)}</p>
      <div class="ovrow"><button type="button" class="main" id="exFile">파일로 내려받기</button></div>
      <div class="ovsec">저장 코드 · 파일이 내려받아지지 않으면 이 코드를 복사해 두세요</div>
      <textarea class="codebox" id="exCode" readonly aria-label="저장 코드">${esc(code)}</textarea>
      <div class="ovrow"><button type="button" id="exCopy">코드 복사</button><button type="button" id="exBack">돌아가기</button></div>
      <p class="ovmsg" id="exMsg" role="status"></p></div>`);
    const msg = (t, err) => { const x = $('exMsg'); x.textContent = t; x.className = 'ovmsg' + (err ? ' err' : ''); };
    $('exFile').onclick = () => msg(P.saves.download(st) ? `${P.saves.fileName(st)} 파일을 내려받았어요. 안 보이면 아래 저장 코드를 복사해 두세요.` : '이 화면에서는 파일을 내려받을 수 없어요. 아래 저장 코드를 복사해 두세요.', false);
    $('exCopy').onclick = async () => msg(await P.saves.copy(code, $('exCode')) ? '저장 코드를 복사했어요. 불러오기 › 코드로 불러오기에 붙여 넣으면 돼요.' : '복사하지 못했어요. 코드 칸을 눌러 직접 전체 선택해 복사해 주세요.', false);
    $('exCode').onclick = e => e.target.select();
    $('exBack').onclick = back;
  }
  // 게임 중 휴대폰에서 내보내기: 저장 후 오버레이로 띄우고, 돌아가면 게임을 이어간다
  P.exportFromGame = function () {
    if (!P.save()) { P.toast('저장할 수 없는 환경입니다'); return; }
    exportScreen(P.state, hide);
  };

  /* ── 설정: 화면 모드(창 화면/전체 화면), 소리(켜기/끄기, 음량) ── */
  function settingsScreen(back) {
    const seg = (id, items, cur) => `<div class="seg" role="group" id="${id}">${items.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}" class="${v === cur ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    show(`<div class="ovcard wide setcard"><div class="ko">설정</div>
      <div class="ovsec">화면</div>
      <div id="setDispWrap"></div>
      <p class="setnote" id="setDispNote"></p>
      <div class="ovsec">소리</div>
      <div id="setSoundWrap"></div>
      <label class="setvol" for="setVol"><span>음량</span><input type="range" id="setVol" min="0" max="100" step="5"><b id="setVolV"></b></label>
      <div class="ovrow" style="margin-top:28px"><button type="button" class="main" id="setBack">돌아가기</button></div></div>`);
    const fsAllowed = document.fullscreenEnabled !== false || document.webkitFullscreenEnabled;
    const drawDisp = () => {
      const cur = fsEl() ? 'full' : 'window';
      $('setDispWrap').innerHTML = seg('setDisp', [['window', '창 화면'], ['full', '전체 화면']], cur);
      $('setDispNote').textContent = !fsAllowed ? '이 화면에서는 전체화면이 막혀 있습니다. 새 탭에서 열면 전체 화면을 쓸 수 있어요.'
        : cur === 'full' ? '1920×1080 모니터에서 여백 없이 꽉 찹니다. Esc나 F10으로 창 화면으로 돌아갈 수 있어요.'
          : '브라우저 창 안에 16:9로 띄웁니다. 게임을 시작할 때도 창 화면으로 유지합니다.';
      $('setDisp').querySelectorAll('button').forEach(b => b.onclick = () => {
        P.setOpt('display', b.dataset.v);
        P.fullscreen(b.dataset.v === 'full');
        setTimeout(drawDisp, 250);
      });
    };
    const drawSound = () => {
      $('setSoundWrap').innerHTML = seg('setSound', [['on', '소리 켜기'], ['off', '소리 끄기']], P.opts.sound ? 'on' : 'off');
      $('setSound').querySelectorAll('button').forEach(b => b.onclick = () => {
        P.setOpt('sound', b.dataset.v === 'on'); drawSound();
        if (P.opts.sound) P.beep('item', true);
      });
      $('setVol').value = P.opts.volume; $('setVol').disabled = !P.opts.sound;
      $('setVolV').textContent = P.opts.volume + '%';
    };
    $('setVol').oninput = e => { P.setOpt('volume', +e.target.value); $('setVolV').textContent = P.opts.volume + '%'; };
    $('setVol').onchange = () => P.beep('msg', true);
    drawDisp(); drawSound();
    setRefresh = drawDisp;
    $('setBack').onclick = back;
    $('setBack').focus();
  }
  // 게임 중 휴대폰 설정 앱에서 열기: 닫으면 게임을 이어간다
  P.settingsFromGame = () => settingsScreen(hide);

  function confirmNew() {
    show(`<div class="dialog"><p style="font-size:13px;line-height:1.8">새 게임을 시작하면 이어하던 기록이 지워져.<br>정말 처음부터 시작할까?</p><div class="ovbtns"><button type="button" class="main" id="ovYes">처음부터 시작</button><button type="button" id="ovNo">돌아가기</button></div></div>`);
    $('ovYes').onclick = () => { P.clearSave(); nameScreen(); };
    $('ovNo').onclick = titleScreen;
  }
  function nameScreen() {
    show(`<div class="ovcard"><div class="ko">PROFILE</div><p>26세, ${esc(P.COMPANY.name)} ${esc(P.COMPANY.team)} 사원.<br>오늘도 주간 보고 때문에 7층에 남아 야근 중이었다.</p>
      <form class="nameform" id="nameForm" autocomplete="off"><label for="nameIn" style="font-size:13px">내 이름</label>
      <input id="nameIn" maxlength="6" placeholder="친구들이 부르는 이름" aria-describedby="nameMsg">
      <small id="nameMsg">최대 6자. 모든 인물이 이 이름으로 부른다.</small>
      <button type="submit" id="nameGo">이 이름으로 시작</button></form></div>`);
    const inp = $('nameIn'), go = $('nameGo'), msg = $('nameMsg');
    inp.focus();
    inp.addEventListener('input', () => {
      const v = inp.value.trim();
      const bad = /[<>{}\\]/.test(v);
      go.disabled = bad;
      msg.className = bad ? 'err' : '';
      msg.textContent = bad ? '이름에 쓸 수 없는 기호가 있어.' : v ? `모두가 "${v}${P.hasBatchim(v) ? '아' : '야'}" 하고 부를 거야.` : '최대 6자. 모든 인물이 이 이름으로 부른다.';
    });
    $('nameForm').addEventListener('submit', e => {
      e.preventDefault();
      if (go.disabled) return;
      const v = inp.value.trim();
      if (!v) { nameRetry(); return; }
      P.cutscene(() => introScreen(v)); // 오프닝 영상 → 조작 안내 → 시작
    });
  }
  // 이름을 비워 두고 시작하려 하면: 다시 입력하게 한다
  function nameRetry() {
    show(`<div class="dialog" role="alertdialog" aria-labelledby="nrMsg"><p id="nrMsg" style="line-height:1.8">이름을 1글자 이상 입력해 줘.<br><span style="color:#8d9ba1;font-size:16px">모든 인물이 이 이름으로 너를 부른다.</span></p>
      <div class="ovbtns"><button type="button" class="main" id="nrGo">다시 입력하기</button></div></div>`);
    $('nrGo').onclick = nameScreen;
    $('nrGo').focus();
  }
  function introScreen(name) {
    const ch = P.chapters[1];
    show(`<div class="ovcard"><div class="ko">CHAPTER 01</div><h2 class="logo" style="font-size:34px">${esc(ch.title)}</h2>${ch.intro.map(l => `<p style="margin:8px auto">${esc(l)}</p>`).join('')}
      <div class="ovbtns"><button type="button" class="main" id="ovStart">시작하기</button></div>
      <div class="keys"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 이동</span><span><kbd>Shift</kbd> 달리기</span><span><kbd>E</kbd> 조사·수색</span><span><kbd>F</kbd> 손전등</span><span><kbd>Q</kbd> 밀치기</span><span><kbd>C</kbd> 웅크리기</span><span><kbd>I</kbd> 소지품</span><span><kbd>1</kbd>~<kbd>5</kbd> 빠른 사용</span><span><kbd>M</kbd> 종이 지도</span><span><kbd>P</kbd> 휴대폰 화면</span></div>
      <p style="font-size:12px">감염자는 덮치기 전에 팔을 뻗는다. 그 틈에 피하거나 <kbd>Q</kbd>로 밀쳐 내고, 붙잡히면 <kbd>A</kbd>·<kbd>D</kbd>를 번갈아 눌러 뿌리친다.</p>
      <p style="font-size:12px">허기와 갈증은 시간이 지나면 오른다. 휴대폰 배터리는 앱을 쓸수록 닳고, 0%가 되면 아무 연락도 받을 수 없다.</p></div>`);
    $('ovStart').onclick = () => { P.applyDisplay(); boot(P.newState(name), true); };
  }

  function boot(state, fresh) {
    P.state = state;
    if (!fresh && state.hp <= 0) state.hp = 40;
    P.Z.init(fresh ? null : state.zombies);
    P.W.grab = null; P.W.crouch = false; P.W.shoveCd = 0; P.W.iframes = 0; P.W.fade = fresh ? 1 : 0;
    if (P.ui.talking()) P.ui.closeTalk();
    P.ui.resetHud(); P.ui.close();
    P.trade.init();
    $('zone').textContent = state.zone;
    P.ui.quick(); P.phone.home(); P.phone.refresh();
    P.W.say(fresh ? (P.chapters[1].startSay || '휴대폰이 요란하게 울린다.') : '이어서 진행한다. 지금 할 일: ' + P.story.goal());
    hide();
    P.save();
    P.beep('msg');
  }

  P.gameOver = function (cause) {
    if (P.paused && $('overlay').classList.contains('on')) return;
    P.paused = true;
    const sv = P.loadSave();
    const inf = cause === 'infection';
    if (inf) { const s = P.state; s.flags.ending_infected = true; }
    const T = {
      infection: ['INFECTED', '마지막 체온', '열이 끝없이 오른다. 흐려지는 화면 위로 시온의 이름이 떠 있다. 보내지 못한 메시지가 입력창에 남았다.'],
      bleed: ['SIGNAL LOST', '신호 끊김', '피가 멈추지 않았다. 휴대폰 화면 위로 "읽지 않은 메시지"가 계속 쌓여 간다.'],
      hurt: ['SIGNAL LOST', '신호 끊김', '휴대폰 화면 위로 "읽지 않은 메시지"가 계속 쌓여 간다.']
    }[cause] || ['SIGNAL LOST', '신호 끊김', '휴대폰 화면 위로 "읽지 않은 메시지"가 계속 쌓여 간다.'];
    setTimeout(() => {
      show(`<div class="ovcard"><div class="ko" style="color:#ff8a7c">${T[0]}</div><h2 class="logo" style="font-size:44px">${T[1]}</h2>${inf ? '<div class="ko" style="font-size:13px">감염 엔딩</div>' : ''}<p>${T[2]}</p><div class="ovbtns">${sv ? '<button type="button" class="main" id="ovRetry">마지막 저장에서 다시</button>' : ''}<button type="button" id="ovTitle">타이틀로</button></div></div>`);
      if (sv) $('ovRetry').onclick = () => { const st = P.loadSave(); if (st.infection >= 95) st.infection = 60; if (st.hp <= 5) st.hp = 40; boot(st, false); };
      $('ovTitle').onclick = titleScreen;
    }, 700);
  };

  P.chapterEnd = function () {
    const s = P.state;
    if (s.chapterDone) return;
    s.chapterDone = true; P.save();
    const r = P.relation.summary(), end = P.relation.pickEnding();
    const route = { together: '모두와 옥상에서 버틴다', sion: '시온에게만 약속했다', ara: '아라부터 구하기로 했다' }[s.flags.ch1_route] || '-';
    show(`<div class="ovcard"><div class="ko">CHAPTER 01 COMPLETE</div><h2 class="logo" style="font-size:34px">끊긴 신호</h2>
      <p>${esc(s.name)}의 첫 번째 밤이 지나가고 있다. 옥상으로 이어지는 비상계단 위에서, 누군가 오고 있다.</p>
      <div class="ovstats"><div>시온과의 관계<b>${esc(r.sion.status)}</b>신뢰 ${Math.round(r.sion.trust)} · 호감 ${Math.round(r.sion.affection)}</div><div>마지막 선택<b>${esc(route)}</b>선택 ${s.log.length}번</div><div>한서윤<b>${esc(r.seoyun.status)}</b>신뢰 ${Math.round(r.seoyun.trust)}</div><div>강아라<b>${esc(r.ara.status)}</b>신뢰 ${Math.round(r.ara.trust)}</div></div>
      <p>${end && end.who === 'sion' ? `지금 이대로라면… <b style="color:#9be5c9">「${esc(end.title)}」</b><br>` : '엔딩은 마지막 챕터까지 쌓인 선택으로 결정됩니다.<br>'}2챕터 「출입 기록」에서 이어집니다.</p>
      <div class="ovbtns"><button type="button" class="main" id="ovRoam">계속 둘러보기</button><button type="button" id="ovReset">처음부터 다시</button></div></div>`);
    $('ovRoam').onclick = hide;
    $('ovReset').onclick = () => { P.clearSave(); location.reload(); };
  };

  /* ── 입력: 한글 입력기가 켜져 있어도 동작하도록 키 위치(e.code)로 판단한다 ── */
  const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ShiftLeft: 'run', ShiftRight: 'run' };
  P.toggleLight = function (phoneOnly) {
    const s = P.state; if (!s) return;
    if (!phoneOnly && P.inv.has('flashlight') && (s.flashOn || s.flashCharge > 0)) {
      s.flashOn = !s.flashOn; s.light = false;
      P.W.say(s.flashOn ? '손전등을 켰다. (건전지 ' + Math.round(s.flashCharge) + '%)' : '손전등을 껐다.');
      return;
    }
    if (!s.light && (P.surv.dead() || s.battery <= 2)) { P.W.say('휴대폰 배터리가 없어서 손전등을 켤 수 없다.'); return; }
    s.light = !s.light; s.flashOn = false;
    if (s.light && !s.phone.screen) s.phone.screen = true;
    P.W.say(s.light ? '휴대폰 손전등을 켰다. 멀리까지 보이지만 배터리가 빨리 닳는다.' : '손전등을 껐다.');
    P.phone.status();
  };
  document.addEventListener('keydown', e => {
    if (e.code === 'F10') { e.preventDefault(); if (!e.repeat) P.fullscreen(); return; }
    if (e.target.closest('input,textarea,select') || !P.state || P.paused) return;
    const c = e.code;
    // 붙잡혔을 때: A·D(←·→)를 번갈아 눌러 뿌리치기
    if (P.W.grab && !e.repeat && (c === 'KeyA' || c === 'ArrowLeft' || c === 'KeyD' || c === 'ArrowRight')) P.W.mash(c === 'KeyA' || c === 'ArrowLeft' ? 'left' : 'right');
    if (KEYMAP[c]) { P.W.keys[KEYMAP[c]] = true; if (c.startsWith('Arrow')) e.preventDefault(); return; }
    if (c === 'Tab') e.preventDefault();
    if (e.repeat) return;
    if (c === 'KeyE' || c === 'Space') { e.preventDefault(); if (P.ui.panelOpen()) P.ui.close(); else P.W.interact(); }
    else if (c === 'KeyF') P.toggleLight();
    else if (c === 'KeyQ') P.W.shove();
    else if (c === 'KeyC') P.W.toggleCrouch();
    else if (c === 'KeyI' || c === 'Tab') P.ui.openInv();
    else if (c === 'KeyM') P.ui.openMap();
    else if (c === 'KeyP') P.phone.power();
    else if (c === 'Escape') { if (P.ui.panelOpen()) P.ui.close(); else P.phone.back(); }
    else if (/^Digit[1-5]$/.test(c)) P.W.useItem(+c.slice(5) - 1);
  });
  document.addEventListener('keyup', e => { if (KEYMAP[e.code]) P.W.keys[KEYMAP[e.code]] = false; });
  window.addEventListener('blur', () => { P.W.keys = {}; });
  document.querySelectorAll('#dpad button').forEach(b => {
    const d = b.dataset.dir;
    const on = e => { e.preventDefault(); if (P.W.grab && (d === 'left' || d === 'right')) P.W.mash(d); P.W.keys[d] = true; b.classList.add('held'); try { b.setPointerCapture(e.pointerId); } catch (er) { } };
    const off = () => { P.W.keys[d] = false; b.classList.remove('held'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  });
  $('btnInteract').onclick = () => P.state && !P.paused && P.W.interact();
  $('btnInv').onclick = () => P.state && !P.paused && P.ui.openInv();
  $('btnMap').onclick = () => P.state && !P.paused && P.ui.openMap();
  $('btnLight').onclick = () => P.toggleLight();
  $('btnShove').onclick = () => P.state && !P.paused && P.W.shove();
  $('btnCrouch').onclick = () => P.state && !P.paused && P.W.toggleCrouch();

  /* ── 루프 ── */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const s = P.state;
    if (s && !P.paused) {
      s.elapsed += dt * 1000;
      s.minutes += dt / 6;
      P.W.update(dt); P.Z.update(dt); P.surv.update(dt);
      if (!P.paused) { P.story.update(dt); P.trade.update(dt); P.ui.update(); }
      autosave -= dt;
      if (autosave <= 0 && s.threat < 0.3 && s.hp > 0) { autosave = 15; P.save(); }
    }
    if (s) { P.W.render(); P.phone.tick(dt); P.ui.hud(); }
    requestAnimationFrame(frame);
  }

  /* ── 기존 프로토타입 함수 이름 유지 ── */
  window.move = (dx, dy) => { if (!P.state) return; const o = { x: P.state.px, y: P.state.py }; P.W.moveBody(o, dx * 0.45, dy * 0.45, 0.3); P.state.px = o.x; P.state.py = o.y; };
  window.interact = () => P.W.interact();
  window.usePhone = () => P.phone.open('messages');
  window.openInventory = () => P.ui.openInv();
  window.say = t => P.toast(t);
  window.openApp = id => P.phone.open(id);
  window.closeApp = () => P.phone.home();
  window.finalChoice = () => P.story.tryFinish();
  window.finishEnding = () => P.chapterEnd();
  window.resetGame = () => { P.clearSave(); location.reload(); };
  window.save = () => P.save();
  window.load = () => { const s = P.loadSave(); if (s) boot(s, false); };

  P.W.init();
  P.phone.init();
  titleScreen();
  requestAnimationFrame(frame);
})(window.POL);

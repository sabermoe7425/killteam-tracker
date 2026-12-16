/* ============================================================================
   KILL TEAM 3RD (KT24) v6.26 - 라이트 룰 입문 튜토리얼 전용 모듈 (tutorial.js)
   3챕터 · 10단계 정밀 체험 코스 + 자유 사거리·시야선 실험실 (순수 KT24 라이트 룰)
   * 선행 로드 필수: data.js, app.js *
   ============================================================================ */

// ============================================================================
// 13-D. 킬팀 라이트 룰 정밀 체험 튜토리얼 (3챕터 · 10단계 + 자유 사거리·시야선 실험실)
//       * 팩션 특수효과 제외 · 순수 KT24 라이트 룰 + 실제 앱 조작법 연동 *
// ============================================================================
const TUT_BOARD_W = 18; // 18인치 x 12인치 미니 킬존 (1" = 20px, viewBox 360x240)
const TUT_BOARD_H = 12;
const TUT_SCALE = 20;

const TUT_TERRAINS = [
  { id: 'vantage', type: 'vantage', label: '고지', x: 2.2, y: 1.0, w: 3.6, h: 2.6 },
  { id: 'light1',  type: 'light',   label: '저밀도 엄폐',    x: 4.8, y: 5.4, w: 2.8, h: 0.7 },
  { id: 'heavy1',  type: 'heavy',   label: '고밀도 엄폐',    x: 8.8, y: 2.2, w: 0.9, h: 5.2 },
  { id: 'light2',  type: 'light',   label: '저밀도 엄폐',    x: 12.2, y: 7.0, w: 0.7, h: 3.0 }
];
const TUT_OBJECTIVE = { x: 9.2, y: 9.9, r: 1.0 };

const TUT_CHAPTERS = [
  { id: 0, title: 'Ch.0 전투 준비',   steps: [-1] },
  { id: 1, title: 'Ch.1 기본·플로이', steps: [0, 1, 2, 3] },
  { id: 2, title: 'Ch.2 전투 판정',   steps: [4, 5, 6, 7] },
  { id: 3, title: 'Ch.3 승리와 실전', steps: [8, 9, 10] }
];

let tutReturnView = 'home';
let tut = null;

function createTutorialBaseModels() {
  return [
    { id: 'a1', team: 'my',    name: '아군 소총수', role: '사격형', x: 3.2, y: 7.6, hp: 12, maxHp: 12, ap: 3, maxAp: 3, order: 'conceal', ready: true,  sv: '3+', m: 6, icon: '소', usedActions: [] },
    { id: 'a2', team: 'my',    name: '아군 돌격병', role: '근접형', x: 6.2, y: 9.2, hp: 12, maxHp: 12, ap: 3, maxAp: 3, order: 'engage',  ready: true,  sv: '3+', m: 6, icon: '돌', usedActions: [] },
    { id: 'e1', team: 'enemy', name: '적군 저격수', role: '은폐형', x: 13.6, y: 8.6, hp: 8,  maxHp: 8,  ap: 2, maxAp: 2, order: 'conceal', ready: true,  sv: '4+', m: 6, icon: '저', usedActions: [] },
    { id: 'e2', team: 'enemy', name: '적군 보병',   role: '교전형', x: 13.6, y: 5.2, hp: 8,  maxHp: 8,  ap: 2, maxAp: 2, order: 'engage',  ready: true,  sv: '4+', m: 6, icon: '보', usedActions: [] }
  ];
}

function initTutorialState(mode = 'course', stepIdx = -1) {
  tut = {
    mode,
    step: stepIdx,
    completedSteps: tut && Array.isArray(tut.completedSteps) ? tut.completedSteps.slice() : [],
    models: createTutorialBaseModels(),
    selectedId: 'a1',
    targetId: 'e1',
    ctrlTab: 'defense',
    weaponRange: 0,
    moveMode: '',
    moveTarget: null,
    lastMoveCalc: null,
    subDone: {},
    combatBox: null,
    cp: 3,
    vpCrit: 0,
    vpTac: 1,
    primaryOp: '',
    initRoll: null,
    objCaptured: false,
    counteractedDone: false,
    turnEnded: false,
    tpAdvanced: false,
    skirmishLog: [],
    sandboxMoveId: 'a1',
    sandboxMoveType: 'free',
    sandboxPortableCover: false,
    sandboxStunResult: '',
    ployDemo: { phase: 'strategy', stratActive: false, ffUsed: false, cmdRerollUsed: 0 },
    prep: {
      equip: '',
      critOp: '',
      tacOp: '',
      primaryOp: '',
      primaryLocked: false,
      deployed: false,
      scouting: ''
    },
    full4: null
  };
  if (mode === 'course') {
    setupTutorialStep(stepIdx);
  } else if (mode === 'full4tp') {
    initTutorialFull4Tp();
  } else {
    tut.selectedId = 'a1';
    tut.targetId = 'e1';
    tut.sandboxMoveId = 'a1';
    tut.sandboxMoveType = 'free';
    tut.weaponRange = 0;
    tut.lastMoveCalc = null;
    tut.models[0].x = 3.6; tut.models[0].y = 6.8; tut.models[0].order = 'engage';
    tut.models[1].x = 6.2; tut.models[1].y = 9.4; tut.models[1].order = 'engage';
    tut.models[2].x = 13.5; tut.models[2].y = 8.4; tut.models[2].order = 'conceal';
    tut.models[3].x = 13.5; tut.models[3].y = 4.6; tut.models[3].order = 'engage';
  }
}

function setupTutorialStep(idx) {
  if (!tut) return;
  tut.step = idx;
  tut.models = createTutorialBaseModels();
  tut.moveMode = '';
  tut.moveTarget = null;
  tut.subDone = {};
  tut.combatBox = null;
  tut.weaponRange = 0;
  tut.cp = 3;
  tut.vpCrit = 0;
  tut.vpTac = 1;
  tut.primaryOp = '';
  tut.initRoll = null;
  tut.objCaptured = false;
  tut.counteractedDone = false;
  tut.turnEnded = false;
  tut.tpAdvanced = false;
  tut.skirmishLog = [];
  tut.lastMoveCalc = null;
  tut.ployDemo = { phase: 'strategy', stratActive: false, ffUsed: false, cmdRerollUsed: 0 };

  const m = (id) => tut.models.find(x => x.id === id);

  if (idx === -1) {
    // Ch.0 전투 준비 5단계 (로스터/장비 → Crit/Tac Op → Primary 잠금 → 배치 → 정찰)
    tut.selectedId = 'a1';
    tut.targetId = null;
    tut.prep = { equip: '', critOp: '', tacOp: '', primaryOp: '', primaryLocked: false, deployed: false, scouting: '' };
    m('a1').x = 1.6; m('a1').y = 4.6; m('a1').order = 'conceal';
    m('a2').x = 1.6; m('a2').y = 8.4; m('a2').order = 'conceal';
    m('e1').x = 16.4; m('e1').y = 8.2; m('e1').order = 'conceal';
    m('e2').x = 16.4; m('e2').y = 4.2; m('e2').order = 'conceal';
  } else if (idx === 0) {
    // 1단계: 게임 구조 · 선공 · CP
    tut.selectedId = 'a1';
    tut.targetId = null;
    tut.ctrlTab = 'move';
    m('a1').x = 2.6; m('a1').y = 7.4; m('a1').order = 'conceal';
    m('a2').x = 2.6; m('a2').y = 9.8; m('a2').order = 'conceal';
    m('e1').x = 15.2; m('e1').y = 8.4; m('e1').order = 'conceal';
    m('e2').x = 15.2; m('e2').y = 5.0; m('e2').order = 'conceal';
  } else if (idx === 1) {
    // 2단계(신규): 전략 플로이 vs 총력전 플로이 체험
    tut.selectedId = 'a1'; tut.targetId = 'e2'; tut.cp = 3;
    m('a1').x = 5.2; m('a1').y = 6.6; m('a1').order = 'engage';
    m('a2').x = 4.4; m('a2').y = 9.4; m('a2').order = 'engage';
    m('e1').x = 13.8; m('e1').y = 8.4; m('e1').order = 'conceal';
    m('e2').x = 12.6; m('e2').y = 5.4; m('e2').order = 'engage';
  } else if (idx === 2) {
    // 3단계: 명령(은폐/교전) & 왜 멀리서 사격이 불가능할까? (은폐 차단 + 사거리 6" 초과)
    tut.selectedId = 'a1';
    tut.targetId = null;
    tut.ctrlTab = 'defense';
    tut.weaponRange = 6; // 처음엔 단거리 6" 무기 장착 상태로 시작해 사거리 초과 체험!
    m('a1').x = 3.2; m('a1').y = 7.4; m('a1').order = 'conceal';
    m('a2').x = 2.4; m('a2').y = 10.2; m('a2').order = 'conceal';
    m('e1').x = 13.5; m('e1').y = 8.6; m('e1').order = 'conceal'; // 저밀도 엄폐2 1" 뒤 은폐
    m('e2').x = 13.6; m('e2').y = 5.0; m('e2').order = 'engage';  // 거리 ~10.7" (6" 단거리 초과, 무제한 라이플 가능!)
  } else if (idx === 3) {
    // 3단계: 이동 4종(재배치·대시·돌격·후퇴)과 병행 금지
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'move';
    m('a1').x = 2.4; m('a1').y = 8.6; m('a1').order = 'engage'; m('a1').ap = 3;
    m('a2').x = 2.4; m('a2').y = 10.8;
    m('e1').x = 14.2; m('e1').y = 8.6; m('e1').order = 'conceal';
    m('e2').x = 12.0; m('e2').y = 5.0; m('e2').order = 'engage';
    tut.moveTarget = { x: 6.0, y: 6.6, label: '엄폐 뒤 (6" 내)' };
  } else if (idx === 4) {
    // 4단계: 사격 주사위 상쇄(일반 1:1 / 치명 2:1) & 엄폐 자동 방어
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'attack';
    m('a1').x = 6.0; m('a1').y = 6.6; m('a1').order = 'engage'; m('a1').ap = 2;
    m('a2').x = 3.2; m('a2').y = 9.8;
    m('e1').x = 14.4; m('e1').y = 3.2; m('e1').order = 'conceal';
    m('e2').x = 13.5; m('e2').y = 8.4; m('e2').order = 'engage'; m('e2').hp = 8; // 저밀도 엄폐2 뒤 교전
  } else if (idx === 5) {
    // 5단계: 차폐(Obscured) 강등 체험 & 고지대(Vantage)
    tut.selectedId = 'a1';
    tut.targetId = 'e1';
    tut.ctrlTab = 'attack';
    m('a1').x = 4.2; m('a1').y = 4.6; m('a1').order = 'engage'; m('a1').ap = 3;
    m('a2').x = 3.0; m('a2').y = 10.0;
    m('e1').x = 13.8; m('e1').y = 4.6; m('e1').order = 'engage'; m('e1').hp = 8; // 고밀도 엄폐1 너머(>1" 떨어짐 -> 차폐!)
    m('e2').x = 14.6; m('e2').y = 8.8; m('e2').order = 'conceal';
    tut.moveTarget = { x: 4.0, y: 2.3, label: '고지 등반' };
  } else if (idx === 6) {
    // 6단계: 부상(Injured) 페널티 & CP 지휘 리롤
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'attack';
    tut.cp = 2;
    m('a1').x = 6.2; m('a1').y = 6.6; m('a1').order = 'engage'; m('a1').hp = 5; m('a1').ap = 2; // 5/12W 부상!
    m('a2').x = 3.0; m('a2').y = 10.0;
    m('e1').x = 14.6; m('e1').y = 3.2; m('e1').order = 'conceal';
    m('e2').x = 11.4; m('e2').y = 6.6; m('e2').order = 'engage'; m('e2').hp = 6; // 개활지 노출
  } else if (idx === 7) {
    // 7단계: 돌격(8") & 근접전(타격 vs 패리)
    tut.selectedId = 'a2';
    tut.targetId = 'e2';
    tut.ctrlTab = 'move';
    m('a1').x = 4.0; m('a1').y = 2.3; m('a1').order = 'engage';
    m('a2').x = 6.2; m('a2').y = 8.8; m('a2').order = 'engage'; m('a2').ap = 3;
    m('e1').x = 14.5; m('e1').y = 3.5; m('e1').order = 'conceal';
    m('e2').x = 12.6; m('e2').y = 8.8; m('e2').order = 'engage'; m('e2').hp = 7;
    tut.moveTarget = { x: 11.7, y: 8.8, label: '돌격 (1" 진입)' };
  } else if (idx === 8) {
    // 8단계: 목표물 점령 & 승리 점수(Crit / Tac / Kill / Primary Op)
    tut.selectedId = 'a2';
    tut.targetId = 'e1';
    tut.ctrlTab = 'move';
    m('a1').x = 4.0; m('a1').y = 2.3; m('a1').order = 'engage'; m('a1').ready = false; m('a1').ap = 0;
    m('a2').x = 9.2; m('a2').y = 9.8; m('a2').order = 'engage'; m('a2').ap = 1;
    m('e1').x = 14.0; m('e1').y = 4.0; m('e1').order = 'conceal';
    m('e2').x = 12.6; m('e2').y = 8.8; m('e2').hp = 0; m('e2').ready = false; m('e2').ap = 0;
  } else if (idx === 9) {
    // 9단계: 대응(Counteract) & 턴 종료 · 다음 TP
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'attack';
    m('a1').x = 4.0; m('a1').y = 2.3; m('a1').order = 'engage'; m('a1').ready = false; m('a1').ap = 0; // 완료 상태 교전 요원!
    m('a2').x = 9.2; m('a2').y = 9.8; m('a2').order = 'conceal'; m('a2').ready = false; m('a2').ap = 0;
    m('e1').x = 14.2; m('e1').y = 3.6; m('e1').order = 'conceal'; m('e1').ready = false; m('e1').ap = 0;
    m('e2').x = 11.6; m('e2').y = 5.4; m('e2').order = 'engage'; m('e2').ready = true;  m('e2').hp = 6;
  } else {
    // 10단계: 미니 1턴 실전 모의전 (졸업 시험: 아군 2 vs 적군 2)
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'move';
    m('a1').x = 3.0; m('a1').y = 6.8; m('a1').order = 'engage'; m('a1').ap = 3; m('a1').ready = true;
    m('a2').x = 5.2; m('a2').y = 9.8; m('a2').order = 'engage'; m('a2').ap = 3; m('a2').ready = true;
    m('e1').x = 13.6; m('e1').y = 8.4; m('e1').order = 'conceal'; m('e1').hp = 6; m('e1').ready = true;
    m('e2').x = 12.0; m('e2').y = 5.4; m('e2').order = 'engage';  m('e2').hp = 6; m('e2').ready = true;
    tut.skirmishLog = ['미니 실전 모의전 시작! 배운 룰로 아군 2명을 자유롭게 조작해 1턴을 완주하세요.'];
  }
}

function openTutorialMode(mode = 'course') {
  closeLeftDrawer();
  if (currentActiveView !== 'tutorial') {
    tutReturnView = currentActiveView || state.view || 'factions';
  }
  if (!tut) initTutorialState(mode, mode === 'course' ? -1 : 0);
  else {
    tut.mode = mode;
    if (mode === 'course') setupTutorialStep(typeof tut.step === 'number' ? tut.step : -1);
    else if (mode === 'full4tp' && !tut.full4) initTutorialFull4Tp();
  }
  const backBtn = document.getElementById('tut-exit-btn');
  if (backBtn) {
    backBtn.textContent = tutReturnView === 'tracker' ? '← 운드표로' : (tutReturnView === 'home' ? '← 홈으로' : '← 돌아가기');
  }
  goToView('tutorial');
  toast('킬팀 입문 튜토리얼 · 준비 4단계 · 이동 동적 계산 · 4 전환점 완주 (본 전투 데이터 유지)');
}

function exitTutorialMode() {
  const dest = (tutReturnView && tutReturnView !== 'tutorial') ? tutReturnView : 'home';
  goToView(dest);
}

function switchTutorialMode(mode) {
  if (!tut) initTutorialState(mode, mode === 'course' ? -1 : 0);
  else {
    tut.mode = mode;
    if (mode === 'course') setupTutorialStep(typeof tut.step === 'number' ? tut.step : -1);
    else if (mode === 'full4tp') {
      if (!tut.full4) initTutorialFull4Tp();
    } else {
      tut.moveMode = '';
      tut.combatBox = null;
      tut.weaponRange = 0;
      tut.lastMoveCalc = null;
      tut.sandboxMoveType = 'free';
      tut.selectedId = 'a1';
      tut.targetId = 'e1';
      tut.sandboxMoveId = 'a1';
    }
  }
  renderTutorialView();
}

function selectTutorialChapter(chapIdx) {
  const ch = TUT_CHAPTERS[chapIdx] || TUT_CHAPTERS[0];
  selectTutorialStep(ch.steps[0]);
}

function selectTutorialStep(idx) {
  if (!tut) initTutorialState('course', idx);
  tut.mode = 'course';
  setupTutorialStep(idx);
  renderTutorialView();
}

// --- 2D 기하학: 점-사각형 거리 & 선분-사각형 교차 판정 ---
function distPointToRect(px, py, r) {
  const dx = Math.max(r.x - px, 0, px - (r.x + r.w));
  const dy = Math.max(r.y - py, 0, py - (r.y + r.h));
  return Math.hypot(dx, dy);
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function segIntersectsSeg(ax, ay, bx, by, cx, cy, dx, dy) {
  const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) => (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return (ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy)) &&
         (ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy));
}

function segIntersectsRect(x1, y1, x2, y2, r) {
  if (pointInRect(x1, y1, r) || pointInRect(x2, y2, r)) return true;
  const rx2 = r.x + r.w, ry2 = r.y + r.h;
  return segIntersectsSeg(x1, y1, x2, y2, r.x, r.y, rx2, r.y) ||
         segIntersectsSeg(x1, y1, x2, y2, rx2, r.y, rx2, ry2) ||
         segIntersectsSeg(x1, y1, x2, y2, rx2, ry2, r.x, ry2) ||
         segIntersectsSeg(x1, y1, x2, y2, r.x, ry2, r.x, r.y);
}

// 순수 라이트 룰 사격 가능 여부 · 사거리 · 엄폐 · 차폐 · 고지대 판정 엔진
function evalTutorialLOS(atk, def, weaponRange = 0) {
  if (!atk || !def) return null;
  const rawDist = Math.hypot(def.x - atk.x, def.y - atk.y);
  const dist = Math.round(rawDist * 10) / 10;
  const vantageRect = TUT_TERRAINS.find(t => t.type === 'vantage');
  const atkVantage = vantageRect ? pointInRect(atk.x, atk.y, vantageRect) : false;
  const defVantage = vantageRect ? pointInRect(def.x, def.y, vantageRect) : false;
  const isVantage = atkVantage && !defVantage;

  let hasCover = false;
  let coverType = '';
  let isObscured = false;

  TUT_TERRAINS.forEach(t => {
    if (t.type !== 'light' && t.type !== 'heavy') return;
    const dAtk = distPointToRect(atk.x, atk.y, t);
    const dDef = distPointToRect(def.x, def.y, t);
    const crosses = segIntersectsRect(atk.x, atk.y, def.x, def.y, t);
    if (crosses && dDef <= 1.25 && rawDist > 2.0) {
      hasCover = true;
      if (t.type === 'heavy') coverType = 'heavy';
      else if (!coverType) coverType = 'light';
    }
    if (t.type === 'heavy' && crosses && dAtk > 1.05 && dDef > 1.05) {
      isObscured = true;
    }
  });

  const blockReasons = [];
  let vantageOverride = false;
  let outOfRange = false;

  // 1) 공격자 은폐 명령 체크
  if (atk.order === 'conceal') {
    blockReasons.push('공격자 은폐 상태: 무성 무기가 아니면 교전 명령으로 바꿔야 사격할 수 있습니다.');
  }
  // 2) 1" 장악 범위 체크
  if (rawDist <= 1.08) {
    blockReasons.push('적 장악 범위(1") 내 근접 교전 중: 너무 가까워서 사격할 수 없습니다. 근접전만 가능합니다.');
  }
  // 3) 무기 사거리(Range) 제한 체크 (멀리 떨어져서 못 쏘는 대표적인 이유!)
  if (weaponRange > 0 && rawDist > weaponRange + 0.05) {
    outOfRange = true;
    blockReasons.push(`무기 사거리 초과 (현재 ${dist}" > 무기 사거리 ${weaponRange}"): 피스톨·샷건·화염방사기처럼 Range 제한이 있는 무기는 사거리 밖 적을 쏠 수 없습니다. 더 가까이 이동하거나 사거리 무제한 무기를 쓰세요.`);
  }
  // 4) 엄폐 뒤 은폐 타겟 지정 불가 (멀리 떨어져 있고 시야에 보여도 못 쏘는 대표적인 이유!)
  if (def.order === 'conceal' && hasCover && rawDist > 2.0) {
    if (isVantage && coverType === 'light') {
      vantageOverride = true;
    } else {
      blockReasons.push(`엄폐 뒤 은폐 대상 불가 (거리 ${dist}" > 2"): 대상이 ${coverType==='heavy'?'고밀도 엄폐':'저밀도 엄폐'} 1" 이내에서 은폐 중이면 2" 밖에서 사격 대상으로 지정할 수 없습니다. (해법: 2" 안으로 접근하거나, 엄폐가 안 걸리는 측면으로 우회하거나, 저밀도 엄폐라면 고지에서 조준)`);
    }
  }

  const canShoot = blockReasons.length === 0;
  const blockedReason = blockReasons[0] || '';

  let lineColor = '#10b981';
  let badgeText = '개활지 사격 가능';
  if (!canShoot) {
    lineColor = '#ef4444';
    if (rawDist <= 1.08) badgeText = '1" 근접 범위 (사격 불가)';
    else if (outOfRange) badgeText = `사거리 초과 (${dist}" > ${weaponRange}")`;
    else if (atk.order === 'conceal') badgeText = '공격자 은폐 중 (사격 불가)';
    else badgeText = '엄폐 뒤 은폐 대상 불가 (2" 초과)';
  } else if (isObscured) {
    lineColor = '#a855f7';
    badgeText = '차폐 (차폐 · 치명 강등/성공 -1)';
  } else if (vantageOverride) {
    lineColor = '#06b6d4';
    badgeText = '고지 은폐 관통 사격 (강화 엄폐 · 정확 미적용)';
  } else if (isVantage && def.order === 'engage') {
    lineColor = '#06b6d4';
    badgeText = '고지 사격 (교전 대상: 정확 1)';
  } else if (isVantage) {
    lineColor = '#06b6d4';
    badgeText = '고지 사격 (은폐 대상: 정확 미적용)';
  } else if (hasCover) {
    lineColor = '#f59e0b';
    badgeText = '엄폐 사격 (적 자동 방어 +1)';
  }

  return {
    dist,
    weaponRange,
    outOfRange,
    canShoot,
    blockedReason,
    blockReasons,
    hasCover,
    coverType,
    isObscured,
    isVantage,
    vantageAccurate: (isVantage && def.order === 'engage') ? 1 : 0,
    vantageOverride,
    lineColor,
    badgeText
  };
}


// --- 이동 동적 계산 엔진 (기본 M · 부상 -2" · 저밀도 엄폐 넘기/고지대 등반 비용 · 1" 장악 범위) ---
function evalTutorialMove(model, destX, destY, moveType) {
  const baseM = model.m || 6;
  const injured = model.hp < (model.maxHp / 2);
  const injPen = (injured && moveType !== 'dash') ? 2 : 0;
  const effM = Math.max(4, baseM - injPen);
  const maxDist = moveType === 'charge' ? (effM + 2) : (moveType === 'dash' ? 3 : effM);
  const rawDist = Math.hypot(destX - model.x, destY - model.y);

  const startInVantage = pointInRect(model.x, model.y, TUT_TERRAINS[0]);
  const endInVantage = pointInRect(destX, destY, TUT_TERRAINS[0]);
  let climbCost = 0;
  let traverseCost = 0;
  let heavyBlocked = false;
  const costReasons = [];

  if (!startInVantage && endInVantage) {
    climbCost = 2;
    costReasons.push('고지 등반(등반) +2"');
  }
  const lights = TUT_TERRAINS.filter(t => t.type === 'light');
  for (const lt of lights) {
    if (segIntersectsRect(model.x, model.y, destX, destY, lt) && !pointInRect(destX, destY, lt)) {
      traverseCost += 2;
      costReasons.push('저밀도 엄폐 넘기(넘기) +2"');
      break;
    }
  }
  const heavy = TUT_TERRAINS.find(t => t.type === 'heavy');
  if (heavy && segIntersectsRect(model.x, model.y, destX, destY, heavy)) {
    heavyBlocked = true;
    costReasons.push('고밀도 엄폐 벽 관통 불가 (우회 이동 필요)');
  }

  const totalCost = Math.round((rawDist + climbCost + traverseCost) * 10) / 10;
  const rawRound = Math.round(rawDist * 10) / 10;

  const enemies = tut.models.filter(e => e.team !== model.team && e.hp > 0);
  const startNearEnemy = enemies.find(e => Math.hypot(model.x - e.x, model.y - e.y) <= 1.08);
  const destNearEnemy = enemies.find(e => Math.hypot(destX - e.x, destY - e.y) <= 1.08);

  const blockers = [];
  if (heavyBlocked) blockers.push('고밀도 엄폐 벽을 가로지를 수 없습니다 (돌아서 이동)');
  if (moveType === 'dash' && climbCost > 0) blockers.push('KT24 공식 규칙: 질주(Dash) 중에는 등반(Climb)할 수 없습니다');
  if (moveType === 'charge' && model.order === 'conceal') blockers.push('은폐 상태에서는 돌격 불가');
  if (moveType === 'fallback' && !startNearEnemy) blockers.push('후퇴는 적 1" 장악 범위 안에서만 사용 가능');
  if ((moveType === 'reposition' || moveType === 'dash') && startNearEnemy) blockers.push('적 1" 장악 범위 안에서는 재배치/질주 불가 (후퇴 2AP 필요)');
  if (moveType !== 'charge' && destNearEnemy) blockers.push(`도착 지점이 [${destNearEnemy.name}]의 1" 장악 범위 안 (돌격만 진입 가능)`);
  if (moveType === 'charge' && !destNearEnemy) blockers.push('돌격은 적의 빨간 1" 장악 범위 안으로 도착해야 합니다');
  if (totalCost > maxDist + 0.15) {
    blockers.push(`이동 거리 초과 (${totalCost}" > 허용 ${maxDist}")`);
  }

  return {
    ok: blockers.length === 0,
    moveType,
    baseM,
    injured,
    injPen,
    effM,
    maxDist,
    rawDist: rawRound,
    climbCost,
    traverseCost,
    totalCost,
    costReasons,
    blockers
  };
}

function renderMoveCalcBoxHtml(model, moveType, calc) {
  if (!model) return '';
  const injured = model.hp < (model.maxHp / 2);
  const baseM = model.m || 6;
  const effRep = Math.max(4, baseM - (injured ? 2 : 0));
  const effChg = effRep + 2;
  return `
    <div class="move-calc-box space-y-1">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10px;color:var(--cyan);font-weight:900;">이동 동적 계산기 (${esc(model.name)})</span>
        <span class="badge ${injured?'badge-soft-red':'badge-emerald'} mono">${injured?'부상 M-2"':'정상 M '+baseM+'"'}</span>
      </div>
      <div class="move-calc-pills">
        <span class="badge badge-cyan mono">재배치 ${effRep}" (최소 4")</span>
        <span class="badge badge-cyan mono">질주 3" (등반 불가)</span>
        <span class="badge badge-orange mono">돌격 ${effChg}"</span>
        <span class="badge mono">등반 +2" · 낙하 2"무시 · 점프 4"</span>
      </div>
      ${calc ? `
        <div style="margin-top:5px;padding:6px 8px;border-radius:8px;background:${calc.ok?'rgba(16,185,129,0.12)':'rgba(239,68,68,0.14)'};border:1px solid ${calc.ok?'rgba(16,185,129,0.5)':'rgba(239,68,68,0.6)'};">
          <div style="font-weight:800;color:${calc.ok?'#a7f3d0':'#fecaca'};">
            ${calc.ok ? '이동 가능' : '이동 불가'}: 직선 ${calc.rawDist}"${calc.climbCost?` + 등반 ${calc.climbCost}"`:''}${calc.traverseCost?` + 넘기 ${calc.traverseCost}"`:''} = <b>${calc.totalCost}"</b> / 허용 <b>${calc.maxDist}"</b>
          </div>
          ${calc.costReasons.length ? `<div style="font-size:10px;color:#fde68a;margin-top:2px;">지형 보정: ${calc.costReasons.join(' · ')}</div>` : ''}
          ${calc.blockers.length ? `<div style="font-size:10.5px;color:#fca5a5;margin-top:2px;">• ${calc.blockers.map(b => esc(b)).join('<br>• ')}</div>` : ''}
        </div>
      ` : `<div style="font-size:10.5px;color:var(--muted);">이동 행동 선택 후 보드 빈 곳을 터치하면 직선 거리 + 지형 비용(등반/넘기) + 1" 장악 범위를 동적 계산합니다.</div>`}
    </div>`;
}

function getTutorialStepMeta(idx) {
  if (idx === -1) {
    return {
      num: 0, chap: 0, short: '⓪ 준비 4단계',
      title: '전투 준비 · 핵심 임무 · 장비 · 비공개 인가작전 이해하기',
      rule: '전환점 1을 시작하기 전에 양 팀이 ① 공통 핵심 임무(Crit Op · 공개) & 장비 4종(공개) → ② 비공개 인가작전(전술 임무 Tac Op + 주요 작전 Primary Op) 순서로 준비합니다. 핵심 임무를 보고 장비를 고른 뒤, 상대에게 숨기는 비밀 작전을 잠그는 흐름입니다.',
      appTip: '실제 앱 [전투 준비] 팝업에서도 1번 팀(장비→인가작전)을 먼저 마친 뒤 2번 팀(장비→인가작전) 순서로 이어집니다.',
      tasks: [
        { key: 'prepEquip',   text: '① 공통 핵심 임무 확인 & 전투 장비(최대 4종·공개) 1종 선택' },
        { key: 'prepOps',     text: '② 공통 핵심 임무 & 비공개 전술 임무(Tac Op) 선택' },
        { key: 'prepPrimary', text: '③ 비공개 주요 작전(Primary Op) 선택 후 [비공개 잠금] 확정' },
        { key: 'prepDeploy',  text: '④ 전장 드롭존 배치 & 초기 은폐(Conceal) 명령 확인' }
      ]
    };
  }
  const list = [
    {
      num: 1, chap: 1, short: '① 주도권·CP', title: '1단계 · 게임 구조(TP 1~4) · 주도권 보정 카드 · CP',
      rule: '킬팀 한 판은 4번의 전환점(TP 1~4)로 진행됩니다. 2025~2026 공식 규칙에서는 정찰 단계 대신 [주도권 보정 카드]를 사용합니다(배치 패배 시 재굴림 카드, TP 1~3 주도권 패배 시 ±1/±2/±3 보정 카드 지급 · 6 초과/1 미만 가능). TP 2부터는 후공 팀에게 +2 CP(주도권 +1 CP)가 지급됩니다.',
      appTip: '실제 앱의 전략 단계 팝업에서도 배치 패배 재굴림 카드와 TP 1~3 패배 보정 카드(±1/±2/±3)가 자동으로 지급·사용됩니다.',
      tasks: [
        { key: 'rollInit',    text: '아래 전략 단계 카드에서 [주도권 1D6 굴리기]를 누르세요' },
        { key: 'useInitCard', text: '뒤처진 눈을 뒤집기 위해 [🃏 보정 카드 +2 사용]을 눌러 주도권 보정을 체험하세요' },
        { key: 'pickFirst',   text: '[내 팀 주도권 확정] 버튼을 눌러 주도권 차례를 시작하세요' }
      ]
    },
    {
      num: 2, chap: 1, short: '② 전략·화력플로이', title: '2단계 · 전략 플로이(Strategy) vs 총력전 플로이(Firefight)',
      rule: 'CP를 쓰는 플로이는 두 종류입니다. [전략 플로이]는 요원이 움직이기 전 "전략 단계"에 켜서 그 TP 끝까지 팀 전체에 지속 적용됩니다. 반면 [총력전 플로이]는 교전 도중 "총력전 단계"에 특정 순간 1회 즉발로 씁니다. (팩션 플로이는 TP당 각 1회 제한 · 공용 지휘 재굴림만 반복 가능)',
      appTip: '실제 앱에서는 전략 단계 팝업 3단계에서 전략 플로이를 켜고, 운드표·조종 창·전투 해결기의 [플로이] 버튼으로 총력전 플로이를 즉발 사용합니다.',
      tasks: [
        { key: 'useStratPloy',   text: '전략 단계에서 [전략 플로이: 집중 사격 (-1 CP)]을 발동해 "TP 끝까지 지속"을 확인하세요' },
        { key: 'enterFirefight', text: '[총력전 단계 진입]을 눌러 전략 플로이가 잠기는 타이밍 규칙을 확인하세요' },
        { key: 'useFfPloy',      text: '총력전 단계에서 [총력전 플로이: 긴급 엄폐 (-1 CP)]를 발동해 TP당 1회 제한을 확인하세요' },
        { key: 'useCmdReroll',   text: '공용 [↻ 지휘 재굴림 (-1 CP)]을 눌러 CP가 남으면 반복 가능한 공용 플로이 차이를 확인하세요' }
      ]
    },
    {
      num: 3, chap: 1, short: '③ 명령·사거리', title: '3단계 · 명령(은폐/교전) & 왜 멀리서 사격이 안 될까?',
      rule: '멀리 떨어진 적이 눈앞에 보여도 사격이 막히는 대표 이유는 ① 내가 은폐 상태, ② 적이 엄폐 1" 뒤 은폐(2" 초과), ③ 무기 사거리(사거리 6"/8") 초과입니다. 직접 세 가지를 하나씩 확인해 보세요.',
      appTip: '실제 앱 [공격·무장] 탭에서는 은폐 중 비소음 사격을 자동 차단하고, 무기 이름 아래 주황 배지(사거리 6" 등)를 터치하면 규칙 설명이 바로 뜹니다.',
      tasks: [
        { key: 'checkConcealBlock', text: '전장에서 은폐 중인 [적군 저격수]를 터치해 "공격자 은폐 + 엄폐 뒤 은폐" 사격 불가 사유를 확인하세요' },
        { key: 'switchEngage',      text: '조종 창에서 내 요원을 [교전] 명령으로 전환하세요' },
        { key: 'checkRangeBlock',   text: '단거리 [샷건 (사거리 6")]을 든 채 멀리 있는 [적군 보병]을 터치해 "사거리 6" 초과" 불가 사유를 확인하세요' },
        { key: 'switchRifle',       text: '무기를 [볼트 라이플 (사거리 무제한)]으로 바꿔 사격 가능(초록/주황 선)으로 전환하세요' }
      ]
    },
    {
      num: 4, chap: 1, short: '④ 이동 4종', title: '4단계 · 이동 4종(재배치·질주·돌격·후퇴)과 병행 금지',
      rule: '이동은 재배치(M, 1AP)·질주(3", 1AP·등반 불가)·돌격(M+2", 1AP)·후퇴(M, 2AP) 4가지입니다. [2026 코어 룰] 이동력은 부상(-2")이 걸려도 최솟값 4" 미만으로 내려가지 않으며, 낙하 시 행동당 총 2" 무시, 2"↑ 고지 간 수평 4" 점프(1" 이하 흉벽 무시), 이동 중 인터럽트 부상은 해당 이동에 미적용됩니다.',
      appTip: '실제 앱 [이동 & AP] 탭은 이미 쓴 이동과 충돌하는 버튼을 자동으로 잠급니다. 실수로 눌렀다면 상단 [되돌리기]나 X 닫기 3지선다로 AP를 복구할 수 있습니다.',
      tasks: [
        { key: 'doRep',   text: '[재배치 (-1 AP)] 클릭 → 전장의 [엄폐 뒤 (6" 내)]로 이동해 돌격/후퇴가 잠기는 걸 확인하세요' },
        { key: 'doDash',  text: '[질주 3" (-1 AP)] 클릭 → 전장의 [추가 3" 질주]로 이동해 재배치+질주 연계를 체험하세요' },
        { key: 'ackMove', text: '병행 금지 요약 카드에서 [✓ 이동 4종 규칙 확인] 버튼을 누르세요' }
      ]
    },
    {
      num: 5, chap: 2, short: '⑤ 사격·상쇄', title: '5단계 · 사격 주사위 상쇄(1:1 / 2:1) & 엄폐 자동 방어',
      rule: '사격은 공격 주사위(성공 이상 성공 · 6 결정적 성공)와 방어 주사위(SV 이상 성공 · 6 결정적 방호)를 상쇄합니다. 일반 명중 1개는 일반 방어 1개로 막지만, 결정적 성공 1개를 막으려면 결정적 방호 1개 또는 일반 방어 2개가 필요합니다. 엄폐는 일반 방어 1개를 굴리지 않고 자동 보전합니다.',
      appTip: '실제 앱은 무기를 누를 때가 아니라 [공격 굴리기]를 누르는 순간 AP를 후차감합니다. 전투 해결기의 [엄폐] 스위치를 켜면 자동 방어 1개가 반영됩니다.',
      tasks: [
        { key: 'openShoot', text: '[공격·무장] 탭에서 [볼트 라이플 사격]을 여세요 (아직 AP 미차감)' },
        { key: 'rollAtk',   text: '[공격 주사위 굴리기 (-1 AP)]를 눌러 치명 1 + 일반 2 명중을 확인하세요' },
        { key: 'rollDef',   text: '[방어 굴리기]를 눌러 엄폐 ✓ 포함 상쇄 매칭(일반 2개 상쇄 → 치명 1개 관통)을 확인하세요' },
        { key: 'applyDmg',  text: '[4 피해 적용]을 눌러 적 체력이 깎이는 걸 확인하세요' }
      ]
    },
    {
      num: 6, chap: 2, short: '⑥ 차폐·고지', title: '6단계 · 차폐 강등 & 고지',
      rule: '사격선이 양쪽 모두 1" 넘게 떨어진 고밀도 엄폐 벽을 통과하면 차폐가 걸려 공격 결정적 성공이 일반으로 강등되고, 일반 성공 1개가 자동 제거됩니다. 반면 고지(고지, 2"↑)에서 교전 대상을 내려다보고 쏘면 정확 1(주사위 1개 자동 일반 성공)을 얻습니다. 은폐 대상에는 Accurate가 적용되지 않으며, 저밀도 엄폐 뒤 은폐 적은 조준 가능하되 방어자가 강화 엄폐를 얻습니다.',
      appTip: '실제 앱 전투 해결기에서 [차폐]와 [고지] 칩을 켜면 결정적 성공 강등·제거·자동 성공이 전부 자동 계산됩니다.',
      tasks: [
        { key: 'obsShoot',  text: '고밀도 엄폐 너머 [적군 저격수]를 향해 [차폐 사격 굴리기]를 눌러 결정적 성공 강등 & 일반 1개 제거를 확인하세요' },
        { key: 'climbVant', text: '[이동 & AP] 탭 → [재배치 (-1 AP)] 후 전장의 [고지 등반] 지점으로 올라가세요' },
        { key: 'vantShoot', text: '[공격·무장] 탭에서 [고지 사격 굴리기]를 눌러 ✓ AUTO(정확 1)를 확인하세요' }
      ]
    },
    {
      num: 7, chap: 2, short: '⑦ 부상·재굴림', title: '7단계 · 부상 페널티 & CP 지휘 재굴림',
      rule: '체력이 최대치의 절반 미만으로 떨어지면 부상 상태가 되어 이동력 -2", 모든 무기 명중 수치 +1(예: 3+ → 4+) 페널티를 받습니다. 중요한 주사위가 실패했을 때는 팀 자원인 CP를 1 소모해 주사위 1개를 다시 굴릴 수 있습니다(지휘 재굴림).',
      appTip: '실제 앱은 체력이 절반 미만이 되면 카드에 빨간 경고 테두리와 [부상] 배지를 띄우고, 전투 해결기 명중 수치에 +1을 자동 반영합니다.',
      tasks: [
        { key: 'rollInj',  text: '부상(5/12W · 4+ 명중) 상태에서 [부상 사격 굴리기]를 눌러 눈 3이 실패(실패)하는 걸 확인하세요' },
        { key: 'cpReroll', text: '[↻ 지휘 재굴림 (-1 CP)] 버튼을 눌러 실패한 눈 3을 다시 굴려 명중으로 살려내세요' }
      ]
    },
    {
      num: 8, chap: 2, short: '⑧ 돌격·근접', title: '8단계 · 돌격(8") & 근접전(타격 vs 막기)',
      rule: '근접전은 적 1" 장악 범위 안에서만 가능하므로, 먼저 교전 상태로 돌격(돌격: 8")해 1" 안으로 진입합니다. 근접전은 양쪽이 주사위를 동시에 굴린 뒤 공격자부터 번갈아 [타격(피해 주기)] 또는 [막기(상대 성공 주사위 1개 지우기)]를 선택합니다.',
      appTip: '상대 체력이 낮아 내 타격으로 끝낼 수 있으면 바로 타격해 반격을 끊고, 상대가 살아남아 아프게 반격할 것 같으면 막기로 방어하는 것이 핵심입니다.',
      tasks: [
        { key: 'clickCharge', text: '[이동 & AP] 탭에서 [돌격 8" (-1 AP)]을 누르세요' },
        { key: 'doCharge',    text: '전장의 [돌격 (1" 진입)] 지점을 터치해 적군 보병 1" 안으로 붙으세요' },
        { key: 'parryOnce',   text: '[체인소드 근접전] → 주사위 굴림 후 [막기]를 1회 눌러 상대 반격을 지워보세요' },
        { key: 'winMelee',    text: '남은 주사위로 [타격]을 눌러 적군 보병을 제압하세요' }
      ]
    },
    {
      num: 9, chap: 3, short: '⑨ 목표·점수', title: '9단계 · 목표물 점령 & 승점(Crit / Tac / 처치 임무)',
      rule: '킬팀 승패는 총 승점(VP)로 결정됩니다. ① 핵심 임무(목표물 점령·미션 행동), ② 전술 임무(비밀 작전), ③ 처치 임무(적 처치 수 비례 자동 점수), ④ 주요 작전(셋 중 하나를 지정해 점수의 절반 올림 보너스)를 합산합니다.',
      appTip: '실제 앱 상단 [토큰 → 점수판]에서 적을 쓰러뜨릴 때마다 처치 임무 점수가 자동 계산되며, 주요 작전를 고르면 총 VP가 바로 반영됩니다.',
      tasks: [
        { key: 'capObj',     text: '목표물 2" 이내에서 [미션 행동 (-1 AP)]을 눌러 핵심 임무 +1 VP를 획득하세요' },
        { key: 'pickPrimary', text: '아래 미니 점수판에서 [★ 주요 작전: 처치 임무]를 선택해 보너스 VP가 더해지는 걸 확인하세요' }
      ]
    },
    {
      num: 10, chap: 3, short: '⑩ 대응·TP', title: '10단계 · 대응 & 턴 종료 · 다음 TP',
      rule: '내 팀 준비 요원이 0명이고 상대 팀에 준비 요원이 남았다면, 완료된 [교전] 요원으로 무료 1 AP [대응]을 수행합니다(요원당 TP 1회). [2026 공식 제한] 대응 중 모든 이동(등반·낙하·접근 지형 포함)은 최대 2" 제한이며 중화기(Heavy) 사격과 엄호(Guard)는 불가합니다. 반대로 엄호 인터럽트를 수행한 요원은 같은 TP에 대응 불가입니다.',
      appTip: '실제 앱은 내 팀 준비 요원이 0명일 때 교전 완료 요원을 열면 하단에 [대응 완료] 버튼을 띄워주고, 양 팀 모두 끝나면 YES/NO 다음 턴 팝업을 띄웁니다.',
      tasks: [
        { key: 'doCounteract', text: '준비 0명 상황에서 완료된 교전 요원(소총수)으로 [대응 사격 실행]을 누르세요' },
        { key: 'nextTp',       text: '양 팀 완료 후 나타나는 라운드 종료 배너에서 [예 — TP 2로 넘어가기]를 눌러 초기화를 확인하세요' }
      ]
    },
    {
      num: 11, chap: 3, short: '⑪ 미니 실전', title: '11단계 · 미니 1턴 실전 모의전 (졸업 시험)',
      rule: '지금까지 배운 라이트 룰을 모두 써서 아군 2명(소총수·돌격병)으로 적군 2명을 상대로 1개 라운드를 직접 플레이해 보세요! 내 요원 1명이 턴을 마치면 적군 AI가 자동으로 1명 움직입니다.',
      appTip: '목표물 점령(1 AP) 또는 적 1명 이상 격파를 달성하고, 아군 2명 모두 [✓ 턴 종료]를 마치면 튜토리얼 졸업입니다!',
      tasks: [
        { key: 'skGoal',   text: '목표물을 점령하거나 적군 1명 이상을 격파하세요' },
        { key: 'skFinish', text: '아군 소총수와 아군 돌격병 2명 모두 [✓ 턴 종료]로 운용을 마치세요' }
      ]
    }
  ];
  return list[idx] || list[0];
}

function isTutStepComplete(idx) {
  if (!tut) return false;
  const meta = getTutorialStepMeta(idx);
  return meta.tasks.every(t => !!tut.subDone[t.key]);
}

function markTutSubDone(key) {
  if (!tut) return;
  if (tut.subDone[key]) return;
  tut.subDone[key] = true;
  if (isTutStepComplete(tut.step) && !tut.completedSteps.includes(tut.step)) {
    tut.completedSteps.push(tut.step);
    toast(`${tut.step + 1}단계 완료!`);
  }
}

function getNextTutHintKey() {
  if (!tut || tut.mode !== 'course') return '';
  const meta = getTutorialStepMeta(tut.step);
  const firstPending = meta.tasks.find(t => !tut.subDone[t.key]);
  return firstPending ? firstPending.key : '';
}

function renderTutorialBoardSvg() {
  const atk = tut.models.find(m => m.id === tut.selectedId) || tut.models[0];
  const def = tut.targetId ? tut.models.find(m => m.id === tut.targetId) : null;
  const wRange = tut.weaponRange || 0;
  const los = (atk && def && atk.id !== def.id && def.hp > 0) ? evalTutorialLOS(atk, def, wRange) : null;
  const hintKey = getNextTutHintKey();

  let gridLines = '';
  for (let gx = 1; gx < TUT_BOARD_W; gx++) {
    gridLines += `<line x1="${gx*TUT_SCALE}" y1="0" x2="${gx*TUT_SCALE}" y2="${TUT_BOARD_H*TUT_SCALE}" stroke="#1e293b" stroke-width="${gx%6===0?'1.1':'0.6'}" stroke-dasharray="${gx%6===0?'':'2 3'}"/>`;
  }
  for (let gy = 1; gy < TUT_BOARD_H; gy++) {
    gridLines += `<line x1="0" y1="${gy*TUT_SCALE}" x2="${TUT_BOARD_W*TUT_SCALE}" y2="${gy*TUT_SCALE}" stroke="#1e293b" stroke-width="${gy%6===0?'1.1':'0.6'}" stroke-dasharray="${gy%6===0?'':'2 3'}"/>`;
  }

  const terrainSvg = TUT_TERRAINS.map(t => {
    const x = t.x * TUT_SCALE, y = t.y * TUT_SCALE, w = t.w * TUT_SCALE, h = t.h * TUT_SCALE;
    if (t.type === 'vantage') {
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#0e2938" fill-opacity="0.72" stroke="#06b6d4" stroke-width="1.8" stroke-dasharray="5 3"/>
        <text x="${x + w/2}" y="${y + 13}" fill="#67e8f9" font-size="9" font-weight="900" text-anchor="middle">${t.label} (2"↑)</text>`;
    } else if (t.type === 'heavy') {
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#334155" stroke="#94a3b8" stroke-width="1.8"/>
        <text x="${x + w/2}" y="${y + h/2 + 3}" fill="#f8fafc" font-size="8.5" font-weight="900" text-anchor="middle" transform="rotate(-90 ${x+w/2} ${y+h/2})">${t.label} (차폐)</text>`;
    } else {
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#45331e" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3 2"/>
        <text x="${x + w/2}" y="${y + h/2 + 3}" fill="#fde68a" font-size="8" font-weight="800" text-anchor="middle">${t.label}</text>`;
    }
  }).join('');

  const ox = TUT_OBJECTIVE.x * TUT_SCALE, oy = TUT_OBJECTIVE.y * TUT_SCALE;
  const objColor = tut.objCaptured ? '#06b6d4' : '#f97316';
  const objSvg = `
    <circle cx="${ox}" cy="${oy}" r="${TUT_SCALE * 1.15}" fill="${objColor}" fill-opacity="0.14" stroke="${objColor}" stroke-width="1.5" stroke-dasharray="4 3"/>
    <circle cx="${ox}" cy="${oy}" r="6" fill="${objColor}" stroke="#fff" stroke-width="1.2"/>
    <text x="${ox}" y="${oy + 18}" fill="${tut.objCaptured ? '#67e8f9' : '#fdba74'}" font-size="8.5" font-weight="900" text-anchor="middle">${tut.objCaptured ? '점령됨 (+1 VP)' : '목표물'}</text>`;

  // Weapon range ring (when Range 6" or 8" active!) + movement ring + 1" enemy Control Range + Prep Drop Zones
  let rangeOverlay = '';
  if (tut.mode === 'course' && tut.step === -1) {
    rangeOverlay += `
      <rect x="6" y="14" width="60" height="212" rx="6" fill="#06b6d4" fill-opacity="0.14" stroke="#06b6d4" stroke-width="1.5" stroke-dasharray="5 3"/>
      <text x="36" y="28" fill="#67e8f9" font-size="8" font-weight="900" text-anchor="middle">아군 드롭존</text>
      <rect x="294" y="14" width="60" height="212" rx="6" fill="#ef4444" fill-opacity="0.14" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="5 3"/>
      <text x="324" y="28" fill="#fca5a5" font-size="8" font-weight="900" text-anchor="middle">적군 드롭존</text>`;
  }
  if (wRange > 0 && atk && atk.hp > 0 && !tut.moveMode) {
    rangeOverlay += `
      <circle cx="${atk.x*TUT_SCALE}" cy="${atk.y*TUT_SCALE}" r="${wRange*TUT_SCALE}" fill="#f59e0b" fill-opacity="0.06" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="5 4"/>
      <text x="${atk.x*TUT_SCALE}" y="${Math.max(12, (atk.y - wRange)*TUT_SCALE + 10)}" fill="#fde68a" font-size="8.5" font-weight="900" text-anchor="middle">사거리 ${wRange}" 한계</text>`;
  }
  const activeMoveKind = tut.mode === 'sandbox'
    ? (tut.sandboxMoveType && tut.sandboxMoveType !== 'free' ? tut.sandboxMoveType : '')
    : tut.moveMode;
  const moveSubject = tut.mode === 'sandbox'
    ? (tut.models.find(m => m.id === (tut.sandboxMoveId || tut.selectedId)) || atk)
    : atk;
  if (activeMoveKind && moveSubject && moveSubject.hp > 0) {
    const effM = (moveSubject.hp < moveSubject.maxHp / 2) ? Math.max(2, moveSubject.m - 2) : moveSubject.m;
    const radIn = activeMoveKind === 'charge' ? (effM + 2) : (activeMoveKind === 'dash' ? 3 : effM);
    const col = activeMoveKind === 'charge' ? '#f59e0b' : '#06b6d4';
    rangeOverlay += `
      <circle cx="${moveSubject.x*TUT_SCALE}" cy="${moveSubject.y*TUT_SCALE}" r="${radIn*TUT_SCALE}" fill="${col}" fill-opacity="0.10" stroke="${col}" stroke-width="1.7" stroke-dasharray="6 4"/>
      <text x="${moveSubject.x*TUT_SCALE}" y="${Math.max(12, (moveSubject.y - radIn)*TUT_SCALE + 10)}" fill="${col}" font-size="8.5" font-weight="900" text-anchor="middle">${activeMoveKind==='charge'?'돌격':(activeMoveKind==='dash'?'질주':'이동')} 최대 ${radIn}"</text>`;
  }
  tut.models.filter(m => m.team === 'enemy' && m.hp > 0).forEach(en => {
    rangeOverlay += `<circle cx="${en.x*TUT_SCALE}" cy="${en.y*TUT_SCALE}" r="${1*TUT_SCALE}" fill="#ef4444" fill-opacity="${tut.moveMode?'0.20':'0.07'}" stroke="#ef4444" stroke-width="${tut.moveMode?'1.4':'0.9'}" stroke-dasharray="3 2"/>`;
  });

  // Guided destination marker
  let targetSpotSvg = '';
  if (tut.mode === 'course' && tut.moveMode && tut.moveTarget && tut.step !== 10) {
    const tx = tut.moveTarget.x * TUT_SCALE, ty = tut.moveTarget.y * TUT_SCALE;
    const col = tut.moveMode === 'charge' ? '#f59e0b' : '#10b981';
    targetSpotSvg = `
      <g onclick="onTutWaypointClick(event)" style="cursor:pointer;">
        <circle cx="${tx}" cy="${ty}" r="14" fill="${col}" fill-opacity="0.28" stroke="${col}" stroke-width="2.2"/>
        <circle cx="${tx}" cy="${ty}" r="5" fill="#fff"/>
        <rect x="${tx - 44}" y="${ty - 29}" width="88" height="16" rx="4" fill="#090d14" stroke="${col}" stroke-width="1.2"/>
        <text x="${tx}" y="${ty - 18}" fill="#fff" font-size="8.5" font-weight="900" text-anchor="middle">${esc(tut.moveTarget.label)}</text>
      </g>`;
  }

  // LOS line
  let losSvg = '';
  if (los && atk && def) {
    const x1 = atk.x * TUT_SCALE, y1 = atk.y * TUT_SCALE;
    const x2 = def.x * TUT_SCALE, y2 = def.y * TUT_SCALE;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    losSvg = `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${los.lineColor}" stroke-width="2.4" stroke-dasharray="${los.canShoot ? '6 3' : '4 4'}"/>
      <rect x="${mx - 23}" y="${my - 9}" width="46" height="16" rx="5" fill="#090d14" stroke="${los.lineColor}" stroke-width="1.2"/>
      <text x="${mx}" y="${my + 2.5}" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">${los.dist}"</text>`;
  }

  // Models
  const modelsSvg = tut.models.map(m => {
    const cx = m.x * TUT_SCALE, cy = m.y * TUT_SCALE;
    const isSel = m.id === tut.selectedId;
    const isTgt = m.id === tut.targetId;
    const dead = m.hp <= 0;
    const injured = !dead && m.hp < (m.maxHp / 2);
    const fill = dead ? '#1e293b' : (m.team === 'my' ? '#083344' : '#3b1219');
    const stroke = dead ? '#475569' : (isSel ? '#22d3ee' : (isTgt ? '#f59e0b' : (m.team === 'my' ? '#06b6d4' : '#ef4444')));
    const pulseEnemy = tut.mode === 'course' && (
      (hintKey === 'checkConcealBlock' && m.id === 'e1') ||
      (hintKey === 'checkRangeBlock' && m.id === 'e2')
    );
    const ordFill = m.order === 'engage' ? '#f59e0b' : '#06b6d4';
    const ordSym = m.order === 'engage' ? '교' : '은';
    const shortNm = m.name.split(' ')[1] || m.name;
    return `
      <g onclick="onTutModelClick('${m.id}', event)" style="cursor:pointer;${dead?'opacity:0.42;':''}">
        ${pulseEnemy ? `<circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="4 3"/>` : ''}
        ${isSel ? `<circle cx="${cx}" cy="${cy}" r="15" fill="none" stroke="#67e8f9" stroke-width="1.8"/>` : ''}
        <circle cx="${cx}" cy="${cy}" r="11.5" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <text x="${cx}" y="${cy + 4}" font-size="11" text-anchor="middle">${dead ? 'X' : m.icon}</text>
        <circle cx="${cx + 9}" cy="${cy - 9}" r="5.5" fill="${ordFill}" stroke="#090d14" stroke-width="1"/>
        <text x="${cx + 9}" y="${cy - 6.5}" font-size="6.5" text-anchor="middle" fill="#090d14" font-weight="900">${ordSym}</text>
        <rect x="${cx - 28}" y="${cy + 13}" width="56" height="12" rx="3" fill="${injured?'#450a0a':'#090d14'}" fill-opacity="0.9"/>
        <text x="${cx}" y="${cy + 21.5}" fill="${injured?'#fca5a5':'#e2e8f0'}" font-size="7.5" font-weight="800" text-anchor="middle">${esc(shortNm)} ${m.hp}W</text>
      </g>`;
  }).join('');

  const boardFooter = los ? `
    <div class="space-y-1 mt-2">
      <div class="flex items-center justify-between gap-2" style="padding:6px 9px;border-radius:9px;background:var(--deep);border:1px solid ${los.lineColor}88;">
        <span style="font-size:11.5px;font-weight:900;color:${los.lineColor};">${los.badgeText}</span>
        <span class="mono" style="font-size:11px;color:var(--muted);">거리 ${los.dist}" · 무기 ${wRange>0?`Range ${wRange}"`:'무제한'}</span>
      </div>
      ${!los.canShoot ? `
        <div class="tut-reason-card">
          <div style="font-weight:900;margin-bottom:2px;">왜 사격이 불가능한가요?</div>
          ${los.blockReasons.map(r => `<div>• ${esc(r)}</div>`).join('')}
        </div>` : ''}
    </div>
  ` : `<div class="text-center mt-2" style="font-size:11px;color:var(--dim);">${tut.mode==='course' && tut.step===10 && tut.moveMode ? '전장 위의 원하는 위치를 터치해 이동하세요! (적 1" 빨간 원 주의)' : '전장의 적 토큰을 터치하면 거리·사거리·엄폐·은폐 판정 사유가 실시간으로 표시됩니다.'}</div>`;

  return `
    <div class="tut-board-wrap">
      <svg id="tut-svg-board" viewBox="0 0 ${TUT_BOARD_W*TUT_SCALE} ${TUT_BOARD_H*TUT_SCALE}" xmlns="http://www.w3.org/2000/svg" onclick="onTutBoardBgClick(event)">
        <rect x="0" y="0" width="${TUT_BOARD_W*TUT_SCALE}" height="${TUT_BOARD_H*TUT_SCALE}" fill="#0d1320"/>
        ${gridLines}
        ${terrainSvg}
        ${objSvg}
        ${rangeOverlay}
        ${losSvg}
        ${targetSpotSvg}
        ${modelsSvg}
        <text x="6" y="11" fill="#64748b" font-size="8" font-weight="700">1칸 = 1인치 (18" × 12" 라이트 룰 전장)</text>
      </svg>
      ${boardFooter}
    </div>`;
}

function onTutModelClick(modelId, ev) {
  if (ev) ev.stopPropagation();
  if (!tut) return;
  const clicked = tut.models.find(m => m.id === modelId);
  if (!clicked) return;

  if (tut.mode === 'sandbox') {
    tut.sandboxMoveId = clicked.id;
    if (clicked.team === 'enemy') {
      tut.targetId = clicked.id;
      toast(`대상·이동 선택: ${clicked.name} — 전장 빈 곳을 터치해 이동 가능`);
    } else {
      tut.selectedId = clicked.id;
      toast(`공격자·이동 선택: ${clicked.name} — 전장 빈 곳을 터치해 이동 가능`);
    }
    renderTutorialView();
    return;
  }

  if (tut.mode === 'full4tp') {
    if (clicked.team === 'enemy') {
      tut.targetId = clicked.id;
      toast(`대상 지정: ${clicked.name}`);
    } else if (clicked.hp > 0) {
      tut.selectedId = clicked.id;
      tut.moveMode = '';
      tut.combatBox = null;
    }
    renderTutorialView();
    return;
  }

  // Course mode
  if (clicked.team === 'enemy') {
    tut.targetId = clicked.id;
    const atk = tut.models.find(m => m.id === tut.selectedId);
    if (tut.step === 2 && clicked.id === 'e1') {
      markTutSubDone('checkConcealBlock');
      toast('확인 완료! 엄폐 뒤 은폐 적은 2" 밖에서 사격 불가입니다.');
    } else if (tut.step === 2 && clicked.id === 'e2') {
      if (atk && atk.order === 'engage' && tut.weaponRange === 6) {
        markTutSubDone('checkRangeBlock');
        toast('사거리 6" 초과 확인! 이제 무제한 라이플로 무기를 바꿔 보세요.');
      } else if (atk && atk.order === 'conceal') {
        toastWarn('먼저 내 요원을 [교전] 명령으로 전환해 주세요!');
      }
    }
  } else {
    if (tut.step === 10 && clicked.hp > 0) {
      tut.selectedId = clicked.id;
      tut.moveMode = '';
      tut.combatBox = null;
    } else if (tut.step !== 10) {
      tut.selectedId = clicked.id;
    }
  }
  renderTutorialView();
}

function onTutWaypointClick(ev) {
  if (ev) ev.stopPropagation();
  if (!tut || !tut.moveMode || !tut.moveTarget) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!atk) return;
  atk.x = tut.moveTarget.x;
  atk.y = tut.moveTarget.y;
  const wasMode = tut.moveMode;
  tut.moveMode = '';

  if (tut.step === 3 && wasMode === 'reposition') {
    markTutSubDone('doRep');
    tut.moveTarget = { x: 8.6, y: 7.4, label: '추가 3" 질주' };
    toast('재배치(6") 완료! 이제 돌격/후퇴는 잠겼지만 [질주 3"]는 추가로 쓸 수 있습니다.');
  } else if (tut.step === 3 && wasMode === 'dash') {
    markTutSubDone('doDash');
    tut.moveTarget = null;
    toast('질주(3") 완료! 재배치 + 질주로 총 9" 전진했습니다.');
  } else if (tut.step === 5 && wasMode === 'reposition') {
    markTutSubDone('climbVant');
    tut.ctrlTab = 'attack';
    tut.targetId = 'e1';
    tut.combatBox = null;
    toast('고지 등반 완료! 이제 [고지 사격 굴리기]를 눌러 정확 1을 확인하세요.');
  } else if (tut.step === 7 && wasMode === 'charge') {
    markTutSubDone('doCharge');
    tut.ctrlTab = 'attack';
    tut.targetId = 'e2';
    toast('적 1" 장악 범위 진입 완료! 이제 [체인소드 근접전]을 시작하세요.');
  }
  renderTutorialView();
}

function onTutBoardBgClick(ev) {
  if (!tut) return;
  const svg = document.getElementById('tut-svg-board');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  const x = Math.round(Math.max(0.7, Math.min(TUT_BOARD_W - 0.7, ((ev.clientX - rect.left) / rect.width) * TUT_BOARD_W)) * 10) / 10;
  const y = Math.round(Math.max(0.7, Math.min(TUT_BOARD_H - 0.7, ((ev.clientY - rect.top) / rect.height) * TUT_BOARD_H)) * 10) / 10;

  if (tut.mode === 'sandbox') {
    const sel = tut.models.find(m => m.id === (tut.sandboxMoveId || tut.selectedId));
    if (!sel) return;
    if (tut.sandboxMoveType && tut.sandboxMoveType !== 'free') {
      const calc = evalTutorialMove(sel, x, y, tut.sandboxMoveType);
      tut.lastMoveCalc = calc;
      if (!calc.ok) {
        toastWarn(`${calc.blockers[0]}`);
        renderTutorialView();
        return;
      }
      sel.x = x; sel.y = y;
      toast(`이동 완료! 총 ${calc.totalCost}" / 허용 ${calc.maxDist}"`);
    } else {
      sel.x = x; sel.y = y;
      tut.lastMoveCalc = null;
    }
    renderTutorialView();
    return;
  }

  // Step 10 (Mini Skirmish) & 4 TP 완주 모드 자유 동적 이동!
  if ((tut.mode === 'full4tp' || (tut.mode === 'course' && tut.step === 10)) && tut.moveMode) {
    const atk = tut.models.find(m => m.id === tut.selectedId);
    if (!atk) return;
    const calc = evalTutorialMove(atk, x, y, tut.moveMode);
    tut.lastMoveCalc = calc;
    if (!calc.ok) {
      toastWarn(`${calc.blockers[0]}`);
      renderTutorialView();
      return;
    }
    atk.x = x; atk.y = y;
    const modeName = tut.moveMode === 'charge' ? '돌격' : (tut.moveMode === 'dash' ? '질주' : (tut.moveMode === 'fallback' ? '후퇴' : '재배치'));
    tut.moveMode = '';
    const extraTxt = calc.costReasons.length ? ` · ${calc.costReasons.join(', ')}` : '';
    const msg = `${atk.name} ${modeName} 완료 (총 ${calc.totalCost}" / 허용 ${calc.maxDist}"${extraTxt})`;
    if (tut.mode === 'full4tp' && tut.full4) tut.full4.logs.unshift(`[TP${tut.full4.tp}] ${msg}`);
    else tut.skirmishLog.unshift(msg);
    toast(msg);
    renderTutorialView();
  }
}

// --- Step 1 Initiative actions (2026 Initiative Cards) ---
function tutStep1RollInit() {
  if (!tut) return;
  tut.initRoll = { my: 4, en: 5, cardUsed: false, picked: null };
  markTutSubDone('rollInit');
  toast('주도권 굴림: 내 팀 4 vs 상대 5 — 보정 카드(+2)를 사용해 역전해 보세요!');
  renderTutorialView();
}

function tutStep1UseInitCard() {
  if (!tut || !tut.initRoll || tut.initRoll.cardUsed) return;
  tut.initRoll.my += 2;
  tut.initRoll.cardUsed = true;
  markTutSubDone('useInitCard');
  toast('🃏 주도권 보정 카드(+2) 사용! 내 팀 4 → 6으로 역전 승리! (6 초과/1 미만도 허용)');
  renderTutorialView();
}

function tutStep1PickFirst(who) {
  if (!tut || !tut.initRoll) return;
  if (!tut.initRoll.cardUsed) {
    toastWarn('먼저 [🃏 보정 카드 +2 사용]을 눌러 주도권 보정 카드 규칙을 체험해 보세요!');
    return;
  }
  tut.initRoll.picked = who;
  markTutSubDone('pickFirst');
  toast(who === 'my' ? '내 팀 주도권 확정! 패배한 상대에게는 다음 턴용 [±1 보정 카드]가 지급됩니다.' : '상대에게 주도권을 넘기고 후공을 선택했습니다.');
  renderTutorialView();
}
// --- Step 2(신규): 전략 플로이 vs 총력전 플로이 체험 액션 ---
function tutPloyUseStrategy() {
  if (!tut || !tut.ployDemo) return;
  if (tut.ployDemo.phase !== 'strategy') { toastWarn('전략 플로이는 전략 단계에서만 선언할 수 있습니다!'); return; }
  if (tut.ployDemo.stratActive) return;
  if (tut.cp < 1) { toastWarn('CP가 부족합니다.'); return; }
  tut.cp -= 1;
  tut.ployDemo.stratActive = true;
  markTutSubDone('useStratPloy');
  toast('전략 플로이 [집중 사격] 발동! 이번 TP 끝까지 아군 전원 사격 시 눈 1 재굴림 적용!');
  renderTutorialView();
}
function tutPloyEnterFirefight() {
  if (!tut || !tut.ployDemo) return;
  tut.ployDemo.phase = 'firefight';
  markTutSubDone('enterFirefight');
  toast('총력전 단계 진입! 이제 전략 플로이는 잠기고, 총력전 플로이를 사용할 수 있습니다.');
  renderTutorialView();
}
function tutPloyUseFirefight() {
  if (!tut || !tut.ployDemo) return;
  if (tut.ployDemo.phase !== 'firefight') { toastWarn('먼저 [총력전 단계 진입] 버튼을 눌러주세요.'); return; }
  if (tut.ployDemo.ffUsed) { toastWarn('팩션 총력전 플로이는 TP당 1회만 사용 가능합니다!'); return; }
  if (tut.cp < 1) { toastWarn('CP가 부족합니다.'); return; }
  tut.cp -= 1;
  tut.ployDemo.ffUsed = true;
  markTutSubDone('useFfPloy');
  toast('총력전 플로이 [긴급 엄폐] 즉발 발동! (이번 공격 1회 방어 강화 · 이번 TP 사용 완료)');
  renderTutorialView();
}
function tutPloyUseCmdReroll() {
  if (!tut || !tut.ployDemo) return;
  if (tut.ployDemo.phase !== 'firefight') { toastWarn('총력전 단계 진입 후 사용해 보세요.'); return; }
  if (tut.cp < 1) { toastWarn('CP가 부족합니다.'); return; }
  tut.cp -= 1;
  tut.ployDemo.cmdRerollUsed += 1;
  markTutSubDone('useCmdReroll');
  toast('↻ 공용 총력전 플로이 [지휘 재굴림] 발동! CP가 남으면 같은 TP에 여러 번 쓸 수 있습니다.');
  renderTutorialView();
}


// --- Step 2 Order & Weapon Range switch ---
function tutToggleOrder(modelId) {
  if (!tut) return;
  const m = tut.models.find(x => x.id === (modelId || tut.selectedId));
  if (!m) return;
  m.order = m.order === 'engage' ? 'conceal' : 'engage';
  if (tut.mode === 'course' && tut.step === 2 && m.id === 'a1' && m.order === 'engage') {
    markTutSubDone('switchEngage');
    tut.ctrlTab = 'attack';
    toast('교전 전환! 이제 단거리 [샷건 (6")] 상태로 [적군 보병]을 눌러 사거리 제한을 확인하세요.');
  }
  renderTutorialView();
}

function tutSetWeaponRange(rng) {
  if (!tut) return;
  tut.weaponRange = rng;
  if (tut.mode === 'course' && tut.step === 2 && rng === 0) {
    tut.targetId = 'e2';
    const atk = tut.models.find(m => m.id === 'a1');
    if (atk && atk.order === 'engage') {
      markTutSubDone('switchRifle');
      toast('볼트 라이플(사거리 무제한) 장착! 이제 멀리 있는 교전 적을 조준할 수 있습니다.');
    } else {
      toastWarn('먼저 내 요원을 교전 명령으로 바꿔 주세요!');
    }
  }
  renderTutorialView();
}

// --- Movement (Steps 3, 5, 7, 10) ---
function tutStartMove(type) {
  if (!tut) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!atk || !atk.ready) return;
  const cost = type === 'fallback' ? 2 : 1;
  if (atk.ap < cost) { toastWarn(`잔여 AP가 부족합니다! (필요 ${cost} AP)`); return; }
  if (type === 'charge' && atk.order === 'conceal') { toastWarn('돌격은 교전 명령이 필요합니다.'); return; }
  if (tut.moveMode === type) return;

  atk.ap = Math.max(0, atk.ap - cost);
  if (!Array.isArray(atk.usedActions)) atk.usedActions = [];
  atk.usedActions.push(type);
  tut.moveMode = type;

  if (tut.step === 3 && type === 'reposition') {
    toast('-1 AP! 전장의 [엄폐 뒤 (6" 내)] 지점을 터치하세요.');
  } else if (tut.step === 3 && type === 'dash') {
    toast('-1 AP! 전장의 [추가 3" 질주] 지점을 터치하세요.');
  } else if (tut.step === 5 && type === 'reposition') {
    toast('-1 AP! 전장의 [고지 등반] 지점을 터치하세요.');
  } else if (tut.step === 7 && type === 'charge') {
    markTutSubDone('clickCharge');
    toast('-1 AP! 전장의 [돌격 (1" 진입)] 지점을 터치하세요.');
  } else if (tut.mode === 'full4tp' || tut.step === 10) {
    tut.lastMoveCalc = null;
    toast(`전장 위 원하는 위치를 터치해 ${type==='charge'?'돌격(적 1" 내)':(type==='dash'?'3" 질주':(type==='fallback'?'후퇴':'재배치'))}하세요! (지형 비용 자동 계산)`);
  }
  renderTutorialView();
}

function tutAckMoveRules() {
  markTutSubDone('ackMove');
  renderTutorialView();
}

// --- Combat (Steps 4, 5, 6, 7, 9, 10) ---
function tutOpenAttack(mode, specialTag = '') {
  if (!tut) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  const def = tut.models.find(m => m.id === tut.targetId);
  if (!atk || !def || def.hp <= 0) { toastWarn('살아있는 대상을 전장에서 먼저 선택하세요.'); return; }
  if (atk.ap < 1 && specialTag !== 'counteract') { toastWarn('잔여 AP가 부족합니다.'); return; }

  const los = evalTutorialLOS(atk, def, tut.weaponRange || 0);
  if (mode === 'ranged' && los && !los.canShoot) {
    toastWarn(`${los.blockedReason}`);
    return;
  }
  if (mode === 'melee' && los && los.dist > 1.15) {
    toastWarn('근접전은 적 1" 장악 범위 안에서만 가능합니다! 먼저 돌격하세요.');
    return;
  }

  tut.combatBox = {
    mode,
    specialTag,
    apDeducted: false,
    rolledAtk: false,
    atkDice: [],
    rolledDef: false,
    defDice: [],
    rerolledOnce: false,
    coverAuto: (mode === 'ranged' && los && los.hasCover) ? (los.vantageOverride ? 2 : 1) : 0,
    vantageOverride: !!(mode === 'ranged' && los && los.vantageOverride),
    vantageCoverChoice: '2norm',
    isVantage: !!(los && los.vantageAccurate > 0),
    isObscured: !!(los && los.isObscured),
    isInjured: atk.hp < (atk.maxHp / 2),
    cancelLines: [],
    dmg: 0,
    applied: false,
    defMeleeDice: [],
    meleeAtkDmg: 0,
    meleeDefDmg: 0,
    parriedCount: 0,
    meleeLog: []
  };
  if (tut.step === 4 && mode === 'ranged') markTutSubDone('openShoot');
  renderTutorialView();
}

function tutRollCombatAtk() {
  if (!tut || !tut.combatBox) return;
  const cb = tut.combatBox;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!cb.apDeducted && atk && cb.specialTag !== 'counteract') {
    atk.ap = Math.max(0, atk.ap - 1);
    cb.apDeducted = true;
  }

  if (cb.mode === 'ranged') {
    if (tut.mode === 'course' && tut.step === 4) {
      // Step 4: Deterministic 1 Crit + 2 Hit + 1 Miss so cancellation table is crystal clear
      cb.atkDice = [
        { val: 6, res: 'crit', auto: false, discarded: false },
        { val: 5, res: 'hit',  auto: false, discarded: false },
        { val: 4, res: 'hit',  auto: false, discarded: false },
        { val: 2, res: 'miss', auto: false, discarded: false }
      ];
      cb.rolledAtk = true;
      markTutSubDone('rollAtk');
      toast('공격 굴림 완료 (-1 AP 후차감): 치명 1 · 일반 2 명중!');
    } else if (tut.mode === 'course' && tut.step === 5 && cb.specialTag === 'obscured') {
      // Step 5 part 1: Obscured downgrade (6 -> HIT, one HIT discarded!)
      cb.atkDice = [
        { val: 6, res: 'hit',  auto: false, discarded: false, downgraded: true },
        { val: 5, res: 'hit',  auto: false, discarded: true  },
        { val: 4, res: 'hit',  auto: false, discarded: false },
        { val: 2, res: 'miss', auto: false, discarded: false }
      ];
      cb.rolledAtk = true;
      markTutSubDone('obsShoot');
      toast('차폐 적용! 6(치명)→일반 강등 & 일반 성공 1개 자동 제거!');
    } else if (tut.mode === 'course' && tut.step === 5 && cb.isVantage) {
      // Step 5 part 2: Vantage Accurate 1
      cb.atkDice = [
        { val: 6, res: 'hit',  auto: true,  discarded: false },
        { val: 6, res: 'crit', auto: false, discarded: false },
        { val: 4, res: 'hit',  auto: false, discarded: false },
        { val: 2, res: 'miss', auto: false, discarded: false }
      ];
      cb.rolledAtk = true;
      markTutSubDone('vantShoot');
      toast('고지 정확 1 발동! 주사위 1개가 자동 성공(✓ AUTO)되었습니다.');
    } else if (tut.mode === 'course' && tut.step === 6) {
      // Step 6: Injured (3+ -> 4+) so rolling a '3' is a MISS!
      cb.atkDice = [
        { val: 5, res: 'hit',  auto: false, discarded: false },
        { val: 4, res: 'hit',  auto: false, discarded: false },
        { val: 3, res: 'miss', auto: false, discarded: false, injMiss: true },
        { val: 1, res: 'miss', auto: false, discarded: false }
      ];
      cb.rolledAtk = true;
      markTutSubDone('rollInj');
      toast('부상(4+ 명중) 때문에 눈 3이 실패(실패)했습니다! CP 재굴림으로 살려보세요.');
    } else {
      // Step 10 Mini Skirmish: real D6 rolls!
      const hitNeed = cb.isInjured ? 4 : 3;
      const rollCnt = cb.isVantage ? 3 : 4;
      cb.atkDice = [];
      if (cb.isVantage) cb.atkDice.push({ val: 6, res: 'hit', auto: true, discarded: false });
      const focusStrat = !!(tut.mode === 'full4tp' && tut.full4 && tut.full4.stratFocusOn);
      for (let i = 0; i < rollCnt; i++) {
        let v = rollD6(); let rerolled = false;
        if (focusStrat && v === 1) { v = rollD6(); rerolled = true; }
        let res = v === 6 ? 'crit' : (v >= hitNeed ? 'hit' : 'miss');
        let downgraded = false;
        if (cb.isObscured && res === 'crit') { res = 'hit'; downgraded = true; }
        cb.atkDice.push({ val: v, res, auto: false, discarded: false, downgraded, rerolled });
      }
      if (cb.isObscured) {
        const h = cb.atkDice.find(d => d.res === 'hit' && !d.discarded);
        if (h) h.discarded = true;
      }
      cb.rolledAtk = true;
    }
  } else {
    // Melee clash
    if (tut.mode === 'course' && tut.step === 7) {
      cb.atkDice = [
        { val: 6, res: 'crit', used: false },
        { val: 5, res: 'hit',  used: false },
        { val: 4, res: 'hit',  used: false },
        { val: 2, res: 'miss', used: false }
      ];
      cb.defMeleeDice = [
        { val: 5, res: 'hit',  used: false },
        { val: 4, res: 'hit',  used: false },
        { val: 2, res: 'miss', used: false }
      ];
    } else {
      cb.atkDice = Array.from({ length: 4 }, () => {
        const v = rollD6();
        return { val: v, res: v === 6 ? 'crit' : (v >= 3 ? 'hit' : 'miss'), used: false };
      });
      cb.defMeleeDice = Array.from({ length: 3 }, () => {
        const v = rollD6();
        return { val: v, res: v === 6 ? 'crit' : (v >= 4 ? 'hit' : 'miss'), used: false };
      });
    }
    cb.rolledAtk = true;
    cb.meleeLog = ['근접 주사위 동시 굴림 완료! 공격자부터 [막기] 또는 [타격]을 선택하세요.'];
  }
  renderTutorialView();
}

function tutStep6CpReroll() {
  if (!tut || !tut.combatBox) return;
  if (tut.cp <= 0) { toastWarn('CP가 부족합니다.'); return; }
  const cb = tut.combatBox;
  const targetDie = cb.atkDice.find(d => d.injMiss) || cb.atkDice.find(d => !d.auto && d.res === 'miss');
  if (!targetDie) return;
  tut.cp -= 1;
  targetDie.val = 6;
  targetDie.res = 'crit';
  targetDie.injMiss = false;
  targetDie.rerolled = true;
  cb.rerolledOnce = true;
  markTutSubDone('cpReroll');
  toast('↻ 지휘 재굴림(-1 CP) 성공! 실패했던 눈 3이 결정적 성공(6)로 바뀌었습니다!');
  renderTutorialView();
}

function tutSetVantageCoverChoice(choice) {
  if (!tut || !tut.combatBox || tut.combatBox.rolledDef) return;
  tut.combatBox.vantageCoverChoice = choice === '1crit' ? '1crit' : '2norm';
  renderTutorialView();
}

function tutRollCombatDef() {
  if (!tut || !tut.combatBox) return;
  const cb = tut.combatBox;
  const isEnh = !!cb.vantageOverride;
  const autoCritCnt = (isEnh && cb.vantageCoverChoice === '1crit') ? 1 : 0;
  const autoNormCnt = isEnh ? (cb.vantageCoverChoice === '1crit' ? 0 : 2) : (cb.coverAuto ? 1 : 0);
  cb.autoCritSaves = autoCritCnt;
  cb.autoNormSaves = autoNormCnt;

  if (tut.mode === 'course' && tut.step === 4) {
    cb.defDice = [
      { val: 4, res: 'hit' },
      { val: 2, res: 'miss' }
    ];
  } else {
    const defCnt = Math.max(0, 3 - (autoCritCnt + autoNormCnt));
    cb.defDice = Array.from({ length: defCnt }, () => {
      const v = rollD6();
      return { val: v, res: v === 6 ? 'crit' : (v >= 4 ? 'hit' : 'miss') };
    });
  }
  cb.rolledDef = true;

  // Compute exact step-by-step cancellation breakdown (including Vantage Enhanced Cover!)
  const activeAtk = cb.atkDice.filter(d => !d.discarded);
  let aCrit = activeAtk.filter(d => d.res === 'crit').length;
  let aHit  = activeAtk.filter(d => d.res === 'hit').length;
  let dCritAutoRem = autoCritCnt;
  let dCrit = autoCritCnt + cb.defDice.filter(d => d.res === 'crit').length;
  let dCoverRem = autoNormCnt;
  let dHit  = cb.defDice.filter(d => d.res === 'hit').length;
  const lines = [];

  while (dCrit > 0 && (aCrit > 0 || aHit > 0)) {
    const cSrc = dCritAutoRem > 0 ? (dCritAutoRem--, '강화 엄폐 자동 치명 방호 ✓') : '결정적 방호 1개';
    if (aCrit > 0) { aCrit--; dCrit--; lines.push(`${cSrc} ⇄ 결정적 성공 1개 상쇄 (1:1)`); }
    else { aHit--; dCrit--; lines.push(`${cSrc} ⇄ 일반 명중 1개 상쇄`); }
  }
  let totalNormSaves = autoNormCnt + dHit;
  while (totalNormSaves > 0 && (aHit > 0 || aCrit > 0)) {
    const src = dCoverRem > 0 ? (dCoverRem--, (isEnh ? '강화 엄폐 자동 방어 ✓' : '엄폐 자동 방어 ✓')) : '일반 방어 1개';
    if (aHit > 0) {
      aHit--; totalNormSaves--;
      lines.push(`${src} ⇄ 일반 명중 1개 상쇄 (1:1)`);
    } else if (aCrit > 0 && totalNormSaves >= 2) {
      aCrit--; totalNormSaves -= 2;
      if (dCoverRem > 0) dCoverRem--;
      lines.push(`${isEnh ? '강화 엄폐 포함 ' : ''}일반 방어 2개 ⇄ 결정적 성공 1개 상쇄 (2:1 규칙!)`);
    } else {
      break;
    }
  }
  if (aCrit > 0) lines.push(`막지 못한 결정적 성공 ${aCrit}개 관통 → ${aCrit * 4} DMG`);
  if (aHit > 0)  lines.push(`막지 못한 일반 명중 ${aHit}개 관통 → ${aHit * 3} DMG`);
  if (aCrit === 0 && aHit === 0) lines.push('모든 공격을 완전히 방어했습니다 (0 피해)');

  const stratBonus = (tut.mode === 'full4tp' && tut.full4 && tut.full4.stratFocusOn && (aCrit + aHit) > 0) ? 1 : 0;
  if (stratBonus > 0) lines.push('전략 플로이 [집중 사격] 보너스 → +1 피해');
  cb.cancelLines = lines;
  cb.dmg = (aCrit * 4) + (aHit * 3) + stratBonus;
  if (tut.step === 4) markTutSubDone('rollDef');
  renderTutorialView();
}

function tutApplyRangedDmg() {
  if (!tut || !tut.combatBox) return;
  const def = tut.models.find(m => m.id === tut.targetId);
  const dmg = tut.combatBox.dmg;
  if (def) def.hp = Math.max(0, def.hp - dmg);
  tut.combatBox.applied = true;
  if (tut.step === 4) markTutSubDone('applyDmg');
  if (tut.mode === 'full4tp' && tut.full4 && def) {
    tut.full4.logs.unshift(`[TP${tut.full4.tp}] 사격 → ${def.name} -${dmg} 피해 (잔여 ${def.hp}W)`);
  } else if (tut.step === 10 && def) {
    tut.skirmishLog.unshift(`사격 → ${def.name} -${dmg} 피해 (잔여 ${def.hp}W)`);
    if (def.hp === 0) markTutSubDone('skGoal');
  }
  toast(`${def ? def.name : '적군'}에게 ${dmg} 피해 적용!`);
  tut.combatBox = null;
  renderTutorialView();
}

function tutMeleeChoice(action) {
  if (!tut || !tut.combatBox) return;
  const cb = tut.combatBox;
  const def = tut.models.find(m => m.id === tut.targetId);
  const atk = tut.models.find(m => m.id === tut.selectedId);
  const myDie = cb.atkDice.find(d => !d.used && d.res === 'crit') || cb.atkDice.find(d => !d.used && d.res === 'hit');
  if (!myDie) return;

  if (action === 'strike') {
    myDie.used = true;
    const dealt = myDie.res === 'crit' ? 5 : 4;
    cb.meleeAtkDmg += dealt;
    cb.meleeLog.unshift(`아군 타격(${myDie.res==='crit'?'치명 5':'일반 4'} 피해) → 누적 ${cb.meleeAtkDmg} DMG`);
    if (def && cb.meleeAtkDmg >= def.hp) {
      def.hp = 0;
      cb.applied = true;
      if (tut.step === 7) {
        if (cb.parriedCount === 0) markTutSubDone('parryOnce');
        markTutSubDone('winMelee');
      }
      if (tut.step === 10) {
        tut.skirmishLog.unshift(`근접전 승리! ${def.name} 무력화!`);
        markTutSubDone('skGoal');
      }
      cb.meleeLog.unshift(`${def.name} 무력화! 반격 없이 근접전 승리!`);
      toast(`${def.name} 제압 완료!`);
      renderTutorialView();
      return;
    }
  } else {
    const oppDie = cb.defMeleeDice.find(d => !d.used && d.res !== 'miss');
    if (!oppDie) { toast('막기할 상대 주사위가 없습니다. [타격]으로 마무리하세요!'); return; }
    myDie.used = true;
    oppDie.used = true;
    cb.parriedCount += 1;
    if (tut.step === 7) markTutSubDone('parryOnce');
    cb.meleeLog.unshift('아군 막기! 상대 반격 주사위 1개를 지웠습니다.');
  }

  // Enemy counter-strike
  const oppRem = cb.defMeleeDice.find(d => !d.used && d.res !== 'miss');
  if (oppRem) {
    oppRem.used = true;
    const edmg = oppRem.res === 'crit' ? 4 : 3;
    cb.meleeDefDmg += edmg;
    if (atk) atk.hp = Math.max(1, atk.hp - edmg);
    cb.meleeLog.unshift(`상대 반격 타격! 아군 -${edmg} DMG`);
  }

  // If ally out of dice, drain remaining enemy counter-strikes & finish melee clash cleanly
  const atkLeft = cb.atkDice.some(d => !d.used && d.res !== 'miss');
  if (!atkLeft && def) {
    while (cb.defMeleeDice.some(d => !d.used && d.res !== 'miss')) {
      const remE = cb.defMeleeDice.find(d => !d.used && d.res !== 'miss');
      remE.used = true;
      const edmg = remE.res === 'crit' ? 4 : 3;
      cb.meleeDefDmg += edmg;
      if (atk) atk.hp = Math.max(1, atk.hp - edmg);
      cb.meleeLog.unshift(`상대 추가 반격! 아군 -${edmg} DMG`);
    }
    def.hp = Math.max(0, def.hp - cb.meleeAtkDmg);
    cb.applied = true;
    if (tut.step === 10) {
      tut.skirmishLog.unshift(`근접 종료 (적 -${cb.meleeAtkDmg} / 아군 -${cb.meleeDefDmg} DMG)`);
      if (def.hp === 0) markTutSubDone('skGoal');
    }
  }
  renderTutorialView();
}

// --- Step 8 & 10 Objective & Scoreboard ---
function tutCaptureObjective() {
  if (!tut) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!atk || atk.ap < 1) { toastWarn('잔여 AP가 부족합니다.'); return; }
  const dObj = Math.hypot(atk.x - TUT_OBJECTIVE.x, atk.y - TUT_OBJECTIVE.y);
  if (tut.step === 10 && dObj > 2.2) {
    toastWarn(`목표물(중앙 하단) 2" 이내로 먼저 이동해야 점령할 수 있습니다! (현재 거리 ${Math.round(dObj*10)/10}")`);
    return;
  }
  atk.ap = Math.max(0, atk.ap - 1);
  tut.objCaptured = true;
  tut.vpCrit += 1;
  if (tut.step === 8) markTutSubDone('capObj');
  if (tut.step === 10) {
    tut.skirmishLog.unshift(`${atk.name} 목표물 점령! (+1 VP)`);
    markTutSubDone('skGoal');
  }
  toast('목표물 점령 완료! 핵심 임무 +1 VP 획득!');
  renderTutorialView();
}

function tutPickPrimaryOp(code) {
  if (!tut) return;
  tut.primaryOp = code;
  if (tut.step === 8) markTutSubDone('pickPrimary');
  toast(`★ 주요 작전 지정 완료! 선택한 항목 점수의 절반(올림)이 보너스로 추가됩니다.`);
  renderTutorialView();
}

// --- Step 9 Counteract & Next TP ---
function tutRunCounteractDemo() {
  if (!tut) return;
  const e2 = tut.models.find(m => m.id === 'e2');
  if (e2) { e2.hp = Math.max(0, e2.hp - 4); e2.ready = false; e2.ap = 0; }
  tut.counteractedDone = true;
  tut.turnEnded = true;
  markTutSubDone('doCounteract');
  toast('대응 사격 완료 (-4 피해)! 양 팀 모든 요원이 턴을 마쳤습니다.');
  renderTutorialView();
}

function tutAdvanceTpDemo() {
  if (!tut) return;
  tut.tpAdvanced = true;
  tut.models.forEach(m => { if (m.hp > 0) { m.ready = true; m.ap = m.maxAp; } });
  markTutSubDone('nextTp');
  toast('TP 2 전환 완료! CP 지급 · 모든 생존 요원의 AP와 준비 상태가 초기화되었습니다.');
  renderTutorialView();
}

// --- Step 10 Mini Skirmish Turn End & Enemy AI ---
function tutSkirmishEndOp() {
  if (!tut || tut.step !== 10) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!atk || !atk.ready) return;
  atk.ready = false;
  atk.ap = 0;
  tut.moveMode = '';
  tut.combatBox = null;
  tut.skirmishLog.unshift(`${atk.name} 운용 완료`);

  // Simple Enemy AI response (1 ready enemy acts!)
  const readyEn = tut.models.find(m => m.team === 'enemy' && m.hp > 0 && m.ready);
  if (readyEn) {
    readyEn.ready = false;
    readyEn.ap = 0;
    const aliveAlly = tut.models.find(m => m.team === 'my' && m.hp > 0);
    if (readyEn.order === 'engage' && aliveAlly) {
      const dmg = 3;
      aliveAlly.hp = Math.max(2, aliveAlly.hp - dmg);
      tut.skirmishLog.unshift(`${readyEn.name} 응사! ${aliveAlly.name} -${dmg} 피해 (잔여 ${aliveAlly.hp}W)`);
    } else {
      readyEn.x = Math.max(10.5, readyEn.x - 1.5);
      tut.skirmishLog.unshift(`${readyEn.name} 엄폐를 유지하며 엄호 이동`);
    }
  }

  // Auto-select next ready ally if available
  const nextAlly = tut.models.find(m => m.team === 'my' && m.hp > 0 && m.ready);
  if (nextAlly) {
    tut.selectedId = nextAlly.id;
    toast(`✓ 운용 완료! 이제 [${nextAlly.name}] 차례입니다.`);
  } else {
    markTutSubDone('skFinish');
    if (isTutStepComplete(10)) {
      toast('11단계 미니 실전 모의전 클리어! 킬팀 라이트 룰 입문을 마쳤습니다!');
    } else {
      toast('아군 2명 모두 완료! 목표물 점령 또는 적 1명 격파를 달성해 보세요 (↺ 다시 버튼으로 재도전 가능)');
    }
  }
  renderTutorialView();
}

function tutSandboxSelectModel(id) {
  if (!tut) return;
  const m = tut.models.find(x => x.id === id);
  if (!m) return;
  tut.sandboxMoveId = id;
  if (m.team === 'my') tut.selectedId = id;
  else tut.targetId = id;
  renderTutorialView();
}

function renderTutorialView() {
  if (!tut) initTutorialState('course', -1);
  const tabC = document.getElementById('tut-tab-course');
  const tabF = document.getElementById('tut-tab-full4tp');
  const tabS = document.getElementById('tut-tab-sandbox');
  if (tabC) tabC.className = 'ctrl-tab' + (tut.mode === 'course' ? ' active' : '');
  if (tabF) tabF.className = 'ctrl-tab' + (tut.mode === 'full4tp' ? ' active' : '');
  if (tabS) tabS.className = 'ctrl-tab' + (tut.mode === 'sandbox' ? ' active' : '');

  const root = document.getElementById('tut-root');
  if (!root) return;

  if (tut.mode === 'sandbox') {
    renderTutorialSandbox(root);
    return;
  }
  if (tut.mode === 'full4tp') {
    renderTutorialFull4Tp(root);
    return;
  }

  const meta = getTutorialStepMeta(tut.step);
  const curChap = TUT_CHAPTERS[meta.chap] || TUT_CHAPTERS[0];
  const hintKey = getNextTutHintKey();
  const stepDone = isTutStepComplete(tut.step);
  const atk = tut.models.find(m => m.id === tut.selectedId) || tut.models[0];
  const pips = Array.from({ length: atk.maxAp }, (_, i) => `<span class="ap-pip ${i < atk.ap ? '' : 'spent'}"></span>`).join('');

  // Chapter Tabs + Step Pills
  const chapHtml = `
    <div class="space-y-2">
      <div class="tut-chap-tabs-4">
        ${TUT_CHAPTERS.map((ch, ci) => {
          const doneCnt = ch.steps.filter(s => tut.completedSteps.includes(s)).length;
          return `<button class="tut-chap-btn ${meta.chap===ci?'active':''}" onclick="selectTutorialChapter(${ci})">
            <span>${esc(ch.title)}</span>
            <span class="mono" style="font-size:9.5px;opacity:0.85;">${doneCnt}/${ch.steps.length} 완료</span>
          </button>`;
        }).join('')}
      </div>
      <div class="tut-step-pills">
        ${curChap.steps.map(si => {
          const m = getTutorialStepMeta(si);
          const done = tut.completedSteps.includes(si);
          const cur = tut.step === si;
          return `<button class="tut-step-pill ${cur?'active':(done?'done':'')}" onclick="selectTutorialStep(${si})">${done?'✓ ':''}${esc(m.short)}</button>`;
        }).join('')}
      </div>
    </div>`;

  // Coach box (Why + Tasks + Real App Tip)
  const coachHtml = `
    <div class="tut-coach space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span style="font-weight:900;font-size:14px;color:#fde68a;">${esc(meta.title)}</span>
        <button class="btn btn-xs shrink-0" onclick="selectTutorialStep(${tut.step})">↺ 다시</button>
      </div>
      <div style="font-size:12px;color:#e2e8f0;line-height:1.5;">${esc(meta.rule)}</div>
      <div class="tut-app-tip"><b>실제 앱에서는:</b> ${esc(meta.appTip)}</div>
      <div class="space-y-1 mt-1">
        ${meta.tasks.map(t => {
          const done = !!tut.subDone[t.key];
          const isCur = t.key === hintKey;
          return `<div class="tut-task-row ${done?'done':(isCur?'current':'')}">
            <span>${done ? '' : (isCur ? '' : '')}</span>
            <span class="flex-1">${esc(t.text)}</span>
          </div>`;
        }).join('')}
      </div>
      ${stepDone ? `
        <div class="mt-2">
          ${tut.step < 10
            ? `<button class="btn btn-emerald w-full tut-pulse" onclick="selectTutorialStep(${tut.step + 1})">${tut.step === -1 ? '준비 완료! 1단계 (주도권·CP) 시작 →' : `다음 단계로 (${tut.step + 2}/11) →`}</button>`
            : `<div class="space-y-2">
                <div class="badge badge-emerald w-full" style="justify-content:center;padding:8px;font-size:12px;">킬팀 라이트 룰 입문 코스 완주!</div>
                <div class="grid-2">
                  <button class="btn btn-orange" onclick="switchTutorialMode('full4tp')">4 TP 풀게임 완주 도전</button>
                  <button class="btn btn-emerald" onclick="exitTutorialMode()">실전 운드표 시작</button>
                </div>
              </div>`}
        </div>` : ''}
    </div>`;

  // Step-specific Interactive Panel
  const simPanelHtml = renderTutorialControlPanelHtml(atk, pips, hintKey);

  root.innerHTML = `
    ${chapHtml}
    <div class="tut-layout">
      <div class="space-y-3">
        ${renderTutorialBoardSvg()}
      </div>
      <div class="space-y-3">
        ${coachHtml}
        ${simPanelHtml}
      </div>
    </div>`;
}

function renderTutorialControlPanelHtml(atk, pips, hintKey) {
  // Ch.0: 전투 준비 5단계 인터랙티브 패널
  if (tut.step === -1) {
    return renderTutorialPrepPanelHtml(hintKey);
  }
  // Step 1: Strategy Phase Initiative Card
  if (tut.step === 0) {
    const ir = tut.initRoll;
    return `
      <div class="card space-y-2" style="padding:12px;border-color:rgba(245,158,11,0.5);">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:13.5px;color:#fff;">TP 1 전략 단계 · 주도권(Initiative) 체험</span>
          <span class="badge badge-orange mono">CP ${tut.cp}</span>
        </div>
        <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
          • <b>TP 1:</b> 양 팀 3 CP 시작 (정찰 단계 폐지 → 배치 패배자 재굴림 카드 1장)<br>
          • <b>TP 2~4:</b> 주도권 +1 CP · 후공 +2 CP (TP 1~3 굴림 패배 시 ±1/±2/±3 보정 카드 획득)
        </div>
        ${!ir ? `
          <button class="btn btn-cyan w-full ${hintKey==='rollInit'?'tut-pulse':''}" onclick="tutStep1RollInit()">주도권 1D6 주사위 굴리기</button>
        ` : `
          <div class="grid-2" style="padding:4px 0;">
            <div class="text-center"><div style="font-size:10px;color:var(--cyan);font-weight:800;">내 팀</div><div class="die ${ir.my>=ir.en?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;width:42px;height:42px;font-size:18px;"><span>${ir.my}</span></div></div>
            <div class="text-center"><div style="font-size:10px;color:var(--orange);font-weight:800;">상대 팀</div><div class="die ${ir.en>ir.my?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;width:42px;height:42px;font-size:18px;"><span>${ir.en}</span></div></div>
          </div>
          ${!ir.cardUsed ? `
            <div class="text-center" style="font-size:11.5px;color:#fca5a5;font-weight:800;">현재 4 vs 5로 뒤처졌습니다! 패배한 쪽부터 주도권 보정 카드를 쓸 수 있습니다.</div>
            <button class="btn btn-orange w-full ${hintKey==='useInitCard'?'tut-pulse':''}" onclick="tutStep1UseInitCard()">🃏 주도권 보정 카드 [+2] 사용 (4 → 6 역전)</button>
          ` : `
            <div class="text-center" style="font-size:11.5px;color:#6ee7b7;font-weight:800;">🃏 보정 카드(+2)로 6 vs 5 역전 승리! (6 초과·1 미만 가능 · 패배 상대는 보정 카드 획득)</div>
            <div class="grid-2">
              <button class="btn btn-sm ${ir.picked==='my'?'btn-cyan':'btn-ghost-cyan'} ${hintKey==='pickFirst'?'tut-pulse':''}" onclick="tutStep1PickFirst('my')">내 팀 주도권 확정</button>
              <button class="btn btn-sm ${ir.picked==='enemy'?'btn-orange':'btn-ghost-orange'}" onclick="tutStep1PickFirst('enemy')">상대 주도권 넘기기</button>
            </div>
          `}
        `}
      </div>`;
  }


  // Step 2(신규): 전략 플로이 vs 총력전 플로이 체험 패널
  if (tut.step === 1) {
    const pd = tut.ployDemo || { phase: 'strategy', stratActive: false, ffUsed: false, cmdRerollUsed: 0 };
    const isStrat = pd.phase === 'strategy';
    return `
      <div class="card space-y-2" style="padding:12px;border-color:rgba(245,158,11,0.55);">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:900;font-size:13.5px;color:#fff;">전략 플로이 vs 총력전 플로이 체험</span>
          <span class="badge badge-orange mono">보유 CP ${tut.cp}</span>
        </div>
        <div class="grid-2" style="font-size:10.5px;">
          <div class="op-section-box" style="border-color:${isStrat?'var(--cyan)':'var(--border)'};">
            <div style="font-weight:900;color:var(--cyan);">1. 전략 단계</div>
            <div style="color:var(--muted);margin-top:2px;">움직이기 전 선언 · <b>TP 끝까지 팀 전체 지속</b></div>
          </div>
          <div class="op-section-box" style="border-color:${!isStrat?'var(--orange)':'var(--border)'};">
            <div style="font-weight:900;color:var(--orange);">2. 총력전 단계</div>
            <div style="color:var(--muted);margin-top:2px;">교전 중 즉발 · <b>팩션 TP당 1회 / 재굴림 반복</b></div>
          </div>
        </div>
        <div class="action-card ${pd.stratActive?'used':(!isStrat?'blocked':'')}">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:900;font-size:12.5px;color:#fff;">전략 플로이: 집중 사격 <span class="badge badge-cyan mono">1 CP</span></div>
              <div style="font-size:10.5px;color:var(--muted);">이번 TP 끝까지 아군 사격 시 눈 1 자동 재굴림 (전략 단계 전용)</div>
            </div>
            <button class="btn btn-xs ${pd.stratActive?'btn-emerald':'btn-cyan'} shrink-0 ${hintKey==='useStratPloy'?'tut-pulse':''}" ${!isStrat||pd.stratActive?'disabled':''} onclick="tutPloyUseStrategy()">
              ${pd.stratActive ? 'TP 1 지속 중' : (!isStrat ? '페이즈 종료' : '발동 (-1 CP)')}
            </button>
          </div>
        </div>
        ${isStrat ? `<button class="btn btn-orange w-full ${hintKey==='enterFirefight'?'tut-pulse':''}" onclick="tutPloyEnterFirefight()">총력전 단계 진입 (→ 전략 플로이 잠금 확인)</button>` : `<div class="badge badge-orange w-full" style="justify-content:center;padding:5px;">현재 총력전 단계 — 전략 플로이는 잠겼고 총력전 플로이 사용 가능!</div>`}
        <div class="action-card ${pd.ffUsed?'used':(isStrat?'blocked':'')}">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:900;font-size:12.5px;color:#fff;">팩션 총력전 플로이: 긴급 엄폐 <span class="badge badge-orange mono">1 CP</span></div>
              <div style="font-size:10.5px;color:var(--muted);">피격 순간 1회 방어 강화 (팩션 총력전 플로이: TP당 1회 제한)</div>
            </div>
            <button class="btn btn-xs btn-orange shrink-0 ${hintKey==='useFfPloy'?'tut-pulse':''}" ${isStrat||pd.ffUsed?'disabled':''} onclick="tutPloyUseFirefight()">
              ${pd.ffUsed ? '✓ TP 사용 완료' : (isStrat ? '총력전 단계용' : '즉발 (-1 CP)')}
            </button>
          </div>
        </div>
        <div class="action-card ${pd.cmdRerollUsed>0?'used':(isStrat?'blocked':'')}">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:900;font-size:12.5px;color:#fff;">↻ 공용 총력전 플로이: 지휘 재굴림 <span class="badge badge-emerald mono">반복 가능</span></div>
              <div style="font-size:10.5px;color:var(--muted);">방금 굴린 주사위 1개 재굴림 (예외: CP가 있으면 TP당 여러 번 가능)</div>
            </div>
            <button class="btn btn-xs btn-emerald shrink-0 ${hintKey==='useCmdReroll'?'tut-pulse':''}" ${isStrat||tut.cp<1?'disabled':''} onclick="tutPloyUseCmdReroll()">
              ${pd.cmdRerollUsed>0 ? `✓ ${pd.cmdRerollUsed}회 사용` : '재굴림 (-1 CP)'}
            </button>
          </div>
        </div>
      </div>`;
  }

  // Step 9: Objective + Mini Scoreboard
  if (tut.step === 8) {
    const killVp = 2; // 적 1명 처치 기준 예시
    const pBonus = tut.primaryOp === 'kill' ? Math.ceil(killVp / 2) : (tut.primaryOp === 'crit' ? Math.ceil(tut.vpCrit / 2) : (tut.primaryOp === 'tac' ? Math.ceil(tut.vpTac / 2) : 0));
    const totalVp = tut.vpCrit + tut.vpTac + killVp + pBonus;
    return `
      <div class="card space-y-2" style="padding:12px;border-color:rgba(16,185,129,0.5);">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:13.5px;color:#fff;">목표물 점령 &amp; 승점(VP) 체험</span>
          <span class="badge badge-emerald mono">총 ${totalVp} VP</span>
        </div>
        <button class="btn btn-emerald w-full ${hintKey==='capObj'?'tut-pulse':''}" ${tut.objCaptured?'disabled':''} onclick="tutCaptureObjective()">
          ${tut.objCaptured ? '목표물 점령 완료 (+1 핵심 임무 VP)' : '미션 행동: 목표물 점령 (-1 AP · +1 VP)'}
        </button>
        <div class="score-box space-y-2">
          <div class="grid-3 text-center mono" style="font-size:11px;">
            <div class="card" style="padding:6px;"><div style="color:var(--cyan);">Crit Op</div><b style="font-size:15px;">${tut.vpCrit}</b></div>
            <div class="card" style="padding:6px;"><div style="color:var(--orange);">Tac Op</div><b style="font-size:15px;">${tut.vpTac}</b></div>
            <div class="card" style="padding:6px;"><div style="color:var(--emerald);">Kill Op</div><b style="font-size:15px;">${killVp}</b></div>
          </div>
          <div style="font-size:11px;color:var(--muted);">★ 주요 작전 선택 (선택한 점수의 절반 올림 = +${pBonus} VP 보너스):</div>
          <div class="grid-3">
            <button class="btn btn-xs ${tut.primaryOp==='crit'?'btn-orange':''}" onclick="tutPickPrimaryOp('crit')">Crit Op</button>
            <button class="btn btn-xs ${tut.primaryOp==='tac'?'btn-orange':''}" onclick="tutPickPrimaryOp('tac')">Tac Op</button>
            <button class="btn btn-xs ${tut.primaryOp==='kill'?'btn-orange':''} ${hintKey==='pickPrimary'?'tut-pulse':''}" onclick="tutPickPrimaryOp('kill')">★ Kill Op</button>
          </div>
        </div>
      </div>`;
  }

  // Step 9: Counteract + TP Transition
  if (tut.step === 9) {
    return `
      <div class="card space-y-2" style="padding:12px;border-color:rgba(245,158,11,0.5);">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:13.5px;color:#fff;">대응 &amp; 라운드 전환 체험</span>
          <span class="badge mono">아군 준비 0명 · 적 준비 1명</span>
        </div>
        <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
          • 내 팀 준비 요원이 0명일 때, 완료된 <b>교전 요원</b>으로 무료 1 AP 대응 가능 (은폐 요원 불가 · 요원당 TP 1회)<br>
          • <b style="color:#fca5a5;">2026 공식 대응 제한:</b> 모든 이동(등반·낙하·접근 지형 포함) <b>최대 2"</b> · <b>중화기(Heavy) 사격 불가</b> · <b>엄호(Guard) 불가</b><br>
          • <b style="color:#fde68a;">엄호↔대응 상호 차단:</b> 엄호 인터럽트를 수행한 요원은 같은 TP에 대응 불가
        </div>
        <div class="grid-3" style="opacity:0.65;">
          <button class="btn btn-xs" disabled>이동 2" 초과</button>
          <button class="btn btn-xs" disabled>중화기 불가</button>
          <button class="btn btn-xs" disabled>엄호 불가</button>
        </div>
        ${!tut.counteractedDone ? `
          <button class="btn btn-orange w-full ${hintKey==='doCounteract'?'tut-pulse':''}" onclick="tutRunCounteractDemo()">완료된 교전 요원(소총수)으로 대응 사격 실행</button>
        ` : (!tut.tpAdvanced ? `
          <div class="rule-alert-cyan space-y-2">
            <div style="font-weight:900;font-size:12.5px;color:#fff;">TP 1 모든 요원 완료! 다음 턴(TP 2)으로 넘어가시겠습니까?</div>
            <div style="font-size:11px;color:var(--muted);">실제 앱에서도 양 팀 준비 요원이 모두 0명이 되면 이 확인 팝업이 자동으로 뜹니다.</div>
            <button class="btn btn-emerald w-full ${hintKey==='nextTp'?'tut-pulse':''}" onclick="tutAdvanceTpDemo()">예 — TP 2로 넘어가기 (AP·대기 초기화)</button>
          </div>
        ` : `<div class="badge badge-emerald w-full" style="justify-content:center;padding:8px;">TP 2 시작! 모든 생존 요원의 AP와 준비 상태가 초기화되었습니다.</div>`)}
      </div>`;
  }

  // Standard 3-Tab Simulated Operative Control Panel (Steps 2, 3, 4, 5, 6, 7, 10)
  const injured = atk.hp > 0 && atk.hp < (atk.maxHp / 2);
  const used = Array.isArray(atk.usedActions) ? atk.usedActions : [];
  const usedRep = used.includes('reposition');
  const usedDash = used.includes('dash');
  const usedCharge = used.includes('charge');
  const repBlocked = usedCharge;
  const dashBlocked = usedCharge;
  const chargeBlocked = usedRep || usedDash || atk.order === 'conceal';
  const fallBlocked = usedRep || usedCharge;

  let tabBody = '';
  if (tut.ctrlTab === 'move') {
    const repPulse = (hintKey === 'doRep' && !tut.moveMode) || (tut.step === 5 && hintKey === 'climbVant' && !tut.moveMode);
    const dashPulse = (hintKey === 'doDash' && !tut.moveMode);
    const chgPulse = (hintKey === 'clickCharge');
    tabBody = `
      <div class="action-card ${usedRep?'used':''} ${repBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:800;font-size:12.5px;color:#fff;">재배치 <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:10.5px;color:var(--muted);">최대 ${injured?'4" (부상 -2")':'6"'} 이동 · 적 1" 진입 불가 · 돌격/후퇴 병행 금지</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0 ${repPulse?'tut-pulse':''}" ${!atk.ready||atk.ap<1||repBlocked?'disabled':''} onclick="tutStartMove('reposition')">사용 (-1 AP)</button>
        </div>
      </div>
      <div class="action-card ${usedDash?'used':''} ${dashBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:800;font-size:12.5px;color:#fff;">질주 <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:10.5px;color:var(--muted);">최대 3" 추가 이동 (부상 미적용 · 재배치 병행 가능 · <b>등반 불가</b>)</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0 ${dashPulse?'tut-pulse':''}" ${!atk.ready||atk.ap<1||dashBlocked?'disabled':''} onclick="tutStartMove('dash')">사용 (-1 AP)</button>
        </div>
      </div>
      <div class="action-card ${usedCharge?'used':''} ${chargeBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:800;font-size:12.5px;color:#fff;">돌격 <span class="badge badge-orange mono">1 AP</span></div>
            <div style="font-size:10.5px;color:var(--muted);">최대 8" 이동 (M+2") · 적 1" 장악 범위 진입 · 교전 명령 필수</div>
          </div>
          <button class="btn btn-xs btn-orange shrink-0 ${chgPulse?'tut-pulse':''}" ${!atk.ready||atk.ap<1||chargeBlocked?'disabled':''} onclick="tutStartMove('charge')">${chargeBlocked?(usedRep||usedDash?'병행 금지':'은폐 불가'):'사용 (-1 AP)'}</button>
        </div>
      </div>
      <div class="action-card ${fallBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:800;font-size:12.5px;color:#fff;">후퇴 <span class="badge badge-soft-red mono">2 AP</span></div>
            <div style="font-size:10.5px;color:var(--muted);">적 1" 장악 범위에서 탈출해 6" 이동 · 재배치/돌격 병행 금지</div>
          </div>
          <span class="badge ${fallBlocked?'badge-soft-red':''}">${fallBlocked?'병행 금지 잠김':'근접 이탈용'}</span>
        </div>
      </div>
      ${tut.step === 3 && hintKey === 'ackMove' ? `
        <button class="btn btn-emerald w-full tut-pulse" onclick="tutAckMoveRules()">✓ 이동 4종과 병행 금지 규칙 확인 완료</button>
      ` : ''}
      ${(tut.step === 3 || tut.step === 10) ? renderMoveCalcBoxHtml(atk, tut.moveMode, tut.lastMoveCalc) : ''}
      ${tut.step === 10 ? `
        <button class="btn btn-sm btn-emerald w-full" ${!atk.ready||atk.ap<1||tut.objCaptured?'disabled':''} onclick="tutCaptureObjective()">미션 행동: 목표물 점령 (-1 AP · 목표물 2" 내)</button>
      ` : ''}`;
  } else if (tut.ctrlTab === 'attack') {
    if (tut.step === 2) {
      // Step 2: Weapon range comparison panel
      tabBody = `
        <div class="card space-y-2" style="padding:10px;">
          <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">무기 사거리(Range) 비교 체험</div>
          <div class="grid-2">
            <button class="btn btn-sm ${tut.weaponRange===6?'btn-orange':'btn-ghost-orange'}" onclick="tutSetWeaponRange(6)">샷건 (사거리 6")</button>
            <button class="btn btn-sm ${tut.weaponRange===0?'btn-cyan':'btn-ghost-cyan'} ${hintKey==='switchRifle'?'tut-pulse':''}" onclick="tutSetWeaponRange(0)">볼트 라이플 (무제한)</button>
          </div>
          <div style="font-size:11px;color:var(--muted);line-height:1.45;">
            • <b>사거리 6" 무기</b>를 고르면 전장에 노란 6" 원이 표시되며, 원 밖의 적은 교전 상태라도 <b>사거리 초과</b>로 쏠 수 없습니다.<br>
            • <b>볼트 라이플(무제한)</b>로 바꾸면 멀리 있는 교전 적에게 바로 사격선이 열립니다.
          </div>
        </div>`;
    } else if (tut.step === 5) {
      // Step 5: Obscured shot + Vantage shot
      tabBody = !tut.combatBox ? `
        <div class="action-card">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:800;font-size:13px;color:#fff;">볼트 라이플 (ATK 4 · 성공 3+ · 피해 3/4)</div>
              <div style="font-size:11px;color:var(--muted);">${!tut.subDone.obsShoot?'현재 고밀도 엄폐 벽 너머 → 차폐 적용 상태':'고지 위 → 정확 1 보너스 적용!'}</div>
            </div>
            ${!tut.subDone.obsShoot
              ? `<button class="btn btn-xs btn-orange ${hintKey==='obsShoot'?'tut-pulse':''}" onclick="tutOpenAttack('ranged','obscured')">차폐 사격</button>`
              : `<button class="btn btn-xs btn-cyan ${hintKey==='vantShoot'?'tut-pulse':''}" ${!tut.subDone.climbVant?'disabled':''} onclick="tutOpenAttack('ranged','vantage')">고지 사격</button>`}
          </div>
        </div>` : renderTutorialCombatBoxHtml(hintKey);
    } else if (tut.step === 6) {
      // Step 6: Injured + CP Reroll
      tabBody = !tut.combatBox ? `
        <div class="cond-check-box danger" style="padding:8px 10px;">
          <div style="font-weight:900;font-size:12px;color:#fca5a5;">부상 적용 중 (체력 5/12W · 절반 미만)</div>
          <div style="font-size:11px;color:#fecaca;margin-top:2px;">볼트 라이플 명중 수치가 <b>3+ → 4+</b>로 악화되었습니다!</div>
        </div>
        <div class="action-card">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:800;font-size:13px;color:#fff;">볼트 라이플 (부상 적용: 성공 4+)</div>
              <div class="mono" style="font-size:11px;color:var(--orange);">보유 CP: ${tut.cp}</div>
            </div>
            <button class="btn btn-xs btn-orange ${hintKey==='rollInj'?'tut-pulse':''}" onclick="tutOpenAttack('ranged','injured');tutRollCombatAtk();">부상 사격 굴리기</button>
          </div>
        </div>` : renderTutorialCombatBoxHtml(hintKey);
    } else if (tut.step === 7) {
      // Step 7: Melee Fight
      tabBody = !tut.combatBox ? `
        <div class="action-card">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:800;font-size:13px;color:#fff;">체인소드 (ATK 4 · 성공 3+ · 피해 4/5)</div>
              <div style="font-size:10.5px;color:var(--muted);">적 1" 장악 범위 안에서 근접전 수행 가능</div>
            </div>
            <button class="btn btn-xs btn-orange ${(hintKey==='parryOnce'||hintKey==='winMelee')?'tut-pulse':''}" ${!tut.subDone.doCharge?'disabled':''} onclick="tutOpenAttack('melee')">근접전 시작</button>
          </div>
        </div>` : renderTutorialCombatBoxHtml(hintKey);
    } else {
      // Step 4 & Step 10 (Ranged + Melee)
      const shootPulse = (hintKey === 'openShoot');
      tabBody = !tut.combatBox ? `
        <div class="action-card">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:800;font-size:13px;color:#fff;">볼트 라이플 (사거리 무제한)</div>
              <div class="mono" style="font-size:11px;color:var(--muted);">ATK 4 · HIT ${injured?'4+(부상)':'3+'} · DMG 3/4</div>
            </div>
            <button class="btn btn-xs btn-cyan ${shootPulse?'tut-pulse':''}" ${!atk.ready||atk.ap<1?'disabled':''} onclick="tutOpenAttack('ranged')">사격 (-1 AP)</button>
          </div>
        </div>
        ${tut.step === 10 ? `
          <div class="action-card">
            <div class="flex items-center justify-between gap-2">
              <div>
                <div style="font-weight:800;font-size:13px;color:#fff;">체인소드 / 나이프 (근접)</div>
                <div class="mono" style="font-size:11px;color:var(--muted);">ATK 4 · HIT ${injured?'4+(부상)':'3+'} · 피해 4/5 (적 1" 내)</div>
              </div>
              <button class="btn btn-xs btn-orange" ${!atk.ready||atk.ap<1?'disabled':''} onclick="tutOpenAttack('melee')">근접 (-1 AP)</button>
            </div>
          </div>` : ''}` : renderTutorialCombatBoxHtml(hintKey);
    }
  } else {
    const ordPulse = (hintKey === 'switchEngage');
    tabBody = `
      <div class="card space-y-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">명령(Order) 전환</div>
        <div class="grid-2">
          <button class="btn btn-sm ${atk.order==='engage'?'btn-orange':'btn-ghost-orange'} ${ordPulse?'tut-pulse':''}" onclick="tutToggleOrder('${atk.id}')">교전</button>
          <button class="btn btn-sm ${atk.order==='conceal'?'btn-cyan':'btn-ghost-cyan'}" onclick="tutToggleOrder('${atk.id}')">은폐</button>
        </div>
        <div style="font-size:11px;color:var(--muted);line-height:1.45;">
          • <b>은폐:</b> 엄폐 1" 뒤면 2" 밖 적의 사격 차단 (단, 사격·돌격 불가)<br>
          • <b>교전:</b> 사격·돌격 모두 가능 (대신 엄폐 뒤에 있어도 사격 대상이 됨)
        </div>
      </div>`;
  }

  // Step 10 Squad switcher + Turn End + Skirmish Log
  const skirmishHeader = tut.step === 10 ? `
    <div class="grid-2">
      ${tut.models.filter(m => m.team === 'my').map(m => `
        <button class="btn btn-xs ${m.id===tut.selectedId?'btn-cyan':''}" onclick="tut.selectedId='${m.id}';tut.moveMode='';tut.combatBox=null;renderTutorialView();">
          ${m.icon} ${esc(m.name.split(' ')[1])} (${m.ready?`${m.ap}AP`:'완료'})
        </button>`).join('')}
    </div>` : '';

  const skirmishFoot = tut.step === 10 ? `
    <div style="border-top:1px solid var(--border);padding-top:8px;" class="space-y-2">
      <button class="btn btn-emerald w-full" ${!atk.ready?'disabled':''} onclick="tutSkirmishEndOp()">
        ${atk.ready ? `✓ ${esc(atk.name)} 턴 종료 (→ 적 AI 응수)` : '✓ 운용 완료된 요원'}
      </button>
      ${tut.skirmishLog.length ? `<div class="card" style="padding:8px;max-height:84px;overflow-y:auto;font-size:11px;color:#cbd5e1;">${tut.skirmishLog.map(l => `<div>• ${esc(l)}</div>`).join('')}</div>` : ''}
    </div>` : '';

  return `
    <div class="card space-y-2" style="padding:11px;border-color:rgba(6,182,212,0.45);">
      ${skirmishHeader}
      <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
        <div class="flex items-center gap-1">
          <span style="font-weight:900;font-size:14px;color:#fff;">${atk.icon} ${esc(atk.name)}</span>
          <span class="badge ${atk.order==='engage'?'badge-orange':'badge-cyan'}">${atk.order==='engage'?'교전':'은폐'}</span>
          ${injured ? `<span class="badge badge-soft-red">부상</span>` : ''}
        </div>
        <div class="flex items-center gap-1 mono">
          <span style="font-size:11px;color:var(--cyan);font-weight:800;">AP ${atk.ap}/${atk.maxAp}</span>
          <span class="ap-pip-row">${pips}</span>
        </div>
      </div>

      <div class="ctrl-tabs">
        <button class="ctrl-tab ${tut.ctrlTab==='move'?'active':''} ${(hintKey==='doRep'||hintKey==='doDash'||hintKey==='climbVant'||hintKey==='clickCharge')&&tut.ctrlTab!=='move'?'tut-pulse':''}" onclick="tut.ctrlTab='move';renderTutorialView();">이동 &amp; AP</button>
        <button class="ctrl-tab ${tut.ctrlTab==='attack'?'active':''} ${(hintKey==='openShoot'||hintKey==='checkRangeBlock'||hintKey==='switchRifle'||hintKey==='obsShoot'||hintKey==='vantShoot'||hintKey==='parryOnce'||hintKey==='winMelee')&&tut.ctrlTab!=='attack'?'tut-pulse':''}" onclick="tut.ctrlTab='attack';renderTutorialView();">공격·무장</button>
        <button class="ctrl-tab ${tut.ctrlTab==='defense'?'active':''} ${hintKey==='switchEngage'&&tut.ctrlTab!=='defense'?'tut-pulse':''}" onclick="tut.ctrlTab='defense';renderTutorialView();">엄폐·은폐</button>
      </div>

      <div class="space-y-2">${tabBody}</div>
      ${skirmishFoot}
    </div>`;
}

function renderTutorialCombatBoxHtml(hintKey) {
  const cb = tut.combatBox;
  if (!cb) return '';
  if (cb.mode === 'ranged') {
    const titleSuffix = cb.specialTag === 'obscured' ? '(차폐 체험)'
      : (cb.isVantage ? '(고지 정확 1)'
      : (cb.isInjured ? '(부상 4+ · CP 재굴림)'
      : (cb.coverAuto ? '(적 엄폐 +1)' : '')));
    return `
      <div class="rule-alert-cyan space-y-2">
        <div class="flex items-center justify-between gap-1">
          <span style="font-weight:900;font-size:12.5px;color:#fff;">전투 해결기 ${titleSuffix}</span>
          <span class="badge mono">${cb.apDeducted ? 'AP 차감됨' : '주사위 굴릴 때 -1 AP'}</span>
        </div>
        ${!cb.rolledAtk ? `
          <button class="btn btn-orange w-full ${(hintKey==='rollAtk'||hintKey==='obsShoot'||hintKey==='vantShoot')?'tut-pulse':''}" onclick="tutRollCombatAtk()">공격 주사위 굴리기 (-1 AP)</button>
        ` : `
          <div class="dice-row">
            ${cb.atkDice.map(d => `
              <div class="die ${d.auto?'die-auto':('die-'+d.res)} ${d.rerolled?'die-rerolled':''} die-anim" style="width:44px;height:44px;font-size:16px;${d.discarded?'opacity:0.32;text-decoration:line-through;':''}">
                <span>${d.auto?'✓':d.val}</span>
                <span class="die-tag">${d.discarded?'제거':(d.downgraded?'강등↓':(d.injMiss?'부상실패':(d.auto?'보전':(d.res==='crit'?'결정':(d.res==='hit'?'성공':'실패')))))}</span>
              </div>`).join('')}
          </div>
          ${cb.specialTag === 'obscured' ? `
            <div style="font-size:11.5px;color:#e9d5ff;line-height:1.45;text-align:center;">
              <b>차폐 효과:</b> 눈 6이 <b>치명→일반 강등↓</b>되었고, 일반 성공(5) 1개가 <b>제거</b>되어 일반 2개만 남았습니다!
            </div>` : ''}
          ${cb.specialTag === 'vantage' ? `
            <div style="font-size:11.5px;color:#6ee7b7;line-height:1.45;text-align:center;">
              <b>고지 효과:</b> 주사위 1개가 굴리지 않고 자동 일반 성공(<b>✓ AUTO</b>)으로 확보되었습니다!
            </div>` : ''}
          ${tut.mode === 'course' && tut.step === 6 ? `
            <div class="space-y-2 text-center">
              ${!cb.rerolledOnce ? `
                <div style="font-size:11.5px;color:#fca5a5;">원래 3+ 명중이지만 <b>부상(+1)</b>으로 4+가 되어 눈 <b>3</b>이 실패했습니다!</div>
                <button class="btn btn-orange w-full tut-pulse" onclick="tutStep6CpReroll()">↻ 지휘 재굴림 (-1 CP · 보유 ${tut.cp} CP)</button>
              ` : `<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">지휘 재굴림(-1 CP)로 실패했던 눈 3을 결정적 성공(6)로 되살렸습니다! (잔여 ${tut.cp} CP)</div>`}
            </div>` : ''}
          ${tut.mode === 'full4tp' && !cb.rolledDef && cb.atkDice.some(d => !d.auto && !d.rerolled && d.res === 'miss') ? `<button class="btn btn-xs btn-ghost-orange w-full" ${tut.full4.myCp<=0?'disabled':''} onclick="tutFull4CpReroll()">↻ 공용 총력전 플로이: 지휘 재굴림 (-1 CP · 보유 ${tut.full4.myCp} CP)</button>` : ''}
          ${(tut.mode === 'full4tp' || tut.step === 4 || tut.step === 10) ? (!cb.rolledDef ? `
            ${cb.vantageOverride ? `
              <div class="op-section-box space-y-1">
                <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:900;">고지 vs 저밀도 엄폐·은폐 → 방어자 강화 엄폐 선택</div>
                <div class="grid-2">
                  <button class="btn btn-xs ${cb.vantageCoverChoice!=='1crit'?'btn-cyan':''}" onclick="tutSetVantageCoverChoice('2norm')">일반 방어 2개 자동</button>
                  <button class="btn btn-xs ${cb.vantageCoverChoice==='1crit'?'btn-orange':''}" onclick="tutSetVantageCoverChoice('1crit')">치명 방호 1개 자동</button>
                </div>
              </div>` : ''}
            <button class="btn btn-emerald w-full ${hintKey==='rollDef'?'tut-pulse':''}" onclick="tutRollCombatDef()">방어 굴리기 ${cb.vantageOverride ? (cb.vantageCoverChoice==='1crit' ? '(강화 엄폐 치명 1✓)' : '(강화 엄폐 일반 2✓)') : (cb.coverAuto ? '(엄폐 자동 방어 ✓ 포함)' : '')}</button>
          ` : `
            <div class="dice-row">
              ${Array.from({ length: cb.autoCritSaves || 0 }).map(() => `<div class="die die-crit" style="width:44px;height:44px;font-size:16px;"><span>✓</span><span class="die-tag">강화치명</span></div>`).join('')}
              ${Array.from({ length: (typeof cb.autoNormSaves === 'number' ? cb.autoNormSaves : (cb.coverAuto ? 1 : 0)) }).map(() => `<div class="die die-auto" style="width:44px;height:44px;font-size:16px;"><span>✓</span><span class="die-tag">${cb.vantageOverride?'강화엄폐':'엄폐'}</span></div>`).join('')}
              ${cb.defDice.map(d => `<div class="die die-${d.res} die-anim" style="width:44px;height:44px;font-size:16px;"><span>${d.val}</span><span class="die-tag">${d.res==='crit'?'결정':(d.res==='hit'?'방호':'실패')}</span></div>`).join('')}
            </div>
            <div class="space-y-1">
              <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">주사위 상쇄 과정 (일반 1:1 / 치명 2:1)</div>
              ${(cb.cancelLines || []).map(ln => `<div class="tut-cancel-row"><span>${esc(ln)}</span></div>`).join('')}
            </div>
            <button class="btn btn-red w-full ${hintKey==='applyDmg'?'tut-pulse':''}" onclick="tutApplyRangedDmg()">적군에게 ${cb.dmg} 피해 적용하기</button>
          `) : ''}
        `}
      </div>`;
  } else {
    return `
      <div class="rule-alert space-y-2">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:12.5px;color:#fde68a;">근접전 (근접전) 체험</span>
          <span class="mono" style="font-size:11px;">대상 피해 ${cb.meleeAtkDmg} / 아군 피해 ${cb.meleeDefDmg}</span>
        </div>
        ${!cb.rolledAtk ? `
          <button class="btn btn-orange w-full tut-pulse" onclick="tutRollCombatAtk()">근접 주사위 동시 굴리기 (-1 AP)</button>
        ` : `
          <div style="font-size:10.5px;color:var(--cyan);font-weight:800;">아군 주사위 (6 치명 5DMG / 3+ 일반 4DMG)</div>
          <div class="dice-row">
            ${cb.atkDice.map(d => `<div class="die die-${d.res}" style="width:38px;height:38px;font-size:15px;${d.used?'opacity:0.25;':''}"><span>${d.val}</span><span class="die-tag">${d.used?'사용':(d.res==='crit'?'결정':(d.res==='hit'?'성공':'실패'))}</span></div>`).join('')}
          </div>
          <div style="font-size:10.5px;color:#fca5a5;font-weight:800;">상대 반격 주사위 (4+ 일반 3DMG)</div>
          <div class="dice-row">
            ${cb.defMeleeDice.map(d => `<div class="die die-${d.res}" style="width:38px;height:38px;font-size:15px;${d.used?'opacity:0.25;':''}"><span>${d.val}</span><span class="die-tag">${d.used?'사용':(d.res==='crit'?'결정':(d.res==='hit'?'성공':'실패'))}</span></div>`).join('')}
          </div>
          ${!cb.applied ? (
            cb.atkDice.some(d => !d.used && d.res !== 'miss')
              ? `<div class="grid-2">
                  <button class="btn btn-orange btn-sm ${hintKey==='winMelee'?'tut-pulse':''}" onclick="tutMeleeChoice('strike')">타격</button>
                  <button class="btn btn-cyan btn-sm ${hintKey==='parryOnce'?'tut-pulse':''}" onclick="tutMeleeChoice('parry')">막기</button>
                </div>`
              : `<button class="btn btn-emerald btn-sm w-full" onclick="tutMeleeChoice('strike')">아군 명중 없음 — 상대 반격 처리 후 종료</button>`
          ) : `
            <button class="btn btn-emerald btn-sm w-full" onclick="tut.combatBox=null;renderTutorialView();">근접 종료 · 무장 목록으로</button>
          `}
          <div style="font-size:11px;color:#cbd5e1;max-height:76px;overflow-y:auto;">${cb.meleeLog.map(l => `<div>• ${esc(l)}</div>`).join('')}</div>
        `}
      </div>`;
  }
}

function renderTutorialSandbox(root) {
  const atk = tut.models.find(m => m.id === tut.selectedId) || tut.models[0];
  const def = tut.models.find(m => m.id === tut.targetId) || tut.models[2];
  const wRange = tut.weaponRange || 0;
  const los = evalTutorialLOS(atk, def, wRange);

  // Condition-by-condition checklist (Pure Lite Rules - No faction gimmicks!)
  const checks = [];
  if (los) {
    checks.push({ ok: atk.order === 'engage', label: `공격자 명령: ${atk.order==='engage'?'교전 — 사격 가능':'은폐 — 사격 불가'}` });
    checks.push({ ok: los.dist > 1.08, label: `근접 통제 거리: ${los.dist > 1.08 ? `1" 밖 (${los.dist}") — 사격 가능` : `1" 이내 (${los.dist}") — 사격 불가 (근접만 가능)`}` });
    checks.push({ ok: !los.outOfRange, label: `무기 사거리: ${wRange===0 ? `무제한 (거리 ${los.dist}") — 통과` : (los.outOfRange ? `사거리 초과! (${los.dist}" > ${wRange}") — 사격 불가` : `사거리 내 (${los.dist}" ≤ ${wRange}") — 통과`)}` });
    const concealHidden = (def.order === 'conceal' && los.hasCover && los.dist > 2.0 && !los.vantageOverride);
    checks.push({ ok: !concealHidden, label: `대상 은폐/엄폐: ${concealHidden ? `엄폐 1" 뒤 은폐 (2" 초과) — 대상 지정 불가` : (los.vantageOverride ? '고지에서 저밀도 엄폐 뒤 은폐 관통 가능!' : (los.hasCover ? `엄폐 적용 (${los.coverType==='heavy'?'고밀도 엄폐':'저밀도 엄폐'}) — 방어 +1` : '개활지 — 엄폐 없음'))}` });
    if (los.isObscured) checks.push({ ok: true, warn: true, label: '차폐: 고밀도 엄폐 벽 통과 → 공격 치명→일반 강등 & 일반 1개 제거' });
    if (los.isVantage)  checks.push({ ok: true, warn: true, label: los.vantageAccurate ? '고지: 교전 대상 정확 1(자동 성공 1개) 보너스' : '고지: 은폐 대상에는 정확 미적용 (저밀도 엄폐 은폐 조준 시 강화 엄폐 2일반/1치명)' });
    if (tut.sandboxPortableCover && los.hasCover) checks.push({ ok: true, warn: true, label: '휴대용 바리케이드 밀착 엄폐(Protective): 방호 수치 SV +1 향상 (최대 2+)' });
  }

  root.innerHTML = `
    <div class="tut-layout">
      <div class="space-y-3">
        ${renderTutorialBoardSvg()}
      </div>
      <div class="space-y-3">
        <div class="card space-y-2" style="padding:12px;">
          <div class="flex items-center justify-between gap-2">
            <span style="font-weight:900;font-size:14px;color:#fff;">자유 사거리·시야선 실험실</span>
            <button class="btn btn-xs" onclick="initTutorialState('sandbox',0);renderTutorialView();">↺ 위치 초기화</button>
          </div>
          <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
            아군·적군 중 아무 모델이나 누른 뒤 전장 빈 곳을 터치하면 즉시 이동합니다. 무기 사거리와 명령을 바꿔가며 <b>순수 라이트 룰 시야 판정</b>을 실험해 보세요.
          </div>

          <!-- 동적 이동력 · 지형 비용 실험 모드 -->
          <div style="border-top:1px solid var(--border);padding-top:8px;" class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">이동 동적 계산 실험 모드</span>
              <button class="btn btn-xs ${atk.hp < atk.maxHp/2 ? 'btn-red' : ''}" style="min-height:24px;" onclick="tutSandboxToggleInjured()">${atk.hp < atk.maxHp/2 ? '부상 ON (M-2")' : '부상 테스트 OFF'}</button>
            </div>
            <div class="grid-4">
              <button class="btn btn-xs ${tut.sandboxMoveType==='free'?'btn-cyan':''}" onclick="tut.sandboxMoveType='free';tut.lastMoveCalc=null;renderTutorialView();">자유 배치</button>
              <button class="btn btn-xs ${tut.sandboxMoveType==='reposition'?'btn-cyan':''}" onclick="tut.sandboxMoveType='reposition';tut.lastMoveCalc=null;renderTutorialView();">재배치</button>
              <button class="btn btn-xs ${tut.sandboxMoveType==='dash'?'btn-cyan':''}" onclick="tut.sandboxMoveType='dash';tut.lastMoveCalc=null;renderTutorialView();">질주 3"</button>
              <button class="btn btn-xs ${tut.sandboxMoveType==='charge'?'btn-orange':''}" onclick="tut.sandboxMoveType='charge';tut.lastMoveCalc=null;renderTutorialView();">돌격</button>
            </div>
            ${renderMoveCalcBoxHtml(tut.models.find(m => m.id === (tut.sandboxMoveId || tut.selectedId)) || atk, tut.sandboxMoveType, tut.lastMoveCalc)}
          </div>

          <!-- 무기 사거리 선택 (특수효과 없는 범용 라이트 룰) -->
          <div style="border-top:1px solid var(--border);padding-top:8px;" class="space-y-1">
            <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">공격자 무기 사거리 설정</div>
            <div class="grid-3">
              <button class="btn btn-xs ${wRange===0?'btn-cyan':''}" onclick="tutSetWeaponRange(0)">무제한 (라이플)</button>
              <button class="btn btn-xs ${wRange===8?'btn-orange':''}" onclick="tutSetWeaponRange(8)">사거리 8" (피스톨)</button>
              <button class="btn btn-xs ${wRange===6?'btn-orange':''}" onclick="tutSetWeaponRange(6)">사거리 6" (단거리)</button>
            </div>
          </div>

          <div class="grid-2 mt-1">
            <div>
              <div style="font-size:10px;color:var(--cyan);font-weight:800;margin-bottom:4px;">공격자 (선택 후 빈 곳 터치=이동)</div>
              <div class="space-y-1">
                ${tut.models.filter(m => m.team === 'my').map(m => `
                  <div class="flex items-center gap-1">
                    <button class="btn btn-xs flex-1 ${m.id===tut.selectedId?'btn-cyan':''}" onclick="tutSandboxSelectModel('${m.id}')">${m.icon} ${esc(m.name.split(' ')[1]||m.name)}</button>
                    <button class="btn btn-xs ${m.order==='engage'?'btn-orange':'btn-ghost-cyan'}" onclick="tutToggleOrder('${m.id}')">${m.order==='engage'?'교전':'은폐'}</button>
                  </div>`).join('')}
              </div>
            </div>
            <div>
              <div style="font-size:10px;color:var(--orange);font-weight:800;margin-bottom:4px;">대상 (선택 후 빈 곳 터치=이동)</div>
              <div class="space-y-1">
                ${tut.models.filter(m => m.team === 'enemy').map(m => `
                  <div class="flex items-center gap-1">
                    <button class="btn btn-xs flex-1 ${m.id===tut.targetId?'btn-orange':''}" onclick="tutSandboxSelectModel('${m.id}')">${m.icon} ${esc(m.name.split(' ')[1]||m.name)}</button>
                    <button class="btn btn-xs ${m.order==='engage'?'btn-orange':'btn-ghost-cyan'}" onclick="tutToggleOrder('${m.id}')">${m.order==='engage'?'교전':'은폐'}</button>
                  </div>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="card space-y-2" style="padding:12px;border-color:${los?los.lineColor:'var(--border)'};">
          <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">간소화 규칙 체크 // 사격 조건 실시간 판정</div>
          <div class="space-y-1">
            ${checks.map(c => `
              <div class="tut-cancel-row" style="border-color:${c.ok?(c.warn?'rgba(245,158,11,0.5)':'rgba(16,185,129,0.45)'):'rgba(239,68,68,0.6)'};color:${c.ok?(c.warn?'#fde68a':'#a7f3d0'):'#fecaca'};">
                <span>${c.ok ? (c.warn ? '[주의]' : '✓') : '✕'} ${esc(c.label)}</span>
              </div>`).join('')}
          </div>
        </div>

        <div class="card space-y-2" style="padding:11px;border-color:rgba(6,182,212,0.45);">
          <div class="flex items-center justify-between gap-2">
            <span class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">2026 공용 장비 미니 체험 (섬광탄 · 휴대용 바리케이드)</span>
            <button class="btn btn-xs ${tut.sandboxPortableCover?'btn-emerald':''}" style="min-height:24px;" onclick="tut.sandboxPortableCover=!tut.sandboxPortableCover;renderTutorialView();">휴대용 밀착 ${tut.sandboxPortableCover?'ON(SV+1)':'OFF'}</button>
          </div>
          <div class="grid-2">
            <button class="btn btn-xs btn-emerald" onclick="tutSandboxRollStun(true)">섬광탄 유효 대상 (2+)</button>
            <button class="btn btn-xs btn-orange" onclick="tutSandboxRollStun(false)">1" 스플래시 비유효 (3+)</button>
          </div>
          ${tut.sandboxStunResult ? `<div class="rule-alert-cyan" style="font-size:11px;font-weight:800;">${esc(tut.sandboxStunResult)}</div>` : ''}
          <div style="font-size:10px;color:var(--muted);line-height:1.45;">
            • <b>폭발 수류탄:</b> 프래그(폭발 2"·포화) / 크랙(관통 1·포화) · <b>지뢰:</b> 1" 접촉 시 D3+3<br>
            • <b>철조망:</b> 통과/넘기 +1" · <b>탄약 보관함:</b> 0 AP 보급(사격 1재굴림) · <b>통신 중계기:</b> 통제 시 지원 +3"
          </div>
        </div>
      </div>
    </div>`;
}

function tutSandboxRollStun(isValidTarget) {
  if (!tut) return;
  const need = isValidTarget ? 2 : 3;
  const d = rollD6();
  const ok = d >= need;
  tut.sandboxStunResult = `섬광탄(${isValidTarget ? '유효 대상 2+' : '1" 스플래시 비유효 3+'}) 1D6=${d} → ${ok ? '혼미(APL -1) 성공! (순보정 ±1 상한)' : '저항 (미적용)'}`;
  toast(tut.sandboxStunResult);
  renderTutorialView();
}


// ============================================================================
// v6.3 추가 1: 전투 준비 5단계 (Ch.0) 인터랙티브 액션 & UI
// ============================================================================
function tutPrepPickEquip(eq) {
  if (!tut || !tut.prep) return;
  tut.prep.equip = eq;
  markTutSubDone('prepEquip');
  toast(`공용 장비 [${eq}] 선택 완료!`);
  renderTutorialView();
}

function tutPrepPickOps(critOp, tacOp) {
  if (!tut || !tut.prep) return;
  tut.prep.critOp = critOp;
  tut.prep.tacOp = tacOp;
  markTutSubDone('prepOps');
  toast(`Crit Op [${critOp}] · Tac Op [${tacOp}] 선택 완료!`);
  renderTutorialView();
}

function tutPrepLockPrimary(opCode) {
  if (!tut || !tut.prep) return;
  tut.prep.primaryOp = opCode;
  tut.prep.primaryLocked = true;
  markTutSubDone('prepPrimary');
  toast('주요 작전 비공개 잠금 완료! (TP 4 종료 후 공개 정산)');
  renderTutorialView();
}

function tutPrepDeployModels() {
  if (!tut || !tut.prep) return;
  tut.prep.deployed = true;
  const a1 = tut.models.find(m => m.id === 'a1');
  const a2 = tut.models.find(m => m.id === 'a2');
  const e1 = tut.models.find(m => m.id === 'e1');
  const e2 = tut.models.find(m => m.id === 'e2');
  if (a1) { a1.x = 2.6; a1.y = 6.2; a1.order = 'conceal'; }
  if (a2) { a2.x = 2.8; a2.y = 9.2; a2.order = 'conceal'; }
  if (e1) { e1.x = 15.2; e1.y = 8.4; e1.order = 'conceal'; }
  if (e2) { e2.x = 15.2; e2.y = 4.6; e2.order = 'conceal'; }
  markTutSubDone('prepDeploy');
  toast('드롭존 배치 완료! 양 팀 초기 은폐 명령으로 안전하게 배치되었습니다.');
  renderTutorialView();
}


function renderTutorialPrepPanelHtml(hintKey) {
  const p = tut.prep || {};
  const stepCls = (done, curKey) => done ? 'done' : (hintKey === curKey ? 'active' : '');
  return `
    <div class="card space-y-2" style="padding:12px;border-color:rgba(16,185,129,0.5);">
      <div class="flex items-center justify-between">
        <span style="font-weight:900;font-size:13.5px;color:#fff;">전투 시작 전 준비 4단계</span>
        <span class="badge badge-emerald mono">전투 준비</span>
      </div>

      <div class="prep-step-card ${stepCls(!!p.equip, 'prepEquip')} space-y-1">
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span style="font-size:12px;font-weight:900;color:#fff;">① 전투 장비 선택 (최대 4종) ${p.equip ? `<span class="badge badge-emerald">${esc(p.equip)}</span>` : ''}</span>
          <span class="badge badge-cyan">양 팀 공개 정보</span>
        </div>
        <div style="font-size:11px;color:#cbd5e1;line-height:1.45;">
          • <b>무엇인가:</b> 기본 무기 외에 전투에 챙기는 전술 소품입니다. 공용 장비(수류탄·연막탄·바리케이드·사다리 등)와 내 팩션 전용 장비를 합쳐 <b>최대 4종</b>을 고릅니다.<br>
          • <b>실전 핵심:</b> 공통 핵심 임무에 맞춰 고르며, 상대에게 공개되고 <b>선택하지 않은 장비는 전투 중 사용할 수 없습니다.</b> 먼저 연습용 장비 1종을 고르세요.
        </div>
        <div class="grid-3 mt-1">
          ${['프래그 수류탄 (폭발 2"·포화)', '섬광탄 (유효 2+/비유효 3+)', '휴대용 바리케이드 (SV +1)'].map(eq =>
            `<button class="btn btn-xs ${p.equip===eq?'btn-emerald':''} ${hintKey==='prepEquip'?'tut-pulse':''}" onclick="tutPrepPickEquip('${jsStr(eq)}')">${esc(eq)}</button>`
          ).join('')}
        </div>
      </div>

      <div class="prep-step-card ${stepCls(!!p.critOp, 'prepOps')} space-y-1">
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span style="font-size:12px;font-weight:900;color:#fff;">② 공통 핵심 임무(Crit Op) &amp; 비공개 전술 임무(Tac Op) ${p.critOp ? `<span class="badge badge-cyan">${esc(p.critOp)}</span>` : ''}</span>
          <span class="badge badge-orange">핵심 공개 · 전술 비공개</span>
        </div>
        <div style="font-size:11px;color:#cbd5e1;line-height:1.45;">
          • <b>공통 핵심 임무(Crit Op · 양 팀 공개):</b> 이번 판에서 양쪽이 함께 겨루는 메인 목표물 미션입니다(최대 6 VP). 예: <i>확보</i>는 거점 확보·유지, <i>약탈</i>은 거점 점령 중 약탈 행동으로 득점합니다.<br>
          • <b>비공개 전술 임무(Tac Op · 나만 아는 비밀 임무):</b> 내 킬팀만 몰래 수행하는 서브 미션(최대 6 VP)입니다. 상대가 눈치채고 방해하지 못하도록 카드의 공개 조건을 충족할 때까지 숨겨둡니다.
        </div>
        <div class="grid-2 mt-1">
          <button class="btn btn-xs ${p.critOp==='확보 (Secure)'?'btn-cyan':''} ${hintKey==='prepOps'?'tut-pulse':''}" onclick="tutPrepPickOps('확보 (Secure)','외곽 방어선 확보 (2026)')">확보 + 외곽 방어선 확보</button>
          <button class="btn btn-xs ${p.critOp==='약탈 (Loot)'?'btn-cyan':''} ${hintKey==='prepOps'?'tut-pulse':''}" onclick="tutPrepPickOps('약탈 (Loot)','조명탄 신호 (2026)')">약탈 + 조명탄 신호</button>
        </div>
      </div>

      <div class="prep-step-card ${stepCls(!!p.primaryLocked, 'prepPrimary')} space-y-1">
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span style="font-size:12px;font-weight:900;color:#fff;">③ 비공개 주요 작전(Primary Op) 잠금 ${p.primaryLocked ? '<span class="badge badge-purple">잠금 완료</span>' : ''}</span>
          <span class="badge badge-purple">비공개 보너스</span>
        </div>
        <div style="font-size:11px;color:#cbd5e1;line-height:1.45;">
          • <b>무엇인가:</b> 내가 가장 자신 있는 점수 분야(<b>핵심 임무 / 전술 임무 / 처치 임무</b> 중 1개)에 거는 비밀 승부수입니다. 전투 시작 전 몰래 잠갔다가 <b>전환점 4 종료 후 공개</b>합니다.<br>
          • <b>점수 계산:</b> 선택한 분야에서 얻은 점수의 <b>절반(올림, 최대 +3 VP)</b>이 추가됩니다. 예: 해당 분야 4점 → <b>+2 VP</b>, 5점 → <b>+3 VP</b>.
        </div>
        <div class="grid-3 mt-1">
          ${[['crit','핵심 임무 잠금'],['tac','전술 임무 잠금'],['kill','처치 임무 잠금']].map(([c, lbl]) =>
            `<button class="btn btn-xs ${p.primaryOp===c?'btn-orange':''} ${hintKey==='prepPrimary'?'tut-pulse':''}" onclick="tutPrepLockPrimary('${c}')">${lbl}</button>`
          ).join('')}
        </div>
      </div>

      <div class="prep-step-card ${stepCls(!!p.deployed, 'prepDeploy')} space-y-1">
        <div style="font-size:12px;font-weight:900;color:#fff;">④ 전장 드롭존 배치 &amp; 초기 은폐 명령 ${p.deployed ? '<span class="badge badge-emerald">배치 완료</span>' : ''}</div>
        <div style="font-size:11px;color:var(--muted);">파란 아군 드롭존에 요원을 배치하고 첫 턴 저격을 피하기 위해 은폐로 시작합니다.</div>
        <button class="btn btn-xs btn-cyan w-full mt-1 ${hintKey==='prepDeploy'?'tut-pulse':''}" onclick="tutPrepDeployModels()">아군·적군 드롭존 자동 배치</button>
      </div>


    </div>`;
}

function tutSandboxToggleInjured() {
  if (!tut) return;
  const m = tut.models.find(x => x.id === (tut.sandboxMoveId || tut.selectedId));
  if (!m) return;
  m.hp = (m.hp < m.maxHp / 2) ? m.maxHp : Math.max(1, Math.floor(m.maxHp / 2) - 1);
  tut.lastMoveCalc = null;
  renderTutorialView();
}

// ============================================================================
// v6.3 추가 2: 4 TP 완주 모드 (TP 1 ~ TP 4 전략·교대·NPO 이유·Primary 최종 정산)
// ============================================================================
function initTutorialFull4Tp() {
  tut.models = createTutorialBaseModels();
  const m = (id) => tut.models.find(x => x.id === id);
  m('a1').x = 3.0; m('a1').y = 6.2; m('a1').order = 'conceal'; m('a1').hp = 12; m('a1').ap = 3; m('a1').ready = true;
  m('a2').x = 3.6; m('a2').y = 9.4; m('a2').order = 'engage';  m('a2').hp = 12; m('a2').ap = 3; m('a2').ready = true;
  m('e1').x = 14.4; m('e1').y = 8.4; m('e1').order = 'conceal'; m('e1').hp = 8; m('e1').ap = 2; m('e1').ready = true;
  m('e2').x = 13.8; m('e2').y = 5.0; m('e2').order = 'engage';  m('e2').hp = 8; m('e2').ap = 2; m('e2').ready = true;

  tut.selectedId = 'a1';
  tut.targetId = 'e2';
  tut.moveMode = '';
  tut.lastMoveCalc = null;
  tut.combatBox = null;
  tut.weaponRange = 0;

  tut.full4 = {
    tp: 1,
    phase: 'prep',
    myCp: 3,
    enCp: 3,
    prevSecond: null,
    initRoll: null,
    myInitCards: { reroll: 1, mod1: 0, mod2: 0, mod3: 0 },
    enInitCards: { reroll: 0, mod1: 0, mod2: 0, mod3: 0 },
    firstPlayer: 'my',
    objOwner: 'none',
    objSecuredBy: 'none',
    myCrit: 0,
    myTac: 0,
    enCrit: 0,
    enTac: 0,
    primaryOp: '',
    primaryLocked: false,
    primaryRevealed: false,
    stratFocusOn: false,
    ffCoverUsed: false,
    ffCoverActive: false,
    npoLastReason: 'NPO 대기 중 — 아군 1명이 운용을 끝내면 AI가 성향에 맞춰 자동 행동하고 이유를 해설합니다.',
    logs: ['4 TP 완주 모드 시작! 먼저 주요 작전를 비공개로 잠근 뒤 TP 1을 시작하세요.']
  };
}

function tutFull4LockPrimary(code) {
  if (!tut || !tut.full4) return;
  tut.full4.primaryOp = code;
  tut.full4.primaryLocked = true;
  tut.full4.phase = 'strategy';
  tut.full4.logs.unshift(`[준비] 주요 작전 비공개 잠금 완료 (TP 4 종료 시 공개 정산)`);
  toast('주요 작전 잠금 완료! TP 1 전략 단계로 진입합니다.');
  renderTutorialView();
}

function tutFull4RollInit() {
  if (!tut || !tut.full4) return;
  const f = tut.full4;
  const rMy = rollD6();
  const rEn = rollD6();
  let winner = rMy > rEn ? 'my' : (rEn > rMy ? 'enemy' : (f.tp >= 2 && f.prevSecond ? f.prevSecond : 'my'));
  f.initRoll = { my: rMy, en: rEn, winner };
  renderTutorialView();
}

function tutFull4UseInitCard(cardType, sign = 1) {
  if (!tut || !tut.full4 || !tut.full4.initRoll) return;
  const f = tut.full4;
  const c = f.myInitCards;
  if (!c || (c[cardType] || 0) <= 0) return;
  c[cardType] -= 1;
  if (cardType === 'reroll') {
    const nr = rollD6();
    f.initRoll.my = nr;
    f.logs.unshift(`[TP${f.tp}] 🃏 주도권 재굴림 카드 사용 → 새 눈 ${nr}`);
    toast(`🃏 주도권 재굴림 카드 사용 → ${nr}!`);
  } else {
    const val = (cardType === 'mod1' ? 1 : (cardType === 'mod2' ? 2 : 3)) * sign;
    f.initRoll.my += val;
    const sTxt = val > 0 ? `+${val}` : `${val}`;
    f.logs.unshift(`[TP${f.tp}] 🃏 주도권 보정 카드(${sTxt}) 사용 → 합계 ${f.initRoll.my}`);
    toast(`🃏 주도권 보정 카드(${sTxt}) 적용 → 합계 ${f.initRoll.my}!`);
  }
  f.initRoll.winner = f.initRoll.my > f.initRoll.en ? 'my' : (f.initRoll.en > f.initRoll.my ? 'enemy' : (f.tp >= 2 && f.prevSecond ? f.prevSecond : 'my'));
  renderTutorialView();
}


function tutFull4CpReroll() {
  if (!tut || !tut.full4 || !tut.combatBox) return;
  if (tut.full4.myCp <= 0) { toastWarn('보유 CP가 부족합니다.'); return; }
  const cb = tut.combatBox;
  const targetDie = cb.atkDice.find(d => !d.auto && !d.rerolled && d.res === 'miss');
  if (!targetDie) { toast('재굴림할 실패 주사위가 없습니다.'); return; }
  tut.full4.myCp -= 1;
  const hitNeed = cb.isInjured ? 4 : 3;
  const v = rollD6();
  targetDie.val = v;
  let newRes = v === 6 ? 'crit' : (v >= hitNeed ? 'hit' : 'miss');
  let obsNote = '';
  if (cb.isObscured) {
    if (newRes === 'crit') {
      newRes = 'hit';
      targetDie.downgraded = true;
      obsNote = ' · 차폐 강등↓';
    }
    if (newRes === 'hit' && !cb.atkDice.some(d => d.discarded)) {
      targetDie.discarded = true;
      obsNote += ' · 차폐 제거';
    }
  }
  targetDie.res = newRes;
  targetDie.rerolled = true;
  const resLbl = targetDie.discarded ? '차폐 제거' : (targetDie.res==='crit'?'결정적 성공':(targetDie.res==='hit'?'일반 성공':'실패'));
  tut.full4.logs.unshift(`[TP${tut.full4.tp}] ↻ 지휘 재굴림 (-1 CP) → 눈 ${v} (${resLbl}${obsNote})`);
  toast(`↻ 지휘 재굴림(-1 CP) 결과: ${v} (${resLbl}${obsNote})`);
  renderTutorialView();
}
function tutFull4ToggleStratPloy() {
  if (!tut || !tut.full4 || tut.full4.phase !== 'strategy') return;
  const f = tut.full4;
  if (f.stratFocusOn) {
    f.stratFocusOn = false; f.myCp += 1;
    toast('전략 플로이 [집중 사격] 취소 (+1 CP 환불)');
  } else {
    if (f.myCp < 1) { toastWarn('보유 CP가 부족합니다.'); return; }
    f.myCp -= 1; f.stratFocusOn = true;
    f.logs.unshift(`[TP${f.tp} 전략 플로이] 집중 사격 발동 (-1 CP · 눈 1 자동 재굴림 & +1 피해)`);
    toast('전략 플로이 [집중 사격] 발동! 이번 TP 끝까지 지속됩니다.');
  }
  renderTutorialView();
}
function tutFull4UseFirefightCover() {
  if (!tut || !tut.full4 || tut.full4.phase !== 'firefight') return;
  const f = tut.full4;
  if (f.ffCoverUsed) { toastWarn('연습용 총력전 플로이는 TP당 1회만 사용 가능합니다.'); return; }
  if (f.myCp < 1) { toastWarn('보유 CP가 부족합니다.'); return; }
  f.myCp -= 1; f.ffCoverUsed = true; f.ffCoverActive = true;
  f.logs.unshift(`[TP${f.tp} 총력전 플로이] 긴급 엄폐 발동 (-1 CP · 다음 NPO 공격 피해 -1 경감)`);
  toast('총력전 플로이 [긴급 엄폐] 발동! 다음 NPO 공격 피해가 1 경감됩니다.');
  renderTutorialView();
}

function tutFull4StartFirefight(firstWho) {
  if (!tut || !tut.full4) return;
  const f = tut.full4;
  if (f.initRoll && f.tp >= 1 && f.tp <= 3) {
    const loser = f.initRoll.winner === 'my' ? 'enemy' : 'my';
    const ck = f.tp === 1 ? 'mod1' : (f.tp === 2 ? 'mod2' : 'mod3');
    if (loser === 'my') {
      f.myInitCards[ck] = (f.myInitCards[ck] || 0) + 1;
      f.logs.unshift(`[TP${f.tp}] 🃏 주도권 굴림 패배 보상: 내 팀 [±${f.tp} 보정 카드] 획득`);
    } else {
      f.enInitCards[ck] = (f.enInitCards[ck] || 0) + 1;
    }
  }
  f.firstPlayer = firstWho;
  f.prevSecond = firstWho === 'my' ? 'enemy' : 'my';
  if (f.tp >= 2) {
    if (firstWho === 'my') { f.myCp += 1; f.enCp += 2; }
    else { f.myCp += 2; f.enCp += 1; }
  }
  f.phase = 'firefight';
  f.logs.unshift(`[TP${f.tp}] 주도권 확정: ${firstWho==='my'?'내 팀':'NPO'} (${f.tp>=2 ? (firstWho==='my'?'내 +1CP / 적 +2CP':'내 +2CP / 적 +1CP') : 'TP1 기본 3CP'})`);
  if (firstWho === 'enemy') {
    tutFull4RunNpoActivation();
  }
  const nextAlly = tut.models.find(m => m.team === 'my' && m.hp > 0 && m.ready);
  if (nextAlly) tut.selectedId = nextAlly.id;
  renderTutorialView();
}

function tutFull4CaptureSecure() {
  if (!tut || !tut.full4) return;
  const f = tut.full4;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!atk || !atk.ready || atk.ap < 1) { toastWarn('잔여 AP가 부족합니다.'); return; }
  const distObj = Math.hypot(atk.x - TUT_OBJECTIVE.x, atk.y - TUT_OBJECTIVE.y);
  if (distObj > 2.2) {
    toastWarn(`목표물에서 너무 멉니다! 목표물 2" 이내로 이동하세요 (현재 ${Math.round(distObj*10)/10}").`);
    return;
  }
  atk.ap -= 1;
  f.objOwner = 'my';
  f.objSecuredBy = 'my';
  f.logs.unshift(`[TP${f.tp}] ${atk.name} 목표물 확보(Secure · -1 AP) 완료!`);
  toast('목표물 확보(Secured) 완료! TP 2~4 종료 시 핵심 임무 +2 VP 조건 충족');
  renderTutorialView();
}

function tutFull4RunNpoActivation() {
  const f = tut.full4;
  const readyEn = tut.models.find(m => m.team === 'enemy' && m.hp > 0 && m.ready);
  if (!readyEn) return;
  readyEn.ready = false;
  readyEn.ap = 0;

  const aliveAllies = tut.models.filter(m => m.team === 'my' && m.hp > 0);
  if (!aliveAllies.length) return;
  aliveAllies.sort((a, b) => Math.hypot(a.x - readyEn.x, a.y - readyEn.y) - Math.hypot(b.x - readyEn.x, b.y - readyEn.y));
  const near = aliveAllies[0];
  const dist = Math.hypot(near.x - readyEn.x, near.y - readyEn.y);
  const isBrawler = readyEn.id === 'e2';

  let reason = '';
  if (isBrawler) {
    const effM = readyEn.hp < readyEn.maxHp / 2 ? 4 : 6;
    if (dist <= effM + 2.1) {
      const dx = near.x - readyEn.x, dy = near.y - readyEn.y;
      const len = Math.max(0.1, Math.hypot(dx, dy));
      readyEn.x = Math.round((near.x - (dx / len) * 0.85) * 10) / 10;
      readyEn.y = Math.round((near.y - (dy / len) * 0.85) * 10) / 10;
      readyEn.order = 'engage';
      let dmg = readyEn.hp < readyEn.maxHp / 2 ? 2 : 3;
      let ffNote = '';
      if (f.ffCoverActive && dmg > 1) { dmg -= 1; f.ffCoverActive = false; ffNote = ', 긴급엄폐 -1'; }
      near.hp = Math.max(0, near.hp - dmg);
      reason = `${readyEn.name}(돌격형): 돌격 사거리(${effM+2}") 안에 [${near.name}] 감지(거리 ${Math.round(dist*10)/10}") → 최우선 돌격 후 근접(근접전 · -${dmg}W${ffNote}) 선택!`;
    } else {
      const tx = f.objSecuredBy !== 'enemy' ? TUT_OBJECTIVE.x : near.x;
      const ty = f.objSecuredBy !== 'enemy' ? TUT_OBJECTIVE.y : near.y;
      const dx = tx - readyEn.x, dy = ty - readyEn.y;
      const len = Math.max(0.1, Math.hypot(dx, dy));
      const stepD = Math.min(effM, Math.max(0, len - 1.2));
      readyEn.x = Math.round((readyEn.x + (dx / len) * stepD) * 10) / 10;
      readyEn.y = Math.round((readyEn.y + (dy / len) * stepD) * 10) / 10;
      readyEn.order = 'engage';
      if (Math.hypot(readyEn.x - TUT_OBJECTIVE.x, readyEn.y - TUT_OBJECTIVE.y) <= 2.1) {
        f.objOwner = 'enemy';
      }
      reason = `${readyEn.name}(돌격형): 돌격 거리(${effM+2}") 초과(가장 가까운 적 ${Math.round(dist*10)/10}") → 목표물/전선 방향으로 ${Math.round(stepD*10)/10}" 전진 재배치해 다음 턴 돌격 각 확보!`;
    }
  } else {
    const los = evalTutorialLOS({ ...readyEn, order: 'engage' }, near, 0);
    if (los && los.canShoot && near.order === 'engage') {
      readyEn.order = 'engage';
      let dmg = los.hasCover ? 2 : 3;
      let ffNote = '';
      if (f.ffCoverActive && dmg > 1) { dmg -= 1; f.ffCoverActive = false; ffNote = ', 긴급엄폐 -1'; }
      near.hp = Math.max(0, near.hp - dmg);
      reason = `${readyEn.name}(사격형): 교전 중인 [${near.name}]에게 유효 사선(시야) 확보 → 교전 전환 후 사격(사격 · -${dmg}W${los.hasCover?', 엄폐 방어 반영':''}${ffNote}) 최우선 선택!`;
    } else {
      const stepD = 2.0;
      readyEn.x = Math.max(10.8, Math.round((readyEn.x - stepD) * 10) / 10);
      if (Math.hypot(readyEn.x - TUT_OBJECTIVE.x, readyEn.y - TUT_OBJECTIVE.y) <= 2.1) {
        f.objOwner = 'enemy';
        f.objSecuredBy = 'enemy';
      }
      reason = `${readyEn.name}(사격형): 현재 위치에서 은폐/엄폐 차단으로 유효 사격 대상 없음 → 엄폐를 유지하며 목표물·사선 확보 지점으로 전진!`;
    }
  }
  f.npoLastReason = reason;
  f.logs.unshift(`[TP${f.tp}] ${reason}`);
}

function tutFull4EndActivation() {
  if (!tut || !tut.full4 || tut.full4.phase !== 'firefight') return;
  const f = tut.full4;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (atk && atk.team === 'my' && atk.ready) {
    atk.ready = false;
    atk.ap = 0;
    tut.moveMode = '';
    tut.combatBox = null;
    f.logs.unshift(`[TP${f.tp}] ${atk.name} 운용 완료`);
  }
  tutFull4RunNpoActivation();

  const myReady = tut.models.some(m => m.team === 'my' && m.hp > 0 && m.ready);
  const enReady = tut.models.some(m => m.team === 'enemy' && m.hp > 0 && m.ready);
  if (!myReady && enReady) {
    tutFull4RunNpoActivation();
  }
  const nextAlly = tut.models.find(m => m.team === 'my' && m.hp > 0 && m.ready);
  if (nextAlly) {
    tut.selectedId = nextAlly.id;
    toast(`✓ 턴 종료! 다음 아군 [${nextAlly.name}] 차례입니다.`);
  } else {
    toast(`TP ${f.tp} 모든 요원 완료! [TP ${f.tp} 점수 정산 & 다음 TP] 버튼을 누르세요.`);
  }
  renderTutorialView();
}

function tutFull4ScoreAndAdvanceTp() {
  if (!tut || !tut.full4) return;
  const f = tut.full4;
  if (f.tp >= 2) {
    if (f.objSecuredBy === 'my') {
      f.myCrit = Math.min(6, f.myCrit + 2);
      f.logs.unshift(`[TP${f.tp} 정산] 아군 목표물 확보 유지 → 핵심 임무 +2 VP`);
    } else if (f.objOwner === 'my') {
      f.myCrit = Math.min(6, f.myCrit + 1);
      f.logs.unshift(`[TP${f.tp} 정산] 아군 목표물 점령 → 핵심 임무 +1 VP`);
    } else if (f.objOwner === 'enemy') {
      f.enCrit = Math.min(6, f.enCrit + 1);
      f.logs.unshift(`[TP${f.tp} 정산] NPO 목표물 점령 → NPO 핵심 임무 +1 VP`);
    }
    const intruding = tut.models.filter(m => m.team === 'enemy' && m.hp > 0 && m.x < 9.0).length;
    if (intruding === 0) {
      f.myTac = Math.min(6, f.myTac + 2);
      f.logs.unshift(`🃏 [TP${f.tp} 정산] 전술 임무(외곽 방어선 확보) 완전 성공 → +2 VP`);
    } else if (intruding === 1) {
      f.myTac = Math.min(6, f.myTac + 1);
      f.logs.unshift(`🃏 [TP${f.tp} 정산] 전술 임무(외곽 방어선 확보) 부분 성공 → +1 VP`);
    }
  } else {
    f.logs.unshift(`[TP1 종료] TP 1은 준비·전개 턴이므로 Crit/Tac VP 정산 없음 (TP 2부터 득점!)`);
  }

  if (f.tp >= 4) {
    f.phase = 'finished';
    f.primaryRevealed = true;
    f.logs.unshift(`[최종 정산] TP 4 종료! 비공개 잠금 주요 작전 공개 및 최종 점수 합산 완료!`);
    toast('4 TP 풀게임 완주 완료! 최종 점수를 확인하세요!');
    renderTutorialView();
    return;
  }

  f.tp += 1;
  f.phase = 'strategy';
  f.initRoll = null;
  f.stratFocusOn = false; f.ffCoverUsed = false; f.ffCoverActive = false;
  tut.moveMode = '';
  tut.combatBox = null;
  tut.lastMoveCalc = null;
  tut.models.forEach(m => {
    if (m.hp > 0) {
      m.ready = true;
      m.ap = m.maxAp;
      m.usedActions = [];
    }
  });
  const firstAlive = tut.models.find(m => m.team === 'my' && m.hp > 0);
  if (firstAlive) tut.selectedId = firstAlive.id;
  toast(`TP ${f.tp} 전략 단계 시작! 주도권 주사위를 굴리세요.`);
  renderTutorialView();
}

function getFull4ScoreSummary() {
  const f = tut.full4;
  const enDead = tut.models.filter(m => m.team === 'enemy' && m.hp <= 0).length;
  const myDead = tut.models.filter(m => m.team === 'my' && m.hp <= 0).length;
  const myKill = Math.min(6, enDead * 3);
  const enKill = Math.min(6, myDead * 3);
  const baseMap = { crit: f.myCrit, tac: f.myTac, kill: myKill };
  const primBonus = (f.primaryRevealed && f.primaryOp) ? Math.ceil((baseMap[f.primaryOp] || 0) / 2) : 0;
  const myTotal = f.myCrit + f.myTac + myKill + primBonus;
  const enTotal = f.enCrit + f.enTac + enKill;
  return { myKill, enKill, primBonus, myTotal, enTotal };
}

function renderTutorialFull4Tp(root) {
  if (!tut.full4) initTutorialFull4Tp();
  const f = tut.full4;
  const sc = getFull4ScoreSummary();
  const atk = tut.models.find(m => m.id === tut.selectedId) || tut.models[0];
  const myAllDone = !tut.models.some(m => m.team === 'my' && m.hp > 0 && m.ready);
  const prNames = { crit: 'Crit Op', tac: 'Tac Op', kill: 'Kill Op' };

  const hudHtml = `
    <div class="full4-hud space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span style="font-weight:900;font-size:14px;color:#6ee7b7;">4 TP 풀게임 완주</span>
          <div class="flex gap-1 mono">
            ${[1,2,3,4].map(n => `<span class="tp-box ${n===f.tp?'active':(n<f.tp?'past':'')}">${n}</span>`).join('')}
          </div>
        </div>
        <button class="btn btn-xs" onclick="initTutorialFull4Tp();renderTutorialView();">↺ 처음부터</button>
      </div>
      <div class="grid-3 mono" style="font-size:11px;text-align:center;">
        <div style="background:rgba(11,14,20,0.8);border:1px solid var(--border);border-radius:8px;padding:4px;">
          <div style="font-size:9px;color:var(--cyan);">내 팀 VP</div>
          <b style="font-size:15px;color:#fff;">${sc.myTotal}</b> <span style="font-size:9px;color:var(--muted);">(C${f.myCrit}·T${f.myTac}·K${sc.myKill}${sc.primBonus?`+${sc.primBonus}`:''})</span>
        </div>
        <div style="background:rgba(11,14,20,0.8);border:1px solid var(--border);border-radius:8px;padding:4px;">
          <div style="font-size:9px;color:var(--orange);">CP / 목표물</div>
          <b style="font-size:13px;color:#fde68a;">CP ${f.myCp}</b> · <span style="font-size:10px;">${f.objSecuredBy==='my'?'확보':(f.objOwner==='my'?'점령':(f.objOwner==='enemy'?'적점령':'중립'))}</span>
        </div>
        <div style="background:rgba(11,14,20,0.8);border:1px solid var(--border);border-radius:8px;padding:4px;">
          <div style="font-size:9px;color:#fca5a5;">NPO VP</div>
          <b style="font-size:15px;color:#fff;">${sc.enTotal}</b> <span style="font-size:9px;color:var(--muted);">(C${f.enCrit}·K${sc.enKill})</span>
        </div>
      </div>
      <div class="npo-reason-box" style="padding:7px 9px;font-size:11px;">
        <b>NPO AI 최근 행동 이유:</b> ${esc(f.npoLastReason)}
      </div>
    </div>`;

  let phasePanelHtml = '';
  if (f.phase === 'prep') {
    phasePanelHtml = `
      <div class="primary-lock-card space-y-2">
        <div style="font-weight:900;font-size:13.5px;color:#fff;">TP 1 시작 전: 주요 작전 비공개 잠금</div>
        <div style="font-size:11.5px;color:#e2e8f0;line-height:1.45;">
          이번 4 TP 풀게임의 미션은 <b>2026 인가 작전 핵심 임무: 확보(Secure)</b> · <b>전술 임무: 외곽 방어선 확보(Secure Perimeter)</b>입니다.<br>
          보너스 점수(+50% 올림)를 받을 <b>Primary Op</b> 1개를 비공개 잠금하고 게임을 시작하세요!
        </div>
        <div class="grid-3">
          <button class="btn btn-sm btn-cyan tut-pulse" onclick="tutFull4LockPrimary('crit')">Crit Op</button>
          <button class="btn btn-sm btn-orange tut-pulse" onclick="tutFull4LockPrimary('tac')">Tac Op</button>
          <button class="btn btn-sm btn-red tut-pulse" onclick="tutFull4LockPrimary('kill')">Kill Op</button>
        </div>
      </div>`;
  } else if (f.phase === 'strategy') {
    const ir = f.initRoll;
    phasePanelHtml = `
      <div class="card space-y-2" style="padding:12px;border-color:rgba(245,158,11,0.6);">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:13.5px;color:#fde68a;">TP ${f.tp} 전략 단계 · 주도권(Initiative)</span>
          <span class="badge badge-purple">Primary 잠금중</span>
        </div>
        <div style="font-size:11px;color:var(--muted);">
          ${f.tp === 1 ? 'TP 1 시작: 양 팀 3 CP 보유. 주도권 주사위를 굴려 먼저 움직일 팀을 정하세요.' : `TP ${f.tp} 보상: 주도권 팀 +1 CP · 후공 팀 +2 CP 자동 지급!`}
        </div>
        <div class="action-card ${f.stratFocusOn?'used':''}" style="padding:8px 10px;"><div class="flex items-center justify-between gap-2"><div><div style="font-weight:900;font-size:12px;color:#fff;">연습 전략 플로이: 집중 사격</div><div style="font-size:10.5px;color:var(--muted);">이번 TP 사격 눈 1 자동 재굴림 &amp; 관통 시 +1 피해</div></div><button class="btn btn-xs ${f.stratFocusOn?'btn-emerald':'btn-cyan'} shrink-0" onclick="tutFull4ToggleStratPloy()">${f.stratFocusOn?'✓ 활성 (취소)':'발동 (-1 CP)'}</button></div></div>
        ${!ir ? `
          <button class="btn btn-cyan w-full tut-pulse" onclick="tutFull4RollInit()">TP ${f.tp} 주도권 1D6 굴리기</button>
        ` : `
          <div class="grid-2" style="padding:4px 0;">
            <div class="text-center"><div style="font-size:10px;color:var(--cyan);">내 팀</div><div class="die ${ir.my>=ir.en?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;width:42px;height:42px;"><span>${ir.my}</span></div></div>
            <div class="text-center"><div style="font-size:10px;color:var(--orange);">NPO</div><div class="die ${ir.en>=ir.my?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;width:42px;height:42px;"><span>${ir.en}</span></div></div>
          </div>
          ${(() => {
            const c = f.myInitCards || { reroll:0, mod1:0, mod2:0, mod3:0 };
            const btns = [];
            if (c.reroll > 0) btns.push(`<button class="btn btn-xs btn-ghost-cyan" onclick="tutFull4UseInitCard('reroll',1)">↻ 재굴림(${c.reroll})</button>`);
            [1,2,3].forEach(n => {
              if (c['mod'+n] > 0) {
                btns.push(`<button class="btn btn-xs btn-ghost-cyan" onclick="tutFull4UseInitCard('mod${n}',1)">+${n}</button>`);
                btns.push(`<button class="btn btn-xs" onclick="tutFull4UseInitCard('mod${n}',-1)">-${n}</button>`);
              }
            });
            return `<div class="op-section-box space-y-1">
              <div class="mono" style="font-size:9.5px;color:var(--orange);font-weight:800;">🃏 내 주도권 보정 카드 (2026 규칙 · 6초과/1미만 허용)</div>
              <div class="flex gap-1" style="flex-wrap:wrap;">${btns.length ? btns.join('') : '<span style="font-size:10px;color:var(--dim);">보유 카드 없음 (TP 1~3 굴림 패배 시 자동 지급)</span>'}</div>
            </div>`;
          })()}
          <div class="grid-2">
            <button class="btn btn-sm btn-cyan tut-pulse" onclick="tutFull4StartFirefight('my')">내 팀 주도권 시작</button>
            <button class="btn btn-sm btn-orange" onclick="tutFull4StartFirefight('enemy')">NPO 주도권 넘기기</button>
          </div>
        `}
      </div>`;
  } else if (f.phase === 'finished') {
    const winTxt = sc.myTotal > sc.enTotal ? '플레이어 승리!' : (sc.myTotal < sc.enTotal ? 'NPO 승리!' : '무승부!');
    phasePanelHtml = `
      <div class="primary-lock-card space-y-2 text-center">
        <div style="font-size:18px;font-weight:900;color:#6ee7b7;">${winTxt}</div>
        <div class="mono" style="font-size:22px;font-weight:900;color:#fff;">내 팀 ${sc.myTotal} VP vs NPO ${sc.enTotal} VP</div>
        <div class="op-section-box text-left space-y-1" style="font-size:11.5px;">
          <div>• <b>핵심 임무 (확보):</b> ${f.myCrit} VP</div>
          <div>• <b>전술 임무 (외곽 방어선 확보):</b> ${f.myTac} VP</div>
          <div>• <b>처치 임무 (처치):</b> ${sc.myKill} VP</div>
          <div style="color:#e9d5ff;">• <b>주요 작전 공개 (${esc(prNames[f.primaryOp] || f.primaryOp)}):</b> +${sc.primBonus} VP 가산!</div>
        </div>
        <div class="grid-2 mt-2">
          <button class="btn btn-orange" onclick="initTutorialFull4Tp();renderTutorialView();">↺ 다시 4 TP 도전</button>
          <button class="btn btn-emerald" onclick="exitTutorialMode()">실전 운드표 시작</button>
        </div>
      </div>`;
  } else {
    const pips = Array.from({ length: atk.maxAp }, (_, i) => `<span class="ap-pip ${i < atk.ap ? '' : 'spent'}"></span>`).join('');
    phasePanelHtml = `
      <div class="card space-y-2" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:900;font-size:13px;color:#fff;">TP ${f.tp} 총력전 단계 · 요원 조종</span>
          <span class="ap-pip-row">${pips}</span>
        </div>
        <div class="flex items-center justify-between gap-2" style="background:var(--deep);border:1px solid var(--border);border-radius:9px;padding:6px 8px;"><span style="font-size:11px;color:#fde68a;">총력전 플로이: <b>긴급 엄폐</b> (다음 NPO 피해 -1)${f.stratFocusOn?' · 집중사격중':''}</span><button class="btn btn-xs ${f.ffCoverActive?'btn-emerald':'btn-ghost-orange'} shrink-0" style="min-height:26px;" ${f.ffCoverUsed||f.myCp<1?'disabled':''} onclick="tutFull4UseFirefightCover()">${f.ffCoverActive?'✓ 대기 중':(f.ffCoverUsed?'TP 사용됨':'발동 (-1 CP)')}</button></div>
        <div class="grid-2">
          ${tut.models.filter(m => m.team === 'my').map(m => `
            <button class="btn btn-xs ${m.id===tut.selectedId?'btn-cyan':''}" ${m.hp<=0?'disabled':''} onclick="tut.selectedId='${m.id}';tut.moveMode='';tut.combatBox=null;renderTutorialView();">
              ${m.icon} ${esc(m.name.split(' ')[1])} (${m.hp}W·${m.ready?m.ap+'AP':'완료'})
            </button>`).join('')}
        </div>
        ${!myAllDone ? `
          <div class="grid-4">
            <button class="btn btn-xs ${tut.moveMode==='reposition'?'btn-cyan':''}" ${!atk.ready||atk.ap<1?'disabled':''} onclick="tutStartMove('reposition')">재배치</button>
            <button class="btn btn-xs ${tut.moveMode==='dash'?'btn-cyan':''}" ${!atk.ready||atk.ap<1?'disabled':''} onclick="tutStartMove('dash')">질주</button>
            <button class="btn btn-xs ${tut.moveMode==='charge'?'btn-orange':''}" ${!atk.ready||atk.ap<1||atk.order==='conceal'?'disabled':''} onclick="tutStartMove('charge')">돌격</button>
            <button class="btn btn-xs ${atk.order==='engage'?'btn-orange':'btn-ghost-cyan'}" onclick="tutToggleOrder('${atk.id}')">${atk.order==='engage'?'교전':'은폐'}</button>
          </div>
          ${renderMoveCalcBoxHtml(atk, tut.moveMode, tut.lastMoveCalc)}
          <div class="grid-3">
            <button class="btn btn-xs btn-cyan" ${!atk.ready||atk.ap<1?'disabled':''} onclick="tutOpenAttack('ranged')">사격</button>
            <button class="btn btn-xs btn-orange" ${!atk.ready||atk.ap<1?'disabled':''} onclick="tutOpenAttack('melee')">근접</button>
            <button class="btn btn-xs btn-emerald" ${!atk.ready||atk.ap<1?'disabled':''} onclick="tutFull4CaptureSecure()">확보</button>
          </div>
          ${tut.combatBox ? renderTutorialCombatBoxHtml('') : ''}
          <button class="btn btn-sm btn-emerald w-full" ${!atk.ready?'disabled':''} onclick="tutFull4EndActivation()">✓ ${esc(atk.name)} 턴 종료 (→ NPO 자동 대응)</button>
        ` : `
          <button class="btn btn-orange w-full tut-pulse" style="min-height:46px;" onclick="tutFull4ScoreAndAdvanceTp()">
            ${f.tp < 4 ? `TP ${f.tp} 점수 정산 &amp; TP ${f.tp + 1} 전략 단계로 →` : 'TP 4 최종 정산 &amp; 주요 작전 공개!'}
          </button>
        `}
      </div>`;
  }

  root.innerHTML = `
    ${hudHtml}
    <div class="tut-layout">
      <div class="space-y-3">
        ${renderTutorialBoardSvg()}
      </div>
      <div class="space-y-3">
        ${phasePanelHtml}
        <div class="card space-y-1" style="padding:10px;max-height:165px;overflow-y:auto;">
          <div class="mono" style="font-size:10px;color:var(--muted);font-weight:800;">4 TP 전투·정산·NPO 이유 로그</div>
          ${f.logs.slice(0, 12).map(l => `<div style="font-size:11px;color:#cbd5e1;border-bottom:1px dashed rgba(54,67,89,0.4);padding:2px 0;">${esc(l)}</div>`).join('')}
        </div>
      </div>
    </div>`;
}

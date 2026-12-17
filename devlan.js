/* ============================================================================
   KILL TEAM 3RD (KT24) v6.51 - 테러 온 데블란 PvE 전용 모듈 (devlan.js)
   미션 01~09 공식 규칙 교정 / 전투 상단 전체 지도 & NPO 자동 배치 / 1~13 덱 / 미션 전용 시스템
   * 선행 로드 필수: data.js, app.js *
   ============================================================================ */

// ============================================================================
// 0. 상태 초기화 · NPO 대상 강조 · 지도 좌표 자동 배치 엔진
// ============================================================================
function ensureDevlanStateFields(dv) {
  if (!dv || typeof dv !== 'object') return;
  if (typeof dv.topMapOpen !== 'boolean') dv.topMapOpen = true;
  if (!Array.isArray(dv.escapedAllyIds)) dv.escapedAllyIds = [];
  if (typeof dv.outcomePromptKey !== 'string') dv.outcomePromptKey = '';
  if (typeof dv.m9Endless !== 'boolean') dv.m9Endless = false;
  if (typeof dv.stratReinforcedTp !== 'number') dv.stratReinforcedTp = 0;
  if (!Array.isArray(dv.m1SpawnAssignments)) dv.m1SpawnAssignments = [];
  if (!Array.isArray(dv.m2Tunnels) || dv.m2Tunnels.length !== 3) {
    dv.m2Tunnels = [
      { id: 1, label: '터널 #1 (상단)', x: 142, y: 78, destroyed: false },
      { id: 2, label: '터널 #2 (하단)', x: 142, y: 182, destroyed: false },
      { id: 3, label: '터널 #3 (우측)', x: 252, y: 126, destroyed: false }
    ];
  }
  if (!Array.isArray(dv.m3ScannedOpIds)) dv.m3ScannedOpIds = [];
  if (!Array.isArray(dv.m4Lairs)) dv.m4Lairs = [];
  if (typeof dv.m4IgnoreRedrawUses !== 'number') dv.m4IgnoreRedrawUses = 0;
  if (typeof dv.m4PeekCard === 'undefined') dv.m4PeekCard = null;
  if (!dv.m5Zones || typeof dv.m5Zones !== 'object') {
    dv.m5Zones = {
      1: { checked: false, card: null },
      2: { checked: false, card: null },
      3: { checked: false, card: null }
    };
  }
  if (typeof dv.m5RtRevealed !== 'boolean') dv.m5RtRevealed = false;
  if (typeof dv.m6SelectedZone !== 'number') dv.m6SelectedZone = 1;
  if (!dv.m6OpZones || typeof dv.m6OpZones !== 'object') dv.m6OpZones = {};
  if (typeof dv.quarrySighted !== 'boolean') dv.quarrySighted = false;
  if (!Array.isArray(dv.m8Beacons)) dv.m8Beacons = [];
  if (!Array.isArray(dv.m9DefianceUsedOpIds)) dv.m9DefianceUsedOpIds = [];
  if (!Array.isArray(dv.m9DefianceHistory)) dv.m9DefianceHistory = [];
  if (typeof dv.lastDiceRoll === 'undefined') dv.lastDiceRoll = null;
  if (typeof dv.highlightDz === 'undefined') dv.highlightDz = null;
}

// 미션별 NPO 드롭존 대략적 좌표 범위 (300 x 220 SVG 좌표계)
const DEVLAN_DZ_BOUNDS = {
  1: {
    1: { x: 18, y: 10, w: 122, h: 12 },
    2: { x: 160, y: 10, w: 122, h: 12 },
    3: { x: 277, y: 34, w: 12, h: 152 },
    4: { x: 160, y: 200, w: 122, h: 12 },
    5: { x: 18, y: 200, w: 122, h: 12 },
    6: { x: 12, y: 34, w: 12, h: 152 }
  },
  2: {
    1: { x: 122, y: 58, w: 40, h: 40 },
    2: { x: 122, y: 162, w: 40, h: 40 },
    3: { x: 232, y: 106, w: 40, h: 40 }
  },
  3: {
    1: { x: 158, y: 12, w: 126, h: 18 },
    2: { x: 270, y: 42, w: 18, h: 136 },
    3: { x: 158, y: 190, w: 126, h: 18 }
  },
  4: {
    1: { x: 20, y: 22, w: 260, h: 78 }
  },
  5: {
    1: { x: 52, y: 16, w: 64, h: 46 },
    2: { x: 182, y: 16, w: 64, h: 36 },
    3: { x: 220, y: 104, w: 62, h: 64 }
  },
  6: {
    1: { x: 20, y: 14, w: 118, h: 22 },
    2: { x: 162, y: 14, w: 118, h: 22 },
    3: { x: 262, y: 52, w: 22, h: 116 },
    4: { x: 162, y: 182, w: 118, h: 22 },
    5: { x: 20, y: 182, w: 118, h: 22 },
    6: { x: 14, y: 52, w: 22, h: 116 }
  },
  7: {
    1: { x: 14, y: 14, w: 48, h: 28 },
    2: { x: 126, y: 14, w: 48, h: 28 },
    3: { x: 238, y: 14, w: 48, h: 28 },
    4: { x: 122, y: 90, w: 56, h: 40 }
  },
  8: {
    1: { x: 256, y: 16, w: 30, h: 46 },
    2: { x: 256, y: 87, w: 30, h: 46 },
    3: { x: 256, y: 158, w: 30, h: 46 }
  },
  9: {
    1: { x: 20, y: 14, w: 118, h: 22 },
    2: { x: 162, y: 14, w: 118, h: 22 },
    3: { x: 258, y: 52, w: 26, h: 116 },
    4: { x: 162, y: 182, w: 118, h: 22 },
    5: { x: 20, y: 182, w: 118, h: 22 },
    6: { x: 14, y: 52, w: 26, h: 116 }
  }
};

function assignDevlanMapCoords(op, missionId, dzNum) {
  if (!op) return;
  const mMap = DEVLAN_DZ_BOUNDS[missionId] || DEVLAN_DZ_BOUNDS[1];
  const zoneKeys = Object.keys(mMap);
  const pickedKey = mMap[dzNum] ? dzNum : Number(zoneKeys[0] || 1);
  const box = mMap[pickedKey];
  const existingInZone = ((state && state.teams && state.teams.enemy && state.teams.enemy.operatives) || [])
    .filter(o => o && o.id !== op.id && o.currentWounds > 0 && o.mapZone === pickedKey);
  const idx = existingInZone.length;
  // 구역 내부에 겹치지 않게 격자형 분산 배치
  const isHorizontal = box.w >= box.h;
  const cols = isHorizontal ? Math.max(2, Math.min(6, Math.ceil(box.w / 22))) : Math.max(1, Math.min(2, Math.ceil(box.w / 18)));
  const rows = isHorizontal ? Math.max(1, Math.min(3, Math.ceil(box.h / 18))) : Math.max(2, Math.min(6, Math.ceil(box.h / 22)));
  const col = idx % cols;
  const row = Math.floor(idx / cols) % rows;
  const stepX = cols > 1 ? box.w / (cols + 1) : box.w / 2;
  const stepY = rows > 1 ? box.h / (rows + 1) : box.h / 2;
  const jitterX = ((idx * 7) % 5) - 2;
  const jitterY = ((idx * 11) % 5) - 2;
  op.mapZone = pickedKey;
  op.mapX = Math.round(Math.max(10, Math.min(290, box.x + stepX * (col + 1) + jitterX)));
  op.mapY = Math.round(Math.max(10, Math.min(210, box.y + stepY * (row + 1) + jitterY)));
}

// 미션별 플레이어(아군) 배치 구역 좌표 범위 (M06: 공식 1~4구역 / 기타 미션: 배치 구역 내 1~6 주사위 섹터)
const DEVLAN_PLAYER_DZ_BOUNDS = {
  1: {
    1: { x: 30, y: 26, w: 28, h: 28 },
    2: { x: 30, y: 54, w: 28, h: 28 },
    3: { x: 30, y: 82, w: 28, h: 28 },
    4: { x: 30, y: 110, w: 28, h: 28 },
    5: { x: 30, y: 138, w: 28, h: 28 },
    6: { x: 30, y: 166, w: 28, h: 28 }
  },
  2: {
    1: { x: 10, y: 12, w: 22, h: 32 },
    2: { x: 10, y: 45, w: 22, h: 32 },
    3: { x: 10, y: 78, w: 22, h: 32 },
    4: { x: 10, y: 111, w: 22, h: 32 },
    5: { x: 10, y: 144, w: 22, h: 32 },
    6: { x: 10, y: 177, w: 22, h: 32 }
  },
  3: {
    1: { x: 10, y: 12, w: 22, h: 32 },
    2: { x: 10, y: 45, w: 22, h: 32 },
    3: { x: 10, y: 78, w: 22, h: 32 },
    4: { x: 10, y: 111, w: 22, h: 32 },
    5: { x: 10, y: 144, w: 22, h: 32 },
    6: { x: 10, y: 177, w: 22, h: 32 }
  },
  4: {
    1: { x: 10, y: 155, w: 28, h: 18 },
    2: { x: 38, y: 155, w: 28, h: 18 },
    3: { x: 10, y: 173, w: 28, h: 18 },
    4: { x: 38, y: 173, w: 28, h: 18 },
    5: { x: 10, y: 191, w: 28, h: 18 },
    6: { x: 38, y: 191, w: 28, h: 18 }
  },
  5: {
    1: { x: 12, y: 112, w: 44, h: 46 },
    2: { x: 58, y: 112, w: 44, h: 46 },
    3: { x: 104, y: 112, w: 42, h: 46 },
    4: { x: 12, y: 160, w: 44, h: 48 },
    5: { x: 58, y: 160, w: 44, h: 48 },
    6: { x: 104, y: 160, w: 42, h: 48 }
  },
  6: {
    1: { x: 48, y: 48, w: 96, h: 58 },
    2: { x: 154, y: 48, w: 96, h: 58 },
    3: { x: 154, y: 114, w: 96, h: 58 },
    4: { x: 48, y: 114, w: 96, h: 58 }
  },
  7: {
    1: { x: 12, y: 116, w: 52, h: 46 },
    2: { x: 12, y: 164, w: 54, h: 44 },
    3: { x: 70, y: 178, w: 78, h: 30 },
    4: { x: 152, y: 178, w: 78, h: 30 },
    5: { x: 234, y: 164, w: 54, h: 44 },
    6: { x: 236, y: 116, w: 52, h: 46 }
  },
  8: {
    1: { x: 12, y: 14, w: 56, h: 62 },
    2: { x: 70, y: 14, w: 56, h: 62 },
    3: { x: 12, y: 78, w: 56, h: 64 },
    4: { x: 70, y: 78, w: 56, h: 64 },
    5: { x: 12, y: 144, w: 56, h: 62 },
    6: { x: 70, y: 144, w: 56, h: 62 }
  },
  9: {
    1: { x: 88, y: 76, w: 40, h: 32 },
    2: { x: 130, y: 76, w: 40, h: 32 },
    3: { x: 172, y: 76, w: 40, h: 32 },
    4: { x: 88, y: 110, w: 40, h: 34 },
    5: { x: 130, y: 110, w: 40, h: 34 },
    6: { x: 172, y: 110, w: 40, h: 34 }
  }
};

function assignDevlanAllyMapCoords(op, missionId, zoneNum, peersOverride = null) {
  if (!op) return;
  const pMap = DEVLAN_PLAYER_DZ_BOUNDS[missionId] || DEVLAN_PLAYER_DZ_BOUNDS[1];
  const zoneKeys = Object.keys(pMap);
  const pickedKey = pMap[zoneNum] ? Number(zoneNum) : Number(zoneKeys[0] || 1);
  const box = pMap[pickedKey];
  const peers = Array.isArray(peersOverride)
    ? peersOverride
    : ((state && state.teams && state.teams.my && state.teams.my.operatives) || []);
  const existingInZone = peers.filter(o => o && o.id !== op.id && (typeof o.currentWounds !== 'number' || o.currentWounds > 0) && o.mapZone === pickedKey);
  const idx = existingInZone.length;
  const isHorizontal = box.w >= box.h;
  const cols = isHorizontal ? Math.max(2, Math.min(5, Math.ceil(box.w / 20))) : Math.max(1, Math.min(2, Math.ceil(box.w / 16)));
  const rows = isHorizontal ? Math.max(1, Math.min(3, Math.ceil(box.h / 18))) : Math.max(2, Math.min(5, Math.ceil(box.h / 20)));
  const col = idx % cols;
  const row = Math.floor(idx / cols) % rows;
  const stepX = cols > 1 ? box.w / (cols + 1) : box.w / 2;
  const stepY = rows > 1 ? box.h / (rows + 1) : box.h / 2;
  const jitterX = ((idx * 5) % 5) - 2;
  const jitterY = ((idx * 9) % 5) - 2;
  op.mapZone = pickedKey;
  op.mapX = Math.round(Math.max(10, Math.min(290, box.x + stepX * (col + 1) + jitterX)));
  op.mapY = Math.round(Math.max(10, Math.min(210, box.y + stepY * (row + 1) + jitterY)));
}

// 주사위 배치 시각화 애니메이션 엔진 (스킵 없이 실제 주사위가 굴러지며 구역 확정)
let devlanDiceAnimTimer = null;

function clearDevlanDiceAnimTimer() {
  if (devlanDiceAnimTimer) {
    clearTimeout(devlanDiceAnimTimer);
    devlanDiceAnimTimer = null;
  }
}

function animateDevlanDiceRoll(targetMode, title, finalDice, onComplete) {
  clearDevlanDiceAnimTimer();
  const safeDice = Array.isArray(finalDice) ? finalDice : [];
  let step = 0;
  const totalSteps = 3;

  const applyFrame = (isFinal) => {
    const frameDice = safeDice.map(d => {
      if (isFinal) return { ...d, displayVal: d.val, rolling: false };
      const maxS = d.sides || 6;
      const rnd = Math.floor(Math.random() * maxS) + 1;
      return { ...d, displayVal: rnd, rolling: true };
    });
    const payload = {
      id: Date.now() + Math.random(),
      title,
      rolling: !isFinal,
      dice: frameDice
    };

    if (targetMode === 'setup') {
      if (!devlanSetup) return;
      devlanSetup.diceAnim = payload;
      if (isFinal && typeof onComplete === 'function') onComplete();
      renderDevlanSetupModal();
    } else {
      if (!state || !state.devlan) return;
      state.devlan.lastDiceRoll = payload;
      if (isFinal && typeof onComplete === 'function') onComplete();
      if (isFinal) saveState();
      renderTracker();
      const deckModal = document.getElementById('modal-devlan-deck');
      if (deckModal && !deckModal.classList.contains('hidden')) renderDevlanDeckModal();
      const stratModal = document.getElementById('modal-strategy');
      if (stratModal && !stratModal.classList.contains('hidden') && typeof renderStrategyPhaseModal === 'function') renderStrategyPhaseModal();
    }
  };

  const tick = () => {
    step += 1;
    if (step <= totalSteps) {
      applyFrame(false);
      devlanDiceAnimTimer = setTimeout(tick, 85);
    } else {
      devlanDiceAnimTimer = null;
      applyFrame(true);
    }
  };
  tick();
}

function renderDevlanDiceTrayHtml(rollObj, compact = false) {
  if (!rollObj || !Array.isArray(rollObj.dice) || !rollObj.dice.length) return '';
  const isRolling = !!rollObj.rolling;
  return `
    <div class="card space-y-2" style="padding:${compact ? '8px 10px' : '9px 11px'};border-color:${isRolling ? 'rgba(245,158,11,0.75)' : 'rgba(6,182,212,0.5)'};background:rgba(15,23,42,0.88);">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;font-weight:900;color:${isRolling ? '#fde68a' : 'var(--cyan)'};">
          ${isRolling ? '주사위 굴리는 중...' : esc(rollObj.title || '최근 배치 주사위 결과')}
        </span>
        ${!compact ? `<button type="button" class="btn btn-xs" style="min-height:22px;padding:1px 6px;" onclick="clearDevlanDiceLog()">✕</button>` : ''}
      </div>
      <div class="flex gap-1" style="flex-wrap:wrap;align-items:center;">
        ${rollObj.dice.map(d => {
          const val = (typeof d.displayVal !== 'undefined') ? d.displayVal : d.val;
          const dieCls = d.team === 'ally' ? 'die-hit' : (d.team === 'count' ? 'die-auto' : 'die-crit');
          const subTxt = d.zoneLabel || (d.zone ? `${d.zone}구역` : (d.tag || ''));
          return `
            <div class="flex items-center gap-1" style="background:rgba(30,41,59,0.9);border:1px solid ${d.team==='ally'?'rgba(6,182,212,0.45)':'rgba(249,115,22,0.45)'};border-radius:8px;padding:3px 6px;">
              <div class="die ${dieCls} ${isRolling ? 'die-anim' : ''}" style="width:26px;height:26px;font-size:12px;border-radius:6px;flex-shrink:0;">
                <span>${esc(String(val))}</span>
              </div>
              <div style="line-height:1.15;">
                <div style="font-size:10px;font-weight:800;color:#f8fafc;">${esc(d.label || '')}</div>
                ${subTxt ? `<div class="mono" style="font-size:9.5px;color:${d.team==='ally'?'#67e8f9':'#fdba74'};font-weight:800;">${isRolling ? '판정 중…' : esc(subTxt)}</div>` : ''}
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>`;
}

function clearDevlanDiceLog() {
  if (!state || !state.devlan) return;
  state.devlan.lastDiceRoll = null;
  state.devlan.highlightDz = null;
  saveState();
  renderTracker();
}

function rollDevlanAlliesOnMap() {
  if (!state || state.appMode !== 'devlan' || !state.devlan) return;
  const m = getDevlanMission();
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const myOps = (state.teams.my && state.teams.my.operatives) || [];
  const activeAllies = myOps.filter(o => o.currentWounds > 0 && !dv.escapedAllyIds.includes(o.id) && !(typeof isExpendableOp === 'function' && isExpendableOp(o)));
  if (!activeAllies.length) {
    toastWarn('전장에 배치할 생존 아군 요원이 없습니다.');
    return;
  }
  const isM6 = (m.id === 6);
  const rolled = activeAllies.map((op, idx) => {
    let r = rollD6();
    if (isM6) {
      while (r > 4) r = rollD6();
    }
    return {
      opId: op.id,
      label: `A${idx + 1} ${op.name}`,
      val: r,
      sides: isM6 ? 4 : 6,
      zone: r,
      zoneLabel: isM6 ? `플레이어 ${r}구역` : `배치 섹터 ${r}`,
      team: 'ally'
    };
  });

  const title = isM6
    ? 'M06 아군 분산 배치 주사위 (1~4구역 · 5-6 재굴림)'
    : `M${m.code} 아군 배치 위치 주사위 (1D6 · 상단 지도 표시)`;

  animateDevlanDiceRoll('battle', title, rolled, () => {
    // 좌표 초기화 후 순차 배치 (구역별 겹침 방지)
    activeAllies.forEach(o => { o.mapZone = null; });
    rolled.forEach(item => {
      const op = getOp(item.opId, 'my');
      if (!op) return;
      assignDevlanAllyMapCoords(op, m.id, item.zone, activeAllies);
      if (isM6) {
        getM6OpState(op.id).zone = item.zone;
      }
    });
    dv.highlightDz = null;
    addBattleLog(`[아군 배치 주사위] ${rolled.map(r => `${r.label}→${r.zone}구역`).join(', ')}`);
    toast(`아군 ${rolled.length}명 주사위 배치 완료! 상단 지도에서 A1~A${rolled.length} 위치를 확인하세요.`);
    if (isM6) checkDevlanAutoOutcome('m6_zone');
  });
}

function rollDevlanTermagantZoneDice() {
  if (!state || state.appMode !== 'devlan' || !state.devlan) return;
  const m = getDevlanMission();
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const aliveTerms = (state.teams.enemy && state.teams.enemy.operatives || []).filter(o => o.isTermagant && o.currentWounds > 0);

  if (aliveTerms.length > 0 && m.dropZones > 1) {
    const rolled = aliveTerms.map((op, idx) => {
      const r = Math.floor(Math.random() * m.dropZones) + 1;
      const mNum = String(op.name || '').match(/#(\d+)/);
      const shortLbl = mNum ? `T${mNum[1]}` : `T${idx + 1}`;
      return {
        opId: op.id,
        label: shortLbl,
        val: r,
        sides: m.dropZones,
        zone: r,
        zoneLabel: `드롭존 ${r}번`,
        team: 'enemy'
      };
    });
    animateDevlanDiceRoll('battle', `터마건트 ${aliveTerms.length}기 드롭존 주사위 (1~${m.dropZones})`, rolled, () => {
      aliveTerms.forEach(o => { o.mapZone = null; });
      rolled.forEach(item => {
        const op = getOp(item.opId, 'enemy');
        if (op) assignDevlanMapCoords(op, m.id, item.zone);
      });
      dv.highlightDz = rolled.length ? rolled[rolled.length - 1].zone : null;
      addBattleLog(`[터마건트 배치 주사위] ${rolled.map(r => `${r.label}→${r.zone}구역`).join(', ')}`);
      toast(`터마건트 ${aliveTerms.length}기 주사위 배치 완료!`);
    });
  } else {
    const r = Math.floor(Math.random() * m.dropZones) + 1;
    animateDevlanDiceRoll('battle', `NPO 드롭존 주사위 (1~${m.dropZones})`, [
      { label: 'NPO 드롭존', val: r, sides: m.dropZones, zone: r, zoneLabel: `${r}번 구역`, team: 'enemy' }
    ], () => {
      dv.highlightDz = r;
      toast(`NPO 드롭존 주사위 결과: [ ${r}번 구역 ]`);
    });
  }
}

// 테러 온 데블란 NPO 활성화 대상 강조 헬퍼
function matchesDevlanTarget(op, targetType) {
  if (!op || !targetType) return false;
  if (targetType === 'red_terror') return !!op.isRedTerror;
  if (targetType === 'termagant') return !!op.isTermagant;
  if (targetType === 'term_or_ripper') return !!(op.isTermagant || op.isRipper);
  return false;
}

function getDevlanTargetLabel(targetType) {
  if (targetType === 'red_terror') return '레드 테러';
  if (targetType === 'termagant') return '터마건트';
  if (targetType === 'term_or_ripper') return '터마건트/리퍼 스웜';
  return 'NPO';
}

function isDevlanNpoHighlighted(op, teamKey) {
  if (state.appMode !== 'devlan' || state.turnOwner !== 'enemy' || teamKey !== 'enemy') return false;
  const tType = state.devlan && state.devlan.activeTargetType;
  if (!tType || !op || op.currentWounds <= 0 || !op.ready) return false;
  return matchesDevlanTarget(op, tType);
}

function isDevlanNpoStandby(op, teamKey) {
  if (state.appMode !== 'devlan' || state.turnOwner !== 'enemy' || teamKey !== 'enemy') return false;
  const tType = state.devlan && state.devlan.activeTargetType;
  if (!tType || !op || op.currentWounds <= 0 || !op.ready) return false;
  return !matchesDevlanTarget(op, tType);
}

function clearDevlanActiveTarget() {
  if (!state.devlan) return;
  state.devlan.activeTargetType = null;
  state.devlan.activeCardBuff = '';
}

function focusHighlightedNpo() {
  const dualActive = isUnfolded() && state.foldDualView !== false;
  if (!dualActive && state.activeTeam !== 'enemy') {
    state.activeTeam = 'enemy';
    saveState();
    renderTracker();
  }
  const targets = state.teams.enemy.operatives.filter(o => isDevlanNpoHighlighted(o, 'enemy'));
  if (targets.length === 1) {
    openOpControlModal(targets[0].id, 'enemy');
    return;
  }
  const cardEl = document.querySelector('[data-npo-highlight="1"]');
  if (cardEl) {
    cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast(`강조 표시된 ${getDevlanTargetLabel(state.devlan.activeTargetType)} 중 이동할 유닛을 터치하세요!`);
  } else {
    toast('현재 준비 상태인 강조 대상 NPO가 없습니다.');
  }
}

// ============================================================================
// 6-B. 테러 온 데블란 (Joint Ops PvE) 허브, 전술 맵(자동 NPO 배치 포함) & 초기 배치
// ============================================================================
let devlanSetup = null;
let showDeckMap = false;

function getDevlanMission(id = state.devlan.missionId) {
  return DEVLAN_MISSIONS.find(m => m.id === id) || DEVLAN_MISSIONS[0];
}

function setDevlanTerrainMode(useAlt) {
  if (!state.devlan) state.devlan = defaultState().devlan;
  state.devlan.altTerrainMode = !!useAlt;
  saveState();
  if (currentActiveView === 'devlan') renderDevlanHub();
  if (currentActiveView === 'tracker') renderTracker();
  if (devlanSetup && !document.getElementById('modal-devlan-setup').classList.contains('hidden')) renderDevlanSetupModal();
  if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
}

function toggleDevlanTopMap() {
  if (!state.devlan) return;
  ensureDevlanStateFields(state.devlan);
  state.devlan.topMapOpen = !state.devlan.topMapOpen;
  saveState();
  renderTracker();
}

function openDevlanTerrainTip(missionId, pieceId, ev) {
  if (ev) ev.stopPropagation();
  const layout = (typeof DEVLAN_ALT_LAYOUTS !== 'undefined' && DEVLAN_ALT_LAYOUTS[missionId]) || null;
  const piece = layout && layout.pieces ? layout.pieces.find(p => p.id === pieceId) : null;
  if (!piece) return;
  const roleInfo = (typeof DEVLAN_ALT_ROLES !== 'undefined' && DEVLAN_ALT_ROLES[piece.role]) || DEVLAN_ALT_ROLES.scatter;
  document.getElementById('ri-cat').textContent = `대체 배치 가이드 // 공식 기호 [${piece.official}]`;
  document.getElementById('ri-title').textContent = `${roleInfo.code} (${piece.official})`;
  document.getElementById('ri-body').innerHTML = `
    <div class="space-y-2" style="font-size:12.5px;line-height:1.5;color:#e2e8f0;">
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:${roleInfo.color};">권장 크기 &amp; 룰 역할</div>
        <div>• <b>권장 규격:</b> ${esc(roleInfo.sizeGuide)}</div>
        <div>• <b>게임 룰 역할:</b> ${esc(roleInfo.ruleRole)}</div>
      </div>
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:var(--orange);">보유 지형 대체 방법</div>
        <div>${esc(roleInfo.substitute)}</div>
      </div>
      <div class="op-section-box space-y-1" style="border-color:rgba(16,185,129,0.5);">
        <div style="font-weight:900;color:var(--emerald);">이 미션(M${String(missionId).padStart(2,'0')}) 배치 포인트</div>
        <div>${esc(piece.note)}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:4px;">${esc(roleInfo.tip)}</div>
      </div>
    </div>`;
  document.getElementById('modal-rule-info').classList.remove('hidden');
}

function renderAltTerrainPieceSvg(missionId, p) {
  const role = (typeof DEVLAN_ALT_ROLES !== 'undefined' && DEVLAN_ALT_ROLES[p.role]) || { short:'지형', fill:'#2c3a35', stroke:'#94a3b8', color:'#cbd5e1' };
  const x = p.x, y = p.y, w = p.w, h = p.h;
  const clickAttr = `onclick="openDevlanTerrainTip(${missionId},'${p.id}',event)" style="cursor:pointer;"`;

  if (p.shape === 'vantage') {
    const pad = 6;
    return `
      <g ${clickAttr}>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${role.fill}" stroke="${role.stroke}" stroke-width="1.8"/>
        <rect x="${x+pad}" y="${y+pad}" width="${Math.max(10, w-pad*2)}" height="${Math.max(10, h-pad*2)}" rx="2" fill="#06b6d4" fill-opacity="0.18" stroke="#67e8f9" stroke-width="1" stroke-dasharray="3 2"/>
        <line x1="${x+w/2-6}" y1="${y+h-3}" x2="${x+w/2+6}" y2="${y+h-3}" stroke="#fde68a" stroke-width="2"/>
        <text x="${x+w/2}" y="${y+h/2-1}" fill="#a5f3fc" font-size="8.5" font-weight="900" text-anchor="middle">고지</text>
        <text x="${x+w/2}" y="${y+h/2+9}" fill="#e2e8f0" font-size="7.5" font-weight="700" text-anchor="middle">2층(${p.official})</text>
      </g>`;
  } else if (p.shape && p.shape.startsWith('l_')) {
    const t = Math.max(9, Math.min(13, Math.round(Math.min(w, h) * 0.34)));
    let pts = '';
    if (p.shape === 'l_tl') pts = `${x},${y} ${x+w},${y} ${x+w},${y+t} ${x+t},${y+t} ${x+t},${y+h} ${x},${y+h}`;
    else if (p.shape === 'l_tr') pts = `${x},${y} ${x+w},${y} ${x+w},${y+h} ${x+w-t},${y+h} ${x+w-t},${y+t} ${x},${y+t}`;
    else if (p.shape === 'l_bl') pts = `${x},${y} ${x+t},${y} ${x+t},${y+h-t} ${x+w},${y+h-t} ${x+w},${y+h} ${x},${y+h}`;
    else pts = `${x+w-t},${y} ${x+w},${y} ${x+w},${y+h} ${x},${y+h} ${x},${y+h-t} ${x+w-t},${y+h-t}`;
    const lx = x + w / 2, ly = y + h / 2 + 2;
    return `
      <g ${clickAttr}>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#f59e0b" fill-opacity="0.06" stroke="#f59e0b" stroke-opacity="0.28" stroke-width="0.8" stroke-dasharray="2 2"/>
        <polygon points="${pts}" fill="${role.fill}" stroke="${role.stroke}" stroke-width="1.7" stroke-linejoin="round"/>
        <text x="${lx}" y="${ly}" fill="#fde68a" font-size="7.5" font-weight="900" text-anchor="middle">L자벽(${p.official})</text>
      </g>`;
  } else {
    return `
      <g ${clickAttr}>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${role.fill}" stroke="${role.stroke}" stroke-width="1.4" stroke-dasharray="4 2"/>
        <text x="${x+w/2}" y="${y+h/2+3}" fill="#6ee7b7" font-size="7" font-weight="900" text-anchor="middle">저밀도 엄폐</text>
      </g>`;
  }
}

// 실시간 NPO 토큰 + 미션 오버레이 SVG 렌더링
function renderDevlanLiveOverlaySvg(missionId) {
  if (!state || state.appMode !== 'devlan' || !state.devlan || state.devlan.missionId !== missionId) return '';
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  let out = '';

  // 미션 02: 터널 파괴 상태 오버레이
  if (missionId === 2 && Array.isArray(dv.m2Tunnels)) {
    dv.m2Tunnels.forEach(t => {
      if (t.destroyed) {
        out += `
          <g>
            <circle cx="${t.x}" cy="${t.y}" r="11" fill="#0f172a" fill-opacity="0.82" stroke="#10b981" stroke-width="1.8"/>
            <text x="${t.x}" y="${t.y+3}" fill="#6ee7b7" font-size="8" font-weight="900" text-anchor="middle">파괴✓</text>
          </g>`;
      } else {
        out += `<text x="${t.x}" y="${t.y-11}" fill="#fdba74" font-size="7.5" font-weight="900" text-anchor="middle">터널#${t.id}</text>`;
      }
    });
  }

  // 미션 05: 매복 구역 확인 완료 오버레이
  if (missionId === 5 && dv.m5Zones) {
    const zCenters = { 1: [84, 52], 2: [216, 48], 3: [254, 156] };
    [1, 2, 3].forEach(zn => {
      if (dv.m5Zones[zn] && dv.m5Zones[zn].checked) {
        const [cx, cy] = zCenters[zn];
        out += `<rect x="${cx-20}" y="${cy-7}" width="40" height="13" rx="3" fill="#064e3b" stroke="#10b981" stroke-width="1"/>
          <text x="${cx}" y="${cy+2}" fill="#a7f3d0" font-size="7" font-weight="900" text-anchor="middle">확인✓(${dv.m5Zones[zn].card})</text>`;
      }
    });
  }

  // 미션 07: Quarry Sighted 상태 배지
  if (missionId === 7) {
    out += `<rect x="114" y="126" width="72" height="13" rx="3" fill="${dv.quarrySighted ? '#7f1d1d' : '#1e293b'}" stroke="${dv.quarrySighted ? '#ef4444' : '#94a3b8'}" stroke-width="1"/>
      <text x="150" y="135" fill="${dv.quarrySighted ? '#fecaca' : '#cbd5e1'}" font-size="7" font-weight="900" text-anchor="middle">${dv.quarrySighted ? '사냥감 포착!' : '미발동(7-13스킵)'}</text>`;
  }

  // 미션 08: 설치된 비콘 & 카운트다운 표시
  if (missionId === 8 && Array.isArray(dv.m8Beacons)) {
    dv.m8Beacons.filter(b => !b.detonated).forEach(b => {
      const bx = b.x || 150, by = b.y || 110;
      out += `
        <g onclick="openM8BeaconDetonateModal('${b.id}')" style="cursor:pointer;pointer-events:all;">
          <circle cx="${bx}" cy="${by}" r="15" fill="transparent"/>
          <circle cx="${bx}" cy="${by}" r="11" fill="#f59e0b" fill-opacity="0.26" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="3 2"/>
          <circle cx="${bx}" cy="${by}" r="6.5" fill="#7c2d12" stroke="#fde68a" stroke-width="1.2"/>
          <text x="${bx}" y="${by+2.5}" fill="#fef3c7" font-size="7.5" font-weight="900" text-anchor="middle" style="pointer-events:none;">B${b.countdown}</text>
        </g>`;
    });
  }

  // 최근 주사위로 당첨된 NPO 드롭존 강조 테두리
  if (dv.highlightDz && DEVLAN_DZ_BOUNDS[missionId] && DEVLAN_DZ_BOUNDS[missionId][dv.highlightDz]) {
    const hb = DEVLAN_DZ_BOUNDS[missionId][dv.highlightDz];
    out += `<rect x="${hb.x - 2}" y="${hb.y - 2}" width="${hb.w + 4}" height="${hb.h + 4}" rx="4" fill="rgba(250,204,21,0.14)" stroke="#fde047" stroke-width="1.8" stroke-dasharray="4 2"/>`;
  }

  // 살아 있는 아군 요원(도주 제외) 상단 지도 토큰 표시 (v6.51)
  const myOps = (state.teams && state.teams.my && state.teams.my.operatives) || [];
  let allyDispIdx = 0;
  myOps.forEach((op) => {
    if (!op || op.currentWounds <= 0) return;
    if (Array.isArray(dv.escapedAllyIds) && dv.escapedAllyIds.includes(op.id)) return;
    allyDispIdx += 1;
    if (missionId === 6 && dv.m6OpZones && dv.m6OpZones[op.id] && dv.m6OpZones[op.id].zone >= 1 && dv.m6OpZones[op.id].zone <= 4) {
      if (op.mapZone !== dv.m6OpZones[op.id].zone || typeof op.mapX !== 'number' || typeof op.mapY !== 'number') {
        assignDevlanAllyMapCoords(op, missionId, dv.m6OpZones[op.id].zone, myOps);
      }
    } else if (typeof op.mapX !== 'number' || typeof op.mapY !== 'number') {
      const defZone = ((allyDispIdx - 1) % (missionId === 6 ? 4 : 6)) + 1;
      assignDevlanAllyMapCoords(op, missionId, op.mapZone || defZone, myOps);
    }
    const fill = op.ready ? '#0891b2' : '#1e3a5f';
    const stroke = op.order === 'engage' ? '#fbbf24' : '#67e8f9';
    const shortTag = `A${allyDispIdx}`;
    out += `
      <g onclick="openOpControlModal('${op.id}','my')" style="cursor:pointer;pointer-events:all;">
        <title>${esc(op.name)} (${missionId === 6 ? `플레이어 ${op.mapZone || 1}구역` : `아군 섹터 ${op.mapZone || 1}`})</title>
        <circle cx="${op.mapX}" cy="${op.mapY}" r="13" fill="transparent"/>
        <circle cx="${op.mapX}" cy="${op.mapY}" r="6.8" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
        <text x="${op.mapX}" y="${op.mapY + 2.5}" fill="#ffffff" font-size="6.2" font-weight="900" text-anchor="middle" style="pointer-events:none;">${shortTag}</text>
      </g>`;
  });

  // 살아 있는 NPO 유닛 자동 배치 토큰 표시
  const enemyOps = (state.teams && state.teams.enemy && state.teams.enemy.operatives) || [];
  enemyOps.forEach((op, idx) => {
    if (!op || op.currentWounds <= 0) return;
    if (op.isRedTerror && op.rtUnderground) return; // 지하 대기 중에는 맵 위에 표시하지 않음
    if (typeof op.mapX !== 'number' || typeof op.mapY !== 'number') {
      assignDevlanMapCoords(op, missionId, op.mapZone || 1);
    }
    const hl = isDevlanNpoHighlighted(op, 'enemy');
    const fill = op.isRedTerror ? '#dc2626' : (op.isRipper ? '#9333ea' : (op.ready ? '#ea580c' : '#475569'));
    const stroke = hl ? '#fef08a' : (op.order === 'engage' ? '#fbbf24' : '#38bdf8');
    const r = op.isRedTerror ? 9.5 : 6.5;
    let shortTag = '';
    if (op.isRedTerror) shortTag = 'RT';
    else if (op.isRipper) shortTag = 'R';
    else {
      const mNum = String(op.name || '').match(/#(\d+)/);
      shortTag = mNum ? `T${mNum[1]}` : `T${idx+1}`;
    }
    out += `
      <g onclick="openOpControlModal('${op.id}','enemy')" style="cursor:pointer;pointer-events:all;">
        <title>${esc(op.name)} (드롭존 ${op.mapZone || 1}번)</title>
        <circle cx="${op.mapX}" cy="${op.mapY}" r="${op.isRedTerror ? 15 : 13}" fill="transparent"/>
        ${hl ? `<circle cx="${op.mapX}" cy="${op.mapY}" r="${r+3.5}" fill="none" stroke="#fef08a" stroke-width="1.8" stroke-dasharray="3 2"/>` : ''}
        <circle cx="${op.mapX}" cy="${op.mapY}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${hl?2:1.3}"/>
        <text x="${op.mapX}" y="${op.mapY+2.6}" fill="#ffffff" font-size="${op.isRedTerror?'7.2':'6.2'}" font-weight="900" text-anchor="middle" style="pointer-events:none;">${shortTag}</text>
      </g>`;
  });

  return out;
}

// 초기 배치(세팅 모달) 주사위 결과 실시간 미리보기 오버레이 (아군 + 터마건트)
function renderDevlanSetupPreviewOverlaySvg(missionId, previewData) {
  if (!previewData) return '';
  let out = '';
  if (Array.isArray(previewData.allies) && previewData.allies.length) {
    const tempAllies = [];
    previewData.allies.forEach((a, idx) => {
      const dummy = { id: `pv_a_${idx}`, name: a.name || `A${idx+1}`, mapZone: null };
      assignDevlanAllyMapCoords(dummy, missionId, a.zone, tempAllies);
      tempAllies.push(dummy);
      out += `
        <g>
          <title>${esc(dummy.name)} (${a.zone}구역)</title>
          <circle cx="${dummy.mapX}" cy="${dummy.mapY}" r="6.8" fill="#0891b2" stroke="#67e8f9" stroke-width="1.6"/>
          <text x="${dummy.mapX}" y="${dummy.mapY + 2.5}" fill="#ffffff" font-size="6.2" font-weight="900" text-anchor="middle">A${idx+1}</text>
        </g>`;
    });
  }
  if (Array.isArray(previewData.termagants) && previewData.termagants.length) {
    const tempEnemies = [];
    previewData.termagants.forEach((t, idx) => {
      const dummy = { id: `pv_t_${idx}`, name: t.label || `T${idx+1}`, currentWounds: 7, mapZone: null };
      const mMap = DEVLAN_DZ_BOUNDS[missionId] || DEVLAN_DZ_BOUNDS[1];
      const box = mMap[t.zone] || mMap[1];
      const existing = tempEnemies.filter(o => o.mapZone === t.zone).length;
      const isH = box.w >= box.h;
      const cols = isH ? Math.max(2, Math.min(6, Math.ceil(box.w / 22))) : Math.max(1, Math.min(2, Math.ceil(box.w / 18)));
      const rows = isH ? Math.max(1, Math.min(3, Math.ceil(box.h / 18))) : Math.max(2, Math.min(6, Math.ceil(box.h / 22)));
      const col = existing % cols, row = Math.floor(existing / cols) % rows;
      const stepX = cols > 1 ? box.w / (cols + 1) : box.w / 2;
      const stepY = rows > 1 ? box.h / (rows + 1) : box.h / 2;
      dummy.mapZone = t.zone;
      dummy.mapX = Math.round(Math.max(10, Math.min(290, box.x + stepX * (col + 1))));
      dummy.mapY = Math.round(Math.max(10, Math.min(210, box.y + stepY * (row + 1))));
      tempEnemies.push(dummy);
      out += `
        <g>
          <title>${esc(dummy.name)} (드롭존 ${t.zone}번)</title>
          <circle cx="${dummy.mapX}" cy="${dummy.mapY}" r="6.5" fill="#ea580c" stroke="#fef08a" stroke-width="1.3"/>
          <text x="${dummy.mapX}" y="${dummy.mapY + 2.5}" fill="#ffffff" font-size="6.1" font-weight="900" text-anchor="middle">${esc(t.label || `T${idx+1}`)}</text>
        </g>`;
    });
  }
  return out;
}

function renderDevlanMapSvg(missionId, withLiveTokens = false, previewData = null) {
  const isAlt = !!(state.devlan && state.devlan.altTerrainMode);
  const bRect = (x, y, w, h, label) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#2c3a35" stroke="#64748b" stroke-width="1.4"/>
    ${label ? `<text x="${x+w/2}" y="${y+h/2+4}" fill="#cbd5e1" font-size="10" font-weight="800" text-anchor="middle">${label}</text>` : ''}`;
  const dzNum = (x, y, n, isPlayer = false) => `
    <rect x="${x-9}" y="${y-9}" width="18" height="18" rx="4" fill="${isPlayer?'#f59e0b':'#1e293b'}" stroke="${isPlayer?'#fef3c7':'#94a3b8'}" stroke-width="1.2"/>
    <text x="${x}" y="${y+4}" fill="${isPlayer?'#090d14':'#f8fafc'}" font-size="10" font-weight="900" text-anchor="middle">${n}</text>`;
  const objMark = (x, y) => `
    <circle cx="${x}" cy="${y}" r="9" fill="#ef4444" fill-opacity="0.28" stroke="#f97316" stroke-width="1.8" stroke-dasharray="3 2"/>
    <circle cx="${x}" cy="${y}" r="3.5" fill="#fb923c"/>`;
  const escapeEdge = () => `
    <line x1="296" y1="8" x2="296" y2="212" stroke="#10b981" stroke-width="4" stroke-dasharray="6 4"/>
    <text x="284" y="114" fill="#10b981" font-size="9" font-weight="900" text-anchor="middle" transform="rotate(-90 284 114)">탈출선</text>`;

  let zones = '';
  let terrain = '';
  let extras = '';

  if (missionId === 1) {
    zones = `
      <rect x="28" y="24" width="32" height="172" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="8" y="6" width="142" height="18" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="6" width="142" height="18" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="274" y="24" width="18" height="172" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="196" width="142" height="18" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="196" width="142" height="18" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="24" width="20" height="172" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      ${dzNum(78,15,1)}${dzNum(220,15,2)}${dzNum(283,110,3)}${dzNum(220,205,4)}${dzNum(78,205,5)}${dzNum(18,110,6)}`;
    terrain = bRect(74,138,76,54,'A') + bRect(196,28,74,64,'B') + bRect(186,130,62,40,'C') + bRect(74,28,46,50,'D');
    extras = escapeEdge();
  } else if (missionId === 2) {
    zones = `
      <rect x="8" y="8" width="26" height="204" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="150" y="8" width="142" height="204" fill="#64748b" fill-opacity="0.16" stroke="#64748b" stroke-width="1" stroke-dasharray="4 3"/>`;
    terrain = bRect(102,136,58,70,'A') + bRect(214,94,74,70,'B') + bRect(86,48,46,58,'C') + bRect(132,48,48,36,'D');
    extras = objMark(142,78) + objMark(142,182) + objMark(252,126);
  } else if (missionId === 3) {
    zones = `
      <rect x="8" y="8" width="26" height="204" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="150" y="8" width="142" height="26" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="266" y="34" width="26" height="152" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="186" width="142" height="26" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      ${dzNum(218,21,1)}${dzNum(279,110,2)}${dzNum(218,199,3)}`;
    terrain = bRect(34,26,74,68,'B') + bRect(88,130,44,58,'C') + bRect(172,48,54,36,'D') + bRect(178,120,60,66,'A');
    extras = escapeEdge();
  } else if (missionId === 4) {
    zones = `
      <rect x="8" y="152" width="60" height="60" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="8" y="8" width="284" height="102" fill="#64748b" fill-opacity="0.24" stroke="#94a3b8" stroke-width="1"/>
      <text x="150" y="20" fill="#cbd5e1" font-size="9" font-weight="800" text-anchor="middle">비플레이어 드롭존 (상단)</text>`;
    terrain = bRect(232,12,56,64,'A') + bRect(114,72,72,74,'B') + bRect(224,132,48,60,'C') + bRect(34,54,38,48,'D');
    extras = objMark(48,54) + objMark(150,36) + objMark(258,52) + objMark(150,110) + objMark(150,186) + objMark(262,158);
  } else if (missionId === 5) {
    zones = `
      <rect x="8" y="108" width="142" height="104" fill="#f59e0b" fill-opacity="0.28" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="46" y="10" width="76" height="58" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="176" y="10" width="76" height="48" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="214" y="98" width="74" height="76" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1.2"/>`;
    terrain = bRect(50,14,68,50,'A') + bRect(180,20,52,34,'D') + bRect(218,102,66,68,'B') + bRect(48,120,44,54,'C');
    extras = dzNum(84,36,1) + dzNum(216,32,2) + dzNum(254,136,3);
  } else if (missionId === 6) {
    zones = `
      <rect x="8" y="8" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="8" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="256" y="44" width="36" height="132" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="176" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="176" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="44" width="36" height="132" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="44" y="44" width="106" height="66" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>
      <rect x="150" y="44" width="106" height="66" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>
      <rect x="150" y="110" width="106" height="66" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>
      <rect x="44" y="110" width="106" height="66" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>`;
    terrain = bRect(48,48,46,34,'C') + bRect(184,48,66,50,'A') + bRect(48,136,68,68,'B') + bRect(204,142,46,30,'D');
    extras = dzNum(78,24,1) + dzNum(220,24,2) + dzNum(274,110,3) + dzNum(220,194,4) + dzNum(78,194,5) + dzNum(26,110,6)
      + dzNum(122,84,1,true) + dzNum(176,84,2,true) + dzNum(176,134,3,true) + dzNum(122,134,4,true);
  } else if (missionId === 7) {
    zones = `
      <path d="M8,110 H68 V176 H232 V110 H292 V212 H8 Z" fill="#f59e0b" fill-opacity="0.3" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="8" y="8" width="60" height="40" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="120" y="8" width="60" height="40" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="232" y="8" width="60" height="40" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="112" y="82" width="76" height="56" fill="#ef4444" fill-opacity="0.25" stroke="#ef4444" stroke-width="1.5"/>`;
    terrain = bRect(16,52,52,36,'D') + bRect(232,52,56,38,'C') + bRect(116,86,68,48,'A');
    extras = dzNum(38,28,1) + dzNum(150,28,2) + dzNum(262,28,3) + dzNum(150,110,4);
  } else if (missionId === 8) {
    zones = `
      <rect x="8" y="8" width="122" height="204" fill="#f59e0b" fill-opacity="0.28" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="252" y="10" width="40" height="58" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="252" y="81" width="40" height="58" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="252" y="152" width="40" height="58" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>`;
    terrain = bRect(12,72,74,74,'B') + bRect(130,14,38,48,'D') + bRect(130,154,38,54,'C') + bRect(128,94,22,32,'I');
    extras = dzNum(272,39,1) + dzNum(272,110,2) + dzNum(272,181,3);
  } else {
    zones = `
      <rect x="8" y="8" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="8" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="252" y="44" width="40" height="132" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="176" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="176" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="44" width="40" height="132" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="84" y="72" width="132" height="76" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.6"/>`;
    terrain = bRect(86,74,62,72,'B') + bRect(152,74,62,72,'A');
    extras = dzNum(78,24,1) + dzNum(220,24,2) + dzNum(272,110,3) + dzNum(220,194,4) + dzNum(78,194,5) + dzNum(28,110,6);
  }

  const altLayout = (typeof DEVLAN_ALT_LAYOUTS !== 'undefined' && DEVLAN_ALT_LAYOUTS[missionId]) || null;
  if (isAlt && altLayout && Array.isArray(altLayout.pieces)) {
    terrain = altLayout.pieces.map(p => renderAltTerrainPieceSvg(missionId, p)).join('');
  }

  const liveOverlay = withLiveTokens ? renderDevlanLiveOverlaySvg(missionId) : (previewData ? renderDevlanSetupPreviewOverlaySvg(missionId, previewData) : '');

  return `
    <div class="devlan-map-wrap space-y-2">
      <div class="pack-seg">
        <button type="button" class="${!isAlt ? 'active-2024' : ''}" onclick="setDevlanTerrainMode(false)">공식 기호 (A~D)</button>
        <button type="button" class="${isAlt ? 'active-2025' : ''}" onclick="setDevlanTerrainMode(true)">대체 배치 모드</button>
      </div>
      <svg viewBox="0 0 300 220" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="300" height="220" fill="#0d131f"/>
        <path d="M150 6 V214 M6 110 H294" stroke="#263042" stroke-width="1" stroke-dasharray="4 4"/>
        ${zones}
        ${terrain}
        ${extras}
        ${liveOverlay}
        <circle cx="150" cy="110" r="2.5" fill="#94a3b8"/>
      </svg>
      <div class="map-legend">
        <span><i class="map-dot" style="background:#f59e0b;"></i>플레이어 배치</span>
        <span><i class="map-dot" style="background:#64748b;"></i>NPO 드롭존(번호)</span>
        ${(withLiveTokens || previewData) ? `
          <span><i class="map-dot" style="background:#06b6d4;border-radius:999px;"></i>아군(A#)</span>
          <span><i class="map-dot" style="background:#ea580c;border-radius:999px;"></i>터마건트(T#)</span>
          ${withLiveTokens ? `<span><i class="map-dot" style="background:#9333ea;border-radius:999px;"></i>리퍼(R)</span>
          <span><i class="map-dot" style="background:#dc2626;border-radius:999px;"></i>레드 테러(RT)</span>` : ''}
        ` : ''}
        ${isAlt ? `
          <span><i class="map-dot" style="background:#06b6d4;"></i>고지 2층</span>
          <span><i class="map-dot" style="background:#f59e0b;"></i>L자 고밀도 엄폐</span>
          <span><i class="map-dot" style="background:#10b981;"></i>저밀도 엄폐</span>
        ` : `<span><i class="map-dot" style="background:#2c3a35;border:1px solid #64748b;"></i>볼쿠스 지형</span>`}
        ${(missionId===2||missionId===4)?`<span><i class="map-dot" style="background:#f97316;border-radius:999px;"></i>목표물</span>`:''}
        ${(missionId===1||missionId===3)?`<span><i class="map-dot" style="background:#10b981;"></i>탈출선</span>`:''}
      </div>
      ${isAlt && altLayout ? `
        <div class="devlan-alt-summary">
          <div style="font-weight:900;color:#fde68a;font-size:11px;">필요 지형 요약: ${esc(altLayout.needSummary)}</div>
          <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">맵 위의 지형 도형을 터치하면 대체 팁, NPO 토큰을 터치하면 해당 NPO 조종 창이 열립니다.</div>
        </div>
      ` : ''}
    </div>`;
}

// 전투 화면(view-tracker) 최상단 전체 지도 + 미션별 실시간 제어 패널
function renderDevlanTopMapPanelHtml() {
  if (!state || state.appMode !== 'devlan' || !state.devlan) return '';
  const m = getDevlanMission();
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const aliveAlly = (state.teams.my.operatives || []).filter(o => o.currentWounds > 0 && !dv.escapedAllyIds.includes(o.id) && !(typeof isExpendableOp === 'function' && isExpendableOp(o))).length;
  const aliveNpo = (state.teams.enemy.operatives || []).filter(o => o.currentWounds > 0 && !(o.isRedTerror && o.rtUnderground)).length;
  const open = dv.topMapOpen !== false;
  const diceTrayHtml = renderDevlanDiceTrayHtml(dv.lastDiceRoll, false);

  return `
    <div class="card space-y-2" style="padding:10px;border-color:rgba(239,68,68,0.55);background:linear-gradient(165deg,rgba(127,29,29,0.18),rgba(14,18,27,0.95));">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 flex-1" style="min-width:0;">
          <span class="badge badge-red mono">M${m.code}</span>
          <span style="font-weight:900;font-size:13px;color:#fff;" class="truncate">전술 전체 지도 · 아군 ${aliveAlly}기 · 지상 NPO ${aliveNpo}기</span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" class="btn btn-xs btn-ghost-orange" onclick="toggleDevlanTopMap()">${open ? '지도 접기 ▲' : '지도 펼치기 ▼'}</button>
        </div>
      </div>
      ${open ? `
        ${renderDevlanMapSvg(m.id, true)}
        ${m.id === 6 ? `
          <div class="grid-2" style="gap:6px;">
            <button type="button" class="btn btn-xs btn-ghost-cyan w-full" onclick="rollDevlanAlliesOnMap()">M06 아군 구역 주사위 (1~4구역)</button>
            <button type="button" class="btn btn-xs btn-ghost-orange w-full" onclick="rollDevlanTermagantZoneDice()">터마건트 배치 주사위 (1~${m.dropZones})</button>
          </div>
        ` : `
          <button type="button" class="btn btn-xs btn-ghost-orange w-full" onclick="rollDevlanTermagantZoneDice()">터마건트 배치 주사위 (1~${m.dropZones})</button>
        `}
        ${diceTrayHtml}
        ${dv.branchOutcome ? `<div class="rule-alert-cyan flex items-center justify-between gap-2" style="padding:7px 9px;border-color:${dv.branchOutcome==='win'?'var(--emerald)':'var(--red)'};"><div style="font-size:11.5px;font-weight:900;color:#fff;">${dv.branchOutcome==='win'?'미션 승리 달성!':'미션 패배 기록'}${dv.nextMissionId ? ` → M${getDevlanMission(dv.nextMissionId).code}: ${esc(getDevlanMission(dv.nextMissionId).name)}` : ''}</div><button class="btn btn-xs ${dv.branchOutcome==='win'?'btn-emerald':'btn-orange'} shrink-0" onclick="openDevlanOutcomePopup()">다음 미션 시작</button></div>` : ''}${buildDevlanMissionLiveControlsHtml(m, dv)}
      ` : ''}
    </div>`;
}

// 미션 01·06·07·08·09 전략 단계 터마건트 증원 규격 및 UI 빌더
function getDevlanStratReinforceSpec(m, dv) {
  if (!m) return null;
  if (m.id === 1) {
    return {
      mode: 'd3p1',
      title: 'M01 전략 단계 증원 (D3+1 · 1~6구역)',
      btnLabel: 'D3+1 증원 (1~6구역)',
      eligible: !!(dv && dv.card1Drawn),
      blockedReason: '1번 카드가 등장한 이후 전략 단계부터 활성화됩니다.'
    };
  }
  if (m.id === 6) {
    return {
      mode: 'd3p1',
      title: 'M06 전략 단계 증원 (D3+1 · 1~6구역)',
      btnLabel: 'D3+1 증원 (1~6구역)',
      eligible: state.tp >= 2,
      blockedReason: 'TP 2 전략 단계부터 활성화됩니다. (TP 1 미적용)'
    };
  }
  if (m.id === 7) {
    return {
      mode: 'd3p1',
      title: 'M07 전략 단계 증원 (D3+1 · 1~3구역)',
      btnLabel: 'D3+1 증원 (1~3구역)',
      eligible: true,
      blockedReason: ''
    };
  }
  if (m.id === 8) {
    return {
      mode: 'm8_each_d3',
      title: 'M08 전략 단계 증원 (드롭존 1~3 각 D3)',
      btnLabel: '1~3구역 각 D3 증원',
      eligible: true,
      blockedReason: ''
    };
  }
  if (m.id === 9) {
    return {
      mode: 'd3p2',
      title: 'M09 전략 단계 증원 (D3+2 · 1~6구역)',
      btnLabel: 'D3+2 증원 (1~6구역)',
      eligible: true,
      blockedReason: ''
    };
  }
  return null;
}

function buildDevlanStratReinforceHtml(m, dv) {
  const spec = getDevlanStratReinforceSpec(m, dv);
  if (!spec) return '';
  const enemyOps = (state.teams && state.teams.enemy && state.teams.enemy.operatives) || [];
  const aliveTerm = enemyOps.filter(o => o.isTermagant && o.currentWounds > 0).length;
  const doneThisTp = (dv.stratReinforcedTp === state.tp);
  const statusBadge = !spec.eligible
    ? `<span class="badge mono">대기 중</span>`
    : (doneThisTp
        ? `<span class="badge badge-emerald mono">✓ TP ${state.tp} 완료</span>`
        : `<span class="badge badge-orange mono">TP ${state.tp} 미실행</span>`);
  const btnCls = !spec.eligible ? '' : (doneThisTp ? 'btn-emerald' : 'btn-orange');
  const btnTxt = !spec.eligible
    ? `${spec.btnLabel}`
    : (doneThisTp
        ? `✓ TP ${state.tp} ${spec.btnLabel} 완료 (재실행)`
        : (aliveTerm >= 10
            ? `터마건트 10/10 최대 — TP ${state.tp} 증원 생략 처리`
            : `TP ${state.tp} ${spec.btnLabel} 실행`));
  return `
    <div class="op-section-box space-y-2" style="border-color:${!spec.eligible ? 'var(--border)' : (doneThisTp ? 'rgba(16,185,129,0.55)' : 'rgba(245,158,11,0.6)')};">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:${doneThisTp?'var(--emerald)':'var(--orange)'};font-weight:900;">${esc(spec.title)}</span>
        <div class="flex items-center gap-1 shrink-0">
          <span class="badge mono">생존 ${aliveTerm}/10</span>
          ${statusBadge}
        </div>
      </div>
      <div style="font-size:10px;color:var(--muted);line-height:1.35;">${!spec.eligible ? esc(spec.blockedReason) : '※ 매 전환점(TP) 시작 시 전략 단계에서 1회 실행하는 미션 증원 규칙입니다. (요원 턴마다 누르지 마세요)'}</div>
      <button type="button" class="btn btn-xs ${btnCls} w-full" ${!spec.eligible ? 'disabled' : ''} onclick="runDevlanStratReinforce()">${esc(btnTxt)}</button>
    </div>`;
}

function runDevlanStratReinforce() {
  const m = getDevlanMission();
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const spec = getDevlanStratReinforceSpec(m, dv);
  if (!spec) return;
  if (!spec.eligible) {
    toastWarn(spec.blockedReason || '현재 전략 단계 증원 조건을 충족하지 않았습니다.');
    return;
  }
  const exec = () => spawnDevlanUnitWithDice('termagant', spec.mode, { markStratTp: true });
  if (dv.stratReinforcedTp === state.tp) {
    openConfirm(`TP ${state.tp} 전략 증원 재실행`, `이미 TP ${state.tp}에 [${spec.title}]을 실행했습니다. 실수 정정 등의 사유로 한 번 더 굴릴까요?`, exec);
    return;
  }
  exec();
}

// 미션 01~09 전용 실시간 상태 관리 & 미션 액션 UI 빌더
function buildDevlanMissionLiveControlsHtml(m, dv, opts = {}) {
  ensureDevlanStateFields(dv);
  const includeStrat = opts.includeStratReinforce !== false;
  const stratBoxHtml = includeStrat ? buildDevlanStratReinforceHtml(m, dv) : '';
  const bodyHtml = buildDevlanMissionSpecificControlsHtml(m, dv);
  return `${stratBoxHtml}${bodyHtml}`;
}

function buildDevlanMissionSpecificControlsHtml(m, dv) {
  const allMyOps = (state.teams.my && state.teams.my.operatives) || [];
  const myOps = allMyOps.filter(o => !(typeof isExpendableOp === 'function' && isExpendableOp(o)));

  if (m.id === 1) {
    const totalAllies = myOps.length;
    const needEsc = Math.ceil(totalAllies / 3);
    const escCnt = dv.escapedAllyIds.filter(id => myOps.some(o => o.id === id)).length;
    const remActive = myOps.filter(o => o.currentWounds > 0 && !dv.escapedAllyIds.includes(o.id)).length;
    const won = totalAllies > 0 && escCnt >= needEsc;
    const assigns = dv.m1SpawnAssignments || [];
    return `
      <div class="op-section-box space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:var(--emerald);font-weight:900;">M01 아군 도주(Escape) 현황 · 목표 ${needEsc}명 이상</span>
          <span class="badge ${escCnt>=needEsc?'badge-emerald':'badge-orange'} mono">도주 ${escCnt}/${totalAllies} (잔여 ${remActive})</span>
        </div>
        ${won ? `<div class="badge badge-emerald w-full" style="justify-content:center;padding:6px;">M01 승리 조건 달성! (${escCnt}/${totalAllies}명 탈출 완료)</div>` : ''}
        <div class="flex gap-1" style="flex-wrap:wrap;">
          ${myOps.map(o => {
            const isEsc = dv.escapedAllyIds.includes(o.id);
            const dead = o.currentWounds <= 0 && !isEsc;
            return `<button type="button" class="btn btn-xs ${isEsc?'btn-emerald':''}" ${dead?'disabled':''} onclick="toggleDevlanAllyEscaped('${o.id}')">${isEsc?'도주됨: ':''}${esc(o.name)}</button>`;
          }).join('')}
        </div>
        ${assigns.length ? `
          <div style="border-top:1px dashed var(--border);padding-top:6px;">
            <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;margin-bottom:4px;">터마건트 10마리 개별 배치 구역 (10회 개별 추첨 · 구역 내 플레이어 배치)</div>
            <div class="flex gap-1" style="flex-wrap:wrap;">
              ${assigns.map(a => `<span class="badge badge-soft-red mono">${esc(a.name)} → ${a.zone}번 구역</span>`).join('')}
            </div>
          </div>` : `<div style="font-size:10.5px;color:var(--muted);">1번 카드 등장 시 터마건트 10마리의 무작위 구역(1~6)이 10개 개별 항목으로 추첨·지도 배치됩니다.</div>`}
      </div>`;
  }

  if (m.id === 2) {
    const destCnt = dv.m2Tunnels.filter(t => t.destroyed).length;
    const tpBlocked = state.tp < 2;
    return `
      <div class="op-section-box space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:var(--orange);font-weight:900;">M02 Destroy Tunnel (터널 파괴 · TP 2+)</span>
          <span class="badge ${destCnt>=3?'badge-emerald':'badge-orange'} mono">파괴 ${destCnt}/3</span>
        </div>
        ${destCnt >= 3 ? `<div class="badge badge-emerald w-full" style="justify-content:center;padding:6px;">모든 터널(3/3) 파괴 완료! M02 즉시 승리!</div>` : ''}
        ${tpBlocked ? `<div style="font-size:10.5px;color:#fca5a5;">공식 규칙: TP 1에는 Destroy Tunnel 미션 행동을 사용할 수 없습니다. (TP 2부터 활성화)</div>` : ''}
        <div class="grid-3">
          ${dv.m2Tunnels.map(t => `
            <button type="button" class="btn btn-xs ${t.destroyed?'btn-emerald':'btn-orange'}" ${(tpBlocked || t.destroyed)?'disabled':''} onclick="openM2DestroyTunnelModal(${t.id})">
              ${t.destroyed ? `✓ 터널#${t.id} 파괴됨` : `터널#${t.id} 파괴`}
            </button>`).join('')}
        </div>
      </div>`;
  }

  if (m.id === 3) {
    const totalAllies = myOps.length;
    const needEsc = Math.ceil(totalAllies / 3);
    const escCnt = dv.escapedAllyIds.filter(id => myOps.some(o => o.id === id)).length;
    const escWithScan = dv.escapedAllyIds.filter(id => myOps.some(o => o.id === id) && dv.m3ScannedOpIds.includes(id)).length;
    const remActive = myOps.filter(o => o.currentWounds > 0 && !dv.escapedAllyIds.includes(o.id)).length;
    const won = totalAllies > 0 && escCnt >= needEsc && escWithScan >= 1;
    return `
      <div class="op-section-box space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:var(--cyan);font-weight:900;">M03 SCAN &amp; 탈출 기록</span>
          <button type="button" class="btn btn-xs btn-cyan shrink-0" onclick="openM3ScanModal()">SCAN 행동 (1AP)</button>
        </div>
        <div style="font-size:10.5px;color:#cbd5e1;">스캔 보유: <b>${dv.m3ScannedOpIds.length}명</b> · 탈출: <b>${escCnt}/${totalAllies}</b> (목표 ${needEsc}명+ · 스캔 보유 탈출 <b>${escWithScan}명</b>)</div>
        ${won ? `<div class="badge badge-emerald w-full" style="justify-content:center;padding:6px;">M03 승리! 스캔 마커 보유 요원 탈출 완료!</div>` : ''}
        <div class="flex gap-1" style="flex-wrap:wrap;">
          ${myOps.map(o => {
            const isEsc = dv.escapedAllyIds.includes(o.id);
            const hasScan = dv.m3ScannedOpIds.includes(o.id);
            const dead = o.currentWounds <= 0 && !isEsc;
            return `<button type="button" class="btn btn-xs ${isEsc?'btn-emerald':(hasScan?'btn-ghost-cyan':'')}" ${dead?'disabled':''} onclick="toggleDevlanAllyEscaped('${o.id}')">${hasScan?ktTokenSvg('detected',14):''}${isEsc?'[탈출] ':''}${esc(o.name)}</button>`;
          }).join('')}
        </div>
      </div>`;
  }

  if (m.id === 4) {
    const lairCnt = dv.m4Lairs.length;
    const myCtrl = dv.m4Lairs.filter(l => l.controlledBy === 'my').length;
    const won = state.tp >= 3 && lairCnt >= 3 && myCtrl >= 2;
    return `
      <div class="op-section-box space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:var(--cyan);font-weight:900;">M04 수색 덱 &amp; 소굴(Lair) ${lairCnt}/3</span>
          <button type="button" class="btn btn-xs btn-cyan shrink-0" ${!dv.sideDeck.length?'disabled':''} onclick="openM4SearchModal()">수색 실행 (${dv.sideDeck.length}장)</button>
        </div>
        ${dv.m4IgnoreRedrawUses > 0 ? `<div class="badge badge-orange">🃏 카드 8 효과 보유: NPO 카드 무시 후 재뽑기 ${dv.m4IgnoreRedrawUses}회 가능</div>` : ''}
        ${won ? `<div class="badge badge-emerald w-full" style="justify-content:center;padding:6px;">M04 승리 조건 달성! (소굴 3개 발견 · 아군 ${myCtrl}개 통제)</div>` : ''}
        <div class="space-y-1">
          ${dv.m4Lairs.length ? dv.m4Lairs.map((l, i) => `
            <div class="flex items-center justify-between gap-1" style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:4px 7px;">
              <span style="font-size:11px;font-weight:800;color:#fff;">Lair #${i+1} (카드 ${l.card})</span>
              <div class="flex gap-1">
                <button type="button" class="btn btn-xs ${l.controlledBy==='my'?'btn-cyan':''}" style="min-height:24px;" onclick="setM4LairControl(${i},'my')">내 팀</button>
                <button type="button" class="btn btn-xs ${l.controlledBy==='enemy'?'btn-red':''}" style="min-height:24px;" onclick="setM4LairControl(${i},'enemy')">적</button>
                <button type="button" class="btn btn-xs ${l.controlledBy==='none'?'btn-orange':''}" style="min-height:24px;" onclick="setM4LairControl(${i},'none')">중립</button>
              </div>
            </div>`).join('') : `<div style="font-size:10.5px;color:var(--dim);">아직 발견된 소굴(Lair)이 없습니다. 수색(카드 9·11·13) 시 자동 등록됩니다.</div>`}
        </div>
      </div>`;
  }

  if (m.id === 5) {
    const uncheckedCnt = [1, 2, 3].filter(z => !(dv.m5Zones[z] && dv.m5Zones[z].checked)).length;
    return `
      <div class="op-section-box space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:var(--orange);font-weight:900;">M05 매복 구역 최초 확인 (미확인 ${uncheckedCnt}곳)</span>
          <span class="badge badge-orange mono">재생 ${dv.rtTotalRegen||0}/3</span>
        </div>
        <div class="grid-3">
          ${[1, 2, 3].map(z => {
            const st = dv.m5Zones[z] || { checked: false, card: null };
            return `<button type="button" class="btn btn-xs ${st.checked?'btn-emerald':'btn-orange'}" ${st.checked?'disabled':''} onclick="checkM5AmbushZone(${z})">${st.checked ? `✓ 구역${z}(${st.card})` : `구역 ${z} 확인`}</button>`;
          }).join('')}
        </div>
        <div style="font-size:10px;color:var(--muted);">최초 확인 구역에서만 매복 카드를 뽑으며, 마지막 미확인 구역은 공식 규칙에 따라 13번(레드 테러 출현)이 확정 처리됩니다.</div>
      </div>`;
  }

  if (m.id === 6) {
    const res = evaluateM6ZoneVictory(dv.m6SelectedZone || 1);
    return `
      <div class="op-section-box space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:var(--cyan);font-weight:900;">M06 구역별 승리 판정 (적 장악 범위 제외)</span>
          <button type="button" class="btn btn-xs btn-cyan shrink-0" onclick="openM6ZoneTrackerModal()">구역·통제 편집</button>
        </div>
        <div class="grid-4">
          ${[1, 2, 3, 4].map(z => `<button type="button" class="btn btn-xs ${dv.m6SelectedZone===z?'btn-orange':''}" onclick="state.devlan.m6SelectedZone=${z};saveState();renderTracker();">구역 ${z}</button>`).join('')}
        </div>
        <div style="font-size:11px;color:#e2e8f0;line-height:1.45;">
          • 구역 ${res.zone} 아군 APL: <b style="color:var(--cyan);">${res.allyApl}</b> vs NPO APL: <b style="color:var(--orange);">${res.npoApl}</b> (차이 <b>${res.diff >= 0 ? '+' : ''}${res.diff}</b> · 목표 +4 이상)<br>
          • 생존 아군 전원 집결: <b>${res.allAlliesInZone ? '예' : '아니오'}</b> · 레드 테러 해당 구역 없음: <b>${!res.rtInZone ? '예' : '있음'}</b>
        </div>
        ${res.victory ? `<div class="badge badge-emerald w-full" style="justify-content:center;padding:6px;">M06 승리 조건 충족! (구역 ${res.zone} 아군 APL 우위 +${res.diff})</div>` : ''}
      </div>`;
  }

  if (m.id === 7) {
    return `
      <div class="op-section-box space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:${dv.quarrySighted?'#fca5a5':'var(--orange)'};font-weight:900;">M07 Quarry Sighted (구역 4 · 2" 이내)</span>
          <span class="badge ${dv.quarrySighted?'badge-red':'badge-orange'}">${dv.quarrySighted ? '발동됨 (7~13 활성)' : '미발동 (7~13 스킵)'}</span>
        </div>
        ${!dv.quarrySighted ? `
          <button type="button" class="btn btn-sm btn-red w-full" onclick="triggerM7QuarrySighted()">구역 4 (2" 이내 이동 완료) → Quarry Sighted 발동!</button>
        ` : `<div style="font-size:11px;color:#fecaca;">레드 테러 등장 가능 상태입니다. 지하 잠복 시 최대 체력 영구 감소(1D6+4)가 자동 연동됩니다.</div>`}
      </div>`;
  }

  if (m.id === 8) {
    const activeBeacons = dv.m8Beacons.filter(b => !b.detonated);
    return `
      <div class="op-section-box space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:var(--orange);font-weight:900;">M08 비콘 전용 관리 · 레드 테러 비콘 피해 ${dv.beaconDamage||0}/35</span>
          <button type="button" class="btn btn-xs btn-orange shrink-0" onclick="openM8PlantBeaconModal()">비콘 설치 (1AP)</button>
        </div>
        ${(dv.beaconDamage || 0) >= 35 ? `<div class="badge badge-emerald w-full" style="justify-content:center;padding:6px;">레드 테러 비콘 누적 피해 ${dv.beaconDamage}/35 달성! M08 승리!</div>` : ''}
        ${activeBeacons.length ? activeBeacons.map(b => `
          <div class="flex items-center justify-between gap-2" style="background:var(--card);border:1px solid rgba(245,158,11,0.5);border-radius:8px;padding:5px 8px;">
            <div style="font-size:11px;min-width:0;" class="flex-1">
              <b style="color:#fde68a;">비콘 #${b.num}</b> (${esc(b.planterName)} · ${esc(b.locationNote)})
              <div class="mono" style="font-size:10px;color:${b.countdown<=1?'#fca5a5':'var(--cyan)'};">폭발까지 남은 운용/대응: <b>${b.countdown}</b></div>
            </div>
            <div class="flex gap-1 shrink-0">
              <button type="button" class="btn btn-xs" onclick="decrementM8BeaconManual('${b.id}')">-1</button>
              <button type="button" class="btn btn-xs btn-red" onclick="openM8BeaconDetonateModal('${b.id}')">폭발</button>
            </div>
          </div>`).join('') : `<div style="font-size:10.5px;color:var(--dim);">설치된 활성 비콘 없음. [비콘 설치 (1AP)]로 설치하면 매 운용·대응 종료 시 카운트다운이 자동 감소합니다.</div>`}
      </div>`;
  }

  // Mission 9
  return `
    <div class="op-section-box space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:var(--orange);font-weight:900;">M09 영웅적 저항 (Heroic Defiance)</span>
        <button type="button" class="btn btn-xs btn-orange shrink-0" onclick="openM9HeroicDefianceModal()">영웅적 저항 적용</button>
      </div>
      ${dv.m9DefianceHistory.length ? dv.m9DefianceHistory.slice(0, 3).map(h => `
        <div style="font-size:10.5px;color:#a7f3d0;">[TP${h.tp}] <b>${esc(h.opName)}</b> (1D6=${h.roll}): ${esc(h.summary)}</div>`).join('')
        : `<div style="font-size:10.5px;color:var(--dim);">레드 테러를 0W로 깎으면 요원 선택·체력 회복·APL 증가·NPO 덱 조작을 직접 적용할 수 있습니다.</div>`}
    </div>`;
}

// ============================================================================
// 미션별 인터랙티브 규칙 실행 함수들 (M01 ~ M09)
// ============================================================================
function toggleDevlanAllyEscaped(opId) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const op = getOp(opId, 'my');
  if (!op) return;
  const idx = dv.escapedAllyIds.indexOf(opId);
  if (idx >= 0) {
    dv.escapedAllyIds.splice(idx, 1);
    op.escaped = false;
    if (op.currentWounds > 0) op.ready = true;
    toast(`${op.name} 도주 기록 취소`);
  } else {
    pushUndo(`${op.name} 도주(Escape) 기록`);
    dv.escapedAllyIds.push(opId);
    op.escaped = true;
    op.ready = false;
    op.remAp = 0;
    addBattleLog(`[${op.name}] 탈출선 돌파 도주 완료!`);
    toast(`${op.name} 도주 기록 완료!`);
  }
  saveState();
  renderTracker();
  checkDevlanAutoOutcome('escape');
  if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
}

// M02: Destroy Tunnel (TP1 금지, 적 장악 범위 내 금지, 기파괴 금지, 증원 + D3+2 피해)
function openM2DestroyTunnelModal(tunnelId) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  if (state.tp < 2) { toastWarn('TP 1에는 Destroy Tunnel 행동을 사용할 수 없습니다.'); return; }
  const tunnel = dv.m2Tunnels.find(t => t.id === tunnelId);
  if (!tunnel || tunnel.destroyed) { toastWarn('이미 파괴된 터널입니다.'); return; }
  const eligible = state.teams.my.operatives.filter(o => o.currentWounds > 0 && !(typeof isExpendableOp === 'function' && isExpendableOp(o)));
  document.getElementById('tr-title').textContent = `터널 #${tunnel.id} 파괴 (Destroy Tunnel · 1AP)`;
  document.getElementById('tr-body').innerHTML = `
    <div class="space-y-2" style="font-size:12px;color:#e2e8f0;">
      <div>목표물을 점령 중인 아군 요원을 선택해 <b>Destroy Tunnel (1 AP)</b>을 실행합니다.</div>
      <div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:3px;">실행 아군 요원</div>
        <select id="m2-dt-op" style="min-height:36px;font-size:12px;">
          ${eligible.map(o => `<option value="${o.id}">${esc(o.name)} (잔여 ${getRemAp(o)} AP)</option>`).join('')}
        </select>
      </div>
      <label class="flex items-center gap-2" style="background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.45);border-radius:9px;padding:8px;cursor:pointer;">
        <input type="checkbox" id="m2-dt-in-ctrl" style="width:18px;min-height:18px;">
        <span style="color:#fecaca;font-size:11.5px;"><b>적 장악 범위(1") 안에 있음</b> (체크 시 공식 규칙상 사용 차단)</span>
      </label>
    </div>
    <div class="grid-2 mt-2">
      <button class="btn" onclick="closeTriggerModal()">취소</button>
      <button class="btn btn-red" onclick="executeM2DestroyTunnel(${tunnel.id})">터널 파괴 실행 (-1 AP)</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function executeM2DestroyTunnel(tunnelId) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const inCtrl = document.getElementById('m2-dt-in-ctrl') && document.getElementById('m2-dt-in-ctrl').checked;
  if (inCtrl) { toastWarn('적 장악 범위 안에 있는 요원은 Destroy Tunnel을 사용할 수 없습니다.'); return; }
  const opId = document.getElementById('m2-dt-op') ? document.getElementById('m2-dt-op').value : '';
  const op = getOp(opId, 'my');
  const tunnel = dv.m2Tunnels.find(t => t.id === tunnelId);
  if (!tunnel || tunnel.destroyed) { closeTriggerModal(); return; }
  if (op && getRemAp(op) < 1) { toastWarn(`${op.name}의 잔여 AP가 부족합니다 (1 AP 필요).`); return; }

  pushUndo(`M02 터널 #${tunnel.id} 파괴`);
  if (op) {
    op.remAp = Math.max(0, getRemAp(op) - 1);
    if (!Array.isArray(op.actionsUsed)) op.actionsUsed = [];
    op.actionsUsed.push(`터널#${tunnel.id} 파괴`);
  }
  tunnel.destroyed = true;

  // 리퍼 스웜이 이미 전장에 있으면 터마건트, 없으면 리퍼 스웜 증원 후 즉시 D3+2 피해
  const hasRipper = state.teams.enemy.operatives.some(o => o.isRipper && o.currentWounds > 0);
  const spawnType = hasRipper ? 'termagant' : 'ripper';
  const spawnedList = spawnDevlanUnit(spawnType, 1, true, { dzNum: tunnel.id, returnUnits: true });
  const spawned = Array.isArray(spawnedList) ? spawnedList[0] : null;
  let dmgNote = '증원 한도 도달(추가 증원 없음)';
  if (spawned) {
    const d3 = rollD3();
    const dmg = d3 + 2;
    spawned.currentWounds = Math.max(0, spawned.currentWounds - dmg);
    if (spawned.currentWounds === 0) { spawned.ready = false; spawned.remAp = 0; }
    dmgNote = `${spawned.name} 증원(터널#${tunnel.id}) → 즉시 D3(${d3})+2 = ${dmg} 피해 (잔여 ${spawned.currentWounds}/${spawned.maxWounds}W)`;
  }

  const allDestroyed = dv.m2Tunnels.every(t => t.destroyed);
  addBattleLog(`[M02] 터널 #${tunnel.id} 파괴! ${dmgNote}`);
  saveState();
  closeTriggerModal();
  renderTracker();
  if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
  toast(allDestroyed ? `모든 터널(3/3) 파괴 완료! M02 승리! (${dmgNote})` : `터널 #${tunnel.id} 파괴! ${dmgNote}`);
  if (allDestroyed) setTimeout(() => checkDevlanAutoOutcome('tunnel'), 250);
}

// M03: SCAN 행동 (레드 테러 유효 대상 + 1D6 + 거리 <= 9)
function openM3ScanModal() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const rt = state.teams.enemy.operatives.find(o => o.isRedTerror);
  if (!rt || rt.rtUnderground) {
    toastWarn('레드 테러가 현재 지하에 있어 유효 대상이 아닙니다! 지상 출현 후 스캔하세요.');
    return;
  }
  const eligible = state.teams.my.operatives.filter(o => o.currentWounds > 0 && !dv.escapedAllyIds.includes(o.id) && !(typeof isExpendableOp === 'function' && isExpendableOp(o)));
  document.getElementById('tr-title').textContent = 'M03 SCAN 행동 (1 AP)';
  document.getElementById('tr-body').innerHTML = `
    <div class="space-y-2" style="font-size:12px;color:#e2e8f0;">
      <div>레드 테러가 유효 대상일 때 <b>1D6 + 거리(인치) ≤ 9</b>이면 스캔 마커를 획득합니다.</div>
      <div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:3px;">스캔 수행 아군 요원</div>
        <select id="m3-scan-op" style="min-height:36px;font-size:12px;">
          ${eligible.map(o => `<option value="${o.id}">${esc(o.name)} (잔여 ${getRemAp(o)} AP)</option>`).join('')}
        </select>
      </div>
      <div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:3px;">레드 테러까지 거리 (인치)</div>
        <input type="number" id="m3-scan-dist" value="5" min="1" max="15">
      </div>
    </div>
    <div id="m3-scan-result"></div>
    <div id="m3-scan-btns" class="grid-2 mt-2">
      <button class="btn" onclick="closeTriggerModal()">닫기</button>
      <button class="btn btn-cyan" onclick="executeM3ScanRoll()">1D6 스캔 판정 (-1 AP)</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function executeM3ScanRoll() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const opId = document.getElementById('m3-scan-op') ? document.getElementById('m3-scan-op').value : '';
  const dist = Math.max(1, parseInt(document.getElementById('m3-scan-dist').value, 10) || 5);
  const op = getOp(opId, 'my');
  if (!op) return;
  if (getRemAp(op) < 1) { toastWarn(`${op.name}의 잔여 AP가 부족합니다 (1 AP 필요).`); return; }
  pushUndo(`${op.name} M03 SCAN`);
  op.remAp = Math.max(0, getRemAp(op) - 1);
  if (!Array.isArray(op.actionsUsed)) op.actionsUsed = [];
  op.actionsUsed.push('SCAN');
  const d = rollD6();
  const total = d + dist;
  const ok = total <= 9;
  if (ok && !dv.m3ScannedOpIds.includes(op.id)) {
    dv.m3ScannedOpIds.push(op.id);
    op.hasScanMarker = true;
  }
  addBattleLog(`[M03 SCAN] ${op.name}: 1D6(${d}) + 거리(${dist}") = ${total} ${ok ? '≤ 9 성공! 스캔 마커 획득' : '> 9 실패'}`);
  saveState();
  renderTracker();
  document.getElementById('m3-scan-result').innerHTML = `
    <div class="dice-row"><div class="die ${ok?'die-crit':'die-miss'} die-anim"><span>${d}</span><span class="die-tag">1D6</span></div></div>
    <div class="rule-alert text-center" style="font-size:12.5px;font-weight:900;${ok?'border-color:var(--emerald);background:var(--emerald-bg);color:#a7f3d0;':''}">
      ${d} + ${dist}" = ${total} → ${ok ? `스캔 성공! [${esc(op.name)}] 스캔 마커 획득!` : '스캔 실패 (> 9)'}
    </div>`;
  document.getElementById('m3-scan-btns').innerHTML = `<button class="btn btn-emerald w-full" style="grid-column:span 2;" onclick="closeTriggerModal()">확인</button>`;
}

// M04: Search Deck (8~13) 실제 효과 처리 시스템
function openM4SearchModal() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  if (!dv.sideDeck || !dv.sideDeck.length) { toast('남은 수색 카드가 없습니다.'); return; }
  const aliveAllies = state.teams.my.operatives.filter(o => o.currentWounds > 0);
  document.getElementById('tr-title').textContent = `M04 수색 덱 뽑기 (남은 ${dv.sideDeck.length}장)`;
  document.getElementById('tr-body').innerHTML = `
    <div class="space-y-2" style="font-size:12px;color:#e2e8f0;">
      <div>수색(1 AP)을 수행하는 활성 아군 요원을 선택하세요. 카드 결과(CP, 피해, APL -1, 리퍼 스웜 무료 근접전 등)가 즉시 적용됩니다.</div>
      <select id="m4-search-op" style="min-height:36px;font-size:12px;">
        ${aliveAllies.map(o => `<option value="${o.id}">${esc(o.name)} (${o.currentWounds}/${o.maxWounds}W · 잔여 ${getRemAp(o)} AP)</option>`).join('')}
      </select>
    </div>
    <div class="grid-2 mt-2">
      <button class="btn" onclick="closeTriggerModal()">취소</button>
      <button class="btn btn-cyan" onclick="executeM4SearchDraw()">수색 카드 1장 뽑기</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function executeM4SearchDraw() {
  const opId = document.getElementById('m4-search-op') ? document.getElementById('m4-search-op').value : '';
  closeTriggerModal();
  drawDevlanSideCard(opId);
}

function setM4LairControl(idx, who) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  if (dv.m4Lairs[idx]) {
    dv.m4Lairs[idx].controlledBy = who;
    saveState();
    renderTracker();
    if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
    checkDevlanAutoOutcome('m4_lair');
  }
}

function placeM4SearchPeek(where) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  if (dv.m4PeekCard === null) { closeTriggerModal(); return; }
  const card = dv.m4PeekCard;
  dv.m4PeekCard = null;
  // sideDeck은 pop()으로 뽑으므로 맨 위 = 배열 끝, 맨 아래 = 배열 0번
  const idx = dv.sideDeck.indexOf(card);
  if (idx >= 0) dv.sideDeck.splice(idx, 1);
  if (where === 'top') dv.sideDeck.push(card);
  else dv.sideDeck.unshift(card);
  addBattleLog(`[M04 카드 9] 수색 덱 다음 카드 [${card}번] → ${where === 'top' ? '맨 위' : '맨 아래'} 배치`);
  saveState();
  closeTriggerModal();
  toast(`다음 수색 카드 [${card}번]을 덱 ${where === 'top' ? '맨 위' : '맨 아래'}에 배치했습니다.`);
}

function useM4IgnoreRedrawCard() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  if ((dv.m4IgnoreRedrawUses || 0) <= 0) { toastWarn('사용 가능한 카드 8 재뽑기 효과가 없습니다.'); return; }
  dv.m4IgnoreRedrawUses -= 1;
  clearDevlanAutoClose();
  devlanDrawLock = false;
  addBattleLog(`[M04 카드 8] NPO 카드 [${dv.lastCard}] 무시 후 다시 뽑기 실행`);
  saveState();
  drawDevlanCard(true);
}

// M05: Ambush Deck 배치 구역 개별 추적 (최초 확인 시에만 드로우, 마지막 미확인 구역은 13번 강제)
function checkM5AmbushZone(zoneNum) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  if (!dv.m5Zones[zoneNum]) dv.m5Zones[zoneNum] = { checked: false, card: null };
  if (dv.m5Zones[zoneNum].checked) {
    toastWarn(`구역 ${zoneNum}은(는) 이미 확인 완료되었습니다.`);
    return;
  }
  const unchecked = [1, 2, 3].filter(z => !(dv.m5Zones[z] && dv.m5Zones[z].checked));
  const isLastUnchecked = unchecked.length === 1;
  pushUndo(`M05 구역 ${zoneNum} 매복 확인`);

  let card = null;
  if (isLastUnchecked && !dv.m5RtRevealed) {
    // 공식 규칙: 마지막 미확인 구역은 13번 결과 확정 처리
    card = 13;
    const idx13 = dv.sideDeck.indexOf(13);
    if (idx13 >= 0) dv.sideDeck.splice(idx13, 1);
    dv.discard.push(13);
  } else {
    if (!dv.sideDeck.length) { toastWarn('남은 매복 카드가 없습니다.'); return; }
    card = dv.sideDeck.pop();
    dv.discard.push(card);
  }

  dv.m5Zones[zoneNum] = { checked: true, card };
  dv.lastCard = card;
  dv.lastSpawnNote = '';

  if (card === 13) {
    dv.m5RtRevealed = true;
    // 남은 매복 카드 전부 버린 더미로 합류
    if (dv.sideDeck.length) {
      dv.discard.push(...dv.sideDeck);
      dv.sideDeck = [];
    }
    let rt = state.teams.enemy.operatives.find(o => o.isRedTerror);
    if (!rt) { rt = makeRedTerrorOp(); state.teams.enemy.operatives.unshift(rt); }
    rt.rtUnderground = false;
    rt.rtMode = 'hunt';
    assignDevlanMapCoords(rt, 5, zoneNum);

    // 추가 터마건트(D3): 레드 테러와 구분된 배치 구역 + Expended(ready:false) & Conceal
    const otherZones = [1, 2, 3].filter(z => z !== zoneNum);
    const termZone = otherZones[Math.floor(Math.random() * otherZones.length)] || zoneNum;
    const cnt = rollD3();
    const added = spawnDevlanUnit('termagant', cnt, true, { dzNum: termZone, ready: false, order: 'conceal' });
    dv.lastSpawnNote = `레드 테러(구역 ${zoneNum}) + 터마건트 ${added}마리(구역 ${termZone} · 소진+은폐)`;
    dv.lastResult = {
      title: `매복 13번 확정! (구역 ${zoneNum})`,
      desc: `레드 테러가 [구역 ${zoneNum}]에 지상 출현! 추가 터마건트 ${added}마리가 [구역 ${termZone}]에 소진(Expended)+은폐(Conceal) 상태로 배치되었습니다.`
    };
  } else {
    const cnt = rollD3();
    const added = spawnDevlanUnit('termagant', cnt, true, { dzNum: zoneNum, ready: false, order: 'conceal' });
    dv.lastSpawnNote = `구역 ${zoneNum} 터마건트 +${added} (소진+은폐)`;
    dv.lastResult = {
      title: `매복 결과 [${card}번] — 구역 ${zoneNum}`,
      desc: `구역 ${zoneNum}에 터마건트 ${added}마리가 소진(Expended)+은폐(Conceal) 상태로 배치되었습니다.`
    };
  }

  addBattleLog(`[M05 구역 ${zoneNum} 확인] 카드 ${card} → ${dv.lastSpawnNote}`);
  saveState();
  renderTracker();
  if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
  toast(`구역 ${zoneNum} 확인: ${dv.lastSpawnNote}`);
}

// M06: 구역 1~4 개별 선택 + 적 장악 범위 내 모델 제외 APL 계산 + 레드 테러 위치 확인
function getM6OpState(opId) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  if (!dv.m6OpZones[opId]) dv.m6OpZones[opId] = { zone: 0, inControl: false };
  return dv.m6OpZones[opId];
}

function evaluateM6ZoneVictory(zoneNum) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const aliveAllies = state.teams.my.operatives.filter(o => o.currentWounds > 0 && !(typeof isExpendableOp === 'function' && isExpendableOp(o)));
  const aliveNpos = state.teams.enemy.operatives.filter(o => o.currentWounds > 0 && !(o.isRedTerror && o.rtUnderground));
  let allyApl = 0;
  let npoApl = 0;
  let alliesInZone = 0;
  let rtInZone = false;

  aliveAllies.forEach(o => {
    const st = getM6OpState(o.id);
    if (st.zone === zoneNum) {
      alliesInZone += 1;
      if (!st.inControl) allyApl += getMaxAp(o);
    }
  });
  aliveNpos.forEach(o => {
    const st = getM6OpState(o.id);
    if (st.zone === zoneNum) {
      if (o.isRedTerror) rtInZone = true;
      if (!st.inControl) npoApl += getMaxAp(o);
    }
  });
  const allAlliesInZone = aliveAllies.length > 0 && alliesInZone === aliveAllies.length;
  const diff = allyApl - npoApl;
  const victory = state.tp >= 3 && allAlliesInZone && !rtInZone && diff >= 4;
  return { zone: zoneNum, allyApl, npoApl, diff, allAlliesInZone, rtInZone, victory };
}

function openM6ZoneTrackerModal() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const aliveAllies = state.teams.my.operatives.filter(o => o.currentWounds > 0 && !(typeof isExpendableOp === 'function' && isExpendableOp(o)));
  const aliveNpos = state.teams.enemy.operatives.filter(o => o.currentWounds > 0);
  const res = evaluateM6ZoneVictory(dv.m6SelectedZone || 1);

  const renderRow = (o, badgeCls) => {
    const st = getM6OpState(o.id);
    return `
      <div class="card space-y-1" style="padding:7px 9px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-size:12px;font-weight:800;color:#fff;" class="truncate">${esc(o.name)} <span class="badge ${badgeCls} mono">APL ${getMaxAp(o)}</span></span>
          <label class="flex items-center gap-1 shrink-0" style="font-size:10.5px;color:#fca5a5;cursor:pointer;">
            <input type="checkbox" ${st.inControl?'checked':''} onchange="setM6OpControl('${o.id}',this.checked)" style="width:15px;min-height:15px;">
            적 통제내(제외)
          </label>
        </div>
        <div class="flex gap-1">
          ${[0, 1, 2, 3, 4].map(z => `<button type="button" class="btn btn-xs ${st.zone===z?'btn-orange':''}" style="min-height:24px;flex:1;" onclick="setM6OpZone('${o.id}',${z})">${z===0?'밖':`구역${z}`}</button>`).join('')}
        </div>
      </div>`;
  };

  document.getElementById('tr-title').textContent = `M06 플레이어 구역 1~4 판정기`;
  document.getElementById('tr-body').innerHTML = `
    <div class="rule-alert-cyan" style="font-size:11.5px;">
      <b>선택 구역 ${res.zone}:</b> 아군 APL <b>${res.allyApl}</b> vs NPO APL <b>${res.npoApl}</b> (차이 ${res.diff>=0?'+':''}${res.diff}) · 전원집결:${res.allAlliesInZone?'✓':'✕'} · 레드테러없음:${!res.rtInZone?'✓':'✕'}
      ${res.victory ? '<div style="color:var(--emerald);font-weight:900;margin-top:4px;">M06 승리 조건 충족!</div>' : ''}
    </div>
    <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">생존 아군 요원 (${aliveAllies.length})</div>
    <div class="space-y-1">${aliveAllies.map(o => renderRow(o, 'badge-cyan')).join('')}</div>
    <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">생존 NPO (${aliveNpos.length})</div>
    <div class="space-y-1">${aliveNpos.map(o => renderRow(o, 'badge-orange')).join('')}</div>
    <button class="btn btn-emerald w-full mt-2" onclick="closeTriggerModal()">확인</button>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function setM6OpZone(opId, z) {
  getM6OpState(opId).zone = z;
  if (z >= 1 && z <= 4) {
    const op = getOp(opId, 'my');
    if (op) assignDevlanAllyMapCoords(op, 6, z);
  }
  saveState();
  renderTracker();
  openM6ZoneTrackerModal();
  checkDevlanAutoOutcome('m6_zone');
}

function setM6OpControl(opId, flag) {
  getM6OpState(opId).inControl = !!flag;
  saveState();
  renderTracker();
  openM6ZoneTrackerModal();
  checkDevlanAutoOutcome('m6_zone');
}

// M07: Quarry Sighted 발동
function triggerM7QuarrySighted() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  dv.quarrySighted = true;
  let rt = state.teams.enemy.operatives.find(o => o.isRedTerror);
  if (!rt) { rt = makeRedTerrorOp(); state.teams.enemy.operatives.unshift(rt); }
  rt.rtUnderground = false;
  rt.rtMode = 'hunt';
  assignDevlanMapCoords(rt, 7, 4);
  addBattleLog('[M07] Quarry Sighted 발동! 구역 4(2" 이내)에서 레드 테러 등장!');
  saveState();
  renderTracker();
  if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
  toast('Quarry Sighted 발동! 이제 카드 7~13에서 레드 테러가 정상 운용됩니다.');
}

// M08: 비콘 전용 관리 (1 AP, 3" 내 메모, D6 카운트다운, 활성화/대응 종료 자동 감소, 2D6 피해·고지 아래 제외, 레드 테러 비콘 피해만 별도 누적)
function openM8PlantBeaconModal() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const aliveAllies = state.teams.my.operatives.filter(o => o.currentWounds > 0 && !(typeof isExpendableOp === 'function' && isExpendableOp(o)));
  document.getElementById('tr-title').textContent = 'M08 비콘 설치 (Plant Beacon · 1 AP)';
  document.getElementById('tr-body').innerHTML = `
    <div class="space-y-2" style="font-size:12px;color:#e2e8f0;">
      <div>요원 3" 이내에 비콘을 설치(1 AP 소모)하고 <b>1D6</b>으로 폭발 카운트다운을 결정합니다.</div>
      <div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:3px;">설치 아군 요원</div>
        <select id="m8-plant-op" style="min-height:36px;font-size:12px;">
          ${aliveAllies.map(o => `<option value="${o.id}">${esc(o.name)} (잔여 ${getRemAp(o)} AP)</option>`).join('')}
        </select>
      </div>
      <div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:3px;">설치 위치 메모 (요원 3" 이내)</div>
        <input type="text" id="m8-plant-loc" placeholder="예: 중앙 바리케이드(I) 우측 2인치" value="중앙 요충지 3인치 내">
      </div>
      <div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:3px;">지도 대략적 구역</div>
        <select id="m8-plant-sector" style="min-height:34px;font-size:12px;">
          <option value="150,110">전장 중앙</option>
          <option value="150,48">중앙 상단</option>
          <option value="150,172">중앙 하단</option>
          <option value="215,110">우측 전선</option>
          <option value="95,110">좌측 아군 앞</option>
        </select>
      </div>
    </div>
    <div class="grid-2 mt-2">
      <button class="btn" onclick="closeTriggerModal()">취소</button>
      <button class="btn btn-orange" onclick="executeM8PlantBeacon()">1 AP 소모 &amp; D6 설치</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function executeM8PlantBeacon() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const opId = document.getElementById('m8-plant-op') ? document.getElementById('m8-plant-op').value : '';
  const loc = (document.getElementById('m8-plant-loc') ? document.getElementById('m8-plant-loc').value.trim() : '') || '3" 이내';
  const sec = (document.getElementById('m8-plant-sector') ? document.getElementById('m8-plant-sector').value : '150,110').split(',');
  const op = getOp(opId, 'my');
  if (!op) return;
  if (getRemAp(op) < 1) { toastWarn(`${op.name}의 잔여 AP가 부족합니다 (1 AP 필요).`); return; }

  pushUndo(`${op.name} 비콘 설치`);
  op.remAp = Math.max(0, getRemAp(op) - 1);
  if (!Array.isArray(op.actionsUsed)) op.actionsUsed = [];
  op.actionsUsed.push('Plant Beacon');
  if (!Array.isArray(op.apHistory)) op.apHistory = [];
  op.apHistory.push({ tp: state.tp, label: 'Plant Beacon', cost: 1, remAfter: op.remAp });

  const cd = rollD6();
  const num = dv.m8Beacons.length + 1;
  dv.m8Beacons.push({
    id: uid('bcn'),
    num,
    planterName: op.name,
    locationNote: loc,
    countdown: cd,
    detonated: false,
    x: Number(sec[0]) || 150,
    y: Number(sec[1]) || 110
  });
  addBattleLog(`[M08] ${op.name} 비콘 #${num} 설치 (${loc}) · 폭발 카운트다운 D6=${cd}`);
  saveState();
  closeTriggerModal();
  renderTracker();
  if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
  toast(`비콘 #${num} 설치 완료! 폭발까지 ${cd} 운용/대응 남음`);
}

function decrementM8BeaconManual(beaconId) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const b = dv.m8Beacons.find(x => x.id === beaconId);
  if (!b || b.detonated) return;
  b.countdown = Math.max(0, b.countdown - 1);
  saveState();
  renderTracker();
  if (b.countdown === 0) openM8BeaconDetonateModal(b.id);
}

// 활성화 및 Counteract 종료 시 자동 호출되는 데블란 훅 (M08 비콘 카운트다운 자동 감소)
function onDevlanActivationEnded() {
  if (!state || state.appMode !== 'devlan' || !state.devlan) return;
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  if (dv.missionId !== 8) return;
  let readyToDetonate = null;
  dv.m8Beacons.forEach(b => {
    if (!b.detonated && b.countdown > 0) {
      b.countdown -= 1;
      if (b.countdown === 0 && !readyToDetonate) readyToDetonate = b;
    }
  });
  saveState();
  if (readyToDetonate) {
    setTimeout(() => openM8BeaconDetonateModal(readyToDetonate.id), 250);
  }
}

let m8DetonateCtx = null;
function openM8BeaconDetonateModal(beaconId) {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const b = dv.m8Beacons.find(x => x.id === beaconId);
  if (!b) return;
  const rad = rollD6();
  const d1 = rollD6(), d2 = rollD6();
  const dmg = d1 + d2;
  m8DetonateCtx = { beaconId: b.id, radius: rad, d1, d2, dmg };

  const allAlive = [
    ...state.teams.enemy.operatives.filter(o => o.currentWounds > 0 && !(o.isRedTerror && o.rtUnderground)).map(o => ({ teamKey:'enemy', op:o })),
    ...state.teams.my.operatives.filter(o => o.currentWounds > 0).map(o => ({ teamKey:'my', op:o }))
  ];

  document.getElementById('tr-title').textContent = `비콘 #${b.num} 궤도 폭격 폭발!`;
  document.getElementById('tr-body').innerHTML = `
    <div class="dice-row">
      <div class="die die-auto"><span>${rad}"</span><span class="die-tag">반경 1D6</span></div>
      <div class="die die-crit die-anim"><span>${d1}</span><span class="die-tag">피해1</span></div>
      <div class="die die-crit die-anim"><span>${d2}</span><span class="die-tag">피해2</span></div>
      <div class="die die-hit"><span>${dmg}</span><span class="die-tag">총 2D6</span></div>
    </div>
    <div class="rule-alert" style="font-size:11.5px;">
      • 위치: <b>${esc(b.locationNote)}</b> · 반경 <b>${rad}"</b> 이내 모든 요원에게 <b>${dmg} DMG</b>!<br>
      • <b style="color:var(--cyan);">고지(Vantage) 아래에 완전히 들어간 요원은 피해 제외</b>됩니다.<br>
      • 레드 테러에게 적용된 피해만 별도 비콘 누적(목표 35)에 합산됩니다.
    </div>
    <div class="space-y-1" style="max-height:200px;overflow-y:auto;">
      ${allAlive.map(({ teamKey, op }) => `
        <div class="flex items-center justify-between gap-2" style="background:var(--deep);border:1px solid var(--border);border-radius:8px;padding:6px 8px;font-size:11.5px;">
          <label class="flex items-center gap-2 flex-1" style="cursor:pointer;">
            <input type="checkbox" class="m8-hit-chk" data-team="${teamKey}" data-id="${op.id}" ${op.isRedTerror?'checked':''} style="width:16px;min-height:16px;">
            <span>${teamKey==='enemy'?'[NPO]':'[아군]'} <b>${esc(op.name)}</b> (${op.currentWounds}/${op.maxWounds}W)</span>
          </label>
          <label class="flex items-center gap-1 shrink-0" style="font-size:10px;color:var(--cyan);cursor:pointer;">
            <input type="checkbox" class="m8-vantage-chk" data-id="${op.id}" onchange="toggleM8VantageExclude('${op.id}',this.checked)" style="width:14px;min-height:14px;">
            고지 아래 제외
          </label>
        </div>`).join('')}
    </div>
    <div class="grid-2 mt-2">
      <button class="btn" onclick="closeTriggerModal()">나중에 처리</button>
      <button class="btn btn-red" onclick="applyM8BeaconExplosion()">선택 대상 ${dmg} 피해 적용</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function toggleM8VantageExclude(opId, excluded) {
  const hitBox = document.querySelector(`.m8-hit-chk[data-id="${opId}"]`);
  if (!hitBox) return;
  if (excluded) { hitBox.checked = false; hitBox.disabled = true; }
  else { hitBox.disabled = false; }
}

function applyM8BeaconExplosion() {
  if (!m8DetonateCtx) return;
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const { beaconId, dmg, radius } = m8DetonateCtx;
  const b = dv.m8Beacons.find(x => x.id === beaconId);
  const chks = Array.from(document.querySelectorAll('.m8-hit-chk:checked'));
  let rtDealt = 0;
  const hitNames = [];

  pushUndo(`M08 비콘 #${b ? b.num : ''} 폭발`);
  chks.forEach(el => {
    const tk = el.getAttribute('data-team');
    const oid = el.getAttribute('data-id');
    const op = getOp(oid, tk);
    if (!op || op.currentWounds <= 0) return;
    hitNames.push(op.name);
    if (op.isRedTerror) {
      rtDealt += dmg;
      dv.beaconDamage = (dv.beaconDamage || 0) + dmg;
    }
    op.currentWounds = Math.max(0, op.currentWounds - dmg);
    if (op.isRedTerror && op.currentWounds === 0) {
      op.rtMode = 'lurk';
      op.currentWounds = op.maxWounds;
    } else if (op.currentWounds === 0) {
      op.ready = false; op.remAp = 0;
    }
  });
  if (b) { b.detonated = true; b.countdown = 0; }
  addBattleLog(`[M08 비콘 #${b?b.num:''} 폭발] 반경 ${radius}" · ${dmg} DMG (${hitNames.join(', ') || '적중 없음'}) · 레드 테러 누적 ${dv.beaconDamage}/35`);
  saveState();
  closeTriggerModal();
  renderTracker();
  if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
  if (dv.beaconDamage >= 35) {
    toast(`레드 테러 비콘 누적 피해 ${dv.beaconDamage}/35 달성! M08 캠페인 승리!`);
    setTimeout(() => checkDevlanAutoOutcome('beacon'), 250);
  } else if (rtDealt >= 8) {
    toast(`레드 테러에 ${rtDealt} 피해(8+ 달성)! 버린 카드 더미에서 1장 영구 제거(1·13 제외) 가능!`);
    setTimeout(() => checkDevlanAutoOutcome('hp'), 250);
  } else {
    toast(`비콘 폭발 적용 완료! (레드 테러 비콘 누적 ${dv.beaconDamage}/35)`);
    setTimeout(() => checkDevlanAutoOutcome('hp'), 250);
  }
}

// M09: Heroic Defiance 실제 효과 적용 (요원 선택 · 체력 회복 · 덱 순서 변경 · 무료 3" 행동 · APL +1 요원당 1회)
let m9DefianceCtx = null;
function openM9HeroicDefianceModal() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const aliveAllies = state.teams.my.operatives.filter(o => o.currentWounds > 0);
  if (!aliveAllies.length) { toastWarn('생존 아군 모델이 없습니다.'); return; }
  m9DefianceCtx = { opId: aliveAllies[0].id, roll: null };
  document.getElementById('tr-title').textContent = 'M09 영웅적 저항 (Heroic Defiance)';
  document.getElementById('tr-body').innerHTML = `
    <div class="space-y-2" style="font-size:12px;color:#e2e8f0;">
      <div>레드 테러를 0W로 깎은 아군 요원을 선택해 1D6을 굴리고, 회복 및 추가 효과를 실제 상태에 적용합니다.</div>
      <select id="m9-hd-op" onchange="if(m9DefianceCtx)m9DefianceCtx.opId=this.value;" style="min-height:36px;font-size:12px;">
        ${aliveAllies.map(o => `<option value="${o.id}">${esc(o.name)} (${o.currentWounds}/${o.maxWounds}W · APL ${o.apl}${dv.m9DefianceUsedOpIds.includes(o.id)?' · APL+1 사용됨':''})</option>`).join('')}
      </select>
    </div>
    <div id="m9-dice-area"></div>
    <div id="m9-btn-area" class="mt-2">
      <button class="btn btn-orange w-full" onclick="rollM9HeroicDefiance()">영웅적 저항 1D6 굴리기</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function rollM9HeroicDefiance() {
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const selEl = document.getElementById('m9-hd-op');
  const aliveAllies = state.teams.my.operatives.filter(o => o.currentWounds > 0);
  const opId = (selEl && selEl.value) || (m9DefianceCtx && m9DefianceCtx.opId) || (aliveAllies[0] && aliveAllies[0].id);
  const op = getOp(opId, 'my');
  if (!op) return;
  const d = rollD6();
  m9DefianceCtx = { opId: op.id, roll: d };

  const alreadyAplUsed = dv.m9DefianceUsedOpIds.includes(op.id);
  let effectHtml = '';
  let btnsHtml = '';

  if (d >= 5) {
    effectHtml = alreadyAplUsed
      ? `<b>5-6:</b> 체력 <b>+${d} 회복</b>! (단, ${esc(op.name)}은(는) 이미 게임당 1회 APL +1을 적용받았습니다.)`
      : `<b>5-6:</b> 게임 종료까지 <b>${esc(op.name)} APL +1 영구 증가</b> (요원당 1회) + <b>체력 +${d} 회복</b>!`;
    btnsHtml = `<button class="btn btn-emerald w-full" onclick="applyM9HeroicEffect('apl')">체력 +${d} 회복${alreadyAplUsed?'':' & APL +1 영구 적용'}</button>`;
  } else if (d >= 3) {
    effectHtml = `<b>3-4:</b> ${esc(op.name)} 체력 <b>+${d} 회복</b> + 즉시 <b>이동력 3" 제한 무료 행동(이동/돌격/후퇴)</b> 부여!`;
    btnsHtml = `<button class="btn btn-cyan w-full" onclick="applyM9HeroicEffect('free3')">체력 +${d} 회복 &amp; 무료 3" 행동 기록</button>`;
  } else {
    const nextCard = dv.deck.length ? dv.deck[dv.deck.length - 1] : null;
    effectHtml = `<b>1-2:</b> ${esc(op.name)} 체력 <b>+${d} 회복</b> + NPO 덱 다음 카드 확인: <b class="mono" style="color:var(--orange);font-size:15px;">${nextCard !== null ? `[${nextCard}번 카드]` : '(덱 비어 있음)'}</b>`;
    btnsHtml = nextCard !== null ? `
      <div class="space-y-2">
        <button class="btn btn-red w-full" onclick="applyM9HeroicEffect('deck_discard')">체력 +${d} 회복 &amp; [${nextCard}번] 버리기</button>
        <div class="grid-2">
          <button class="btn btn-cyan" onclick="applyM9HeroicEffect('deck_top')">회복 &amp; 맨 위 유지</button>
          <button class="btn btn-orange" onclick="applyM9HeroicEffect('deck_bottom')">회복 &amp; 맨 아래로</button>
        </div>
      </div>` : `<button class="btn btn-emerald w-full" onclick="applyM9HeroicEffect('heal_only')">체력 +${d} 회복 적용</button>`;
  }

  document.getElementById('m9-dice-area').innerHTML = `
    <div class="dice-row"><div class="die die-crit die-anim"><span>${d}</span><span class="die-tag">1D6</span></div></div>
    <div class="rule-alert text-center" style="font-size:12px;line-height:1.5;">${effectHtml}</div>`;
  document.getElementById('m9-btn-area').innerHTML = btnsHtml;
}

function applyM9HeroicEffect(action) {
  if (!m9DefianceCtx) { closeTriggerModal(); return; }
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const { opId, roll } = m9DefianceCtx;
  const op = getOp(opId, 'my');
  if (!op) { closeTriggerModal(); return; }

  pushUndo(`M09 영웅적 저항 (${op.name})`);
  const prevHp = op.currentWounds;
  op.currentWounds = Math.min(op.maxWounds, op.currentWounds + roll);
  const healed = op.currentWounds - prevHp;
  let summary = `체력 +${healed}W (${prevHp}→${op.currentWounds}W)`;

  if (action === 'apl') {
    if (!dv.m9DefianceUsedOpIds.includes(op.id)) {
      dv.m9DefianceUsedOpIds.push(op.id);
      op.apl = (op.apl || 2) + 1;
      if (op.ready) op.remAp = getRemAp(op) + 1;
      summary += ` · 영구 APL +1 (현재 ${op.apl})`;
    } else {
      summary += ' · (APL +1은 요원당 1회 이미 적용됨)';
    }
  } else if (action === 'free3') {
    op.memo = ((op.memo ? op.memo + ' / ' : '') + '무료 3" 이동·돌격·후퇴 가능').slice(0, 80);
    summary += ' · 무료 3" 제한 행동 부여';
  } else if (action === 'deck_discard' && dv.deck.length) {
    const c = dv.deck.pop();
    dv.discard.push(c);
    summary += ` · 다음 카드 [${c}번] 버림`;
  } else if (action === 'deck_bottom' && dv.deck.length) {
    const c = dv.deck.pop();
    dv.deck.unshift(c);
    summary += ` · 다음 카드 [${c}번] 덱 맨 아래 배치`;
  } else if (action === 'deck_top' && dv.deck.length) {
    const c = dv.deck[dv.deck.length - 1];
    summary += ` · 다음 카드 [${c}번] 맨 위 유지`;
  }

  dv.m9DefianceHistory.unshift({ tp: state.tp, opId: op.id, opName: op.name, roll, summary, applied: true });
  addBattleLog(`[M09 영웅적 저항] ${op.name} (1D6=${roll}): ${summary}`);
  saveState();
  closeTriggerModal();
  renderTracker();
  if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
  toast(`영웅적 저항 적용 완료! ${summary}`);
}

// ============================================================================
// 데블란 허브 / 유닛 생성 / 초기 배치 모달
// ============================================================================
function pickMyTeamForDevlan() {
  state.appMode = 'devlan';
  state.matchFlow = 'devlan';
  state.pickerTarget = 'my';
  saveState();
  goToView('factions');
}

function selectDevlanMission(id) {
  state.devlan.missionId = id;
  saveState();
  renderDevlanHub();
  const briefEl = document.getElementById('dv-briefing');
  if (!briefEl) return;
  if (isUnfolded()) { briefEl.scrollTop = 0; }
  else { briefEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}

function renderDevlanHub() {
  const myTeam = state.teams.my;
  const myEl = document.getElementById('dv-my-team-label');
  myEl.innerHTML = myTeam.operatives.length
    ? `${getFactionIconHtml(myTeam.factionId, true)}${esc(myTeam.label)} (${myTeam.operatives.length}명 편성됨)`
    : `<span style="color:var(--orange);">아직 내 킬팀이 편성되지 않았습니다</span>`;

  const selM = getDevlanMission();
  const startBtn = document.getElementById('btn-start-devlan');
  if (startBtn) { startBtn.textContent = `M${selM.code}. ${selM.name} 시작 (상단 지도 & NPO 자동 배치) →`; }
  document.getElementById('dv-mission-list').innerHTML = DEVLAN_MISSIONS.map(m => `
    <button class="mission-card-btn ${m.id === selM.id ? 'selected' : ''}" onclick="selectDevlanMission(${m.id})">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="badge ${m.id === selM.id ? 'badge-red' : 'badge-soft-red'} mono">M${m.code}</span>
          <span style="font-weight:900;font-size:14px;color:#fff;">${esc(m.name)}</span>
        </div>
        <span class="mono" style="font-size:10px;color:var(--dim);">${esc(m.eng)}</span>
      </div>
      <div class="flex items-center gap-2 mt-1" style="font-size:10px;color:var(--muted);">
        <span>승→ ${esc(m.nextWin)}</span>
        <span>·</span>
        <span>패→ ${esc(m.nextLose)}</span>
      </div>
    </button>
  `).join('');

  const story = (typeof DEVLAN_STORIES !== 'undefined' && DEVLAN_STORIES[selM.id]) || null;
  const prologue = (typeof DEVLAN_CAMPAIGN_PROLOGUE !== 'undefined') ? DEVLAN_CAMPAIGN_PROLOGUE : null;
  const prologueEl = document.getElementById('dv-prologue-slot');
  if (prologueEl && prologue) {
    const pOpen = !!(state.devlan && state.devlan.prologueOpen);
    prologueEl.innerHTML = `
      <div class="devlan-prologue-card space-y-2">
        <button type="button" class="flex items-center justify-between gap-2 w-full text-left" style="background:transparent;padding:0;color:inherit;" onclick="state.devlan.prologueOpen=!state.devlan.prologueOpen;saveState();renderDevlanHub();">
          <div style="min-width:0;">
            <div class="mono" style="font-size:9.5px;color:#fca5a5;font-weight:800;">캠페인 서막 // 배경 스토리</div>
            <div style="font-weight:900;font-size:13.5px;color:#fff;margin-top:1px;" class="truncate">${esc(prologue.title)}</div>
          </div>
          <span class="badge badge-soft-red shrink-0">${pOpen ? '접기 ▲' : '읽기 ▼'}</span>
        </button>
        ${pOpen ? `<div style="font-size:12px;color:#e2e8f0;line-height:1.55;border-top:1px solid rgba(239,68,68,0.28);padding-top:8px;">${esc(prologue.body)}</div>` : ''}
      </div>`;
  }

  document.getElementById('dv-briefing').innerHTML = `
    <div class="card space-y-2" style="border-color:rgba(239,68,68,0.5);">
      <div class="flex items-center justify-between">
        <span style="font-weight:900;font-size:15px;color:#fca5a5;">미션 ${selM.code}: ${esc(selM.name)}</span>
        <span class="badge badge-orange">드롭존 ${selM.dropZones}곳</span>
      </div>
      ${story ? `
        <div class="devlan-story-box space-y-2">
          <div class="mono" style="font-size:9.5px;color:#fca5a5;font-weight:800;">작전 상황 브리핑</div>
          <div style="font-size:12px;color:#f1f5f9;line-height:1.55;">${esc(story.brief)}</div>
          <div class="devlan-why-box"><b>작전 핵심 이유:</b> ${esc(story.why)}</div>
        </div>
      ` : ''}
      ${renderDevlanMapSvg(selM.id, false)}
      <div class="rule-alert">
        <div style="font-weight:800;color:var(--orange);margin-bottom:3px;">초기 배치 &amp; 덱 규칙</div>
        <div style="font-size:11px;line-height:1.45;">${esc(selM.setupSummary)}</div>
      </div>
      <div style="font-size:11px;color:#cbd5e1;line-height:1.45;">
        <div><b>전략 단계/특수:</b> ${esc(selM.stratGambit)}</div>
        <div class="mt-1"><b>미션 행동:</b> ${esc(selM.missionAction)}</div>
        <div class="mt-1" style="color:var(--emerald);"><b>승리 조건:</b> ${esc(selM.victory)}</div>
      </div>
      <div style="border-top:1px solid var(--border);padding-top:8px;">
        <div class="mono" style="font-size:10px;color:var(--muted);font-weight:800;margin-bottom:4px;">🃏 NPO 운용 카드 테이블 (1~13)</div>
        ${selM.cardTable.map(r => `
          <div style="font-size:11px;padding:3px 0;border-bottom:1px solid rgba(38,48,66,0.5);">
            <span class="badge mono" style="margin-right:4px;">${r.min === r.max ? r.min : `${r.min}-${r.max}`}</span>
            <b style="color:#fff;">${esc(r.title)}</b> — <span style="color:var(--muted);">${esc(r.desc)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function makeRedTerrorOp() {
  return {
    id: uid('rt'),
    name: '레드 테러',
    role: '보스 NPO',
    maxWounds: 30,
    currentWounds: 30,
    apl: 2,
    sv: '4+',
    m: '6"',
    aplMod: 0,
    remAp: 2,
    actionsUsed: [],
    order: 'engage',
    ready: true,
    dropped: false,
    inspiring: false,
    aiType: '돌격형',
    memo: '장악범위 가로1"/세로6" · 3" 미만 엄폐/시야방해 무시',
    isRedTerror: true,
    rtMode: 'hunt',
    rtUnderground: true,
    rtRegenTokens: 0,
    mapZone: 1, mapX: null, mapY: null,
    counteracted: false, limitedUsed: {}, markerColor: '', markerTag: '', statusTags: { cover:false, vantage:false, aura:false, guard:false, stunned:false, poisoned:false, carrying:false },
    triggers: { fnp:0, dr:0, deathCheck:false, ignoreInj:true, tags:['보스','불사(생존 본능)','세로 6" 통제'], customAlert:'', customCond:'' },
    slots: [],
    fixedWeapons: [W.dtPincerTail, W.dtScythingMaw, W.dtScythingLurk],
    customWeapons: []
  };
}

function makeTermagantOp(num = '') {
  return {
    id: uid('tg'),
    name: num ? `터마건트 #${num}` : '터마건트',
    role: '사격형 NPO',
    maxWounds: 7,
    currentWounds: 7,
    apl: 2,
    sv: '5+',
    m: '6"',
    aplMod: 0,
    remAp: 2,
    actionsUsed: [],
    order: 'conceal',
    ready: true,
    dropped: false,
    inspiring: false,
    aiType: '사격형',
    memo: '',
    isTermagant: true,
    mapZone: 1, mapX: null, mapY: null,
    counteracted: false, limitedUsed: {}, markerColor: '', markerTag: '', statusTags: { cover:false, vantage:false, aura:false, guard:false, stunned:false, poisoned:false, carrying:false },
    triggers: { fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['사격형'], customAlert:'', customCond:'' },
    slots: [],
    fixedWeapons: [W.dtFleshborer, W.dtTermClaws],
    customWeapons: []
  };
}

function makeRipperSwarmOp() {
  return {
    id: uid('rp'),
    name: '리퍼 스웜',
    role: '돌격형 NPO',
    maxWounds: 10,
    currentWounds: 10,
    apl: 2,
    sv: '5+',
    m: '6"',
    aplMod: 0,
    remAp: 2,
    actionsUsed: [],
    order: 'conceal',
    ready: true,
    dropped: false,
    inspiring: false,
    aiType: '돌격형',
    memo: '숨겨진 공포: 은폐+엄폐 시 2" 밖 대상 불가',
    isRipper: true,
    mapZone: 1, mapX: null, mapY: null,
    counteracted: false, limitedUsed: {}, markerColor: '', markerTag: '', statusTags: { cover:false, vantage:false, aura:false, guard:false, stunned:false, poisoned:false, carrying:false },
    triggers: { fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['돌격형','Hidden Horrors'], customAlert:'', customCond:'' },
    slots: [],
    fixedWeapons: [W.dtRipperClaws],
    customWeapons: []
  };
}

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startDevlanMission() {
  if (!state.teams.my.operatives.length) {
    toast('먼저 [내 킬팀 선택/변경]에서 내 킬팀을 편성해 주세요!');
    pickMyTeamForDevlan();
    return;
  }
  openDevlanSetupModal();
}

function openDevlanSetupModal(carryCurrentHp = false) {
  const m = getDevlanMission();
  const needsRoll = (m.id === 2 || m.id === 5 || m.id === 6);
  devlanSetup = {
    missionId: m.id,
    carryCurrentHp: !!carryCurrentHp,
    rolled: !needsRoll,
    zoneDice: [],
    termagants: m.id === 4 ? 10 : 0,
    redTerror: m.hasRedTerror,
    m6PlayerZones: [],
    allyZones: [],
    m6TermagantZones: [],
    diceAnim: null,
    testDzRoll: null
  };
  document.getElementById('dvs-title').textContent = `M${m.code}. ${m.name} — 초기 배치 & 주사위`;
  document.getElementById('modal-devlan-setup').classList.remove('hidden');
  renderDevlanSetupModal();
}

function closeDevlanSetupModal() {
  clearDevlanDiceAnimTimer();
  document.getElementById('modal-devlan-setup').classList.add('hidden');
  devlanSetup = null;
}

function rollDevlanSetupDice() {
  if (!devlanSetup) return;
  const m = getDevlanMission(devlanSetup.missionId);
  if (m.id === 2 || m.id === 5) {
    const d = [rollD3(), rollD3(), rollD3()];
    const finalDice = d.map((v, i) => ({
      label: `구역 ${i + 1}`,
      val: v,
      sides: 3,
      zone: i + 1,
      zoneLabel: `터마건트 ${v}기`,
      team: 'enemy'
    }));
    animateDevlanDiceRoll('setup', `M${m.code} 초기 터마건트 3×D3 주사위`, finalDice, () => {
      if (!devlanSetup) return;
      devlanSetup.zoneDice = d;
      devlanSetup.termagants = Math.min(10, d[0] + d[1] + d[2]);
      devlanSetup.rolled = true;
    });
  } else if (m.id === 6) {
    const d = rollD3();
    const total = Math.min(10, d + 6);
    const termZones = [];
    for (let i = 1; i <= total; i++) {
      const dz = Math.floor(Math.random() * m.dropZones) + 1;
      termZones.push({ label: `T${i}`, zone: dz, val: dz, sides: m.dropZones, zoneLabel: `드롭존 ${dz}번`, team: 'enemy' });
    }
    const finalDice = [
      { label: 'D3+6 합계', val: `${d}+6=${total}`, sides: 3, tag: `총 ${total}기`, team: 'count' },
      ...termZones
    ];
    animateDevlanDiceRoll('setup', `M06 터마건트 ${total}기 개별 드롭존 주사위 (1~6)`, finalDice, () => {
      if (!devlanSetup) return;
      devlanSetup.zoneDice = [d];
      devlanSetup.termagants = total;
      devlanSetup.m6TermagantZones = termZones.map(t => ({ label: t.label, zone: t.zone }));
      devlanSetup.rolled = true;
    });
  }
}

function rollDevlanSetupM6TermagantZones() {
  if (!devlanSetup || !devlanSetup.termagants) return;
  const m = getDevlanMission(devlanSetup.missionId);
  const total = devlanSetup.termagants;
  const termZones = [];
  for (let i = 1; i <= total; i++) {
    const dz = Math.floor(Math.random() * m.dropZones) + 1;
    termZones.push({ label: `T${i}`, zone: dz, val: dz, sides: m.dropZones, zoneLabel: `드롭존 ${dz}번`, team: 'enemy' });
  }
  animateDevlanDiceRoll('setup', `터마건트 ${total}기 드롭존 재배치 주사위 (1~${m.dropZones})`, termZones, () => {
    if (!devlanSetup) return;
    devlanSetup.m6TermagantZones = termZones.map(t => ({ label: t.label, zone: t.zone }));
  });
}

function rollM6PlayerZones() {
  if (!devlanSetup) return;
  const rolled = state.teams.my.operatives.map((op, idx) => {
    let r = rollD6();
    while (r > 4) r = rollD6();
    return {
      opId: op.id,
      name: op.name,
      label: `A${idx + 1} ${op.name}`,
      val: r,
      sides: 4,
      zone: r,
      zoneLabel: `${r}구역`,
      team: 'ally'
    };
  });
  animateDevlanDiceRoll('setup', 'M06 아군 분산 배치 주사위 (1~4구역)', rolled, () => {
    if (!devlanSetup) return;
    devlanSetup.m6PlayerZones = rolled.map(r => ({ opId: r.opId, name: r.name, zone: r.zone }));
    devlanSetup.allyZones = devlanSetup.m6PlayerZones.slice();
  });
}

function rollDevlanSetupAllyPositions() {
  if (!devlanSetup) return;
  const m = getDevlanMission(devlanSetup.missionId);
  if (m.id === 6) {
    rollM6PlayerZones();
    return;
  }
  const rolled = state.teams.my.operatives.map((op, idx) => {
    const r = rollD6();
    return {
      opId: op.id,
      name: op.name,
      label: `A${idx + 1} ${op.name}`,
      val: r,
      sides: 6,
      zone: r,
      zoneLabel: `섹터 ${r}`,
      team: 'ally'
    };
  });
  animateDevlanDiceRoll('setup', `M${m.code} 아군 배치 위치 주사위 (1D6)`, rolled, () => {
    if (!devlanSetup) return;
    devlanSetup.allyZones = rolled.map(r => ({ opId: r.opId, name: r.name, zone: r.zone }));
  });
}

function rollSetupRandomDz() {
  if (!devlanSetup) return;
  const m = getDevlanMission(devlanSetup.missionId);
  const r = Math.floor(Math.random() * m.dropZones) + 1;
  animateDevlanDiceRoll('setup', `랜덤 NPO 드롭존 주사위 (1~${m.dropZones})`, [
    { label: 'NPO 드롭존', val: r, sides: m.dropZones, zone: r, zoneLabel: `${r}번 구역`, team: 'enemy' }
  ], () => {
    if (!devlanSetup) return;
    devlanSetup.testDzRoll = r;
  });
}

function buildDevlanSetupPreviewData(m) {
  if (!devlanSetup) return null;
  const allies = (devlanSetup.allyZones && devlanSetup.allyZones.length)
    ? devlanSetup.allyZones
    : ((devlanSetup.m6PlayerZones && devlanSetup.m6PlayerZones.length) ? devlanSetup.m6PlayerZones : []);
  const termagants = [];
  if ((m.id === 2 || m.id === 5) && devlanSetup.zoneDice.length === 3) {
    let idx = 1;
    devlanSetup.zoneDice.forEach((cnt, zi) => {
      for (let k = 0; k < cnt && idx <= 10; k++) {
        termagants.push({ label: `T${idx++}`, zone: zi + 1 });
      }
    });
  } else if (m.id === 6 && devlanSetup.m6TermagantZones && devlanSetup.m6TermagantZones.length) {
    devlanSetup.m6TermagantZones.forEach(t => termagants.push(t));
  } else if (m.id === 4) {
    for (let i = 1; i <= 10; i++) termagants.push({ label: `T${i}`, zone: 1 });
  }
  if (!allies.length && !termagants.length) return null;
  return { allies, termagants };
}

function renderDevlanSetupModal() {
  if (!devlanSetup) return;
  const m = getDevlanMission(devlanSetup.missionId);
  let diceSection = '';

  const allyRollCard = (m.id !== 6) ? `
    <div style="border-top:1px solid var(--border);padding-top:7px;">
      <div style="font-size:11px;color:#a5f3fc;line-height:1.45;">
        <b>아군 배치:</b> 주사위 없이 지도 상의 <b>플레이어 드롭존</b> 안에 원하는 위치로 자유 배치하며, 전원 <b>은폐(Conceal)</b> 명령으로 시작합니다. (아군 주사위 배치는 M06 전용)
      </div>
    </div>` : '';

  if (m.id === 2 || m.id === 5) {
    const label = m.id === 2 ? '각 NPO 드롭존(목표물 3곳) 터마건트 D3 굴림' : '드롭존 1~3 고지별 터마건트 D3 굴림';
    diceSection = `
      <div class="card space-y-2" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:800;font-size:12px;color:var(--orange);">${label}</span>
          <button class="btn btn-xs btn-orange" onclick="rollDevlanSetupDice()">3×D3 굴리기</button>
        </div>
        ${devlanSetup.rolled ? `
          <div class="dice-row">
            ${devlanSetup.zoneDice.map((v, i) => `
              <div class="die die-crit die-anim">
                <span>${v}</span>
                <span class="die-tag">구역 ${i+1}</span>
              </div>
            `).join('')}
          </div>
          <div class="text-center" style="font-size:12px;font-weight:800;color:var(--emerald);">
            총 터마건트 ${devlanSetup.termagants}마리 주사위 배치 확정! (최대 10)
          </div>
        ` : `<div class="text-center" style="font-size:12px;color:var(--muted);padding:8px;">[3×D3 굴리기]를 눌러 구역별 초기 터마건트 수를 주사위로 결정하세요.</div>`}
        ${allyRollCard}
      </div>`;
  } else if (m.id === 6) {
    diceSection = `
      <div class="card space-y-2" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:800;font-size:12px;color:var(--orange);">초기 터마건트 수 (D3+6) &amp; 개별 드롭존 (1~6)</span>
          <div class="flex gap-1 shrink-0">
            <button class="btn btn-xs btn-orange" onclick="rollDevlanSetupDice()">D3+6 굴리기</button>
            ${devlanSetup.rolled ? `<button class="btn btn-xs btn-ghost-orange" onclick="rollDevlanSetupM6TermagantZones()">구역 재굴림</button>` : ''}
          </div>
        </div>
        ${devlanSetup.rolled ? `
          <div class="dice-row">
            <div class="die die-crit die-anim"><span>${devlanSetup.zoneDice[0]}</span><span class="die-tag">D3</span></div>
            <div class="die die-auto"><span>+6</span><span class="die-tag">기본</span></div>
            <div class="die die-hit"><span>${devlanSetup.termagants}</span><span class="die-tag">합계</span></div>
          </div>
          ${devlanSetup.m6TermagantZones.length ? `
            <div class="flex gap-1" style="flex-wrap:wrap;">
              ${devlanSetup.m6TermagantZones.map(t => `<span class="badge badge-soft-red mono">${esc(t.label)} → <b>${t.zone}구역</b></span>`).join('')}
            </div>
          ` : ''}
        ` : `<div class="text-center" style="font-size:12px;color:var(--muted);padding:6px;">[D3+6 굴리기]를 누르면 마릿수와 각 터마건트의 1~6 드롭존 주사위가 굴러집니다.</div>`}
        <div style="border-top:1px solid var(--border);padding-top:8px;" class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span style="font-weight:800;font-size:12px;color:var(--cyan);">아군 분산 배치 주사위 (1~4구역 · 5-6 재굴림)</span>
            <button class="btn btn-xs btn-cyan" onclick="rollM6PlayerZones()">아군 구역 주사위</button>
          </div>
          ${devlanSetup.m6PlayerZones.length ? `
            <div class="flex gap-1" style="flex-wrap:wrap;">
              ${devlanSetup.m6PlayerZones.map((z, idx) => `<span class="badge badge-cyan">A${idx+1} ${esc(z.name)} → <b>${z.zone}구역</b></span>`).join('')}
            </div>
          ` : `<div style="font-size:11px;color:var(--dim);">버튼을 누르면 각 아군 모델의 1~4구역 주사위가 굴러지고 상단 지도 및 M06 판정기에 자동 등록됩니다.</div>`}
        </div>
      </div>`;
  } else {
    diceSection = `
      <div class="card space-y-2" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:800;font-size:12px;color:var(--emerald);">고정 초기 배치</span>
          <button class="btn btn-xs btn-ghost-cyan" onclick="rollSetupRandomDz()">드롭존 주사위 (1~${m.dropZones})</button>
        </div>
        <div style="font-size:12px;color:#e2e8f0;">
          • 초기 터마건트: <b>${devlanSetup.termagants}마리</b> · 레드 테러: <b>${devlanSetup.redTerror ? '지하 대기 (30W)' : '미출현'}</b>
        </div>
        ${devlanSetup.testDzRoll ? `<div class="badge badge-orange mono" style="padding:5px 10px;">랜덤 드롭존 결과: [ ${devlanSetup.testDzRoll}번 구역 ]</div>` : ''}
        ${allyRollCard}
      </div>`;
  }

  const previewData = buildDevlanSetupPreviewData(m);
  const setupDiceTray = renderDevlanDiceTrayHtml(devlanSetup.diceAnim, true);

  document.getElementById('dvs-body').innerHTML = `
    ${renderDevlanMapSvg(m.id, false, previewData)}
    ${setupDiceTray}
    <div class="rule-alert" style="font-size:11px;line-height:1.45;">
      <b style="color:var(--orange);">배치 안내:</b> ${esc(m.setupSummary)}
    </div>
    ${diceSection}
  `;

  const okBtn = document.getElementById('dvs-confirm-btn');
  okBtn.disabled = !devlanSetup.rolled;
  okBtn.textContent = devlanSetup.rolled
    ? `배치 완료 · 전투 시작! (상단 지도 아군·NPO 표시) →`
    : '먼저 위에서 초기 배치 주사위를 굴려주세요!';
}

function confirmStartDevlanMission() {
  if (!devlanSetup || !devlanSetup.rolled) return;
  clearDevlanDiceAnimTimer();
  const m = getDevlanMission(devlanSetup.missionId);
  const npoOps = [];
  if (devlanSetup.redTerror) npoOps.push(makeRedTerrorOp());

  // 초기 터마건트 생성 + 주사위 구역별 지도 배치
  const prevEnemyOps = state.teams.enemy.operatives;
  state.teams.enemy.operatives = npoOps;
  if ((m.id === 2 || m.id === 5) && devlanSetup.zoneDice.length === 3) {
    let idx = 1;
    devlanSetup.zoneDice.forEach((cnt, zi) => {
      for (let k = 0; k < cnt && idx <= 10; k++) {
        const tg = makeTermagantOp(idx++);
        assignDevlanMapCoords(tg, m.id, zi + 1);
        npoOps.push(tg);
      }
    });
  } else if (m.id === 6 && devlanSetup.m6TermagantZones && devlanSetup.m6TermagantZones.length) {
    devlanSetup.m6TermagantZones.forEach((tz, i) => {
      const tg = makeTermagantOp(i + 1);
      assignDevlanMapCoords(tg, m.id, tz.zone);
      npoOps.push(tg);
    });
  } else {
    for (let i = 1; i <= devlanSetup.termagants; i++) {
      const tg = makeTermagantOp(i);
      const dz = m.id === 4 ? 1 : (Math.floor(Math.random() * m.dropZones) + 1);
      assignDevlanMapCoords(tg, m.id, dz);
      npoOps.push(tg);
    }
  }
  state.teams.enemy.operatives = prevEnemyOps;

  const all13 = [1,2,3,4,5,6,7,8,9,10,11,12,13];
  const sideCards = (m.specialDeck && m.specialDeck.cards && m.specialDeck.cards.length) ? m.specialDeck.cards.slice() : [];
  const mainCards = all13.filter(c => !sideCards.includes(c));

  state.appMode = 'devlan';
  state.tp = 1;
  state.npoMode = true;
  state.teams.my.cp = 2;
  state.teams.my.vp = 0;
  state.teams.my.scores = defaultTeamScores();
  state.teams.my.equip = defaultTeamEquip();
  state.board = defaultBoardState();
  const carryHp = !!(devlanSetup && devlanSetup.carryCurrentHp);
  const setupAllyZones = (m.id === 6 && devlanSetup.m6PlayerZones.length)
    ? devlanSetup.m6PlayerZones
    : (devlanSetup.allyZones || []);
  const allyZoneById = {};
  setupAllyZones.forEach(z => { if (z.opId) allyZoneById[z.opId] = z.zone; });

  state.teams.my.operatives.forEach(o => {
    if (!carryHp || typeof o.currentWounds !== 'number' || o.currentWounds <= 0) {
      o.currentWounds = o.maxWounds;
    } else {
      o.currentWounds = Math.min(o.maxWounds, o.currentWounds);
    }
    o.ready = true;
    o.order = 'conceal';
    o.aplMod = 0;
    o.remAp = o.apl;
    o.actionsUsed = [];
    o.escaped = false;
    o.hasScanMarker = false;
    o.mapZone = null;
  });

  // 아군 요원 상단 지도 좌표 확정 (주사위 굴림 결과 우선 반영)
  const myOps = state.teams.my.operatives;
  myOps.forEach((o, idx) => {
    const rolledZ = allyZoneById[o.id];
    const z = rolledZ || ((idx % (m.id === 6 ? 4 : 6)) + 1);
    assignDevlanAllyMapCoords(o, m.id, z, myOps);
  });

  state.teams.my.tpUses = {};
  if (state.teams.my.factionId === 'nemesis_claw') state.teams.my.prescience = rollD3();

  state.teams.enemy = {
    factionId: 'devlan_tyranids',
    label: `데블란 타이라니드 (M${m.code})`,
    cp: 0,
    vp: 0,
    startingCount: countKillOpEligible(npoOps),
    scores: defaultTeamScores(),
    equip: defaultTeamEquip(),
    ruleOption: '',
    tpUses: {},
    prescience: 0,
    operatives: npoOps
  };

  const m6InitZones = {};
  if (m.id === 6) {
    myOps.forEach(o => {
      if (allyZoneById[o.id]) {
        m6InitZones[o.id] = { zone: allyZoneById[o.id], inControl: false };
      }
    });
  }

  const prevAltMode = !!(state.devlan && state.devlan.altTerrainMode);
  const prevPrologueOpen = !!(state.devlan && state.devlan.prologueOpen);
  const carryDiceRoll = (devlanSetup && devlanSetup.diceAnim && !devlanSetup.diceAnim.rolling) ? devlanSetup.diceAnim : null;
  state.devlan = {
    missionId: m.id,
    altTerrainMode: prevAltMode,
    prologueOpen: prevPrologueOpen,
    topMapOpen: true,
    deck: shuffleArr(mainCards),
    discard: [],
    removed: [],
    sideDeck: shuffleArr(sideCards),
    lastCard: null,
    lastResult: null,
    lastSpawnNote: '',
    lastDiceRoll: carryDiceRoll,
    highlightDz: null,
    activeTargetType: null,
    activeCardBuff: '',
    card1Drawn: false,
    tp2Added: false,
    stratReinforcedTp: 0,
    beaconDamage: 0,
    rtTotalRegen: 0,
    branchOutcome: null,
    nextMissionId: null,
    escapedAllyIds: [],
    m1SpawnAssignments: [],
    m2Tunnels: [
      { id: 1, label: '터널 #1 (상단)', x: 142, y: 78, destroyed: false },
      { id: 2, label: '터널 #2 (하단)', x: 142, y: 182, destroyed: false },
      { id: 3, label: '터널 #3 (우측)', x: 252, y: 126, destroyed: false }
    ],
    m3ScannedOpIds: [],
    m4Lairs: [],
    m4IgnoreRedrawUses: 0,
    m4PeekCard: null,
    m5Zones: { 1: { checked: false, card: null }, 2: { checked: false, card: null }, 3: { checked: false, card: null } },
    m5RtRevealed: false,
    m6SelectedZone: 1,
    m6OpZones: m6InitZones,
    quarrySighted: false,
    m8Beacons: [],
    m9DefianceUsedOpIds: [],
    m9DefianceHistory: []
  };

  state.activeTeam = 'my';
  state.turnOwner = 'my';
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  saveState();
  closeDevlanSetupModal();
  goToView('tracker');
  toast(`M${m.code} ${m.name} 시작! 상단 지도에서 아군(A#)·NPO(T#) 배치 위치를 확인하세요.`);
}

// ============================================================================
// 6-B-2. 테러 온 데블란 덱: 강제 1장 드로우 · 규칙 교정(M01/M02/M03/M05/M07) · 자동 배치
// ============================================================================
let devlanDrawLock = false;
let devlanAutoCloseTimer = null;
let devlanForcedBy = '';
let devlanPendingRtPopupId = null;

function clearDevlanAutoClose() {
  if (devlanAutoCloseTimer) {
    clearTimeout(devlanAutoCloseTimer);
    devlanAutoCloseTimer = null;
  }
}

function openDevlanDeckModal(keepLock = false) {
  clearDevlanAutoClose();
  if (!keepLock) {
    devlanDrawLock = false;
    devlanForcedBy = '';
  }
  document.getElementById('modal-devlan-deck').classList.remove('hidden');
  renderDevlanDeckModal();
}

function closeDevlanDeckModal() {
  clearDevlanAutoClose();
  devlanDrawLock = false;
  devlanForcedBy = '';
  document.getElementById('modal-devlan-deck').classList.add('hidden');
  if (devlanPendingRtPopupId) {
    const rtId = devlanPendingRtPopupId;
    devlanPendingRtPopupId = null;
    openRtUndergroundActivationPopup(rtId);
  }
}

function stayInDevlanDeckModal() {
  clearDevlanAutoClose();
  renderDevlanDeckModal();
  toast('창 자동 닫힘 해제 (연속 드로우 잠금은 유지됩니다)');
}

function triggerForcedDevlanDraw(actorName) {
  clearDevlanAutoClose();
  devlanDrawLock = false;
  devlanForcedBy = actorName || '내 요원';
  document.getElementById('modal-devlan-deck').classList.remove('hidden');
  drawDevlanCard(true);
}

function unlockM02RetiredRedraw() {
  clearDevlanAutoClose();
  devlanDrawLock = false;
  drawDevlanCard(true);
}

function drawDevlanCard(isForced = false) {
  if (devlanDrawLock) {
    toast('이미 1장을 뽑았습니다! 창을 닫고 다음 턴에 다시 뽑으세요.');
    return;
  }
  const m = getDevlanMission();
  const dv = state.devlan;
  ensureDevlanStateFields(dv);

  if (dv.deck.length === 0) {
    if (m.id === 1 && !dv.card1Drawn) {
      toast('미션 01: 1번 카드가 나올 때까지 덱을 재셔플하지 않습니다!');
      return;
    }
    reshuffleDevlanDeck(true);
  }

  const card = dv.deck.pop();
  dv.discard.push(card);
  dv.lastCard = card;
  dv.lastSpawnNote = '';
  devlanPendingRtPopupId = null;

  let m02RetiredRedraw = false;
  let rtActivated = false;
  let forceSkipActivation = false;

  if (m.id === 1 && !dv.card1Drawn) {
    if (card === 1) {
      // M01 공식 규칙: 터마건트 10마리 각각에 대해 무작위 NPO 배치 구역(1~6)을 개별 10회 굴림!
      dv.card1Drawn = true;
      const assignments = [];
      let addedTotal = 0;
      for (let i = 1; i <= 10; i++) {
        const dz = Math.floor(Math.random() * m.dropZones) + 1;
        const spawned = spawnDevlanUnit('termagant', 1, true, { dzNum: dz, ready: true, order: 'conceal', returnUnits: true });
        if (Array.isArray(spawned) && spawned[0]) {
          addedTotal += 1;
          assignments.push({ name: spawned[0].name, zone: dz });
        }
      }
      dv.m1SpawnAssignments = assignments;
      const summaryPairs = assignments.map(a => `${a.name.replace('터마건트 ', 'T')}→${a.zone}구역`).join(', ');
      dv.lastSpawnNote = `터마건트 ${addedTotal}마리 개별 드롭존 주사위 배치 완료`;
      dv.lastResult = {
        title: `1번 카드 등장! 터마건트 ${addedTotal}마리 개별 배치!`,
        desc: `각 터마건트별 1D6 드롭존 주사위 추첨 완료 (지도에 자동 표시 · 구역 내 플레이어 직접 배치): ${summaryPairs}. 이후 1마리를 운용(균형)하세요.`
      };
      const m1Dice = assignments.map((a, idx) => ({
        label: a.name.replace('터마건트 ', 'T') || `T${idx+1}`,
        val: a.zone,
        sides: m.dropZones,
        zone: a.zone,
        zoneLabel: `${a.zone}구역`,
        team: 'enemy'
      }));
      animateDevlanDiceRoll('battle', `M01 1번 카드 · 터마건트 ${addedTotal}기 개별 드롭존 주사위`, m1Dice, () => {
        dv.highlightDz = m1Dice.length ? m1Dice[m1Dice.length - 1].zone : null;
      });
    } else {
      forceSkipActivation = true;
      dv.lastResult = {
        title: '운용 스킵 (미션 01)',
        desc: '1번 카드가 아직 나오지 않았습니다. 이번 NPO 운용은 건너뛰고 플레이어 턴으로 넘어갑니다.'
      };
    }
  } else if (m.id === 7 && !dv.quarrySighted && card >= 7 && card <= 13) {
    // M07 공식 규칙: Quarry Sighted 발동 전에는 7~13번 카드 무시!
    forceSkipActivation = true;
    dv.lastResult = {
      title: `Quarry Sighted 미발동 — 카드 ${card} 무시 (M07)`,
      desc: '아직 플레이어 요원이 배치 구역 4의 2" 이내 이동을 마치지 않았으므로 카드 7~13은 무시됩니다.'
    };
  } else if (m.id === 5 && !dv.m5RtRevealed && card >= 7 && card <= 13) {
    // M05: 매복 덱에서 레드 테러 출현 전 7~13 스킵
    forceSkipActivation = true;
    dv.lastResult = {
      title: `레드 테러 미등장 — 카드 ${card} 무시 (M05)`,
      desc: '아직 매복 구역에서 레드 테러(13번)가 출현하지 않아 이번 카드는 스킵됩니다.'
    };
  } else {
    const row = m.cardTable.find(r => card >= r.min && card <= r.max);
    dv.lastResult = row ? { title: row.title, desc: row.desc } : { title: `카드 ${card}`, desc: '테이블을 확인하세요.' };

    // M03 공식 규칙: 살아 있는 터마건트가 없을 때 카드 1~4는 카드 5~6(증원)으로 대체 + Ready/Conceal 배치 + 즉시 활성화 금지!
    const aliveTerm = state.teams.enemy.operatives.filter(o => o.isTermagant && o.currentWounds > 0).length;
    const isM03Replace56 = (m.id === 3 && card >= 1 && card <= 4 && aliveTerm === 0);
    const isReinforce = (row && row.title.includes('증원')) || isM03Replace56;

    if (isReinforce) {
      let dz = Math.floor(Math.random() * m.dropZones) + 1;
      if (m.id === 2) {
        const intact = dv.m2Tunnels.filter(t => !t.destroyed);
        if (intact.length) dz = intact[Math.floor(Math.random() * intact.length)].id;
        else dz = 0;
      }
      if (dz === 0) {
        forceSkipActivation = true;
        dv.lastSpawnNote = '파괴되지 않은 터널 없음 (증원 생략)';
      } else {
        const added = spawnDevlanUnit('termagant', 1, true, { dzNum: dz, ready: true, order: 'conceal' });
        forceSkipActivation = true; // 증원 카드는 Ready+Conceal 배치 후 즉시 운용하지 않음!
        if (added > 0) {
          dv.lastSpawnNote = `터마건트 +${added} (드롭존 ${dz}번 · Ready+Conceal)`;
          dv.lastResult = isM03Replace56
            ? {
                title: `카드 5~6 결과 대체: 터마건트 1명 증원 [드롭존 ${dz}번]`,
                desc: `전장에 살아 있는 터마건트가 없어 카드 ${card} 결과를 5~6으로 대체했습니다. 주사위 결과 드롭존 ${dz}번에 Ready + Conceal 상태로 배치되었으며 이번 카드에서 즉시 운용하지 않습니다.`
              }
            : {
                title: `${row.title} [드롭존 ${dz}번]`,
                desc: `${row.desc} 주사위 결과 드롭존 ${dz}번에 Ready + Conceal 상태로 배치되었습니다.`
              };
          animateDevlanDiceRoll('battle', `카드 [${card}] 터마건트 증원 드롭존 주사위 (1~${m.dropZones})`, [
            { label: '증원 터마건트', val: dz, sides: m.dropZones, zone: dz, zoneLabel: `드롭존 ${dz}번`, team: 'enemy' }
          ], () => {
            dv.highlightDz = dz;
          });
        } else {
          dv.lastSpawnNote = '터마건트 최대 10마리 (증원 생략)';
        }
      }
    }

    // 레드 테러 활성화 카드
    if (!forceSkipActivation && row && row.title.includes('레드 테러')) {
      let rt = state.teams.enemy.operatives.find(o => o.isRedTerror);
      if (!rt) {
        rt = makeRedTerrorOp();
        state.teams.enemy.operatives.unshift(rt);
        dv.lastSpawnNote = '레드 테러 로스터 자동 추가';
      }
      if (m.id === 2 && rt.rtRetired) {
        m02RetiredRedraw = true;
        dv.lastResult = {
          title: '레드 테러 영구 퇴장 (미션 02)',
          desc: '레드 테러가 이미 지하로 숨어 이번 전투에서 떠났습니다. 아래 버튼으로 1장 다시 뽑으세요!'
        };
      } else {
        rt.ready = true;
        if (m.id === 7 && card === 13) rt.aplMod = 1;
        rt.remAp = getMaxAp(rt);
        rt.actionsUsed = [];
        rtActivated = true;
        if (m.id === 3 && (card === 12 || card === 13) && !rt.rtUnderground) {
          rt.rtMode = 'lurk';
        }
        if (rt.rtUnderground) {
          devlanPendingRtPopupId = rt.id;
        }
      }
    }
  }

  // 카드 결과에 따른 활성화 대상·버프·횟수 판정
  const resTitle = (dv.lastResult && dv.lastResult.title) || '';
  let targetType = null;
  let cardBuff = '';
  let actsNeeded = 0;

  if (forceSkipActivation || m02RetiredRedraw || resTitle.includes('스킵') || resTitle.includes('무시')) {
    targetType = null;
    actsNeeded = 0;
  } else if (rtActivated || resTitle.includes('레드 테러')) {
    targetType = 'red_terror';
    actsNeeded = 1;
    if (resTitle.includes('광폭화')) cardBuff = '광폭화 (APL+1 · 근접 2회)';
    else if (resTitle.includes('잠복 전환')) cardBuff = '잠복 전환';
  } else if (resTitle.includes('터마건트/리퍼 스웜')) {
    targetType = 'term_or_ripper';
    actsNeeded = 1;
  } else if (resTitle.includes('2명 연속')) {
    targetType = 'termagant';
    actsNeeded = 2;
  } else if (resTitle.includes('개별 배치') || resTitle.includes('습격') || resTitle.includes('운용')) {
    targetType = 'termagant';
    actsNeeded = 1;
    if (m.id === 1) cardBuff = 'Fleshborer Balanced';
  }

  const readyMatchCnt = targetType
    ? state.teams.enemy.operatives.filter(o => o.currentWounds > 0 && o.ready && matchesDevlanTarget(o, targetType)).length
    : 0;

  if (m02RetiredRedraw) {
    state.turnOwner = 'enemy';
    state.enemyActsLeft = 1;
    clearDevlanActiveTarget();
  } else if (targetType && readyMatchCnt > 0) {
    dv.activeTargetType = targetType;
    dv.activeCardBuff = cardBuff;
    state.enemyActsLeft = Math.min(actsNeeded, readyMatchCnt);
    state.turnOwner = 'enemy';
  } else {
    clearDevlanActiveTarget();
    state.enemyActsLeft = 0;
    state.turnOwner = 'my';
  }

  devlanDrawLock = true;
  dv.m02RetiredRedraw = m02RetiredRedraw;
  saveState();
  renderDevlanDeckModal();
  renderTracker();

  clearDevlanAutoClose();
  // 사용자 요청: NPO 카드 드로우 후 자동 닫힘 비활성화 (내용 확인 후 수동으로 닫기)
  const turnHint = state.turnOwner === 'enemy' ? ' (확인 후 닫기 → NPO 조종)' : ' (확인 후 닫기 → 다시 내 차례!)';
  toast(`🃏 NPO 카드 [${card}] ${resTitle}${turnHint}`);
}

function openRtUndergroundActivationPopup(rtId) {
  const rt = getOp(rtId, 'enemy');
  if (!rt) return;
  const tokens = rt.rtRegenTokens || 0;
  if (tokens > 0) {
    document.getElementById('tr-title').textContent = '레드 테러 지하 재생';
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;">
        레드 테러가 <b>지하 대기 중</b>에 운용되었습니다!<br>
        현재 재생 토큰이 <b>${tokens}개</b> 남아 있으므로, 토큰 1개를 소모하고 <b>이번 운용을 즉시 종료</b>합니다.
      </div>
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal()">닫기</button>
        <button class="btn btn-orange" onclick="consumeRedTerrorRegen('${rt.id}', true);closeTriggerModal();">토큰 1개 소모 &amp; 종료</button>
      </div>`;
  } else {
    document.getElementById('tr-title').textContent = '레드 테러 지상 출현!';
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;">
        레드 테러가 지하에서 운용되었으며 <b>남은 재생 토큰이 0개</b>입니다!<br>
        즉시 <b>사냥 모드</b>로 전환하고 <b>지상 출현</b> 행동을 수행합니다. (이번 운용 이동력 -2")
      </div>
      <div class="cond-check-box">
        <div class="cond-check-title">출현 위치 확인</div>
        <div style="color:#fde68a;">땅굴(Burrow) 마커가 있으면 그 위치에, 없으면 랜덤 NPO 드롭존에 배치하세요. (3" 미만 지형 임시 제거)</div>
      </div>
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal()">나중에 처리</button>
        <button class="btn btn-red" onclick="emergeRedTerrorNow('${rt.id}')">사냥 전환 &amp; 지상 출현</button>
      </div>`;
  }
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function emergeRedTerrorNow(rtId) {
  const rt = getOp(rtId, 'enemy');
  if (!rt) return;
  const m = getDevlanMission();
  rt.rtMode = 'hunt';
  rt.rtUnderground = false;
  const dz = Math.floor(Math.random() * m.dropZones) + 1;
  assignDevlanMapCoords(rt, m.id, dz);
  saveState();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
  closeTriggerModal();
  animateDevlanDiceRoll('battle', `레드 테러 지상 출현 드롭존 주사위 (1~${m.dropZones})`, [
    { label: '레드 테러', val: dz, sides: m.dropZones, zone: dz, zoneLabel: `드롭존 ${dz}번`, team: 'enemy' }
  ], () => {
    if (state.devlan) state.devlan.highlightDz = dz;
  });
  if (m.id === 5) openM5CorneredPopup();
  else toast(`레드 테러 사냥 전환 & 지상 출현 [드롭존 ${dz}번]! (이동력 -2")`);
}

function reshuffleDevlanDeck(silent = false) {
  const m = getDevlanMission();
  const dv = state.devlan;
  let pool = [...dv.deck, ...dv.discard];
  if (m.id === 2 && state.tp >= 2 && !dv.tp2Added && dv.sideDeck.length) {
    pool = pool.concat(dv.sideDeck);
    dv.sideDeck = [];
    dv.tp2Added = true;
    if (!silent) toast('TP 2: 레드 테러 카드(11~13)가 덱에 합류했습니다!');
  }
  dv.deck = shuffleArr(pool);
  dv.discard = [];
  saveState();
  renderDevlanDeckModal();
  renderTracker();
  if (!silent) toast(`NPO 덱 ${dv.deck.length}장 다시 셔플 완료`);
}

function drawDevlanSideCard(activeAllyId = '') {
  const m = getDevlanMission();
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  if (!dv.sideDeck || !dv.sideDeck.length) { toast('남은 특수 덱 카드가 없습니다.'); return; }

  // M05는 구역별 확인 시스템(checkM5AmbushZone)으로 라우팅
  if (m.specialDeck && m.specialDeck.type === 'ambush') {
    const firstUnchecked = [1, 2, 3].find(z => !(dv.m5Zones[z] && dv.m5Zones[z].checked));
    if (firstUnchecked) {
      checkM5AmbushZone(firstUnchecked);
    } else {
      toast('모든 매복 구역(1~3)을 이미 확인했습니다.');
    }
    return;
  }

  const c = dv.sideDeck.pop();
  dv.discard.push(c);
  dv.lastSpawnNote = '';

  if (m.specialDeck && m.specialDeck.type === 'search') {
    const actor = activeAllyId
      ? getOp(activeAllyId, 'my')
      : state.teams.my.operatives.find(o => o.currentWounds > 0);
    dv.lastCard = c;

    if (c === 8) {
      dv.m4IgnoreRedrawUses = (dv.m4IgnoreRedrawUses || 0) + 1;
      dv.lastSpawnNote = `카드 8 재뽑기 토큰 +1 (보유 ${dv.m4IgnoreRedrawUses})`;
      dv.lastResult = { title: '수색 [8번]: NPO 카드 무시·재뽑기 획득', desc: '덱 모달의 [카드 8 효과: 무시 후 다시 뽑기] 버튼이 활성화되었습니다.' };
    } else if (c === 9) {
      dv.m4Lairs.push({ card: 9, controlledBy: 'none' });
      const nextPeek = dv.sideDeck.length ? dv.sideDeck[dv.sideDeck.length - 1] : null;
      dv.m4PeekCard = nextPeek;
      dv.lastSpawnNote = `Lair #${dv.m4Lairs.length} 생성${nextPeek !== null ? ` · 다음 카드 [${nextPeek}번] 확인` : ''}`;
      dv.lastResult = { title: '수색 [9번]: 소굴(Lair) 생성 & 다음 카드 확인', desc: `Lair #${dv.m4Lairs.length}이 등록되었습니다. ${nextPeek !== null ? `다음 수색 카드 [${nextPeek}번]을 맨 위 또는 맨 아래에 배치하세요.` : '남은 수색 카드가 없습니다.'}` };
      saveState(); renderDevlanDeckModal(); renderTracker();
      if (nextPeek !== null) {
        document.getElementById('tr-title').textContent = `M04 카드 9 · 다음 수색 카드 [${nextPeek}번]`;
        document.getElementById('tr-body').innerHTML = `
          <div style="font-size:13px;line-height:1.5;">수색 덱의 다음 카드는 <b class="mono" style="color:var(--orange);font-size:16px;">[${nextPeek}번]</b>입니다.<br>어디에 놓을까요?</div>
          <div class="grid-2 mt-2">
            <button class="btn btn-cyan" onclick="placeM4SearchPeek('top')">덱 맨 위 유지</button>
            <button class="btn btn-orange" onclick="placeM4SearchPeek('bottom')">덱 맨 아래로</button>
          </div>`;
        document.getElementById('modal-trigger').classList.remove('hidden');
      }
      return;
    } else if (c === 10) {
      const gain = rollD3();
      state.teams.my.cp += gain;
      dv.lastSpawnNote = `CP +${gain} 자동 지급 (현재 ${state.teams.my.cp} CP)`;
      dv.lastResult = { title: `수색 [10번]: +${gain} CP (D3) 획득!`, desc: `내 킬팀 CP가 ${gain} 자동 증가했습니다 (현재 ${state.teams.my.cp} CP).` };
    } else if (c === 11) {
      dv.m4Lairs.push({ card: 11, controlledBy: 'none' });
      // 공식 규칙: Ripper Swarm은 Expended(ready:false) + 교전 명령(Engage)로 소환 후 즉시 무료 Fight! (최대 1기 제한 준수)
      const spawned = spawnDevlanUnit('ripper', 1, true, { dzNum: 1, ready: false, order: 'engage', returnUnits: true });
      const existingRip = state.teams.enemy.operatives.find(o => o.isRipper && o.currentWounds > 0) || null;
      const rip = (Array.isArray(spawned) && spawned[0]) ? spawned[0] : existingRip;
      const wasAlreadyAlive = !(Array.isArray(spawned) && spawned[0]) && !!existingRip;
      dv.lastSpawnNote = wasAlreadyAlive
        ? `Lair #${dv.m4Lairs.length} (기존 생존 리퍼 1/1로 무료 Fight!)`
        : `Lair #${dv.m4Lairs.length} + 리퍼(소진·교전) 즉시 무료 Fight!`;
      dv.lastResult = {
        title: '수색 [11번]: 소굴 생성 + 리퍼 스웜 무료 근접전!',
        desc: wasAlreadyAlive
          ? '전장에 이미 리퍼 스웜(1/1)이 생존 중이므로 추가 소환 없이 기존 리퍼 스웜으로 즉시 무료 Fight를 진행합니다.'
          : '리퍼 스웜 1마리가 Expended(소진)·Engage(교전) 상태로 소환되었으며 즉시 무료 Fight를 수행합니다.'
      };
      saveState(); renderDevlanDeckModal(); renderTracker();
      if (rip && actor) {
        closeDevlanDeckModal();
        openCombat(rip.id, 'melee', '', 'enemy', { isFreeOverride: true });
        if (combat && combat.targetId !== actor.id) onCombatTargetChange(actor.id);
        toast(`M04 카드 11: 리퍼 스웜(소진·교전) 소환 & [${actor.name}] 대상 즉시 무료 Fight 시작!`);
      }
      return;
    } else if (c === 12) {
      const dmg = rollD3() + 1;
      dv.lastSpawnNote = `${actor ? actor.name : '활성 요원'}에게 D3+1 = ${dmg} 피해 적용`;
      dv.lastResult = { title: `수색 [12번]: 생체산 파열 (${dmg} DMG)`, desc: `${actor ? actor.name : '수색 모델'}에게 ${dmg} 피해가 즉시 적용되었습니다.` };
      saveState(); renderDevlanDeckModal(); renderTracker();
      if (actor) {
        closeDevlanDeckModal();
        applyDamageWithTriggers('my', actor.id, dmg, 0, null);
      }
      return;
    } else if (c === 13) {
      dv.m4Lairs.push({ card: 13, controlledBy: 'none' });
      if (actor) {
        actor.aplMod = (actor.aplMod || 0) - 1;
        actor.remAp = Math.min(getMaxAp(actor), getRemAp(actor));
      }
      dv.lastSpawnNote = `Lair #${dv.m4Lairs.length} 생성 + ${actor ? actor.name : '활성 요원'} APL -1`;
      dv.lastResult = { title: '수색 [13번]: 소굴 생성 + 활성 요원 APL -1', desc: `Lair #${dv.m4Lairs.length} 등록 및 ${actor ? actor.name : '수색 요원'}의 APL이 -1 감소했습니다.` };
    }
    addBattleLog(`[M04 수색 ${c}번] ${dv.lastSpawnNote}`);
  } else if (m.specialDeck && m.specialDeck.type === 'sense') {
    dv.lastCard = c;
    dv.lastResult = { title: `감지 카드 [${c}번] 합류`, desc: '전투 소음으로 레드 테러 카드 1장이 버린 더미에 추가되었습니다. (다음 셔플 시 운용 덱에 포함)' };
  }
  saveState();
  renderDevlanDeckModal();
  renderTracker();
}

function rollRandomDropZone() {
  const m = getDevlanMission();
  const r = Math.floor(Math.random() * m.dropZones) + 1;
  animateDevlanDiceRoll('battle', `랜덤 NPO 드롭존 주사위 (1~${m.dropZones})`, [
    { label: 'NPO 드롭존', val: r, sides: m.dropZones, zone: r, zoneLabel: `${r}번 구역`, team: 'enemy' }
  ], () => {
    if (state.devlan) state.devlan.highlightDz = r;
    toast(`랜덤 NPO 드롭존: [ ${r}번 구역 ] (1~${m.dropZones})`);
  });
}

function spawnDevlanUnitWithDice(type, modeOrCount = 1, opts = {}) {
  const m = getDevlanMission();
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const enemyOps = state.teams.enemy.operatives;
  const markStratTp = !!(opts && opts.markStratTp);

  if (type === 'termagant') {
    const aliveTerm = enemyOps.filter(o => o.isTermagant && o.currentWounds > 0).length;
    const room = Math.max(0, 10 - aliveTerm);
    if (room === 0) {
      if (markStratTp) {
        dv.stratReinforcedTp = state.tp;
        dv.lastSpawnNote = `TP ${state.tp} 전략 증원 생략 (생존 터마건트 10/10 최대)`;
        addBattleLog(`[M${m.code} TP ${state.tp} 전략 증원] 생존 터마건트 10/10 최대 도달 → 증원 생략`);
        saveState();
        renderTracker();
        const dm = document.getElementById('modal-devlan-deck');
        if (dm && !dm.classList.contains('hidden')) renderDevlanDeckModal();
        const sm = document.getElementById('modal-strategy');
        if (sm && !sm.classList.contains('hidden') && typeof renderStrategyPhaseModal === 'function') renderStrategyPhaseModal();
        toast(`생존 터마건트 10/10 최대 — TP ${state.tp} 전략 증원 생략 처리됨`);
      } else {
        toast('전장에 생존 터마건트가 이미 10마리(최대)입니다.');
      }
      return;
    }

    const startIdx = enemyOps.filter(o => o.isTermagant).length + 1;
    const plan = [];
    let diceList = [];
    let title = '';
    const logPrefix = markStratTp ? `[M${m.code} TP ${state.tp} 전략 증원]` : '[수동 증원 주사위]';

    if (modeOrCount === 'm8_each_d3') {
      const zRolls = [rollD3(), rollD3(), rollD3()];
      let remain = room;
      let seq = 0;
      const zoneCounts = [];
      zRolls.forEach((rVal, zIdx) => {
        const dz = zIdx + 1;
        const addHere = Math.min(rVal, remain);
        remain -= addHere;
        zoneCounts.push(`구역${dz}:${rVal}(+${addHere})`);
        for (let k = 0; k < addHere; k++) {
          plan.push({
            label: `T${startIdx + seq}`,
            val: dz,
            sides: 3,
            zone: dz,
            zoneLabel: `드롭존 ${dz}번`,
            team: 'enemy'
          });
          seq += 1;
        }
      });
      const summaryDice = zRolls.map((rVal, zIdx) => ({
        label: `구역${zIdx + 1} D3`,
        val: rVal,
        sides: 3,
        tag: `드롭존 ${zIdx + 1}`,
        team: 'count'
      }));
      diceList = [...summaryDice, ...plan];
      title = `M08 전략 증원: 1~3구역 각 D3 (${zRolls.join(' / ')} → 총 ${plan.length}기)`;
      animateDevlanDiceRoll('battle', title, diceList, () => {
        plan.forEach(p => {
          spawnDevlanUnit('termagant', 1, true, { dzNum: p.zone, ready: true, order: 'conceal' });
        });
        if (markStratTp) dv.stratReinforcedTp = state.tp;
        dv.highlightDz = plan.length ? plan[plan.length - 1].zone : null;
        dv.lastSpawnNote = `터마건트 +${plan.length} (${zoneCounts.join(' · ')})`;
        addBattleLog(`${logPrefix} ${zoneCounts.join(', ')} → 총 ${plan.length}기 배치`);
        toast(`M08 각 구역 D3 증원 완료! 총 ${plan.length}기 (${zoneCounts.join(', ')})`);
      });
      return;
    }

    let d3Val = null;
    let addOffset = 0;
    let reqCount = 1;
    if (modeOrCount === 'd3p1' || modeOrCount === 'd3p2') {
      d3Val = rollD3();
      addOffset = modeOrCount === 'd3p2' ? 2 : 1;
      reqCount = d3Val + addOffset;
    } else {
      reqCount = Number(modeOrCount) || 1;
    }

    const canAdd = Math.max(0, Math.min(reqCount, room));
    for (let i = 0; i < canAdd; i++) {
      const dz = Math.floor(Math.random() * m.dropZones) + 1;
      plan.push({
        label: `T${startIdx + i}`,
        val: dz,
        sides: m.dropZones,
        zone: dz,
        zoneLabel: `드롭존 ${dz}번`,
        team: 'enemy'
      });
    }
    diceList = d3Val !== null
      ? [{ label: `D3+${addOffset} 수량`, val: `${d3Val}+${addOffset}`, sides: 3, tag: `${canAdd}기 증원`, team: 'count' }, ...plan]
      : plan;
    title = d3Val !== null
      ? `${markStratTp ? `M${m.code} TP${state.tp} 전략 증원 ` : '터마건트 '}D3+${addOffset}(${d3Val}+${addOffset}) & 드롭존 주사위 (1~${m.dropZones})`
      : `터마건트 ${canAdd}기 증원 드롭존 주사위 (1~${m.dropZones})`;
    animateDevlanDiceRoll('battle', title, diceList, () => {
      plan.forEach(p => {
        spawnDevlanUnit('termagant', 1, true, { dzNum: p.zone, ready: true, order: 'conceal' });
      });
      if (markStratTp) dv.stratReinforcedTp = state.tp;
      dv.highlightDz = plan.length ? plan[plan.length - 1].zone : null;
      const pairs = plan.map(p => `${p.label}→${p.zone}구역`).join(', ');
      dv.lastSpawnNote = `터마건트 +${canAdd} (${pairs})`;
      addBattleLog(`${logPrefix} ${pairs}`);
      toast(`터마건트 ${canAdd}마리 주사위 배치 완료! (${pairs})`);
    });
  } else if (type === 'ripper') {
    const aliveRipper = enemyOps.filter(o => o.isRipper && o.currentWounds > 0).length;
    if (aliveRipper >= 1) {
      toastWarn('전장에 생존 리퍼 스웜이 이미 1마리(최대 1기)입니다.');
      return;
    }
    const dz = Math.floor(Math.random() * m.dropZones) + 1;
    animateDevlanDiceRoll('battle', `리퍼 스웜 소환 드롭존 주사위 (1~${m.dropZones})`, [
      { label: '리퍼 스웜', val: dz, sides: m.dropZones, zone: dz, zoneLabel: `드롭존 ${dz}번`, team: 'enemy' }
    ], () => {
      const added = spawnDevlanUnit('ripper', 1, true, { dzNum: dz });
      if (added > 0) {
        dv.highlightDz = dz;
        dv.lastSpawnNote = `리퍼 스웜 1기 소환 (드롭존 ${dz}번)`;
        addBattleLog(`[리퍼 스웜 소환] 드롭존 ${dz}번 배치 완료 (생존 1/1)`);
        toast(`리퍼 스웜 드롭존 ${dz}번 주사위 배치 완료!`);
      }
    });
  }
}

function spawnDevlanUnit(type, count = 1, silent = false, opts = {}) {
  const enemyOps = state.teams.enemy.operatives;
  const m = getDevlanMission();
  const spawnedUnits = [];
  let added = 0;

  if (type === 'termagant') {
    const aliveTerm = enemyOps.filter(o => o.isTermagant && o.currentWounds > 0).length;
    const canAdd = Math.max(0, Math.min(count, 10 - aliveTerm));
    if (canAdd === 0) {
      if (!silent) toast('전장에 생존 터마건트가 이미 10마리(최대)입니다.');
      return opts.returnUnits ? [] : 0;
    }
    let nextIdx = enemyOps.filter(o => o.isTermagant).length + 1;
    for (let i = 0; i < canAdd; i++) {
      const tg = makeTermagantOp(nextIdx++);
      if (typeof opts.ready === 'boolean') { tg.ready = opts.ready; tg.remAp = opts.ready ? tg.apl : 0; }
      if (opts.order) tg.order = opts.order;
      const dz = opts.dzNum || (Math.floor(Math.random() * m.dropZones) + 1);
      assignDevlanMapCoords(tg, m.id, dz);
      enemyOps.push(tg);
      spawnedUnits.push(tg);
    }
    added = canAdd;
    if (!silent) toast(`터마건트 ${canAdd}마리 증원 & 지도 자동 배치 완료!`);
  } else if (type === 'ripper') {
    const aliveRipper = enemyOps.filter(o => o.isRipper && o.currentWounds > 0).length;
    if (aliveRipper >= 1 && !opts.ignoreCap) {
      if (!silent) toast('전장에 생존 리퍼 스웜이 이미 1마리(최대 1기)입니다.');
      return opts.returnUnits ? [] : 0;
    }
    const rp = makeRipperSwarmOp();
    if (typeof opts.ready === 'boolean') { rp.ready = opts.ready; rp.remAp = opts.ready ? rp.apl : 0; }
    if (opts.order) rp.order = opts.order;
    const dz = opts.dzNum || (Math.floor(Math.random() * m.dropZones) + 1);
    assignDevlanMapCoords(rp, m.id, dz);
    enemyOps.push(rp);
    spawnedUnits.push(rp);
    added = 1;
    if (!silent) toast('리퍼 스웜 1마리 소환 & 지도 자동 배치 완료!');
  }
  if (!silent) {
    saveState();
    renderDevlanDeckModal();
    renderTracker();
  }
  return opts.returnUnits ? spawnedUnits : added;
}

function removeDiscardedCard(cardNum) {
  if (cardNum === 1 || cardNum === 13) { toast('1번과 13번 카드는 영구 제거할 수 없습니다.'); return; }
  const idx = state.devlan.discard.indexOf(cardNum);
  if (idx < 0) return;
  openConfirm('카드 영구 제거', `버린 더미의 [${cardNum}번] 카드를 이번 전투에서 영구 제거할까요?`, () => {
    const curIdx = state.devlan.discard.indexOf(cardNum);
    if (curIdx >= 0) {
      state.devlan.discard.splice(curIdx, 1);
      state.devlan.removed.push(cardNum);
      saveState();
      renderDevlanDeckModal();
      toast(`[${cardNum}번] 카드 영구 제거됨`);
    }
  });
}

function adjustBeaconDmg(delta) {
  state.devlan.beaconDamage = Math.max(0, (state.devlan.beaconDamage || 0) + delta);
  saveState();
  renderDevlanDeckModal();
  renderTracker();
  if (state.devlan.beaconDamage >= 35) {
    toast('비콘 누적 피해 35 달성! 미션 08 승리!');
    setTimeout(() => checkDevlanAutoOutcome('beacon'), 200);
  }
}

function toggleRedTerrorMode(id) {
  const rt = getOp(id, 'enemy');
  if (!rt) return;
  rt.rtMode = rt.rtMode === 'hunt' ? 'lurk' : 'hunt';
  saveState();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
  toast(rt.rtMode === 'hunt' ? '레드 테러: 사냥 모드' : '레드 테러: 잠복 모드');
}

// ============================================================================
// 6-C. 테러 온 데블란 미션 분기 판정 & 다음 미션 넘어가기
// ============================================================================
function resolveNextMissionId(currentMissionId, outcome) {
  if (currentMissionId === 1) return 2;
  if (currentMissionId === 2) return 3;
  if (currentMissionId === 3) return 4;
  if (currentMissionId === 4) return outcome === 'win' ? 5 : 6;
  if (currentMissionId === 5) return outcome === 'win' ? 7 : 8;
  if (currentMissionId === 6) return outcome === 'win' ? 8 : 9;
  if (currentMissionId === 7) return outcome === 'win' ? null : 8;
  if (currentMissionId === 8) return outcome === 'win' ? null : 9;
  if (currentMissionId === 9) return null;
  return null;
}

function setDevlanBranchOutcome(outcome) {
  const m = getDevlanMission();
  const nextId = resolveNextMissionId(m.id, outcome);
  state.devlan.branchOutcome = outcome;
  state.devlan.nextMissionId = nextId;
  saveState();
  renderDevlanDeckModal();
  toast(outcome === 'win' ? `M${m.code} 승리 기록됨!` : `M${m.code} 패배 기록됨!`);
}

function advanceToNextDevlanMission(healAliveOps = true) {
  const curM = getDevlanMission();
  const outcome = state.devlan.branchOutcome;
  if (!outcome) { toast('먼저 [미션 승리] 또는 [미션 패배]를 선택해 주세요.'); return; }
  const nextId = state.devlan.nextMissionId;

  if (!nextId) {
    const finalBanner = outcome === 'win'
      ? (curM.id === 7 ? '영광스러운 캠페인 승리!' : (curM.id === 9 ? '명예로운 패배 (전환점 5 생존)' : '명예로운 캠페인 승리!'))
      : '분전 끝의 캠페인 패배';
    closeDevlanDeckModal();
    openConfirm('캠페인 결과', `${finalBanner}\n\n미션 선택 허브로 돌아가 새 캠페인을 시작할까요?`, () => {
      state.devlan.branchOutcome = null;
      state.devlan.nextMissionId = null;
      saveState();
      goToView('devlan');
    });
    return;
  }

  const nextM = getDevlanMission(nextId);
  const carriedOps = state.teams.my.operatives
    .filter(o => o.currentWounds > 0 || healAliveOps)
    .map(o => ({
      ...clone(o),
      currentWounds: healAliveOps ? o.maxWounds : o.currentWounds,
      ready: true,
      order: 'conceal',
      aplMod: 0,
      remAp: o.apl,
      actionsUsed: [],
      escaped: false,
      hasScanMarker: false
    }));
  if (carriedOps.length === 0 && state.teams.my.operatives.length > 0) {
    carriedOps.push({
      ...clone(state.teams.my.operatives[0]),
      currentWounds: state.teams.my.operatives[0].maxWounds,
      ready: true,
      order: 'conceal',
      aplMod: 0
    });
  }
  state.teams.my.operatives = carriedOps;
  state.teams.my.cp = 2;
  state.teams.my.tpUses = {};
  if (state.teams.my.factionId === 'nemesis_claw') state.teams.my.prescience = rollD3();
  state.tp = 1;
  state.devlan.missionId = nextM.id;
  state.devlan.branchOutcome = null;
  state.devlan.nextMissionId = null;
  state.devlan.outcomePromptKey = '';
  state.devlan.m9Endless = false;
  state.turnOwner = 'my';
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  clearDevlanActiveTarget();
  saveState();

  closeDevlanDeckModal();
  openDevlanSetupModal(!healAliveOps);
  toast(`M${nextM.code}. ${nextM.name} 세팅으로 이동! (생존 아군 ${carriedOps.length}명 인계)`);
}


function evaluateDevlanMissionStatus(context = 'live') {
  if (!state || state.appMode !== 'devlan' || !state.devlan) return null;
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  const m = getDevlanMission();
  if (!m) return null;
  const allMyOps = (state.teams.my && state.teams.my.operatives) || [];
  const myOps = allMyOps.filter(o => !(typeof isExpendableOp === 'function' && isExpendableOp(o)));
  const totalAllies = myOps.length;
  if (totalAllies === 0) return null;
  const escapedIds = (dv.escapedAllyIds || []).filter(id => myOps.some(o => o.id === id));
  const escCnt = escapedIds.length;
  const aliveOnBoard = myOps.filter(o => o.currentWounds > 0 && !escapedIds.includes(o.id)).length;
  const rt = (state.teams.enemy && state.teams.enemy.operatives || []).find(o => o.isRedTerror);

  // M01: 사냥의 시작 — 전체의 1/3 이상(올림) 도주 달성 즉시 승리 / 전원 제거 시 미달이면 패배
  if (m.id === 1) {
    const needEsc = Math.ceil(totalAllies / 3);
    if (escCnt >= needEsc) {
      return { outcome: 'win', key: 'm1_win', title: `M01 승리 조건 달성!`, reason: `최소 탈출 목표(${needEsc}명) 달성! (${escCnt}/${totalAllies}명 도주 완료)` };
    }
    if (aliveOnBoard === 0) {
      return { outcome: 'lose', key: 'm1_lose', title: `M01 패배 (탈출 인원 부족)`, reason: `전장 잔여 아군이 0명이 되었습니다 (${escCnt}/${totalAllies}명 도주 · 목표 ${needEsc}명 미만)` };
    }
    return null;
  }

  // M02: 흔적을 따라 — 터널 3/3 파괴 즉시 승리 / 전멸 시 패배
  if (m.id === 2) {
    const destCnt = (dv.m2Tunnels || []).filter(t => t.destroyed).length;
    if (destCnt >= 3) {
      return { outcome: 'win', key: 'm2_win', title: `M02 승리 조건 달성!`, reason: `모든 터널(3/3)을 완전히 파괴했습니다.` };
    }
    if (aliveOnBoard === 0) {
      return { outcome: 'lose', key: 'm2_lose', title: `M02 패배 (아군 전멸)`, reason: `터널 ${destCnt}/3 파괴 상태에서 아군 전원이 무력화되었습니다.` };
    }
    return null;
  }

  // M03: 적을 알라 — 1/3 이상(올림) 도주 + 스캔 마커 보유 도주자 1명 이상 달성 즉시 승리 / 전원 제거 시 미달이면 패배
  if (m.id === 3) {
    const needEsc = Math.ceil(totalAllies / 3);
    const scannedIds = dv.m3ScannedOpIds || [];
    const escWithScan = escapedIds.filter(id => {
      const op = myOps.find(o => o.id === id);
      return scannedIds.includes(id) || !!(op && op.hasScanMarker);
    }).length;
    if (escCnt >= needEsc && escWithScan >= 1) {
      return { outcome: 'win', key: 'm3_win', title: `M03 승리 조건 달성!`, reason: `아군 ${escCnt}/${totalAllies}명 도주(목표 ${needEsc}명+) 및 스캔 마커 보유 요원 ${escWithScan}명 무사 귀환!` };
    }
    if (aliveOnBoard === 0) {
      return { outcome: 'lose', key: 'm3_lose', title: `M03 패배`, reason: `전원 제거 완료 (도주 ${escCnt}/${totalAllies}명 · 스캔 마커 도주 ${escWithScan}명 — 조건 미달)` };
    }
    return null;
  }

  // M04: 야수의 소굴 — TP 3 이상 + 소굴 3개 발견 + 아군 2개 이상 통제 달성 즉시 승리 / 전멸 시 패배
  if (m.id === 4) {
    const lairCnt = (dv.m4Lairs || []).length;
    const myCtrl = (dv.m4Lairs || []).filter(l => l.controlledBy === 'my').length;
    if (state.tp >= 3 && lairCnt >= 3 && myCtrl >= 2) {
      return { outcome: 'win', key: 'm4_win', title: `M04 승리 조건 달성! (TP ${state.tp})`, reason: `소굴(Lair) 3개를 모두 발견하고 그중 아군이 ${myCtrl}개를 통제 중입니다.` };
    }
    if (aliveOnBoard === 0) {
      return { outcome: 'lose', key: 'm4_lose_wipe', title: `M04 패배 (아군 전멸)`, reason: `아군 전원이 무력화되었습니다.` };
    }
    if (context === 'round_end' && state.tp >= 3) {
      return { outcome: 'optional_m4', key: `m4_opt_tp${state.tp}`, title: `M04 전환점 ${state.tp} 종료`, reason: `현재 소굴 ${lairCnt}/3 발견 · 아군 통제 ${myCtrl}개 (승리 조건: 3개 발견 + 2개 이상 통제). 계속 탐색하거나 작전을 종료할 수 있습니다.` };
    }
    return null;
  }

  // M05: 몰아내기 — 레드 테러 누적 재생 토큰 3+ & 지하 잠복 즉시 승리 / 전멸 시 패배
  if (m.id === 5) {
    if (rt && rt.rtUnderground && (dv.rtTotalRegen || 0) >= 3) {
      return { outcome: 'win', key: 'm5_win', title: `M05 승리 조건 달성!`, reason: `레드 테러가 누적 재생 토큰 ${dv.rtTotalRegen}개를 획득하고 지하로 잠복했습니다!` };
    }
    if (aliveOnBoard === 0) {
      return { outcome: 'lose', key: 'm5_lose', title: `M05 패배 (아군 전멸)`, reason: `아군 전원이 무력화되었습니다.` };
    }
    return null;
  }

  // M06: 사냥당하는 사냥꾼 — TP 3 이상 + 생존 아군 전원 동일 구역(1~4) 집결 + 적 대비 APL +4 이상 우위 + 레드 테러 부재 즉시 승리 / 전멸 시 패배
  if (m.id === 6) {
    if (aliveOnBoard === 0) {
      return { outcome: 'lose', key: 'm6_lose', title: `M06 패배 (아군 전멸)`, reason: `아군 전원이 무력화되었습니다.` };
    }
    if (state.tp >= 3) {
      for (const z of [1, 2, 3, 4]) {
        const res = evaluateM6ZoneVictory(z);
        if (res && res.victory) {
          return { outcome: 'win', key: 'm6_win', title: `M06 승리 조건 달성! (TP ${state.tp})`, reason: `생존 아군 전원이 구역 ${z}에 집결했고 적 대비 APL +${res.diff} 우위(레드 테러 부재)를 확보했습니다!` };
        }
      }
    }
    return null;
  }

  // M07: 처형 — 레드 테러 최대 체력 0 이하 즉시 승리 / 전멸 시 패배
  if (m.id === 7) {
    if (rt && rt.maxWounds <= 0) {
      return { outcome: 'win', key: 'm7_win', title: `M07 처형 완료! 영광스러운 캠페인 승리!`, reason: `레드 테러의 최대 체력이 0에 도달하여 완전히 토벌했습니다!` };
    }
    if (aliveOnBoard === 0) {
      return { outcome: 'lose', key: 'm7_lose', title: `M07 패배 (아군 전멸)`, reason: `아군 전원이 무력화되었습니다.` };
    }
    return null;
  }

  // M08: 하늘의 포화 — 비콘 누적 피해 35 이상 즉시 승리 / 전멸 시 패배
  if (m.id === 8) {
    if ((dv.beaconDamage || 0) >= 35) {
      return { outcome: 'win', key: 'm8_win', title: `M08 승리 조건 달성! 명예로운 캠페인 승리!`, reason: `비콘 폭격으로 레드 테러에게 누적 피해 ${dv.beaconDamage}/35를 입혔습니다!` };
    }
    if (aliveOnBoard === 0) {
      return { outcome: 'lose', key: 'm8_lose', title: `M08 패배 (아군 전멸)`, reason: `비콘 누적 피해 ${dv.beaconDamage || 0}/35 상태에서 아군 전원이 무력화되었습니다.` };
    }
    return null;
  }

  // M09: 최후의 항전 — TP 5 이상 생존 아군 1명 이상 달성 즉시 승리(무한 서바이벌 선택 가능) / 전멸 시 패배
  if (m.id === 9) {
    if (aliveOnBoard === 0) {
      if (dv.m9Endless || state.tp >= 5) {
        return { outcome: 'win', key: 'm9_endless_end', title: `M09 명예로운 최후 (TP ${state.tp})`, reason: `전환점 5 생존 목표를 달성한 뒤 TP ${state.tp}까지 끝까지 항전했습니다!` };
      }
      return { outcome: 'lose', key: 'm9_lose', title: `M09 패배 (TP 5 도달 전 전멸)`, reason: `전환점 ${state.tp}에서 아군 전원이 무력화되었습니다.` };
    }
    if (state.tp >= 5 && !dv.m9Endless) {
      return { outcome: 'win', key: 'm9_tp5_win', isM9Choice: true, title: `M09 승리 조건 달성! (TP 5 생존)`, reason: `전환점 5 시점에 아군 ${aliveOnBoard}명이 생존했습니다! 캠페인을 마무리하거나 전멸할 때까지 무한 서바이벌을 이어갈 수 있습니다.` };
    }
    return null;
  }

  return null;
}

function checkDevlanAutoOutcome(context = 'live', forceOpen = false) {
  const status = evaluateDevlanMissionStatus(context);
  if (!status) return false;
  const dv = state.devlan;
  if (!forceOpen && dv.outcomePromptKey === status.key) return false;
  dv.outcomePromptKey = status.key;
  if (status.outcome === 'win' || status.outcome === 'lose') {
    const m = getDevlanMission();
    dv.branchOutcome = status.outcome;
    dv.nextMissionId = resolveNextMissionId(m.id, status.outcome);
  }
  saveState();
  openDevlanOutcomePopup(status);
  return true;
}

function openDevlanOutcomePopup(statusOverride = null) {
  const m = getDevlanMission();
  const dv = state.devlan;
  const status = statusOverride || evaluateDevlanMissionStatus('live') || (dv.branchOutcome ? {
    outcome: dv.branchOutcome,
    title: dv.branchOutcome === 'win' ? `M${m.code} 승리!` : `M${m.code} 패배`,
    reason: dv.branchOutcome === 'win' ? m.victory : '미션 패배 조건이 기록되었습니다.'
  } : null);
  if (!status) return;

  if (status.outcome === 'optional_m4') {
    const loseNext = getDevlanMission(resolveNextMissionId(4, 'lose'));
    openChoiceModal(
      status.title,
      `${status.reason}

다음 턴(TP ${state.tp + 1})으로 계속 탐색하시겠습니까?`,
      [
        { label: `TP ${state.tp + 1} 계속 진행`, cls: 'btn-emerald', onClick: () => executeNextRound(true) },
        {
          label: `작전 종료 · 다음 미션 시작 (M${loseNext.code}: ${loseNext.name})`,
          cls: 'btn-orange',
          onClick: () => {
            dv.branchOutcome = 'lose';
            dv.nextMissionId = loseNext.id;
            saveState();
            advanceToNextDevlanMission(true);
          }
        },
        { label: '현재 화면 유지', cls: '', onClick: () => {} }
      ]
    );
    return;
  }

  const outcome = status.outcome;
  const nextId = resolveNextMissionId(m.id, outcome);
  const nextM = nextId ? getDevlanMission(nextId) : null;
  const storyObj = (typeof DEVLAN_STORIES !== 'undefined' && DEVLAN_STORIES[m.id]) || null;
  const epiTxt = storyObj ? (outcome === 'win' ? storyObj.winEpi : storyObj.loseEpi) : '';

  const lines = [status.reason];
  if (epiTxt) lines.push(`${epiTxt}`);
  if (nextM) {
    lines.push(`
${outcome === 'win' ? '승리 분기' : '패배 분기'} → 미션 ${nextM.code}: ${nextM.name}`);
  } else {
    const endBanner = outcome === 'win'
      ? (m.id === 7 ? '영광스러운 캠페인 승리!' : (m.id === 9 ? '명예로운 패배 (전환점 5 생존)' : '명예로운 캠페인 승리!'))
      : '분전 끝의 캠페인 패배';
    lines.push(`${endBanner}`);
  }

  const btns = [];
  if (status.isM9Choice) {
    btns.push({
      label: '캠페인 완료 · 허브로 돌아가기',
      cls: 'btn-emerald',
      onClick: () => {
        dv.branchOutcome = 'win';
        dv.nextMissionId = null;
        saveState();
        advanceToNextDevlanMission(true);
      }
    });
    btns.push({
      label: '전멸할 때까지 무한 서바이벌 계속',
      cls: 'btn-orange',
      onClick: () => {
        dv.m9Endless = true;
        saveState();
        toast('무한 서바이벌 모드 계속 진행! 전멸할 때까지 버티세요!');
      }
    });
  } else if (nextM) {
    btns.push({
      label: `다음 미션 시작 (M${nextM.code}: ${nextM.name})`,
      cls: outcome === 'win' ? 'btn-emerald' : 'btn-orange',
      onClick: () => {
        dv.branchOutcome = outcome;
        dv.nextMissionId = nextM.id;
        saveState();
        advanceToNextDevlanMission(true);
      }
    });
    btns.push({
      label: '현재 화면 유지',
      cls: '',
      onClick: () => toast('현재 화면을 유지합니다. 상단 배너나 덱 창에서 언제든 다음 미션으로 넘어갈 수 있습니다.')
    });
  } else {
    btns.push({
      label: '캠페인 완료 · 미션 허브로',
      cls: 'btn-emerald',
      onClick: () => {
        dv.branchOutcome = outcome;
        dv.nextMissionId = null;
        saveState();
        advanceToNextDevlanMission(true);
      }
    });
    btns.push({
      label: '현재 화면 유지',
      cls: '',
      onClick: () => {}
    });
  }

  openChoiceModal(status.title, lines.join('\n'), btns);
}

function buildDevlanBranchSectionHtml() {
  const m = getDevlanMission();
  const outcome = state.devlan.branchOutcome;
  const nextId = state.devlan.nextMissionId;
  const nextM = nextId ? getDevlanMission(nextId) : null;

  const storyObj = (typeof DEVLAN_STORIES !== 'undefined' && DEVLAN_STORIES[m.id]) || null;
  const epiTxt = storyObj ? (outcome === 'win' ? storyObj.winEpi : storyObj.loseEpi) : '';
  const epiHtml = epiTxt ? `<div class="devlan-epilogue-box ${outcome==='lose'?'lose':''}"><b>작전 에필로그:</b> ${esc(epiTxt)}</div>` : '';
  let nextGuideHtml = '';
  if (outcome) {
    if (nextM) {
      nextGuideHtml = `
        <div class="rule-alert-cyan mt-2 space-y-2">
          <div style="font-size:12px;font-weight:800;color:#fff;">
            ${outcome === 'win' ? '승리 분기 →' : '패배 분기 →'} <b>미션 ${nextM.code}: ${esc(nextM.name)}</b>
          </div>
          ${epiHtml}
          <div style="font-size:11px;color:#cbd5e1;">공식 규칙에 따라 다음 미션의 초기 배치(주사위/맵)와 덱을 새로 세팅합니다.</div>
          <button class="btn btn-sm btn-emerald w-full" onclick="advanceToNextDevlanMission(true)">다음 미션 시작</button>
        </div>`;
    } else {
      const endLabel = outcome === 'win'
        ? (m.id === 7 ? '영광스러운 캠페인 승리!' : '명예로운 캠페인 승리!')
        : (m.id === 9 ? 'TP 5 생존 · 명예로운 캠페인 패배' : '분전 끝의 캠페인 패배');
      nextGuideHtml = `
        <div class="rule-alert mt-2 space-y-2" style="border-color:var(--emerald);background:var(--emerald-bg);">
          <div style="font-size:13px;font-weight:900;color:#fff;">${endLabel}</div>
          ${epiHtml}
          <button class="btn btn-sm btn-emerald w-full" onclick="advanceToNextDevlanMission(false)">캠페인 결과 확인 &amp; 허브로</button>
        </div>`;
    }
  }

  return `
    <div class="card space-y-2" style="padding:10px;border-color:rgba(16,185,129,0.4);">
      <div class="flex items-center justify-between">
        <span class="mono" style="font-size:10px;color:var(--emerald);font-weight:800;">미션 분기 &amp; 다음 미션 진행</span>
        <span class="badge mono">M${m.code}</span>
      </div>
      <div style="font-size:11px;color:var(--muted);line-height:1.4;">
        <div>• <b>승리 조건:</b> ${esc(m.victory)}</div>
        <div class="mt-1">• <b>다음 분기:</b> 승→ ${esc(m.nextWin)} / 패→ ${esc(m.nextLose)}</div>
      </div>
      <div class="grid-2 mt-1">
        <button class="btn btn-xs ${outcome==='win'?'btn-emerald':'btn-ghost-emerald'}" onclick="setDevlanBranchOutcome('win')">미션 승리 기록</button>
        <button class="btn btn-xs ${outcome==='lose'?'btn-red':'btn-ghost-red'}" onclick="setDevlanBranchOutcome('lose')">미션 패배 기록</button>
      </div>
      ${nextGuideHtml}
    </div>`;
}

function toggleRedTerrorUnderground(id) {
  const rt = getOp(id, 'enemy');
  if (!rt) return;
  const m = getDevlanMission();
  rt.rtUnderground = !rt.rtUnderground;
  if (rt.rtUnderground) {
    rt.rtRegenTokens = (rt.rtRegenTokens || 0) + 1;
    state.devlan.rtTotalRegen = (state.devlan.rtTotalRegen || 0) + 1;
    if (m.id === 2) {
      rt.rtRetired = true;
      rt.currentWounds = rt.maxWounds;
      saveState();
      renderTracker();
      document.getElementById('tr-title').textContent = '때를 기다리다 (M02) · 영구 퇴장!';
      document.getElementById('tr-body').innerHTML = `
        <div style="font-size:13px;line-height:1.5;">
          레드 테러가 지하로 잠복(Disappear Underground)했습니다.<br>
          <b>미션 02 규칙(Biding Its Time)</b>에 따라 레드 테러는 <b>이번 전투에서 영구 퇴장</b>합니다!<br>
          <span style="color:var(--muted);font-size:11px;">(앞으로 11~13번 카드가 나오면 버리고 1장 다시 뽑으세요.)</span>
        </div>
        <button class="btn btn-emerald w-full" onclick="closeTriggerModal()">확인</button>`;
      document.getElementById('modal-trigger').classList.remove('hidden');
      return;
    }
    if (m.id === 7) {
      saveState();
      renderTracker();
      openM7WoundedBeastPopup(rt.id, '레드 테러가 지하로 잠복하며 <b>재생 토큰</b>을 획득했습니다!<br>주사위(1D6+4)를 굴려 레드 테러의 최대 체력을 영구히 깎으세요.');
      return;
    }
    rt.currentWounds = rt.maxWounds;
    if (m.id === 5 && state.devlan.rtTotalRegen >= 3) {
      toast('레드 테러 누적 재생 토큰 3개 & 지하 잠복! 미션 05 승리!');
      setTimeout(() => checkDevlanAutoOutcome('burrow'), 200);
    } else {
      toast(`지하 잠복! 재생 토큰 +1 (현재 ${rt.rtRegenTokens}개 · 풀피 회복)`);
    }
  } else {
    rt.rtRetired = false;
    const dz = Math.floor(Math.random() * m.dropZones) + 1;
    assignDevlanMapCoords(rt, m.id, dz);
    if (m.id === 5) {
      saveState();
      renderTracker();
      openM5CorneredPopup();
      return;
    }
    toast(`지상 출현 [드롭존 ${dz}번]! 이번 운용 이동력 -2"`);
  }
  saveState();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
}

function openM7WoundedBeastPopup(rtId, reasonHtml) {
  const rt = getOp(rtId, 'enemy');
  if (!rt) return;
  document.getElementById('tr-title').textContent = '부상당한 야수 (M07) · 최대 체력 감소!';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">${reasonHtml}</div>
    <div class="rule-alert text-center">
      <div style="font-size:11px;color:var(--muted);">현재 레드 테러 최대 체력</div>
      <div class="mono" style="font-size:22px;font-weight:900;color:var(--orange);">${rt.maxWounds} W</div>
    </div>
    <div id="m7-dice-area"></div>
    <div id="m7-btn-area">
      <button class="btn btn-red w-full" onclick="rollM7WoundedBeast('${rt.id}')">1D6 + 4 굴려서 최대 체력 깎기</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function rollM7WoundedBeast(rtId) {
  const rt = getOp(rtId, 'enemy');
  if (!rt) return;
  const d = rollD6();
  const total = d + 4;
  const prevMax = rt.maxWounds;
  rt.maxWounds = Math.max(0, rt.maxWounds - total);
  rt.currentWounds = rt.maxWounds;
  saveState();
  renderTracker();

  const removable = (state.devlan.discard || []).filter(c => c !== 1 && c !== 13);
  if (rt.maxWounds <= 0) setTimeout(() => checkDevlanAutoOutcome('m7_kill'), 350);
  const victoryHtml = rt.maxWounds <= 0
    ? `<div class="rule-alert-cyan text-center mt-2" style="border-color:var(--emerald);background:var(--emerald-bg);"><b style="color:var(--emerald);font-size:14px;">레드 테러 처치 완료! 영광스러운 캠페인 승리!</b></div>`
    : `
      <div class="card space-y-2 mt-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">추가 보상: 버린 카드 1장 영구 제거 (1·13번 제외)</div>
        <div id="m7-card-pick" class="flex gap-1" style="flex-wrap:wrap;">
          ${removable.length
            ? removable.map(c => `<button class="discard-chip ${c>=7?'rt':''}" onclick="removeM7CardAndClose(${c})">${c}번 제거</button>`).join('')
            : '<span style="font-size:11px;color:var(--dim);">제거할 수 있는 버린 카드가 없습니다.</span>'}
        </div>
      </div>`;

  document.getElementById('m7-dice-area').innerHTML = `
    <div class="dice-row">
      <div class="die die-crit die-anim"><span>${d}</span><span class="die-tag">1D6</span></div>
      <div class="die die-auto"><span>+4</span><span class="die-tag">기본</span></div>
      <div class="die die-hit"><span>-${total}</span><span class="die-tag">최대W</span></div>
    </div>
    <div class="text-center" style="font-size:13px;font-weight:900;color:#fff;">
      최대 체력: <span class="mono" style="color:var(--muted);">${prevMax}W</span> → <span class="mono" style="color:var(--red);">${rt.maxWounds}W</span> (새 최대치로 회복)
    </div>
    ${victoryHtml}`;
  document.getElementById('m7-btn-area').innerHTML = `<button class="btn btn-orange w-full" onclick="closeTriggerModal()">확인</button>`;
}

function removeM7CardAndClose(cardNum) {
  removeDiscardedCard(cardNum);
  closeTriggerModal();
}

function openM5CorneredPopup() {
  document.getElementById('tr-title').textContent = '궁지 (M05) · 지상 출현 2D6 체크';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">레드 테러가 지상 출현했습니다! (이번 운용 이동력 -2")<br>2D6을 굴려 그 인치 이내에 플레이어 모델이 있으면 이번 운용 <b>APL -1</b>!</div>
    <div id="m5-dice-area"></div>
    <div id="m5-btn-area">
      <button class="btn btn-orange w-full" onclick="rollM5Cornered()">2D6 거리 체크 굴리기</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function rollM5Cornered() {
  const d1 = rollD6(), d2 = rollD6();
  const sum = d1 + d2;
  document.getElementById('m5-dice-area').innerHTML = `
    <div class="dice-row">
      <div class="die die-crit die-anim"><span>${d1}</span><span class="die-tag">D6</span></div>
      <div class="die die-crit die-anim"><span>${d2}</span><span class="die-tag">D6</span></div>
    </div>
    <div class="rule-alert-cyan text-center" style="font-size:13px;font-weight:800;">
      출현 위치에서 <span class="mono" style="color:var(--orange);font-size:16px;">${sum}" 이내</span>에 아군이 있다면 레드 테러 <b>APL -1</b>!
    </div>`;
  document.getElementById('m5-btn-area').innerHTML = `<button class="btn btn-emerald w-full" onclick="closeTriggerModal()">확인</button>`;
}

function consumeRedTerrorRegen(id, endActivation = false) {
  const rt = getOp(id, 'enemy');
  if (!rt) return;
  if ((rt.rtRegenTokens || 0) > 0) {
    rt.rtRegenTokens -= 1;
    if (endActivation) {
      rt.ready = false;
      state.enemyActsLeft = Math.max(0, (state.enemyActsLeft || 1) - 1);
      if (state.enemyActsLeft === 0) { state.turnOwner = 'my'; clearDevlanActiveTarget(); }
      onDevlanActivationEnded();
      toast(`재생 토큰 소모 & 레드 테러 턴 종료! (남은 토큰 ${rt.rtRegenTokens}개 · 이제 내 차례)`);
    } else {
      toast(`재생 토큰 1개 소모 (남은 토큰 ${rt.rtRegenTokens}개)`);
    }
  } else if (rt.rtUnderground && rt.rtMode === 'lurk') {
    rt.rtMode = 'hunt';
    toast('재생 완료! 레드 테러가 사냥 모드로 전환합니다!');
  }
  saveState();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
}

function renderDevlanDeckModal() {
  const m = getDevlanMission();
  const dv = state.devlan;
  ensureDevlanStateFields(dv);
  document.getElementById('dvd-title').textContent = `M${m.code}. ${m.name} · NPO 덱`;
  const aliveTerm = state.teams.enemy.operatives.filter(o => o.isTermagant && o.currentWounds > 0).length;
  const aliveRipper = state.teams.enemy.operatives.filter(o => o.isRipper && o.currentWounds > 0).length;
  const midBtnMode = m.id === 8 ? 'm8_each_d3' : (m.id === 9 ? 'd3p2' : 'd3p1');
  const midBtnLabel = m.id === 8 ? '각 구역 D3' : (m.id === 9 ? 'D3+2 증원' : 'D3+1 증원');

  let specialHtml = buildDevlanMissionLiveControlsHtml(m, dv, { includeStratReinforce: false });
  if (m.specialDeck && m.specialDeck.type === 'sense') {
    specialHtml += `<button class="btn btn-sm btn-ghost-red w-full mt-2" onclick="drawDevlanSideCard()">전투 발생: 감지 카드 1장 덱에 추가 (남은 ${dv.sideDeck.length}장)</button>`;
  }

  const lockBanner = devlanDrawLock ? `
    <div class="draw-lock-banner">
      <div class="flex-1">
        <b>${devlanForcedBy ? `[${esc(devlanForcedBy)}] 턴 종료 → 강제 1장 드로우 완료` : '1장 드로우 완료 (연속 뽑기 잠금)'}</b>
        <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">카드 내용을 확인한 뒤 아래 [닫기] 버튼으로 수동 닫기 해주세요.</div>
      </div>
      <div class="flex gap-1 shrink-0">
        <button class="btn btn-xs btn-emerald" onclick="closeDevlanDeckModal()">닫기</button>
      </div>
    </div>` : '';

  const m4RedrawBtn = (m.id === 4 && devlanDrawLock && (dv.m4IgnoreRedrawUses || 0) > 0)
    ? `<button class="btn btn-orange w-full mt-2" onclick="useM4IgnoreRedrawCard()">M04 카드 8 효과: 이 NPO 카드 무시 후 다시 뽑기 (남음 ${dv.m4IgnoreRedrawUses})</button>`
    : '';

  const targetType = dv.activeTargetType;
  const rtOp = state.teams.enemy.operatives.find(o => o.isRedTerror && o.currentWounds > 0);
  const devlanWhyTxt = targetType === 'red_terror'
    ? (rtOp && rtOp.rtMode === 'lurk'
        ? '레드 테러 현재 잠복 모드 → 주도권 교전 금지, 시야 이탈 후 지하 잠복 & 재생 토큰 확보 최우선'
        : '레드 테러 사냥 모드 → 최단 돌격 후 근접(통째로 삼키기 치명 즉사) 우선 · 3" 내 집게 꼬리(색적)')
    : (targetType === 'term_or_ripper'
        ? '터마건트(사격형: 사선+엄폐 사격 우선) 또는 리퍼 스웜(돌격형: 1" 돌격·숨겨진 공포 은폐 활용) 선택 운용'
        : (targetType === 'termagant'
            ? '터마건트(사격형) → 유효 대상 사격(플레시보러) 최우선, 사격 후 엄폐 지형으로 이동'
            : '카드 1장을 뽑으면 앱이 운용 대상·증원 수량·지도 대략적 위치를 자동 배치하며, 실제 미니어처 배치는 구역 안에서 플레이어가 수행합니다.'));

  const devlanNpoExplainHtml = `
    <div class="npo-reason-box space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span style="font-weight:900;font-size:12px;color:#fff;">데블란 NPO 행동 이유 · 자동/수동 구분</span>
        <button class="btn btn-xs btn-orange shrink-0" style="min-height:26px;" onclick="closeDevlanDeckModal();openNpoGuideModal();">상황별 가이드 →</button>
      </div>
      <div style="font-size:11px;color:#fde68a;"><b>행동 이유:</b> ${esc(devlanWhyTxt)}</div>
    </div>`;

  document.getElementById('dvd-body').innerHTML = `
    ${lockBanner}
    <div class="devlan-card-face space-y-2">
      <div class="flex items-center justify-between">
        <span class="badge badge-soft-red mono">남은 덱: ${dv.deck.length}장</span>
        <span class="badge mono">버린 더미: ${dv.discard.length}장${dv.removed.length ? ` · 제거 ${dv.removed.length}` : ''}</span>
      </div>
      ${dv.lastCard !== null ? `
        <div class="flex items-center gap-3 mt-2">
          <div class="devlan-num-pill mono">${dv.lastCard}</div>
          <div class="flex-1">
            <div style="font-weight:900;font-size:14px;color:#fff;">${esc(dv.lastResult ? dv.lastResult.title : '')}</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:3px;line-height:1.4;">${esc(dv.lastResult ? dv.lastResult.desc : '')}</div>
            ${dv.lastSpawnNote ? `<div class="badge badge-emerald mt-2">${esc(dv.lastSpawnNote)}</div>` : ''}
          </div>
        </div>
      ` : `<div class="text-center" style="padding:14px 0;color:var(--muted);font-size:12px;">[🃏 NPO 카드 뽑기]를 눌러 NPO 운용을 결정하세요.</div>`}
      <div class="grid-2 mt-2">
        ${dv.m02RetiredRedraw && devlanDrawLock
          ? `<button class="btn btn-orange" onclick="unlockM02RetiredRedraw()">M02 퇴장 규칙: 1장 다시 뽑기</button>`
          : `<button class="btn btn-red" ${devlanDrawLock ? 'disabled' : ''} onclick="drawDevlanCard(false)">${devlanDrawLock ? '1장 뽑기 완료' : '🃏 NPO 카드 뽑기 (1장)'}</button>`
        }
        <button class="btn" onclick="reshuffleDevlanDeck(false)">덱 다시 셔플</button>
      </div>
      ${m4RedrawBtn}
    </div>

    ${renderDevlanDiceTrayHtml(dv.lastDiceRoll, true)}
    ${specialHtml}
    ${devlanNpoExplainHtml}

    <div class="card space-y-2" style="padding:10px;">
      <div class="flex items-center justify-between">
        <span class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">수동 증원 &amp; 드롭존 (터마건트 ${aliveTerm}/10 · 리퍼 ${aliveRipper}/1)</span>
        <button class="btn btn-xs btn-ghost-cyan" onclick="rollRandomDropZone()">드롭존 (1~${m.dropZones})</button>
      </div>
      <div class="grid-3">
        <button class="btn btn-xs btn-ghost-orange" ${aliveTerm>=10?'disabled':''} onclick="spawnDevlanUnitWithDice('termagant',1)">터마건트 +1</button>
        <button class="btn btn-xs btn-ghost-orange" ${aliveTerm>=10?'disabled':''} onclick="spawnDevlanUnitWithDice('termagant','${midBtnMode}')">${midBtnLabel}</button>
        <button class="btn btn-xs btn-ghost-red" ${aliveRipper>=1?'disabled':''} onclick="spawnDevlanUnitWithDice('ripper',1)">${aliveRipper>=1?'✓ 리퍼 (1/1)':'리퍼 스웜'}</button>
      </div>
    </div>

    <div class="card space-y-2" style="padding:10px;">
      <div class="flex items-center justify-between">
        <span class="mono" style="font-size:10px;color:var(--muted);font-weight:800;">버린 카드 더미 (클릭 시 영구 제거: M07/M08용)</span>
      </div>
      <div class="flex gap-1" style="flex-wrap:wrap;">
        ${dv.discard.length ? dv.discard.map(c => `<button class="discard-chip ${c>=7?'rt':''}" onclick="removeDiscardedCard(${c})">${c}</button>`).join('') : '<span style="font-size:11px;color:var(--dim);">아직 버려진 카드가 없습니다.</span>'}
      </div>
    </div>

    <div class="card space-y-2" style="padding:10px;font-size:11px;color:#cbd5e1;">
      <div class="flex items-center justify-between">
        <span style="font-weight:800;color:var(--orange);">M${m.code} 핵심 요약</span>
        <button class="btn btn-xs btn-ghost-cyan" onclick="showDeckMap=!showDeckMap;renderDevlanDeckModal();">${showDeckMap?'맵 접기':'실시간 맵 보기'}</button>
      </div>
      ${showDeckMap ? renderDevlanMapSvg(m.id, true) : ''}
      <div>• <b>전략:</b> ${esc(m.stratGambit)}</div>
      <div>• <b>행동:</b> ${esc(m.missionAction)}</div>
      <div style="color:var(--emerald);">• <b>승리:</b> ${esc(m.victory)}</div>
      <button class="btn btn-xs w-full mt-2" onclick="closeDevlanDeckModal();goToView('devlan');">다른 미션 선택 / 캠페인 분기 보기</button>
    </div>

    ${buildDevlanBranchSectionHtml()}
  `;
}

// ============================================================================
// 레드 테러 전용 전투·처치 반응 팝업 (Swallow Whole / Predator Lurk)
// ============================================================================
function openSwallowWholePopup(rtId, targetId, estRemWounds) {
  const rt = getOp(rtId, 'enemy');
  const target = getOp(targetId, 'my');
  if (!rt || !target) return;
  document.getElementById('tr-title').textContent = '통째로 삼키기!';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">
      레드 테러가 결정적 성공으로 타격했습니다!<br>
      1D6을 굴려 <b>${esc(target.name)}</b>의 남은 체력(예상 <b class="mono" style="color:var(--orange);">${estRemWounds}W</b>)보다 <b>높으면</b> 즉시 무력화 + 레드 테러 체력 회복!
    </div>
    <div id="sw-dice-area"></div>
    <div id="sw-btn-area"><button class="btn btn-red w-full" onclick="rollSwallowWhole('${rt.id}','${target.id}',${estRemWounds})">통째로 삼키기 1D6 굴리기</button></div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}
function rollSwallowWhole(rtId, targetId, estRemWounds) {
  const rt = getOp(rtId, 'enemy');
  const target = getOp(targetId, 'my');
  if (!rt || !target) return;
  const d = rollD6();
  const swallowed = d > estRemWounds;
  document.getElementById('sw-dice-area').innerHTML = `
    <div class="dice-row"><div class="die ${swallowed?'die-crit':'die-miss'} die-anim"><span>${d}</span><span class="die-tag">1D6</span></div></div>
    <div class="rule-alert text-center" style="font-size:13px;font-weight:800;${swallowed?'border-color:var(--red);background:var(--red-bg);color:#fca5a5;':''}">
      ${swallowed ? `삼켜졌습니다! (${d} > ${estRemWounds}W) ${esc(target.name)} 즉사 &amp; 레드 테러 +${d}W 회복!` : `버텨냈습니다! (${d} ≤ ${estRemWounds}W)`}
    </div>`;
  document.getElementById('sw-btn-area').innerHTML = swallowed
    ? `<button class="btn btn-red w-full" onclick="confirmSwallowWhole('${rt.id}','${target.id}',${d})">즉사 &amp; 레드 테러 +${d}W 회복 적용</button>`
    : `<button class="btn btn-emerald w-full" onclick="closeTriggerModal()">확인 (전투 계속)</button>`;
}
function confirmSwallowWhole(rtId, targetId, healAmt) {
  const rt = getOp(rtId, 'enemy');
  const target = getOp(targetId, 'my');
  if (rt) rt.currentWounds = Math.min(rt.maxWounds, rt.currentWounds + healAmt);
  if (target) { target.currentWounds = 0; target.ready = false; target.remAp = 0; }
  saveState(); closeTriggerModal(); if (combat) closeCombatModal(); renderTracker();
  toast(`${target ? target.name : '아군'} 통째로 삼켜짐! 레드 테러 +${healAmt}W 회복`);
  checkDevlanPredatorLurk(target ? target.name : '아군');
}

function checkDevlanPredatorLurk(fallenName) {
  if (state.appMode !== 'devlan') return;
  const m = getDevlanMission();
  if (m.id !== 2 && m.id !== 3) return;
  const rt = state.teams.enemy.operatives.find(o => o.isRedTerror && !o.rtUnderground && !o.rtRetired && o.rtMode === 'hunt');
  if (!rt) return;
  const ruleTitle = m.id === 2 ? '때를 기다리다 (M02)' : '변덕스러운 포식자 (M03)';
  const extraHint = m.id === 2 ? '<br><span style="color:var(--orange);">※ M02 특수: 이후 레드 테러가 지하로 잠복하면 이번 전투에서 영구 퇴장합니다!</span>' : '';
  document.getElementById('tr-title').textContent = `${ruleTitle}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;"><b>${esc(fallenName)}</b>이(가) 무력화가 되었습니다.<br>만약 <b>레드 테러</b>의 공격으로 쓰러졌다면, 레드 테러는 즉시 <b>잠복(잠복/후퇴) 모드</b>로 전환합니다!${extraHint}</div>
    <div class="grid-2">
      <button class="btn" onclick="closeTriggerModal()">터마건트/기타 처치</button>
      <button class="btn btn-orange" onclick="setRtLurkFromPredator('${rt.id}')">레드 테러 잠복 전환</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function setRtLurkFromPredator(rtId) {
  const rt = getOp(rtId, 'enemy');
  if (rt) { rt.rtMode = 'lurk'; saveState(); renderTracker(); toast('레드 테러 잠복 모드로 전환됨!'); }
  closeTriggerModal();
}

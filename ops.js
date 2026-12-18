/* ============================================================================
   KILL TEAM 3RD (KT24) v6.26 - 미션·점수·장비·NPO 가이드 모듈 (ops.js)
   2026 인가 작전 / Kill Op 점수판 / 공용 장비·섬광탄 / 맵 마커 / NPO AI 가이드
   * 선행 로드 필수: data.js, app.js *
   ============================================================================ */


function getActiveOpsPack() {
  return APPROVED_OPS_PACKS['2026'];
}

function getActiveCritOp() {
  const pack = getActiveOpsPack();
  const cid = state && state.mission && state.mission.critOpId;
  if (!cid || !pack) return null;
  return pack.critOps.find(c => c.id === cid) || null;
}

function getAllAvailableTacOps(pack = getActiveOpsPack()) {
  if (!pack) return [];
  return [...(pack.tacOps || []), ...(pack.legacyTacOps2025 || [])];
}

function buildTacOpSelectOptionsHtml(archTacOps, selectedId = '') {
  const groups = [
    { label: '── Approved Ops 2026 공식 확인 카드 ──', items: archTacOps.filter(x => x.packGroup === '2026_official') },
    { label: '── Approved Ops 2026 미검증 수동 슬롯 ──', items: archTacOps.filter(x => x.packGroup === '2026_unverified') },
    { label: '── Approved Ops 2025 개정 카드 (별도 분류) ──', items: archTacOps.filter(x => x.packGroup === '2025_revised') }
  ];
  const listed = new Set();
  let html = '';
  groups.forEach(g => {
    if (!g.items.length) return;
    html += `<optgroup label="${esc(g.label)}">`;
    g.items.forEach(x => {
      listed.add(x.id);
      html += `<option value="${x.id}" ${selectedId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`;
    });
    html += '</optgroup>';
  });
  archTacOps.filter(x => !listed.has(x.id)).forEach(x => {
    html += `<option value="${x.id}" ${selectedId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`;
  });
  return html;
}

function ensureSeqCodeState() {
  if (!state.mission) state.mission = defaultMissionState();
  if (!state.mission.seqCode || typeof state.mission.seqCode !== 'object') {
    state.mission.seqCode = defaultSequenceCodeState();
  }
  const sq = state.mission.seqCode;
  if (!sq.tpNums) sq.tpNums = defaultSequenceCodeState().tpNums;
  ['1', '2', '3', '4'].forEach(tpK => {
    if (!Array.isArray(sq.tpNums[tpK]) || sq.tpNums[tpK].length < 3) sq.tpNums[tpK] = [null, null, null];
  });
  if (!sq.collected) sq.collected = { my: [], enemy: [] };
  if (!Array.isArray(sq.collected.my)) sq.collected.my = [];
  if (!Array.isArray(sq.collected.enemy)) sq.collected.enemy = [];
  if (!sq.recordedTps) sq.recordedTps = { my: {}, enemy: {} };
  if (!sq.recordedTps.my) sq.recordedTps.my = {};
  if (!sq.recordedTps.enemy) sq.recordedTps.enemy = {};
  return sq;
}

function calcLongestConsecutiveSequence(nums) {
  const valid = (Array.isArray(nums) ? nums : [])
    .map(n => parseInt(n, 10))
    .filter(n => Number.isInteger(n) && n >= 1 && n <= 6);
  const unique = Array.from(new Set(valid)).sort((a, b) => a - b);
  if (!unique.length) return { raw: valid, unique: [], bestRun: [], length: 0, vp: 0 };
  let bestRun = [unique[0]];
  let curRun = [unique[0]];
  for (let i = 1; i < unique.length; i++) {
    if (unique[i] === unique[i - 1] + 1) {
      curRun.push(unique[i]);
    } else {
      if (curRun.length > bestRun.length) bestRun = curRun.slice();
      curRun = [unique[i]];
    }
  }
  if (curRun.length > bestRun.length) bestRun = curRun.slice();
  return { raw: valid, unique, bestRun, length: bestRun.length, vp: Math.min(6, bestRun.length) };
}

function getTeamTacOp(teamKey) {
  const pack = getActiveOpsPack();
  const t = state && state.teams && state.teams[teamKey];
  const tid = t && t.scores && t.scores.tacOpId;
  if (!tid || !pack) return null;
  return getAllAvailableTacOps(pack).find(x => x.id === tid) || null;
}

function recalcTeamMissionScores(teamKey) {
  const team = state && state.teams && state.teams[teamKey];
  if (!team) return;
  if (!team.scores) team.scores = defaultTeamScores();

  // Crit Op VP: 시퀀스 코드는 최장 연속 숫자 길이 기반 자동 산정, 일반 미션은 TP별 조건 합산 (최대 6)
  const critOp = getActiveCritOp();
  if (critOp && critOp.id === 'sequence_code_26') {
    const sq = ensureSeqCodeState();
    const seqRes = calcLongestConsecutiveSequence(sq.collected[teamKey] || []);
    team.scores.crit = Math.min(critOp.maxTotal || 6, seqRes.vp);
  } else if (critOp && state.mission && state.mission.critClaimed && state.mission.critClaimed[teamKey]) {
    const byTp = state.mission.critClaimed[teamKey];
    let sumCrit = 0;
    Object.keys(byTp).forEach(tpKey => {
      const claims = byTp[tpKey] || {};
      let tpSum = 0;
      critOp.conditions.forEach(c => {
        if (claims[c.id]) tpSum += (c.vp || 1);
      });
      sumCrit += Math.min(critOp.maxPerTp || 2, tpSum);
    });
    team.scores.crit = Math.min(critOp.maxTotal || 6, sumCrit);
  }

  // Tac Op VP: 선택된 Tac Op 조건 기록으로부터 자동 합산 (최대 6)
  const tacOp = getTeamTacOp(teamKey);
  if (tacOp && team.scores.tacProgress) {
    const prog = team.scores.tacProgress;
    let sumTac = 0;
    Object.keys(prog).forEach(tpKey => {
      const claims = prog[tpKey] || {};
      let tpSum = 0;
      tacOp.conditions.forEach(c => {
        if (claims[c.id]) tpSum += (c.vp || 1);
      });
      sumTac += Math.min(tacOp.maxPerTp || 2, tpSum);
    });
    team.scores.tac = Math.min(tacOp.maxTotal || 6, sumTac);
  }
}

function getTeamMissionActionCount(teamKey, tp = state.tp) {
  if (!state.mission || !state.mission.critActionCounts || !state.mission.critActionCounts[teamKey]) return 0;
  return state.mission.critActionCounts[teamKey][String(tp)] || 0;
}

function evaluateCritCondition(teamKey, cond, critOp, tp = state.tp) {
  if (!critOp) return { met: false, reason: '먼저 핵심 임무 미션을 선택하세요.' };
  const minTp = critOp.minTp || 2;
  if (tp < minTp) {
    return { met: false, reason: `TP ${minTp}부터 점수 획득 가능 (TP ${tp} 불가)` };
  }
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const objs = (state.board && state.board.objectives) ? state.board.objectives : [];
  const chk = cond.check || { type: 'manual' };

  const myCtrl = objs.filter(o => o.owner === teamKey).length;
  const oppCtrl = objs.filter(o => o.owner === oppKey).length;
  const mySec = objs.filter(o => o.securedBy === teamKey).length;
  const oppSec = objs.filter(o => o.securedBy === oppKey).length;
  const myTxCtrl = objs.filter(o => o.tx && o.owner === teamKey).length;
  const oppTxCtrl = objs.filter(o => o.tx && o.owner === oppKey).length;
  const orbId = state.mission ? state.mission.orbObjId : 2;
  const myNonOrb = objs.filter(o => o.id !== orbId && o.owner === teamKey).length;
  const oppNonOrb = objs.filter(o => o.id !== orbId && o.owner === oppKey).length;
  const disId = state.mission ? state.mission.disabledObjId : null;
  const myActCtrl = objs.filter(o => o.id !== disId && o.owner === teamKey).length;
  const oppActCtrl = objs.filter(o => o.id !== disId && o.owner === oppKey).length;
  const myActCnt = getTeamMissionActionCount(teamKey, tp);
  const myCarry = (state.teams[teamKey] && state.teams[teamKey].operatives || []).filter(o => o.currentWounds > 0 && o.statusTags && o.statusTags.carrying).length;
  const oppCarry = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => o.currentWounds > 0 && o.statusTags && o.statusTags.carrying).length;

  switch (chk.type) {
    case 'secured_min':
      return mySec >= (chk.min || 1)
        ? { met: true, reason: `확보 목표물 ${mySec}개 충족` }
        : { met: false, reason: `확보(Secured) 목표물 ${mySec}/${chk.min || 1}개 (먼저 목표물 확보 필요)` };
    case 'secured_more':
      return (mySec > oppSec && mySec > 0)
        ? { met: true, reason: `확보 우위 (${mySec} vs ${oppSec})` }
        : { met: false, reason: `상대보다 많이 확보 필요 (현재 ${mySec} vs ${oppSec})` };
    case 'action_min':
      return myActCnt >= (chk.min || 1)
        ? { met: true, reason: `TP ${tp} 미션 행동 ${myActCnt}회 수행 완료` }
        : { met: false, reason: `TP ${tp} 미션 행동 ${myActCnt}/${chk.min || 1}회 (미션 행동 먼저 기록)` };
    case 'tx_ctrl_min':
      return myTxCtrl >= (chk.min || 1)
        ? { met: true, reason: `송신 중 점령 ${myTxCtrl}개 충족` }
        : { met: false, reason: `송신 활성+점령 ${myTxCtrl}/${chk.min || 1}개 (송신 개시 & 점령 필요)` };
    case 'tx_ctrl_more':
      return (myTxCtrl > oppTxCtrl && myTxCtrl > 0)
        ? { met: true, reason: `송신 점령 우위 (${myTxCtrl} vs ${oppTxCtrl})` }
        : { met: false, reason: `상대보다 많은 송신 목표물 점령 필요 (${myTxCtrl} vs ${oppTxCtrl})` };
    case 'non_orb_min':
      return myNonOrb >= (chk.min || 1)
        ? { met: true, reason: `오브 없는 목표물 ${myNonOrb}개 점령` }
        : { met: false, reason: `오브 없는 목표물 1개 이상 점령 필요 (현재 ${myNonOrb}개)` };
    case 'non_orb_more':
      return (myNonOrb >= 2 || (myNonOrb > oppNonOrb && myNonOrb > 0))
        ? { met: true, reason: `오브 없는 목표물 점령 우위 (${myNonOrb} vs ${oppNonOrb})` }
        : { met: false, reason: `오브 없는 목표물 상대보다 많이(또는 2개+) 점령 필요 (${myNonOrb} vs ${oppNonOrb})` };
    case 'ctrl_min':
      return myCtrl >= (chk.min || 1)
        ? { met: true, reason: `목표물 ${myCtrl}개 점령 충족` }
        : { met: false, reason: `목표물 ${myCtrl}/${chk.min || 1}개 점령 (먼저 목표물 점령 필요)` };
    case 'ctrl_more':
      return (myCtrl >= 2 || (myCtrl > oppCtrl && myCtrl > 0))
        ? { met: true, reason: `목표물 점령 우위 (${myCtrl} vs ${oppCtrl})` }
        : { met: false, reason: `목표물 2개 이상 또는 상대보다 많이 점령 필요 (${myCtrl} vs ${oppCtrl})` };
    case 'stake_ctrl': {
      const stId = state.mission && state.mission.stakeTarget && state.mission.stakeTarget[teamKey];
      if (!stId) return { met: false, reason: '전략 단계에서 선포(Stake Claim) 목표물을 먼저 지정하세요.' };
      const stObj = objs.find(o => o.id === stId);
      return (stObj && stObj.owner === teamKey)
        ? { met: true, reason: `선포 목표물 #${stId} 점령 완료` }
        : { met: false, reason: `선포한 목표물 #${stId}을(를) 현재 점령하고 있지 않음` };
    }
    case 'ctrl_or_carry_min': {
      const myTot = myCtrl + myCarry;
      return myTot >= (chk.min || 1)
        ? { met: true, reason: `셀 점령/운반 ${myTot}개 충족` }
        : { met: false, reason: `에너지 셀 점령 또는 마커 운반 1개 이상 필요 (현재 ${myTot})` };
    }
    case 'ctrl_or_carry_more': {
      const myTot = myCtrl + myCarry;
      const oppTot = oppCtrl + oppCarry;
      return (myTot > oppTot && myTot > 0)
        ? { met: true, reason: `셀 점령/운반 우위 (${myTot} vs ${oppTot})` }
        : { met: false, reason: `상대보다 많은 셀 점령/운반 필요 (${myTot} vs ${oppTot})` };
    }
    case 'action_and_ctrl':
      return (myActCnt >= (chk.minAction || 1) && myCtrl >= (chk.minCtrl || 1))
        ? { met: true, reason: `행동 ${myActCnt}회 & 점령 ${myCtrl}개 충족` }
        : { met: false, reason: `미션 행동(${myActCnt}/${chk.minAction||1}) 및 점령(${myCtrl}/${chk.minCtrl||1}) 모두 충족 필요` };
    case 'active_ctrl_min':
      return myActCtrl >= (chk.min || 1)
        ? { met: true, reason: `활성 목표물 ${myActCtrl}개 점령` }
        : { met: false, reason: `활성(재부팅된) 목표물 ${myActCtrl}/${chk.min || 1}개 점령 필요` };
    case 'active_ctrl_more':
      return (myActCtrl > oppActCtrl && myActCtrl > 0)
        ? { met: true, reason: `활성 목표물 점령 우위 (${myActCtrl} vs ${oppActCtrl})` }
        : { met: false, reason: `상대보다 많은 활성 목표물 점령 필요 (${myActCtrl} vs ${oppActCtrl})` };
    case 'tx_or_action_min':
      return (myTxCtrl >= (chk.min || 1) || myActCnt >= (chk.min || 1))
        ? { met: true, reason: `정렬 점령 ${myTxCtrl}개 · 정렬 행동 ${myActCnt}회` }
        : { met: false, reason: `정렬된 목표물 점령 또는 정렬 행동 수행 필요` };
    case 'sacred_or_desecrate':
      return ((mySec >= 1 && myCtrl >= 1) || myActCnt >= 1)
        ? { met: true, reason: `아군 성별 유지 ${mySec}개 · 모독(Desecrate) ${myActCnt}회` }
        : { met: false, reason: `성별(Consecrated) 목표물 점령 유지 또는 모독(Desecrate) 수행 필요` };
    case 'sacred_second':
      return (mySec >= 2 || (mySec > oppSec && mySec >= 1) || (mySec >= 1 && myActCnt >= 1) || myActCnt >= 2)
        ? { met: true, reason: `성별 ${mySec}개(적 ${oppSec}) · 모독 ${myActCnt}회 충족` }
        : { met: false, reason: `성별 목표물 2개(또는 우위) 유지 · 추가 모독 달성 필요` };
    case 'key_extract_or_carry':
      return (myActCnt >= 1 || myCarry >= 1)
        ? { met: true, reason: `열쇠 추출 ${myActCnt}회 · 열쇠 운반 요원 ${myCarry}명` }
        : { met: false, reason: `적 본진에서 Extract Key 수행 또는 열쇠 마커 운반 필요` };
    case 'signal_ctrl_min': {
      const needCtrl = Math.max(2, chk.minCtrl || 2);
      if (myCtrl < 2) {
        return { met: false, reason: `목표물 1개 이하 통제 시 득점 불가 (현재 ${myCtrl}개 · ${needCtrl}개 이상 통제 필요)` };
      }
      if (myCtrl < needCtrl) {
        return { met: false, reason: `목표물 ${needCtrl}개 통제 필요 (현재 ${myCtrl}개 통제)` };
      }
      if (myActCnt < 1) {
        return { met: false, reason: `TP ${tp} 신호 조준(1AP · TP당 1회) 미션 행동 먼저 기록 필요` };
      }
      return { met: true, reason: `신호 조준 수행 & 목표물 ${myCtrl}개 통제 충족 (${needCtrl >= 3 ? '총 2 VP' : '1 VP'})` };
    }
    case 'signal_first':
      return (myActCnt >= 1 && myCtrl >= 2)
        ? { met: true, reason: `신호 조준 수행 & 목표물 ${myCtrl}개 통제 충족 (1 VP)` }
        : { met: false, reason: myCtrl < 2 ? `목표물 2개 이상 통제 필요 (1개 이하 0 VP · 현재 ${myCtrl}개)` : `TP ${tp} 신호 조준(1AP · TP당 1회) 수행 필요` };
    case 'signal_second':
      return (myActCnt >= 1 && myCtrl >= 3)
        ? { met: true, reason: `신호 조준 수행 & 목표물 3개 통제 충족 (총 2 VP)` }
        : { met: false, reason: myCtrl < 3 ? `목표물 3개 통제 필요 (현재 ${myCtrl}개)` : `TP ${tp} 신호 조준(1AP · TP당 1회) 수행 필요` };
    case 'ctrl_more_or_action':
      return ((myCtrl > oppCtrl && myCtrl > 0) || myActCnt >= (chk.minAction || 1))
        ? { met: true, reason: `점령 ${myCtrl} vs ${oppCtrl} · 코드 입력 ${myActCnt}회` }
        : { met: false, reason: `상대보다 많은 목표물 점령 또는 Input Code 수행 필요` };
    case 'ctrl_or_action_min':
      return (myCtrl >= (chk.min || 1) || myActCnt >= (chk.min || 1))
        ? { met: true, reason: `목표물 점령 ${myCtrl}개 · 코드 등록 ${myActCnt}회` }
        : { met: false, reason: `목표물 1개 이상 점령 또는 시퀀스 코드 등록 필요` };
    default:
      return { met: true, reason: '조건 확인 후 체크 가능' };
  }
}

function getWeaponLimit(wrStr) {
  const s = String(wrStr || '').toLowerCase();
  const lm = s.match(/(?:한도|limited)\s*(\d+)/);
  if (lm) return parseInt(lm[1], 10);
  if (s.includes('은폐 초탄') || s.includes('concealed position')) return 1;
  return 0;
}

function getWeaponRemUses(op, prof) {
  const limit = getWeaponLimit(prof && prof.wr);
  if (!limit) return null;
  const used = (op && op.limitedUsed && op.limitedUsed[prof.name]) || 0;
  return { limit, used, rem: Math.max(0, limit - used) };
}

function calcKillOpGrade(enemyTeamOrOps) {
  const isTeamObj = enemyTeamOrOps && !Array.isArray(enemyTeamOrOps) && Array.isArray(enemyTeamOrOps.operatives);
  const ops = isTeamObj ? enemyTeamOrOps.operatives : (Array.isArray(enemyTeamOrOps) ? enemyTeamOrOps : []);
  const eligible = ops.filter(o => !isExpendableOp(o));
  const lockedTotal = isTeamObj && typeof enemyTeamOrOps.startingCount === 'number' && enemyTeamOrOps.startingCount > 0
    ? enemyTeamOrOps.startingCount
    : 0;
  const total = lockedTotal || eligible.length;
  if (total === 0) return { total: 0, dead: 0, grade: 0, nextNeed: null, isLocked: false };
  const alive = eligible.filter(o => o.currentWounds > 0).length;
  const deadInList = eligible.filter(o => o.currentWounds <= 0).length;
  const dead = Math.min(total, Math.max(deadInList, Math.max(0, total - alive)));
  const clamped = Math.max(5, Math.min(14, total));
  const table = KT24_KILL_THRESHOLDS[clamped];
  let grade = 0;
  for (let i = 0; i < table.length; i++) {
    if (dead >= table[i]) grade = i + 1;
  }
  if (dead >= total && total < 5) grade = 5;
  const nextNeed = grade < 5 ? table[grade] : null;
  return { total, dead, grade, nextNeed, isLocked: lockedTotal > 0 };
}

function getTeamScoreBreakdown(teamKey) {
  const team = state.teams[teamKey];
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const oppTeam = state.teams[oppKey];
  if (!team) return { crit:0, tac:0, kill:0, killGrade:0, killAdv:0, deadCount:0, enemyTotal:0, nextKillNeed:null, primary:'', primaryLocked:false, primaryRevealed:false, primaryBonus:0, primaryPotentialBonus:0, manualOffset:0, total:0 };

  if (!team.scores) team.scores = defaultTeamScores();
  recalcTeamMissionScores(teamKey);
  const crit = Math.max(0, Math.min(6, team.scores.crit || 0));
  const tac = Math.max(0, Math.min(6, team.scores.tac || 0));

  const myKill = calcKillOpGrade(oppTeam);
  const oppKill = calcKillOpGrade(team);
  const killAdv = (myKill.grade > oppKill.grade && myKill.dead > 0) ? 1 : 0;
  const kill = Math.min(6, myKill.grade + killAdv);

  const primary = team.scores.primary || '';
  const primaryLocked = !!team.scores.primaryLocked;
  const primaryRevealed = !!team.scores.primaryRevealed;
  let primaryPotentialBonus = 0;
  if (primary === 'crit') primaryPotentialBonus = Math.ceil(crit / 2);
  else if (primary === 'tac') primaryPotentialBonus = Math.ceil(tac / 2);
  else if (primary === 'kill') primaryPotentialBonus = Math.ceil(kill / 2);

  // 비공개 잠금 중에는 공개(Reveal) 시점까지 보너스를 공개 총점에 합산하지 않음
  const primaryBonus = (primary && primaryRevealed) ? primaryPotentialBonus : 0;

  const manualOffset = team.scores.manualOffset || 0;
  const total = Math.max(0, crit + tac + kill + primaryBonus + manualOffset);
  return {
    crit, tac, kill,
    killGrade: myKill.grade,
    killAdv,
    deadCount: myKill.dead,
    enemyTotal: myKill.total,
    nextKillNeed: myKill.nextNeed,
    primary, primaryLocked, primaryRevealed, primaryBonus, primaryPotentialBonus, manualOffset, total
  };
}

function syncTeamVpTotals() {
  ['my', 'enemy'].forEach(k => {
    if (state.teams[k]) {
      state.teams[k].vp = getTeamScoreBreakdown(k).total;
    }
  });
}

// ============================================================================
// 13-C. Approved Ops (2024/2026) 미션 · Tac Op · Primary Op · 점수판 · 장비 · 맵 마커
// ============================================================================
let tokenHubState = { tab: 'mission', equipTeam: 'my', opsTeam: 'my', showManualOffset: false };

function renderOpModalColorPalette() {
  const cur = document.getElementById('op-marker-color').value || '';
  const el = document.getElementById('op-color-palette');
  if (!el) return;
  el.innerHTML = MODEL_COLOR_PALETTE.map(c => `
    <button type="button" class="color-swatch ${cur===c.hex?'selected':''}" style="${c.hex?`background:${c.hex};`:''}" title="${c.name}" onclick="pickOpModalColor('${c.hex}')">${c.hex?'':'✕'}</button>
  `).join('');
}

function pickOpModalColor(hex) {
  document.getElementById('op-marker-color').value = hex;
  renderOpModalColorPalette();
}

function openTokenHub(tab = 'mission') {
  tokenHubState.tab = tab;
  tokenHubState.equipTeam = state.activeTeam || 'my';
  tokenHubState.opsTeam = state.activeTeam || 'my';
  document.getElementById('modal-token-hub').classList.remove('hidden');
  renderTokenHub();
}

function closeTokenHub() {
  document.getElementById('modal-token-hub').classList.add('hidden');
}

function switchTokenHubTab(tab) {
  tokenHubState.tab = tab;
  renderTokenHub();
}

function setMissionPack() {
  if (state && state.mission) state.mission.pack = '2026';
  saveState();
  renderTokenHub();
}

function selectCritOp(critId) {
  const pack = getActiveOpsPack();
  const found = pack.critOps.find(c => c.id === critId);
  if (!found) return;
  if (state.mission.critOpId === critId) return;
  pushUndo(`핵심 임무 선택 (${found.name})`);
  state.mission.critOpId = critId;
  state.mission.critClaimed = { my: {}, enemy: {} };
  state.mission.critActionCounts = { my: {}, enemy: {} };
  state.mission.stakeTarget = { my: null, enemy: null };
  state.mission.orbObjId = 2;
  state.mission.disabledObjId = null;
  state.mission.seqCode = defaultSequenceCodeState();
  if (!state.board) state.board = defaultBoardState();
  state.board.objectives = Array.from({ length: found.objectiveCount || 3 }, (_, i) => ({
    id: i + 1, label: `목표물 ${i + 1}`, owner: 'none', securedBy: 'none', tx: false
  }));
  ['my', 'enemy'].forEach(k => { if (state.teams[k] && state.teams[k].scores) state.teams[k].scores.crit = 0; });
  syncTeamVpTotals();
  addBattleLog(`미션 확정 [${pack.short}]: ${found.name}`);
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`핵심 임무 미션 선택: ${found.name}`);
}

function setObjectiveSecured(objId, who) {
  if (!state.board) state.board = defaultBoardState();
  const obj = state.board.objectives.find(o => o.id === objId);
  if (!obj) return;
  obj.securedBy = (obj.securedBy === who) ? 'none' : who;
  if (obj.securedBy !== 'none') obj.owner = obj.securedBy;
  saveState();
  renderTokenHub();
}

function toggleObjectiveTx(objId) {
  if (!state.board) state.board = defaultBoardState();
  const obj = state.board.objectives.find(o => o.id === objId);
  if (!obj) return;
  obj.tx = !obj.tx;
  saveState();
  renderTokenHub();
}

function setOrbObjective(objId) {
  state.mission.orbObjId = objId;
  saveState();
  renderTokenHub();
  toast(`오브(Orb) 위치 → 목표물 #${objId}`);
}

function setDisabledObjective(objId) {
  state.mission.disabledObjId = (state.mission.disabledObjId === objId) ? null : objId;
  saveState();
  renderTokenHub();
}

function setStakeClaimTarget(teamKey, objId) {
  if (!state.mission.stakeTarget) state.mission.stakeTarget = { my: null, enemy: null };
  state.mission.stakeTarget[teamKey] = (state.mission.stakeTarget[teamKey] === objId) ? null : objId;
  saveState();
  renderTokenHub();
}

function adjustMissionActionCount(teamKey, delta) {
  const tpKey = String(state.tp);
  const critOp = getActiveCritOp();
  const maxAct = (critOp && critOp.missionAction && critOp.missionAction.maxPerTp) ? critOp.missionAction.maxPerTp : 6;
  if (!state.mission.critActionCounts[teamKey]) state.mission.critActionCounts[teamKey] = {};
  const cur = state.mission.critActionCounts[teamKey][tpKey] || 0;
  if (delta > 0 && cur >= maxAct) {
    toastWarn(`이 미션 행동은 TP당 최대 ${maxAct}회까지만 수행할 수 있습니다.`);
    return;
  }
  const next = Math.max(0, Math.min(maxAct, cur + delta));
  state.mission.critActionCounts[teamKey][tpKey] = next;
  saveState();
  renderTokenHub();
}

function setSeqObjNumber(objIdx, rawVal) {
  const sq = ensureSeqCodeState();
  const tpKey = String(Math.max(1, Math.min(4, state.tp || 1)));
  const v = rawVal === '' ? null : parseInt(rawVal, 10);
  sq.tpNums[tpKey][objIdx] = (Number.isInteger(v) && v >= 1 && v <= 6) ? v : null;
  saveState();
  renderTokenHub();
}

function randomizeSeqTpNumbers() {
  const sq = ensureSeqCodeState();
  const tpKey = String(Math.max(1, Math.min(4, state.tp || 1)));
  const pool = [1, 2, 3, 4, 5, 6];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
  }
  sq.tpNums[tpKey] = [pool[0], pool[1], pool[2]];
  saveState();
  renderTokenHub();
  toast(`TP ${tpKey} 목표물 숫자 배정: #1→[${pool[0]}] · #2→[${pool[1]}] · #3→[${pool[2]}]`);
}

function recordControlledSeqNumbers(teamKey) {
  const sq = ensureSeqCodeState();
  const tpKey = String(Math.max(1, Math.min(4, state.tp || 1)));
  const objs = (state.board && state.board.objectives) ? state.board.objectives : [];
  const nums = sq.tpNums[tpKey] || [null, null, null];
  const gained = [];
  objs.forEach((o, idx) => {
    if (o.owner === teamKey && nums[idx] >= 1 && nums[idx] <= 6) {
      gained.push(nums[idx]);
    }
  });
  if (!gained.length) {
    toastWarn('현재 통제 중인 목표물에 배정된 숫자(1~6)가 없습니다. 먼저 목표물 숫자와 점령자를 지정하세요.');
    return;
  }
  pushUndo(`${teamKey === 'my' ? '내 팀' : '상대'} 시퀀스 숫자 기록`);
  sq.collected[teamKey] = [...(sq.collected[teamKey] || []), ...gained];
  sq.recordedTps[teamKey][tpKey] = gained.slice();
  recalcTeamMissionScores(teamKey);
  syncTeamVpTotals();
  const res = calcLongestConsecutiveSequence(sq.collected[teamKey]);
  addBattleLog(`[${teamKey === 'my' ? '내 팀' : '상대'}] 시퀀스 코드 TP ${tpKey} 기록: [${gained.join(', ')}] → 최장 연속 ${res.length} (${res.vp} VP)`);
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`숫자 [${gained.join(', ')}] 기록 완료! 현재 최장 연속: ${res.bestRun.join('-')} (${res.vp} VP)`);
}

function toggleSeqCollectedNum(teamKey, num) {
  const sq = ensureSeqCodeState();
  const arr = sq.collected[teamKey] || [];
  const has = arr.includes(num);
  pushUndo(`${teamKey === 'my' ? '내 팀' : '상대'} 시퀀스 숫자 ${num} ${has ? '제거' : '추가'}`);
  if (has) {
    sq.collected[teamKey] = arr.filter(x => x !== num);
  } else {
    sq.collected[teamKey] = [...arr, num];
  }
  recalcTeamMissionScores(teamKey);
  syncTeamVpTotals();
  saveState();
  renderTokenHub();
  renderTracker();
}

function resetSeqCollected(teamKey) {
  const sq = ensureSeqCodeState();
  sq.collected[teamKey] = [];
  sq.recordedTps[teamKey] = {};
  recalcTeamMissionScores(teamKey);
  syncTeamVpTotals();
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`${teamKey === 'my' ? '내 팀' : '상대'} 시퀀스 기록을 초기화했습니다.`);
}

function toggleCritConditionClaim(teamKey, condId) {
  const critOp = getActiveCritOp();
  if (!critOp) { toastWarn('먼저 핵심 임무 미션을 선택해 주세요.'); return; }
  const cond = critOp.conditions.find(c => c.id === condId);
  if (!cond) return;

  const tpKey = String(state.tp);
  if (!state.mission.critClaimed[teamKey]) state.mission.critClaimed[teamKey] = {};
  if (!state.mission.critClaimed[teamKey][tpKey]) state.mission.critClaimed[teamKey][tpKey] = {};
  const claims = state.mission.critClaimed[teamKey][tpKey];

  if (claims[condId]) {
    delete claims[condId];
    recalcTeamMissionScores(teamKey);
    syncTeamVpTotals();
    saveState();
    renderTokenHub();
    renderTracker();
    toast(`TP ${state.tp} 핵심 임무 점수 체크 해제`);
    return;
  }

  // 조건 충족 여부 엄격 판정! 미충족 시 VP 지급 차단
  const ev = evaluateCritCondition(teamKey, cond, critOp, state.tp);
  if (!ev.met) {
    toastWarn(`VP 지급 불가: ${ev.reason}`);
    return;
  }

  const prevTotal = getTeamScoreBreakdown(teamKey).crit;
  if (prevTotal >= (critOp.maxTotal || 6)) {
    toastWarn(`핵심 임무 최대 점수(${critOp.maxTotal || 6} VP)에 이미 도달했습니다.`);
    return;
  }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} Crit Op +${cond.vp} VP`);
  claims[condId] = true;
  recalcTeamMissionScores(teamKey);
  syncTeamVpTotals();
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] Crit Op +${cond.vp} VP (${cond.label})`);
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`조건 충족! ${teamKey==='my'?'내 팀':'상대'} Crit Op +${cond.vp} VP 지급`);
}

// Tac Op 선택 · 공개 · 추적 · 자동 점수 계산
function selectTacArchetype(teamKey, archId) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (!t.scores) t.scores = defaultTeamScores();
  t.scores.tacArchetype = archId;
  const pack = getActiveOpsPack();
  const curTac = getAllAvailableTacOps(pack).find(x => x.id === t.scores.tacOpId);
  if (curTac && curTac.archetype !== archId) {
    t.scores.tacOpId = '';
    t.scores.tacProgress = {};
    t.scores.tac = 0;
  }
  syncTeamVpTotals();
  saveState();
  renderTokenHub();
}

function selectTacOp(teamKey, tacId) {
  const t = state.teams[teamKey];
  const pack = getActiveOpsPack();
  const found = getAllAvailableTacOps(pack).find(x => x.id === tacId);
  if (!t || !found) return;
  if (!t.scores) t.scores = defaultTeamScores();
  t.scores.tacArchetype = found.archetype;
  t.scores.tacOpId = found.id;
  t.scores.tacProgress = {};
  t.scores.tacRevealed = false;
  t.scores.tac = 0;
  syncTeamVpTotals();
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`🃏 ${teamKey==='my'?'내 킬팀':'상대 팀'} 전술 임무 선택 완료 (비공개 유지 중)`);
}

function toggleTacRevealed(teamKey) {
  const t = state.teams[teamKey];
  if (!t || !t.scores || !t.scores.tacOpId) return;
  t.scores.tacRevealed = !t.scores.tacRevealed;
  const tac = getTeamTacOp(teamKey);
  if (t.scores.tacRevealed && tac) addBattleLog(`🃏 [${teamKey==='my'?'내 팀':'상대'}] 전술 임무 공개: ${tac.name}`);
  saveState();
  renderTokenHub();
  toast(t.scores.tacRevealed ? '전술 임무 공개 처리됨' : '전술 임무 비공개로 전환됨');
}

function adjustTacTrack(teamKey, field, delta) {
  const t = state.teams[teamKey];
  if (!t || !t.scores) return;
  if (!t.scores.tacTrack) t.scores.tacTrack = { kills: 0, objectives: 0, positions: 0, actions: 0, note: '' };
  t.scores.tacTrack[field] = Math.max(0, Math.min(20, (t.scores.tacTrack[field] || 0) + delta));
  saveState();
  renderTokenHub();
}

function updateTacTrackNote(teamKey, val) {
  const t = state.teams[teamKey];
  if (!t || !t.scores) return;
  if (!t.scores.tacTrack) t.scores.tacTrack = { kills: 0, objectives: 0, positions: 0, actions: 0, note: '' };
  t.scores.tacTrack.note = val;
  saveState();
}

function saveCustom2026TacOpMeta(teamKey, field, val) {
  const t = state.teams[teamKey];
  if (!t || !t.scores || !t.scores.tacOpId) return;
  if (!t.scores.customTacMeta) t.scores.customTacMeta = {};
  if (!t.scores.customTacMeta[t.scores.tacOpId]) t.scores.customTacMeta[t.scores.tacOpId] = {};
  t.scores.customTacMeta[t.scores.tacOpId][field] = val;
  saveState();
}

function toggleTacConditionClaim(teamKey, condId) {
  const t = state.teams[teamKey];
  const tac = getTeamTacOp(teamKey);
  if (!t || !tac) { toastWarn('먼저 전술 임무를 선택하세요.'); return; }
  const tacMinTp = tac.minTp || 2;
  if (state.tp < tacMinTp) {
    toastWarn(`[${tac.name}] 전술 임무는 TP ${tacMinTp}~4 종료 시 점수를 획득합니다. (TP ${state.tp} 불가)`);
    return;
  }
  const tpKey = String(state.tp);
  if (!t.scores.tacProgress) t.scores.tacProgress = {};
  if (!t.scores.tacProgress[tpKey]) t.scores.tacProgress[tpKey] = {};
  const claims = t.scores.tacProgress[tpKey];

  if (claims[condId]) {
    delete claims[condId];
    recalcTeamMissionScores(teamKey);
    syncTeamVpTotals();
    saveState();
    renderTokenHub();
    renderTracker();
    toast(`TP ${state.tp} 전술 임무 달성 체크 해제`);
    return;
  }

  const prevTac = getTeamScoreBreakdown(teamKey).tac;
  if (prevTac >= (tac.maxTotal || 6)) {
    toastWarn(`전술 임무 최대 점수(${tac.maxTotal || 6} VP)에 이미 도달했습니다.`);
    return;
  }

  const cond = tac.conditions.find(c => c.id === condId);
  const sBreakLive = getTeamScoreBreakdown(teamKey);
  const curObjCtrl = ((state.board && state.board.objectives) || []).filter(o => o.owner === teamKey).length;
  if (cond && cond.minKills && sBreakLive.deadCount < cond.minKills) {
    toastWarn(`전술 임무 조건 미충족: 적 처치 ${sBreakLive.deadCount}/${cond.minKills}명 (먼저 적을 처치하세요)`);
    return;
  }
  if (cond && cond.minObj && curObjCtrl < cond.minObj) {
    toastWarn(`전술 임무 조건 미충족: 목표물 점령 ${curObjCtrl}/${cond.minObj}개 (먼저 목표물을 점령하세요)`);
    return;
  }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} 전술 임무 달성`);
  claims[condId] = true;
  if (!t.scores.tacRevealed) t.scores.tacRevealed = true;
  recalcTeamMissionScores(teamKey);
  syncTeamVpTotals();
  addBattleLog(`🃏 [${teamKey==='my'?'내 팀':'상대'}] Tac Op +${cond ? cond.vp : 1} VP (${tac.name})`);
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`🃏 전술 임무 달성! +${cond ? cond.vp : 1} VP 자동 반영 (총 ${t.scores.tac}/6 VP)`);
}

// Primary Op: 선택 → 비공개 잠금 → TP 4 최종 공개 정산
function selectTeamPrimaryOp(teamKey, opType) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (!t.scores) t.scores = defaultTeamScores();
  if (t.scores.primaryLocked) {
    toastWarn('주요 작전가 이미 잠겨 있어 임의로 변경할 수 없습니다!');
    return;
  }
  t.scores.primary = opType;
  saveState();
  renderTokenHub();
}

function lockTeamPrimaryOp(teamKey) {
  const t = state.teams[teamKey];
  if (!t || !t.scores || !t.scores.primary) {
    toastWarn('먼저 Crit / Tac / Kill 중 하나를 선택해 주세요.');
    return;
  }
  const doLock = () => {
    t.scores.primaryLocked = true;
    t.scores.primaryRevealed = false;
    syncTeamVpTotals();
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 주요 작전 비공개 선택 잠금 완료`);
    saveState();
    renderTokenHub();
    renderTracker();
    toast(`${teamKey==='my'?'내 킬팀':'상대 팀'} 주요 작전 비공개 잠금 완료! (게임 종료 시 공개)`);
  };
  if (state.tp > 1) {
    openConfirm('주요 작전 늦은 잠금 확인', '공식 룰상 주요 작전는 TP 1 시작 전에 비공개로 선택·잠금합니다. 지금 잠글까요?', doLock);
  } else {
    doLock();
  }
}

function revealTeamPrimaryOp(teamKey) {
  const t = state.teams[teamKey];
  if (!t || !t.scores || !t.scores.primaryLocked) return;
  const doReveal = () => {
    t.scores.primaryRevealed = true;
    syncTeamVpTotals();
    const s = getTeamScoreBreakdown(teamKey);
    const nm = { crit:'Crit Op', tac:'Tac Op', kill:'Kill Op' }[s.primary] || s.primary;
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 주요 작전 공개: ${nm} (+${s.primaryBonus} VP)`);
    saveState();
    renderTokenHub();
    renderTracker();
    toast(`주요 작전 공개: ${nm} (+${s.primaryBonus} VP 가산!)`);
  };
  if (state.tp < 4) {
    openConfirm('조기 공개 확인', `현재 TP ${state.tp}입니다. 공식 룰상 주요 작전는 TP 4 종료 후 최종 정산 시 공개합니다. 지금 공개할까요?`, doReveal);
  } else {
    doReveal();
  }
}

function unlockTeamPrimaryOp(teamKey) {
  openConfirm('주요 작전 잠금 해제 (오류 정정용)', '게임 규칙상 확정된 주요 작전는 변경할 수 없습니다. 입력 실수 정정 목적으로만 잠금을 해제할까요?', () => {
    const t = state.teams[teamKey];
    if (!t || !t.scores) return;
    t.scores.primaryLocked = false;
    t.scores.primaryRevealed = false;
    syncTeamVpTotals();
    saveState();
    renderTokenHub();
    renderTracker();
    toast('주요 작전 잠금이 해제되었습니다.');
  });
}

function adjustTeamManualOffset(teamKey, delta) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (!t.scores) t.scores = defaultTeamScores();
  t.scores.manualOffset = Math.max(-6, Math.min(12, (t.scores.manualOffset || 0) + delta));
  syncTeamVpTotals();
  saveState();
  renderTokenHub();
  renderTracker();
}

function adjustTeamStartingCount(teamKey, delta) {
  const t = state.teams[teamKey];
  if (!t) return;
  const cur = (typeof t.startingCount === 'number' && t.startingCount > 0) ? t.startingCount : countKillOpEligible(t.operatives);
  t.startingCount = Math.max(1, Math.min(20, cur + delta));
  syncTeamVpTotals();
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`${t.label} 처치 임무 기준 인원: ${t.startingCount}명 고정`);
}

function adjustEquipCount(teamKey, eqId, delta) {
  const t = state.teams[teamKey];
  if (!t || !Array.isArray(t.equip)) return;
  const item = t.equip.find(e => e.id === eqId);
  if (!item) return;
  const prev = item.count;
  item.count = Math.max(0, Math.min(9, item.count + delta));
  if (delta < 0 && prev > 0 && item.isSmoke) {
    if (!state.board) state.board = defaultBoardState();
    const num = state.board.smokes.length + 1;
    state.board.smokes.push({
      id: uid('smk'),
      label: `연막 구역 #${num} (${teamKey === 'my' ? '내 팀' : '상대'})`,
      tpPlaced: state.tp,
      owner: teamKey
    });
    toast(`연막탄 사용! [마커]에 연막 구역 #${num} (TP ${state.tp}) 자동 등록`);
  } else if (delta < 0 && prev > 0 && (item.isStun || item.id === 'stun')) {
    saveState();
    renderTokenHub();
    renderTracker();
    openStunGrenadeModal(teamKey);
    return;
  } else if (delta < 0 && prev > 0) {
    toast(`${item.name} 사용 (잔여 ${item.count}/${item.max})`);
  }
  saveState();
  renderTokenHub();
  renderTracker();
}


// 2026년 12월 2일 공식 Balance Dataslate: 섬광탄(Stun Grenade) 유효 대상 2+ / 그 외 3+
let stunGrenadeCtx = { throwerTeam: 'my', oppTeam: 'enemy', targetId: '', isValidTarget: true };

function openStunGrenadeModal(throwerTeam = 'my', opts = {}) {
  const oppTeam = throwerTeam === 'my' ? 'enemy' : 'my';
  const isTargetable = (o) => (typeof isOnBoardTargetable === 'function' ? isOnBoardTargetable(o, oppTeam) : (o.currentWounds > 0));
  const aliveOpp = (state.teams[oppTeam] && state.teams[oppTeam].operatives || []).filter(isTargetable);
  stunGrenadeCtx = {
    throwerTeam,
    oppTeam,
    targetId: aliveOpp.length ? aliveOpp[0].id : '',
    isValidTarget: true,
    fromStarshell: !!(opts && opts.fromStarshell),
    fromPsykOut: !!(opts && opts.fromPsykOut)
  };
  renderStunGrenadeModal();
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function renderStunGrenadeModal() {
  const { oppTeam, targetId, isValidTarget } = stunGrenadeCtx;
  const isTargetable = (o) => (typeof isOnBoardTargetable === 'function' ? isOnBoardTargetable(o, oppTeam) : (o.currentWounds > 0));
  const aliveOpp = (state.teams[oppTeam] && state.teams[oppTeam].operatives || []).filter(isTargetable);
  const offBoardTxt = typeof getOffBoardTargetSummary === 'function' ? getOffBoardTargetSummary(oppTeam).text : '';
  const need = isValidTarget ? 2 : 3;
  document.getElementById('tr-title').textContent = '섬광탄 (26.12 패치)';
  document.getElementById('tr-body').innerHTML = `
    <div class="rule-alert-cyan" style="font-size:11.5px;line-height:1.45;">
      <b>2026년 12월 공식 밸런스 패치 반영:</b><br>
      • 투척자의 <b>유효 대상(유효 대상)</b>: <b>2+</b> 시 혼미(APL -1)<br>
      • 유효 대상이 아닌 대상(1" 반경 스플래시 등): <b>3+</b> 시 혼미(APL -1)
    </div>
    <div class="space-y-2">
      <div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:3px;">대상 적 모델</div>
        <select onchange="stunGrenadeCtx.targetId=this.value;" style="min-height:36px;font-size:12px;">
          ${aliveOpp.length ? aliveOpp.map(o => `<option value="${o.id}" ${o.id===targetId?'selected':''}>${esc(o.name)} (${o.currentWounds}/${o.maxWounds}W)</option>`).join('') : `<option value="">${offBoardTxt ? `지상 대상 없음 (${esc(offBoardTxt)})` : '생존 적 모델 없음'}</option>`}
        </select>
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-sm ${isValidTarget?'btn-emerald':''}" onclick="stunGrenadeCtx.isValidTarget=true;renderStunGrenadeModal();">유효 대상 (2+)</button>
        <button type="button" class="btn btn-sm ${!isValidTarget?'btn-orange':''}" onclick="stunGrenadeCtx.isValidTarget=false;renderStunGrenadeModal();">비유효 대상 (3+)</button>
      </div>
    </div>
    <div id="stun-dice-area"></div>
    <div id="stun-btn-area" class="grid-2">
      <button class="btn" onclick="closeTriggerModal()">닫기</button>
      <button class="btn btn-orange" ${!aliveOpp.length?'disabled':''} onclick="rollStunGrenadeTest(${need})">1D6 스턴 판정 (${need}+)</button>
    </div>`;
}

function rollStunGrenadeTest(need) {
  const { oppTeam, targetId } = stunGrenadeCtx;
  const target = targetId ? getOp(targetId, oppTeam) : null;
  const d = rollD6();
  const ok = d >= need;
  const throwerTeamObj = state.teams[stunGrenadeCtx.throwerTeam];
  let extraNote = '';
  if (ok && target) {
    ensureOpStatusFields(target);
    target.statusTags.stunned = true;
    target.remAp = Math.min(getMaxAp(target), getRemAp(target));
    addBattleLog(`섬광탄(${need}+) 1D6=${d} 성공! [${target.name}] 혼미(APL -1) 부여`);
    if (stunGrenadeCtx.fromStarshell && typeof canUseTeamEquip === 'function' && canUseTeamEquip(throwerTeamObj, 'sp_e3')) {
      recordTeamEquipUse(stunGrenadeCtx.throwerTeam, 'sp_e3', `[${target.name}] APL 감소 성공 → 전투 종료까지 소진`);
      extraNote += ' · 스타쉘 성공 소진';
    }
    saveState();
    renderTracker();
  } else {
    addBattleLog(`섬광탄(${need}+) 1D6=${d} 실패 (${target ? target.name : '대상'})`);
    saveState();
  }
  if (target && d >= 3 && typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(throwerTeamObj, 'ci_e3')) {
    const isPsyk = typeof isPsykerOp === 'function' && isPsykerOp(target);
    const psykDmg = isPsyk ? d : Math.ceil(d / 2);
    extraNote += ` · 사이크-아웃 ${psykDmg} 피해${isPsyk ? '(사이커 특효)' : ''}`;
    addBattleLog(`사이크-아웃 수류탄(1D6=${d}): [${target.name}]에게 ${psykDmg} 피해${isPsyk ? ' (사이커)' : ''}`);
    target.currentWounds = Math.max(0, target.currentWounds - psykDmg);
    saveState();
    renderTracker();
  }
  document.getElementById('stun-dice-area').innerHTML = `
    <div class="dice-row"><div class="die ${ok?'die-crit':'die-miss'} die-anim"><span>${d}</span><span class="die-tag">${need}+ 판정</span></div></div>
    <div class="rule-alert text-center" style="font-size:12.5px;font-weight:800;${ok?'border-color:var(--emerald);background:var(--emerald-bg);color:#a7f3d0;':''}">
      ${ok ? `스턴 성공! [${esc(target?target.name:'대상')}]에게 혼미(APL -1) 자동 적용됨${esc(extraNote)}` : `스턴 저항 (${d} < ${need}) — 혼미 미적용`}
    </div>`;
  document.getElementById('stun-btn-area').innerHTML = `
    <button class="btn btn-cyan" onclick="renderStunGrenadeModal()">다른 대상 추가 판정</button>
    <button class="btn btn-emerald" onclick="closeTriggerModal()">확인</button>`;
}

function addCustomEquipment() {
  const nameEl = document.getElementById('th-new-eq-name');
  const cntEl = document.getElementById('th-new-eq-cnt');
  const name = nameEl ? nameEl.value.trim() : '';
  if (!name) { toast('장비 이름을 입력해 주세요.'); return; }
  const cnt = Math.max(1, Math.min(9, parseInt(cntEl ? cntEl.value : '1', 10) || 1));
  const t = state.teams[tokenHubState.equipTeam];
  if (!t) return;
  if (!Array.isArray(t.equip)) t.equip = defaultTeamEquip();
  t.equip.push({ id: uid('eq'), name, icon: '', count: cnt, max: cnt, desc: '커스텀 공용 장비', custom: true });
  saveState();
  renderTokenHub();
  toast(`'${name}' (${cnt}개) 추가됨`);
}

function deleteCustomEquipment(teamKey, eqId) {
  const t = state.teams[teamKey];
  if (!t || !Array.isArray(t.equip)) return;
  t.equip = t.equip.filter(e => e.id !== eqId);
  saveState();
  renderTokenHub();
}

function autoAssignModelMarkers(teamKey) {
  const t = state.teams[teamKey];
  if (!t || !t.operatives.length) { toast('배치된 모델이 없습니다.'); return; }
  const colors = MODEL_COLOR_PALETTE.filter(c => c.hex).map(c => c.hex);
  t.operatives.forEach((op, idx) => {
    op.markerColor = colors[idx % colors.length];
    op.markerTag = String(idx + 1);
  });
  saveState();
  renderTracker();
  renderTokenHub();
  toast(`${t.label} ${t.operatives.length}명에 식별 색상·번호(1~${t.operatives.length}) 일괄 배정 완료!`);
}

function clearModelMarkers(teamKey) {
  const t = state.teams[teamKey];
  if (!t) return;
  t.operatives.forEach(op => { op.markerColor = ''; op.markerTag = ''; });
  saveState();
  renderTracker();
  toast('모델 식별 색상·번호 초기화됨');
}

function setObjectiveOwner(objId, owner) {
  if (!state.board) state.board = defaultBoardState();
  const obj = state.board.objectives.find(o => o.id === objId);
  if (!obj) return;
  obj.owner = owner;
  saveState();
  renderTokenHub();
}

function addBoardObjective() {
  if (!state.board) state.board = defaultBoardState();
  const nextId = state.board.objectives.reduce((m, o) => Math.max(m, o.id), 0) + 1;
  state.board.objectives.push({ id: nextId, label: `목표물 ${nextId}`, owner: 'none', securedBy: 'none', tx: false });
  saveState();
  renderTokenHub();
}

function removeBoardObjective(objId) {
  if (!state.board) return;
  state.board.objectives = state.board.objectives.filter(o => o.id !== objId);
  saveState();
  renderTokenHub();
}

function addSmokeZone() {
  if (!state.board) state.board = defaultBoardState();
  const num = state.board.smokes.length + 1;
  state.board.smokes.push({ id: uid('smk'), label: `연막 구역 #${num}`, tpPlaced: state.tp, owner: state.activeTeam });
  saveState();
  renderTokenHub();
  renderTracker();
}

function removeSmokeZone(smkId) {
  if (!state.board) return;
  state.board.smokes = state.board.smokes.filter(s => s.id !== smkId);
  saveState();
  renderTokenHub();
  renderTracker();
}

function clearExpiredSmokes() {
  if (!state.board) return;
  const before = state.board.smokes.length;
  state.board.smokes = state.board.smokes.filter(s => s.tpPlaced >= state.tp);
  const removed = before - state.board.smokes.length;
  saveState();
  renderTokenHub();
  renderTracker();
  toast(removed > 0 ? `만료된 연막 구역 ${removed}개 제거 완료` : '만료된 연막 구역이 없습니다.');
}

function addBoardMarker(label, kind = 'marker') {
  if (!state.board) state.board = defaultBoardState();
  const cnt = state.board.markers.filter(m => m.label.startsWith(label)).length + 1;
  state.board.markers.push({ id: uid('mk'), label: `${label} #${cnt}`, kind, icon: '', active: true, tpPlaced: state.tp });
  saveState();
  renderTokenHub();
}

function toggleBoardMarker(mkId) {
  if (!state.board) return;
  const m = state.board.markers.find(x => x.id === mkId);
  if (m) m.active = !m.active;
  saveState();
  renderTokenHub();
}

function removeBoardMarker(mkId) {
  if (!state.board) return;
  state.board.markers = state.board.markers.filter(x => x.id !== mkId);
  saveState();
  renderTokenHub();
}

function renderMissionTabHtml() {
  const pack = getActiveOpsPack();
  const critOp = getActiveCritOp();
  const tk = tokenHubState.opsTeam || 'my';
  const team = state.teams[tk];
  if (!team.scores) team.scores = defaultTeamScores();
  const sc = team.scores;
  const sBreak = getTeamScoreBreakdown(tk);
  const tpKey = String(state.tp);
  const objs = (state.board && state.board.objectives) ? state.board.objectives : [];

  // 1) 최신 2026 인가 작전 단일 팩 안내
  const packHtml = `
    <div class="card space-y-1" style="padding:10px;border-color:rgba(16,185,129,0.5);">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:var(--emerald);font-weight:800;">${esc(pack.name)}</span>
        <span class="badge badge-emerald">${esc(pack.badge)}</span>
      </div>
      <div style="font-size:10.5px;color:var(--muted);">${esc(pack.desc)}</div>
    </div>`;

  // 2) Crit Op 미션 선택 및 [목표물 점령 / 미션 액션 / 점수 조건] 3단 분리 UI
  const teamLabel = tk === 'my' ? '내 킬팀' : (state.npoMode ? 'NPO' : '상대 팀');
  let critDetailHtml = '';
  if (!critOp) {
    critDetailHtml = `
      <div class="cond-check-box" style="margin-top:6px;">
        <div class="cond-check-title">먼저 이번 게임의 핵심 임무 미션을 선택하세요</div>
        <div style="font-size:11px;color:#fde68a;">미션을 선택해야 목표물 점령 · 미션 행동 · TP별 점수 획득 조건이 운용됩니다.</div>
      </div>`;
  } else {
    const isSecure = critOp.id.startsWith('secure') || critOp.id.startsWith('sacred_ground');
    const isSacred = critOp.id.startsWith('sacred_ground');
    const isTx = critOp.id.startsWith('transmission') || critOp.id.startsWith('align_data_spirits');
    const isOrb = critOp.id.startsWith('orb') || critOp.id.startsWith('unlock_archeotech');
    const isStake = critOp.id.startsWith('stake_claim');
    const isReboot = critOp.id.startsWith('reboot');
    const isSeqCode = critOp.id === 'sequence_code_26';
    const seqState = isSeqCode ? ensureSeqCodeState() : null;
    const seqTpKey = String(Math.max(1, Math.min(4, state.tp || 1)));
    const seqTpNums = isSeqCode ? (seqState.tpNums[seqTpKey] || [null, null, null]) : [];
    const seqRes = isSeqCode ? calcLongestConsecutiveSequence(seqState.collected[tk] || []) : null;
    const myClaims = (state.mission.critClaimed[tk] && state.mission.critClaimed[tk][tpKey]) || {};
    const actCnt = getTeamMissionActionCount(tk, state.tp);
    const maxActPerTp = (critOp.missionAction && critOp.missionAction.maxPerTp) ? critOp.missionAction.maxPerTp : null;

    critDetailHtml = `
      <div class="space-y-2 mt-2">
        <!-- ① 목표물 점령 & 특수 상태 -->
        <div class="op-section-box space-y-2">
          <div class="flex items-center justify-between gap-1">
            <span class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">① 목표물 점령 ${isSeqCode ? `및 TP ${seqTpKey} 숫자(1~6) 배정` : '조건'}</span>
            <div class="flex items-center gap-1">
              ${isSeqCode ? `<button class="btn btn-xs btn-ghost-cyan" style="min-height:24px;padding:1px 7px;" onclick="randomizeSeqTpNumbers()">TP ${seqTpKey} 랜덤 배정</button>` : ''}
              <span class="badge mono">${objs.filter(o=>o.owner===tk).length}/${objs.length} 점령</span>
            </div>
          </div>
          <div style="font-size:11px;color:#cbd5e1;">${esc(critOp.controlRule)}</div>
          <div class="space-y-1">
            ${objs.map((o, oIdx) => `
              <div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:6px 8px;">
                <div class="flex items-center justify-between gap-1 mb-1">
                  <span style="font-size:11.5px;font-weight:800;color:#fff;display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    ${ktTokenSvg('objective', 17)}<span>#${o.id}</span>
                    ${isSeqCode && seqTpNums[oIdx] ? `<span class="badge badge-orange mono">숫자 ${seqTpNums[oIdx]}</span>` : ''}
                    ${isOrb && state.mission.orbObjId===o.id ? '<span class="badge badge-purple">오브</span>' : ''}
                    ${isReboot && state.mission.disabledObjId===o.id ? '<span class="badge badge-soft-red">비활성</span>' : ''}
                    ${isSecure && o.securedBy!=='none' ? `<span class="badge ${o.securedBy==='my'?'badge-cyan':'badge-orange'}">${o.securedBy==='my'?(isSacred?'내 성별':'내 확보'):(isSacred?'상대 성별':'상대 확보')}</span>` : ''}
                    ${isTx && o.tx ? '<span class="badge badge-emerald">활성/정렬</span>' : ''}
                  </span>
                  <div class="flex gap-1">
                    ${isSeqCode ? `
                      <select onchange="setSeqObjNumber(${oIdx}, this.value)" style="min-height:26px;font-size:11px;padding:1px 6px;width:auto;min-width:74px;font-weight:800;">
                        <option value="">숫자 선택</option>
                        ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${seqTpNums[oIdx]===n?'selected':''}>숫자 ${n}</option>`).join('')}
                      </select>` : ''}
                    ${isSecure ? `<button class="btn btn-xs ${o.securedBy===tk?'btn-emerald':''}" style="min-height:24px;padding:1px 6px;" onclick="setObjectiveSecured(${o.id},'${tk}')">${o.securedBy===tk?(isSacred?'성별됨':'✓ 확보됨'):(isSacred?'성별':'확보')}</button>` : ''}
                    ${isTx ? `<button class="btn btn-xs ${o.tx?'btn-emerald':''}" style="min-height:24px;padding:1px 6px;" onclick="toggleObjectiveTx(${o.id})">${o.tx?'ON':'활성'}</button>` : ''}
                    ${isOrb ? `<button class="btn btn-xs ${state.mission.orbObjId===o.id?'btn-orange':''}" style="min-height:24px;padding:1px 6px;" onclick="setOrbObjective(${o.id})">${critOp.id.startsWith('unlock')?'토큰':'오브'}</button>` : ''}
                    ${isReboot ? `<button class="btn btn-xs ${state.mission.disabledObjId===o.id?'btn-red':''}" style="min-height:24px;padding:1px 6px;" onclick="setDisabledObjective(${o.id})">${state.mission.disabledObjId===o.id?'재부팅':'비활성'}</button>` : ''}
                    ${isStake ? `<button class="btn btn-xs ${state.mission.stakeTarget[tk]===o.id?'btn-orange':''}" style="min-height:24px;padding:1px 6px;" onclick="setStakeClaimTarget('${tk}',${o.id})">${state.mission.stakeTarget[tk]===o.id?'선포됨':'선포'}</button>` : ''}
                  </div>
                </div>
                <div class="obj-chip-row">
                  <button class="btn btn-xs ${o.owner==='none'?'btn-orange':''}" style="min-height:24px;font-size:10px;padding:1px;" onclick="setObjectiveOwner(${o.id},'none')">중립</button>
                  <button class="btn btn-xs ${o.owner==='my'?'btn-cyan':''}" style="min-height:24px;font-size:10px;padding:1px;" onclick="setObjectiveOwner(${o.id},'my')">내 팀</button>
                  <button class="btn btn-xs ${o.owner==='enemy'?'btn-red':''}" style="min-height:24px;font-size:10px;padding:1px;" onclick="setObjectiveOwner(${o.id},'enemy')">상대</button>
                  <button class="btn btn-xs ${o.owner==='contested'?'btn-ghost-orange':''}" style="min-height:24px;font-size:10px;padding:1px;" onclick="setObjectiveOwner(${o.id},'contested')">경합</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- ② 미션 행동 -->
        <div class="op-section-box space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">② 미션 행동 ${critOp.missionAction ? `(${critOp.missionAction.ap} AP)` : '(전략 포석)'}</span>
            ${critOp.missionAction ? `
              <div class="flex items-center gap-1">
                <span class="mono" style="font-size:10.5px;color:#fde68a;">TP ${state.tp} 수행: <b>${actCnt}${maxActPerTp ? '/' + maxActPerTp : ''}회</b></span>
                <button class="btn btn-xs" style="min-width:24px;min-height:24px;padding:0;" onclick="adjustMissionActionCount('${tk}',-1)">-</button>
                <button class="btn btn-xs btn-ghost-orange" style="min-width:24px;min-height:24px;padding:0;" onclick="adjustMissionActionCount('${tk}',1)">+1</button>
              </div>` : ''}
          </div>
          ${critOp.missionAction ? `
            <div style="font-size:11.5px;font-weight:800;color:#fff;">${esc(critOp.missionAction.name)}</div>
            <div style="font-size:10.5px;color:#fca5a5;">제한: ${esc(critOp.missionAction.restriction)}</div>
            <div style="font-size:10.5px;color:#cbd5e1;">효과: ${esc(critOp.missionAction.effect)}</div>
          ` : `<div style="font-size:11px;color:#fde68a;">${esc(critOp.strategyGambit || '별도 미션 행동 없음 (목표물 점령으로 수행)')}</div>`}
        </div>

        <!-- ③ 점수 획득 조건 / 시퀀스 코드 전용 추적기 -->
        <div class="op-section-box space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="mono" style="font-size:10px;color:var(--emerald);font-weight:800;">${isSeqCode ? `③ 시퀀스 코드 추적 및 자동 정산 (${teamLabel})` : `③ 점수 획득 조건 (${teamLabel} · TP ${state.tp})`}</span>
            <span class="badge badge-cyan mono">누적 ${sBreak.crit} / ${critOp.maxTotal} VP</span>
          </div>
          <div style="font-size:10.5px;color:var(--muted);">획득 시점: <b>${esc(critOp.scoringTiming)}</b></div>
          ${isSeqCode ? `
            <div class="flex gap-1">
              <button class="btn btn-xs btn-emerald flex-1" style="min-height:32px;" onclick="recordControlledSeqNumbers('${tk}')">TP ${seqTpKey} 통제 목표물 숫자 기록</button>
              <button class="btn btn-xs shrink-0" style="min-height:32px;" onclick="resetSeqCollected('${tk}')">초기화</button>
            </div>
            <div style="font-size:10.5px;color:#cbd5e1;">수집된 숫자 (터치하여 1~6 직접 추가/제거 · 중복 자동 제거):</div>
            <div class="grid-3" style="grid-template-columns:repeat(6,1fr);gap:4px;">
              ${[1,2,3,4,5,6].map(n => {
                const hasN = seqRes.unique.includes(n);
                const inBest = seqRes.bestRun.includes(n);
                const cls = inBest ? 'btn-emerald' : (hasN ? 'btn-cyan' : '');
                return `<button class="btn btn-xs ${cls} mono" style="min-height:32px;font-weight:900;font-size:13px;" onclick="toggleSeqCollectedNum('${tk}',${n})">${n}</button>`;
              }).join('')}
            </div>
            <div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.45);border-radius:8px;padding:7px 9px;font-size:11px;line-height:1.45;">
              <div>• 기록 원본: <b class="mono">${seqRes.raw.length ? seqRes.raw.join(', ') : '없음'}</b></div>
              <div>• 중복 제거: <b class="mono">${seqRes.unique.length ? seqRes.unique.join(', ') : '없음'}</b></div>
              <div>• 최장 연속 시퀀스: <b class="mono" style="color:#6ee7b7;">${seqRes.bestRun.length ? seqRes.bestRun.join(' → ') : '-'} (${seqRes.length}개)</b> → <span class="badge badge-orange mono">자동 ${seqRes.vp} / 6 VP</span></div>
            </div>
          ` : critOp.conditions.map(c => {
            const claimed = !!myClaims[c.id];
            const ev = evaluateCritCondition(tk, c, critOp, state.tp);
            const rowCls = claimed ? 'claimed' : (ev.met ? 'met' : 'blocked');
            return `
              <div class="op-cond-row ${rowCls}">
                <div class="flex-1" style="min-width:0;">
                  <div style="font-weight:800;color:#fff;">${esc(c.label)} <span class="badge badge-orange mono">+${c.vp} VP</span></div>
                  <div style="font-size:10px;color:${claimed?'#fde68a':(ev.met?'#6ee7b7':'#fca5a5')};margin-top:2px;">${claimed ? '✓ TP ' + state.tp + ' 점수 지급됨' : (ev.met ? '✓ ' : '✕ ') + esc(ev.reason)}</div>
                </div>
                <button class="btn btn-xs ${claimed?'btn-orange':(ev.met?'btn-emerald':'')} shrink-0" style="min-height:30px;" onclick="toggleCritConditionClaim('${tk}','${c.id}')">${claimed?'✓ 지급됨':(ev.met?'+1 VP 획득':'미충족')}</button>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  const critCardHtml = `
    <div class="card space-y-2" style="padding:10px;border-color:rgba(6,182,212,0.5);">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:var(--cyan);font-weight:800;">2. 핵심 임무 미션 (${esc(pack.short)})</span>
        <span class="badge mono">TP ${state.tp}</span>
      </div>
      <select onchange="selectCritOp(this.value)" style="min-height:38px;font-size:12.5px;font-weight:800;">
        <option value="">-- 먼저 핵심 임무 미션을 선택하세요 --</option>
        ${pack.critOps.map(c => `<option value="${c.id}" ${critOp&&critOp.id===c.id?'selected':''}>${c.code}. ${esc(c.name)}</option>`).join('')}
      </select>
      ${critDetailHtml}
    </div>`;

  // 3) Tac Op 선택 · 추적 · 자동 점수 계산
  const recArchs = (typeof FACTION_ARCHETYPES !== 'undefined' && FACTION_ARCHETYPES[team.factionId]) ? FACTION_ARCHETYPES[team.factionId] : Object.keys(TAC_OP_ARCHETYPES);
  const curArch = sc.tacArchetype || recArchs[0] || 'security';
  const archTacOps = getAllAvailableTacOps(pack).filter(x => x.archetype === curArch);
  const curTac = getTeamTacOp(tk);
  const tacClaims = (sc.tacProgress && sc.tacProgress[tpKey]) || {};
  const trk = sc.tacTrack || { kills: 0, objectives: 0, positions: 0, actions: 0, note: '' };

  const tacCardHtml = `
    <div class="card space-y-2" style="padding:10px;border-color:rgba(245,158,11,0.5);">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:var(--orange);font-weight:800;">🃏 3. Tac Op (${teamLabel})</span>
        <span class="badge badge-orange mono">자동 ${sBreak.tac} / 6 VP</span>
      </div>
      <div class="flex gap-1" style="flex-wrap:wrap;">
        ${Object.values(TAC_OP_ARCHETYPES).map(a => {
          const isRec = recArchs.includes(a.id);
          return `<button type="button" class="btn btn-xs ${curArch===a.id?'btn-orange':''}" style="min-height:28px;" onclick="selectTacArchetype('${tk}','${a.id}')">${a.icon} ${a.name.split(' ')[0]}${isRec?' ★':''}</button>`;
        }).join('')}
      </div>
      <select onchange="selectTacOp('${tk}',this.value)" style="min-height:36px;font-size:12px;">
        <option value="">-- 전술 임무 카드 선택 (${esc(TAC_OP_ARCHETYPES[curArch].name)}) --</option>
        ${buildTacOpSelectOptionsHtml(archTacOps, curTac ? curTac.id : '')}
      </select>
      ${curTac ? `
        <div class="op-section-box space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span style="font-weight:900;font-size:12.5px;color:#fff;">${sc.tacRevealed ? '[공개]' : '[비공개]'} ${esc((sc.customTacMeta && sc.customTacMeta[curTac.id] && sc.customTacMeta[curTac.id].name) || curTac.name)}</span>
            <button class="btn btn-xs ${sc.tacRevealed?'btn-emerald':'btn-ghost-orange'}" style="min-height:26px;" onclick="toggleTacRevealed('${tk}')">${sc.tacRevealed?'공개됨':'비공개 (공개하기)'}</button>
          </div>
          <div class="flex items-center gap-1" style="flex-wrap:wrap;">
            ${curTac.packGroup === '2025_revised' ? '<span class="badge badge-purple">Approved Ops 2025 개정 (13W+)</span>' : (curTac.isVerified === false ? '<span class="badge badge-orange">미검증 수동 슬롯 (정식 카드 아님)</span>' : '<span class="badge badge-emerald">Approved Ops 2026 공식 확인</span>')}
            <span class="badge mono">${esc(curTac.source || 'Approved Ops 2026')}</span>
          </div>
          <div style="font-size:11px;color:#cbd5e1;line-height:1.45;">${esc(curTac.summary)}</div>
          ${curTac.isEditable2026 ? `
            <div class="space-y-1" style="padding:6px;border-radius:8px;background:rgba(245,158,11,0.08);border:1px dashed rgba(245,158,11,0.45);">
              <div style="font-size:10px;color:#fde68a;font-weight:800;">※ 공식 2026 카드 전문 검증 전 임시 수동 입력 슬롯입니다.</div>
              <input type="text" value="${esc((sc.customTacMeta && sc.customTacMeta[curTac.id] && sc.customTacMeta[curTac.id].name) || '')}" oninput="saveCustom2026TacOpMeta('${tk}','name',this.value)" placeholder="2026 실물 카드 이름 입력..." style="min-height:32px;font-size:11px;">
              <input type="text" value="${esc((sc.customTacMeta && sc.customTacMeta[curTac.id] && sc.customTacMeta[curTac.id].cond1) || '')}" oninput="saveCustom2026TacOpMeta('${tk}','cond1',this.value)" placeholder="1차 득점 조건 메모..." style="min-height:30px;font-size:10.5px;">
              <input type="text" value="${esc((sc.customTacMeta && sc.customTacMeta[curTac.id] && sc.customTacMeta[curTac.id].cond2) || '')}" oninput="saveCustom2026TacOpMeta('${tk}','cond2',this.value)" placeholder="2차 득점 조건 메모..." style="min-height:30px;font-size:10.5px;">
            </div>` : ''}
          <div style="font-size:10px;color:var(--muted);">• 공개 시점: <b>${esc(curTac.revealTiming)}</b> · 점수 시점: <b>${esc(curTac.scoringTiming)}</b></div>

          <!-- 조건 추적 카운터 (처치 · 목표물 · 위치 · 행동) -->
          <div class="tac-track-grid">
            ${[
              ['kills', '처치', sBreak.deadCount],
              ['objectives', '목표물', objs.filter(o=>o.owner===tk).length],
              ['positions', '위치', trk.positions],
              ['actions', '행동', trk.actions]
            ].map(([fKey, lbl, liveHint]) => `
              <div class="tac-track-cell">
                <div style="font-size:9.5px;color:var(--muted);">${lbl}</div>
                <div class="mono" style="font-size:14px;font-weight:900;color:#fff;">${trk[fKey] || 0}</div>
                <div class="flex justify-center gap-1 mt-1">
                  <button class="btn btn-xs" style="min-width:22px;min-height:22px;padding:0;" onclick="adjustTacTrack('${tk}','${fKey}',-1)">-</button>
                  <button class="btn btn-xs btn-ghost-cyan" style="min-width:22px;min-height:22px;padding:0;" onclick="adjustTacTrack('${tk}','${fKey}',1)">+</button>
                </div>
                ${(fKey==='kills'||fKey==='objectives') ? `<div style="font-size:8.5px;color:var(--cyan);margin-top:2px;">실시간 ${liveHint}</div>` : ''}
              </div>
            `).join('')}
          </div>
          <input type="text" value="${esc(trk.note||'')}" oninput="updateTacTrackNote('${tk}',this.value)" placeholder="지정 요원(챔피언/특사) 또는 마커 위치 메모..." style="min-height:34px;font-size:11px;">

          <div class="space-y-1">
            ${curTac.conditions.map((c, cIdx) => {
              const customMeta = (sc.customTacMeta && sc.customTacMeta[curTac.id]) || {};
              const displayLabel = (curTac.isEditable2026 && cIdx === 0 && customMeta.cond1) ? customMeta.cond1
                : ((curTac.isEditable2026 && cIdx === 1 && customMeta.cond2) ? customMeta.cond2 : c.label);
              const done = !!tacClaims[c.id];
              const tacMinTp = curTac.minTp || 2;
              const lockedTp = state.tp < tacMinTp;
              const killMiss = c.minKills && sBreak.deadCount < c.minKills;
              const objMiss = c.minObj && objs.filter(o=>o.owner===tk).length < c.minObj;
              const blocked = !done && (lockedTp || killMiss || objMiss);
              const subMsg = done
                ? `TP ${state.tp} 달성 (+${c.vp} VP)`
                : (lockedTp ? `TP ${tacMinTp}부터 점수 획득 가능`
                  : (killMiss ? `적 처치 필요 (${sBreak.deadCount}/${c.minKills}명)`
                    : (objMiss ? `목표물 점령 필요 (${objs.filter(o=>o.owner===tk).length}/${c.minObj}개)`
                      : '✓ 전장 조건 확인됨 · 달성 시 터치해 +1 VP 반영')));
              return `
                <div class="op-cond-row ${done?'claimed':(blocked?'blocked':'met')}">
                  <div class="flex-1" style="min-width:0;">
                    <div style="font-weight:800;color:#fff;">${esc(displayLabel)} <span class="badge badge-orange mono">+${c.vp} VP</span></div>
                    <div style="font-size:10px;color:${done?'#fde68a':(blocked?'#fca5a5':'#6ee7b7')};">${subMsg}</div>
                  </div>
                  <button class="btn btn-xs ${done?'btn-orange':(blocked?'':'btn-emerald')} shrink-0" style="min-height:28px;" onclick="toggleTacConditionClaim('${tk}','${c.id}')">${done?'✓ 달성':(blocked?'미충족':'달성 +1')}</button>
                </div>`;
            }).join('')}
          </div>
        </div>
      ` : `<div style="font-size:11px;color:var(--dim);text-align:center;padding:4px;">★ 표시는 현재 팩션의 공식 권장 아키타입입니다.</div>`}
    </div>`;

  // 4) Primary Op 선택 시점 · 비공개 잠금 · 최종 공개 정산
  const prNames = { crit: 'Crit Op', tac: 'Tac Op', kill: 'Kill Op' };
  const prMeta = pack.primaryRules;
  const primaryCardHtml = `
    <div class="primary-lock-card space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:#e9d5ff;font-weight:900;">★ 4. Primary Op (${teamLabel})</span>
        <span class="badge ${sc.primaryRevealed?'badge-emerald':(sc.primaryLocked?'badge-purple':'badge-orange')}">
          ${sc.primaryRevealed ? `공개됨 (+${sBreak.primaryBonus} VP)` : (sc.primaryLocked ? '비공개 잠금' : '선택 대기')}
        </span>
      </div>
      <div class="primary-meta-grid">
        <div class="primary-meta-pill">선택 시점<b>TP 1 시작 전</b></div>
        <div class="primary-meta-pill">공개 여부<b>${sc.primaryRevealed?'공개 완료':(sc.primaryLocked?'비공개 유지':'미확정')}</b></div>
        <div class="primary-meta-pill">점수 시점<b>TP 4 종료 후</b></div>
      </div>
      <div style="font-size:10.5px;color:#cbd5e1;">• ${esc(prMeta.scoringRule)}</div>

      ${!sc.primaryLocked ? `
        <div class="grid-3">
          ${[['crit','Crit Op'],['tac','Tac Op'],['kill','Kill Op']].map(([code, nm]) => `
            <button type="button" class="btn btn-xs ${sc.primary===code?'btn-orange':''}" style="min-height:34px;" onclick="selectTeamPrimaryOp('${tk}','${code}')">${nm}</button>
          `).join('')}
        </div>
        <button class="btn btn-sm btn-emerald w-full" ${!sc.primary?'disabled':''} onclick="lockTeamPrimaryOp('${tk}')">선택한 주요 작전 비공개 확정 &amp; 잠금</button>
      ` : (!sc.primaryRevealed ? `
        <div class="op-section-box text-center space-y-2">
          <div style="font-size:12px;font-weight:900;color:#e9d5ff;">주요 작전가 비공개로 잠겨 있습니다</div>
          <div style="font-size:10.5px;color:var(--muted);">게임 진행 중에는 임의로 변경할 수 없으며, TP 4 종료 후 공개 시 보너스 VP가 자동 가산됩니다.</div>
          <div class="grid-2">
            <button class="btn btn-xs btn-orange" onclick="revealTeamPrimaryOp('${tk}')">최종 공개 &amp; 보너스 정산</button>
            <button class="btn btn-xs btn-ghost-red" onclick="unlockTeamPrimaryOp('${tk}')">잠금 해제(정정)</button>
          </div>
        </div>
      ` : `
        <div class="op-section-box flex items-center justify-between gap-2">
          <div>
            <div style="font-size:12.5px;font-weight:900;color:#6ee7b7;">공개됨: ${esc(prNames[sc.primary] || sc.primary)} (+${sBreak.primaryBonus} VP)</div>
            <div style="font-size:10px;color:var(--muted);">선택한 Op 점수의 절반(올림)이 총 VP에 반영되었습니다.</div>
          </div>
          <button class="btn btn-xs btn-ghost-red shrink-0" onclick="unlockTeamPrimaryOp('${tk}')">재설정</button>
        </div>
      `)}
    </div>`;

  return `
    ${packHtml}
    <div class="seg-control">
      <button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="tokenHubState.opsTeam='my';renderTokenHub();">내 킬팀 기준</button>
      <button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="tokenHubState.opsTeam='enemy';renderTokenHub();">${state.npoMode?'NPO 기준':'상대 팀 기준'}</button>
    </div>
    ${critCardHtml}
    ${tacCardHtml}
    ${primaryCardHtml}
  `;
}

function renderTokenHub() {
  ['mission','score','equip','board'].forEach(t => {
    const el = document.getElementById(`th-tab-${t}`);
    if (el) el.className = 'ctrl-tab' + (tokenHubState.tab === t ? ' active' : '');
  });

  const body = document.getElementById('th-body');
  if (tokenHubState.tab === 'mission') {
    body.innerHTML = renderMissionTabHtml();
    return;
  }

  if (tokenHubState.tab === 'score') {
    const pack = getActiveOpsPack();
    const critOp = getActiveCritOp();
    const myS = getTeamScoreBreakdown('my');
    const enS = getTeamScoreBreakdown('enemy');
    const prNames = { crit: 'Crit Op', tac: 'Tac Op', kill: 'Kill Op' };

    const buildTeamScoreCard = (k, label, s, accent) => {
      const tac = getTeamTacOp(k);
      const tSc = (state.teams[k] && state.teams[k].scores) || defaultTeamScores();
      const primStatusTxt = s.primaryRevealed
        ? `${prNames[s.primary]} (+${s.primaryBonus} VP)`
        : (s.primaryLocked ? '비공개 잠금 (TP 4 종료 시 공개)' : '미잠금 ([미션·Op]에서 선택)');
      return `
      <div class="score-box space-y-2" style="border-color:${accent}66;">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:13px;color:${accent};">${label}</span>
          <span class="mono" style="font-size:18px;font-weight:900;color:#fff;">총 ${s.total} VP</span>
        </div>
        <div class="grid-2">
          <div class="card space-y-1" style="padding:7px 9px;">
            <div class="flex items-center justify-between">
              <span style="font-size:11px;font-weight:800;color:var(--cyan);">Crit Op</span>
              <span class="mono" style="font-weight:900;color:#fff;">${s.crit} / 6</span>
            </div>
            <div style="font-size:9.5px;color:var(--muted);" class="truncate">${critOp ? esc(critOp.name) : '미션 미선택'}</div>
          </div>
          <div class="card space-y-1" style="padding:7px 9px;">
            <div class="flex items-center justify-between">
              <span style="font-size:11px;font-weight:800;color:var(--orange);">Tac Op</span>
              <span class="mono" style="font-weight:900;color:#fff;">${s.tac} / 6</span>
            </div>
            <div style="font-size:9.5px;color:var(--muted);" class="truncate">${tac ? (tSc.tacRevealed ? esc(tac.name) : '비공개 선택됨') : '전술 임무 미선택'}</div>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2" style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.4);border-radius:9px;padding:6px 9px;font-size:11px;">
          <div class="flex-1" style="min-width:0;">
            <b style="color:var(--emerald);">처치 임무 자동: ${s.kill} VP</b>
            <div style="font-size:10px;color:#cbd5e1;">적 처치 ${s.deadCount}/${s.enemyTotal}최초인원고정 (등급 ${s.killGrade}${s.killAdv?' +우세1':''})${s.nextKillNeed!==null?` · 다음 ${s.nextKillNeed}처치`:' · 최고 등급!'}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0" title="상대 최초 인원 기준 수동 보정">
            <button class="btn btn-xs" style="min-width:24px;min-height:24px;padding:0;" onclick="adjustTeamStartingCount('${k==='my'?'enemy':'my'}',-1)">-</button>
            <span class="mono" style="font-size:10px;color:var(--muted);">${s.enemyTotal}명</span>
            <button class="btn btn-xs" style="min-width:24px;min-height:24px;padding:0;" onclick="adjustTeamStartingCount('${k==='my'?'enemy':'my'}',1)">+</button>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2" style="background:rgba(168,85,247,0.1);border:1px solid rgba(168,85,247,0.4);border-radius:9px;padding:6px 9px;font-size:11px;">
          <span style="color:#e9d5ff;font-weight:800;">★ Primary: ${primStatusTxt}</span>
          ${s.primaryLocked && !s.primaryRevealed
            ? `<button class="btn btn-xs btn-orange shrink-0" style="min-height:24px;" onclick="revealTeamPrimaryOp('${k}')">공개</button>`
            : `<button class="btn btn-xs shrink-0" style="min-height:24px;" onclick="tokenHubState.opsTeam='${k}';switchTokenHubTab('mission')">설정 →</button>`
          }
        </div>
        ${tokenHubState.showManualOffset ? `
          <div class="flex items-center justify-between gap-2" style="padding:4px 6px;border-top:1px dashed var(--border);font-size:10.5px;">
            <span style="color:var(--muted);">하우스룰 수동 보정: <b class="mono" style="color:#fff;">${s.manualOffset >= 0 ? '+' : ''}${s.manualOffset} VP</b></span>
            <div class="flex gap-1">
              <button class="btn btn-xs" style="min-width:26px;min-height:24px;padding:0;" onclick="adjustTeamManualOffset('${k}',-1)">-1</button>
              <button class="btn btn-xs" style="min-width:26px;min-height:24px;padding:0;" onclick="adjustTeamManualOffset('${k}',1)">+1</button>
            </div>
          </div>` : ''}
      </div>`;
    };

    body.innerHTML = `
      <div class="card flex items-center justify-between gap-2" style="padding:9px 12px;border-color:${critOp?'rgba(16,185,129,0.5)':'rgba(245,158,11,0.65)'};">
        <div class="flex-1" style="min-width:0;">
          <div class="mono" style="font-size:10px;color:var(--emerald);font-weight:800;">${esc(pack.name)} · TP ${state.tp}</div>
          <div style="font-weight:900;font-size:12.5px;color:#fff;" class="truncate">${critOp ? `${esc(critOp.name)}` : '미션 미선택 — [미션·Op] 탭에서 먼저 선택하세요'}</div>
        </div>
        <button class="btn btn-xs btn-orange shrink-0" onclick="switchTokenHubTab('mission')">미션·조건 기록</button>
      </div>
      <div class="card flex items-center justify-between" style="padding:10px 14px;background:var(--deep);">
        <div class="text-center flex-1">
          <div style="font-size:10px;color:var(--cyan);font-weight:800;">내 킬팀</div>
          <div class="mono" style="font-size:24px;font-weight:900;color:#fff;">${myS.total}</div>
        </div>
        <div class="mono" style="font-size:12px;color:var(--dim);font-weight:900;">VS · TP ${state.tp}</div>
        <div class="text-center flex-1">
          <div style="font-size:10px;color:var(--orange);font-weight:800;">${state.npoMode?'NPO':'상대 킬팀'}</div>
          <div class="mono" style="font-size:24px;font-weight:900;color:#fff;">${enS.total}</div>
        </div>
      </div>
      ${buildTeamScoreCard('my', `내 킬팀 (${esc(state.teams.my.label)})`, myS, '#06b6d4')}
      ${buildTeamScoreCard('enemy', `${state.npoMode?'NPO':'상대 팀'} (${esc(state.teams.enemy.label)})`, enS, '#f59e0b')}
      <div class="text-right">
        <button class="btn btn-xs" onclick="tokenHubState.showManualOffset=!tokenHubState.showManualOffset;renderTokenHub();">${tokenHubState.showManualOffset?'수동 보정 숨기기':'특수 룰 수동 보정'}</button>
      </div>
    `;
  } else if (tokenHubState.tab === 'equip') {
    if (typeof renderEquipmentManagerTabHtml === 'function') {
      body.innerHTML = renderEquipmentManagerTabHtml(tokenHubState.equipTeam);
      return;
    }
    const tk = tokenHubState.equipTeam;
    const team = state.teams[tk];
    if (!Array.isArray(team.equip)) team.equip = defaultTeamEquip();

    body.innerHTML = `
      <div class="seg-control">
        <button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="tokenHubState.equipTeam='my';renderTokenHub();">내 킬팀 장비</button>
        <button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="tokenHubState.equipTeam='enemy';renderTokenHub();">상대 팀 장비</button>
      </div>

      <div class="space-y-2">
        ${team.equip.map(eq => `
          <div class="action-card ${eq.count===0?'blocked':''}" style="padding:10px;">
            <div class="flex items-center justify-between gap-2">
              <div class="flex-1" style="min-width:0;">
                <div style="font-weight:800;font-size:13px;color:#fff;">${esc(eq.name)} <span class="badge ${eq.count>0?'badge-emerald':'badge-soft-red'} mono">${eq.count} / ${eq.max}</span></div>
                <div style="font-size:10px;color:var(--muted);margin-top:2px;">${esc(eq.desc||'')}</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="adjustEquipCount('${tk}','${eq.id}',-1)">사용 -1</button>
                <button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>
                ${eq.custom ? `<button class="btn btn-xs btn-ghost-red" onclick="deleteCustomEquipment('${tk}','${eq.id}')">✕</button>` : ''}
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">+ 커스텀 팀 장비 / 소모품 추가</div>
        <div class="flex gap-2">
          <input type="text" id="th-new-eq-name" placeholder="예: 바리케이드, 사다리, 지뢰" style="min-height:36px;font-size:12px;">
          <input type="number" id="th-new-eq-cnt" value="2" min="1" max="9" style="width:62px;min-height:36px;font-size:12px;">
          <button class="btn btn-xs btn-cyan shrink-0" onclick="addCustomEquipment()">추가</button>
        </div>
      </div>

      <div class="card space-y-2" style="padding:10px;border-color:rgba(6,182,212,0.45);">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">테이블탑 모델 식별 색상·번호 일괄 배정</div>
        <div style="font-size:11px;color:var(--muted);">명령 토큰 없이 전장 모델과 앱 카드를 1초 만에 매칭할 수 있도록 팀 전체에 고유 색상 점과 번호(1~N)를 한 번에 배정합니다.</div>
        <div class="grid-2">
          <button class="btn btn-xs btn-cyan" onclick="autoAssignModelMarkers('${tk}')">색상·번호 자동 배정</button>
          <button class="btn btn-xs" onclick="clearModelMarkers('${tk}')">초기화</button>
        </div>
      </div>
    `;
  } else {
    if (!state.board) state.board = defaultBoardState();
    const objs = state.board.objectives;
    const smokes = state.board.smokes;
    const markers = state.board.markers;
    const expCnt = smokes.filter(s => s.tpPlaced < state.tp).length;

    body.innerHTML = `
      <div class="card space-y-2" style="padding:10px;">
        <div class="flex items-center justify-between">
          <span class="mono" style="font-size:11px;color:var(--orange);font-weight:800;display:inline-flex;align-items:center;gap:5px;">${ktTokenSvg('objective', 16)}<span>목표물 점령 현황</span></span>
          <button class="btn btn-xs btn-ghost-cyan" onclick="addBoardObjective()">+ 목표물</button>
        </div>
        <div class="space-y-2">
          ${objs.map(o => `
            <div style="background:var(--deep);border:1px solid var(--border);border-radius:10px;padding:8px;">
              <div class="flex items-center justify-between mb-2">
                <span style="font-weight:800;font-size:12px;color:#fff;display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">${ktTokenSvg('objective', 17)}<span>${esc(o.label)}</span> ${o.securedBy&&o.securedBy!=='none'?`<span class="badge badge-emerald">확보</span>`:''} ${o.tx?'<span class="badge badge-cyan">송신</span>':''}</span>
                ${objs.length > 1 ? `<button class="btn btn-xs btn-ghost-red" style="min-height:22px;padding:0 6px;" onclick="removeBoardObjective(${o.id})">✕</button>` : ''}
              </div>
              <div class="obj-chip-row">
                <button class="btn btn-xs ${o.owner==='none'?'btn-orange':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'none')">중립</button>
                <button class="btn btn-xs ${o.owner==='my'?'btn-cyan':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'my')">내 팀</button>
                <button class="btn btn-xs ${o.owner==='enemy'?'btn-red':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'enemy')">상대</button>
                <button class="btn btn-xs ${o.owner==='contested'?'btn-ghost-orange':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'contested')">경합</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="flex items-center justify-between gap-1">
          <span class="mono" style="font-size:11px;color:var(--cyan);font-weight:800;display:inline-flex;align-items:center;gap:5px;">${ktTokenSvg('smoke', 16)}<span>연막 구역 (Smoke · 현재 TP ${state.tp})</span></span>
          <div class="flex gap-1">
            ${expCnt > 0 ? `<button class="btn btn-xs btn-red" onclick="clearExpiredSmokes()">만료(${expCnt}) 제거</button>` : ''}
            <button class="btn btn-xs btn-ghost-cyan" onclick="addSmokeZone()">+ 연막</button>
          </div>
        </div>
        ${smokes.length ? smokes.map(s => {
          const expired = s.tpPlaced < state.tp;
          return `
            <div class="action-card ${expired ? 'smoke-expired' : ''}" style="padding:8px 10px;">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <div style="font-weight:800;font-size:12px;color:#fff;display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">${ktTokenSvg('smoke', 17)}<span>${esc(s.label)}</span> <span class="badge mono">TP ${s.tpPlaced} 투척</span></div>
                  ${expired ? `<div style="font-size:10px;color:#fca5a5;font-weight:800;margin-top:2px;">이전 TP 연막 — 이번 TP 준비 단계 소멸 대상!</div>` : `<div style="font-size:10px;color:var(--muted);margin-top:2px;">반경 1" 차폐 활성 중</div>`}
                </div>
                <button class="btn btn-xs btn-ghost-red shrink-0" onclick="removeSmokeZone('${s.id}')">제거</button>
              </div>
            </div>`;
        }).join('') : `<div style="font-size:11px;color:var(--dim);text-align:center;padding:6px;">운용된 연막 구역이 없습니다. (공용 장비에서 연막탄 사용 시 자동 등록)</div>`}
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span class="mono" style="font-size:11px;color:var(--emerald);font-weight:800;display:inline-flex;align-items:center;gap:5px;">${ktTokenSvg('mine', 16)}<span>지뢰 · 강하 · 특수 마커</span></span>
          <div class="flex gap-1">
            <button class="btn btn-xs btn-ghost-orange" onclick="addBoardMarker('지뢰','mine')" style="display:inline-flex;align-items:center;gap:4px;">${ktTokenSvg('mine', 14)}<span>+ 지뢰</span></button>
            <button class="btn btn-xs btn-ghost-cyan" onclick="addBoardMarker('강하 마커','drop')" style="display:inline-flex;align-items:center;gap:4px;">${ktTokenSvg('drop', 14)}<span>+ 강하</span></button>
            <button class="btn btn-xs" onclick="addBoardMarker('특수 마커','marker')" style="display:inline-flex;align-items:center;gap:4px;">${ktTokenSvg('marker', 14)}<span>+ 마커</span></button>
          </div>
        </div>
        ${markers.length ? markers.map(m => `
          <div class="action-card ${m.active ? '' : 'blocked'}" style="padding:8px 10px;">
            <div class="flex items-center justify-between gap-2">
              <div style="font-weight:800;font-size:12px;color:#fff;display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">${ktTokenSvg(ktResolveBoardMarkerKind(m), 17)}<span>${esc(m.label)}</span> <span class="badge ${m.active?'badge-emerald':'badge-soft-red'}">${m.active?'설치됨':'기폭/해제'}</span></div>
              <div class="flex gap-1 shrink-0">
                <button class="btn btn-xs ${m.active?'btn-ghost-orange':'btn-ghost-emerald'}" onclick="toggleBoardMarker('${m.id}')">${m.active?'기폭/사용':'복구'}</button>
                <button class="btn btn-xs btn-ghost-red" onclick="removeBoardMarker('${m.id}')">✕</button>
              </div>
            </div>
          </div>
        `).join('') : `<div style="font-size:11px;color:var(--dim);text-align:center;padding:6px;">설치된 지뢰·강하·특수 마커가 없습니다.</div>`}
      </div>
    `;
  }
}

// ============================================================================
// 13-D. NPO 자동/수동 처리 구분 · 전술 행동 추천 & 행동 이유 해설 (v6.3)
// ============================================================================
let npoGuideState = {
  opId: '',
  archetype: 'marksman', // 'marksman' | 'brawler' | 'red_terror_hunt' | 'red_terror_lurk'
  sit: {
    inEngagement: false,
    hasValidTarget: true,
    canReachCharge: false,
    nearObjective: false,
    hasCoverAhead: true,
    isInjured: false
  }
};

function detectNpoArchetype(op) {
  if (!op) return 'marksman';
  if (op.isRedTerror) return op.rtMode === 'lurk' ? 'red_terror_lurk' : 'red_terror_hunt';
  if (op.aiType === '돌격형' || op.isRipper) return 'brawler';
  const role = String(op.role || '');
  if (role.includes('돌격') || role.includes('근접') || role.includes('엘리트')) return 'brawler';
  return 'marksman';
}

function getNpoArchetypeMeta(arch) {
  const map = {
    marksman: { id:'marksman', name:'사격형', icon:'', color:'#06b6d4', rule:'엄폐·고지를 확보하며 유효 대상 사격을 최우선으로 합니다.' },
    brawler: { id:'brawler', name:'돌격형', icon:'', color:'#ef4444', rule:'최단 경로로 돌격하여 근접(근접전)으로 플레이어를 압박합니다.' },
    red_terror_hunt: { id:'red_terror_hunt', name:'레드 테러 (사냥)', icon:'', color:'#f59e0b', rule:'가장 가까운/취약한 플레이어를 사냥하며 통째로 삼키기 결정적 성공을 노립니다.' },
    red_terror_lurk: { id:'red_terror_lurk', name:'레드 테러 (잠복)', icon:'', color:'#a855f7', rule:'주도권 교전을 피하고 지하 잠복(Underground)과 재생 토큰 회복을 최우선으로 합니다.' }
  };
  return map[arch] || map.marksman;
}

function evaluateNpoBehavior(arch, sit, op = null) {
  const meta = getNpoArchetypeMeta(arch);
  const injNote = sit.isInjured ? ' (부상 상태: 재배치/돌격 이동력 -2" · 명중 수치 +1 악화)' : '';
  const effMove = Math.max(2, (parseInt(String((op && op.m) || '6"').match(/\d+/)?.[0] || '6', 10)) - (sit.isInjured ? 2 : 0));

  if (arch === 'red_terror_lurk') {
    if (sit.inEngagement) {
      return {
        order: '은폐 유지',
        plan: ['1) 후퇴(후퇴 · 2AP) 또는 지하 잠복 가능 위치로 이탈', '2) 잠복(Burrow)으로 지하 이동 + 재생 토큰 확보'],
        why: `현재 잠복(잠복/후퇴) 모드입니다. 공식 규칙상 잠복 상태의 레드 테러는 주도권 사격/근접을 하지 않으며, 장악 범위(가로 1"/세로 6")에서 벗어나 지하로 숨어 재생하는 것을 최우선으로 합니다.${injNote}`,
        priorityStep: '잠복 1순위: 교전 회피 → 지하 잠복'
      };
    }
    return {
      order: '은폐 유지',
      plan: [`1) 재배치(${effMove}")로 플레이어 시야 밖/엄폐 뒤 이동`, '2) 지하 잠복(1AP) 수행 → 땅굴 마커 배치 & 재생 토큰 +1'],
      why: `잠복 모드는 생존 본능이 발동해 사냥을 중단하고 회복하는 단계입니다. 전장에 남아 맞기보다 지하로 잠복해 재생 토큰을 쌓은 뒤 다시 HUNT로 기습하는 것이 NPO 최우선 규칙입니다.${injNote}`,
      priorityStep: '잠복 1순위: 시야 이탈 → 지하 잠복 & 재생'
    };
  }

  if (arch === 'red_terror_hunt') {
    if (sit.inEngagement) {
      return {
        order: '교전',
        plan: ['1) 근접(근접전 · 1AP) — 사이드 탈론 & 아귀(6A 3+ 4/6 · 통째로 삼키기*)', '2) 처치 후 여유 AP가 있으면 가장 가까운 다음 플레이어 쪽으로 재배치/돌격'],
        why: `사냥 모드의 레드 테러는 이미 장악 범위(가로 1"/세로 6")에 적이 있으므로 즉시 근접전으로 통째로 삼키기(결정적 성공 즉사+회복)을 노립니다.${injNote}`,
        priorityStep: '사냥 1순위: 장악 범위 내 즉시 근접(근접전)'
      };
    }
    if (sit.canReachCharge) {
      return {
        order: '교전',
        plan: [`1) 돌격(돌격 · ${effMove + 2}")으로 가장 가까운 플레이어 장악 범위 진입`, '2) 근접(근접전 · 1AP) 즉시 실행 (스캔 마커 보유자 최우선 표적)'],
        why: `돌격 사거리(${effMove + 2}") 안에 플레이어가 있으므로 최단 경로 돌격 후 근접 공격을 가합니다. 미션 03 등에서는 스캔 마커를 든 모델이 최우선 표적입니다.${injNote}`,
        priorityStep: '사냥 2순위: 사거리 내 돌격 → 근접'
      };
    }
    return {
      order: '교전',
      plan: [`1) 재배치(${effMove}") + 질주(3")로 가장 가까운 플레이어에게 최대 접근`, '2) 3" 이내 접근 시 집게 꼬리(집게 꼬리 · 색적) 사격 가능'],
      why: `현재 돌격 거리가 닿지 않으므로 최대 이동(${effMove}"+3")으로 다음 운용에 돌격할 거리를 좁히며, 3" 내에 들어오면 은폐를 무시하는 집게 꼬리(색적)로 압박합니다.${injNote}`,
      priorityStep: '사냥 3순위: 최대 접근 (+3" 내 집게 꼬리)'
    };
  }

  if (arch === 'brawler') {
    if (sit.inEngagement) {
      return {
        order: '교전',
        plan: ['1) 근접(근접전 · 1AP) 즉시 실행 (앱이 타격/막기 자동 선택)', '2) 적을 처치했다면 남은 AP로 다음 적 또는 목표물 향해 재배치/질주'],
        why: `돌격형(돌격형) NPO는 근접 교전(1" 이내) 중일 때 후퇴하지 않고 즉시 근접전을 벌여 플레이어에게 피해를 누적시키는 것이 1순위 행동입니다.${injNote}`,
        priorityStep: '돌격형 1순위: 근접 교전 중 즉시 근접전'
      };
    }
    if (sit.canReachCharge) {
      return {
        order: '교전',
        plan: [`1) 돌격(돌격 · ${effMove + 2}")으로 가장 가까운 플레이어 1" 장악 범위 진입`, '2) 근접(근접전 · 1AP) 실행 (가장 가까운 적 · 체력 낮은 적 우선)'],
        why: `돌격 사거리(${effMove + 2}") 안에 적이 있으므로 사격보다 돌격+근접 연계를 우선합니다. 근접전으로 묶어 플레이어의 사격과 목표물 점령을 동시에 방해하기 때문입니다.${injNote}`,
        priorityStep: '돌격형 2순위: 돌격 → 근접(근접전)'
      };
    }
    if (sit.hasValidTarget) {
      return {
        order: '교전',
        plan: [`1) 재배치(${effMove}")로 가장 가까운 플레이어 방향 전진 (가능하면 엄폐 경유)`, '2) 보조 화기 사격(사격 · 1AP) 또는 질주(3")로 거리 단축'],
        why: `돌격 거리가 닿지 않아 먼저 전진해야 합니다. 전진 후 유효 사격 대상이 보이면 보조 화기로 견제하고, 다음 턴 확실한 돌격 각을 만듭니다.${injNote}`,
        priorityStep: '돌격형 3순위: 전진 재배치 → 견제 사격/질주'
      };
    }
    return {
      order: sit.hasCoverAhead ? '은폐 또는 교전' : '교전',
      plan: [`1) 재배치(${effMove}") + 질주(3")로 ${sit.nearObjective ? '목표물 및 ' : ''}플레이어 쪽 최단 접근`, '2) 전방 엄폐 지형 뒤에 정지해 다음 턴 돌격 대기'],
      why: `현재 돌격도 사격도 불가능하므로 재배치+질주(2AP)로 거리를 최대로 좁히되, 이동 중 엄폐 뒤에 멈춰 아군 사격 피해를 최소화합니다.${injNote}`,
      priorityStep: '돌격형 4순위: 엄폐 경유 최대 접근'
    };
  }

  // Marksman (사격형)
  if (sit.inEngagement) {
    return {
      order: '교전',
      plan: ['1) 근접 피해로 처치 가능하면 근접(근접전 · 1AP)', '2) 근접이 불리하면 후퇴(후퇴 · 2AP)로 1" 밖 엄폐 지점으로 이탈'],
      why: `사격형(사격형)은 근접전보다 사격에 특화되어 있습니다. 적 체력이 매우 낮아 마무리할 수 있을 때만 근접하고, 그렇지 않으면 후퇴(2AP)해 다음 턴 사격 각을 확보합니다.${injNote}`,
      priorityStep: '사격형 1순위: 근접 이탈(후퇴) 또는 마무리'
    };
  }
  if (sit.hasValidTarget) {
    return {
      order: '교전',
      plan: ['1) 유효 사격 대상(가장 가까운/부상 적은 적 우선)에게 사격(사격 · 1AP)', `2) 남은 1AP로 ${sit.hasCoverAhead ? '가장 가까운 엄폐/고지 뒤로 질주(3")/재배치' : (sit.nearObjective ? '목표물 2" 내 진입' : '사거리 유지 재배치')}`],
      why: `사격형(사격형)은 현재 위치에서 유효 대상을 쏠 수 있다면 교전 명령으로 사격을 최우선 실행합니다. 사격 후 남은 AP로 엄폐 뒤에 숨거나 목표물을 점령해 생존·득점을 동시에 챙깁니다.${injNote}`,
      priorityStep: '사격형 1순위: 사격 → 엄폐/목표물 이동'
    };
  }
  return {
    order: sit.hasCoverAhead ? '교전 또는 은폐' : '교전',
    plan: [`1) 재배치(${effMove}")로 유효 사선(시야)이 열리는 엄폐·고지 지점으로 이동`, '2) 사선이 열리면 즉시 사격(사격 · 1AP) / 안 열리면 질주(3")로 목표물·엄폐 확보'],
    why: `현재 위치에서 유효 대상이 없으므로 먼저 시야가 확보되는 엄폐 지점으로 이동합니다. 사격형 NPO는 개활지로 무작정 돌진하지 않고 사선과 엄폐를 동시에 만족하는 지점을 우선 선택합니다.${injNote}`,
    priorityStep: '사격형 2순위: 사선+엄폐 확보 이동 → 사격'
  };
}

function buildNpoAutoManualHtml(isDevlan = false) {
  return `
    <div class="npo-split-grid">
      <div class="npo-auto-box">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:900;margin-bottom:4px;">앱이 자동 처리</div>
        <div style="color:#cbd5e1;">
          • 방어 주사위 굴림 &amp; 엄폐·관통 상쇄 계산<br>
          • 근접전 타격/막기 AI 결정 + 이유 해설<br>
          • 체력·부상·혼미·처치 임무 점수 자동 갱신<br>
          ${isDevlan ? '• 데블란 1~13 덱 드로우 · 증원 주사위 · 대상 강조' : '• 교대 턴 전환 &amp; 준비 요원 상태 관리'}
        </div>
      </div>
      <div class="npo-manual-box">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:900;margin-bottom:4px;">플레이어가 수동 처리</div>
        <div style="color:#fde68a;">
          • 실제 테이블 위 미니어처 이동 및 엄폐 배치<br>
          • 자(인치)로 거리·1" 장악 범위·2" 목표물 실측<br>
          • 눈높이 시야선(시야)·경/고밀도 엄폐·차폐 판정<br>
          • 아래 NPO 추천에 따라 조종 창에서 행동 클릭
        </div>
      </div>
    </div>`;
}

function buildOpControlNpoInlineHtml(op) {
  const arch = detectNpoArchetype(op);
  const meta = getNpoArchetypeMeta(arch);
  const inj = op.currentWounds < (op.maxWounds / 2) && !(op.triggers && op.triggers.ignoreInj);
  const quickRes = evaluateNpoBehavior(arch, {
    inEngagement: false,
    hasValidTarget: true,
    canReachCharge: arch === 'brawler' || arch === 'red_terror_hunt',
    nearObjective: false,
    hasCoverAhead: true,
    isInjured: inj
  }, op);
  return `
    <div class="npo-reason-box space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span style="font-weight:900;font-size:12px;color:#e9d5ff;">NPO AI: ${esc(meta.name)}</span>
        <button type="button" class="btn btn-xs btn-orange shrink-0" style="min-height:26px;" onclick="openNpoGuideModal('${op.id}')">상황별 이유·자동/수동</button>
      </div>
      <div style="font-size:11px;color:#fff;"><b>추천:</b> ${esc(quickRes.priorityStep)}</div>
      <div style="font-size:10.5px;color:#cbd5e1;">
        <span style="color:var(--cyan);font-weight:800;">자동:</span> 방어·근접AI·피해계산 ·
        <span style="color:var(--orange);font-weight:800;">수동:</span> 테이블 이동·거리·시야 확인
      </div>
    </div>`;
}

function openNpoGuideModal(opId = '') {
  const enOps = (state.teams && state.teams.enemy && state.teams.enemy.operatives) || [];
  let op = opId ? getOp(opId, 'enemy') : null;
  if (!op) {
    op = enOps.find(o => o.currentWounds > 0 && o.ready) || enOps.find(o => o.currentWounds > 0) || null;
  }
  npoGuideState.opId = op ? op.id : '';
  npoGuideState.archetype = op ? detectNpoArchetype(op) : (state.appMode === 'devlan' ? 'red_terror_hunt' : 'marksman');
  npoGuideState.sit.isInjured = !!(op && op.currentWounds < (op.maxWounds / 2) && !(op.triggers && op.triggers.ignoreInj));
  document.getElementById('modal-npo-guide').classList.remove('hidden');
  renderNpoGuideModal();
}

function closeNpoGuideModal() {
  document.getElementById('modal-npo-guide').classList.add('hidden');
}

function selectNpoGuideOp(opId) {
  npoGuideState.opId = opId;
  const op = getOp(opId, 'enemy');
  if (op) {
    npoGuideState.archetype = detectNpoArchetype(op);
    npoGuideState.sit.isInjured = op.currentWounds < (op.maxWounds / 2) && !(op.triggers && op.triggers.ignoreInj);
  }
  renderNpoGuideModal();
}

function setNpoGuideArchetype(arch) {
  npoGuideState.archetype = arch;
  renderNpoGuideModal();
}

function toggleNpoGuideSit(key) {
  npoGuideState.sit[key] = !npoGuideState.sit[key];
  renderNpoGuideModal();
}

function renderNpoGuideModal() {
  const body = document.getElementById('ng-body');
  if (!body) return;
  const enOps = (state.teams && state.teams.enemy && state.teams.enemy.operatives) || [];
  const aliveEn = enOps.filter(o => o.currentWounds > 0);
  const op = npoGuideState.opId ? getOp(npoGuideState.opId, 'enemy') : null;
  const arch = npoGuideState.archetype;
  const meta = getNpoArchetypeMeta(arch);
  const res = evaluateNpoBehavior(arch, npoGuideState.sit, op);

  body.innerHTML = `
    ${buildNpoAutoManualHtml(state.appMode === 'devlan')}

    <div class="card space-y-2" style="padding:10px;">
      <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">1. 대상 NPO 및 성향(Archetype) 선택</div>
      ${aliveEn.length ? `
        <select onchange="selectNpoGuideOp(this.value)" style="min-height:36px;font-size:12px;">
          <option value="">-- 직접 성향 선택 (특정 모델 미지정) --</option>
          ${aliveEn.map(o => `<option value="${o.id}" ${o.id===npoGuideState.opId?'selected':''}>${esc(o.name)} (${o.currentWounds}/${o.maxWounds}W · ${o.aiType || o.role || 'NPO'})</option>`).join('')}
        </select>` : ''}
      <div class="grid-2">
        ${['marksman','brawler','red_terror_hunt','red_terror_lurk'].map(k => {
          const m = getNpoArchetypeMeta(k);
          return `<button type="button" class="btn btn-xs ${arch===k?'btn-orange':''}" style="min-height:34px;" onclick="setNpoGuideArchetype('${k}')">${m.icon} ${m.name}</button>`;
        }).join('')}
      </div>
      <div style="font-size:11px;color:var(--muted);">${esc(meta.rule)}</div>
    </div>

    <div class="card space-y-2" style="padding:10px;">
      <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">2. 현재 테이블 상황 체크 (터치 시 추천·이유 즉시 갱신)</div>
      <div class="tactical-chips">
        <button type="button" class="t-chip ${npoGuideState.sit.inEngagement?'active-orange':''}" onclick="toggleNpoGuideSit('inEngagement')">1" 근접 교전 중</button>
        <button type="button" class="t-chip ${npoGuideState.sit.hasValidTarget?'active-cyan':''}" onclick="toggleNpoGuideSit('hasValidTarget')">유효 사격 대상 있음</button>
        <button type="button" class="t-chip ${npoGuideState.sit.canReachCharge?'active-orange':''}" onclick="toggleNpoGuideSit('canReachCharge')">돌격 사거리(M+2") 내 적</button>
        <button type="button" class="t-chip ${npoGuideState.sit.hasCoverAhead?'active-cyan':''}" onclick="toggleNpoGuideSit('hasCoverAhead')">주변 엄폐 지형 있음</button>
        <button type="button" class="t-chip ${npoGuideState.sit.nearObjective?'active-purple':''}" onclick="toggleNpoGuideSit('nearObjective')">목표물 근처</button>
        <button type="button" class="t-chip ${npoGuideState.sit.isInjured?'active-orange':''}" onclick="toggleNpoGuideSit('isInjured')">부상 (M -2" · 명중+1)</button>
      </div>
    </div>

    <div class="npo-reason-box space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span style="font-weight:900;font-size:13px;color:#fff;">추천 행동 &amp; 결정 이유 해설</span>
        <span class="badge badge-purple">${esc(res.priorityStep)}</span>
      </div>
      <div style="font-size:11.5px;color:#fde68a;"><b>권장 명령:</b> ${esc(res.order)}</div>
      <div class="op-section-box space-y-1" style="font-size:11.5px;color:#fff;">
        ${res.plan.map(p => `<div>• <b>${esc(p)}</b></div>`).join('')}
      </div>
      <div style="font-size:11.5px;color:#e9d5ff;line-height:1.55;">
        <b>왜 이 행동을 선택했나요?</b><br>${esc(res.why)}
      </div>
    </div>
  `;
}


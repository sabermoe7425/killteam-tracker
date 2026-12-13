/* ============================================================================
   KILL TEAM 3RD (KT24) v6.11 - 코어 애플리케이션 로직 모듈 (app.js)
   상태 관리 / 로스터 / 3탭 요원 조종 창 / 전투 해결기 / 트리거 / 토큰 허브 / 사진 / 저장 슬롯
   * 분리 모듈: devlan.js (테러 온 데블란 PvE) · tutorial.js (라이트 룰 튜토리얼) *
   ============================================================================ */

const STORAGE_KEY = 'kt_tactical_v4';
const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const jsStr = (s) => esc(String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, ' '));
const rollD6 = () => Math.floor(Math.random() * 6) + 1;
const rollD3 = () => Math.floor(Math.random() * 3) + 1;

function lookupRuleInfo(kind, rawText) {
  const clean = String(rawText || '').trim();
  if (!clean) return { cat: '규칙 설명', title: '정보 없음', desc: '등록된 설명이 없습니다.' };

  if (kind === 'weapon') {
    for (const p of WEAPON_RULE_PATTERNS) {
      const m = clean.match(p.re);
      if (m) {
        const res = p.fn(m);
        return { cat: '무기 특수 규칙', title: res.title, desc: res.desc };
      }
    }
    return { cat: '무기 특수 규칙', title: clean, desc: `'${clean}' 무기 특수 규칙입니다. 무기 프로필의 조건에 맞춰 전투 해결기에서 적용하세요.` };
  }

  // Trait lookup (exact -> normalized prefix)
  if (TRAIT_GLOSSARY[clean]) {
    return { cat: '유닛 특성', title: clean, desc: TRAIT_GLOSSARY[clean] };
  }
  const stripped = clean.replace(/^[⚠️💉💥🪂✈️✨☆🦂🕳️🌋♻️🛡️⬆️💀🤖]+\s*/g, '').replace(/\s*\([^)]*\)$/, '').trim();
  if (TRAIT_GLOSSARY[stripped]) {
    return { cat: '유닛 특성', title: clean, desc: TRAIT_GLOSSARY[stripped] };
  }
  for (const [k, v] of Object.entries(TRAIT_GLOSSARY)) {
    if (clean.includes(k) || k.includes(stripped)) {
      return { cat: '유닛 특성', title: clean, desc: v };
    }
  }
  return { cat: '유닛 특성', title: clean, desc: `'${clean}' 유닛 고유 특성입니다. 해당 팩션의 데이터카드 조건에 따라 발동합니다.` };
}

function openRulePopup(kind, text, ev) {
  if (ev) ev.stopPropagation();
  const info = lookupRuleInfo(kind, text);
  document.getElementById('ri-cat').textContent = info.cat;
  document.getElementById('ri-title').textContent = info.title;
  document.getElementById('ri-body').innerHTML = `
    <div style="font-size:13px;line-height:1.55;color:#e2e8f0;">${esc(info.desc)}</div>
  `;
  document.getElementById('modal-rule-info').classList.remove('hidden');
}

function closeRulePopup() {
  document.getElementById('modal-rule-info').classList.add('hidden');
}

function renderWeaponRuleChipsHtml(wrStr) {
  if (!wrStr || wrStr === '-') return '';
  const parts = String(wrStr).split(',').map(s => s.trim()).filter(Boolean);
  return `<div class="flex gap-1 mt-1" style="flex-wrap:wrap;">${parts.map(p =>
    `<button type="button" class="rule-pill rule-pill-orange" onclick="openRulePopup('weapon','${esc(p).replace(/'/g,"\\'")}',event)">${esc(p)}</button>`
  ).join('')}</div>`;
}

// ============================================================================
// 2-D. 전 9개 킬팀 공격·방어 관여 특성 발동 확인 시스템
// ============================================================================
function getTpUsed(team, key) {
  if (!team.tpUses) team.tpUses = {};
  return team.tpUses[key] || 0;
}
function markTpUsed(team, key) {
  if (!team.tpUses) team.tpUses = {};
  team.tpUses[key] = (team.tpUses[key] || 0) + 1;
}

function getAbilityUseKey(ab, op) {
  return ab.perOp && op ? `${ab.id}_${op.id}` : ab.id;
}

function getAbilityStatus(ab, team, op) {
  const key = getAbilityUseKey(ab, op);
  const used = getTpUsed(team, key);
  const presc = team.prescience || 0;
  if (ab.usesPrescience) {
    const remTurn = Math.max(0, ab.maxPerTp - used);
    return {
      canUse: remTurn > 0 && presc > 0,
      badge: `턴당 ${remTurn}/${ab.maxPerTp} · 예지 ${presc}pt`,
      exhaustedReason: remTurn <= 0 ? '이번 TP 사용 완료 (0/1)' : (presc <= 0 ? '예지 포인트 부족 (0 pt)' : '')
    };
  }
  if (ab.maxPerTp === null) {
    return { canUse: true, badge: '조건부 상시', exhaustedReason: '' };
  }
  const rem = Math.max(0, ab.maxPerTp - used);
  return {
    canUse: rem > 0,
    badge: `이번 TP ${rem}/${ab.maxPerTp}`,
    exhaustedReason: rem <= 0 ? `이번 TP 사용 완료 (0/${ab.maxPerTp})` : ''
  };
}

let abilityQueue = null;

function collectMatchingAbilities(teamKey, op, phase, mode, extraCtx = {}) {
  const team = state.teams[teamKey];
  if (!team || !op) return [];
  const ctx = { team, teamKey, op, phase, mode, ...extraCtx };
  return FACTION_COMBAT_ABILITIES.filter(ab => {
    if (ab.factionId !== team.factionId) return false;
    if (ab.phase !== phase) return false;
    if (ab.mode !== 'any' && ab.mode !== mode) return false;
    try { return !!ab.match(ctx); } catch (e) { return false; }
  });
}

function openAbilityConfirmQueue(items, ctx, onDone) {
  if (!items || !items.length) {
    if (onDone) onDone();
    return;
  }
  abilityQueue = { items, idx: 0, ctx, onDone };
  document.getElementById('modal-ability-confirm').classList.remove('hidden');
  renderAbilityConfirmModal();
}

function renderAbilityConfirmModal() {
  if (!abilityQueue) return;
  const ab = abilityQueue.items[abilityQueue.idx];
  if (!ab) {
    const cb = abilityQueue.onDone;
    abilityQueue = null;
    document.getElementById('modal-ability-confirm').classList.add('hidden');
    if (cb) cb();
    return;
  }
  const { team, op } = abilityQueue.ctx;
  const st = getAbilityStatus(ab, team, op);
  const phaseLabel = ab.phase === 'attack' ? '공격 특성 발동 확인' : (ab.phase === 'defense' ? '방어 특성 발동 확인' : '피격 방어 특성 발동 확인');

  document.getElementById('ac-sub').textContent = `${phaseLabel} (${abilityQueue.idx + 1}/${abilityQueue.items.length}) · TP ${state.tp}`;
  document.getElementById('ac-title').textContent = ab.name;
  document.getElementById('ac-body').innerHTML = `
    <div class="ability-confirm-card space-y-2">
      <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
        <span style="font-weight:900;font-size:14px;color:#fff;">${esc(op.name)}</span>
        <span class="badge ${st.canUse ? 'badge-emerald' : 'badge-soft-red'} mono">${esc(st.badge)}</span>
      </div>
      <div style="font-size:13px;color:#e2e8f0;line-height:1.5;">
        <b>효과:</b> ${esc(ab.effect)}
      </div>
      <div class="ability-restriction">
        <b>⚠️ 제한 사항:</b> ${esc(ab.restriction)}
      </div>
      ${!st.canUse ? `<div class="badge badge-soft-red w-full" style="justify-content:center;padding:6px;">⛔ ${esc(st.exhaustedReason)} — 다음 TP에 자동 초기화</div>` : ''}
    </div>
    <div class="text-center" style="font-size:13px;font-weight:800;color:var(--orange);">이 특성을 발동시키겠습니까?</div>
    <div class="grid-2">
      <button class="btn" onclick="resolveAbilityConfirm(false)">❌ 발동 안 함</button>
      <button class="btn btn-orange" ${st.canUse ? '' : 'disabled'} onclick="resolveAbilityConfirm(true)">⚡ 발동하기</button>
    </div>
  `;
}

function resolveAbilityConfirm(activate) {
  if (!abilityQueue) return;
  const ab = abilityQueue.items[abilityQueue.idx];
  const ctx = abilityQueue.ctx;
  if (activate && ab) {
    const st = getAbilityStatus(ab, ctx.team, ctx.op);
    if (st.canUse) {
      ab.apply(ctx);
      saveState();
      renderTracker();
      if (combat) renderCombat();
    }
  }
  abilityQueue.idx += 1;
  renderAbilityConfirmModal();
}

function skipAllAbilityConfirms() {
  if (!abilityQueue) {
    document.getElementById('modal-ability-confirm').classList.add('hidden');
    return;
  }
  const cb = abilityQueue.onDone;
  abilityQueue = null;
  document.getElementById('modal-ability-confirm').classList.add('hidden');
  if (cb) cb();
}

function adjustPrescience(teamKey, delta) {
  const t = state.teams[teamKey];
  if (!t) return;
  t.prescience = Math.max(0, (t.prescience || 0) + delta);
  saveState();
  renderTracker();
}

function rerollPrescienceD3(teamKey) {
  const t = state.teams[teamKey];
  if (!t) return;
  t.prescience = rollD3();
  saveState();
  renderTracker();
  toast(`🔮 비저너리 예지 D3 굴림: ${t.prescience} 포인트 획득!`);
}




// ============================================================================
// 2-E. 토큰 대체 시스템 상수 & 헬퍼 (식별 색상 / Kill Op / 공용 장비 / 맵 마커 / 1회용)
// ============================================================================
const MODEL_COLOR_PALETTE = [
  { hex: '', name: '없음' },
  { hex: '#ef4444', name: '빨강' },
  { hex: '#3b82f6', name: '파랑' },
  { hex: '#eab308', name: '노랑' },
  { hex: '#22c55e', name: '초록' },
  { hex: '#f97316', name: '주황' },
  { hex: '#a855f7', name: '보라' },
  { hex: '#ec4899', name: '분홍' },
  { hex: '#f8fafc', name: '하양' }
];

const KT24_KILL_THRESHOLDS = {
  5: [1, 2, 3, 4, 5],
  6: [1, 2, 4, 5, 6],
  7: [1, 3, 4, 6, 7],
  8: [2, 3, 5, 6, 8],
  9: [2, 4, 5, 7, 9],
  10: [2, 4, 6, 8, 10],
  11: [2, 4, 7, 9, 11],
  12: [2, 5, 7, 10, 12],
  13: [3, 5, 8, 10, 13],
  14: [3, 6, 8, 11, 14]
};

function defaultTeamEquip() {
  return [
    { id: 'frag', name: '프래그 수류탄', icon: '💥', count: 2, max: 2, desc: 'Range 6", Blast 2", 4A 4+ 2/4' },
    { id: 'krak', name: '크랙 수류탄', icon: '🎯', count: 2, max: 2, desc: 'Range 6", Piercing 1, 4A 4+ 4/5' },
    { id: 'smoke', name: '연막탄 (Smoke)', icon: '💨', count: 2, max: 2, isSmoke: true, desc: '사용 시 반경 1" 연막 구역 자동 등록 (다음 TP 소멸 체크)' },
    { id: 'stun', name: '섬광탄 (Stun)', icon: '⚡', count: 2, max: 2, isStun: true, desc: 'Range 6", 유효 타겟 2+ / 그 외 3+ 시 기절(APL -1) [26.12 패치]' }
  ];
}

function defaultTeamScores() {
  return {
    crit: 0,
    tac: 0,
    primary: '',
    primaryLocked: false,
    primaryRevealed: false,
    tacArchetype: '',
    tacOpId: '',
    tacRevealed: false,
    tacProgress: {},
    tacTrack: { kills: 0, objectives: 0, positions: 0, actions: 0, note: '' },
    manualOffset: 0
  };
}

function defaultMissionState() {
  return {
    pack: '2026',
    critOpId: '',
    critClaimed: { my: {}, enemy: {} },
    critActionCounts: { my: {}, enemy: {} },
    stakeTarget: { my: null, enemy: null },
    orbObjId: 2,
    disabledObjId: null
  };
}

function defaultBoardState() {
  return {
    objectives: [
      { id: 1, label: '목표물 1', owner: 'none', securedBy: 'none', tx: false },
      { id: 2, label: '목표물 2', owner: 'none', securedBy: 'none', tx: false },
      { id: 3, label: '목표물 3', owner: 'none', securedBy: 'none', tx: false }
    ],
    smokes: [],
    markers: []
  };
}

function getActiveOpsPack() {
  const pid = (state && state.mission && state.mission.pack) || '2026';
  return (typeof APPROVED_OPS_PACKS !== 'undefined' && APPROVED_OPS_PACKS[pid])
    ? APPROVED_OPS_PACKS[pid]
    : APPROVED_OPS_PACKS['2026'];
}

function getActiveCritOp() {
  const pack = getActiveOpsPack();
  const cid = state && state.mission && state.mission.critOpId;
  if (!cid || !pack) return null;
  return pack.critOps.find(c => c.id === cid) || null;
}

function getTeamTacOp(teamKey) {
  const pack = getActiveOpsPack();
  const t = state && state.teams && state.teams[teamKey];
  const tid = t && t.scores && t.scores.tacOpId;
  if (!tid || !pack) return null;
  return pack.tacOps.find(x => x.id === tid) || null;
}

function recalcTeamMissionScores(teamKey) {
  const team = state && state.teams && state.teams[teamKey];
  if (!team) return;
  if (!team.scores) team.scores = defaultTeamScores();

  // Crit Op VP: 미션이 선택되어 있고 조건 기록이 있으면 자동 합산 (최대 6)
  const critOp = getActiveCritOp();
  if (critOp && state.mission && state.mission.critClaimed && state.mission.critClaimed[teamKey]) {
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
  if (!critOp) return { met: false, reason: '먼저 Crit Op 미션을 선택하세요.' };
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
        ? { met: true, reason: `TP ${tp} 미션 액션 ${myActCnt}회 수행 완료` }
        : { met: false, reason: `TP ${tp} 미션 액션 ${myActCnt}/${chk.min || 1}회 (미션 액션 먼저 기록)` };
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
      if (!stId) return { met: false, reason: '전략 페이즈에서 선포(Stake Claim) 목표물을 먼저 지정하세요.' };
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
        ? { met: true, reason: `액션 ${myActCnt}회 & 점령 ${myCtrl}개 충족` }
        : { met: false, reason: `미션 액션(${myActCnt}/${chk.minAction||1}) 및 점령(${myCtrl}/${chk.minCtrl||1}) 모두 충족 필요` };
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
        ? { met: true, reason: `정렬 점령 ${myTxCtrl}개 · 정렬 액션 ${myActCnt}회` }
        : { met: false, reason: `정렬된 목표물 점령 또는 Align 액션 수행 필요` };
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
    case 'signal_first':
      return (myTxCtrl >= 1 || (myActCnt >= 1 && myCtrl >= 2))
        ? { met: true, reason: `활성 목표물 점령 ${myTxCtrl}개 · Direct Signal(${myActCnt}회/점령 ${myCtrl})` }
        : { met: false, reason: `활성 목표물 1개 점령 또는 2개 이상 점령 중 Direct Signal 수행 필요` };
    case 'signal_second':
      return ((myActCnt >= 1 && myCtrl >= 3) || (myTxCtrl >= 1 && myActCnt >= 1 && myCtrl >= 2))
        ? { met: true, reason: `신호 펄스 2차 조건 충족 (점령 ${myCtrl} · 활성 ${myTxCtrl} · 신호 ${myActCnt})` }
        : { met: false, reason: `3개 전부 점령 Direct Signal 또는 활성 점령 + Direct Signal 동시 충족 필요` };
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
  const lm = s.match(/limited\s*(\d+)/);
  if (lm) return parseInt(lm[1], 10);
  if (s.includes('concealed position')) return 1;
  return 0;
}

function getWeaponRemUses(op, prof) {
  const limit = getWeaponLimit(prof && prof.wr);
  if (!limit) return null;
  const used = (op && op.limitedUsed && op.limitedUsed[prof.name]) || 0;
  return { limit, used, rem: Math.max(0, limit - used) };
}

function isExpendableOp(op) {
  if (!op) return false;
  if (op.tplKey === 'sp_beacon') return true;
  const tags = (op.triggers && Array.isArray(op.triggers.tags)) ? op.triggers.tags : [];
  return tags.includes('소모품');
}

function countKillOpEligible(ops) {
  return (Array.isArray(ops) ? ops : []).filter(o => !isExpendableOp(o)).length;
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

function ensureOpStatusFields(o) {
  if (!o.statusTags) o.statusTags = {};
  ['cover','vantage','aura','guard','stunned','poisoned','carrying'].forEach(k => {
    if (typeof o.statusTags[k] !== 'boolean') o.statusTags[k] = false;
  });
  if (typeof o.counteracted !== 'boolean') o.counteracted = false;
  if (typeof o.counteracting !== 'boolean') o.counteracting = false;
  if (typeof o.lastShotWasBolt !== 'boolean') o.lastShotWasBolt = false;
  if (!Array.isArray(o.shotBoltLog)) o.shotBoltLog = [];
  if (!o.limitedUsed || typeof o.limitedUsed !== 'object') o.limitedUsed = {};
  if (typeof o.markerColor !== 'string') o.markerColor = '';
  if (typeof o.markerTag !== 'string') o.markerTag = '';
  if (typeof o.heavyShotType !== 'string') o.heavyShotType = '';
  if (typeof o.actSnapshot === 'undefined') o.actSnapshot = null;
  if (!Array.isArray(o.apHistory)) o.apHistory = [];
  if (typeof o.endRemAp !== 'number') o.endRemAp = 0;
  if (typeof o.poisonCheckedTp !== 'number') o.poisonCheckedTp = 0;
}


// ============================================================================
// 2-F. 요원 사진 저장소 (IndexedDB · 미등록 시 기존 UI 100% 유지)
// ============================================================================
const PORTRAIT_DB_NAME = 'kt_portraits_v1';
const PORTRAIT_STORE_NAME = 'images';
let portraitCache = {};
let portraitDbReady = false;
let pendingOpPhoto = undefined; // undefined=변경없음, ''=삭제, 'data:...'=새 사진

function openPortraitDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { resolve(null); return; }
    try {
      const req = indexedDB.open(PORTRAIT_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PORTRAIT_STORE_NAME)) {
          db.createObjectStore(PORTRAIT_STORE_NAME);
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = () => resolve(null);
    } catch (err) { resolve(null); }
  });
}

async function initPortraitStore() {
  try {
    const db = await openPortraitDB();
    if (!db) { portraitDbReady = true; return; }
    await new Promise((resolve) => {
      const tx = db.transaction(PORTRAIT_STORE_NAME, 'readonly');
      const store = tx.objectStore(PORTRAIT_STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          if (typeof cursor.value === 'string') portraitCache[cursor.key] = cursor.value;
          cursor.continue();
        } else {
          resolve();
        }
      };
      req.onerror = () => resolve();
    });
    portraitDbReady = true;
    if (getPortraitCount() > 0) refreshActiveViewForPortraits();
  } catch (e) {
    portraitDbReady = true;
  }
}

async function savePortraitEntries(map) {
  const entries = Object.entries(map || {}).filter(([k, v]) => k && typeof v === 'string' && v.startsWith('data:image/'));
  if (!entries.length) return 0;
  entries.forEach(([k, v]) => { portraitCache[k] = v; });
  try {
    const db = await openPortraitDB();
    if (db) {
      await new Promise((resolve) => {
        const tx = db.transaction(PORTRAIT_STORE_NAME, 'readwrite');
        const store = tx.objectStore(PORTRAIT_STORE_NAME);
        entries.forEach(([k, v]) => store.put(v, k));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch (e) {}
  return entries.length;
}

async function deletePortraitKeys(keys) {
  const arr = Array.isArray(keys) ? keys : [keys];
  arr.forEach(k => { delete portraitCache[k]; });
  try {
    const db = await openPortraitDB();
    if (db) {
      await new Promise((resolve) => {
        const tx = db.transaction(PORTRAIT_STORE_NAME, 'readwrite');
        const store = tx.objectStore(PORTRAIT_STORE_NAME);
        arr.forEach(k => store.delete(k));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch (e) {}
}

async function clearAllPortraitsStore() {
  portraitCache = {};
  try {
    const db = await openPortraitDB();
    if (db) {
      await new Promise((resolve) => {
        const tx = db.transaction(PORTRAIT_STORE_NAME, 'readwrite');
        tx.objectStore(PORTRAIT_STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch (e) {}
}

function getPortraitCount() {
  return Object.keys(portraitCache).length;
}

function refreshActiveViewForPortraits() {
  if (currentActiveView === 'home') renderHome();
  else if (currentActiveView === 'guide') renderGuideView();
  else if (state.view === 'factions') renderFactions();
  else if (state.view === 'roster') renderRoster();
  else if (state.view === 'tracker') renderTracker();
  if (opControlCtx) renderOpControlModal();
}

function resolveTemplatePortraitKey(tpl) {
  if (!tpl || !tpl.key) return '';
  const selMap = (draft && draft.slotSelections && draft.slotSelections[tpl.key]) || {};
  for (const s of (tpl.slots || [])) {
    const optId = selMap[s.id] || s.selected;
    const varKey = `${tpl.key}__${optId}`;
    if (portraitCache[varKey]) return varKey;
  }
  return portraitCache[tpl.key] ? tpl.key : '';
}

function resolveOpTplKey(op, team) {
  if (!op) return '';
  if (op.tplKey) return op.tplKey;
  const f = team && team.factionId && FACTIONS[team.factionId];
  if (!f) return '';
  const baseName = String(op.name || '').replace(/\s*#\d+$/, '').trim();
  const found = [...(f.leaders || []), ...(f.pool || [])].find(t => t.name === baseName);
  return found ? found.key : '';
}

function resolveOperativePortraitKey(op, team) {
  if (!op) return '';
  const customKey = `op__${op.id}`;
  if (portraitCache[customKey]) return customKey;
  const tplKey = resolveOpTplKey(op, team);
  if (!tplKey) return '';
  for (const s of (op.slots || [])) {
    if (s.selected) {
      const varKey = `${tplKey}__${s.selected}`;
      if (portraitCache[varKey]) return varKey;
    }
  }
  return portraitCache[tplKey] ? tplKey : '';
}

function openPortraitPreview(key, title, ev) {
  if (ev) ev.stopPropagation();
  const src = portraitCache[key];
  if (!src) return;
  document.getElementById('pp-title').textContent = title || '요원 사진';
  document.getElementById('pp-img').src = src;
  document.getElementById('modal-portrait-preview').classList.remove('hidden');
}

function closePortraitPreview() {
  document.getElementById('modal-portrait-preview').classList.add('hidden');
}

function openPortraitModal() {
  document.getElementById('modal-portraits').classList.remove('hidden');
  renderPortraitModal();
}

function closePortraitModal() {
  document.getElementById('modal-portraits').classList.add('hidden');
}

function renderPortraitModal() {
  const total = getPortraitCount();
  const body = document.getElementById('portrait-modal-body');

  // 팩션별 등록 현황 집계
  const rows = [];
  Object.values(FACTIONS).forEach(f => {
    const tplKeys = [...(f.leaders || []), ...(f.pool || [])].map(t => t.key);
    const matchedKeys = Object.keys(portraitCache).filter(k =>
      k === `faction__${f.id}` || tplKeys.some(tk => k === tk || k.startsWith(tk + '__'))
    );
    if (matchedKeys.length > 0) {
      rows.push({ id: f.id, name: f.name, count: matchedKeys.length, total: tplKeys.length, keys: matchedKeys });
    }
  });
  const customKeys = Object.keys(portraitCache).filter(k => k.startsWith('op__'));

  body.innerHTML = `
    <div class="card space-y-2" style="padding:12px;">
      <div class="flex items-center justify-between">
        <span style="font-weight:800;font-size:13px;color:#fff;">저장된 요원 사진</span>
        <span class="badge ${total > 0 ? 'badge-emerald' : ''} mono">${total}장</span>
      </div>
      <div style="font-size:11px;color:var(--muted);line-height:1.45;">
        사진을 등록하지 않으면 기존 화면 그대로 유지됩니다.<br>
        사진 팩(<code>.json</code>)은 이 기기 브라우저에만 저장되며, 새 팩을 불러와도 기존 사진에 자동 병합됩니다.
      </div>
      <div class="grid-3 mt-2">
        <button class="btn btn-xs btn-cyan" onclick="document.getElementById('portrait-pack-input').click()">📥 불러오기</button>
        <button class="btn btn-xs btn-ghost-orange" ${total === 0 ? 'disabled' : ''} onclick="exportPortraitPack()">📤 백업</button>
        <button class="btn btn-xs btn-ghost-red" ${total === 0 ? 'disabled' : ''} onclick="confirmClearPortraits()">🗑️ 비우기</button>
      </div>
    </div>

    ${rows.length || customKeys.length ? `
      <div class="card space-y-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">등록된 사진 목록</div>
        ${rows.map(r => `
          <div class="flex items-center justify-between gap-2" style="padding:6px 8px;background:var(--deep);border:1px solid var(--border);border-radius:9px;">
            <div class="flex items-center gap-2 flex-1" style="min-width:0;">
              ${getFactionIconHtml(r.id, true)}
              <span style="font-weight:800;font-size:12px;color:#fff;" class="truncate">${esc(r.name)}</span>
              <span class="badge badge-emerald mono">${r.count}장</span>
            </div>
            <button class="btn btn-xs btn-ghost-red shrink-0" onclick="deleteFactionPortraits('${r.id}')">삭제</button>
          </div>
        `).join('')}
        ${customKeys.length ? `
          <div class="flex items-center justify-between gap-2" style="padding:6px 8px;background:var(--deep);border:1px solid var(--border);border-radius:9px;">
            <span style="font-weight:800;font-size:12px;color:#fff;">📷 개별 등록 사진</span>
            <span class="badge badge-cyan mono">${customKeys.length}장</span>
          </div>
        ` : ''}
      </div>
    ` : `
      <div class="text-center" style="padding:10px;font-size:11px;color:var(--dim);">
        등록된 사진이 없습니다. 요원 편집(✎)에서 개별 등록하거나 사진 팩(.json)을 불러올 수 있습니다.
      </div>
    `}
  `;
}

async function handlePortraitPackImport(ev) {
  const file = ev.target && ev.target.files && ev.target.files[0];
  if (ev.target) ev.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const imgMap = (parsed && parsed.images && typeof parsed.images === 'object') ? parsed.images : parsed;
    if (!imgMap || typeof imgMap !== 'object') throw new Error('invalid');
    const added = await savePortraitEntries(imgMap);
    if (added === 0) {
      toast('⚠️ 불러올 수 있는 이미지 데이터가 없습니다.');
      return;
    }
    renderPortraitModal();
    refreshActiveViewForPortraits();
    toast(`🖼️ 요원 사진 ${added}장 불러오기 완료! (총 ${getPortraitCount()}장)`);
  } catch (e) {
    toast('⚠️ 올바른 사진 팩(.json) 파일이 아닙니다.');
  }
}

function exportPortraitPack() {
  const total = getPortraitCount();
  if (total === 0) { toast('백업할 사진이 없습니다.'); return; }
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    count: total,
    images: portraitCache
  };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kt_portraits_${total}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`📤 요원 사진 ${total}장 백업 파일 다운로드 시작!`);
}

function deleteFactionPortraits(fid) {
  const f = FACTIONS[fid];
  if (!f) return;
  const tplKeys = [...(f.leaders || []), ...(f.pool || [])].map(t => t.key);
  const keys = Object.keys(portraitCache).filter(k =>
    k === `faction__${f.id}` || tplKeys.some(tk => k === tk || k.startsWith(tk + '__'))
  );
  openConfirm('사진 삭제', `'${f.name}' 사진 ${keys.length}장을 삭제할까요?`, async () => {
    await deletePortraitKeys(keys);
    renderPortraitModal();
    refreshActiveViewForPortraits();
    toast(`🗑️ ${f.name} 사진 삭제됨`);
  });
}

function confirmClearPortraits() {
  openConfirm('요원 사진 전체 비우기', `이 기기에 저장된 요원 사진 ${getPortraitCount()}장을 모두 삭제하고 기본 UI로 되돌릴까요?`, async () => {
    await clearAllPortraitsStore();
    renderPortraitModal();
    refreshActiveViewForPortraits();
    toast('🗑️ 저장된 요원 사진을 모두 비웠습니다.');
  });
}

function compressImageFile(file, maxDim = 320, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        let out = '';
        try { out = canvas.toDataURL('image/webp', quality); } catch (e) {}
        if (!out || !out.startsWith('data:image/webp')) {
          out = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(out);
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleOpPhotoSelect(ev) {
  const file = ev.target && ev.target.files && ev.target.files[0];
  if (ev.target) ev.target.value = '';
  if (!file) return;
  try {
    pendingOpPhoto = await compressImageFile(file, 320, 0.82);
    renderOpModalPhotoPreview();
    toast('📷 사진 준비 완료! [저장하기]를 누르면 적용됩니다.');
  } catch (e) {
    toast('⚠️ 이미지를 불러오지 못했습니다.');
  }
}

function removeCurrentOpPhoto() {
  pendingOpPhoto = '';
  renderOpModalPhotoPreview();
  toast('사진 삭제 예약됨 ([저장하기]를 누르면 반영)');
}

function renderOpModalPhotoPreview() {
  const opId = document.getElementById('op-id').value;
  const existing = opId ? (portraitCache[`op__${opId}`] || '') : '';
  const src = pendingOpPhoto !== undefined ? pendingOpPhoto : existing;
  const prevEl = document.getElementById('op-photo-preview');
  const stEl = document.getElementById('op-photo-status');
  const delBtn = document.getElementById('op-photo-del');
  if (!prevEl || !stEl || !delBtn) return;
  if (src) {
    prevEl.innerHTML = `<img class="op-portrait-xs" src="${src}" alt="미리보기">`;
    prevEl.classList.remove('hidden');
    stEl.textContent = '개별 사진 적용 중';
    delBtn.classList.remove('hidden');
  } else {
    prevEl.innerHTML = '';
    prevEl.classList.add('hidden');
    stEl.textContent = '미등록 시 기본 UI 유지';
    delBtn.classList.add('hidden');
  }
}

let isForceRefreshing = false;
let swRegistration = null;

function updateOfflinePillUi() {
  const pill = document.getElementById('home-offline-pill');
  if (!pill) return;
  if (!navigator.onLine) {
    pill.textContent = '✈️ 오프라인 모드 실행 중 (와이파이 없이 정상 작동)';
    pill.className = 'home-offline-pill ready';
  } else if (swRegistration || (navigator.serviceWorker && navigator.serviceWorker.controller)) {
    pill.textContent = '📡 오프라인 모드 사용 가능 (인터넷 연결 없이 실행 가능)';
    pill.className = 'home-offline-pill ready';
  } else if (window.location.protocol === 'file:') {
    pill.textContent = '📁 로컬 파일 모드 실행 중 (데이터 기기 내부 자동 저장)';
    pill.className = 'home-offline-pill';
  } else {
    pill.textContent = '📡 오프라인 캐시 준비 중... (최초 1회 접속 시 자동 저장)';
    pill.className = 'home-offline-pill';
  }
}

function registerOfflineServiceWorker() {
  if (!('serviceWorker' in navigator)) { updateOfflinePillUi(); return; }
  if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    updateOfflinePillUi();
    return;
  }
  navigator.serviceWorker.register('./sw.js?v=6.11')
    .then((reg) => {
      swRegistration = reg;
      updateOfflinePillUi();
    })
    .catch(() => { updateOfflinePillUi(); });
  window.addEventListener('online', updateOfflinePillUi);
  window.addEventListener('offline', updateOfflinePillUi);
}

async function forceRefreshApp() {
  isForceRefreshing = true;
  saveState();
  toast('🔄 오프라인 캐시를 비우고 최신 버전을 불러오는 중...');
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
  } catch (e) {}
  const base = window.location.href.split('?')[0].split('#')[0];
  window.location.replace(`${base}?u=${Date.now()}`);
}

async function handleHeroBannerSelect(ev) {
  const file = ev.target && ev.target.files && ev.target.files[0];
  if (ev.target) ev.target.value = '';
  if (!file) return;
  try {
    const dataUrl = await compressImageFile(file, 1280, 0.86);
    await savePortraitEntries({ banner__hero: dataUrl });
    renderHome();
    toast('🖼️ 메인 배너가 변경되었습니다! (오프라인 자동 저장)');
  } catch (e) {
    toastWarn('⚠️ 이미지를 불러오지 못했습니다.');
  }
}

function resetHeroBanner() {
  openConfirm('기본 배너 복원', '직접 등록한 메인 배너를 지우고 기본 그림다크 배너로 되돌릴까요?', async () => {
    await deletePortraitKeys('banner__hero');
    renderHome();
    toast('↺ 기본 메인 배너로 복원되었습니다.');
  });
}

// ============================================================================
// 3. 상태 관리 (localStorage 'kt_tactical_v4' 호환 유지)
// ============================================================================
function defaultState() {
  return {
    appMode: 'killteam',
    view: 'home',
    matchFlow: '',
    pickerTarget: 'my',
    armyFilter: 'all',
    guideFilter: 'all',
    tp: 1,
    activeTeam: 'my',
    npoMode: false,
    foldDualView: true,
    turnLockEnabled: true,
    autoSwitchTeam: true,
    sortReadyFirst: true,
    compactCards: false,
    turnOwner: 'free',
    roundReadyToAdvance: false,
    tp1InitPrompted: false,
    prevSecondPlayer: null,
    inProgressOp: null,
    battleLog: [],
    enemyActsLeft: 0,
    ga2Chain: false,
    snapshots: [null, null, null],
    devlan: {
      missionId: 1,
      altTerrainMode: false,
      prologueOpen: false,
      deck: [],
      discard: [],
      removed: [],
      sideDeck: [],
      lastCard: null,
      lastResult: null,
      lastSpawnNote: '',
      activeTargetType: null,
      activeCardBuff: '',
      card1Drawn: false,
      tp2Added: false,
      beaconDamage: 0,
      rtTotalRegen: 0,
      branchOutcome: null,
      nextMissionId: null
    },
    mission: defaultMissionState(),
    board: defaultBoardState(),
    teams: {
      my: { factionId:null, label:'미편성', cp:3, vp:0, startingCount:0, scores: defaultTeamScores(), equip: defaultTeamEquip(), ruleOption:'', tpUses:{}, prescience:0, operatives:[] },
      enemy: { factionId:null, label:'미편성', cp:3, vp:0, startingCount:0, scores: defaultTeamScores(), equip: defaultTeamEquip(), ruleOption:'', tpUses:{}, prescience:0, operatives:[] }
    }
  };
}

function isUnfolded() { return window.innerWidth >= 680; }
function toggleFoldView() {
  state.foldDualView = state.foldDualView === false ? true : false;
  saveState();
  renderTracker();
  toast(state.foldDualView ? '◫ 폴드 대화면: 양팀 동시 분할 뷰' : '⊞ 폴드 대화면: 2열 집중 뷰');
}

function getMaxAp(op) { const stunPen = (op && op.statusTags && op.statusTags.stunned) ? 1 : 0; return Math.max(1, (op.apl || 2) + (op.aplMod || 0) - stunPen); }
function getRemAp(op) {
  if (typeof op.remAp !== 'number') op.remAp = op.ready ? getMaxAp(op) : 0;
  return Math.max(0, op.remAp);
}

// 교대 활성화 턴 잠금 헬퍼
function isTeamTurnLocked(teamKey) {
  if (!state.turnLockEnabled) return false;
  if (!state.turnOwner || state.turnOwner === 'free') return false;
  if (state.turnOwner === teamKey) return false;
  // 안전장치: 한쪽 팀에 생존 모델이 아예 없으면 잠그지 않음
  const myAlive = state.teams.my.operatives.some(o => o.currentWounds > 0);
  const enAlive = state.teams.enemy.operatives.some(o => o.currentWounds > 0);
  if (!myAlive || !enAlive) return false;
  return true;
}

function flashTurnBar() {
  const bar = document.querySelector('#hud-turn-bar .turn-bar');
  if (!bar) return;
  bar.classList.remove('turn-flash');
  void bar.offsetWidth;
  bar.classList.add('turn-flash');
}

function syncSingleViewActiveTeam(targetTeam) {
  const dualActive = isUnfolded() && state.foldDualView !== false;
  if (!dualActive && state.autoSwitchTeam !== false && (targetTeam === 'my' || targetTeam === 'enemy')) {
    state.activeTeam = targetTeam;
  }
}

function passTurnManually() {
  pushUndo('수동 턴 넘기기');
  const next = state.turnOwner === 'my' ? 'enemy' : 'my';
  state.turnOwner = next;
  state.ga2Chain = false;
  state.enemyActsLeft = next === 'enemy' ? 1 : 0;
  if (next === 'my') clearDevlanActiveTarget();
  syncSingleViewActiveTeam(next);
  saveState();
  renderTracker();
  toast(next === 'my' ? '🛡️ 내 킬팀 차례로 전환되었습니다.' : `⚔️ ${state.npoMode ? 'NPO' : '상대 킬팀'} 차례로 넘겼습니다.`);
}

function toggleTurnLock() {
  state.turnLockEnabled = !state.turnLockEnabled;
  if (!state.turnLockEnabled) {
    state.turnOwner = 'free';
    state.enemyActsLeft = 0;
    state.ga2Chain = false;
    clearDevlanActiveTarget();
  }
  saveState();
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
  renderTracker();
  toast(state.turnLockEnabled ? '🔒 교대 턴 잠금 켜짐 (1명씩 번갈아 조종)' : '🔓 교대 턴 잠금 꺼짐 (자유 조종 모드)');
}

function buildTurnBarHtml() {
  const myAlive = state.teams.my.operatives.some(o => o.currentWounds > 0);
  const enAlive = state.teams.enemy.operatives.some(o => o.currentWounds > 0);
  if (!myAlive && !enAlive) return '';

  const myReadyAll = state.teams.my.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  const enReadyAll = state.teams.enemy.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  if (state.roundReadyToAdvance && myReadyAll === 0 && enReadyAll === 0) {
    const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
    if (state.tp >= maxTp) {
      return `
        <div class="turn-bar turn-complete">
          <span class="truncate">🏆 마지막 턴(TP ${state.tp}) 모든 요원 완료 — 최종 점수를 정산하세요</span>
          <button class="btn btn-xs btn-orange shrink-0" style="min-height:28px;padding:2px 9px;" onclick="openTokenHub('score')">🏆 점수판</button>
        </div>`;
    }
    return `
      <div class="turn-bar turn-complete">
        <span class="truncate">🏁 TP ${state.tp} 모든 요원 완료 — 정산 후 다음 턴으로 넘어가세요</span>
        <button class="btn btn-xs btn-emerald shrink-0" style="min-height:28px;padding:2px 10px;" onclick="executeNextRound(true)">▶ TP ${state.tp + 1}로</button>
      </div>`;
  }

  if (!state.turnLockEnabled) {
    return `
      <div class="turn-bar turn-free">
        <span class="truncate">🔓 교대 턴 잠금 OFF (자유 조종 모드)</span>
        <button class="btn btn-xs btn-ghost-emerald shrink-0" style="min-height:26px;padding:2px 8px;" onclick="toggleTurnLock()">🔒 잠금 켜기</button>
      </div>`;
  }

  const dualActive = isUnfolded() && state.foldDualView !== false;
  const enemyName = state.npoMode ? 'NPO' : '상대 킬팀';

  if (state.turnOwner === 'my') {
    const myReady = state.teams.my.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
    const msg = state.ga2Chain
      ? '⚡ 내 킬팀 GA2 연속 차례 (트루퍼 1명 더)'
      : (myReady > 0 ? '🛡️ 내 킬팀 차례 — 요원 1명 터치해 조종' : '⚡ 내 차례 (대기 0명 · 교전 요원 반격 또는 넘기기)');
    return `
      <div class="turn-bar turn-my">
        <span class="truncate">${msg}</span>
        <div class="flex items-center gap-1 shrink-0">
          ${!dualActive && state.activeTeam !== 'my' ? `<button class="btn btn-xs btn-cyan" style="min-height:26px;padding:2px 8px;" onclick="switchTeam('my')">내 팀 보기</button>` : ''}
          <button class="btn btn-xs" style="min-height:26px;padding:2px 8px;" onclick="passTurnManually()">⇄ 턴 넘기기</button>
        </div>
      </div>`;
  } else if (state.turnOwner === 'enemy') {
    const hasDevlanTarget = state.appMode === 'devlan' && state.devlan && state.devlan.activeTargetType;
    const leftTxt = (state.appMode === 'devlan' && state.enemyActsLeft > 1) ? ` (남은 ${state.enemyActsLeft}명)` : '';
    const barMsg = hasDevlanTarget
      ? `🎯 ${getDevlanTargetLabel(state.devlan.activeTargetType)} 차례${leftTxt} — 강조된 NPO 조종`
      : `🔒 ${enemyName} 차례${leftTxt} — 완료 시 내 요원 잠금 해제`;
    return `
      <div class="turn-bar turn-enemy">
        <span class="truncate">${barMsg}</span>
        <div class="flex items-center gap-1 shrink-0">
          ${hasDevlanTarget
            ? `<button class="btn btn-xs btn-orange" style="min-height:26px;padding:2px 8px;" onclick="focusHighlightedNpo()">🎯 대상 조종</button>`
            : (!dualActive && state.activeTeam !== 'enemy' ? `<button class="btn btn-xs btn-orange" style="min-height:26px;padding:2px 8px;" onclick="switchTeam('enemy')">${enemyName} 보기</button>` : '')
          }
          <button class="btn btn-xs" style="min-height:26px;padding:2px 8px;" onclick="passTurnManually()">⇄ 내 턴으로</button>
        </div>
      </div>`;
  } else {
    return `
      <div class="turn-bar turn-free">
        <span class="truncate">⚖️ 교대 턴 대기 — 전략 페이즈에서 선공을 정하거나 요원을 터치하세요</span>
        <button class="btn btn-xs btn-ghost-cyan shrink-0" style="min-height:26px;padding:2px 8px;" onclick="openStrategyPhaseModal(false)">🎲 선공</button>
      </div>`;
  }
}

let state = loadState();
let draft = { factionId:'nemesis_claw', leaderKey:'nc_visionary', counts:{}, slotSelections:{} };
let openDrawers = new Set();
let loadoutCtx = null;
let opControlCtx = null;
let confirmCb = null;
let combat = null;
let diceTray = { tab:'free', count:4, dice:[], history:[], initMy:null, initEnemy:null, checkTarget:3, checkCount:4, checkDice:[] };

function normalizeState(p) {
  if (!p || !p.teams || !p.teams.my || !p.teams.enemy) return defaultState();
  if (!p.appMode) p.appMode = 'killteam';
  if (typeof p.matchFlow !== 'string') p.matchFlow = '';
  if (!p.armyFilter) p.armyFilter = 'all';
  if (!p.guideFilter) p.guideFilter = 'all';
  if (typeof p.turnLockEnabled !== 'boolean') p.turnLockEnabled = true;
  if (typeof p.autoSwitchTeam !== 'boolean') p.autoSwitchTeam = true;
  if (typeof p.sortReadyFirst !== 'boolean') p.sortReadyFirst = true;
  if (typeof p.compactCards !== 'boolean') p.compactCards = false;
  if (!p.turnOwner) p.turnOwner = 'free';
  if (typeof p.roundReadyToAdvance !== 'boolean') p.roundReadyToAdvance = false;
  if (typeof p.tp1InitPrompted !== 'boolean') p.tp1InitPrompted = false;
  if (typeof p.prevSecondPlayer === 'undefined') p.prevSecondPlayer = null;
  if (typeof p.inProgressOp === 'undefined') p.inProgressOp = null;
  if (!Array.isArray(p.battleLog)) p.battleLog = [];
  if (typeof p.enemyActsLeft !== 'number') p.enemyActsLeft = 0;
  if (typeof p.ga2Chain !== 'boolean') p.ga2Chain = false;
  if (!p.devlan) p.devlan = defaultState().devlan;
  if (typeof p.devlan.altTerrainMode !== 'boolean') p.devlan.altTerrainMode = false;
  if (typeof p.devlan.prologueOpen !== 'boolean') p.devlan.prologueOpen = false;
  if (typeof p.devlan.activeTargetType === 'undefined') p.devlan.activeTargetType = null;
  if (typeof p.devlan.activeCardBuff !== 'string') p.devlan.activeCardBuff = '';
  if (!Array.isArray(p.snapshots) || p.snapshots.length !== 3) p.snapshots = [null, null, null];
  if (!p.mission) p.mission = defaultMissionState();
  if (!p.mission.pack || !['2024', '2025', '2026'].includes(p.mission.pack)) p.mission.pack = '2026';
  if (typeof p.mission.critOpId !== 'string') p.mission.critOpId = '';
  if (!p.mission.critClaimed) p.mission.critClaimed = { my: {}, enemy: {} };
  if (!p.mission.critClaimed.my) p.mission.critClaimed.my = {};
  if (!p.mission.critClaimed.enemy) p.mission.critClaimed.enemy = {};
  if (!p.mission.critActionCounts) p.mission.critActionCounts = { my: {}, enemy: {} };
  if (!p.mission.critActionCounts.my) p.mission.critActionCounts.my = {};
  if (!p.mission.critActionCounts.enemy) p.mission.critActionCounts.enemy = {};
  if (!p.mission.stakeTarget) p.mission.stakeTarget = { my: null, enemy: null };
  if (typeof p.mission.orbObjId !== 'number') p.mission.orbObjId = 2;
  if (typeof p.mission.disabledObjId === 'undefined') p.mission.disabledObjId = null;

  if (!p.board) p.board = defaultBoardState();
  if (!Array.isArray(p.board.objectives)) p.board.objectives = defaultBoardState().objectives;
  p.board.objectives.forEach(o => {
    if (typeof o.securedBy !== 'string') o.securedBy = 'none';
    if (typeof o.tx !== 'boolean') o.tx = false;
  });
  if (!Array.isArray(p.board.smokes)) p.board.smokes = [];
  if (!Array.isArray(p.board.markers)) p.board.markers = [];
  ['my','enemy'].forEach(k => {
    if (!p.teams[k].tpUses) p.teams[k].tpUses = {};
    if (!p.teams[k].scores) p.teams[k].scores = defaultTeamScores();
    const sc = p.teams[k].scores;
    if (typeof sc.primaryLocked !== 'boolean') sc.primaryLocked = false;
    if (typeof sc.primaryRevealed !== 'boolean') sc.primaryRevealed = false;
    if (typeof sc.tacArchetype !== 'string') sc.tacArchetype = '';
    if (typeof sc.tacOpId !== 'string') sc.tacOpId = '';
    if (typeof sc.tacRevealed !== 'boolean') sc.tacRevealed = false;
    if (!sc.tacProgress || typeof sc.tacProgress !== 'object') sc.tacProgress = {};
    if (!sc.tacTrack || typeof sc.tacTrack !== 'object') sc.tacTrack = { kills: 0, objectives: 0, positions: 0, actions: 0, note: '' };
    if (!Array.isArray(p.teams[k].equip)) p.teams[k].equip = defaultTeamEquip();
    p.teams[k].equip.forEach(eq => {
      if (eq && eq.id === 'stun') {
        eq.isStun = true;
        eq.desc = 'Range 6", 유효 타겟 2+ / 그 외 3+ 시 기절(APL -1) [26.12 패치]';
      }
    });
    if (typeof p.teams[k].prescience !== 'number') p.teams[k].prescience = p.teams[k].factionId === 'nemesis_claw' ? 2 : 0;
    if (typeof p.teams[k].startingCount !== 'number') p.teams[k].startingCount = countKillOpEligible(p.teams[k].operatives);
    (p.teams[k].operatives || []).forEach(o => {
      ensureOpStatusFields(o);
      if (typeof o.remAp !== 'number') o.remAp = o.ready ? Math.max(1, (o.apl||2)+(o.aplMod||0)) : 0;
      if (!Array.isArray(o.actionsUsed)) o.actionsUsed = [];
    });
  });
  return p;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return normalizeState(JSON.parse(raw));
  } catch (e) { return defaultState(); }
}

function saveState() {
  try {
    if (state && typeof state === 'object') state.lastSavedAt = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

function getOp(id, teamKey = state.activeTeam) {
  const t = state.teams[teamKey];
  return t ? t.operatives.find(o => o.id === id) : null;
}

function getOpWeapons(op) {
  const list = [];
  (op.slots || []).forEach(s => {
    const opt = s.options.find(o => o.id === s.selected) || s.options[0];
    if (opt) opt.weapons.forEach(w => list.push(w));
  });
  (op.fixedWeapons || []).forEach(w => list.push(w));
  (op.customWeapons || []).forEach(w => list.push(w));
  return list;
}

// ============================================================================
// 4. 화면 전환 & 좌측 슬라이드 메뉴
// ============================================================================
function openLeftDrawer() {
  const dp = document.getElementById('drawer-portrait-cnt');
  const pCnt = Object.keys(portraitCache).filter(k => k !== 'banner__hero').length;
  if (dp) dp.textContent = pCnt > 0 ? `${pCnt}장` : 'PHOTO';
  const inHome = currentActiveView === 'home';
  const inGuide = currentActiveView === 'guide';
  const inTut = currentActiveView === 'tutorial';
  const homeBtn = document.getElementById('drawer-btn-home');
  if (homeBtn) homeBtn.className = 'drawer-item' + (inHome ? ' active-home' : '');
  const guideBtn = document.getElementById('drawer-btn-guide');
  if (guideBtn) guideBtn.className = 'drawer-item' + (inGuide ? ' active-guide' : '');
  document.getElementById('drawer-btn-kt').className = 'drawer-item' + (!inHome && !inGuide && !inTut && state.appMode === 'killteam' ? ' active-kt' : '');
  document.getElementById('drawer-btn-devlan').className = 'drawer-item' + (!inHome && !inGuide && !inTut && state.appMode === 'devlan' ? ' active-devlan' : '');
  const tutBtn = document.getElementById('drawer-btn-tut');
  if (tutBtn) tutBtn.className = 'drawer-item' + (inTut ? ' active-tut' : '');
  document.getElementById('left-drawer-backdrop').classList.add('open');
  document.getElementById('left-drawer').classList.add('open');
}
function closeLeftDrawer() {
  document.getElementById('left-drawer-backdrop').classList.remove('open');
  document.getElementById('left-drawer').classList.remove('open');
}
function switchAppMode(mode) {
  state.appMode = mode;
  saveState();
  closeLeftDrawer();
  if (mode === 'devlan') {
    state.matchFlow = 'devlan';
    goToView('devlan');
    toast('🦂 테러 온 데블란 PvE 모드로 전환');
  } else {
    const hasAny = state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0;
    if (hasAny && currentActiveView !== 'factions') {
      goToView('tracker');
      toast('⚔️ 일반 킬팀 운드표로 이동');
    } else {
      startNewMatchFlow();
    }
  }
}

let currentActiveView = 'home';
let rosterBriefingOpen = false;

function goToView(v) {
  currentActiveView = v;
  if (v !== 'tutorial' && v !== 'guide') {
    state.view = v;
    saveState();
  }
  ['home','guide','factions','roster','tracker','devlan','tutorial'].forEach(id => {
    const el = document.getElementById(`view-${id}`);
    if (el) el.classList.toggle('hidden', id !== v);
  });
  window.scrollTo({ top:0, behavior:'instant' });
  if (v === 'home') renderHome();
  else if (v === 'guide') renderGuideView();
  else if (v === 'factions') renderFactions();
  else if (v === 'roster') renderRoster();
  else if (v === 'tracker') renderTracker();
  else if (v === 'devlan') renderDevlanHub();
  else if (v === 'tutorial') renderTutorialView();
}

// ============================================================================
// 4-B. 메인 홈 화면 (view-home) & 13개 팩션 입문 가이드 (view-guide / 팝업)
// ============================================================================
function startNewMatchFlow() {
  state.appMode = 'killteam';
  state.matchFlow = 'new_match';
  state.pickerTarget = 'my';
  saveState();
  goToView('factions');
}

function resumeFromHome() {
  const hasAny = state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0;
  if (hasAny) {
    goToView('tracker');
  } else if (state.appMode === 'devlan') {
    goToView('devlan');
  } else {
    startNewMatchFlow();
  }
}

function openRecentOrSlots() {
  const myTeam = state.teams.my;
  if (myTeam && myTeam.factionId && FACTIONS[myTeam.factionId] && myTeam.operatives.length > 0) {
    goToView('tracker');
  } else {
    openSaveSlotsModal();
  }
}

function renderHome() {
  const heroImg = document.getElementById('home-hero-img');
  const resetBtn = document.getElementById('home-banner-reset');
  if (heroImg) {
    const customBanner = portraitCache['banner__hero'];
    heroImg.src = customBanner || './hero.jpg';
    heroImg.style.opacity = '1';
    if (resetBtn) resetBtn.classList.toggle('hidden', !customBanner);
  }

  const myLen = state.teams.my.operatives.length;
  const enLen = state.teams.enemy.operatives.length;
  const hasBattle = myLen > 0 || enLen > 0;
  const resBtn = document.getElementById('home-resume-btn');
  if (resBtn) {
    if (hasBattle) {
      resBtn.classList.remove('hidden');
      const modeTag = state.appMode === 'devlan' ? `데블란 M${String((state.devlan && state.devlan.missionId) || 1).padStart(2,'0')} · ` : '';
      document.getElementById('home-resume-title').textContent = `⚡ 진행 중인 전투 이어하기 (${modeTag}TP ${state.tp}라운드)`;
      document.getElementById('home-resume-desc').textContent =
        `${state.teams.my.label}(${myLen}) vs ${state.teams.enemy.label}(${enLen})${state.npoMode ? ' [NPO AI]' : ''}`;
    } else {
      resBtn.classList.add('hidden');
    }
  }

  const recentTxt = document.getElementById('home-recent-text');
  if (recentTxt) {
    if (myLen > 0) {
      recentTxt.textContent = `📦 최근 플레이 로스터: ${state.teams.my.label} (${myLen}인)`;
    } else {
      const snapCnt = (state.snapshots || []).filter(Boolean).length;
      recentTxt.textContent = snapCnt > 0 ? `💾 저장된 전투 슬롯 ${snapCnt}개 확인하기` : '💾 상황 저장 슬롯 / 백업 열기';
    }
  }

  updateOfflinePillUi();
}

function openFactionGuideView() {
  closeLeftDrawer();
  goToView('guide');
}

function setGuideFilter(armyId) {
  state.guideFilter = armyId || 'all';
  saveState();
  renderGuideView();
}

function previewRosterFromGuide(fid) {
  state.matchFlow = 'guide_preview';
  state.pickerTarget = 'my';
  openRosterPicker(fid);
}

function renderGuideView() {
  const playableFactions = Object.values(FACTIONS).filter(f => !f.isNpo);
  const npoFactions = Object.values(FACTIONS).filter(f => f.isNpo);
  const curFilter = state.guideFilter || 'all';

  const filterCats = [
    { id: 'all', name: '전체 13개', icon: '📖', cnt: playableFactions.length },
    { id: 'imperium', name: '제국', icon: '🦅', cnt: playableFactions.filter(f => f.army === 'imperium').length },
    { id: 'chaos', name: '카오스', icon: '✴️', cnt: playableFactions.filter(f => f.army === 'chaos').length },
    { id: 'npo', name: 'NPO AI', icon: '🤖', cnt: npoFactions.length }
  ];

  const fBar = document.getElementById('guide-filter-bar');
  if (fBar) {
    fBar.innerHTML = filterCats.map(c =>
      `<button type="button" class="army-pill ${curFilter === c.id ? 'active' : ''}" onclick="setGuideFilter('${c.id}')">${c.icon} ${c.name}<span class="army-cnt mono">${c.cnt}</span></button>`
    ).join('');
  }

  const list = curFilter === 'npo'
    ? npoFactions
    : (curFilter === 'all' ? playableFactions : playableFactions.filter(f => f.army === curFilter));

  const root = document.getElementById('guide-list');
  if (!root) return;
  root.innerHTML = list.map(f => {
    const g = (typeof FACTION_GUIDES !== 'undefined' && FACTION_GUIDES[f.id]) || null;
    const tags = (g && g.tags) ? g.tags : [f.tag];
    const fImg = portraitCache[`faction__${f.id}`];
    const iconHtml = fImg
      ? `<img class="faction-portrait-img" src="${fImg}" alt="${esc(f.name)}">`
      : getFactionIconHtml(f.id, false);

    return `
      <article class="guide-card" style="border-top:3px solid ${f.color};">
        <div style="padding:13px;" class="space-y-2">
          <div class="flex items-center gap-2">
            ${iconHtml}
            <div class="flex-1" style="min-width:0;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                <span style="font-weight:900;font-size:15.5px;color:#fff;">${esc(f.name)}</span>
                <span class="badge">${esc(f.tag)}</span>
              </div>
              <div class="mono truncate" style="font-size:10px;color:var(--dim);margin-top:1px;">${esc(f.eng)}</div>
            </div>
          </div>

          <div class="flex gap-1" style="flex-wrap:wrap;">
            ${tags.map(t => `<span class="guide-tag">${esc(t)}</span>`).join('')}
          </div>

          ${g ? `
            <div class="guide-sec">
              <div class="guide-sec-label" style="color:var(--orange);">✨ 한 줄 컨셉 &amp; 분위기</div>
              <div>${esc(g.concept)}</div>
            </div>
            <div class="guide-sec">
              <div class="guide-sec-label" style="color:var(--cyan);">⚔️ 핵심 전술 &amp; 실전 운영법</div>
              <div>${esc(g.tactics)}</div>
            </div>
            <div class="guide-sec">
              <div class="guide-sec-label" style="color:var(--emerald);">👍 이런 분께 추천</div>
              <div>${esc(g.recommend)}</div>
            </div>
          ` : `
            <div class="guide-sec">${esc(f.ruleSummary)}</div>
          `}
        </div>
        <div style="padding:10px 13px;background:var(--deep);border-top:1px solid var(--border);">
          <button class="btn btn-sm btn-ghost-orange w-full" onclick="previewRosterFromGuide('${f.id}')">이 킬팀 로스터 구경하기 →</button>
        </div>
      </article>`;
  }).join('');
}

function openFactionGuideModal(fid, ev) {
  if (ev) ev.stopPropagation();
  const f = FACTIONS[fid];
  if (!f) return;
  const g = (typeof FACTION_GUIDES !== 'undefined' && FACTION_GUIDES[fid]) || null;
  const tags = (g && g.tags) ? g.tags : [f.tag];

  document.getElementById('fg-icon').innerHTML = getFactionIconHtml(f.id, false);
  document.getElementById('fg-sub').textContent = `${f.eng} // ${f.tag}`;
  document.getElementById('fg-title').textContent = f.name;
  document.getElementById('fg-body').innerHTML = `
    <div class="flex gap-1" style="flex-wrap:wrap;">
      ${tags.map(t => `<span class="guide-tag">${esc(t)}</span>`).join('')}
    </div>
    ${g ? `
      <div class="guide-sec">
        <div class="guide-sec-label" style="color:var(--orange);">✨ 한 줄 컨셉 &amp; 분위기</div>
        <div>${esc(g.concept)}</div>
      </div>
      <div class="guide-sec">
        <div class="guide-sec-label" style="color:var(--cyan);">⚔️ 핵심 전술 &amp; 실전 운영법</div>
        <div>${esc(g.tactics)}</div>
      </div>
      <div class="guide-sec">
        <div class="guide-sec-label" style="color:var(--emerald);">👍 이런 분께 추천</div>
        <div>${esc(g.recommend)}</div>
      </div>
    ` : `<div class="guide-sec">${esc(f.ruleSummary)}</div>`}
  `;
  document.getElementById('fg-foot').innerHTML = `
    <div class="grid-2">
      <button class="btn btn-sm" onclick="closeFactionGuideModal()">닫기</button>
      <button class="btn btn-sm btn-orange" onclick="closeFactionGuideModal();openRosterPicker('${f.id}');">로스터 둘러보기 →</button>
    </div>`;
  document.getElementById('modal-faction-guide').classList.remove('hidden');
}

function closeFactionGuideModal() {
  document.getElementById('modal-faction-guide').classList.add('hidden');
}


// 5. 1단계: 킬팀 선택창
// ============================================================================
function setPickerTarget(t) {
  state.pickerTarget = t;
  saveState();
  renderFactions();
}

function setArmyFilter(armyId) {
  state.armyFilter = armyId || 'all';
  saveState();
  renderFactions();
}

function skipEnemyAndStartTracker() {
  state.matchFlow = '';
  state.activeTeam = 'my';
  saveState();
  goToView('tracker');
  toast('⚡ 상대 팀 생략 · 내 킬팀 운드표로 바로 시작합니다!');
}

function renderFactions() {
  const bMy = document.getElementById('f-target-my');
  const bEn = document.getElementById('f-target-enemy');
  bMy.className = 'seg-btn' + (state.pickerTarget === 'my' ? ' active-cyan' : '');
  bEn.className = 'seg-btn' + (state.pickerTarget === 'enemy' ? ' active-orange' : '');

  const subEl = document.getElementById('f-step-sub');
  const titleEl = document.getElementById('f-step-title');
  const flowBanner = document.getElementById('f-flow-banner');
  const isNewMatch = state.matchFlow === 'new_match';
  if (subEl && titleEl) {
    if (isNewMatch && state.pickerTarget === 'my') {
      subEl.textContent = 'STEP 1/2 // MY FACTION';
      titleEl.textContent = '나의 킬팀 선택';
    } else if (isNewMatch && state.pickerTarget === 'enemy') {
      subEl.textContent = 'STEP 2/2 // OPPONENT OR NPO';
      titleEl.textContent = '상대 킬팀 / NPO 선택';
    } else if (state.matchFlow === 'devlan') {
      subEl.textContent = 'TERROR ON DEVLAN // MY TEAM';
      titleEl.textContent = '데블란 투입 킬팀 선택';
    } else {
      subEl.textContent = 'STEP 1 // FACTION SELECT';
      titleEl.textContent = state.pickerTarget === 'my' ? '내 킬팀 선택' : '상대 킬팀 / NPO 선택';
    }
  }
  if (flowBanner) {
    if (isNewMatch && state.pickerTarget === 'my') {
      flowBanner.className = 'step-flow-banner';
      flowBanner.innerHTML = `
        <span>⚔️ 1/2단계: 나의 킬팀을 확정하면 자동으로 <b>상대 킬팀 선택</b>으로 이어집니다.</span>`;
    } else if (isNewMatch && state.pickerTarget === 'enemy') {
      flowBanner.className = 'step-flow-banner';
      flowBanner.innerHTML = `
        <span>✅ 내 팀(${esc(state.teams.my.label)}) 확정! 이제 상대 킬팀 또는 NPO를 고르세요.</span>
        <button type="button" class="btn btn-xs btn-emerald shrink-0" onclick="skipEnemyAndStartTracker()">상대 생략하고 바로 시작 →</button>`;
    } else {
      flowBanner.className = 'hidden';
      flowBanner.innerHTML = '';
    }
  }

  const pBtn = document.getElementById('btn-f-portraits');
  if (pBtn) {
    const pCnt = Object.keys(portraitCache).filter(k => k !== 'banner__hero').length;
    pBtn.textContent = pCnt > 0 ? `🖼️ 사진 (${pCnt})` : '🖼️ 사진';
    pBtn.className = 'btn btn-xs ' + (pCnt > 0 ? 'btn-ghost-cyan' : '');
  }

  const allFactions = Object.values(FACTIONS);
  const curArmy = state.armyFilter || 'all';
  const filterBar = document.getElementById('army-filter-bar');
  if (filterBar && typeof ARMY_CATEGORIES !== 'undefined') {
    filterBar.innerHTML = ARMY_CATEGORIES.map(cat => {
      const cnt = cat.id === 'all' ? allFactions.length : allFactions.filter(f => f.army === cat.id).length;
      return `<button type="button" class="army-pill ${curArmy === cat.id ? 'active' : ''}" onclick="setArmyFilter('${cat.id}')">${cat.icon} ${cat.name}${cnt > 0 ? `<span class="army-cnt mono">${cnt}</span>` : ''}</button>`;
    }).join('');
  }

  const myLen = state.teams.my.operatives.length;
  const enLen = state.teams.enemy.operatives.length;
  const resBtn = document.getElementById('btn-resume-game');
  if (myLen > 0 || enLen > 0) {
    resBtn.classList.remove('hidden');
    document.getElementById('resume-desc').textContent =
      `TP ${state.tp} · ${state.teams.my.label}(${myLen}) vs ${state.teams.enemy.label}(${enLen})${state.npoMode ? ' [NPO AI]' : ''}`;
  } else {
    resBtn.classList.add('hidden');
  }

  const filtered = curArmy === 'all' ? allFactions : allFactions.filter(f => f.army === curArmy);
  const list = document.getElementById('faction-list');
  const cards = filtered.map(f => {
    const fImg = portraitCache[`faction__${f.id}`];
    const iconHtml = fImg
      ? `<img class="faction-portrait-img" src="${fImg}" alt="${esc(f.name)}">`
      : getFactionIconHtml(f.id, false);
    const g = (typeof FACTION_GUIDES !== 'undefined' && FACTION_GUIDES[f.id]) || null;
    const tagsHtml = (g && g.tags)
      ? `<div class="flex gap-1 mt-2" style="flex-wrap:wrap;">${g.tags.map(t => `<span class="guide-tag">${esc(t)}</span>`).join('')}</div>`
      : '';
    return `
    <div class="faction-card" style="cursor:pointer;" onclick="openRosterPicker('${f.id}')">
      <div class="faction-stripe" style="background:${f.color};"></div>
      <div class="faction-body">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-1" style="min-width:0;">
            ${iconHtml}
            <div class="flex-1" style="min-width:0;">
              <div class="flex items-center gap-2" style="flex-wrap:wrap;">
                <span style="font-weight:900;font-size:15px;">${f.name}</span>
                <span class="badge">${f.tag}</span>
              </div>
              <div class="mono" style="font-size:10px;color:var(--dim);margin-top:2px;">${f.eng}</div>
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:30px;" onclick="openFactionGuideModal('${f.id}',event)">📖 소개</button>
            <span style="color:var(--muted);font-weight:800;padding-left:2px;">→</span>
          </div>
        </div>
        ${tagsHtml}
        <div style="font-size:11px;color:#cbd5e1;margin-top:7px;">⚡ ${f.ruleSummary}</div>
        <div style="font-size:10px;color:var(--orange);margin-top:4px;font-weight:700;">${f.ruleText}</div>
      </div>
    </div>`;
  }).join('');

  const curCatObj = (typeof ARMY_CATEGORIES !== 'undefined') ? ARMY_CATEGORIES.find(c => c.id === curArmy) : null;
  const emptyArmyCard = filtered.length === 0 ? `
    <div class="card text-center" style="padding:20px 14px;border-style:dashed;">
      <div style="font-weight:800;font-size:13px;color:var(--muted);">${curCatObj ? `${curCatObj.icon} ${curCatObj.name}` : '해당 진영'} 킬팀이 아직 등록되지 않았습니다</div>
      <div style="font-size:11px;color:var(--dim);margin-top:4px;">추후 팩션 추가 시 이 카테고리에 자동 표시되며, 아래 [자유 편성]으로도 바로 만들 수 있습니다.</div>
    </div>` : '';

  const customCard = `
    <button class="faction-card" style="border-style:dashed;" onclick="openCustomTeamModal()">
      <div class="faction-stripe" style="background:#64748b;"></div>
      <div class="faction-body">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            ${getFactionIconHtml('custom', false)}
            <div>
              <div class="flex items-center gap-2">
                <span style="font-weight:900;font-size:15px;">자유 편성</span>
                <span class="badge">Custom</span>
              </div>
              <div style="font-size:11px;color:var(--muted);margin-top:3px;">빈 팀을 만들고 운드표에서 모델을 자유롭게 추가합니다.</div>
            </div>
          </div>
          <span style="color:var(--muted);">→</span>
        </div>
      </div>
    </button>
  `;
  list.innerHTML = cards + emptyArmyCard + customCard;
}

function openCustomTeamModal() {
  document.getElementById('ct-name').value = '';
  document.getElementById('modal-custom-team').classList.remove('hidden');
}
function closeCustomTeamModal() {
  document.getElementById('modal-custom-team').classList.add('hidden');
}
function submitCustomTeam(e) {
  e.preventDefault();
  const name = document.getElementById('ct-name').value.trim();
  if (!name) return;
  const k = state.pickerTarget;
  state.teams[k] = { factionId:'custom', label:name, cp:3, vp:0, startingCount:0, scores: defaultTeamScores(), equip: defaultTeamEquip(), ruleOption:'', tpUses:{}, prescience:0, operatives:[] };
  if (k === 'enemy') state.npoMode = false;
  state.activeTeam = k;
  saveState();
  closeCustomTeamModal();
  if (state.matchFlow === 'new_match' && k === 'my') {
    state.pickerTarget = 'enemy';
    saveState();
    goToView('factions');
    toast(`'${name}' 확정! 이제 상대 킬팀을 선택하세요.`);
  } else {
    state.matchFlow = '';
    saveState();
    goToView('tracker');
    toast(`'${name}' 자유 편성 완료`);
  }
}

// ============================================================================

// 6. 2단계: 로스터 픽창
// ============================================================================
function goBackFromRoster() {
  if (state.matchFlow === 'guide_preview') {
    state.matchFlow = '';
    goToView('guide');
  } else {
    goToView('factions');
  }
}

function toggleRosterBriefing() {
  rosterBriefingOpen = !rosterBriefingOpen;
  renderRoster();
}

function openRosterPicker(fid) {
  const f = FACTIONS[fid];
  if (!f) return;
  rosterBriefingOpen = false;
  draft = {
    factionId: fid,
    leaderKey: f.leaders.length > 0 ? f.leaders[0].key : null,
    counts: {},
    slotSelections: {}
  };
  [...f.leaders, ...f.pool].forEach(tpl => {
    if (tpl.slots && tpl.slots.length) {
      draft.slotSelections[tpl.key] = {};
      tpl.slots.forEach(s => { draft.slotSelections[tpl.key][s.id] = s.selected; });
    }
  });
  goToView('roster');
}

function getDraftTpl(key) {
  const f = FACTIONS[draft.factionId];
  return f ? (f.leaders.find(l => l.key === key) || f.pool.find(p => p.key === key)) : null;
}
function getDraftTotal() {
  let n = draft.leaderKey ? 1 : 0;
  Object.values(draft.counts).forEach(c => n += c);
  return n;
}
function getDraftWeapons(tpl) {
  const list = [];
  (tpl.slots || []).forEach(s => {
    const sel = (draft.slotSelections[tpl.key] && draft.slotSelections[tpl.key][s.id]) || s.selected;
    const opt = s.options.find(o => o.id === sel) || s.options[0];
    if (opt) opt.weapons.forEach(w => list.push(w));
  });
  (tpl.fixedWeapons || []).forEach(w => list.push(w));
  return list;
}

function toggleDraftUnique(key) {
  const f = FACTIONS[draft.factionId];
  const tpl = getDraftTpl(key);
  if (draft.counts[key]) draft.counts[key] = 0;
  else {
    if (getDraftTotal() >= f.maxSize) { toast(`최대 ${f.maxSize}명까지 선택 가능합니다.`); return; }
    if (tpl && tpl.gravis) {
      const hasGravis = f.pool.some(p => p.gravis && draft.counts[p.key] > 0);
      if (hasGravis) { toast('⚠️ GRAVIS 모델은 팀에 최대 1명만 편성할 수 있습니다.'); return; }
    }
    if (tpl && tpl.specLimit) {
      const specCnt = f.pool.filter(p => p.specLimit && draft.counts[p.key] > 0).length;
      if (specCnt >= 4) { toast('⚠️ 거너 및 샤프슈터는 합계 최대 4명까지 선택 가능합니다.'); return; }
    }
    draft.counts[key] = 1;
  }
  renderRoster();
}
function adjustDraftDup(key, delta, e) {
  if (e) e.stopPropagation();
  const f = FACTIONS[draft.factionId];
  const tpl = getDraftTpl(key);
  if (delta > 0 && getDraftTotal() >= f.maxSize) { toast(`최대 ${f.maxSize}명까지 선택 가능합니다.`); return; }
  if (delta > 0 && tpl && tpl.maxCount && (draft.counts[key] || 0) >= tpl.maxCount) {
    toast(`⚠️ ${tpl.name}은(는) 최대 ${tpl.maxCount}명까지 선택 가능합니다.`);
    return;
  }
  draft.counts[key] = Math.max(0, (draft.counts[key] || 0) + delta);
  renderRoster();
}
function applyRecommended() {
  const f = FACTIONS[draft.factionId];
  draft.counts = {};
  f.recommended.forEach(k => {
    if (f.leaders.some(l => l.key === k)) draft.leaderKey = k;
    else draft.counts[k] = (draft.counts[k] || 0) + 1;
  });
  renderRoster();
  toast(`${f.name} 추천 조합 적용`);
}
function resetDraft() {
  const f = FACTIONS[draft.factionId];
  draft.leaderKey = f.leaders.length ? f.leaders[0].key : null;
  draft.counts = {};
  renderRoster();
}

function renderRoster() {
  const f = FACTIONS[draft.factionId];
  if (!f) return;
  const total = getDraftTotal();
  const valid = total >= f.minSize && total <= f.maxSize;
  const isMy = state.pickerTarget === 'my';

  const tb = document.getElementById('r-target-badge');
  tb.textContent = isMy ? '내 킬팀' : '상대 킬팀';
  tb.className = 'badge ' + (isMy ? 'badge-cyan' : 'badge-orange');

  document.getElementById('r-faction-name').innerHTML = `${getFactionIconHtml(f.id, true)}${esc(f.name)}`;
  document.getElementById('r-rule-text').textContent = f.ruleText;

  const briefEl = document.getElementById('r-guide-briefing');
  if (briefEl) {
    const g = (typeof FACTION_GUIDES !== 'undefined' && FACTION_GUIDES[f.id]) || null;
    if (g) {
      briefEl.innerHTML = `
        <div class="roster-briefing-card space-y-2">
          <button type="button" class="flex items-center justify-between gap-2 w-full text-left" style="background:transparent;padding:0;color:inherit;" onclick="toggleRosterBriefing()">
            <div style="min-width:0;">
              <div class="mono" style="font-size:9.5px;color:var(--cyan);font-weight:800;">TACTICAL BRIEFING // 팩션 전술 가이드</div>
              <div style="font-size:12px;font-weight:800;color:#fff;margin-top:2px;" class="truncate">${esc(g.concept)}</div>
            </div>
            <span class="badge badge-cyan shrink-0">${rosterBriefingOpen ? '접기 ▲' : '전술 보기 ▼'}</span>
          </button>
          ${rosterBriefingOpen ? `
            <div class="space-y-2" style="border-top:1px solid rgba(6,182,212,0.28);padding-top:8px;">
              <div class="flex gap-1" style="flex-wrap:wrap;">${(g.tags||[]).map(t => `<span class="guide-tag">${esc(t)}</span>`).join('')}</div>
              <div class="guide-sec">
                <div class="guide-sec-label" style="color:var(--cyan);">⚔️ 핵심 전술 &amp; 실전 운영법</div>
                <div>${esc(g.tactics)}</div>
              </div>
              <div class="guide-sec">
                <div class="guide-sec-label" style="color:var(--emerald);">👍 이런 분께 추천</div>
                <div>${esc(g.recommend)}</div>
              </div>
            </div>
          ` : ''}
        </div>`;
    } else {
      briefEl.innerHTML = '';
    }
  }

  const cb = document.getElementById('r-count-badge');
  const sizeStr = f.minSize === f.maxSize ? `${f.maxSize}명` : `${f.minSize}~${f.maxSize}명`;
  cb.textContent = `${total} / ${sizeStr}`;
  cb.className = 'badge mono ' + (valid ? 'badge-emerald' : 'badge-orange');

  const lSec = document.getElementById('r-leader-sec');
  if (f.leaders.length === 0) {
    lSec.classList.add('hidden');
  } else {
    lSec.classList.remove('hidden');
    document.getElementById('r-leader-hint').textContent = f.leaderMode === 'fixed' ? '자동 필수' : '3종 중 택1';
    document.getElementById('r-leader-list').innerHTML = f.leaders.map(tpl => {
      const sel = draft.leaderKey === tpl.key;
      const ws = getDraftWeapons(tpl);
      const pKey = resolveTemplatePortraitKey(tpl);
      const innerHtml = `
        <div class="roster-card-top">
          <div class="roster-name-row">
            <div class="roster-name-group">
              <span class="roster-name-text">${esc(tpl.name)}</span>
              <span class="badge badge-orange">리더</span>
            </div>
            <div class="roster-stats-row mono">
              <span class="badge">W ${tpl.w}</span>
              <span class="badge badge-cyan">APL ${tpl.apl}</span>
              <span class="badge">SV ${tpl.sv}</span>
            </div>
          </div>
        </div>
        <div class="roster-weapons-row">
          <div class="flex gap-1" style="flex-wrap:wrap;">
            ${ws.map(w => `<span class="badge ${w.type==='ranged'?'badge-cyan':'badge-orange'}">${w.type==='ranged'?'🎯':'⚔️'} ${esc(w.name)}</span>`).join('')}
          </div>
          ${sel && tpl.slots && tpl.slots.length ? `<button class="btn btn-xs btn-ghost-orange shrink-0" onclick="openLoadoutModal('draft','${tpl.key}',event)">무기 변경 ⇄</button>` : ''}
        </div>`;
      return `
      <div class="card roster-card ${sel ? 'card-selected' : ''}" onclick="${f.leaderMode === 'choice' ? `draft.leaderKey='${tpl.key}';renderRoster();` : ''}" style="${f.leaderMode === 'choice' ? 'cursor:pointer;' : ''}">
        ${pKey ? `<div class="roster-card-portrait-row"><img class="op-portrait" src="${portraitCache[pKey]}" alt="${esc(tpl.name)}" onclick="openPortraitPreview('${pKey}','${esc(tpl.name).replace(/'/g,"\\'")}',event)"><div class="roster-card-inner">${innerHtml}</div></div>` : `<div class="roster-card-inner">${innerHtml}</div>`}
      </div>`;
    }).join('');
  }

  document.getElementById('r-pool-list').innerHTML = f.pool.map(tpl => {
    const cnt = draft.counts[tpl.key] || 0;
    const sel = cnt > 0;
    const ws = getDraftWeapons(tpl);
    const pKey = resolveTemplatePortraitKey(tpl);
    const innerHtml = `
      <div class="roster-card-top">
        <div class="roster-name-row">
          <div class="roster-name-group">
            ${!tpl.duplicate ? `<span class="badge ${sel ? 'badge-orange' : ''}">${sel ? '✓' : '+'}</span>` : ''}
            <span class="roster-name-text">${esc(tpl.name)}</span>
            <span class="badge">${esc(tpl.role)}</span>
            ${tpl.aiType ? `<span class="badge badge-cyan">🤖 ${esc(tpl.aiType)}</span>` : ''}
          </div>
          ${tpl.duplicate ? `
            <div class="flex items-center gap-1 shrink-0" onclick="event.stopPropagation()">
              <button class="btn btn-xs" style="width:32px;padding:0;" onclick="adjustDraftDup('${tpl.key}',-1,event)">-</button>
              <span class="mono" style="width:24px;text-align:center;font-weight:900;color:${cnt>0?'var(--orange)':'var(--dim)'};">${cnt}</span>
              <button class="btn btn-xs btn-ghost-orange" style="width:32px;padding:0;" onclick="adjustDraftDup('${tpl.key}',1,event)">+</button>
            </div>
          ` : `
            <div class="roster-stats-row mono">
              <span class="badge">W ${tpl.w}</span>
              <span class="badge badge-cyan">APL ${tpl.apl}</span>
              <span class="badge">SV ${tpl.sv}</span>
            </div>
          `}
        </div>
      </div>
      <div class="roster-weapons-row">
        <div class="flex gap-1" style="flex-wrap:wrap;">
          ${ws.map(w => `<span class="badge ${w.type==='ranged'?'badge-cyan':'badge-orange'}">${w.type==='ranged'?'🎯':'⚔️'} ${esc(w.name)}</span>`).join('')}
        </div>
        ${sel && tpl.slots && tpl.slots.length ? `<button class="btn btn-xs btn-ghost-orange shrink-0" onclick="openLoadoutModal('draft','${tpl.key}',event)">무기 변경 ⇄</button>` : ''}
      </div>`;
    return `
    <div class="card roster-card ${sel ? 'card-selected' : ''}" onclick="${!tpl.duplicate ? `toggleDraftUnique('${tpl.key}')` : ''}" style="${!tpl.duplicate ? 'cursor:pointer;' : ''}">
      ${pKey ? `<div class="roster-card-portrait-row"><img class="op-portrait" src="${portraitCache[pKey]}" alt="${esc(tpl.name)}" onclick="openPortraitPreview('${pKey}','${esc(tpl.name).replace(/'/g,"\\'")}',event)"><div class="roster-card-inner">${innerHtml}</div></div>` : `<div class="roster-card-inner">${innerHtml}</div>`}
    </div>`;
  }).join('');

  const chips = [];
  if (draft.leaderKey) {
    const l = f.leaders.find(x => x.key === draft.leaderKey);
    if (l) chips.push(`<span class="badge badge-orange">★ ${l.name}</span>`);
  }
  f.pool.forEach(p => {
    const c = draft.counts[p.key] || 0;
    if (c === 1) chips.push(`<span class="badge">${p.name}</span>`);
    else if (c > 1) chips.push(`<span class="badge badge-cyan">${p.name} ×${c}</span>`);
  });
  document.getElementById('r-summary-chips').innerHTML = chips.join('');

  const dep = document.getElementById('btn-deploy');
  dep.className = 'btn w-full ' + (valid ? 'btn-emerald' : 'btn-orange');
  if (state.matchFlow === 'new_match' && state.pickerTarget === 'my') {
    dep.textContent = `내 킬팀 확정 (${total}명) · 다음: 상대 팀 선택 →`;
  } else if (state.matchFlow === 'guide_preview') {
    dep.textContent = `이 킬팀을 내 팀으로 선택 (${total}명) →`;
  } else if (state.appMode === 'devlan' && state.pickerTarget === 'my') {
    dep.textContent = `편성 완료 (${total}명) · 데블란 미션으로 →`;
  } else if (state.matchFlow === 'single_edit') {
    dep.textContent = `전장 투입 (${total}명 · 운드표 복귀) →`;
  } else {
    dep.textContent = `전장 투입 (${total}명 · 운드표 시작) →`;
  }
}

function makeOperative(tpl, idx = '') {
  const slots = clone(tpl.slots || []);
  if (draft.slotSelections[tpl.key]) {
    slots.forEach(s => { if (draft.slotSelections[tpl.key][s.id]) s.selected = draft.slotSelections[tpl.key][s.id]; });
  }
  return {
    id: uid('op'),
    tplKey: tpl.key || '',
    name: idx ? `${tpl.name} #${idx}` : tpl.name,
    role: tpl.role || '',
    maxWounds: tpl.w,
    currentWounds: tpl.w,
    apl: tpl.apl,
    sv: tpl.sv || '3+',
    m: tpl.m || '6"',
    aplMod: 0,
    remAp: tpl.apl,
    actionsUsed: [],
    order: 'conceal',
    ready: true,
    dropped: false,
    inspiring: false,
    aiType: tpl.aiType || '',
    memo: '',
    counteracted: false,
    limitedUsed: {},
    markerColor: '',
    markerTag: '',
    statusTags: { cover: false, vantage: false, aura: false, guard: false, stunned: false, poisoned: false, carrying: false },
    triggers: clone(tpl.triggers || { fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:[], customAlert:'', customCond:'' }),
    slots,
    fixedWeapons: clone(tpl.fixedWeapons || []),
    customWeapons: []
  };
}

function deployRoster() {
  const f = FACTIONS[draft.factionId];
  if (!f) return;
  const total = getDraftTotal();
  if (total === 0) { toast('최소 1명 이상 선택해 주세요.'); return; }

  const ops = [];
  if (draft.leaderKey) {
    const l = f.leaders.find(x => x.key === draft.leaderKey);
    if (l) ops.push(makeOperative(l));
  }
  f.pool.forEach(tpl => {
    const c = draft.counts[tpl.key] || 0;
    for (let i = 1; i <= c; i++) {
      ops.push(makeOperative(tpl, c > 1 ? i : ''));
    }
  });

  const k = state.pickerTarget;
  state.teams[k] = {
    factionId: f.id,
    label: f.name,
    cp: state.appMode === 'devlan' && k === 'my' ? 2 : 3,
    vp: 0,
    startingCount: countKillOpEligible(ops),
    scores: defaultTeamScores(),
    equip: defaultTeamEquip(),
    ruleOption: '',
    tpUses: {},
    prescience: f.id === 'nemesis_claw' ? rollD3() : 0,
    operatives: ops
  };
  if (k === 'enemy') state.npoMode = !!f.isNpo;
  state.activeTeam = k;
  if (!hasAnyOperativeActed()) {
    state.turnOwner = 'free';
    state.roundReadyToAdvance = false;
    state.tp1InitPrompted = false;
  }
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  saveState();
  if (state.appMode === 'devlan' && k === 'my') {
    state.matchFlow = '';
    saveState();
    goToView('devlan');
    toast(`${f.name} (${ops.length}명) 편성 완료! 이제 미션을 선택하세요.`);
  } else if ((state.matchFlow === 'new_match' || state.matchFlow === 'guide_preview') && k === 'my') {
    state.appMode = 'killteam';
    state.matchFlow = 'new_match';
    state.pickerTarget = 'enemy';
    saveState();
    goToView('factions');
    toast(`✅ 내 킬팀 [${f.name}] 확정! 바로 상대 킬팀(또는 NPO)을 선택하세요.`);
  } else {
    state.matchFlow = '';
    saveState();
    goToView('tracker');
    const bothReady = state.teams.my.operatives.length > 0 && state.teams.enemy.operatives.length > 0;
    if (maybeTriggerTp1StrategyPhase()) {
      toast(`⚔️ 양 팀 편성 완료! TP 1 선공(Initiative) 주사위를 굴려 시작하세요.`);
    } else if (!bothReady) {
      const otherLabel = k === 'my' ? '상대 킬팀(또는 NPO)' : '내 킬팀';
      toast(`${f.name} (${ops.length}명) 투입 완료! ${otherLabel}도 편성하면 TP 1 선공 팝업이 자동으로 열립니다.`);
    } else {
      toast(f.id === 'nemesis_claw' ? `${f.name} 투입 완료! 🔮 비저너리 예지 ${state.teams[k].prescience} pt 획득 (TP 1)` : `${f.name} (${ops.length}명) 전장 투입 완료!`);
    }
  }
}

function hasAnyOperativeActed() {
  return ['my', 'enemy'].some(k =>
    (state.teams[k] && state.teams[k].operatives || []).some(o =>
      !o.ready || (Array.isArray(o.actionsUsed) && o.actionsUsed.length > 0) || o.currentWounds < o.maxWounds
    )
  );
}

function maybeTriggerTp1StrategyPhase() {
  if (state.appMode !== 'killteam') return false;
  if (state.tp !== 1) return false;
  if (state.tp1InitPrompted) return false;
  if (!state.teams.my.operatives.length || !state.teams.enemy.operatives.length) return false;
  if (hasAnyOperativeActed()) return false;
  state.tp1InitPrompted = true;
  saveState();
  openStrategyPhaseModal(false, { isTp1Start: true });
  return true;
}

// ============================================================================


// ============================================================================
// 7. 3단계: 간소화된 택티컬 운드표 & 요원 터치 3탭 조종 창
// ============================================================================
function renderTracker() {
  syncTeamVpTotals();
  const tokBtn = document.getElementById('btn-token-hub');
  if (tokBtn && state.board) {
    const expSmokes = (state.board.smokes || []).filter(s => s.tpPlaced < state.tp).length;
    const critOp = getActiveCritOp();
    const mBadge = !critOp && state.appMode === 'killteam' ? ' <span class="badge badge-orange" style="padding:0 4px;">미선택</span>' : '';
    const sBadge = expSmokes > 0 ? ` <span class="badge badge-red" style="padding:0 4px;">${expSmokes}</span>` : '';
    tokBtn.innerHTML = `🎯<span class="hide-mobile-sm"> 미션·점수</span>${mBadge}${sBadge}`;
  }
  const modeSub = document.getElementById('hud-mode-sub');
  const dvBar = document.getElementById('hud-devlan-bar');
  if (state.appMode === 'devlan') {
    const m = getDevlanMission();
    const dv = state.devlan;
    modeSub.textContent = `TERROR ON DEVLAN // M${m.code}`;
    modeSub.style.color = '#fca5a5';
    dvBar.classList.remove('hidden');
    const lastSummary = dv.lastCard !== null
      ? `최근 [${dv.lastCard}] ${dv.lastResult ? dv.lastResult.title : ''}${dv.lastSpawnNote ? ` · ${dv.lastSpawnNote}` : ''}`
      : '내 요원 턴 종료 시 NPO 카드 1장 자동 드로우';
    dvBar.innerHTML = `
      <div class="flex items-center justify-between gap-2" style="background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.5);border-radius:11px;padding:7px 10px;">
        <div class="flex-1" style="min-width:0;">
          <div class="flex items-center gap-2">
            <span style="font-size:11px;font-weight:900;color:#fca5a5;" class="truncate">🦂 M${m.code}. ${esc(m.name)}</span>
            <span class="badge mono" style="font-size:9px;">덱 ${dv.deck.length}장</span>
            ${m.id===5 ? `<span class="badge badge-orange mono" style="font-size:9px;">재생 ${dv.rtTotalRegen||0}/3</span>` : ''}
            ${m.id===8 ? `<span class="badge badge-orange mono" style="font-size:9px;">비콘 ${dv.beaconDamage||0}/35</span>` : ''}
          </div>
          <div style="font-size:11px;color:#fde68a;font-weight:700;margin-top:2px;" class="truncate">${esc(lastSummary)}</div>
        </div>
        <button class="btn btn-xs btn-red shrink-0" onclick="openDevlanDeckModal(false)">🃏 덱 열기</button>
      </div>`;
  } else {
    modeSub.textContent = 'KILL TEAM // KT24';
    modeSub.style.color = 'var(--cyan)';
    dvBar.classList.add('hidden');
  }

  const turnBarEl = document.getElementById('hud-turn-bar');
  if (turnBarEl) turnBarEl.innerHTML = buildTurnBarHtml();

  const tpWrap = document.getElementById('hud-tp');
  const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
  tpWrap.innerHTML = Array.from({length:maxTp}, (_,i)=>i+1).map(n => {
    const cls = n === state.tp ? 'active' : (n < state.tp ? 'past' : '');
    return `<span class="tp-box ${cls}">${n}</span>`;
  }).join('');

  const dualActive = isUnfolded() && state.foldDualView !== false;
  const foldBtn = document.getElementById('btn-fold-layout');
  if (foldBtn) foldBtn.textContent = dualActive ? '⊞ 2열 집중' : '◫ 양팀 분할';
  updateGlobalUndoButton();
  const sortBtn = document.getElementById('btn-sort-ready');
  if (sortBtn) {
    sortBtn.className = 'btn btn-xs ' + (state.sortReadyFirst !== false ? 'btn-ghost-emerald' : '');
    sortBtn.textContent = state.sortReadyFirst !== false ? '⇅ 대기순' : '⇅ 원래순';
  }
  const cmpBtn = document.getElementById('btn-compact-cards');
  if (cmpBtn) {
    cmpBtn.className = 'btn btn-xs ' + (state.compactCards ? 'btn-ghost-orange' : '');
    cmpBtn.textContent = state.compactCards ? '▤ 간편 ON' : '▤ 간편';
  }

  document.getElementById('hud-single-controls').classList.toggle('hidden', dualActive);
  document.getElementById('tracker-single-wrap').classList.toggle('hidden', dualActive);
  document.getElementById('tracker-dual-wrap').classList.toggle('hidden', !dualActive);

  if (dualActive) {
    renderDualPane('my');
    renderDualPane('enemy');
    return;
  }

  const myOps = state.teams.my.operatives;
  const enOps = state.teams.enemy.operatives;
  const myAlive = myOps.filter(o => o.currentWounds > 0).length;
  const enAlive = enOps.filter(o => o.currentWounds > 0).length;

  document.getElementById('cnt-my').textContent = `${myAlive}/${myOps.length}`;
  document.getElementById('cnt-enemy').textContent = `${enAlive}/${enOps.length}`;
  document.getElementById('tab-enemy-label').textContent = state.npoMode ? '🤖 NPO 적군' : '⚔️ 상대 킬팀';
  document.getElementById('tab-my').className = 'seg-btn' + (state.activeTeam === 'my' ? ' active-cyan' : '');
  document.getElementById('tab-enemy').className = 'seg-btn' + (state.activeTeam === 'enemy' ? ' active-orange' : '');

  const team = state.teams[state.activeTeam];
  const vpInfo = getTeamScoreBreakdown(state.activeTeam);
  document.getElementById('val-cp').textContent = team.cp;
  document.getElementById('val-vp').textContent = vpInfo.total;
  const vpSubEl = document.getElementById('val-vp-sub');
  if (vpSubEl) vpSubEl.textContent = `C${vpInfo.crit}·T${vpInfo.tac}·K${vpInfo.kill}`;
  document.getElementById('hud-team-name').innerHTML = `${getFactionIconHtml(team.factionId, true)}${esc(team.label)} (${team.operatives.length}명)`;
  document.getElementById('hud-faction-banner').innerHTML = buildFactionBannerHtml(team, state.activeTeam);

  renderOperatives();
}

function renderDualPane(teamKey) {
  const team = state.teams[teamKey];
  const alive = team.operatives.filter(o => o.currentWounds > 0).length;
  const isMy = teamKey === 'my';
  const titleTag = isMy ? '🛡️ 내 킬팀' : (state.npoMode ? '🤖 NPO 적군' : '⚔️ 상대 킬팀');
  const headEl = document.getElementById(`dual-head-${teamKey}`);
  const listEl = document.getElementById(`dual-list-${teamKey}`);

  headEl.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-1 flex-1" style="min-width:0;">
        <span class="badge ${isMy ? 'badge-cyan' : 'badge-orange'}">${titleTag}</span>
        <span style="font-weight:900;font-size:14px;color:#fff;" class="truncate">${getFactionIconHtml(team.factionId, true)}${esc(team.label)}</span>
        <span class="badge mono">${alive}/${team.operatives.length}</span>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        ${isMy ? `<button class="btn btn-xs ${state.compactCards?'btn-ghost-orange':''}" onclick="toggleCompactCards()" title="간편 카드 모드 전환">▤ 간편</button>` : ''}
        <button class="btn btn-xs" onclick="state.matchFlow='single_edit';state.pickerTarget='${teamKey}';goToView('factions');">변경</button>
        <button class="btn btn-xs btn-ghost-cyan" onclick="openOpModal('','${teamKey}')">+ 모델</button>
      </div>
    </div>
    <div class="grid-2">
      <div class="flex items-center justify-between" style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:3px;">
        <button class="btn btn-xs" style="width:32px;height:32px;padding:0;font-size:15px;" onclick="adjustRes('cp',-1,'${teamKey}')">-</button>
        <div class="text-center mono"><span style="font-size:9px;color:var(--orange);font-weight:800;">CP </span><b style="font-size:15px;color:#fff;">${team.cp}</b></div>
        <button class="btn btn-xs" style="width:32px;height:32px;padding:0;font-size:15px;color:var(--orange);" onclick="adjustRes('cp',1,'${teamKey}')">+</button>
      </div>
      <div class="flex items-center justify-between" style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:3px;">
        <button class="btn btn-xs" style="width:32px;height:32px;padding:0;font-size:15px;" onclick="adjustRes('vp',-1,'${teamKey}')">-</button>
        <button type="button" class="text-center mono" style="background:transparent;padding:0 2px;" onclick="openTokenHub('score')" title="점수판 열기">
          <div style="font-size:8px;color:var(--muted);">C${getTeamScoreBreakdown(teamKey).crit}·T${getTeamScoreBreakdown(teamKey).tac}·K${getTeamScoreBreakdown(teamKey).kill}</div>
          <div><span style="font-size:9px;color:var(--cyan);font-weight:800;">VP </span><b style="font-size:15px;color:#fff;">${getTeamScoreBreakdown(teamKey).total}</b></div>
        </button>
        <button class="btn btn-xs" style="width:32px;height:32px;padding:0;font-size:15px;color:var(--cyan);" onclick="adjustRes('vp',1,'${teamKey}')">+</button>
      </div>
    </div>
    ${buildFactionBannerHtml(team, teamKey)}
  `;

  if (!team.operatives.length) {
    listEl.innerHTML = `
      <div class="card text-center" style="padding:28px 12px;border-style:dashed;">
        <div style="font-size:13px;font-weight:800;color:var(--muted);">배치된 모델 없음</div>
        <div class="flex justify-center gap-2 mt-3">
          <button class="btn btn-sm btn-orange" onclick="state.pickerTarget='${teamKey}';goToView('factions')">🎯 킬팀 선택</button>
          <button class="btn btn-sm" onclick="openOpModal('','${teamKey}')">+ 추가</button>
        </div>
      </div>`;
  } else {
    const sortedOps = getSortedOperatives(team.operatives, teamKey);
    listEl.innerHTML = sortedOps.map(op => buildOperativeCardHtml(op, team, teamKey)).join('');
  }
}

function renderOptionSummaryBar(opt, kind, emptyHint) {
  const summaries = (typeof FACTION_OPTION_SUMMARIES !== 'undefined') ? FACTION_OPTION_SUMMARIES : {};
  if (opt && summaries[opt]) {
    return `
      <div class="faction-summary-bar clickable" onclick="openRulePopup('${kind}','${jsStr(opt)}',event)" title="터치하여 상세 룰 보기">
        <span class="flex-1" style="min-width:0;"><b>💡 ${esc(opt)}:</b> ${esc(summaries[opt])}</span>
        <span class="badge badge-orange shrink-0">설명 ?</span>
      </div>`;
  }
  return `
    <div class="faction-summary-bar" style="color:var(--muted);border-color:var(--border);">
      <span>💡 ${esc(emptyHint)}</span>
    </div>`;
}

function buildFactionBannerHtml(team, teamKey) {
  if (team.factionId === 'nemesis_claw') {
    const presc = team.prescience || 0;
    const atkRem = getTpUsed(team, 'nc_prescience_atk') ? 0 : 1;
    const defRem = getTpUsed(team, 'nc_prescience_def') ? 0 : 1;
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(99,102,241,0.16);border:1px solid rgba(99,102,241,0.5);border-radius:10px;padding:5px 8px;">
        <div class="flex items-center gap-1" style="flex-wrap:wrap;">
          <button type="button" class="rule-pill rule-pill-purple" onclick="openRulePopup('trait','예지',event)">🔮 예지 ${presc}pt ?</button>
          <button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','어둠의 장막',event)">🌑 어둠의 장막 ?</button>
          <span class="mono" style="font-size:10px;color:#cbd5e1;">통찰 ${atkRem}/1 · 흉조 ${defRem}/1</span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustPrescience('${teamKey}',-1)">-</button>
          <button class="btn btn-xs btn-ghost-cyan" style="min-height:26px;padding:2px 6px;" onclick="rerollPrescienceD3('${teamKey}')">🎲D3</button>
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustPrescience('${teamKey}',1)">+</button>
        </div>
      </div>`;
  } else if (team.factionId === 'death_korps') {
    const orders = ['조준 (Take Aim)', '돌격 (Fix Bayonets)', '엄폐 (Take Cover)', '고정 (Move! Move!)'];
    return `
      <div>
        <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
          <button type="button" class="badge badge-emerald" style="cursor:pointer;" onclick="openRulePopup('trait','근위병 명령',event)">📢 명령 ?</button>
          ${orders.map(o => `<button class="status-chip ${team.ruleOption===o?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(o)}','${teamKey}')">${esc(o)}</button>`).join('')}
        </div>
        ${renderOptionSummaryBar(team.ruleOption, 'trait', '근위병 명령을 선택하면 1줄 효과 요약이 바로 표시됩니다.')}
      </div>`;
  } else if (team.factionId === 'angels_of_death') {
    const tactics = ['명사수 (Sharpshooter)', '강인함 (Hardy)', '결투가 (Dueller)'];
    return `
      <div>
        <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
          <button type="button" class="badge badge-orange" style="cursor:pointer;" onclick="openRulePopup('trait','아스타르테스',event)">⚔️ 챕터 전술 ?</button>
          ${tactics.map(t => `<button class="status-chip ${team.ruleOption===t?'on-cyan':''}" onclick="setFactionRuleOption('${jsStr(t)}','${teamKey}')">${esc(t)}</button>`).join('')}
        </div>
        ${renderOptionSummaryBar(team.ruleOption, 'trait', '챕터 전술을 선택하면 1줄 효과 요약과 설명 팝업을 바로 볼 수 있습니다.')}
      </div>`;
  } else if (team.factionId === 'deathwatch') {
    const sia = ['Blast 1"', 'Devastating 1', 'Lethal 5+', 'Piercing Crits 1', 'Rending', 'Severe'];
    const rem = getTpUsed(team, 'dw_sia') ? 0 : 1;
    return `
      <div>
        <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
          <button type="button" class="badge badge-cyan" style="cursor:pointer;" onclick="openRulePopup('trait','베테랑 아스타르테스',event)">🎯 SIA (${rem}/1) ?</button>
          ${sia.map(s => `<button class="status-chip ${team.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(s)}','${teamKey}')">${esc(s)}</button>`).join('')}
        </div>
        ${renderOptionSummaryBar(team.ruleOption, 'weapon', '특수 탄약(SIA)을 고르면 1줄 효과 요약이 표시됩니다 (턴당 1회).')}
      </div>`;
  } else if (team.factionId === 'kasrkin') {
    const skills = ["Light 'Em Up (Severe)", 'Strike Fast (이동+1")', 'Ice In Your Veins (피해-1)', 'For Cadia! (근접+1)'];
    return `
      <div>
        <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
          <button type="button" class="badge badge-emerald" style="cursor:pointer;" onclick="openRulePopup('trait','베테랑 지휘(Skill+1)',event)">🎖️ 무술 숙련 ?</button>
          ${skills.map(s => `<button class="status-chip ${team.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(s)}','${teamKey}')">${esc(s)}</button>`).join('')}
        </div>
        ${renderOptionSummaryBar(team.ruleOption, 'trait', '무술 숙련을 선택하면 1줄 효과 요약이 바로 표시됩니다.')}
      </div>`;
  } else if (team.factionId === 'murderwing') {
    return `<button type="button" class="badge badge-purple w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','점프 팩',event)"><span>🦅 점프 팩(BOOST 도약) · 아스타르테스 2회 사격/근접</span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (team.factionId === 'celestian_insidiants') {
    return `<button type="button" class="badge badge-soft-red w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','고무됨',event)"><span>🔥 고무(Severe) · 순교(6" 축복) · 성유물 TP당 1주사위 무시</span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (team.factionId === 'spectre_squad') {
    return `<button type="button" class="badge badge-emerald w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','정예 야전술',event)"><span>🌲 정예 야전술(적 인터럽트) · 위장 망토(엄폐 방어 +1)</span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (team.factionId === 'tempestus_aquilons') {
    return `<button type="button" class="badge badge-cyan w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','강하 투입',event)"><span>🪂 강하 투입(Drop Insertion) · 강하 직후 6" 내 사격 리롤</span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (team.factionId === 'legionaries') {
    return `<button type="button" class="badge badge-soft-red w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','카오스의 낙인',event)"><span>✴️ 카오스의 낙인 · 아스타르테스 2회 사격/근접</span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (team.factionId === 'plague_marines') {
    return `<button type="button" class="badge badge-emerald w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','역겨운 강인함',event)"><span>☣️ 역겨운 강인함(피해3+ 4+경감) · 독성(Poison)</span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (team.factionId === 'legion_of_the_damned') {
    return `<button type="button" class="badge badge-orange w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','파이로모티스',event)"><span>🔥 파이로모티스(턴별 강화) · TP 1~3 매 턴 2명 현현</span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (team.factionId === 'exaction_squad') {
    return `<button type="button" class="badge badge-cyan w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','무자비한 효율',event)"><span>⚖️ 무자비한 효율(근접 중 사격) · 정의의 표식 · 방패 진압</span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (teamKey === 'enemy' && state.npoMode) {
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.5);border-radius:10px;padding:5px 9px;">
        <span style="font-size:11px;font-weight:800;color:#fca5a5;" class="truncate">🤖 NPO AI 활성 · 자동 방어/근접 대응</span>
        <button type="button" class="btn btn-xs btn-ghost-orange shrink-0" style="min-height:26px;" onclick="openNpoGuideModal()">🧠 자동/수동·이유</button>
      </div>`;
  }
  return '';
}

function setFactionRuleOption(opt, teamKey = state.activeTeam) {
  const t = state.teams[teamKey];
  if (!t) return;
  t.ruleOption = (t.ruleOption === opt) ? '' : opt;
  saveState();
  renderTracker();
}

function renderOperatives() {
  if (isUnfolded() && state.foldDualView !== false) {
    renderDualPane('my');
    renderDualPane('enemy');
    return;
  }
  const team = state.teams[state.activeTeam];
  const listEl = document.getElementById('op-list');
  const emptyEl = document.getElementById('empty-box');
  if (!team.operatives.length) {
    listEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');
  const sortedOps = getSortedOperatives(team.operatives, state.activeTeam);
  listEl.innerHTML = sortedOps.map(op => buildOperativeCardHtml(op, team, state.activeTeam)).join('');
}

// 요구사항 ①: 간소화된 요원 로스터 카드 (현황 표기 중심 · 하단 -1W/+1W/턴종료/조종 버튼 바 완전 삭제 · 터치 시 조종 창)
function buildOperativeCardHtml(op, team, teamKey) {
  const dead = op.currentWounds <= 0;
  const injured = !dead && op.currentWounds < (op.maxWounds / 2);
  const pct = Math.max(0, Math.min(100, Math.round((op.currentWounds / op.maxWounds) * 100)));
  const hpCls = dead ? 'hp-dead' : (injured ? 'hp-low' : (pct <= 70 ? 'hp-mid' : 'hp-ok'));
  const turnLocked = !dead && isTeamTurnLocked(teamKey);
  const npoHighlighted = isDevlanNpoHighlighted(op, teamKey);
  const npoStandby = isDevlanNpoStandby(op, teamKey);
  const inProgress = isOpInProgress(op, teamKey);
  const orderCls = !dead && !inProgress && !npoHighlighted && !injured
    ? (op.order === 'engage' ? ' card-order-engage' : ' card-order-conceal')
    : '';
  const cardCls = (dead ? 'card-dead' : (inProgress ? 'card-in-progress' : (npoHighlighted ? 'card-npo-active' : (injured ? 'card-injured' : (!op.ready ? 'card-expended' : '')))))
    + orderCls
    + (turnLocked ? ' card-turn-locked' : '')
    + (npoStandby ? ' card-npo-standby' : '')
    + (state.compactCards ? ' card-compact' : '');
  const maxAp = getMaxAp(op);
  const remAp = dead ? 0 : getRemAp(op);
  const tr = op.triggers || {};

  const apPips = Array.from({ length: maxAp }, (_, i) => `<span class="ap-pip ${i < remAp ? '' : 'spent'}"></span>`).join('');

  // 실시간 상태(전면 강조) vs 고정 패시브 특성(요약 칩으로 분리)
  const livePills = [];
  const passiveTraits = [];

  if (injured) {
    const injLabel = tr.ignoreInj ? '부상 무시' : '⚠️ 부상 (-1명중/-2"M)';
    livePills.push(`<button type="button" class="rule-pill pill-live-status ${tr.ignoreInj ? 'rule-pill-cyan' : 'rule-pill-red'}" onclick="openRulePopup('trait','${tr.ignoreInj ? '부상 무시' : '부상'}',event)">${injLabel}</button>`);
  }
  if (dead) livePills.push(`<span class="badge pill-live-status">💀 전투불능</span>`);
  if (op.statusTags && op.statusTags.cover) livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-cyan" onclick="openRulePopup('trait','엄폐',event)">🛡️ 엄폐</button>`);
  if (op.statusTags && op.statusTags.vantage) livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-orange" onclick="openRulePopup('trait','고지대',event)">⬆️ 고지대</button>`);
  if (op.statusTags && op.statusTags.guard) livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-emerald" onclick="openRulePopup('trait','경계 중',event)">👁️ 경계 중</button>`);
  if (op.statusTags && op.statusTags.stunned) livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-red" onclick="openRulePopup('trait','기절',event)">💫 기절 (APL-1)</button>`);
  if (op.statusTags && op.statusTags.poisoned) livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-purple" onclick="openRulePopup('trait','독성',event)">🧪 독성</button>`);
  if (op.statusTags && op.statusTags.carrying) livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-orange" onclick="openRulePopup('trait','마커 운반',event)">📦 마커 운반</button>`);
  if (op.statusTags && op.statusTags.aura) livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-purple" onclick="openRulePopup('trait','오라 활성',event)">💀 오라</button>`);
  if (op.counteracted) livePills.push(`<button type="button" class="rule-pill pill-live-status" onclick="openRulePopup('trait','반격 완료',event)">⚡ 반격 완료</button>`);

  if (team.factionId === 'tempestus_aquilons') {
    const lbl = op.dropped ? '🪂 강하 완료' : '✈️ 공중 대기';
    livePills.push(`<button type="button" class="rule-pill pill-live-status ${op.dropped ? 'rule-pill-cyan' : ''}" onclick="openRulePopup('trait','${op.dropped ? '강하 완료' : '공중 대기'}',event)">${lbl}</button>`);
  }
  if (team.factionId === 'celestian_insidiants' && op.inspiring) {
    livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-orange" onclick="openRulePopup('trait','고무됨',event)">✨ 고무됨</button>`);
  }
  if (op.isRedTerror) {
    livePills.push(`<span class="badge pill-live-status ${op.rtMode==='hunt'?'badge-orange':'badge-purple'}">${op.rtMode==='hunt'?'🦂 HUNT':'🕳️ LURK'}</span>`);
    livePills.push(`<span class="badge pill-live-status ${op.rtUnderground?'badge-cyan':'badge-soft-red'}">${op.rtUnderground?'🕳️ 지하':'🌋 지상'}</span>`);
    if ((op.rtRegenTokens || 0) > 0) livePills.push(`<span class="badge pill-live-status badge-orange">♻️ 재생 ${op.rtRegenTokens}</span>`);
  }
  if (tr.isMedic) {
    livePills.push(`<button type="button" class="rule-pill pill-live-status ${tr.medicUsed?'':'rule-pill-emerald'}" onclick="openRulePopup('trait','메딕!',event)">💉 메딕! ${tr.medicUsed?'(소진)':'(대기)'}</button>`);
  }

  if (tr.fnp > 0) passiveTraits.push(`FNP ${tr.fnp}+`);
  if (tr.dr > 0) passiveTraits.push(`피해 경감 -${tr.dr}`);
  if (tr.deathCheck) passiveTraits.push('사망 체크');
  (tr.tags || []).forEach(tg => {
    if (!['FNP 5+','피해 경감 -1','메딕!'].includes(tg) && !passiveTraits.includes(tg)) {
      passiveTraits.push(tg);
    }
  });

  const npoBannerHtml = npoHighlighted ? `
    <div class="npo-active-banner">
      <span>🎯 이번 차례 활성화 대상${state.enemyActsLeft > 1 ? ` (${state.enemyActsLeft}명 남음)` : ''}</span>
      ${state.devlan.activeCardBuff ? `<span class="badge badge-orange">${esc(state.devlan.activeCardBuff)}</span>` : '<span class="badge badge-red">이동/공격 필요</span>'}
    </div>` : '';

  const markerColor = op.markerColor || '';
  const markerTag = op.markerTag || '';
  const markerBadgeHtml = (markerColor || markerTag)
    ? (markerTag
        ? `<span class="model-tag-pill" style="${markerColor ? `border-color:${markerColor};` : ''}">${markerColor ? `<span class="model-dot" style="width:9px;height:9px;background:${markerColor};color:${markerColor};"></span>` : ''}${esc(markerTag)}</span>`
        : `<span class="model-dot" style="background:${markerColor};color:${markerColor};" title="모델 식별 색상"></span>`)
    : '';

  const pKey = resolveOperativePortraitKey(op, team);
  const statusShortBadge = op.counteracting
    ? `<span class="badge badge-orange" style="border-color:var(--orange);">⚡ 반격 (${remAp}AP)</span>`
    : (inProgress
        ? `<span class="badge badge-cyan" style="border-color:var(--cyan);">⚡ 행동 중 (${remAp}AP)</span>`
        : `<span class="badge ${op.ready?'badge-emerald':''}">${op.ready?'● 대기':'✓ 완료'}</span>`);

  // 간편 카드 모드 (다수 팩션 2줄 압축 뷰)
  if (state.compactCards) {
    const quickIcons = [
      injured && !tr.ignoreInj ? '⚠️' : '',
      op.statusTags && op.statusTags.cover ? '🛡️' : '',
      op.statusTags && op.statusTags.vantage ? '⬆️' : '',
      op.statusTags && op.statusTags.guard ? '👁️' : '',
      op.statusTags && op.statusTags.stunned ? '💫' : '',
      op.statusTags && op.statusTags.carrying ? '📦' : '',
      tr.isMedic && !tr.medicUsed ? '💉' : ''
    ].filter(Boolean).join('');

    return `
    <article class="card op-card-clickable ${cardCls}" data-op-id="${op.id}" data-npo-highlight="${npoHighlighted ? '1' : '0'}" onclick="openOpControlModal('${op.id}','${teamKey}')">
      ${npoBannerHtml}
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1 flex-1" style="min-width:0;">
          ${pKey ? `<img class="op-portrait-xs" style="width:28px;height:28px;border-radius:7px;" src="${portraitCache[pKey]}" alt="${esc(op.name)}" onclick="openPortraitPreview('${jsStr(pKey)}','${jsStr(op.name)}',event)">` : ''}
          ${markerBadgeHtml}
          <span class="badge ${op.order==='engage'?'badge-orange':'badge-cyan'}" style="padding:1px 5px;">${op.order==='engage'?'⚔️':'🛡️'}</span>
          <span style="font-weight:900;font-size:13.5px;color:#fff;" class="truncate">${esc(op.name)}</span>
          ${quickIcons ? `<span style="font-size:11px;flex-shrink:0;">${quickIcons}</span>` : ''}
        </div>
        <div class="flex items-center gap-1 shrink-0 mono">
          ${statusShortBadge}
          <span style="font-size:12px;font-weight:900;color:var(--cyan);">${remAp}AP</span>
        </div>
      </div>
      <div class="flex items-center gap-2 mt-2">
        <div class="hp-track flex-1"><div class="hp-fill ${hpCls}" style="width:${pct}%;"></div></div>
        <span class="mono shrink-0" style="font-size:13px;font-weight:900;min-width:46px;text-align:right;color:${dead?'var(--dim)':(injured?'var(--red)':'#fff')};">${op.currentWounds}/${op.maxWounds}W</span>
      </div>
    </article>`;
  }

  // 기본 카드 모드 (시인성 강화: 교전/은신 색상 띠 · 큰 체력/AP 숫자 · 실시간 상태 분리)
  const topRowsHtml = `
    <div class="flex items-center justify-between gap-2 mb-2">
      <div class="flex items-center gap-1 flex-1" style="min-width:0;flex-wrap:wrap;">
        ${markerBadgeHtml}
        <span style="font-weight:900;font-size:15.5px;color:#fff;" class="truncate">${esc(op.name)}</span>
        ${op.role ? `<span class="badge">${esc(op.role)}</span>` : ''}
      </div>
      <div class="flex items-center gap-1 shrink-0 mono" onclick="event.stopPropagation()">
        <span class="badge">M ${esc(op.m||'6"')}</span>
        <span class="badge">SV ${esc(op.sv||'3+')}</span>
        <button class="btn btn-xs" style="min-width:26px;min-height:26px;padding:0 5px;" onclick="openOpModal('${op.id}','${teamKey}')" title="모델 편집 · 삭제">✎</button>
      </div>
    </div>

    <div class="flex items-center justify-between gap-2 mb-2" style="flex-wrap:wrap;">
      <div class="flex items-center gap-1">
        <span class="badge ${op.order==='engage'?'badge-orange':'badge-cyan'}" style="font-size:11px;padding:3px 8px;">${op.order==='engage'?'⚔️ 교전':'🛡️ 은신'}</span>
        ${statusShortBadge}
      </div>
      <div class="flex items-center gap-2 mono">
        <span style="font-size:12px;color:var(--cyan);font-weight:900;">AP ${remAp}/${maxAp}</span>
        <span class="ap-pip-row">${apPips}</span>
      </div>
    </div>`;

  const passiveChipHtml = passiveTraits.length
    ? `<button type="button" class="passive-summary-chip" onclick="event.stopPropagation();openOpControlModal('${op.id}','${teamKey}','defense',true);" title="터치해 특성 상세 확인">⚡ 특성 ${passiveTraits.length}개</button>`
    : '';

  return `
  <article class="card op-card-clickable ${cardCls}" data-op-id="${op.id}" data-npo-highlight="${npoHighlighted ? '1' : '0'}" onclick="openOpControlModal('${op.id}','${teamKey}')">
    ${npoBannerHtml}
    ${pKey ? `<div class="flex items-center gap-2 mb-1"><img class="op-portrait-sm" src="${portraitCache[pKey]}" alt="${esc(op.name)}" onclick="openPortraitPreview('${jsStr(pKey)}','${jsStr(op.name)}',event)"><div class="flex-1" style="min-width:0;">${topRowsHtml}</div></div>` : topRowsHtml}

    <div class="mb-2">
      <div class="flex items-center justify-between" style="margin-bottom:4px;">
        <span class="mono" style="font-size:10px;color:var(--muted);font-weight:800;">WOUNDS</span>
        <span class="mono" style="font-size:19px;font-weight:900;line-height:1;color:${dead?'var(--dim)':(injured?'var(--red)':'#fff')};">${op.currentWounds} <span style="font-size:12px;color:var(--dim);">/ ${op.maxWounds}</span></span>
      </div>
      <div class="hp-track"><div class="hp-fill ${hpCls}" style="width:${pct}%;"></div></div>
    </div>

    ${(livePills.length || passiveChipHtml) ? `<div class="flex items-center gap-1" style="flex-wrap:wrap;">${livePills.join('')}${passiveChipHtml}</div>` : ''}

    ${(() => {
      const hist = Array.isArray(op.apHistory) ? op.apHistory : [];
      if (dead || (!hist.length && op.ready)) return '';
      const chips = hist.map(h => `<span class="ap-log-chip">${esc(h.label)}${h.cost > 0 ? `(-${h.cost})` : '(0)'}</span>`).join('<span style="color:var(--dim);">→</span>');
      const endRem = op.ready ? remAp : (typeof op.endRemAp === 'number' ? op.endRemAp : 0);
      return `<div class="ap-log-strip">
        <span class="mono" style="font-size:9.5px;color:var(--muted);font-weight:800;">AP 기록</span>
        ${chips || '<span style="font-size:10px;color:var(--dim);">행동 없음</span>'}
        <span class="mono" style="margin-left:auto;font-size:10px;color:${op.ready?'var(--cyan)':'var(--dim)'};font-weight:800;">${op.ready ? `잔여 ${endRem}AP` : `종료 시 잔여 ${endRem}AP`}</span>
      </div>`;
    })()}

    ${op.memo ? `<div style="font-size:11.5px;color:#fde68a;margin-top:6px;">📝 ${esc(op.memo)}</div>` : ''}
    ${turnLocked ? `<div style="font-size:10.5px;color:var(--dim);margin-top:6px;">🔒 상대 차례 · 터치해 특성 확인 / 엄폐 / 수동 피격 가능</div>` : ''}
  </article>`;
}

// ============================================================================
// 7-B. 요원 전용 조종 창 (3탭: 이동&AP / 공격·무장 / 엄폐·은신·특성)
// ============================================================================
function isOpInProgress(op, teamKey) {
  if (!op || op.currentWounds <= 0) return false;
  if (op.counteracting) return true;
  if (!op.ready) return false;
  const maxAp = getMaxAp(op);
  const remAp = getRemAp(op);
  const used = Array.isArray(op.actionsUsed) ? op.actionsUsed : [];
  return remAp < maxAp || used.length > 0;
}

function findInProgressOp(teamKey) {
  const team = state.teams[teamKey];
  if (!team || !Array.isArray(team.operatives)) return null;
  return team.operatives.find(o => isOpInProgress(o, teamKey)) || null;
}

function startCounteractActivation(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op || op.currentWounds <= 0) return;
  ensureOpStatusFields(op);
  pushUndo(`${op.name} 반격(Counteract) 시작`);
  op.counteracting = true;
  op.remAp = 1;
  op.actionsUsed = [];
  op.apHistory = [];
  op.endRemAp = 0;
  op.heavyShotType = '';
  op.lastShotWasBolt = false;
  op.shotBoltLog = [];
  op.actSnapshot = {
    remAp: 0,
    actionsUsed: [],
    apHistory: [],
    endRemAp: 0,
    limitedUsed: clone(op.limitedUsed || {}),
    guard: !!op.statusTags.guard,
    heavyShotType: '',
    lastShotWasBolt: false,
    shotBoltLog: [],
    order: op.order,
    wasCounteracting: true
  };
  state.inProgressOp = { teamKey, opId: op.id };
  addBattleLog(`⚡ [${teamKey==='my'?'내 팀':'상대'}] ${op.name} 반격(Counteract) 개시 (무료 1 AP · 이동 2" 제한)`);
  saveState();
  renderTracker();
  if (opControlCtx && opControlCtx.opId === op.id) renderOpControlModal();
  toast(`⚡ ${op.name} 반격(Counteract) 시작! 무료 1 AP 지급 (이동 최대 2")`);
}

function captureOpActivationSnapshot(op) {
  ensureOpStatusFields(op);
  if (!op.actSnapshot && (op.ready || op.counteracting) && getRemAp(op) === (op.counteracting ? 1 : getMaxAp(op)) && (!op.actionsUsed || op.actionsUsed.length === 0)) {
    op.actSnapshot = {
      remAp: getRemAp(op),
      actionsUsed: [],
      apHistory: clone(op.apHistory || []),
      endRemAp: op.endRemAp || 0,
      limitedUsed: clone(op.limitedUsed || {}),
      guard: !!op.statusTags.guard,
      heavyShotType: op.heavyShotType || '',
      lastShotWasBolt: !!op.lastShotWasBolt,
      shotBoltLog: clone(op.shotBoltLog || []),
      order: op.order,
      wasCounteracting: !!op.counteracting
    };
  }
}

function cancelOpActivationAndClose(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (op) {
    ensureOpStatusFields(op);
    pushUndo(`${op.name} 이번 행동 취소`);
    const snap = op.actSnapshot;
    const wasCt = !!(op.counteracting || (snap && snap.wasCounteracting));
    op.counteracting = false;
    if (wasCt) {
      op.remAp = 0;
      op.actionsUsed = [];
      op.apHistory = [];
      op.endRemAp = 0;
      op.heavyShotType = '';
      op.lastShotWasBolt = false;
      op.shotBoltLog = [];
      if (snap) {
        op.limitedUsed = clone(snap.limitedUsed || {});
        op.statusTags.guard = !!snap.guard;
        if (snap.order) op.order = snap.order;
      }
      op.ready = false;
    } else if (snap) {
      op.remAp = typeof snap.remAp === 'number' ? snap.remAp : getMaxAp(op);
      op.actionsUsed = Array.isArray(snap.actionsUsed) ? clone(snap.actionsUsed) : [];
      op.apHistory = Array.isArray(snap.apHistory) ? clone(snap.apHistory) : [];
      op.endRemAp = snap.endRemAp || 0;
      op.limitedUsed = clone(snap.limitedUsed || {});
      op.statusTags.guard = !!snap.guard;
      op.heavyShotType = snap.heavyShotType || '';
      op.shotBoltLog = Array.isArray(snap.shotBoltLog) ? clone(snap.shotBoltLog) : [];
      op.lastShotWasBolt = op.shotBoltLog.length ? op.shotBoltLog.some(Boolean) : !!snap.lastShotWasBolt;
      if (snap.order) op.order = snap.order;
      if (op.currentWounds > 0) op.ready = true;
    } else {
      op.remAp = getMaxAp(op);
      op.actionsUsed = [];
      op.apHistory = [];
      op.endRemAp = 0;
      op.heavyShotType = '';
      op.lastShotWasBolt = false;
      op.shotBoltLog = [];
      if (op.currentWounds > 0) op.ready = true;
    }
    op.actSnapshot = null;
    if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
    addBattleLog(`↩️ [${op.name}] ${wasCt ? '반격 취소' : '행동 취소 · AP 복구'}`);
    saveState();
    renderTracker();
    toast(wasCt ? `↩️ ${op.name}의 반격(Counteract)을 취소했습니다.` : `↩️ ${op.name}의 이번 행동을 취소하고 AP를 복구했습니다.`);
  }
  closeOpControlModal();
}

function isBoltWeaponName(name) {
  return /볼트|bolt|스토커|stalker|헬스톰|hellstorm/i.test(String(name || ''));
}

function getWeaponAttackBlockReason(op, team, w, prof, used, movedAny) {
  const tr = (op && op.triggers) || {};
  const tags = tr.tags || [];
  const pwr = parseWeaponRules(prof.wr);

  if (w.type === 'ranged' && op.order === 'conceal' && !pwr.silent) {
    return '은신 중 비소음 불가';
  }
  if (w.type === 'ranged' && pwr.heavyType) {
    const usedRep = used.includes('재배치');
    const usedDash = used.includes('대시');
    const usedCharge = used.includes('돌격');
    const usedFall = used.includes('후퇴');
    if (pwr.heavyType === 'heavy' && movedAny) return '이동 후 Heavy 불가';
    if (pwr.heavyType === 'dash_only' && (usedRep || usedCharge || usedFall)) return '대시 외 이동 후 불가';
    if (pwr.heavyType === 'reposition_only' && (usedDash || usedCharge || usedFall)) return '재배치 외 이동 후 불가';
  }

  // KT24 1활성화 1회 액션 제한 (사격·근접 중복 방지 + 팩션 예외 허용)
  const shootCount = used.filter(u => u === '사격').length;
  const fightCount = used.filter(u => u === '근접').length;
  const hasAstartes = tags.some(t => t.includes('아스타르테스'));
  const isKasrkinHotshot = (team && team.factionId === 'kasrkin') && (
    tags.some(t => t.includes('핫샷')) || String(prof.name || '').includes('핫샷')
  );
  const isRtFrenzy = !!(op.isRedTerror && state.devlan && String(state.devlan.activeCardBuff || '').includes('광폭화'));

  if (w.type === 'ranged' && shootCount >= 1) {
    if (op.counteracting) return '반격 중 1회 제한';
    if (hasAstartes) {
      if (shootCount >= 2) return '최대 2회 사격 완료';
      if (!op.lastShotWasBolt && !isBoltWeaponName(prof.name)) return '2회째 볼트 무기 필수';
    } else if (isKasrkinHotshot) {
      if (movedAny) return '이동 후 속사 불가';
      if (shootCount >= 2) return '속사 최대 2회 완료';
    } else {
      return '활성화당 사격 1회 제한';
    }
  }

  if (w.type === 'melee' && fightCount >= 1) {
    if (op.counteracting) return '반격 중 1회 제한';
    if (hasAstartes) {
      if (fightCount >= 2) return '최대 2회 근접 완료';
    } else if (isRtFrenzy) {
      if (fightCount >= 2) return '광폭화 최대 2회 완료';
    } else {
      return '활성화당 근접 1회 제한';
    }
  }
  return '';
}

function openOpControlModal(opId, teamKey = state.activeTeam, tab = 'move', bypassLock = false) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  const readOnlyTurn = op.currentWounds > 0 && isTeamTurnLocked(teamKey);

  // 행동 중 요원 잠금 가이드: 내 차례인데 이미 AP를 쓰고 있는 다른 아군 요원이 있으면 에러플 경고
  if (!readOnlyTurn && !bypassLock && op.currentWounds > 0 && (op.ready || op.counteracting)) {
    const activeOp = findInProgressOp(teamKey);
    if (activeOp && activeOp.id !== op.id) {
      openChoiceModal(
        '⚡ 행동 중인 요원이 있습니다',
        `현재 [${activeOp.name}]이(가) 활성화 진행 중입니다 (잔여 ${getRemAp(activeOp)} AP).
킬팀 규칙상 한 요원의 행동을 마친 뒤 다음 요원을 움직여야 합니다.`,
        [
          {
            label: `⚡ [${activeOp.name}] 이어서 조종하기`,
            cls: 'btn-cyan',
            onClick: () => openOpControlModal(activeOp.id, teamKey, 'move', true)
          },
          {
            label: `✅ [${activeOp.name}] 활성화 완료 처리하기`,
            cls: 'btn-emerald',
            onClick: () => activeOp.counteracting ? finishCounteractActivation(teamKey, activeOp.id) : finishOperativeActivation(teamKey, activeOp.id)
          },
          {
            label: `👀 [${op.name}] 정보만 잠깐 확인하기`,
            cls: '',
            onClick: () => openOpControlModal(opId, teamKey, tab, true)
          }
        ]
      );
      return;
    }
  }

  if (!readOnlyTurn) captureOpActivationSnapshot(op);
  const hasGuardReady = !!(op.statusTags && op.statusTags.guard);
  const startTab = readOnlyTurn ? (hasGuardReady ? 'attack' : 'defense') : tab;
  opControlCtx = { opId, teamKey, tab: startTab, allowFreeAttack: false, readOnlyTurn };
  document.getElementById('modal-op-control').classList.remove('hidden');
  renderOpControlModal();
  if (readOnlyTurn) {
    toast(hasGuardReady
      ? '👁️ 경계(Guard) 인터럽트 가능! 상대 차례지만 무료 경계 사격/근접 1회를 실행할 수 있습니다.'
      : '👀 상대 차례 열람 모드: 특성 확인 · 엄폐 · 수동 피격만 가능합니다.');
  }
}

function requestCloseOpControlModal() {
  if (!opControlCtx) { closeOpControlModal(); return; }
  const { opId, teamKey } = opControlCtx;
  const op = getOp(opId, teamKey);
  if (op && isOpInProgress(op, teamKey)) {
    const isCt = !!op.counteracting;
    const rem = getRemAp(op);
    const usedTxt = (op.actionsUsed || []).join(' → ') || (isCt ? '반격 준비 중' : 'AP 소모됨');
    openChoiceModal(
      isCt ? `⚡ ${op.name} 반격(Counteract) 중` : `⚠️ ${op.name} 행동 중`,
      `이번 턴 수행: ${usedTxt} (잔여 ${rem} AP)
창을 닫기 전에 어떻게 처리할까요?`,
      [
        {
          label: isCt ? `⚡ 반격 완료하고 닫기` : `✅ 활성화 완료하고 닫기`,
          cls: isCt ? 'btn-orange' : 'btn-emerald',
          onClick: () => isCt ? finishCounteractActivation(teamKey, op.id) : finishOperativeActivation(teamKey, op.id)
        },
        {
          label: isCt ? `↩️ 반격 취소 (1 AP 회수)하고 닫기` : `↩️ 이번 행동 취소 (AP 복구)하고 닫기`,
          cls: 'btn-ghost-red',
          onClick: () => cancelOpActivationAndClose(teamKey, op.id)
        },
        {
          label: isCt ? `⏸️ 잠깐 창만 닫기 (반격 상태 유지)` : `⏸️ 잠깐 창만 닫기 (행동 상태 유지)`,
          cls: '',
          onClick: () => {
            state.inProgressOp = { teamKey, opId: op.id };
            saveState();
            closeOpControlModal();
            renderTracker();
            toast(`⏸️ ${op.name} ${isCt ? '반격' : '행동'} 중 유지 (잔여 ${rem} AP)`);
          }
        }
      ]
    );
    return;
  }
  closeOpControlModal();
}

function closeOpControlModal() {
  document.getElementById('modal-op-control').classList.add('hidden');
  opControlCtx = null;
}

function switchOpControlTab(tab) {
  if (!opControlCtx) return;
  opControlCtx.tab = tab;
  renderOpControlModal();
}

function toggleAllowFreeAttack() {
  if (!opControlCtx) return;
  opControlCtx.allowFreeAttack = !opControlCtx.allowFreeAttack;
  renderOpControlModal();
}

function adjustOpRemAp(delta) {
  if (!opControlCtx) return;
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  captureOpActivationSnapshot(op);
  pushUndo(`${op.name} AP 수동 조정`);
  const maxAp = getMaxAp(op);
  op.remAp = Math.max(0, Math.min(maxAp, getRemAp(op) + delta));
  saveState();
  renderTracker();
  renderOpControlModal();
}

function resetOpActivationAp() {
  if (!opControlCtx) return;
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  pushUndo(`${op.name} AP 초기화`);
  ensureOpStatusFields(op);
  op.counteracting = false;
  op.remAp = getMaxAp(op);
  op.actionsUsed = [];
  op.apHistory = [];
  op.endRemAp = 0;
  op.heavyShotType = '';
  op.lastShotWasBolt = false;
  op.shotBoltLog = [];
  op.actSnapshot = null;
  if (op.currentWounds > 0) op.ready = true;
  state.roundReadyToAdvance = false;
  if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
  saveState();
  renderTracker();
  renderOpControlModal();
  toast(`↺ ${op.name} AP 복구 (${op.remAp}/${getMaxAp(op)})`);
}

function spendActionAp(actionKey, actionLabel, cost) {
  if (!opControlCtx) return;
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  const rem = getRemAp(op);
  if (rem < cost) {
    toast(`⚠️ 잔여 AP가 부족합니다! (필요 ${cost} AP / 남음 ${rem} AP)`);
    return;
  }
  captureOpActivationSnapshot(op);
  pushUndo(`${op.name} ${actionLabel}`);
  op.remAp = rem - cost;
  if (!Array.isArray(op.actionsUsed)) op.actionsUsed = [];
  op.actionsUsed.push(actionLabel);
  if (!Array.isArray(op.apHistory)) op.apHistory = [];
  op.apHistory.push({ tp: state.tp, label: actionLabel, cost, remAfter: op.remAp });
  if (actionKey === 'guard') {
    ensureOpStatusFields(op);
    op.statusTags.guard = true;
  }
  if (actionKey === 'mission' && state.appMode === 'killteam') {
    const critOp = getActiveCritOp();
    if (critOp && critOp.missionAction) {
      const tk = opControlCtx.teamKey;
      const tpKey = String(state.tp);
      if (!state.mission.critActionCounts[tk]) state.mission.critActionCounts[tk] = {};
      state.mission.critActionCounts[tk][tpKey] = (state.mission.critActionCounts[tk][tpKey] || 0) + 1;
    }
  }
  state.inProgressOp = { teamKey: opControlCtx.teamKey, opId: op.id };
  addBattleLog(`🏃 [${op.name}] ${actionLabel} (-${cost} AP · 잔여 ${op.remAp} AP)`);
  saveState();
  renderTracker();
  renderOpControlModal();
  toast(actionKey === 'guard'
    ? `👁️ 경계(Guard) 태세 돌입! (-${cost} AP · 카드에 경계 중 표시)`
    : `⚡ ${actionLabel} (-${cost} AP · 잔여 ${op.remAp} AP)`);
}

function undoLastAction() {
  if (!opControlCtx) return;
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  ensureOpStatusFields(op);
  if (Array.isArray(op.actionsUsed) && op.actionsUsed.length) {
    pushUndo(`${op.name} 직전 행동 되돌림`);
    const last = op.actionsUsed.pop();
    const poppedHist = op.apHistory.length ? op.apHistory.pop() : null;
    const refund = (poppedHist && typeof poppedHist.cost === 'number') ? poppedHist.cost : (last.includes('후퇴') ? 2 : 1);
    const apCap = op.counteracting ? 1 : getMaxAp(op);
    op.remAp = Math.min(apCap, getRemAp(op) + refund);
    if (last === '경계(Guard)' && op.statusTags) op.statusTags.guard = false;
    if (last === '사격') {
      if (op.shotBoltLog.length > 0) op.shotBoltLog.pop();
      op.lastShotWasBolt = op.shotBoltLog.some(Boolean);
    }
    if (!op.actionsUsed.includes('사격')) {
      op.heavyShotType = '';
      op.shotBoltLog = [];
      op.lastShotWasBolt = false;
    }
    saveState();
    renderTracker();
    renderOpControlModal();
    toast(`↩️ '${last}' 되돌림 (+${refund} AP)`);
  } else {
    adjustOpRemAp(1);
  }
}

function launchAttackFromControl(opId, mode, profileName, teamKey, isFreeOverride = false) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  ensureOpStatusFields(op);

  // 1회용(Limited) 무기 잔여 횟수만 사전 확인 (실제 차감은 공격 주사위 굴릴 때 후차감!)
  const ws = getOpWeapons(op);
  let matchedProf = null;
  ws.forEach(w => (w.profiles || []).forEach(p => { if (p.name === profileName) matchedProf = p; }));
  if (matchedProf) {
    const lim = getWeaponRemUses(op, matchedProf);
    if (lim && lim.rem <= 0) {
      toast(`⚠️ '${profileName}'은(는) 사용 횟수를 모두 소진했습니다! (↺ 복구 버튼으로 초기화 가능)`);
      return;
    }
  }

  const rem = getRemAp(op);
  const guardInterruptOutOfTurn = isTeamTurnLocked(teamKey) && !!op.statusTags.guard;
  const usedGuard = guardInterruptOutOfTurn || (rem < 1 && !!op.statusTags.guard);
  if (rem < 1 && !usedGuard && !isFreeOverride) {
    toastWarn('⚠️ 잔여 AP가 0입니다! 특수 룰 무료 공격이라면 상단 [⚡ 무료 공격 허용]을 켜세요.');
    return;
  }

  if (!guardInterruptOutOfTurn) captureOpActivationSnapshot(op);
  closeOpControlModal();
  openCombat(opId, mode, profileName, teamKey, {
    fromControl: true,
    isFreeOverride: !!isFreeOverride,
    usedGuard,
    guardInterruptOutOfTurn
  });
}

function restoreWeaponUse(opId, profileName, teamKey) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  ensureOpStatusFields(op);
  if ((op.limitedUsed[profileName] || 0) > 0) {
    op.limitedUsed[profileName] -= 1;
    saveState();
    if (opControlCtx) renderOpControlModal();
    toast(`↺ '${profileName}' 사용 횟수 1회 복구됨`);
  }
}

function checkAllOperativesDoneAndPrompt() {
  const myAlive = state.teams.my.operatives.filter(o => o.currentWounds > 0).length;
  const enAlive = state.teams.enemy.operatives.filter(o => o.currentWounds > 0).length;
  if (myAlive === 0 && enAlive === 0) return false;
  const myReady = state.teams.my.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  const enReady = state.teams.enemy.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  if (myReady > 0 || enReady > 0) return false;

  state.roundReadyToAdvance = true;
  state.turnOwner = 'free';
  state.inProgressOp = null;
  saveState();
  renderTracker();

  const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
  if (state.tp >= maxTp) {
    openChoiceModal(
      `🏆 마지막 터닝 포인트(TP ${state.tp}) 완료!`,
      `양 팀의 모든 요원이 행동을 마쳤습니다.
최종 점수판을 열어 결과를 확인하시겠습니까?`,
      [
        { label: '🏆 예 — 최종 점수판 확인', cls: 'btn-orange', onClick: () => openTokenHub('score') },
        { label: '⏸️ 아니요 — 현재 화면 유지', cls: '', onClick: () => {} }
      ]
    );
  } else {
    openChoiceModal(
      `🏁 TP ${state.tp} 모든 요원 완료!`,
      `내 킬팀과 상대 킬팀의 모든 요원이 행동을 마쳤습니다.
다음 턴(TP ${state.tp + 1})으로 넘어가시겠습니까?`,
      [
        { label: `✅ 예 — TP ${state.tp + 1} 전략 페이즈로 넘어가기`, cls: 'btn-emerald', onClick: () => executeNextRound(true) },
        {
          label: `⏸️ 아니요 — 현재 턴(TP ${state.tp})에 머무르기`,
          cls: '',
          onClick: () => toast(`⏸️ TP ${state.tp} 유지됨 · 정산 후 상단 [▶ TP ${state.tp + 1}로] 버튼을 누르세요.`)
        }
      ]
    );
  }
  return true;
}

function finishOperativeActivation(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  pushUndo(`${op.name} 활성화 완료`);
  ensureOpStatusFields(op);
  const wasStunned = op.statusTags.stunned;
  const usedGuardThisTurn = Array.isArray(op.actionsUsed) && op.actionsUsed.includes('경계(Guard)');
  if (wasStunned) op.statusTags.stunned = false;
  if (!usedGuardThisTurn && op.statusTags.guard) op.statusTags.guard = false;
  op.endRemAp = getRemAp(op);
  op.ready = false;
  op.counteracting = false;
  op.remAp = 0;
  op.heavyShotType = '';
  op.lastShotWasBolt = false;
  op.shotBoltLog = [];
  op.actSnapshot = null;
  if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
  addBattleLog(`✅ [${teamKey==='my'?'내 팀':'상대'}] ${op.name} 활성화 완료`);

  // GA2 (그룹 활성화 2) 예외 처리: 대기 중인 다른 GA2 모델이 있으면 연달아 1명 더 가능
  const isGa2 = op.triggers && Array.isArray(op.triggers.tags) && op.triggers.tags.includes('GA2');
  const otherGa2Ready = isGa2 && state.teams[teamKey].operatives.some(o =>
    o.id !== op.id && o.currentWounds > 0 && o.ready && o.triggers && Array.isArray(o.triggers.tags) && o.triggers.tags.includes('GA2')
  );
  if (isGa2 && !state.ga2Chain && otherGa2Ready) {
    state.ga2Chain = true;
    state.turnOwner = teamKey;
    saveState();
    closeOpControlModal();
    renderTracker();
    toast(`⚡ GA2 발동! 대기 중인 트루퍼 1명을 연달아 활성화할 수 있습니다.`);
    return;
  }
  state.ga2Chain = false;

  // 테러 온 데블란 모드
  if (state.appMode === 'devlan') {
    if (teamKey === 'my') {
      saveState();
      closeOpControlModal();
      renderTracker();
      if (!checkAllOperativesDoneAndPrompt()) triggerForcedDevlanDraw(op.name);
      return;
    } else {
      if (op.isRedTerror && op.aplMod > 0) op.aplMod = 0;
      state.enemyActsLeft = Math.max(0, (state.enemyActsLeft || 1) - 1);
      const tType = state.devlan && state.devlan.activeTargetType;
      const matchHasReady = state.teams.enemy.operatives.some(o => o.currentWounds > 0 && o.ready && (!tType || matchesDevlanTarget(o, tType)));
      if (state.enemyActsLeft > 0 && matchHasReady) {
        state.turnOwner = 'enemy';
        saveState();
        closeOpControlModal();
        renderTracker();
        toast(`🎯 ${getDevlanTargetLabel(tType)} 연속 활성화: ${state.enemyActsLeft}명 더 움직여 주세요!`);
      } else {
        state.enemyActsLeft = 0;
        state.turnOwner = 'my';
        clearDevlanActiveTarget();
        syncSingleViewActiveTeam('my');
        saveState();
        closeOpControlModal();
        renderTracker();
        if (!checkAllOperativesDoneAndPrompt()) toast(`🛡️ NPO 턴 종료! 이제 내 요원을 움직일 수 있습니다.`);
      }
      return;
    }
  }

  closeOpControlModal();
  // 양 팀 모든 요원 완료 체크 → YES/NO 다음 턴 팝업
  if (checkAllOperativesDoneAndPrompt()) return;

  // 일반 킬팀 교대 턴 전환
  const otherTeam = teamKey === 'my' ? 'enemy' : 'my';
  const otherOps = state.teams[otherTeam].operatives;
  const otherHasAlive = otherOps.some(o => o.currentWounds > 0);
  const otherHasReady = otherOps.some(o => o.currentWounds > 0 && o.ready);
  const otherCanCounteract = otherOps.some(o => o.currentWounds > 0 && !o.ready && !o.counteracted && o.order === 'engage');

  if (state.turnLockEnabled && otherHasAlive) {
    if (!otherHasReady && !otherCanCounteract) {
      // 상대 팀에 대기 요원도 반격 가능 요원도 없으면 현재 팀 차례 유지
      state.turnOwner = teamKey;
      saveState();
      renderTracker();
      toast(`⚡ ${otherTeam==='enemy'?'상대':'내'} 팀 대기/반격 가능 요원 없음 — 남은 요원을 계속 조종하세요!`);
      return;
    }
    state.turnOwner = otherTeam;
    syncSingleViewActiveTeam(otherTeam);
  }
  saveState();
  renderTracker();

  if (state.turnLockEnabled && otherHasAlive) {
    toast(otherTeam === 'enemy'
      ? `✓ ${op.name} 턴 종료! ${state.npoMode?'NPO':'상대 킬팀'} 차례로 넘어갑니다.`
      : `✓ ${op.name} 턴 종료! 내 킬팀 차례로 돌아왔습니다.`);
  } else {
    toast(`✓ ${op.name} 활성화 완료!`);
  }
}

function finishCounteractActivation(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  pushUndo(`${op.name} 반격 완료`);
  ensureOpStatusFields(op);
  op.endRemAp = getRemAp(op);
  op.counteracting = false;
  op.counteracted = true;
  op.remAp = 0;
  op.heavyShotType = '';
  op.lastShotWasBolt = false;
  op.shotBoltLog = [];
  op.actSnapshot = null;
  if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
  if (op.statusTags.guard) op.statusTags.guard = false;
  addBattleLog(`⚡ [${teamKey==='my'?'내 팀':'상대'}] ${op.name} 반격(Counteract) 완료`);
  closeOpControlModal();
  if (state.appMode === 'devlan' && teamKey === 'my') {
    if (!checkAllOperativesDoneAndPrompt()) triggerForcedDevlanDraw(op.name + ' 반격');
    return;
  }
  if (checkAllOperativesDoneAndPrompt()) return;
  const otherTeam = teamKey === 'my' ? 'enemy' : 'my';
  if (state.turnLockEnabled && state.teams[otherTeam].operatives.some(o => o.currentWounds > 0)) {
    state.turnOwner = otherTeam;
    syncSingleViewActiveTeam(otherTeam);
  }
  saveState();
  renderTracker();
  toast(`⚡ ${op.name} 반격(Counteract) 완료! 상대 차례로 넘어갑니다.`);
}

function triggerPoisonActivationDmg(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op || op.currentWounds <= 0) return;
  ensureOpStatusFields(op);
  pushUndo(`${op.name} 독성 피해`);
  op.poisonCheckedTp = state.tp;
  addBattleLog(`🧪 [${teamKey==='my'?'내 팀':'상대'}] ${op.name} 독성(Poison) 활성화 피해 (-1 DMG)`);
  saveState();
  applyDamageWithTriggers(teamKey, op.id, 1, 0, null, () => {
    const cur = getOp(op.id, teamKey);
    if (cur && cur.currentWounds <= 0 && opControlCtx && opControlCtx.opId === op.id) {
      renderOpControlModal();
    } else if (opControlCtx && opControlCtx.opId === op.id) {
      renderOpControlModal();
    }
  });
}

function dismissPoisonCheck(teamKey, opId, clearTag = false) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  ensureOpStatusFields(op);
  op.poisonCheckedTp = state.tp;
  if (clearTag) op.statusTags.poisoned = false;
  saveState();
  renderTracker();
  if (opControlCtx && opControlCtx.opId === op.id) renderOpControlModal();
  toast(clearTag ? `🧪 ${op.name} 독성 상태 해제됨` : `✓ 이번 TP 독성 체크 확인 완료`);
}

function renderOpControlModal() {
  if (!opControlCtx) return;
  const { opId, teamKey, tab } = opControlCtx;
  const team = state.teams[teamKey];
  const op = getOp(opId, teamKey);
  if (!op || !team) { closeOpControlModal(); return; }

  const dead = op.currentWounds <= 0;
  const readOnlyTurn = !dead && isTeamTurnLocked(teamKey);
  opControlCtx.readOnlyTurn = readOnlyTurn;
  const injured = !dead && op.currentWounds < (op.maxWounds / 2);
  const tr = op.triggers || {};
  const maxAp = getMaxAp(op);
  const remAp = dead ? 0 : getRemAp(op);
  const baseMove = parseInt(String(op.m || '6"').match(/\d+/)?.[0] || '6', 10);
  const effMove = Math.max(2, baseMove - (injured && !tr.ignoreInj ? 2 : 0));
  const used = Array.isArray(op.actionsUsed) ? op.actionsUsed : [];

  document.getElementById('oc-sub').textContent = `${teamKey==='my'?'🛡️ 내 킬팀':'⚔️ 상대 / NPO'} · ${team.label} · M ${effMove}" · SV ${op.sv}`;
  document.getElementById('oc-title').textContent = `${op.name} (${op.currentWounds}/${op.maxWounds}W)`;
  const ocSlot = document.getElementById('oc-portrait-slot');
  if (ocSlot) {
    const ocPKey = resolveOperativePortraitKey(op, team);
    if (ocPKey) {
      ocSlot.innerHTML = `<img class="op-portrait-xs" src="${portraitCache[ocPKey]}" alt="${esc(op.name)}" onclick="openPortraitPreview('${jsStr(ocPKey)}','${jsStr(op.name)}',event)">`;
      ocSlot.classList.remove('hidden');
    } else {
      ocSlot.innerHTML = '';
      ocSlot.classList.add('hidden');
    }
  }
  document.getElementById('oc-edit-btn').onclick = () => { closeOpControlModal(); openOpModal(op.id, teamKey); };

  // 상단 잔여 AP 조작 바 + 세분화 취소 도구(3종) + AP 사용 기록
  const pips = Array.from({ length: maxAp }, (_, i) => `<span class="ap-pip ${i < remAp ? '' : 'spent'}"></span>`).join('');
  const apHist = Array.isArray(op.apHistory) ? op.apHistory : [];
  const totalSpentAp = apHist.reduce((s, h) => s + (h.cost || 0), 0);
  document.getElementById('oc-ap-strip').innerHTML = `
    <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
      <div class="flex items-center gap-2">
        <button type="button" class="btn btn-xs ${op.order==='engage'?'btn-orange':'btn-cyan'}" style="min-height:28px;padding:2px 9px;" ${dead||readOnlyTurn?'disabled':''} onclick="toggleOrder('${op.id}','${teamKey}');renderOpControlModal();" title="터치하여 교전/은신 즉시 전환">${op.order==='engage'?'⚔️ 교전 ⇄':'🛡️ 은신 ⇄'}</button>
        <span class="mono" style="font-size:13px;font-weight:900;color:var(--cyan);">잔여 AP ${remAp}/${maxAp}</span>
        <span class="ap-pip-row">${pips}</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="btn btn-xs btn-ghost-cyan" onclick="undoLastAction()" ${readOnlyTurn||!used.length?'disabled':''} title="마지막 행동 1개만 되돌리기">↩️ 직전</button>
        <button class="btn btn-xs btn-ghost-orange" onclick="openUndoScopeModal()" title="행동 취소 · AP 수동 보정 · 상태 복구">⚙️ 취소·AP</button>
        <button class="btn btn-xs mono" onclick="cycleApl('${op.id}','${teamKey}');renderOpControlModal();">APL${op.aplMod?(op.aplMod>0?'+1':'-1'):'±'}</button>
      </div>
    </div>
    ${readOnlyTurn ? ((op.statusTags && op.statusTags.guard) ? `
      <div class="readonly-turn-banner mt-2" style="border-color:var(--emerald);background:rgba(16,185,129,0.14);color:#a7f3d0;">
        <span>👁️ 경계(Guard) 인터럽트 대기 중 — [🔫 공격·무장] 탭에서 무료 경계 공격 가능!</span>
        <button class="btn btn-xs btn-emerald shrink-0" onclick="switchOpControlTab('attack')">🔫 공격 탭</button>
      </div>` : `
      <div class="readonly-turn-banner mt-2">
        <span>🔒 상대 차례 열람 모드 — 이동·공격 잠김 (엄폐·특성·피격만 가능)</span>
        <button class="btn btn-xs shrink-0" onclick="passTurnManually();renderOpControlModal();">⇄ 턴 전환</button>
      </div>`) : ''}
    ${(!dead && !readOnlyTurn && op.ready && op.statusTags && op.statusTags.poisoned && op.poisonCheckedTp !== state.tp) ? `
      <div class="poison-alert-banner mt-2">
        <div class="flex-1" style="min-width:160px;">
          <b>🧪 독성(Poison) 활성화 체크 (TP ${state.tp})</b>
          <div style="font-size:10.5px;color:#e9d5ff;">독성 토큰 보유 중 활성화 시 <b>1 DMG</b> 피해를 받습니다.</div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button class="btn btn-xs btn-red" onclick="triggerPoisonActivationDmg('${teamKey}','${op.id}')">💥 -1 DMG 적용</button>
          <button class="btn btn-xs" onclick="dismissPoisonCheck('${teamKey}','${op.id}',false)">패스</button>
          <button class="btn btn-xs btn-ghost-cyan" onclick="dismissPoisonCheck('${teamKey}','${op.id}',true)">해제</button>
        </div>
      </div>` : ''}
    ${isDevlanNpoHighlighted(op, teamKey) && state.devlan.activeCardBuff ? `<div class="badge badge-orange mt-2">🎯 이번 카드 특수 효과: ${esc(state.devlan.activeCardBuff)}</div>` : ''}
    ${(apHist.length || !op.ready) ? `
      <div class="ap-log-strip mt-2">
        <span class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">AP 기록 (사용 ${totalSpentAp}/${maxAp})</span>
        ${apHist.length ? apHist.map(h => `<span class="ap-log-chip">${esc(h.label)} ${h.cost > 0 ? `-${h.cost}AP` : '0AP'}</span>`).join('<span style="color:var(--dim);">→</span>') : '<span style="font-size:10px;color:var(--dim);">기록 없음</span>'}
        ${!op.ready ? `<span class="badge mono" style="margin-left:auto;">종료 시 잔여 ${op.endRemAp||0}AP</span>` : ''}
      </div>` : ''}
  `;

  ['move','attack','defense'].forEach(t => {
    const el = document.getElementById(`oc-tab-${t}`);
    if (el) el.className = 'ctrl-tab' + (tab === t ? ' active' : '');
  });

  const body = document.getElementById('oc-body');

  if (tab === 'move') {
    const usedRep = used.includes('재배치');
    const usedDash = used.includes('대시');
    const usedCharge = used.includes('돌격');
    const usedFall = used.includes('후퇴');
    const isCt = !!op.counteracting;
    const ctMoveCap = isCt ? Math.min(2, effMove) : effMove;
    const ctChargeCap = isCt ? 2 : (effMove + 2);
    const ctDashCap = isCt ? 2 : 3;
    const hShot = op.heavyShotType || '';
    const heavyBlocksRep = (hShot === 'heavy' || hShot === 'dash_only');
    const heavyBlocksDash = (hShot === 'heavy' || hShot === 'reposition_only');
    const heavyBlocksCharge = !!hShot;
    const heavyBlocksFall = !!hShot;
    const canStealthCharge = (tr.tags || []).some(t => t.includes('은신 돌격'));
    const concealBlocksCharge = (op.order === 'conceal' && !canStealthCharge);
    const repBlocked = readOnlyTurn || usedRep || usedCharge || usedFall || heavyBlocksRep;
    const dashBlocked = readOnlyTurn || usedDash || usedCharge || heavyBlocksDash;
    const chargeBlocked = readOnlyTurn || usedRep || usedDash || usedCharge || usedFall || heavyBlocksCharge || concealBlocksCharge;
    const fallBlocked = readOnlyTurn || usedRep || usedCharge || usedFall || heavyBlocksFall;

    let rtBlock = '';
    if (op.isRedTerror) {
      rtBlock = `
        <div class="action-card" style="border-color:rgba(239,68,68,0.65);background:rgba(239,68,68,0.08);">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:900;font-size:13px;color:#fca5a5;">🕳️ 레드 테러: 지하 잠복 / 지상 출현 (1 AP)</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">잠복 시 땅굴 마커 배치 &amp; 재생 토큰 +1 · 지상 출현(Emerge) 시 이번 활성화 이동력 -2"</div>
            </div>
            <button class="btn btn-xs btn-red shrink-0" onclick="toggleRedTerrorUnderground('${op.id}')">${op.rtUnderground?'🌋 지상 출현':'🕳️ 지하 잠복'}</button>
          </div>
          <div class="flex gap-1 mt-1" style="flex-wrap:wrap;">
            <button class="btn btn-xs btn-ghost-orange" onclick="toggleRedTerrorMode('${op.id}')">${op.rtMode==='hunt'?'🦂 현재 HUNT → LURK 전환':'🕳️ 현재 LURK → HUNT 전환'}</button>
            <button class="btn btn-xs btn-ghost-cyan" onclick="consumeRedTerrorRegen('${op.id}')">♻️ 재생 토큰 소모 (${op.rtRegenTokens||0})</button>
          </div>
        </div>`;
    }

    body.innerHTML = `
      ${isCt ? `
        <div class="cond-check-box" style="padding:8px 10px;">
          <div class="cond-check-title">⚡ 반격(Counteract) 수행 중 · 무료 1 AP · 이동 최대 2" 제한</div>
          <div style="font-size:11px;color:#fde68a;">KT24 공식 반격 규칙상 모든 이동 액션(재배치·대시·돌격·후퇴)의 최대 거리가 <b>2"</b>로 제한됩니다.</div>
        </div>` : ''}
      <div class="rule-alert-cyan" style="font-size:11px;line-height:1.45;">
        <div><b>📏 현재 이동력:</b> 기본 ${baseMove}" → <b style="color:var(--orange);">적용 ${ctMoveCap}"</b> ${isCt ? '(⚡ 반격 2" 제한)' : (injured ? (tr.ignoreInj ? '(부상 무시 적용)' : '(⚠️ 부상 -2" 적용)') : '(정상)')}</div>
        <div><b>🎯 통제 범위:</b> ${op.isRedTerror ? '가로 1" · 세로 6" (레드 테러 특수)' : '가로 1" (시야 확보 시)'} · <b>대시(${ctDashCap}")</b>는 부상 페널티 미적용</div>
      </div>

      ${(op.statusTags && op.statusTags.guard) ? `
        <div class="action-card used" style="border-color:var(--emerald);">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:900;font-size:13px;color:var(--emerald);">👁️ 현재 경계(Guard) 대기 중</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">적이 행동을 마쳤을 때 인터럽트 사격/근접을 수행할 수 있습니다.</div>
            </div>
            <button class="btn btn-xs btn-ghost-red shrink-0" onclick="toggleStatusTag('${op.id}','guard','${teamKey}');renderOpControlModal();">경계 해제</button>
          </div>
        </div>` : ''}
      ${(op.statusTags && op.statusTags.stunned) ? `
        <div class="cond-check-box danger" style="padding:8px 10px;">
          <div style="font-weight:900;font-size:12px;color:#fca5a5;">💫 기절(Stunned) 적용 중 — 이번 활성화 최대 AP -1 (턴 종료 시 자동 해제)</div>
        </div>` : ''}
      ${hShot ? `
        <div class="cond-check-box" style="padding:8px 10px;">
          <div style="font-weight:900;font-size:12px;color:#fde68a;">🚫 중화기(Heavy) 사격 완료 — ${hShot==='dash_only'?'대시(Dash) 외 이동 금지':(hShot==='reposition_only'?'재배치(Reposition) 외 이동 금지':'이번 활성화 추가 이동 금지')}</div>
        </div>` : ''}
      ${concealBlocksCharge ? `
        <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:rgba(6,182,212,0.5);">
          <span style="font-size:11px;color:var(--cyan);font-weight:800;">🛡️ 은신(Conceal) 상태 — 돌격/비소음 사격 시 교전 전환 필요</span>
          <button class="btn btn-xs btn-orange shrink-0" onclick="toggleOrder('${op.id}','${teamKey}');renderOpControlModal();">⚔️ 교전 전환</button>
        </div>` : ''}
      ${rtBlock}
      ${(teamKey === 'enemy' && state.npoMode && !dead) ? buildOpControlNpoInlineHtml(op) : ''}

      <div class="action-card ${usedRep?'used':''} ${repBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">🏃 재배치 (Reposition) <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">최대 <b>${ctMoveCap}"</b> 이동 · 적 통제 범위(1") 진입 불가</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0" ${dead||remAp<1||repBlocked?'disabled':''} onclick="spendActionAp('reposition','재배치',1)">${usedRep?'사용됨':'사용 (-1 AP)'}</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">⚠️ 1활성화 1회 · 돌격(Charge)·후퇴(Fall Back)와 병행 불가</div>
      </div>

      <div class="action-card ${usedDash?'used':''} ${dashBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">💨 대시 (Dash) <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">최대 <b>${ctDashCap}"</b> 이동 (부상 페널티 미적용) · 적 통제 범위(1") 진입 불가</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0" ${dead||remAp<1||dashBlocked?'disabled':''} onclick="spendActionAp('dash','대시',1)">${usedDash?'사용됨':'사용 (-1 AP)'}</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">⚠️ 1활성화 1회 · 돌격(Charge)과 병행 불가</div>
      </div>

      <div class="action-card ${usedCharge?'used':''} ${chargeBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">⚡ 돌격 (Charge) <span class="badge badge-orange mono">1 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">최대 <b>${ctChargeCap}"</b> 이동 ${isCt?'(반격 2" 제한)':`(${effMove}" + 2")`} · 적 통제 범위(1") 내 진입 필수</div>
          </div>
          <button class="btn btn-xs btn-orange shrink-0" ${dead||remAp<1||chargeBlocked?'disabled':''} onclick="spendActionAp('charge','돌격',1)">${usedCharge?'사용됨':'사용 (-1 AP)'}</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">⚠️ 1활성화 1회 · ${canStealthCharge ? '은신 돌격 가능' : '교전(Engage) 오더 필요'} · 재배치·대시·후퇴 병행 불가</div>
      </div>

      <div class="action-card ${usedFall?'used':''} ${fallBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">↩️ 후퇴 (Fall Back) <span class="badge badge-soft-red mono">2 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">적 통제 범위(1") 내에서 이탈하여 최대 <b>${ctMoveCap}"</b> 이동</div>
          </div>
          <button class="btn btn-xs btn-ghost-red shrink-0" ${dead||remAp<2||fallBlocked?'disabled':''} onclick="spendActionAp('fallback','후퇴',2)">${usedFall?'사용됨':'사용 (-2 AP)'}</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">⚠️ 1활성화 1회 · 재배치·돌격과 병행 불가</div>
      </div>

      ${(() => {
        const curCrit = getActiveCritOp();
        const mActName = (curCrit && curCrit.missionAction) ? curCrit.missionAction.name : '미션 액션';
        const mActCost = (curCrit && curCrit.missionAction) ? (curCrit.missionAction.ap || 1) : 1;
        return `<div class="grid-2">
          <button class="btn btn-sm ${curCrit&&curCrit.missionAction?'btn-ghost-emerald':''}" ${dead||readOnlyTurn||remAp<mActCost?'disabled':''} onclick="spendActionAp('mission','${jsStr(mActName)}',${mActCost})">🎯 ${esc(mActName)} (-${mActCost} AP)</button>
          <button class="btn btn-sm" ${dead||readOnlyTurn||remAp<1?'disabled':''} onclick="spendActionAp('guard','경계(Guard)',1)">👁️ 경계 (-1 AP)</button>
        </div>`;
      })()}
    `;
  } else if (tab === 'attack') {
    const ws = getOpWeapons(op);
    const hasSlots = op.slots && op.slots.length > 0;
    const doubleAttack = (tr.tags || []).some(t => t.includes('아스타르테스') || t.includes('핫샷'));
    const usedRep = used.includes('재배치');
    const usedDash = used.includes('대시');
    const usedCharge = used.includes('돌격');
    const usedFall = used.includes('후퇴');
    const movedAny = usedRep || usedDash || usedCharge || usedFall;
    const allowFree = !!(opControlCtx && opControlCtx.allowFreeAttack);
    const hasGuard = !!(op.statusTags && op.statusTags.guard);

    const guardInterruptMode = !dead && readOnlyTurn && hasGuard;
    const wRows = [];
    ws.forEach(w => {
      (w.profiles || []).forEach(p => {
        const lim = getWeaponRemUses(op, p);
        const exhausted = lim && lim.rem <= 0;
        const pwr = parseWeaponRules(p.wr);
        const ruleReason = allowFree
          ? ''
          : (guardInterruptMode
            ? ((w.type === 'ranged' && op.order === 'conceal' && !pwr.silent) ? '은신 중 비소음 불가' : '')
            : getWeaponAttackBlockReason(op, team, w, p, used, movedAny));
        const apBlocked = !guardInterruptMode && (remAp < 1 && !hasGuard && !allowFree);
        const turnBlocked = readOnlyTurn && !guardInterruptMode;
        const isBlocked = dead || turnBlocked || exhausted || !!ruleReason || apBlocked;
        const blockTag = turnBlocked ? '🔒 상대 차례' : (exhausted ? '소진됨' : (ruleReason ? `🚫 ${ruleReason}` : (apBlocked ? '0 AP 부족' : '')));
        const safePName = jsStr(p.name);
        wRows.push(`
          <div class="action-card ${isBlocked ? 'blocked' : ''}" style="padding:10px;">
            <div class="flex items-center justify-between gap-2">
              <div class="flex-1" style="min-width:0;">
                <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                  <span style="font-weight:800;font-size:13px;color:#fff;">${w.type==='ranged'?'🎯':'⚔️'} ${esc(p.name)}</span>
                  ${lim ? `<span class="badge ${exhausted ? 'badge-soft-red' : 'badge-orange'} mono">${exhausted ? `소진 0/${lim.limit}` : `💣 잔여 ${lim.rem}/${lim.limit}`}</span>` : ''}
                  ${blockTag && !exhausted ? `<span class="badge badge-soft-red">${esc(blockTag)}</span>` : ''}
                </div>
                <div class="mono" style="font-size:11px;color:var(--muted);margin-top:2px;">ATK <b style="color:#fff;">${p.atk}</b> · HIT <b style="color:#fff;">${esc(p.hit)}</b> · DMG <b style="color:var(--orange);">${esc(p.dmg)}</b></div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                ${lim && lim.used > 0 ? `<button class="btn btn-xs" style="min-width:30px;padding:0 6px;" title="사용 횟수 복구" onclick="restoreWeaponUse('${op.id}','${safePName}','${teamKey}')">↺</button>` : ''}
                <button class="btn btn-xs ${guardInterruptMode?'btn-emerald':(w.type==='ranged'?'btn-cyan':'btn-orange')}" ${isBlocked ? 'disabled' : ''} onclick="launchAttackFromControl('${op.id}','${w.type}','${safePName}','${teamKey}',${allowFree?'true':'false'})">
                  ${isBlocked ? (turnBlocked ? '상대 차례' : (exhausted ? '소진됨' : (ruleReason ? '제한됨' : '0 AP'))) : (guardInterruptMode ? `👁️ 경계 ${w.type==='ranged'?'사격':'근접'}` : `${w.type==='ranged'?'🔫 사격':'⚔️ 근접'} ${remAp>=1?'(-1AP)':(hasGuard?'(경계)':'(무료)')}`)}
                </button>
              </div>
            </div>
            ${renderWeaponRuleChipsHtml(p.wr)}
          </div>`);
      });
    });

    body.innerHTML = `
      ${op.order === 'conceal' ? `
        <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:rgba(6,182,212,0.55);background:rgba(6,182,212,0.08);">
          <span style="font-size:11px;color:var(--cyan);font-weight:800;">🛡️ 은신(Conceal) 오더 — Silent 무기만 사격 가능</span>
          <button class="btn btn-xs btn-orange shrink-0" onclick="toggleOrder('${op.id}','${teamKey}');renderOpControlModal();">⚔️ 교전 전환</button>
        </div>` : ''}
      ${!dead && ((remAp < 1 && !hasGuard) || used.includes('사격') || used.includes('근접')) ? `
        <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:${allowFree?'var(--emerald)':'rgba(239,68,68,0.5)'};">
          <span style="font-size:11px;color:${allowFree?'var(--emerald)':'#fca5a5'};font-weight:800;">${allowFree ? '⚡ 특수 룰 예외 허용됨 (AP·횟수 제한 해제)' : '🔒 KT24 1활성화 1회 액션 · 잔여 AP 제한 적용 중'}</span>
          <button class="btn btn-xs ${allowFree?'btn-ghost-emerald':'btn-ghost-orange'} shrink-0" onclick="toggleAllowFreeAttack()">${allowFree?'제한 복구':'⚡ 예외 허용'}</button>
        </div>` : ''}
      <div class="rule-alert" style="font-size:11px;line-height:1.45;">
        <div>• <b>🔫 사격 (1 AP):</b> 교전(Engage) 오더 필요(Silent 무기는 은신 가능) · 주사위를 굴릴 때 AP가 차감됩니다</div>
        <div>• <b>⚔️ 근접 (1 AP):</b> 적 통제 범위(1") 이내 &amp; 시야(LOS) 확보</div>
        ${doubleAttack ? `<div style="color:var(--emerald);font-weight:800;margin-top:2px;">• ✓ 특수 화력 보유: 조건 충족 시 같은 활성화에 2회 공격 가능!</div>` : ''}
      </div>

      <div class="flex items-center justify-between">
        <span class="mono" style="font-size:11px;color:var(--cyan);font-weight:800;">장착 무장 (${ws.length}) · 키워드 터치 시 규칙 설명</span>
        <button class="btn btn-xs ${hasSlots?'btn-ghost-orange':''}" onclick="openLoadoutModal('tracker','${op.id}',event,'${teamKey}')">${hasSlots?'무기 변경 ⇄':'무장 편집'}</button>
      </div>

      <div class="space-y-2">
        ${wRows.length ? wRows.join('') : '<div class="card text-center" style="font-size:12px;color:var(--dim);">장착된 무기가 없습니다. [무장 편집]에서 추가하세요.</div>'}
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--muted);font-weight:800;">🛡️ 비전투 피격 / 체력 수동 보정 (함정·과열·치유 등)</div>
        <div class="grid-3">
          <button class="btn btn-xs btn-ghost-red" ${dead?'disabled':''} onclick="closeOpControlModal();openManualHitModal('${op.id}','${teamKey}')">🛡️ 피격 처리</button>
          <button class="btn btn-xs btn-ghost-orange mono" onclick="applyDamageWithTriggers('${teamKey}','${op.id}',1);if(opControlCtx)renderOpControlModal();">-1 W</button>
          <button class="btn btn-xs btn-ghost-emerald mono" onclick="healWounds('${op.id}',1,'${teamKey}');if(opControlCtx)renderOpControlModal();">+1 W 회복</button>
        </div>
      </div>
    `;
  } else {
    // Tab 3: 엄폐 · 은신 · 특성
    const allTraits = [];
    if (tr.fnp > 0) allTraits.push(`FNP ${tr.fnp}+`);
    if (tr.dr > 0) allTraits.push('피해 경감 -1');
    if (tr.isMedic) allTraits.push('메딕!');
    if (tr.deathCheck) allTraits.push('사망 체크');
    (tr.tags || []).forEach(tg => { if (!allTraits.includes(tg)) allTraits.push(tg); });

    body.innerHTML = `
      <div class="card space-y-2" style="padding:11px;">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">📍 오더 &amp; 전술 상태 토글</div>
        <div class="grid-2">
          <button class="btn btn-sm ${op.order==='engage'?'btn-orange':'btn-ghost-orange'}" ${dead?'disabled':''} onclick="toggleOrder('${op.id}','${teamKey}');renderOpControlModal();">⚔️ 교전 (Engage)</button>
          <button class="btn btn-sm ${op.order==='conceal'?'btn-cyan':'btn-ghost-cyan'}" ${dead?'disabled':''} onclick="toggleOrder('${op.id}','${teamKey}');renderOpControlModal();">🛡️ 은신 (Conceal)</button>
        </div>
        <div class="flex gap-2 mt-1" style="flex-wrap:wrap;">
          <button class="t-chip ${(op.statusTags&&op.statusTags.cover)?'active-cyan':''}" onclick="toggleStatusTag('${op.id}','cover','${teamKey}');renderOpControlModal();">🛡️ 엄폐 (Cover)</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.vantage)?'active-orange':''}" onclick="toggleStatusTag('${op.id}','vantage','${teamKey}');renderOpControlModal();">⬆️ 고지대 (Vantage)</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.aura)?'active-purple':''}" onclick="toggleStatusTag('${op.id}','aura','${teamKey}');renderOpControlModal();">💀 오라 활성</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.guard)?'active-cyan':''}" onclick="toggleStatusTag('${op.id}','guard','${teamKey}');renderOpControlModal();">👁️ 경계 중</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.stunned)?'active-orange':''}" onclick="toggleStatusTag('${op.id}','stunned','${teamKey}');renderOpControlModal();">💫 기절 (APL-1)</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.poisoned)?'active-purple':''}" onclick="toggleStatusTag('${op.id}','poisoned','${teamKey}');renderOpControlModal();">🧪 독성</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.carrying)?'active-orange':''}" onclick="toggleStatusTag('${op.id}','carrying','${teamKey}');renderOpControlModal();">📦 마커 운반</button>
          <button class="t-chip ${op.counteracted?'active-orange':''}" onclick="toggleCounteracted('${op.id}','${teamKey}');renderOpControlModal();">⚡ 반격 완료</button>
          ${team.factionId==='tempestus_aquilons' ? `<button class="t-chip ${op.dropped?'active-cyan':''}" onclick="toggleDropped('${op.id}','${teamKey}');renderOpControlModal();">${op.dropped?'🪂 강하 완료':'✈️ 공중 대기'}</button>` : ''}
          ${team.factionId==='celestian_insidiants' ? `<button class="t-chip ${op.inspiring?'active-orange':''}" onclick="toggleInspiring('${op.id}','${teamKey}');renderOpControlModal();">${op.inspiring?'✨ 고무됨 (Severe)':'☆ 고무 해제'}</button>` : ''}
        </div>
      </div>

      <div class="card space-y-2" style="padding:11px;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">🎨 테이블탑 모델 식별 색상 &amp; 번호 태그</div>
        <div class="color-palette">
          ${MODEL_COLOR_PALETTE.map(c => `
            <button type="button" class="color-swatch ${(op.markerColor||'')===c.hex?'selected':''}" style="${c.hex?`background:${c.hex};`:''}" title="${c.name}" onclick="setOpMarkerColor('${op.id}','${c.hex}','${teamKey}')">${c.hex?'':'✕'}</button>
          `).join('')}
        </div>
        <input type="text" value="${esc(op.markerTag||'')}" maxlength="10" oninput="setOpMarkerTag('${op.id}',this.value,'${teamKey}')" placeholder="짧은 번호/별명 태그 (예: 1, A, 깃발)">
      </div>

      <div class="card space-y-2" style="padding:11px;font-size:11px;line-height:1.5;color:#cbd5e1;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">📘 KT24 방어 · 시야 핵심 규칙 요약</div>
        <div>• <b style="color:#a5f3fc;">은신 (Conceal):</b> 엄폐 상태면 2" 밖 적의 사격 타겟 지정 불가 (Seek·고지대 경엄폐 예외). 사격(Silent 제외)·돌격 불가.</div>
        <div>• <b style="color:#a5f3fc;">엄폐 (Cover):</b> 지형 1" 이내 &amp; 사격선이 지형을 가로지를 때 방어 주사위 1개 자동 확보 (Saturate 시 무시 · <b>26.12 패치:</b> 휴대용 바리케이드는 내부에 위치해야 엄폐 인정).</div>
        <div>• <b style="color:#fde68a;">시야 방해 (Obscured):</b> 중엄폐 지형이 양쪽 1" 초과 떨어져 시야를 가릴 때, 공격 치명타→일반 강등 &amp; 공격 일반 성공 1개 제거.</div>
        <div>• <b style="color:#fde68a;">고지대 (Vantage):</b> 2" 이상 고지대에서 사격 시 <b>Accurate 1</b> 부여, 경엄폐 뒤 은신 적 타겟 가능(대상은 엄폐 세이브 2개 또는 치명 1개 선택).</div>
      </div>

      <div class="card space-y-2" style="padding:11px;">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">⚡ 보유 유닛 특성 (터치하여 효과 확인)</div>
        <div class="flex gap-1" style="flex-wrap:wrap;">
          ${allTraits.length ? allTraits.map(tg => `<button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','${esc(tg).replace(/'/g,"\\'")}',event)">${esc(tg)}</button>`).join('') : '<span style="font-size:11px;color:var(--dim);">등록된 특수 특성이 없습니다.</span>'}
        </div>
      </div>

      <div>
        <div style="font-size:10px;color:var(--muted);margin-bottom:4px;">📝 상태 메모 (기절, 독, 토큰 등)</div>
        <input type="text" value="${esc(op.memo||'')}" oninput="updateMemo('${op.id}',this.value,'${teamKey}')" placeholder="상태 메모 입력...">
      </div>
    `;
  }

  // 하단 고정 푸터: 턴 종료(활성화 완료) 및 반격(Counteract) 전용 실행 흐름
  const devlanEndHint = (state.appMode === 'devlan' && teamKey === 'my') ? ' (→ NPO 카드 1장 자동 드로우)' : '';
  const teamReadyCnt = team.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  const canCounteract = !dead && !op.ready && !op.counteracting && !op.counteracted && teamReadyCnt === 0 && op.order === 'engage';
  document.getElementById('oc-foot').innerHTML = dead ? `
    <div class="grid-2">
      <button class="btn btn-emerald" onclick="healWounds('${op.id}',1,'${teamKey}');renderOpControlModal();">💚 1W 부활</button>
      <button class="btn" onclick="closeOpControlModal()">닫기</button>
    </div>
  ` : (readOnlyTurn ? `
    <div class="grid-2">
      <button class="btn btn-ghost-red" onclick="closeOpControlModal();openManualHitModal('${op.id}','${teamKey}')">🛡️ 피격 처리</button>
      <button class="btn btn-cyan" onclick="closeOpControlModal()">확인 · 닫기</button>
    </div>
  ` : (op.ready ? `
    <button class="btn btn-emerald w-full ${remAp===0?'tut-pulse':''}" style="min-height:46px;font-size:14px;" onclick="finishOperativeActivation('${teamKey}','${op.id}')">
      ${remAp===0 ? '✓ 잔여 0 AP — 턴 종료 (활성화 완료)' : '✓ 턴 종료 (활성화 완료)'}${devlanEndHint}
    </button>
  ` : (op.counteracting ? `
    <div class="space-y-2">
      <button class="btn btn-orange w-full ${remAp===0?'tut-pulse':''}" style="min-height:46px;font-size:14px;" onclick="finishCounteractActivation('${teamKey}','${op.id}')">⚡ 반격(Counteract) 완료 → 턴 넘기기${devlanEndHint}</button>
      <button class="btn btn-xs btn-ghost-red w-full" onclick="cancelOpActivationAndClose('${teamKey}','${op.id}')">↩️ 반격 취소 (1 AP 회수)</button>
    </div>
  ` : (canCounteract ? `
    <div class="space-y-2">
      <button class="btn btn-orange w-full" style="min-height:46px;font-size:14px;" onclick="startCounteractActivation('${teamKey}','${op.id}')">⚡ 반격(Counteract) 시작 (무료 1 AP · 이동 2" 제한)</button>
      <div class="grid-2">
        <button class="btn btn-xs btn-ghost-cyan" onclick="resetOpActivationAp()">↩️ 대기 상태로 복구</button>
        <button class="btn btn-xs" onclick="closeOpControlModal()">닫기</button>
      </div>
    </div>
  ` : `
    <div class="space-y-2">
      ${op.counteracted ? '<div class="badge badge-orange w-full" style="justify-content:center;padding:5px;">⚡ 이번 TP 반격(Counteract) 이미 완료 (요원당 1회 제한)</div>' : ''}
      <div class="grid-2">
        <button class="btn btn-ghost-cyan" onclick="resetOpActivationAp()">↩️ 대기 상태로 되돌리기</button>
        <button class="btn" onclick="closeOpControlModal()">닫기</button>
      </div>
    </div>
  ` ))));
}

function switchTeam(t) { state.activeTeam = t; saveState(); renderTracker(); }
function adjustRes(k, d, teamKey = state.activeTeam) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (k === 'vp') {
    if (state.appMode === 'killteam') {
      openTokenHub(getActiveCritOp() ? 'score' : 'mission');
      toast('🎯 VP는 [미션·Op] 조건 충족 시 자동 계산됩니다. 미션 창을 열었습니다.');
      return;
    }
    pushUndo(`${teamKey==='my'?'내 팀':'상대'} VP 보정 ${d>0?'+':''}${d}`);
    if (!t.scores) t.scores = defaultTeamScores();
    t.scores.manualOffset = (t.scores.manualOffset || 0) + d;
    syncTeamVpTotals();
  } else {
    pushUndo(`${teamKey==='my'?'내 팀':'상대'} ${k.toUpperCase()} ${d>0?'+':''}${d}`);
    t[k] = Math.max(0, t[k] + d);
  }
  saveState();
  renderTracker();
}

function handleNextRound() {
  const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
  const nextTp = state.tp >= maxTp ? 1 : state.tp + 1;
  const msg = state.appMode === 'devlan'
    ? `TP ${nextTp}로 넘어가고 플레이어 CP +1, 잔여 AP·특성·예지(D3) 초기화 및 NPO 덱을 다시 셔플할까요?`
    : `TP ${nextTp}로 넘어가고 잔여 AP·대기 상태·TP 특성·비저너리 예지(D3)를 초기화한 뒤 전략 페이즈(선공·CP 지급)를 열까요?`;

  openConfirm('다음 터닝 포인트로 진행', msg, () => executeNextRound(true));
}

function executeNextRound(openStrategy = true) {
  const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
  const nextTp = state.tp >= maxTp ? 1 : state.tp + 1;
  pushUndo(`TP ${state.tp} → TP ${nextTp} 전환`);

  state.tp = nextTp;
  state.turnOwner = state.appMode === 'devlan' ? 'my' : 'free';
  state.roundReadyToAdvance = false;
  if (nextTp === 1) state.tp1InitPrompted = false;
  state.inProgressOp = null;
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  clearDevlanActiveTarget();

  const prescNotes = [];
  ['my','enemy'].forEach(k => {
    const team = state.teams[k];
    // 데블란 모드는 여기서 즉시 +1 CP, 일반 킬팀 모드는 전략 페이즈에서 선공(+1)/후공(+2) 결정 시 자동 지급
    if (state.appMode === 'devlan' && k === 'my') team.cp += 1;
    team.tpUses = {};
    if (team.factionId === 'nemesis_claw') {
      const hasVis = team.operatives.some(o => o.currentWounds > 0 && o.name.includes('비저너리'));
      team.prescience = hasVis ? rollD3() : 0;
      if (hasVis) prescNotes.push(`${k==='my'?'내 팀':'상대 팀'} 🔮 예지 ${team.prescience}pt`);
    }
    team.operatives.forEach(o => {
      ensureOpStatusFields(o);
      o.aplMod = 0;
      o.actionsUsed = [];
      o.apHistory = [];
      o.endRemAp = 0;
      o.heavyShotType = '';
      o.lastShotWasBolt = false;
      o.shotBoltLog = [];
      o.actSnapshot = null;
      o.counteracting = false;
      o.counteracted = false;
      o.statusTags.guard = false;
      o.poisonCheckedTp = 0;
      if (o.currentWounds > 0) {
        o.ready = true;
        o.remAp = getMaxAp(o);
      } else {
        o.remAp = 0;
      }
      if (o.triggers && o.triggers.isMedic) o.triggers.medicUsed = false;
    });
  });

  addBattleLog(`🏁 TP ${state.tp} 시작${prescNotes.length ? ` (${prescNotes.join(', ')})` : ''}`);
  const prescStr = prescNotes.length ? ` · ${prescNotes.join(' / ')}` : '';

  if (state.appMode === 'devlan') {
    const m = getDevlanMission();
    if (!(m.id === 1 && !state.devlan.card1Drawn)) reshuffleDevlanDeck(true);
    syncSingleViewActiveTeam('my');
    saveState();
    renderTracker();
    toast(`⚡ TP ${state.tp} 시작! 덱 셔플 & 특성 초기화${prescStr}`);
    openDevlanDeckModal(false);
  } else {
    saveState();
    renderTracker();
    if (openStrategy) {
      openStrategyPhaseModal(true);
    } else {
      toast(`⚡ TP ${state.tp} 시작!${prescStr}`);
    }
  }
}

let strategyCtx = null;

function openStrategyPhaseModal(isNewTp = false, opts = {}) {
  const isTp1Start = !!(opts && opts.isTp1Start);
  strategyCtx = {
    isNewTp: !!isNewTp,
    isTp1Start,
    initMy: null,
    initEn: null,
    winner: null,
    selectedFirst: state.npoMode ? 'my' : (isTp1Start ? null : (state.turnOwner === 'my' || state.turnOwner === 'enemy' ? state.turnOwner : null)),
    cpGranted: !isNewTp || isTp1Start,
    grantedFirst: null
  };
  // NPO 모드에서 새 TP 진입 시 플레이어 선공 자동 지정 + CP 지급(TP2+ 기준: 선공 +1 / NPO +1)
  if (isNewTp && state.npoMode) {
    applyStrategyInitPick('my', true);
  }
  document.getElementById('modal-strategy').classList.remove('hidden');
  renderStrategyPhaseModal();
}

function closeStrategyPhaseModal() {
  document.getElementById('modal-strategy').classList.add('hidden');
  strategyCtx = null;
}

function rollStrategyInitiative() {
  if (!strategyCtx) return;
  strategyCtx.initMy = rollD6();
  strategyCtx.initEn = rollD6();
  if (strategyCtx.initMy > strategyCtx.initEn) {
    strategyCtx.winner = 'my';
  } else if (strategyCtx.initEn > strategyCtx.initMy) {
    strategyCtx.winner = 'enemy';
  } else {
    // KT24: TP 2~4 동점 시 직전 턴 후공이 자동 승리!
    strategyCtx.winner = (state.tp >= 2 && state.prevSecondPlayer) ? state.prevSecondPlayer : 'tie';
  }
  renderStrategyPhaseModal();
}

function applyStrategyInitPick(firstTeam, silent = false) {
  if (!strategyCtx) return;
  const secondTeam = firstTeam === 'my' ? 'enemy' : 'my';
  // TP 2+에서는 선공 +1 CP, 후공 +2 CP (KT24 공식 룰)! 이미 지급한 상태에서 선공을 바꾸면 차액 보정
  if (strategyCtx.isNewTp) {
    const isTp2Plus = state.tp >= 2;
    const myGain = firstTeam === 'my' ? 1 : (isTp2Plus ? 2 : 1);
    const enGain = firstTeam === 'enemy' ? 1 : (isTp2Plus ? 2 : 1);
    if (!strategyCtx.cpGranted) {
      state.teams.my.cp += myGain;
      if (!state.npoMode) state.teams.enemy.cp += enGain;
      else state.teams.enemy.cp += 1;
      strategyCtx.cpGranted = true;
      strategyCtx.grantedFirst = firstTeam;
    } else if (strategyCtx.grantedFirst && strategyCtx.grantedFirst !== firstTeam && isTp2Plus && !state.npoMode) {
      // 선공 팀 변경 시 기존 지급분 보정 (+1/-1)
      if (firstTeam === 'my') {
        state.teams.my.cp = Math.max(0, state.teams.my.cp - 1);
        state.teams.enemy.cp += 1;
      } else {
        state.teams.enemy.cp = Math.max(0, state.teams.enemy.cp - 1);
        state.teams.my.cp += 1;
      }
      strategyCtx.grantedFirst = firstTeam;
    }
  }
  strategyCtx.selectedFirst = firstTeam;
  state.prevSecondPlayer = secondTeam;
  state.turnOwner = firstTeam;
  syncSingleViewActiveTeam(firstTeam);
  saveState();
  renderTracker();
  if (!silent) {
    renderStrategyPhaseModal();
    const msg = (strategyCtx.isNewTp && state.tp >= 2 && !state.npoMode)
      ? `${firstTeam==='my'?'🛡️ 내 팀':'⚔️ 상대 팀'} 선공 확정! (선공 +1 CP · 후공 +2 CP 지급)`
      : `${firstTeam==='my'?'🛡️ 내 팀':'⚔️ 상대 팀'} 선공 확정!`;
    toast(msg);
  }
}

function spendStrategyPloyCp(teamKey) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (t.cp <= 0) { toastWarn('CP가 부족합니다.'); return; }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} 전략 플로이 (-1 CP)`);
  t.cp -= 1;
  addBattleLog(`📜 [${teamKey==='my'?'내 팀':'상대'}] 전략 플로이 사용 (-1 CP · 잔여 ${t.cp} CP)`);
  saveState();
  renderTracker();
  renderStrategyPhaseModal();
  toast(`📜 ${teamKey==='my'?'내 킬팀':'상대 팀'} 전략 플로이 (-1 CP)`);
}

function clearExpiredSmokesFromStrategy() {
  if (!state.board || !Array.isArray(state.board.smokes)) return;
  const before = state.board.smokes.length;
  state.board.smokes = state.board.smokes.filter(s => s.tpPlaced >= state.tp);
  const removed = before - state.board.smokes.length;
  saveState();
  renderTracker();
  renderStrategyPhaseModal();
  if (removed > 0) toast(`💨 소멸 연막 ${removed}개 정리 완료!`);
}

function finishStrategyPhase() {
  const first = strategyCtx && strategyCtx.selectedFirst;
  if (state.tp === 1) state.tp1InitPrompted = true;
  if (first) {
    state.turnOwner = first;
    syncSingleViewActiveTeam(first);
    addBattleLog(`🎲 TP ${state.tp} 선공: ${first==='my'?'🛡️ 내 킬팀':'⚔️ 상대/NPO'}`);
  }
  saveState();
  closeStrategyPhaseModal();
  renderTracker();
  toast(`⚔️ TP ${state.tp} 화력 페이즈 시작! ${first==='my'?'내 요원을 터치해 조종하세요.':(first==='enemy'?'상대/NPO 요원 차례입니다.':'선공 요원을 터치하세요.')}`);
}

function renderStrategyPhaseModal() {
  if (!strategyCtx) return;
  const myT = state.teams.my;
  const enT = state.teams.enemy;
  const isTp2Plus = state.tp >= 2;
  const expSmokes = (state.board && state.board.smokes || []).filter(s => s.tpPlaced < state.tp).length;

  document.getElementById('st-sub').textContent = strategyCtx.isTp1Start ? 'MATCH START // TP 1 INITIATIVE' : `TURNING POINT ${state.tp} // STRATEGY PHASE`;
  document.getElementById('st-title').textContent = strategyCtx.isTp1Start ? '⚔️ TP 1 전투 시작 · 선공 결정' : `⚡ TP ${state.tp} 전략 페이즈 3단계 체크`;

  let winMsg = '';
  if (strategyCtx.initMy !== null) {
    if (strategyCtx.winner === 'my') {
      winMsg = strategyCtx.initMy === strategyCtx.initEn
        ? '⚖️ 동점 → 직전 턴 후공(🛡️ 내 킬팀) 승리! 선공/후공을 선택하세요.'
        : '🛡️ 내 킬팀 승리! 선공을 가져갈지 넘길지 선택하세요.';
    } else if (strategyCtx.winner === 'enemy') {
      winMsg = strategyCtx.initMy === strategyCtx.initEn
        ? '⚖️ 동점 → 직전 턴 후공(⚔️ 상대 팀) 승리! 선공/후공을 선택하세요.'
        : '⚔️ 상대 팀 승리! 선공을 가져갈지 넘길지 선택하세요.';
    } else {
      winMsg = '⚖️ TP 1 동점! 선공 주사위를 다시 굴려 주세요.';
    }
  }

  const gambitNotes = [];
  ['my','enemy'].forEach(k => {
    const t = state.teams[k];
    const who = k === 'my' ? '🛡️ 내 팀' : '⚔️ 상대';
    if (t.factionId === 'nemesis_claw') gambitNotes.push(`${who} 🔮 비저너리 예지: <b>${t.prescience || 0} pt</b> (TP 종료 시 이월 불가)`);
    if (t.factionId === 'death_korps') gambitNotes.push(`${who} 📢 근위병 명령 (Take Aim / Fix Bayonets / Dig In / Move) 선언 체크`);
    if (t.factionId === 'kasrkin') gambitNotes.push(`${who} 🎖️ 무술 숙련 (Skill at Arms) 선택 체크`);
    if (t.factionId === 'angels_of_death') gambitNotes.push(`${who} 🎯 챕터 전술 (명사수/강인함/결투가) 확인`);
    if (t.factionId === 'deathwatch') gambitNotes.push(`${who} 🎯 특수 탄약(SIA) 턴당 1회 준비`);
  });

  const curPack = getActiveOpsPack();
  const curCrit = getActiveCritOp();
  const myTac = getTeamTacOp('my');
  const enTac = getTeamTacOp('enemy');
  const myPrimLocked = !!(myT.scores && myT.scores.primaryLocked);
  const enPrimLocked = !!(enT.scores && enT.scores.primaryLocked);
  const missionReady = !!(curCrit && myPrimLocked);
  const stakeBlock = (curCrit && curCrit.id.startsWith('stake_claim') && state.tp >= 2) ? `
    <div class="strategy-step space-y-2" style="border-color:rgba(245,158,11,0.55);">
      <div style="font-weight:900;font-size:12.5px;color:var(--orange);">🚩 영역 선포 (Stake Claim) — TP ${state.tp} 목표물 지정</div>
      <div class="grid-2">
        <div class="space-y-1">
          <div style="font-size:10.5px;color:var(--cyan);font-weight:800;">🛡️ 내 팀 선포</div>
          <div class="flex gap-1">${(state.board.objectives||[]).map(o => `<button class="btn btn-xs ${(state.mission.stakeTarget.my===o.id)?'btn-cyan':''}" onclick="setStakeClaimTarget('my',${o.id});renderStrategyPhaseModal();">#${o.id}</button>`).join('')}</div>
        </div>
        <div class="space-y-1">
          <div style="font-size:10.5px;color:var(--orange);font-weight:800;">⚔️ 상대 선포</div>
          <div class="flex gap-1">${(state.board.objectives||[]).map(o => `<button class="btn btn-xs ${(state.mission.stakeTarget.enemy===o.id)?'btn-orange':''}" onclick="setStakeClaimTarget('enemy',${o.id});renderStrategyPhaseModal();">#${o.id}</button>`).join('')}</div>
        </div>
      </div>
    </div>` : '';

  const preGameOpsBlock = (state.appMode === 'killteam' && (strategyCtx.isTp1Start || state.tp === 1 || !curCrit)) ? `
    <div class="strategy-step space-y-2" style="border-color:${missionReady?'rgba(16,185,129,0.55)':'rgba(245,158,11,0.75)'};">
      <div class="flex items-center justify-between gap-2">
        <span style="font-weight:900;font-size:12.5px;color:${missionReady?'var(--emerald)':'var(--orange)'};">🎯 미션 · Tac Op · Primary Op 준비 (${esc(curPack.short)})</span>
        <button class="btn btn-xs btn-orange shrink-0" onclick="closeStrategyPhaseModal();openTokenHub('mission');">⚙️ 미션 설정</button>
      </div>
      <div style="font-size:11px;color:#cbd5e1;line-height:1.5;">
        <div>• <b>Crit Op:</b> ${curCrit ? `<span style="color:var(--emerald);">✅ ${esc(curCrit.name)}</span>` : '<span style="color:#fca5a5;">⚠️ 미선택 (미션을 먼저 선택하세요)</span>'}</div>
        <div>• <b>Tac Op:</b> 내 팀 ${myTac?'✅ 선택됨':'미선택'} / 상대 ${enTac?'✅ 선택됨':'미선택'}</div>
        <div>• <b>Primary Op (TP 1 전 비공개 잠금):</b> 내 팀 ${myPrimLocked?'🔒 잠금 완료':'⚠️ 미잠금'} / 상대 ${enPrimLocked?'🔒 잠금 완료':'미잠금'}</div>
      </div>
    </div>` : '';

  document.getElementById('st-body').innerHTML = `
    ${preGameOpsBlock}
    ${stakeBlock}
    <!-- STEP 1: 선공(Initiative) -->
    <div class="strategy-step space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
          <span class="strategy-step-num">1</span>선공 (Initiative) 결정
        </div>
        <button class="btn btn-xs btn-cyan" onclick="rollStrategyInitiative()">🎲 1D6 굴리기</button>
      </div>
      ${state.npoMode ? `<div style="font-size:11px;color:var(--cyan);">🤖 솔로/NPO전 기본: 선공 주사위 없이 <b>내 킬팀 선공</b> (원하면 굴려서 진행 가능)</div>` : ''}
      ${strategyCtx.initMy !== null ? `
        <div class="grid-2" style="padding:6px 0;">
          <div class="text-center"><div style="font-size:10px;color:var(--cyan);font-weight:800;">🛡️ 내 킬팀</div><div class="die ${strategyCtx.initMy>=strategyCtx.initEn?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;"><span>${strategyCtx.initMy}</span></div></div>
          <div class="text-center"><div style="font-size:10px;color:var(--orange);font-weight:800;">⚔️ 상대/NPO</div><div class="die ${strategyCtx.initEn>=strategyCtx.initMy?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;"><span>${strategyCtx.initEn}</span></div></div>
        </div>
        <div style="font-size:11.5px;color:#fde68a;text-align:center;font-weight:800;">${winMsg}</div>
      ` : ''}
      <div class="grid-2">
        <button class="btn btn-sm ${strategyCtx.selectedFirst==='my'?'btn-cyan':'btn-ghost-cyan'}" onclick="applyStrategyInitPick('my')">🛡️ 내 킬팀 선공</button>
        <button class="btn btn-sm ${strategyCtx.selectedFirst==='enemy'?'btn-orange':'btn-ghost-orange'}" onclick="applyStrategyInitPick('enemy')">⚔️ ${state.npoMode?'NPO':'상대'} 선공</button>
      </div>
    </div>

    <!-- STEP 2: CP 지급 & 팩션 갬빗 -->
    <div class="strategy-step space-y-2">
      <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
        <span class="strategy-step-num">2</span>CP 지급 &amp; 팩션 갬빗 / 맵 체크
      </div>
      <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
        ${isTp2Plus && !state.npoMode
          ? `• <b>KT24 공식 CP 지급:</b> 선공 팀 <b style="color:var(--cyan);">+1 CP</b> · 후공 팀 <b style="color:var(--orange);">+2 CP</b> ${strategyCtx.cpGranted?'<span class="badge badge-emerald">지급 완료</span>':'<span class="badge badge-orange">위에서 선공 선택 시 자동 지급</span>'}`
          : (strategyCtx.isTp1Start
            ? `• <b>TP 1 시작 CP:</b> 양 팀 기본 <b class="mono" style="color:var(--cyan);">3 CP</b> 지급 완료 (TP 2부터 선공 +1 / 후공 +2 CP 적용)`
            : `• <b>현재 CP:</b> 내 팀 <b class="mono" style="color:var(--cyan);">${myT.cp} CP</b> · 상대 <b class="mono" style="color:var(--orange);">${enT.cp} CP</b>`)}
      </div>
      ${gambitNotes.length ? `<div class="rule-alert-cyan space-y-1" style="font-size:11px;line-height:1.45;">${gambitNotes.map(n => `<div>• ${n}</div>`).join('')}</div>` : ''}
      ${expSmokes > 0 ? `
        <div class="flex items-center justify-between gap-2 cond-check-box" style="padding:8px 10px;">
          <span style="font-size:11px;color:#fde68a;font-weight:800;">🌫️ 이전 턴 연막 구역 ${expSmokes}개 소멸 확인 필요</span>
          <button class="btn btn-xs btn-orange shrink-0" onclick="clearExpiredSmokesFromStrategy()">💨 소멸 정리</button>
        </div>` : ''}
    </div>

    <!-- STEP 3: 전략 플로이 -->
    <div class="strategy-step space-y-2">
      <div class="flex items-center justify-between">
        <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
          <span class="strategy-step-num">3</span>전략 플로이 (Strategy Ploy) 선언
        </div>
        <button class="btn btn-xs" onclick="closeStrategyPhaseModal();openDiceTray('free');">🎲 주사위 트레이</button>
      </div>
      <div class="grid-2">
        <button class="btn btn-sm btn-ghost-cyan" onclick="spendStrategyPloyCp('my')">🛡️ 내 팀 플로이 (-1 CP · 현 ${myT.cp})</button>
        <button class="btn btn-sm btn-ghost-orange" onclick="spendStrategyPloyCp('enemy')">⚔️ 상대 플로이 (-1 CP · 현 ${enT.cp})</button>
      </div>
    </div>
  `;

  document.getElementById('st-foot').innerHTML = `
    <button class="btn btn-emerald w-full" style="min-height:46px;font-size:14px;" onclick="finishStrategyPhase()">
      ⚔️ 화력 페이즈 시작 (${strategyCtx.selectedFirst==='my'?'🛡️ 내 킬팀 선공':(strategyCtx.selectedFirst==='enemy'?'⚔️ 상대/NPO 선공':'자유 시작')})
    </button>`;
}

function toggleOrder(id, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o && o.currentWounds>0) { o.order = o.order==='engage'?'conceal':'engage'; saveState(); renderOperatives(); } }
function toggleReady(id, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o && o.currentWounds>0) { o.ready = !o.ready; o.remAp = o.ready ? getMaxAp(o) : 0; saveState(); renderOperatives(); } }
function toggleDropped(id, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o) { o.dropped = !o.dropped; saveState(); renderOperatives(); } }
function toggleInspiring(id, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o) { o.inspiring = !o.inspiring; saveState(); renderOperatives(); } }
function toggleStatusTag(id, tag, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  ensureOpStatusFields(o);
  o.statusTags[tag] = !o.statusTags[tag];
  if (tag === 'stunned') {
    o.remAp = Math.min(getMaxAp(o), Math.max(0, getRemAp(o)));
  }
  saveState();
  renderOperatives();
}
function toggleCounteracted(id, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  o.counteracted = !o.counteracted;
  saveState();
  renderOperatives();
}
function setOpMarkerColor(id, hex, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  o.markerColor = hex;
  saveState();
  renderOperatives();
  if (opControlCtx) renderOpControlModal();
}
function setOpMarkerTag(id, val, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  o.markerTag = val;
  saveState();
  renderOperatives();
}
function cycleApl(id, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (o) {
    o.aplMod = o.aplMod===0?1:(o.aplMod===1?-1:0);
    o.remAp = Math.min(getMaxAp(o), Math.max(0, getRemAp(o)));
    saveState();
    renderOperatives();
  }
}
function toggleDrawer(id) { if (openDrawers.has(id)) openDrawers.delete(id); else openDrawers.add(id); renderOperatives(); }
function updateMemo(id, v, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o) { o.memo = v; saveState(); renderTracker(); } }
function healWounds(id, amt, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  pushUndo(`${o.name} +${amt}W 회복`);
  o.currentWounds = Math.min(o.maxWounds, o.currentWounds + amt);
  addBattleLog(`💚 [${o.name}] +${amt}W 회복 (${o.currentWounds}/${o.maxWounds}W)`);
  saveState();
  renderTracker();
}
function deleteOperative(id, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  openConfirm('모델 삭제', `'${o.name}'을(를) 현재 로스터에서 제거할까요?`, () => {
    state.teams[teamKey].operatives = state.teams[teamKey].operatives.filter(x => x.id !== id);
    saveState();
    renderTracker();
    toast(`'${o.name}' 삭제됨`);
  });
}



// ============================================================================
// 8. 핵심 기능 1: 사격 & 근접 전투 해결기 + 9개 킬팀 특성 발동 확인 연동
// ============================================================================
function parseHitVal(s) {
  const m = String(s || '4+').match(/\d+/);
  return m ? Math.max(2, Math.min(6, parseInt(m[0], 10))) : 4;
}
function parseDmg(s) {
  const parts = String(s || '3/4').split('/').map(x => parseInt(x, 10) || 0);
  return { norm: parts[0] || 3, crit: parts[1] || parts[0] || 4 };
}
function parseWeaponRules(wrStr) {
  const s = String(wrStr || '').toLowerCase();
  const rangeM = s.match(/range\s*(\d+)/);
  const accM = s.match(/accurate\s*(\d+)/);
  const lethalM = s.match(/lethal\s*(\d)/);
  const pierceM = s.match(/piercing\s*(\d+)/);
  const pierceCritM = s.match(/piercing\s+crits\s*(\d+)/);
  const devSplashM = s.match(/(\d+)"\s*devastating\s*(\d+)/);
  const devM = s.match(/devastating\s*(\d+)/);
  const blastM = s.match(/blast\s*(\d+)/);
  const torrentM = s.match(/torrent\s*(\d+)/);
  const limitM = s.match(/limited\s*(\d+)/);
  return {
    range: rangeM ? parseInt(rangeM[1], 10) : 0,
    accurate: accM ? parseInt(accM[1], 10) : 0,
    blast: blastM ? parseInt(blastM[1], 10) : 0,
    torrent: torrentM ? parseInt(torrentM[1], 10) : -1,
    isAoe: !!(blastM || torrentM),
    limited: limitM ? parseInt(limitM[1], 10) : 0,
    silent: s.includes('silent'),
    saturate: s.includes('saturate'),
    severe: s.includes('severe'),
    punishing: s.includes('punishing'),
    shield: s.includes('shield'),
    repress: s.includes('repress'),
    lethal: lethalM ? parseInt(lethalM[1], 10) : 6,
    piercing: pierceM ? parseInt(pierceM[1], 10) : 0,
    piercingCrits: !!pierceCritM || s.includes('piercing crits'),
    piercingCritsVal: pierceCritM ? parseInt(pierceCritM[1], 10) : (s.includes('piercing crits') ? 1 : 0),
    devastating: devSplashM ? parseInt(devSplashM[2], 10) : (devM ? parseInt(devM[1], 10) : 0),
    devastatingSplash: devSplashM ? parseInt(devSplashM[1], 10) : 0,
    balanced: s.includes('balanced'),
    ceaseless: s.includes('ceaseless'),
    relentless: s.includes('relentless'),
    brutal: s.includes('brutal'),
    shock: s.includes('shock'),
    rending: s.includes('rending'),
    stun: s.includes('stun'),
    poison: s.includes('poison') || s.includes('독성'),
    toxic: s.includes('toxic'),
    hot: s.includes('hot'),
    seekLight: s.includes('seek light'),
    seek: /\bseek\b/.test(s) && !s.includes('seek light'),
    indirect: s.includes('indirect'),
    antiPsyker: s.includes('anti-psyker'),
    siphonLife: s.includes('siphon life'),
    psychic: s.includes('psychic'),
    phaseSweep: s.includes('phase sweep'),
    salvo: s.includes('salvo'),
    detonate: s.includes('detonate'),
    concealedPosition: s.includes('concealed position'),
    swallowWhole: s.includes('swallow whole'),
    heavyType: s.includes('heavy (dash only)') ? 'dash_only' : (s.includes('heavy (reposition only)') ? 'reposition_only' : (/\bheavy\b/.test(s) ? 'heavy' : ''))
  };
}

function classifyDie(val, hitNeed, lethalNeed) {
  if (val >= lethalNeed) return 'crit';
  if (val >= hitNeed) return 'hit';
  return 'miss';
}

function isPsykerOp(op) {
  if (!op) return false;
  const role = String(op.role || '');
  const tags = (op.triggers && Array.isArray(op.triggers.tags)) ? op.triggers.tags : [];
  return role.includes('사이커') || tags.some(t => String(t).includes('사이커')) || /애콜라이트|플레이그캐스터|psyker/i.test(String(op.name || ''));
}

// KT24 공식 고지대(Vantage) 판정
function getVantageEffects(target, wr) {
  const lvl = (combat && combat.mode === 'ranged') ? (combat.vantageLevel || 0) : 0;
  if (lvl < 2 || !target) {
    return { active: false, level: 0, vantageAccurate: 0, overridesConcealLight: false, enhancedCover: false, blockedHeavyConceal: false, summary: '' };
  }
  const isEngage = target.order === 'engage';
  if (isEngage) {
    const acc = lvl >= 4 ? 2 : 1;
    return {
      active: true,
      level: lvl,
      vantageAccurate: acc,
      overridesConcealLight: false,
      enhancedCover: false,
      blockedHeavyConceal: false,
      summary: `고지대(${lvl}"+) vs 교전(Engage) → Accurate ${acc} 부여`
    };
  }
  // 대상이 은신(Conceal) 오더인 경우: Accurate 미부여! 경엄폐 은신만 타겟 가능 & 방어자 엄폐 강화(일반 2개 or 치명 1개)
  const saturateActive = wr && wr.saturate && !(combat && combat.ignoreSaturate);
  if (combat && combat.cover) {
    if (combat.coverType === 'heavy') {
      return {
        active: true,
        level: lvl,
        vantageAccurate: 0,
        overridesConcealLight: false,
        enhancedCover: false,
        blockedHeavyConceal: true,
        summary: `고지대(${lvl}"+) vs 은신·중엄폐 → Accurate 없음 · 중엄폐 은신은 사격 불가 (2" 이내/Seek 예외)`
      };
    }
    return {
      active: true,
      level: lvl,
      vantageAccurate: 0,
      overridesConcealLight: true,
      enhancedCover: !saturateActive,
      blockedHeavyConceal: false,
      summary: saturateActive
        ? `고지대(${lvl}"+) vs 은신·경엄폐 → 조준 가능 · Saturate로 강화 엄폐 무효화`
        : `고지대(${lvl}"+) vs 은신·경엄폐 → 조준 가능 · 방어자 엄폐 강화(일반 2개 or 치명 1개)`
    };
  }
  return {
    active: true,
    level: lvl,
    vantageAccurate: 0,
    overridesConcealLight: false,
    enhancedCover: false,
    blockedHeavyConceal: false,
    summary: `고지대(${lvl}"+) vs 은신(비엄폐) → 은신 대상에는 Accurate 미적용`
  };
}

function getTotalAccurateInfo(target, prof, wr) {
  if (!combat || combat.mode !== 'ranged') return { total: 0, weapon: 0, vantage: 0, extra: 0 };
  const vFx = getVantageEffects(target, wr);
  const wAcc = (wr && wr.accurate) ? wr.accurate : 0;
  const vAcc = vFx.vantageAccurate || 0;
  const eAcc = (combat.closeRange && combat.accurate1) ? 1 : 0;
  const raw = wAcc + vAcc + eAcc;
  // KT24 공식 Accurate 누적 상한 2 (단, 무기 공격 주사위 수 이하)
  const total = Math.min(prof ? prof.atk : 0, Math.min(2, raw));
  return { total, weapon: wAcc, vantage: vAcc, extra: eAcc };
}

function auditWeaponRules(prof, wr, attacker, target, vFx) {
  const raw = String((prof && prof.wr) || '').trim();
  if (!raw || raw === '-') return [];
  const tokens = raw.split(',').map(s => s.trim()).filter(Boolean);
  const rolled = !!(combat && combat.atkDice && combat.atkDice.length > 0);
  const activeAtk = rolled ? combat.atkDice.filter(d => !d.discarded) : [];
  const atkCrits = activeAtk.filter(d => d.res === 'crit').length;
  const saturateActive = !!(wr.saturate && !(combat && combat.ignoreSaturate));

  return tokens.map(tok => {
    const lo = tok.toLowerCase();
    // 1) 자동 계산 특성
    if (/^accurate\s*\d+/i.test(lo)) {
      const n = wr.accurate;
      return { token: tok, cat: 'auto', applied: true, statusText: `일반 성공 ${n}개 자동 확보` };
    }
    if (/^lethal\s*\d\+/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: `${wr.lethal}+ 치명타 판정` };
    }
    if (/^piercing\s+crits\s*\d+/i.test(lo)) {
      const trig = rolled && atkCrits > 0;
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? `방어 주사위 -${wr.piercingCritsVal} 적용` : '치명타 0개 (미발동)') : `치명타 시 방어 -${wr.piercingCritsVal}` };
    }
    if (/^piercing\s*\d+/i.test(lo)) {
      const effP = Math.max(0, wr.piercing - ((combat && combat.pierceReduction) || 0));
      return { token: tok, cat: 'auto', applied: effP > 0, statusText: effP > 0 ? `방어 주사위 -${effP} 적용` : '방어 특성으로 무효화' };
    }
    if (/^\d+"\s*devastating\s*\d+/i.test(lo)) {
      const trig = rolled && atkCrits > 0;
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? `주 타겟 모탈 ${atkCrits * wr.devastating} 적용 (+${wr.devastatingSplash}" 주변 수동)` : '치명타 0개 (미발동)') : `치명타당 모탈 ${wr.devastating} (+${wr.devastatingSplash}" 스플래시)` };
    }
    if (/^devastating\s*\d+/i.test(lo)) {
      const trig = rolled && atkCrits > 0;
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? `방어 무시 모탈 ${atkCrits * wr.devastating} DMG` : '치명타 0개 (미발동)') : `치명타당 모탈 ${wr.devastating}` };
    }
    if (/^rending/i.test(lo)) {
      const trig = rolled && combat.atkDice.some(d => d.autoKeywordPromoted === 'rending');
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? '일반 1개 → 치명타 승격됨' : '조건 미충족 (미발동)') : '치명 1+ 시 일반→치명 승격' };
    }
    if (/^severe/i.test(lo)) {
      const trig = rolled && combat.atkDice.some(d => d.autoKeywordPromoted === 'severe');
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? '치명 0 → 일반 1개 치명 승격됨' : '이미 치명 보유/일반 없음') : '치명 0 시 일반→치명 승격' };
    }
    if (/^punishing/i.test(lo)) {
      const trig = rolled && combat.atkDice.some(d => d.autoKeywordPromoted === 'punishing');
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? '실패 1개 → 일반 성공 전환됨' : '치명 0 또는 실패 없음') : '치명 1+ 시 실패 1개→일반 성공' };
    }
    if (/^saturate/i.test(lo)) {
      const trig = !!(combat && combat.cover && saturateActive);
      return { token: tok, cat: 'auto', applied: trig, statusText: !saturateActive ? '방어 특성으로 무효화' : (trig ? '상대 엄폐 세이브 무효화됨' : '상대 엄폐 시 자동 무시') };
    }
    if (/^silent/i.test(lo)) {
      const trig = !!(attacker && attacker.order === 'conceal');
      return { token: tok, cat: 'auto', applied: trig, statusText: trig ? '은신 상태 사격 허용됨' : '은신 사격 가능 무기' };
    }
    if (/^hot/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '피해 적용 후 과열 1D6 자동 판정' };
    }
    if (/^stun/i.test(lo)) {
      const trig = rolled && atkCrits > 0;
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? '피해 적용 시 기절(APL-1) 부여' : '치명타 0개 (미발동)') : '치명타 시 기절(APL-1)' };
    }
    if (/^(poison|독성)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '피해 시 독성(Poison) 자동 부여' };
    }
    if (/^brutal/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '상대 치명타로만 패리 가능' };
    }
    if (/^shock/i.test(lo)) {
      const trig = !!(combat && combat.shockApplied);
      return { token: tok, cat: 'auto', applied: trig, statusText: trig ? '상대 성공 1개 제거됨' : '첫 치명 타격 시 상대 성공 1개 제거' };
    }
    if (/^(shield|repress)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: lo.startsWith('repress') ? '패리 2개 상쇄 · 반격 선제' : '패리 1회로 상대 성공 2개 상쇄' };
    }
    if (/^(blast|torrent)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '피해 적용 후 추가 타겟 연속 사격' };
    }
    if (/^(limited|concealed\s+position)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '주사위 굴림 시 잔여 횟수 자동 차감' };
    }
    if (/^heavy/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '이동·사격 병행 제한 자동 체크' };
    }
    if (/^swallow\s+whole/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '근접 치명 타격 시 즉사 판정 팝업' };
    }
    // 2) 조건부 / 버튼형 특성
    if (/^balanced/i.test(lo)) {
      const used = !!(combat && combat.balancedUsed);
      return { token: tok, cat: 'cond', applied: used, statusText: used ? '무료 1개 리롤 사용 완료' : '공격 후 [Balanced 리롤] 버튼 사용' };
    }
    if (/^ceaseless/i.test(lo)) {
      const used = !!(combat && combat.ceaselessUsed);
      return { token: tok, cat: 'cond', applied: used, statusText: used ? '실패 눈 일괄 리롤 사용 완료' : '공격 후 [Ceaseless 리롤] 버튼 사용' };
    }
    if (/^relentless/i.test(lo)) {
      const used = !!(combat && combat.relentlessUsed);
      return { token: tok, cat: 'cond', applied: used, statusText: used ? '실패 전부 리롤 사용 완료' : '공격 후 [Relentless 리롤] 버튼 사용' };
    }
    if (/^toxic/i.test(lo)) {
      const on = !!(combat && combat.toxicBonus);
      return { token: tok, cat: 'cond', applied: on, statusText: on ? '독성 대상 확인 → DMG +1/+1 적용됨' : '대상 독성 토큰 시 조건 토글 (+1/+1)' };
    }
    if (/^(seek|indirect)/i.test(lo)) {
      const trig = !!(target && target.order === 'conceal' && combat && combat.cover && (wr.seek || wr.indirect || combat.coverType === 'light'));
      return { token: tok, cat: 'cond', applied: trig, statusText: trig ? '은신+엄폐 타겟 조준 허용됨' : '은신 타겟 지정 체크에 자동 반영' };
    }
    if (/^range\s*\d+/i.test(lo)) {
      return { token: tok, cat: 'cond', applied: true, statusText: `테이블 거리 ${wr.range}" 이내 확인 필요` };
    }
    if (/^anti-psyker/i.test(lo)) {
      const on = !!(combat && combat.antiPsykerTarget);
      return { token: tok, cat: 'cond', applied: on, statusText: on ? 'PSYKER 특효 자동 적용 (Lethal 5+ · 치명 +1 DMG)' : '대상이 PSYKER일 때 조건 토글' };
    }
    if (/^salvo/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '피해 적용 후 2번째 타겟 연속 사격 지원' };
    }
    if (/^phase\s+sweep/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '근접 후 통제 범위 내 추가 적 연속 격돌' };
    }
    if (/^detonate/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '원격 지뢰 기폭 · 지뢰 마커 자동 소진' };
    }
    if (/^siphon\s+life/i.test(lo)) {
      return { token: tok, cat: 'cond', applied: rolled, statusText: '피해 적용 시 6" 아군 치유량 자동 안내' };
    }
    // 3) 수동 적용 특성
    return { token: tok, cat: 'manual', applied: false, statusText: '테이블탑/특수 규칙 수동 적용' };
  });
}

let pendingReturnToControl = null;

function openCombat(attackerId, mode, prefProfileName = '', teamKey = state.activeTeam, opts = {}) {
  const atkTeam = teamKey || state.activeTeam;
  const defTeam = atkTeam === 'my' ? 'enemy' : 'my';
  const attacker = getOp(attackerId, atkTeam);
  if (!attacker) return;

  const ws = getOpWeapons(attacker).filter(w => w.type === mode);
  const flatProfiles = [];
  ws.forEach(w => (w.profiles || []).forEach(p => flatProfiles.push(clone(p))));
  if (!flatProfiles.length) {
    toast(mode === 'ranged' ? '장착된 사격 무기가 없습니다.' : '장착된 근접 무기가 없습니다.');
    return;
  }

  let selIdx = 0;
  if (prefProfileName) {
    const found = flatProfiles.findIndex(p => p.name === prefProfileName);
    if (found >= 0) selIdx = found;
  }

  const aliveTargets = state.teams[defTeam].operatives.filter(o => o.currentWounds > 0);
  const firstTarget = aliveTargets.length ? aliveTargets[0] : null;
  const firstWr = parseWeaponRules(flatProfiles[selIdx].wr);
  const atkTags = attacker.statusTags || {};
  const defTags = (firstTarget && firstTarget.statusTags) || {};

  combat = {
    mode, atkTeam, defTeam, attackerId,
    targetId: firstTarget ? firstTarget.id : null,
    profiles: flatProfiles, selProfIdx: selIdx,
    cover: !!defTags.cover,
    coverType: 'light',
    vantageLevel: atkTags.vantage ? 2 : 0,
    vantage: !!atkTags.vantage,
    vantageCoverChoice: '2norm',
    obscured: false, midnightClad: false,
    closeRange: false, accurate1: false,
    toxicBonus: !!(firstWr.toxic && defTags.poisoned),
    antiPsykerTarget: !!(firstWr.antiPsyker && isPsykerOp(firstTarget)),
    combatSupport: false, fearAura: !!(atkTags.aura || defTags.aura),
    shockBrutal: !!(firstWr.shock || firstWr.brutal), shockApplied: false,
    balancedUsed: false, ceaselessUsed: false, relentlessUsed: false,
    showChecklist: null,
    step: 1, atkDice: [], defDice: [], defRolled: false,
    finalDamage: 0, finalDmgInfo: null,
    defProfiles: [], defProfIdx: 0, defMeleeDice: [],
    meleeTurn: 'atk', meleeFirstTurn: 'atk',
    meleeAtkDmg: 0, meleeDefDmg: 0, meleeAtkNormHits: 0, meleeAtkCritHits: 0,
    meleeDmgBonus: 0, meleeLog: [], meleeHistory: [], meleePopupOpen: false, meleeEndedByKo: false, meleeSelectedDieIdx: null, npoLastReason: '', npoDefNote: '',
    fromControl: !!opts.fromControl,
    apCommitted: false,
    isFreeOverride: !!opts.isFreeOverride,
    usedGuard: !!opts.usedGuard,
    guardInterruptOutOfTurn: !!opts.guardInterruptOutOfTurn,
    aoeShotCount: 0,
    aoeHitTargetIds: [],
    showOpts: false,
    cancelLines: [],
    defSvBonus: 0, defCritNeed: 6, extraCoverSaves: 0,
    pierceReduction: 0, extraPiercing: 0, extraDevastating: 0, defFreeReroll: 0,
    extraLethal: 6, ignoreSaturate: false
  };

  if (mode === 'melee' && firstTarget) loadDefMeleeProfiles(firstTarget);

  document.getElementById('cb-subtitle').textContent = mode === 'ranged' ? 'SHOOTING RESOLVER' : 'MELEE FIGHT RESOLVER';
  document.getElementById('cb-title').textContent = `${mode === 'ranged' ? '🔫 사격' : '⚔️ 근접'} · ${attacker.name}`;
  document.getElementById('modal-combat').classList.remove('hidden');
  renderCombat();
}

function loadDefMeleeProfiles(target) {
  const mws = getOpWeapons(target).filter(w => w.type === 'melee');
  const list = [];
  mws.forEach(w => (w.profiles || []).forEach(p => list.push(clone(p))));
  if (!list.length) list.push({ name:'맨손 반격', atk:3, hit:'4+', dmg:'2/3', wr:'-' });
  combat.defProfiles = list;
  combat.defProfIdx = 0;
}

function requestCloseCombatModal() {
  if (!combat) { closeCombatModal(); return; }
  const fc = combat.fromControl;
  const aid = combat.attackerId;
  const at = combat.atkTeam;
  if (!combat.apCommitted) {
    closeCombatModal();
    if (fc) openOpControlModal(aid, at, 'attack', true);
    toast('↩️ 공격 취소 (AP · 1회용 소모 없음)');
    return;
  }
  openChoiceModal(
    '⚠️ 전투가 진행 중입니다',
    '이미 공격 주사위를 굴려 AP가 소모되었습니다.\n피해를 적용하지 않고 전투 창을 닫을까요?',
    [
      { label: '🎲 전투 계속하기', cls: 'btn-cyan', onClick: () => {} },
      {
        label: '✕ 피해 미적용 후 닫기',
        cls: 'btn-ghost-red',
        onClick: () => {
          closeCombatModal();
          if (fc) openOpControlModal(aid, at, 'attack', true);
        }
      }
    ]
  );
}

function closeCombatModal() {
  const mf = document.getElementById('modal-melee-focus');
  if (mf) mf.classList.add('hidden');
  document.getElementById('modal-combat').classList.add('hidden');
  const foot = document.getElementById('cb-foot');
  if (foot) { foot.innerHTML = ''; foot.classList.add('hidden'); }
  combat = null;
}

function manualCheckCombatAbilities(phase) {
  if (!combat) return;
  const isAtk = phase === 'attack';
  const tKey = isAtk ? combat.atkTeam : combat.defTeam;
  const op = getOp(isAtk ? combat.attackerId : combat.targetId, tKey);
  const target = getOp(isAtk ? combat.targetId : combat.attackerId, isAtk ? combat.defTeam : combat.atkTeam);
  const items = collectMatchingAbilities(tKey, op, phase, combat.mode, { target });
  if (!items.length) { toast('현재 조건에 해당하는 공격/방어 특성이 없습니다.'); return; }
  openAbilityConfirmQueue(items, { team: state.teams[tKey], teamKey: tKey, op, target }, () => renderCombat());
}

function setCombatVantageLevel(lvl) {
  if (!combat) return;
  combat.vantageLevel = lvl;
  combat.vantage = lvl >= 2;
  if (combat.atkDice.length > 0 && combat.defRolled) calcShootingDamage();
  renderCombat();
}

function setCombatCoverType(ctype) {
  if (!combat) return;
  combat.coverType = ctype;
  if (!combat.cover) combat.cover = true;
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
}

function setVantageCoverChoice(choice) {
  if (!combat) return;
  combat.vantageCoverChoice = choice;
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
}

function toggleCombatTargetOrder() {
  if (!combat || !combat.targetId) return;
  const t = getOp(combat.targetId, combat.defTeam);
  if (!t || t.currentWounds <= 0) return;
  t.order = t.order === 'engage' ? 'conceal' : 'engage';
  saveState();
  renderTracker();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast(`타겟 [${t.name}] 오더 → ${t.order === 'engage' ? '⚔️ 교전' : '🛡️ 은신'}`);
}

function buildWeaponAuditHtml(audits) {
  if (!audits || !audits.length) return '';
  const catLabel = { auto: '자동', cond: '조건', manual: '수동' };
  const catCls = { auto: 'wr-cat-auto', cond: 'wr-cat-cond', manual: 'wr-cat-manual' };
  return `
    <div class="wr-audit-box">
      <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;margin-bottom:4px;">⚡ 무기 특성 적용 내역 (${audits.length})</div>
      ${audits.map(a => `
        <div class="wr-audit-row">
          <div class="flex items-center gap-1" style="min-width:0;">
            <span class="wr-cat-tag ${catCls[a.cat]}">${catLabel[a.cat]}</span>
            <b style="color:#fff;" class="truncate">${esc(a.token)}</b>
          </div>
          <span style="font-size:10.5px;color:${a.applied?'#6ee7b7':(a.cat==='manual'?'var(--muted)':'#fde68a')};text-align:right;flex-shrink:0;">${a.applied ? '✓ ' : ''}${esc(a.statusText)}</span>
        </div>
      `).join('')}
    </div>`;
}

function buildCombatChecklistHtml(attacker, target, prof, wr, vFx, audits, atkInjured, defInjured, effObscured, saturateActive) {
  const isRanged = combat.mode === 'ranged';
  const atkOrderBlocked = isRanged && attacker.order === 'conceal' && !wr.silent;
  const seekIgnoresCover = wr.seek || wr.indirect || (wr.seekLight && combat.coverType === 'light');
  const targetConcealBlocked = isRanged && target && target.order === 'conceal' && combat.cover && !seekIgnoresCover && !vFx.overridesConcealLight;
  const hasBlocker = atkOrderBlocked || targetConcealBlocked;

  const rangeState = isRanged
    ? (wr.range > 0 ? { cls: 'warn', txt: `${wr.range}" 이내 확인` } : { cls: 'ok', txt: '무제한' })
    : { cls: 'warn', txt: '통제 범위 1" 이내' };

  const validTargetState = !target
    ? { cls: 'block', txt: '타겟 없음' }
    : (isRanged
      ? (targetConcealBlocked
        ? { cls: 'block', txt: `🚫 은신+${combat.coverType==='heavy'?'중엄폐':'경엄폐'} 차단 (2"내 예외)` }
        : (target.order === 'conceal' && combat.cover
          ? { cls: 'ok', txt: `✅ 조준 가능 (${vFx.overridesConcealLight ? '고지대 경엄폐' : 'Seek'})` }
          : { cls: 'ok', txt: '✅ 시야(LOS)·1" 밖 확인' }))
      : { cls: 'ok', txt: '✅ 시야(LOS)·1" 이내' });

  const orderState = atkOrderBlocked
    ? { cls: 'block', txt: `🚫 공:은신(비소음) / 방:${target?(target.order==='engage'?'교전':'은신'):'-'}` }
    : { cls: 'ok', txt: `공:${attacker.order==='engage'?'교전':'은신(Silent)'} / 방:${target?(target.order==='engage'?'교전':'은신'):'-'}` };

  const coverState = !isRanged
    ? { cls: 'ok', txt: '근접전 미적용' }
    : (!combat.cover
      ? { cls: 'ok', txt: '없음 (개활지)' }
      : (saturateActive
        ? { cls: 'warn', txt: 'Saturate로 무효화' }
        : (vFx.enhancedCover
          ? { cls: 'warn', txt: `경엄폐 강화(${combat.vantageCoverChoice==='1crit'?'치명1':'일반2'})` }
          : { cls: 'ok', txt: `${combat.coverType==='heavy'?'중엄폐':'경엄폐'} (자동 +${1+(combat.extraCoverSaves||0)})` })));

  const obsState = !isRanged
    ? { cls: 'ok', txt: '근접전 미적용' }
    : (effObscured ? { cls: 'warn', txt: '적용 (치명강등·일반-1)' } : { cls: 'ok', txt: '없음' });

  const injState = (atkInjured || defInjured)
    ? { cls: 'warn', txt: `${atkInjured?'공:부상(명중+1)':'공:정상'} / ${defInjured?'방:부상':'방:정상'}` }
    : { cls: 'ok', txt: '양쪽 정상' };

  const autoCnt = audits.filter(a => a.cat === 'auto').length;
  const condCnt = audits.filter(a => a.cat === 'cond').length;
  const manCnt = audits.filter(a => a.cat === 'manual').length;
  const wrSummary = audits.length ? `자동 ${autoCnt} · 조건 ${condCnt} · 수동 ${manCnt}` : '특수 규칙 없음';

  const isChkOpen = (combat.showChecklist === null) ? hasBlocker : !!combat.showChecklist;
  return `
  <div class="cb-checklist ${hasBlocker ? 'has-blocker' : ''}">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-1" style="min-width:0;">
        <span style="font-size:11.5px;font-weight:900;color:${hasBlocker?'#fca5a5':'var(--cyan)'};">${hasBlocker ? '🚫 공격 불가 조건 감지! (체크 확인)' : '📋 공격 전 체크 · 이상 없음'}</span>
      </div>
      <button type="button" class="btn btn-xs shrink-0" style="min-height:26px;padding:2px 8px;" onclick="combat.showChecklist=${!isChkOpen};renderCombat();">${isChkOpen ? '▲ 접기' : '▼ 상세 7항목'}</button>
    </div>
    ${isChkOpen ? `
      <div class="cb-check-grid">
        <div class="cb-check-item ${rangeState.cls}"><span style="color:var(--muted);">1. 사거리</span><b style="color:#fff;">${rangeState.txt}</b></div>
        <div class="cb-check-item ${validTargetState.cls}"><span style="color:var(--muted);">2. 유효 타겟</span><b style="color:#fff;">${validTargetState.txt}</b></div>
        <div class="cb-check-item ${orderState.cls}"><span style="color:var(--muted);">3. 오더</span><b style="color:#fff;">${orderState.txt}</b></div>
        <div class="cb-check-item ${coverState.cls}"><span style="color:var(--muted);">4. 엄폐</span><b style="color:#fff;">${coverState.txt}</b></div>
        <div class="cb-check-item ${obsState.cls}"><span style="color:var(--muted);">5. 시야 방해</span><b style="color:#fff;">${obsState.txt}</b></div>
        <div class="cb-check-item ${injState.cls}"><span style="color:var(--muted);">6. 부상</span><b style="color:#fff;">${injState.txt}</b></div>
      </div>
      <div class="cb-check-item ok mt-1">
        <span style="color:var(--muted);">7. 무기 특성</span>
        <b style="color:#fde68a;">${wrSummary}</b>
      </div>
      ${vFx.active ? `<div style="font-size:11px;color:#a5f3fc;font-weight:800;margin-top:6px;">⬆️ ${esc(vFx.summary)}</div>` : ''}
    ` : ''}
  </div>`;
}

function renderCombat() {
  if (!combat) return;
  const body = document.getElementById('cb-body');
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  const prof = combat.profiles[combat.selProfIdx] || combat.profiles[0];
  const wr = parseWeaponRules(prof.wr);
  const isNpoDef = (combat.defTeam === 'enemy' && state.npoMode);
  const atkFaction = state.teams[combat.atkTeam].factionId;
  const defFaction = state.teams[combat.defTeam].factionId;

  const atkInjured = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj);
  const defInjured = !!(target && target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj));
  const baseHit = parseHitVal(prof.hit);
  let effHit = baseHit + (atkInjured ? 1 : 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  effHit = Math.max(2, Math.min(6, effHit));

  const vFx = getVantageEffects(target, wr);
  const accInfo = getTotalAccurateInfo(target, prof, wr);
  const effObscured = combat.mode === 'ranged' && (combat.obscured || combat.midnightClad);
  const rollAtkCount = Math.max(0, prof.atk - accInfo.total);
  const saturateActive = combat.mode === 'ranged' && wr.saturate && !combat.ignoreSaturate;
  const audits = auditWeaponRules(prof, wr, attacker, target, vFx);

  const aliveTargets = state.teams[combat.defTeam].operatives.filter(o => o.currentWounds > 0);
  let html = '';

  // 1) 공격 전 7항목 체크리스트
  html += buildCombatChecklistHtml(attacker, target, prof, wr, vFx, audits, atkInjured, defInjured, effObscured, saturateActive);

  if (attacker.isRedTerror || (target && target.isRedTerror)) {
    const rtRef = attacker.isRedTerror ? attacker : target;
    html += `
    <div class="cond-check-box danger">
      <div class="cond-check-title" style="color:#fca5a5;">🦂 공포의 적 (Fearsome Foe) 특수 경고</div>
      <div style="font-size:11px;color:#fecaca;line-height:1.45;">
        <div>• <b>세로 6" 통제</b> · <b>3" 미만 엄폐/시야방해 무시</b></div>
        ${attacker.isRedTerror && rtRef.rtMode === 'lurk' ? `<div style="color:var(--orange);font-weight:800;">• ⚠️ 현재 LURK 모드입니다! 선공 사격/근접 불가</div>` : ''}
      </div>
    </div>`;
  }

  const buildCombatFactionQuickHtml = () => {
    const aTeam = state.teams[combat.atkTeam];
    const dTeam = state.teams[combat.defTeam];
    const rows = [];
    if (atkFaction === 'deathwatch') {
      const siaList = ['Lethal 5+', 'Piercing Crits 1', 'Rending', 'Severe', 'Devastating 1', 'Blast 1"'];
      rows.push(`<div class="flex items-center gap-1" style="overflow-x:auto;"><span class="badge badge-cyan">🎯 SIA</span>${siaList.map(s => `<button type="button" class="status-chip ${aTeam.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(s)}','${combat.atkTeam}');renderCombat();">${esc(s)}</button>`).join('')}</div>`);
    } else if (atkFaction === 'death_korps') {
      const cmds = ['조준 (Take Aim)', '돌격 (Fix Bayonets)', '엄폐 (Take Cover)'];
      rows.push(`<div class="flex items-center gap-1" style="overflow-x:auto;"><span class="badge badge-emerald">📢 명령</span>${cmds.map(s => `<button type="button" class="status-chip ${aTeam.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(s)}','${combat.atkTeam}');renderCombat();">${esc(s)}</button>`).join('')}</div>`);
    } else if (atkFaction === 'angels_of_death') {
      const tacs = ['명사수 (Sharpshooter)', '강인함 (Hardy)', '결투가 (Dueller)'];
      rows.push(`<div class="flex items-center gap-1" style="overflow-x:auto;"><span class="badge badge-orange">⚔️ 전술</span>${tacs.map(s => `<button type="button" class="status-chip ${aTeam.ruleOption===s?'on-cyan':''}" onclick="setFactionRuleOption('${jsStr(s)}','${combat.atkTeam}');renderCombat();">${esc(s)}</button>`).join('')}</div>`);
    } else if (atkFaction === 'kasrkin') {
      const sks = ["Light 'Em Up (Severe)", 'For Cadia! (근접+1)', 'Ice In Your Veins (피해-1)'];
      rows.push(`<div class="flex items-center gap-1" style="overflow-x:auto;"><span class="badge badge-emerald">🎖️ 숙련</span>${sks.map(s => `<button type="button" class="status-chip ${aTeam.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(s)}','${combat.atkTeam}');renderCombat();">${esc(s)}</button>`).join('')}</div>`);
    }
    if (defFaction === 'death_korps' && atkFaction !== 'death_korps') {
      rows.push(`<div class="flex items-center gap-1"><span class="badge badge-emerald">🛡️ 방어 명령</span><button type="button" class="status-chip ${dTeam.ruleOption==='엄폐 (Take Cover)'?'on-cyan':''}" onclick="setFactionRuleOption('엄폐 (Take Cover)','${combat.defTeam}');renderCombat();">엄폐 (Take Cover)</button></div>`);
    } else if (defFaction === 'angels_of_death' && atkFaction !== 'angels_of_death') {
      rows.push(`<div class="flex items-center gap-1"><span class="badge badge-orange">🛡️ 방어 전술</span><button type="button" class="status-chip ${dTeam.ruleOption==='강인함 (Hardy)'?'on-cyan':''}" onclick="setFactionRuleOption('강인함 (Hardy)','${combat.defTeam}');renderCombat();">강인함 (Hardy)</button></div>`);
    }
    return rows.length ? `<div style="border-top:1px solid var(--border);padding-top:6px;" class="space-y-1">${rows.join('')}</div>` : '';
  };

  // 2) 무기 · 타겟 · 고지대(높이/오더/엄폐종류) · 전술 조건 카드
  html += `
  <div class="card space-y-2" style="padding:10px;">
    ${combat.aoeShotCount > 0 ? `<div class="badge badge-orange w-full" style="justify-content:center;padding:5px;">💥 광역(Blast/Torrent) 연속 사격 중 · ${combat.aoeShotCount + 1}번째 타겟 (추가 AP·1회용 차감 없음)</div>` : ''}
    <div class="space-y-2">
      <div>
        <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">공격 무기</div>
        <select onchange="onCombatProfileChange(parseInt(this.value,10))" ${combat.aoeShotCount>0?'disabled':''} style="min-height:36px;font-size:12px;">
          ${combat.profiles.map((p,i) => `<option value="${i}" ${i===combat.selProfIdx?'selected':''}>${esc(p.name)} (${p.atk}A ${p.hit} ${p.dmg})</option>`).join('')}
        </select>
      </div>
      <div>
        <div class="flex items-center justify-between gap-2" style="margin-bottom:4px;">
          <span style="font-size:10px;color:var(--muted);">타겟 선택 (${isNpoDef?'🤖 NPO':'상대 모델'} ${aliveTargets.length}명)</span>
          ${target ? `<button type="button" class="badge ${target.order==='engage'?'badge-orange':'badge-cyan'}" style="cursor:pointer;" onclick="toggleCombatTargetOrder()" title="터치해 선택 타겟 오더 즉시 변경">${target.order==='engage'?'⚔️ 선택 타겟 교전 ⇄':'🛡️ 선택 타겟 은신 ⇄'}</button>` : ''}
        </div>
        ${aliveTargets.length ? `
          <div class="cb-target-chips">
            ${aliveTargets.map(o => {
              const isSel = o.id === combat.targetId;
              const isHit = combat.aoeHitTargetIds.includes(o.id);
              const isInj = o.currentWounds < (o.maxWounds / 2);
              const hasCov = !!(o.statusTags && o.statusTags.cover);
              const mDot = o.markerColor ? `<span class="model-dot" style="width:9px;height:9px;background:${o.markerColor};color:${o.markerColor};"></span>` : '';
              const mTag = o.markerTag ? `<span class="mono" style="font-size:9.5px;color:#fde68a;font-weight:900;">#${esc(o.markerTag)}</span>` : '';
              return `<button type="button" class="cb-target-chip ${isSel?'selected':''} ${isHit?'aoe-hit':''}" onclick="onCombatTargetChange('${o.id}')">
                <div class="cb-target-chip-top">
                  ${mDot}${mTag}
                  <span style="font-size:11px;flex-shrink:0;">${o.order==='engage'?'⚔️':'🛡️'}</span>
                  <span class="cb-target-chip-name">${isHit?'✓ ':''}${esc(o.name)}</span>
                </div>
                <div class="cb-target-chip-meta mono">
                  <b style="color:${isInj?'#fca5a5':'#e2e8f0'};">${o.currentWounds}/${o.maxWounds}W</b>
                  <span>SV${esc(o.sv)}</span>
                  ${hasCov?'<span style="color:var(--cyan);">·엄폐</span>':''}
                </div>
              </button>`;
            }).join('')}
          </div>
        ` : `<div class="text-center" style="font-size:11.5px;color:var(--dim);padding:8px;border:1px dashed var(--border);border-radius:9px;">생존 타겟 없음</div>`}
      </div>
    </div>
    ${buildCombatFactionQuickHtml()}
    ${prof.wr && prof.wr !== '-' ? `<div><div style="font-size:10px;color:var(--muted);">무기 특수 규칙 (터치하여 설명 확인)</div>${renderWeaponRuleChipsHtml(prof.wr)}</div>` : ''}

    ${combat.mode === 'ranged' ? `
      <!-- 고지대(Vantage) 공식 높이/엄폐 컨트롤 (공격자 기준 / 방어자 기준 명확 안내) -->
      <div style="border-top:1px solid var(--border);padding-top:7px;" class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span style="font-size:10.5px;font-weight:800;color:var(--cyan);">⬆️ 고지대 높이 차이 <span style="color:#fde68a;">(공격자 기준 · 사다리 상층)</span></span>
          <button type="button" class="btn btn-xs btn-ghost-cyan shrink-0" style="min-height:24px;padding:1px 7px;" onclick="openTerrainGuidePopup(event)">🪜 지형 안내</button>
        </div>
        <div class="terrain-guide-note">
          • <b>고지대:</b> 내가 사다리로 올라가 아래를 쏠 때만 <b>2"↑/4"↑</b> (아래→위는 <b>동일 높이</b>)<br>
          • <b>엄폐/시야:</b> <b>방어자 위치 기준</b> (바리케이드·벽 1" 뒤면 엄폐 ON · ${target?(target.order==='engage'?'교전 대상':'은신 대상'):''})
        </div>
        <div class="vantage-seg">
          <button type="button" class="${(combat.vantageLevel||0)===0?'active':''}" onclick="setCombatVantageLevel(0)">동일 높이</button>
          <button type="button" class="${combat.vantageLevel===2?'active':''}" onclick="setCombatVantageLevel(2)">⬆️ 2" 이상</button>
          <button type="button" class="${combat.vantageLevel===4?'active':''}" onclick="setCombatVantageLevel(4)">⬆️⬆️ 4" 이상</button>
        </div>

        <div style="font-size:10px;font-weight:800;color:var(--muted);">🛡️ 방어자 엄폐 · 시야 (바리케이드 / 지형 기준)</div>
        <div class="tactical-chips">
          <button type="button" class="t-chip ${combat.cover?'active-cyan':''}" onclick="toggleCombatOpt('cover')">🛡️ 엄폐 ${combat.cover?(combat.coverType==='heavy'?'(중)':'(경)'):'OFF'}</button>
          ${combat.cover ? `
            <button type="button" class="t-chip ${combat.coverType==='light'?'active-cyan':''}" onclick="setCombatCoverType('light')">경엄폐(바리케이드)</button>
            <button type="button" class="t-chip ${combat.coverType==='heavy'?'active-orange':''}" onclick="setCombatCoverType('heavy')">중엄폐(벽/기둥)</button>
          ` : ''}
          <button type="button" class="t-chip ${combat.obscured?'active-orange':''}" onclick="toggleCombatOpt('obscured')">🌫️ 시야 방해</button>
          <button type="button" class="t-chip ${combat.showOpts?'active-purple':''}" onclick="combat.showOpts=!combat.showOpts;renderCombat();">${combat.showOpts?'▲ 추가 접기':'⚙️ 추가 조건'}</button>
        </div>

        ${vFx.enhancedCover ? `
          <div class="flex items-center justify-between gap-2" style="background:rgba(6,182,212,0.12);border:1px solid rgba(6,182,212,0.5);border-radius:9px;padding:6px 9px;">
            <span style="font-size:10.5px;font-weight:800;color:#a5f3fc;">🛡️ 고지대 강화 엄폐 선택:</span>
            <div class="flex gap-1">
              <button type="button" class="btn btn-xs ${combat.vantageCoverChoice!=='1crit'?'btn-cyan':''}" style="min-height:26px;" onclick="setVantageCoverChoice('2norm')">일반 2개</button>
              <button type="button" class="btn btn-xs ${combat.vantageCoverChoice==='1crit'?'btn-orange':''}" style="min-height:26px;" onclick="setVantageCoverChoice('1crit')">치명 1개</button>
            </div>
          </div>` : ''}

        ${combat.showOpts ? `
          <div class="tactical-chips">
            <button type="button" class="t-chip ${combat.midnightClad?'active-purple':''} ${defFaction==='nemesis_claw'?'faction-ring':''}" onclick="toggleCombatOpt('midnightClad')">🌑 8" 초과·어둠의 장막</button>
            <button type="button" class="t-chip ${combat.closeRange?'active-orange':''}" onclick="toggleCombatOpt('closeRange')">🎯 6" 이내 (근거리)</button>
            ${combat.closeRange ? `<button type="button" class="t-chip ${combat.accurate1?'active-cyan':''}" onclick="toggleCombatOpt('accurate1')">✓ 추가 Accurate 1</button>` : ''}
            ${wr.toxic ? `<button type="button" class="t-chip ${combat.toxicBonus?'active-purple':''}" onclick="toggleCombatOpt('toxicBonus')">🧪 Toxic* (+1/+1 DMG)</button>` : ''}
            ${wr.antiPsyker ? `<button type="button" class="t-chip ${combat.antiPsykerTarget?'active-purple':''}" onclick="toggleCombatOpt('antiPsykerTarget')">✨ 대상 PSYKER</button>` : ''}
          </div>` : ''}
      </div>
    ` : `
      <div style="border-top:1px solid var(--border);padding-top:7px;" class="tactical-chips">
        <button type="button" class="t-chip ${combat.combatSupport?'active-cyan':''}" onclick="toggleCombatOpt('combatSupport')">🤝 아군 지원 (명중+1)</button>
        <button type="button" class="t-chip ${combat.fearAura?'active-purple':''}" onclick="toggleCombatOpt('fearAura')">💀 6" 공포 오라</button>
        <button type="button" class="t-chip ${combat.shockBrutal?'active-orange':''}" onclick="toggleCombatOpt('shockBrutal')">⚡ Shock/Brutal</button>
        ${wr.toxic ? `<button type="button" class="t-chip ${combat.toxicBonus?'active-purple':''}" onclick="toggleCombatOpt('toxicBonus')">🧪 Toxic* (+1/+1 DMG)</button>` : ''}
        ${wr.antiPsyker ? `<button type="button" class="t-chip ${combat.antiPsykerTarget?'active-purple':''}" onclick="toggleCombatOpt('antiPsykerTarget')">✨ 대상 PSYKER</button>` : ''}
      </div>
    `}
  </div>`;

  // 3) 공격 & 방어 주사위 분할 패널
  const accTagTxt = accInfo.total > 0 ? ` + 자동${accInfo.total}` : '';
  html += `<div class="cb-dice-split">
  <div class="card" style="padding:12px;">
    <div class="flex items-center justify-between gap-1 mb-2">
      <span style="font-weight:800;font-size:13px;">1. 공격 굴림 (${rollAtkCount}D6${accTagTxt} · ${effHit}+)</span>
      <div class="flex gap-1">
        <button class="btn btn-xs btn-ghost-orange" onclick="manualCheckCombatAbilities('attack')">⚡ 공격 특성</button>
        ${combat.atkDice.length ? `<button class="btn btn-xs" onclick="rollCombatAttack()" title="공격 주사위 새로 굴리기">↻ 재굴림</button>` : ''}
      </div>
    </div>
    ${combat.atkDice.length ? `
      <div class="dice-row">
        ${combat.atkDice.map((d, i) => `
          <div class="die ${d.auto?'die-auto':('die-'+d.res)} ${d.rerolled?'die-rerolled':''} die-anim" style="${d.discarded?'opacity:0.32;text-decoration:line-through;':''}" onclick="${d.auto?'':`rerollAttackDie(${i})`}">
            <span>${d.auto?'✓':d.val}</span>
            <span class="die-tag">${d.discarded?'제거':(d.auto?'AUTO':(d.autoKeywordPromoted==='punishing'?'PUNISH':(d.res==='crit'?'CRIT':(d.res==='hit'?'HIT':'MISS'))))}</span>
          </div>
        `).join('')}
      </div>
      <div class="text-center" style="font-size:11px;color:var(--muted);">주사위 탭: 개별 리롤 · 무료 특성 리롤은 아래 버튼 사용</div>
      <div class="flex justify-center gap-2 mt-2" style="flex-wrap:wrap;">
        ${wr.balanced ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.balancedUsed?'disabled':''} onclick="rerollBalanced()">↻ Balanced ${combat.balancedUsed?'(사용됨)':'(무료 1개)'}</button>` : ''}
        ${wr.ceaseless ? `<button class="btn btn-xs btn-ghost-cyan" ${combat.ceaselessUsed?'disabled':''} onclick="rerollCeaseless()">↻ Ceaseless ${combat.ceaselessUsed?'(사용됨)':'(실패 눈 일괄)'}</button>` : ''}
        ${wr.relentless ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.relentlessUsed?'disabled':''} onclick="rerollRelentless()">↻ Relentless ${combat.relentlessUsed?'(사용됨)':'(실패 전부)'}</button>` : ''}
        <button class="btn btn-xs btn-ghost-orange" onclick="cpRerollAttack()">↻ 지휘 리롤 (-1 CP)</button>
      </div>
    ` : `<div class="text-center" style="font-size:12px;color:var(--dim);padding:10px;">무기·타겟 확인 후 아래 주황 버튼을 눌러 공격 주사위를 굴리세요.</div>`}
  </div>`;

  if (combat.atkDice.length > 0 && target) {
    const activeAtk = combat.atkDice.filter(d => !d.discarded);
    const atkCrits = activeAtk.filter(d => d.res === 'crit').length;
    const atkHits = activeAtk.filter(d => d.res === 'hit').length;
    const effDev = wr.devastating + (combat.extraDevastating || 0);
    const devDamage = effDev > 0 ? atkCrits * effDev : 0;

    if (combat.mode === 'ranged') {
      const defStats = getShootingDefenseStats(target, prof, wr);
      const { coverAutoNorm, coverAutoCrit, defCount, effSv } = defStats;
      const covLabel = (coverAutoCrit > 0 ? `치명엄폐${coverAutoCrit}` : '') + (coverAutoNorm > 0 ? `${coverAutoCrit>0?'+':''}엄폐${coverAutoNorm}` : '');

      html += `
      <div class="card" style="padding:12px;">
        <div class="flex items-center justify-between gap-1 mb-2">
          <span style="font-weight:800;font-size:13px;">2. 방어 굴림 (${defCount}D6${covLabel?` + ${covLabel}`:''} · SV ${effSv}+)</span>
          <div class="flex gap-1">
            <button class="btn btn-xs btn-ghost-cyan" onclick="manualCheckCombatAbilities('defense')">⚡ 방어 특성</button>
            ${combat.defRolled ? `<button class="btn btn-xs" onclick="triggerCombatDefense(${isNpoDef?'true':'false'})" title="방어 주사위 새로 굴리기">↻ 재굴림</button>` : ''}
          </div>
        </div>
        ${combat.defRolled ? `
          <div class="dice-row">
            ${Array.from({length:coverAutoCrit}).map(() => `<div class="die die-crit"><span>✓</span><span class="die-tag">치명엄폐</span></div>`).join('')}
            ${Array.from({length:coverAutoNorm}).map(() => `<div class="die die-auto"><span>✓</span><span class="die-tag">엄폐</span></div>`).join('')}
            ${combat.defDice.map((d, i) => `
              <div class="die die-${d.res} ${d.rerolled?'die-rerolled':''} die-anim" onclick="rerollDefenseDie(${i})">
                <span>${d.val}</span>
                <span class="die-tag">${d.res==='crit'?'CRIT':(d.res==='hit'?'SAVE':'FAIL')}</span>
              </div>
            `).join('')}
          </div>
          <div class="flex justify-center gap-2 mt-1" style="flex-wrap:wrap;">
            ${(combat.defFreeReroll || 0) > 0 ? `<button class="btn btn-xs btn-ghost-emerald tut-pulse" onclick="freeRerollDefense()">💣 폭발 방호 무료 리롤 (남음 ${combat.defFreeReroll} · 0 CP)</button>` : ''}
            ${!isNpoDef ? `<button class="btn btn-xs btn-ghost-orange" onclick="cpRerollDefense()">↻ 방어자 지휘 리롤 (-1 CP)</button>` : ''}
          </div>
          <div class="rule-alert-cyan mt-3 text-center">
            <div style="font-size:11px;color:var(--muted);">최종 관통 데미지 (모탈 운드 ${devDamage} 포함${combat.toxicBonus?' · Toxic +1/+1':''})</div>
            <div class="mono" style="font-size:24px;font-weight:900;color:var(--red);margin:4px 0;">${combat.finalDamage} DMG</div>
            ${(combat.cancelLines && combat.cancelLines.length) ? `<div class="cb-cancel-box">${combat.cancelLines.map(ln => `<div>• ${esc(ln)}</div>`).join('')}</div>` : ''}
            ${combat.npoDefNote ? `<div class="npo-reason-box mt-2 text-left" style="font-size:11px;">${combat.npoDefNote}</div>` : ''}
            ${buildWeaponAuditHtml(audits)}
          </div>
        ` : `<div class="text-center" style="font-size:12px;color:var(--dim);padding:10px;">유효 공격 성공: 치명타 ${atkCrits} / 일반 ${atkHits}${devDamage?` (모탈 ${devDamage})`:''}</div>${buildWeaponAuditHtml(audits)}`}
      </div>`;
    } else {
      html += renderMeleeClashSection(target, prof, wr, isNpoDef, audits);
    }
  }
  html += `</div>`;

  body.innerHTML = html;

  const footEl = document.getElementById('cb-foot');
  if (footEl) {
    if (!combat.atkDice.length) {
      footEl.innerHTML = `<button class="btn btn-orange w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="rollCombatAttack()">🎲 ${combat.mode==='ranged'?'사격':'근접'} 공격 주사위 굴리기${combat.fromControl && !combat.apCommitted ? (combat.isFreeOverride ? ' (무료)' : (combat.usedGuard ? ' (경계 소모)' : ' (-1 AP 차감)')) : ''}</button>`;
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'ranged' && !combat.defRolled && target) {
      const ds = getShootingDefenseStats(target, prof, wr);
      footEl.innerHTML = isNpoDef
        ? `<button class="btn btn-cyan w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="triggerCombatDefense(true)">🤖 NPO 자동 방어 굴리기 (${ds.defCount}D6 · SV ${ds.effSv}+)</button>`
        : `<button class="btn btn-emerald w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="triggerCombatDefense(false)">🛡️ 방어 주사위 굴리기 (${ds.defCount}D6 · SV ${ds.effSv}+)</button>`;
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'ranged' && combat.defRolled && target) {
      footEl.innerHTML = `<button class="btn btn-red w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="applyCombatDamage()">💥 ${esc(target.name)}에게 ${combat.finalDamage} DMG 적용 완료</button>`;
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'melee' && combat.defMeleeDice.length === 0 && target) {
      footEl.innerHTML = `<button class="btn btn-emerald w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="triggerMeleeDefense()">⚔️ 방어자 근접 반격 굴리기 (타격·패리 시작)</button>`;
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'melee' && combat.defMeleeDice.length > 0 && target) {
      const mDone = isMeleeClashFinished();
      footEl.innerHTML = `<button class="btn btn-red w-full ${mDone?'tut-pulse':''}" style="min-height:46px;font-size:14px;" onclick="applyMeleeDamage()">⚔️ 근접 격돌 결과 적용 (타겟 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg})</button>`;
      footEl.classList.remove('hidden');
    } else {
      footEl.innerHTML = '';
      footEl.classList.add('hidden');
    }
  }

  if (combat && combat.mode === 'melee' && combat.meleePopupOpen && combat.defMeleeDice.length > 0) {
    renderMeleeFocusModal();
  }
}

function getActiveMeleeDieIndex() {
  if (!combat || combat.mode !== 'melee') return -1;
  const myDice = combat.meleeTurn === 'atk' ? combat.atkDice : combat.defMeleeDice;
  if (!Array.isArray(myDice) || !myDice.length) return -1;
  const sel = combat.meleeSelectedDieIdx;
  if (typeof sel === 'number' && sel >= 0 && sel < myDice.length && !myDice[sel].used && myDice[sel].res !== 'miss') {
    return sel;
  }
  const critIdx = myDice.findIndex(d => !d.used && d.res === 'crit');
  if (critIdx >= 0) return critIdx;
  return myDice.findIndex(d => !d.used && d.res === 'hit');
}

function selectMeleeDie(side, idx) {
  if (!combat || combat.mode !== 'melee' || combat.meleeEndedByKo) return;
  if (combat.meleeTurn !== side) return;
  const isNpoDef = (combat.defTeam === 'enemy' && state.npoMode);
  if (side === 'def' && isNpoDef) return;
  const diceArr = side === 'atk' ? combat.atkDice : combat.defMeleeDice;
  const d = diceArr && diceArr[idx];
  if (!d || d.used || d.res === 'miss') return;
  combat.meleeSelectedDieIdx = idx;
  renderCombat();
}

function isMeleeClashFinished() {
  if (!combat || combat.mode !== 'melee' || !combat.defMeleeDice.length) return false;
  if (combat.meleeEndedByKo) return true;
  const atkRem = combat.atkDice.some(d => !d.used && d.res !== 'miss');
  const defRem = combat.defMeleeDice.some(d => !d.used && d.res !== 'miss');
  return !atkRem && !defRem;
}

function getMeleeActionPreview(target, prof, dProf, wr) {
  const isAtk = combat.meleeTurn === 'atk';
  const myDice = isAtk ? combat.atkDice : combat.defMeleeDice;
  const oppDice = isAtk ? combat.defMeleeDice : combat.atkDice;
  const myProf = isAtk ? prof : dProf;
  const oppProf = isAtk ? dProf : prof;
  const myDmg = parseDmg(myProf.dmg);
  const oppDmg = parseDmg(oppProf.dmg);
  const myWr = parseWeaponRules(myProf.wr);
  const toxicAdd = (isAtk && combat.toxicBonus) ? 1 : 0;
  const bonus = (isAtk ? (combat.meleeDmgBonus || 0) : 0) + toxicAdd;

  const pickIdx = getActiveMeleeDieIndex();
  const pick = pickIdx >= 0 ? myDice[pickIdx] : null;
  if (!pick) return { strikeSub: '', parrySub: '', canParry: false, pickRes: '' };

  const pickLbl = pick.res === 'crit' ? '치명' : '일반';
  const antiPsykerAdd = (isAtk && wr.antiPsyker && combat.antiPsykerTarget) ? 1 : 0;
  const strikeAmt = (pick.res === 'crit' ? (myDmg.crit + antiPsykerAdd) : myDmg.norm) + bonus;
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const oppCurHp = isAtk
    ? Math.max(0, target.currentWounds - combat.meleeAtkDmg)
    : Math.max(0, (attacker ? attacker.currentWounds : 0) - combat.meleeDefDmg);
  const estRem = Math.max(0, oppCurHp - strikeAmt);
  const strikeSub = estRem === 0
    ? `[${pickLbl}] ${strikeAmt} DMG · 처치 즉시 종료!`
    : `[${pickLbl}] ${strikeAmt} DMG · 상대 잔여 ${estRem}W`;

  const brutalActive = !isAtk && (combat.shockBrutal || wr.brutal);
  let parrySub = '패리 대상 없음';
  let canParry = false;
  if (brutalActive && pick.res !== 'crit') {
    const hasCrit = myDice.some(d => !d.used && d.res === 'crit');
    parrySub = hasCrit ? 'Brutal: 치명 주사위를 선택하세요' : 'Brutal (치명타만 패리)';
  } else {
    const opp1 = pick.res === 'crit'
      ? (oppDice.find(d => !d.used && d.res === 'crit') || oppDice.find(d => !d.used && d.res === 'hit'))
      : oppDice.find(d => !d.used && d.res === 'hit');
    if (opp1) {
      canParry = true;
      let saved = opp1.res === 'crit' ? oppDmg.crit : oppDmg.norm;
      let cnt = 1;
      if (myWr.shield || myWr.repress) {
        const opp2 = pick.res === 'crit'
          ? (oppDice.find(d => !d.used && d !== opp1 && d.res === 'crit') || oppDice.find(d => !d.used && d !== opp1 && d.res === 'hit'))
          : oppDice.find(d => !d.used && d !== opp1 && d.res === 'hit');
        if (opp2) {
          saved += opp2.res === 'crit' ? oppDmg.crit : oppDmg.norm;
          cnt = 2;
        }
      }
      parrySub = cnt === 2 ? `[${pickLbl}] 방패 2개 상쇄 (${saved} DMG)` : `[${pickLbl}] 상대 ${opp1.res==='crit'?'치명':'일반'}(${saved} DMG) 방어`;
    } else if (pick.res === 'hit' && oppDice.some(d => !d.used && d.res === 'crit')) {
      parrySub = '치명타는 치명 주사위로만 패리';
    }
  }
  return { strikeSub, parrySub, canParry, pickRes: pick.res };
}

function renderMeleeClashSection(target, prof, wr, isNpoDef, audits = []) {
  if (!combat.defProfiles.length) loadDefMeleeProfiles(target);
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const defInj = target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj);
  const defHitNeed = Math.min(6, parseHitVal(dProf.hit) + (defInj ? 1 : 0) + (combat.fearAura ? 1 : 0));

  const finished = isMeleeClashFinished();
  const preview = (!finished && combat.defMeleeDice.length) ? getMeleeActionPreview(target, prof, dProf, wr) : null;
  const pickedIdx = !finished ? getActiveMeleeDieIndex() : -1;

  return `
  <div class="card space-y-2" style="padding:12px;">
    <div class="flex items-center justify-between gap-2">
      <span style="font-weight:800;font-size:13px;">2. 방어자 근접 반격 (${dProf.atk}D6 · ${defHitNeed}+)</span>
      <div class="flex gap-1">
        <button class="btn btn-xs btn-ghost-cyan" onclick="manualCheckCombatAbilities('defense')">⚡ 방어 특성</button>
        ${combat.defMeleeDice.length ? `<button class="btn btn-xs" onclick="triggerMeleeDefense()" title="방어 반격 주사위 새로 굴리기">↻ 재굴림</button>` : ''}
      </div>
    </div>
    <select onchange="combat.defProfIdx=parseInt(this.value,10);combat.defMeleeDice=[];renderCombat();" style="min-height:34px;font-size:11px;">
      ${combat.defProfiles.map((p,i) => `<option value="${i}" ${i===combat.defProfIdx?'selected':''}>${esc(p.name)} (${p.atk}A ${p.hit} ${p.dmg})</option>`).join('')}
    </select>

    ${combat.defMeleeDice.length ? `
      <div class="dice-row">
        ${combat.defMeleeDice.map((d, i) => {
          const canSel = !finished && combat.meleeTurn === 'def' && !isNpoDef && !d.used && d.res !== 'miss';
          const isPicked = canSel && i === pickedIdx;
          return `<div class="die die-${d.res} die-anim ${canSel?'die-melee-selectable':''} ${isPicked?'die-melee-picked':''}" style="${d.used?'opacity:0.28;':''}" onclick="${canSel?`selectMeleeDie('def',${i})`:''}">
            <span>${d.val}</span>
            <span class="die-tag">${d.used?'사용':(isPicked?'선택✓':(d.res==='crit'?'CRIT':(d.res==='hit'?'HIT':'MISS')))}</span>
          </div>`;
        }).join('')}
      </div>

      <div class="rule-alert-cyan space-y-2">
        <div class="flex items-center justify-between">
          <span style="font-size:11px;font-weight:800;">
            ${finished ? (combat.meleeEndedByKo ? '💀 처치 확정 · 격돌 즉시 종료' : '✅ 격돌 완료') : (combat.meleeTurn === 'atk' ? '🔥 공격자 차례' : (isNpoDef ? '🤖 NPO 차례' : '🛡️ 방어자 차례'))}
          </span>
          <span class="mono" style="font-size:11px;">공격자 피해:${combat.meleeDefDmg} / 타겟 피해:${combat.meleeAtkDmg}</span>
        </div>

        <div class="grid-2">
          <button class="btn btn-xs btn-orange" onclick="openMeleeFocusModal()">🔍 타격·패리 크게 보기</button>
          <button class="btn btn-xs btn-ghost-cyan" ${!(combat.meleeHistory && combat.meleeHistory.length) ? 'disabled' : ''} onclick="undoMeleeStep()">↩️ 직전 되돌리기 (${(combat.meleeHistory || []).length})</button>
        </div>

        ${!finished ? (
          combat.meleeTurn === 'def' && isNpoDef
            ? `<button class="btn btn-cyan w-full btn-sm tut-pulse" onclick="npoMeleeStep()">🤖 NPO 자동 대응 실행</button>`
            : `<div class="grid-2">
                <button class="btn btn-orange btn-sm" style="flex-direction:column;gap:1px;padding:7px 8px;" onclick="meleeAction('strike')">
                  <span>⚔️ 타격 (Strike)</span>
                  ${preview && preview.strikeSub ? `<span class="melee-preview-sub">${esc(preview.strikeSub)}</span>` : ''}
                </button>
                <button class="btn btn-cyan btn-sm" style="flex-direction:column;gap:1px;padding:7px 8px;" ${preview && !preview.canParry ? 'disabled' : ''} onclick="meleeAction('parry')">
                  <span>🛡️ 패리 (Parry)</span>
                  ${preview && preview.parrySub ? `<span class="melee-preview-sub">${esc(preview.parrySub)}</span>` : ''}
                </button>
              </div>`
        ) : ''}

        ${combat.npoLastReason ? `<div class="npo-reason-box" style="padding:7px 9px;font-size:11px;"><b>🧠 NPO 직전 행동 이유:</b> ${esc(combat.npoLastReason)}</div>` : ''}
        ${combat.meleeLog.length ? `<div style="max-height:76px;overflow-y:auto;font-size:11px;color:#cbd5e1;border-top:1px solid var(--border);padding-top:6px;">${combat.meleeLog.map(l => `<div>• ${esc(l)}</div>`).join('')}</div>` : ''}
        ${buildWeaponAuditHtml(audits)}
        <button class="btn btn-red w-full mt-2 ${finished?'tut-pulse':''}" onclick="applyMeleeDamage()">💥 누적 피해 일괄 적용 (타겟 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg})</button>
      </div>
    ` : `<div class="text-center" style="font-size:12px;color:var(--dim);padding:8px;">아래 초록 버튼을 눌러 방어자 근접 반격을 시작하세요.</div>${buildWeaponAuditHtml(audits)}`}
  </div>`;
}

function onCombatProfileChange(newIdx) {
  if (!combat) return;
  combat.selProfIdx = newIdx;
  const prof = combat.profiles[newIdx];
  const wr = parseWeaponRules(prof && prof.wr);
  const t = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  combat.toxicBonus = !!(wr.toxic && t && t.statusTags && t.statusTags.poisoned);
  combat.antiPsykerTarget = !!(wr.antiPsyker && isPsykerOp(t));
  combat.shockBrutal = !!(wr.shock || wr.brutal);
  combat.step = 1; combat.atkDice = []; combat.defDice = []; combat.defRolled = false; combat.defMeleeDice = [];
  renderCombat();
}

function onCombatTargetChange(newId) {
  if (!combat || combat.targetId === newId) return;
  combat.targetId = newId;
  const t = getOp(newId, combat.defTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof && prof.wr);
  if (t && t.statusTags) combat.cover = !!t.statusTags.cover;
  combat.toxicBonus = !!(wr.toxic && t && t.statusTags && t.statusTags.poisoned);
  combat.antiPsykerTarget = !!(wr.antiPsyker && isPsykerOp(t));
  if (combat.mode === 'melee' && t) loadDefMeleeProfiles(t);
  combat.step = 1; combat.atkDice = []; combat.defDice = []; combat.defRolled = false; combat.defMeleeDice = [];
  renderCombat();
}

function toggleCombatOpt(key) {
  combat[key] = !combat[key];
  if (combat.atkDice.length > 0) {
    if (combat.mode === 'ranged') {
      applyObscuredModifier();
      if (combat.defRolled) calcShootingDamage();
    }
  }
  renderCombat();
}

function applyAutoAttackPromotions(wr) {
  if (!combat || !Array.isArray(combat.atkDice)) return;
  // Clear prior auto-keyword promotions (keep ability promotedRes intact)
  combat.atkDice.forEach(d => {
    if (d.autoKeywordPromoted) {
      if (d.autoKeywordPromoted === 'punishing' && !d.promotedRes) d.res = 'miss';
      else if (!d.promotedRes) d.res = 'hit';
      d.autoKeywordPromoted = '';
    }
  });
  const active = combat.atkDice.filter(d => !d.discarded);
  const crits = active.filter(d => d.res === 'crit').length;
  const firstHit = active.find(d => d.res === 'hit');
  const firstMiss = active.find(d => !d.auto && d.res === 'miss');
  if (wr.rending && crits >= 1 && firstHit) {
    firstHit.res = 'crit';
    firstHit.autoKeywordPromoted = 'rending';
  } else if (wr.severe && crits === 0 && firstHit) {
    firstHit.res = 'crit';
    firstHit.autoKeywordPromoted = 'severe';
  }
  // Punishing: 치명타 1개 이상 시 실패 주사위 1개를 일반 성공(HIT)으로 자동 전환!
  if (wr.punishing && crits >= 1 && firstMiss) {
    firstMiss.res = 'hit';
    firstMiss.autoKeywordPromoted = 'punishing';
  }
}

function applyObscuredModifier() {
  const effObscured = combat.mode === 'ranged' && (combat.obscured || combat.midnightClad);
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const atkInj = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj);
  let effHit = parseHitVal(prof.hit) + (atkInj ? 1 : 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  effHit = Math.max(2, Math.min(6, effHit));
  const psykerLethal = (wr.antiPsyker && combat.antiPsykerTarget) ? 5 : 6;
  const effLethal = Math.min(wr.lethal, combat.extraLethal || 6, psykerLethal);

  combat.atkDice.forEach(d => {
    d.discarded = false;
    d.autoKeywordPromoted = '';
    if (!d.auto) {
      if (d.promotedRes) {
        d.res = d.promotedRes;
      } else {
        d.res = classifyDie(d.val, effHit, effLethal);
      }
      if (effObscured && d.res === 'crit') d.res = 'hit';
    }
  });
  if (!effObscured) {
    applyAutoAttackPromotions(wr);
  } else {
    const hitDie = combat.atkDice.find(d => d.res === 'hit' && !d.discarded);
    if (hitDie) hitDie.discarded = true;
  }
}

function rollCombatAttack() {
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);

  // 후차감 확정: 실제로 공격 주사위를 굴리는 순간 AP · Limited · Guard · Heavy 상태 차감!
  if (!combat.apCommitted && attacker) {
    ensureOpStatusFields(attacker);
    const lim = getWeaponRemUses(attacker, prof);
    if (lim && lim.rem <= 0) {
      toastWarn(`⚠️ '${prof.name}'은(는) 사용 횟수를 모두 소진했습니다!`);
      return;
    }
    pushUndo(`${attacker.name} ${combat.mode === 'ranged' ? '사격' : '근접'}`);
    if (lim) {
      attacker.limitedUsed[prof.name] = (attacker.limitedUsed[prof.name] || 0) + 1;
    }
    if (combat.fromControl) {
      const rem = getRemAp(attacker);
      let spentCost = 0;
      if (combat.usedGuard) {
        attacker.statusTags.guard = false;
        addBattleLog(`👁️ [${attacker.name}] 경계(Guard) 인터럽트 공격 발동`);
        toast('👁️ 경계(Guard) 인터럽트 공격 발동! 경계 해제됨');
      } else if (!combat.isFreeOverride && rem >= 1) {
        attacker.remAp = rem - 1;
        spentCost = 1;
      }
      if (!combat.guardInterruptOutOfTurn) {
        const actName = combat.mode === 'ranged' ? '사격' : '근접';
        if (!Array.isArray(attacker.actionsUsed)) attacker.actionsUsed = [];
        attacker.actionsUsed.push(actName);
        if (!Array.isArray(attacker.apHistory)) attacker.apHistory = [];
        attacker.apHistory.push({ tp: state.tp, label: `${actName}(${prof.name.split(' ')[0]})`, cost: spentCost, remAfter: attacker.remAp });
        if (combat.mode === 'ranged') {
          if (wr.heavyType) attacker.heavyShotType = wr.heavyType;
          if (!Array.isArray(attacker.shotBoltLog)) attacker.shotBoltLog = [];
          attacker.shotBoltLog.push(isBoltWeaponName(prof.name));
          attacker.lastShotWasBolt = attacker.shotBoltLog.some(Boolean);
        }
        state.inProgressOp = { teamKey: combat.atkTeam, opId: attacker.id };
      }
    }
    combat.apCommitted = true;
    saveState();
    renderTracker();
  }

  const atkInj = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj);
  let effHit = parseHitVal(prof.hit) + (atkInj ? 1 : 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  effHit = Math.max(2, Math.min(6, effHit));

  const accInfo = getTotalAccurateInfo(target, prof, wr);
  const rollCount = Math.max(0, prof.atk - accInfo.total);

  combat.atkDice = [];
  for (let a = 0; a < accInfo.total; a++) {
    combat.atkDice.push({ val:6, res:'hit', rerolled:false, used:false, auto:true, discarded:false });
  }
  const rollLethal = Math.min(wr.lethal, (wr.antiPsyker && combat.antiPsykerTarget) ? 5 : 6);
  for (let i = 0; i < rollCount; i++) {
    const v = rollD6();
    combat.atkDice.push({ val:v, res:classifyDie(v, effHit, rollLethal), rerolled:false, used:false, auto:false, discarded:false });
  }
  combat.showChecklist = false;
  combat.balancedUsed = false; combat.ceaselessUsed = false; combat.relentlessUsed = false;
  combat.defRolled = false; combat.defDice = []; combat.defMeleeDice = [];
  combat.meleeAtkDmg = 0; combat.meleeDefDmg = 0; combat.meleeAtkNormHits = 0; combat.meleeAtkCritHits = 0;
  combat.meleeDmgBonus = 0; combat.meleeLog = []; combat.meleeHistory = []; combat.meleePopupOpen = false; combat.meleeEndedByKo = false; combat.meleeSelectedDieIdx = null; combat.meleeTurn = 'atk'; combat.meleeFirstTurn = 'atk';
  combat.shockApplied = false;
  combat.defSvBonus = 0; combat.defCritNeed = 6; combat.extraCoverSaves = 0;
  combat.pierceReduction = 0; combat.extraPiercing = 0; combat.extraDevastating = 0; combat.defFreeReroll = 0;
  combat.extraLethal = 6; combat.ignoreSaturate = false;

  applyObscuredModifier();
  renderCombat();

  const atkItems = collectMatchingAbilities(combat.atkTeam, attacker, 'attack', combat.mode, { target });
  if (atkItems.length) {
    openAbilityConfirmQueue(atkItems, { team: state.teams[combat.atkTeam], teamKey: combat.atkTeam, op: attacker, target }, () => {
      if (combat) {
        if (combat.mode === 'ranged') applyObscuredModifier();
        renderCombat();
      }
    });
  }
}

function rerollAttackDie(idx, silentRender = false) {
  if (!combat || (combat.atkDice[idx] && combat.atkDice[idx].auto)) return;
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const atkInj = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj);
  let effHit = parseHitVal(prof.hit) + (atkInj ? 1 : 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  effHit = Math.max(2, Math.min(6, effHit));
  const psykerLethal = (wr.antiPsyker && combat.antiPsykerTarget) ? 5 : 6;
  const effLethal = Math.min(wr.lethal, combat.extraLethal || 6, psykerLethal);

  const v = rollD6();
  combat.atkDice[idx] = { val:v, res:classifyDie(v, effHit, effLethal), rerolled:true, used:false, auto:false, discarded:false };
  if (!silentRender) {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
    renderCombat();
  }
}

function rerollBalanced() {
  if (!combat || combat.balancedUsed) return;
  const idx = combat.atkDice.findIndex(d => !d.auto && !d.rerolled && d.res === 'miss');
  if (idx < 0) { toast('리롤할 실패 주사위가 없습니다.'); return; }
  combat.balancedUsed = true;
  rerollAttackDie(idx);
  toast('↻ Balanced 무료 리롤 (1개) 적용!');
}

function rerollCeaseless() {
  if (!combat || combat.ceaselessUsed) return;
  // KT24 Ceaseless: 실패 주사위 중 한 가지 눈(1 우선, 없으면 가장 많이 나온 실패 눈) 전부 무료 리롤
  const missed = combat.atkDice.map((d, i) => ({ d, i })).filter(x => !x.d.auto && !x.d.rerolled && x.d.res === 'miss');
  if (!missed.length) { toast('리롤할 실패 주사위가 없습니다.'); return; }
  const counts = {};
  missed.forEach(x => { counts[x.d.val] = (counts[x.d.val] || 0) + 1; });
  let pickVal = counts[1] ? 1 : parseInt(Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a - b)[0], 10);
  let cnt = 0;
  missed.forEach(x => { if (x.d.val === pickVal) { rerollAttackDie(x.i, true); cnt++; } });
  combat.ceaselessUsed = true;
  applyObscuredModifier();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast(`↻ Ceaseless 발동! 눈 '${pickVal}' 주사위 ${cnt}개 일괄 리롤`);
}

function rerollRelentless() {
  if (!combat || combat.relentlessUsed) return;
  let cnt = 0;
  combat.atkDice.forEach((d, i) => {
    if (!d.auto && !d.rerolled && d.res === 'miss') {
      rerollAttackDie(i, true);
      cnt++;
    }
  });
  if (!cnt) { toast('리롤할 실패 주사위가 없습니다.'); return; }
  combat.relentlessUsed = true;
  applyObscuredModifier();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast(`↻ Relentless 발동! 실패 주사위 ${cnt}개 전부 리롤`);
}

function cpRerollAttack() {
  const team = state.teams[combat.atkTeam];
  if (team.cp <= 0) { toast('CP가 부족합니다.'); return; }
  const idx = combat.atkDice.findIndex(d => !d.auto && d.res === 'miss');
  if (idx < 0) { toast('리롤할 실패 주사위가 없습니다.'); return; }
  team.cp -= 1; saveState(); renderTracker(); rerollAttackDie(idx);
  toast('지휘 리롤(-1 CP) 적용!');
}

function triggerCombatDefense(isNpo) {
  if (!combat) return;
  const target = getOp(combat.targetId, combat.defTeam);
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const defItems = collectMatchingAbilities(combat.defTeam, target, 'defense', 'ranged', { attacker });
  if (defItems.length) {
    openAbilityConfirmQueue(defItems, { team: state.teams[combat.defTeam], teamKey: combat.defTeam, op: target, attacker }, () => {
      if (combat) rollCombatDefense(isNpo);
    });
  } else {
    rollCombatDefense(isNpo);
  }
}

function getShootingDefenseStats(target, prof, wr) {
  const activeAtk = combat.atkDice.filter(d => !d.discarded);
  const atkCrits = activeAtk.filter(d => d.res === 'crit').length;
  const rawPierce = wr.piercing + (wr.piercingCrits && atkCrits > 0 ? (wr.piercingCritsVal || 1) : 0) + (combat.extraPiercing || 0);
  const pierceTotal = Math.max(0, rawPierce - (combat.pierceReduction || 0));
  const saturateActive = wr.saturate && !combat.ignoreSaturate;
  const vFx = getVantageEffects(target, wr);

  // KT24 공식 순서: 1) Piercing으로 방어 주사위 풀 먼저 차감 → 2) 남은 풀에서 엄폐(Cover) 자동 확보
  const poolAfterPierce = Math.max(0, 3 - pierceTotal);
  let rawCoverNorm = 0;
  let rawCoverCrit = 0;
  if (combat.cover && !saturateActive) {
    if (vFx.enhancedCover) {
      if (combat.vantageCoverChoice === '1crit') {
        rawCoverCrit = 1;
        rawCoverNorm = combat.extraCoverSaves || 0;
      } else {
        rawCoverNorm = 2 + (combat.extraCoverSaves || 0);
      }
    } else {
      rawCoverNorm = 1 + (combat.extraCoverSaves || 0);
    }
  }
  const coverAutoCrit = Math.min(rawCoverCrit, poolAfterPierce);
  const coverAutoNorm = Math.min(rawCoverNorm, Math.max(0, poolAfterPierce - coverAutoCrit));
  const coverAuto = coverAutoCrit + coverAutoNorm;
  const defCount = Math.max(0, poolAfterPierce - coverAuto);
  const effSv = Math.max(2, parseHitVal(target.sv) - (combat.defSvBonus || 0));
  const critNeed = combat.defCritNeed || 6;
  return { pierceTotal, saturateActive, coverAuto, coverAutoNorm, coverAutoCrit, defCount, effSv, critNeed };
}

function rollCombatDefense(isNpo) {
  const target = getOp(combat.targetId, combat.defTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const { defCount, effSv, critNeed } = getShootingDefenseStats(target, prof, wr);

  combat.defDice = [];
  for (let i = 0; i < defCount; i++) {
    const v = rollD6();
    combat.defDice.push({ val:v, res:classifyDie(v, effSv, critNeed), rerolled:false });
  }
  combat.defRolled = true;
  if (isNpo) {
    const coverTxt = combat.cover ? '엄폐 자동 세이브 적용' : '엄폐 없음(개활지)';
    combat.npoDefNote = `<b>🤖 NPO 방어 자동/수동 구분:</b><br>• <b>앱 자동:</b> 방어 주사위 ${defCount}D6 굴림(SV ${effSv}+) 및 상쇄·관통 피해 계산 완료<br>• <b>테이블 수동 확인:</b> ${coverTxt} · 시야 방해(${combat.obscured ? 'ON' : 'OFF'}) 조건 확인`;
  } else {
    combat.npoDefNote = '';
  }
  calcShootingDamage();
  renderCombat();
  if (isNpo) toast('🤖 NPO 자동 방어 완료 (자동/수동 내역 표시됨)');
}

function rerollDefenseDie(idx, fromFreeBtn = false) {
  const target = getOp(combat.targetId, combat.defTeam);
  const svNeed = Math.max(2, parseHitVal(target.sv) - (combat.defSvBonus || 0));
  const critNeed = combat.defCritNeed || 6;
  const v = rollD6();
  combat.defDice[idx] = { val:v, res:classifyDie(v, svNeed, critNeed), rerolled:true };
  if (!fromFreeBtn && (combat.defFreeReroll || 0) > 0) {
    combat.defFreeReroll -= 1;
    toast(`💣 폭발 방호 무료 리롤 사용! (남음 ${combat.defFreeReroll}회)`);
  }
  calcShootingDamage();
  renderCombat();
}

function freeRerollDefense() {
  if (!combat || (combat.defFreeReroll || 0) <= 0) { toast('남은 무료 방어 리롤이 없습니다.'); return; }
  const idx = combat.defDice.findIndex(d => d.res === 'miss');
  if (idx < 0) { toast('리롤할 방어 실패 주사위가 없습니다.'); return; }
  combat.defFreeReroll -= 1;
  rerollDefenseDie(idx, true);
  toast(`💣 폭발 방호 무료 리롤 (0 CP) 적용! (남음 ${combat.defFreeReroll}회)`);
}

function cpRerollDefense() {
  const team = state.teams[combat.defTeam];
  if (team.cp <= 0) { toast('방어자 CP가 부족합니다.'); return; }
  const idx = combat.defDice.findIndex(d => d.res === 'miss');
  if (idx < 0) { toast('리롤할 방어 실패 주사위가 없습니다.'); return; }
  team.cp -= 1; saveState(); renderTracker(); rerollDefenseDie(idx);
  toast('방어자 지휘 리롤(-1 CP) 적용!');
}

function calcShootingDamage() {
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const rawDmg = parseDmg(prof.dmg);
  const toxicAdd = combat.toxicBonus ? 1 : 0;
  const antiPsykerCritAdd = (wr.antiPsyker && combat.antiPsykerTarget) ? 1 : 0;
  const dmg = { norm: rawDmg.norm + toxicAdd, crit: rawDmg.crit + toxicAdd + antiPsykerCritAdd };
  const defStats = target ? getShootingDefenseStats(target, prof, wr) : { coverAutoNorm: 0, coverAutoCrit: 0 };

  const activeAtk = combat.atkDice.filter(d => !d.discarded);
  let aCrit = activeAtk.filter(d => d.res === 'crit').length;
  let aHit = activeAtk.filter(d => d.res === 'hit').length;
  let dCrit = combat.defDice.filter(d => d.res === 'crit').length + (defStats.coverAutoCrit || 0);
  let dHit = combat.defDice.filter(d => d.res === 'hit').length + (defStats.coverAutoNorm || 0);

  const effDev = wr.devastating + (combat.extraDevastating || 0);
  const devDamage = effDev > 0 ? aCrit * effDev : 0;

  const cancelParts = [];
  const cBlock = Math.min(aCrit, dCrit);
  aCrit -= cBlock; dCrit -= cBlock;
  if (cBlock > 0) cancelParts.push(`치명방어 ${cBlock} ⇄ 치명타 ${cBlock}`);

  const cBlockNorm = Math.min(aHit, dCrit);
  aHit -= cBlockNorm; dCrit -= cBlockNorm;
  if (cBlockNorm > 0) cancelParts.push(`치명방어 ${cBlockNorm} ⇄ 일반 ${cBlockNorm}`);

  let normBlocked = 0;
  let critBlockedByTwo = 0;
  while (dHit > 0 && (aCrit > 0 || aHit > 0)) {
    if (aCrit > 0 && dHit >= 2 && dmg.crit > dmg.norm) { aCrit -= 1; dHit -= 2; critBlockedByTwo += 1; }
    else if (aHit > 0) { aHit -= 1; dHit -= 1; normBlocked += 1; }
    else if (aCrit > 0 && dHit >= 2) { aCrit -= 1; dHit -= 2; critBlockedByTwo += 1; }
    else break;
  }
  if (normBlocked > 0) cancelParts.push(`${defStats.coverAutoNorm > 0 ? '엄폐포함 ' : ''}일반방어 ${normBlocked} ⇄ 일반 ${normBlocked}`);
  if (critBlockedByTwo > 0) cancelParts.push(`일반방어 ${critBlockedByTwo * 2} ⇄ 치명타 ${critBlockedByTwo} (2:1)`);

  const lines = [];
  if (cancelParts.length) lines.push(`🛡️ 상쇄: ${cancelParts.join(' · ')}`);
  const hitParts = [];
  if (devDamage > 0) hitParts.push(`모탈 ${devDamage}`);
  if (aCrit > 0) hitParts.push(`치명 ${aCrit}개(${aCrit * dmg.crit})`);
  if (aHit > 0) hitParts.push(`일반 ${aHit}개(${aHit * dmg.norm})`);
  lines.push(hitParts.length ? `💥 관통: ${hitParts.join(' + ')}` : '🛡️ 모든 공격을 완전히 방어함 (0 DMG)');

  combat.cancelLines = lines;
  combat.finalDamage = devDamage + (aCrit * dmg.crit) + (aHit * dmg.norm);
  combat.finalDmgInfo = { normalHits: aHit, critHits: aCrit, normDmgVal: dmg.norm, critDmgVal: dmg.crit, devDamage };
}

function tryReturnToOpControl(info) {
  if (!info) return;
  const trHidden = document.getElementById('modal-trigger').classList.contains('hidden');
  const acHidden = document.getElementById('modal-ability-confirm').classList.contains('hidden');
  if (!trHidden || !acHidden) {
    pendingReturnToControl = info;
    return;
  }
  pendingReturnToControl = null;
  const op = getOp(info.opId, info.teamKey);
  if (op && op.currentWounds > 0 && (op.ready || op.counteracting) && !isTeamTurnLocked(info.teamKey)) {
    openOpControlModal(op.id, info.teamKey, getRemAp(op) > 0 ? 'move' : 'attack', true);
  }
}

function showHotOverheatPopup(atkTeam, atkId, profName, hitNeed, returnInfo) {
  const atkOp = getOp(atkId, atkTeam);
  if (!atkOp || atkOp.currentWounds <= 0) {
    if (returnInfo) tryReturnToOpControl(returnInfo);
    return;
  }
  document.getElementById('tr-title').textContent = `🔥 Hot (과열) 자해 판정 · ${atkOp.name}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">
      <b>${esc(profName)}</b>의 <b>Hot(과열)</b> 규칙 발동!<br>
      주사위 <b>1D6</b>을 굴려 명중 요구치(<b>${hitNeed}+</b>)보다 <b>낮으면</b> 무기 과열로 <b>주사위 눈 × 2 DMG</b>의 자해 피해를 입습니다.
    </div>
    <div id="hot-dice-area"></div>
    <div id="hot-btn-area" class="grid-2">
      <button class="btn" onclick="closeTriggerModal()">패스</button>
      <button class="btn btn-red" onclick="rollHotOverheat('${atkTeam}','${atkId}',${hitNeed})">🎲 Hot 1D6 굴리기</button>
    </div>`;
  pendingReturnToControl = returnInfo || null;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function applyHotSelfDamage(atkTeam, atkId, selfDmg) {
  const retInfo = pendingReturnToControl;
  pendingReturnToControl = null;
  closeTriggerModal(true);
  applyDamageWithTriggers(atkTeam, atkId, selfDmg, 0, null, () => {
    const curAtk = getOp(atkId, atkTeam);
    if (curAtk && curAtk.currentWounds <= 0) {
      if (curAtk.counteracting) finishCounteractActivation(atkTeam, atkId);
      else finishOperativeActivation(atkTeam, atkId);
      return;
    }
    if (retInfo) tryReturnToOpControl(retInfo);
  });
}

function rollHotOverheat(atkTeam, atkId, hitNeed) {
  const d = rollD6();
  const overheated = d < hitNeed;
  const selfDmg = overheated ? d * 2 : 0;
  document.getElementById('hot-dice-area').innerHTML = `
    <div class="dice-row"><div class="die ${overheated?'die-crit':'die-hit'} die-anim"><span>${d}</span><span class="die-tag">1D6</span></div></div>
    <div class="rule-alert text-center" style="font-size:13px;font-weight:800;${overheated?'border-color:var(--red);background:var(--red-bg);color:#fca5a5;':''}">
      ${overheated ? `💥 과열 폭발! (${d} < ${hitNeed}) 공격자 본인에게 ${selfDmg} DMG!` : `✅ 냉각 정상! (${d} ≥ ${hitNeed}) 과열 피해 없음`}
    </div>`;
  document.getElementById('hot-btn-area').innerHTML = overheated
    ? `<button class="btn btn-red w-full" style="grid-column:span 2;" onclick="applyHotSelfDamage('${atkTeam}','${atkId}',${selfDmg})">💥 자해 ${selfDmg} DMG 적용</button>`
    : `<button class="btn btn-emerald w-full" style="grid-column:span 2;" onclick="closeTriggerModal()">확인</button>`;
}

function prepareNextAoeTarget(savedCombat, nextTargetId) {
  combat = savedCombat;
  combat.targetId = nextTargetId;
  combat.aoeShotCount = (combat.aoeShotCount || 0) + 1;
  const t = getOp(nextTargetId, combat.defTeam);
  if (t && t.statusTags) combat.cover = !!t.statusTags.cover;
  combat.step = 1;
  combat.atkDice = [];
  combat.defDice = [];
  combat.defRolled = false;
  combat.finalDamage = 0;
  combat.finalDmgInfo = null;
  document.getElementById('modal-combat').classList.remove('hidden');
  renderCombat();
  toast(`💥 광역 연속 사격 (${combat.aoeShotCount + 1}번째 타겟: ${t ? t.name : '다음 모델'})`);
}

function finishCombatSequence(atkTeam, atkId, prof, effHit, wr, returnInfo) {
  const finishTail = () => {
    if (returnInfo) tryReturnToOpControl(returnInfo);
  };
  if (wr.hot) {
    showHotOverheatPopup(atkTeam, atkId, prof ? prof.name : '과열 무기', effHit, returnInfo);
  } else {
    finishTail();
  }
}

function applyCombatDamage() {
  const atkTeam = combat.atkTeam;
  const atkId = combat.attackerId;
  const defTeam = combat.defTeam;
  const targetId = combat.targetId;
  const dmg = combat.finalDamage;
  const dmgInfo = combat.finalDmgInfo;
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof && prof.wr);
  const atkCrits = combat.atkDice.filter(d => !d.discarded && d.res === 'crit').length;
  const wasGuardOut = !!combat.guardInterruptOutOfTurn;
  const returnInfo = (combat.fromControl && !wasGuardOut) ? { teamKey: atkTeam, opId: atkId } : null;
  const atkOp = getOp(atkId, atkTeam);
  const tgt = getOp(targetId, defTeam);

  const atkInjured = atkOp && atkOp.currentWounds < (atkOp.maxWounds / 2) && !(atkOp.triggers && atkOp.triggers.ignoreInj);
  const effHit = Math.max(2, Math.min(6, parseHitVal(prof && prof.hit) + (atkInjured ? 1 : 0)));

  if (!combat.aoeHitTargetIds.includes(targetId)) combat.aoeHitTargetIds.push(targetId);
  const canSalvoNext = !!(wr.salvo && (combat.aoeShotCount || 0) < 1);
  const savedAoeCombat = (wr.isAoe || canSalvoNext) ? clone(combat) : null;
  const splashDmg = (wr.devastatingSplash > 0 && atkCrits > 0) ? (atkCrits * wr.devastating) : 0;
  const splashRad = wr.devastatingSplash || 0;
  if (wr.detonate && state.board && Array.isArray(state.board.markers)) {
    const mine = state.board.markers.find(m => m.active && String(m.label || '').includes('지뢰'));
    if (mine) { mine.active = false; saveState(); toast(`💣 원격 지뢰 [${mine.label}] 기폭 완료 (마커 자동 소진)`); }
  }

  addBattleLog(`🔫 [${atkOp?atkOp.name:'공격자'}] ${prof?prof.name:'사격'} → ${tgt?tgt.name:'타겟'} (${dmg} DMG)`);
  closeCombatModal();

  if (tgt) {
    ensureOpStatusFields(tgt);
    if (wr.stun && atkCrits > 0) {
      tgt.statusTags.stunned = true;
      tgt.remAp = Math.min(getMaxAp(tgt), getRemAp(tgt));
      saveState();
      toast(`💫 기절(Stun) 자동 적용! ${tgt.name} 다음 활성화 끝까지 APL -1`);
    }
    if (wr.poison && dmg > 0) {
      tgt.statusTags.poisoned = true;
      saveState();
    }
    if (wr.siphonLife && dmg > 0 && dmgInfo) {
      const healEst = (dmgInfo.normalHits || 0) + Array.from({length: dmgInfo.critHits || 0}).reduce((s) => s + rollD3(), 0);
      if (healEst > 0) toast(`🩸 Siphon Life* 발동! 6" 이내 아군 리저너리 +${healEst}W 회복 가능 (턴당 1회)`);
    }
  }

  const afterSplashStep = () => {
    // Blast / Torrent / Salvo* 연속 타겟 사격 제안
    if (savedAoeCombat) {
      const remEnemies = state.teams[defTeam].operatives.filter(
        o => o.currentWounds > 0 && !savedAoeCombat.aoeHitTargetIds.includes(o.id)
      );
      if (remEnemies.length > 0) {
        const rangeLabel = wr.blast > 0 ? `Blast ${wr.blast}"` : (wr.torrent >= 0 ? `Torrent ${wr.torrent}"` : 'Salvo* 연사');
        const descMsg = wr.salvo && !wr.isAoe
          ? 'Salvo*(연사) 규칙: 2번째 다른 유효 타겟이 있다면 추가 AP 소모 없이 1회 더 사격할 수 있습니다.'
          : `주 타겟으로부터 범위(${wr.blast || wr.torrent}") 이내 및 시야가 통하는 다른 모델이 있다면 추가 AP 소모 없이 연달아 사격합니다.`;
        const choices = remEnemies.slice(0, 4).map(en => ({
          label: `💥 추가 사격: ${en.name} (${en.currentWounds}/${en.maxWounds}W)`,
          cls: 'btn-orange',
          onClick: () => prepareNextAoeTarget(savedAoeCombat, en.id)
        }));
        choices.push({
          label: `✅ 연속 사격 종료${wr.hot ? ' (→ Hot 과열 체크)' : ''}`,
          cls: 'btn-emerald',
          onClick: () => finishCombatSequence(atkTeam, atkId, prof, effHit, wr, returnInfo)
        });
        openChoiceModal(`💥 ${rangeLabel} 연속 타겟 사격`, descMsg, choices);
        return;
      }
    }
    finishCombatSequence(atkTeam, atkId, prof, effHit, wr, returnInfo);
  };

  const afterTargetApplied = () => {
    if (splashDmg > 0) {
      const others = state.teams[defTeam].operatives.filter(o => o.id !== targetId && o.currentWounds > 0);
      if (others.length > 0) {
        const sChoices = others.slice(0, 4).map(en => ({
          label: `🔥 스플래시 ${splashDmg} DMG → ${en.name} (${en.currentWounds}/${en.maxWounds}W)`,
          cls: 'btn-red',
          onClick: () => applyDamageWithTriggers(defTeam, en.id, splashDmg, 0, null, afterSplashStep)
        }));
        sChoices.push({ label: '주변 해당 모델 없음 · 계속', cls: 'btn-emerald', onClick: afterSplashStep });
        openChoiceModal(
          `🔥 ${splashRad}" Devastating ${wr.devastating} 스플래시`,
          `주 타겟으로부터 ${splashRad}" 이내 시야 내 다른 모델에게 방어 무시 모탈 운드 ${splashDmg} DMG를 적용할까요?`,
          sChoices
        );
        return;
      }
    }
    afterSplashStep();
  };

  if (dmg > 0) {
    applyDamageWithTriggers(defTeam, targetId, dmg, 0, dmgInfo, afterTargetApplied);
  } else {
    renderTracker();
    if (!(wr.stun && atkCrits > 0)) toast('🛡️ 모든 공격을 방어했습니다! (0 피해)');
    afterTargetApplied();
  }
}

function triggerMeleeDefense() {
  if (!combat) return;
  const target = getOp(combat.targetId, combat.defTeam);
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const defItems = collectMatchingAbilities(combat.defTeam, target, 'defense', 'melee', { attacker });
  if (defItems.length) {
    openAbilityConfirmQueue(defItems, { team: state.teams[combat.defTeam], teamKey: combat.defTeam, op: target, attacker }, () => {
      if (combat) rollMeleeDefense();
    });
  } else {
    rollMeleeDefense();
  }
}

function openTerrainGuidePopup(ev) {
  if (ev) ev.stopPropagation();
  document.getElementById('ri-cat').textContent = 'BEGINNER TERRAIN GUIDE // 사다리 & 바리케이드';
  document.getElementById('ri-title').textContent = '🪜 사다리 · 바리케이드 지형 세팅 안내';
  document.getElementById('ri-body').innerHTML = `
    <div class="space-y-2" style="font-size:12.5px;line-height:1.5;color:#e2e8f0;">
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:var(--cyan);">⬆️ 사다리 / 고지대 (공격자 기준)</div>
        <div>• <b>내가 사다리로 올라가 아래 적을 쏠 때:</b> 높이 차이에 맞춰 <b>2" 이상</b> 또는 <b>4" 이상</b> 선택</div>
        <div>• <b>아래에서 사다리 위 상대를 쏠 때:</b> <b>동일 높이</b>로 유지 (고지대 보너스 없음)</div>
      </div>
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:var(--orange);">🛡️ 바리케이드 / 엄폐 (방어자 기준)</div>
        <div>• <b>바리케이드 뒤에서 사격받을 때:</b> 방어자 쪽 <b>엄폐 ON → 경엄폐(바리케이드)</b> 선택 (방어 1개 자동 성공)</div>
        <div>• <b>두꺼운 벽/기둥 너머 가려질 때:</b> <b>중엄폐(벽/기둥)</b> + 양쪽 1" 초과 시 <b>시야 방해 ON</b></div>
      </div>
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:var(--emerald);">🎒 공용 장비 팁</div>
        <div>• 수류탄·연막탄·섬광탄·커스텀 장비(바리케이드/사다리)는 상단 <b>[🎯 미션·점수 → 💣 장비]</b> 탭에서 수량을 관리할 수 있습니다.</div>
      </div>
    </div>`;
  document.getElementById('modal-rule-info').classList.remove('hidden');
}

function pushMeleeUndoSnapshot() {
  if (!combat) return;
  if (!Array.isArray(combat.meleeHistory)) combat.meleeHistory = [];
  combat.meleeHistory.push({
    atkDice: clone(combat.atkDice),
    defMeleeDice: clone(combat.defMeleeDice),
    meleeTurn: combat.meleeTurn,
    meleeAtkDmg: combat.meleeAtkDmg,
    meleeDefDmg: combat.meleeDefDmg,
    meleeAtkNormHits: combat.meleeAtkNormHits,
    meleeAtkCritHits: combat.meleeAtkCritHits,
    shockApplied: !!combat.shockApplied,
    meleeEndedByKo: !!combat.meleeEndedByKo,
    meleeSelectedDieIdx: combat.meleeSelectedDieIdx,
    meleeLog: clone(combat.meleeLog || []),
    npoLastReason: combat.npoLastReason || ''
  });
  if (combat.meleeHistory.length > 20) combat.meleeHistory.shift();
}

function undoMeleeStep() {
  if (!combat || !Array.isArray(combat.meleeHistory) || !combat.meleeHistory.length) {
    toast('되돌릴 직전 근접 교환 기록이 없습니다.');
    return;
  }
  const snap = combat.meleeHistory.pop();
  combat.atkDice = snap.atkDice;
  combat.defMeleeDice = snap.defMeleeDice;
  combat.meleeTurn = snap.meleeTurn;
  combat.meleeAtkDmg = snap.meleeAtkDmg;
  combat.meleeDefDmg = snap.meleeDefDmg;
  combat.meleeAtkNormHits = snap.meleeAtkNormHits;
  combat.meleeAtkCritHits = snap.meleeAtkCritHits;
  combat.shockApplied = snap.shockApplied;
  combat.meleeEndedByKo = !!snap.meleeEndedByKo;
  combat.meleeSelectedDieIdx = (typeof snap.meleeSelectedDieIdx === 'number') ? snap.meleeSelectedDieIdx : null;
  combat.meleeLog = snap.meleeLog;
  combat.npoLastReason = snap.npoLastReason;
  renderCombat();
  toast('↩️ 직전 근접 타격/패리를 되돌렸습니다.');
}

function openMeleeFocusModal() {
  if (!combat || combat.mode !== 'melee' || !combat.defMeleeDice.length) return;
  combat.meleePopupOpen = true;
  document.getElementById('modal-melee-focus').classList.remove('hidden');
  renderMeleeFocusModal();
}

function closeMeleeFocusModal() {
  if (combat) combat.meleePopupOpen = false;
  const mf = document.getElementById('modal-melee-focus');
  if (mf) mf.classList.add('hidden');
}

function renderMeleeFocusModal() {
  if (!combat || combat.mode !== 'melee') return;
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  if (!attacker || !target) { closeMeleeFocusModal(); return; }

  const prof = combat.profiles[combat.selProfIdx] || combat.profiles[0];
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const wr = parseWeaponRules(prof.wr);
  const isNpoDef = (combat.defTeam === 'enemy' && state.npoMode);

  const atkRem = combat.atkDice.filter(d => !d.used && d.res !== 'miss');
  const defRem = combat.defMeleeDice.filter(d => !d.used && d.res !== 'miss');
  const finished = isMeleeClashFinished();
  const preview = !finished ? getMeleeActionPreview(target, prof, dProf, wr) : null;
  const pickedIdx = !finished ? getActiveMeleeDieIndex() : -1;

  const atkEstHp = Math.max(0, attacker.currentWounds - combat.meleeDefDmg);
  const defEstHp = Math.max(0, target.currentWounds - combat.meleeAtkDmg);
  const atkCritRem = atkRem.filter(d => d.res === 'crit').length;
  const atkHitRem = atkRem.filter(d => d.res === 'hit').length;
  const defCritRem = defRem.filter(d => d.res === 'crit').length;
  const defHitRem = defRem.filter(d => d.res === 'hit').length;
  const canPickBoth = !finished && (
    (combat.meleeTurn === 'atk' && atkCritRem > 0 && atkHitRem > 0) ||
    (combat.meleeTurn === 'def' && !isNpoDef && defCritRem > 0 && defHitRem > 0)
  );

  let turnCls = 'turn-done';
  let turnTitle = combat.meleeEndedByKo ? '💀 전투불능 발생 — 격돌 즉시 종료!' : '✅ 근접 격돌 완료!';
  let turnSub = combat.meleeEndedByKo
    ? '남은 상대 반격이 즉시 차단되었습니다. 아래 빨간 버튼으로 피해를 적용하세요.'
    : '아래 빨간 버튼을 눌러 누적 피해를 일괄 적용하세요.';
  if (!finished) {
    if (combat.meleeTurn === 'atk') {
      turnCls = 'turn-atk';
      turnTitle = `🔥 공격자 차례 · ${attacker.name}`;
      turnSub = canPickBoth
        ? '사용할 주사위(치명/일반)를 터치해 고른 뒤 타격·패리를 선택하세요.'
        : '타격(피해 주기) 또는 패리(상대 성공 지우기)를 선택하세요.';
    } else if (isNpoDef) {
      turnCls = 'turn-npo';
      turnTitle = `🤖 NPO 차례 · ${target.name}`;
      turnSub = '아래 NPO 자동 대응 버튼을 눌러 상대 행동을 진행하세요.';
    } else {
      turnCls = 'turn-def';
      turnTitle = `🛡️ 방어자 차례 · ${target.name}`;
      turnSub = canPickBoth
        ? '사용할 주사위(치명/일반)를 터치해 고른 뒤 타격·패리를 선택하세요.'
        : '타격(피해 주기) 또는 패리(상대 성공 지우기)를 선택하세요.';
    }
  }

  document.getElementById('mf-title').textContent = `⚔️ ${attacker.name} vs ${target.name}`;

  const atkSideCls = finished ? '' : (combat.meleeTurn === 'atk' ? 'active-atk' : 'inactive-side');
  const defSideCls = finished ? '' : (combat.meleeTurn === 'def' ? 'active-def' : 'inactive-side');
  const histCnt = (combat.meleeHistory || []).length;

  document.getElementById('mf-body').innerHTML = `
    <div class="melee-turn-banner ${turnCls}">
      <div>${esc(turnTitle)}</div>
      <div style="font-size:11.5px;font-weight:700;opacity:0.9;">${esc(turnSub)}</div>
    </div>

    <div class="melee-sides-grid">
      <div class="melee-side-panel ${atkSideCls} space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div style="min-width:0;">
            <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">🔥 공격자 (${esc(prof.name)})</div>
            <div style="font-weight:900;font-size:14px;color:#fff;" class="truncate">${esc(attacker.name)}</div>
          </div>
          <div class="text-right mono shrink-0">
            <div style="font-size:11px;color:${atkEstHp===0?'var(--red)':'#fff'};font-weight:900;">${attacker.currentWounds} → <span style="color:${combat.meleeDefDmg>0?'var(--red)':'var(--emerald)'};">${atkEstHp}W</span></div>
            <div style="font-size:10px;color:var(--muted);">남음: 치명 ${atkCritRem} · 일반 ${atkHitRem}</div>
          </div>
        </div>
        <div class="dice-row" style="padding:4px 0;">
          ${combat.atkDice.map((d, i) => {
            const canSel = !finished && combat.meleeTurn === 'atk' && !d.used && d.res !== 'miss';
            const isPicked = canSel && i === pickedIdx;
            return `<div class="die melee-big-die ${d.auto?'die-auto':('die-'+d.res)} ${d.used?'die-used':''} ${canSel?'die-melee-selectable':''} ${isPicked?'die-melee-picked':''}" onclick="${canSel?`selectMeleeDie('atk',${i})`:''}">
              <span>${d.auto?'✓':d.val}</span>
              <span class="die-tag">${d.used?'사용':(isPicked?'선택✓':(d.res==='crit'?'CRIT':(d.res==='hit'?'HIT':'MISS')))}</span>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="melee-side-panel ${defSideCls} space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div style="min-width:0;">
            <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">🛡️ 방어자 (${esc(dProf.name)})</div>
            <div style="font-weight:900;font-size:14px;color:#fff;" class="truncate">${esc(target.name)}</div>
          </div>
          <div class="text-right mono shrink-0">
            <div style="font-size:11px;color:${defEstHp===0?'var(--red)':'#fff'};font-weight:900;">${target.currentWounds} → <span style="color:${combat.meleeAtkDmg>0?'var(--red)':'var(--emerald)'};">${defEstHp}W</span></div>
            <div style="font-size:10px;color:var(--muted);">남음: 치명 ${defCritRem} · 일반 ${defHitRem}</div>
          </div>
        </div>
        <div class="dice-row" style="padding:4px 0;">
          ${combat.defMeleeDice.map((d, i) => {
            const canSel = !finished && combat.meleeTurn === 'def' && !isNpoDef && !d.used && d.res !== 'miss';
            const isPicked = canSel && i === pickedIdx;
            return `<div class="die melee-big-die die-${d.res} ${d.used?'die-used':''} ${canSel?'die-melee-selectable':''} ${isPicked?'die-melee-picked':''}" onclick="${canSel?`selectMeleeDie('def',${i})`:''}">
              <span>${d.val}</span>
              <span class="die-tag">${d.used?'사용':(isPicked?'선택✓':(d.res==='crit'?'CRIT':(d.res==='hit'?'HIT':'MISS')))}</span>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>

    ${!finished ? (
      combat.meleeTurn === 'def' && isNpoDef
        ? `<button class="btn btn-cyan w-full melee-action-btn tut-pulse" onclick="npoMeleeStep()">
             <span>🤖 NPO 자동 대응 실행</span>
             <span class="melee-preview-sub">AI 성향에 맞춰 타격 또는 패리를 자동 결정합니다</span>
           </button>`
        : `<div class="grid-2" style="gap:10px;">
             <button class="btn btn-orange melee-action-btn" onclick="meleeAction('strike')">
               <span>⚔️ 타격 (Strike)</span>
               ${preview && preview.strikeSub ? `<span class="melee-preview-sub">${esc(preview.strikeSub)}</span>` : ''}
             </button>
             <button class="btn btn-cyan melee-action-btn" ${preview && !preview.canParry ? 'disabled' : ''} onclick="meleeAction('parry')">
               <span>🛡️ 패리 (Parry)</span>
               ${preview && preview.parrySub ? `<span class="melee-preview-sub">${esc(preview.parrySub)}</span>` : ''}
             </button>
           </div>`
    ) : ''}

    ${combat.npoLastReason ? `<div class="npo-reason-box" style="padding:8px 10px;font-size:11.5px;"><b>🧠 NPO 직전 행동 이유:</b> ${esc(combat.npoLastReason)}</div>` : ''}

    <div class="melee-log-box">
      <div class="flex items-center justify-between mb-1">
        <span class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">교환 로그 (${combat.meleeLog.length})</span>
        <span class="mono" style="font-size:10.5px;color:#fff;">누적 피해 · 타겟 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg}</span>
      </div>
      ${combat.meleeLog.length
        ? combat.meleeLog.map(l => `<div>• ${esc(l)}</div>`).join('')
        : `<div style="color:var(--dim);">아직 교환 내역이 없습니다. 위 큰 버튼으로 첫 타격 또는 패리를 선택하세요.</div>`}
    </div>
  `;

  document.getElementById('mf-foot').innerHTML = `
    <div class="space-y-2">
      <div class="grid-2">
        <button class="btn btn-sm btn-ghost-cyan" ${histCnt === 0 ? 'disabled' : ''} onclick="undoMeleeStep()">↩️ 직전 1회 되돌리기 (${histCnt})</button>
        <button class="btn btn-sm" onclick="closeMeleeFocusModal()">▾ 축소 (리롤·특성 확인)</button>
      </div>
      <button class="btn btn-red w-full ${finished ? 'tut-pulse' : ''}" style="min-height:48px;font-size:14.5px;" onclick="applyMeleeDamage()">
        💥 누적 피해 일괄 적용 (타겟 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg})
      </button>
    </div>`;
}

function rollMeleeDefense() {
  const target = getOp(combat.targetId, combat.defTeam);
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const wr = parseWeaponRules(dProf.wr);
  const defInj = target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj);
  const effHit = Math.min(6, parseHitVal(dProf.hit) + (defInj ? 1 : 0) + (combat.fearAura ? 1 : 0));

  combat.defMeleeDice = [];
  for (let i = 0; i < dProf.atk; i++) {
    const v = rollD6();
    combat.defMeleeDice.push({ val:v, res:classifyDie(v, effHit, wr.lethal), used:false });
  }
  combat.meleeHistory = [];
  combat.meleeAtkDmg = 0; combat.meleeDefDmg = 0;
  combat.meleeAtkNormHits = 0; combat.meleeAtkCritHits = 0;
  combat.meleeLog = [];
  combat.meleeEndedByKo = false;
  combat.meleeSelectedDieIdx = null;
  combat.shockApplied = false;
  combat.meleeTurn = combat.meleeFirstTurn || 'atk';
  combat.meleePopupOpen = true;
  renderCombat();
  openMeleeFocusModal();
}

function meleeAction(type, skipSnapshot = false) {
  if (!combat || combat.meleeEndedByKo) return;
  const isAtk = combat.meleeTurn === 'atk';
  const myDice = isAtk ? combat.atkDice : combat.defMeleeDice;
  const oppDice = isAtk ? combat.defMeleeDice : combat.atkDice;
  const prof = isAtk ? combat.profiles[combat.selProfIdx] : combat.defProfiles[combat.defProfIdx];
  const atkWr = parseWeaponRules(combat.profiles[combat.selProfIdx].wr);
  const dmg = parseDmg(prof.dmg);
  const toxicAdd = (isAtk && combat.toxicBonus) ? 1 : 0;
  const antiPsykerAdd = (isAtk && atkWr.antiPsyker && combat.antiPsykerTarget) ? 1 : 0;
  const bonus = (isAtk ? (combat.meleeDmgBonus || 0) : 0) + toxicAdd;

  const pickIdx = getActiveMeleeDieIndex();
  let pick = pickIdx >= 0 ? myDice[pickIdx] : null;
  if (!pick) { combat.meleeTurn = isAtk ? 'def' : 'atk'; combat.meleeSelectedDieIdx = null; renderCombat(); return; }

  const atkOp = getOp(combat.attackerId, combat.atkTeam);
  const defOp = getOp(combat.targetId, combat.defTeam);

  if (type === 'strike') {
    if (!skipSnapshot) pushMeleeUndoSnapshot();
    pick.used = true;
    const dealt = (pick.res === 'crit' ? (dmg.crit + antiPsykerAdd) : dmg.norm) + bonus;
    if (isAtk) {
      combat.meleeAtkDmg += dealt;
      if (pick.res === 'crit') combat.meleeAtkCritHits += 1;
      else combat.meleeAtkNormHits += 1;
    } else {
      combat.meleeDefDmg += dealt;
    }
    combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 타격(${pick.res==='crit'?'치명':'일반'}) → ${dealt} DMG`);

    // 한쪽이 예상 체력 0W에 도달하면 KT24 공식 룰대로 즉시 격돌 종료 (남은 상대 반격 차단)
    const struckOp = isAtk ? defOp : atkOp;
    const struckEstHp = struckOp ? (struckOp.currentWounds - (isAtk ? combat.meleeAtkDmg : combat.meleeDefDmg)) : 1;
    if (struckOp && struckEstHp <= 0) {
      combat.meleeEndedByKo = true;
      combat.meleeSelectedDieIdx = null;
      combat.meleeLog.unshift(`💀 ${struckOp.name} 체력 0W 도달! 남은 반격을 차단하고 근접 격돌을 즉시 종료합니다.`);
      renderCombat();
      toast(`💀 ${struckOp.name} 제압 확정! 아래 빨간 버튼으로 피해를 적용하세요.`);
      return;
    }

    if (isAtk && pick.res === 'crit' && !combat.shockApplied && (combat.shockBrutal || atkWr.shock)) {
      const oppDrop = oppDice.find(d => !d.used && d.res === 'hit') || oppDice.find(d => !d.used && d.res === 'crit');
      if (oppDrop) { oppDrop.used = true; combat.shockApplied = true; combat.meleeLog.unshift(`⚡ 충격(Shock) 발동! 상대 ${oppDrop.res==='crit'?'치명타':'일반 성공'} 1개 제거`); }
    }

    if (isAtk && atkOp && atkOp.isRedTerror && defOp && pick.res === 'crit' && String(prof.wr || '').toLowerCase().includes('swallow whole')) {
      combat.meleeLog.unshift('🩸 통째로 삼키기(Swallow Whole) 판정 발동!');
      const nextTurnTmp = isAtk ? 'def' : 'atk';
      const nextDiceTmp = nextTurnTmp === 'atk' ? combat.atkDice : combat.defMeleeDice;
      combat.meleeTurn = nextDiceTmp.some(d => !d.used && d.res !== 'miss') ? nextTurnTmp : combat.meleeTurn;
      combat.meleeSelectedDieIdx = null;
      renderCombat();
      openSwallowWholePopup(atkOp.id, defOp.id, Math.max(0, defOp.currentWounds - combat.meleeAtkDmg));
      return;
    }
  } else {
    const brutalActive = !isAtk && (combat.shockBrutal || atkWr.brutal);
    if (brutalActive && pick.res !== 'crit') {
      toastWarn('⚠️ Brutal 공격은 치명타로만 패리할 수 있습니다! 치명 주사위를 선택해 주세요.');
      return;
    }
    const myWr = parseWeaponRules(prof.wr);
    let oppTarget = pick.res === 'crit'
      ? (oppDice.find(d => !d.used && d.res === 'crit') || oppDice.find(d => !d.used && d.res === 'hit'))
      : oppDice.find(d => !d.used && d.res === 'hit');
    if (!oppTarget) {
      toastWarn(pick.res === 'hit' && oppDice.some(d => !d.used && d.res === 'crit')
        ? '⚠️ 상대 치명타는 치명 주사위로만 패리할 수 있습니다. 치명 주사위를 선택하거나 타격하세요.'
        : '패리할 수 있는 상대 주사위가 없습니다. 타격(Strike)을 선택하세요.');
      return;
    }
    if (!skipSnapshot) pushMeleeUndoSnapshot();
    pick.used = true;
    oppTarget.used = true;
    if (myWr.shield || myWr.repress) {
      const secondOpp = pick.res === 'crit'
        ? (oppDice.find(d => !d.used && d.res === 'crit') || oppDice.find(d => !d.used && d.res === 'hit'))
        : oppDice.find(d => !d.used && d.res === 'hit');
      if (secondOpp) {
        secondOpp.used = true;
        combat.meleeLog.unshift(`🛡️ ${isAtk?'공격자':'방어자'} 방패(Shield*) 패리! 상대 성공 2개 동시 상쇄`);
      } else {
        combat.meleeLog.unshift(`🛡️ ${isAtk?'공격자':'방어자'} 방패(Shield*) 패리! 상대 ${oppTarget.res==='crit'?'치명타':'일반 성공'} 상쇄`);
      }
    } else {
      combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 패리(${pick.res==='crit'?'치명':'일반'})로 상대 ${oppTarget.res==='crit'?'치명타':'일반 성공'} 상쇄`);
    }
  }

  const nextTurn = isAtk ? 'def' : 'atk';
  const nextDice = nextTurn === 'atk' ? combat.atkDice : combat.defMeleeDice;
  combat.meleeTurn = nextDice.some(d => !d.used && d.res !== 'miss') ? nextTurn : combat.meleeTurn;
  combat.meleeSelectedDieIdx = null;
  renderCombat();
}

function npoMeleeStep() {
  if (!combat || combat.meleeTurn !== 'def') return;
  const target = getOp(combat.targetId, combat.defTeam);
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const atkRem = combat.atkDice.filter(d => !d.used && d.res !== 'miss');
  const defRem = combat.defMeleeDice.filter(d => !d.used && d.res !== 'miss');
  if (!defRem.length) { combat.meleeTurn = 'atk'; renderCombat(); return; }

  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dmg = parseDmg(dProf.dmg);
  const estAtkHp = attacker ? Math.max(0, attacker.currentWounds - combat.meleeDefDmg) : 99;
  const estDefHp = target ? Math.max(0, target.currentWounds - combat.meleeAtkDmg) : 99;
  const bestDie = defRem.find(d => d.res === 'crit') || defRem[0];
  const strikeDmg = bestDie.res === 'crit' ? dmg.crit : dmg.norm;
  const canKill = strikeDmg >= estAtkHp;
  const atkWr = parseWeaponRules(combat.profiles[combat.selProfIdx].wr);
  const brutalActive = combat.shockBrutal || atkWr.brutal;
  const canParry = atkRem.some(d => (bestDie.res === 'crit' ? true : (!brutalActive && d.res === 'hit')));
  const isBrawler = !!(target && (target.aiType === '돌격형' || target.isRedTerror || target.isRipper));

  let chosen = 'parry';
  let reason = '';
  if (canKill) {
    chosen = 'strike';
    reason = `일격 처치 가능 (${strikeDmg} DMG ≥ 공격자 잔여 ${estAtkHp}W) → 최우선 타격(Strike) 선택`;
  } else if (!canParry) {
    chosen = 'strike';
    reason = brutalActive
      ? '상대 무기 Brutal 규칙으로 일반 주사위 패리 불가 → 타격(Strike)으로 반격'
      : '상쇄할 상대 공격 주사위가 없음 → 타격(Strike)으로 피해 누적';
  } else if (isBrawler) {
    chosen = 'strike';
    reason = `${target.isRedTerror ? '레드 테러(보스)' : '돌격형(Brawler)'} 성향 → 방어보다 피해 극대화 타격(Strike) 우선`;
  } else if (estDefHp > 6) {
    chosen = 'strike';
    reason = `NPO 잔여 체력 여유(${estDefHp}W > 6W) → 생존 여유가 있어 타격(Strike)으로 교환`;
  } else {
    chosen = 'parry';
    reason = `사격형(Marksman) · 잔여 체력 위험(${estDefHp}W ≤ 6W) → 치명 피해 방어를 위해 패리(Parry) 우선`;
  }

  pushMeleeUndoSnapshot();
  combat.npoLastReason = reason;
  combat.meleeLog.unshift(`🧠 [NPO 이유] ${reason}`);
  meleeAction(chosen, true);
}

function applyMeleeDamage() {
  const atkTeam = combat.atkTeam;
  const defTeam = combat.defTeam;
  const atkId = combat.attackerId;
  const defId = combat.targetId;
  const toDef = combat.meleeAtkDmg;
  const toAtk = combat.meleeDefDmg;
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof && prof.wr);
  const atkCrits = combat.meleeAtkCritHits;
  const dmg = parseDmg(prof.dmg);
  const defDmgInfo = { normalHits: combat.meleeAtkNormHits, critHits: combat.meleeAtkCritHits, normDmgVal: dmg.norm, critDmgVal: dmg.crit, devDamage: 0 };
  if (!combat.aoeHitTargetIds.includes(defId)) combat.aoeHitTargetIds.push(defId);
  const savedPhaseSweep = wr.phaseSweep ? clone(combat) : null;
  const wasGuardOut = !!combat.guardInterruptOutOfTurn;
  const returnInfo = (combat.fromControl && !wasGuardOut) ? { teamKey: atkTeam, opId: atkId } : null;
  const atkOp = getOp(atkId, atkTeam);
  const defTarget = getOp(defId, defTeam);
  addBattleLog(`⚔️ [${atkOp?atkOp.name:'공격자'}] 근접 → ${defTarget?defTarget.name:'타겟'} (적 -${toDef} / 아군 -${toAtk} DMG)`);
  closeCombatModal();

  if (defTarget) {
    ensureOpStatusFields(defTarget);
    if (wr.stun && atkCrits > 0) {
      defTarget.statusTags.stunned = true;
      defTarget.remAp = Math.min(getMaxAp(defTarget), getRemAp(defTarget));
      saveState();
      toast(`💫 근접 기절(Stun) 적용! ${defTarget.name} APL -1`);
    }
    if (wr.poison && toDef > 0) {
      defTarget.statusTags.poisoned = true;
      saveState();
    }
    if (wr.siphonLife && toDef > 0) {
      const healEst = (defDmgInfo.normalHits || 0) + Array.from({length: defDmgInfo.critHits || 0}).reduce((s) => s + rollD3(), 0);
      if (healEst > 0) toast(`🩸 Siphon Life* 발동! 6" 이내 아군 리저너리 +${healEst}W 회복 가능 (턴당 1회)`);
    }
  }

  const finalizeMeleeTurn = () => {
    const curAtk = getOp(atkId, atkTeam);
    if (curAtk && curAtk.currentWounds <= 0) {
      if (wasGuardOut) {
        toast(`💀 경계 반격 중 ${curAtk.name} 전투불능!`);
        return;
      }
      // 반격으로 공격자가 전투불능이 되면 활성화를 즉시 종료해 교대 턴 잠금/데블란 드로우가 막히지 않게 처리
      if (curAtk.counteracting) finishCounteractActivation(atkTeam, atkId);
      else finishOperativeActivation(atkTeam, atkId);
      return;
    }
    if (savedPhaseSweep) {
      const remMeleeEnemies = state.teams[defTeam].operatives.filter(
        o => o.currentWounds > 0 && !savedPhaseSweep.aoeHitTargetIds.includes(o.id)
      );
      if (remMeleeEnemies.length > 0) {
        const mChoices = remMeleeEnemies.slice(0, 4).map(en => ({
          label: `⚔️ Phase Sweep* 추가 격돌: ${en.name} (${en.currentWounds}/${en.maxWounds}W)`,
          cls: 'btn-orange',
          onClick: () => {
            combat = savedPhaseSweep;
            combat.targetId = en.id;
            combat.aoeShotCount = (combat.aoeShotCount || 0) + 1;
            loadDefMeleeProfiles(en);
            combat.step = 1; combat.atkDice = []; combat.defMeleeDice = [];
            combat.meleeAtkDmg = 0; combat.meleeDefDmg = 0; combat.meleeLog = [];
            document.getElementById('modal-combat').classList.remove('hidden');
            renderCombat();
            toast(`⚔️ Phase Sweep* 광역 검격: [${en.name}] 연속 근접전!`);
          }
        }));
        mChoices.push({ label: '✅ 광역 검격 종료', cls: 'btn-emerald', onClick: () => { if (returnInfo) tryReturnToOpControl(returnInfo); } });
        openChoiceModal(
          '⚔️ Phase Sweep* 광역 검격 연속 근접',
          '통제 범위(1") 안에 다른 적이 있다면 추가 AP 소모 없이 연달아 근접전을 수행합니다.',
          mChoices
        );
        return;
      }
    }
    if (toDef === 0 && toAtk === 0) toast('⚔️ 근접 격돌 완료 (0 DMG)');
    if (returnInfo) tryReturnToOpControl(returnInfo);
  };

  const applyToAttackerStep = () => {
    if (toAtk > 0) {
      applyDamageWithTriggers(atkTeam, atkId, toAtk, 0, null, finalizeMeleeTurn);
    } else {
      finalizeMeleeTurn();
    }
  };

  if (toDef > 0) {
    applyDamageWithTriggers(defTeam, defId, toDef, 0, defDmgInfo, applyToAttackerStep);
  } else {
    renderTracker();
    applyToAttackerStep();
  }
}

// ============================================================================
// 9. 핵심 기능 2: 피격 처리 & 반응형 트리거 (팩션 방어 특성 → DR → FNP → 메딕/순교/사망)
// ============================================================================
function openManualHitModal(opId, teamKey = state.activeTeam) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  document.getElementById('tr-title').textContent = `🛡️ 피격 처리 · ${op.name}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:12px;color:var(--muted);">상대에게 받은 총 데미지를 입력하면 팩션 방어 특성 · 피해 경감(DR) · 고통 무시(FNP) · 메딕 구출 트리거를 자동 체크합니다.</div>
    <div>
      <div style="font-size:11px;color:var(--muted);margin-bottom:4px;">받은 데미지 (DMG)</div>
      <input type="number" id="mh-dmg" value="4" min="1" max="30">
    </div>
    <div class="grid-4">
      ${[2,3,4,5,6,7,8,10].map(n => `<button type="button" class="btn btn-xs" onclick="document.getElementById('mh-dmg').value=${n}">${n} DMG</button>`).join('')}
    </div>
    <div class="grid-2 mt-2">
      <button class="btn" onclick="closeTriggerModal()">취소</button>
      <button class="btn btn-red" onclick="submitManualHit('${teamKey}','${op.id}')">피해 적용 →</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function submitManualHit(teamKey, opId) {
  const val = parseInt(document.getElementById('mh-dmg').value, 10) || 0;
  closeTriggerModal();
  if (val > 0) applyDamageWithTriggers(teamKey, opId, val, 0, null);
}

let pendingDamageChainCb = null;

function flushDamageChainCb() {
  const fn = pendingDamageChainCb;
  pendingDamageChainCb = null;
  if (fn) fn();
}

function applyDamageWithTriggers(teamKey, opId, dmg, stage = 0, dmgInfo = null, onChainDone = null) {
  if (onChainDone) pendingDamageChainCb = onChainDone;
  const op = getOp(opId, teamKey);
  if (!op || dmg <= 0) {
    flushDamageChainCb();
    return;
  }
  const tr = op.triggers || {};

  // Stage 0: 전 9개 킬팀 피격 방어 특성 발동 확인 (예지: 흉조, 아이언 헤일로, 저주의 길, Ice In Your Veins 등)
  if (stage === 0) {
    const team = state.teams[teamKey];
    const dmgAbilities = collectMatchingAbilities(teamKey, op, 'damage', 'any', { dmg, dmgInfo, isManual: !dmgInfo });
    if (dmgAbilities.length) {
      let curDmg = dmg;
      const ctx = {
        team, teamKey, op, dmg: curDmg, dmgInfo, isManual: !dmgInfo,
        reduceDmg: (amt, msg) => {
          curDmg = Math.max(0, curDmg - amt);
          ctx.dmg = curDmg;
          if (msg) toast(msg);
        }
      };
      openAbilityConfirmQueue(dmgAbilities, ctx, () => {
        if (curDmg > 0) applyDamageWithTriggers(teamKey, opId, curDmg, 0.5, dmgInfo);
        else {
          renderTracker();
          toast('🛡️ 팩션 방어 특성으로 피해를 모두 막아냈습니다!');
          flushDamageChainCb();
        }
      });
      return;
    }
  }

  // Stage 0.5: 커스텀 피격 알림
  if (stage <= 0.5 && tr.customAlert) {
    document.getElementById('tr-title').textContent = `⚡ 특수효과 알림 · ${op.name}`;
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;"><b>${esc(tr.customAlert)}</b></div>
      ${tr.customCond ? `<div class="cond-check-box"><div class="cond-check-title">📏 현장 조건 체크</div><div style="color:#fde68a;">${esc(tr.customCond)}</div></div>` : ''}
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},1);">❌ 조건 미달 (패스)</button>
        <button class="btn btn-orange" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},1);">✅ 확인 · 피해 진행</button>
      </div>`;
    document.getElementById('modal-trigger').classList.remove('hidden');
    return;
  }

  // Stage 1: 피해 경감 (DR)
  if (stage <= 1 && tr.dr > 0 && dmg > 1) {
    const reduced = Math.max(1, dmg - tr.dr);
    document.getElementById('tr-title').textContent = `🛡️ 피해 경감 (-${tr.dr}) · ${op.name}`;
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;">받는 피해 <b>${dmg} DMG</b>를 <b>${reduced} DMG</b>로 경감할 수 있습니다.</div>
      <div class="cond-check-box"><div class="cond-check-title">📏 현장 조건 체크</div><div style="color:#fde68a;">피해 경감 조건이 충족되나요?</div></div>
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},2);">❌ 미적용 (${dmg} DMG)</button>
        <button class="btn btn-cyan" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${reduced},2);">✅ 경감 적용 (${reduced} DMG)</button>
      </div>`;
    document.getElementById('modal-trigger').classList.remove('hidden');
    return;
  }

  // Stage 2: 고통 무시 (FNP)
  if (stage <= 2 && tr.fnp > 0) {
    document.getElementById('tr-title').textContent = `💚 고통 무시 (FNP ${tr.fnp}+) · ${op.name}`;
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;"><b>${dmg} DMG</b>에 대해 주사위 <b>${dmg}D6</b>을 굴려 <b>${tr.fnp}+</b>마다 피해를 1씩 무시합니다.</div>
      <div id="fnp-dice-area"></div>
      <div id="fnp-btn-area" class="grid-2">
        <button class="btn" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},3);">❌ 패스 (${dmg} DMG)</button>
        <button class="btn btn-emerald" onclick="rollFnpDice('${teamKey}','${op.id}',${dmg},${tr.fnp})">🎲 FNP ${dmg}D6 굴리기</button>
      </div>`;
    document.getElementById('modal-trigger').classList.remove('hidden');
    return;
  }

  // Stage 3: 실제 운드 차감 및 전투불능/생존 본능 처리
  const prev = op.currentWounds;
  const wasReadyBeforeZero = !!op.ready;
  op.currentWounds = Math.max(0, op.currentWounds - dmg);

  if (op.isRedTerror && op.currentWounds === 0) {
    const m = getDevlanMission();
    const m9Area = m.id === 9 ? `
      <div class="card space-y-2 mt-2" style="padding:10px;border-color:var(--orange);">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">🔥 영웅적 저항 (M09)</div>
        <div id="m9-dice-area" style="font-size:11px;color:var(--muted);">레드 테러를 0W로 깎은 아군 모델이 1D6을 굴려 버프 &amp; 체력을 회복합니다!</div>
        <div id="m9-btn-area"><button class="btn btn-sm btn-orange w-full" onclick="rollM9HeroicDefiance()">🎲 영웅적 저항 1D6 굴리기</button></div>
      </div>` : `<button class="btn btn-orange w-full mt-2" onclick="closeTriggerModal()">확인</button>`;

    if (op.rtMode === 'hunt') {
      op.rtMode = 'lurk'; op.currentWounds = op.maxWounds; saveState(); renderTracker();
      document.getElementById('tr-title').textContent = '🦂 레드 테러: 생존 본능 (LURK 전환!)';
      document.getElementById('tr-body').innerHTML = `
        <div style="font-size:13px;line-height:1.5;">레드 테러는 전투불능이 되지 않습니다!<br>즉시 <b>체력을 모두 회복(${op.maxWounds}W)</b>하고 <b>LURK(잠복/후퇴) 모드</b>로 전환합니다.</div>
        ${m.id === 7 ? `<button class="btn btn-red w-full mt-2" onclick="closeTriggerModal(true);toggleRedTerrorUnderground('${op.id}');">🕳️ 지금 지하 잠복 &amp; 최대 체력 1D6+4 깎기</button>` : ''}
        ${m9Area}`;
      document.getElementById('modal-trigger').classList.remove('hidden');
      return;
    } else {
      op.rtRegenTokens = (op.rtRegenTokens || 0) + 1;
      state.devlan.rtTotalRegen = (state.devlan.rtTotalRegen || 0) + 1;
      saveState(); renderTracker();
      if (m.id === 7) {
        openM7WoundedBeastPopup(op.id, '<b>LURK 상태</b>에서 레드 테러를 격파해 <b>재생 토큰 +1</b>을 부여했습니다!<br>주사위(1D6+4)를 굴려 레드 테러의 최대 체력을 영구히 깎으세요.');
        return;
      }
      op.currentWounds = op.maxWounds; saveState(); renderTracker();
      document.getElementById('tr-title').textContent = '🦂 레드 테러: 생존 본능 (재생 토큰 +1)';
      document.getElementById('tr-body').innerHTML = `
        <div style="font-size:13px;line-height:1.5;"><b>LURK 상태</b>에서 격파! 레드 테러가 풀피를 회복하고 <b>재생 토큰 +1</b>을 얻었습니다. (누적 ${state.devlan.rtTotalRegen}개)</div>
        ${m9Area}`;
      document.getElementById('modal-trigger').classList.remove('hidden');
      return;
    }
  }

  if (op.currentWounds === 0) {
    op.wasReadyBeforeZero = wasReadyBeforeZero;
    op.ready = false; op.remAp = 0;
    if (op.statusTags) { op.statusTags.guard = false; op.statusTags.poisoned = false; }
    if (prev > 0) addBattleLog(`💀 [${teamKey==='my'?'내 팀':'상대'}] ${op.name} 전투불능 (${dmg} DMG)`);
  }
  saveState();
  renderTracker();
  if (opControlCtx && opControlCtx.opId === op.id) renderOpControlModal();

  if (op.currentWounds === 0 && prev > 0) {
    const medic = state.teams[teamKey].operatives.find(o => o.id !== op.id && o.currentWounds > 0 && o.triggers && o.triggers.isMedic && !o.triggers.medicUsed);
    if (medic) { showMedicPopup(teamKey, op.id, medic.id); return; }
    if (state.teams[teamKey].factionId === 'celestian_insidiants' && op.inspiring) { showMartyrdomPopup(op.name); return; }
    if (op.triggers && op.triggers.deathCheck) { showDeathCheckPopup(teamKey, op.id); return; }
    if (teamKey === 'my') checkDevlanPredatorLurk(op.name);
  }
  flushDamageChainCb();
}

function rollFnpDice(teamKey, opId, dmg, fnpNeed) {
  const rolls = []; let saved = 0;
  for (let i = 0; i < dmg; i++) { const v = rollD6(); const ok = v >= fnpNeed; if (ok) saved++; rolls.push({ v, ok }); }
  const finalDmg = Math.max(0, dmg - saved);
  document.getElementById('fnp-dice-area').innerHTML = `
    <div class="dice-row">${rolls.map(r => `<div class="die ${r.ok?'die-hit':'die-miss'} die-anim"><span>${r.v}</span><span class="die-tag">${r.ok?'무시':'피해'}</span></div>`).join('')}</div>
    <div class="text-center" style="font-size:13px;font-weight:900;">무시: <span style="color:var(--emerald);">${saved}</span> · 최종 피해: <span style="color:var(--red);">${finalDmg} DMG</span></div>`;
  document.getElementById('fnp-btn-area').innerHTML = `
    <button class="btn btn-red w-full" style="grid-column:span 2;" onclick="closeTriggerModal(true);${finalDmg>0?`applyDamageWithTriggers('${teamKey}','${opId}',${finalDmg},3)`:`toast('💚 고통 무시로 모든 피해를 막아냈습니다!');flushDamageChainCb();`}">
      ${finalDmg > 0 ? `💥 최종 ${finalDmg} DMG 적용` : '✓ 0 피해 (완료)'}
    </button>`;
}

function showMedicPopup(teamKey, fallenId, medicId) {
  const op = getOp(fallenId, teamKey);
  const medic = getOp(medicId, teamKey);
  if (!op || !medic) { flushDamageChainCb(); return; }
  const safeFallenName = jsStr(op.name);
  document.getElementById('tr-title').textContent = '💉 메딕! (Medic!) 구출 체크';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;"><b>${esc(op.name)}</b>이(가) 전투불능(0W)이 되었습니다!<br><b>${esc(medic.name)}</b>의 턴당 1회 구출 능력으로 <b>1W</b>로 살릴 수 있습니다. (양쪽 APL -1)</div>
    <div class="cond-check-box"><div class="cond-check-title">📏 현장 조건 체크</div><div style="color:#fde68a;">• 메딕과 아군이 <b>3" 이내</b> &amp; <b>시야(LOS) 확보</b> 상태인가요?<br>• 양쪽 모두 <b>적 통제 범위(1") 밖</b>인가요?</div></div>
    <div class="grid-2">
      <button class="btn" onclick="closeTriggerModal();${teamKey==='my'?`checkDevlanPredatorLurk('${safeFallenName}')`:''}">❌ 조건 미달 (사망)</button>
      <button class="btn btn-emerald" onclick="execMedicSave('${teamKey}','${op.id}','${medic.id}')">✅ 구출 실행 (1W 부활)</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function execMedicSave(teamKey, fallenId, medicId) {
  const op = getOp(fallenId, teamKey);
  const medic = getOp(medicId, teamKey);
  if (op && medic) {
    op.currentWounds = 1;
    op.aplMod = (op.aplMod || 0) - 1;
    if (op.wasReadyBeforeZero) {
      op.ready = true;
      const usedAp = Array.isArray(op.actionsUsed) ? op.actionsUsed.reduce((s, a) => s + (String(a).includes('후퇴') ? 2 : 1), 0) : 0;
      op.remAp = Math.max(0, getMaxAp(op) - usedAp);
    }
    delete op.wasReadyBeforeZero;
    medic.aplMod = (medic.aplMod || 0) - 1;
    if (medic.ready) {
      medic.remAp = Math.min(getMaxAp(medic), getRemAp(medic));
    }
    medic.triggers.medicUsed = true;
    addBattleLog(`💉 [${teamKey==='my'?'내 팀':'상대'}] ${medic.name} → ${op.name} 1W 구출 (양쪽 APL -1)`);
    saveState(); renderTracker();
    toast(`💉 ${op.name} 1W 구출 완료! (양쪽 APL -1)`);
  }
  closeTriggerModal();
}

function showMartyrdomPopup(fallenName) {
  document.getElementById('tr-title').textContent = '🔥 순교 (Martyrdom) · 축복 발동!';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">고무(INSPIRING) 상태였던 <b>${esc(fallenName)}</b>이(가) 순교했습니다!<br><b>6" 이내 또는 시야 내</b>의 생존 아군 1명에게 아래 축복 중 하나를 부여하세요:</div>
    <div class="rule-alert space-y-1" style="font-size:11px;">
      <div>• <b>열정(Ardour)</b>: 게임 끝까지 APL +1 (슈페리어 제외)</div>
      <div>• <b>분노(Wrath)</b>: 게임 끝까지 무기에 Ceaseless 부여</div>
      <div>• <b>회복(Restoration)</b>: 체력 D3+2 회복</div>
      <div>• <b>긴급(Exigence)</b>: 순교자 방향으로 즉시 무료 대시 또는 3" 돌격</div>
    </div>
    <button class="btn btn-orange w-full" onclick="closeTriggerModal()">✓ 축복 적용 확인</button>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function showDeathCheckPopup(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  document.getElementById('tr-title').textContent = `💥 사망 시 특수 체크 · ${op.name}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;"><b>${esc(op.name)}</b>이(가) 전투불능이 되었습니다! 사망 시 발동 규칙을 체크하세요.</div>
    <div id="dc-dice-area"></div>
    <div id="dc-btn-area" class="grid-2">
      <button class="btn" onclick="closeTriggerModal()">패스</button>
      <button class="btn btn-orange" onclick="rollDeathCheck()">🎲 1D6 체크 굴리기</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function rollDeathCheck() {
  const d = rollD6();
  document.getElementById('dc-dice-area').innerHTML = `<div class="dice-row"><div class="die ${d>=4?'die-crit':'die-miss'} die-anim"><span>${d}</span><span class="die-tag">1D6</span></div></div>`;
  document.getElementById('dc-btn-area').innerHTML = `<button class="btn btn-emerald w-full" style="grid-column:span 2;" onclick="closeTriggerModal()">확인</button>`;
}

function closeTriggerModal(skipChain = false) {
  document.getElementById('modal-trigger').classList.add('hidden');
  if (!skipChain && pendingDamageChainCb) {
    setTimeout(() => {
      if (pendingDamageChainCb) flushDamageChainCb();
    }, 40);
    return;
  }
  if (!skipChain && pendingReturnToControl) {
    setTimeout(() => {
      if (pendingReturnToControl) tryReturnToOpControl(pendingReturnToControl);
    }, 90);
  }
}

// 10. 핵심 기능 3: 하단 플로팅 만능 주사위 트레이
// ============================================================================
function openDiceTray(tab = 'free') {
  diceTray.tab = tab;
  document.getElementById('modal-dice').classList.remove('hidden');
  renderDiceTray();
}
function closeDiceTray() {
  document.getElementById('modal-dice').classList.add('hidden');
}
function switchDiceTab(tab) {
  diceTray.tab = tab;
  renderDiceTray();
}

function renderDiceTray() {
  ['free','init','check'].forEach(t => {
    const b = document.getElementById(`dt-tab-${t}`);
    if (b) b.className = 'btn btn-xs ' + (diceTray.tab === t ? 'btn-orange' : '');
  });

  const el = document.getElementById('dt-content');
  if (diceTray.tab === 'free') {
    el.innerHTML = `
      <div class="grid-4">
        ${[1,2,3,4,5,6].map(n => `<button class="btn btn-sm ${diceTray.count===n?'btn-ghost-orange':''}" onclick="rollFreeDice(${n},6)">${n}D6</button>`).join('')}
        <button class="btn btn-sm btn-ghost-cyan" onclick="rollFreeDice(1,3)">1D3</button>
        <button class="btn btn-sm btn-ghost-cyan" onclick="rollFreeDice(2,3)">2D3</button>
      </div>
      <div class="card" style="padding:12px;">
        ${diceTray.dice.length ? `
          <div class="dice-row">
            ${diceTray.dice.map((d, i) => `
              <div class="die ${d.val===d.sides?'die-crit':(d.val>=4?'die-hit':'die-miss')} ${d.rerolled?'die-rerolled':''} die-anim" onclick="rerollFreeDie(${i})">
                <span>${d.val}</span>
                <span class="die-tag">D${d.sides}</span>
              </div>
            `).join('')}
          </div>
          <div class="text-center mono" style="font-size:12px;color:var(--orange);font-weight:800;">합계: ${diceTray.dice.reduce((s,d)=>s+d.val,0)}</div>
          <div class="text-center mt-1" style="font-size:11px;color:var(--muted);">주사위를 탭하면 개별 리롤됩니다</div>
          <button class="btn btn-xs btn-ghost-orange w-full mt-2" onclick="cpRerollFree()">↻ 지휘 리롤 (-1 CP · 가장 낮은 눈 리롤)</button>
        ` : `<div class="text-center" style="padding:18px 0;color:var(--dim);font-size:12px;">위 버튼을 눌러 주사위를 굴리세요.</div>`}
      </div>
    `;
  } else if (diceTray.tab === 'init') {
    const winTxt = (diceTray.initMy !== null && diceTray.initEnemy !== null)
      ? (diceTray.initMy > diceTray.initEnemy ? '🛡️ 내 킬팀 선공 승리!' : (diceTray.initMy < diceTray.initEnemy ? '⚔️ 상대/NPO 선공 승리!' : '⚖️ 동점! (다시 굴림 또는 이전 턴 후공 우선)'))
      : '선공(이니셔티브) 주사위를 동시에 굴립니다.';
    el.innerHTML = `
      <div class="card text-center space-y-3" style="padding:16px;">
        <div class="grid-2">
          <div class="card" style="background:var(--deep);padding:12px;">
            <div style="font-size:11px;color:var(--cyan);font-weight:800;">🛡️ 내 킬팀</div>
            <div class="dice-row"><div class="die ${diceTray.initMy>diceTray.initEnemy?'die-crit':'die-hit'}"><span>${diceTray.initMy??'-'}</span></div></div>
          </div>
          <div class="card" style="background:var(--deep);padding:12px;">
            <div style="font-size:11px;color:var(--orange);font-weight:800;">${state.npoMode?'🤖 NPO':'⚔️ 상대 킬팀'}</div>
            <div class="dice-row"><div class="die ${diceTray.initEnemy>diceTray.initMy?'die-crit':'die-hit'}"><span>${diceTray.initEnemy??'-'}</span></div></div>
          </div>
        </div>
        <div style="font-weight:900;font-size:14px;color:#fff;">${winTxt}</div>
        <button class="btn btn-orange w-full" onclick="rollInitiative()">🎲 선공 1D6 동시 굴림</button>
      </div>
    `;
  } else {
    const hits = diceTray.checkDice.filter(v => v >= diceTray.checkTarget).length;
    el.innerHTML = `
      <div class="card space-y-3" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-size:12px;font-weight:800;">목표치</span>
          <div class="flex gap-1">
            ${[2,3,4,5,6].map(t => `<button class="btn btn-xs ${diceTray.checkTarget===t?'btn-orange':''}" onclick="diceTray.checkTarget=${t};renderDiceTray();">${t}+</button>`).join('')}
          </div>
        </div>
        <div class="flex items-center justify-between gap-2">
          <span style="font-size:12px;font-weight:800;">주사위 수</span>
          <div class="flex gap-1">
            ${[1,2,3,4,5,6].map(c => `<button class="btn btn-xs ${diceTray.checkCount===c?'btn-cyan':''}" onclick="diceTray.checkCount=${c};renderDiceTray();">${c}D6</button>`).join('')}
          </div>
        </div>
        <button class="btn btn-emerald w-full" onclick="rollQuickCheck()">🎲 ${diceTray.checkCount}D6 (${diceTray.checkTarget}+ 판정) 굴리기</button>
        ${diceTray.checkDice.length ? `
          <div class="dice-row">
            ${diceTray.checkDice.map(v => `<div class="die ${v===6?'die-crit':(v>=diceTray.checkTarget?'die-hit':'die-miss')} die-anim"><span>${v}</span><span class="die-tag">${v>=diceTray.checkTarget?'성공':'실패'}</span></div>`).join('')}
          </div>
          <div class="text-center mono" style="font-weight:900;color:var(--emerald);font-size:14px;">성공: ${hits} / ${diceTray.checkDice.length}</div>
        ` : ''}
      </div>
    `;
  }
}

function rollFreeDice(count, sides) {
  diceTray.count = count;
  diceTray.dice = Array.from({ length: count }, () => ({
    val: sides === 3 ? rollD3() : rollD6(),
    sides,
    rerolled: false
  }));
  renderDiceTray();
}
function rerollFreeDie(idx) {
  const d = diceTray.dice[idx];
  if (!d) return;
  d.val = d.sides === 3 ? rollD3() : rollD6();
  d.rerolled = true;
  renderDiceTray();
}
function cpRerollFree() {
  const team = state.teams[state.activeTeam];
  if (!team || team.cp <= 0) { toast('현재 팀의 CP가 부족합니다.'); return; }
  if (!diceTray.dice.length) return;
  let minIdx = 0;
  diceTray.dice.forEach((d, i) => { if (d.val < diceTray.dice[minIdx].val) minIdx = i; });
  team.cp -= 1;
  saveState();
  renderTracker();
  rerollFreeDie(minIdx);
  toast('지휘 리롤(-1 CP) 적용!');
}
function rollInitiative() {
  diceTray.initMy = rollD6();
  diceTray.initEnemy = rollD6();
  if (diceTray.initMy !== diceTray.initEnemy && state.turnLockEnabled) {
    state.turnOwner = diceTray.initMy > diceTray.initEnemy ? 'my' : 'enemy';
    saveState();
    if (state.view === 'tracker') renderTracker();
  }
  renderDiceTray();
}
function rollQuickCheck() {
  diceTray.checkDice = Array.from({ length: diceTray.checkCount }, () => rollD6());
  renderDiceTray();
}

// ============================================================================

// 11. 무장 변경 & 커스텀 무기 모달
// ============================================================================
function openLoadoutModal(mode, keyOrId, e, teamKey = state.activeTeam) {
  if (e) e.stopPropagation();
  loadoutCtx = { mode, keyOrId, teamKey };
  document.getElementById('modal-loadout').classList.remove('hidden');
  renderLoadoutModal();
}
function closeLoadoutModal() {
  document.getElementById('modal-loadout').classList.add('hidden');
  loadoutCtx = null;
}

function renderLoadoutModal() {
  if (!loadoutCtx) return;
  const body = document.getElementById('lo-body');
  if (loadoutCtx.mode === 'draft') {
    const tpl = getDraftTpl(loadoutCtx.keyOrId);
    if (!tpl) return;
    document.getElementById('lo-title').textContent = `${tpl.name} · 무장 선택`;
    body.innerHTML = (tpl.slots || []).map(s => {
      const curSel = (draft.slotSelections[tpl.key] && draft.slotSelections[tpl.key][s.id]) || s.selected;
      return `
        <div class="space-y-2">
          <div style="font-size:12px;font-weight:800;color:var(--orange);">${esc(s.label)}</div>
          ${s.options.map(opt => `
            <button class="card w-full text-left ${opt.id===curSel?'card-selected':''}" onclick="selectLoadoutOpt('${s.id}','${opt.id}')">
              <div class="flex items-center justify-between">
                <span style="font-weight:800;color:#fff;">${esc(opt.label)}</span>
                <span class="badge ${opt.id===curSel?'badge-orange':''}">${opt.id===curSel?'선택됨':'선택'}</span>
              </div>
              <div style="font-size:11px;color:var(--muted);margin-top:4px;">
                ${opt.weapons.map(w => w.profiles.map(p => `${p.name} (${p.atk}A ${p.hit} ${p.dmg})`).join(' / ')).join(' + ')}
              </div>
            </button>
          `).join('')}
        </div>`;
    }).join('');
  } else {
    const op = getOp(loadoutCtx.keyOrId, loadoutCtx.teamKey);
    if (!op) return;
    document.getElementById('lo-title').textContent = `${op.name} · 무장 편집`;
    let html = (op.slots || []).map(s => `
      <div class="space-y-2">
        <div style="font-size:12px;font-weight:800;color:var(--orange);">${esc(s.label)}</div>
        ${s.options.map(opt => `
          <button class="card w-full text-left ${opt.id===s.selected?'card-selected':''}" onclick="selectLoadoutOpt('${s.id}','${opt.id}')">
            <div class="flex items-center justify-between">
              <span style="font-weight:800;color:#fff;">${esc(opt.label)}</span>
              <span class="badge ${opt.id===s.selected?'badge-orange':''}">${opt.id===s.selected?'장착 중':'교체'}</span>
            </div>
            <div style="font-size:11px;color:var(--muted);margin-top:4px;">
              ${opt.weapons.map(w => w.profiles.map(p => `${p.name} (${p.atk}A ${p.hit} ${p.dmg})`).join(' / ')).join(' + ')}
            </div>
          </button>
        `).join('')}
      </div>
    `).join('');

    const cws = op.customWeapons || [];
    html += `
      <div class="space-y-2" style="border-top:1px solid var(--border);padding-top:12px;">
        <div class="flex items-center justify-between">
          <span style="font-size:12px;font-weight:800;color:var(--cyan);">커스텀 무기 / 수류탄</span>
          <button class="btn btn-xs btn-ghost-cyan" onclick="openCwModal('${op.id}','${loadoutCtx.teamKey}')">+ 무기 추가</button>
        </div>
        ${cws.length ? cws.map((w, i) => `
          <div class="card flex items-center justify-between" style="padding:10px;">
            <div>
              <div style="font-weight:800;font-size:13px;">${w.type==='ranged'?'🎯':'⚔️'} ${esc(w.name)}</div>
              <div class="mono" style="font-size:11px;color:var(--muted);">${w.profiles[0].atk}A · ${w.profiles[0].hit} · ${w.profiles[0].dmg} ${w.profiles[0].wr && w.profiles[0].wr!=='-'?`· ${w.profiles[0].wr}`:''}</div>
            </div>
            <button class="btn btn-xs btn-ghost-red" onclick="deleteCustomWeapon('${op.id}',${i},'${loadoutCtx.teamKey}')">삭제</button>
          </div>
        `).join('') : `<div style="font-size:11px;color:var(--dim);">추가된 커스텀 무기가 없습니다.</div>`}
      </div>
    `;
    body.innerHTML = html;
  }
}

function selectLoadoutOpt(slotId, optId) {
  if (!loadoutCtx) return;
  if (loadoutCtx.mode === 'draft') {
    if (!draft.slotSelections[loadoutCtx.keyOrId]) draft.slotSelections[loadoutCtx.keyOrId] = {};
    draft.slotSelections[loadoutCtx.keyOrId][slotId] = optId;
    renderLoadoutModal();
    renderRoster();
  } else {
    const op = getOp(loadoutCtx.keyOrId, loadoutCtx.teamKey);
    if (!op) return;
    const s = (op.slots || []).find(x => x.id === slotId);
    if (s) s.selected = optId;
    saveState();
    renderLoadoutModal();
    renderOperatives();
    if (opControlCtx) renderOpControlModal();
  }
}

function openCwModal(opId, teamKey = state.activeTeam) {
  document.getElementById('cw-op-id').value = opId;
  document.getElementById('cw-team').value = teamKey;
  document.getElementById('cw-name').value = '';
  document.getElementById('cw-atk').value = 4;
  document.getElementById('cw-hit').value = '3+';
  document.getElementById('cw-dmg').value = '3/4';
  document.getElementById('cw-wr').value = '';
  setCwType('ranged');
  document.getElementById('modal-cw').classList.remove('hidden');
}
function closeCwModal() { document.getElementById('modal-cw').classList.add('hidden'); }
function setCwType(t) {
  document.getElementById('cw-type').value = t;
  document.getElementById('cw-type-r').className = 'btn btn-sm ' + (t==='ranged'?'btn-ghost-cyan':'');
  document.getElementById('cw-type-m').className = 'btn btn-sm ' + (t==='melee'?'btn-ghost-orange':'');
}
function saveCustomWeapon(e) {
  e.preventDefault();
  const opId = document.getElementById('cw-op-id').value;
  const teamKey = document.getElementById('cw-team').value || state.activeTeam;
  const op = getOp(opId, teamKey);
  if (!op) return;
  const name = document.getElementById('cw-name').value.trim();
  const type = document.getElementById('cw-type').value;
  const atk = parseInt(document.getElementById('cw-atk').value, 10) || 4;
  const hit = document.getElementById('cw-hit').value.trim() || '3+';
  const dmg = document.getElementById('cw-dmg').value.trim() || '3/4';
  const wr = document.getElementById('cw-wr').value.trim() || '-';
  if (!op.customWeapons) op.customWeapons = [];
  op.customWeapons.push({ name, type, profiles:[{ name, atk, hit, dmg, wr }] });
  saveState();
  closeCwModal();
  if (loadoutCtx) renderLoadoutModal();
  renderOperatives();
  if (opControlCtx) renderOpControlModal();
  toast(`'${name}' 무기 추가됨`);
}
function deleteCustomWeapon(opId, idx, teamKey = state.activeTeam) {
  const op = getOp(opId, teamKey);
  if (!op || !op.customWeapons) return;
  op.customWeapons.splice(idx, 1);
  saveState();
  renderLoadoutModal();
  renderOperatives();
  if (opControlCtx) renderOpControlModal();
}

// ============================================================================

// 12. 오퍼레이티브 추가 / 수정 모달
// ============================================================================
function openOpModal(opId = '', teamKey = state.activeTeam) {
  const op = opId ? getOp(opId, teamKey) : null;
  document.getElementById('op-modal-title').textContent = op ? '오퍼레이티브 편집' : '새 오퍼레이티브 추가';
  document.getElementById('op-id').value = op ? op.id : '';
  document.getElementById('op-team').value = teamKey;
  document.getElementById('op-name').value = op ? op.name : '';
  document.getElementById('op-role').value = op ? (op.role || '') : '';
  document.getElementById('op-w').value = op ? op.maxWounds : 10;
  document.getElementById('op-apl').value = op ? op.apl : 2;
  document.getElementById('op-sv').value = op ? (op.sv || '3+') : '3+';
  document.getElementById('op-m').value = op ? (op.m || '6"') : '6"';

  const tr = (op && op.triggers) || {};
  document.getElementById('op-fnp').value = tr.fnp || 0;
  document.getElementById('op-dr').value = tr.dr || 0;
  document.getElementById('op-death-check').checked = !!tr.deathCheck;
  document.getElementById('op-ignore-inj').checked = !!tr.ignoreInj;
  document.getElementById('op-custom-alert').value = tr.customAlert || '';
  document.getElementById('op-custom-cond').value = tr.customCond || '';
  document.getElementById('op-marker-color').value = op ? (op.markerColor || '') : '';
  document.getElementById('op-marker-tag').value = op ? (op.markerTag || '') : '';
  pendingOpPhoto = undefined;
  renderOpModalColorPalette();
  renderOpModalPhotoPreview();
  const delOpBtn = document.getElementById('op-delete-btn');
  if (delOpBtn) delOpBtn.classList.toggle('hidden', !op);

  document.getElementById('modal-op').classList.remove('hidden');
}

function deleteOpFromModal() {
  const id = document.getElementById('op-id').value;
  const teamKey = document.getElementById('op-team').value || state.activeTeam;
  if (!id) return;
  closeOpModal();
  deleteOperative(id, teamKey);
}
function closeOpModal() { document.getElementById('modal-op').classList.add('hidden'); }

function saveOperative(e) {
  e.preventDefault();
  const id = document.getElementById('op-id').value;
  const teamKey = document.getElementById('op-team').value || state.activeTeam;
  const name = document.getElementById('op-name').value.trim();
  if (!name) return;
  const role = document.getElementById('op-role').value.trim();
  const maxWounds = Math.max(1, parseInt(document.getElementById('op-w').value, 10) || 10);
  const apl = Math.max(1, parseInt(document.getElementById('op-apl').value, 10) || 2);
  const sv = document.getElementById('op-sv').value.trim() || '3+';
  const m = document.getElementById('op-m').value.trim() || '6"';
  const fnp = parseInt(document.getElementById('op-fnp').value, 10) || 0;
  const dr = parseInt(document.getElementById('op-dr').value, 10) || 0;
  const deathCheck = document.getElementById('op-death-check').checked;
  const ignoreInj = document.getElementById('op-ignore-inj').checked;
  const customAlert = document.getElementById('op-custom-alert').value.trim();
  const customCond = document.getElementById('op-custom-cond').value.trim();
  const markerColor = document.getElementById('op-marker-color').value || '';
  const markerTag = document.getElementById('op-marker-tag').value.trim();

  let savedOpId = id;
  if (id) {
    const op = getOp(id, teamKey);
    if (op) {
      op.name = name; op.role = role; op.maxWounds = maxWounds;
      op.currentWounds = Math.min(op.currentWounds, maxWounds);
      op.apl = apl; op.sv = sv; op.m = m;
      op.markerColor = markerColor; op.markerTag = markerTag;
      if (!op.triggers) op.triggers = { tags:[] };
      op.triggers.fnp = fnp; op.triggers.dr = dr;
      op.triggers.deathCheck = deathCheck; op.triggers.ignoreInj = ignoreInj;
      op.triggers.customAlert = customAlert; op.triggers.customCond = customCond;
    }
  } else {
    savedOpId = uid('op');
    state.teams[teamKey].operatives.push({
      id: savedOpId, tplKey: '', name, role, maxWounds, currentWounds: maxWounds,
      apl, sv, m, aplMod: 0, remAp: apl, actionsUsed: [], order: 'conceal', ready: true, dropped: false, inspiring: false,
      aiType: (teamKey === 'enemy' && state.npoMode) ? '사격형' : '',
      memo: '', counteracted: false, limitedUsed: {}, markerColor, markerTag,
      statusTags: { cover:false, vantage:false, aura:false, guard:false, stunned:false, poisoned:false, carrying:false },
      triggers: { fnp, dr, deathCheck, ignoreInj, tags:[], customAlert, customCond },
      slots: [], fixedWeapons: [], customWeapons: []
    });
    if (!hasAnyOperativeActed()) {
      state.teams[teamKey].startingCount = countKillOpEligible(state.teams[teamKey].operatives);
    }
  }
  const photoAction = pendingOpPhoto;
  pendingOpPhoto = undefined;
  if (savedOpId && photoAction !== undefined) {
    if (photoAction) savePortraitEntries({ [`op__${savedOpId}`]: photoAction }).then(() => refreshActiveViewForPortraits());
    else deletePortraitKeys(`op__${savedOpId}`).then(() => refreshActiveViewForPortraits());
  }
  saveState();
  closeOpModal();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
  toast(id ? `'${name}' 수정됨` : `'${name}' 추가됨`);
}

// ============================================================================

// 13. 메뉴, JSON 백업, 확인창, 토스트
// ============================================================================
function openMenuModal() {
  const team = state.teams[state.activeTeam];
  document.getElementById('menu-sub').textContent = `${state.activeTeam==='my'?'내 킬팀':'상대 킬팀'} · ${team.label}`;
  document.getElementById('menu-repick').classList.toggle('hidden', !FACTIONS[team.factionId]);
  const npoBadge = document.getElementById('menu-npo-state');
  npoBadge.textContent = state.npoMode ? 'ON' : 'OFF';
  npoBadge.className = 'badge ' + (state.npoMode ? 'badge-emerald' : '');
  const tlBadge = document.getElementById('menu-turnlock-state');
  if (tlBadge) {
    tlBadge.textContent = state.turnLockEnabled ? 'ON' : 'OFF';
    tlBadge.className = 'badge ' + (state.turnLockEnabled ? 'badge-emerald' : '');
  }
  const asBadge = document.getElementById('menu-autoswitch-state');
  if (asBadge) {
    const on = state.autoSwitchTeam !== false;
    asBadge.textContent = on ? 'ON' : 'OFF';
    asBadge.className = 'badge ' + (on ? 'badge-emerald' : '');
  }
  const srBadge = document.getElementById('menu-sort-state');
  if (srBadge) {
    const on = state.sortReadyFirst !== false;
    srBadge.textContent = on ? 'ON' : 'OFF';
    srBadge.className = 'badge ' + (on ? 'badge-emerald' : '');
  }
  const cmpBadge = document.getElementById('menu-compact-state');
  if (cmpBadge) {
    const on = !!state.compactCards;
    cmpBadge.textContent = on ? 'ON' : 'OFF';
    cmpBadge.className = 'badge ' + (on ? 'badge-orange' : '');
  }
  const wlBadge = document.getElementById('menu-wakelock-state');
  if (wlBadge) {
    wlBadge.textContent = wakeLockWanted ? 'ON' : 'OFF';
    wlBadge.className = 'badge ' + (wakeLockWanted ? 'badge-emerald' : '');
  }
  const logBadge = document.getElementById('menu-log-cnt');
  if (logBadge) {
    const lcnt = Array.isArray(state.battleLog) ? state.battleLog.length : 0;
    logBadge.textContent = `${lcnt}건`;
  }
  const mpBadge = document.getElementById('menu-portrait-cnt');
  if (mpBadge) {
    const cnt = getPortraitCount();
    mpBadge.textContent = `${cnt}장`;
    mpBadge.className = 'badge mono ' + (cnt > 0 ? 'badge-emerald' : '');
  }
  document.getElementById('modal-menu').classList.remove('hidden');
}
function closeMenuModal() { document.getElementById('modal-menu').classList.add('hidden'); }
function menuRepick() {
  const fid = state.teams[state.activeTeam].factionId;
  closeMenuModal();
  state.pickerTarget = state.activeTeam;
  if (FACTIONS[fid]) openRosterPicker(fid);
}
function toggleNpoMode() {
  state.npoMode = !state.npoMode;
  saveState();
  openMenuModal();
  renderTracker();
  toast(state.npoMode ? '🤖 상대 팀 NPO AI 모드 켜짐' : '2인 핫시트 모드로 전환');
}

function openJsonModal() {
  closeMenuModal();
  document.getElementById('json-area').value = JSON.stringify(state, null, 2);
  document.getElementById('modal-json').classList.remove('hidden');
}
function closeJsonModal() { document.getElementById('modal-json').classList.add('hidden'); }
function copyJson() {
  const area = document.getElementById('json-area');
  area.select();
  try { document.execCommand('copy'); toast('📋 JSON 데이터가 클립보드에 복사되었습니다.'); }
  catch (e) { toast('복사에 실패했습니다. 직접 선택해 복사해 주세요.'); }
}
function importJson() {
  try {
    const parsed = JSON.parse(document.getElementById('json-area').value);
    if (!parsed || !parsed.teams || !parsed.teams.my || !parsed.teams.enemy) throw new Error('invalid');
    state = normalizeState(parsed);
    saveState();
    closeJsonModal();
    goToView(state.view || 'tracker');
    toast('📥 로스터 데이터 복원 완료!');
  } catch (e) {
    toast('⚠️ 올바른 JSON 형식이 아닙니다.');
  }
}

function confirmResetGame() {
  closeMenuModal();
  openConfirm('게임 전체 초기화', 'TP, CP, VP와 양 팀의 모든 오퍼레이티브 데이터를 초기화하고 메인 홈으로 돌아갈까요?', () => {
    const savedSnaps = Array.isArray(state.snapshots) ? state.snapshots : [null, null, null];
    state = defaultState();
    state.snapshots = savedSnaps;
    saveState();
    goToView('home');
    toast('🔄 게임이 초기화되었습니다. (저장 슬롯 유지)');
  });
}

// ============================================================================
// 13-B. 현재 상황 저장 / 불러오기 슬롯 (오용 방지를 위해 메뉴/설정 내부에서만 접근)
// ============================================================================
function openSaveSlotsModal() {
  document.getElementById('modal-save-slots').classList.remove('hidden');
  renderSaveSlotsModal();
}
function closeSaveSlotsModal() {
  document.getElementById('modal-save-slots').classList.add('hidden');
}

function buildSnapshotSummary(snap) {
  if (!snap || !snap.data) return '';
  const d = snap.data;
  const myAlive = (d.teams && d.teams.my && d.teams.my.operatives)
    ? d.teams.my.operatives.filter(o => o.currentWounds > 0).length : 0;
  const myTotal = (d.teams && d.teams.my && d.teams.my.operatives)
    ? d.teams.my.operatives.length : 0;
  const enAlive = (d.teams && d.teams.enemy && d.teams.enemy.operatives)
    ? d.teams.enemy.operatives.filter(o => o.currentWounds > 0).length : 0;
  const enTotal = (d.teams && d.teams.enemy && d.teams.enemy.operatives)
    ? d.teams.enemy.operatives.length : 0;
  const modeTag = d.appMode === 'devlan'
    ? `🦂 데블란 M${String((d.devlan && d.devlan.missionId) || 1).padStart(2,'0')}`
    : '⚔️ 일반 킬팀';
  return `${modeTag} · TP ${d.tp} · 내팀 ${myAlive}/${myTotal} · 상대 ${enAlive}/${enTotal}`;
}

function renderSaveSlotsModal() {
  if (!Array.isArray(state.snapshots)) state.snapshots = [null, null, null];
  const body = document.getElementById('save-slots-body');
  body.innerHTML = [0, 1, 2].map(idx => {
    const snap = state.snapshots[idx];
    return `
      <div class="card space-y-2" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:11px;font-weight:900;color:var(--orange);">SAVE SLOT #${idx + 1}</span>
          <span class="mono" style="font-size:10px;color:var(--dim);">${snap ? esc(snap.savedAt) : '비어 있음'}</span>
        </div>
        ${snap ? `
          <div style="font-size:12px;font-weight:800;color:#fff;">${esc(snap.label || `상황 저장 #${idx+1}`)}</div>
          <div class="mono" style="font-size:10px;color:var(--muted);">${esc(buildSnapshotSummary(snap))}</div>
        ` : `<div style="font-size:11px;color:var(--dim);padding:4px 0;">저장된 전투 상황이 없습니다.</div>`}
        <div class="grid-3 mt-1">
          <button class="btn btn-xs btn-ghost-orange" onclick="saveSituationToSlot(${idx})">💾 현재 저장</button>
          <button class="btn btn-xs btn-ghost-cyan" ${!snap?'disabled':''} onclick="loadSituationFromSlot(${idx})">📥 불러오기</button>
          <button class="btn btn-xs btn-ghost-red" ${!snap?'disabled':''} onclick="deleteSituationSlot(${idx})">삭제</button>
        </div>
      </div>`;
  }).join('');
}

function saveSituationToSlot(idx) {
  const payload = clone(state);
  delete payload.snapshots;
  const now = new Date();
  const timeStr = `${String(now.getMonth()+1).padStart(2,'0')}/${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  const label = state.appMode === 'devlan'
    ? `데블란 M${String(state.devlan.missionId||1).padStart(2,'0')} · TP ${state.tp}`
    : `${state.teams.my.label} vs ${state.teams.enemy.label} · TP ${state.tp}`;

  state.snapshots[idx] = {
    savedAt: timeStr,
    label,
    data: payload
  };
  saveState();
  renderSaveSlotsModal();
  toast(`💾 슬롯 #${idx + 1}에 현재 상황을 저장했습니다.`);
}

function loadSituationFromSlot(idx) {
  const snap = state.snapshots && state.snapshots[idx];
  if (!snap || !snap.data) return;
  openConfirm('상황 불러오기', `슬롯 #${idx + 1} (${snap.label}) 상태로 현재 진행 중인 상황을 덮어쓸까요?`, () => {
    const keepSnaps = clone(state.snapshots);
    const restored = normalizeState(clone(snap.data));
    restored.snapshots = keepSnaps;
    state = restored;
    saveState();
    closeSaveSlotsModal();
    goToView(state.view || 'tracker');
    toast(`📥 슬롯 #${idx + 1} 상황을 불러왔습니다!`);
  });
}

function deleteSituationSlot(idx) {
  openConfirm('저장 삭제', `슬롯 #${idx + 1}의 저장 데이터를 삭제할까요?`, () => {
    state.snapshots[idx] = null;
    saveState();
    renderSaveSlotsModal();
    toast(`🗑️ 슬롯 #${idx + 1} 삭제됨`);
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

function setMissionPack(packId) {
  if (!APPROVED_OPS_PACKS[packId]) return;
  if (state.mission.pack === packId) return;
  const hasProgress = !!(state.mission.critOpId || state.teams.my.scores.tacOpId || state.teams.enemy.scores.tacOpId);
  const doSwitch = () => {
    pushUndo(`미션 버전 변경 (${packId})`);
    state.mission = defaultMissionState();
    state.mission.pack = packId;
    ['my', 'enemy'].forEach(k => {
      const sc = state.teams[k].scores || defaultTeamScores();
      sc.crit = 0; sc.tac = 0;
      sc.tacOpId = ''; sc.tacArchetype = ''; sc.tacRevealed = false; sc.tacProgress = {};
      sc.tacTrack = { kills: 0, objectives: 0, positions: 0, actions: 0, note: '' };
      state.teams[k].scores = sc;
    });
    syncTeamVpTotals();
    saveState();
    renderTokenHub();
    renderTracker();
    toast(`📘 ${APPROVED_OPS_PACKS[packId].name} 버전으로 전환되었습니다!`);
  };
  if (hasProgress) {
    openConfirm('미션 버전 변경', `${APPROVED_OPS_PACKS[packId].name} 버전으로 전환하면 현재 선택된 Crit Op / Tac Op 진행 기록이 초기화됩니다. 계속할까요?`, doSwitch);
  } else {
    doSwitch();
  }
}

function selectCritOp(critId) {
  const pack = getActiveOpsPack();
  const found = pack.critOps.find(c => c.id === critId);
  if (!found) return;
  if (state.mission.critOpId === critId) return;
  pushUndo(`Crit Op 선택 (${found.name})`);
  state.mission.critOpId = critId;
  state.mission.critClaimed = { my: {}, enemy: {} };
  state.mission.critActionCounts = { my: {}, enemy: {} };
  state.mission.stakeTarget = { my: null, enemy: null };
  state.mission.orbObjId = 2;
  state.mission.disabledObjId = null;
  if (!state.board) state.board = defaultBoardState();
  state.board.objectives = Array.from({ length: found.objectiveCount || 3 }, (_, i) => ({
    id: i + 1, label: `목표물 ${i + 1}`, owner: 'none', securedBy: 'none', tx: false
  }));
  ['my', 'enemy'].forEach(k => { if (state.teams[k] && state.teams[k].scores) state.teams[k].scores.crit = 0; });
  syncTeamVpTotals();
  addBattleLog(`🎯 미션 확정 [${pack.short}]: ${found.name}`);
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`🎯 Crit Op 미션 선택: ${found.name}`);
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
  toast(`🔮 오브(Orb) 위치 → 목표물 #${objId}`);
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
  if (!state.mission.critActionCounts[teamKey]) state.mission.critActionCounts[teamKey] = {};
  const next = Math.max(0, Math.min(6, (state.mission.critActionCounts[teamKey][tpKey] || 0) + delta));
  state.mission.critActionCounts[teamKey][tpKey] = next;
  saveState();
  renderTokenHub();
}

function toggleCritConditionClaim(teamKey, condId) {
  const critOp = getActiveCritOp();
  if (!critOp) { toastWarn('⚠️ 먼저 Crit Op 미션을 선택해 주세요.'); return; }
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
    toast(`↩️ TP ${state.tp} Crit Op 점수 체크 해제`);
    return;
  }

  // 조건 충족 여부 엄격 판정! 미충족 시 VP 지급 차단
  const ev = evaluateCritCondition(teamKey, cond, critOp, state.tp);
  if (!ev.met) {
    toastWarn(`🚫 VP 지급 불가: ${ev.reason}`);
    return;
  }

  const prevTotal = getTeamScoreBreakdown(teamKey).crit;
  if (prevTotal >= (critOp.maxTotal || 6)) {
    toastWarn(`⚠️ Crit Op 최대 점수(${critOp.maxTotal || 6} VP)에 이미 도달했습니다.`);
    return;
  }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} Crit Op +${cond.vp} VP`);
  claims[condId] = true;
  recalcTeamMissionScores(teamKey);
  syncTeamVpTotals();
  addBattleLog(`🏆 [${teamKey==='my'?'내 팀':'상대'}] Crit Op +${cond.vp} VP (${cond.label})`);
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`🏆 조건 충족! ${teamKey==='my'?'내 팀':'상대'} Crit Op +${cond.vp} VP 지급`);
}

// Tac Op 선택 · 공개 · 추적 · 자동 점수 계산
function selectTacArchetype(teamKey, archId) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (!t.scores) t.scores = defaultTeamScores();
  t.scores.tacArchetype = archId;
  const pack = getActiveOpsPack();
  const curTac = pack.tacOps.find(x => x.id === t.scores.tacOpId);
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
  const found = pack.tacOps.find(x => x.id === tacId);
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
  toast(`🃏 ${teamKey==='my'?'내 킬팀':'상대 팀'} Tac Op 선택 완료 (비공개 유지 중)`);
}

function toggleTacRevealed(teamKey) {
  const t = state.teams[teamKey];
  if (!t || !t.scores || !t.scores.tacOpId) return;
  t.scores.tacRevealed = !t.scores.tacRevealed;
  const tac = getTeamTacOp(teamKey);
  if (t.scores.tacRevealed && tac) addBattleLog(`🃏 [${teamKey==='my'?'내 팀':'상대'}] Tac Op 공개: ${tac.name}`);
  saveState();
  renderTokenHub();
  toast(t.scores.tacRevealed ? '🔓 Tac Op 공개 처리됨' : '🔒 Tac Op 비공개로 전환됨');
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

function toggleTacConditionClaim(teamKey, condId) {
  const t = state.teams[teamKey];
  const tac = getTeamTacOp(teamKey);
  if (!t || !tac) { toastWarn('먼저 Tac Op를 선택하세요.'); return; }
  if (state.tp < 2) {
    toastWarn('🚫 대부분의 Tac Op는 TP 2~4 종료 시 점수를 획득합니다. (TP 1 점수 불가)');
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
    toast(`↩️ TP ${state.tp} Tac Op 달성 체크 해제`);
    return;
  }

  const prevTac = getTeamScoreBreakdown(teamKey).tac;
  if (prevTac >= (tac.maxTotal || 6)) {
    toastWarn(`⚠️ Tac Op 최대 점수(${tac.maxTotal || 6} VP)에 이미 도달했습니다.`);
    return;
  }

  const cond = tac.conditions.find(c => c.id === condId);
  const sBreakLive = getTeamScoreBreakdown(teamKey);
  const curObjCtrl = ((state.board && state.board.objectives) || []).filter(o => o.owner === teamKey).length;
  if (cond && cond.minKills && sBreakLive.deadCount < cond.minKills) {
    toastWarn(`🚫 Tac Op 조건 미충족: 적 처치 ${sBreakLive.deadCount}/${cond.minKills}명 (먼저 적을 처치하세요)`);
    return;
  }
  if (cond && cond.minObj && curObjCtrl < cond.minObj) {
    toastWarn(`🚫 Tac Op 조건 미충족: 목표물 점령 ${curObjCtrl}/${cond.minObj}개 (먼저 목표물을 점령하세요)`);
    return;
  }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} Tac Op 달성`);
  claims[condId] = true;
  if (!t.scores.tacRevealed) t.scores.tacRevealed = true;
  recalcTeamMissionScores(teamKey);
  syncTeamVpTotals();
  addBattleLog(`🃏 [${teamKey==='my'?'내 팀':'상대'}] Tac Op +${cond ? cond.vp : 1} VP (${tac.name})`);
  saveState();
  renderTokenHub();
  renderTracker();
  toast(`🃏 Tac Op 달성! +${cond ? cond.vp : 1} VP 자동 반영 (총 ${t.scores.tac}/6 VP)`);
}

// Primary Op: 선택 → 비공개 잠금 → TP 4 최종 공개 정산
function selectTeamPrimaryOp(teamKey, opType) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (!t.scores) t.scores = defaultTeamScores();
  if (t.scores.primaryLocked) {
    toastWarn('🔒 Primary Op가 이미 잠겨 있어 임의로 변경할 수 없습니다!');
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
    addBattleLog(`🔒 [${teamKey==='my'?'내 팀':'상대'}] Primary Op 비공개 선택 잠금 완료`);
    saveState();
    renderTokenHub();
    renderTracker();
    toast(`🔒 ${teamKey==='my'?'내 킬팀':'상대 팀'} Primary Op 비공개 잠금 완료! (게임 종료 시 공개)`);
  };
  if (state.tp > 1) {
    openConfirm('Primary Op 늦은 잠금 확인', '공식 룰상 Primary Op는 TP 1 시작 전에 비공개로 선택·잠금합니다. 지금 잠글까요?', doLock);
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
    addBattleLog(`🔓 [${teamKey==='my'?'내 팀':'상대'}] Primary Op 공개: ${nm} (+${s.primaryBonus} VP)`);
    saveState();
    renderTokenHub();
    renderTracker();
    toast(`🔓 Primary Op 공개: ${nm} (+${s.primaryBonus} VP 가산!)`);
  };
  if (state.tp < 4) {
    openConfirm('조기 공개 확인', `현재 TP ${state.tp}입니다. 공식 룰상 Primary Op는 TP 4 종료 후 최종 정산 시 공개합니다. 지금 공개할까요?`, doReveal);
  } else {
    doReveal();
  }
}

function unlockTeamPrimaryOp(teamKey) {
  openConfirm('Primary Op 잠금 해제 (오류 정정용)', '게임 규칙상 확정된 Primary Op는 변경할 수 없습니다. 입력 실수 정정 목적으로만 잠금을 해제할까요?', () => {
    const t = state.teams[teamKey];
    if (!t || !t.scores) return;
    t.scores.primaryLocked = false;
    t.scores.primaryRevealed = false;
    syncTeamVpTotals();
    saveState();
    renderTokenHub();
    renderTracker();
    toast('🔓 Primary Op 잠금이 해제되었습니다.');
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
  toast(`🔒 ${t.label} Kill Op 기준 인원: ${t.startingCount}명 고정`);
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
    toast(`💨 연막탄 사용! [📍 마커]에 연막 구역 #${num} (TP ${state.tp}) 자동 등록`);
  } else if (delta < 0 && prev > 0 && (item.isStun || item.id === 'stun')) {
    saveState();
    renderTokenHub();
    renderTracker();
    openStunGrenadeModal(teamKey);
    return;
  } else if (delta < 0 && prev > 0) {
    toast(`${item.icon || '🎒'} ${item.name} 사용 (잔여 ${item.count}/${item.max})`);
  }
  saveState();
  renderTokenHub();
  renderTracker();
}


// 2026년 12월 2일 공식 Balance Dataslate: 섬광탄(Stun Grenade) 유효 타겟 2+ / 그 외 3+
let stunGrenadeCtx = { throwerTeam: 'my', oppTeam: 'enemy', targetId: '', isValidTarget: true };

function openStunGrenadeModal(throwerTeam = 'my') {
  const oppTeam = throwerTeam === 'my' ? 'enemy' : 'my';
  const aliveOpp = (state.teams[oppTeam] && state.teams[oppTeam].operatives || []).filter(o => o.currentWounds > 0);
  stunGrenadeCtx = {
    throwerTeam,
    oppTeam,
    targetId: aliveOpp.length ? aliveOpp[0].id : '',
    isValidTarget: true
  };
  renderStunGrenadeModal();
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function renderStunGrenadeModal() {
  const { oppTeam, targetId, isValidTarget } = stunGrenadeCtx;
  const aliveOpp = (state.teams[oppTeam] && state.teams[oppTeam].operatives || []).filter(o => o.currentWounds > 0);
  const need = isValidTarget ? 2 : 3;
  document.getElementById('tr-title').textContent = '⚡ 섬광탄 (Stun Grenade · 26.12 패치)';
  document.getElementById('tr-body').innerHTML = `
    <div class="rule-alert-cyan" style="font-size:11.5px;line-height:1.45;">
      <b>📘 2026년 12월 공식 밸런스 패치 반영:</b><br>
      • 투척자의 <b>유효 타겟(Valid Target)</b>: <b>2+</b> 시 기절(APL -1)<br>
      • 유효 타겟이 아닌 대상(2" 반경 스플래시 등): <b>3+</b> 시 기절(APL -1)
    </div>
    <div class="space-y-2">
      <div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:3px;">대상 적 모델</div>
        <select onchange="stunGrenadeCtx.targetId=this.value;" style="min-height:36px;font-size:12px;">
          ${aliveOpp.length ? aliveOpp.map(o => `<option value="${o.id}" ${o.id===targetId?'selected':''}>${esc(o.name)} (${o.currentWounds}/${o.maxWounds}W)</option>`).join('') : '<option value="">생존 적 모델 없음</option>'}
        </select>
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-sm ${isValidTarget?'btn-emerald':''}" onclick="stunGrenadeCtx.isValidTarget=true;renderStunGrenadeModal();">🎯 유효 타겟 (2+)</button>
        <button type="button" class="btn btn-sm ${!isValidTarget?'btn-orange':''}" onclick="stunGrenadeCtx.isValidTarget=false;renderStunGrenadeModal();">🌫️ 비유효 타겟 (3+)</button>
      </div>
    </div>
    <div id="stun-dice-area"></div>
    <div id="stun-btn-area" class="grid-2">
      <button class="btn" onclick="closeTriggerModal()">닫기</button>
      <button class="btn btn-orange" ${!aliveOpp.length?'disabled':''} onclick="rollStunGrenadeTest(${need})">🎲 1D6 스턴 판정 (${need}+)</button>
    </div>`;
}

function rollStunGrenadeTest(need) {
  const { oppTeam, targetId } = stunGrenadeCtx;
  const target = targetId ? getOp(targetId, oppTeam) : null;
  const d = rollD6();
  const ok = d >= need;
  if (ok && target) {
    ensureOpStatusFields(target);
    target.statusTags.stunned = true;
    target.remAp = Math.min(getMaxAp(target), getRemAp(target));
    addBattleLog(`⚡ 섬광탄(${need}+) 1D6=${d} 성공! [${target.name}] 기절(APL -1) 부여`);
    saveState();
    renderTracker();
  } else {
    addBattleLog(`⚡ 섬광탄(${need}+) 1D6=${d} 실패 (${target ? target.name : '대상'})`);
    saveState();
  }
  document.getElementById('stun-dice-area').innerHTML = `
    <div class="dice-row"><div class="die ${ok?'die-crit':'die-miss'} die-anim"><span>${d}</span><span class="die-tag">${need}+ 판정</span></div></div>
    <div class="rule-alert text-center" style="font-size:12.5px;font-weight:800;${ok?'border-color:var(--emerald);background:var(--emerald-bg);color:#a7f3d0;':''}">
      ${ok ? `💫 스턴 성공! [${esc(target?target.name:'대상')}]에게 기절(APL -1) 자동 적용됨` : `🛡️ 스턴 저항 (${d} < ${need}) — 기절 미적용`}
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
  t.equip.push({ id: uid('eq'), name, icon: '🎒', count: cnt, max: cnt, desc: '커스텀 공용 장비', custom: true });
  saveState();
  renderTokenHub();
  toast(`🎒 '${name}' (${cnt}개) 추가됨`);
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
  toast(`🎨 ${t.label} ${t.operatives.length}명에 식별 색상·번호(1~${t.operatives.length}) 일괄 배정 완료!`);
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
  toast(removed > 0 ? `💨 만료된 연막 구역 ${removed}개 제거 완료` : '만료된 연막 구역이 없습니다.');
}

function addBoardMarker(label, icon) {
  if (!state.board) state.board = defaultBoardState();
  const cnt = state.board.markers.filter(m => m.label.startsWith(label)).length + 1;
  state.board.markers.push({ id: uid('mk'), label: `${label} #${cnt}`, icon, active: true, tpPlaced: state.tp });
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

  // 1) 미션 버전 선택 (Approved Ops 2024 vs 2026)
  const packHtml = `
    <div class="card space-y-2" style="padding:10px;">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:var(--emerald);font-weight:800;">📚 1. 미션 팩 버전 선택</span>
        <span class="badge ${pack.id==='2026'?'badge-emerald':'badge-cyan'}">${esc(pack.badge)}</span>
      </div>
      <div class="pack-seg pack-seg-3">
        <button type="button" class="${pack.id==='2024'?'active-2024':''}" onclick="setMissionPack('2024')">📘 2024</button>
        <button type="button" class="${pack.id==='2025'?'active-2025':''}" onclick="setMissionPack('2025')">📙 2025</button>
        <button type="button" class="${pack.id==='2026'?'active-2026':''}" onclick="setMissionPack('2026')">📗 2026 공식</button>
      </div>
      <div style="font-size:10.5px;color:var(--muted);">${esc(pack.desc)}</div>
    </div>`;

  // 2) Crit Op 미션 선택 및 [목표물 점령 / 미션 액션 / 점수 조건] 3단 분리 UI
  const teamLabel = tk === 'my' ? '🛡️ 내 킬팀' : (state.npoMode ? '🤖 NPO' : '⚔️ 상대 팀');
  let critDetailHtml = '';
  if (!critOp) {
    critDetailHtml = `
      <div class="cond-check-box" style="margin-top:6px;">
        <div class="cond-check-title">⚠️ 먼저 이번 게임의 Crit Op 미션을 선택하세요</div>
        <div style="font-size:11px;color:#fde68a;">미션을 선택해야 목표물 점령 · 미션 액션 · TP별 점수 획득 조건이 활성화됩니다.</div>
      </div>`;
  } else {
    const isSecure = critOp.id.startsWith('secure') || critOp.id.startsWith('sacred_ground');
    const isSacred = critOp.id.startsWith('sacred_ground');
    const isTx = critOp.id.startsWith('transmission') || critOp.id.startsWith('align_data_spirits') || critOp.id.startsWith('signal_pulse');
    const isOrb = critOp.id.startsWith('orb') || critOp.id.startsWith('unlock_archeotech');
    const isStake = critOp.id.startsWith('stake_claim');
    const isReboot = critOp.id.startsWith('reboot');
    const myClaims = (state.mission.critClaimed[tk] && state.mission.critClaimed[tk][tpKey]) || {};
    const actCnt = getTeamMissionActionCount(tk, state.tp);

    critDetailHtml = `
      <div class="space-y-2 mt-2">
        <!-- ① 목표물 점령 & 특수 상태 -->
        <div class="op-section-box space-y-2">
          <div class="flex items-center justify-between">
            <span class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">① 목표물 점령 조건</span>
            <span class="badge mono">${objs.filter(o=>o.owner===tk).length}/${objs.length} 점령</span>
          </div>
          <div style="font-size:11px;color:#cbd5e1;">${esc(critOp.controlRule)}</div>
          <div class="space-y-1">
            ${objs.map(o => `
              <div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:6px 8px;">
                <div class="flex items-center justify-between gap-1 mb-1">
                  <span style="font-size:11.5px;font-weight:800;color:#fff;">
                    📍 #${o.id}
                    ${isOrb && state.mission.orbObjId===o.id ? '<span class="badge badge-purple">🔮 오브</span>' : ''}
                    ${isReboot && state.mission.disabledObjId===o.id ? '<span class="badge badge-soft-red">⛔ 비활성</span>' : ''}
                    ${isSecure && o.securedBy!=='none' ? `<span class="badge ${o.securedBy==='my'?'badge-cyan':'badge-orange'}">${isSacred?'✨':'🔒'} ${o.securedBy==='my'?(isSacred?'내 성별':'내 확보'):(isSacred?'상대 성별':'상대 확보')}</span>` : ''}
                    ${isTx && o.tx ? '<span class="badge badge-emerald">📡 활성/정렬</span>' : ''}
                  </span>
                  <div class="flex gap-1">
                    ${isSecure ? `<button class="btn btn-xs ${o.securedBy===tk?'btn-emerald':''}" style="min-height:24px;padding:1px 6px;" onclick="setObjectiveSecured(${o.id},'${tk}')">${o.securedBy===tk?(isSacred?'✨ 성별됨':'✓ 확보됨'):(isSacred?'성별':'확보')}</button>` : ''}
                    ${isTx ? `<button class="btn btn-xs ${o.tx?'btn-emerald':''}" style="min-height:24px;padding:1px 6px;" onclick="toggleObjectiveTx(${o.id})">${o.tx?'📡 ON':'활성'}</button>` : ''}
                    ${isOrb ? `<button class="btn btn-xs ${state.mission.orbObjId===o.id?'btn-orange':''}" style="min-height:24px;padding:1px 6px;" onclick="setOrbObjective(${o.id})">${critOp.id.startsWith('unlock')?'🔑 토큰':'🔮 오브'}</button>` : ''}
                    ${isReboot ? `<button class="btn btn-xs ${state.mission.disabledObjId===o.id?'btn-red':''}" style="min-height:24px;padding:1px 6px;" onclick="setDisabledObjective(${o.id})">${state.mission.disabledObjId===o.id?'재부팅':'비활성'}</button>` : ''}
                    ${isStake ? `<button class="btn btn-xs ${state.mission.stakeTarget[tk]===o.id?'btn-orange':''}" style="min-height:24px;padding:1px 6px;" onclick="setStakeClaimTarget('${tk}',${o.id})">${state.mission.stakeTarget[tk]===o.id?'🚩 선포됨':'🚩 선포'}</button>` : ''}
                  </div>
                </div>
                <div class="obj-chip-row">
                  <button class="btn btn-xs ${o.owner==='none'?'btn-orange':''}" style="min-height:24px;font-size:10px;padding:1px;" onclick="setObjectiveOwner(${o.id},'none')">중립</button>
                  <button class="btn btn-xs ${o.owner==='my'?'btn-cyan':''}" style="min-height:24px;font-size:10px;padding:1px;" onclick="setObjectiveOwner(${o.id},'my')">🛡️ 내 팀</button>
                  <button class="btn btn-xs ${o.owner==='enemy'?'btn-red':''}" style="min-height:24px;font-size:10px;padding:1px;" onclick="setObjectiveOwner(${o.id},'enemy')">⚔️ 상대</button>
                  <button class="btn btn-xs ${o.owner==='contested'?'btn-ghost-orange':''}" style="min-height:24px;font-size:10px;padding:1px;" onclick="setObjectiveOwner(${o.id},'contested')">⚡ 경합</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- ② 미션 액션 -->
        <div class="op-section-box space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">② 미션 액션 ${critOp.missionAction ? `(${critOp.missionAction.ap} AP)` : '(전략 갬빗)'}</span>
            ${critOp.missionAction ? `
              <div class="flex items-center gap-1">
                <span class="mono" style="font-size:10.5px;color:#fde68a;">TP ${state.tp} 수행: <b>${actCnt}회</b></span>
                <button class="btn btn-xs" style="min-width:24px;min-height:24px;padding:0;" onclick="adjustMissionActionCount('${tk}',-1)">-</button>
                <button class="btn btn-xs btn-ghost-orange" style="min-width:24px;min-height:24px;padding:0;" onclick="adjustMissionActionCount('${tk}',1)">+1</button>
              </div>` : ''}
          </div>
          ${critOp.missionAction ? `
            <div style="font-size:11.5px;font-weight:800;color:#fff;">🎯 ${esc(critOp.missionAction.name)}</div>
            <div style="font-size:10.5px;color:#fca5a5;">제한: ${esc(critOp.missionAction.restriction)}</div>
            <div style="font-size:10.5px;color:#cbd5e1;">효과: ${esc(critOp.missionAction.effect)}</div>
          ` : `<div style="font-size:11px;color:#fde68a;">⚡ ${esc(critOp.strategyGambit || '별도 미션 액션 없음 (목표물 점령으로 수행)')}</div>`}
        </div>

        <!-- ③ 점수 획득 조건 (충족 시에만 지급!) -->
        <div class="op-section-box space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="mono" style="font-size:10px;color:var(--emerald);font-weight:800;">③ 점수 획득 조건 (${teamLabel} · TP ${state.tp})</span>
            <span class="badge badge-cyan mono">누적 ${sBreak.crit} / ${critOp.maxTotal} VP</span>
          </div>
          <div style="font-size:10.5px;color:var(--muted);">획득 시점: <b>${esc(critOp.scoringTiming)}</b></div>
          ${critOp.conditions.map(c => {
            const claimed = !!myClaims[c.id];
            const ev = evaluateCritCondition(tk, c, critOp, state.tp);
            const rowCls = claimed ? 'claimed' : (ev.met ? 'met' : 'blocked');
            return `
              <div class="op-cond-row ${rowCls}">
                <div class="flex-1" style="min-width:0;">
                  <div style="font-weight:800;color:#fff;">${esc(c.label)} <span class="badge badge-orange mono">+${c.vp} VP</span></div>
                  <div style="font-size:10px;color:${claimed?'#fde68a':(ev.met?'#6ee7b7':'#fca5a5')};margin-top:2px;">${claimed ? '✅ TP ' + state.tp + ' 점수 지급됨' : (ev.met ? '✓ ' : '⛔ ') + esc(ev.reason)}</div>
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
        <span class="mono" style="font-size:10.5px;color:var(--cyan);font-weight:800;">🎯 2. Crit Op 미션 (${esc(pack.short)})</span>
        <span class="badge mono">TP ${state.tp}</span>
      </div>
      <select onchange="selectCritOp(this.value)" style="min-height:38px;font-size:12.5px;font-weight:800;">
        <option value="">-- 먼저 Crit Op 미션을 선택하세요 --</option>
        ${pack.critOps.map(c => `<option value="${c.id}" ${critOp&&critOp.id===c.id?'selected':''}>${c.code}. ${esc(c.name)}</option>`).join('')}
      </select>
      ${critDetailHtml}
    </div>`;

  // 3) Tac Op 선택 · 추적 · 자동 점수 계산
  const recArchs = (typeof FACTION_ARCHETYPES !== 'undefined' && FACTION_ARCHETYPES[team.factionId]) ? FACTION_ARCHETYPES[team.factionId] : Object.keys(TAC_OP_ARCHETYPES);
  const curArch = sc.tacArchetype || recArchs[0] || 'security';
  const archTacOps = pack.tacOps.filter(x => x.archetype === curArch);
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
        <option value="">-- Tac Op 카드 선택 (${esc(TAC_OP_ARCHETYPES[curArch].name)}) --</option>
        ${archTacOps.map(x => `<option value="${x.id}" ${curTac&&curTac.id===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}
      </select>
      ${curTac ? `
        <div class="op-section-box space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span style="font-weight:900;font-size:12.5px;color:#fff;">${sc.tacRevealed ? '🔓' : '🔒'} ${esc(curTac.name)}</span>
            <button class="btn btn-xs ${sc.tacRevealed?'btn-emerald':'btn-ghost-orange'}" style="min-height:26px;" onclick="toggleTacRevealed('${tk}')">${sc.tacRevealed?'🔓 공개됨':'🔒 비공개 (공개하기)'}</button>
          </div>
          <div style="font-size:11px;color:#cbd5e1;line-height:1.45;">${esc(curTac.summary)}</div>
          <div style="font-size:10px;color:var(--muted);">• 공개 시점: <b>${esc(curTac.revealTiming)}</b> · 점수 시점: <b>${esc(curTac.scoringTiming)}</b></div>

          <!-- 조건 추적 카운터 (처치 · 목표물 · 위치 · 액션) -->
          <div class="tac-track-grid">
            ${[
              ['kills', '☠️ 처치', sBreak.deadCount],
              ['objectives', '📍 목표물', objs.filter(o=>o.owner===tk).length],
              ['positions', '🧭 위치', trk.positions],
              ['actions', '⚡ 액션', trk.actions]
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
            ${curTac.conditions.map(c => {
              const done = !!tacClaims[c.id];
              const lockedTp1 = state.tp < 2;
              const killMiss = c.minKills && sBreak.deadCount < c.minKills;
              const objMiss = c.minObj && objs.filter(o=>o.owner===tk).length < c.minObj;
              const blocked = !done && (lockedTp1 || killMiss || objMiss);
              const subMsg = done
                ? `✅ TP ${state.tp} 달성 (+${c.vp} VP)`
                : (lockedTp1 ? '🔒 TP 2부터 점수 획득 가능'
                  : (killMiss ? `⛔ 적 처치 필요 (${sBreak.deadCount}/${c.minKills}명)`
                    : (objMiss ? `⛔ 목표물 점령 필요 (${objs.filter(o=>o.owner===tk).length}/${c.minObj}개)`
                      : '✓ 전장 조건 확인됨 · 달성 시 터치해 +1 VP 반영')));
              return `
                <div class="op-cond-row ${done?'claimed':(blocked?'blocked':'met')}">
                  <div class="flex-1" style="min-width:0;">
                    <div style="font-weight:800;color:#fff;">${esc(c.label)} <span class="badge badge-orange mono">+${c.vp} VP</span></div>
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
          ${sc.primaryRevealed ? `🔓 공개됨 (+${sBreak.primaryBonus} VP)` : (sc.primaryLocked ? '🔒 비공개 잠금' : '선택 대기')}
        </span>
      </div>
      <div class="primary-meta-grid">
        <div class="primary-meta-pill">선택 시점<b>TP 1 시작 전</b></div>
        <div class="primary-meta-pill">공개 여부<b>${sc.primaryRevealed?'🔓 공개 완료':(sc.primaryLocked?'🔒 비공개 유지':'미확정')}</b></div>
        <div class="primary-meta-pill">점수 시점<b>TP 4 종료 후</b></div>
      </div>
      <div style="font-size:10.5px;color:#cbd5e1;">• ${esc(prMeta.scoringRule)}</div>

      ${!sc.primaryLocked ? `
        <div class="grid-3">
          ${[['crit','Crit Op'],['tac','Tac Op'],['kill','Kill Op']].map(([code, nm]) => `
            <button type="button" class="btn btn-xs ${sc.primary===code?'btn-orange':''}" style="min-height:34px;" onclick="selectTeamPrimaryOp('${tk}','${code}')">${nm}</button>
          `).join('')}
        </div>
        <button class="btn btn-sm btn-emerald w-full" ${!sc.primary?'disabled':''} onclick="lockTeamPrimaryOp('${tk}')">🔒 선택한 Primary Op 비공개 확정 &amp; 잠금</button>
      ` : (!sc.primaryRevealed ? `
        <div class="op-section-box text-center space-y-2">
          <div style="font-size:12px;font-weight:900;color:#e9d5ff;">🔒 Primary Op가 비공개로 잠겨 있습니다</div>
          <div style="font-size:10.5px;color:var(--muted);">게임 진행 중에는 임의로 변경할 수 없으며, TP 4 종료 후 공개 시 보너스 VP가 자동 가산됩니다.</div>
          <div class="grid-2">
            <button class="btn btn-xs btn-orange" onclick="revealTeamPrimaryOp('${tk}')">🔓 최종 공개 &amp; 보너스 정산</button>
            <button class="btn btn-xs btn-ghost-red" onclick="unlockTeamPrimaryOp('${tk}')">⚙️ 잠금 해제(정정)</button>
          </div>
        </div>
      ` : `
        <div class="op-section-box flex items-center justify-between gap-2">
          <div>
            <div style="font-size:12.5px;font-weight:900;color:#6ee7b7;">🔓 공개됨: ${esc(prNames[sc.primary] || sc.primary)} (+${sBreak.primaryBonus} VP)</div>
            <div style="font-size:10px;color:var(--muted);">선택한 Op 점수의 절반(올림)이 총 VP에 반영되었습니다.</div>
          </div>
          <button class="btn btn-xs btn-ghost-red shrink-0" onclick="unlockTeamPrimaryOp('${tk}')">재설정</button>
        </div>
      `)}
    </div>`;

  return `
    ${packHtml}
    <div class="seg-control">
      <button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="tokenHubState.opsTeam='my';renderTokenHub();">🛡️ 내 킬팀 기준</button>
      <button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="tokenHubState.opsTeam='enemy';renderTokenHub();">${state.npoMode?'🤖 NPO 기준':'⚔️ 상대 팀 기준'}</button>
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
        ? `🔓 ${prNames[s.primary]} (+${s.primaryBonus} VP)`
        : (s.primaryLocked ? '🔒 비공개 잠금 (TP 4 종료 시 공개)' : '⚠️ 미잠금 ([미션·Op]에서 선택)');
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
            <div style="font-size:9.5px;color:var(--muted);" class="truncate">${tac ? (tSc.tacRevealed ? esc(tac.name) : '🔒 비공개 선택됨') : 'Tac Op 미선택'}</div>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2" style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.4);border-radius:9px;padding:6px 9px;font-size:11px;">
          <div class="flex-1" style="min-width:0;">
            <b style="color:var(--emerald);">☠️ Kill Op 자동: ${s.kill} VP</b>
            <div style="font-size:10px;color:#cbd5e1;">적 처치 ${s.deadCount}/${s.enemyTotal} 🔒최초인원고정 (등급 ${s.killGrade}${s.killAdv?' +우세1':''})${s.nextKillNeed!==null?` · 다음 ${s.nextKillNeed}처치`:' · 최고 등급!'}</div>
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
            ? `<button class="btn btn-xs btn-orange shrink-0" style="min-height:24px;" onclick="revealTeamPrimaryOp('${k}')">🔓 공개</button>`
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
          <div style="font-weight:900;font-size:12.5px;color:#fff;" class="truncate">${critOp ? `🎯 ${esc(critOp.name)}` : '⚠️ 미션 미선택 — [미션·Op] 탭에서 먼저 선택하세요'}</div>
        </div>
        <button class="btn btn-xs btn-orange shrink-0" onclick="switchTokenHubTab('mission')">🎯 미션·조건 기록</button>
      </div>
      <div class="card flex items-center justify-between" style="padding:10px 14px;background:var(--deep);">
        <div class="text-center flex-1">
          <div style="font-size:10px;color:var(--cyan);font-weight:800;">🛡️ 내 킬팀</div>
          <div class="mono" style="font-size:24px;font-weight:900;color:#fff;">${myS.total}</div>
        </div>
        <div class="mono" style="font-size:12px;color:var(--dim);font-weight:900;">VS · TP ${state.tp}</div>
        <div class="text-center flex-1">
          <div style="font-size:10px;color:var(--orange);font-weight:800;">${state.npoMode?'🤖 NPO':'⚔️ 상대 킬팀'}</div>
          <div class="mono" style="font-size:24px;font-weight:900;color:#fff;">${enS.total}</div>
        </div>
      </div>
      ${buildTeamScoreCard('my', `🛡️ 내 킬팀 (${esc(state.teams.my.label)})`, myS, '#06b6d4')}
      ${buildTeamScoreCard('enemy', `${state.npoMode?'🤖':'⚔️'} 상대 팀 (${esc(state.teams.enemy.label)})`, enS, '#f59e0b')}
      <div class="text-right">
        <button class="btn btn-xs" onclick="tokenHubState.showManualOffset=!tokenHubState.showManualOffset;renderTokenHub();">${tokenHubState.showManualOffset?'수동 보정 숨기기':'⚙️ 특수 룰 수동 보정'}</button>
      </div>
    `;
  } else if (tokenHubState.tab === 'equip') {
    const tk = tokenHubState.equipTeam;
    const team = state.teams[tk];
    if (!Array.isArray(team.equip)) team.equip = defaultTeamEquip();

    body.innerHTML = `
      <div class="seg-control">
        <button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="tokenHubState.equipTeam='my';renderTokenHub();">🛡️ 내 킬팀 장비</button>
        <button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="tokenHubState.equipTeam='enemy';renderTokenHub();">⚔️ 상대 팀 장비</button>
      </div>

      <div class="space-y-2">
        ${team.equip.map(eq => `
          <div class="action-card ${eq.count===0?'blocked':''}" style="padding:10px;">
            <div class="flex items-center justify-between gap-2">
              <div class="flex-1" style="min-width:0;">
                <div style="font-weight:800;font-size:13px;color:#fff;">${esc(eq.icon||'🎒')} ${esc(eq.name)} <span class="badge ${eq.count>0?'badge-emerald':'badge-soft-red'} mono">${eq.count} / ${eq.max}</span></div>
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
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">🎨 테이블탑 모델 식별 색상·번호 일괄 배정</div>
        <div style="font-size:11px;color:var(--muted);">오더 토큰 없이 전장 모델과 앱 카드를 1초 만에 매칭할 수 있도록 팀 전체에 고유 색상 점과 번호(1~N)를 한 번에 배정합니다.</div>
        <div class="grid-2">
          <button class="btn btn-xs btn-cyan" onclick="autoAssignModelMarkers('${tk}')">🎨 색상·번호 자동 배정</button>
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
          <span class="mono" style="font-size:11px;color:var(--orange);font-weight:800;">🎯 목표물 (Objective) 점령 현황</span>
          <button class="btn btn-xs btn-ghost-cyan" onclick="addBoardObjective()">+ 목표물</button>
        </div>
        <div class="space-y-2">
          ${objs.map(o => `
            <div style="background:var(--deep);border:1px solid var(--border);border-radius:10px;padding:8px;">
              <div class="flex items-center justify-between mb-2">
                <span style="font-weight:800;font-size:12px;color:#fff;">📍 ${esc(o.label)} ${o.securedBy&&o.securedBy!=='none'?`<span class="badge badge-emerald">🔒 확보</span>`:''} ${o.tx?'<span class="badge badge-cyan">📡 송신</span>':''}</span>
                ${objs.length > 1 ? `<button class="btn btn-xs btn-ghost-red" style="min-height:22px;padding:0 6px;" onclick="removeBoardObjective(${o.id})">✕</button>` : ''}
              </div>
              <div class="obj-chip-row">
                <button class="btn btn-xs ${o.owner==='none'?'btn-orange':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'none')">중립</button>
                <button class="btn btn-xs ${o.owner==='my'?'btn-cyan':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'my')">🛡️ 내 팀</button>
                <button class="btn btn-xs ${o.owner==='enemy'?'btn-red':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'enemy')">⚔️ 상대</button>
                <button class="btn btn-xs ${o.owner==='contested'?'btn-ghost-orange':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'contested')">⚡ 경합</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="flex items-center justify-between gap-1">
          <span class="mono" style="font-size:11px;color:var(--cyan);font-weight:800;">🌫️ 연막 구역 (Smoke · 현재 TP ${state.tp})</span>
          <div class="flex gap-1">
            ${expCnt > 0 ? `<button class="btn btn-xs btn-red" onclick="clearExpiredSmokes()">💨 만료(${expCnt}) 제거</button>` : ''}
            <button class="btn btn-xs btn-ghost-cyan" onclick="addSmokeZone()">+ 연막</button>
          </div>
        </div>
        ${smokes.length ? smokes.map(s => {
          const expired = s.tpPlaced < state.tp;
          return `
            <div class="action-card ${expired ? 'smoke-expired' : ''}" style="padding:8px 10px;">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <div style="font-weight:800;font-size:12px;color:#fff;">🌫️ ${esc(s.label)} <span class="badge mono">TP ${s.tpPlaced} 투척</span></div>
                  ${expired ? `<div style="font-size:10px;color:#fca5a5;font-weight:800;margin-top:2px;">⚠️ 이전 TP 연막 — 이번 TP 준비 단계 소멸 대상!</div>` : `<div style="font-size:10px;color:var(--muted);margin-top:2px;">반경 1" 시야 방해(Obscured) 활성 중</div>`}
                </div>
                <button class="btn btn-xs btn-ghost-red shrink-0" onclick="removeSmokeZone('${s.id}')">제거</button>
              </div>
            </div>`;
        }).join('') : `<div style="font-size:11px;color:var(--dim);text-align:center;padding:6px;">활성화된 연막 구역이 없습니다. (공용 장비에서 연막탄 사용 시 자동 등록)</div>`}
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span class="mono" style="font-size:11px;color:var(--emerald);font-weight:800;">💣 지뢰 · 강하 · 특수 마커</span>
          <div class="flex gap-1">
            <button class="btn btn-xs btn-ghost-orange" onclick="addBoardMarker('지뢰','💣')">+ 지뢰</button>
            <button class="btn btn-xs btn-ghost-cyan" onclick="addBoardMarker('강하 마커','🪂')">+ 강하</button>
            <button class="btn btn-xs" onclick="addBoardMarker('특수 마커','📡')">+ 마커</button>
          </div>
        </div>
        ${markers.length ? markers.map(m => `
          <div class="action-card ${m.active ? '' : 'blocked'}" style="padding:8px 10px;">
            <div class="flex items-center justify-between gap-2">
              <div style="font-weight:800;font-size:12px;color:#fff;">${esc(m.icon||'📍')} ${esc(m.label)} <span class="badge ${m.active?'badge-emerald':'badge-soft-red'}">${m.active?'설치됨':'기폭/해제'}</span></div>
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

function openConfirm(title, msg, cb) {
  document.getElementById('cf-title').textContent = title;
  document.getElementById('cf-msg').textContent = msg;
  confirmCb = cb;
  document.getElementById('cf-ok').onclick = () => {
    const fn = confirmCb;
    closeConfirm();
    if (fn) fn();
  };
  document.getElementById('modal-confirm').classList.remove('hidden');
}
function closeConfirm() {
  document.getElementById('modal-confirm').classList.add('hidden');
  confirmCb = null;
}

let toastTimer = null;
function toast(msg) {
  const wrap = document.getElementById('toast-wrap');
  wrap.innerHTML = `<div class="toast">${esc(msg)}</div>`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { wrap.innerHTML = ''; }, 2400);
}
function toastWarn(msg) {
  const wrap = document.getElementById('toast-wrap');
  wrap.innerHTML = `<div class="toast toast-warn">${esc(msg)}</div>`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { wrap.innerHTML = ''; }, 2800);
}

// ============================================================================


// ============================================================================

// ============================================================================
// 13-B. 전역 1단계 되돌리기 · 다중 선택 모달 · Wake Lock · 대기 정렬 · 전황 복사 · 전투 로그
// ============================================================================
const undoStack = [];
const MAX_UNDO_STEPS = 12;

function pushUndo(label) {
  try {
    const snap = clone(state);
    snap.snapshots = null; // 저장 슬롯은 되돌리기에서 제외해 경량화
    undoStack.push({ label: label || '직전 행동', data: snap });
    if (undoStack.length > MAX_UNDO_STEPS) undoStack.shift();
    updateGlobalUndoButton();
  } catch (e) {}
}

function updateGlobalUndoButton() {
  const btn = document.getElementById('btn-global-undo');
  if (!btn) return;
  btn.disabled = undoStack.length === 0;
  btn.title = undoStack.length ? `직전 상태 되돌리기: ${undoStack[undoStack.length - 1].label}` : '되돌릴 기록 없음';
}

function openUndoScopeModal() {
  const ctx = opControlCtx;
  const op = ctx ? getOp(ctx.opId, ctx.teamKey) : null;
  const lastAct = (op && Array.isArray(op.actionsUsed) && op.actionsUsed.length) ? op.actionsUsed[op.actionsUsed.length - 1] : '';
  const globalLast = undoStack.length ? undoStack[undoStack.length - 1].label : '';
  const btns = [];
  if (op && !isTeamTurnLocked(ctx.teamKey)) {
    btns.push({
      label: lastAct ? `↩️ 직전 행동만 취소 ('${lastAct}' 되돌림 · AP 복구)` : '↩️ 직전 행동 취소 (현재 기록 없음)',
      cls: lastAct ? 'btn-cyan' : '',
      onClick: () => { if (lastAct) undoLastAction(); else toast('되돌릴 직전 행동이 없습니다.'); }
    });
    btns.push({
      label: `↺ [${op.name}] 이번 활성화 전체 취소 (시작 시점 AP·무장 복구)`,
      cls: 'btn-ghost-orange',
      onClick: () => {
        if (op.actSnapshot) cancelOpActivationAndClose(ctx.teamKey, op.id);
        else resetOpActivationAp();
      }
    });
    if (op.currentWounds > 0 && getRemAp(op) > 0) {
      btns.push({
        label: `➖ 수동 AP 보정: -1 AP 차감 (현재 ${getRemAp(op)} → ${getRemAp(op) - 1} AP)`,
        cls: '',
        onClick: () => adjustOpRemAp(-1)
      });
    }
    if (op.currentWounds > 0 && getRemAp(op) < getMaxAp(op)) {
      btns.push({
        label: `➕ 수동 AP 보정: +1 AP 복구 (현재 ${getRemAp(op)} → ${getRemAp(op) + 1} AP)`,
        cls: '',
        onClick: () => adjustOpRemAp(1)
      });
    }
  }
  btns.push({
    label: globalLast ? `⏮️ 이전 게임 상태 복구 ('${globalLast}' · ${undoStack.length}건)` : '⏮️ 이전 게임 상태 복구 (기록 없음)',
    cls: globalLast ? 'btn-ghost-red' : '',
    onClick: () => performGlobalUndo()
  });
  btns.push({ label: '닫기', cls: '', onClick: () => {} });

  openChoiceModal(
    '↩️ 행동 취소 · 상태 복구 범위 선택',
    '• 직전 행동 취소: 방금 수행한 이동/공격 1개만 AP 복구\n• 활성화 전체 취소: 이 요원의 이번 턴 전체 초기화\n• 이전 게임 상태 복구: 피해·턴 전환 포함 전장 전체 1단계 복구',
    btns
  );
}

function performGlobalUndo() {
  if (!undoStack.length) { toast('되돌릴 기록이 없습니다.'); return; }
  const entry = undoStack.pop();
  const keepSnaps = Array.isArray(state.snapshots) ? state.snapshots : [null, null, null];
  state = entry.data;
  state.snapshots = keepSnaps;
  saveState();
  if (opControlCtx) closeOpControlModal();
  if (combat) closeCombatModal();
  renderTracker();
  updateGlobalUndoButton();
  toast(`↩️ 되돌림: ${entry.label}`);
}

let choiceCallbacks = [];
function openChoiceModal(title, msg, buttons) {
  document.getElementById('ch-title').textContent = title || '선택';
  document.getElementById('ch-msg').textContent = msg || '';
  choiceCallbacks = (buttons || []).map(b => b.onClick || null);
  document.getElementById('ch-btns').innerHTML = (buttons || []).map((b, i) => `
    <button class="btn ${b.cls || ''} w-full" style="min-height:44px;font-size:13px;" onclick="runChoiceAction(${i})">${esc(b.label)}</button>
  `).join('');
  document.getElementById('modal-choice').classList.remove('hidden');
}
function runChoiceAction(idx) {
  const fn = choiceCallbacks[idx];
  closeChoiceModal();
  if (fn) fn();
}
function closeChoiceModal() {
  document.getElementById('modal-choice').classList.add('hidden');
  choiceCallbacks = [];
}

function getSortedOperatives(ops, teamKey) {
  if (!Array.isArray(ops)) return [];
  if (state.sortReadyFirst === false) return ops;
  return ops.map((op, idx) => {
    let rank = 1;
    if (op.currentWounds <= 0) rank = 3;
    else if (isOpInProgress(op, teamKey)) rank = 0;
    else if (op.ready) rank = 1;
    else rank = 2;
    return { op, idx, rank };
  }).sort((a, b) => (a.rank - b.rank) || (a.idx - b.idx)).map(x => x.op);
}

function toggleSortReadyFirst() {
  state.sortReadyFirst = state.sortReadyFirst === false ? true : false;
  saveState();
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
  renderTracker();
  toast(state.sortReadyFirst ? '⇅ 대기 요원 상단 자동 정렬 켜짐' : '⇅ 원래 편성 순서로 표시');
}

function toggleCompactCards() {
  state.compactCards = !state.compactCards;
  saveState();
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
  renderTracker();
  toast(state.compactCards ? '▤ 간편 카드 모드 ON (다수 팩션 2줄 압축)' : '▤ 기본 카드 모드 복귀');
}

function toggleAutoSwitchTeam() {
  state.autoSwitchTeam = state.autoSwitchTeam === false ? true : false;
  saveState();
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
  toast(state.autoSwitchTeam ? '⇄ 턴 종료 시 상대 팀 탭 자동 전환 ON' : '⇄ 팀 탭 수동 전환 모드');
}

// 화면 꺼짐 방지 (Screen Wake Lock API)
let wakeLockSentinel = null;
let wakeLockWanted = false;

async function acquireWakeLock() {
  if (!('wakeLock' in navigator)) return false;
  try {
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
    return true;
  } catch (e) {
    return false;
  }
}

async function toggleWakeLock() {
  if (!('wakeLock' in navigator)) {
    toastWarn('⚠️ 이 브라우저는 화면 꺼짐 방지(Wake Lock)를 지원하지 않습니다.');
    return;
  }
  wakeLockWanted = !wakeLockWanted;
  if (wakeLockWanted) {
    const ok = await acquireWakeLock();
    if (!ok) { wakeLockWanted = false; toastWarn('⚠️ 화면 꺼짐 방지를 활성화할 수 없습니다.'); }
    else toast('☀️ 화면 꺼짐 방지 켜짐 (게임 중 화면이 꺼지지 않습니다)');
  } else {
    if (wakeLockSentinel) { try { await wakeLockSentinel.release(); } catch (e) {} wakeLockSentinel = null; }
    toast('🌙 화면 꺼짐 방지 꺼짐');
  }
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wakeLockWanted && !wakeLockSentinel) {
    acquireWakeLock();
  }
});

// 미니 전투 로그 (최근 30건) & 1탭 전황 복사
function addBattleLog(text) {
  if (!Array.isArray(state.battleLog)) state.battleLog = [];
  const d = new Date();
  const time = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  state.battleLog.unshift({ tp: state.tp, time, text });
  if (state.battleLog.length > 30) state.battleLog.length = 30;
}

function openBattleLogModal() {
  const logs = Array.isArray(state.battleLog) ? state.battleLog : [];
  const body = document.getElementById('bl-body');
  if (!logs.length) {
    body.innerHTML = `<div class="card text-center" style="padding:24px 12px;color:var(--dim);font-size:12px;">아직 기록된 전투 로그가 없습니다.<br>이동·공격·피해·턴 종료 시 자동으로 기록됩니다.</div>`;
  } else {
    body.innerHTML = logs.map(item => `
      <div class="log-item">
        <span class="badge mono shrink-0">TP${item.tp}</span>
        <div class="flex-1" style="min-width:0;color:var(--text);">${esc(item.text)}</div>
        <span class="mono shrink-0" style="font-size:10px;color:var(--dim);">${esc(item.time)}</span>
      </div>
    `).join('');
  }
  document.getElementById('modal-battle-log').classList.remove('hidden');
}
function closeBattleLogModal() { document.getElementById('modal-battle-log').classList.add('hidden'); }
function clearBattleLog() {
  state.battleLog = [];
  saveState();
  openBattleLogModal();
  toast('🗑️ 전투 로그를 비웠습니다.');
}

function buildBattleSummaryText() {
  const fmtTeam = (k, icon) => {
    const t = state.teams[k];
    const vp = getTeamScoreBreakdown(k);
    const extra = [];
    if (t.factionId === 'nemesis_claw') extra.push(`예지 ${t.prescience||0}pt`);
    if (t.ruleOption) extra.push(t.ruleOption);
    const opsTxt = (t.operatives || []).map(o => {
      const dead = o.currentWounds <= 0;
      const ord = o.order === 'engage' ? '교전' : '은신';
      const st = dead ? '전투불능' : (isOpInProgress(o, k) ? `행동중(${getRemAp(o)}AP)` : (o.ready ? `대기(${getRemAp(o)}AP)` : '완료'));
      const tags = [];
      if (o.statusTags) {
        if (o.statusTags.cover) tags.push('엄폐');
        if (o.statusTags.vantage) tags.push('고지대');
        if (o.statusTags.guard) tags.push('경계');
        if (o.statusTags.stunned) tags.push('기절');
        if (o.statusTags.poisoned) tags.push('독성');
        if (o.statusTags.carrying) tags.push('마커');
      }
      const tagStr = tags.length ? ` [${tags.join(',')}]` : '';
      return `  - ${o.name}: ${o.currentWounds}/${o.maxWounds}W | ${ord} | ${st}${tagStr}`;
    }).join('\n');
    return `${icon} ${t.label} (CP ${t.cp} / VP ${vp.total}${extra.length ? ' / ' + extra.join(' · ') : ''})\n${opsTxt || '  (배치 모델 없음)'}`;
  };

  const pack = getActiveOpsPack();
  const critOp = getActiveCritOp();
  const missionHdr = critOp ? `${pack.name} · ${critOp.name}` : `${pack.name} · 미션 미선택`;
  const turnStr = state.turnOwner === 'my' ? '내 킬팀 차례' : (state.turnOwner === 'enemy' ? (state.npoMode ? 'NPO 차례' : '상대 킬팀 차례') : '자유/대기');
  const recent = (state.battleLog || []).slice(0, 5).map(l => `  • [TP${l.tp}] ${l.text}`).join('\n');
  return [
    `[킬팀 전황 요약 | TP ${state.tp} | ${turnStr} | ${missionHdr}]`,
    fmtTeam('my', '🛡️ 내 팀:'),
    fmtTeam('enemy', state.npoMode ? '🤖 NPO:' : '⚔️ 상대 팀:'),
    recent ? `📜 최근 기록:\n${recent}` : ''
  ].filter(Boolean).join('\n\n');
}

async function copyBattleSummary() {
  const txt = buildBattleSummaryText();
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(txt);
      toast('📋 현재 전황이 클립보드에 복사되었습니다! 채팅에 바로 붙여넣으세요.');
      return;
    }
  } catch (e) {}
  // Fallback copy
  try {
    const ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('📋 현재 전황이 복사되었습니다!');
  } catch (e) {
    openChoiceModal('📋 전황 요약 (직접 복사)', txt, [{ label: '닫기', cls: 'btn-cyan', onClick: () => {} }]);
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
    marksman: { id:'marksman', name:'사격형 (Marksman)', icon:'🎯', color:'#06b6d4', rule:'엄폐·고지대를 확보하며 유효 타겟 사격(Shoot)을 최우선으로 합니다.' },
    brawler: { id:'brawler', name:'돌격형 (Brawler)', icon:'🪓', color:'#ef4444', rule:'최단 경로로 돌격(Charge)하여 근접(Fight)으로 플레이어를 압박합니다.' },
    red_terror_hunt: { id:'red_terror_hunt', name:'레드 테러 (HUNT)', icon:'🦂', color:'#f59e0b', rule:'가장 가까운/취약한 플레이어를 사냥하며 Swallow Whole 치명타를 노립니다.' },
    red_terror_lurk: { id:'red_terror_lurk', name:'레드 테러 (LURK)', icon:'🕳️', color:'#a855f7', rule:'선공 교전을 피하고 지하 잠복(Underground)과 재생 토큰 회복을 최우선으로 합니다.' }
  };
  return map[arch] || map.marksman;
}

function evaluateNpoBehavior(arch, sit, op = null) {
  const meta = getNpoArchetypeMeta(arch);
  const injNote = sit.isInjured ? ' (⚠️ 부상 상태: 재배치/돌격 이동력 -2" · 명중 요구치 +1 악화)' : '';
  const effMove = Math.max(2, (parseInt(String((op && op.m) || '6"').match(/\d+/)?.[0] || '6', 10)) - (sit.isInjured ? 2 : 0));

  if (arch === 'red_terror_lurk') {
    if (sit.inEngagement) {
      return {
        order: '은신(Conceal) 유지',
        plan: ['1) 후퇴(Fall Back · 2AP) 또는 지하 잠복 가능 위치로 이탈', '2) 잠복(Burrow)으로 지하 이동 + 재생 토큰 확보'],
        why: `현재 LURK(잠복/후퇴) 모드입니다. 공식 규칙상 LURK 상태의 레드 테러는 선공 사격/근접을 하지 않으며, 통제 범위(가로 1"/세로 6")에서 벗어나 지하로 숨어 재생하는 것을 최우선으로 합니다.${injNote}`,
        priorityStep: 'LURK 1순위: 교전 회피 → 지하 잠복'
      };
    }
    return {
      order: '은신(Conceal) 유지',
      plan: [`1) 재배치(${effMove}")로 플레이어 시야 밖/엄폐 뒤 이동`, '2) 지하 잠복(1AP) 수행 → 땅굴 마커 배치 & 재생 토큰 +1'],
      why: `LURK 모드는 생존 본능이 발동해 사냥을 중단하고 회복하는 단계입니다. 전장에 남아 맞기보다 지하로 잠복해 재생 토큰을 쌓은 뒤 다시 HUNT로 기습하는 것이 NPO 최우선 규칙입니다.${injNote}`,
      priorityStep: 'LURK 1순위: 시야 이탈 → 지하 잠복 & 재생'
    };
  }

  if (arch === 'red_terror_hunt') {
    if (sit.inEngagement) {
      return {
        order: '교전(Engage)',
        plan: ['1) 근접(Fight · 1AP) — 사이드 탈론 & 아귀(6A 3+ 4/6 · Swallow Whole*)', '2) 처치 후 여유 AP가 있으면 가장 가까운 다음 플레이어 쪽으로 재배치/돌격'],
        why: `HUNT 모드의 레드 테러는 이미 통제 범위(가로 1"/세로 6")에 적이 있으므로 즉시 근접전으로 Swallow Whole(치명타 즉사+회복)을 노립니다.${injNote}`,
        priorityStep: 'HUNT 1순위: 통제 범위 내 즉시 근접(Fight)'
      };
    }
    if (sit.canReachCharge) {
      return {
        order: '교전(Engage)',
        plan: [`1) 돌격(Charge · ${effMove + 2}")으로 가장 가까운 플레이어 통제 범위 진입`, '2) 근접(Fight · 1AP) 즉시 실행 (스캔 마커 보유자 최우선 표적)'],
        why: `돌격 사거리(${effMove + 2}") 안에 플레이어가 있으므로 최단 경로 돌격 후 근접 공격을 가합니다. 미션 03 등에서는 스캔 마커를 든 모델이 최우선 표적입니다.${injNote}`,
        priorityStep: 'HUNT 2순위: 사거리 내 돌격 → 근접'
      };
    }
    return {
      order: '교전(Engage)',
      plan: [`1) 재배치(${effMove}") + 대시(3")로 가장 가까운 플레이어에게 최대 접근`, '2) 3" 이내 접근 시 집게 꼬리(Pincer Tail · Seek) 사격 가능'],
      why: `현재 돌격 거리가 닿지 않으므로 최대 이동(${effMove}"+3")으로 다음 활성화에 돌격할 거리를 좁히며, 3" 내에 들어오면 은신을 무시하는 집게 꼬리(Seek)로 압박합니다.${injNote}`,
      priorityStep: 'HUNT 3순위: 최대 접근 (+3" 내 집게 꼬리)'
    };
  }

  if (arch === 'brawler') {
    if (sit.inEngagement) {
      return {
        order: '교전(Engage)',
        plan: ['1) 근접(Fight · 1AP) 즉시 실행 (앱이 타격/패리 자동 선택)', '2) 적을 처치했다면 남은 AP로 다음 적 또는 목표물 향해 재배치/대시'],
        why: `돌격형(Brawler) NPO는 근접 교전(1" 이내) 중일 때 후퇴하지 않고 즉시 근접전(Fight)을 벌여 플레이어에게 피해를 누적시키는 것이 1순위 행동입니다.${injNote}`,
        priorityStep: 'Brawler 1순위: 근접 교전 중 즉시 Fight'
      };
    }
    if (sit.canReachCharge) {
      return {
        order: '교전(Engage)',
        plan: [`1) 돌격(Charge · ${effMove + 2}")으로 가장 가까운 플레이어 1" 통제 범위 진입`, '2) 근접(Fight · 1AP) 실행 (가장 가까운 적 · 체력 낮은 적 우선)'],
        why: `돌격 사거리(${effMove + 2}") 안에 적이 있으므로 사격보다 돌격+근접 연계를 우선합니다. 근접전으로 묶어 플레이어의 사격과 목표물 점령을 동시에 방해하기 때문입니다.${injNote}`,
        priorityStep: 'Brawler 2순위: 돌격(Charge) → 근접(Fight)'
      };
    }
    if (sit.hasValidTarget) {
      return {
        order: '교전(Engage)',
        plan: [`1) 재배치(${effMove}")로 가장 가까운 플레이어 방향 전진 (가능하면 엄폐 경유)`, '2) 보조 화기 사격(Shoot · 1AP) 또는 대시(3")로 거리 단축'],
        why: `돌격 거리가 닿지 않아 먼저 전진해야 합니다. 전진 후 유효 사격 타겟이 보이면 보조 화기로 견제하고, 다음 턴 확실한 돌격 각을 만듭니다.${injNote}`,
        priorityStep: 'Brawler 3순위: 전진 재배치 → 견제 사격/대시'
      };
    }
    return {
      order: sit.hasCoverAhead ? '은신(Conceal) 또는 교전' : '교전(Engage)',
      plan: [`1) 재배치(${effMove}") + 대시(3")로 ${sit.nearObjective ? '목표물 및 ' : ''}플레이어 쪽 최단 접근`, '2) 전방 엄폐 지형 뒤에 정지해 다음 턴 돌격 대기'],
      why: `현재 돌격도 사격도 불가능하므로 재배치+대시(2AP)로 거리를 최대로 좁히되, 이동 중 엄폐 뒤에 멈춰 아군 사격 피해를 최소화합니다.${injNote}`,
      priorityStep: 'Brawler 4순위: 엄폐 경유 최대 접근'
    };
  }

  // Marksman (사격형)
  if (sit.inEngagement) {
    return {
      order: '교전(Engage)',
      plan: ['1) 근접 피해로 처치 가능하면 근접(Fight · 1AP)', '2) 근접이 불리하면 후퇴(Fall Back · 2AP)로 1" 밖 엄폐 지점으로 이탈'],
      why: `사격형(Marksman)은 근접전보다 사격에 특화되어 있습니다. 적 체력이 매우 낮아 마무리할 수 있을 때만 근접하고, 그렇지 않으면 후퇴(2AP)해 다음 턴 사격 각을 확보합니다.${injNote}`,
      priorityStep: 'Marksman 1순위: 근접 이탈(Fall Back) 또는 마무리'
    };
  }
  if (sit.hasValidTarget) {
    return {
      order: '교전(Engage)',
      plan: ['1) 유효 사격 타겟(가장 가까운/부상 적은 적 우선)에게 사격(Shoot · 1AP)', `2) 남은 1AP로 ${sit.hasCoverAhead ? '가장 가까운 엄폐/고지대 뒤로 대시(3")/재배치' : (sit.nearObjective ? '목표물 2" 내 진입' : '사거리 유지 재배치')}`],
      why: `사격형(Marksman)은 현재 위치에서 유효 타겟을 쏠 수 있다면 교전(Engage) 오더로 사격을 최우선 실행합니다. 사격 후 남은 AP로 엄폐 뒤에 숨거나 목표물을 점령해 생존·득점을 동시에 챙깁니다.${injNote}`,
      priorityStep: 'Marksman 1순위: 사격(Shoot) → 엄폐/목표물 이동'
    };
  }
  return {
    order: sit.hasCoverAhead ? '교전(Engage) 또는 은신' : '교전(Engage)',
    plan: [`1) 재배치(${effMove}")로 유효 사선(LOS)이 열리는 엄폐·고지대 지점으로 이동`, '2) 사선이 열리면 즉시 사격(Shoot · 1AP) / 안 열리면 대시(3")로 목표물·엄폐 확보'],
    why: `현재 위치에서 유효 타겟이 없으므로 먼저 시야(LOS)가 확보되는 엄폐 지점으로 이동합니다. 사격형 NPO는 개활지로 무작정 돌진하지 않고 사선과 엄폐를 동시에 만족하는 지점을 우선 선택합니다.${injNote}`,
    priorityStep: 'Marksman 2순위: 사선+엄폐 확보 이동 → 사격'
  };
}

function buildNpoAutoManualHtml(isDevlan = false) {
  return `
    <div class="npo-split-grid">
      <div class="npo-auto-box">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:900;margin-bottom:4px;">🤖 앱이 자동 처리 (AUTO)</div>
        <div style="color:#cbd5e1;">
          • 방어 주사위 굴림 &amp; 엄폐·관통 상쇄 계산<br>
          • 근접전 타격(Strike)/패리(Parry) AI 결정 + 이유 해설<br>
          • 체력·부상·기절·Kill Op 점수 자동 갱신<br>
          ${isDevlan ? '• 데블란 1~13 덱 드로우 · 증원 주사위 · 대상 강조' : '• 교대 턴 전환 &amp; 대기 요원 상태 관리'}
        </div>
      </div>
      <div class="npo-manual-box">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:900;margin-bottom:4px;">✋ 플레이어가 수동 처리 (MANUAL)</div>
        <div style="color:#fde68a;">
          • 실제 테이블 위 미니어처 이동 및 엄폐 배치<br>
          • 자(인치)로 거리·1" 통제 범위·2" 목표물 실측<br>
          • 눈높이 시야선(LOS)·경/중엄폐·시야 방해 판정<br>
          • 아래 NPO 추천에 따라 조종 창에서 액션 클릭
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
        <span style="font-weight:900;font-size:12px;color:#e9d5ff;">${meta.icon} NPO AI: ${esc(meta.name)}</span>
        <button type="button" class="btn btn-xs btn-orange shrink-0" style="min-height:26px;" onclick="openNpoGuideModal('${op.id}')">🧠 상황별 이유·자동/수동</button>
      </div>
      <div style="font-size:11px;color:#fff;"><b>추천:</b> ${esc(quickRes.priorityStep)}</div>
      <div style="font-size:10.5px;color:#cbd5e1;">
        <span style="color:var(--cyan);font-weight:800;">🤖 자동:</span> 방어·근접AI·피해계산 ·
        <span style="color:var(--orange);font-weight:800;">✋ 수동:</span> 테이블 이동·거리·LOS 확인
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
        <button type="button" class="t-chip ${npoGuideState.sit.inEngagement?'active-orange':''}" onclick="toggleNpoGuideSit('inEngagement')">⚔️ 1" 근접 교전 중</button>
        <button type="button" class="t-chip ${npoGuideState.sit.hasValidTarget?'active-cyan':''}" onclick="toggleNpoGuideSit('hasValidTarget')">🎯 유효 사격 타겟 있음</button>
        <button type="button" class="t-chip ${npoGuideState.sit.canReachCharge?'active-orange':''}" onclick="toggleNpoGuideSit('canReachCharge')">⚡ 돌격 사거리(M+2") 내 적</button>
        <button type="button" class="t-chip ${npoGuideState.sit.hasCoverAhead?'active-cyan':''}" onclick="toggleNpoGuideSit('hasCoverAhead')">🛡️ 주변 엄폐 지형 있음</button>
        <button type="button" class="t-chip ${npoGuideState.sit.nearObjective?'active-purple':''}" onclick="toggleNpoGuideSit('nearObjective')">📍 목표물 근처</button>
        <button type="button" class="t-chip ${npoGuideState.sit.isInjured?'active-orange':''}" onclick="toggleNpoGuideSit('isInjured')">⚠️ 부상 (M -2" · 명중+1)</button>
      </div>
    </div>

    <div class="npo-reason-box space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span style="font-weight:900;font-size:13px;color:#fff;">🧠 추천 행동 &amp; 결정 이유 해설</span>
        <span class="badge badge-purple">${esc(res.priorityStep)}</span>
      </div>
      <div style="font-size:11.5px;color:#fde68a;"><b>권장 오더:</b> ${esc(res.order)}</div>
      <div class="op-section-box space-y-1" style="font-size:11.5px;color:#fff;">
        ${res.plan.map(p => `<div>• <b>${esc(p)}</b></div>`).join('')}
      </div>
      <div style="font-size:11.5px;color:#e9d5ff;line-height:1.55;">
        <b>왜 이 행동을 선택했나요?</b><br>${esc(res.why)}
      </div>
    </div>
  `;
}

// ============================================================================
// 13-E. 뒤로가기 종료 방지 (History API · 크롬/삼성인터넷 호환) · 자동 저장 (v6.6)
// ============================================================================
let backGuardSeq = 0;
let backGuardUserArmed = false;
let backGuardRearmTimer = null;
let allowAppExit = false;

function getCleanBaseUrl() {
  return window.location.href.split('#')[0];
}

function pushUserBackGuard(fromUserGesture = false) {
  if (allowAppExit) return;
  try {
    const base = getCleanBaseUrl();
    const curState = history.state;
    const alreadyGuarded = !!(curState && curState.ktGuard && window.location.hash === '#kt-guard');
    if (alreadyGuarded && (!fromUserGesture || backGuardUserArmed)) return;
    backGuardSeq += 1;
    history.pushState({ ktGuard: true, seq: backGuardSeq }, '', base + '#kt-guard');
    if (fromUserGesture) backGuardUserArmed = true;
  } catch (e) {}
}

function scheduleBackGuardRearm() {
  if (allowAppExit) return;
  if (backGuardRearmTimer) clearTimeout(backGuardRearmTimer);
  // 핵심 버그 수정: popstate가 1회 작동한 뒤 사용자 제스처 플래그를 반드시 초기화해야
  // 다음 터치 시 안드로이드 크롬/삼성 인터넷이 인정하는 새 방어 기록이 정상 재장전됨!
  backGuardUserArmed = false;
  backGuardRearmTimer = setTimeout(() => {
    backGuardRearmTimer = null;
    if (!allowAppExit) pushUserBackGuard(false);
  }, 0);
}

function setupExitAndSaveProtection() {
  // 페이지 로드 직후 루트 상태 정리
  try {
    history.replaceState({ ktRoot: true }, '', getCleanBaseUrl());
  } catch (e) {}

  // 모든 사용자 터치·클릭·키 입력 시점에 유효한 히스토리 가드(#kt-guard) 상시 재장전
  const armOnUserGesture = () => {
    if (allowAppExit) return;
    pushUserBackGuard(true);
  };
  window.addEventListener('pointerdown', armOnUserGesture, { capture: true, passive: true });
  window.addEventListener('click', armOnUserGesture, { capture: true, passive: true });
  window.addEventListener('touchend', armOnUserGesture, { capture: true, passive: true });
  window.addEventListener('keydown', armOnUserGesture, { capture: true, passive: true });

  // 방식 A: 전 페이지(메인 홈 · 킬팀 선택 · 로스터 픽창 · 운드표 · 데블란 · 가이드 · 튜토리얼 · 팝업) 뒤로가기 완전 차단
  window.addEventListener('popstate', () => {
    if (allowAppExit) return;
    saveState();
    scheduleBackGuardRearm();
    toastWarn('🔒 실수 방지를 위해 뒤로가기가 잠겨 있습니다. 화면 안의 버튼(← / ✕ / ☰)을 사용해 주세요.');
  });

  // 백그라운드 전환 / 페이지 숨김 시 즉시 자동 저장
  window.addEventListener('pagehide', () => { saveState(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveState();
  });

  // PC/모바일 실수 탭 닫기·새로고침 경고 (전투 또는 로스터 편성 중일 때)
  window.addEventListener('beforeunload', (e) => {
    saveState();
    if (isForceRefreshing || allowAppExit) return;
    const hasBattle = (state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0);
    const inRoster = (currentActiveView === 'roster');
    if (hasBattle || inRoster) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}

// 14. 초기화 (window.onload)
// ============================================================================
window.onload = function () {
  registerOfflineServiceWorker();
  initPortraitStore();
  setupExitAndSaveProtection();

  const hasAny = state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0;
  goToView('home');
  if (hasAny) {
    toast(`💾 진행 중이던 전투(TP ${state.tp})가 상단 [이어하기]에 준비되어 있습니다.`);
  }

  let lastUnfolded = isUnfolded();
  window.addEventListener('resize', () => {
    const now = isUnfolded();
    if (now !== lastUnfolded) {
      lastUnfolded = now;
      if (currentActiveView === 'tracker') renderTracker();
    }
  });
};

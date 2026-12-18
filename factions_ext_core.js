/* ============================================================================
   KILL TEAM 3RD (KT24) v6.70 - 확장 팩션 통합 레지스트리 (factions_ext_core.js)
   21개 신규 팩션의 데이터·플로이·토큰·교전 자동화·트래커 배너·TP 초기화 훅 관리
   ============================================================================ */

const EXTRA_FACTION_COMBAT = {};
const EXTRA_FACTION_FIREFIGHT_INSTANT = {};
const EXTRA_FACTION_EQUIP_WEAPONS = {};
const EXTRA_FACTION_TRACKER_BANNERS = {};
const EXTRA_FACTION_TP_RESET = {};
const EXTRA_FACTION_GAMBIT_NOTES = {};
const EXTRA_FACTION_SV_MOD = {};
const EXTRA_FACTION_MOVE_MOD = {};
const EXTRA_FACTION_ROSTER_CHECK = {};
const EXTRA_FACTION_INIT_TEAM = {};
const EXTRA_FACTION_OP_PILLS = {};
const EXTRA_FACTION_OP_CONTROL_PANEL = {};

function registerFactionPack(pack) {
  if (!pack || typeof pack !== 'object') return;
  if (pack.weapons && typeof W !== 'undefined') Object.assign(W, pack.weapons);
  if (pack.icons && typeof FACTION_ICONS !== 'undefined') Object.assign(FACTION_ICONS, pack.icons);
  if (pack.factions && typeof FACTIONS !== 'undefined') Object.assign(FACTIONS, pack.factions);
  if (pack.traits && typeof TRAIT_GLOSSARY !== 'undefined') Object.assign(TRAIT_GLOSSARY, pack.traits);
  if (pack.optionSummaries && typeof FACTION_OPTION_SUMMARIES !== 'undefined') Object.assign(FACTION_OPTION_SUMMARIES, pack.optionSummaries);
  if (Array.isArray(pack.weaponRulePatterns) && typeof WEAPON_RULE_PATTERNS !== 'undefined') {
    pack.weaponRulePatterns.forEach(p => WEAPON_RULE_PATTERNS.push(p));
  }
  if (Array.isArray(pack.combatAbilities) && typeof FACTION_COMBAT_ABILITIES !== 'undefined') {
    pack.combatAbilities.forEach(ab => FACTION_COMBAT_ABILITIES.push(ab));
  }
  if (pack.archetypes && typeof FACTION_ARCHETYPES !== 'undefined') Object.assign(FACTION_ARCHETYPES, pack.archetypes);
  if (pack.guides && typeof FACTION_GUIDES !== 'undefined') Object.assign(FACTION_GUIDES, pack.guides);
  if (pack.tagGlossary && typeof FACTION_TAG_GLOSSARY !== 'undefined') Object.assign(FACTION_TAG_GLOSSARY, pack.tagGlossary);
  if (pack.roleGuides && typeof OPERATIVE_ROLE_GUIDES !== 'undefined') Object.assign(OPERATIVE_ROLE_GUIDES, pack.roleGuides);
  if (pack.ploys && typeof FACTION_PLOYS !== 'undefined') Object.assign(FACTION_PLOYS, pack.ploys);
  if (pack.tokens && typeof KT_FACTION_TOKENS !== 'undefined') Object.assign(KT_FACTION_TOKENS, pack.tokens);
  if (pack.tokenGuides && typeof FACTION_TOKEN_GUIDES !== 'undefined') Object.assign(FACTION_TOKEN_GUIDES, pack.tokenGuides);

  if (pack.combat) Object.assign(EXTRA_FACTION_COMBAT, pack.combat);
  if (pack.firefightInstant) Object.assign(EXTRA_FACTION_FIREFIGHT_INSTANT, pack.firefightInstant);
  if (pack.equipWeapons) Object.assign(EXTRA_FACTION_EQUIP_WEAPONS, pack.equipWeapons);
  if (pack.trackerBanner) Object.assign(EXTRA_FACTION_TRACKER_BANNERS, pack.trackerBanner);
  if (pack.tpReset) Object.assign(EXTRA_FACTION_TP_RESET, pack.tpReset);
  if (pack.gambitNotes) Object.assign(EXTRA_FACTION_GAMBIT_NOTES, pack.gambitNotes);
  if (pack.svMod) Object.assign(EXTRA_FACTION_SV_MOD, pack.svMod);
  if (pack.moveMod) Object.assign(EXTRA_FACTION_MOVE_MOD, pack.moveMod);
  if (pack.rosterCheck) Object.assign(EXTRA_FACTION_ROSTER_CHECK, pack.rosterCheck);
  if (pack.initTeam) Object.assign(EXTRA_FACTION_INIT_TEAM, pack.initTeam);
  if (pack.opPills) Object.assign(EXTRA_FACTION_OP_PILLS, pack.opPills);
  if (pack.opControlPanel) Object.assign(EXTRA_FACTION_OP_CONTROL_PANEL, pack.opControlPanel);
}

function applyExtraFactionPloysAndEquipToCombat(ctx) {
  if (!ctx || typeof combat === 'undefined' || !combat) return;
  const atkFid = ctx.atkTeam && ctx.atkTeam.factionId;
  const defFid = ctx.defTeam && ctx.defTeam.factionId;
  if (atkFid && typeof EXTRA_FACTION_COMBAT[atkFid] === 'function') {
    try { EXTRA_FACTION_COMBAT[atkFid]({ ...ctx, side: 'atk', team: ctx.atkTeam }); } catch (e) {}
  }
  if (defFid && typeof EXTRA_FACTION_COMBAT[defFid] === 'function') {
    try { EXTRA_FACTION_COMBAT[defFid]({ ...ctx, side: 'def', team: ctx.defTeam }); } catch (e) {}
  }
}

function applyExtraFirefightPloyToActiveCombat(teamKey, ployId, ploy) {
  const fn = EXTRA_FACTION_FIREFIGHT_INSTANT[ployId];
  if (typeof fn === 'function') {
    try { fn(teamKey, ploy); } catch (e) {}
  }
}

function appendExtraFactionEquipWeapons(list, teamKey, op, mode, addIfMissing) {
  const team = state && state.teams && state.teams[teamKey];
  if (!team || !op) return;
  const fn = EXTRA_FACTION_EQUIP_WEAPONS[team.factionId];
  if (typeof fn === 'function') {
    try { fn(list, team, op, mode, addIfMissing); } catch (e) {}
  }
}

function renderExtraFactionRuleBanner(team, teamKey) {
  if (!team || !team.factionId) return '';
  const fn = EXTRA_FACTION_TRACKER_BANNERS[team.factionId];
  if (typeof fn === 'function') {
    try { return fn(team, teamKey) || ''; } catch (e) { return ''; }
  }
  return '';
}

function runExtraFactionTpReset(team, nextTp, prescNotes, who) {
  if (!team || !team.factionId) return;
  const fn = EXTRA_FACTION_TP_RESET[team.factionId];
  if (typeof fn === 'function') {
    try { fn(team, nextTp, prescNotes, who); } catch (e) {}
  }
}

function collectExtraFactionGambitNotes(team, who, gambitNotes) {
  if (!team || !team.factionId) return;
  const fn = EXTRA_FACTION_GAMBIT_NOTES[team.factionId];
  if (typeof fn === 'function') {
    try {
      const res = fn(team, who);
      if (Array.isArray(res)) res.forEach(s => { if (s) gambitNotes.push(s); });
      else if (res) gambitNotes.push(res);
    } catch (e) {}
  }
}

function getExtraFactionSvMod(op, ownerTeam, baseSv) {
  if (!ownerTeam || !ownerTeam.factionId) return null;
  const fn = EXTRA_FACTION_SV_MOD[ownerTeam.factionId];
  if (typeof fn === 'function') {
    try { return fn(op, ownerTeam, baseSv) || null; } catch (e) { return null; }
  }
  return null;
}

function getExtraFactionMoveMod(op, ownerTeam, baseMove) {
  if (!ownerTeam || !ownerTeam.factionId) return 0;
  const fn = EXTRA_FACTION_MOVE_MOD[ownerTeam.factionId];
  if (typeof fn === 'function') {
    try { return Number(fn(op, ownerTeam, baseMove)) || 0; } catch (e) { return 0; }
  }
  return 0;
}

function checkExtraFactionRosterLimit(f, tpl, key, draftObj, isAdd) {
  if (!f || !f.id) return '';
  const fn = EXTRA_FACTION_ROSTER_CHECK[f.id];
  if (typeof fn === 'function') {
    try { return fn(f, tpl, key, draftObj, isAdd) || ''; } catch (e) { return ''; }
  }
  return '';
}

function runExtraFactionInitTeam(team) {
  if (!team || !team.factionId) return;
  const fn = EXTRA_FACTION_INIT_TEAM[team.factionId];
  if (typeof fn === 'function') {
    try { fn(team); } catch (e) {}
  }
}

function appendExtraFactionOpPills(op, team, teamKey, livePills) {
  if (!team || !team.factionId || !Array.isArray(livePills)) return;
  const fn = EXTRA_FACTION_OP_PILLS[team.factionId];
  if (typeof fn === 'function') {
    try { fn(op, team, teamKey, livePills); } catch (e) {}
  }
}

function renderExtraFactionOpControlPanel(op, team, teamKey, readOnlyTurn, remAp) {
  if (!team || !team.factionId) return '';
  const fn = EXTRA_FACTION_OP_CONTROL_PANEL[team.factionId];
  if (typeof fn === 'function') {
    try { return fn(op, team, teamKey, readOnlyTurn, remAp) || ''; } catch (e) { return ''; }
  }
  return '';
}

// --- 확장 팩션 공용 인터랙티브 트래커/교전 헬퍼 ---
function extGetStore(team) {
  if (!team) return {};
  if (!team.extState || typeof team.extState !== 'object') team.extState = {};
  return team.extState;
}

function extAdjustCounter(teamKey, key, delta, min = 0, max = 99, label = '') {
  const t = state && state.teams && state.teams[teamKey];
  if (!t) return;
  const st = extGetStore(t);
  const cur = typeof st[key] === 'number' ? st[key] : min;
  st[key] = Math.max(min, Math.min(max, cur + delta));
  saveState();
  if (typeof renderTracker === 'function') renderTracker();
  if (typeof combat !== 'undefined' && combat && !document.getElementById('modal-combat').classList.contains('hidden')) {
    if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat();
  }
  if (label) toast(`${label}: ${st[key]}`);
}

function extResetCounter(teamKey, key, val, msg = '') {
  const t = state && state.teams && state.teams[teamKey];
  if (!t) return;
  const st = extGetStore(t);
  st[key] = val;
  saveState();
  if (typeof renderTracker === 'function') renderTracker();
  if (msg) toast(msg);
}

function extSetOption(teamKey, key, val, allowToggleOff = true) {
  const t = state && state.teams && state.teams[teamKey];
  if (!t) return;
  const st = extGetStore(t);
  st[key] = (allowToggleOff && st[key] === val) ? '' : val;
  saveState();
  if (typeof renderTracker === 'function') renderTracker();
  if (typeof combat !== 'undefined' && combat && !document.getElementById('modal-combat').classList.contains('hidden')) {
    if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat();
  }
}

function extToggleMultiOption(teamKey, key, val, maxCount = 2) {
  const t = state && state.teams && state.teams[teamKey];
  if (!t) return;
  const st = extGetStore(t);
  if (!Array.isArray(st[key])) st[key] = [];
  const idx = st[key].indexOf(val);
  if (idx >= 0) {
    st[key].splice(idx, 1);
  } else {
    if (st[key].length >= maxCount) {
      toastWarn(`최대 ${maxCount}개까지 선택할 수 있습니다.`);
      return;
    }
    st[key].push(val);
  }
  saveState();
  if (typeof renderTracker === 'function') renderTracker();
  if (typeof combat !== 'undefined' && combat && !document.getElementById('modal-combat').classList.contains('hidden')) {
    if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat();
  }
}

function extUseEquipFlagInCombat(flagKey, eqId, teamSide, label) {
  if (typeof combat === 'undefined' || !combat) return;
  if (combat[flagKey]) return;
  const teamKey = teamSide === 'def' ? combat.defTeam : combat.atkTeam;
  combat[flagKey] = true;
  if (eqId && typeof consumeTeamEquipOne === 'function') {
    consumeTeamEquipOne(teamKey, eqId, label || '전용 장비 발동');
  }
  if (typeof applyActivePloysAndEquipToCombat === 'function') applyActivePloysAndEquipToCombat();
  if (combat.atkDice && combat.atkDice.length > 0 && combat.mode === 'ranged') {
    if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
    if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
  }
  if (typeof renderCombat === 'function') renderCombat();
  if (label) toast(`${label} 적용!`);
}

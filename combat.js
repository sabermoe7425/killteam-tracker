/* ============================================================================
   KILL TEAM 3RD (KT24) v6.12 - 전투 해결기 & 주사위 모듈 (combat.js)
   사격·근접 전투 해결기 / 근접 대형 포커스 팝업 / 피격 반응 트리거 / 만능 주사위 트레이
   * 선행 로드 필수: data.js, app.js, tracker.js *
   ============================================================================ */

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
    markOfJustice: !!(state.teams[atkTeam].factionId === 'exaction_squad' && firstTarget && firstTarget.statusTags && firstTarget.statusTags.marked),
    ruthlessShoot: false,
    combatSupport: false, fearAura: !!(atkTags.aura || defTags.aura),
    shockBrutal: !!(firstWr.shock || firstWr.brutal), shockApplied: false,
    balancedUsed: false, ceaselessUsed: false, relentlessUsed: false,
    defBalancedUsed: false, defCeaselessUsed: false, defRelentlessUsed: false, defShockApplied: false,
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
  const exNoPen = !!(state.teams[combat.atkTeam].activeStratPloys && state.teams[combat.atkTeam].activeStratPloys.includes('ex_s3'));
  if (combat.mode === 'ranged' && combat.ruthlessShoot && !exNoPen) effHit += 1;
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
      if (aTeam.ruleOptionLocked && aTeam.ruleOption) {
        rows.push(`<div class="flex items-center gap-1"><span class="badge badge-orange">🔒 챕터 전술: ${esc(aTeam.ruleOption)}</span></div>`);
      } else {
        const tacs = ['명사수 (Sharpshooter)', '강인함 (Hardy)', '결투가 (Dueller)'];
        rows.push(`<div class="flex items-center gap-1" style="overflow-x:auto;"><span class="badge badge-orange">⚔️ 전술</span>${tacs.map(s => `<button type="button" class="status-chip ${aTeam.ruleOption===s?'on-cyan':''}" onclick="setFactionRuleOption('${jsStr(s)}','${combat.atkTeam}');renderCombat();">${esc(s)}</button>`).join('')}</div>`);
      }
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
                  <span>SV${esc(typeof getEffectiveSv==='function'?getEffectiveSv(o):o.sv)}</span>
                  ${o.statusTags&&o.statusTags.marked?'<span style="color:#fde68a;">·⚖️표식</span>':''}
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
          ${atkFaction==='exaction_squad' ? `<button type="button" class="t-chip ${combat.markOfJustice?'active-orange':''}" onclick="toggleCombatOpt('markOfJustice')">⚖️ 정의의 표식(Punishing)</button>` : ''}
          ${atkFaction==='exaction_squad' ? `<button type="button" class="t-chip ${combat.ruthlessShoot?'active-cyan':''}" onclick="toggleCombatOpt('ruthlessShoot')">⚖️ 근접 중 사격${exNoPen?'(페널티무시)':'(명중+1)'}</button>` : ''}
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
        ${atkFaction==='exaction_squad' ? `<button type="button" class="t-chip ${combat.markOfJustice?'active-orange':''}" onclick="toggleCombatOpt('markOfJustice')">⚖️ 정의의 표식(Punishing)</button>` : ''}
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
  const atkOpRef = getOp(combat.attackerId, combat.atkTeam);
  const pyroAdd = (isAtk && typeof getPyromortisStage === 'function' && getPyromortisStage(atkOpRef) >= 4) ? 1 : 0;
  const bonus = (isAtk ? (combat.meleeDmgBonus || 0) : 0) + toxicAdd + pyroAdd;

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

  const oppWr = parseWeaponRules(oppProf.wr);
  const brutalActive = isAtk ? !!oppWr.brutal : !!(combat.shockBrutal || wr.brutal);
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
  combat.markOfJustice = !!(state.teams[combat.atkTeam].factionId === 'exaction_squad' && t && t.statusTags && t.statusTags.marked);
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
  if ((wr.punishing || (combat && combat.markOfJustice)) && crits >= 1 && firstMiss) {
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
  const exNoPen = !!(state.teams[combat.atkTeam].activeStratPloys && state.teams[combat.atkTeam].activeStratPloys.includes('ex_s3'));
  if (combat.mode === 'ranged' && combat.ruthlessShoot && !exNoPen) effHit += 1;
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
  const exNoPen = !!(state.teams[combat.atkTeam].activeStratPloys && state.teams[combat.atkTeam].activeStratPloys.includes('ex_s3'));
  if (combat.mode === 'ranged' && combat.ruthlessShoot && !exNoPen) effHit += 1;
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
  combat.defBalancedUsed = false; combat.defCeaselessUsed = false; combat.defRelentlessUsed = false; combat.defShockApplied = false;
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
  const exNoPen = !!(state.teams[combat.atkTeam].activeStratPloys && state.teams[combat.atkTeam].activeStratPloys.includes('ex_s3'));
  if (combat.mode === 'ranged' && combat.ruthlessShoot && !exNoPen) effHit += 1;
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
  const effSv = Math.max(2, parseHitVal(typeof getEffectiveSv === 'function' ? getEffectiveSv(target) : target.sv) - (combat.defSvBonus || 0));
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
  const svNeed = Math.max(2, parseHitVal(typeof getEffectiveSv === 'function' ? getEffectiveSv(target) : target.sv) - (combat.defSvBonus || 0));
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
  const attackerOp = getOp(combat.attackerId, combat.atkTeam);
  const pyroDmgAdd = (typeof getPyromortisStage === 'function' && getPyromortisStage(attackerOp) >= 4) ? 1 : 0;
  const dmg = { norm: rawDmg.norm + toxicAdd + pyroDmgAdd, crit: rawDmg.crit + toxicAdd + antiPsykerCritAdd + pyroDmgAdd };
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
    defShockApplied: !!combat.defShockApplied,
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
  combat.defShockApplied = !!snap.defShockApplied;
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

  const dWr = parseWeaponRules(dProf.wr);
  const canRerollNow = !finished && !(combat.meleeHistory && combat.meleeHistory.length);
  const atkHasMiss = combat.atkDice.some(d => !d.used && !d.auto && d.res === 'miss');
  const defHasMiss = combat.defMeleeDice.some(d => !d.used && d.res === 'miss');
  const atkRerollBarHtml = (canRerollNow && atkHasMiss) ? `<div class="flex justify-center gap-1 mt-1" style="flex-wrap:wrap;border-top:1px dashed var(--border);padding-top:6px;">${wr.balanced ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.balancedUsed?'disabled':''} onclick="rerollBalanced()">↻ Balanced</button>` : ''}${wr.ceaseless ? `<button class="btn btn-xs btn-ghost-cyan" ${combat.ceaselessUsed?'disabled':''} onclick="rerollCeaseless()">↻ Ceaseless</button>` : ''}${wr.relentless ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.relentlessUsed?'disabled':''} onclick="rerollRelentless()">↻ Relentless</button>` : ''}<button class="btn btn-xs btn-ghost-orange" onclick="cpRerollAttack()">↻ 지휘 리롤 (-1 CP)</button></div>` : '';
  const defRerollBarHtml = (canRerollNow && defHasMiss && !isNpoDef) ? `<div class="flex justify-center gap-1 mt-1" style="flex-wrap:wrap;border-top:1px dashed var(--border);padding-top:6px;">${dWr.balanced ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.defBalancedUsed?'disabled':''} onclick="rerollMeleeDefBalanced()">↻ Balanced</button>` : ''}${dWr.ceaseless ? `<button class="btn btn-xs btn-ghost-cyan" ${combat.defCeaselessUsed?'disabled':''} onclick="rerollMeleeDefCeaseless()">↻ Ceaseless</button>` : ''}${dWr.relentless ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.defRelentlessUsed?'disabled':''} onclick="rerollMeleeDefRelentless()">↻ Relentless</button>` : ''}<button class="btn btn-xs btn-ghost-orange" onclick="cpRerollMeleeDef()">↻ 지휘 리롤 (-1 CP)</button></div>` : '';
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
        ${atkRerollBarHtml}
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
        ${defRerollBarHtml}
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

function applyAutoMeleeDefPromotions(dWr) {
  if (!combat || !Array.isArray(combat.defMeleeDice)) return;
  combat.defMeleeDice.forEach(d => {
    if (d.used) return;
    if (d.autoKeywordPromoted) {
      d.res = d.autoKeywordPromoted === 'punishing' ? 'miss' : 'hit';
      d.autoKeywordPromoted = '';
    }
  });
  const active = combat.defMeleeDice.filter(d => !d.used);
  const crits = active.filter(d => d.res === 'crit').length;
  const firstHit = active.find(d => d.res === 'hit');
  const firstMiss = active.find(d => d.res === 'miss');
  if (dWr.rending && crits >= 1 && firstHit) {
    firstHit.res = 'crit';
    firstHit.autoKeywordPromoted = 'rending';
  } else if (dWr.severe && crits === 0 && firstHit) {
    firstHit.res = 'crit';
    firstHit.autoKeywordPromoted = 'severe';
  }
  if (dWr.punishing && crits >= 1 && firstMiss) {
    firstMiss.res = 'hit';
    firstMiss.autoKeywordPromoted = 'punishing';
  }
}

function rerollMeleeDefDie(idx, silentRender = false) {
  if (!combat || !combat.defMeleeDice[idx] || combat.defMeleeDice[idx].used) return;
  const target = getOp(combat.targetId, combat.defTeam);
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dWr = parseWeaponRules(dProf.wr);
  const defInj = target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj);
  const effHit = Math.min(6, parseHitVal(dProf.hit) + (defInj ? 1 : 0) + (combat.fearAura ? 1 : 0));
  const v = rollD6();
  combat.defMeleeDice[idx] = { val: v, res: classifyDie(v, effHit, dWr.lethal), rerolled: true, used: false, autoKeywordPromoted: '' };
  if (!silentRender) {
    applyAutoMeleeDefPromotions(dWr);
    renderCombat();
  }
}

function rerollMeleeDefBalanced() {
  if (!combat || combat.defBalancedUsed) return;
  const idx = combat.defMeleeDice.findIndex(d => !d.used && !d.rerolled && d.res === 'miss');
  if (idx < 0) { toast('리롤할 방어 실패 주사위가 없습니다.'); return; }
  combat.defBalancedUsed = true;
  rerollMeleeDefDie(idx);
  toast('↻ 방어자 Balanced 무료 리롤 (1개) 적용!');
}

function rerollMeleeDefCeaseless() {
  if (!combat || combat.defCeaselessUsed) return;
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dWr = parseWeaponRules(dProf.wr);
  const missed = combat.defMeleeDice.map((d, i) => ({ d, i })).filter(x => !x.d.used && !x.d.rerolled && x.d.res === 'miss');
  if (!missed.length) { toast('리롤할 방어 실패 주사위가 없습니다.'); return; }
  const counts = {};
  missed.forEach(x => { counts[x.d.val] = (counts[x.d.val] || 0) + 1; });
  const pickVal = counts[1] ? 1 : parseInt(Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a - b)[0], 10);
  let cnt = 0;
  missed.forEach(x => { if (x.d.val === pickVal) { rerollMeleeDefDie(x.i, true); cnt++; } });
  combat.defCeaselessUsed = true;
  applyAutoMeleeDefPromotions(dWr);
  renderCombat();
  toast(`↻ 방어자 Ceaseless 발동! 눈 '${pickVal}' ${cnt}개 일괄 리롤`);
}

function rerollMeleeDefRelentless() {
  if (!combat || combat.defRelentlessUsed) return;
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dWr = parseWeaponRules(dProf.wr);
  let cnt = 0;
  combat.defMeleeDice.forEach((d, i) => {
    if (!d.used && !d.rerolled && d.res === 'miss') { rerollMeleeDefDie(i, true); cnt++; }
  });
  if (!cnt) { toast('리롤할 방어 실패 주사위가 없습니다.'); return; }
  combat.defRelentlessUsed = true;
  applyAutoMeleeDefPromotions(dWr);
  renderCombat();
  toast(`↻ 방어자 Relentless 발동! 실패 ${cnt}개 전부 리롤`);
}

function cpRerollMeleeDef() {
  const team = state.teams[combat.defTeam];
  if (!team || team.cp <= 0) { toastWarn('방어자 CP가 부족합니다.'); return; }
  const idx = combat.defMeleeDice.findIndex(d => !d.used && d.res === 'miss');
  if (idx < 0) { toast('리롤할 방어 실패 주사위가 없습니다.'); return; }
  team.cp -= 1; saveState(); renderTracker();
  rerollMeleeDefDie(idx);
  toast('↻ 방어자 지휘 리롤 (-1 CP) 적용!');
}

function rollMeleeDefense() {
  const target = getOp(combat.targetId, combat.defTeam);
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dWr = parseWeaponRules(dProf.wr);
  const defInj = target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj);
  const effHit = Math.min(6, parseHitVal(dProf.hit) + (defInj ? 1 : 0) + (combat.fearAura ? 1 : 0));

  combat.defMeleeDice = [];
  for (let i = 0; i < dProf.atk; i++) {
    const v = rollD6();
    combat.defMeleeDice.push({ val: v, res: classifyDie(v, effHit, dWr.lethal), rerolled: false, used: false, autoKeywordPromoted: '' });
  }
  combat.defBalancedUsed = false; combat.defCeaselessUsed = false; combat.defRelentlessUsed = false;
  combat.defShockApplied = false;
  applyAutoMeleeDefPromotions(dWr);

  combat.meleeHistory = [];
  combat.meleeAtkDmg = 0; combat.meleeDefDmg = 0;
  combat.meleeAtkNormHits = 0; combat.meleeAtkCritHits = 0;
  combat.meleeLog = [];
  if (combat.defMeleeDice.some(d => d.autoKeywordPromoted)) {
    const tag = combat.defMeleeDice.find(d => d.autoKeywordPromoted).autoKeywordPromoted.toUpperCase();
    combat.meleeLog.unshift(`⚡ 방어자 무기 특성(${tag}) 자동 발동!`);
  }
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
  const atkOpRef = getOp(combat.attackerId, combat.atkTeam);
  const pyroAdd = (isAtk && typeof getPyromortisStage === 'function' && getPyromortisStage(atkOpRef) >= 4) ? 1 : 0;
  const bonus = (isAtk ? (combat.meleeDmgBonus || 0) : 0) + toxicAdd + pyroAdd;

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
    const myStrikeWr = parseWeaponRules(prof.wr);
    if (!isAtk && pick.res === 'crit' && !combat.defShockApplied && myStrikeWr.shock) {
      const oppDrop = oppDice.find(d => !d.used && d.res === 'hit') || oppDice.find(d => !d.used && d.res === 'crit');
      if (oppDrop) { oppDrop.used = true; combat.defShockApplied = true; combat.meleeLog.unshift(`⚡ 방어자 충격(Shock) 발동! 공격자 ${oppDrop.res==='crit'?'치명타':'일반 성공'} 1개 제거`); }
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
    const oppProfForParry = isAtk ? combat.defProfiles[combat.defProfIdx] : combat.profiles[combat.selProfIdx];
    const oppWrForParry = parseWeaponRules(oppProfForParry && oppProfForParry.wr);
    const brutalActive = isAtk ? !!oppWrForParry.brutal : !!(combat.shockBrutal || atkWr.brutal);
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


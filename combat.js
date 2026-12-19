/* ============================================================================
   KILL TEAM 3RD (KT24) v6.26 - 전투 해결기 & 주사위 모듈 (combat.js)
   사격·근접 전투 해결기 / 근접 대형 포커스 팝업 / 피격 반응 트리거 / 만능 주사위 트레이
   * 선행 로드 필수: data.js, app.js, tracker.js *
   ============================================================================ */

// ============================================================================
// 8. 핵심 기능 1: 사격 & 근접 전투 해결기 + 9개 킬팀 특성 발동 확인 연동
// ============================================================================
function isOnBoardTargetable(op, teamKey) {
  if (!op || op.currentWounds <= 0) return false;
  const team = state && state.teams && state.teams[teamKey];
  if (team && team.factionId === 'tempestus_aquilons' && !op.dropped) return false;
  if (op.isRedTerror && op.rtUnderground) return false;
  if (state && state.appMode === 'devlan' && teamKey === 'my') {
    const escIds = (state.devlan && Array.isArray(state.devlan.escapedAllyIds)) ? state.devlan.escapedAllyIds : [];
    if (op.escaped || escIds.includes(op.id)) return false;
  }
  return true;
}

function getOffBoardTargetSummary(teamKey) {
  const team = state && state.teams && state.teams[teamKey];
  const ops = (team && Array.isArray(team.operatives)) ? team.operatives : [];
  const escIds = (state && state.appMode === 'devlan' && teamKey === 'my' && state.devlan && Array.isArray(state.devlan.escapedAllyIds))
    ? state.devlan.escapedAllyIds
    : [];
  let air = 0;
  let underground = 0;
  let escaped = 0;
  ops.forEach(o => {
    if (!o || o.currentWounds <= 0) return;
    if (team.factionId === 'tempestus_aquilons' && !o.dropped) air += 1;
    else if (o.isRedTerror && o.rtUnderground) underground += 1;
    else if (state && state.appMode === 'devlan' && teamKey === 'my' && (o.escaped || escIds.includes(o.id))) escaped += 1;
  });
  const parts = [];
  if (air > 0) parts.push(`공중 대기 ${air}명`);
  if (underground > 0) parts.push(`지하 ${underground}명`);
  if (escaped > 0) parts.push(`탈출 ${escaped}명`);
  return { totalHidden: air + underground + escaped, air, underground, escaped, text: parts.join(' · ') };
}

function parseHitVal(s) {
  const m = String(s || '4+').match(/\d+/);
  return m ? Math.max(2, Math.min(6, parseInt(m[0], 10))) : 4;
}
function parseDmg(s) {
  const rawParts = String(s || '3/4').split('/');
  const normVal = parseInt(rawParts[0], 10);
  const critVal = rawParts.length > 1 ? parseInt(rawParts[1], 10) : normVal;
  const norm = Number.isNaN(normVal) ? 3 : Math.max(0, normVal);
  const crit = Number.isNaN(critVal) ? norm : Math.max(0, critVal);
  return { norm, crit };
}
function parseWeaponRules(wrStr) {
  const s = String(wrStr || '').toLowerCase();
  const rangeM = s.match(/(?:사거리|range)\s*(\d+)/);
  const accM = s.match(/(?:정확|accurate)\s*(\d+)/);
  const lethalM = s.match(/(?:살상|lethal)\s*(\d)/);
  const pierceCritM = s.match(/(?:결정적\s*관통|piercing\s+crits)\s*(\d+)/);
  const sNoCritPierce = s.replace(/(?:결정적\s*관통|piercing\s+crits)\s*\d*/g, '');
  const pierceM = sNoCritPierce.match(/(?:관통|piercing)\s*(\d+)/);
  const devSplashM = s.match(/(\d+)"\s*(?:궤멸|devastating)\s*(\d+)/);
  const devM = s.match(/(?:궤멸|devastating)\s*(\d+)/);
  const blastM = s.match(/(?:폭발|blast)\s*(\d+)/);
  const torrentM = s.match(/(?:격류|torrent)\s*(\d+)/);
  const limitM = s.match(/(?:한도|limited)\s*(\d+)/);
  const hasSeekLight = s.includes('저밀도 색적') || s.includes('seek light');
  const sNoSeekLight = s.replace(/저밀도\s*색적|seek\s+light/g, '');
  const hasSeek = sNoSeekLight.includes('색적') || /\bseek\b/.test(sNoSeekLight);
  const heavyType = (s.includes('질주 한정') || s.includes('heavy (dash only)'))
    ? 'dash_only'
    : ((s.includes('재배치 한정') || s.includes('heavy (reposition only)'))
      ? 'reposition_only'
      : ((s.includes('중화기') || /\bheavy\b/.test(s)) ? 'heavy' : ''));

  return {
    range: rangeM ? parseInt(rangeM[1], 10) : 0,
    accurate: accM ? parseInt(accM[1], 10) : 0,
    blast: blastM ? parseInt(blastM[1], 10) : 0,
    torrent: torrentM ? parseInt(torrentM[1], 10) : -1,
    isAoe: !!(blastM || torrentM),
    limited: limitM ? parseInt(limitM[1], 10) : 0,
    silent: s.includes('무성') || s.includes('silent'),
    saturate: s.includes('포화') || s.includes('saturate'),
    severe: s.includes('중상') || s.includes('severe'),
    punishing: s.includes('맹공') || s.includes('punishing'),
    shield: s.includes('방패') || s.includes('shield'),
    repress: s.includes('진압') || s.includes('repress'),
    lethal: lethalM ? parseInt(lethalM[1], 10) : 6,
    piercing: pierceM ? parseInt(pierceM[1], 10) : 0,
    piercingCrits: !!pierceCritM || s.includes('결정적 관통') || s.includes('piercing crits'),
    piercingCritsVal: pierceCritM ? parseInt(pierceCritM[1], 10) : ((s.includes('결정적 관통') || s.includes('piercing crits')) ? 1 : 0),
    devastating: devSplashM ? parseInt(devSplashM[2], 10) : (devM ? parseInt(devM[1], 10) : 0),
    devastatingSplash: devSplashM ? parseInt(devSplashM[1], 10) : 0,
    balanced: s.includes('균형') || s.includes('balanced'),
    ceaseless: s.includes('집요') || s.includes('ceaseless'),
    relentless: s.includes('혹독') || s.includes('relentless'),
    brutal: s.includes('무자비') || s.includes('brutal'),
    shock: s.includes('충격') || s.includes('shock'),
    rending: s.includes('파쇄') || s.includes('rending'),
    stun: s.includes('혼미') || s.includes('stun'),
    poison: s.includes('독성') || s.includes('poison'),
    toxic: s.includes('맹독') || s.includes('toxic'),
    hot: s.includes('과열') || s.includes('hot'),
    seekLight: hasSeekLight,
    seek: hasSeek,
    indirect: s.includes('indirect'),
    antiPsyker: s.includes('대-사이커') || s.includes('anti-psyker'),
    siphonLife: s.includes('생명력 흡수') || s.includes('siphon life'),
    psychic: s.includes('사이킥') || s.includes('psychic'),
    phaseSweep: s.includes('광역 검격') || s.includes('phase sweep'),
    salvo: s.includes('연사') || s.includes('salvo'),
    detonate: s.includes('원격 기폭') || s.includes('detonate'),
    concealedPosition: s.includes('은폐 초탄') || s.includes('concealed position'),
    swallowWhole: s.includes('통째로 삼키기') || s.includes('swallow whole'),
    heavyType
  };
}

function classifyDie(val, hitNeed, lethalNeed) {
  // KT24 공식 코어 룰: 눈 1은 항상 실패, 눈 6은 항상 결정적 성공, 살상(Lethal)은 명중(Hit) 성공한 주사위에만 적용
  if (val === 1) return 'miss';
  if (val === 6) return 'crit';
  if (val < hitNeed) return 'miss';
  if (val >= lethalNeed) return 'crit';
  return 'hit';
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
      summary: `고지(${lvl}"+) vs 교전 → 정확 ${acc} 부여`
    };
  }
  // 대상이 은폐 명령(Conceal)인 경우: Accurate 미부여! 저밀도 엄폐 은폐만 유효 대상 가능 & 방어자 엄폐 강화(일반 2개 or 치명 1개)
  const saturateActive = wr && (wr.saturate || (combat && combat.extraSaturate)) && !(combat && (combat.ignoreSaturate || combat.ployIgnoreSaturate));
  const hasSeekLight = !!(wr && (wr.seekLight || (combat && combat.extraSeekLight)));
  if (combat && combat.cover) {
    if (combat.coverType === 'heavy') {
      return {
        active: true,
        level: lvl,
        vantageAccurate: 0,
        overridesConcealLight: false,
        enhancedCover: false,
        blockedHeavyConceal: true,
        seekLightChoiceAvail: false,
        summary: `고지(${lvl}"+) vs 은폐·고밀도 엄폐 → 정확 없음 · 고밀도 엄폐 은폐은 사격 불가 (2" 이내/색적 예외)`
      };
    }
    const bypassBySeekLight = hasSeekLight && !(combat && combat.seekLightUseVantage);
    return {
      active: true,
      level: lvl,
      vantageAccurate: 0,
      overridesConcealLight: true,
      enhancedCover: !saturateActive && !bypassBySeekLight,
      blockedHeavyConceal: false,
      seekLightChoiceAvail: hasSeekLight && !saturateActive,
      summary: saturateActive
        ? `고지(${lvl}"+) vs 은폐·저밀도 엄폐 → 조준 가능 · Saturate로 강화 엄폐 무효화`
        : (bypassBySeekLight
            ? `고지(${lvl}"+) + Seek Light → 고지 규칙 미사용 · Seek Light만 적용 (상대 강화 엄폐 없음)`
            : `고지(${lvl}"+) vs 은폐·저밀도 엄폐 → 조준 가능 · 방어자 엄폐 강화(일반 2개 or 치명 1개)`)
    };
  }
  return {
    active: true,
    level: lvl,
    vantageAccurate: 0,
    overridesConcealLight: false,
    enhancedCover: false,
    blockedHeavyConceal: false,
    summary: `고지(${lvl}"+) vs 은폐(비엄폐) → 은폐 대상에는 정확 미적용`
  };
}

function getTotalAccurateInfo(target, prof, wr) {
  if (!combat) return { total: 0, weapon: 0, vantage: 0, extra: 0 };
  const isRanged = combat.mode === 'ranged';
  const vFx = isRanged ? getVantageEffects(target, wr) : { vantageAccurate: 0 };
  const wAcc = (wr && wr.accurate) ? wr.accurate : 0;
  const vAcc = isRanged ? (vFx.vantageAccurate || 0) : 0;
  const eAcc = ((isRanged && combat.closeRange && combat.accurate1) ? 1 : 0) + (combat.extraAccurate || 0);
  const raw = wAcc + vAcc + eAcc;
  const effAtk = prof ? Math.max(1, prof.atk + (combat.atkDiceMod || 0)) : 0;
  // KT24 공식 Accurate 누적 상한 2 (근접전 포함 · 무기 공격 주사위 수 이하)
  const total = Math.min(effAtk, Math.min(2, raw));
  return { total, weapon: wAcc, vantage: vAcc, extra: eAcc };
}

function auditWeaponRules(prof, wr, attacker, target, vFx) {
  const raw = String((prof && prof.wr) || '').trim();
  if (!raw || raw === '-') return [];
  const tokens = raw.split(',').map(s => s.trim()).filter(Boolean);
  const rolled = !!(combat && combat.atkDice && combat.atkDice.length > 0);
  const activeAtk = rolled ? combat.atkDice.filter(d => !d.discarded) : [];
  const atkCrits = activeAtk.filter(d => d.res === 'crit').length;
  const saturateActive = !!((wr.saturate || (combat && combat.extraSaturate)) && !(combat && (combat.ignoreSaturate || combat.ployIgnoreSaturate)));

  return tokens.map(tok => {
    const lo = tok.toLowerCase();
    if (/^(?:정확|accurate)\s*\d+/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: `일반 성공 ${wr.accurate}개 자동 보전` };
    }
    if (/^(?:살상|lethal)\s*\d\+/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: `${wr.lethal}+ 결정적 성공 판정` };
    }
    if (/^(?:결정적\s*관통|piercing\s+crits)\s*\d+/i.test(lo)) {
      const trig = rolled && atkCrits > 0;
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? `방어 주사위 -${wr.piercingCritsVal} 적용` : '결정적 성공 0개 (미발동)') : `결정적 성공 시 방어 -${wr.piercingCritsVal}` };
    }
    if (/^(?:관통|piercing)\s*\d+/i.test(lo)) {
      const effP = Math.max(0, wr.piercing - ((combat && combat.pierceReduction) || 0) - ((combat && combat.ployPierceReduction) || 0));
      return { token: tok, cat: 'auto', applied: effP > 0, statusText: effP > 0 ? `방어 주사위 -${effP} 적용` : '방어 특성으로 무효화' };
    }
    if (/^\d+"\s*(?:궤멸|devastating)\s*\d+/i.test(lo)) {
      const trig = rolled && atkCrits > 0;
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? `주요 대상 즉시 피해 ${atkCrits * wr.devastating} (+${wr.devastatingSplash}" 주변 수동)` : '결정적 성공 0개 (미발동)') : `결정적 성공당 즉시 피해 ${wr.devastating} (+${wr.devastatingSplash}" 주변)` };
    }
    if (/^(?:궤멸|devastating)\s*\d+/i.test(lo)) {
      const trig = rolled && atkCrits > 0;
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? `방호 무시 즉시 피해 ${atkCrits * wr.devastating}` : '결정적 성공 0개 (미발동)') : `결정적 성공당 즉시 피해 ${wr.devastating}` };
    }
    if (/^(?:파쇄|rending)/i.test(lo)) {
      const trig = rolled && combat.atkDice.some(d => d.autoKeywordPromoted === 'rending');
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? '일반 1개 → 결정적 성공 보전됨' : '조건 미충족 (미발동)') : '결정적 1+ 시 일반→결정적 보전' };
    }
    if (/^(?:중상|severe)/i.test(lo)) {
      const trig = rolled && combat.atkDice.some(d => d.autoKeywordPromoted === 'severe');
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? '결정적 0 → 일반 1개 결정적 보전됨' : '이미 결정적 보유/일반 없음') : '결정적 0 시 일반→결정적 보전 (맹공·파쇄 제외)' };
    }
    if (/^(?:맹공|punishing)/i.test(lo)) {
      const trig = rolled && combat.atkDice.some(d => d.autoKeywordPromoted === 'punishing');
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? '실패 1개 → 일반 성공 보전됨' : '결정적 0 또는 실패 없음') : '결정적 1+ 시 실패 1개→일반 보전' };
    }
    if (/^(?:포화|saturate)/i.test(lo)) {
      const trig = !!(combat && combat.cover && saturateActive);
      return { token: tok, cat: 'auto', applied: trig, statusText: !saturateActive ? '방어 특성으로 무효화' : (trig ? '상대 엄폐 방호 무효화됨' : '상대 엄폐 방호 자동 무시') };
    }
    if (/^(?:무성|silent)/i.test(lo)) {
      const trig = !!(attacker && attacker.order === 'conceal');
      return { token: tok, cat: 'auto', applied: trig, statusText: trig ? '은폐 명령 상태 사격 허용됨' : '은폐 명령 사격 가능 무기' };
    }
    if (/^(?:과열|hot)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '피해 적용 후 과열 D6 자동 판정 (행동당 1회)' };
    }
    if (/^(?:혼미|stun)/i.test(lo)) {
      const trig = rolled && atkCrits > 0;
      return { token: tok, cat: 'auto', applied: trig, statusText: rolled ? (trig ? '피해 적용 시 혼미(APL-1) 부여' : '결정적 성공 0개 (미발동)') : '결정적 성공 시 다음 운용까지 APL-1' };
    }
    if (/^(?:독성|poison)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '피해 시 독성 토큰 자동 부여' };
    }
    if (/^(?:무자비|brutal)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '상대 결정적 성공으로만 막기 가능' };
    }
    if (/^(?:충격|shock)/i.test(lo)) {
      const trig = !!(combat && combat.shockApplied);
      return { token: tok, cat: 'auto', applied: trig, statusText: trig ? '상대 성공 1개 제거됨' : '첫 결정적 타격 시 상대 성공 1개 제거' };
    }
    if (/^(?:방패|진압|shield|repress)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: (lo.startsWith('진압') || lo.startsWith('repress')) ? '막기 2개 상쇄 · 반격 선제 처리' : '막기 1회로 상대 성공 2개 상쇄' };
    }
    if (/^(?:폭발|격류|blast|torrent)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '피해 적용 후 2차 대상 연속 사격' };
    }
    if (/^(?:한도|은폐\s*초탄|limited|concealed\s+position)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '주사위 굴림 시 잔여 횟수 자동 차감 (행동당 1회)' };
    }
    if (/^(?:중화기|heavy)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '이동·사격 병행 제한 자동 체크' };
    }
    if (/^(?:통째로\s*삼키기|swallow\s+whole)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '근접 결정적 타격 시 무력화 판정 팝업' };
    }
    if (/^(?:균형|balanced)/i.test(lo)) {
      const used = !!(combat && combat.balancedUsed);
      return { token: tok, cat: 'cond', applied: used, statusText: used ? '무료 1개 재굴림 사용 완료' : '공격 후 [균형 재굴림] 버튼 사용' };
    }
    if (/^(?:집요|ceaseless)/i.test(lo)) {
      const used = !!(combat && combat.ceaselessUsed);
      return { token: tok, cat: 'cond', applied: used, statusText: used ? '눈 값 선택 일괄 재굴림 완료' : '공격 후 [집요 재굴림] 버튼 사용' };
    }
    if (/^(?:혹독|relentless)/i.test(lo)) {
      const used = !!(combat && combat.relentlessUsed);
      return { token: tok, cat: 'cond', applied: used, statusText: used ? '실패 전부 재굴림 사용 완료' : '공격 후 [혹독 재굴림] 버튼 사용' };
    }
    if (/^(?:맹독|toxic)/i.test(lo)) {
      const on = !!(combat && combat.toxicBonus);
      return { token: tok, cat: 'cond', applied: on, statusText: on ? '독성 대상 확인 → 피해 +1/+1 적용됨' : '대상 독성 토큰 시 조건 전환 (+1/+1)' };
    }
    if (/^(?:저밀도\s*색적|색적|seek|indirect)/i.test(lo)) {
      const trig = !!(target && target.order === 'conceal' && combat && combat.cover && (wr.seek || wr.indirect || combat.coverType === 'light'));
      return { token: tok, cat: 'cond', applied: trig, statusText: trig ? '은폐·엄폐 대상 조준 허용됨 (엄폐 방호 유지)' : '유효 대상 지정 체크에 자동 반영' };
    }
    if (/^(?:사거리|range)\s*\d+/i.test(lo)) {
      return { token: tok, cat: 'cond', applied: true, statusText: `킬존 거리 ${wr.range}" 이내 확인 필요` };
    }
    if (/^(?:대-사이커|anti-psyker)/i.test(lo)) {
      const on = !!(combat && combat.antiPsykerTarget);
      return { token: tok, cat: 'cond', applied: on, statusText: on ? '사이커 특효 적용 (살상 5+ · 결정적 피해 +1)' : '대상이 사이커일 때 조건 전환' };
    }
    if (/^(?:연사|salvo)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '피해 적용 후 2번째 대상 연속 사격 지원' };
    }
    if (/^(?:광역\s*검격|phase\s+sweep)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '근접 후 장악 범위 내 추가 적 연속 격돌' };
    }
    if (/^(?:원격\s*기폭|detonate)/i.test(lo)) {
      return { token: tok, cat: 'auto', applied: true, statusText: '원격 지뢰 기폭 · 지뢰 마커 자동 소진' };
    }
    if (/^(?:생명력\s*흡수|siphon\s+life)/i.test(lo)) {
      return { token: tok, cat: 'cond', applied: rolled, statusText: '피해 적용 시 6" 아군 치유량 자동 안내' };
    }
    return { token: tok, cat: 'manual', applied: false, statusText: '테이블탑·특수 규칙 수동 적용' };
  });
}

// ============================================================================
// 8-B. 팩션 전략/총력전 플로이 & 전용 장비 교전 계산 연동 엔진
// ============================================================================
function hasTeamEquip(team, eqId) {
  if (!team || !eqId) return false;
  if (typeof canUseTeamEquip === 'function') return canUseTeamEquip(team, eqId);
  if (!Array.isArray(team.selectedEquipIds) || !team.selectedEquipIds.includes(eqId)) return false;
  const item = Array.isArray(team.equip) ? team.equip.find(e => e && e.id === eqId) : null;
  return !!(item && (item.passive || item.max === 0 || item.count > 0));
}

function toggleCombatPloyCond(key) {
  if (!combat) return;
  if (!combat.ployConds) combat.ployConds = {};
  combat.ployConds[key] = !combat.ployConds[key];
  applyActivePloysAndEquipToCombat();
  if (combat.atkDice.length > 0 && combat.mode === 'ranged') {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  }
  renderCombat();
}

function resetCombatPloyModifiers() {
  if (!combat) return;
  combat.atkDiceMod = 0;
  combat.atkHitMod = 0;
  combat.extraAccurate = 0;
  combat.extraBalanced = false;
  combat.extraCeaseless = false;
  combat.extraRelentless = false;
  combat.extraSevere = false;
  combat.extraRending = false;
  combat.extraPunishing = false;
  combat.extraSaturate = false;
  combat.extraSeekLight = false;
  combat.extraPiercing = 0;
  combat.rangedNormDmgBonus = 0;
  combat.rangedCritDmgBonus = 0;
  combat.meleePloyDmgBonus = 0;
  combat.defFirstHitReduction = 0;
  combat.defDmgReduction = 0;
  combat.downgradeCritCount = 0;
  combat.blockRerollOnes = false;
  combat.ignoreObscured = false;
  combat.ployPiercingCrits = 0;
  combat.ployDevastating = 0;
  combat.ployCoverSaves = 0;
  combat.ployPierceReduction = 0;
  combat.ployLethal = 6;
  combat.ignoreAtkInjured = false;
  combat.ployDefFreeReroll = 0;
  combat.defTreatFirstCritAsNorm = false;
  combat.aodPuritySealAvail = false;
  combat.dkRosaryAvail = false;
  combat.ployAutoDefSaves = 0;
  combat.aqHotshotCapAvail = false;
  combat.dwDigitalWeaponAvail = false;
  combat.dwSanctifiedAmmoAvail = false;
  combat.dwSanctifiedSealAvail = false;
  combat.meleeCritDmgBonus = 0;
  combat.atkFirstMeleeDmgBonus = 0;
  combat.defMeleeHitMod = 0;
  combat.ployFnp = 0;
  combat.ciRosariusAvail = false;
  combat.extraSilent = false;
  combat.ployObscured = false;
  combat.ployIgnoreSaturate = false;
  combat.spThermalScopeAvail = false;
  combat.ksCapPackAvail = false;
  combat.legTaintedRoundsAvail = false;
  combat.legWardedArmourAvail = false;
  combat.legSickeningResil = false;
  combat.pmSickeningResil = false;
  combat.exStrobeAvail = false;
  combat.exExecShellAvail = false;
  combat.tiltingBlockSub6Crits = false;
  combat.ksRelicAvail = false;
  combat.legChaosTalismanAvail = false;
  combat.pmPlagueRoundsPoison = false;
  combat.promoteDefSaveToCrit = 0;
  combat.defDmg4Minus1 = false;
  combat.atkDmg4Minus1 = false;
  combat.atkMeleeDefNorm3Minus1 = false;
  combat.spPreparedDefDoubleBlock = false;
  combat.spSilentKillersSingleStrike = false;
  combat.ployDefSvBonus = 0;
  combat.ployDefCritNeed = 6;
  combat.aodDuellerAtk = false;
  combat.aodDuellerDef = false;
  combat.psychicRangedImmune = false;
  combat.defExtraBalanced = false;
  combat.defExtraCeaseless = false;
  combat.defExtraRelentless = false;
  combat.defExtraAccurate = 0;
  combat.defExtraSevere = false;
  combat.defExtraRending = false;
  combat.defExtraPunishing = false;
  combat.ployPierce1ToCrits = false;
  combat.aodIndomitusAvail = false;
  combat.legFickleDefAvail = false;
  combat.aqEyeDoubleBlock = false;
  combat.ncDirtyFighterOneOnly = false;
  combat.ployShockAssault = false;
  combat.atkMeleeDmgCap7 = false;
  combat.atkParryMortal = 0;
  combat.defParryMortal = 0;
  combat.ployActionBtns = [];
  combat.ployNotes = [];
  combat.ployCondChips = [];
}

function applyActivePloysAndEquipToCombat() {
  if (!combat || !state || !state.teams) return;
  resetCombatPloyModifiers();
  if (!combat.ployConds) combat.ployConds = {};
  if (!Array.isArray(combat.activeFirefightPloys)) combat.activeFirefightPloys = [];

  const atkTeam = state.teams[combat.atkTeam];
  const defTeam = state.teams[combat.defTeam];
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  const prof = combat.profiles[combat.selProfIdx] || combat.profiles[0];
  const wr = parseWeaponRules(prof && prof.wr);

  const atkStrat = (atkTeam && Array.isArray(atkTeam.activeStratPloys)) ? atkTeam.activeStratPloys : [];
  const defStrat = (defTeam && Array.isArray(defTeam.activeStratPloys)) ? defTeam.activeStratPloys : [];
  const atkFf = combat.activeFirefightPloys.filter(x => x.teamKey === combat.atkTeam).map(x => x.ployId);
  const defFf = combat.activeFirefightPloys.filter(x => x.teamKey === combat.defTeam).map(x => x.ployId);

  const targetDamaged = !!(target && target.currentWounds < target.maxWounds);
  const isMelee = combat.mode === 'melee';
  const isRanged = combat.mode === 'ranged';

  // --- [1묶음] 네메시스 클로우 (Nemesis Claw — 공식 PDF 26.06 & WCW) ---
  if (atkTeam && atkTeam.factionId === 'nemesis_claw') {
    if (isRanged && atkStrat.includes('nc_s1')) {
      const usePs = !!combat.ployConds.nc_s1_on;
      combat.ployCondChips.push({ key: 'nc_s1_on', label: '사냥감 포착(Preysight): 사거리 6"·저밀도 색적', active: usePs });
      if (usePs) {
        combat.extraSeekLight = true;
        combat.ployNotes.push('[전략] 사냥감 포착(Preysight · 26.06): 원거리 사거리 6" + 저밀도 색적(Seek Light)');
      }
    }
    if (atkStrat.includes('nc_s3') && targetDamaged) {
      combat.extraBalanced = true;
      combat.ployNotes.push('[전략] 검은 사냥(The Black Hunt): 피해 입은 적 공격 시 균형(1개 재굴림)');
    }
    if (atkFf.includes('nc_f2')) {
      const defFacObj = defTeam && defTeam.factionId ? FACTIONS[defTeam.factionId] : null;
      const autoAstartes = !!(defTeam && ['angels_of_death', 'deathwatch'].includes(defTeam.factionId));
      const autoImp = !!(defFacObj && defFacObj.army === 'imperium');
      const isAst = autoAstartes || !!combat.ployConds.nc_f2_ast;
      const isImp = isAst || autoImp || !!combat.ployConds.nc_f2_imp;
      if (!autoAstartes) combat.ployCondChips.push({ key: 'nc_f2_ast', label: '거짓 황제: 아스타르테스 적 (혹독)', active: isAst });
      if (!autoImp && !isAst) combat.ployCondChips.push({ key: 'nc_f2_imp', label: '거짓 황제: 제국(IMPERIUM) 적 (집요)', active: isImp });
      if (isAst) {
        combat.extraRelentless = true;
        combat.ployNotes.push('[화력] 거짓 황제에게 죽음을: 아스타르테스 대상 혹독(Relentless)');
      } else if (isImp) {
        combat.extraCeaseless = true;
        combat.ployNotes.push('[화력] 거짓 황제에게 죽음을: 제국(IMPERIUM) 대상 집요(Ceaseless)');
      }
    }
  }
  if (defTeam && defTeam.factionId === 'nemesis_claw') {
    if (isMelee && defStrat.includes('nc_s3') && attacker && attacker.currentWounds < attacker.maxWounds) {
      combat.defExtraBalanced = true;
      combat.ployNotes.push('[전략] 검은 사냥(The Black Hunt): 피해 입은 적 상대 반격(Retaliate) 시 균형(Balanced)');
    }
    if (isMelee && defFf.includes('nc_f1')) {
      combat.meleeFirstTurn = 'def';
      combat.ncDirtyFighterOneOnly = true;
      combat.ployNotes.push('[화력] 비열한 싸움꾼(Dirty Fighter): 반격 시 아군 성공 1개 먼저 해결 (추가 해결 불가)');
    }
    if (typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(defTeam, 'nc_e1') && (defTeam.operatives || []).some(o => o.currentWounds > 0 && o.hasGrislyTrophy)) {
      const inRange = isMelee ? true : !!combat.ployConds.nc_e1_2in;
      if (isRanged) {
        combat.ployCondChips.push({ key: 'nc_e1_2in', label: '그리즐리 트로피 보유자 2" 내 (적 ATK -1)', active: inRange });
      }
      if (inRange) {
        combat.atkDiceMod -= 1;
        combat.ployNotes.push('[장비] 그리즐리 트로피: 토큰 보유자 2" 시야 내 적 ATK -1');
      }
    }
    if (hasTeamEquip(defTeam, 'nc_e2')) {
      const inRange = isMelee ? true : !!combat.ployConds.nc_e2_2in;
      if (isRanged) {
        combat.ployCondChips.push({ key: 'nc_e2_2in', label: '플레이드 스킨 2" 내 (눈 1 재굴림 차단)', active: inRange });
      }
      if (inRange) {
        combat.blockRerollOnes = true;
        combat.ployNotes.push('[장비] 플레이드 스킨: 공격 주사위 눈 1 재굴림 불가');
      }
    }
  }

  // --- [2묶음] 데스 코어 오브 크리그 (Death Korps — 공식 PDF 26.04) ---
  if (atkTeam && atkTeam.factionId === 'death_korps') {
    const hasAliveZealot = (atkTeam.operatives || []).some(o => o.currentWounds > 0 && (o.tplKey === 'dk_zealot' || String(o.name || '').includes('질럿')));
    if (hasAliveZealot) {
      const zOn = !!combat.ployConds.dk_zealot_3in;
      combat.ployCondChips.push({ key: 'dk_zealot_3in', label: '질럿 3" 오라 (중상/Severe)', active: zOn });
      if (zOn) {
        combat.extraSevere = true;
        combat.ployNotes.push('[요원 특성] 질럿 3" 오라(고양): 공격 무기 중상(Severe) 적용');
      }
    }
    const hasAliveWm = (atkTeam.operatives || []).some(o => o.currentWounds > 0 && (o.tplKey === 'dk_watchmaster' || String(o.name || '').includes('워치마스터')));
    if (isRanged && hasAliveWm) {
      const bidOn = !!combat.ployConds.dk_wm_bid;
      combat.ployCondChips.push({ key: 'dk_wm_bid', label: '워치마스터 Bring it Down! (응징)', active: bidOn });
      if (bidOn) {
        combat.extraPunishing = true;
        combat.ployNotes.push('[요원 특성] Bring it Down!: 사격 무기 응징(Punishing) 적용');
      }
    }
    if (isRanged && atkStrat.includes('dk_s1')) {
      combat.extraSaturate = true;
      combat.extraAccurate += 1;
      combat.ployNotes.push('[전략] 공성전(Siege Warfare · 26.04): 원거리 무기 포화(Saturate) + 정확 1(Accurate 1)');
    }
    if (isMelee && atkStrat.includes('dk_s3')) {
      combat.extraAccurate += 1;
      const inTerr = !!combat.ployConds.dk_s3_terr;
      combat.ployCondChips.push({ key: 'dk_s3_terr', label: '전선 정리: 아군 진영 내부 (중상 추가)', active: inTerr });
      if (inTerr) {
        combat.extraSevere = true;
        combat.ployNotes.push('[전략] 전선 정리(Clear the Line): 근접 정확 1 + 아군 진영 중상(Severe)');
      } else {
        combat.ployNotes.push('[전략] 전선 정리(Clear the Line): 근접 무기 정확 1(Accurate 1)');
      }
    }
    if (isRanged && atkFf.includes('dk_f2')) {
      combat.extraRelentless = true;
      combat.ployNotes.push('[화력] 제병 협동(Combined Arms): 재사격 공격 주사위 전부 재굴림(혹독)');
    }
  }
  if (defTeam && defTeam.factionId === 'death_korps') {
    if (isRanged && defStrat.includes('dk_s2') && combat.cover) {
      combat.ployDefSvBonus += 1;
      combat.ployNotes.push('[전략] 엄폐하라(Take Cover): 엄폐 방호 보전 가능 시 방호 수치 SV +1 향상');
    }
    if (isMelee && defStrat.includes('dk_s3')) {
      combat.defExtraAccurate += 1;
      combat.defExtraSevere = true;
      combat.ployNotes.push('[전략] 전선 정리(Clear the Line): 반격(Retaliate) 근접 무기 정확 1 + 중상(Severe) 자동 적용');
    }
  }

  // --- [2묶음] 엔젤스 오브 데스 (Angels of Death — 공식 8종 챕터 전술 & 플로이) ---
  if (atkTeam && atkTeam.factionId === 'angels_of_death') {
    const aodAtkTacs = typeof getAodActiveTactics === 'function' ? getAodActiveTactics(atkTeam) : [];
    if (aodAtkTacs.includes('공격적') && isMelee) {
      combat.extraRending = true;
      combat.ployNotes.push('[챕터 전술] 공격적(Aggressive): 근접 무기 파쇄(Rending) 자동 적용');
    }
    if (aodAtkTacs.includes('결투가') && isMelee) {
      combat.aodDuellerAtk = true;
      combat.ployNotes.push('[챕터 전술] 결투가(Dueller): 근접 치명 막기 1회로 상대 일반 성공 2개 상쇄');
    }
    if (aodAtkTacs.includes('불굴')) {
      combat.ignoreAtkInjured = true;
      combat.ployNotes.push('[챕터 전술] 불굴(Resolute): 부상(Injured) 능력치·명중 페널티 무시');
    }
    if (aodAtkTacs.includes('기동성')) {
      combat.ployNotes.push('[챕터 전술] 기동성(Mobile): 후퇴(Fall Back)한 운용에도 사격·근접 가능');
    }
    if (aodAtkTacs.includes('공성 전문가') && isRanged) {
      combat.extraSaturate = true;
      combat.ployNotes.push('[챕터 전술] 공성 전문가(Siege Specialist): 원거리 무기 포화(Saturate) 자동 적용');
    }
    if (aodAtkTacs.includes('명사수') && isRanged && !wr.heavy) {
      const autoMoved = !!(attacker && Array.isArray(attacker.actionsUsed) && attacker.actionsUsed.some(a => /재배치|돌격|후퇴|reposition|charge|fallback/i.test(String(a))));
      const sharpOff = autoMoved ? !combat.ployConds.aod_ct_sharp_still : !!combat.ployConds.aod_ct_sharp_moved;
      if (autoMoved) combat.ployCondChips.push({ key: 'aod_ct_sharp_still', label: '명사수: 미이동 확인 (중상)', active: !sharpOff });
      else combat.ployCondChips.push({ key: 'aod_ct_sharp_moved', label: '명사수: 이번 운용 이동함(미적용)', active: !!combat.ployConds.aod_ct_sharp_moved });
      if (!sharpOff) {
        combat.extraSevere = true;
        combat.ployNotes.push('[챕터 전술] 명사수(Sharpshooter): 미이동·비중화기 사격 중상(Severe) 자동 적용');
      }
    }
    if (atkStrat.includes('aod_s2')) {
      combat.ignoreAtkInjured = true;
      combat.ployNotes.push('[전략] 두려움을 모르리라(ATSKNF): 부상 능력치/무기 페널티 무시');
    }
    if (atkStrat.includes('aod_s3')) {
      const doc = atkTeam.aodCombatDoctrine || '';
      if (doc === 'devastator' && isRanged && !combat.closeRange) {
        combat.extraBalanced = true;
        combat.ployNotes.push('[전략] 전투 교리(데바스테이터): 6" 초과 사격 무기 균형(Balanced)');
      } else if (doc === 'tactical' && isRanged && combat.closeRange) {
        combat.extraBalanced = true;
        combat.ployNotes.push('[전략] 전투 교리(택티컬): 6" 이내 사격 무기 균형(Balanced)');
      } else if (doc === 'assault' && isMelee) {
        combat.extraBalanced = true;
        combat.ployNotes.push('[전략] 전투 교리(어썰트): 근접 무기 균형(Balanced)');
      } else if (!doc) {
        combat.ployNotes.push('[전략] 전투 교리 활성 — 플로이 창에서 데바스테이터/택티컬/어썰트를 선택하세요');
      }
    }
    if (isMelee && atkFf.includes('aod_f3')) {
      combat.ployShockAssault = true;
      combat.atkFirstMeleeDmgBonus += 1;
      combat.atkMeleeDmgCap7 = true;
      combat.ployNotes.push('[화력] 충격 강습(Shock Assault): 근접 충격(Shock) 부여 + 첫 타격 피해 +1 (최대 7)');
    }
    if (hasTeamEquip(atkTeam, 'aod_e1') && !combat.aodPuritySealUsedThisCombat) {
      combat.aodPuritySealAvail = true;
      combat.ployNotes.push('[장비] 순결의 인장 보유: 실패 2+ 시 1개 제거·1개 일반 성공 전환');
    }
    if (isRanged) {
      if (combat.aodAuspexUsedThisCombat) {
        combat.ignoreObscured = true;
        combat.ployNotes.push('[장비] 오스펙스 적용됨: 8" 내 대상 차폐 무시 (TP당 1회)');
      } else if (hasTeamEquip(atkTeam, 'aod_e4')) {
        combat.ployActionBtns.push({ label: '오스펙스 사용 (8" 차폐 무시 · TP1회)', fn: 'useAodAuspexInCombat()' });
      }
    }
  }
  if (defTeam && defTeam.factionId === 'angels_of_death') {
    const aodDefTacs = typeof getAodActiveTactics === 'function' ? getAodActiveTactics(defTeam) : [];
    if (aodDefTacs.includes('강인함') && isRanged) {
      combat.ployDefCritNeed = Math.min(combat.ployDefCritNeed || 6, 5);
      combat.ployNotes.push('[챕터 전술] 강인함(Hardy): 사격 방어 주사위 5+ 결정적 방호 자동 적용');
    }
    if (aodDefTacs.includes('은밀함') && isRanged && combat.cover) {
      const in6 = combat.closeRange || !!combat.ployConds.aod_ct_stealth_in6;
      if (!combat.closeRange) combat.ployCondChips.push({ key: 'aod_ct_stealth_in6', label: '은밀함: 6" 이내 사격(미적용)', active: !!combat.ployConds.aod_ct_stealth_in6 });
      if (!in6) {
        combat.ployCoverSaves += 1;
        combat.ployNotes.push('[챕터 전술] 은밀함(Stealthy): 6" 초과 엄폐 사격 피격 시 자동 엄폐 방호 +1');
      }
    }
    if (aodDefTacs.includes('공격적') && isMelee) {
      combat.defExtraRending = true;
      combat.ployNotes.push('[챕터 전술] 공격적(Aggressive): 방어자 근접 반격 무기 파쇄(Rending) 자동 적용');
    }
    if (aodDefTacs.includes('결투가') && isMelee) {
      combat.aodDuellerDef = true;
      combat.ployNotes.push('[챕터 전술] 결투가(Dueller): 근접 치명 막기 1회로 상대 일반 성공 2개 상쇄');
    }
    if (isRanged && defStrat.includes('aod_s4') && !combat.aodIndomitusUsedThisCombat) {
      combat.aodIndomitusAvail = true;
      combat.ployNotes.push('[전략] 인도미투스(Indomitus): 방어 실패 2+ 시 1개 버리고 1개 일반 방어 전환 가능');
    }
    if (isRanged && defFf.includes('aod_f2')) {
      combat.promoteDefSaveToCrit += 1;
      combat.ployNotes.push('[화력] 초인적 생리학(KT24): 성공한 일반 방어 주사위 1개 → 결정적 방호(치명 방어) 승격');
    }
    if (isMelee) {
      if (combat.aodTiltingUsedThisCombat) {
        combat.tiltingBlockSub6Crits = true;
        combat.ployNotes.push('[장비] 틸팅 실드 적용됨: 상대 눈 6 미만 치명(살상·파쇄·중상) 보전 차단');
      } else if (hasTeamEquip(defTeam, 'aod_e2')) {
        combat.ployActionBtns.push({ label: '틸팅 실드 발동 (상대 6미만 치명 차단 · TP1회)', fn: 'useTiltingShieldInCombat()' });
      }
    }
  }

  // --- [3묶음] 템푸스테스 아퀼론 (Tempestus Aquilons — 공식 PDF 26.06/26.10) ---
  if (atkTeam && atkTeam.factionId === 'tempestus_aquilons') {
    if (atkStrat.includes('aq_s1')) {
      const aliveAllies = (atkTeam.operatives || []).filter(o => o.currentWounds > 0).length;
      const limitX = Math.ceil(aliveAllies / 2);
      const spentAlready = (atkTeam.operatives || []).filter(o => o.currentWounds > 0 && !o.ready).length;
      const autoInX = spentAlready < limitX;
      const activeSudden = autoInX || !!combat.ployConds.aq_s1_on;
      if (!autoInX) combat.ployCondChips.push({ key: 'aq_s1_on', label: `기습 공세: 첫 ${limitX}명 활성화 (균형)`, active: activeSudden });
      if (activeSudden) {
        combat.extraBalanced = true;
        combat.ployNotes.push(`[전략] 기습 공세(Sudden Offensive): 첫 ${limitX}회 활성화 무기 균형(Balanced)`);
      }
    }
    if (atkStrat.includes('aq_s2') && target && target.ready) {
      combat.extraSevere = true;
      combat.ployNotes.push('[전략] 기세 유지(Maintain Momentum · 26.06): 준비(Ready) 적 공격 시 중상(Severe)');
    }
    if (isMelee && atkStrat.includes('aq_s4')) {
      const nearM = !!combat.ployConds.aq_s4_3in;
      combat.ployCondChips.push({ key: 'aq_s4_3in', label: '강하 확보: 지정 마커 3" 내 (근접 ATK +1, 최대4)', active: nearM });
      if (nearM && prof && prof.atk < 4) {
        combat.atkDiceMod += 1;
        combat.ployNotes.push('[전략] 강하 확보(Drop and Secure): 지정 마커 3" 내 근접 ATK +1 (최대 4)');
      }
    }
    if (atkFf.includes('aq_f1')) {
      combat.extraRelentless = true;
      combat.ployNotes.push('[화력] 긴급 강하(Hot Drop · 26.06): 6" 이내 대상 공격 주사위 전부 재굴림(혹독)');
    }
  }
  if (defTeam && defTeam.factionId === 'tempestus_aquilons') {
    if (isRanged && target && target.dropObscuredTp === state.tp) {
      combat.ployObscured = true;
      combat.ployNotes.push('[강하 투입] 착지 직후 차폐(Obscured): 이번 TP(또는 다음 운용 종료)까지 사격 시 자동 차폐 적용');
    }
    if (defStrat.includes('aq_s3')) {
      const autoDet = !!(attacker && attacker.statusTags && attacker.statusTags.detected);
      const isDet = autoDet || !!combat.ployConds.aq_s3_det;
      if (!autoDet) combat.ployCondChips.push({ key: 'aq_s3_det', label: '상공 관측: 탐지(Detected) 적 공격', active: isDet });
      if (isDet) {
        if (isRanged) {
          if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
          combat.ployNotes.push('[전략] 상공 관측(Eye Above): 탐지 적 사격 시 방어 주사위 1개 무료 재굴림');
        } else if (isMelee) {
          combat.aqEyeDoubleBlock = true;
          combat.ployNotes.push('[전략] 상공 관측(Eye Above): 탐지 적 근접전 시 막기 1회로 상대 성공 2개 상쇄');
        }
      }
    }
  }

  // --- [3묶음] 데스워치 (Deathwatch — 공식 PDF 26.10 & 26.12.02 패치) ---
  if (atkTeam && atkTeam.factionId === 'deathwatch') {
    if (atkStrat.includes('dw_s2')) {
      combat.ignoreAtkInjured = true;
      combat.ployNotes.push('[전략] 두려움을 모르리라(ATSKNF): 부상 능력치/무기 페널티 무시');
    }
    if (atkStrat.includes('dw_s3')) {
      const selOrd = atkTeam.dwMissionTacticOrder || '';
      if (selOrd && target && target.order === selOrd) {
        combat.extraBalanced = true;
        combat.ployNotes.push(`[전략] 임무 전술(Mission Tactics): ${selOrd==='engage'?'교전':'은폐'} 적 대상 균형(Balanced)`);
      } else if (!selOrd) {
        const togOn = !!combat.ployConds.dw_s3_match;
        combat.ployCondChips.push({ key: 'dw_s3_match', label: '임무 전술: 지정 명령 일치 (균형)', active: togOn });
        if (togOn) {
          combat.extraBalanced = true;
          combat.ployNotes.push('[전략] 임무 전술(Mission Tactics): 지정 명령 적 대상 균형(Balanced)');
        }
      } else {
        combat.ployNotes.push(`[전략] 임무 전술 활성 (지정: ${selOrd==='engage'?'교전':'은폐'} · 대상 명령 불일치)`);
      }
    }
    if (isRanged && atkFf.includes('dw_f1')) {
      combat.extraSaturate = true;
      combat.ignoreObscured = true;
      combat.ployNotes.push('[화력] 고급 오스펙스 스캔: 원거리 포화(Saturate) + 적 차폐(Obscured) 불가');
    }
    if (atkFf.includes('dw_f3')) {
      const defFacObj = defTeam && defTeam.factionId ? FACTIONS[defTeam.factionId] : null;
      const defArmy = defFacObj && defFacObj.army ? defFacObj.army : '';
      const isImperiumTarget = defArmy === 'imperium';
      const isChaosTarget = defArmy === 'chaos';
      const isKnownXenosTarget = (!!defArmy && !['imperium', 'chaos', 'npo'].includes(defArmy)) || (defTeam && defTeam.factionId === 'devlan_tyranids');
      if (isImperiumTarget) {
        combat.ployNotes.push('[화력] Suffer Not the Alien(26.12.02): 제국(IMPERIUM) 대상 — 추가 효과 없음');
      } else if (isChaosTarget) {
        combat.extraCeaseless = true;
        combat.ployNotes.push('[화력] Suffer Not the Alien(26.12.02): 카오스(CHAOS) 대상 — 집요(Ceaseless) 적용');
      } else if (isKnownXenosTarget) {
        combat.extraRelentless = true;
        combat.ployNotes.push('[화력] Suffer Not the Alien(26.12.02): 제노스(XENOS) 대상 — 혹독(Relentless) 적용');
      } else {
        const manualXenos = !!combat.ployConds.dw_f3_xenos;
        const manualChaos = !manualXenos && !!combat.ployConds.dw_f3_chaos;
        combat.ployCondChips.push({ key: 'dw_f3_chaos', label: 'Suffer Not: 카오스 대상 (집요)', active: manualChaos });
        combat.ployCondChips.push({ key: 'dw_f3_xenos', label: 'Suffer Not: 제노스 대상 (혹독)', active: manualXenos });
        if (manualXenos) {
          combat.extraRelentless = true;
          combat.ployNotes.push('[화력] Suffer Not the Alien(26.12.02): 제노스(XENOS) 대상 — 혹독(Relentless) 적용');
        } else if (manualChaos) {
          combat.extraCeaseless = true;
          combat.ployNotes.push('[화력] Suffer Not the Alien(26.12.02): 카오스(CHAOS) 대상 — 집요(Ceaseless) 적용');
        } else {
          combat.ployNotes.push('[화력] Suffer Not the Alien(26.12.02): NPO/커스텀 대상 세력 선택 필요 (제국 없음 · 카오스 집요 · 제노스 혹독)');
        }
      }
    }
    if (isMelee && atkStrat.includes('dw_s1')) {
      const inOpp = !!combat.ployConds.dw_s1_opp_terr;
      combat.ployCondChips.push({ key: 'dw_s1_opp_terr', label: '학살의 방패: 상대 진영 내부 (피해4+ -1)', active: inOpp });
      if (inOpp) {
        combat.atkDmg4Minus1 = true;
        combat.ployNotes.push('[전략] 학살의 방패: 상대 진영 내부 반격 피해 4+ -1 경감');
      }
    }
    if (isMelee) {
      if (combat.dwDigitalWeaponUsedThisCombat) {
        combat.ployNotes.push('[장비] 디지털 웨폰 적용됨: 근접 시작 즉시 +1 피해 (TP당 1회)');
      } else if (hasTeamEquip(atkTeam, 'dw_e1')) {
        combat.dwDigitalWeaponAvail = true;
        combat.ployActionBtns.push({ label: '디지털 웨폰 발동 (즉시 +1 피해 · TP1회)', fn: 'useDigitalWeaponInCombat()' });
      }
    }
  }
  if (defTeam && defTeam.factionId === 'deathwatch') {
    if (isMelee && defStrat.includes('dw_s3')) {
      const selOrd = defTeam.dwMissionTacticOrder || '';
      if ((selOrd && attacker && attacker.order === selOrd) || (!selOrd && !!combat.ployConds.dw_s3_def_match)) {
        combat.defExtraBalanced = true;
        combat.ployNotes.push('[전략] 임무 전술(Mission Tactics): 지정 명령 적 상대 반격 시 균형(Balanced)');
      } else if (!selOrd) {
        combat.ployCondChips.push({ key: 'dw_s3_def_match', label: '임무 전술(반격): 지정 명령 일치 (균형)', active: !!combat.ployConds.dw_s3_def_match });
      }
    }
    if (defStrat.includes('dw_s1')) {
      const inOpp = !!combat.ployConds.dw_s1_opp_terr;
      combat.ployCondChips.push({ key: 'dw_s1_opp_terr', label: '학살의 방패: 상대 진영 내부 (피해4+ -1)', active: inOpp });
      if (inOpp) {
        combat.defDmg4Minus1 = true;
        combat.ployNotes.push('[전략] 학살의 방패(26.10): 상대 진영 완전 내부 피격 시 4+ 피해 -1 경감');
      }
    }
    if (isRanged && defStrat.includes('dw_s4')) {
      const inMy = !!combat.ployConds.dw_s4_my_terr;
      combat.ployCondChips.push({ key: 'dw_s4_my_terr', label: '긴 경계: 아군 진영 내부 (방어 1개 재굴림)', active: inMy });
      if (inMy) {
        if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
        combat.ployNotes.push('[전략] 긴 경계(The Long Vigil): 아군 진영 내부 사격 방어 1개 무료 재굴림');
      }
    }
    if (isRanged && defFf.includes('dw_f2')) {
      combat.promoteDefSaveToCrit += 1;
      combat.ployNotes.push('[화력] 초인적 생리학(KT24): 성공한 일반 방어 주사위 1개 → 결정적 방호(치명 방어) 승격');
    }
  }

  // --- [4묶음] 머더윙 (Murderwing — 공식 PDF 26.01 / 26.06) ---
  if (atkTeam && atkTeam.factionId === 'murderwing') {
    if (atkStrat.includes('mw_s1')) {
      const autoWounded = !!(target && target.currentWounds < target.maxWounds);
      const autoAplPen = !!(target && getMaxAp(target) < (target.apl || 2));
      const autoHigh = !!(attacker && attacker.statusTags && attacker.statusTags.vantage);
      const activeCull = autoWounded || autoAplPen || autoHigh || !!combat.ployConds.mw_s1_cond;
      if (!autoWounded && !autoAplPen && !autoHigh) {
        combat.ployCondChips.push({ key: 'mw_s1_cond', label: '약자 도태: 2" 아래/APL감소/피해 적 (응징)', active: activeCull });
      }
      if (activeCull) {
        combat.extraPunishing = true;
        combat.ployNotes.push('[전략] 약자 도태(Cull the Weak): 조건 충족 적 공격 시 응징(Punishing) 부여');
      }
    }
    if (isMelee && atkStrat.includes('mw_s2')) {
      combat.atkMeleeDefNorm3Minus1 = true;
      combat.ployNotes.push('[전략] 공포 주입(Instil Fear): 근접 공격 중 상대 일반 피해 3+ 타격 -1 경감');
    }
    if (atkStrat.includes('mw_s4')) {
      const autoHigh = !!(attacker && attacker.statusTags && attacker.statusTags.vantage);
      const activePred = autoHigh || !!combat.ployConds.mw_s4_boost;
      if (!autoHigh) {
        combat.ployCondChips.push({ key: 'mw_s4_boost', label: '상공의 포식자: 2" 고지/BOOST 운용 (균형)', active: activePred });
      }
      if (activePred) {
        combat.extraBalanced = true;
        combat.ployNotes.push('[전략] 상공의 포식자(Predators Above): 2" 고지/BOOST 무기 균형(Balanced)');
      }
    }
  }
  if (defTeam && defTeam.factionId === 'murderwing') {
    if (isRanged && defStrat.includes('mw_s3')) {
      const autoHigh = !!(target && target.statusTags && target.statusTags.vantage);
      const activeNm = autoHigh || !!combat.ployConds.mw_s3_boost;
      if (!autoHigh) {
        combat.ployCondChips.push({ key: 'mw_s3_boost', label: '상공의 악몽: 2" 고지/TP BOOST (방어 재굴림)', active: activeNm });
      }
      if (activeNm) {
        if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
        combat.ployNotes.push('[전략] 상공의 악몽(Nightmare on High): 사격 방어 주사위 1개 무료 재굴림');
      }
    }
  }

  // --- [4묶음] 셀레스티안 인시디언트 (Celestian Insidiants — 공식 PDF 26.01) ---
  if (atkTeam && atkTeam.factionId === 'celestian_insidiants') {
    if (atkStrat.includes('ci_s1')) {
      const autoSusp = !!(target && target.statusTags && target.statusTags.suspicion);
      const activeSusp = autoSusp || !!combat.ployConds.ci_s1_susp;
      if (!autoSusp) {
        combat.ployCondChips.push({ key: 'ci_s1_susp', label: '의심과 처단: 의심 토큰 보유 적 (응징)', active: activeSusp });
      }
      if (activeSusp) {
        combat.extraPunishing = true;
        combat.ployNotes.push('[전략] 의심과 처단(Suspect & Eliminate): 의심 토큰 적 공격 시 응징(Punishing)');
      }
    }
    if (atkStrat.includes('ci_s2') && attacker && attacker.currentWounds < attacker.maxWounds) {
      combat.extraBalanced = true;
      combat.ployNotes.push('[전략] 고통과 희생(Suffering & Sacrifice): 피해 입은 아군 무기 균형(Balanced)');
    }
    if (isMelee && atkStrat.includes('ci_s4') && attacker && attacker.inspiring) {
      combat.atkDmg4Minus1 = true;
      combat.ployNotes.push('[전략] 성스러운 회복력(Holy Resilience): 고무 상태 근접전 4+ 반격 피해 -1 경감');
    }
    if (atkFf.includes('ci_f4')) {
      const defFacObj = defTeam && defTeam.factionId ? FACTIONS[defTeam.factionId] : null;
      const autoChaosOrPsyk = !!(defFacObj && defFacObj.army === 'chaos') || isPsykerOp(target) || !!combat.antiPsykerTarget;
      const autoNonImp = !!(defFacObj && defFacObj.army && defFacObj.army !== 'imperium');
      const isChaosPsyk = autoChaosOrPsyk || !!combat.ployConds.ci_f4_cp;
      const isNonImp = isChaosPsyk || autoNonImp || !!combat.ployConds.ci_f4_nonimp;
      if (!autoChaosOrPsyk) combat.ployCondChips.push({ key: 'ci_f4_cp', label: '열렬한 증오: 카오스/사이커 (혹독)', active: isChaosPsyk });
      if (!autoNonImp && !isChaosPsyk) combat.ployCondChips.push({ key: 'ci_f4_nonimp', label: '열렬한 증오: 비제국 적 (집요)', active: isNonImp });
      if (isChaosPsyk) {
        combat.extraRelentless = true;
        combat.ployNotes.push('[화력] 열렬한 증오(Fervent Hate): 카오스/사이커 대상 혹독(Relentless)');
      } else if (isNonImp) {
        combat.extraCeaseless = true;
        combat.ployNotes.push('[화력] 열렬한 증오(Fervent Hate): 비제국 적 대상 집요(Ceaseless)');
      } else {
        combat.ployNotes.push('[화력] 열렬한 증오 활성 (비제국/카오스·사이커 토글 선택 시 적용)');
      }
    }
  }
  if (defTeam && defTeam.factionId === 'celestian_insidiants') {
    const isPsychicWeapon = !!(prof && /사이킥|psychic/i.test(`${prof.wr || ''} ${prof.name || ''}`));
    if (isRanged && isPsychicWeapon) {
      combat.psychicRangedImmune = true;
      combat.ployNotes.push('[팩션 규칙] 마녀 사냥꾼의 무기: 사이킥(PSYCHIC) 원거리 무기 피해 완전 면역 (0 DMG)');
    }
    if (isMelee && defStrat.includes('ci_s2') && target && target.currentWounds < target.maxWounds) {
      combat.defExtraBalanced = true;
      combat.ployNotes.push('[전략] 고통과 희생(Suffering & Sacrifice): 피해 입은 아군 반격 시 균형(Balanced)');
    }
    if (isRanged && defStrat.includes('ci_s3') && target && target.order === 'engage') {
      if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
      combat.ployNotes.push('[전략] 분노의 결의(Wrathful Determination): 교전 명령 아군 사격 방어 1개 재굴림');
    }
    if (isMelee && defStrat.includes('ci_s4') && target && target.inspiring) {
      combat.defDmg4Minus1 = true;
      combat.ployNotes.push('[전략] 성스러운 회복력(Holy Resilience): 고무 상태 근접 반격 시 4+ 피해 -1 경감');
    }
  }

  // --- [5묶음] 스펙터 스쿼드 (Spectre Squad — 공식 PDF 26.05) ---
  if (atkTeam && atkTeam.factionId === 'spectre_squad') {
    if (isRanged && atkStrat.includes('sp_s1') && !(prof && /제압|Suppressive/i.test(String(prof.name || '')))) {
      const ambOn = !!combat.ployConds.sp_s1_ambush;
      combat.ployCondChips.push({ key: 'sp_s1_ambush', label: '매복 일제사격: 3" 외 비유효 시작 (궤멸 +1)', active: ambOn });
      if (ambOn) {
        combat.ployDevastating += 1;
        combat.ployNotes.push('[전략] 매복 일제사격(Ambushing Volley): 원거리 무기 궤멸(Devastating) +1 적용');
      }
    }
    if (atkStrat.includes('sp_s2')) {
      const readyAllies = (atkTeam.operatives || []).filter(o => o.currentWounds > 0 && o.ready).length;
      const isLast = readyAllies <= 1 || !!combat.ployConds.sp_s2_last;
      if (readyAllies > 1) {
        combat.ployCondChips.push({ key: 'sp_s2_last', label: '인내: 이번 TP 마지막 아군 운용 (혹독)', active: isLast });
      }
      if (isLast) {
        combat.extraRelentless = true;
        combat.ployNotes.push('[전략] 인내(Patience): TP 마지막 아군 운용 공격 시 혹독(Relentless)');
      }
    }
    if (isRanged && atkStrat.includes('sp_s4')) {
      const autoCov = !!(attacker && attacker.statusTags && attacker.statusTags.cover);
      const covOn = autoCov || !!combat.ployConds.sp_s4_cov;
      if (!autoCov) {
        combat.ployCondChips.push({ key: 'sp_s4_cov', label: '은밀한 교전: 대상 시점 엄폐 (집요/집요+균형)', active: covOn });
      }
      if (covOn) {
        if (wr.ceaseless || combat.extraCeaseless) {
          combat.extraCeaseless = true;
          combat.extraBalanced = true;
          combat.ployNotes.push('[전략] 은밀한 교전(Hidden Engagement · 2026): 기존 집요 무기 → 집요(Ceaseless) + 균형(Balanced)');
        } else {
          combat.extraCeaseless = true;
          combat.ployNotes.push('[전략] 은밀한 교전(Hidden Engagement · 2026): 엄폐 사격 무기 집요(Ceaseless)');
        }
      }
    }
    if (isMelee && (atkFf.includes('sp_f4') || (attacker && attacker.silentKillersTp === state.tp))) {
      combat.atkFirstMeleeDmgBonus += 3;
      combat.spSilentKillersSingleStrike = true;
      combat.ployNotes.push('[화력] 침묵의 암살자(Silent Killers): 근접 첫 타격 +3 DMG (추가 성공 해결 불가)');
    }
    if (isRanged) {
      if (combat.spThermalScopeUsedThisCombat) {
        combat.ignoreObscured = true;
        combat.ployNotes.push('[장비] 비드-피드 삼각측량 적용됨: 교차 시야/비콘 6" 대상 차폐 무시 (TP1회)');
      } else if (hasTeamEquip(atkTeam, 'sp_e2')) {
        combat.spThermalScopeAvail = true;
        combat.ployActionBtns.push({ label: '비드-피드 삼각측량 사용 (차폐 무시 · TP1회)', fn: 'useThermalScopeInCombat()' });
      }
    }
  }
  if (defTeam && defTeam.factionId === 'spectre_squad') {
    if (isMelee && defFf.includes('sp_f2')) {
      const useFirstBlock = !!combat.ployConds.sp_f2_first;
      combat.ployCondChips.push({ key: 'sp_f2_first', label: '대비된 방어: 선제 막기 모드 (OFF 시 2개 상쇄)', active: useFirstBlock });
      if (useFirstBlock) {
        combat.meleeFirstTurn = 'def';
        combat.ployNotes.push('[화력] 대비된 방어(Prepared Defence ①): 주사위 해결 시작 시 방어자가 먼저 막기 수행');
      } else {
        combat.spPreparedDefDoubleBlock = true;
        combat.ployNotes.push('[화력] 대비된 방어(Prepared Defence ②): 방어자 막기 1회로 상대 미해결 성공 2개 동시 상쇄');
      }
    }
  }

  // --- [5묶음] 카스킨 (Kasrkin — 공식 PDF 26.01 & 무술 숙련 2종 동시 적용) ---
  if (atkTeam && atkTeam.factionId === 'kasrkin') {
    const ksAtkSkills = typeof getKasrkinActiveSkills === 'function' ? getKasrkinActiveSkills(atkTeam) : [];
    if (isRanged && ksAtkSkills.some(s => s.includes('화력 집중'))) {
      combat.extraSevere = true;
      combat.ployNotes.push('[무술 숙련] 화력 집중(Light \'Em Up): 사격 무기 중상(Severe) 자동 적용');
    }
    if (isMelee && ksAtkSkills.some(s => s.includes('카디아를 위하여'))) {
      combat.meleePloyDmgBonus += 1;
      combat.ployNotes.push('[무술 숙련] 카디아를 위하여(For Cadia): 근접 일반·결정적 피해 +1 자동 적용');
    }
    if (isRanged && atkStrat.includes('ks_s1') && prof && /핫샷|마크스맨/.test(String(prof.name || ''))) {
      const noCovOrScan = !combat.cover || !!combat.ployConds.ks_s1_scan;
      if (combat.cover) combat.ployCondChips.push({ key: 'ks_s1_scan', label: '섬멸 대형: 엄폐불가/스캔 대상', active: noCovOrScan });
      if (noCovOrScan) {
        if (/발리건|볼리건|Volley/i.test(String(prof.name || ''))) {
          combat.extraPiercing = Math.max(combat.extraPiercing || 0, 1);
          combat.ployNotes.push('[전략] 섬멸 대형(Elimination Pattern): 핫샷 발리건 관통 1(Piercing 1)');
        } else {
          combat.ployPiercingCrits = Math.max(combat.ployPiercingCrits, 1);
          combat.ployNotes.push('[전략] 섬멸 대형(Elimination Pattern): 핫샷 무기 결정적 관통 1(Piercing Crits 1)');
        }
      }
    }
    if (isRanged && atkStrat.includes('ks_s3')) {
      const in5 = !!combat.ployConds.ks_s3_5in;
      combat.ployCondChips.push({ key: 'ks_s3_5in', label: '소탕 작전: 소탕 마커 5" 내 교전 (집요)', active: in5 });
      if (in5) {
        combat.extraCeaseless = true;
        combat.ployNotes.push('[전략] 소탕 작전(Clearance Sweep): 마커 수평 5" 내 사격 집요(Ceaseless)');
      }
    }
    if (isRanged && atkFf.includes('ks_f2')) {
      const autoValid = !!(target && !target.ready && !combat.cover);
      const activeNt = autoValid || !!combat.ployConds.ks_f2_valid;
      if (!autoValid) combat.ployCondChips.push({ key: 'ks_f2_valid', label: '표적 무력화: 소진 & 비엄폐/스캔 확인 (혹독)', active: activeNt });
      if (activeNt) {
        combat.extraRelentless = true;
        combat.ployNotes.push('[화력] 표적 무력화(Neutralise Target · WCW): 공격 주사위 전부 재굴림(혹독)');
      }
    }
    if (isRanged && hasTeamEquip(atkTeam, 'ks_e1') && prof && !/피스톨|수류탄/.test(String(prof.name || ''))) {
      const in3 = !!combat.ployConds.ks_e1_3in;
      combat.ployCondChips.push({ key: 'ks_e1_3in', label: '전술 손잡이 3" 내 (정확 1)', active: in3 });
      if (in3) {
        combat.extraAccurate += 1;
        combat.ployNotes.push('[장비] 전술 손잡이(Foregrip): 3" 내 비피스톨 사격 정확 1');
      }
    }
    if (hasTeamEquip(atkTeam, 'ks_e2') && !combat.ksRelicUsedThisCombat) {
      combat.ksRelicAvail = true;
      combat.ployNotes.push('[장비] 카디아의 성유물 보유: 실패 2+ 시 1개 제거·1개 일반 성공 전환 (TP1회)');
    }
    if (isRanged && hasTeamEquip(atkTeam, 'ks_e3') && prof && /핫샷|마크스맨/.test(String(prof.name || '')) && !/피스톨/.test(String(prof.name || ''))) {
      const over6 = !combat.closeRange && !combat.ployConds.ks_e3_off;
      combat.ployCondChips.push({ key: 'ks_e3_off', label: '장거리 조준경 6" 이내(미적용)', active: !!combat.ployConds.ks_e3_off });
      if (over6) {
        combat.extraSaturate = true;
        combat.ployNotes.push('[장비] 장거리 조준경(Long-Range Scope): 6" 초과 핫샷 사격 포화(Saturate) 자동 적용');
      }
    }
  }
  if (defTeam && defTeam.factionId === 'kasrkin') {
    const ksDefSkills = typeof getKasrkinActiveSkills === 'function' ? getKasrkinActiveSkills(defTeam) : [];
    if (ksDefSkills.some(s => s.includes('냉철한 의지'))) {
      combat.ployNotes.push('[무술 숙련] 냉철한 의지(Ice in Their Veins): 피해 적용 시 턴당 1회 피해 -1 경감 (최소 1)');
    }
    if (isRanged && defStrat.includes('ks_s2') && combat.cover) {
      if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
      combat.ployNotes.push('[전략] 엄폐 교전(Engage from Cover): 엄폐 중 사격 방어 주사위 1개 무료 재굴림');
    }
  }

  // --- [6묶음] 리저너리 (Legionaries — 공식 PDF 25.10 & WCW) ---
  if (atkTeam && atkTeam.factionId === 'legionaries') {
    if (atkStrat.includes('leg_s1') && attacker && attacker.chaosMark === 'nurgle') {
      combat.ignoreAtkInjured = true;
      combat.ployNotes.push('[전략] 완강함(Implacable · 너글): 부상 능력치/무기 페널티 무시');
    }
    if (isMelee && atkStrat.includes('leg_s2')) {
      const moved = !!combat.ployConds.leg_s2_moved || (attacker && Array.isArray(attacker.actionsUsed) && attacker.actionsUsed.some(a => /재배치|질주|돌격|후퇴/.test(a)));
      if (!moved) combat.ployCondChips.push({ key: 'leg_s2_moved', label: '수은의 속도: 이번 TP 이동 (적 반격 명중+1)', active: false });
      else {
        combat.defMeleeHitMod += 1;
        combat.ployNotes.push('[전략] 수은의 속도(Quicksilver Speed): 이동 후 근접전 시 적 근접 명중 +1 악화 (부상 비누적)');
      }
    }
    if (isRanged && atkStrat.includes('leg_s3') && target && target.ready) {
      combat.extraBalanced = true;
      combat.ployNotes.push('[전략] 변덕스러운 운명(Fickle Fates): 준비(Ready) 적 사격 시 균형(Balanced)');
    }
    if (isMelee && atkStrat.includes('leg_s4')) {
      if (attacker && attacker.chaosMark === 'khorne') {
        combat.meleePloyDmgBonus += 1;
        combat.atkMeleeDmgCap7 = true;
        combat.ployNotes.push('[전략] 피의 신께 피를(코른): 근접 무기 일반·치명 피해 모두 +1 (최대 7)');
      } else {
        combat.atkFirstMeleeDmgBonus += 1;
        combat.atkMeleeDmgCap7 = true;
        combat.ployNotes.push('[전략] 피의 신께 피를(비코른): 근접 첫 타격 피해 +1 (최대 7)');
      }
    }
    if (isRanged && atkFf.includes('leg_f2') && attacker && attacker.chaosMark === 'nurgle') {
      const in3 = !!combat.ployConds.leg_f2_3in;
      combat.ployCondChips.push({ key: 'leg_f2_3in', label: '악성 오라: 3" 이내 적 (관통 1)', active: in3 });
      if (in3) {
        combat.extraPiercing = Math.max(combat.extraPiercing || 0, 1);
        combat.ployNotes.push('[화력] 악성 오라(Malignant Aura · 너글): 3" 이내 적 사격 관통 1(Piercing 1)');
      }
    }
    if (isRanged && prof && /볼트건|볼트 피스톨/.test(String(prof.name || ''))) {
      if (combat.legTaintedRoundsUsedThisCombat) {
        combat.extraRending = true;
        combat.ployNotes.push('[장비] 오염된 탄약 적용됨: 볼트 사격 파쇄(Rending · TP1회)');
      } else if (hasTeamEquip(atkTeam, 'leg_e1')) {
        combat.legTaintedRoundsAvail = true;
        combat.ployActionBtns.push({ label: '오염된 탄약 사용 (파쇄 부여 · TP1회)', fn: 'useTaintedRoundsInCombat()' });
      }
    }
    if (isMelee && hasTeamEquip(atkTeam, 'leg_e3')) {
      combat.ployNotes.push('[장비] 사악한 칼날 보유: 근접 무기 목록에 5A 3+ 3/4 프로필 자동 추가됨');
    }
    if (typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(atkTeam, 'leg_e4') && atkTeam.chaosTalismanTp === state.tp && attacker && attacker.chaosMark === atkTeam.chaosTalismanMark && !combat.legChaosTalismanUsedThisCombat) {
      combat.legChaosTalismanAvail = true;
      combat.ployNotes.push('[장비] 카오스 부적 활성: 실패 2+ 시 자해 D3 후 일반 성공 1개 전환 가능');
    }
  }
  if (defTeam && defTeam.factionId === 'legionaries') {
    if (isMelee && target && target.chaosMark === 'undivided') {
      combat.defExtraCeaseless = true;
      combat.ployNotes.push('[카오스의 낙인] 언디바이디드(잔혹한 약탈자): 근접 반격 시 집요(Ceaseless) 자동 적용');
    }
    if (isRanged && defStrat.includes('leg_s1')) {
      combat.ployPierce1ToCrits = true;
      combat.ployNotes.push('[전략] 완강함(Implacable): 상대 관통 1 → 결정적 관통 1로 약화');
    }
    if (isRanged && defStrat.includes('leg_s2') && target && target.chaosMark === 'slaanesh' && !combat.closeRange) {
      const moved = !!combat.ployConds.leg_s2_def_moved;
      combat.ployCondChips.push({ key: 'leg_s2_def_moved', label: '수은의 속도(슬라네쉬): 6" 초과·이동 (적 명중+1)', active: moved });
      if (moved) {
        const atkAlreadyInj = attacker && attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
        if (!atkAlreadyInj) combat.atkHitMod += 1;
        combat.ployNotes.push('[전략] 수은의 속도(슬라네쉬): 6" 초과 사격 적 명중 +1 악화 (부상 비누적)');
      }
    }
    if (isRanged && defStrat.includes('leg_s3') && target && target.ready && target.chaosMark === 'tzeentch' && !combat.legFickleUsedThisCombat) {
      combat.legFickleDefAvail = true;
      combat.ployNotes.push('[전략] 변덕스러운 운명(젠취): 치명 방어 보전 시 실패 1개→일반 방어 전환 가능');
    }
    if (typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(defTeam, 'leg_e2') && defTeam.wardedArmourTp === state.tp && target && defTeam.wardedArmourOpId === target.id) {
      combat.ployNotes.push('[장비] 수호 룬 갑옷 활성: 방호 수치 SV 2+ 자동 적용');
    }
  }

  // --- [6묶음] 플레이그 마린 (Plague Marines — 공식 PDF 25.07/25.11) ---
  if (atkTeam && atkTeam.factionId === 'plague_marines') {
    if (atkStrat.includes('pm_s2')) {
      const movedFar = attacker && Array.isArray(attacker.actionsUsed) && attacker.actionsUsed.some(a => /재배치|돌격|후퇴/.test(a));
      const activeLd = !movedFar || !!combat.ployConds.pm_s2_stay;
      if (movedFar) combat.ployCondChips.push({ key: 'pm_s2_stay', label: '육중한 죽음: 3" 이하 이동 확인 (집요)', active: activeLd });
      if (activeLd) {
        combat.extraCeaseless = true;
        combat.ployNotes.push('[전략] 육중한 죽음(Lumbering Death): 3" 이하 이동 시 무기 집요(Ceaseless)');
      }
    }
    if (hasTeamEquip(atkTeam, 'pm_e1')) {
      combat.ignoreAtkInjured = true;
      combat.ployNotes.push('[장비] 역병 종(Plague Bells): 부상 페널티 완전 무시');
    }
    if (isRanged && hasTeamEquip(atkTeam, 'pm_e4') && prof && /볼트건|볼트 피스톨/.test(String(prof.name || ''))) {
      combat.extraSevere = true;
      combat.pmPlagueRoundsPoison = true;
      combat.ployNotes.push('[장비] 역병 탄약(Plague Rounds): 볼트 사격 독성(Poison) + 중상(Severe)');
    }
    if (atkFf.includes('pm_f4')) {
      combat.ployNotes.push('[화력] 부패의 저주(Curse of Rot): 상대 주사위 눈 3마다 1 피해 & 보전·재굴림 불가 (즉발 적용)');
    }
  }
  if (defTeam && defTeam.factionId === 'plague_marines') {
    if (defStrat.includes('pm_s1')) {
      const atkPoisoned = !!(attacker && attacker.statusTags && attacker.statusTags.poisoned);
      const in3 = !!combat.ployConds.pm_s1_3in;
      combat.ployCondChips.push({ key: 'pm_s1_3in', label: `전염: ${atkPoisoned?'독성 적 3" 내':'아이콘 베어러 3" 내'} (적 명중+1)`, active: in3 });
      if (in3) {
        const atkAlreadyInj = attacker && attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
        if (!atkAlreadyInj) combat.atkHitMod += 1;
        combat.ployNotes.push('[전략] 전염(Contagion): 3" 시야 내 적 공격 명중 +1 악화 (부상 비누적)');
      }
    }
    if (isMelee && defStrat.includes('pm_s2')) {
      combat.defExtraCeaseless = true;
      combat.ployNotes.push('[전략] 육중한 죽음(Lumbering Death): 반격(Retaliate) 무기 집요(Ceaseless) 자동 적용');
    }
    if (isRanged && defStrat.includes('pm_s3')) {
      const fliesOn = !!combat.ployConds.pm_s3_on;
      combat.ployCondChips.push({ key: 'pm_s3_on', label: '파리 떼 구름: 마커 1" 내 & 3" 초과 (차폐)', active: fliesOn });
      if (fliesOn) {
        combat.ployObscured = true;
        combat.ployNotes.push('[전략] 파리 떼 구름(Cloud of Flies): 마커 1" 완전 내부 · 3" 초과 사격 차폐 적용');
      }
    }
    if (defFf.includes('pm_f2')) {
      combat.pmSickeningResil = true;
      combat.ployNotes.push('[화력] 역겨운 복원력(Sickening Resilience): 주사위 없이 자동 피해 -1 (최소 2)');
    }
  }

  // --- [7묶음] 이그잭션 스쿼드 (Exaction Squad — 공식 PDF 25.10) ---
  if (atkTeam && atkTeam.factionId === 'exaction_squad') {
    if (isMelee && typeof isMastiffOp === 'function' && isMastiffOp(attacker) && typeof getExMastiffPatterns === 'function' && getExMastiffPatterns(atkTeam).includes('aggressive')) {
      combat.extraRelentless = true;
      combat.ployNotes.push('[공격 패턴] 공격적(Aggressive): 사이버-마스티프 근접전 혹독(Relentless) 자동 적용');
    }
    if (isRanged && atkStrat.includes('ex_s1')) {
      combat.ployNotes.push('[전략] 죄는 스스로 드러난다(Guilt Reveals Itself): 4" 이내 적 엄폐 대상 차단 무시 (2" 밖 엄폐 방호는 유지)');
    }
    if (isMelee && atkStrat.includes('ex_s3')) {
      const autoCt = !!(attacker && attacker.counteracting);
      const okMove = autoCt || !combat.ployConds.ex_s3_over;
      if (!autoCt) combat.ployCondChips.push({ key: 'ex_s3_over', label: '정의 집행: 이동력 초과 이동(미적용)', active: !!combat.ployConds.ex_s3_over });
      if (okMove) {
        combat.extraCeaseless = true;
        combat.ployNotes.push('[전략] 정의 집행(Dispense Justice): 이동력 이하 이동·대응 시 근접 집요(Ceaseless)');
      }
    }
    if (isRanged && atkStrat.includes('ex_s4')) {
      const isGunner = !!(attacker && /거너|Gunner/i.test(String(attacker.name || '') + ' ' + String(attacker.role || '')));
      const in6 = isGunner || !!combat.closeRange || !!combat.ployConds.ex_s4_6in;
      if (!isGunner) combat.ployCondChips.push({ key: 'ex_s4_6in', label: '최종 칙령: 6" 이내 적 (균형)', active: in6 });
      if (in6) {
        combat.extraBalanced = true;
        combat.ployNotes.push('[전략] 최종 칙령(Terminal Decree): 6" 내 사격/거너 사격 시 무기 균형(Balanced)');
      }
    }
    if (isRanged && atkFf.includes('ex_f1')) {
      combat.ployNotes.push('[화력] 황제 율법의 긴 팔(Long Arm): Range x 원거리 무기(프래그/크랙 제외) 사거리 +3" 확장');
    }
    if (isRanged && prof && /샷건|샷피스톨/.test(String(prof.name || ''))) {
      if (combat.exSpecialShellMode === 'saturate') {
        combat.extraSaturate = true;
        combat.ployNotes.push('[장비] 특수 탄약 산탄 적용됨: 포화(Saturate)');
      } else if (combat.exSpecialShellMode === 'piercing') {
        const tSv = target ? parseHitVal(typeof getEffectiveSv === 'function' ? getEffectiveSv(target) : target.sv) : 4;
        if (tSv <= 3) {
          combat.extraPiercing = Math.max(combat.extraPiercing || 0, 1);
          combat.ployNotes.push('[장비] 특수 탄약 산탄 적용됨: 대상 SV 3+↑ → 관통 1');
        } else {
          combat.ployNotes.push('[장비] 특수 탄약 산탄(관통 1): 대상 SV가 4+ 이하이므로 미적용');
        }
      } else if (combat.exSpecialShellMode === 'torrent') {
        combat.ployNotes.push('[장비] 특수 탄약 산탄 적용됨: 격류 1" (2차 대상 최대 1명)');
      } else if (hasTeamEquip(atkTeam, 'ex_e3')) {
        combat.exExecShellAvail = true;
        combat.ployActionBtns.push({ label: '특수 산탄: 포화 (TP2회)', fn: "useExSpecialShellInCombat('saturate')" });
        combat.ployActionBtns.push({ label: '특수 산탄: 관통1(SV3+)', fn: "useExSpecialShellInCombat('piercing')" });
        combat.ployActionBtns.push({ label: '특수 산탄: 격류 1"', fn: "useExSpecialShellInCombat('torrent')" });
      }
    }
  }
  if (defTeam && defTeam.factionId === 'exaction_squad') {
    if (isRanged && defStrat.includes('ex_s2')) {
      const in2 = !!combat.ployConds.ex_s2_2in;
      combat.ployCondChips.push({ key: 'ex_s2_2in', label: '불가침 관할권: 목표물/적 2" 내 (방어 재굴림)', active: in2 });
      if (in2) {
        if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
        combat.ployNotes.push('[전략] 불가침 관할권(Inviolate Jurisdiction): 2" 내 사격 방어 주사위 1개 무료 재굴림');
      }
    }
    if (isMelee && defStrat.includes('ex_s3')) {
      combat.defExtraCeaseless = true;
      combat.ployNotes.push('[전략] 정의 집행(Dispense Justice): 반격(Retaliate) 근접 무기 집요(Ceaseless) 자동 적용');
    }
    if (isMelee && typeof isMastiffOp === 'function' && isMastiffOp(target) && typeof getExMastiffPatterns === 'function' && getExMastiffPatterns(defTeam).includes('aggressive')) {
      combat.defExtraRelentless = true;
      combat.ployNotes.push('[공격 패턴] 공격적(Aggressive): 사이버-마스티프 반격 혹독(Relentless) 자동 적용');
    }
    if (hasTeamEquip(defTeam, 'ex_e1')) {
      const in2 = isMelee ? true : !!combat.ployConds.ex_e1_2in;
      if (isRanged) combat.ployCondChips.push({ key: 'ex_e1_2in', label: '점멸 인광 조명등 2" 내 (눈 1 재굴림 차단)', active: in2 });
      if (in2) {
        combat.blockRerollOnes = true;
        combat.ployNotes.push('[장비] 점멸 인광 조명등: 2" 내 적 공격 주사위 눈 1 재굴림 불가');
      }
    }
    if (hasTeamEquip(defTeam, 'ex_e4')) {
      combat.ployNotes.push('[장비] 강화 미러 바이저: APL 변화 무시 · 적 근접 충격(Shock) 면역');
    }
  }

  // --- [공용 장비 실전 연동: 연막탄(Smoke) · 탄약 보관함(u_ammo) · 휴대용 바리케이드(u_portable_barricade)] ---
  if (isRanged && combat.inSmoke) {
    combat.ployObscured = true;
    combat.ployNotes.push('[공용 장비] 연막 내 완전 위치: 차폐(Obscured) 적용 + 관통 2 / 결정적 관통 2 → 각각 1로 완화');
  }
  if (isRanged && attacker && attacker.ammoCacheTp === state.tp && !(prof && prof._isUniversalGrenade)) {
    combat.extraBalanced = true;
    combat.ployNotes.push('[공용 장비] 탄약 보관함(Ammo Resupply): 데이터카드 사격 공격 주사위 1개 무료 재굴림');
  }
  if (isRanged && combat.cover && defTeam && hasTeamEquip(defTeam, 'u_portable_barricade')) {
    const portOn = !!combat.ployConds.u_portable_barricade_on;
    combat.ployCondChips.push({ key: 'u_portable_barricade_on', label: '휴대용 바리케이드 밀착 엄폐 (SV +1, 최대 2+)', active: portOn });
    if (portOn) {
      combat.ployDefSvBonus += 1;
      combat.ployNotes.push('[공용 장비] 휴대용 바리케이드(Protective): 밀착 엄폐 시 방호 수치 SV +1 향상 (최대 2+)');
    }
  }

  // --- [테러 온 데블란 카드 버프 연동: Fleshborer Balanced 등] ---
  if (state && state.appMode === 'devlan' && state.devlan && state.devlan.activeCardBuff) {
    const dBuff = String(state.devlan.activeCardBuff);
    if (isRanged && attacker && attacker.isTermagant && /Balanced|균형/i.test(dBuff) && prof && /플레시보러|Fleshborer/i.test(String(prof.name || ''))) {
      combat.extraBalanced = true;
      combat.ployNotes.push('[데블란 카드] Fleshborer Balanced: 플레시보러 사격 공격 주사위 1개 무료 재굴림');
    }
  }

  // --- [후속 묶음 확장 슬롯: 2~7묶음 팩션별 연동 추가 지점] ---
  if (typeof applyExtraFactionPloysAndEquipToCombat === 'function') {
    applyExtraFactionPloysAndEquipToCombat({ atkTeam, defTeam, attacker, target, prof, wr, atkStrat, defStrat, atkFf, defFf, isMelee, isRanged, targetDamaged });
  }
}

function syncPloysToActiveCombat() {
  if (!combat) return;
  applyActivePloysAndEquipToCombat();
  if (combat.atkDice.length > 0 && combat.mode === 'ranged') {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  }
  renderCombat();
}

function applyFirefightPloyToActiveCombat(teamKey, ployId, ploy) {
  if (!combat) return;
  if (!Array.isArray(combat.activeFirefightPloys)) combat.activeFirefightPloys = [];
  if (!combat.activeFirefightPloys.some(x => x.teamKey === teamKey && x.ployId === ployId)) {
    combat.activeFirefightPloys.push({ teamKey, ployId });
  }
  applyActivePloysAndEquipToCombat();

  // 즉발 효과 처리 (이미 주사위가 굴러간 상태에서도 즉시 반영)
  if (ployId === 'pm_f4' && teamKey === combat.atkTeam && !combat.pmCurseRotUsedThisCombat) {
    const oppDice = combat.mode === 'ranged' ? (combat.defDice || []) : (combat.defMeleeDice || []);
    const threes = oppDice.filter(d => d.val === 3 && !d.used && !d.discarded);
    if (threes.length > 0) {
      combat.pmCurseRotUsedThisCombat = true;
      threes.forEach(d => { d.res = 'miss'; d.discarded = true; d.used = true; d.rerolled = true; });
      const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
      if (target) {
        target.currentWounds = Math.max(0, target.currentWounds - threes.length);
        saveState();
        if (typeof renderTracker === 'function') renderTracker();
        addBattleLog(`[부패의 저주] ${target.name} 주사위 눈 3 (${threes.length}개) 폐기 & 즉시 ${threes.length} 피해!`);
      }
      if (combat.mode === 'ranged' && combat.defRolled) calcShootingDamage();
      else if (combat.mode === 'melee') combat.meleeLog.unshift(`부패의 저주 발동: 상대 눈 3 (${threes.length}개) 폐기 & ${threes.length} 피해!`);
    }
  }
  if (ployId === 'mw_f2' && combat.mode === 'melee') {
    combat.meleeEndedByKo = true;
    combat.meleeSelectedDieIdx = null;
    combat.meleeLog.unshift('오래전 잊힌 명예(Long Forgotten Honour): 치명 해결로 근접 격돌 즉시 종료 & 최대 3" 무료 후퇴!');
  }
  if ((ployId === 'aod_f2' || ployId === 'dw_f2') && teamKey === combat.defTeam && combat.mode === 'ranged' && combat.defRolled && !combat.transhumanPromotedThisCombat) {
    const normSave = combat.defDice.find(d => d.res === 'hit');
    if (normSave) {
      normSave.res = 'crit';
      normSave.rerolled = true;
      combat.transhumanPromotedThisCombat = true;
      calcShootingDamage();
    }
  }


  if (typeof applyExtraFirefightPloyToActiveCombat === 'function') {
    applyExtraFirefightPloyToActiveCombat(teamKey, ployId, ploy);
  }

  if (combat.atkDice.length > 0) {
    if (combat.mode === 'ranged') {
      applyObscuredModifier();
      if (combat.defRolled) calcShootingDamage();
    } else {
      applyObscuredModifier();
    }
  }
  renderCombat();
}

function toggleCombatPloyPanel() {
  if (!combat) return;
  combat.showPloyPanel = !combat.showPloyPanel;
  renderCombat();
}

function buildActiveCombatPloysHtml() {
  if (!combat) return '';
  const notes = combat.ployNotes || [];
  const chips = combat.ployCondChips || [];
  const actBtns = combat.ployActionBtns || [];
  if (!notes.length && !chips.length && !actBtns.length) {
    return `<div class="flex items-center justify-between gap-2" style="padding:5px 9px;border-radius:9px;background:var(--deep);border:1px solid var(--border);font-size:11px;color:var(--dim);">
      <span>교전 적용 중인 플로이·장비 없음</span>
      <button type="button" class="btn btn-xs btn-ghost-orange shrink-0" style="min-height:24px;padding:1px 8px;" onclick="openCombatPloyModal()">플로이</button>
    </div>`;
  }
  const expanded = !!combat.showPloyPanel;
  const onChipsCnt = chips.filter(c => c.active).length;
  const hasCollapsible = notes.length > 0 || chips.length > 0;
  const summaryMeta = [
    notes.length ? `적용 ${notes.length}` : '',
    chips.length ? `조건 ${onChipsCnt}/${chips.length}` : ''
  ].filter(Boolean).join(' · ');

  return `
    <div class="card space-y-1" style="padding:7px 9px;border-color:rgba(245,158,11,0.5);background:rgba(245,158,11,0.06);">
      <div class="flex items-center justify-between gap-1">
        <button type="button" class="flex items-center gap-1 flex-1 text-left" style="background:transparent;padding:0;min-width:0;color:inherit;cursor:${hasCollapsible?'pointer':'default'};" ${hasCollapsible ? 'onclick="toggleCombatPloyPanel()"' : ''}>
          <span class="mono truncate" style="font-size:10.5px;color:var(--orange);font-weight:900;">교전 플로이·장비${summaryMeta ? ` (${summaryMeta})` : ''}</span>
          ${hasCollapsible ? `<span class="badge mono shrink-0" style="font-size:9px;padding:1px 5px;">${expanded ? '접기 ▲' : '상세 ▼'}</span>` : ''}
        </button>
        <button type="button" class="btn btn-xs btn-ghost-orange shrink-0" style="min-height:24px;padding:1px 8px;" onclick="openCombatPloyModal()">발동</button>
      </div>
      ${actBtns.length ? `<div class="flex gap-1 mt-1" style="flex-wrap:wrap;">${actBtns.map(b => `<button type="button" class="btn btn-xs btn-ghost-emerald" style="min-height:26px;" onclick="${b.fn}">${esc(b.label)}</button>`).join('')}</div>` : ''}
      ${expanded ? `
        ${notes.length ? `<div style="font-size:11px;color:#fde68a;line-height:1.45;border-top:1px dashed rgba(245,158,11,0.28);padding-top:5px;">${notes.map(n => `<div>• ${esc(n)}</div>`).join('')}</div>` : ''}
        ${chips.length ? `<div class="tactical-chips mt-1">${chips.map(c => `<button type="button" class="t-chip ${c.active?'active-orange':''}" onclick="toggleCombatPloyCond('${c.key}')">${esc(c.label)} ${c.active?'ON':'OFF'}</button>`).join('')}</div>` : ''}
      ` : (chips.length ? `<div style="font-size:10px;color:var(--muted);">조건 토글 ${chips.length}개 숨김 — 위 <b>[상세 ▼]</b>를 눌러 켜고 끌 수 있습니다.</div>` : '')}
    </div>`;
}

function consumeTeamEquipOne(teamKey, eqId, note = '교전 중 사용') {
  if (typeof recordTeamEquipUse === 'function') {
    recordTeamEquipUse(teamKey, eqId, note);
    if (typeof renderTracker === 'function') renderTracker();
    return;
  }
  const team = state && state.teams && state.teams[teamKey];
  if (!team || !Array.isArray(team.equip)) return;
  const item = team.equip.find(e => e && e.id === eqId);
  if (item && item.max > 0 && item.count > 0) {
    item.count = Math.max(0, item.count - 1);
    saveState();
    if (typeof renderTracker === 'function') renderTracker();
  }
}

function useAodIndomitusInCombat() {
  if (!combat || combat.mode !== 'ranged' || !combat.defRolled || combat.aodIndomitusUsedThisCombat) return;
  const misses = (combat.defDice || []).filter(d => !d.discarded && d.res === 'miss');
  if (misses.length < 2) { toastWarn('인도미투스는 방어 실패 주사위가 2개 이상일 때 사용할 수 있습니다.'); return; }
  misses[0].discarded = true;
  misses[1].res = 'hit';
  misses[1].rerolled = true;
  combat.aodIndomitusUsedThisCombat = true;
  calcShootingDamage();
  renderCombat();
  toast('인도미투스(Indomitus) 발동: 방어 실패 1개 버림 · 1개 일반 방어 전환!');
}

function useLegFickleDefInCombat() {
  if (!combat || combat.mode !== 'ranged' || !combat.defRolled || combat.legFickleUsedThisCombat) return;
  const hasCritSave = (combat.defDice || []).some(d => !d.discarded && d.res === 'crit');
  const miss = (combat.defDice || []).find(d => !d.discarded && d.res === 'miss');
  if (!hasCritSave || !miss) { toastWarn('치명 방어를 1개 이상 보전하고 실패 주사위가 있을 때 사용할 수 있습니다.'); return; }
  miss.res = 'hit';
  miss.rerolled = true;
  combat.legFickleUsedThisCombat = true;
  calcShootingDamage();
  renderCombat();
  toast('변덕스러운 운명(젠취) 발동: 방어 실패 1개 → 일반 방어 전환!');
}

function useAodAuspexInCombat() {
  if (!combat || combat.mode !== 'ranged' || combat.aodAuspexUsedThisCombat) return;
  combat.aodAuspexUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'aod_e4', '8" 이내 대상 차폐 무시');
  applyActivePloysAndEquipToCombat();
  if (combat.atkDice.length > 0) { applyObscuredModifier(); if (combat.defRolled) calcShootingDamage(); }
  renderCombat();
  toast('오스펙스 발동: 8" 이내 대상 차폐 무시 (TP당 1회)');
}

function useTiltingShieldInCombat() {
  if (!combat || combat.mode !== 'melee' || combat.aodTiltingUsedThisCombat) return;
  combat.aodTiltingUsedThisCombat = true;
  consumeTeamEquipOne(combat.defTeam, 'aod_e2', '근접전 상대 눈 6 미만 치명 보전 차단');
  applyActivePloysAndEquipToCombat();
  if (combat.atkDice.length > 0) applyObscuredModifier();
  renderCombat();
  toast('틸팅 실드 발동: 이번 근접전에서 상대 눈 6 미만 치명(살상·파쇄·중상) 보전 차단!');
}

function useKasrkinRelicInCombat() {
  if (!combat || !combat.ksRelicAvail || combat.ksRelicUsedThisCombat) return;
  const misses = combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss');
  if (misses.length < 2) { toastWarn('카디아의 성유물은 실패 주사위가 2개 이상일 때 사용할 수 있습니다.'); return; }
  misses[0].discarded = true; misses[0].used = true;
  misses[1].res = 'hit'; misses[1].promotedRes = 'hit'; misses[1].rerolled = true;
  combat.ksRelicUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'ks_e2', '실패 2개 중 1개 제거 · 1개 일반 성공 전환');
  if (combat.mode === 'ranged') { applyObscuredModifier(); if (combat.defRolled) calcShootingDamage(); }
  renderCombat();
  toast('카디아의 성유물 발동: 실패 1개 제거 · 1개 일반 성공 전환 (TP당 1회)');
}

function useChaosTalismanInCombat() {
  if (!combat || !combat.legChaosTalismanAvail || combat.legChaosTalismanUsedThisCombat) return;
  const misses = combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss');
  if (misses.length < 2) { toastWarn('카오스 부적은 실패 주사위가 2개 이상일 때 사용할 수 있습니다.'); return; }
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const selfDmg = rollD3();
  if (attacker) attacker.currentWounds = Math.max(0, attacker.currentWounds - selfDmg);
  misses[0].discarded = true; misses[0].used = true;
  misses[1].res = 'hit'; misses[1].promotedRes = 'hit'; misses[1].rerolled = true;
  combat.legChaosTalismanUsedThisCombat = true;
  if (typeof addBattleLog === 'function') addBattleLog(`[${attacker ? attacker.name : '아군'}] 카오스 부적 자해 -${selfDmg}W → 실패 1개 일반 성공 전환`);
  saveState();
  if (typeof renderTracker === 'function') renderTracker();
  if (combat.mode === 'ranged') { applyObscuredModifier(); if (combat.defRolled) calcShootingDamage(); }
  renderCombat();
  toast(`카오스 부적 발동: 자해 -${selfDmg}W 감수 → 실패 1개 일반 성공 전환!`);
}

function useExSpecialShellInCombat(mode) {
  if (!combat || combat.mode !== 'ranged' || combat.exSpecialShellMode) return;
  combat.exSpecialShellMode = mode;
  const lbl = mode === 'saturate' ? '포화' : (mode === 'piercing' ? '관통 1(SV 3+↑)' : '격류 1"');
  consumeTeamEquipOne(combat.atkTeam, 'ex_e3', `특수 탄약 산탄 [${lbl}] 선택`);
  applyActivePloysAndEquipToCombat();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast(`특수 탄약 산탄 발동: [${lbl}] 적용!`);
}

function appendSelectedFactionEquipWeapons(list, teamKey, op, mode) {
  const team = state && state.teams && state.teams[teamKey];
  if (!team || !op) return;
  const addIfMissing = (prof) => { if (!list.some(p => p.name === prof.name)) list.push(prof); };
  if (mode === 'melee') {
    if (team.factionId === 'death_korps' && hasTeamEquip(team, 'dk_e3')) {
      addIfMissing({ name: '손도끼 (전용 장비)', atk: 3, hit: '4+', dmg: '3/4', wr: '-', _equipId: 'dk_e3' });
    }
    if (team.factionId === 'tempestus_aquilons' && hasTeamEquip(team, 'aq_e1') && !String(op.name || '').includes('센트리')) {
      addIfMissing({ name: '템페스투스 단검 (전용 장비)', atk: 3, hit: '4+', dmg: '3/4', wr: '-', _equipId: 'aq_e1' });
    }
    if (team.factionId === 'kasrkin' && hasTeamEquip(team, 'ks_e4')) {
      addIfMissing({ name: '전투 단검 (전용 장비)', atk: 3, hit: '4+', dmg: '3/4', wr: '-', _equipId: 'ks_e4' });
    }
    if (team.factionId === 'legionaries' && hasTeamEquip(team, 'leg_e3')) {
      addIfMissing({ name: '사악한 칼날 (전용 장비)', atk: 5, hit: '3+', dmg: '3/4', wr: '-', _equipId: 'leg_e3' });
    }
  } else if (mode === 'ranged') {
    if (team.factionId === 'spectre_squad' && hasTeamEquip(team, 'sp_e1')) {
      addIfMissing({ name: '저격 엄호 (전용 장비·TP1회)', atk: 4, hit: '3+', dmg: '3/3', wr: '궤멸 2, 중화기 (질주 한정), 포화, 무성', _equipId: 'sp_e1' });
    }
    if (team.factionId === 'plague_marines' && hasTeamEquip(team, 'pm_e3')) {
      addIfMissing({ name: '블라이트 수류탄 (전용 장비)', atk: 4, hit: '4+', dmg: '2/4', wr: '사거리 6", 폭발 2", 포화, 중상, 독성', _equipId: 'pm_e3' });
    }
    if (hasTeamEquip(team, 'u_explosive')) {
      addIfMissing({ name: '프래그 수류탄 (공용 장비)', atk: 4, hit: '4+', dmg: '2/4', wr: '사거리 6", 폭발 2", 포화', _equipId: 'u_explosive', _isUniversalGrenade: true });
      addIfMissing({ name: '크랙 수류탄 (공용 장비)', atk: 4, hit: '4+', dmg: '4/5', wr: '사거리 6", 관통 1, 포화', _equipId: 'u_explosive', _isUniversalGrenade: true });
    }
  }
  if (typeof appendExtraFactionEquipWeapons === 'function') {
    appendExtraFactionEquipWeapons(list, teamKey, op, mode, addIfMissing);
  }
}

function usePuritySealInCombat() {
  if (!combat || !combat.aodPuritySealAvail || combat.aodPuritySealUsedThisCombat) return;
  const misses = combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss');
  if (misses.length < 2) {
    toastWarn('순결의 인장은 실패 주사위가 2개 이상일 때 사용할 수 있습니다.');
    return;
  }
  misses[0].discarded = true;
  misses[0].used = true;
  misses[1].res = 'hit';
  misses[1].promotedRes = 'hit';
  misses[1].rerolled = true;
  combat.aodPuritySealUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'aod_e1');
  if (combat.mode === 'ranged') {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  }
  renderCombat();
  toast('순결의 인장 발동: 실패 1개 제거 · 1개 일반 성공(성공) 전환');
}

function useRosaryInCombat() {
  if (!combat || !combat.dkRosaryAvail || combat.dkRosaryUsedThisCombat || !combat.defRolled) return;
  const miss = combat.defDice.find(d => d.res === 'miss');
  if (!miss) {
    toastWarn('전환할 방어 실패 주사위가 없습니다.');
    return;
  }
  miss.res = 'hit';
  miss.rerolled = true;
  combat.dkRosaryUsedThisCombat = true;
  consumeTeamEquipOne(combat.defTeam, 'dk_e3');
  calcShootingDamage();
  renderCombat();
  toast('교단 묵주 발동: 방어 실패 1개 → 일반 방어 성공(방호) 전환');
}

function useHotshotCapacitorInCombat() {
  if (!combat || !combat.aqHotshotCapAvail || combat.aqHotshotCapUsedThisCombat) return;
  combat.aqHotshotCapUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'aq_e3');
  applyActivePloysAndEquipToCombat();
  if (combat.atkDice.length > 0 && combat.mode === 'ranged') {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  }
  renderCombat();
  toast('고출력 핫샷 셀 발동: 일반 피해 +1 · 살상 5+ 적용');
}

function useDigitalWeaponInCombat() {
  if (!combat || combat.mode !== 'melee' || !combat.dwDigitalWeaponAvail || combat.dwDigitalWeaponUsedThisCombat) return;
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  combat.dwDigitalWeaponUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'dw_e1');
  combat.meleePreRollBonusDmg = (combat.meleePreRollBonusDmg || 0) + 1;
  combat.meleeAtkDmg = (combat.meleeAtkDmg || 0) + 1;
  combat.meleeLog.unshift('디지털 웨폰 발동: 방어 무시 1 모탈 운드 선제 타격');
  if (target && (target.currentWounds - combat.meleeAtkDmg) <= 0) {
    combat.meleeEndedByKo = true;
    combat.meleeSelectedDieIdx = null;
    combat.meleeLog.unshift(`${target.name} 체력 0W 도달: 근접 격돌 즉시 종료`);
  }
  renderCombat();
  toast('디지털 웨폰 발동: 대상에게 방어 무시 +1 모탈 운드');
}

function useSanctifiedAmmoInCombat() {
  if (!combat || combat.mode !== 'ranged' || !combat.dwSanctifiedAmmoAvail || combat.dwSanctifiedAmmoUsedThisCombat) return;
  combat.dwSanctifiedAmmoUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'dw_e3');
  applyActivePloysAndEquipToCombat();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast('성역 탄약 파우치 발동: 포화(엄폐 자동 방어 무시) 적용');
}

function useSanctifiedSealInCombat() {
  if (!combat || !combat.dwSanctifiedSealAvail || combat.dwSanctifiedSealUsedThisCombat) return;
  const miss = combat.atkDice.find(d => !d.auto && !d.discarded && !d.used && d.res === 'miss');
  if (!miss) {
    toastWarn('전환할 공격 실패 주사위가 없습니다.');
    return;
  }
  miss.res = 'hit';
  miss.promotedRes = 'hit';
  miss.rerolled = true;
  combat.dwSanctifiedSealUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'dw_e4');
  if (combat.mode === 'ranged') {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  } else {
    const prof = combat.profiles[combat.selProfIdx];
    applyAutoAttackPromotions(parseWeaponRules(prof && prof.wr));
  }
  renderCombat();
  toast('정화 인장 발동: 공격 실패 주사위 1개 → 일반 성공(성공) 전환');
}

function useRosariusInCombat() {
  if (!combat || combat.mode !== 'ranged' || !combat.ciRosariusAvail || combat.ciRosariusUsedThisCombat) return;
  combat.ciRosariusUsedThisCombat = true;
  consumeTeamEquipOne(combat.defTeam, 'ci_e4');
  applyActivePloysAndEquipToCombat();
  if (combat.atkDice.length > 0) {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  }
  renderCombat();
  toast('로자리우스 부적 발동: 상대 공격 결정적 성공 1개 → 일반 명중 강등');
}

function useThermalScopeInCombat() {
  if (!combat || combat.mode !== 'ranged' || !combat.spThermalScopeAvail || combat.spThermalScopeUsedThisCombat) return;
  combat.spThermalScopeUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'sp_e2');
  applyActivePloysAndEquipToCombat();
  if (combat.atkDice.length > 0) {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  }
  renderCombat();
  toast('열상 조준경 발동: 대상의 연막·차폐 페널티 완전 무시');
}

function useKasrkinCapInCombat() {
  if (!combat || combat.mode !== 'ranged' || !combat.ksCapPackAvail || combat.ksCapPackUsedThisCombat) return;
  combat.ksCapPackUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'ks_e2');
  applyActivePloysAndEquipToCombat();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast('고출력 캐패시터 발동: 핫샷 사격 일반 피해 +1 적용');
}

function useTaintedRoundsInCombat() {
  if (!combat || combat.mode !== 'ranged' || !combat.legTaintedRoundsAvail || combat.legTaintedRoundsUsedThisCombat) return;
  combat.legTaintedRoundsUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'leg_e1');
  applyActivePloysAndEquipToCombat();
  if (combat.atkDice.length > 0) {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  }
  renderCombat();
  toast('오염된 탄약 발동: 볼트 사격 살상 5+ · 결정적 피해 +1 적용');
}

function useWardedArmourInCombat() {
  if (!combat || combat.mode !== 'ranged' || !combat.legWardedArmourAvail || combat.legWardedArmourUsedThisCombat) return;
  combat.legWardedArmourUsedThisCombat = true;
  consumeTeamEquipOne(combat.defTeam, 'leg_e2');
  applyActivePloysAndEquipToCombat();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast('수호 룬 갑옷 발동: 상대 관통 -1 경감 적용');
}

function useStrobeLightInCombat() {
  if (!combat || !combat.exStrobeAvail || combat.exStrobeUsedThisCombat) return;
  combat.exStrobeUsedThisCombat = true;
  consumeTeamEquipOne(combat.defTeam, 'ex_e1');
  applyActivePloysAndEquipToCombat();
  if (combat.atkDice.length > 0) {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  }
  renderCombat();
  toast('방패 섬광등 발동: 6" 내 상대 공격 명중 수치 +1 악화');
}

function useExecShellInCombat() {
  if (!combat || combat.mode !== 'ranged' || !combat.exExecShellAvail || combat.exExecShellUsedThisCombat) return;
  combat.exExecShellUsedThisCombat = true;
  consumeTeamEquipOne(combat.atkTeam, 'ex_e3');
  applyActivePloysAndEquipToCombat();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast('처형자 산탄 발동: 샷건 사격 저밀도 색적 · 결정적 관통 1 적용');
}

let pendingReturnToControl = null;

function rememberAttackerCombatChoice() {
  if (!combat || !combat.attackerId || !combat.atkTeam) return;
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  if (!attacker) return;
  const prof = combat.profiles && combat.profiles[combat.selProfIdx];
  if (!attacker._lastCombat || typeof attacker._lastCombat !== 'object') attacker._lastCombat = {};
  attacker._lastCombat[combat.mode] = {
    profName: prof ? prof.name : '',
    targetId: combat.targetId || '',
    tp: state ? state.tp : 1
  };
}

function isProfileSelectableOnRepeat(attacker, prof) {
  if (!attacker || !prof) return false;
  const pWr = parseWeaponRules(prof.wr);
  if (pWr.limited > 0) {
    const used = (attacker.limitedUsed && attacker.limitedUsed[prof.name]) || 0;
    if (used >= pWr.limited) return false;
  }
  if (/은폐\s*초탄|concealed\s+position/i.test(String(prof.wr || ''))) {
    const used = (attacker.limitedUsed && attacker.limitedUsed[prof.name]) || 0;
    if (used >= 1) return false;
  }
  return true;
}

function openCombat(attackerId, mode, prefProfileName = '', teamKey = state.activeTeam, opts = {}) {
  try {
  const atkTeam = teamKey || state.activeTeam;
  const defTeam = atkTeam === 'my' ? 'enemy' : 'my';
  const attacker = getOp(attackerId, atkTeam);
  if (!attacker) {
    if (typeof toastWarn === 'function') toastWarn('공격자 정보를 찾을 수 없습니다.');
    return false;
  }

  const ws = getOpWeapons(attacker).filter(w => w.type === mode);
  const flatProfiles = [];
  ws.forEach(w => (w.profiles || []).forEach(p => flatProfiles.push(clone(p))));
  appendSelectedFactionEquipWeapons(flatProfiles, atkTeam, attacker, mode);
  if (!flatProfiles.length) {
    toast(mode === 'ranged' ? '장착된 사격 무기가 없습니다.' : '장착된 근접 무기가 없습니다.');
    return false;
  }

  const mem = (attacker._lastCombat && attacker._lastCombat[mode]) || null;
  let selIdx = 0;
  if (prefProfileName) {
    const found = flatProfiles.findIndex(p => p.name === prefProfileName);
    if (found >= 0) selIdx = found;
  } else if (mem && mem.profName) {
    const found = flatProfiles.findIndex(p => p.name === mem.profName && isProfileSelectableOnRepeat(attacker, p));
    if (found >= 0) selIdx = found;
  }

  const aliveTargets = state.teams[defTeam].operatives.filter(o => isOnBoardTargetable(o, defTeam));
  const rememberedTarget = (mem && mem.tp === state.tp && mem.targetId)
    ? aliveTargets.find(o => o.id === mem.targetId)
    : null;
  const firstTarget = rememberedTarget || (aliveTargets.length ? aliveTargets[0] : null);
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
    obscured: false, inSmoke: false, midnightClad: false, seekLightUseVantage: false,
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
    meleeDmgBonus: 0, meleeLog: [], meleeHistory: [], meleePopupOpen: false, rangedPopupOpen: false, meleeEndedByKo: false, meleeSelectedDieIdx: null, npoLastReason: '', npoDefNote: '',
    fromControl: !!opts.fromControl,
    apCommitted: false,
    isFreeOverride: !!opts.isFreeOverride,
    usedGuard: !!opts.usedGuard,
    guardInterruptOutOfTurn: !!opts.guardInterruptOutOfTurn,
    aoeShotCount: 0,
    aoeHitTargetIds: [],
    aoePrimaryBlastState: null,
    showOpts: false,
    showPloyPanel: false,
    cancelLines: [],
    defSvBonus: 0, defCritNeed: 6, extraCoverSaves: 0,
    pierceReduction: 0, extraPiercing: 0, extraDevastating: 0, defFreeReroll: 0,
    extraLethal: 6, ignoreSaturate: false,
    activeFirefightPloys: [], ployConds: {}, firstMeleeHitReduced: false, tiltingShieldApplied: false, ployDefFreeRerollUsed: false, aodPuritySealUsedThisCombat: false, dkRosaryUsedThisCombat: false, aqHotshotCapUsedThisCombat: false, dwDigitalWeaponUsedThisCombat: false, dwSanctifiedAmmoUsedThisCombat: false, dwSanctifiedSealUsedThisCombat: false, ciRosariusUsedThisCombat: false, ciDivineFlipped: false, mwViciousUsedThisCombat: false, mwDarkPactSelfPaid: false, meleePreRollBonusDmg: 0, atkFirstMeleeStruck: false, spThermalScopeUsedThisCombat: false, ksCapPackUsedThisCombat: false, ksCadiaFlipped: false, legTaintedRoundsUsedThisCombat: false, legWardedArmourUsedThisCombat: false, exStrobeUsedThisCombat: false, exExecShellUsedThisCombat: false, aodAuspexUsedThisCombat: false, aodTiltingUsedThisCombat: false, exSpecialShellMode: ''
  };

  try {
    if (mode === 'melee' && firstTarget) loadDefMeleeProfiles(firstTarget);
    applyActivePloysAndEquipToCombat();
  } catch (err) {
    console.error('[openCombat applyPloys]', err);
    if (typeof toastWarn === 'function') toastWarn(`플로이 계산 중 오류: ${err && err.message ? err.message : err}`);
  }

  const subEl = document.getElementById('cb-subtitle');
  const titleEl = document.getElementById('cb-title');
  const modalEl = document.getElementById('modal-combat');
  if (!modalEl) {
    if (typeof showCombatLaunchErrorPopup === 'function') {
      showCombatLaunchErrorPopup('전투 해결기 모달(#modal-combat)을 찾을 수 없습니다.', 'index.html이 최신 버전인지 확인해 주세요.');
    }
    return false;
  }
  if (subEl) subEl.textContent = mode === 'ranged' ? '사격 전투 해결기' : '근접 전투 해결기';
  if (titleEl) titleEl.textContent = `${mode === 'ranged' ? '사격' : '근접'} · ${attacker.name}`;
  modalEl.style.zIndex = '74';
  modalEl.classList.remove('hidden');
  if (opts && opts.openBeforeRoll) {
    if (mode === 'ranged') combat.rangedPopupOpen = true;
    else if (mode === 'melee') combat.meleePopupOpen = true;
  }
  try {
    renderCombat();
    if (combat && combat.mode === 'ranged' && combat.rangedPopupOpen && typeof renderRangedFocusModal === 'function') {
      renderRangedFocusModal();
    } else if (combat && combat.mode === 'melee' && combat.meleePopupOpen && typeof renderMeleeFocusModal === 'function') {
      renderMeleeFocusModal();
    }
  } catch (err) {
    console.error('[renderCombat]', err);
    if (typeof toastWarn === 'function') toastWarn(`전투 해결기 표시 오류: ${err && err.message ? err.message : err}`);
    const bodyEl = document.getElementById('cb-body');
    if (bodyEl) {
      bodyEl.innerHTML = `<div class="cond-check-box danger"><div class="cond-check-title">전투 해결기 오류</div><div style="font-size:12px;color:#fecaca;">${esc(err && err.message ? err.message : String(err))}</div></div>`;
    }
  }
  return true;
  } catch (outerErr) {
    console.error('[openCombat fatal]', outerErr);
    if (typeof showCombatLaunchErrorPopup === 'function') {
      showCombatLaunchErrorPopup('전투 해결기 초기화 중 오류가 발생했습니다.', outerErr && outerErr.message ? outerErr.message : String(outerErr));
    } else if (typeof toastWarn === 'function') {
      toastWarn(`전투 해결기 초기화 오류: ${outerErr && outerErr.message ? outerErr.message : outerErr}`);
    }
    return false;
  }
}

function loadDefMeleeProfiles(target) {
  const mws = getOpWeapons(target).filter(w => w.type === 'melee');
  const list = [];
  mws.forEach(w => (w.profiles || []).forEach(p => list.push(clone(p))));
  if (combat) appendSelectedFactionEquipWeapons(list, combat.defTeam, target, 'melee');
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
    toast('공격 취소 (AP · 1회용 소모 없음)');
    return;
  }
  openChoiceModal(
    '전투가 진행 중입니다',
    '이미 공격 주사위를 굴려 AP가 소모되었습니다.\n피해를 적용하지 않고 전투 창을 닫을까요?',
    [
      { label: '전투 계속하기', cls: 'btn-cyan', onClick: () => {} },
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

function closeRangedFocusModal() {
  if (combat) combat.rangedPopupOpen = false;
  const rf = document.getElementById('modal-ranged-focus');
  if (rf) rf.classList.add('hidden');
}

function openRangedFocusModal() {
  if (!combat || combat.mode !== 'ranged') return;
  combat.rangedPopupOpen = true;
  const rf = document.getElementById('modal-ranged-focus');
  if (rf) {
    rf.style.zIndex = '75';
    rf.classList.remove('hidden');
  }
  renderRangedFocusModal();
}

function closeCombatModal() {
  rememberAttackerCombatChoice();
  const rf = document.getElementById('modal-ranged-focus');
  if (rf) rf.classList.add('hidden');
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
  toast(`대상 [${t.name}] 명령 → ${t.order === 'engage' ? '교전' : '은폐'}`);
}

function buildWeaponAuditHtml(audits) {
  if (!audits || !audits.length) return '';
  const catLabel = { auto: '자동', cond: '조건', manual: '수동' };
  const catCls = { auto: 'wr-cat-auto', cond: 'wr-cat-cond', manual: 'wr-cat-manual' };
  return `
    <div class="wr-audit-box">
      <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;margin-bottom:4px;">무기 특성 적용 내역 (${audits.length})</div>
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
  const atkOrderBlocked = isRanged && attacker.order === 'conceal' && !(wr.silent || combat.extraSilent);
  const seekIgnoresCover = wr.seek || wr.indirect || ((wr.seekLight || combat.extraSeekLight) && combat.coverType === 'light');
  const targetConcealBlocked = isRanged && target && target.order === 'conceal' && combat.cover && !seekIgnoresCover && !vFx.overridesConcealLight;
  const hasBlocker = atkOrderBlocked || targetConcealBlocked;

  const rangeState = isRanged
    ? (wr.range > 0 ? { cls: 'warn', txt: `${wr.range}" 이내 확인` } : { cls: 'ok', txt: '무제한' })
    : { cls: 'warn', txt: '장악 범위 1" 이내' };

  const validTargetState = !target
    ? { cls: 'block', txt: '대상 없음' }
    : (isRanged
      ? (targetConcealBlocked
        ? { cls: 'block', txt: `은폐+${combat.coverType==='heavy'?'고밀도 엄폐':'저밀도 엄폐'} 차단 (2"내 예외)` }
        : (target.order === 'conceal' && combat.cover
          ? { cls: 'ok', txt: `조준 가능 (${vFx.overridesConcealLight ? '고지 저밀도 엄폐' : 'Seek'})` }
          : { cls: 'ok', txt: '시야·1" 밖 확인' }))
      : { cls: 'ok', txt: '시야·1" 이내' });

  const orderState = atkOrderBlocked
    ? { cls: 'block', txt: `공:은폐(비소음) / 방:${target?(target.order==='engage'?'교전':'은폐'):'-'}` }
    : { cls: 'ok', txt: `공:${attacker.order==='engage'?'교전':'은폐(무성)'} / 방:${target?(target.order==='engage'?'교전':'은폐'):'-'}` };

  const coverState = !isRanged
    ? { cls: 'ok', txt: '근접전 미적용' }
    : (!combat.cover
      ? { cls: 'ok', txt: '없음 (개활지)' }
      : (saturateActive
        ? { cls: 'warn', txt: 'Saturate로 무효화' }
        : (vFx.enhancedCover
          ? { cls: 'warn', txt: `저밀도 엄폐 강화(${combat.vantageCoverChoice==='1crit'?'치명1':'일반2'})` }
          : { cls: 'ok', txt: `${combat.coverType==='heavy'?'고밀도 엄폐':'저밀도 엄폐'} (자동 +${1+(combat.extraCoverSaves||0)})` })));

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
        <span style="font-size:11.5px;font-weight:900;color:${hasBlocker?'#fca5a5':'var(--cyan)'};">${hasBlocker ? '공격 불가 조건 감지! (체크 확인)' : '공격 전 체크 · 이상 없음'}</span>
      </div>
      <button type="button" class="btn btn-xs shrink-0" style="min-height:26px;padding:2px 8px;" onclick="combat.showChecklist=${!isChkOpen};renderCombat();">${isChkOpen ? '접기' : '상세 7항목'}</button>
    </div>
    ${isChkOpen ? `
      <div class="cb-check-grid">
        <div class="cb-check-item ${rangeState.cls}"><span style="color:var(--muted);">1. 사거리</span><b style="color:#fff;">${rangeState.txt}</b></div>
        <div class="cb-check-item ${validTargetState.cls}"><span style="color:var(--muted);">2. 유효 대상</span><b style="color:#fff;">${validTargetState.txt}</b></div>
        <div class="cb-check-item ${orderState.cls}"><span style="color:var(--muted);">3. 명령</span><b style="color:#fff;">${orderState.txt}</b></div>
        <div class="cb-check-item ${coverState.cls}"><span style="color:var(--muted);">4. 엄폐</span><b style="color:#fff;">${coverState.txt}</b></div>
        <div class="cb-check-item ${obsState.cls}"><span style="color:var(--muted);">5. 차폐</span><b style="color:#fff;">${obsState.txt}</b></div>
        <div class="cb-check-item ${injState.cls}"><span style="color:var(--muted);">6. 부상</span><b style="color:#fff;display:inline-flex;align-items:center;gap:4px;">${(atkInjured || defInjured) ? ktTokenSvg('injured', 14) : ''}<span>${injState.txt}</span></b></div>
      </div>
      <div class="cb-check-item ok mt-1">
        <span style="color:var(--muted);">7. 무기 특성</span>
        <b style="color:#fde68a;">${wrSummary}</b>
      </div>
      ${vFx.active ? `<div style="font-size:11px;color:#a5f3fc;font-weight:800;margin-top:6px;">${esc(vFx.summary)}</div>` : ''}
    ` : ''}
  </div>`;
}

function renderCombat() {
  if (!combat) return;
  const body = document.getElementById('cb-body');
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const aliveTargets = state.teams[combat.defTeam].operatives.filter(o => isOnBoardTargetable(o, combat.defTeam));
  const offBoardInfo = getOffBoardTargetSummary(combat.defTeam);
  let target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  if (target && !isOnBoardTargetable(target, combat.defTeam)) {
    combat.targetId = aliveTargets.length ? aliveTargets[0].id : null;
    target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
    if (combat.mode === 'melee' && target) loadDefMeleeProfiles(target);
  }
  const prof = combat.profiles[combat.selProfIdx] || combat.profiles[0];
  const wr = parseWeaponRules(prof.wr);
  const isNpoDef = (combat.defTeam === 'enemy' && state.npoMode);
  const atkFaction = state.teams[combat.atkTeam].factionId;
  const defFaction = state.teams[combat.defTeam].factionId;

  applyActivePloysAndEquipToCombat();
  const atkInjured = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
  const defInjured = !!(target && target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj));
  const baseHit = parseHitVal(prof.hit);
  let effHit = baseHit + (atkInjured ? 1 : 0) + (combat.atkHitMod || 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  const exNoPen = false;
  if (combat.mode === 'ranged' && combat.ruthlessShoot && !exNoPen) effHit += 1;
  effHit = Math.max(2, Math.min(6, effHit));

  const vFx = getVantageEffects(target, wr);
  const accInfo = getTotalAccurateInfo(target, prof, wr);
  const effObscured = combat.mode === 'ranged' && !combat.ignoreObscured && (combat.obscured || combat.inSmoke || combat.midnightClad || combat.ployObscured);
  const effAtkCount = Math.max(1, prof.atk + (combat.atkDiceMod || 0));
  const rollAtkCount = Math.max(0, effAtkCount - accInfo.total);
  const saturateActive = combat.mode === 'ranged' && (wr.saturate || combat.extraSaturate) && !(combat.ignoreSaturate || combat.ployIgnoreSaturate);
  const audits = auditWeaponRules(prof, wr, attacker, target, vFx);

  let html = '';

  // 1) 공격 전 7항목 체크리스트 + 활성 플로이·장비 요약
  html += buildCombatChecklistHtml(attacker, target, prof, wr, vFx, audits, atkInjured, defInjured, effObscured, saturateActive);
  html += buildActiveCombatPloysHtml();

  if (attacker.isRedTerror || (target && target.isRedTerror)) {
    const rtRef = attacker.isRedTerror ? attacker : target;
    html += `
    <div class="cond-check-box danger">
      <div class="cond-check-title" style="color:#fca5a5;">공포의 적 (공포의 적) 특수 경고</div>
      <div style="font-size:11px;color:#fecaca;line-height:1.45;">
        <div>• <b>세로 6" 통제</b> · <b>3" 미만 엄폐/차폐 무시</b></div>
        ${attacker.isRedTerror && rtRef.rtMode === 'lurk' ? `<div style="color:var(--orange);font-weight:800;">• 현재 잠복 모드입니다! 주도권 사격/근접 불가</div>` : ''}
      </div>
    </div>`;
  }

  const buildCombatFactionQuickHtml = () => {
    const aTeam = state.teams[combat.atkTeam];
    const dTeam = state.teams[combat.defTeam];
    const rows = [];
    if (atkFaction === 'deathwatch') {
      const siaList = ['살상 5+', '결정적 관통 1', '파쇄', '중상', '궤멸 1', '폭발 1"'];
      rows.push(`<div class="flex items-center gap-1" style="overflow-x:auto;"><span class="badge badge-cyan">SIA</span>${siaList.map(s => `<button type="button" class="status-chip ${aTeam.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(s)}','${combat.atkTeam}');renderCombat();">${esc(s)}</button>`).join('')}</div>`);
    } else if (atkFaction === 'death_korps') {
      const cmds = ['조준', '돌격', '엄폐'];
      rows.push(`<div class="flex items-center gap-1" style="overflow-x:auto;"><span class="badge badge-emerald">명령</span>${cmds.map(s => `<button type="button" class="status-chip ${aTeam.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(s)}','${combat.atkTeam}');renderCombat();">${esc(s)}</button>`).join('')}</div>`);
    } else if (atkFaction === 'angels_of_death') {
      const aTacs = typeof getAodActiveTactics === 'function' ? getAodActiveTactics(aTeam) : [];
      if (aTacs.length) {
        rows.push(`<div class="flex items-center gap-1" style="flex-wrap:wrap;"><span class="badge badge-orange">챕터 전술</span>${aTacs.map((t, i) => `<span class="badge ${i===0?'badge-orange':'badge-cyan'}">${i===0?'주':'보조'}: ${esc(t)}</span>`).join('')}</div>`);
      } else {
        rows.push(`<div class="flex items-center gap-1"><button type="button" class="btn btn-xs btn-ghost-orange" onclick="openFactionLockModal('${combat.atkTeam}', () => renderCombat())">챕터 전술 2종 선택</button></div>`);
      }
    } else if (atkFaction === 'kasrkin') {
      const ksAct = typeof getKasrkinActiveSkills === 'function' ? getKasrkinActiveSkills(aTeam) : [];
      const ksMax = typeof getKasrkinMaxSkills === 'function' ? getKasrkinMaxSkills(aTeam) : 1;
      const sks = ['화력 집중 (중상)', '카디아를 위하여 (근접+1)', '냉철한 의지 (피해-1)'];
      rows.push(`<div class="flex items-center gap-1" style="overflow-x:auto;"><span class="badge badge-emerald">숙련 ${ksAct.length}/${ksMax}</span>${sks.map(s => `<button type="button" class="status-chip ${ksAct.includes(s)?'on-orange':''}" onclick="toggleKasrkinSkill('${jsStr(s)}','${combat.atkTeam}')">${esc(s)}</button>`).join('')}</div>`);
    }
    if (defFaction === 'death_korps' && atkFaction !== 'death_korps') {
      rows.push(`<div class="flex items-center gap-1"><span class="badge badge-emerald">방어 명령</span><button type="button" class="status-chip ${dTeam.ruleOption==='엄폐'?'on-cyan':''}" onclick="setFactionRuleOption('엄폐','${combat.defTeam}');renderCombat();">엄폐(재굴림)</button></div>`);
    } else if (defFaction === 'angels_of_death' && atkFaction !== 'angels_of_death') {
      const dTacs = typeof getAodActiveTactics === 'function' ? getAodActiveTactics(dTeam) : [];
      if (dTacs.length) {
        rows.push(`<div class="flex items-center gap-1" style="flex-wrap:wrap;"><span class="badge badge-orange">방어 전술</span>${dTacs.map((t, i) => `<span class="badge ${i===0?'badge-orange':'badge-cyan'}">${i===0?'주':'보조'}: ${esc(t)}</span>`).join('')}</div>`);
      }
    } else if (defFaction === 'kasrkin' && atkFaction !== 'kasrkin') {
      const ksDefAct = typeof getKasrkinActiveSkills === 'function' ? getKasrkinActiveSkills(dTeam) : [];
      rows.push(`<div class="flex items-center gap-1"><span class="badge badge-emerald">방어 숙련</span><button type="button" class="status-chip ${ksDefAct.some(s=>s.includes('냉철'))?'on-cyan':''}" onclick="toggleKasrkinSkill('냉철한 의지 (피해-1)','${combat.defTeam}')">냉철한 의지 (피해-1)</button></div>`);
    }
    return rows.length ? `<div style="border-top:1px solid var(--border);padding-top:6px;" class="space-y-1">${rows.join('')}</div>` : '';
  };

  // 2) 무기 · 대상 · 고지(높이/명령/엄폐종류) · 전술 조건 카드
  html += `
  <div class="card space-y-2" style="padding:10px;">
    ${combat.aoeShotCount > 0 ? `<div class="badge badge-orange w-full" style="justify-content:center;padding:5px;text-align:center;">${(wr.blast > 0 && combat.aoePrimaryBlastState) ? `폭발 ${wr.blast}" 연속 사격 · ${combat.aoeShotCount + 1}번째 대상 (주요 대상 엄폐 ${combat.aoePrimaryBlastState.cover ? (combat.aoePrimaryBlastState.coverType === 'heavy' ? '고밀도' : '저밀도') : 'OFF'} · 차폐 ${combat.aoePrimaryBlastState.obscured ? 'ON' : 'OFF'} 유지)` : `광역(폭발/격류) 연속 사격 중 · ${combat.aoeShotCount + 1}번째 대상 (추가 AP·1회용 차감 없음)`}</div>` : ''}
    <div class="space-y-2">
      <div>
        <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">공격 무기</div>
        <select onchange="onCombatProfileChange(parseInt(this.value,10))" ${combat.aoeShotCount>0?'disabled':''} style="min-height:36px;font-size:12px;">
          ${combat.profiles.map((p,i) => `<option value="${i}" ${i===combat.selProfIdx?'selected':''}>${esc(p.name)} (${p.atk}A ${p.hit} ${p.dmg})</option>`).join('')}
        </select>
      </div>
      <div>
        <div class="flex items-center justify-between gap-2" style="margin-bottom:4px;">
          <span style="font-size:10px;color:var(--muted);">대상 선택 (${isNpoDef?'NPO':'상대 모델'} ${aliveTargets.length}명${offBoardInfo.text ? ` · ${offBoardInfo.text} 제외` : ''})</span>
          ${target ? `<button type="button" class="kt-order-pill ${target.order==='engage'?'kt-order-engage':'kt-order-conceal'} ${target.ready===false?'is-expended':''}" style="cursor:pointer;" onclick="toggleCombatTargetOrder()" title="터치해 선택 대상 명령 즉시 변경">${ktTokenSvg(target.ready===false ? `${target.order}_expended` : target.order, 16)}<span>${target.order==='engage'?'선택 대상 교전 ⇄':'선택 대상 은폐 ⇄'}</span></button>` : ''}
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
                  ${ktOrderTokenHtml(o.order, 'icon', 16, o.ready)}
                  <span class="cb-target-chip-name">${isHit?'✓ ':''}${esc(o.name)}</span>
                </div>
                <div class="cb-target-chip-meta mono" style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">
                  <b style="color:${isInj?'#fca5a5':'#e2e8f0'};display:inline-flex;align-items:center;gap:2px;">${isInj?ktTokenSvg('injured',13):''}${o.currentWounds}/${o.maxWounds}W</b>
                  <span>SV${esc(typeof getEffectiveSv==='function'?getEffectiveSv(o):o.sv)}</span>
                  ${o.statusTags&&o.statusTags.marked?'<span style="color:#fde68a;">·표식</span>':''}
                  ${hasCov?`<span style="color:var(--cyan);display:inline-flex;align-items:center;gap:2px;">${ktTokenSvg('cover',13)}엄폐</span>`:''}
                </div>
              </button>`;
            }).join('')}
          </div>
        ` : `<div class="text-center" style="font-size:11.5px;color:${offBoardInfo.totalHidden > 0 ? '#fde68a' : 'var(--dim)'};padding:8px;border:1px dashed ${offBoardInfo.totalHidden > 0 ? 'rgba(245,158,11,0.55)' : 'var(--border)'};border-radius:9px;">${offBoardInfo.totalHidden > 0 ? `지상에 배치된 공격 가능 대상 없음 (${esc(offBoardInfo.text)})` : '생존 대상 없음'}</div>`}
      </div>
    </div>
    ${buildCombatFactionQuickHtml()}
    ${prof.wr && prof.wr !== '-' ? `<div><div style="font-size:10px;color:var(--muted);">무기 특수 규칙 (터치하여 설명 확인)</div>${renderWeaponRuleChipsHtml(prof.wr)}</div>` : ''}

    ${combat.mode === 'ranged' ? `
      <!-- 고지(Vantage) 공식 높이/엄폐 컨트롤 (공격자 기준 / 방어자 기준 명확 안내) -->
      <div style="border-top:1px solid var(--border);padding-top:7px;" class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span style="font-size:10.5px;font-weight:800;color:var(--cyan);">고지 높이 차이 <span style="color:#fde68a;">(공격자 기준 · 사다리 상층)</span></span>
          <button type="button" class="btn btn-xs btn-ghost-cyan shrink-0" style="min-height:24px;padding:1px 7px;" onclick="openTerrainGuidePopup(event)">지형 안내</button>
        </div>
        <div class="terrain-guide-note">
          • <b>고지:</b> 위→아래만 <b>2"↑/4"↑</b> · 아래→위는 <b>동일 높이</b> (단 표적 1" 내 <b>Heavy 난간</b>은 바닥 Light 대신 <b>Heavy 엄폐</b> 인정 · 차폐 미적용 [26.10])<br>
          • <b>엄폐/시야:</b> <b>방어자 기준</b> (${target?(target.order==='engage'?'교전 대상':'은폐 대상'):''}) · 동일 지형에서 엄폐+차폐 중복 불가 (벽+연막 등 별도 효과만 가능)
        </div>
        <div class="vantage-seg">
          <button type="button" class="${(combat.vantageLevel||0)===0?'active':''}" onclick="setCombatVantageLevel(0)">동일 높이</button>
          <button type="button" class="${combat.vantageLevel===2?'active':''}" onclick="setCombatVantageLevel(2)">2" 이상</button>
          <button type="button" class="${combat.vantageLevel===4?'active':''}" onclick="setCombatVantageLevel(4)">4" 이상</button>
        </div>

        <div style="font-size:10px;font-weight:800;color:var(--muted);">방어자 엄폐 · 시야 (바리케이드 / 지형 / 연막 기준)</div>
        <div class="tactical-chips">
          <button type="button" class="t-chip ${combat.cover?'active-cyan':''}" onclick="toggleCombatOpt('cover')">${ktTokenSvg('cover', 16)}<span>엄폐 ${combat.cover?(combat.coverType==='heavy'?'(중)':'(경)'):'OFF'}</span></button>
          ${combat.cover ? `
            <button type="button" class="t-chip ${combat.coverType==='light'?'active-cyan':''}" onclick="setCombatCoverType('light')">저밀도 엄폐(바리케이드)</button>
            <button type="button" class="t-chip ${combat.coverType==='heavy'?'active-orange':''}" onclick="setCombatCoverType('heavy')">고밀도 엄폐(벽/난간)</button>
          ` : ''}
          <button type="button" class="t-chip ${combat.obscured?'active-orange':''}" onclick="toggleCombatOpt('obscured')">차폐</button>
          <button type="button" class="t-chip ${combat.inSmoke?'active-purple':''}" onclick="toggleCombatOpt('inSmoke')">연막 내(차폐·관통2→1)</button>
          ${atkFaction==='exaction_squad' ? `<button type="button" class="t-chip ${combat.markOfJustice?'active-orange':''}" onclick="toggleCombatOpt('markOfJustice')">정의의 표식(맹공)</button>` : ''}
          ${atkFaction==='exaction_squad' ? `<button type="button" class="t-chip ${combat.ruthlessShoot?'active-cyan':''}" onclick="toggleCombatOpt('ruthlessShoot')">근접 중 사격${exNoPen?'(페널티무시)':'(명중+1)'}</button>` : ''}
          <button type="button" class="t-chip ${combat.showOpts?'active-purple':''}" onclick="combat.showOpts=!combat.showOpts;renderCombat();">${combat.showOpts?'추가 접기':'추가 조건'}</button>
        </div>

        ${(combat.cover && combat.obscured && !combat.inSmoke) ? `
          <div style="background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.5);border-radius:8px;padding:5px 8px;font-size:10.5px;color:#fde68a;line-height:1.4;"><b>동일 지형 중복 금지 (2025 에라타):</b> 하나의 지형물에서 엄폐와 차폐를 동시에 받을 수 없습니다. 서로 다른 지형/효과(예: 벽 엄폐 + 연막 차폐)일 때만 둘 다 켜세요.
          </div>` : ''}

        ${vFx.seekLightChoiceAvail ? `
          <div class="flex items-center justify-between gap-2" style="background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.5);border-radius:9px;padding:6px 9px;">
            <span style="font-size:10.5px;font-weight:800;color:#6ee7b7;">고지 + Seek Light 선택 (2025):</span>
            <div class="flex gap-1">
              <button type="button" class="btn btn-xs ${!combat.seekLightUseVantage?'btn-emerald':''}" style="min-height:26px;" onclick="combat.seekLightUseVantage=false;if(combat.defRolled)calcShootingDamage();renderCombat();">Seek Light만 (강화엄폐 X)</button>
              <button type="button" class="btn btn-xs ${combat.seekLightUseVantage?'btn-orange':''}" style="min-height:26px;" onclick="combat.seekLightUseVantage=true;if(combat.defRolled)calcShootingDamage();renderCombat();">고지 규칙 사용</button>
            </div>
          </div>` : ''}

        ${vFx.enhancedCover ? `
          <div class="flex items-center justify-between gap-2" style="background:rgba(6,182,212,0.12);border:1px solid rgba(6,182,212,0.5);border-radius:9px;padding:6px 9px;">
            <span style="font-size:10.5px;font-weight:800;color:#a5f3fc;">고지 강화 엄폐 선택:</span>
            <div class="flex gap-1">
              <button type="button" class="btn btn-xs ${combat.vantageCoverChoice!=='1crit'?'btn-cyan':''}" style="min-height:26px;" onclick="setVantageCoverChoice('2norm')">일반 2개</button>
              <button type="button" class="btn btn-xs ${combat.vantageCoverChoice==='1crit'?'btn-orange':''}" style="min-height:26px;" onclick="setVantageCoverChoice('1crit')">치명 1개</button>
            </div>
          </div>` : ''}

        ${combat.showOpts ? `
          <div class="tactical-chips">
            <button type="button" class="t-chip ${combat.midnightClad?'active-purple':''} ${defFaction==='nemesis_claw'?'faction-ring':''}" onclick="toggleCombatOpt('midnightClad')">8" 초과·어둠의 장막</button>
            <button type="button" class="t-chip ${combat.closeRange?'active-orange':''}" onclick="toggleCombatOpt('closeRange')">6" 이내 (근거리)</button>
            ${combat.closeRange ? `<button type="button" class="t-chip ${combat.accurate1?'active-cyan':''}" onclick="toggleCombatOpt('accurate1')">✓ 추가 정확 1</button>` : ''}
            ${wr.toxic ? `<button type="button" class="t-chip ${combat.toxicBonus?'active-purple':''}" onclick="toggleCombatOpt('toxicBonus')">Toxic* (+1/+1 DMG)</button>` : ''}
            ${wr.antiPsyker ? `<button type="button" class="t-chip ${combat.antiPsykerTarget?'active-purple':''}" onclick="toggleCombatOpt('antiPsykerTarget')">대상 사이커</button>` : ''}
          </div>` : ''}
      </div>
    ` : `
      <div style="border-top:1px solid var(--border);padding-top:7px;" class="tactical-chips">
        <button type="button" class="t-chip ${combat.combatSupport?'active-cyan':''}" onclick="toggleCombatOpt('combatSupport')">아군 지원 (명중+1)</button>
        <button type="button" class="t-chip ${combat.fearAura?'active-purple':''}" onclick="toggleCombatOpt('fearAura')">6" 공포 오라</button>
        <button type="button" class="t-chip ${combat.shockBrutal?'active-orange':''}" onclick="toggleCombatOpt('shockBrutal')">Shock/Brutal</button>
        ${atkFaction==='exaction_squad' ? `<button type="button" class="t-chip ${combat.markOfJustice?'active-orange':''}" onclick="toggleCombatOpt('markOfJustice')">정의의 표식(맹공)</button>` : ''}
        ${wr.toxic ? `<button type="button" class="t-chip ${combat.toxicBonus?'active-purple':''}" onclick="toggleCombatOpt('toxicBonus')">Toxic* (+1/+1 DMG)</button>` : ''}
        ${wr.antiPsyker ? `<button type="button" class="t-chip ${combat.antiPsykerTarget?'active-purple':''}" onclick="toggleCombatOpt('antiPsykerTarget')">대상 사이커</button>` : ''}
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
        <button class="btn btn-xs btn-ghost-orange" onclick="manualCheckCombatAbilities('attack')">공격 특성</button>
        ${combat.atkDice.length ? `<button class="btn btn-xs" onclick="rollCombatAttack()" title="공격 주사위 새로 굴리기">↻ 재굴림</button>` : ''}
      </div>
    </div>
    ${combat.atkDice.length ? `
      <div class="dice-row">
        ${combat.atkDice.map((d, i) => `
          <div class="die ${d.auto?'die-auto':('die-'+d.res)} ${d.rerolled?'die-rerolled':''} die-anim" style="${d.discarded?'opacity:0.32;text-decoration:line-through;':''}" onclick="${d.auto?'':`onCombatAttackDieTap(${i})`}">
            <span>${d.auto?'✓':d.val}</span>
            <span class="die-tag">${d.discarded?'제거':(d.auto?'보전':(d.autoKeywordPromoted==='punishing'?'맹공':(d.res==='crit'?'결정':(d.res==='hit'?'성공':'실패'))))}</span>
          </div>
        `).join('')}
      </div>
      <div class="text-center" style="font-size:11px;color:var(--muted);">주사위 탭: 지정 재굴림 확인(균형·지휘 -1 CP) · 중복 재굴림 불가</div>
      <div class="flex justify-center gap-2 mt-2" style="flex-wrap:wrap;">
        ${(wr.balanced || combat.extraBalanced) ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.balancedUsed?'disabled':''} onclick="rerollBalanced()">↻ Balanced ${combat.balancedUsed?'(사용됨)':'(무료 1개)'}</button>` : ''}
        ${(wr.ceaseless || combat.extraCeaseless) ? `<button class="btn btn-xs btn-ghost-cyan" ${combat.ceaselessUsed?'disabled':''} onclick="rerollCeaseless()">↻ Ceaseless ${combat.ceaselessUsed?'(사용됨)':'(실패 눈 일괄)'}</button>` : ''}
        ${(wr.relentless || combat.extraRelentless) ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.relentlessUsed?'disabled':''} onclick="rerollRelentless()">↻ Relentless ${combat.relentlessUsed?'(사용됨)':'(실패 전부)'}</button>` : ''}
        ${(combat.aodPuritySealAvail && !combat.aodPuritySealUsedThisCombat && combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss').length >= 2) ? `<button class="btn btn-xs btn-ghost-emerald tut-pulse" onclick="usePuritySealInCombat()">순결의 인장 (실패2→성공1)</button>` : ''}${(combat.ksRelicAvail && !combat.ksRelicUsedThisCombat && combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss').length >= 2) ? `<button class="btn btn-xs btn-ghost-emerald tut-pulse" onclick="useKasrkinRelicInCombat()">카디아 성유물 (실패2→성공1)</button>` : ''}${(combat.legChaosTalismanAvail && !combat.legChaosTalismanUsedThisCombat && combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss').length >= 2) ? `<button class="btn btn-xs btn-ghost-orange tut-pulse" onclick="useChaosTalismanInCombat()">카오스 부적 (자해D3·성공1)</button>` : ''}
        <button class="btn btn-xs btn-ghost-orange" onclick="cpRerollAttack()">↻ 지휘 재굴림 (-1 CP)</button>
      </div>
    ` : `<div class="text-center" style="font-size:12px;color:var(--dim);padding:10px;">무기·대상 확인 후 아래 주황 버튼을 눌러 공격 주사위를 굴리세요.</div>`}
  </div>`;

  if (combat.atkDice.length > 0 && target) {
    const activeAtk = combat.atkDice.filter(d => !d.discarded);
    const atkCrits = activeAtk.filter(d => d.res === 'crit').length;
    const atkHits = activeAtk.filter(d => d.res === 'hit').length;
    const effDev = wr.devastating + (combat.extraDevastating || 0) + (combat.ployDevastating || 0);
    const devDamage = effDev > 0 ? atkCrits * effDev : 0;

    if (combat.mode === 'ranged') {
      const defStats = getShootingDefenseStats(target, prof, wr);
      const { coverAutoNorm, coverAutoCrit, defCount, effSv } = defStats;
      const covLabel = (coverAutoCrit > 0 ? `결정적 엄폐${coverAutoCrit}` : '') + (coverAutoNorm > 0 ? `${coverAutoCrit>0?'+':''}엄폐${coverAutoNorm}` : '');

      html += `
      <div class="card" style="padding:12px;">
        <div class="flex items-center justify-between gap-1 mb-2">
          <span style="font-weight:800;font-size:13px;">2. 방어 굴림 (${defCount}D6${covLabel?` + ${covLabel}`:''} · SV ${effSv}+)</span>
          <div class="flex gap-1">
            <button class="btn btn-xs btn-ghost-cyan" onclick="manualCheckCombatAbilities('defense')">방어 특성</button>
            ${combat.defRolled ? `<button class="btn btn-xs" onclick="triggerCombatDefense(${isNpoDef?'true':'false'})" title="방어 주사위 새로 굴리기">↻ 재굴림</button>` : ''}
          </div>
        </div>
        ${combat.defRolled ? `
          <div class="dice-row">
            ${Array.from({length:coverAutoCrit}).map(() => `<div class="die die-crit"><span>✓</span><span class="die-tag">결정적 엄폐</span></div>`).join('')}
            ${Array.from({length:coverAutoNorm}).map(() => `<div class="die die-auto"><span>✓</span><span class="die-tag">엄폐</span></div>`).join('')}
            ${combat.defDice.map((d, i) => `
              <div class="die die-${d.res} ${d.rerolled?'die-rerolled':''} die-anim" onclick="onCombatDefenseDieTap(${i})">
                <span>${d.val}</span>
                <span class="die-tag">${d.res==='crit'?'결정':(d.res==='hit'?'방호':'실패')}</span>
              </div>
            `).join('')}
          </div>
          <div class="flex justify-center gap-2 mt-1" style="flex-wrap:wrap;">
            ${((combat.defFreeReroll || 0) + (combat.ployDefFreeReroll || 0)) > 0 ? `<button class="btn btn-xs btn-ghost-emerald tut-pulse" onclick="freeRerollDefense()">무료 방어 재굴림 (남음 ${(combat.defFreeReroll || 0) + (combat.ployDefFreeReroll || 0)} · 0 CP)</button>` : ''}
            ${(combat.aodIndomitusAvail && !combat.aodIndomitusUsedThisCombat && combat.defDice.filter(d => !d.discarded && d.res === 'miss').length >= 2) ? `<button class="btn btn-xs btn-ghost-cyan tut-pulse" onclick="useAodIndomitusInCombat()">인도미투스 (실패2→방어1)</button>` : ''}
            ${(combat.legFickleDefAvail && !combat.legFickleUsedThisCombat && combat.defDice.some(d => !d.discarded && d.res === 'crit') && combat.defDice.some(d => !d.discarded && d.res === 'miss')) ? `<button class="btn btn-xs btn-ghost-cyan tut-pulse" onclick="useLegFickleDefInCombat()">변덕스러운 운명 (실패1→방어1)</button>` : ''}
            ${!isNpoDef ? `<button class="btn btn-xs btn-ghost-orange" onclick="cpRerollDefense()">↻ 방어자 지휘 재굴림 (-1 CP)</button>` : ''}
          </div>
          <div class="rule-alert-cyan mt-3 text-center">
            <div style="font-size:11px;color:var(--muted);">최종 관통 데미지 (모탈 운드 ${devDamage} 포함${combat.toxicBonus?' · Toxic +1/+1':''})</div>
            <div class="mono" style="font-size:24px;font-weight:900;color:var(--red);margin:4px 0;">${combat.finalDamage} DMG</div>
            ${(combat.cancelLines && combat.cancelLines.length) ? `<div class="cb-cancel-box">${combat.cancelLines.map(ln => `<div>• ${esc(ln)}</div>`).join('')}</div>` : ''}
            ${combat.npoDefNote ? `<div class="npo-reason-box mt-2 text-left" style="font-size:11px;">${combat.npoDefNote}</div>` : ''}
            ${buildWeaponAuditHtml(audits)}
          </div>
        ` : `<div class="text-center" style="font-size:12px;color:var(--dim);padding:10px;">유효 공격 성공: 결정적 성공 ${atkCrits} / 일반 ${atkHits}${devDamage?` (모탈 ${devDamage})`:''}</div>${buildWeaponAuditHtml(audits)}`}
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
      if (!target && offBoardInfo.totalHidden > 0) {
        footEl.innerHTML = `<button class="btn w-full" style="min-height:46px;font-size:13.5px;" disabled>지상 공격 가능 대상 없음 (${esc(offBoardInfo.text)})</button>`;
      } else {
        footEl.innerHTML = `<button class="btn btn-orange w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="rollCombatAttack()">${combat.mode==='ranged'?'사격':'근접'} 공격 주사위 굴리기${combat.fromControl && !combat.apCommitted ? (combat.isFreeOverride ? ' (무료)' : (combat.usedGuard ? ' (엄호 소모)' : ' (-1 AP 차감)')) : ''}</button>`;
      }
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'ranged' && !combat.defRolled && target) {
      const ds = getShootingDefenseStats(target, prof, wr);
      footEl.innerHTML = isNpoDef
        ? `<button class="btn btn-cyan w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="triggerCombatDefense(true)">NPO 자동 방어 굴리기 (${ds.defCount}D6 · SV ${ds.effSv}+)</button>`
        : `<button class="btn btn-emerald w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="triggerCombatDefense(false)">방어 주사위 굴리기 (${ds.defCount}D6 · SV ${ds.effSv}+)</button>`;
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'ranged' && combat.defRolled && target) {
      footEl.innerHTML = `<button class="btn btn-red w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="applyCombatDamage()">${esc(target.name)}에게 ${combat.finalDamage} 피해 적용 완료</button>`;
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'melee' && combat.defMeleeDice.length === 0 && target) {
      footEl.innerHTML = `<button class="btn btn-emerald w-full tut-pulse" style="min-height:46px;font-size:14px;" onclick="triggerMeleeDefense()">방어자 근접 반격 굴리기 (타격·막기 시작)</button>`;
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'melee' && combat.defMeleeDice.length > 0 && target) {
      const mDone = isMeleeClashFinished();
      footEl.innerHTML = `<button class="btn btn-red w-full ${mDone?'tut-pulse':''}" style="min-height:46px;font-size:14px;" onclick="applyMeleeDamage()">근접 격돌 결과 적용 (대상 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg})</button>`;
      footEl.classList.remove('hidden');
    } else {
      footEl.innerHTML = '';
      footEl.classList.add('hidden');
    }
  }

  if (combat && combat.mode === 'melee' && combat.meleePopupOpen && typeof renderMeleeFocusModal === 'function') {
    renderMeleeFocusModal();
  }
  if (combat && combat.mode === 'ranged' && combat.rangedPopupOpen && typeof renderRangedFocusModal === 'function') {
    renderRangedFocusModal();
  }
}


function requestRangedFocusTargetChange(newId) {
  if (!combat || combat.targetId === newId) return;
  if (Array.isArray(combat.atkDice) && combat.atkDice.length > 0) {
    toastWarn('공격 주사위를 굴린 뒤에는 대상을 변경할 수 없습니다.');
    return;
  }
  onCombatTargetChange(newId);
}

function renderRangedFocusModal() {
  if (!combat || combat.mode !== 'ranged') return;
  const rf = document.getElementById('modal-ranged-focus');
  if (!rf) return;

  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  if (!attacker) {
    closeRangedFocusModal();
    return;
  }

  const prof = combat.profiles[combat.selProfIdx] || combat.profiles[0] || { name: '무기', atk: 4, hit: '3+', dmg: '2/3', wr: '-' };
  const wr = parseWeaponRules(prof.wr);
  const isNpoDef = (combat.defTeam === 'enemy' && state.npoMode);
  const atkInjured = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
  const baseHit = parseHitVal(prof.hit);
  let effHit = baseHit + (atkInjured ? 1 : 0) + (combat.atkHitMod || 0);
  if (combat.ruthlessShoot) effHit += 1;
  effHit = Math.max(2, Math.min(6, effHit));

  const accInfo = getTotalAccurateInfo(target, prof, wr);
  const effAtkCount = Math.max(1, prof.atk + (combat.atkDiceMod || 0));
  const rollAtkCount = Math.max(0, effAtkCount - accInfo.total);
  const accTagTxt = accInfo.total > 0 ? ` + 자동${accInfo.total}` : '';

  const hasAtkDice = Array.isArray(combat.atkDice) && combat.atkDice.length > 0;
  const activeAtk = hasAtkDice ? combat.atkDice.filter(d => !d.discarded) : [];
  const atkCrits = activeAtk.filter(d => d.res === 'crit').length;
  const atkHits = activeAtk.filter(d => d.res === 'hit').length;
  const atkMisses = activeAtk.filter(d => d.res === 'miss').length;
  const rfAtkMissRollCnt = hasAtkDice ? combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss').length : 0;
  const rfAtkAbilCnt = collectMatchingAbilities(combat.atkTeam, attacker, 'attack', 'ranged', { target }).length;
  const effDev = wr.devastating + (combat.extraDevastating || 0) + (combat.ployDevastating || 0);
  const devDamage = effDev > 0 ? atkCrits * effDev : 0;

  const titleEl = document.getElementById('rf-title');
  if (titleEl) {
    titleEl.textContent = `${attacker.name} → ${target ? target.name : '대상 미선택'} (${prof.name})`;
  }

  // 좌측 박스: 공격자 주사위
  const atkDiceBoxHtml = `
    <div class="card space-y-2" style="padding:10px;border-color:rgba(245,158,11,0.45);">
      <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
        <span style="font-weight:900;font-size:12.5px;color:#fff;">공격자 주사위</span>
        <span class="mono" style="font-size:10.5px;color:var(--orange);font-weight:800;">${rollAtkCount}D6${accTagTxt} · ${effHit}+</span>
      </div>
      ${hasAtkDice ? `
        <div class="dice-row" style="gap:5px;margin:4px 0;">
          ${combat.atkDice.map((d, i) => `
            <div class="die ${d.auto?'die-auto':('die-'+d.res)} ${d.rerolled?'die-rerolled':''} die-anim" style="${d.discarded?'opacity:0.32;text-decoration:line-through;':''}" onclick="${d.auto?'':`onCombatAttackDieTap(${i})`}">
              <span>${d.auto?'✓':d.val}</span>
              <span class="die-tag">${d.discarded?'제거':(d.auto?'보전':(d.autoKeywordPromoted==='punishing'?'맹공':(d.res==='crit'?'결정':(d.res==='hit'?'성공':'실패'))))}</span>
            </div>
          `).join('')}
        </div>
        <div style="font-size:10.5px;color:#cbd5e1;text-align:center;">
          결정 <b>${atkCrits}</b> · 성공 <b>${atkHits}</b> · 실패 <b>${atkMisses}</b>
        </div>
        <div class="flex justify-center gap-1 mt-1" style="flex-wrap:wrap;">
          ${(wr.balanced || combat.extraBalanced) ? `<button type="button" class="btn btn-xs btn-ghost-emerald" style="min-height:24px;padding:1px 6px;font-size:10px;" ${combat.balancedUsed?'disabled':''} onclick="rerollBalanced()">↻균형${combat.balancedUsed?'✓':''}</button>` : ''}
          ${(wr.ceaseless || combat.extraCeaseless) ? `<button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:24px;padding:1px 6px;font-size:10px;" ${combat.ceaselessUsed?'disabled':''} onclick="rerollCeaseless()">↻집요${combat.ceaselessUsed?'✓':''}</button>` : ''}
          ${(wr.relentless || combat.extraRelentless) ? `<button type="button" class="btn btn-xs btn-ghost-emerald" style="min-height:24px;padding:1px 6px;font-size:10px;" ${combat.relentlessUsed?'disabled':''} onclick="rerollRelentless()">↻혹독${combat.relentlessUsed?'✓':''}</button>` : ''}
          ${(combat.aodPuritySealAvail && !combat.aodPuritySealUsedThisCombat && rfAtkMissRollCnt >= 2) ? `<button type="button" class="btn btn-xs btn-ghost-emerald tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="usePuritySealInCombat()">순결의 인장</button>` : ''}
          ${(combat.ksRelicAvail && !combat.ksRelicUsedThisCombat && rfAtkMissRollCnt >= 2) ? `<button type="button" class="btn btn-xs btn-ghost-emerald tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="useKasrkinRelicInCombat()">카디아 성유물</button>` : ''}
          ${(combat.legChaosTalismanAvail && !combat.legChaosTalismanUsedThisCombat && rfAtkMissRollCnt >= 2) ? `<button type="button" class="btn btn-xs btn-ghost-orange tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="useChaosTalismanInCombat()">카오스 부적</button>` : ''}
          ${(combat.dwSanctifiedSealAvail && !combat.dwSanctifiedSealUsedThisCombat && rfAtkMissRollCnt >= 1) ? `<button type="button" class="btn btn-xs btn-ghost-emerald tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="useSanctifiedSealInCombat()">정화 인장</button>` : ''}
          ${rfAtkAbilCnt > 0 ? `<button type="button" class="btn btn-xs btn-ghost-orange" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="manualCheckCombatAbilities('attack')">공격 특성</button>` : ''}
          <button type="button" class="btn btn-xs btn-ghost-orange" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="cpRerollAttack()">↻지휘(-1CP)</button>
        </div>
      ` : `
        <div class="text-center" style="padding:14px 4px;font-size:11.5px;color:var(--dim);">
          아래 <b>주사위 굴리기</b> 버튼을 눌러 공격 주사위를 굴리세요.
        </div>
      `}
    </div>`;

  // 우측 박스: 방어자 주사위
  let defDiceBoxHtml = '';
  if (!target) {
    defDiceBoxHtml = `
      <div class="card space-y-2" style="padding:10px;border-color:rgba(6,182,212,0.35);">
        <div class="flex items-center justify-between gap-1">
          <span style="font-weight:900;font-size:12.5px;color:#fff;">방어자 주사위</span>
          <span class="mono" style="font-size:10.5px;color:var(--muted);">대상 없음</span>
        </div>
        <div class="text-center" style="padding:14px 4px;font-size:11.5px;color:var(--dim);">[설정 창]에서 대상을 선택하세요.</div>
      </div>`;
  } else {
    const defStats = getShootingDefenseStats(target, prof, wr);
    const { coverAutoNorm, coverAutoCrit, defCount, effSv } = defStats;
    const covLabel = (coverAutoCrit > 0 ? `결정엄폐${coverAutoCrit}` : '') + (coverAutoNorm > 0 ? `${coverAutoCrit>0?'+':''}엄폐${coverAutoNorm}` : '');
    const defCritCnt = (combat.defDice || []).filter(d => !d.discarded && d.res === 'crit').length + coverAutoCrit;
    const defHitCnt = (combat.defDice || []).filter(d => !d.discarded && d.res === 'hit').length + coverAutoNorm;
    const rfDefFreeCnt = (combat.defFreeReroll || 0) + (combat.ployDefFreeReroll || 0);
    const rfDefMissCnt = (combat.defDice || []).filter(d => !d.discarded && d.res === 'miss').length;
    const rfDefHasCritRoll = (combat.defDice || []).some(d => !d.discarded && d.res === 'crit');
    const rfDefAbilCnt = collectMatchingAbilities(combat.defTeam, target, 'defense', 'ranged', { attacker }).length;

    defDiceBoxHtml = `
      <div class="card space-y-2" style="padding:10px;border-color:rgba(6,182,212,0.45);">
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span style="font-weight:900;font-size:12.5px;color:#fff;">방어자 주사위</span>
          <span class="mono" style="font-size:10.5px;color:var(--cyan);font-weight:800;">${defCount}D6${covLabel?`+${covLabel}`:''} · SV${effSv}+</span>
        </div>
        ${combat.defRolled ? `
          <div class="dice-row" style="gap:5px;margin:4px 0;">
            ${Array.from({length:coverAutoCrit}).map(() => `<div class="die die-crit"><span>✓</span><span class="die-tag">결정엄폐</span></div>`).join('')}
            ${Array.from({length:coverAutoNorm}).map(() => `<div class="die die-auto"><span>✓</span><span class="die-tag">엄폐</span></div>`).join('')}
            ${combat.defDice.map((d, i) => `
              <div class="die die-${d.res} ${d.rerolled?'die-rerolled':''} die-anim" onclick="onCombatDefenseDieTap(${i})">
                <span>${d.val}</span>
                <span class="die-tag">${d.res==='crit'?'결정':(d.res==='hit'?'방호':'실패')}</span>
              </div>
            `).join('')}
          </div>
          <div style="font-size:10.5px;color:#cbd5e1;text-align:center;">
            방어 성공: 결정 <b>${defCritCnt}</b> · 방호 <b>${defHitCnt}</b>
          </div>
          <div class="flex justify-center gap-1 mt-1" style="flex-wrap:wrap;">
            ${(rfDefFreeCnt > 0 && (combat.defDice || []).some(d => !d.discarded && !d.rerolled && d.res === 'miss')) ? `<button type="button" class="btn btn-xs btn-ghost-emerald tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="freeRerollDefense()">무료 재굴림(${rfDefFreeCnt})</button>` : ''}
            ${(combat.aodIndomitusAvail && !combat.aodIndomitusUsedThisCombat && rfDefMissCnt >= 2) ? `<button type="button" class="btn btn-xs btn-ghost-cyan tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="useAodIndomitusInCombat()">인도미투스</button>` : ''}
            ${(combat.legFickleDefAvail && !combat.legFickleUsedThisCombat && rfDefHasCritRoll && rfDefMissCnt >= 1) ? `<button type="button" class="btn btn-xs btn-ghost-cyan tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="useLegFickleDefInCombat()">변덕스러운 운명</button>` : ''}
            ${(combat.dkRosaryAvail && !combat.dkRosaryUsedThisCombat && rfDefMissCnt >= 1) ? `<button type="button" class="btn btn-xs btn-ghost-cyan tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="useRosaryInCombat()">교단 묵주</button>` : ''}
            ${rfDefAbilCnt > 0 ? `<button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="manualCheckCombatAbilities('defense')">방어 특성</button>` : ''}
            ${!isNpoDef ? `<button type="button" class="btn btn-xs btn-ghost-orange" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="cpRerollDefense()">↻지휘(-1CP)</button>` : ''}
          </div>
        ` : `
          <div class="text-center" style="padding:14px 4px;font-size:11.5px;color:var(--dim);">
            ${hasAtkDice ? '공격 주사위 확인 후 아래 버튼으로 방어 주사위를 굴리세요.' : '공격 주사위 굴림 후 방어 주사위를 굴립니다.'}
          </div>
          ${(hasAtkDice && rfDefAbilCnt > 0) ? `<div class="flex justify-center"><button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="manualCheckCombatAbilities('defense')">방어 특성 확인</button></div>` : ''}
        `}
      </div>`;
  }

  // 하단 통합 박스: 데미지 총합
  let dmgSummaryHtml = '';
  if (!target) {
    dmgSummaryHtml = `
      <div class="rule-alert text-center" style="padding:12px;">
        <div style="font-weight:900;font-size:13px;color:var(--orange);">데미지 총합</div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;">방어 대상이 선택되지 않았습니다.</div>
      </div>`;
  } else if (!hasAtkDice) {
    dmgSummaryHtml = `
      <div class="rule-alert text-center" style="padding:12px;">
        <div style="font-weight:900;font-size:13px;color:var(--orange);">데미지 총합</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">무기 <b>${esc(prof.name)}</b> (${prof.atk}A · ${effHit}+ · ${esc(prof.dmg)}) → <b>${esc(target.name)}</b> (${target.currentWounds}/${target.maxWounds}W)</div>
      </div>`;
  } else if (!combat.defRolled) {
    dmgSummaryHtml = `
      <div class="rule-alert text-center" style="padding:12px;">
        <div style="font-weight:900;font-size:13px;color:var(--orange);">데미지 총합 (방어 대기 중)</div>
        <div style="font-size:12px;color:#e2e8f0;margin-top:4px;">공격 성공: 결정 <b>${atkCrits}</b> · 일반 <b>${atkHits}</b>${devDamage ? ` · 모탈 <b>${devDamage}</b>` : ''} → 방어 굴림 후 확정</div>
      </div>`;
  } else {
    const nextHp = Math.max(0, target.currentWounds - combat.finalDamage);
    dmgSummaryHtml = `
      <div class="rule-alert-cyan text-center" style="padding:12px;">
        <div style="font-size:11px;color:var(--muted);font-weight:800;">데미지 총합 · ${esc(target.name)} (${target.currentWounds}/${target.maxWounds}W → <b style="color:${nextHp===0?'#fca5a5':'#6ee7b7'};">${nextHp}W</b>)</div>
        <div class="mono" style="font-size:28px;font-weight:900;color:var(--red);margin:4px 0;">${combat.finalDamage} DMG</div>
        ${devDamage ? `<div style="font-size:11px;color:#fde68a;">모탈 운드 ${devDamage} 포함</div>` : ''}
        ${(combat.cancelLines && combat.cancelLines.length) ? `<div class="cb-cancel-box mt-2">${combat.cancelLines.map(ln => `<div>• ${esc(ln)}</div>`).join('')}</div>` : ''}
        ${combat.npoDefNote ? `<div class="npo-reason-box mt-2 text-left" style="font-size:10.5px;">${combat.npoDefNote}</div>` : ''}
      </div>`;
  }

  const defOpsAlive = ((state.teams[combat.defTeam] && state.teams[combat.defTeam].operatives) || []).filter(o => isOnBoardTargetable(o, combat.defTeam));
  const offBoardInfoRf = getOffBoardTargetSummary(combat.defTeam);
  const vFxRf = getVantageEffects(target, wr);
  const seekIgnoresCoverRf = wr.seek || wr.indirect || ((wr.seekLight || combat.extraSeekLight) && combat.coverType === 'light');
  const rfTargetConcealWarn = !!(target && target.order === 'conceal' && combat.cover && !seekIgnoresCoverRf && !vFxRf.overridesConcealLight);
  const rfTargetChipsHtml = defOpsAlive.length ? `
    <div style="background:rgba(15,23,42,0.68);border:1px solid ${rfTargetConcealWarn?'rgba(239,68,68,0.65)':'var(--border)'};border-radius:10px;padding:6px 8px;">
      <div class="flex items-center justify-between gap-2" style="margin-bottom:4px;flex-wrap:wrap;">
        <span class="mono" style="font-size:9.5px;color:var(--muted);font-weight:800;">사격 대상 선택 (전장 ${defOpsAlive.length}명${offBoardInfoRf.text ? ` · ${offBoardInfoRf.text} 제외` : ' · 0W 숨김'})</span>
        ${hasAtkDice
          ? `<span style="font-size:9.5px;color:#67e8f9;font-weight:800;">🔒 주사위 굴림 완료 · 대상 고정</span>`
          : (defOpsAlive.length >= 4 ? `<span style="font-size:9.5px;color:var(--dim);font-weight:700;">← 좌우 스와이프 →</span>` : '')}
      </div>
      <div class="rf-target-strip">
        ${defOpsAlive.map(o => {
          const isSel = combat.targetId === o.id;
          const lockedChip = hasAtkDice && !isSel;
          const ordTxt = o.order === 'engage' ? '교전' : '은폐';
          const ordClr = o.order === 'engage' ? '#fb923c' : '#22d3ee';
          const hasCov = !!(o.statusTags && o.statusTags.cover);
          return `<button type="button" class="btn btn-xs ${isSel ? 'btn-orange' : ''}" ${lockedChip ? 'disabled' : ''} style="min-height:28px;padding:2px 8px;display:inline-flex;align-items:center;gap:4px;font-size:10.5px;border-color:${isSel?'var(--orange)':'rgba(148,163,184,0.35)'};${lockedChip?'opacity:0.38;':''}" onclick="requestRangedFocusTargetChange('${o.id}')">
            <span style="font-weight:800;">${esc(o.name)}</span>
            <span class="mono" style="font-size:9.5px;opacity:0.9;">${o.currentWounds}/${o.maxWounds}W</span>
            <span style="font-size:9px;font-weight:900;color:${isSel?'#0f172a':ordClr};">[${ordTxt}]</span>
            ${hasCov ? `<span style="font-size:9px;font-weight:800;color:${isSel?'#0f172a':'#67e8f9'};">엄폐</span>` : ''}
          </button>`;
        }).join('')}
      </div>
      ${rfTargetConcealWarn ? `<div style="margin-top:5px;font-size:10.5px;color:#fca5a5;font-weight:800;">⚠ 선택한 [${esc(target.name)}]은(는) 은폐 + 엄폐 상태입니다 (2" 이내 예외 또는 Seek/고지 저밀도 엄폐 확인).</div>` : ''}
    </div>` : (offBoardInfoRf.totalHidden > 0 ? `<div style="background:rgba(245,158,11,0.1);border:1px dashed rgba(245,158,11,0.55);border-radius:10px;padding:7px 10px;text-align:center;font-size:11px;color:#fde68a;font-weight:800;">지상에 배치된 사격 가능 대상 없음 (${esc(offBoardInfoRf.text)})</div>` : '');

  const rfEquipBtns = Array.isArray(combat.ployActionBtns) ? combat.ployActionBtns : [];
  const rfEquipBarHtml = rfEquipBtns.length ? `
    <div class="flex gap-1" style="flex-wrap:wrap;padding:5px 8px;border-radius:9px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.4);">
      ${rfEquipBtns.map(b => `<button type="button" class="btn btn-xs btn-ghost-emerald" style="min-height:26px;font-size:10.5px;" onclick="${b.fn}">${esc(b.label)}</button>`).join('')}
    </div>` : '';

  const bodyEl = document.getElementById('rf-body');
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="flex items-center justify-between gap-2" style="background:rgba(15,23,42,0.75);border:1px solid var(--border);border-radius:10px;padding:6px 10px;font-size:11px;color:#cbd5e1;flex-wrap:wrap;">
        <span>엄폐: <b>${combat.cover ? (combat.coverType === 'heavy' ? '고밀도' : '저밀도') : 'OFF'}</b> · 차폐: <b>${(combat.obscured || combat.inSmoke || combat.midnightClad || combat.ployObscured) ? 'ON' : 'OFF'}</b> · 고지: <b>${(combat.vantageLevel || 0) > 0 ? `${combat.vantageLevel}"+` : '동일'}</b></span>
        <button type="button" class="btn btn-xs" style="min-height:24px;padding:1px 7px;" onclick="closeRangedFocusModal()">설정 변경</button>
      </div>
      ${rfTargetChipsHtml}
      ${rfEquipBarHtml}
      <div class="rf-dual-grid">
        ${atkDiceBoxHtml}
        ${defDiceBoxHtml}
      </div>
      ${dmgSummaryHtml}
    `;
  }

  // 하단 고정 단일 버튼: 팝업 고정 높이 하단에 1px도 움직이지 않도록 고정
  const footEl = document.getElementById('rf-foot');
  if (footEl) {
    if (!hasAtkDice) {
      if (!target && offBoardInfoRf.totalHidden > 0) {
        footEl.innerHTML = `<button type="button" class="btn w-full" style="height:50px;min-height:50px;font-size:13.5px;font-weight:800;" disabled>지상 공격 가능 대상 없음 (${esc(offBoardInfoRf.text)})</button>`;
      } else {
        const costSuffix = (combat.fromControl && !combat.apCommitted)
          ? (combat.isFreeOverride ? ' (무료)' : (combat.usedGuard ? ' (엄호)' : ' (-1 AP)'))
          : '';
        footEl.innerHTML = `<button type="button" class="btn btn-orange w-full tut-pulse" style="height:50px;min-height:50px;font-size:14.5px;font-weight:900;" onclick="rollCombatAttack()">주사위 굴리기 · 공격${costSuffix}</button>`;
      }
    } else if (target && !combat.defRolled) {
      const ds = getShootingDefenseStats(target, prof, wr);
      footEl.innerHTML = isNpoDef
        ? `<button type="button" class="btn btn-cyan w-full tut-pulse" style="height:50px;min-height:50px;font-size:14.5px;font-weight:900;" onclick="triggerCombatDefense(true)">주사위 굴리기 · NPO 방어 (${ds.defCount}D6)</button>`
        : `<button type="button" class="btn btn-emerald w-full tut-pulse" style="height:50px;min-height:50px;font-size:14.5px;font-weight:900;" onclick="triggerCombatDefense(false)">주사위 굴리기 · 방어 (${ds.defCount}D6)</button>`;
    } else if (target && combat.defRolled) {
      footEl.innerHTML = `<button type="button" class="btn btn-red w-full tut-pulse" style="height:50px;min-height:50px;font-size:14.5px;font-weight:900;" onclick="applyCombatDamage()">피해 적용 · 나가기 (${combat.finalDamage} DMG)</button>`;
    } else {
      footEl.innerHTML = `<button type="button" class="btn w-full" style="height:50px;min-height:50px;font-size:14px;" onclick="closeRangedFocusModal()">설정 창으로 돌아가기</button>`;
    }
    footEl.classList.remove('hidden');
  }

  rf.style.zIndex = '75';
  rf.classList.remove('hidden');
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
  const bonus = (isAtk ? ((combat.meleeDmgBonus || 0) + (combat.meleePloyDmgBonus || 0)) : 0) + toxicAdd;

  const pickIdx = getActiveMeleeDieIndex();
  const pick = pickIdx >= 0 ? myDice[pickIdx] : null;
  if (!pick) return { strikeSub: '', parrySub: '', canParry: false, pickRes: '' };

  const pickLbl = pick.res === 'crit' ? '치명' : '일반';
  const antiPsykerAdd = (isAtk && wr.antiPsyker && combat.antiPsykerTarget) ? 1 : 0;
  const tiltDown = isAtk && pick.res === 'crit' && combat.defTreatFirstCritAsNorm && !combat.tiltingShieldApplied;
  const critOnlyAdd = (isAtk && pick.res === 'crit' && !tiltDown) ? (combat.meleeCritDmgBonus || 0) : 0;
  const firstStrikeAdd = (isAtk && !combat.atkFirstMeleeStruck) ? (combat.atkFirstMeleeDmgBonus || 0) : 0;
  let strikeAmt = (pick.res === 'crit' && !tiltDown ? (myDmg.crit + antiPsykerAdd + critOnlyAdd) : myDmg.norm) + bonus + firstStrikeAdd;
  if (isAtk && (combat.defFirstHitReduction || 0) > 0 && !combat.firstMeleeHitReduced && strikeAmt > 1) {
    strikeAmt = Math.max(1, strikeAmt - combat.defFirstHitReduction);
  }
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const oppCurHp = isAtk
    ? Math.max(0, target.currentWounds - combat.meleeAtkDmg)
    : Math.max(0, (attacker ? attacker.currentWounds : 0) - combat.meleeDefDmg);
  const estRem = Math.max(0, oppCurHp - strikeAmt);
  const strikeSub = estRem === 0
    ? `[${pickLbl}] ${strikeAmt} 피해 · 처치 즉시 종료!`
    : `[${pickLbl}] ${strikeAmt} 피해 · 상대 잔여 ${estRem}W`;

  const oppWr = parseWeaponRules(oppProf.wr);
  const brutalActive = isAtk ? !!oppWr.brutal : !!(combat.shockBrutal || wr.brutal);
  let parrySub = '막기 대상 없음';
  let canParry = false;
  if (brutalActive && pick.res !== 'crit') {
    const hasCrit = myDice.some(d => !d.used && d.res === 'crit');
    parrySub = hasCrit ? '무자비: 치명 주사위를 선택하세요' : '무자비 (결정적 성공만 막기)';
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
      parrySub = cnt === 2 ? `[${pickLbl}] 방패 2개 상쇄 (${saved} DMG)` : `[${pickLbl}] 상대 ${opp1.res==='crit'?'치명':'일반'}(${saved} 피해) 방어`;
    } else if (pick.res === 'hit' && oppDice.some(d => !d.used && d.res === 'crit')) {
      parrySub = '결정적 성공는 치명 주사위로만 막기';
    }
  }
  return { strikeSub, parrySub, canParry, pickRes: pick.res };
}

function renderMeleeClashSection(target, prof, wr, isNpoDef, audits = []) {
  if (!combat.defProfiles.length) loadDefMeleeProfiles(target);
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const defInj = target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj);
  const defHitNeed = Math.min(6, parseHitVal(dProf.hit) + (defInj ? 1 : 0) + (combat.fearAura ? 1 : 0) + (combat.defMeleeHitMod || 0));

  const finished = isMeleeClashFinished();
  const preview = (!finished && combat.defMeleeDice.length) ? getMeleeActionPreview(target, prof, dProf, wr) : null;
  const pickedIdx = !finished ? getActiveMeleeDieIndex() : -1;

  return `
  <div class="card space-y-2" style="padding:12px;">
    <div class="flex items-center justify-between gap-2">
      <span style="font-weight:800;font-size:13px;">2. 방어자 근접 반격 (${dProf.atk}D6 · ${defHitNeed}+)</span>
      <div class="flex gap-1">
        <button class="btn btn-xs btn-ghost-cyan" onclick="manualCheckCombatAbilities('defense')">방어 특성</button>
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
            <span class="die-tag">${d.used?'사용':(isPicked?'선택✓':(d.res==='crit'?'결정':(d.res==='hit'?'성공':'실패')))}</span>
          </div>`;
        }).join('')}
      </div>

      <div class="rule-alert-cyan space-y-2">
        <div class="flex items-center justify-between">
          <span style="font-size:11px;font-weight:800;">
            ${finished ? (combat.meleeEndedByKo ? '처치 확정 · 격돌 즉시 종료' : '격돌 완료') : (combat.meleeTurn === 'atk' ? '공격자 차례' : (isNpoDef ? 'NPO 차례' : '방어자 차례'))}
          </span>
          <span class="mono" style="font-size:11px;">공격자 피해:${combat.meleeDefDmg} / 대상 피해:${combat.meleeAtkDmg}</span>
        </div>

        <div class="grid-2">
          <button class="btn btn-xs btn-orange" onclick="openMeleeFocusModal()">타격·막기 크게 보기</button>
          <button class="btn btn-xs btn-ghost-cyan" ${!(combat.meleeHistory && combat.meleeHistory.length) ? 'disabled' : ''} onclick="undoMeleeStep()">직전 되돌리기 (${(combat.meleeHistory || []).length})</button>
        </div>

        ${!finished ? (
          combat.meleeTurn === 'def' && isNpoDef
            ? `<button class="btn btn-cyan w-full btn-sm tut-pulse" onclick="npoMeleeStep()">NPO 자동 대응 실행</button>`
            : `<div class="grid-2">
                <button class="btn btn-orange btn-sm" style="flex-direction:column;gap:1px;padding:7px 8px;" onclick="meleeAction('strike')">
                  <span>타격</span>
                  ${preview && preview.strikeSub ? `<span class="melee-preview-sub">${esc(preview.strikeSub)}</span>` : ''}
                </button>
                <button class="btn btn-cyan btn-sm" style="flex-direction:column;gap:1px;padding:7px 8px;" ${preview && !preview.canParry ? 'disabled' : ''} onclick="meleeAction('parry')">
                  <span>막기</span>
                  ${preview && preview.parrySub ? `<span class="melee-preview-sub">${esc(preview.parrySub)}</span>` : ''}
                </button>
              </div>`
        ) : ''}

        ${combat.npoLastReason ? `<div class="npo-reason-box" style="padding:7px 9px;font-size:11px;"><b>NPO 직전 행동 이유:</b> ${esc(combat.npoLastReason)}</div>` : ''}
        ${combat.meleeLog.length ? `<div style="max-height:76px;overflow-y:auto;font-size:11px;color:#cbd5e1;border-top:1px solid var(--border);padding-top:6px;">${combat.meleeLog.map(l => `<div>• ${esc(l)}</div>`).join('')}</div>` : ''}
        ${buildWeaponAuditHtml(audits)}
        <button class="btn btn-red w-full mt-2 ${finished?'tut-pulse':''}" onclick="applyMeleeDamage()">누적 피해 일괄 적용 (대상 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg})</button>
      </div>
    ` : `<div class="text-center" style="font-size:12px;color:var(--dim);padding:8px;">아래 초록 버튼을 눌러 방어자 근접 반격을 시작하세요.</div>${buildWeaponAuditHtml(audits)}`}
  </div>`;
}

function onCombatProfileChange(newIdx) {
  if (!combat) return;
  combat.selProfIdx = newIdx;
  rememberAttackerCombatChoice();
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
  const t = getOp(newId, combat.defTeam);
  if (t && !isOnBoardTargetable(t, combat.defTeam)) {
    toastWarn('공중 대기·지하·탈출 상태의 요원은 공격 대상으로 선택할 수 없습니다.');
    return;
  }
  combat.targetId = newId;
  rememberAttackerCombatChoice();
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof && prof.wr);
  const isBlastSecondary = wr.blast > 0 && (combat.aoeShotCount || 0) > 0 && !!combat.aoePrimaryBlastState;
  if (isBlastSecondary) {
    combat.cover = !!combat.aoePrimaryBlastState.cover;
    combat.coverType = combat.aoePrimaryBlastState.coverType || 'light';
    combat.obscured = !!combat.aoePrimaryBlastState.obscured;
  } else if (t && t.statusTags) {
    combat.cover = !!t.statusTags.cover;
  }
  combat.toxicBonus = !!(wr.toxic && t && t.statusTags && t.statusTags.poisoned);
  combat.antiPsykerTarget = !!(wr.antiPsyker && isPsykerOp(t));
  combat.markOfJustice = !!(state.teams[combat.atkTeam].factionId === 'exaction_squad' && t && t.statusTags && t.statusTags.marked);
  if (combat.mode === 'melee' && t) loadDefMeleeProfiles(t);
  combat.step = 1; combat.atkDice = []; combat.defDice = []; combat.defRolled = false; combat.defMeleeDice = [];
  applyActivePloysAndEquipToCombat();
  renderCombat();
}

function toggleCombatOpt(key) {
  combat[key] = !combat[key];
  applyActivePloysAndEquipToCombat();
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
  if ((wr.rending || (combat && combat.extraRending)) && crits >= 1 && firstHit) {
    firstHit.res = 'crit';
    firstHit.autoKeywordPromoted = 'rending';
  } else if ((wr.severe || (combat && combat.extraSevere)) && crits === 0 && firstHit) {
    firstHit.res = 'crit';
    firstHit.autoKeywordPromoted = 'severe';
  }
  // Punishing: 치명타 1개 이상 시 실패 주사위 1개를 일반 성공(HIT)으로 자동 전환
  if ((wr.punishing || (combat && (combat.markOfJustice || combat.extraPunishing))) && crits >= 1 && firstMiss) {
    firstMiss.res = 'hit';
    firstMiss.autoKeywordPromoted = 'punishing';
  }
}

function applyObscuredModifier() {
  const effObscured = combat.mode === 'ranged' && !combat.ignoreObscured && (combat.obscured || combat.inSmoke || combat.midnightClad || combat.ployObscured);
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const atkInj = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
  let effHit = parseHitVal(prof.hit) + (atkInj ? 1 : 0) + (combat.atkHitMod || 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  const exNoPen = false;
  if (combat.mode === 'ranged' && combat.ruthlessShoot && !exNoPen) effHit += 1;
  effHit = Math.max(2, Math.min(6, effHit));
  const psykerLethal = (wr.antiPsyker && combat.antiPsykerTarget) ? 5 : 6;
  const effLethal = Math.min(wr.lethal, combat.extraLethal || 6, combat.ployLethal || 6, psykerLethal);

  combat.atkDice.forEach(d => {
    if (!d.used) d.discarded = false;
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
  if (combat.tiltingBlockSub6Crits) {
    combat.atkDice.forEach(d => {
      if (!d.discarded && d.res === 'crit' && d.val < 6) {
        d.res = 'hit';
        d.autoKeywordPromoted = '';
      }
    });
  }
  if ((combat.downgradeCritCount || 0) > 0) {
    let remDown = combat.downgradeCritCount;
    combat.atkDice.forEach(d => {
      if (remDown > 0 && !d.discarded && d.res === 'crit') {
        d.res = 'hit';
        remDown -= 1;
      }
    });
  }
}

function rollCombatAttack() {
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  const offBoardAtkChk = getOffBoardTargetSummary(combat.defTeam);
  if (target && !isOnBoardTargetable(target, combat.defTeam)) {
    toastWarn('선택된 대상이 전장 밖(공중 대기·지하·탈출) 상태여서 공격할 수 없습니다.');
    renderCombat();
    return;
  }
  if (!target && offBoardAtkChk.totalHidden > 0) {
    toastWarn(`지상에 배치된 공격 가능 대상이 없습니다 (${offBoardAtkChk.text}).`);
    return;
  }
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);

  // 후차감 확정: 실제로 공격 주사위를 굴리는 순간 AP · Limited · Guard · Heavy 상태 차감!
  if (!combat.apCommitted && attacker) {
    ensureOpStatusFields(attacker);
    const lim = getWeaponRemUses(attacker, prof);
    if (lim && lim.rem <= 0) {
      toastWarn(`'${prof.name}'은(는) 사용 횟수를 모두 소진했습니다!`);
      return;
    }
    pushUndo(`${attacker.name} ${combat.mode === 'ranged' ? '사격' : '근접'}`);
    if (lim) {
      attacker.limitedUsed[prof.name] = (attacker.limitedUsed[prof.name] || 0) + 1;
    }
    if (prof && prof._equipId && (prof._equipId === 'sp_e1' || prof._equipId === 'pm_e3' || prof._equipId === 'u_explosive')) {
      consumeTeamEquipOne(combat.atkTeam, prof._equipId, `${attacker.name} [${prof.name}] 사격 사용`);
    }
    if (combat.fromControl) {
      const rem = getRemAp(attacker);
      let spentCost = 0;
      if (combat.usedGuard) {
        attacker.statusTags.guard = false;
        attacker.counteracted = true; // KT24 공식 업데이트: 엄호 인터럽트 수행 요원은 같은 TP 대응 불가
        addBattleLog(`[${attacker.name}] 엄호 인터럽트 공격 발동 (이번 TP 대응 불가)`);
        toast('엄호 인터럽트 공격 발동! (엄호 해제 · 이번 TP 대응 불가)');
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

  combat.firstMeleeHitReduced = false;
  combat.tiltingShieldApplied = false;
  combat.atkFirstMeleeStruck = false;
  combat.ciDivineFlipped = false;
  combat.ksCadiaFlipped = false;
  combat.ployDefFreeRerollUsed = false;
  combat.aodPuritySealUsedThisCombat = false;
  combat.dkRosaryUsedThisCombat = false;
  combat.dwSanctifiedSealUsedThisCombat = false;
  combat.ksRelicUsedThisCombat = false;
  combat.legChaosTalismanUsedThisCombat = false;
  combat.transhumanPromotedThisCombat = false;
  combat.aodIndomitusUsedThisCombat = false;
  combat.legFickleUsedThisCombat = false;
  combat.pmCurseRotUsedThisCombat = false;
  applyActivePloysAndEquipToCombat();
  const atkInj = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
  let effHit = parseHitVal(prof.hit) + (atkInj ? 1 : 0) + (combat.atkHitMod || 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  const exNoPen = false;
  if (combat.mode === 'ranged' && combat.ruthlessShoot && !exNoPen) effHit += 1;
  effHit = Math.max(2, Math.min(6, effHit));

  const accInfo = getTotalAccurateInfo(target, prof, wr);
  const effAtkCount = Math.max(1, prof.atk + (combat.atkDiceMod || 0));
  const rollCount = Math.max(0, effAtkCount - accInfo.total);

  combat.atkDice = [];
  for (let a = 0; a < accInfo.total; a++) {
    combat.atkDice.push({ val:6, res:'hit', rerolled:false, used:false, auto:true, discarded:false });
  }
  const rollLethal = Math.min(wr.lethal, combat.ployLethal || 6, (wr.antiPsyker && combat.antiPsykerTarget) ? 5 : 6);
  for (let i = 0; i < rollCount; i++) {
    const v = rollD6();
    combat.atkDice.push({ val:v, res:classifyDie(v, effHit, rollLethal), rerolled:false, used:false, auto:false, discarded:false });
  }
  combat.showChecklist = false;
  combat.balancedUsed = false; combat.ceaselessUsed = false; combat.relentlessUsed = false;
  combat.defRolled = false; combat.defDice = []; combat.defMeleeDice = [];
  combat.meleeAtkDmg = combat.meleePreRollBonusDmg || 0; combat.meleeDefDmg = 0; combat.meleeAtkNormHits = 0; combat.meleeAtkCritHits = 0;
  combat.meleeDmgBonus = 0; combat.meleeLog = []; combat.meleeHistory = []; combat.meleeEndedByKo = false; combat.meleeSelectedDieIdx = null; combat.meleeTurn = 'atk'; combat.meleeFirstTurn = 'atk';
  combat.shockApplied = false;
  combat.defBalancedUsed = false; combat.defCeaselessUsed = false; combat.defRelentlessUsed = false; combat.defShockApplied = false;
  combat.defSvBonus = 0; combat.defCritNeed = 6; combat.extraCoverSaves = 0;
  combat.pierceReduction = 0; combat.extraPiercing = 0; combat.extraDevastating = 0; combat.defFreeReroll = 0;
  combat.extraLethal = 6; combat.ignoreSaturate = false;

  applyObscuredModifier();
  if (combat.mode === 'ranged') combat.rangedPopupOpen = true;
  else if (combat.mode === 'melee') combat.meleePopupOpen = true;
  renderCombat();

  const afterAtkConfirm = () => {
    if (!combat) return;
    if (combat.mode === 'ranged') {
      applyObscuredModifier();
      combat.rangedPopupOpen = true;
    } else if (combat.mode === 'melee') {
      applyObscuredModifier();
      combat.meleePopupOpen = true;
    }
    renderCombat();
  };

  const atkItems = collectMatchingAbilities(combat.atkTeam, attacker, 'attack', combat.mode, { target });
  if (atkItems.length) {
    openAbilityConfirmQueue(atkItems, { team: state.teams[combat.atkTeam], teamKey: combat.atkTeam, op: attacker, target }, afterAtkConfirm);
  }
}

function onCombatAttackDieTap(idx) {
  if (!combat || !combat.atkDice[idx]) return;
  const d = combat.atkDice[idx];
  if (d.auto) { toast('자동 보전(✓) 주사위는 재굴림 대상이 아닙니다.'); return; }
  if (d.used) { toastWarn('이미 해결에 사용된 주사위는 재굴림할 수 없습니다.'); return; }
  if (d.rerolled) { toastWarn('공식 규칙: 이미 재굴림한 주사위는 다시 굴릴 수 없습니다.'); return; }
  if (combat.blockRerollOnes && d.val === 1) {
    toastWarn('플레이드 스킨 효과로 주사위 눈 1은 재굴림할 수 없습니다.');
    return;
  }
  const prof = combat.profiles[combat.selProfIdx] || combat.profiles[0] || { wr: '' };
  const wr = parseWeaponRules(prof.wr);
  const atkTeam = state.teams[combat.atkTeam];
  const canBal = !!((wr.balanced || combat.extraBalanced) && !combat.balancedUsed);
  const canCp = !!(atkTeam && atkTeam.cp > 0);
  const opts = [];
  if (canBal) {
    opts.push({
      label: `↻ 균형 무료 재굴림 (이 주사위 [${d.val}] 1개 · 0 CP)`,
      cls: 'btn-emerald',
      onClick: () => {
        if (!combat || !combat.atkDice[idx] || combat.atkDice[idx].rerolled || combat.balancedUsed) return;
        combat.balancedUsed = true;
        rerollAttackDie(idx);
        toast('↻ 균형 무료 재굴림 (지정 주사위 1개) 적용');
      }
    });
  }
  if (canCp) {
    opts.push({
      label: `↻ 지휘 재굴림 (-1 CP · 이 주사위 [${d.val}] · 보유 ${atkTeam.cp} CP)`,
      cls: 'btn-orange',
      onClick: () => {
        if (!combat || !combat.atkDice[idx] || combat.atkDice[idx].rerolled || !atkTeam || atkTeam.cp <= 0) return;
        atkTeam.cp -= 1;
        saveState();
        renderTracker();
        rerollAttackDie(idx);
        toast('↻ 지휘 재굴림 (-1 CP · 지정 주사위) 적용');
      }
    });
  }
  if (!opts.length) {
    toastWarn('사용 가능한 재굴림(균형 · 보유 CP 1+)이 없습니다. 오클릭 무료 재굴림이 차단되었습니다.');
    return;
  }
  opts.push({ label: '취소 (재굴림 안 함)', cls: '', onClick: () => {} });
  const resLbl = d.res === 'crit' ? '결정' : (d.res === 'hit' ? '성공' : '실패');
  openChoiceModal(
    `공격 주사위 [${d.val} · ${resLbl}] 지정 재굴림`,
    '주사위를 직접 터치하셨습니다. 실수 방지를 위해 적용할 재굴림 수단을 선택해 주세요. (1개 주사위는 최대 1회만 재굴림 가능)',
    opts
  );
}

function rerollAttackDie(idx, silentRender = false) {
  if (!combat || !combat.atkDice[idx] || combat.atkDice[idx].auto) return;
  if (combat.atkDice[idx].rerolled) {
    if (!silentRender) toastWarn('공식 규칙: 이미 재굴림한 주사위는 다시 굴릴 수 없습니다.');
    return;
  }
  if (combat.blockRerollOnes && combat.atkDice[idx] && combat.atkDice[idx].val === 1) {
    if (!silentRender) toastWarn('플레이드 스킨 효과로 주사위 눈 1은 재굴림할 수 없습니다.');
    return;
  }
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const atkInj = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
  let effHit = parseHitVal(prof.hit) + (atkInj ? 1 : 0) + (combat.atkHitMod || 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  const exNoPen = false;
  if (combat.mode === 'ranged' && combat.ruthlessShoot && !exNoPen) effHit += 1;
  effHit = Math.max(2, Math.min(6, effHit));
  const psykerLethal = (wr.antiPsyker && combat.antiPsykerTarget) ? 5 : 6;
  const effLethal = Math.min(wr.lethal, combat.extraLethal || 6, combat.ployLethal || 6, psykerLethal);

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
  const idx = combat.atkDice.findIndex(d => !d.auto && !d.rerolled && d.res === 'miss' && !(combat.blockRerollOnes && d.val === 1));
  if (idx < 0) {
    toastWarn(combat.blockRerollOnes ? '재굴림 가능한 실패 주사위가 없습니다 (눈 1 재굴림 차단 적용 중).' : '재굴림할 실패 주사위가 없습니다.');
    return;
  }
  combat.balancedUsed = true;
  rerollAttackDie(idx);
  toast('↻ 균형 무료 재굴림 (1개) 적용');
}

function rerollCeaseless() {
  if (!combat || combat.ceaselessUsed) return;
  const missed = combat.atkDice.map((d, i) => ({ d, i })).filter(x => !x.d.auto && !x.d.rerolled && x.d.res === 'miss' && !(combat.blockRerollOnes && x.d.val === 1));
  if (!missed.length) {
    toastWarn(combat.blockRerollOnes ? '재굴림 가능한 실패 주사위가 없습니다 (눈 1 재굴림 차단 적용 중).' : '재굴림할 실패 주사위가 없습니다.');
    return;
  }
  const counts = {};
  missed.forEach(x => { counts[x.d.val] = (counts[x.d.val] || 0) + 1; });
  let pickVal = counts[1] ? 1 : parseInt(Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a - b)[0], 10);
  let cnt = 0;
  missed.forEach(x => { if (x.d.val === pickVal) { rerollAttackDie(x.i, true); cnt++; } });
  combat.ceaselessUsed = true;
  applyObscuredModifier();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast(`↻ 집요 발동: 눈 '${pickVal}' 주사위 ${cnt}개 일괄 재굴림`);
}

function rerollRelentless() {
  if (!combat || combat.relentlessUsed) return;
  let cnt = 0;
  combat.atkDice.forEach((d, i) => {
    if (!d.auto && !d.rerolled && d.res === 'miss' && !(combat.blockRerollOnes && d.val === 1)) {
      rerollAttackDie(i, true);
      cnt++;
    }
  });
  if (!cnt) {
    toastWarn(combat.blockRerollOnes ? '재굴림 가능한 실패 주사위가 없습니다 (눈 1 재굴림 차단 적용 중).' : '재굴림할 실패 주사위가 없습니다.');
    return;
  }
  combat.relentlessUsed = true;
  applyObscuredModifier();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
  toast(`↻ 혹독 발동: 실패 주사위 ${cnt}개 전부 재굴림`);
}

function cpRerollAttack() {
  const team = state.teams[combat.atkTeam];
  if (team.cp <= 0) { toastWarn('CP가 부족합니다.'); return; }
  const idx = combat.atkDice.findIndex(d => !d.auto && !d.rerolled && !d.used && d.res === 'miss' && !(combat.blockRerollOnes && d.val === 1));
  if (idx < 0) {
    const hasAlreadyRerolledMiss = combat.atkDice.some(d => !d.auto && d.rerolled && !d.used && d.res === 'miss');
    toastWarn(hasAlreadyRerolledMiss
      ? '남은 실패 주사위는 이미 재굴림되어 다시 굴릴 수 없습니다.'
      : (combat.blockRerollOnes ? '재굴림 가능한 실패 주사위가 없습니다 (눈 1 재굴림 차단 적용 중).' : '재굴림할 실패 주사위가 없습니다.'));
    return;
  }
  team.cp -= 1; saveState(); renderTracker(); rerollAttackDie(idx);
  toast('지휘 재굴림(-1 CP) 적용');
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
  let basePierce = wr.piercing + (combat.extraPiercing || 0);
  let effPierceCritsVal = Math.max(wr.piercingCrits ? (wr.piercingCritsVal || 1) : 0, combat.ployPiercingCrits || 0);
  if (combat.inSmoke) {
    if (basePierce >= 2) basePierce = Math.max(1, basePierce - 1);
    if (effPierceCritsVal >= 2) effPierceCritsVal = Math.max(1, effPierceCritsVal - 1);
  }
  if (combat.ployPierce1ToCrits && basePierce === 1) {
    basePierce = 0;
    effPierceCritsVal = Math.max(effPierceCritsVal, 1);
  }
  const rawPierce = basePierce + (effPierceCritsVal > 0 && atkCrits > 0 ? effPierceCritsVal : 0);
  const pierceTotal = Math.max(0, rawPierce - ((combat.pierceReduction || 0) + (combat.ployPierceReduction || 0)));
  const saturateActive = (wr.saturate || combat.extraSaturate) && !(combat.ignoreSaturate || combat.ployIgnoreSaturate);
  const vFx = getVantageEffects(target, wr);

  // KT24 공식 순서: 1) Piercing으로 방어 주사위 풀 먼저 차감 → 2) 남은 풀에서 엄폐(Cover) 자동 확보
  const poolAfterPierce = Math.max(0, 3 - pierceTotal);
  const totExtraCover = (combat.extraCoverSaves || 0) + (combat.ployCoverSaves || 0);
  let rawCoverNorm = 0;
  let rawCoverCrit = 0;
  if (combat.cover && !saturateActive) {
    if (vFx.enhancedCover) {
      if (combat.vantageCoverChoice === '1crit') {
        rawCoverCrit = 1;
        rawCoverNorm = totExtraCover;
      } else {
        rawCoverNorm = 2 + totExtraCover;
      }
    } else {
      rawCoverNorm = 1 + totExtraCover;
    }
  } else if (totExtraCover > 0 && !saturateActive && (combat.ployCoverSaves || 0) > 0) {
    rawCoverNorm = combat.ployCoverSaves || 0;
  }
  const autoDefAdd = (combat.ployAutoDefSaves || 0);
  const coverAutoCrit = Math.min(rawCoverCrit, poolAfterPierce);
  const coverAutoNorm = Math.min(rawCoverNorm + autoDefAdd, Math.max(0, poolAfterPierce - coverAutoCrit));
  const coverAuto = coverAutoCrit + coverAutoNorm;
  const defCount = Math.max(0, poolAfterPierce - coverAuto);
  const takeCoverBonus = (coverAuto > 0 ? (combat.ployDefSvBonus || 0) : 0);
  const effSv = Math.max(2, parseHitVal(typeof getEffectiveSv === 'function' ? getEffectiveSv(target) : target.sv) - (combat.defSvBonus || 0) - takeCoverBonus);
  const critNeed = Math.min(combat.defCritNeed || 6, combat.ployDefCritNeed || 6);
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
  if ((combat.promoteDefSaveToCrit || 0) > 0) {
    let remProm = combat.promoteDefSaveToCrit;
    combat.defDice.forEach(d => {
      if (remProm > 0 && d.res === 'hit') {
        d.res = 'crit';
        d.rerolled = true;
        remProm -= 1;
      }
    });
  }
  if (isNpo) {
    const coverTxt = combat.cover ? '엄폐 자동 방호 적용' : '엄폐 없음(개활지)';
    combat.npoDefNote = `<b>NPO 방어 자동/수동 구분:</b><br>• <b>앱 자동:</b> 방어 주사위 ${defCount}D6 굴림(SV ${effSv}+) 및 상쇄·관통 피해 계산 완료<br>• <b>테이블 수동 확인:</b> ${coverTxt} · 차폐(${combat.obscured ? 'ON' : 'OFF'}) 조건 확인`;
  } else {
    combat.npoDefNote = '';
  }
  calcShootingDamage();
  renderCombat();
  if (isNpo) toast('NPO 자동 방어 완료 (자동/수동 내역 표시됨)');
}

function onCombatDefenseDieTap(idx) {
  if (!combat || !combat.defDice[idx]) return;
  const d = combat.defDice[idx];
  if (d.rerolled) {
    toastWarn('공식 규칙: 이미 재굴림한 방어 주사위는 다시 굴릴 수 없습니다.');
    return;
  }
  const isNpoDef = (combat.defTeam === 'enemy' && state.npoMode);
  const defTeam = state.teams[combat.defTeam];
  const freeRem = (combat.defFreeReroll || 0) + (combat.ployDefFreeReroll || 0);
  const canCp = !isNpoDef && !!(defTeam && defTeam.cp > 0);
  const opts = [];
  if (freeRem > 0) {
    opts.push({
      label: `↻ 무료 방어 재굴림 (0 CP · 이 주사위 [${d.val}] · 남음 ${freeRem}회)`,
      cls: 'btn-emerald',
      onClick: () => {
        if (!combat || !combat.defDice[idx] || combat.defDice[idx].rerolled) return;
        if ((combat.defFreeReroll || 0) > 0) {
          combat.defFreeReroll -= 1;
        } else if ((combat.ployDefFreeReroll || 0) > 0) {
          combat.ployDefFreeRerollUsed = true;
          combat.ployDefFreeReroll = Math.max(0, combat.ployDefFreeReroll - 1);
        } else {
          return;
        }
        rerollDefenseDie(idx, true);
        toast(`무료 방어 재굴림 (0 CP) 적용 (남음 ${(combat.defFreeReroll || 0) + (combat.ployDefFreeReroll || 0)}회)`);
      }
    });
  }
  if (canCp) {
    opts.push({
      label: `↻ 방어자 지휘 재굴림 (-1 CP · 이 주사위 [${d.val}] · 보유 ${defTeam.cp} CP)`,
      cls: 'btn-orange',
      onClick: () => {
        if (!combat || !combat.defDice[idx] || combat.defDice[idx].rerolled || !defTeam || defTeam.cp <= 0) return;
        defTeam.cp -= 1;
        saveState();
        renderTracker();
        rerollDefenseDie(idx, true);
        toast('방어자 지휘 재굴림 (-1 CP · 지정 주사위) 적용!');
      }
    });
  }
  if (!opts.length) {
    toastWarn(isNpoDef
      ? 'NPO 방어 주사위는 수동 재굴림할 수 없습니다.'
      : '사용 가능한 방어 재굴림(무료 재굴림 · 보유 CP 1+)이 없습니다.');
    return;
  }
  opts.push({ label: '취소 (재굴림 안 함)', cls: '', onClick: () => {} });
  const resLbl = d.res === 'crit' ? '결정' : (d.res === 'hit' ? '방호' : '실패');
  openChoiceModal(
    `방어 주사위 [${d.val} · ${resLbl}] 지정 재굴림`,
    '주사위를 직접 터치하셨습니다. 실수 방지를 위해 적용할 재굴림 수단을 선택해 주세요. (1개 주사위는 최대 1회만 재굴림 가능)',
    opts
  );
}

function rerollDefenseDie(idx, fromFreeBtn = false) {
  if (!combat || !combat.defDice[idx]) return;
  if (combat.defDice[idx].rerolled) {
    toastWarn('공식 규칙: 이미 재굴림한 방어 주사위는 다시 굴릴 수 없습니다.');
    return;
  }
  const target = getOp(combat.targetId, combat.defTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const { effSv, critNeed } = getShootingDefenseStats(target, prof, wr);
  const v = rollD6();
  combat.defDice[idx] = { val:v, res:classifyDie(v, effSv, critNeed), rerolled:true };
  if (!fromFreeBtn) {
    if ((combat.defFreeReroll || 0) > 0) {
      combat.defFreeReroll -= 1;
      toast(`무료 방어 재굴림 사용 (남음 ${(combat.defFreeReroll || 0) + (combat.ployDefFreeReroll || 0)}회)`);
    } else if ((combat.ployDefFreeReroll || 0) > 0) {
      combat.ployDefFreeRerollUsed = true;
      combat.ployDefFreeReroll = Math.max(0, combat.ployDefFreeReroll - 1);
      toast('전략 플로이 무료 방어 재굴림 사용 (0 CP)');
    }
  }
  calcShootingDamage();
  renderCombat();
}

function freeRerollDefense() {
  const totalFree = (combat && ((combat.defFreeReroll || 0) + (combat.ployDefFreeReroll || 0))) || 0;
  if (!combat || totalFree <= 0) { toastWarn('남은 무료 방어 재굴림이 없습니다.'); return; }
  const idx = combat.defDice.findIndex(d => !d.rerolled && d.res === 'miss');
  if (idx < 0) {
    const hasAlreadyRerolledMiss = combat.defDice.some(d => d.rerolled && d.res === 'miss');
    toastWarn(hasAlreadyRerolledMiss ? '남은 방어 실패 주사위는 이미 재굴림되어 다시 굴릴 수 없습니다.' : '재굴림할 방어 실패 주사위가 없습니다.');
    return;
  }
  if ((combat.defFreeReroll || 0) > 0) {
    combat.defFreeReroll -= 1;
  } else if ((combat.ployDefFreeReroll || 0) > 0) {
    combat.ployDefFreeRerollUsed = true;
    combat.ployDefFreeReroll = Math.max(0, combat.ployDefFreeReroll - 1);
  }
  rerollDefenseDie(idx, true);
  toast(`무료 방어 재굴림 (0 CP) 적용 (남음 ${(combat.defFreeReroll || 0) + (combat.ployDefFreeReroll || 0)}회)`);
}

function cpRerollDefense() {
  const team = state.teams[combat.defTeam];
  if (team.cp <= 0) { toastWarn('방어자 CP가 부족합니다.'); return; }
  const idx = combat.defDice.findIndex(d => !d.rerolled && d.res === 'miss');
  if (idx < 0) {
    const hasAlreadyRerolledMiss = combat.defDice.some(d => d.rerolled && d.res === 'miss');
    toastWarn(hasAlreadyRerolledMiss ? '남은 방어 실패 주사위는 이미 재굴림되어 다시 굴릴 수 없습니다.' : '재굴림할 방어 실패 주사위가 없습니다.');
    return;
  }
  team.cp -= 1; saveState(); renderTracker(); rerollDefenseDie(idx, true);
  toast('방어자 지휘 재굴림(-1 CP) 적용!');
}

function calcShootingDamage() {
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  if (combat.psychicRangedImmune) {
    combat.finalDamage = 0;
    combat.finalDmgInfo = { normalHits: 0, critHits: 0, normDmgVal: 0, critDmgVal: 0, devDamage: 0, ployFnp: 0, isMelee: false };
    combat.cancelLines = ['마녀 사냥꾼의 무기: 사이킥(PSYCHIC) 원거리 공격 피해 완전 면역 (0 DMG)'];
    return;
  }
  const rawDmg = parseDmg(prof.dmg);
  const toxicAdd = combat.toxicBonus ? 1 : 0;
  const antiPsykerCritAdd = (wr.antiPsyker && combat.antiPsykerTarget) ? 1 : 0;
  let effNorm = rawDmg.norm + toxicAdd + (combat.rangedNormDmgBonus || 0);
  let effCrit = rawDmg.crit + toxicAdd + antiPsykerCritAdd + (combat.rangedCritDmgBonus || 0);
  if (combat.defDmg4Minus1) {
    if (effNorm >= 4) effNorm -= 1;
    if (effCrit >= 4) effCrit -= 1;
  }
  const dmg = { norm: effNorm, crit: effCrit };
  const defStats = target ? getShootingDefenseStats(target, prof, wr) : { coverAutoNorm: 0, coverAutoCrit: 0 };

  const activeAtk = combat.atkDice.filter(d => !d.discarded);
  let aCrit = activeAtk.filter(d => d.res === 'crit').length;
  let aHit = activeAtk.filter(d => d.res === 'hit').length;
  let dCrit = combat.defDice.filter(d => d.res === 'crit').length + (defStats.coverAutoCrit || 0);
  let dHit = combat.defDice.filter(d => d.res === 'hit').length + (defStats.coverAutoNorm || 0);

  const effDev = wr.devastating + (combat.extraDevastating || 0) + (combat.ployDevastating || 0);
  const devDamage = effDev > 0 ? aCrit * effDev : 0;

  const cancelParts = [];
  const cBlock = Math.min(aCrit, dCrit);
  aCrit -= cBlock; dCrit -= cBlock;
  if (cBlock > 0) cancelParts.push(`치명방어 ${cBlock} ⇄ 결정적 성공 ${cBlock}`);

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
  if (critBlockedByTwo > 0) cancelParts.push(`일반방어 ${critBlockedByTwo * 2} ⇄ 결정적 성공 ${critBlockedByTwo} (2:1)`);

  const lines = [];
  if (cancelParts.length) lines.push(`상쇄: ${cancelParts.join(' · ')}`);
  const hitParts = [];
  if (devDamage > 0) hitParts.push(`모탈 ${devDamage}`);
  if (aCrit > 0) hitParts.push(`치명 ${aCrit}개(${aCrit * dmg.crit})`);
  if (aHit > 0) hitParts.push(`일반 ${aHit}개(${aHit * dmg.norm})`);
  lines.push(hitParts.length ? `관통: ${hitParts.join(' + ')}` : '모든 공격을 완전히 방어함 (0 피해)');

  combat.cancelLines = lines;
  const rawFinal = devDamage + (aCrit * dmg.crit) + (aHit * dmg.norm);
  const defRed = (combat.defDmgReduction || 0);
  combat.finalDamage = rawFinal > 0 ? Math.max(1, rawFinal - defRed) : 0;
  combat.finalDmgInfo = { normalHits: aHit, critHits: aCrit, normDmgVal: dmg.norm, critDmgVal: dmg.crit, devDamage, ployFnp: combat.ployFnp || 0, legSickeningResil: !!combat.legSickeningResil, pmSickeningResil: !!combat.pmSickeningResil };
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
  document.getElementById('tr-title').textContent = `과열 (과열) 자해 판정 · ${atkOp.name}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">
      <b>${esc(profName)}</b>의 <b>과열(과열)</b> 규칙 발동!<br>
      주사위 <b>1D6</b>을 굴려 무기의 기본 명중 수치(<b>${hitNeed}+</b> · 부상 등 보정 미적용)보다 <b>낮으면</b> 무기 과열로 <b>주사위 눈 × 2 피해</b>의 자해 피해를 입습니다.
    </div>
    <div id="hot-dice-area"></div>
    <div id="hot-btn-area" class="grid-2">
      <button class="btn" onclick="closeTriggerModal()">패스</button>
      <button class="btn btn-red" onclick="rollHotOverheat('${atkTeam}','${atkId}',${hitNeed})">과열 1D6 굴리기</button>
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
      ${overheated ? `과열 폭발! (${d} < ${hitNeed}) 공격자 본인에게 ${selfDmg} DMG!` : `냉각 정상! (${d} ≥ ${hitNeed}) 과열 피해 없음`}
    </div>`;
  document.getElementById('hot-btn-area').innerHTML = overheated
    ? `<button class="btn btn-red w-full" style="grid-column:span 2;" onclick="applyHotSelfDamage('${atkTeam}','${atkId}',${selfDmg})">자해 ${selfDmg} 피해 적용</button>`
    : `<button class="btn btn-emerald w-full" style="grid-column:span 2;" onclick="closeTriggerModal()">확인</button>`;
}

function prepareNextAoeTarget(savedCombat, nextTargetId) {
  combat = savedCombat;
  combat.targetId = nextTargetId;
  combat.aoeShotCount = (combat.aoeShotCount || 0) + 1;
  const t = getOp(nextTargetId, combat.defTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof && prof.wr);
  if (wr.blast > 0 && combat.aoePrimaryBlastState) {
    // 공식 코어 규칙 FAQ: Blast 2차 대상은 주요 대상의 엄폐(Cover) 및 차폐(Obscured) 판정을 그대로 유지
    combat.cover = !!combat.aoePrimaryBlastState.cover;
    combat.coverType = combat.aoePrimaryBlastState.coverType || 'light';
    combat.obscured = !!combat.aoePrimaryBlastState.obscured;
  } else if (t && t.statusTags) {
    combat.cover = !!t.statusTags.cover;
  }
  combat.toxicBonus = !!(wr.toxic && t && t.statusTags && t.statusTags.poisoned);
  combat.antiPsykerTarget = !!(wr.antiPsyker && isPsykerOp(t));
  combat.markOfJustice = !!(state.teams[combat.atkTeam].factionId === 'exaction_squad' && t && t.statusTags && t.statusTags.marked);
  combat.step = 1;
  combat.atkDice = [];
  combat.defDice = [];
  combat.defRolled = false;
  combat.finalDamage = 0;
  combat.finalDmgInfo = null;
  applyActivePloysAndEquipToCombat();
  document.getElementById('modal-combat').classList.remove('hidden');
  renderCombat();
  if (wr.blast > 0 && combat.aoePrimaryBlastState) {
    toast(`폭발 2차 대상(${t ? t.name : '다음 모델'}): 주요 대상 엄폐(${combat.cover ? 'ON' : 'OFF'})·차폐(${combat.obscured ? 'ON' : 'OFF'}) 유지`);
  } else {
    toast(`광역 연속 사격 (${combat.aoeShotCount + 1}번째 대상: ${t ? t.name : '다음 모델'})`);
  }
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

  // KT24 공식 코어 룰: 과열(Hot) 판정은 부상 등 보정이 없는 무기의 기본 명중 수치(Hit stat) 기준
  const effHit = parseHitVal(prof && prof.hit);

  if (!combat.aoeHitTargetIds.includes(targetId)) combat.aoeHitTargetIds.push(targetId);
  if (wr.blast > 0 && !combat.aoePrimaryBlastState) {
    combat.aoePrimaryBlastState = {
      cover: !!combat.cover,
      coverType: combat.coverType || 'light',
      obscured: !!combat.obscured,
      primaryName: tgt ? tgt.name : '주요 대상'
    };
  }
  const canSalvoNext = !!((wr.salvo || combat.exSpecialShellMode === 'torrent') && (combat.aoeShotCount || 0) < 1);
  const savedAoeCombat = (wr.isAoe || canSalvoNext) ? clone(combat) : null;
  const applyPlagueRoundsPoison = !!combat.pmPlagueRoundsPoison;
  const splashDmg = (wr.devastatingSplash > 0 && atkCrits > 0) ? (atkCrits * wr.devastating) : 0;
  const splashRad = wr.devastatingSplash || 0;
  if (wr.detonate && state.board && Array.isArray(state.board.markers)) {
    const mine = state.board.markers.find(m => m.active && String(m.label || '').includes('지뢰'));
    if (mine) { mine.active = false; saveState(); toast(`원격 지뢰 [${mine.label}] 기폭 완료 (마커 자동 소진)`); }
  }

  addBattleLog(`[${atkOp?atkOp.name:'공격자'}] ${prof?prof.name:'사격'} → ${tgt?tgt.name:'대상'} (${dmg} DMG)`);
  closeCombatModal();

  if (tgt) {
    ensureOpStatusFields(tgt);
    if (wr.stun && atkCrits > 0) {
      tgt.statusTags.stunned = true;
      tgt.remAp = Math.min(getMaxAp(tgt), getRemAp(tgt));
      saveState();
      toast(`혼미 자동 적용! ${tgt.name} 다음 운용 끝까지 APL -1`);
    }
    if ((wr.poison || applyPlagueRoundsPoison) && dmg > 0) {
      tgt.statusTags.poisoned = true;
      saveState();
    }
    if (wr.siphonLife && dmg > 0 && dmgInfo) {
      const healEst = (dmgInfo.normalHits || 0) + Array.from({length: dmgInfo.critHits || 0}).reduce((s) => s + rollD3(), 0);
      if (healEst > 0) toast(`생명력 흡수* 발동! 6" 이내 아군 리저너리 +${healEst}W 회복 가능 (턴당 1회)`);
    }
  }

  const afterSplashStep = () => {
    // Blast / Torrent / Salvo* 연속 타겟 사격 제안
    if (savedAoeCombat) {
      const remEnemies = state.teams[defTeam].operatives.filter(
        o => isOnBoardTargetable(o, defTeam) && !savedAoeCombat.aoeHitTargetIds.includes(o.id)
      );
      if (remEnemies.length > 0) {
        const rangeLabel = wr.blast > 0 ? `폭발 ${wr.blast}"` : (wr.torrent >= 0 ? `격류 ${wr.torrent}"` : '연사*');
        const descMsg = wr.salvo && !wr.isAoe
          ? '연사*(연사) 규칙: 2번째 다른 유효 대상이 있다면 추가 AP 소모 없이 1회 더 사격할 수 있습니다.'
          : (wr.torrent >= 0 && !(wr.blast > 0)
              ? `주요 대상으로부터 격류 범위(${wr.torrent}") 이내의 다른 유효 대상을 추가 AP 없이 연달아 사격합니다. [2025 에라타] 아군 대원의 장악 범위(1") 안에 있는 적은 격류 2차 대상으로 선택할 수 없습니다.`
              : `주요 대상으로부터 범위(${wr.blast || wr.torrent}") 이내 및 시야에 들어오는 다른 모델이 있다면 추가 AP 소모 없이 연달아 사격합니다. (공식 코어 규칙 FAQ: 폭발 2차 대상은 주요 대상의 엄폐·차폐 판정을 그대로 적용받습니다.)`);
        const choices = remEnemies.slice(0, 4).map(en => ({
          label: `추가 사격: ${en.name} (${en.currentWounds}/${en.maxWounds}W)`,
          cls: 'btn-orange',
          onClick: () => prepareNextAoeTarget(savedAoeCombat, en.id)
        }));
        choices.push({
          label: `연속 사격 종료${wr.hot ? ' (→ 과열 과열 체크)' : ''}`,
          cls: 'btn-emerald',
          onClick: () => finishCombatSequence(atkTeam, atkId, prof, effHit, wr, returnInfo)
        });
        openChoiceModal(`${rangeLabel} 연속 대상 사격`, descMsg, choices);
        return;
      }
    }
    finishCombatSequence(atkTeam, atkId, prof, effHit, wr, returnInfo);
  };

  const afterTargetApplied = () => {
    if (splashDmg > 0) {
      const others = state.teams[defTeam].operatives.filter(o => o.id !== targetId && isOnBoardTargetable(o, defTeam));
      if (others.length > 0) {
        const sChoices = others.slice(0, 4).map(en => ({
          label: `스플래시 ${splashDmg} DMG → ${en.name} (${en.currentWounds}/${en.maxWounds}W)`,
          cls: 'btn-red',
          onClick: () => applyDamageWithTriggers(defTeam, en.id, splashDmg, 0, null, afterSplashStep)
        }));
        sChoices.push({ label: '주변 해당 모델 없음 · 계속', cls: 'btn-emerald', onClick: afterSplashStep });
        openChoiceModal(
          `${splashRad}" Devastating ${wr.devastating} 스플래시`,
          `주요 대상으로부터 ${splashRad}" 이내 시야 내 다른 모델에게 방어 무시 모탈 운드 ${splashDmg} DMG를 적용할까요?`,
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
    if (!(wr.stun && atkCrits > 0)) toast('모든 공격을 방어했습니다! (0 피해)');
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
  document.getElementById('ri-cat').textContent = '지형·시야 안내 // 2025~2026 공식 에라타';
  document.getElementById('ri-title').textContent = '고지 · 엄폐 · 점프 · 볼쿠스 핵심 규칙';
  document.getElementById('ri-body').innerHTML = `
    <div class="space-y-2" style="font-size:12px;line-height:1.5;color:#e2e8f0;">
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:var(--cyan);">고지(Vantage) · 난간 · Seek Light</div>
        <div>• <b>위→아래 사격:</b> 높이 차에 맞춰 <b>2"↑/4"↑</b> 선택. Seek Light 무기로 저밀도 엄폐 은폐 적 사격 시 고지 규칙을 쓰지 않고 <b>Seek Light만 적용</b>해 상대 강화 엄폐를 주지 않을 수 있습니다(2025).</div>
        <div>• <b>아래→위 난간 판정 (2026.10):</b> 높이 차는 <b>동일 높이</b> 유지. 단 타겟팅 라인이 난간 아래를 지나더라도 표적 1" 내 난간은 간섭 지형으로 인정되어 <b>Heavy 난간 뒤 적은 Heavy 엄폐</b>를 받습니다(엄폐 전용 · 차폐 미적용).</div>
      </div>
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:var(--orange);">엄폐 · 차폐 · 연막 · 사다리</div>
        <div>• <b>동일 지형 중복 금지 (2025):</b> 하나의 지형물에서 엄폐와 차폐를 동시에 받을 수 없습니다. (벽 엄폐 + 연막탄 차폐 등 별도 지형·효과는 중복 가능)</div>
        <div>• <b>연막탄 (2025~2026):</b> 연막 내 완전히 들어온 적 사격 시 차폐 적용 + <b>Piercing 2 / Piercing Crits 2 → 각각 1로 완화</b>.</div>
        <div>• <b>사다리 (2026.10) &amp; 이동식 바리케이드 (2026.12):</b> 사다리 등반 수직 1" 할인은 <b>액션당 1회</b>이며 장악 범위(1") 이탈 시 해제. 이동식 바리케이드는 <b>안쪽(inside)</b>에 붙어야 연결·엄폐 인정.</div>
      </div>
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:var(--emerald);">점프(2025) · 볼쿠스 지형 보정(2025~2026.12)</div>
        <div>• <b>점프(Jumping):</b> 2" 초과 고지 가장자리에서 최대 <b>4" 수평 직선</b> 이동 후 낙하·등반. 출발 난간을 먼저 넘은 뒤 넘어야 할 최고점 기준으로 점프하며, 착지 지형 <b>1" 이하 높이 차(난간 포함) 무시</b>.</div>
        <div>• <b>볼쿠스(Volkus):</b> 문 너머 백병전(Door Fight)은 상대도 킬존 바닥 위일 때만 가능 · 대형 폐허 문은 장악 범위 판정 시 시야 무시 · 요새 고지 가장자리 작은 장식물 위 베이스 배치 불가(2026.12).</div>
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
    firstMeleeHitReduced: !!combat.firstMeleeHitReduced,
    tiltingShieldApplied: !!combat.tiltingShieldApplied,
    atkFirstMeleeStruck: !!combat.atkFirstMeleeStruck,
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
  combat.firstMeleeHitReduced = !!snap.firstMeleeHitReduced;
  combat.tiltingShieldApplied = !!snap.tiltingShieldApplied;
  combat.atkFirstMeleeStruck = !!snap.atkFirstMeleeStruck;
  combat.meleeEndedByKo = !!snap.meleeEndedByKo;
  combat.meleeSelectedDieIdx = (typeof snap.meleeSelectedDieIdx === 'number') ? snap.meleeSelectedDieIdx : null;
  combat.meleeLog = snap.meleeLog;
  combat.npoLastReason = snap.npoLastReason;
  renderCombat();
  toast('직전 근접 타격/막기를 되돌렸습니다.');
}

function requestMeleeFocusTargetChange(newId) {
  if (!combat || combat.targetId === newId) return;
  if (Array.isArray(combat.atkDice) && combat.atkDice.length > 0) {
    toastWarn('공격 주사위를 굴린 뒤에는 대상을 변경할 수 없습니다.');
    return;
  }
  onCombatTargetChange(newId);
}

function onMeleeFocusDefProfChange(newIdx) {
  if (!combat || combat.mode !== 'melee') return;
  if (Array.isArray(combat.defMeleeDice) && combat.defMeleeDice.length > 0) {
    toastWarn('방어 반격 주사위를 굴린 뒤에는 방어 무기를 변경할 수 없습니다.');
    return;
  }
  combat.defProfIdx = parseInt(newIdx, 10) || 0;
  renderCombat();
}

function openMeleeFocusModal() {
  if (!combat || combat.mode !== 'melee') return;
  combat.meleePopupOpen = true;
  const mf = document.getElementById('modal-melee-focus');
  if (mf) {
    mf.style.zIndex = '75';
    mf.classList.remove('hidden');
  }
  renderMeleeFocusModal();
}

function closeMeleeFocusModal() {
  if (combat) combat.meleePopupOpen = false;
  const mf = document.getElementById('modal-melee-focus');
  if (mf) mf.classList.add('hidden');
}

function renderMeleeFocusModal() {
  if (!combat || combat.mode !== 'melee') return;
  const mf = document.getElementById('modal-melee-focus');
  if (!mf) return;

  const attacker = getOp(combat.attackerId, combat.atkTeam);
  if (!attacker) { closeMeleeFocusModal(); return; }
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  if (target && (!combat.defProfiles || !combat.defProfiles.length)) {
    loadDefMeleeProfiles(target);
  }

  const prof = combat.profiles[combat.selProfIdx] || combat.profiles[0] || { name: '근접 무기', atk: 4, hit: '3+', dmg: '3/4', wr: '-' };
  const dProf = (target && combat.defProfiles && combat.defProfiles[combat.defProfIdx])
    ? combat.defProfiles[combat.defProfIdx]
    : ((target && combat.defProfiles && combat.defProfiles[0]) || { name: '맨손 반격', atk: 3, hit: '4+', dmg: '2/3', wr: '-' });
  const wr = parseWeaponRules(prof.wr);
  const isNpoDef = (combat.defTeam === 'enemy' && state.npoMode);

  const atkInjured = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
  let effAtkHit = parseHitVal(prof.hit) + (atkInjured ? 1 : 0) + (combat.atkHitMod || 0);
  if (combat.combatSupport) effAtkHit -= 1;
  effAtkHit = Math.max(2, Math.min(6, effAtkHit));

  const accInfo = getTotalAccurateInfo(target, prof, wr);
  const effAtkCount = Math.max(1, prof.atk + (combat.atkDiceMod || 0));
  const rollAtkCount = Math.max(0, effAtkCount - accInfo.total);
  const accTagTxt = accInfo.total > 0 ? ` + 자동${accInfo.total}` : '';

  const defInjured = !!(target && target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj));
  const defHitNeed = target
    ? Math.min(6, parseHitVal(dProf.hit) + (defInjured ? 1 : 0) + (combat.fearAura ? 1 : 0) + (combat.defMeleeHitMod || 0))
    : 4;

  const hasAtkDice = Array.isArray(combat.atkDice) && combat.atkDice.length > 0;
  const hasDefDice = Array.isArray(combat.defMeleeDice) && combat.defMeleeDice.length > 0;

  const defOpsAlive = ((state.teams[combat.defTeam] && state.teams[combat.defTeam].operatives) || []).filter(o => isOnBoardTargetable(o, combat.defTeam));
  const offBoardInfo = getOffBoardTargetSummary(combat.defTeam);

  const mfTitleEl = document.getElementById('mf-title');
  if (mfTitleEl) {
    mfTitleEl.textContent = `${attacker.name} vs ${target ? target.name : '대상 미선택'} (${prof.name})`;
  }

  const mfEquipBtns = Array.isArray(combat.ployActionBtns) ? combat.ployActionBtns : [];
  const mfEquipBarHtml = mfEquipBtns.length ? `
    <div class="flex gap-1" style="flex-wrap:wrap;padding:5px 8px;border-radius:9px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.4);">
      ${mfEquipBtns.map(b => `<button type="button" class="btn btn-xs btn-ghost-emerald" style="min-height:26px;font-size:10.5px;" onclick="${b.fn}">${esc(b.label)}</button>`).join('')}
    </div>` : '';

  const mfTopStatusHtml = `
    <div class="flex items-center justify-between gap-2" style="background:rgba(15,23,42,0.75);border:1px solid var(--border);border-radius:10px;padding:6px 10px;font-size:11px;color:#cbd5e1;flex-wrap:wrap;">
      <span>지원: <b>${combat.combatSupport ? 'ON(-1)' : 'OFF'}</b> · 공포 오라: <b>${combat.fearAura ? 'ON' : 'OFF'}</b> · Shock/Brutal: <b>${combat.shockBrutal ? 'ON' : 'OFF'}</b></span>
      <button type="button" class="btn btn-xs" style="min-height:24px;padding:1px 7px;" onclick="closeMeleeFocusModal()">설정 변경</button>
    </div>`;

  // Stage 1 (공격 굴림 전) & Stage 2 (공격 굴림 완료 · 방어 반격 굴림 대기): 사격 집중 창(#modal-ranged-focus)과 동일한 조작 흐름
  if (!hasAtkDice || !hasDefDice) {
    const activeAtk = hasAtkDice ? combat.atkDice.filter(d => !d.discarded) : [];
    const atkCrits = activeAtk.filter(d => d.res === 'crit').length;
    const atkHits = activeAtk.filter(d => d.res === 'hit').length;
    const atkMisses = activeAtk.filter(d => d.res === 'miss').length;
    const mfAtkMissRollCnt = hasAtkDice ? combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss').length : 0;
    const mfAtkAbilCnt = collectMatchingAbilities(combat.atkTeam, attacker, 'attack', 'melee', { target }).length;
    const mfDefAbilCnt = target ? collectMatchingAbilities(combat.defTeam, target, 'defense', 'melee', { attacker }).length : 0;

    const mfTargetChipsHtml = defOpsAlive.length ? `
      <div style="background:rgba(15,23,42,0.68);border:1px solid var(--border);border-radius:10px;padding:6px 8px;">
        <div class="flex items-center justify-between gap-2" style="margin-bottom:4px;flex-wrap:wrap;">
          <span class="mono" style="font-size:9.5px;color:var(--muted);font-weight:800;">근접 대상 선택 (전장 ${defOpsAlive.length}명${offBoardInfo.text ? ` · ${offBoardInfo.text} 제외` : ' · 0W 숨김'})</span>
          ${hasAtkDice
            ? `<span style="font-size:9.5px;color:#67e8f9;font-weight:800;">🔒 주사위 굴림 완료 · 대상 고정</span>`
            : (defOpsAlive.length >= 4 ? `<span style="font-size:9.5px;color:var(--dim);font-weight:700;">← 좌우 스와이프 →</span>` : '')}
        </div>
        <div class="rf-target-strip">
          ${defOpsAlive.map(o => {
            const isSel = combat.targetId === o.id;
            const lockedChip = hasAtkDice && !isSel;
            const ordTxt = o.order === 'engage' ? '교전' : '은폐';
            const ordClr = o.order === 'engage' ? '#fb923c' : '#22d3ee';
            return `<button type="button" class="btn btn-xs ${isSel ? 'btn-orange' : ''}" ${lockedChip ? 'disabled' : ''} style="min-height:28px;padding:2px 8px;display:inline-flex;align-items:center;gap:4px;font-size:10.5px;border-color:${isSel?'var(--orange)':'rgba(148,163,184,0.35)'};${lockedChip?'opacity:0.38;':''}" onclick="requestMeleeFocusTargetChange('${o.id}')">
              <span style="font-weight:800;">${esc(o.name)}</span>
              <span class="mono" style="font-size:9.5px;opacity:0.9;">${o.currentWounds}/${o.maxWounds}W</span>
              <span style="font-size:9px;font-weight:900;color:${isSel?'#0f172a':ordClr};">[${ordTxt}]</span>
            </button>`;
          }).join('')}
        </div>
      </div>` : (offBoardInfo.totalHidden > 0 ? `<div style="background:rgba(245,158,11,0.1);border:1px dashed rgba(245,158,11,0.55);border-radius:10px;padding:7px 10px;text-align:center;font-size:11px;color:#fde68a;font-weight:800;">지상에 배치된 근접 가능 대상 없음 (${esc(offBoardInfo.text)})</div>` : '');

    const atkDiceBoxHtml = `
      <div class="card space-y-2" style="padding:10px;border-color:rgba(245,158,11,0.45);">
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span style="font-weight:900;font-size:12.5px;color:#fff;">공격자 주사위</span>
          <span class="mono" style="font-size:10.5px;color:var(--orange);font-weight:800;">${rollAtkCount}D6${accTagTxt} · ${effAtkHit}+</span>
        </div>
        ${hasAtkDice ? `
          <div class="dice-row" style="gap:5px;margin:4px 0;">
            ${combat.atkDice.map((d, i) => `
              <div class="die ${d.auto?'die-auto':('die-'+d.res)} ${d.rerolled?'die-rerolled':''} die-anim" style="${d.discarded?'opacity:0.32;text-decoration:line-through;':''}" onclick="${d.auto?'':`onCombatAttackDieTap(${i})`}">
                <span>${d.auto?'✓':d.val}</span>
                <span class="die-tag">${d.discarded?'제거':(d.auto?'보전':(d.autoKeywordPromoted==='punishing'?'맹공':(d.res==='crit'?'결정':(d.res==='hit'?'성공':'실패'))))}</span>
              </div>
            `).join('')}
          </div>
          <div style="font-size:10.5px;color:#cbd5e1;text-align:center;">
            결정 <b>${atkCrits}</b> · 성공 <b>${atkHits}</b> · 실패 <b>${atkMisses}</b>
          </div>
          <div class="flex justify-center gap-1 mt-1" style="flex-wrap:wrap;">
            ${(wr.balanced || combat.extraBalanced) ? `<button type="button" class="btn btn-xs btn-ghost-emerald" style="min-height:24px;padding:1px 6px;font-size:10px;" ${combat.balancedUsed?'disabled':''} onclick="rerollBalanced()">↻균형${combat.balancedUsed?'✓':''}</button>` : ''}
            ${(wr.ceaseless || combat.extraCeaseless) ? `<button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:24px;padding:1px 6px;font-size:10px;" ${combat.ceaselessUsed?'disabled':''} onclick="rerollCeaseless()">↻집요${combat.ceaselessUsed?'✓':''}</button>` : ''}
            ${(wr.relentless || combat.extraRelentless) ? `<button type="button" class="btn btn-xs btn-ghost-emerald" style="min-height:24px;padding:1px 6px;font-size:10px;" ${combat.relentlessUsed?'disabled':''} onclick="rerollRelentless()">↻혹독${combat.relentlessUsed?'✓':''}</button>` : ''}
            ${(combat.aodPuritySealAvail && !combat.aodPuritySealUsedThisCombat && mfAtkMissRollCnt >= 2) ? `<button type="button" class="btn btn-xs btn-ghost-emerald tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="usePuritySealInCombat()">순결의 인장</button>` : ''}
            ${(combat.ksRelicAvail && !combat.ksRelicUsedThisCombat && mfAtkMissRollCnt >= 2) ? `<button type="button" class="btn btn-xs btn-ghost-emerald tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="useKasrkinRelicInCombat()">카디아 성유물</button>` : ''}
            ${(combat.legChaosTalismanAvail && !combat.legChaosTalismanUsedThisCombat && mfAtkMissRollCnt >= 2) ? `<button type="button" class="btn btn-xs btn-ghost-orange tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="useChaosTalismanInCombat()">카오스 부적</button>` : ''}
            ${(combat.dwSanctifiedSealAvail && !combat.dwSanctifiedSealUsedThisCombat && mfAtkMissRollCnt >= 1) ? `<button type="button" class="btn btn-xs btn-ghost-emerald tut-pulse" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="useSanctifiedSealInCombat()">정화 인장</button>` : ''}
            ${mfAtkAbilCnt > 0 ? `<button type="button" class="btn btn-xs btn-ghost-orange" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="manualCheckCombatAbilities('attack')">공격 특성</button>` : ''}
            <button type="button" class="btn btn-xs btn-ghost-orange" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="cpRerollAttack()">↻지휘(-1CP)</button>
          </div>
        ` : `
          <div class="text-center" style="padding:14px 4px;font-size:11.5px;color:var(--dim);">
            아래 <b>주사위 굴리기</b> 버튼을 눌러 근접 공격 주사위를 굴리세요.
          </div>
        `}
      </div>`;

    const defDiceBoxHtml = !target ? `
      <div class="card space-y-2" style="padding:10px;border-color:rgba(6,182,212,0.35);">
        <div class="flex items-center justify-between gap-1">
          <span style="font-weight:900;font-size:12.5px;color:#fff;">방어자 반격</span>
          <span class="mono" style="font-size:10.5px;color:var(--muted);">대상 없음</span>
        </div>
        <div class="text-center" style="padding:14px 4px;font-size:11.5px;color:var(--dim);">[설정 창]에서 대상을 선택하세요.</div>
      </div>` : `
      <div class="card space-y-2" style="padding:10px;border-color:rgba(6,182,212,0.45);">
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span style="font-weight:900;font-size:12.5px;color:#fff;">방어자 반격</span>
          <span class="mono" style="font-size:10.5px;color:var(--cyan);font-weight:800;">${dProf.atk}D6 · ${defHitNeed}+</span>
        </div>
        ${combat.defProfiles.length > 1 ? `
          <select onchange="onMeleeFocusDefProfChange(this.value)" style="min-height:30px;font-size:10.5px;padding:2px 6px;">
            ${combat.defProfiles.map((p, i) => `<option value="${i}" ${i===combat.defProfIdx?'selected':''}>${esc(p.name)} (${p.atk}A ${p.hit} ${p.dmg})</option>`).join('')}
          </select>
        ` : `<div class="mono" style="font-size:10px;color:var(--muted);text-align:center;">${esc(dProf.name)} (${dProf.atk}A · ${esc(dProf.hit)} · ${esc(dProf.dmg)})</div>`}
        <div class="text-center" style="padding:8px 4px;font-size:11px;color:var(--dim);">
          ${hasAtkDice ? '공격 주사위 확인 후 아래 버튼으로 방어 반격을 굴리세요.' : '공격 주사위 굴림 후 방어자 반격 주사위를 굴립니다.'}
        </div>
        ${(hasAtkDice && mfDefAbilCnt > 0) ? `<div class="flex justify-center"><button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:24px;padding:1px 6px;font-size:10px;" onclick="manualCheckCombatAbilities('defense')">방어 특성 확인</button></div>` : ''}
      </div>`;

    const summaryBoxHtml = !target ? `
      <div class="rule-alert text-center" style="padding:12px;">
        <div style="font-weight:900;font-size:13px;color:var(--orange);">근접 격돌 준비</div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;">근접 대상이 선택되지 않았습니다.</div>
      </div>` : (!hasAtkDice ? `
      <div class="rule-alert text-center" style="padding:12px;">
        <div style="font-weight:900;font-size:13px;color:var(--orange);">근접전 준비 · ${esc(attacker.name)} (${attacker.currentWounds}/${attacker.maxWounds}W) vs ${esc(target.name)} (${target.currentWounds}/${target.maxWounds}W)</div>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:4px;">무기 <b>${esc(prof.name)}</b> (${prof.atk}A · ${effAtkHit}+ · ${esc(prof.dmg)}) · 반격 <b>${esc(dProf.name)}</b> (${dProf.atk}A · ${defHitNeed}+ · ${esc(dProf.dmg)})</div>
      </div>` : `
      <div class="rule-alert text-center" style="padding:12px;">
        <div style="font-weight:900;font-size:13px;color:var(--orange);">방어자 근접 반격 대기 중</div>
        <div style="font-size:12px;color:#e2e8f0;margin-top:4px;">공격 성공: 결정 <b>${atkCrits}</b> · 일반 <b>${atkHits}</b> → 방어 반격 굴림 후 타격·막기 시작</div>
      </div>`);

    document.getElementById('mf-body').innerHTML = `
      ${mfTopStatusHtml}
      ${mfTargetChipsHtml}
      ${mfEquipBarHtml}
      <div class="rf-dual-grid">
        ${atkDiceBoxHtml}
        ${defDiceBoxHtml}
      </div>
      ${summaryBoxHtml}
    `;

    const footEl = document.getElementById('mf-foot');
    if (footEl) {
      if (!hasAtkDice) {
        if (!target && offBoardInfo.totalHidden > 0) {
          footEl.innerHTML = `<button type="button" class="btn w-full" style="height:50px;min-height:50px;font-size:13.5px;font-weight:800;" disabled>지상 공격 가능 대상 없음 (${esc(offBoardInfo.text)})</button>`;
        } else {
          const costSuffix = (combat.fromControl && !combat.apCommitted)
            ? (combat.isFreeOverride ? ' (무료)' : (combat.usedGuard ? ' (엄호)' : ' (-1 AP)'))
            : '';
          footEl.innerHTML = `<button type="button" class="btn btn-orange w-full tut-pulse" style="height:50px;min-height:50px;font-size:14.5px;font-weight:900;" onclick="rollCombatAttack()">주사위 굴리기 · 근접 공격${costSuffix}</button>`;
        }
      } else if (target) {
        footEl.innerHTML = `<button type="button" class="btn btn-emerald w-full tut-pulse" style="height:50px;min-height:50px;font-size:14.5px;font-weight:900;" onclick="triggerMeleeDefense()">주사위 굴리기 · 방어 반격 (${dProf.atk}D6 · ${defHitNeed}+)</button>`;
      } else {
        footEl.innerHTML = `<button type="button" class="btn w-full" style="height:50px;min-height:50px;font-size:14px;" onclick="closeMeleeFocusModal()">설정 창으로 돌아가기</button>`;
      }
      footEl.classList.remove('hidden');
    }

    mf.style.zIndex = '75';
    mf.classList.remove('hidden');
    return;
  }

  // Stage 3: 공격자 & 방어자 모두 굴림 완료 → 대형 타격·막기 격돌 화면
  if (!target) { closeMeleeFocusModal(); return; }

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
  let turnTitle = combat.meleeEndedByKo ? '무력화 발생 — 격돌 즉시 종료!' : '근접 격돌 완료!';
  let turnSub = combat.meleeEndedByKo
    ? '남은 상대 반격이 즉시 차단되었습니다. 아래 빨간 버튼으로 피해를 적용하세요.'
    : '아래 빨간 버튼을 눌러 누적 피해를 일괄 적용하세요.';
  if (!finished) {
    if (combat.meleeTurn === 'atk') {
      turnCls = 'turn-atk';
      turnTitle = `공격자 차례 · ${attacker.name}`;
      turnSub = canPickBoth
        ? '사용할 주사위(치명/일반)를 터치해 고른 뒤 타격·막기를 선택하세요.'
        : '타격(피해 주기) 또는 막기(상대 성공 지우기)를 선택하세요.';
    } else if (isNpoDef) {
      turnCls = 'turn-npo';
      turnTitle = `NPO 차례 · ${target.name}`;
      turnSub = '아래 NPO 자동 대응 버튼을 눌러 상대 행동을 진행하세요.';
    } else {
      turnCls = 'turn-def';
      turnTitle = `방어자 차례 · ${target.name}`;
      turnSub = canPickBoth
        ? '사용할 주사위(치명/일반)를 터치해 고른 뒤 타격·막기를 선택하세요.'
        : '타격(피해 주기) 또는 막기(상대 성공 지우기)를 선택하세요.';
    }
  }

  const dWr = parseWeaponRules(dProf.wr);
  const canRerollNow = !finished && !(combat.meleeHistory && combat.meleeHistory.length);
  const atkHasMiss = combat.atkDice.some(d => !d.used && !d.auto && d.res === 'miss');
  const defHasMiss = combat.defMeleeDice.some(d => !d.used && d.res === 'miss');
  const atkRerollBarHtml = (canRerollNow && atkHasMiss) ? `<div class="flex justify-center gap-1 mt-1" style="flex-wrap:wrap;border-top:1px dashed var(--border);padding-top:6px;">${(wr.balanced || combat.extraBalanced) ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.balancedUsed?'disabled':''} onclick="rerollBalanced()">↻ Balanced</button>` : ''}${(wr.ceaseless || combat.extraCeaseless) ? `<button class="btn btn-xs btn-ghost-cyan" ${combat.ceaselessUsed?'disabled':''} onclick="rerollCeaseless()">↻ Ceaseless</button>` : ''}${(wr.relentless || combat.extraRelentless) ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.relentlessUsed?'disabled':''} onclick="rerollRelentless()">↻ Relentless</button>` : ''}${(combat.aodPuritySealAvail && !combat.aodPuritySealUsedThisCombat && combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss').length >= 2) ? `<button class="btn btn-xs btn-ghost-emerald tut-pulse" onclick="usePuritySealInCombat()">순결의 인장 (실패2→성공1)</button>` : ''}${(combat.ksRelicAvail && !combat.ksRelicUsedThisCombat && combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss').length >= 2) ? `<button class="btn btn-xs btn-ghost-emerald tut-pulse" onclick="useKasrkinRelicInCombat()">카디아 성유물</button>` : ''}${(combat.legChaosTalismanAvail && !combat.legChaosTalismanUsedThisCombat && combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss').length >= 2) ? `<button class="btn btn-xs btn-ghost-orange tut-pulse" onclick="useChaosTalismanInCombat()">카오스 부적</button>` : ''}${(combat.dwSanctifiedSealAvail && !combat.dwSanctifiedSealUsedThisCombat && combat.atkDice.some(d => !d.auto && !d.discarded && !d.used && d.res === 'miss')) ? `<button class="btn btn-xs btn-ghost-emerald tut-pulse" onclick="useSanctifiedSealInCombat()">정화 인장 (실패1→성공1)</button>` : ''}
        <button class="btn btn-xs btn-ghost-orange" onclick="cpRerollAttack()">↻ 지휘 재굴림 (-1 CP)</button></div>` : '';
  const defRerollBarHtml = (canRerollNow && defHasMiss && !isNpoDef) ? `<div class="flex justify-center gap-1 mt-1" style="flex-wrap:wrap;border-top:1px dashed var(--border);padding-top:6px;">${(dWr.balanced || combat.defExtraBalanced) ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.defBalancedUsed?'disabled':''} onclick="rerollMeleeDefBalanced()">↻ Balanced</button>` : ''}${(dWr.ceaseless || combat.defExtraCeaseless) ? `<button class="btn btn-xs btn-ghost-cyan" ${combat.defCeaselessUsed?'disabled':''} onclick="rerollMeleeDefCeaseless()">↻ Ceaseless</button>` : ''}${(dWr.relentless || combat.defExtraRelentless) ? `<button class="btn btn-xs btn-ghost-emerald" ${combat.defRelentlessUsed?'disabled':''} onclick="rerollMeleeDefRelentless()">↻ Relentless</button>` : ''}<button class="btn btn-xs btn-ghost-orange" onclick="cpRerollMeleeDef()">↻ 지휘 재굴림 (-1 CP)</button></div>` : '';
  const atkSideCls = finished ? '' : (combat.meleeTurn === 'atk' ? 'active-atk' : 'inactive-side');
  const defSideCls = finished ? '' : (combat.meleeTurn === 'def' ? 'active-def' : 'inactive-side');
  const histCnt = (combat.meleeHistory || []).length;

  document.getElementById('mf-body').innerHTML = `
    <div class="melee-turn-banner ${turnCls}">
      <div>${esc(turnTitle)}</div>
      <div style="font-size:11.5px;font-weight:700;opacity:0.9;">${esc(turnSub)}</div>
    </div>
    ${mfEquipBarHtml}
    <div class="melee-sides-grid">
      <div class="melee-side-panel ${atkSideCls} space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div style="min-width:0;">
            <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">공격자 (${esc(prof.name)})</div>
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
              <span class="die-tag">${d.used?'사용':(isPicked?'선택✓':(d.res==='crit'?'결정':(d.res==='hit'?'성공':'실패')))}</span>
            </div>`;
          }).join('')}
        </div>
        ${atkRerollBarHtml}
      </div>

      <div class="melee-side-panel ${defSideCls} space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div style="min-width:0;">
            <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">방어자 (${esc(dProf.name)})</div>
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
              <span class="die-tag">${d.used?'사용':(isPicked?'선택✓':(d.res==='crit'?'결정':(d.res==='hit'?'성공':'실패')))}</span>
            </div>`;
          }).join('')}
        </div>
        ${defRerollBarHtml}
      </div>
    </div>

    ${!finished ? (
      combat.meleeTurn === 'def' && isNpoDef
        ? `<button class="btn btn-cyan w-full melee-action-btn tut-pulse" onclick="npoMeleeStep()">
             <span>NPO 자동 대응 실행</span>
             <span class="melee-preview-sub">AI 성향에 맞춰 타격 또는 막기를 자동 결정합니다</span>
           </button>`
        : `<div class="grid-2" style="gap:10px;">
             <button class="btn btn-orange melee-action-btn" onclick="meleeAction('strike')">
               <span>타격</span>
               ${preview && preview.strikeSub ? `<span class="melee-preview-sub">${esc(preview.strikeSub)}</span>` : ''}
             </button>
             <button class="btn btn-cyan melee-action-btn" ${preview && !preview.canParry ? 'disabled' : ''} onclick="meleeAction('parry')">
               <span>막기</span>
               ${preview && preview.parrySub ? `<span class="melee-preview-sub">${esc(preview.parrySub)}</span>` : ''}
             </button>
           </div>`
    ) : ''}

    ${combat.npoLastReason ? `<div class="npo-reason-box" style="padding:8px 10px;font-size:11.5px;"><b>NPO 직전 행동 이유:</b> ${esc(combat.npoLastReason)}</div>` : ''}

    <div class="melee-log-box">
      <div class="flex items-center justify-between mb-1">
        <span class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">교환 로그 (${combat.meleeLog.length})</span>
        <span class="mono" style="font-size:10.5px;color:#fff;">누적 피해 · 대상 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg}</span>
      </div>
      ${combat.meleeLog.length
        ? combat.meleeLog.map(l => `<div>• ${esc(l)}</div>`).join('')
        : `<div style="color:var(--dim);">아직 교환 내역이 없습니다. 위 큰 버튼으로 첫 타격 또는 막기를 선택하세요.</div>`}
    </div>
  `;

  document.getElementById('mf-foot').innerHTML = `
    <div class="space-y-2">
      <div class="grid-2">
        <button class="btn btn-sm btn-ghost-cyan" ${histCnt === 0 ? 'disabled' : ''} onclick="undoMeleeStep()">직전 1회 되돌리기 (${histCnt})</button>
        <button class="btn btn-sm" onclick="closeMeleeFocusModal()">설정 창 (조건·특성 확인)</button>
      </div>
      <button class="btn btn-red w-full ${finished ? 'tut-pulse' : ''}" style="min-height:48px;font-size:14.5px;" onclick="applyMeleeDamage()">
        누적 피해 일괄 적용 (대상 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg})
      </button>
    </div>`;

  mf.style.zIndex = '75';
  mf.classList.remove('hidden');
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
  if ((dWr.rending || combat.defExtraRending) && crits >= 1 && firstHit) {
    firstHit.res = 'crit';
    firstHit.autoKeywordPromoted = 'rending';
  } else if ((dWr.severe || combat.defExtraSevere) && crits === 0 && firstHit) {
    firstHit.res = 'crit';
    firstHit.autoKeywordPromoted = 'severe';
  }
  if ((dWr.punishing || combat.defExtraPunishing) && crits >= 1 && firstMiss) {
    firstMiss.res = 'hit';
    firstMiss.autoKeywordPromoted = 'punishing';
  }
}

function rerollMeleeDefDie(idx, silentRender = false) {
  if (!combat || !combat.defMeleeDice[idx] || combat.defMeleeDice[idx].used) return;
  if (combat.defMeleeDice[idx].rerolled) {
    if (!silentRender) toastWarn('공식 규칙: 이미 재굴림한 방어 반격 주사위는 다시 굴릴 수 없습니다.');
    return;
  }
  const target = getOp(combat.targetId, combat.defTeam);
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dWr = parseWeaponRules(dProf.wr);
  const defInj = target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj);
  const effHit = Math.min(6, parseHitVal(dProf.hit) + (defInj ? 1 : 0) + (combat.fearAura ? 1 : 0) + (combat.defMeleeHitMod || 0));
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
  if (idx < 0) { toast('재굴림할 방어 실패 주사위가 없습니다.'); return; }
  combat.defBalancedUsed = true;
  rerollMeleeDefDie(idx);
  toast('↻ 방어자 균형 무료 재굴림 (1개) 적용!');
}

function rerollMeleeDefCeaseless() {
  if (!combat || combat.defCeaselessUsed) return;
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dWr = parseWeaponRules(dProf.wr);
  const missed = combat.defMeleeDice.map((d, i) => ({ d, i })).filter(x => !x.d.used && !x.d.rerolled && x.d.res === 'miss');
  if (!missed.length) { toast('재굴림할 방어 실패 주사위가 없습니다.'); return; }
  const counts = {};
  missed.forEach(x => { counts[x.d.val] = (counts[x.d.val] || 0) + 1; });
  const pickVal = counts[1] ? 1 : parseInt(Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a - b)[0], 10);
  let cnt = 0;
  missed.forEach(x => { if (x.d.val === pickVal) { rerollMeleeDefDie(x.i, true); cnt++; } });
  combat.defCeaselessUsed = true;
  applyAutoMeleeDefPromotions(dWr);
  renderCombat();
  toast(`↻ 방어자 집요 발동! 눈 '${pickVal}' ${cnt}개 일괄 재굴림`);
}

function rerollMeleeDefRelentless() {
  if (!combat || combat.defRelentlessUsed) return;
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dWr = parseWeaponRules(dProf.wr);
  let cnt = 0;
  combat.defMeleeDice.forEach((d, i) => {
    if (!d.used && !d.rerolled && d.res === 'miss') { rerollMeleeDefDie(i, true); cnt++; }
  });
  if (!cnt) { toast('재굴림할 방어 실패 주사위가 없습니다.'); return; }
  combat.defRelentlessUsed = true;
  applyAutoMeleeDefPromotions(dWr);
  renderCombat();
  toast(`↻ 방어자 혹독 발동! 실패 ${cnt}개 전부 재굴림`);
}

function cpRerollMeleeDef() {
  const team = state.teams[combat.defTeam];
  if (!team || team.cp <= 0) { toastWarn('방어자 CP가 부족합니다.'); return; }
  const idx = combat.defMeleeDice.findIndex(d => !d.used && !d.rerolled && d.res === 'miss');
  if (idx < 0) {
    const hasAlreadyRerolledMiss = combat.defMeleeDice.some(d => !d.used && d.rerolled && d.res === 'miss');
    toastWarn(hasAlreadyRerolledMiss ? '남은 방어 실패 주사위는 이미 재굴림되어 다시 굴릴 수 없습니다.' : '재굴림할 방어 실패 주사위가 없습니다.');
    return;
  }
  team.cp -= 1; saveState(); renderTracker();
  rerollMeleeDefDie(idx);
  toast('↻ 방어자 지휘 재굴림 (-1 CP) 적용!');
}

function rollMeleeDefense() {
  const target = getOp(combat.targetId, combat.defTeam);
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dWr = parseWeaponRules(dProf.wr);
  const defInj = target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj);
  const effHit = Math.min(6, parseHitVal(dProf.hit) + (defInj ? 1 : 0) + (combat.fearAura ? 1 : 0) + (combat.defMeleeHitMod || 0));

  combat.defMeleeDice = [];
  const defAccTotal = Math.min(dProf.atk, Math.max(0, (dWr.accurate || 0) + (combat.defExtraAccurate || 0)));
  for (let a = 0; a < defAccTotal; a++) {
    combat.defMeleeDice.push({ val: 6, res: 'hit', rerolled: false, used: false, auto: true, autoKeywordPromoted: '' });
  }
  for (let i = 0; i < Math.max(0, dProf.atk - defAccTotal); i++) {
    const v = rollD6();
    combat.defMeleeDice.push({ val: v, res: classifyDie(v, effHit, dWr.lethal), rerolled: false, used: false, auto: false, autoKeywordPromoted: '' });
  }
  combat.defBalancedUsed = false; combat.defCeaselessUsed = false; combat.defRelentlessUsed = false;
  combat.defShockApplied = false;
  applyAutoMeleeDefPromotions(dWr);

  combat.meleeHistory = [];
  combat.meleeAtkDmg = combat.meleePreRollBonusDmg || 0; combat.meleeDefDmg = 0;
  combat.meleeAtkNormHits = 0; combat.meleeAtkCritHits = 0;
  combat.meleeLog = [];
  if (combat.defMeleeDice.some(d => d.autoKeywordPromoted)) {
    const tagMap = { rending: '파쇄', severe: '중상', punishing: '맹공' }; const tag = tagMap[combat.defMeleeDice.find(d => d.autoKeywordPromoted).autoKeywordPromoted] || '특성';
    combat.meleeLog.unshift(`방어자 무기 특성(${tag}) 자동 발동!`);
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
  const bonus = (isAtk ? ((combat.meleeDmgBonus || 0) + (combat.meleePloyDmgBonus || 0)) : 0) + toxicAdd;

  const pickIdx = getActiveMeleeDieIndex();
  let pick = pickIdx >= 0 ? myDice[pickIdx] : null;
  if (!pick) { combat.meleeTurn = isAtk ? 'def' : 'atk'; combat.meleeSelectedDieIdx = null; renderCombat(); return; }

  const atkOp = getOp(combat.attackerId, combat.atkTeam);
  const defOp = getOp(combat.targetId, combat.defTeam);

  if (type === 'strike') {
    if (!skipSnapshot) pushMeleeUndoSnapshot();
    pick.used = true;
    let tiltedNow = false;
    const critOnlyAdd = (isAtk && pick.res === 'crit') ? (combat.meleeCritDmgBonus || 0) : 0;
    const firstStrikeAdd = (isAtk && !combat.atkFirstMeleeStruck) ? (combat.atkFirstMeleeDmgBonus || 0) : 0;
    let dealt = (pick.res === 'crit' ? (dmg.crit + antiPsykerAdd + critOnlyAdd) : dmg.norm) + bonus + firstStrikeAdd;
    if (isAtk && combat.atkMeleeDmgCap7 && dealt > 7) dealt = 7;
    if (isAtk && pick.res === 'crit' && combat.defTreatFirstCritAsNorm && !combat.tiltingShieldApplied) {
      dealt = dmg.norm + bonus + firstStrikeAdd;
      combat.tiltingShieldApplied = true;
      tiltedNow = true;
    }
    if (isAtk && firstStrikeAdd > 0) {
      combat.atkFirstMeleeStruck = true;
      if (combat.spSilentKillersSingleStrike) {
        myDice.forEach(d => { if (!d.used && d.res !== 'miss') d.used = true; });
        combat.meleeLog.unshift('침묵의 암살자: 첫 타격 +3 DMG 적용 후 공격자 잔여 성공 자동 소모');
      }
    }
    if (isAtk && combat.defDmg4Minus1 && dealt >= 4) dealt -= 1;
    if (!isAtk && combat.atkDmg4Minus1 && dealt >= 4) dealt -= 1;
    if (!isAtk && pick.res !== 'crit' && combat.atkMeleeDefNorm3Minus1 && dealt >= 3) dealt -= 1;
    if (isAtk && (combat.defFirstHitReduction || 0) > 0 && !combat.firstMeleeHitReduced && dealt > 1) {
      dealt = Math.max(1, dealt - combat.defFirstHitReduction);
      combat.firstMeleeHitReduced = true;
    }
    if (isAtk) {
      combat.meleeAtkDmg += dealt;
      if (pick.res === 'crit') combat.meleeAtkCritHits += 1;
      else combat.meleeAtkNormHits += 1;
    } else {
      combat.meleeDefDmg += dealt;
    }
    combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 타격(${pick.res==='crit'?'치명':'일반'}${tiltedNow?'·틸팅실드 완화':''}) → ${dealt} DMG`);
    if (!isAtk && combat.ncDirtyFighterOneOnly) {
      myDice.forEach(d => { if (!d.used && d.res !== 'miss') d.used = true; });
      combat.meleeLog.unshift('비열한 싸움꾼(Dirty Fighter): 선제 1회 해결 후 방어자 잔여 성공 자동 소모');
    }

    // 한쪽이 예상 체력 0W에 도달하면 KT24 공식 룰대로 즉시 격돌 종료 (남은 상대 반격 차단)
    const struckOp = isAtk ? defOp : atkOp;
    const struckEstHp = struckOp ? (struckOp.currentWounds - (isAtk ? combat.meleeAtkDmg : combat.meleeDefDmg)) : 1;
    if (struckOp && struckEstHp <= 0) {
      combat.meleeEndedByKo = true;
      combat.meleeSelectedDieIdx = null;
      combat.meleeLog.unshift(`${struckOp.name} 체력 0W 도달! 남은 반격을 차단하고 근접 격돌을 즉시 종료합니다.`);
      renderCombat();
      toast(`${struckOp.name} 제압 확정! 아래 빨간 버튼으로 피해를 적용하세요.`);
      return;
    }

    const defShockImmune = hasTeamEquip(state.teams[combat.defTeam], 'ex_e4');
    const atkShockImmune = hasTeamEquip(state.teams[combat.atkTeam], 'ex_e4');
    if (isAtk && pick.res === 'crit' && !combat.shockApplied && (combat.shockBrutal || atkWr.shock || combat.ployShockAssault)) {
      if (defShockImmune) {
        combat.shockApplied = true;
        combat.meleeLog.unshift('방어자 [강화 미러 바이저(ex_e4)]로 충격(Shock) 면역!');
      } else {
        const oppDrop = oppDice.find(d => !d.used && d.res === 'hit') || oppDice.find(d => !d.used && d.res === 'crit');
        if (oppDrop) { oppDrop.used = true; combat.shockApplied = true; combat.meleeLog.unshift(`충격(충격) 발동! 상대 ${oppDrop.res==='crit'?'결정적 성공':'일반 성공'} 1개 제거`); }
      }
    }
    const myStrikeWr = parseWeaponRules(prof.wr);
    if (!isAtk && pick.res === 'crit' && !combat.defShockApplied && myStrikeWr.shock) {
      if (atkShockImmune) {
        combat.defShockApplied = true;
        combat.meleeLog.unshift('공격자 [강화 미러 바이저(ex_e4)]로 충격(Shock) 면역!');
      } else {
        const oppDrop = oppDice.find(d => !d.used && d.res === 'hit') || oppDice.find(d => !d.used && d.res === 'crit');
        if (oppDrop) { oppDrop.used = true; combat.defShockApplied = true; combat.meleeLog.unshift(`방어자 충격(충격) 발동! 공격자 ${oppDrop.res==='crit'?'결정적 성공':'일반 성공'} 1개 제거`); }
      }
    }

    if (isAtk && atkOp && atkOp.isRedTerror && defOp && pick.res === 'crit' && atkWr.swallowWhole) {
      combat.meleeLog.unshift('통째로 삼키기(통째로 삼키기) 판정 발동!');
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
      toastWarn('무자비 공격은 결정적 성공으로만 막기할 수 있습니다! 치명 주사위를 선택해 주세요.');
      return;
    }
    const myWr = parseWeaponRules(prof.wr);
    let oppTarget = pick.res === 'crit'
      ? (oppDice.find(d => !d.used && d.res === 'crit') || oppDice.find(d => !d.used && d.res === 'hit'))
      : oppDice.find(d => !d.used && d.res === 'hit');
    if (!oppTarget) {
      toastWarn(pick.res === 'hit' && oppDice.some(d => !d.used && d.res === 'crit')
        ? '상대 결정적 성공는 치명 주사위로만 막기할 수 있습니다. 치명 주사위를 선택하거나 타격하세요.'
        : '막기할 수 있는 상대 주사위가 없습니다. 타격을 선택하세요.');
      return;
    }
    if (!skipSnapshot) pushMeleeUndoSnapshot();
    pick.used = true;
    oppTarget.used = true;
    let cancelledCnt = 1;
    const isDuellerCritBlock = ((isAtk && combat.aodDuellerAtk) || (!isAtk && combat.aodDuellerDef)) && pick.res === 'crit' && oppTarget.res === 'hit';
    if (myWr.shield || myWr.repress || (!isAtk && (combat.spPreparedDefDoubleBlock || combat.aqEyeDoubleBlock))) {
      const secondOpp = pick.res === 'crit'
        ? (oppDice.find(d => !d.used && d.res === 'crit') || oppDice.find(d => !d.used && d.res === 'hit'))
        : oppDice.find(d => !d.used && d.res === 'hit');
      if (secondOpp) {
        secondOpp.used = true;
        cancelledCnt = 2;
        combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 방패(방패*) 막기! 상대 성공 2개 동시 상쇄`);
      } else {
        combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 방패(방패*) 막기! 상대 ${oppTarget.res==='crit'?'결정적 성공':'일반 성공'} 상쇄`);
      }
    } else if (isDuellerCritBlock) {
      const secondNorm = oppDice.find(d => !d.used && d.res === 'hit');
      if (secondNorm) {
        secondNorm.used = true;
        cancelledCnt = 2;
        combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 결투가(Dueller) 치명 막기! 상대 일반 성공 2개 동시 상쇄`);
      } else {
        combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 결투가(Dueller) 치명 막기로 상대 일반 성공 상쇄`);
      }
    } else {
      combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 막기(${pick.res==='crit'?'치명':'일반'})로 상대 ${oppTarget.res==='crit'?'결정적 성공':'일반 성공'} 상쇄`);
    }
    const parryMortalUnit = isAtk ? (combat.atkParryMortal || 0) : (combat.defParryMortal || 0);
    if (parryMortalUnit > 0) {
      const reflectDmg = cancelledCnt * parryMortalUnit;
      if (isAtk) combat.meleeAtkDmg += reflectDmg;
      else combat.meleeDefDmg += reflectDmg;
      combat.meleeLog.unshift(`잔혹한 진압 발동: 막기 상쇄 ${cancelledCnt}개 → 상대에게 ${reflectDmg} 모탈 운드 반사`);
      const reflTarget = isAtk ? defOp : atkOp;
      const reflEstHp = reflTarget ? (reflTarget.currentWounds - (isAtk ? combat.meleeAtkDmg : combat.meleeDefDmg)) : 1;
      if (reflTarget && reflEstHp <= 0) {
        combat.meleeEndedByKo = true;
        combat.meleeSelectedDieIdx = null;
        combat.meleeLog.unshift(`${reflTarget.name} 체력 0W 도달: 근접 격돌 즉시 종료`);
        renderCombat();
        toast(`${reflTarget.name} 제압 확정! 아래 빨간 버튼으로 피해를 적용하세요.`);
        return;
      }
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
    reason = `일격 처치 가능 (${strikeDmg} 피해 ≥ 공격자 잔여 ${estAtkHp}W) → 최우선 타격 선택`;
  } else if (!canParry) {
    chosen = 'strike';
    reason = brutalActive
      ? '상대 무기 무자비 규칙으로 일반 주사위 막기 불가 → 타격으로 반격'
      : '상쇄할 상대 공격 주사위가 없음 → 타격으로 피해 누적';
  } else if (isBrawler) {
    chosen = 'strike';
    reason = `${target.isRedTerror ? '레드 테러(보스)' : '돌격형(돌격형)'} 성향 → 방어보다 피해 극대화 타격 우선`;
  } else if (estDefHp > 6) {
    chosen = 'strike';
    reason = `NPO 잔여 체력 여유(${estDefHp}W > 6W) → 생존 여유가 있어 타격으로 교환`;
  } else {
    chosen = 'parry';
    reason = `사격형(사격형) · 잔여 체력 위험(${estDefHp}W ≤ 6W) → 결정적 피해 방어를 위해 막기 우선`;
  }

  pushMeleeUndoSnapshot();
  combat.npoLastReason = reason;
  combat.meleeLog.unshift(`[NPO 이유] ${reason}`);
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
  const atkCrits = combat.atkDice.filter(d => !d.discarded && d.res === 'crit').length;
  const dmg = parseDmg(prof.dmg);
  const defDmgInfo = { normalHits: combat.meleeAtkNormHits, critHits: combat.meleeAtkCritHits, normDmgVal: dmg.norm, critDmgVal: dmg.crit, devDamage: 0, ployFnp: combat.ployFnp || 0, legSickeningResil: !!combat.legSickeningResil, pmSickeningResil: !!combat.pmSickeningResil, isMelee: true };
  if (!combat.aoeHitTargetIds.includes(defId)) combat.aoeHitTargetIds.push(defId);
  const savedPhaseSweep = wr.phaseSweep ? clone(combat) : null;
  const wasGuardOut = !!combat.guardInterruptOutOfTurn;
  const returnInfo = (combat.fromControl && !wasGuardOut) ? { teamKey: atkTeam, opId: atkId } : null;
  const atkOp = getOp(atkId, atkTeam);
  const defTarget = getOp(defId, defTeam);
  addBattleLog(`[${atkOp?atkOp.name:'공격자'}] 근접 → ${defTarget?defTarget.name:'대상'} (적 -${toDef} / 아군 -${toAtk} DMG)`);
  closeCombatModal();

  if (defTarget) {
    ensureOpStatusFields(defTarget);
    if (wr.stun && atkCrits > 0) {
      defTarget.statusTags.stunned = true;
      defTarget.remAp = Math.min(getMaxAp(defTarget), getRemAp(defTarget));
      saveState();
      toast(`근접 혼미 적용! ${defTarget.name} APL -1`);
    }
    if (wr.poison && toDef > 0) {
      defTarget.statusTags.poisoned = true;
      saveState();
    }
    if (wr.siphonLife && toDef > 0) {
      const healEst = (defDmgInfo.normalHits || 0) + Array.from({length: defDmgInfo.critHits || 0}).reduce((s) => s + rollD3(), 0);
      if (healEst > 0) toast(`생명력 흡수* 발동! 6" 이내 아군 리저너리 +${healEst}W 회복 가능 (턴당 1회)`);
    }
  }

  const finalizeMeleeTurn = () => {
    const curAtk = getOp(atkId, atkTeam);
    if (curAtk && curAtk.currentWounds <= 0) {
      if (wasGuardOut) {
        toast(`엄호 반격 중 ${curAtk.name} 무력화!`);
        return;
      }
      // 반격으로 공격자가 전투불능이 되면 활성화를 즉시 종료해 교대 턴 잠금/데블란 드로우가 막히지 않게 처리
      if (curAtk.counteracting) finishCounteractActivation(atkTeam, atkId);
      else finishOperativeActivation(atkTeam, atkId);
      return;
    }
    if (savedPhaseSweep) {
      const remMeleeEnemies = state.teams[defTeam].operatives.filter(
        o => isOnBoardTargetable(o, defTeam) && !savedPhaseSweep.aoeHitTargetIds.includes(o.id)
      );
      if (remMeleeEnemies.length > 0) {
        const mChoices = remMeleeEnemies.slice(0, 4).map(en => ({
          label: `광역 검격* 추가 격돌: ${en.name} (${en.currentWounds}/${en.maxWounds}W)`,
          cls: 'btn-orange',
          onClick: () => {
            combat = savedPhaseSweep;
            combat.targetId = en.id;
            combat.aoeShotCount = (combat.aoeShotCount || 0) + 1;
            loadDefMeleeProfiles(en);
            combat.step = 1; combat.atkDice = []; combat.defMeleeDice = [];
            combat.meleeAtkDmg = 0; combat.meleeDefDmg = 0; combat.meleeLog = [];
            combat.meleePopupOpen = true;
            document.getElementById('modal-combat').classList.remove('hidden');
            renderCombat();
            toast(`광역 검격* 광역 검격: [${en.name}] 연속 근접전!`);
          }
        }));
        mChoices.push({ label: '광역 검격 종료', cls: 'btn-emerald', onClick: () => { if (returnInfo) tryReturnToOpControl(returnInfo); } });
        openChoiceModal(
          '광역 검격* 광역 검격 연속 근접',
          '장악 범위(1") 안에 다른 적이 있다면 추가 AP 소모 없이 연달아 근접전을 수행합니다.',
          mChoices
        );
        return;
      }
    }
    if (toDef === 0 && toAtk === 0) toast('근접 격돌 완료 (0 피해)');
    if (returnInfo) tryReturnToOpControl(returnInfo);
  };

  const applyToAttackerStep = () => {
    if (toAtk > 0) {
      applyDamageWithTriggers(atkTeam, atkId, toAtk, 0, { isMelee: true }, finalizeMeleeTurn);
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
  document.getElementById('tr-title').textContent = `피격 처리 · ${op.name}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:12px;color:var(--muted);">상대에게 받은 총 데미지를 입력하면 팩션 방어 특성 · 피해 경감(DR) · 고통 무시(FNP) · 메딕 구출 트리거를 자동 체크합니다.</div>
    <div>
      <div style="font-size:11px;color:var(--muted);margin-bottom:4px;">받은 데미지 (피해)</div>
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
let pendingDamageInfo = null;

function flushDamageChainCb() {
  const fn = pendingDamageChainCb;
  pendingDamageChainCb = null;
  pendingDamageInfo = null;
  if (fn) fn();
}

function applyDamageWithTriggers(teamKey, opId, dmg, stage = 0, dmgInfo = null, onChainDone = null) {
  if (onChainDone) pendingDamageChainCb = onChainDone;
  if (dmgInfo) pendingDamageInfo = dmgInfo;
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
          toast('팩션 방어 특성으로 피해를 모두 막아냈습니다!');
          flushDamageChainCb();
        }
      });
      return;
    }
  }

  // Stage 0.5: 커스텀 피격 알림
  if (stage <= 0.5 && tr.customAlert) {
    document.getElementById('tr-title').textContent = `특수효과 알림 · ${op.name}`;
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;"><b>${esc(tr.customAlert)}</b></div>
      ${tr.customCond ? `<div class="cond-check-box"><div class="cond-check-title">현장 조건 체크</div><div style="color:#fde68a;">${esc(tr.customCond)}</div></div>` : ''}
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},1);">조건 미달 (패스)</button>
        <button class="btn btn-orange" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},1);">확인 · 피해 진행</button>
      </div>`;
    document.getElementById('modal-trigger').classList.remove('hidden');
    return;
  }

  // Stage 1: 피해 경감 (DR — 근접 전용 drMeleeOnly 및 최소 피해 drMinDmg 조건 준수)
  const drCtxInfo = dmgInfo || pendingDamageInfo;
  const drBlockedByMode = !!(tr.drMeleeOnly && drCtxInfo && !drCtxInfo.isMelee);
  const drMinReq = tr.drMinDmg || 2;
  if (stage <= 1 && tr.dr > 0 && dmg >= drMinReq && !drBlockedByMode) {
    const reduced = Math.max(1, dmg - tr.dr);
    document.getElementById('tr-title').textContent = `피해 경감 (-${tr.dr}) · ${op.name}`;
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;">받는 피해 <b>${dmg} DMG</b>를 <b>${reduced} DMG</b>로 경감할 수 있습니다.</div>
      <div class="cond-check-box"><div class="cond-check-title">현장 조건 체크</div><div style="color:#fde68a;">피해 경감 조건이 충족되나요?</div></div>
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},2);">미적용 (${dmg} DMG)</button>
        <button class="btn btn-cyan" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${reduced},2);">경감 적용 (${reduced} DMG)</button>
      </div>`;
    document.getElementById('modal-trigger').classList.remove('hidden');
    return;
  }

  // Stage 2: 고통 무시 (FNP — 요원 기본 FNP 또는 신앙의 방패 등 플로이 FNP)
  const activeDmgInfo = dmgInfo || pendingDamageInfo;
  const ployFnpVal = (activeDmgInfo && activeDmgInfo.ployFnp > 0) ? activeDmgInfo.ployFnp : 0;
  const effFnp = (tr.fnp > 0 && ployFnpVal > 0) ? Math.min(tr.fnp, ployFnpVal) : (tr.fnp || ployFnpVal);
  if (stage <= 2 && effFnp > 0) {
    document.getElementById('tr-title').textContent = `고통 무시 (FNP ${effFnp}+) · ${op.name}`;
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;"><b>${dmg} DMG</b>에 대해 주사위 <b>${dmg}D6</b>을 굴려 <b>${effFnp}+</b>마다 피해를 1씩 무시합니다.${ployFnpVal && !tr.fnp ? ' (플로이 효과 적용)' : ''}</div>
      <div id="fnp-dice-area"></div>
      <div id="fnp-btn-area" class="grid-2">
        <button class="btn" onclick="closeTriggerModal(true);applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},3);">패스 (${dmg} DMG)</button>
        <button class="btn btn-emerald" onclick="rollFnpDice('${teamKey}','${op.id}',${dmg},${effFnp})">FNP ${dmg}D6 굴리기</button>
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
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">영웅적 저항 (M09 · 실제 회복/APL/덱 적용)</div>
        <div style="font-size:11px;color:var(--muted);">레드 테러를 0W로 깎은 아군 요원을 선택해 체력 회복·APL 증가·NPO 덱 조작을 직접 적용합니다.</div>
        <button class="btn btn-sm btn-orange w-full" onclick="openM9HeroicDefianceModal()">영웅적 저항 요원 선택 &amp; 적용 열기</button>
      </div>` : `<button class="btn btn-orange w-full mt-2" onclick="closeTriggerModal()">확인</button>`;

    if (op.rtMode === 'hunt') {
      op.rtMode = 'lurk'; op.currentWounds = op.maxWounds; saveState(); renderTracker();
      document.getElementById('tr-title').textContent = '레드 테러: 생존 본능 (잠복 전환!)';
      document.getElementById('tr-body').innerHTML = `
        <div style="font-size:13px;line-height:1.5;">레드 테러는 무력화가 되지 않습니다!<br>즉시 <b>체력을 모두 회복(${op.maxWounds}W)</b>하고 <b>잠복(잠복/후퇴) 모드</b>로 전환합니다.</div>
        ${m.id === 7 ? `<button class="btn btn-red w-full mt-2" onclick="closeTriggerModal(true);toggleRedTerrorUnderground('${op.id}');">지금 지하 잠복 &amp; 최대 체력 1D6+4 깎기</button>` : ''}
        ${m9Area}`;
      document.getElementById('modal-trigger').classList.remove('hidden');
      return;
    } else {
      op.rtRegenTokens = (op.rtRegenTokens || 0) + 1;
      state.devlan.rtTotalRegen = (state.devlan.rtTotalRegen || 0) + 1;
      saveState(); renderTracker();
      if (m.id === 7) {
        openM7WoundedBeastPopup(op.id, '<b>잠복 상태</b>에서 레드 테러를 격파해 <b>재생 토큰 +1</b>을 부여했습니다!<br>주사위(1D6+4)를 굴려 레드 테러의 최대 체력을 영구히 깎으세요.');
        return;
      }
      op.currentWounds = op.maxWounds; saveState(); renderTracker();
      document.getElementById('tr-title').textContent = '레드 테러: 생존 본능 (재생 토큰 +1)';
      document.getElementById('tr-body').innerHTML = `
        <div style="font-size:13px;line-height:1.5;"><b>잠복 상태</b>에서 격파! 레드 테러가 풀피를 회복하고 <b>재생 토큰 +1</b>을 얻었습니다. (누적 ${state.devlan.rtTotalRegen}개)</div>
        ${m9Area}`;
      document.getElementById('modal-trigger').classList.remove('hidden');
      return;
    }
  }

  if (op.currentWounds === 0) {
    op.wasReadyBeforeZero = wasReadyBeforeZero;
    op.ready = false; op.remAp = 0;
    if (op.statusTags) { op.statusTags.guard = false; op.statusTags.poisoned = false; }
    if (prev > 0) addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${op.name} 무력화 (${dmg} DMG)`);
    if (teamKey === 'my' && state.appMode === 'devlan' && typeof checkDevlanAutoOutcome === 'function') {
      setTimeout(() => checkDevlanAutoOutcome('hp'), 400);
    }
  }
  saveState();
  renderTracker();
  if (opControlCtx && opControlCtx.opId === op.id) renderOpControlModal();

  if (op.currentWounds === 0 && prev > 0) {
    const medic = state.teams[teamKey].operatives.find(o => o.id !== op.id && o.currentWounds > 0 && o.triggers && o.triggers.isMedic && !o.triggers.medicUsed);
    if (medic) { showMedicPopup(teamKey, op.id, medic.id); return; }
    if (state.teams[teamKey].factionId === 'celestian_insidiants' && op.inspiring) { showMartyrdomPopup(op.name, teamKey); return; }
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
    <button class="btn btn-red w-full" style="grid-column:span 2;" onclick="closeTriggerModal(true);${finalDmg>0?`applyDamageWithTriggers('${teamKey}','${opId}',${finalDmg},3)`:`toast('고통 무시로 모든 피해를 막아냈습니다!');flushDamageChainCb();`}">
      ${finalDmg > 0 ? `최종 ${finalDmg} 피해 적용` : '✓ 0 피해 (완료)'}
    </button>`;
}

function showMedicPopup(teamKey, fallenId, medicId) {
  const op = getOp(fallenId, teamKey);
  const medic = getOp(medicId, teamKey);
  if (!op || !medic) { flushDamageChainCb(); return; }
  const safeFallenName = jsStr(op.name);
  document.getElementById('tr-title').textContent = '메딕! (Medic!) 구출 체크';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;"><b>${esc(op.name)}</b>이(가) 무력화(0W) 상태가 되었습니다!<br><b>${esc(medic.name)}</b>의 턴당 1회 구출 능력으로 <b>1W</b>로 살릴 수 있습니다. (무료 질주 후 1" 내 이동 · 양쪽 APL -1)</div>
    <div class="cond-check-box">
      <div class="cond-check-title">필수 현장 조건 확인</div>
      <div style="color:#fde68a;line-height:1.5;">
        • <b>${esc(medic.name)}</b>이(가) <b>${esc(op.name)}의 3" 이내 &amp; 시야 내</b>에 있습니까?<br>
        • 두 모델 모두 <b>적 장악 범위(1") 밖</b>에 있습니까?
      </div>
    </div>
    <div class="text-center" style="font-size:13px;font-weight:900;color:var(--orange);line-height:1.45;">
      ${esc(medic.name)}이(가) 3" 이내(시야 내 · 적 장악 범위 밖)에 있습니까?<br>메딕 구출을 사용하시겠습니까?
    </div>
    <div class="grid-2">
      <button class="btn" onclick="closeTriggerModal();${teamKey==='my'?`checkDevlanPredatorLurk('${safeFallenName}')`:''}">조건 미달 · 안 함 (사망)</button>
      <button class="btn btn-emerald" onclick="execMedicSave('${teamKey}','${op.id}','${medic.id}')">예 · 구출 사용 (1W 부활)</button>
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
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${medic.name} → ${op.name} 1W 구출 (양쪽 APL -1)`);
    saveState(); renderTracker();
    toast(`${op.name} 1W 구출 완료! (양쪽 APL -1)`);
  }
  closeTriggerModal();
}

function showMartyrdomPopup(fallenName, teamKey = '') {
  const hasVocifera = !!(teamKey && typeof canUseTeamEquip === 'function' && canUseTeamEquip(state.teams[teamKey], 'ci_e4'));
  document.getElementById('tr-title').textContent = '순교 (순교) · 축복 발동!';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">고무 상태였던 <b>${esc(fallenName)}</b>이(가) 순교했습니다!<br><b>6" 이내 또는 시야 내</b>의 생존 아군 1명에게 아래 축복 중 하나를 부여하세요:</div>
    <div class="rule-alert space-y-1" style="font-size:11px;">
      <div>• <b>열정(Ardour)</b>: 게임 끝까지 APL +1 (슈페리어 제외)</div>
      <div>• <b>분노(Wrath)</b>: 게임 끝까지 무기에 집요 부여</div>
      <div>• <b>회복(Restoration)</b>: 체력 D3+2 회복</div>
      <div>• <b>긴급(Exigence)</b>: 순교자 방향으로 즉시 무료 질주 또는 3" 돌격</div>
    </div>
    <div class="cond-check-box">
      <div class="cond-check-title">필수 현장 조건 확인</div>
      <div style="color:#fde68a;">• 순교한 <b>${esc(fallenName)}</b>의 <b>6" 이내 또는 시야 내</b>에 축복을 받을 생존 아군이 있습니까?</div>
    </div>
    ${hasVocifera ? `<button class="btn btn-cyan w-full" onclick="recordTeamEquipUse('${teamKey}','ci_e4','[${jsStr(fallenName)}] 순교 축복 전장 전체 적용');closeTriggerModal();">보시페라 모르티스 사용 (6"·시야 무시 · 전투당 1회)</button>` : ''}
    <button class="btn btn-orange w-full" onclick="closeTriggerModal()">✓ 조건 확인 및 축복 적용 완료</button>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function showDeathCheckPopup(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  document.getElementById('tr-title').textContent = `사망 시 특수 체크 · ${op.name}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;"><b>${esc(op.name)}</b>이(가) 무력화되었습니다! 사망 시 발동 규칙을 체크하세요.</div>
    <div style="font-size:11px;color:#cbd5e1;background:rgba(15,23,42,0.75);border:1px solid var(--border);border-radius:8px;padding:6px 8px;line-height:1.45;">
      • <b>2025~2026 공식:</b> 무력화 시 진행 중 액션(Fight/Shoot)은 즉시 종료 후 제거됩니다.<br>
      • 죽기 직전 무료 행동 규칙이 겹쳐도(마커 배치 제외) <b>최대 1회</b>만 수행 가능하며, 제거 전 처리 순서는 <b>해당 대원 플레이어</b>가 결정합니다.
    </div>
    <div id="dc-dice-area"></div>
    <div id="dc-btn-area" class="grid-2">
      <button class="btn" onclick="closeTriggerModal()">패스</button>
      <button class="btn btn-orange" onclick="rollDeathCheck()">1D6 체크 굴리기</button>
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
          <div class="text-center mt-1" style="font-size:11px;color:var(--muted);">주사위를 탭하면 개별 재굴림됩니다</div>
          <button class="btn btn-xs btn-ghost-orange w-full mt-2" onclick="cpRerollFree()">↻ 지휘 재굴림 (-1 CP · 가장 낮은 눈 재굴림)</button>
        ` : `<div class="text-center" style="padding:18px 0;color:var(--dim);font-size:12px;">위 버튼을 눌러 주사위를 굴리세요.</div>`}
      </div>
    `;
  } else if (diceTray.tab === 'init') {
    const winTxt = (diceTray.initMy !== null && diceTray.initEnemy !== null)
      ? (diceTray.initMy > diceTray.initEnemy ? '내 킬팀 주도권 승리!' : (diceTray.initMy < diceTray.initEnemy ? '상대/NPO 주도권 승리!' : '동점! (다시 굴림 또는 이전 턴 후공 우선)'))
      : '주도권 주사위를 동시에 굴립니다.';
    el.innerHTML = `
      <div class="card text-center space-y-3" style="padding:16px;">
        <div class="grid-2">
          <div class="card" style="background:var(--deep);padding:12px;">
            <div style="font-size:11px;color:var(--cyan);font-weight:800;">내 킬팀</div>
            <div class="dice-row"><div class="die ${diceTray.initMy>diceTray.initEnemy?'die-crit':'die-hit'}"><span>${diceTray.initMy??'-'}</span></div></div>
          </div>
          <div class="card" style="background:var(--deep);padding:12px;">
            <div style="font-size:11px;color:var(--orange);font-weight:800;">${state.npoMode?'NPO':'상대 킬팀'}</div>
            <div class="dice-row"><div class="die ${diceTray.initEnemy>diceTray.initMy?'die-crit':'die-hit'}"><span>${diceTray.initEnemy??'-'}</span></div></div>
          </div>
        </div>
        <div style="font-weight:900;font-size:14px;color:#fff;">${winTxt}</div>
        <button class="btn btn-orange w-full" onclick="rollInitiative()">주도권 1D6 동시 굴림</button>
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
        <button class="btn btn-emerald w-full" onclick="rollQuickCheck()">${diceTray.checkCount}D6 (${diceTray.checkTarget}+ 판정) 굴리기</button>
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
  toast('지휘 재굴림(-1 CP) 적용!');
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


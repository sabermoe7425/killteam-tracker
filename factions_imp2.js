/* ============================================================================
   KILL TEAM 3RD (KT24) v6.70 - 제국 확장팩 #2 (factions_imp2.js)
   래틀링(Ratlings) · 스카웃 스쿼드(Scout Squad) · 울프 스카웃(Wolf Scouts)
   * 공식 KT24 PDF 및 최신 에라타(26.04 / 26.08 / 26.11) 100% 풀스펙 반영 *
   ============================================================================ */

(function () {
  // ==========================================================================
  // 1. 전용 무기 데이터베이스 (W_IMP2)
  // ==========================================================================
  const W_IMP2 = {
    // --- 래틀링 (Ratlings · 26.11 에라타 반영) ---
    ratFixerBattleRifle: {
      name: '배틀 라이플', type: 'ranged',
      profiles: [{ name: '배틀 라이플', atk: 4, hit: '2+', dmg: '3/4', wr: '-' }]
    },
    ratBattleRifle: {
      name: '배틀 라이플', type: 'ranged',
      profiles: [{ name: '배틀 라이플', atk: 4, hit: '3+', dmg: '3/4', wr: '-' }]
    },
    ratSniperRifle2: {
      name: '스나이퍼 라이플', type: 'ranged',
      profiles: [
        { name: '스나이퍼 라이플 (기동)', atk: 4, hit: '3+', dmg: '3/4', wr: '-' },
        { name: '스나이퍼 라이플 (거치)', atk: 4, hit: '2+', dmg: '3/3', wr: '궤멸 3, 중화기' }
      ]
    },
    ratSniperRifle3: {
      name: '스나이퍼 라이플', type: 'ranged',
      profiles: [
        { name: '스나이퍼 라이플 (기동)', atk: 4, hit: '3+', dmg: '3/4', wr: '-' },
        { name: '스나이퍼 라이플 (거치)', atk: 4, hit: '3+', dmg: '3/3', wr: '궤멸 3, 중화기' }
      ]
    },
    ratSuppressedSniper: {
      name: '소음 스나이퍼 라이플', type: 'ranged',
      profiles: [
        { name: '소음 스나이퍼 라이플 (기동)', atk: 4, hit: '3+', dmg: '3/4', wr: '무성' },
        { name: '소음 스나이퍼 라이플 (거치)', atk: 4, hit: '3+', dmg: '3/3', wr: '궤멸 2, 중화기, 무성' }
      ]
    },
    ratTankstopper: {
      name: '탱크스토퍼 라이플', type: 'ranged',
      profiles: [
        { name: '탱크스토퍼 라이플 (기동)', atk: 4, hit: '3+', dmg: '4/4', wr: '궤멸 1, 중화기 (질주 한정), 관통 1' },
        { name: '탱크스토퍼 라이플 (거치)', atk: 4, hit: '2+', dmg: '4/2', wr: '궤멸 4, 중화기, 관통 1, 중상' }
      ]
    },
    ratExplosiveArsenal: {
      name: '폭발물 무기고', type: 'ranged',
      profiles: [{ name: '폭발물 무기고', atk: 5, hit: '3+', dmg: '4/5', wr: '사거리 3", 폭발 1", 중화기 (재배치 한정), 한도 1, 관통 1, 포화' }]
    },
    ratGrenadierGauntlet: {
      name: '그레네디어 건틀릿', type: 'ranged',
      profiles: [{ name: '그레네디어 건틀릿', atk: 4, hit: '4+', dmg: '3/5', wr: '폭발 2"' }]
    },
    ratRipperGun: {
      name: '리퍼 건', type: 'ranged',
      profiles: [{ name: '리퍼 건', atk: 4, hit: '3+', dmg: '4/5', wr: '사거리 8", 맹공' }]
    },
    ratFists: {
      name: '피스트', type: 'melee',
      profiles: [{ name: '피스트', atk: 3, hit: '5+', dmg: '1/2', wr: '-' }]
    },
    ratBite: {
      name: '물기', type: 'melee',
      profiles: [{ name: '물기', atk: 4, hit: '3+', dmg: '2/4', wr: '-' }]
    },
    ratPowerMaul: {
      name: '파워 몰', type: 'melee',
      profiles: [{ name: '파워 몰', atk: 4, hit: '3+', dmg: '4/6', wr: '충격' }]
    },
    ratBruteShield: {
      name: '브루트 실드', type: 'melee',
      profiles: [{ name: '브루트 실드', atk: 4, hit: '3+', dmg: '3/4', wr: '방패*' }]
    },
    ratSlabshield: {
      name: '슬랩실드', type: 'melee',
      profiles: [{ name: '슬랩실드', atk: 4, hit: '4+', dmg: '3/4', wr: '-' }]
    },
    ratBayonet: {
      name: '총검', type: 'melee',
      profiles: [{ name: '총검', atk: 4, hit: '3+', dmg: '4/5', wr: '-' }]
    },
    ratBionicArm: {
      name: '바이오닉 암', type: 'melee',
      profiles: [{ name: '바이오닉 암', atk: 3, hit: '5+', dmg: '3/4', wr: '-' }]
    },
    ratCombatKnife: {
      name: '전투 단검', type: 'melee',
      profiles: [{ name: '전투 단검', atk: 3, hit: '3+', dmg: '3/5', wr: '균형' }]
    },
    ratDagger: {
      name: '단검', type: 'melee',
      profiles: [{ name: '단검', atk: 3, hit: '4+', dmg: '2/3', wr: '-' }]
    },

    // --- 스카웃 스쿼드 (Scout Squad · 26.04 에라타 반영) ---
    sctShotgun: {
      name: '아스타르테스 샷건', type: 'ranged',
      profiles: [{ name: '아스타르테스 샷건', atk: 4, hit: '2+', dmg: '4/4', wr: '사거리 6"' }]
    },
    sctBoltgun: {
      name: '볼트건', type: 'ranged',
      profiles: [{ name: '볼트건', atk: 4, hit: '3+', dmg: '3/4', wr: '-' }]
    },
    sctBoltPistol: {
      name: '볼트 피스톨', type: 'ranged',
      profiles: [{ name: '볼트 피스톨', atk: 4, hit: '3+', dmg: '3/4', wr: '사거리 8"' }]
    },
    sctHeavyBolter: {
      name: '헤비 볼터', type: 'ranged',
      profiles: [
        { name: '헤비 볼터 (집중)', atk: 5, hit: '3+', dmg: '4/5', wr: '중화기 (질주 한정), 결정적 관통 1' },
        { name: '헤비 볼터 (소사)', atk: 4, hit: '3+', dmg: '4/5', wr: '중화기 (질주 한정), 결정적 관통 1, 격류 1"' }
      ]
    },
    sctMissileLauncher: {
      name: '미사일 런처', type: 'ranged',
      profiles: [
        { name: '미사일 런처 (프래그)', atk: 4, hit: '3+', dmg: '3/5', wr: '폭발 2", 중화기 (질주 한정)' },
        { name: '미사일 런처 (크랙)', atk: 4, hit: '3+', dmg: '5/7', wr: '중화기 (질주 한정), 관통 1' }
      ]
    },
    sctSniperRifle: {
      name: '스나이퍼 라이플', type: 'ranged',
      profiles: [
        { name: '스나이퍼 라이플 (기동)', atk: 4, hit: '3+', dmg: '3/4', wr: '-' },
        { name: '스나이퍼 라이플 (거치)', atk: 4, hit: '2+', dmg: '3/3', wr: '궤멸 3, 중화기 (질주 한정), 무성' }
      ]
    },
    sctChainsword: {
      name: '체인소드', type: 'melee',
      profiles: [{ name: '체인소드', atk: 5, hit: '3+', dmg: '4/5', wr: '-' }]
    },
    sctSgtFists: {
      name: '피스트', type: 'melee',
      profiles: [{ name: '피스트', atk: 4, hit: '3+', dmg: '3/4', wr: '-' }]
    },
    sctCombatBlade: {
      name: '컴뱃 블레이드', type: 'melee',
      profiles: [{ name: '컴뱃 블레이드', atk: 4, hit: '3+', dmg: '4/5', wr: '-' }]
    },
    sctFists: {
      name: '피스트', type: 'melee',
      profiles: [{ name: '피스트', atk: 3, hit: '3+', dmg: '3/4', wr: '-' }]
    },

    // --- 울프 스카웃 (Wolf Scouts · 26.08 에라타 반영) ---
    wsPlasmaPistol: {
      name: '플라즈마 피스톨', type: 'ranged',
      profiles: [
        { name: '플라즈마 피스톨 (표준)', atk: 4, hit: '3+', dmg: '3/5', wr: '사거리 8", 관통 1' },
        { name: '플라즈마 피스톨 (과충전)', atk: 4, hit: '3+', dmg: '4/5', wr: '사거리 8", 과열, 살상 5+, 관통 1' }
      ]
    },
    wsAbsolvorPistol: {
      name: '앱솔버 볼트 피스톨', type: 'ranged',
      profiles: [{ name: '앱솔버 볼트 피스톨', atk: 4, hit: '3+', dmg: '4/5', wr: '사거리 8", 결정적 관통 1' }]
    },
    wsInstigatorCarbine: {
      name: '인스티게이터 볼트 카빈', type: 'ranged',
      profiles: [{ name: '인스티게이터 볼트 카빈', atk: 4, hit: '3+', dmg: '3/4', wr: '결정적 관통 1, 무성' }]
    },
    wsPlasmaGun: {
      name: '플라즈마 건', type: 'ranged',
      profiles: [
        { name: '플라즈마 건 (표준)', atk: 4, hit: '3+', dmg: '4/6', wr: '관통 1' },
        { name: '플라즈마 건 (과충전)', atk: 4, hit: '3+', dmg: '5/6', wr: '과열, 살상 5+, 관통 1' }
      ]
    },
    wsBoltPistol: {
      name: '볼트 피스톨', type: 'ranged',
      profiles: [{ name: '볼트 피스톨', atk: 4, hit: '3+', dmg: '3/4', wr: '사거리 8"' }]
    },
    wsJawsWorldWolf: {
      name: '세계 늑대의 아귀', type: 'ranged',
      profiles: [{ name: '세계 늑대의 아귀', atk: 4, hit: '3+', dmg: '3/5', wr: '사이킥, 폭발 2", 중상' }]
    },
    wsThunderclap: {
      name: '뇌성벽력', type: 'ranged',
      profiles: [{ name: '뇌성벽력', atk: 5, hit: '2+', dmg: '2/2', wr: '사이킥, 사거리 6", 포화, 저밀도 색적, 혼미, 격류 2"' }]
    },
    wsPowerWeapon: {
      name: '파워 웨폰', type: 'melee',
      profiles: [{ name: '파워 웨폰', atk: 5, hit: '3+', dmg: '4/6', wr: '살상 5+' }]
    },
    wsCombatBlade5: {
      name: '컴뱃 블레이드 (5A)', type: 'melee',
      profiles: [{ name: '컴뱃 블레이드', atk: 5, hit: '3+', dmg: '4/5', wr: '-' }]
    },
    wsCombatBlade4: {
      name: '컴뱃 블레이드 (4A)', type: 'melee',
      profiles: [{ name: '컴뱃 블레이드', atk: 4, hit: '3+', dmg: '4/5', wr: '-' }]
    },
    wsRunicStave: {
      name: '룬 지팡이', type: 'melee',
      profiles: [{ name: '룬 지팡이', atk: 5, hit: '3+', dmg: '4/6', wr: '사이킥, 충격' }]
    },
    wsFangs: {
      name: '송곳니', type: 'melee',
      profiles: [{ name: '송곳니', atk: 4, hit: '3+', dmg: '4/5', wr: '파쇄' }]
    }
  };

  // ==========================================================================
  // 2. 공용 판별 헬퍼 & 인터랙티브 전역 액션 (window 바인딩)
  // ==========================================================================
  const isRatlingRifle = (prof) => !!(prof && /라이플|rifle/i.test(String(prof.name || '')));
  const isRatlingOgryn = (op) => !!(op && (op.tplKey === 'rat_bullgryn' || op.tplKey === 'rat_ogryn' || /불그린|오그린/.test(String(op.name || ''))));
  const isWolfFenrisian = (op) => !!(op && (op.tplKey === 'ws_fenrisian_wolf' || String(op.name || '').includes('펜리시안')));

  // 래틀링 전용 장비 [훔친 전투식량]: 공격 굴림 후 라이플 명중 +1 향상
  window.useImp2RatRationsInCombat = function () {
    if (typeof combat === 'undefined' || !combat || combat.ratRationsUsed) return;
    combat.ratRationsUsed = true;
    if (typeof consumeTeamEquipOne === 'function') {
      consumeTeamEquipOne(combat.atkTeam, 'rat_e1', '훔친 전투식량: 라이플 명중 +1 향상');
    }
    if (typeof applyActivePloysAndEquipToCombat === 'function') applyActivePloysAndEquipToCombat();
    if (combat.atkDice && combat.atkDice.length > 0 && combat.mode === 'ranged') {
      const prof = combat.profiles[combat.selProfIdx] || combat.profiles[0];
      const wr = typeof parseWeaponRules === 'function' ? parseWeaponRules(prof && prof.wr) : { lethal: 6 };
      const attacker = typeof getOp === 'function' ? getOp(combat.attackerId, combat.atkTeam) : null;
      const atkInj = attacker && attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
      const effHit = Math.max(2, (typeof parseHitVal === 'function' ? parseHitVal(prof.hit) : 3) + (atkInj ? 1 : 0) + (combat.atkHitMod || 0));
      const effLethal = Math.min(wr.lethal || 6, combat.ployLethal || 6, combat.extraLethal || 6);
      combat.atkDice.forEach(d => {
        if (!d.auto && !d.discarded && typeof classifyDie === 'function') {
          d.res = classifyDie(d.val, effHit, effLethal);
        }
      });
      if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
      if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
    }
    if (typeof renderCombat === 'function') renderCombat();
    if (typeof toast === 'function') toast('훔친 전투식량 발동! 이번 사격 라이플 명중 수치 +1 향상 (TP당 1회)');
  };

  // 래틀링 전용 장비 [행운의 탄환]: 공격 굴림 후 라이플 중상(Severe) 부여
  window.useImp2RatLuckyInCombat = function () {
    if (typeof combat === 'undefined' || !combat || combat.ratLuckyUsed) return;
    combat.ratLuckyUsed = true;
    if (typeof consumeTeamEquipOne === 'function') {
      consumeTeamEquipOne(combat.atkTeam, 'rat_e2', '행운의 탄환: 라이플 중상(Severe) 부여');
    }
    if (typeof applyActivePloysAndEquipToCombat === 'function') applyActivePloysAndEquipToCombat();
    if (combat.atkDice && combat.atkDice.length > 0 && combat.mode === 'ranged') {
      const hasCrit = combat.atkDice.some(d => !d.discarded && d.res === 'crit');
      if (!hasCrit) {
        const hit = combat.atkDice.find(d => !d.discarded && d.res === 'hit');
        if (hit) { hit.res = 'crit'; hit.promotedRes = 'crit'; hit.rerolled = true; }
      }
      if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
      if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
    }
    if (typeof renderCombat === 'function') renderCombat();
    if (typeof toast === 'function') toast('행운의 탄환 발동! 이번 사격 라이플 중상(Severe) 적용 (TP당 1회)');
  };

  // 울프 스카웃 전용 장비 [늑대 이빨 목걸이]: 실패 2개 이상 시 1개 버리고 1개 일반 성공 전환
  window.useImp2WsWolfteethInCombat = function () {
    if (typeof combat === 'undefined' || !combat || combat.wsWolfteethUsed) return;
    const isDefRetaliate = combat.mode === 'melee' && combat.defTeam && state.teams[combat.defTeam] && state.teams[combat.defTeam].factionId === 'wolf_scouts';
    const atkIsWs = combat.atkTeam && state.teams[combat.atkTeam] && state.teams[combat.atkTeam].factionId === 'wolf_scouts';
    const dicePool = atkIsWs ? (combat.atkDice || []) : (isDefRetaliate ? (combat.defMeleeDice || []) : []);
    const teamKey = atkIsWs ? combat.atkTeam : combat.defTeam;
    const misses = dicePool.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss');
    if (misses.length < 2) {
      if (typeof toastWarn === 'function') toastWarn('늑대 이빨 목걸이는 실패 주사위가 2개 이상일 때 사용할 수 있습니다.');
      return;
    }
    misses[0].discarded = true;
    misses[0].used = true;
    misses[1].res = 'hit';
    misses[1].promotedRes = 'hit';
    misses[1].rerolled = true;
    combat.wsWolfteethUsed = true;
    if (typeof consumeTeamEquipOne === 'function') {
      consumeTeamEquipOne(teamKey, 'ws_e3', '늑대 이빨 목걸이: 실패 1개 폐기 · 1개 일반 성공 전환');
    }
    if (combat.mode === 'ranged') {
      if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
      if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
    }
    if (typeof renderCombat === 'function') renderCombat();
    if (typeof toast === 'function') toast('늑대 이빨 목걸이 발동! 실패 1개 폐기 → 1개 일반 성공 전환 (TP당 1회)');
  };

  // 울프 스카웃 룬 프리스트 스칼드 [룬 점술 (Cast the Runes)] 3D6 자동 굴림
  window.rollImp2CastRunes = function (teamKey) {
    const t = state && state.teams && state.teams[teamKey];
    if (!t) return;
    const st = extGetStore(t);
    const r = [1, 2, 3].map(() => (typeof rollD6 === 'function' ? rollD6() : Math.floor(Math.random() * 6) + 1));
    const tpMap = { 1: 0, 2: 0, 3: 0, 4: 0 };
    let hasHigh = false;
    r.forEach(v => {
      if (v >= 1 && v <= 4) tpMap[v] += 1;
      else hasHigh = true;
    });
    st.wsRunesRolled = true;
    st.wsRuneRolls = r;
    st.wsRuneTp1 = tpMap[1];
    st.wsRuneTp2 = tpMap[2];
    st.wsRuneTp3 = tpMap[3];
    st.wsRuneTp4 = tpMap[4];
    st.wsRuneCpBonus = hasHigh ? 1 : 0;
    if (hasHigh) t.cp = (t.cp || 0) + 1;
    if (typeof addBattleLog === 'function') {
      addBattleLog(`[룬 점술] 3D6 결과 (${r.join(', ')}) → TP1:${tpMap[1]} TP2:${tpMap[2]} TP3:${tpMap[3]} TP4:${tpMap[4]} 무료 재굴림${hasHigh ? ' + 1 CP 즉시 획득!' : ''}`);
    }
    if (typeof saveState === 'function') saveState();
    if (typeof renderTracker === 'function') renderTracker();
    if (typeof toast === 'function') {
      toast(`룬 점술 3D6 = [${r.join(', ')}]${hasHigh ? ' · 5-6 등장으로 +1 CP 획득!' : ''}`);
    }
  };

  // 스카웃 스쿼드 [전진 정찰 (Forward Scouting)] 최대 6회 옵션 관리
  const SCT_FS_OPTIONS = [
    { id: 'redeploy', label: '재배치 조정', max: 1, short: '요원 1/3(3명) 재배치' },
    { id: 'reposition', label: '전진 이동', max: 2, short: '드롭존 3" 내 무료 재배치' },
    { id: 'trip_alarm', label: '경보선', max: 2, short: 'TP1~2 마커 2" 내 적 색적' },
    { id: 'booby_trap', label: '부비 트랩', max: 1, short: '접촉 시 2D3 피해·행동 종료' },
    { id: 'tactical', label: '전술 기동', max: 1, short: '전투당 2회 갬빗 아군 +1 APL' },
    { id: 'diversion', label: '양동 작전', max: 1, short: '전투당 1회 끝선 6" 적 -1 APL' },
    { id: 'devise', label: '작전 수립', max: 1, short: '즉시 +1 CP 획득' },
    { id: 'designate', label: '표적 지정', max: 1, short: '지정 적 공격 시 균형(재굴림 1)' },
    { id: 'spy', label: '첩보', max: 1, short: '상대 전술 임무(Tac Op) 공개' }
  ];

  window.cycleImp2ScoutForwardOption = function (teamKey, optId) {
    const t = state && state.teams && state.teams[teamKey];
    if (!t) return;
    const opt = SCT_FS_OPTIONS.find(x => x.id === optId);
    if (!opt) return;
    const st = extGetStore(t);
    if (!st.fsCounts || typeof st.fsCounts !== 'object') st.fsCounts = {};
    const totalUsed = Object.values(st.fsCounts).reduce((a, b) => a + (Number(b) || 0), 0);
    const cur = Number(st.fsCounts[optId]) || 0;
    let next = cur + 1;
    if (next > opt.max || (totalUsed >= 6 && cur > 0)) {
      next = 0;
    } else if (totalUsed >= 6) {
      if (typeof toastWarn === 'function') toastWarn('전진 정찰은 총 최대 6회까지 선택할 수 있습니다. 기존 항목을 눌러 초기화하세요.');
      return;
    }
    st.fsCounts[optId] = next;
    if (optId === 'tactical') st.fsTacticalRem = next > 0 ? 2 : 0;
    if (optId === 'diversion') st.fsDiversionRem = next > 0 ? 1 : 0;
    if (optId === 'devise' && next === 1 && !st.fsDeviseCpGiven) {
      st.fsDeviseCpGiven = true;
      t.cp = (t.cp || 0) + 1;
      if (typeof toast === 'function') toast('작전 수립 선택! 즉시 +1 CP 획득');
    } else if (typeof toast === 'function') {
      toast(`전진 정찰 [${opt.label}]: ${next}/${opt.max}`);
    }
    if (typeof saveState === 'function') saveState();
    if (typeof renderTracker === 'function') renderTracker();
  };

  // ==========================================================================
  // 3. registerFactionPack 등록
  // ==========================================================================
  registerFactionPack({
    weapons: W_IMP2,

    // ------------------------------------------------------------------------
    // 커스텀 36x36 팩션 엠블럼 SVG
    // ------------------------------------------------------------------------
    icons: {
      // 래틀링: 저격 조준경 십자선 + 쌍단검 & 보급 별
      ratlings: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="18" cy="18" r="11" stroke="currentColor" stroke-width="1.8" fill="currentColor" fill-opacity="0.14"/>
        <circle cx="18" cy="18" r="5.5" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 2"/>
        <path d="M18 3.5V11.5M18 24.5V32.5M3.5 18H11.5M24.5 18H32.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <circle cx="18" cy="18" r="2" fill="currentColor"/>
        <path d="M10.5 10.5L13 13M25.5 10.5L23 13M10.5 25.5L13 23M25.5 25.5L23 23" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,
      // 스카웃 스쿼드: 공식 엠블럼 기반 역삼각 해골 + 교차 컴뱃 블레이드
      scout_squad: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 7L30 7L18 30L6 7Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M10 10L25 27M26 10L11 27" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M13.5 14C13.5 11.4 15.4 9.5 18 9.5C20.6 9.5 22.5 11.4 22.5 14C22.5 15.9 21.5 17.2 20.5 18V20.5H15.5V18C14.5 17.2 13.5 15.9 13.5 14Z" fill="#0e121b" stroke="currentColor" stroke-width="1.6"/>
        <circle cx="16.3" cy="14.3" r="1.1" fill="currentColor"/><circle cx="19.7" cy="14.3" r="1.1" fill="currentColor"/>
        <path d="M16.8 18.5V20.5M19.2 18.5V20.5" stroke="currentColor" stroke-width="1.2"/>
      </svg>`,
      // 울프 스카웃: 공식 엠블럼 기반 쌍두 늑대 실루엣 + 폭풍 룬 별
      wolf_scouts: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 8H31L18 31L5 8Z" fill="currentColor" fill-opacity="0.13" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M18 14L14 10L11 14L7 17L10 20L14 19L16 22" fill="#0e121b" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M18 14L22 10L25 14L29 17L26 20L22 19L20 22" fill="#0e121b" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M18 17.5L19.4 21L22.5 22L19.4 23L18 26.5L16.6 23L13.5 22L16.6 21L18 17.5Z" fill="currentColor"/>
        <circle cx="13.2" cy="15.4" r="0.9" fill="currentColor"/><circle cx="22.8" cy="15.4" r="0.9" fill="currentColor"/>
      </svg>`
    },

    // ------------------------------------------------------------------------
    // 팩션 로스터 데이터 (3개 팩션)
    // ------------------------------------------------------------------------
    factions: {
      // 1) 래틀링 (Ratlings)
      ratlings: {
        id: 'ratlings', army: 'imperium', name: '래틀링', eng: 'Ratlings', tag: '아스트라 밀리타룸', color: '#65a30d',
        minSize: 11, maxSize: 11, leaderMode: 'fixed',
        ruleSummary: '도주(적 운용 종료 시 무료 질주) · 불그린/오그린 최대 3명 합류(미편성당 0 CP 플로이) · 장비 5종 선택',
        ruleText: '픽서(필수) + 10명 선택 (총 11명 · 불그린/오그린 합계 최대 3명 · 미사용 슬롯당 무료 플로이 1회)',
        recommended: [
          'rat_fixer', 'rat_bullgryn', 'rat_bullgryn', 'rat_ogryn',
          'rat_big_shot', 'rat_bomber', 'rat_hardbit', 'rat_raider',
          'rat_sneak', 'rat_spotter', 'rat_vox_thief'
        ],
        leaders: [{
          key: 'rat_fixer', name: '래틀링 픽서', role: '리더', w: 7, apl: 2, sv: '5+', m: '5"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['도주', '군수부 인맥(장비+1)', '표적 지정(살상 5+)'], customAlert: '', customCond: '' },
          slots: [{
            id: 'main', label: '주무기 선택', selected: 'sniper',
            options: [
              { id: 'sniper', label: '스나이퍼 라이플 (거치 2+)', weapons: [W_IMP2.ratSniperRifle2] },
              { id: 'battle', label: '배틀 라이플 (2+)', weapons: [W_IMP2.ratFixerBattleRifle] }
            ]
          }],
          fixedWeapons: [W_IMP2.ratFists]
        }],
        pool: [
          {
            key: 'rat_bullgryn', name: '불그린', role: '중장갑 탱커 ★', w: 16, apl: 2, sv: '4+', m: '6"', duplicate: true, maxCount: 3,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['방패(슬랩 SV3+/브루트 2막기)', '거구', '우둔함'], customAlert: '', customCond: '' },
            slots: [
              {
                id: 'weapon', label: '주무장 선택', selected: 'maul',
                options: [
                  { id: 'maul', label: '파워 몰 (4A 3+ 4/6 충격)', weapons: [W_IMP2.ratPowerMaul] },
                  { id: 'gauntlet', label: '그레네디어 건틀릿 (폭발 2")', weapons: [W_IMP2.ratGrenadierGauntlet] }
                ]
              },
              {
                id: 'shield', label: '방패 선택', selected: 'slab',
                options: [
                  { id: 'slab', label: '슬랩실드 (SV 3+ 강화)', weapons: [W_IMP2.ratSlabshield] },
                  { id: 'brute', label: '브루트 실드 (근접 막기 2상쇄)', weapons: [W_IMP2.ratBruteShield] }
                ]
              }
            ],
            fixedWeapons: []
          },
          {
            key: 'rat_ogryn', name: '오그린', role: '돌격 괴력 ★', w: 16, apl: 2, sv: '5+', m: '6"', duplicate: true, maxCount: 3,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['총검 돌격(D3+1)', '거구', '우둔함'], customAlert: '총검 돌격: 돌격 완료 시 장악 범위 내 적 1명에게 D3+1 피해!', customCond: '이번 행동에서 돌격(Charge)을 마쳤습니까?' },
            slots: [], fixedWeapons: [W_IMP2.ratRipperGun, W_IMP2.ratBayonet]
          },
          {
            key: 'rat_battlemutt', name: '배틀머트', role: '경보 군견', w: 4, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['조기 경보(6" 내 아군 회피)', '야수'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratBite]
          },
          {
            key: 'rat_big_shot', name: '빅 샷', role: '대전차 저격', w: 6, apl: 2, sv: '5+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['도주', '탱크스토퍼(관통 1·궤멸 4)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratTankstopper, W_IMP2.ratFists]
          },
          {
            key: 'rat_bomber', name: '봄버', role: '폭파 · 함정', w: 6, apl: 2, sv: '4+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['도주', '인계철선(×2 · APL-1)', '강화 지뢰(2D3+3)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratExplosiveArsenal, W_IMP2.ratSniperRifle3, W_IMP2.ratBionicArm]
          },
          {
            key: 'rat_hardbit', name: '하드비트', role: '매복 근접', w: 6, apl: 2, sv: '5+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['도주', '사냥꾼(은폐 돌격)', '매복 대기(선제 반격)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratBattleRifle, W_IMP2.ratCombatKnife]
          },
          {
            key: 'rat_raider', name: '레이더', role: '고지 기동', w: 6, apl: 2, sv: '5+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['도주', '슬링샷(1AP 6" 도약)', '갈고리 닻(등반 2")'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratSuppressedSniper, W_IMP2.ratDagger]
          },
          {
            key: 'rat_sneak', name: '스니크', role: '은폐 암살', w: 6, apl: 2, sv: '5+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['광학 조준(차폐 무시·살상 5+)', '회피(적 행동 인터럽트 질주)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratSuppressedSniper, W_IMP2.ratFists]
          },
          {
            key: 'rat_sniper', name: '스나이퍼', role: '저격수', w: 6, apl: 2, sv: '5+', m: '5"', duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['도주', '정밀 저격(거치 2+)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratSniperRifle2, W_IMP2.ratFists]
          },
          {
            key: 'rat_spotter', name: '스포터', role: '관측 지원', w: 6, apl: 2, sv: '5+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['도주', '관측(3" 내 저밀도 색적·차폐 무시)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratSniperRifle3, W_IMP2.ratFists]
          },
          {
            key: 'rat_stashmaster', name: '스태시마스터', role: '보급 · 미션', w: 6, apl: 2, sv: '5+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['도주', '재빠른 손놀림(미션 -1AP)', '풍부한 비축(탄약함+1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratSniperRifle3, W_IMP2.ratFists]
          },
          {
            key: 'rat_vox_thief', name: '복스-시프', role: '통신 · APL', w: 6, apl: 2, sv: '5+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['도주', '통신 감청(6" 내 APL+1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.ratSniperRifle3, W_IMP2.ratFists]
          }
        ]
      },

      // 2) 스카웃 스쿼드 (Scout Squad)
      scout_squad: {
        id: 'scout_squad', army: 'imperium', name: '스카웃 스쿼드', eng: 'Scout Squad', tag: '아뎁투스 아스타르테스', color: '#2563eb',
        minSize: 9, maxSize: 9, leaderMode: 'fixed',
        ruleSummary: '전진 정찰(배치 후 최대 6회 전술 옵션) · 서전트 아스타르테스 2연타 & 전장 전역 APL+1 · 중화기 양각대',
        ruleText: '스카웃 서전트(필수) + 8명 선택 (총 9명 · 워리어 외 각 병종 최대 1명)',
        recommended: [
          'sct_sergeant', 'sct_heavy_hb', 'sct_heavy_ml', 'sct_hunter',
          'sct_sniper', 'sct_tracker', 'sct_warrior', 'sct_warrior', 'sct_warrior'
        ],
        leaders: [{
          key: 'sct_sergeant', name: '스카웃 서전트', role: '리더', w: 11, apl: 3, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['전진 정찰', '지도와 경험(전역 APL+1)', '아스타르테스'], customAlert: '', customCond: '' },
          slots: [{
            id: 'kit', label: '무장 세트 선택', selected: 'chainsword',
            options: [
              { id: 'chainsword', label: '볼트 피스톨 & 체인소드', weapons: [W_IMP2.sctBoltPistol, W_IMP2.sctChainsword] },
              { id: 'shotgun', label: '아스타르테스 샷건 & 피스트', weapons: [W_IMP2.sctShotgun, W_IMP2.sctSgtFists] },
              { id: 'boltgun', label: '볼트건 & 피스트', weapons: [W_IMP2.sctBoltgun, W_IMP2.sctSgtFists] }
            ]
          }],
          fixedWeapons: []
        }],
        pool: [
          {
            key: 'sct_heavy_hb', name: '헤비 거너 (헤비 볼터)', role: '중화기', w: 10, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['전진 정찰', '중화기 양각대(집요/혹독)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.sctHeavyBolter, W_IMP2.sctBoltPistol, W_IMP2.sctFists]
          },
          {
            key: 'sct_heavy_ml', name: '헤비 거너 (미사일 런처)', role: '중화기', w: 10, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['전진 정찰', '중화기 양각대(집요/혹독)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.sctMissileLauncher, W_IMP2.sctBoltPistol, W_IMP2.sctFists]
          },
          {
            key: 'sct_hunter', name: '스카웃 헌터', role: '기동 암살', w: 10, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['전진 정찰', '갈고리 발사기(등반 2")', '갈고리 강습(살상 3+)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.sctBoltPistol, W_IMP2.sctCombatBlade]
          },
          {
            key: 'sct_sniper', name: '스카웃 스나이퍼', role: '저격', w: 10, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['전진 정찰', '스나이퍼 위장 망토(포화 무시)', '광학 조준(차폐 무시)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.sctSniperRifle, W_IMP2.sctBoltPistol, W_IMP2.sctFists]
          },
          {
            key: 'sct_tracker', name: '스카웃 트래커', role: '스캔 지원', w: 10, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['전진 정찰', '적 추적(8" 저밀도 색적)', '오스펙스 스캔(8" 차폐 무시)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.sctBoltgun, W_IMP2.sctFists]
          },
          {
            key: 'sct_warrior', name: '스카웃 워리어', role: '정찰 보병', w: 10, apl: 2, sv: '4+', m: '6"', duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['전진 정찰', '적응형 장비(연막·섬광탄 무료)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'kit', label: '무장 세트 선택', selected: 'shotgun',
              options: [
                { id: 'shotgun', label: '아스타르테스 샷건 & 피스트', weapons: [W_IMP2.sctShotgun, W_IMP2.sctFists] },
                { id: 'boltgun', label: '볼트건 & 피스트', weapons: [W_IMP2.sctBoltgun, W_IMP2.sctFists] },
                { id: 'blade', label: '볼트 피스톨 & 컴뱃 블레이드', weapons: [W_IMP2.sctBoltPistol, W_IMP2.sctCombatBlade] }
              ]
            }],
            fixedWeapons: []
          }
        ]
      },

      // 3) 울프 스카웃 (Wolf Scouts)
      wolf_scouts: {
        id: 'wolf_scouts', army: 'imperium', name: '울프 스카웃', eng: 'Wolf Scouts', tag: '스페이스 울프', color: '#38bdf8',
        minSize: 6, maxSize: 6, leaderMode: 'fixed',
        ruleSummary: '원소의 폭풍(6" 마커 완전 내부 버프·은폐 돌격) · 사냥하는 아스타르테스(2회 사격/근접·은폐 대응) · 펜리시안 울프 동행',
        ruleText: '팩 리더 + 펜리시안 울프(필수 1마리) + 스페셜리스트/헌터 4명 선택 (총 6명)',
        recommended: [
          'ws_pack_leader', 'ws_fenrisian_wolf', 'ws_fangbearer',
          'ws_frosteye', 'ws_gunner', 'ws_rune_priest'
        ],
        leaders: [{
          key: 'ws_pack_leader', name: '울프 스카웃 팩 리더', role: '리더', w: 13, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['원소의 폭풍', '사냥하는 아스타르테스', '늑대의 교활함(주도권 재굴림)', '백전노장(1W 생존)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP2.wsPlasmaPistol, W_IMP2.wsPowerWeapon]
        }],
        pool: [
          {
            key: 'ws_fenrisian_wolf', name: '펜리시안 울프', role: '필수 야수', w: 9, apl: 2, sv: '5+', m: '8"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['본능적 포식자(은폐 돌격)', '덮치기(전략 갬빗 무료 돌격)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.wsFangs]
          },
          {
            key: 'ws_fangbearer', name: '팽베어러', role: '의무 · 치유', w: 13, apl: 3, sv: '3+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: true, tags: ['원소의 폭풍', '사냥하는 아스타르테스', '영적 의술(전원 부상 무시)', '치유 연고(D3+3)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.wsAbsolvorPistol, W_IMP2.wsCombatBlade5]
          },
          {
            key: 'ws_frosteye', name: '프로스트아이', role: '은폐 저격 · 엄호', w: 13, apl: 3, sv: '3+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['원소의 폭풍', '사냥하는 아스타르테스', '폭풍 속 처형(은폐 엄호)', '사냥꾼의 감각(중상/포화)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.wsInstigatorCarbine, W_IMP2.wsCombatBlade4]
          },
          {
            key: 'ws_gunner', name: '울프 스카웃 거너', role: '플라즈마 화력', w: 13, apl: 3, sv: '3+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['원소의 폭풍', '사냥하는 아스타르테스', '폭풍의 분노(맹공·과열 제거)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.wsPlasmaGun, W_IMP2.wsCombatBlade4]
          },
          {
            key: 'ws_rune_priest', name: '룬 프리스트 스칼드', role: '사이커', w: 13, apl: 3, sv: '3+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['원소의 폭풍', '사냥하는 아스타르테스', '사이커', '룬 점술(3D6 무료 재굴림/CP)', '폭풍 소환(마커 이동/차폐)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.wsBoltPistol, W_IMP2.wsJawsWorldWolf, W_IMP2.wsThunderclap, W_IMP2.wsRunicStave]
          },
          {
            key: 'ws_trapmaster', name: '트랩마스터', role: '지뢰 · 공작', w: 13, apl: 3, sv: '3+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['원소의 폭풍', '사냥하는 아스타르테스', '헤이와이어 지뢰(2D3+3 / 폭풍 D3+6)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.wsPlasmaPistol, W_IMP2.wsCombatBlade5]
          },
          {
            key: 'ws_hunter', name: '울프 스카웃 헌터', role: '근접 사냥꾼', w: 13, apl: 3, sv: '3+', m: '7"', duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['원소의 폭풍', '사냥하는 아스타르테스', '거친 기질(폭풍 내 중상)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_IMP2.wsPlasmaPistol, W_IMP2.wsCombatBlade5]
          }
        ]
      }
    },

    // ------------------------------------------------------------------------
    // 특성 용어집 (TRAIT_GLOSSARY) — 모든 tags & 배너 규칙 팝업 100% 완비
    // ------------------------------------------------------------------------
    traits: {
      // 래틀링
      '도주': '래틀링 팩션 규칙(Scarper): 각 적 요원의 운용이 끝난 직후(TP 마지막 운용 제외), 아직 이번 TP에 도주하지 않은 아군 래틀링 1명(불그린·오그린·스니크 제외)이 즉시 무료 질주(Dash)를 수행할 수 있습니다. 모든 적 시야 밖이 아닌 한 적 3" 이내로 종료할 수 없습니다.',
      '군수부 인맥(장비+1)': '픽서 고유 규칙: 전투 전 장비 선택 단계에서 일반 4종 대신 1종을 추가해 총 5종의 장비를 선택할 수 있습니다.',
      '표적 지정(살상 5+)': '픽서 전략 갬빗(26.11 에라타): 픽서 시야 내 적 요원 1명을 지정합니다. 이번 전환점 끝까지 아군 래틀링이 해당 적을 라이플(배틀/스나이퍼/탱크스토퍼/소음)로 사격할 때 살상 5+(Lethal 5+)를 얻습니다.',
      '표적 지정 활성': '픽서의 전략 갬빗 [표적 지정]이 활성화된 상태입니다. 지정된 적을 아군 래틀링이 라이플로 사격할 때 살상 5+(Lethal 5+)가 적용됩니다.',
      '방패(슬랩 SV3+/브루트 2막기)': '불그린 방패 규칙: 슬랩실드 장착 시 방호 수치가 SV 3+로 향상됩니다. 브루트 실드 장착 시 근접전·반격에서 막기 1회로 상대의 미해결 성공 2개를 동시에 상쇄합니다.',
      '거구': '불그린·오그린 규칙(Brute): 은폐 명령일 때 상대가 유효 대상을 선택하는 판정에서 저밀도 엄폐 지형으로 엄폐 상태가 될 수 없습니다(단, 엄폐 방호 자체는 유지됩니다).',
      '우둔함': '불그린·오그린 규칙(Slow-witted): 마커 줍기(Pick Up Marker) 및 미션 행동(돌파·해치 조작 제외) 수행 시 AP 비용이 +1 추가됩니다.',
      '총검 돌격(D3+1)': '오그린 고유 규칙: 돌격(Charge) 행동을 마칠 때마다 장악 범위(1") 내 적 1명에게 즉시 D3+1 피해를 입힙니다.',
      '조기 경보(6" 내 아군 회피)': '배틀머트 고유 규칙(TP당 1회): 적이 이동하거나 배치되는 행동 직후(총력전 단계 밖 포함) 끼어들어, 배틀머트 6" 이내이자 해당 적 2" 이내인 모든 아군 래틀링(오그린/불그린 제외)이 즉시 무료 질주 또는 후퇴(최대 3")를 수행합니다.',
      '야수': '배틀머트 규칙: 돌격·질주·후퇴·근접·재배치 행동만 수행할 수 있으며, 데이터카드 외 무기를 사용할 수 없습니다.',
      '탱크스토퍼(관통 1·궤멸 4)': '빅 샷의 대구경 대전차 저격총: 거치 사격 시 2+ 명중·관통 1·중상·궤멸 4로 스페이스 마린과 괴수를 단번에 꿰뚫습니다.',
      '인계철선(×2 · APL-1)': '봄버 고유 규칙: 전투 전 아군 진영 내부에 인계철선 마커 2개를 배치합니다(마커·출입구 2" 초과). 적이 최초로 장악 범위(1")에 닿으면 마커를 제거하고 다음 운용 끝까지 APL -1을 부여하며 진행 중이던 행동을 즉시 종료시킵니다.',
      '강화 지뢰(2D3+3)': '봄버 고유 규칙: 공용 장비 [지뢰] 선택 시 피해가 D3+3 대신 2D3+3으로 강화되며, 아군 래틀링(오그린/불그린 제외)은 지뢰를 밟아도 기폭되지 않습니다.',
      '사냥꾼(은폐 돌격)': '하드비트 고유 규칙: 은폐 명령 상태로도 돌격(Charge)할 수 있으며, 은폐 돌격을 수행한 운용 끝까지 전투 단검이 ATK +1(4A) 및 무자비(Brutal)를 얻습니다.',
      '매복 대기(선제 반격)': '하드비트 고유 규칙: 저밀도 또는 고밀도 지형이 장악 범위(1") 안에 있을 때 근접 반격(Retaliate)을 수행하면 공격자보다 먼저 첫 공격 주사위를 해결합니다.',
      '슬링샷(1AP 6" 도약)': '레이더 고유 행동(1 AP): 시야 내 6" 이내 지형 지점을 지정해 그 수평 6" 완전 내부로 모델을 옮깁니다(적 장악 범위 불가 · 재배치로 취급되어 사격/돌격/후퇴와 병행 불가).',
      '갈고리 닻(등반 2")': '레이더 고유 규칙: 위로 등반할 때 실제 수직 높이와 무관하게 수직 이동 거리를 2"로 계산합니다.',
      '광학 조준(차폐 무시·살상 5+)': '스니크 고유 행동(1 AP): 다음 운용 시작까지 사격 시 적이 차폐 상태가 되지 않으며, 거치 소음 스나이퍼 라이플에 살상 5+(Lethal 5+)가 부여됩니다.',
      '회피(적 행동 인터럽트 질주)': '스니크 고유 규칙(TP당 1회): 도주 대신, 적이 행동을 마친 직후 끼어들어 즉시 무료 질주(Dash)를 수행할 수 있습니다.',
      '정밀 저격(거치 2+)': '스나이퍼 데이터카드: 거치 사격 시 2+ 명중·궤멸 3 화력으로 저격 라인을 압도합니다.',
      '관측(3" 내 저밀도 색적·차폐 무시)': '스포터 지원 행동(1 AP): 시야 내 적 1명을 지정합니다. 이번 전환점 끝까지 스포터 3" 내 아군 래틀링이 해당 적 사격 시 저밀도 색적(Seek Light)을 얻고 대상은 차폐될 수 없습니다.',
      '재빠른 손놀림(미션 -1AP)': '스태시마스터 고유 규칙: 운용당 1회 마커 줍기/배치 또는 미션 행동의 AP 비용을 1 할인합니다.',
      '풍부한 비축(탄약함+1)': '스태시마스터 고유 규칙: 공용 장비 [탄약 보관함] 선택 시 마커 1개를 추가로 배치합니다(총 2개).',
      '통신 감청(6" 내 APL+1)': '복스-시프 지원 행동(1 AP): 시야 내 6" 이내 아군 래틀링 1명의 APL을 다음 운용 끝까지 +1 증가시킵니다.',

      // 스카웃 스쿼드
      '전진 정찰': '스카웃 스쿼드 팩션 규칙(Forward Scouting): 요원 배치 단계 종료 시 공식 9종 옵션 중 최대 6회를 골라 해결합니다(재배치 조정1·전진 이동2·경보선2·부비 트랩1·전술 기동1·양동 작전1·작전 수립1·표적 지정1·첩보1).',
      '지도와 경험(전역 APL+1)': '스카웃 서전트 고유 규칙(26.04 에라타): 운용당 1회 킬존 전역의 다른 아군 스카웃 스쿼드 요원 1명을 선택해 다음 운용 끝까지 APL +1을 부여합니다.',
      '아스타르테스': '스카웃 서전트 고유 규칙: 운용 중 사격 2회(아스타르테스 샷건·볼트 피스톨·볼트건 중 최소 1회 포함) 또는 근접 2회를 수행할 수 있으며, 명령과 무관하게 대응(Counteract)할 수 있습니다.',
      '중화기 양각대(집요/혹독)': '헤비 거너 고유 규칙(26.04 에라타): 이번 운용에서 이동하지 않았거나 대응 사격 중일 때 데이터카드 무기에 집요(Ceaseless) 부여; 이미 집요가 있다면(예: 매복 플로이) 혹독(Relentless)으로 승격됩니다. 사격 후 이동 제한 없음.',
      '갈고리 발사기(등반 2")': '스카웃 헌터 고유 규칙: 위로 등반할 때 수직 거리를 2"로 계산합니다.',
      '갈고리 강습(살상 3+)': '스카웃 헌터 고유 규칙: 돌격 중 등반·낙하·점프하거나 고지 지형 아래를 통과하면 이번 운용 끝까지 근접 무기에 살상 3+(Lethal 3+)가 부여됩니다!',
      '스나이퍼 위장 망토(포화 무시)': '스카웃 스나이퍼 고유 규칙: 피격 시 포화(Saturate) 규칙을 무시하며, 엄폐 방호 가능 시 추가 일반 방호 1개 또는 엄폐 방호 1개를 결정적 방호로 보전합니다(고지 강화 엄폐와 비누적).',
      '광학 조준(차폐 무시)': '스카웃 스나이퍼 고유 행동(1 AP): 다음 운용 시작까지 사격 시 적이 차폐 상태가 될 수 없습니다.',
      '적 추적(8" 저밀도 색적)': '스카웃 트래커 고유 행동(1 AP): 8" 이내 적 1명을 지정해 이번 전환점 끝까지 아군 스카웃 스쿼드의 사격에 저밀도 색적(Seek Light)을 부여합니다.',
      '오스펙스 스캔(8" 차폐 무시)': '스카웃 트래커 고유 행동(1 AP): 다음 운용 시작(또는 무력화)까지 트래커 8" 내 적을 아군이 사격할 때 차폐 불가. 광학 조준 중인 스나이퍼라면 저밀도 색적까지 추가됩니다.',
      '적응형 장비(연막·섬광탄 무료)': '스카웃 워리어 고유 규칙: 전환점당 각 1회, 아군 워리어 1명이 연막탄·섬광탄 행동을 장비 횟수 차감 없이 수행할 수 있습니다.',

      // 울프 스카웃
      '원소의 폭풍': '울프 스카웃 팩션 규칙(Elemental Storm · 26.08 에라타): 매 전환점 전략 갬빗으로 폭풍 마커를 전장 어디든 재배치합니다. 마커 수평 6" 완전 내부에 있으면 [폭풍 완전 내부(wholly within STORM)]로 간주되며(밀폐전 벽 관통 불가), 아군은 폭풍 완전 내부에서 종료한다면 은폐 명령으로도 돌격할 수 있습니다.',
      '사냥하는 아스타르테스': '울프 스카웃 팩션 규칙(Hunting Astartes): 운용 중 사격 2회(둘 다 플라즈마면 2번째 +1 AP · 사이킥 2연사 불가) 또는 근접 2회 가능. 명령 무관 대응 가능하며, 폭풍 완전 내부 대응 시 먼저 명령을 바꾸거나 행동 대신 명령 변경만 수행할 수 있습니다.',
      '늑대의 교활함(주도권 재굴림)': '팩 리더 고유 규칙: 전투당 1회, 팩 리더가 전장에 생존해 있다면 주도권 굴림 직후 내 주사위를 재굴림할 수 있습니다.',
      '백전노장(1W 생존)': '팩 리더 고유 규칙: 전투 중 최초로 무력화될 때 무력화되지 않고 체력 1W로 생존하며, 해당 행동 동안 추가 무력화 불가 & 남은 공격 주사위 전부 폐기(단, 행동 종료 시 반격 플로이·야만적 투사 사용 불가).',
      '본능적 포식자(은폐 돌격)': '펜리시안 울프 규칙: 돌격·질주·후퇴·근접·엄호·재배치만 가능하고 데이터카드 외 무기 사용 불가. 상시 은폐 상태로도 돌격(Charge)할 수 있습니다(60×35mm 베이스 회전 거리 포함).',
      '덮치기(전략 갬빗 무료 돌격)': '펜리시안 울프 전략 갬빗(전투당 1회): APL 2 이상일 때 무료 돌격·후퇴·재배치를 수행합니다. 사용 시 다음 운용 끝까지 APL -1 및 해당 이동 행동 불가.',
      '영적 의술(전원 부상 무시)': '팽베어러 고유 규칙: 팽베어러를 로스터에 편성했다면 전투 내내(팽베어러가 쓰러진 뒤에도!) 펜리시안 울프를 제외한 모든 아군 울프 스카웃이 부상(Injured)으로 인한 능력치·무기 페널티를 무시합니다.',
      '치유 연고(D3+3)': '팽베어러 고유 행동(1 AP · 26.08 에라타 TP당 1회): 장악 범위 내 아군 울프 스카웃 1명의 체력을 D3+3 회복합니다(적 장악 범위 내 사용 불가).',
      '폭풍 속 처형(은폐 엄호)': '프로스트아이 고유 규칙: 폭풍 완전 내부에 있을 때 킬존 종류와 무관하게 엄호(Guard) 행동을 수행할 수 있으며, 은폐 명령 상태에서도 엄호가 가능합니다!',
      '사냥꾼의 감각(중상/포화)': '프로스트아이 고유 행동(1 AP): 다음 운용 시작까지 인스티게이터 볼트 카빈에 [중상] 또는 [포화 + 적 차폐 무시] 중 1종을 부여합니다.',
      '폭풍의 분노(맹공·과열 제거)': '울프 스카웃 거너 고유 규칙: 폭풍 완전 내부에 있을 때 플라즈마 건 모든 프로필이 맹공(Punishing)을 얻고, 과충전 프로필의 과열(Hot) 규칙이 완전히 사라집니다!',
      '사이커': '워프의 힘을 다루는 사이커 요원입니다. 대-사이커(Anti-Psyker) 무기나 신앙의 방패 규칙의 대상이 됩니다.',
      '룬 점술(3D6 무료 재굴림/CP)': '룬 프리스트 스칼드 고유 규칙(26.08 에라타): 전투 시작 전 3D6을 굴려 1~4 눈마다 해당 전환점(TP 1~4)에서 지휘 재굴림을 0 CP로 1회 사용하며, 5~6 눈이 1개 이상 나오면 즉시 +1 CP를 얻습니다.',
      '폭풍 소환(마커 이동/차폐)': '룬 프리스트 스칼드 사이킥 행동(1 AP): 폭풍 마커를 전장 어디든 재설치하거나, 아군 1명을 지정해 다음 운용 시작까지 폭풍 완전 내부·활성 적 3" 초과 시 차폐(Obscured) 상태를 부여합니다.',
      '헤이와이어 지뢰(2D3+3 / 폭풍 D3+6)': '트랩마스터 고유 규칙: 지뢰 마커를 운반·배치합니다. 트랩마스터 외 다른 요원이 장악 범위(1")에 닿으면 마커 제거, 다음 운용 끝까지 APL -1, 2D3+3 피해(폭풍 마커 6" 완전 내부면 D3+6 피해!), 진행 중 행동 즉시 종료.',
      '거친 기질(폭풍 내 중상)': '울프 스카웃 헌터 고유 규칙: 폭풍 완전 내부에 있을 때 장착한 모든 무기(플라즈마 피스톨·컴뱃 블레이드)에 중상(Severe)이 부여됩니다.'
    },

    // ------------------------------------------------------------------------
    // 선택 옵션 1줄 요약 (FACTION_OPTION_SUMMARIES)
    // ------------------------------------------------------------------------
    optionSummaries: {
      '표적 지정 활성': '픽서 지정 적 라이플 사격 시 살상 5+ 자동 적용',
      '폭풍 완전 내부': '원소의 폭풍 마커 수평 6" 완전 내부 — 은폐 돌격·장비·특수능력 활성화',
      '중상 (사냥꾼의 감각)': '프로스트아이 인스티게이터 볼트 카빈에 중상(Severe) 부여',
      '포화+차폐무시 (사냥꾼의 감각)': '프로스트아이 인스티게이터 볼트 카빈에 포화(Saturate) + 차폐 무시 부여'
    },

    weaponRulePatterns: [],

    // ------------------------------------------------------------------------
    // 교전 모달 인터랙티브 특성 (FACTION_COMBAT_ABILITIES)
    // ------------------------------------------------------------------------
    combatAbilities: [
      // 래틀링
      {
        id: 'rat_target_desig', factionId: 'ratlings', phase: 'attack', mode: 'ranged',
        name: '픽서: 표적 지정 (살상 5+)',
        effect: '픽서가 전략 갬빗으로 지정한 적을 라이플로 사격할 때 살상 5+(Lethal 5+)를 적용합니다.',
        restriction: '픽서 생존 & 전략 갬빗 지정 대상 · 라이플 무기 사격 시',
        confirmQuestion: '이 적이 픽서의 [표적 지정] 대상이며 라이플로 사격 중입니까?',
        maxPerTp: null,
        match: (ctx) => {
          const prof = combat && combat.profiles && combat.profiles[combat.selProfIdx];
          return isRatlingRifle(prof);
        },
        apply: () => {
          if (combat) {
            combat.extraLethal = 5;
            combat.atkDice.forEach(d => { if (!d.auto && !d.discarded && d.val >= 5) d.res = 'crit'; });
            if (combat.mode === 'ranged') applyObscuredModifier();
            if (combat.defRolled) calcShootingDamage();
          }
          toast('픽서 표적 지정 발동! 라이플 살상 5+ 적용');
        }
      },
      {
        id: 'rat_sneak_optics', factionId: 'ratlings', phase: 'attack', mode: 'ranged',
        name: '스니크: 광학 조준 (차폐 무시·살상 5+)',
        effect: '적 차폐를 무시하며, 거치 소음 스나이퍼 라이플에 살상 5+를 적용합니다.',
        restriction: '스니크 본인 · 광학 조준(1 AP) 활성 중',
        confirmQuestion: '스니크가 [광학 조준(1 AP)] 효과를 유지 중입니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && (ctx.op.tplKey === 'rat_sneak' || ctx.op.name.includes('스니크')),
        apply: () => {
          if (combat) {
            combat.ignoreObscured = true;
            const prof = combat.profiles && combat.profiles[combat.selProfIdx];
            if (prof && String(prof.name || '').includes('거치')) {
              combat.extraLethal = 5;
              combat.atkDice.forEach(d => { if (!d.auto && !d.discarded && d.val >= 5) d.res = 'crit'; });
            }
            applyObscuredModifier();
            if (combat.defRolled) calcShootingDamage();
          }
          toast('스니크 광학 조준 발동! 차폐 무시(거치 시 살상 5+) 적용');
        }
      },
      {
        id: 'rat_hardbit_wait', factionId: 'ratlings', phase: 'defense', mode: 'melee',
        name: '하드비트: 매복 대기 (선제 반격)',
        effect: '엄폐 지형이 장악 범위 내에 있을 때 근접 반격에서 방어자가 먼저 주사위를 해결합니다.',
        restriction: '하드비트 본인 · 저밀도/고밀도 지형 장악 범위 내',
        confirmQuestion: '하드비트 장악 범위(1") 안에 저밀도 또는 고밀도 지형이 있습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && (ctx.op.tplKey === 'rat_hardbit' || ctx.op.name.includes('하드비트')),
        apply: () => {
          if (combat) combat.meleeFirstTurn = 'def';
          toast('하드비트 매복 대기 발동! 방어자 선제 주사위 해결');
        }
      },

      // 스카웃 스쿼드
      {
        id: 'sct_hunter_grapnel', factionId: 'scout_squad', phase: 'attack', mode: 'melee',
        name: '헌터: 갈고리 강습 (살상 3+)',
        effect: '돌격 중 등반·낙하·점프·고지 하단 통과 시 근접 무기에 살상 3+(Lethal 3+)를 적용합니다.',
        restriction: '스카웃 헌터 본인 · 해당 조건으로 돌격한 운용 중',
        confirmQuestion: '스카웃 헌터가 등반·낙하·점프 또는 고지 하단 통과로 돌격했습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && (ctx.op.tplKey === 'sct_hunter' || ctx.op.name.includes('헌터')),
        apply: () => {
          if (combat) {
            combat.extraLethal = 3;
            combat.atkDice.forEach(d => { if (!d.auto && !d.discarded && d.val >= 3) d.res = 'crit'; });
          }
          toast('갈고리 강습 발동! 근접 살상 3+(Lethal 3+) 적용');
        }
      },
      {
        id: 'sct_sniper_cloak', factionId: 'scout_squad', phase: 'defense', mode: 'ranged',
        name: '스나이퍼: 위장 망토 (포화 무시·엄폐 강화)',
        effect: '상대 포화(Saturate)를 무시하고, 엄폐 시 추가 일반 방호 +1 또는 엄폐 방호 1개를 치명 방호로 승격합니다.',
        restriction: '스카웃 스나이퍼 본인 · 엄폐 상태 시(고지 강화 엄폐와 비누적)',
        confirmQuestion: '스카웃 스나이퍼가 엄폐 상태입니까? 위장 망토(포화 무시 + 엄폐 강화)를 발동할까요?',
        maxPerTp: null,
        match: (ctx) => ctx.op && (ctx.op.tplKey === 'sct_sniper' || ctx.op.name.includes('스나이퍼')) && combat && combat.cover,
        apply: () => {
          if (combat) {
            combat.ployIgnoreSaturate = true;
            combat.extraCoverSaves = (combat.extraCoverSaves || 0) + 1;
          }
          toast('스나이퍼 위장 망토 발동! 포화 무시 + 추가 엄폐 방호 +1');
        }
      },
      {
        id: 'sct_sniper_optics', factionId: 'scout_squad', phase: 'attack', mode: 'ranged',
        name: '스나이퍼: 광학 조준 (차폐 무시)',
        effect: '사격 시 적 요원이 차폐(Obscured) 상태가 될 수 없습니다.',
        restriction: '스카웃 스나이퍼 본인 · 광학 조준(1 AP) 활성 중',
        confirmQuestion: '스카웃 스나이퍼가 [광학 조준(1 AP)] 효과를 유지 중입니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && (ctx.op.tplKey === 'sct_sniper' || ctx.op.name.includes('스나이퍼')),
        apply: () => {
          if (combat) {
            combat.ignoreObscured = true;
            applyObscuredModifier();
            if (combat.defRolled) calcShootingDamage();
          }
          toast('스나이퍼 광학 조준 발동! 적 차폐 무시 적용');
        }
      },

      // 울프 스카웃
      {
        id: 'ws_pack_grizzled', factionId: 'wolf_scouts', phase: 'damage', mode: 'any',
        name: '팩 리더: 백전노장 (1W 생존)',
        effect: '전투 중 최초로 무력화될 피해를 받을 때 체력 1W를 남기고 생존하며 남은 공격 주사위를 모두 폐기합니다.',
        restriction: '팩 리더 본인 · 전투당 1회 (반격/야만적 투사 연계 불가)',
        confirmQuestion: '팩 리더의 전투당 1회 [백전노장]을 발동해 1W로 생존하시겠습니까?',
        maxPerTp: 1,
        match: (ctx) => {
          const st = extGetStore(ctx.team);
          return !st.wsGrizzledUsed && ctx.op && (ctx.op.tplKey === 'ws_pack_leader' || ctx.op.name.includes('팩 리더')) && ctx.dmg >= ctx.op.currentWounds;
        },
        apply: (ctx) => {
          const st = extGetStore(ctx.team);
          st.wsGrizzledUsed = true;
          markTpUsed(ctx.team, 'ws_pack_grizzled');
          const cut = Math.max(0, ctx.dmg - (ctx.op.currentWounds - 1));
          ctx.reduceDmg(cut, '백전노장 발동! 팩 리더가 체력 1W로 생존 · 남은 공격 주사위 폐기');
        }
      },
      {
        id: 'ws_skjald_obscure', factionId: 'wolf_scouts', phase: 'defense', mode: 'ranged',
        name: '룬 프리스트: 폭풍 소환 (차폐 부여)',
        effect: '폭풍 소환으로 지정된 아군이 폭풍 완전 내부·공격자 3" 초과 거리에 있을 때 차폐를 적용합니다.',
        restriction: '폭풍 소환 대상 아군 · 폭풍 완전 내부 & 3" 초과',
        confirmQuestion: '이 아군이 폭풍 소환 지정 대상이며 폭풍 완전 내부·공격자 3" 초과입니까?',
        maxPerTp: null,
        match: () => combat && !combat.obscured && !combat.ployObscured,
        apply: () => {
          if (combat) {
            combat.obscured = true;
            applyObscuredModifier();
            if (combat.defRolled) calcShootingDamage();
          }
          toast('폭풍 소환 발동! 아군 차폐(Obscured) 적용');
        }
      }
    ],

    // ------------------------------------------------------------------------
    // 아키타입 (FACTION_ARCHETYPES)
    // ------------------------------------------------------------------------
    archetypes: {
      ratlings: ['security', 'infiltration'],
      scout_squad: ['infiltration', 'recon'],
      wolf_scouts: ['recon', 'seek_destroy']
    },

    // ------------------------------------------------------------------------
    // 킬팀 입문 가이드 (FACTION_GUIDES) & 해시태그 사전 (FACTION_TAG_GLOSSARY)
    // ------------------------------------------------------------------------
    guides: {
      ratlings: {
        tags: ['#저격도주', '#오그린호위', '#장비5종'],
        concept: '한 방 쏘고 쏜살같이 엄폐 뒤로 도망치는 약삭빠른 저격수 분대와, 앞을 막아서는 든든한 불그린·오그린 경호원.',
        tactics: '핵심은 매 적 운용 직후 아군 래틀링이 무료 질주하는 [도주(Scarper)]로 사선을 계속 비트는 것입니다. [픽서]의 군수부 인맥으로 장비 5종을 챙기고, 매 턴 [표적 지정]으로 핵심 적에게 라이플 살상 5+를 걸어 [빅 샷]·[스나이퍼]·[스니크]로 녹이세요. 최전방 거점과 근접 돌파는 [불그린](슬랩실드 SV 3+ 또는 브루트 실드 2상쇄)과 [오그린](총검 돌격 D3+1)에게 맡기고, 불그린/오그린을 덜 넣는다면 미사용 슬롯만큼 0 CP 무료 플로이를 챙겨 변칙 운영을 노릴 수 있습니다.',
        strengths: '11명 머릿수 + 불그린/오그린의 16W 중장갑 탱킹 + 전 팀원급 저격 라이플과 [도주]의 엄청난 기동 회피력이 합쳐져 원거리 사선 싸움과 거점 방어 양쪽 모두 강력합니다.',
        caution: '래틀링 본체들은 체력 6W·SV 5+·이동 5"로 매우 연약해 광역 폭발이나 근접 돌파에 순식간에 녹을 수 있으며, 불그린/오그린은 우둔함(+1 AP 미션 패널티) 때문에 순수 점령·미션 행동 효율이 떨어집니다.',
        recommend: '은밀한 저격 짤짤이와 유쾌한 뺑소니 기믹, 그리고 거대한 오그린 보디가드를 앞세운 개성 넘치는 아스트라 밀리타룸 킬팀을 원하시는 분께 강력 추천합니다.'
      },
      scout_squad: {
        tags: ['#전진정찰6회', '#스페이스마린수련병', '#유틸만능'],
        concept: '본대보다 앞서 전장을 깔아두고 함정·경보선·매복으로 적의 숨통을 조이는 아뎁투스 아스타르테스 정찰 중대.',
        tactics: '배치 직후 최대 6회 해결하는 [전진 정찰(Forward Scouting)]이 승패의 절반을 결정합니다. [전진 이동]·[부비 트랩]·[경보선]·[표적 지정]·[전술 기동(+1 APL 2회)] 등을 상대 팩션에 맞춰 조합하세요. [스카웃 서전트]는 전장 전역 어디든 APL +1을 뿌리며 2연타를 넣고, [헤비 거너] 2명은 자체 [중화기 양각대](집요/혹독)로 2선 화력을 쏟아붓습니다. [워리어]의 무료 연막·섬광탄과 [매복]·[고무된 수련병] 플로이 연계로 9명 10W의 탄탄한 중수 정예 싸움을 지배하세요.',
        strengths: '9명 전원 10W(서전트 11W)·SV 4+의 묵직한 체급에 6회 전진 정찰·무료 연막/섬광탄·중화기 2문·스나이퍼까지 전술 도구가 빈틈없이 갖춰져 어떤 맵·상대에도 유연하게 대응합니다.',
        caution: '완전체 마린(SV 3+, 3 APL)과 달리 기본 2 APL·SV 4+이므로 서전트의 APL 공급과 [전술 복스 링크(0 CP 플로이)]·[위장 망토] 엄폐 운영이 끊기면 화력 템포가 떨어질 수 있습니다.',
        recommend: '전투 시작 전 판짜기(함정·선제 배치·정보전)를 즐기면서 묵직한 샷건·헤비 볼터·미사일로 실속 있게 싸우는 정통 특수부대 스타일을 좋아하시는 분께 추천합니다.'
      },
      wolf_scouts: {
        tags: ['#원소의폭풍', '#은폐돌격', '#플라즈마사냥꾼'],
        concept: '펜리스의 눈보라를 몰고 다니며 폭풍 속에서 은폐 돌격과 무과열 플라즈마를 퍼붓는 스페이스 울프 최정예 사냥 무리.',
        tactics: '매 전략 단계마다 전장 어디든 재배치하는 [원소의 폭풍] 마커(수평 6" 완전 내부)가 모든 콤보의 중심입니다. 폭풍 완전 내부에서는 아군 전원 은폐 상태로 돌격할 수 있고, [거너]는 과열 없는 맹공 과충전 플라즈마를, [프로스트아이]는 은폐 엄호 사격을, [헌터]는 중상 근접을, [서리 무기]는 살상 5+ 컴뱃 블레이드를 얻습니다. [룬 프리스트 스칼드]의 [폭풍 소환]으로 턴 도중 폭풍 위치를 옮기거나 핵심 딜러에게 차폐를 씌우고, [펜리시안 울프]의 [덮치기]로 상대 선공 기물을 미리 묶어버리세요.',
        strengths: '7" 고속 이동·3 APL·13W 엘리트 마린 5명과 8" 은폐 돌격 늑대 1마리의 조합으로 압도적인 기동 암살력을 자랑하며, [팽베어러]만 넣어도 전원 부상 페널티를 영구 무시하는 높은 안정성을 가집니다.',
        caution: '26.08 에라타로 모든 폭풍 조건이 "완전 내부(wholly within)"로 엄격해져 마커 배치와 위치 선정 실수에 민감하며, 13W 5마린 체급이라 무리하게 폭풍 밖에 노출되면 순식간에 인원 손실이 커집니다.',
        recommend: '폭풍 구역을 직접 조종하며 근접 암살·사이킥·플라즈마 2연사를 모두 구사하는 역동적이고 공격적인 정예 마린 킬팀을 원하시는 분께 추천합니다.'
      }
    },

    tagGlossary: {
      '#저격도주': '적 요원 운용 직후 아군 래틀링이 무료 질주하는 [도주(Scarper)] 규칙으로 쏘고 빠지며 적 사선을 농락하는 래틀링 핵심 플레이입니다.',
      '#오그린호위': '최대 3명까지 합류하는 16W [불그린]·[오그린]이 연약한 래틀링 앞에서 거점을 버티고 적 근접 돌격을 막아내는 보디가드 조합입니다.',
      '#장비5종': '리더 [픽서]의 군수부 인맥 규칙으로 일반 4종보다 1종 더 많은 총 5종의 전투 장비를 들고 출격할 수 있는 전략적 이점입니다.',
      '#전진정찰6회': '배치 직후 [전진 정찰] 옵션 9종 중 최대 6회를 선택해 선제 이동·부비 트랩·경보선·표적 지정·+1 CP 등으로 판을 미리 깔아두는 규칙입니다.',
      '#스페이스마린수련병': '10W·SV 4+ 체급의 정찰 마린 9명이 2+ 아스타르테스 샷건·헤비 볼터·미사일·스나이퍼로 중거리 화력과 기동전을 겸비한 구성입니다.',
      '#유틸만능': '워리어의 무료 연막/섬광탄, 트래커의 오스펙스 스캔, 서전트의 전역 APL+1까지 전술 유틸리티가 풍부해 어떤 미션에도 대응력이 높습니다.',
      '#원소의폭풍': '매 전략 단계(및 룬 프리스트 행동)로 재배치하는 6" 반경 폭풍 구역 안에서 은폐 돌격·과열 해제·중상·방어 재굴림 등 모든 팩션 버프가 폭발하는 핵심 기믹입니다.',
      '#은폐돌격': '폭풍 완전 내부에서 끝나는 돌격(및 펜리시안 울프 상시)은 은폐 명령 상태로도 선언할 수 있어, 사격에 노출되지 않고 적을 기습 덮칠 수 있습니다.',
      '#플라즈마사냥꾼': '팩 리더·거너·헌터·트랩마스터 대부분이 플라즈마 무기를 장비해 고방어 엘리트도 관통 화력과 근접 마무리로 단숨에 사냥합니다.'
    },

    // ------------------------------------------------------------------------
    // 전체 요원 역할 가이드 (OPERATIVE_ROLE_GUIDES) — 28명 전원 완비
    // ------------------------------------------------------------------------
    roleGuides: {
      // 래틀링 (13)
      rat_fixer: {
        roleLabel: '지휘 · 장비+1 · 표적 지정 리더',
        summary: '전투 장비 5종을 열어주고 매 턴 전략 갬빗으로 시야 내 핵심 적에게 라이플 살상 5+를 부여하는 핵심 지휘관입니다.',
        tips: '초반부터 무리하게 노출되지 말고 고지나 엄폐 뒤에서 시야만 확보해 [표적 지정]을 매 턴 꾸준히 꽂으세요. 거치 2+ 스나이퍼 라이플로 직접 마무리까지 가능합니다.'
      },
      rat_bullgryn: {
        roleLabel: '16W 최전선 방패 탱커',
        summary: '슬랩실드(SV 3+) 또는 브루트 실드(막기 2상쇄)로 래틀링 전선 앞을 완벽히 틀어막는 철벽 경호원입니다.',
        tips: '사격 팀 상대엔 슬랩실드(SV 3+), 근접 강팀 상대엔 브루트 실드 + 파워 몰을 추천합니다. [임시 장갑판] 장비와 조합하면 5+ 치명 방호로 정말 안 죽습니다.'
      },
      rat_ogryn: {
        roleLabel: '16W 근거리 화력 · 돌격 분쇄자',
        summary: '리퍼 건(8" 맹공)과 돌격 시 자동 D3+1 피해를 주는 총검 돌격으로 중앙 거점을 밀어버리는 돌격형 보디가드입니다.',
        tips: '[최전선 돌격] 플로이와 함께 적진이나 목표물 3" 안에 밀어 넣어 사격 후 총검 돌격으로 적 핵심 모델을 단번에 박살 내세요.'
      },
      rat_battlemutt: {
        roleLabel: '근접 침투 경보 · 아군 긴급 회피',
        summary: '적이 2" 안에 접근하면 6" 이내 아군 래틀링들을 즉시 무료 질주·후퇴시켜 살려내는 경보 군견입니다.',
        tips: '빅 샷·스나이퍼 등 귀중한 저격수들이 몰린 2선 엄폐 뒤에 은폐로 숨겨두면 상대의 기습 돌격 각을 원천 차단할 수 있습니다.'
      },
      rat_big_shot: {
        roleLabel: '초고화력 대전차 저격수',
        summary: '관통 1·중상·궤멸 4의 탱크스토퍼 라이플로 스페이스 마린과 괴수를 한 발에 반죽음으로 만드는 주포입니다.',
        tips: '[픽서] 표적 지정(살상 5+)이나 [행운의 탄환]·[훔친 전투식량]을 몰아주면 거치 사격 한 방으로 엘리트 1명을 확정 삭제할 수 있습니다.'
      },
      rat_bomber: {
        roleLabel: '인계철선 함정 · 강화 지뢰 공병',
        summary: '인계철선 2개로 적의 진입과 AP를 끊고, 공용 지뢰 피해를 2D3+3으로 강화하는 지역 봉쇄 전문가입니다.',
        tips: '공용 장비 [지뢰]를 함께 챙기면 아군 래틀링은 무시하면서 적에게만 2D3+3 폭딜을 넣습니다. 3" 폭발물 무기고는 거점 돌파용 조커 카드입니다.'
      },
      rat_hardbit: {
        roleLabel: '은폐 돌격 · 엄폐 선제 반격 암살자',
        summary: '은폐 상태에서 4A 무자비 전투 단검으로 덮치고, 엄폐 지형 옆에서는 선제 반격으로 받아치는 래틀링 유일 근접 전문가입니다.',
        tips: '저체력 적이나 측면 목표물에 은폐로 접근해 기습 돌격을 넣고, 적 근접 요원이 덮치기 껄끄러운 엄폐 코너를 지키는 용도로 활용하세요.'
      },
      rat_raider: {
        roleLabel: '고지 도약 · 무성 저격 기동수',
        summary: '갈고리 등반(2")과 1AP 슬링샷 6" 순간 이동으로 고지를 선점하고 무성 저격총으로 안전하게 견제합니다.',
        tips: 'TP 1에 빠르게 2층 고지에 올라가 은폐 무성 사격으로 상대 지원병을 압박하고, 위험해지면 [도주]나 [슬링샷]으로 다른 고지로 빠져나가세요.'
      },
      rat_sneak: {
        roleLabel: '광학 조준 · 상시 인터럽트 암살 저격수',
        summary: '광학 조준으로 차폐를 무시하고 살상 5+ 무성 저격을 꽂으며, 적 행동 직후 [회피] 질주로 빠져나가는 최정예 저격수입니다.',
        tips: '스니크는 도주 대신 [회피]로 적의 이동이나 조준 직후에도 끼어들어 도망칠 수 있습니다. 상대가 가장 잡기 까다로운 측면 사선을 맡기세요.'
      },
      rat_sniper: {
        roleLabel: '표준 2+ 정밀 저격수',
        summary: '거치 2+·궤멸 3 스나이퍼 라이플로 안정적인 원거리 킬각을 유지하는 기본 저격 요원입니다.',
        tips: '오그린/불그린을 줄이고 무료 플로이를 챙기는 빌드에서 여러 명 투입해 전장 사선을 촘촘히 장악할 때 매우 강력합니다.'
      },
      rat_spotter: {
        roleLabel: '관측 · 엄폐/차폐 무력화 서포터',
        summary: '3" 이내 아군 저격수들에게 저밀도 색적과 차폐 무시를 공급해 숨어 있는 적을 끌어내는 관측병입니다.',
        tips: '[빅 샷]이나 [픽서]의 3" 이내에 붙여 두고, 엄폐·연막 뒤에 숨은 적 핵심 표적을 찍어 확정 사격 각을 열어주세요.'
      },
      rat_stashmaster: {
        roleLabel: '미션 행동 할인 · 탄약함 추가 보급병',
        summary: '미션 행동 -1 AP로 점수 작업을 전담하고 공용 장비 [탄약 보관함]을 2개까지 깔아주는 알짜 지원가입니다.',
        tips: '픽서의 5장비 슬롯으로 [탄약 보관함]을 챙기면 저격 거점 2곳에 무료 재굴림을 상시 공급할 수 있습니다.'
      },
      rat_vox_thief: {
        roleLabel: '6" 통신 감청 · +1 APL 버퍼',
        summary: '6" 이내 시야가 닿는 아군에게 +1 APL을 공급해 오그린의 미션 패널티를 상쇄하거나 저격수 기동력을 높입니다.',
        tips: '불그린/오그린에게 APL을 줘 거점 점령 우위를 잡거나, 레이더·스니크·빅 샷에게 줘 이동·조준·사격 콤보를 완성하세요.'
      },

      // 스카웃 스쿼드 (7)
      sct_sergeant: {
        roleLabel: '전역 APL+1 · 아스타르테스 2연타 리더',
        summary: '킬존 전역 어디든 아군 +1 APL을 부여하고, 3 APL과 아스타르테스 2연타로 직접 교전까지 주도하는 만능 리더입니다.',
        tips: '26.04 에라타로 [지도와 경험] 사거리 제한이 사라졌습니다! 안전한 2선에서 매 턴 헤비 거너·헌터에게 APL을 공급하고, [전술 복스 링크]로 0 CP 플로이까지 열어주세요.'
      },
      sct_heavy_hb: {
        roleLabel: '양각대 연사 · 중거리 제압 중화기',
        summary: '자체 [중화기 양각대](집요/혹독)와 5A 결정적 관통 1 헤비 볼터로 적 보병과 엘리트를 갈아버리는 주력 화력입니다.',
        tips: '미이동 시 자체 집요, [매복] 플로이와 겹치면 혹독(전부 재굴림)까지 터집니다! [조준 광학경]과 조합하면 5+ 살상·포화·관통으로 화력이 폭발합니다.'
      },
      sct_heavy_ml: {
        roleLabel: '양각대 대전차·광역 폭발 중화기',
        summary: '크랙(5/7 관통 1)과 프래그(폭발 2")를 양각대 재굴림과 함께 쏘아 대장갑과 호드를 모두 카운터치는 중화기입니다.',
        tips: '사격 후 이동 제한이 없으므로 미이동 사격(집요/혹독)으로 킬을 낸 뒤 남은 AP로 엄폐 뒤로 빠져 생존하세요.'
      },
      sct_hunter: {
        roleLabel: '갈고리 입체 기동 · 살상 3+ 근접 암살자',
        summary: '등반 2" 갈고리로 지형을 넘나들며, 등반·낙하·점프 돌격 시 컴뱃 블레이드 살상 3+로 엘리트를 찢는 암살자입니다.',
        tips: '고지나 바리케이드 너머에서 은폐로 대기했다가 점프/낙하 돌격을 꽂고 [아스타르테스 훈련]으로 2연타 근접을 노리세요.'
      },
      sct_sniper: {
        roleLabel: '포화 무시 위장 망토 · 무성 정밀 저격수',
        summary: '포화를 무시하는 최상급 위장 망토와 거치 질주 한정(2+ 궤멸 3 무성) 스나이퍼 라이플로 안전하게 적을 저격합니다.',
        tips: '고지나 엄폐 뒤에서 은폐를 유지하며 [광학 조준] 또는 트래커 [오스펙스 스캔] 연계로 차폐·저밀도 엄폐를 뚫고 사격하세요.'
      },
      sct_tracker: {
        roleLabel: '8" 오스펙스 스캔 · 저밀도 색적 지원가',
        summary: '[적 추적]과 [오스펙스 스캔]으로 8" 내 적의 엄폐·차폐를 걷어내 아군 중화기와 샷건 사격 각을 열어줍니다.',
        tips: '중앙 엄폐선 뒤에 은폐 상태로 붙여 두고, 연막·은폐에 숨은 적 핵심 모델을 스캔해 헤비 거너와 스나이퍼가 지워버리게 만드세요.'
      },
      sct_warrior: {
        roleLabel: '무료 연막/섬광 · 2+ 샷건 전선 보병',
        summary: '매 턴 무료 연막탄·섬광탄을 뿌리며 2+ 아스타르테스 샷건과 4/5 컴뱃 블레이드로 거점 싸움을 주도하는 척추 전력입니다.',
        tips: '샷건 2명 + 블레이드 1명 구성을 추천합니다. 장비 슬롯을 아끼면서도 매 턴 연막·섬광으로 상대 템포를 끊을 수 있습니다.'
      },

      // 울프 스카웃 (8)
      ws_pack_leader: {
        roleLabel: '주도권 재굴림 · 1W 생존 최전선 리더',
        summary: '[늑대의 교활함] 주도권 재굴림과 [백전노장] 1회 불사 생존으로 가장 험한 근접 교전을 도맡는 사냥 무리의 우두머리입니다.',
        tips: '상대의 핵심 근접 에이스나 리더와 맞붙어도 [백전노장] 덕분에 한 번 버티고 [사냥하는 아스타르테스]로 역전할 수 있습니다.'
      },
      ws_fenrisian_wolf: {
        roleLabel: '8" 상시 은폐 돌격 · 선제 덮치기 야수',
        summary: '필수 편성 1마리. 상시 은폐 돌격과 전투당 1회 [덮치기] 전략 갬빗으로 상대 선공 기물을 턴 시작과 동시에 묶어버립니다.',
        tips: '상대가 다음 턴 선공으로 쏘려고 전진해 둔 핵심 거너에게 [덮치기]로 먼저 붙어 사격을 원천 봉쇄하는 플레이가 승부를 가릅니다.'
      },
      ws_fangbearer: {
        roleLabel: '전원 부상 영구 무시 · D3+3 야전 의무병',
        summary: '로스터에 넣는 것만으로 전투 내내 아군 마린 전원의 부상 페널티를 영구 제거하고 D3+3 치유 연고로 전선을 유지합니다.',
        tips: '부상 무시는 팽베어러가 죽어도 유지되므로 사실상 필수급입니다. 5A 컴뱃 블레이드와 앱솔버 볼트 피스톨(4/5)로 자체 전투력도 훌륭합니다.'
      },
      ws_frosteye: {
        roleLabel: '폭풍 속 은폐 엄호 · 무성 정밀 저격수',
        summary: '폭풍 완전 내부에서 은폐 상태로도 엄호(Guard)가 가능하며, [사냥꾼의 감각]으로 중상 또는 포화+차폐 무시를 선택합니다.',
        tips: '개방 전장에서도 폭풍 안에서 은폐 엄호로 적 이동 경로를 완전히 봉쇄할 수 있습니다. [사냥꾼의 감각]으로 포화+차폐 무시를 켜면 숨을 곳이 없습니다.'
      },
      ws_gunner: {
        roleLabel: '폭풍 내 무과열·맹공 플라즈마 주포',
        summary: '폭풍 완전 내부에서 과열 없이 5/6 살상 5+·관통 1·맹공 과충전 플라즈마를 퍼붓는 울프 스카웃 최고의 원거리 화력입니다.',
        tips: '3 AP를 쓰면 과충전 플라즈마 2연사도 가능합니다! 룬 프리스트 [폭풍 소환]으로 차폐를 씌워주면 안전하게 적 엘리트를 삭제할 수 있습니다.'
      },
      ws_rune_priest: {
        roleLabel: '폭풍 조종 · 3D6 룬 점술 · 광역 사이커',
        summary: '[룬 점술]로 무료 지휘 재굴림과 CP를 벌고, [폭풍 소환]으로 마커를 옮기거나 아군 차폐를 걸며 사이킥 광역 화력을 뿜습니다.',
        tips: '전략 단계 폭풍 배치 후에도 턴 도중 [폭풍 소환]으로 마커를 전진시키거나 거너에게 차폐를 거는 유연성이 팀의 핵심입니다.'
      },
      ws_trapmaster: {
        roleLabel: '폭풍 시너지 헤이와이어 지뢰 공작원',
        summary: '폭풍 내부에서 D3+6 피해 + APL -1 + 행동 강제 종료를 터뜨리는 헤이와이어 지뢰로 핵심 목표물을 봉쇄합니다.',
        tips: '중앙 목표물이나 적 돌격 통로에 지뢰를 깔고 그 위에 폭풍 마커를 걸쳐두면 적이 밟는 순간 D3+6 폭딜로 턴이 날아갑니다.'
      },
      ws_hunter: {
        roleLabel: '폭풍 내 중상 · 플라즈마+5A 근접 사냥꾼',
        summary: '폭풍 완전 내부에서 플라즈마 피스톨과 5A 컴뱃 블레이드 모두에 중상(Severe)이 붙는 고화력 만능 사냥꾼입니다.',
        tips: '[서리 무기] 장비와 결합하면 폭풍 내부 5A 살상 5+·중상 컴뱃 블레이드로 어떤 적도 근접에서 찢어버립니다.'
      }
    },

    // ------------------------------------------------------------------------
    // 전략 플로이 4종 · 총력전 플로이 4종 · 전용 장비 4종 (FACTION_PLOYS)
    // ------------------------------------------------------------------------
    ploys: {
      // 1) 래틀링
      ratlings: {
        strategy: [
          {
            id: 'rat_s1', name: '저격 진지', eng: 'Sniper Positions', cp: 1,
            desc: '비용: 1 CP · 조건: 적과 6" 초과 거리 & 고밀도 지형 1" 이내에 있는 아군 래틀링 · 효과: 라이플의 거치(stationary) 프로필에 무성(Silent) 부여 (교전 토글 반영).'
          },
          {
            id: 'rat_s2', name: '명사수 사격', eng: 'Crack Shots', cp: 1,
            desc: '비용: 1 CP · 조건: 6" 초과 거리 적을 라이플로 사격하며, 이번 운용에서 돌격·후퇴·재배치를 하지 않았거나 대응 중일 때 · 효과: 라이플에 균형(Balanced) 부여 (교전 자동/토글 반영).'
          },
          {
            id: 'rat_s3', name: '교활한 은신', eng: 'Shifty', cp: 1,
            desc: '비용: 1 CP · 조건: 은폐 명령 & 엄폐 상태인 아군 래틀링(오그린/불그린 제외) · 효과: 2" 이내 예외를 제외한 모든 규칙(색적·고지 등)을 무시하고 사격 유효 대상 지정 불가.'
          },
          {
            id: 'rat_s4', name: '최전선 돌격', eng: 'Frontline Assault', cp: 1,
            desc: '비용: 1 CP · 조건: 적 진영 내부 또는 목표물 마커 3" 이내에 있는 아군 불그린·오그린 · 효과: 사격·근접·반격 시 무기에 균형(Balanced) 부여 (교전 토글 반영).'
          }
        ],
        firefight: [
          {
            id: 'rat_f1', name: '생존 본능', eng: 'Survival Instincts', cp: 1,
            timing: '래틀링(오그린/불그린 제외) 근접·사격 막기 주사위 할당 시',
            desc: '비용: 1 CP · 조건: 적이 아군 래틀링(오그린/불그린 제외)을 사격/근접해 막기 주사위를 할당할 때 · 효과: 일반 성공 1개로 상대 치명 성공 1개 상쇄, 치명 성공 1개로 상대 미해결 성공(일반/치명) 2개 상쇄.'
          },
          {
            id: 'rat_f2', name: '정밀 저격', eng: 'Sharpshot', cp: 1,
            timing: '라이플 사격 유효 대상 지정 시',
            desc: '비용: 1 CP · 조건: 아군 래틀링이 라이플로 사격할 때 · 효과: 다른 아군 래틀링이 적의 장악 범위(1") 안에 있어도 해당 적을 유효 대상으로 지정해 사격 가능.'
          },
          {
            id: 'rat_f3', name: '도벽', eng: 'Larcenous', cp: 1,
            timing: '래틀링(오그린/불그린 제외) 운용 중',
            desc: '비용: 1 CP · 조건: 아군 래틀링(오그린/불그린 제외) 운용 중 · 효과: 마커 줍기/미션 행동 시 통제 대신 경합만으로 가능하며, 적 장악 범위 안에 있어도 수행 가능.'
          },
          {
            id: 'rat_f4', name: '사격 후 은신', eng: 'Shoot and Hide', cp: 1,
            timing: '교전 래틀링 라이플 사격 직후 (또는 고지 사격 시 · 26.11)',
            desc: '비용: 1 CP · 효과 ①: 교전 아군이 라이플 사격 후 모든 적과 3" 초과(또는 비시야)이면 즉시 은폐 명령 전환. 효과 ②(26.11 에라타): 고지에서 사격 시 장악 범위 내 높이 2" 미만 흉벽 시야 차단 무시.'
          }
        ],
        equipment: [
          {
            id: 'rat_e1', name: '훔친 전투식량', eng: 'Purloined Rations', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군 래틀링이 라이플 사격 공격 주사위를 굴린 직후 사용 → 해당 사격 끝까지 명중(Hit) 수치 +1 향상 (행운의 탄환과 같은 운용 병행 가능 · 교전 버튼 연동).'
          },
          {
            id: 'rat_e2', name: '행운의 탄환', eng: 'Lucky Round', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군 래틀링이 라이플 사격 공격 주사위를 굴린 직후 사용 → 해당 사격 끝까지 라이플에 중상(Severe) 부여 (교전 버튼 연동).'
          },
          {
            id: 'rat_e3', name: '훔친 보급품', eng: 'Stolen Goods', icon: '', max: 1, usageScope: 'per_battle', handler: 'manual', manualConfirm: true,
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '전투당 1회(요원 선택 종료 시): 1D3 굴림 → 1: 아군 -1 CP / 2: 아군 +1 CP / 3: 상대 -1 CP.'
          },
          {
            id: 'rat_e4', name: '임시 장갑판', eng: 'Improvised Armour', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 불그린 또는 오그린이 사격 피격 시 방어 주사위 눈 5+가 결정적 방호(치명 방어)로 판정됩니다 (교전 자동 반영).'
          }
        ]
      },

      // 2) 스카웃 스쿼드
      scout_squad: {
        strategy: [
          {
            id: 'sct_s1', name: '게릴라 교전', eng: 'Guerrilla Engagement', cp: 1,
            desc: '비용: 1 CP · 조건: 아군 스카웃이 엄폐 상태이며 시야에 들어오는 모든 적과 6" 초과 거리에서 사격 피격 시 · 효과: 방어 주사위 1개 무료 재굴림 (교전 토글 반영).'
          },
          {
            id: 'sct_s2', name: '매복', eng: 'Ambush', cp: 1,
            desc: '비용: 1 CP · 조건: 운용 시작 시 은폐→교전 전환했거나 적 비시야 상태에서 사격/근접 시 · 효과: 무기에 균형(Balanced) 부여; 대상이 소진(Expended) 상태라면 집요(Ceaseless) 부여 (교전 자동/토글 반영).'
          },
          {
            id: 'sct_s3', name: '적응 훈련', eng: 'Adaptable Training', cp: 1,
            desc: '비용: 1 CP · 조건: 전략 단계 발동 즉시 · 효과: 적과 4" 초과 거리에 있는 아군 스카웃 최대 D3명의 명령(교전/은폐)을 즉시 변경합니다.'
          },
          {
            id: 'sct_s4', name: '은밀 재배치', eng: 'Stealth Relocation', cp: 1,
            desc: '비용: 1 CP (TP 1 사용 불가) · 조건: 전략 단계 발동 즉시 · 효과: 은폐 명령이며 적과 4" 초과 거리인 아군 스카웃 최대 D3명이 즉시 무료 질주(Dash) 수행.'
          }
        ],
        firefight: [
          {
            id: 'sct_f1', name: '아스타르테스 훈련', eng: 'Astartes Training', cp: 1,
            timing: '아군 스카웃 스쿼드 운용 중',
            desc: '비용: 1 CP · 효과: 이번 운용 동안 ① 근접 2회, ② 사격 2회(샷건·볼트 피스톨·볼트건 중 최소 1회), ③ 헤비 볼터·미사일·스나이퍼 2회 사격(2번째 +1 AP 추가) 중 택1 가능.'
          },
          {
            id: 'sct_f2', name: '초인 생리학', eng: 'Raw Physiology', cp: 1,
            timing: '아군 스카웃 운용 중 행동 전후',
            desc: '비용: 1 CP · 효과: 다음 운용 시작까지 해당 아군의 이동력(M) +1" 증가 및 부상(Injured) 능력치·무기 페널티 무시 (교전 자동 반영).'
          },
          {
            id: 'sct_f3', name: '고무된 수련병', eng: 'Emboldened Aspirant', cp: 1,
            timing: '사격 또는 근접 공격 굴림·재굴림 직후',
            desc: '비용: 1 CP · 조건: 이번 TP 최초로 사격/근접하는 아군이거나, 대상의 최대 체력(W)이 공격자보다 높을 때 · 효과: 일반 성공 1개를 결정적 성공으로 승격 (교전 즉발 반영).'
          },
          {
            id: 'sct_f4', name: '은밀 위치', eng: 'Covert Position', cp: 1,
            timing: '아군 스카웃 운용 중',
            desc: '비용: 1 CP · 효과: 다음 운용 시작까지 해당 아군이 은폐 명령 & 엄폐 상태라면 2" 이내 예외 외 모든 규칙(색적·고지 등)을 무시하고 유효 대상 지정 불가.'
          }
        ],
        equipment: [
          {
            id: 'sct_e1', name: '위장 망토', eng: 'Camo Cloak', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 스나이퍼를 제외한 아군 스카웃 스쿼드가 엄폐 상태로 사격 피격 시 추가 일반 엄폐 방호 +1 자동 보전 (고지 강화 엄폐와 비누적 · 교전 자동 반영).'
          },
          {
            id: 'sct_e2', name: '조준 광학경', eng: 'Targeting Oculars', icon: '', max: 2, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 최대 2회: 아군 스카웃 사격 대상 지정 시 사용 → 해당 사격 끝까지 원거리 무기에 살상 5+(Lethal 5+) 및 포화(Saturate) 부여 (교전 버튼 연동).'
          },
          {
            id: 'sct_e3', name: '컴뱃 블레이드', eng: 'Combat Blades', icon: '', max: 0, usageScope: 'passive', handler: 'grant_weapon',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 스카웃 스쿼드 전원에게 근접 무기 [컴뱃 블레이드 (3A 3+ 4/5)] 부여 (이미 4A 컴뱃 블레이드를 보유한 헌터·워리어는 상위 프로필 사용 · 무기 자동 추가).'
          },
          {
            id: 'sct_e4', name: '전술 복스 링크', eng: 'Tactical Vox-link', icon: '', max: 1, usageScope: 'per_tp', handler: 'manual', manualConfirm: true,
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회(26.04 에라타): 아군 스카웃 서전트가 전장에 생존해 있다면 [아스타르테스 훈련] 또는 [고무된 수련병] 총력전 플로이를 0 CP로 사용 가능.'
          }
        ]
      },

      // 3) 울프 스카웃
      wolf_scouts: {
        strategy: [
          {
            id: 'ws_s1', name: '폭풍의 장막', eng: 'Cloaked by the Storm', cp: 1,
            desc: '비용: 1 CP · 조건: 폭풍 완전 내부에 있는 아군 울프 스카웃이 사격 피격 시 · 효과: 방어 주사위 1개 무료 재굴림 (교전 토글 반영).'
          },
          {
            id: 'ws_s2', name: '폭풍의 진노', eng: 'Tempestuous Wrath', cp: 1,
            desc: '비용: 1 CP · 조건: 폭풍 완전 내부에 있거나 운용 시작 시 폭풍 완전 내부였던 아군이 근접·반격 시 · 효과: 근접 무기에 균형(Balanced) 부여 (교전 토글 반영).'
          },
          {
            id: 'ws_s3', name: '폭풍의 칼바람', eng: "Storm's Bite", cp: 1,
            desc: '비용: 1 CP · 조건: 아군 울프 스카웃이 폭풍 완전 내부의 적과 근접(Fight) 시 · 효과: 해당 적 근접 무기의 공격 주사위(ATK) -1 감소(최소 3 · 교전 토글 반영).'
          },
          {
            id: 'ws_s4', name: '야만적 투사', eng: 'Savage Fighters', cp: 1,
            desc: '비용: 1 CP (26.08 에라타) · 조건: 아군 울프 스카웃이 근접 반격(Retaliate)을 마친 뒤 생존해 있고 여전히 상대 적의 장악 범위(1") 내에 있을 때 · 효과: 해당 적에게 즉시 D3+1 피해.'
          }
        ],
        firefight: [
          {
            id: 'ws_f1', name: '예민한 감각', eng: 'Acute Senses', cp: 1,
            timing: '아군 울프 스카웃 사격 유효 대상 지정 시',
            desc: '비용: 1 CP · 효과: 해당 사격 끝까지 원거리 무기에 사거리 6"(Range 6") 및 저밀도 색적(Seek Light) 부여, 적은 차폐 상태가 될 수 없음 (교전 자동 반영).'
          },
          {
            id: 'ws_f2', name: '반격', eng: 'Counterattack', cp: 1,
            timing: '적 운용 종료 시 또는 적 근접 행동 직후',
            desc: '비용: 1 CP · 효과: 아군 울프 스카웃 1명이 즉시 무료 근접(Fight) 수행 (해당 적 요원 외 다른 적은 선택 불가).'
          },
          {
            id: 'ws_f3', name: '로키아르의 축복', eng: 'Touched by Lokyar', cp: 1,
            timing: '다른 아군 5" 초과 고립 근접 공격 굴림 직후',
            desc: '비용: 1 CP · 조건: 펜리시안 울프 제외 아군이 다른 아군으로부터 5" 초과 거리에서 근접(Fight) 공격 굴림 직후 · 효과: 공격 주사위 원하는 만큼 무료 재굴림(혹독/Relentless · 교전 즉발 반영).'
          },
          {
            id: 'ws_f4', name: '초인적 생리학', eng: 'Transhuman Physiology', cp: 1,
            timing: '펜리시안 울프 제외 아군 사격 방어 굴림 단계',
            desc: '비용: 1 CP · 조건: 펜리시안 울프 제외 아군 울프 스카웃 사격 피격 시 방어 주사위 굴림 단계 · 효과: 일반 방어 성공 1개를 결정적 방호(치명 방어)로 승격 (교전 즉발 반영).'
          }
        ],
        equipment: [
          {
            id: 'ws_e1', name: '서리 무기', eng: 'Frost Weapons', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시(26.08 에라타): 아군 울프 스카웃이 폭풍 완전 내부에 있을 때 보유한 컴뱃 블레이드에 살상 5+(Lethal 5+) 부여 (교전 토글 반영).'
          },
          {
            id: 'ws_e2', name: '룬 부적', eng: 'Runic Charms', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 폭풍 완전 내부의 아군(펜리시안 울프 제외) 사격 피격 시 방어 굴림 시작에 사용 → 상대 관통(Piercing x) 수치 1 약화(관통 1 무효화 · 교전 버튼 연동).'
          },
          {
            id: 'ws_e3', name: '늑대 이빨 목걸이', eng: 'Wolfteeth Necklaces', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군(펜리시안 울프 제외) 사격·근접·반격에서 실패 주사위가 2개 이상 나오면 1개를 폐기하고 다른 1개를 일반 성공으로 전환 (교전 버튼 연동).'
          },
          {
            id: 'ws_e4', name: '부적 전리품', eng: 'Talismanic Trophies', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 폭풍 완전 내부의 아군(펜리시안 울프 제외)이 근접·반격 중 주사위 해결 시 적의 일반 성공 1회의 피해를 -1 경감합니다 (교전 토글 반영).'
          }
        ]
      }
    },

    // ------------------------------------------------------------------------
    // 공식 토큰 SVG (KT_FACTION_TOKENS) & 도감 가이드 (FACTION_TOKEN_GUIDES)
    // ------------------------------------------------------------------------
    tokens: {
      // 래틀링 토큰
      rat_scarper: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#1a2e05"/>
        <circle cx="16" cy="16" r="13.6" fill="#4d7c0f" stroke="#bef264" stroke-width="1.2"/>
        <path d="M9 19L16 11L23 19M11 23L16 17L21 23" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      rat_target: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#450a0a"/>
        <circle cx="16" cy="16" r="13.6" fill="#b91c1c" stroke="#fca5a5" stroke-width="1.2"/>
        <circle cx="16" cy="16" r="7" fill="none" stroke="#ffffff" stroke-width="1.8"/>
        <path d="M16 6V11M16 21V26M6 16H11M21 16H26" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="2" fill="#fde047"/>
      </svg>`,
      rat_tripwire: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#451a03"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#d97706" stroke="#fef08a" stroke-width="1.1"/>
        <path d="M7 22L25 10M8 12L12 12M20 20L24 20" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="2.8" fill="#7c2d12" stroke="#ffffff" stroke-width="1.4"/>
      </svg>`,
      rat_lucky: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#365314"/>
        <circle cx="16" cy="16" r="13.6" fill="#65a30d" stroke="#ecfccb" stroke-width="1.2"/>
        <path d="M16 7L18.4 13L25 13.4L19.8 17.5L21.5 24L16 20.3L10.5 24L12.2 17.5L7 13.4L13.6 13Z" fill="#fef08a"/>
      </svg>`,

      // 스카웃 스쿼드 토큰
      sct_target: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#1e3a8a"/>
        <circle cx="16" cy="16" r="13.6" fill="#2563eb" stroke="#93c5fd" stroke-width="1.2"/>
        <circle cx="16" cy="16" r="7.2" fill="none" stroke="#ffffff" stroke-width="1.8"/>
        <path d="M16 6V11M16 21V26M6 16H11M21 16H26" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="2.2" fill="#ffffff"/>
      </svg>`,
      sct_alarm: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#7c2d12"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#ea580c" stroke="#fed7aa" stroke-width="1.1"/>
        <path d="M16 7.5V18" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
        <circle cx="16" cy="23.2" r="2.1" fill="#ffffff"/>
      </svg>`,
      sct_trap: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#450a0a"/>
        <circle cx="16" cy="16" r="13.6" fill="#dc2626" stroke="#fecaca" stroke-width="1.2"/>
        <rect x="11.5" y="11" width="9" height="12" rx="2.5" fill="#ffffff"/>
        <path d="M14 11V8.5H18V11M12 15H20M12 19H20" stroke="#7f1d1d" stroke-width="1.5"/>
      </svg>`,
      sct_auspex: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#0c4a6e"/>
        <circle cx="16" cy="16" r="13.6" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/>
        <path d="M9.5 20.5A9 9 0 0 1 22.5 20.5M12.2 18A5.5 5.5 0 0 1 19.8 18" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="16" cy="21" r="2.2" fill="#ffffff"/>
      </svg>`,

      // 울프 스카웃 토큰
      ws_storm: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#0c4a6e"/>
        <circle cx="16" cy="16" r="13.6" fill="#0369a1" stroke="#7dd3fc" stroke-width="1.2"/>
        <path d="M18.2 6.5L11.2 16.8H16.2L13.8 25.5L21 15H16Z" fill="#e0f2fe"/>
        <circle cx="16" cy="16" r="10.2" fill="none" stroke="rgba(186,230,253,0.65)" stroke-width="1.2" stroke-dasharray="4 3"/>
      </svg>`,
      ws_runes: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#1e1b4b"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.1"/>
        <path d="M16 6.8V25.2M16 10.5L21.5 15L16 19.5M16 13.5L10.5 17.5" fill="none" stroke="#0f172a" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      ws_mine: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#172554"/>
        <circle cx="16" cy="16" r="13.6" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.2"/>
        <circle cx="16" cy="16" r="5.5" fill="#ffffff"/>
        <path d="M16 6.5V10M16 22V25.5M6.5 16H10M22 16H25.5" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`,
      ws_charm: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#0f172a"/>
        <circle cx="16" cy="16" r="13.6" fill="#334155" stroke="#7dd3fc" stroke-width="1.2"/>
        <path d="M16 7.5L22.5 16L16 24.5L9.5 16Z" fill="#38bdf8" stroke="#ffffff" stroke-width="1.4"/>
      </svg>`
    },

    tokenGuides: {
      ratlings: [
        { key: 'rat_scarper', name: '도주 (Scarper) 토큰', desc: '적 운용 종료 후 무료 질주(TP당 1회/요원)' },
        { key: 'rat_target', name: '표적 지정 토큰', desc: '픽서 지정 적 라이플 사격 시 살상 5+' },
        { key: 'rat_tripwire', name: '인계철선 마커 (×2)', desc: '적 접촉 시 APL -1 & 진행 행동 즉시 종료' },
        { key: 'rat_lucky', name: '행운의 탄환 · 전투식량', desc: '라이플 중상 / 명중+1 (TP당 각 1회)' }
      ],
      scout_squad: [
        { key: 'sct_target', name: '표적 지정 토큰', desc: '전진 정찰 지정 적 공격 시 균형(재굴림 1)' },
        { key: 'sct_alarm', name: '경보선 마커 (×2)', desc: 'TP 1~2 마커 2" 내 적 사격 시 색적(Seek)' },
        { key: 'sct_trap', name: '부비 트랩 마커', desc: '적 접촉 시 2D3 피해 & 진행 행동 즉시 종료' },
        { key: 'sct_auspex', name: '오스펙스 · 적 추적 토큰', desc: '트래커 8" 내 차폐 무시 / 저밀도 색적' }
      ],
      wolf_scouts: [
        { key: 'ws_storm', name: '원소의 폭풍 마커', desc: '수평 6" 완전 내부 아군 은폐 돌격 및 버프 활성화' },
        { key: 'ws_runes', name: '룬 점술 토큰', desc: '3D6 결과에 따른 TP별 0 CP 지휘 재굴림 추적' },
        { key: 'ws_mine', name: '헤이와이어 지뢰 마커', desc: '접촉 시 APL -1 · 2D3+3 피해(폭풍 내부 D3+6)' },
        { key: 'ws_charm', name: '룬 부적 · 늑대 목걸이', desc: '폭풍 내부 관통 -1 / 실패 2개→일반 성공 1개' }
      ]
    },

    // ------------------------------------------------------------------------
    // 교전 자동화 훅 (EXTRA_FACTION_COMBAT)
    // ------------------------------------------------------------------------
    combat: {
      // 1) 래틀링 교전 자동화
      ratlings: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, atkFf, defFf, isMelee, isRanged } = ctx;
        if (side === 'atk') {
          const isRifle = isRatlingRifle(prof);
          const isOgr = isRatlingOgryn(attacker);
          if (isRanged && isRifle && atkStrat.includes('rat_s1')) {
            const posOn = !!combat.ployConds.rat_s1_on;
            combat.ployCondChips.push({ key: 'rat_s1_on', label: '저격 진지: 6" 초과·고밀도 1" 내 (거치 무성)', active: posOn });
            if (posOn && String(prof.name || '').includes('거치')) {
              combat.extraSilent = true;
              combat.ployNotes.push('[전략] 저격 진지(Sniper Positions): 라이플 거치 프로필 무성(Silent)');
            }
          }
          if (isRanged && isRifle && atkStrat.includes('rat_s2')) {
            const crackOn = !combat.closeRange && !combat.ployConds.rat_s2_off;
            combat.ployCondChips.push({ key: 'rat_s2_off', label: '명사수 사격: 이동함/6" 이내(미적용)', active: !!combat.ployConds.rat_s2_off });
            if (crackOn) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 명사수 사격(Crack Shots): 6" 초과 미이동 라이플 균형(Balanced)');
            }
          }
          if (isOgr && atkStrat.includes('rat_s4')) {
            const frontOn = !!combat.ployConds.rat_s4_on;
            combat.ployCondChips.push({ key: 'rat_s4_on', label: '최전선 돌격: 적진/목표물 3" 내 (균형)', active: frontOn });
            if (frontOn) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 최전선 돌격(Frontline Assault): 불그린/오그린 무기 균형(Balanced)');
            }
          }
          if (isRanged && isRifle && atkFf.includes('rat_f2')) {
            combat.ployNotes.push('[화력] 정밀 저격(Sharpshot): 아군 래틀링과 근접 교전 중인 적도 사격 유효 대상 허용');
          }
          if (isRanged && isRifle) {
            if (combat.ratRationsUsed) {
              combat.atkHitMod -= 1;
              combat.ployNotes.push('[장비] 훔친 전투식량 적용됨: 라이플 명중 수치 +1 향상 (TP당 1회)');
            } else if (hasTeamEquip(team, 'rat_e1')) {
              combat.ployActionBtns.push({ label: '훔친 전투식량 사용 (라이플 명중+1 · TP1회)', fn: 'useImp2RatRationsInCombat()' });
            }
            if (combat.ratLuckyUsed) {
              combat.extraSevere = true;
              combat.ployNotes.push('[장비] 행운의 탄환 적용됨: 라이플 중상(Severe · TP당 1회)');
            } else if (hasTeamEquip(team, 'rat_e2')) {
              combat.ployActionBtns.push({ label: '행운의 탄환 사용 (라이플 중상 · TP1회)', fn: 'useImp2RatLuckyInCombat()' });
            }
          }
          // 스포터 관측 3" 지원 토글
          const hasSpotter = (team.operatives || []).some(o => o.currentWounds > 0 && (o.tplKey === 'rat_spotter' || String(o.name || '').includes('스포터')));
          if (isRanged && hasSpotter) {
            const spotOn = !!combat.ployConds.rat_spotter_on;
            combat.ployCondChips.push({ key: 'rat_spotter_on', label: '스포터 관측 대상 (3" 내 저밀도 색적·차폐 무시)', active: spotOn });
            if (spotOn) {
              combat.extraSeekLight = true;
              combat.ignoreObscured = true;
              combat.ployNotes.push('[요원 특성] 스포터 관측(Spot): 저밀도 색적(Seek Light) + 대상 차폐 무시');
            }
          }
          // 하드비트 은폐 돌격 (사냥꾼)
          if (isMelee && attacker && (attacker.tplKey === 'rat_hardbit' || String(attacker.name || '').includes('하드비트'))) {
            const huntOn = !!combat.ployConds.rat_hardbit_chg;
            combat.ployCondChips.push({ key: 'rat_hardbit_chg', label: '하드비트 은폐 돌격 (전투 단검 ATK+1 · 무자비)', active: huntOn });
            if (huntOn) {
              combat.atkDiceMod += 1;
              combat.ployNotes.push('[요원 특성] 하드비트 사냥꾼: 은폐 돌격으로 전투 단검 ATK +1(4A) · 무자비(Brutal)');
            }
          }
        } else {
          // 방어(def)
          const isOgrDef = isRatlingOgryn(target);
          if (isRanged && !isOgrDef && defStrat.includes('rat_s3') && target && target.order === 'conceal' && combat.cover) {
            combat.ployNotes.push('[전략] 교활한 은신(Shifty): 은폐·엄폐 래틀링은 2" 밖에서 모든 색적·고지 무시하고 조준 불가!');
          }
          if (isMelee && isOgrDef && defStrat.includes('rat_s4')) {
            const frontDef = !!combat.ployConds.rat_s4_def;
            combat.ployCondChips.push({ key: 'rat_s4_def', label: '최전선 돌격(반격): 적진/목표물 3" 내 (균형)', active: frontDef });
            if (frontDef) {
              combat.defExtraBalanced = true;
              combat.ployNotes.push('[전략] 최전선 돌격: 불그린/오그린 근접 반격 균형(Balanced)');
            }
          }
          if (defFf.includes('rat_f1') && !isOgrDef) {
            combat.aodDuellerDef = true;
            combat.ployNotes.push('[화력] 생존 본능(Survival Instincts): 일반 성공→치명 1개 상쇄 · 치명 성공→성공 2개 동시 상쇄');
          }
          if (isRanged && isOgrDef && hasTeamEquip(team, 'rat_e4')) {
            combat.ployDefCritNeed = Math.min(combat.ployDefCritNeed || 6, 5);
            combat.ployNotes.push('[장비] 임시 장갑판(Improvised Armour): 불그린/오그린 사격 방어 5+ 결정적 방호 자동 적용');
          }
        }
      },

      // 2) 스카웃 스쿼드 교전 자동화
      scout_squad: (ctx) => {
        const { side, team, attacker, target, prof, wr, atkStrat, defStrat, atkFf, isMelee, isRanged } = ctx;
        const st = extGetStore(team);
        const fs = st.fsCounts || {};
        if (side === 'atk') {
          // 전진 정찰: 표적 지정 (Designate Target)
          if (fs.designate > 0) {
            const dtOn = !!combat.ployConds.sct_fs_designate;
            combat.ployCondChips.push({ key: 'sct_fs_designate', label: '전진 정찰: 표적 지정 대상 (균형)', active: dtOn });
            if (dtOn) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전진 정찰] 표적 지정(Designate Target): 지정 적 공격 시 균형(Balanced)');
            }
          }
          // 전진 정찰: 경보선 (TP 1~2)
          if (isRanged && fs.trip_alarm > 0 && state.tp <= 2) {
            const taOn = !!combat.ployConds.sct_fs_alarm;
            combat.ployCondChips.push({ key: 'sct_fs_alarm', label: '전진 정찰: 경보선 2" 내 적 (색적)', active: taOn });
            if (taOn) {
              combat.extraSeekLight = true;
              combat.ployNotes.push('[전진 정찰] 경보선(Trip Alarm · TP1~2): 마커 2" 내 적 사격 시 색적(Seek) 적용');
            }
          }
          // 전략 플로이: 매복 (Ambush)
          if (atkStrat.includes('sct_s2')) {
            const ambOn = !!combat.ployConds.sct_s2_on;
            const tExp = !!(target && !target.ready);
            combat.ployCondChips.push({ key: 'sct_s2_on', label: `매복(Ambush): 은폐→교전/비시야 시작 (${tExp ? '소진 적 → 집요' : '균형'})`, active: ambOn });
            if (ambOn) {
              if (tExp) {
                combat.extraCeaseless = true;
                combat.ployNotes.push('[전략] 매복(Ambush): 소진(Expended) 적 대상 무기 집요(Ceaseless)');
              } else {
                combat.extraBalanced = true;
                combat.ployNotes.push('[전략] 매복(Ambush): 은폐→교전/비시야 시작 무기 균형(Balanced)');
              }
            }
          }
          // 헤비 거너: 중화기 양각대 (26.04 에라타)
          if (isRanged && attacker && (attacker.tplKey === 'sct_heavy_hb' || attacker.tplKey === 'sct_heavy_ml' || String(attacker.name || '').includes('헤비 거너'))) {
            const bipodOn = !combat.ployConds.sct_bipod_moved;
            combat.ployCondChips.push({ key: 'sct_bipod_moved', label: '중화기 양각대: 이동함(미적용)', active: !!combat.ployConds.sct_bipod_moved });
            if (bipodOn) {
              if (wr.ceaseless || combat.extraCeaseless) {
                combat.extraRelentless = true;
                combat.ployNotes.push('[요원 특성] 중화기 양각대(26.04): 기존 집요 중첩 → 혹독(Relentless) 승격!');
              } else {
                combat.extraCeaseless = true;
                combat.ployNotes.push('[요원 특성] 중화기 양각대(26.04): 미이동/대응 사격 집요(Ceaseless) 자동 적용');
              }
            }
          }
          // 트래커: 적 추적 / 오스펙스 스캔
          const hasTracker = (team.operatives || []).some(o => o.currentWounds > 0 && (o.tplKey === 'sct_tracker' || String(o.name || '').includes('트래커')));
          if (isRanged && hasTracker) {
            const trkOn = !!combat.ployConds.sct_tracker_on;
            combat.ployCondChips.push({ key: 'sct_tracker_on', label: '트래커 적 추적/오스펙스 (저밀도 색적·차폐 무시)', active: trkOn });
            if (trkOn) {
              combat.extraSeekLight = true;
              combat.ignoreObscured = true;
              combat.ployNotes.push('[요원 특성] 트래커 적 추적·오스펙스 스캔: 저밀도 색적 + 차폐 무시');
            }
          }
          // 총력전: 초인 생리학 / 고무된 수련병
          if (atkFf.includes('sct_f2')) {
            combat.ignoreAtkInjured = true;
            combat.ployNotes.push('[화력] 초인 생리학(Raw Physiology): 부상 능력치·무기 페널티 무시 (+1" 이동)');
          }
          if (atkFf.includes('sct_f3')) {
            combat.ployNotes.push('[화력] 고무된 수련병(Emboldened Aspirant): 일반 성공 1개 → 결정적 성공 승격');
          }
          // 전용 장비: 조준 광학경 (TP당 2회 · 살상 5+ & 포화)
          if (isRanged) {
            if (combat.sctOcularsUsed) {
              combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
              combat.extraSaturate = true;
              combat.ployNotes.push('[장비] 조준 광학경 적용됨: 원거리 무기 살상 5+ & 포화(Saturate · TP당 2회)');
            } else if (hasTeamEquip(team, 'sct_e2')) {
              combat.ployActionBtns.push({
                label: '조준 광학경 사용 (살상 5+ · 포화 · TP2회)',
                fn: "extUseEquipFlagInCombat('sctOcularsUsed','sct_e2','atk','조준 광학경 (살상 5+·포화)')"
              });
            }
          }
        } else {
          // 방어(def)
          if (isMelee && fs.designate > 0) {
            const dtDef = !!combat.ployConds.sct_fs_des_def;
            combat.ployCondChips.push({ key: 'sct_fs_des_def', label: '전진 정찰: 표적 지정 대상 반격 (균형)', active: dtDef });
            if (dtDef) {
              combat.defExtraBalanced = true;
              combat.ployNotes.push('[전진 정찰] 표적 지정: 지정 적 상대 근접 반격 균형(Balanced)');
            }
          }
          if (isRanged && defStrat.includes('sct_s1') && combat.cover) {
            const over6 = !combat.closeRange && !combat.ployConds.sct_s1_in6;
            if (!combat.closeRange) combat.ployCondChips.push({ key: 'sct_s1_in6', label: '게릴라 교전: 시야 적 6" 이내(미적용)', active: !!combat.ployConds.sct_s1_in6 });
            if (over6) {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
              combat.ployNotes.push('[전략] 게릴라 교전(Guerrilla Engagement): 엄폐·6" 초과 사격 방어 주사위 1개 무료 재굴림');
            }
          }
          const isSniper = !!(target && (target.tplKey === 'sct_sniper' || String(target.name || '').includes('스나이퍼')));
          if (isRanged && combat.cover && isSniper) {
            combat.ployIgnoreSaturate = true;
            combat.ployNotes.push('[요원 특성] 스나이퍼 위장 망토: 포화(Saturate) 무시 + 엄폐 방호 강화 가능');
          } else if (isRanged && combat.cover && !isSniper && hasTeamEquip(team, 'sct_e1')) {
            combat.ployCoverSaves += 1;
            combat.ployNotes.push('[장비] 위장 망토(Camo Cloak): 엄폐 피격 시 추가 일반 엄폐 방호 +1 자동 적용');
          }
        }
      },

      // 3) 울프 스카웃 교전 자동화
      wolf_scouts: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, atkFf, defFf, isMelee, isRanged } = ctx;
        const st = extGetStore(team);
        const hasFangbearer = (team.operatives || []).some(o => o.tplKey === 'ws_fangbearer' || String(o.name || '').includes('팽베어러'));

        if (side === 'atk') {
          const isWolf = isWolfFenrisian(attacker);
          // 팽베어러 영적 의술: 전투 내내 부상 무시 (죽어도 유지!)
          if (hasFangbearer && !isWolf) {
            combat.ignoreAtkInjured = true;
            combat.ployNotes.push('[요원 특성] 팽베어러 영적 의술: 부상(Injured) 능력치·무기 페널티 영구 무시');
          }
          // 원소의 폭풍 완전 내부 여부 토글
          const inStorm = !!combat.ployConds.ws_in_storm || !!st.wsStormFocus;
          combat.ployCondChips.push({ key: 'ws_in_storm', label: '원소의 폭풍 완전 내부 (6" 마커 내)', active: inStorm });

          if (inStorm) {
            // 거너: 폭풍의 분노 (플라즈마 맹공 + 과열 제거)
            if (isRanged && attacker && (attacker.tplKey === 'ws_gunner' || String(attacker.name || '').includes('거너')) && prof && /플라즈마/.test(String(prof.name || ''))) {
              combat.extraPunishing = true;
              combat.ployNotes.push('[요원 특성] 폭풍의 분노: 폭풍 완전 내부 플라즈마 맹공(Punishing) + 과충전 과열(Hot) 제거!');
            }
            // 헌터: 거친 기질 (모든 무기 중상)
            if (attacker && (attacker.tplKey === 'ws_hunter' || String(attacker.name || '').includes('헌터'))) {
              combat.extraSevere = true;
              combat.ployNotes.push('[요원 특성] 거친 기질(Fierce Temperament): 폭풍 완전 내부 무기 중상(Severe) 자동 적용');
            }
            // 서리 무기 (컴뱃 블레이드 살상 5+)
            if (isMelee && hasTeamEquip(team, 'ws_e1') && prof && /컴뱃 블레이드/.test(String(prof.name || ''))) {
              combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
              combat.ployNotes.push('[장비] 서리 무기(Frost Weapons · 26.08): 폭풍 완전 내부 컴뱃 블레이드 살상 5+');
            }
          }

          // 프로스트아이: 사냥꾼의 감각
          if (isRanged && attacker && (attacker.tplKey === 'ws_frosteye' || String(attacker.name || '').includes('프로스트아이')) && prof && /인스티게이터/.test(String(prof.name || ''))) {
            const sense = st.wsFrostSense || '';
            if (sense === '중상 (사냥꾼의 감각)') {
              combat.extraSevere = true;
              combat.ployNotes.push('[요원 특성] 사냥꾼의 감각: 인스티게이터 볼트 카빈 중상(Severe) 적용');
            } else if (sense === '포화+차폐무시 (사냥꾼의 감각)') {
              combat.extraSaturate = true;
              combat.ignoreObscured = true;
              combat.ployNotes.push('[요원 특성] 사냥꾼의 감각: 인스티게이터 포화(Saturate) + 적 차폐 무시 적용');
            }
          }

          // 전략 플로이: 폭풍의 진노 (근접 균형)
          if (isMelee && atkStrat.includes('ws_s2')) {
            const wrOn = inStorm || !!combat.ployConds.ws_s2_start;
            if (!inStorm) combat.ployCondChips.push({ key: 'ws_s2_start', label: '폭풍의 진노: 운용 시작 시 폭풍 내부 (근접 균형)', active: wrOn });
            if (wrOn) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 폭풍의 진노(Tempestuous Wrath): 폭풍 내/시작 근접 무기 균형(Balanced)');
            }
          }
          // 전략 플로이: 폭풍의 칼바람 (적 근접 ATK -1)
          if (isMelee && atkStrat.includes('ws_s3')) {
            const biteOn = inStorm || !!combat.ployConds.ws_s3_on;
            if (!inStorm) combat.ployCondChips.push({ key: 'ws_s3_on', label: '폭풍의 칼바람: 적이 폭풍 완전 내부 (적 ATK -1)', active: biteOn });
            if (biteOn) {
              combat.ployNotes.push('[전략] 폭풍의 칼바람(Storm\'s Bite): 폭풍 완전 내부 적 근접 무기 ATK -1 (최소 3)');
            }
          }
          // 총력전: 예민한 감각 / 로키아르의 축복
          if (isRanged && atkFf.includes('ws_f1')) {
            combat.extraSeekLight = true;
            combat.ignoreObscured = true;
            combat.ployNotes.push('[화력] 예민한 감각(Acute Senses): 사거리 6" · 저밀도 색적(Seek Light) · 적 차폐 무시');
          }
          if (isMelee && atkFf.includes('ws_f3') && !isWolf) {
            combat.extraRelentless = true;
            combat.ployNotes.push('[화력] 로키아르의 축복(Touched by Lokyar): 5" 고립 근접전 혹독(Relentless)');
          }
          // 전용 장비: 늑대 이빨 목걸이
          if (!isWolf && hasTeamEquip(team, 'ws_e3') && !combat.wsWolfteethUsed) {
            combat.ployActionBtns.push({ label: '늑대 이빨 목걸이 (실패 2+ → 일반 성공 1 · TP1회)', fn: 'useImp2WsWolfteethInCombat()' });
          }
        } else {
          // 방어(def)
          const isWolfDef = isWolfFenrisian(target);
          const inStormDef = !!combat.ployConds.ws_in_storm_def || !!st.wsStormFocus;
          combat.ployCondChips.push({ key: 'ws_in_storm_def', label: '방어자 폭풍 완전 내부 (6" 마커 내)', active: inStormDef });

          if (isRanged && defStrat.includes('ws_s1') && inStormDef) {
            if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
            combat.ployNotes.push('[전략] 폭풍의 장막(Cloaked by the Storm): 폭풍 완전 내부 사격 방어 주사위 1개 무료 재굴림');
          }
          if (isMelee && defStrat.includes('ws_s2') && inStormDef) {
            combat.defExtraBalanced = true;
            combat.ployNotes.push('[전략] 폭풍의 진노: 폭풍 완전 내부 근접 반격 균형(Balanced)');
          }
          if (isMelee && defStrat.includes('ws_s4')) {
            combat.ployNotes.push('[전략] 야만적 투사(26.08): 반격 종료 후 생존 & 장악 범위 유지 시 적에게 D3+1 피해!');
          }
          if (isRanged && defFf.includes('ws_f4') && !isWolfDef) {
            combat.promoteDefSaveToCrit += 1;
            combat.ployNotes.push('[화력] 초인적 생리학(Transhuman Physiology): 일반 방어 성공 1개 → 결정적 방호 승격');
          }
          // 전용 장비: 룬 부적 (폭풍 내부 사격 관통 -1)
          if (isRanged && !isWolfDef && inStormDef) {
            if (combat.wsRunicCharmUsed) {
              combat.ployPierceReduction += 1;
              combat.ployNotes.push('[장비] 룬 부적 적용됨: 상대 관통(Piercing) 수치 -1 경감 (TP당 1회)');
            } else if (hasTeamEquip(team, 'ws_e2')) {
              combat.ployActionBtns.push({
                label: '룬 부적 사용 (관통 -1 경감 · TP1회)',
                fn: "extUseEquipFlagInCombat('wsRunicCharmUsed','ws_e2','def','룬 부적 (관통 -1)')"
              });
            }
          }
          // 전용 장비: 부적 전리품 (폭풍 내부 근접 일반 성공 1회 피해 -1)
          if (isMelee && !isWolfDef && inStormDef && hasTeamEquip(team, 'ws_e4')) {
            combat.defFirstHitReduction += 1;
            combat.ployNotes.push('[장비] 부적 전리품(Talismanic Trophies): 폭풍 완전 내부 근접 일반 성공 1회 피해 -1 경감');
          }
          // 전용 장비: 늑대 이빨 목걸이 (근접 반격 시)
          if (isMelee && !isWolfDef && hasTeamEquip(team, 'ws_e3') && !combat.wsWolfteethUsed) {
            combat.ployActionBtns.push({ label: '늑대 이빨 목걸이 (반격 실패 2+ → 일반 성공 1)', fn: 'useImp2WsWolfteethInCombat()' });
          }
        }
      }
    },

    // ------------------------------------------------------------------------
    // 총력전 플로이 즉발 효과 (EXTRA_FACTION_FIREFIGHT_INSTANT)
    // ------------------------------------------------------------------------
    firefightInstant: {
      sct_f3: (teamKey) => {
        if (!combat || teamKey !== combat.atkTeam || combat.sctEmboldenedUsed) return;
        const hit = (combat.atkDice || []).find(d => !d.discarded && !d.used && d.res === 'hit');
        if (hit) {
          hit.res = 'crit';
          hit.promotedRes = 'crit';
          hit.rerolled = true;
          combat.sctEmboldenedUsed = true;
          if (combat.mode === 'ranged') {
            if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
            if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
          }
          if (typeof toast === 'function') toast('고무된 수련병 발동! 일반 성공 1개 → 결정적 성공 승격');
        }
      },
      ws_f3: (teamKey) => {
        if (!combat || teamKey !== combat.atkTeam) return;
        combat.extraRelentless = true;
        if (typeof toast === 'function') toast('로키아르의 축복 발동! 고립 근접전 혹독(전부 재굴림) 활성화');
      },
      ws_f4: (teamKey) => {
        if (!combat || teamKey !== combat.defTeam || combat.mode !== 'ranged' || !combat.defRolled || combat.transhumanPromotedThisCombat) return;
        const normSave = (combat.defDice || []).find(d => d.res === 'hit');
        if (normSave) {
          normSave.res = 'crit';
          normSave.rerolled = true;
          combat.transhumanPromotedThisCombat = true;
          if (typeof calcShootingDamage === 'function') calcShootingDamage();
          if (typeof toast === 'function') toast('초인적 생리학 발동! 일반 방어 1개 → 결정적 방호 승격');
        }
      }
    },

    // ------------------------------------------------------------------------
    // 전용 장비 부여 무기 (EXTRA_FACTION_EQUIP_WEAPONS)
    // ------------------------------------------------------------------------
    equipWeapons: {
      scout_squad: (list, team, op, mode, addIfMissing) => {
        if (mode === 'melee' && hasTeamEquip(team, 'sct_e3')) {
          const alreadyBetter = list.some(p => /컴뱃 블레이드/.test(String(p.name || '')) && p.atk >= 4);
          if (!alreadyBetter) {
            addIfMissing({ name: '컴뱃 블레이드 (전용 장비)', atk: 3, hit: '3+', dmg: '4/5', wr: '-', _equipId: 'sct_e3' });
          }
        }
      }
    },

    // ------------------------------------------------------------------------
    // 인터랙티브 트래커 배너 HUD (EXTRA_FACTION_TRACKER_BANNERS)
    // ------------------------------------------------------------------------
    trackerBanner: {
      // 1) 래틀링 배너: 도주 · 표적 지정 · 오그린 미편성 0 CP 플로이 · 인계철선 추적
      ratlings: (team, teamKey) => {
        const st = extGetStore(team);
        const ogrynCnt = (team.operatives || []).filter(o => isRatlingOgryn(o)).length;
        const freePloysMax = Math.max(0, 3 - ogrynCnt);
        const freePloysRem = typeof st.ratFreePloysRem === 'number' ? st.ratFreePloysRem : freePloysMax;
        const scarperCnt = Number(st.ratScarperUsed) || 0;
        const hasBomber = (team.operatives || []).some(o => o.tplKey === 'rat_bomber' || String(o.name || '').includes('봄버'));
        const tripRem = typeof st.ratTripRem === 'number' ? st.ratTripRem : 2;
        const targetOn = st.ratTargetActive === '표적 지정 활성';

        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(101,163,13,0.16);border:1px solid rgba(101,163,13,0.55);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
                <button type="button" class="rule-pill rule-pill-emerald" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','도주',event)">${ktFactionTokenSvg('rat_scarper', 15)}<span>도주(${scarperCnt}회) ?</span></button>
                <button type="button" class="status-chip ${targetOn ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','ratTargetActive','표적 지정 활성')">표적 지정(살상5+)</button>
                ${freePloysMax > 0 ? `<span class="badge badge-orange mono">0CP 플로이 ${freePloysRem}/${freePloysMax}</span>` : `<span class="badge mono">오그린/불그린 ${ogrynCnt}/3</span>`}
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 6px;" title="이번 TP 도주 카운트 +1" onclick="extAdjustCounter('${teamKey}','ratScarperUsed',1,0,11,'이번 TP 도주 횟수')">도주+</button>
                ${freePloysMax > 0 ? `<button type="button" class="btn btn-xs btn-ghost-orange" style="min-height:26px;padding:2px 6px;" title="무료 플로이 1회 차감" onclick="extAdjustCounter('${teamKey}','ratFreePloysRem',-1,0,${freePloysMax},'남은 0CP 무료 플로이')">0CP-</button>` : ''}
                ${hasBomber ? `<button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:26px;padding:2px 6px;" title="인계철선 마커 기폭 차감" onclick="extAdjustCounter('${teamKey}','ratTripRem',-1,0,2,'남은 인계철선 마커')">철선 ${tripRem}/2</button>` : ''}
              </div>
            </div>
            ${targetOn ? renderOptionSummaryBar('표적 지정 활성', 'trait', '') : ''}
          </div>`;
      },

      // 2) 스카웃 스쿼드 배너: 전진 정찰 6회 선택기 · 전술 기동/양동 작전 · 워리어 무료 연막/섬광
      scout_squad: (team, teamKey) => {
        const st = extGetStore(team);
        const fs = st.fsCounts || {};
        const totalFs = Object.values(fs).reduce((a, b) => a + (Number(b) || 0), 0);
        const smokeRem = typeof st.sctSmokeRem === 'number' ? st.sctSmokeRem : 1;
        const stunRem = typeof st.sctStunRem === 'number' ? st.sctStunRem : 1;
        const tacRem = typeof st.fsTacticalRem === 'number' ? st.fsTacticalRem : (fs.tactical > 0 ? 2 : 0);
        const divRem = typeof st.fsDiversionRem === 'number' ? st.fsDiversionRem : (fs.diversion > 0 ? 1 : 0);

        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(37,99,235,0.16);border:1px solid rgba(37,99,235,0.55);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
                <button type="button" class="rule-pill rule-pill-cyan" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','전진 정찰',event)">${ktFactionTokenSvg('sct_target', 15)}<span>전진 정찰 ${totalFs}/6 ?</span></button>
                ${fs.tactical > 0 ? `<button type="button" class="badge badge-emerald mono" onclick="extAdjustCounter('${teamKey}','fsTacticalRem',-1,0,2,'남은 전술 기동(+1 APL)')">전술기동 ${tacRem}/2</button>` : ''}
                ${fs.diversion > 0 ? `<button type="button" class="badge badge-orange mono" onclick="extAdjustCounter('${teamKey}','fsDiversionRem',-1,0,1,'남은 양동 작전(-1 APL)')">양동 ${divRem}/1</button>` : ''}
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="btn btn-xs ${smokeRem > 0 ? 'btn-ghost-cyan' : ''}" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','sctSmokeRem',${smokeRem > 0 ? -1 : 1},0,1,'워리어 무료 연막탄')">연막 ${smokeRem}/1</button>
                <button type="button" class="btn btn-xs ${stunRem > 0 ? 'btn-ghost-orange' : ''}" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','sctStunRem',${stunRem > 0 ? -1 : 1},0,1,'워리어 무료 섬광탄')">섬광 ${stunRem}/1</button>
              </div>
            </div>
            <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
              ${SCT_FS_OPTIONS.map(o => {
                const c = Number(fs[o.id]) || 0;
                return `<button type="button" class="status-chip ${c > 0 ? 'on-orange' : ''}" title="${esc(o.short)}" onclick="cycleImp2ScoutForwardOption('${teamKey}','${o.id}')">${esc(o.label)}${o.max > 1 ? `(${c}/${o.max})` : (c > 0 ? ' ✓' : '')}</button>`;
              }).join('')}
            </div>
          </div>`;
      },

      // 3) 울프 스카웃 배너: 원소의 폭풍 토글 · 룬 점술 3D6 · 늑대의 교활함/덮치기 · 사냥꾼의 감각
      wolf_scouts: (team, teamKey) => {
        const st = extGetStore(team);
        const stormOn = !!st.wsStormFocus;
        const hasSkjald = (team.operatives || []).some(o => o.tplKey === 'ws_rune_priest' || String(o.name || '').includes('룬 프리스트'));
        const hasFrost = (team.operatives || []).some(o => o.currentWounds > 0 && (o.tplKey === 'ws_frosteye' || String(o.name || '').includes('프로스트아이')));
        const guileRem = typeof st.wsGuileRem === 'number' ? st.wsGuileRem : 1;
        const pounceRem = typeof st.wsPounceRem === 'number' ? st.wsPounceRem : 1;
        const curTpRuneKey = `wsRuneTp${Math.min(4, Math.max(1, state.tp || 1))}`;
        const curTpRunes = Number(st[curTpRuneKey]) || 0;
        const frostSense = st.wsFrostSense || '';

        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(56,189,248,0.15);border:1px solid rgba(56,189,248,0.55);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
                <button type="button" class="rule-pill rule-pill-cyan" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','원소의 폭풍',event)">${ktFactionTokenSvg('ws_storm', 15)}<span>원소의 폭풍 ?</span></button>
                <button type="button" class="status-chip ${stormOn ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','wsStormFocus','on')">${stormOn ? '폭풍 내부 기본 ON' : '폭풍 기본 OFF'}</button>
                <button type="button" class="badge ${guileRem > 0 ? 'badge-emerald' : ''} mono" onclick="extAdjustCounter('${teamKey}','wsGuileRem',${guileRem > 0 ? -1 : 1},0,1,'늑대의 교활함(주도권 재굴림)')">교활함 ${guileRem}/1</button>
                <button type="button" class="badge ${pounceRem > 0 ? 'badge-orange' : ''} mono" onclick="extAdjustCounter('${teamKey}','wsPounceRem',${pounceRem > 0 ? -1 : 1},0,1,'펜리시안 울프 덮치기')">덮치기 ${pounceRem}/1</button>
              </div>
              ${hasSkjald ? `
                <div class="flex items-center gap-1 shrink-0">
                  ${st.wsRunesRolled
                    ? `<button type="button" class="btn btn-xs ${curTpRunes > 0 ? 'btn-cyan' : ''}" style="min-height:26px;padding:2px 6px;" title="이번 TP 무료 지휘 재굴림 사용" onclick="extAdjustCounter('${teamKey}','${curTpRuneKey}',-1,0,3,'TP${state.tp} 무료 지휘 재굴림')">룬TP${state.tp}:${curTpRunes}</button>`
                    : `<button type="button" class="btn btn-xs btn-cyan" style="min-height:26px;padding:2px 6px;" onclick="rollImp2CastRunes('${teamKey}')">룬점술 3D6</button>`}
                </div>` : ''}
            </div>
            ${hasFrost ? `
              <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
                <span class="badge badge-cyan shrink-0">프로스트아이 감각</span>
                <button type="button" class="status-chip ${frostSense === '중상 (사냥꾼의 감각)' ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','wsFrostSense','중상 (사냥꾼의 감각)')">중상</button>
                <button type="button" class="status-chip ${frostSense === '포화+차폐무시 (사냥꾼의 감각)' ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','wsFrostSense','포화+차폐무시 (사냥꾼의 감각)')">포화+차폐무시</button>
              </div>` : ''}
          </div>`;
      }
    },

    // ------------------------------------------------------------------------
    // 전환점(TP) 초기화 훅 (EXTRA_FACTION_TP_RESET)
    // ------------------------------------------------------------------------
    tpReset: {
      ratlings: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.ratScarperUsed = 0;
        st.ratTargetActive = '';
        if (Array.isArray(prescNotes)) {
          prescNotes.push(`${who} 래틀링: TP ${nextTp} 도주(Scarper) 초기화 · 픽서 [표적 지정] 전략 갬빗 확인`);
        }
      },
      scout_squad: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.sctSmokeRem = 1;
        st.sctStunRem = 1;
        if (nextTp === 3 && st.fsCounts && st.fsCounts.trip_alarm > 0 && Array.isArray(prescNotes)) {
          prescNotes.push(`${who} 스카웃 스쿼드: TP 3 준비 단계 — [경보선(Trip Alarm)] 마커를 전장에서 제거하세요!`);
        }
      },
      wolf_scouts: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        const rCnt = Number(st[`wsRuneTp${nextTp}`]) || 0;
        if (Array.isArray(prescNotes)) {
          prescNotes.push(`${who} 울프 스카웃: [원소의 폭풍] 마커 재배치 갬빗${rCnt > 0 ? ` · TP ${nextTp} 룬 점술 0 CP 지휘 재굴림 ${rCnt}회 보유!` : ''}`);
        }
      }
    },

    // ------------------------------------------------------------------------
    // 전략 단계 갬빗 안내 (EXTRA_FACTION_GAMBIT_NOTES)
    // ------------------------------------------------------------------------
    gambitNotes: {
      ratlings: (team, who) => {
        const notes = [];
        const hasFixer = (team.operatives || []).some(o => o.currentWounds > 0 && (o.tplKey === 'rat_fixer' || String(o.name || '').includes('픽서')));
        if (hasFixer) notes.push(`<b>${who} 래틀링 [표적 지정]:</b> 픽서 시야 내 적 1명 지정 → 이번 TP 라이플 사격 시 살상 5+`);
        const ogrynCnt = (team.operatives || []).filter(o => isRatlingOgryn(o)).length;
        const st = extGetStore(team);
        const freeRem = typeof st.ratFreePloysRem === 'number' ? st.ratFreePloysRem : Math.max(0, 3 - ogrynCnt);
        if (freeRem > 0) notes.push(`<b>${who} 래틀링 무료 플로이:</b> 오그린/불그린 미편성 보너스 0 CP 플로이 <b>${freeRem}회</b> 남음`);
        return notes;
      },
      scout_squad: (team, who) => {
        const notes = [];
        const st = extGetStore(team);
        const fs = st.fsCounts || {};
        const tacRem = typeof st.fsTacticalRem === 'number' ? st.fsTacticalRem : (fs.tactical > 0 ? 2 : 0);
        const divRem = typeof st.fsDiversionRem === 'number' ? st.fsDiversionRem : (fs.diversion > 0 ? 1 : 0);
        if (fs.tactical > 0 && tacRem > 0) notes.push(`<b>${who} 스카웃 [전술 기동 갬빗]:</b> 아군 1명 +1 APL (남은 ${tacRem}/2회)`);
        if (fs.diversion > 0 && divRem > 0) notes.push(`<b>${who} 스카웃 [양동 작전 갬빗]:</b> 전장 끝선 6" 내 적 1명 -1 APL (남은 ${divRem}/1회)`);
        if (state.tp === 3 && fs.trip_alarm > 0) notes.push(`<b>${who} 스카웃 [경보선 종료]:</b> TP 3 준비 단계에 경보선 마커를 제거하세요.`);
        return notes;
      },
      wolf_scouts: (team, who) => {
        const notes = [`<b>${who} 울프 스카웃 [원소의 폭풍]:</b> 전략 갬빗으로 폭풍 마커를 전장 원하는 위치에 재배치 (수평 6" 완전 내부)`];
        const st = extGetStore(team);
        const pounceRem = typeof st.wsPounceRem === 'number' ? st.wsPounceRem : 1;
        const hasWolf = (team.operatives || []).some(o => o.currentWounds > 0 && isWolfFenrisian(o));
        if (hasWolf && pounceRem > 0) notes.push(`<b>${who} 펜리시안 울프 [덮치기 갬빗]:</b> 전투당 1회 무료 돌격/후퇴/재배치 (사용 시 다음 운용 끝까지 APL -1)`);
        const tpR = Number(st[`wsRuneTp${state.tp}`]) || 0;
        if (tpR > 0) notes.push(`<b>${who} 룬 프리스트 [룬 점술]:</b> 이번 TP ${state.tp}에 지휘 재굴림 0 CP <b>${tpR}회</b> 사용 가능!`);
        return notes;
      }
    },

    // ------------------------------------------------------------------------
    // 방호 수치(SV) 동적 보정 (EXTRA_FACTION_SV_MOD)
    // ------------------------------------------------------------------------
    svMod: {
      ratlings: (op) => {
        if (!op) return null;
        if (op.tplKey === 'rat_bullgryn' || String(op.name || '').includes('불그린')) {
          const sh = (op.slots || []).find(s => s.id === 'shield');
          if (!sh || sh.selected === 'slab') return '3+';
        }
        return null;
      }
    },

    // ------------------------------------------------------------------------
    // 이동력(M) 동적 보정 (EXTRA_FACTION_MOVE_MOD)
    // ------------------------------------------------------------------------
    moveMod: {
      scout_squad: () => 0
    },

    // ------------------------------------------------------------------------
    // 로스터 편성 제한 검증 (EXTRA_FACTION_ROSTER_CHECK)
    // ------------------------------------------------------------------------
    rosterCheck: {
      ratlings: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd) return '';
        if (key === 'rat_bullgryn' || key === 'rat_ogryn') {
          const curOgr = (draftObj.counts.rat_bullgryn || 0) + (draftObj.counts.rat_ogryn || 0);
          if (curOgr >= 3) {
            return '공식 규칙: 불그린과 오그린은 합계 최대 3명까지 편성할 수 있습니다.';
          }
        }
        return '';
      },
      wolf_scouts: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd) return '';
        if (key !== 'ws_fenrisian_wolf') {
          const hasWolf = (draftObj.counts.ws_fenrisian_wolf || 0) > 0;
          const curTotal = (draftObj.leaderKey ? 1 : 0) + Object.values(draftObj.counts || {}).reduce((a, b) => a + (b || 0), 0);
          if (!hasWolf && curTotal >= f.maxSize - 1) {
            return '공식 규칙: 울프 스카웃 로스터에는 펜리시안 울프 1마리가 필수입니다.';
          }
        }
        return '';
      }
    }
  });
})();

/* ============================================================================
   KILL TEAM 3RD (KT24) v6.70 - 엘다(Aeldari) 확장 팩션 3종 풀스펙 모듈
   1. 엑소다이트 드래곤 마스터 (Exodite Dragon Masters)
   2. 핸드 오브 디 아콘 (Hand of the Archon)
   3. 맨드레이크 (Mandrakes)
   * 선행 로드 필수: data.js, ploy.js, tokens.js, factions_ext_core.js *
   ============================================================================ */
(function () {
  const W_AEL = {
    // ------------------------------------------------------------------------
    // 1. 엑소다이트 드래곤 마스터 (Exodite Dragon Masters · 26년 10·12월 에라타 반영)
    // ------------------------------------------------------------------------
    edmSolarCarbine: {
      name: '솔라 카빈', type: 'ranged',
      profiles: [{ name: '솔라 카빈', atk: 4, hit: '3+', dmg: '3/3', wr: '궤멸 1' }]
    },
    edmLongRifle: {
      name: '롱 라이플', type: 'ranged',
      profiles: [
        { name: '롱 라이플 (기동)', atk: 4, hit: '3+', dmg: '3/3', wr: '궤멸 1' },
        { name: '롱 라이플 (정지)', atk: 4, hit: '2+', dmg: '3/3', wr: '궤멸 3, 정조준*' }
      ]
    },
    edmVenomcrestSpit: {
      name: '베놈크레스트 침', type: 'ranged',
      profiles: [{ name: '베놈크레스트 침', atk: 4, hit: '3+', dmg: '3/4', wr: '사거리 8", 중상, 격류 2"' }]
    },
    edmEarthenWrath: {
      name: '대지의 분노', type: 'ranged',
      profiles: [{ name: '대지의 분노 (업그레이드)', atk: 4, hit: '3+', dmg: '4/3', wr: '궤멸 2, 포화, 대지의 분노*' }]
    },
    edmDrakesteedFangs: {
      name: '드레이크스티드 송곳니와 발톱', type: 'melee',
      profiles: [{ name: '드레이크스티드 송곳니와 발톱', atk: 6, hit: '3+', dmg: '3/5', wr: '무자비' }]
    },
    edmMoonblades: {
      name: '문블레이드', type: 'melee',
      profiles: [{ name: '문블레이드', atk: 5, hit: '3+', dmg: '4/6', wr: '살상 5+' }]
    },
    edmHuntingBlade: {
      name: '헌팅 블레이드', type: 'melee',
      profiles: [{ name: '헌팅 블레이드', atk: 3, hit: '3+', dmg: '3/5', wr: '살상 5+' }]
    },
    edmStoneStave: {
      name: '스톤 스태프', type: 'melee',
      profiles: [{ name: '스톤 스태프', atk: 4, hit: '3+', dmg: '3/5', wr: '사이킥, 살상 5+, 충격, 혼미' }]
    },
    edmDrakolitheFangs: {
      name: '송곳니와 발톱', type: 'melee',
      profiles: [{ name: '송곳니와 발톱', atk: 4, hit: '3+', dmg: '3/4', wr: '파쇄' }]
    },

    // ------------------------------------------------------------------------
    // 2. 핸드 오브 디 아콘 (Hand of the Archon · 26년 10월 에라타 반영)
    // ------------------------------------------------------------------------
    hoaBlastPistol: {
      name: '블래스트 피스톨', type: 'ranged',
      profiles: [{ name: '블래스트 피스톨', atk: 4, hit: '3+', dmg: '3/4', wr: '사거리 8", 관통 2' }]
    },
    hoaSplinterPistol: {
      name: '스플린터 피스톨', type: 'ranged',
      profiles: [{ name: '스플린터 피스톨', atk: 4, hit: '3+', dmg: '2/4', wr: '사거리 8", 살상 5+' }]
    },
    hoaSplinterRifle: {
      name: '스플린터 라이플', type: 'ranged',
      profiles: [{ name: '스플린터 라이플', atk: 4, hit: '3+', dmg: '2/4', wr: '살상 5+' }]
    },
    hoaStingerPistol: {
      name: '스팅어 피스톨', type: 'ranged',
      profiles: [{ name: '스팅어 피스톨', atk: 4, hit: '3+', dmg: '3/5', wr: '사거리 8", 살상 5+, 스팅어*' }]
    },
    hoaStimNeedler: {
      name: '스팀-니들러', type: 'ranged',
      profiles: [{ name: '스팀-니들러', atk: 4, hit: '3+', dmg: '0/0', wr: '사거리 3", 살상 3+, 혼미' }]
    },
    hoaRazorwing: {
      name: '레이저윙', type: 'ranged',
      profiles: [{ name: '레이저윙', atk: 4, hit: '4+', dmg: '1/2', wr: '포화, 색적, 무성' }]
    },
    hoaShardcarbine: {
      name: '샤드카빈', type: 'ranged',
      profiles: [{ name: '샤드카빈', atk: 4, hit: '2+', dmg: '2/2', wr: '궤멸 2, 살상 5+' }]
    },
    hoaBlaster: {
      name: '블래스터', type: 'ranged',
      profiles: [{ name: '블래스터', atk: 4, hit: '3+', dmg: '4/5', wr: '관통 2' }]
    },
    hoaShredder: {
      name: '슈레더', type: 'ranged',
      profiles: [{ name: '슈레더', atk: 4, hit: '3+', dmg: '4/5', wr: '파쇄, 격류 2"' }]
    },
    hoaDarkLance: {
      name: '다크 랜스', type: 'ranged',
      profiles: [{ name: '다크 랜스', atk: 4, hit: '3+', dmg: '6/7', wr: '중화기 (질주 한정), 관통 2' }]
    },
    hoaSplinterCannon: {
      name: '스플린터 캐논', type: 'ranged',
      profiles: [
        { name: '스플린터 캐논 (집중)', atk: 5, hit: '3+', dmg: '3/5', wr: '중화기 (질주 한정), 살상 5+' },
        { name: '스플린터 캐논 (소사)', atk: 4, hit: '3+', dmg: '3/5', wr: '중화기 (질주 한정), 살상 5+, 격류 1"' }
      ]
    },
    hoaVenomBlade: {
      name: '베놈 블레이드', type: 'melee',
      profiles: [{ name: '베놈 블레이드', atk: 4, hit: '3+', dmg: '4/5', wr: '살상 4+' }]
    },
    hoaAgoniser: {
      name: '아고나이저', type: 'melee',
      profiles: [{ name: '아고나이저', atk: 4, hit: '3+', dmg: '3/5', wr: '무자비, 살상 5+, 충격' }]
    },
    hoaPowerWeapon: {
      name: '파워 웨폰', type: 'melee',
      profiles: [{ name: '파워 웨폰', atk: 4, hit: '3+', dmg: '4/6', wr: '살상 5+' }]
    },
    hoaArrayBlades: {
      name: '어레이 오브 블레이드', type: 'melee',
      profiles: [{ name: '어레이 오브 블레이드', atk: 3, hit: '3+', dmg: '3/4', wr: '-' }]
    },
    hoaRazorflail: {
      name: '레이저플레일', type: 'melee',
      profiles: [{ name: '레이저플레일', atk: 4, hit: '2+', dmg: '4/5', wr: '무자비, 휘감기*' }]
    },
    hoaPainSculptors: {
      name: '페인 스컬프터', type: 'melee',
      profiles: [{ name: '페인 스컬프터', atk: 4, hit: '3+', dmg: '4/5', wr: '집요, 박피*' }]
    },

    // ------------------------------------------------------------------------
    // 3. 맨드레이크 (Mandrakes · 26년 11월 에라타 반영)
    // ------------------------------------------------------------------------
    mdkBaleblast: {
      name: '베일블래스트', type: 'ranged',
      profiles: [{ name: '베일블래스트', atk: 4, hit: '3+', dmg: '3/4', wr: '영혼타격*' }]
    },
    mdkBalesurge: {
      name: '베일서지', type: 'ranged',
      profiles: [
        { name: '베일서지 (폭발)', atk: 5, hit: '3+', dmg: '3/4', wr: '폭발 2", 영혼타격*' },
        { name: '베일서지 (연소)', atk: 5, hit: '3+', dmg: '3/4', wr: '살상 5+, 영혼타격*' }
      ]
    },
    mdkHorrifyingScream: {
      name: '공포의 비명', type: 'ranged',
      profiles: [{ name: '공포의 비명', atk: 5, hit: '2+', dmg: '2/2', wr: '사거리 6", 궤멸 2, 저밀도 색적, 혼미, 영혼타격*' }]
    },
    mdkHuskblade: {
      name: '허스크블레이드', type: 'melee',
      profiles: [{ name: '허스크블레이드', atk: 5, hit: '3+', dmg: '4/6', wr: '살상 5+, 충격' }]
    },
    mdkBaleblade: {
      name: '베일블레이드', type: 'melee',
      profiles: [{ name: '베일블레이드', atk: 4, hit: '3+', dmg: '5/6', wr: '무자비, 살상 5+' }]
    },
    mdkGlimmersteel: {
      name: '글리머스틸 블레이드', type: 'melee',
      profiles: [{ name: '글리머스틸 블레이드', atk: 4, hit: '3+', dmg: '4/5', wr: '살상 5+' }]
    }
  };

  // 엑소다이트 팩션 커스텀 인컴뱃 헬퍼 (클랜 부적 · 드래곤스케일 메시)
  window.useEdmClanTalismansInCombat = function () {
    if (typeof combat === 'undefined' || !combat || combat.edmTalismanUsed) return;
    const misses = (combat.atkDice || []).filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss');
    if (misses.length < 2) {
      if (typeof toastWarn === 'function') toastWarn('클랜 부적은 공격 실패 주사위가 2개 이상일 때 사용할 수 있습니다.');
      return;
    }
    misses[0].discarded = true;
    misses[0].used = true;
    misses[1].res = 'hit';
    misses[1].promotedRes = 'hit';
    misses[1].rerolled = true;
    combat.edmTalismanUsed = true;
    if (typeof consumeTeamEquipOne === 'function') consumeTeamEquipOne(combat.atkTeam, 'edm_e4', '실패 2개 중 1개 버림 · 1개 일반 성공 전환');
    if (combat.mode === 'ranged') {
      if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
      if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
    }
    if (typeof renderCombat === 'function') renderCombat();
    if (typeof toast === 'function') toast('클랜 부적 발동: 실패 1개 제거 · 1개 일반 성공 전환!');
  };

  window.useEdmDragonscaleInCombat = function () {
    if (typeof combat === 'undefined' || !combat || combat.mode !== 'ranged' || !combat.defRolled || combat.edmDragonscaleUsed) return;
    const normSave = (combat.defDice || []).find(d => !d.discarded && d.res === 'hit');
    if (!normSave) {
      if (typeof toastWarn === 'function') toastWarn('결정적 방호로 승격할 일반 방어 성공 주사위가 없습니다.');
      return;
    }
    normSave.res = 'crit';
    normSave.rerolled = true;
    combat.edmDragonscaleUsed = true;
    if (typeof consumeTeamEquipOne === 'function') consumeTeamEquipOne(combat.defTeam, 'edm_e2', '일반 방어 성공 1개 → 결정적 성공 승격');
    if (typeof calcShootingDamage === 'function') calcShootingDamage();
    if (typeof renderCombat === 'function') renderCombat();
    if (typeof toast === 'function') toast('드래곤스케일 메시 발동: 일반 방호 1개 → 결정적 방호 승격!');
  };

  // 핸드 오브 디 아콘: 어둠에서 죽음을(일반→치명 승격) · 고통 토큰 즉발 소비
  window.useHoaDarknessCritInCombat = function () {
    if (typeof combat === 'undefined' || !combat || combat.hoaDarknessUsed) return;
    const hit = (combat.atkDice || []).find(d => !d.discarded && !d.used && d.res === 'hit');
    if (!hit) {
      if (typeof toastWarn === 'function') toastWarn('결정적 성공으로 승격할 일반 성공 주사위가 없습니다.');
      return;
    }
    hit.res = 'crit';
    hit.promotedRes = 'crit';
    hit.rerolled = true;
    combat.hoaDarknessUsed = true;
    if (combat.mode === 'ranged') {
      if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
      if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
    }
    if (typeof renderCombat === 'function') renderCombat();
    if (typeof toast === 'function') toast('어둠에서 죽음을 발동: 일반 성공 1개 → 결정적 성공 승격!');
  };

  // 엑소다이트 드래곤 마스터: 예비대 배치 설정 · TP 1 가장자리 진입 · 기승 2회 운용 헬퍼
  window.edmOpenDeployModal = function (teamKey = 'my') {
    const team = state && state.teams && state.teams[teamKey];
    if (!team || team.factionId !== 'exodite_dragon_masters') return;
    const alive = (team.operatives || []).filter(o => o.currentWounds > 0);
    const mounted = alive.filter(o => o.tplKey !== 'edm_drakolithe' && !String(o.name || '').includes('드레이콜리스'));
    const resCnt = mounted.filter(o => !!o.inReserve).length;
    openChoiceModal(
      `엑소다이트 용기병 예비대 설정 (전장 ${alive.length - resCnt} · 예비대 ${resCnt})`,
      '공식 규칙: 드레이콜리스 2기는 지상 초기 배치, 기승 드래곤 마스터 3기는 예비대 대기 후 TP 1 첫 활성화 시 아군 킬존 가장자리로 진입(Turn 1AP)합니다.',
      [
        ...mounted.map(o => ({
          label: `${o.name} — ${o.inReserve ? '[예비대 대기] → 전장 진입' : '[전장 진입] → 예비대 되돌림'}`,
          cls: o.inReserve ? 'btn-emerald' : 'btn-orange',
          onClick: () => {
            o.inReserve = !o.inReserve;
            saveState();
            renderTracker();
            toast(`${o.name}: ${o.inReserve ? '예비대 대기' : '전장 진입'} 전환`);
            setTimeout(() => edmOpenDeployModal(teamKey), 50);
          }
        })),
        { label: '완료', cls: 'btn-cyan', onClick: () => {} }
      ]
    );
  };

  window.edmDeployFromReserve = function (teamKey, opId, spendAp = 1) {
    const team = state && state.teams && state.teams[teamKey];
    const op = team && (team.operatives || []).find(o => o.id === opId);
    if (!op) return;
    const rem = typeof getRemAp === 'function' ? getRemAp(op) : (op.remAp || 0);
    if (spendAp > 0 && rem < spendAp) {
      toastWarn(`잔여 AP가 부족합니다! (Turn ${spendAp} AP 필요)`);
      return;
    }
    pushUndo(`${op.name} 예비대 전장 진입`);
    op.inReserve = false;
    if (spendAp > 0) {
      op.remAp = Math.max(0, rem - spendAp);
      if (!Array.isArray(op.actionsUsed)) op.actionsUsed = [];
      op.actionsUsed.push('예비대 진입 (Turn)');
    }
    if (typeof addBattleLog === 'function') {
      addBattleLog(`[${teamKey === 'my' ? '내 팀' : '상대'}] ${op.name} 아군 킬존 가장자리 예비대 진입${spendAp > 0 ? ' (Turn -1 AP)' : ''}`);
    }
    saveState();
    renderTracker();
    if (typeof renderOpControlModal === 'function' && typeof opControlCtx !== 'undefined' && opControlCtx) renderOpControlModal();
    toast(`${op.name} 전장 진입 완료! 잔여 AP로 계속 운용하세요.`);
  };

  window.edmFinishFirstAct = function (teamKey, opId) {
    const team = state && state.teams && state.teams[teamKey];
    const op = team && (team.operatives || []).find(o => o.id === opId);
    if (!op) return;
    pushUndo(`${op.name} 1회차 운용 마침`);
    op.edmActCount = 1;
    op.ready = true;
    op.actionsUsed = [];
    if (typeof addBattleLog === 'function') {
      addBattleLog(`[${teamKey === 'my' ? '내 팀' : '상대'}] ${op.name} 1/2회차 운용 종료 (잔여 ${typeof getRemAp === 'function' ? getRemAp(op) : op.remAp} AP · 2회차 준비 상태 유지)`);
    }
    saveState();
    if (typeof closeOpControlModal === 'function') closeOpControlModal();
    renderTracker();
    toast(`${op.name} 1/2회차 종료! 이번 TP 2회차 운용 대기 상태로 유지됩니다.`);
  };

  registerFactionPack({
    weapons: W_AEL,

    icons: {
      // 엑소다이트 드래곤 마스터: 용의 날개 & 룬 창
      exodite_dragon_masters: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 4L22 12L31 10L25 19L29 27L18 24L7 27L11 19L5 10L14 12L18 4Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M18 8V31M13 18L18 14L23 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="18" cy="20" r="2.2" fill="currentColor"/>
      </svg>`,
      // 핸드 오브 디 아콘: 드루카리 카발 역삼각 검 & 초승달 문양
      hand_of_the_archon: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="6,7 30,7 18,31" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M18 10V26M14 15H22M15 20H21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M14.5 11.5C15.5 9.8 20.5 9.8 21.5 11.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
      // 맨드레이크: 엘린드라흐 낫 룬 & 그림자 불꽃
      mandrakes: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="6,7 30,7 18,31" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M16 11C21.5 10.5 23.5 14.5 20.5 17.5C18.5 19.5 17.5 21 18 26" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M13 15L18 17.5L14 21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },

    factions: {
      // ======================================================================
      // 1. 엑소다이트 드래곤 마스터 (Exodite Dragon Masters)
      // ======================================================================
      exodite_dragon_masters: {
        id: 'exodite_dragon_masters',
        army: 'aeldari',
        name: '엑소다이트 드래곤 마스터',
        eng: 'Exodite Dragon Masters',
        tag: '엑소다이트 엘다',
        color: '#16a34a',
        minSize: 5,
        maxSize: 5,
        leaderMode: 'fixed',
        ruleSummary: '기승 3인방(24W·TP당 2회 운용·예비 진입) · 수은의 속도(4+/7+ 자동 방호) · 드레이콜리스 ×2',
        ruleText: '고정 편성 5명: 클랜블레이드(필수) + 레이스토커 + 스톤싱어 + 드레이콜리스 2마리',
        recommended: ['edm_clanblade', 'edm_leystalker', 'edm_stonesinger', 'edm_drakolithe', 'edm_drakolithe'],
        leaders: [{
          key: 'edm_clanblade',
          name: '드래곤 마스터 클랜블레이드',
          role: '리더 · 기승 근접',
          w: 24, apl: 4, sv: '3+', m: '12"',
          triggers: {
            fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
            tags: ['기승(TP당 2회·최대 3AP)', '수은의 속도', '스케일실드(관통-1)', '클랜블레이드 업그레이드(2종)'],
            customAlert: '스케일실드: 사격 피격 시 치명타가 없으면 상대 관통 -1 (관통 1 무시). 클랜블레이드 업그레이드 2종 확인!',
            customCond: '적 사격에서 치명타가 보전되지 않았나요?'
          },
          slots: [],
          fixedWeapons: [W_AEL.edmSolarCarbine, W_AEL.edmMoonblades, W_AEL.edmDrakesteedFangs]
        }],
        pool: [
          {
            key: 'edm_leystalker',
            name: '드래곤 마스터 레이스토커',
            role: '기승 저격',
            w: 24, apl: 4, sv: '3+', m: '12"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['기승(TP당 2회·최대 3AP)', '수은의 속도', '불굴의 다크스케일', '레이스토커 업그레이드(2종)'],
              customAlert: '불굴의 다크스케일: 부상 상태여도 드레이크스티드 송곳니와 발톱 명중 저하 무시.',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.edmLongRifle, W_AEL.edmHuntingBlade, W_AEL.edmDrakesteedFangs]
          },
          {
            key: 'edm_stonesinger',
            name: '드래곤 마스터 스톤싱어',
            role: '기승 사이커',
            w: 24, apl: 4, sv: '3+', m: '12"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['기승(TP당 2회·최대 3AP)', '수은의 속도', '사이커', '재생의 노래(1AP)', '스톤싱어 업그레이드(2종)'],
              customAlert: '재생의 노래(1AP): 시야 내 기승 아군 1명 2D3 회복 또는 아군 드래곤 마스터 전원 D3 회복.',
              customCond: ''
            },
            slots: [{
              id: 'stonesinger_wpn',
              label: '스톤싱어 사이킥 업그레이드 무기',
              selected: 'earthen_wrath',
              options: [
                { id: 'earthen_wrath', label: '대지의 분노 장착 (사이킥 사격 추가)', weapons: [W_AEL.edmEarthenWrath] },
                { id: 'support_only', label: '지원 업그레이드 2종 선택 (무기 미장착)', weapons: [] }
              ]
            }],
            fixedWeapons: [W_AEL.edmSolarCarbine, W_AEL.edmVenomcrestSpit, W_AEL.edmStoneStave, W_AEL.edmDrakesteedFangs]
          },
          {
            key: 'edm_drakolithe',
            name: '드레이콜리스',
            role: '사냥 야수',
            duplicate: true,
            maxCount: 2,
            w: 7, apl: 2, sv: '5+', m: '8"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['초자연적 회피(속도 4+/7+)', '야수(레이스토커 연동)'],
              customAlert: '초자연적 회피: 돌격/후퇴/재배치 직선 거리 >5" 시 속도 7+, >2" 시 속도 4+ 획득.',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.edmDrakolitheFangs]
          }
        ]
      },

      // ======================================================================
      // 2. 핸드 오브 디 아콘 (Hand of the Archon)
      // ======================================================================
      hand_of_the_archon: {
        id: 'hand_of_the_archon',
        army: 'aeldari',
        name: '핸드 오브 디 아콘',
        eng: 'Hand of the Archon',
        tag: '드루카리 카발',
        color: '#9333ea',
        minSize: 9,
        maxSize: 9,
        leaderMode: 'fixed',
        ruleSummary: '고통으로부터의 힘(토큰→APL+1/D3+1회복/무료질주/재굴림) · 소총(미이동 정확1) · 다크라이트 최대 2',
        ruleText: '아크시바라이트(필수) + 8명 선택 (총 9명 · 다크라이트 무기 합계 최대 2정)',
        recommended: ['hoa_archsybarite', 'hoa_crimson_duellist', 'hoa_disciple', 'hoa_elixicant', 'hoa_flayer', 'hoa_gunner', 'hoa_heavy_gunner', 'hoa_skysplinter', 'hoa_agent'],
        leaders: [{
          key: 'hoa_archsybarite',
          name: '카발라이트 아크시바라이트',
          role: '리더',
          w: 9, apl: 2, sv: '4+', m: '7"',
          triggers: {
            fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
            tags: ['고통으로부터의 힘', '교활함(+1CP)', '고문의 시선(고통+1)'],
            customAlert: '고문의 시선: 운용당 1회 고통 토큰 미보유 시 사격/근접 대상 지정으로 고통 토큰 +1.',
            customCond: ''
          },
          slots: [{
            id: 'kit',
            label: '무장 세트 (블래스트 피스톨 = 다크라이트)',
            selected: 'splinter_venom',
            options: [
              { id: 'blast_venom', label: '블래스트 피스톨(다크라이트) & 베놈 블레이드', weapons: [W_AEL.hoaBlastPistol, W_AEL.hoaVenomBlade] },
              { id: 'splinter_venom', label: '스플린터 피스톨 & 베놈 블레이드', weapons: [W_AEL.hoaSplinterPistol, W_AEL.hoaVenomBlade] },
              { id: 'splinter_agoniser', label: '스플린터 피스톨 & 아고나이저', weapons: [W_AEL.hoaSplinterPistol, W_AEL.hoaAgoniser] },
              { id: 'splinter_power', label: '스플린터 피스톨 & 파워 웨폰', weapons: [W_AEL.hoaSplinterPistol, W_AEL.hoaPowerWeapon] },
              { id: 'rifle_blades', label: '스플린터 라이플 & 어레이 오브 블레이드', weapons: [W_AEL.hoaSplinterRifle, W_AEL.hoaArrayBlades] }
            ]
          }],
          fixedWeapons: []
        }],
        pool: [
          {
            key: 'hoa_crimson_duellist',
            name: '카발라이트 크림슨 듀얼리스트',
            role: '근접 결투',
            w: 8, apl: 2, sv: '4+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['고통으로부터의 힘', '크림슨 듀얼리스트(근접 2회)', '잔혹한 과시(6" 점령 차단)', '휘감기*(막기 2상쇄)'],
              customAlert: '휘감기*: 레이저플레일 근접/반격 막기 1회로 상대 미해결 성공 2개 동시 상쇄.',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.hoaSplinterPistol, W_AEL.hoaRazorflail]
          },
          {
            key: 'hoa_disciple',
            name: '카발라이트 야엘린드라의 사도',
            role: '독성 지원',
            w: 8, apl: 2, sv: '4+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['고통으로부터의 힘', '고통의 수류탄(1AP·독성)', '스팅어*(2" D3 연쇄)'],
              customAlert: '고통의 수류탄(1AP): 6" 대상+1" 스플래시 독성 판정(SV4+이하 +1 · 3+ 시 D3 피해+독성 토큰).',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.hoaStingerPistol, W_AEL.hoaArrayBlades]
          },
          {
            key: 'hoa_elixicant',
            name: '카발라이트 엘릭시칸트',
            role: '약물 지원',
            w: 8, apl: 2, sv: '4+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['고통으로부터의 힘', '전투 약물(3종 택1)', '약물 투여(1AP·2D3 회복)', '소총 사격술(정확 1)'],
              customAlert: '약물 투여(1AP): 3" 시야 아군 2D3 회복 또는 다른 전투 약물로 교체.',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.hoaSplinterRifle, W_AEL.hoaStimNeedler, W_AEL.hoaArrayBlades]
          },
          {
            key: 'hoa_flayer',
            name: '카발라이트 플레이어',
            role: '근접 학살',
            w: 8, apl: 2, sv: '4+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['고통으로부터의 힘', '고통 불감(피해3+ -1)', '박피*(첫 치명 6" 고통)'],
              customAlert: '고통 불감: 3 이상의 일반/결정적 피해마다 피해량 -1 경감.',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.hoaPainSculptors]
          },
          {
            key: 'hoa_gunner',
            name: '카발라이트 거너',
            role: '특수화기',
            w: 8, apl: 2, sv: '4+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['고통으로부터의 힘', '다크라이트 제한(최대 2)'],
              customAlert: '',
              customCond: ''
            },
            slots: [{
              id: 'special',
              label: '특수화기 (블래스터 = 다크라이트)',
              selected: 'blaster',
              options: [
                { id: 'blaster', label: '블래스터 (다크라이트 · 관통 2)', weapons: [W_AEL.hoaBlaster] },
                { id: 'shredder', label: '슈레더 (파쇄 · 격류 2")', weapons: [W_AEL.hoaShredder] }
              ]
            }],
            fixedWeapons: [W_AEL.hoaArrayBlades]
          },
          {
            key: 'hoa_heavy_gunner',
            name: '카발라이트 헤비 거너',
            role: '중화기',
            w: 8, apl: 2, sv: '4+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['고통으로부터의 힘', '다크라이트 제한(최대 2)'],
              customAlert: '',
              customCond: ''
            },
            slots: [{
              id: 'heavy',
              label: '중화기 (다크 랜스 = 다크라이트)',
              selected: 'dark_lance',
              options: [
                { id: 'dark_lance', label: '다크 랜스 (다크라이트 · 6/7 관통 2)', weapons: [W_AEL.hoaDarkLance] },
                { id: 'splinter_cannon', label: '스플린터 캐논 (집중/소사)', weapons: [W_AEL.hoaSplinterCannon] }
              ]
            }],
            fixedWeapons: [W_AEL.hoaArrayBlades]
          },
          {
            key: 'hoa_skysplinter',
            name: '카발라이트 스카이스플린터 어쌔신',
            role: '정찰 암살',
            w: 8, apl: 2, sv: '4+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['고통으로부터의 힘', '무자비한 사냥꾼(사격 2회)', '흉조(적 6/아군 1 재굴림)', '표식(1AP·차폐 무시)'],
              customAlert: '무자비한 사냥꾼: 표식 미사용 운용 시 사격 2회 가능(그중 1회는 레이저윙 필수).',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.hoaRazorwing, W_AEL.hoaShardcarbine, W_AEL.hoaArrayBlades]
          },
          {
            key: 'hoa_agent',
            name: '카발라이트 에이전트',
            role: '보병',
            duplicate: true,
            w: 8, apl: 2, sv: '4+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['고통으로부터의 힘', '가학 경쟁(고통 동반 획득)', '소총 사격술(정확 1)'],
              customAlert: '가학 경쟁: TP당 1회 다른 아군이 고통 토큰 획득 시 토큰 없는 에이전트 1명도 함께 획득.',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.hoaSplinterRifle, W_AEL.hoaArrayBlades]
          }
        ]
      },

      // ======================================================================
      // 3. 맨드레이크 (Mandrakes)
      // ======================================================================
      mandrakes: {
        id: 'mandrakes',
        army: 'aeldari',
        name: '맨드레이크',
        eng: 'Mandrakes',
        tag: '드루카리 엘린드라흐',
        color: '#14b8a6',
        minSize: 9,
        maxSize: 9,
        leaderMode: 'fixed',
        ruleSummary: '그림자 존재(관통 무시·그림자 SV+1) · 그림자 통로(텔레포트) · 영혼타격*(적 APL 이하 방호)',
        ruleText: '나이트핀드(필수) + 8명 선택 (총 9명 · 스페셜리스트 각 1명 제한)',
        recommended: ['mdk_nightfiend', 'mdk_abyssal', 'mdk_chooser', 'mdk_dirgemaw', 'mdk_shadeweaver', 'mdk_warrior', 'mdk_warrior', 'mdk_warrior', 'mdk_warrior'],
        leaders: [{
          key: 'mdk_nightfiend',
          name: '맨드레이크 나이트핀드',
          role: '리더',
          w: 9, apl: 2, sv: '5+', m: '7"',
          triggers: {
            fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
            tags: ['그림자 존재(관통 무시·SV+1)', '그림자 통로', '섬뜩한 속삭임(6" 운용 차단)', '우블리에스(5+ 1주사위 무시)'],
            customAlert: '우블리에스: 활성 중 피해 시 5+로 공격 주사위 1개 피해 무시(사용 후 비활성 · 준비/허스크블레이드 처치 시 재활성).',
            customCond: '나이트핀드의 우블리에스 토큰이 현재 활성 상태인가요?'
          },
          slots: [],
          fixedWeapons: [W_AEL.mdkBaleblast, W_AEL.mdkHuskblade]
        }],
        pool: [
          {
            key: 'mdk_abyssal',
            name: '맨드레이크 어비설',
            role: '화력 · 버프',
            w: 8, apl: 2, sv: '5+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['그림자 존재(관통 무시·SV+1)', '그림자 통로', '베일파이어(피해±1·포화)', '베일파이어 휘감기(1AP)'],
              customAlert: '베일파이어: 토큰 보유 적 사격 시 아군 피해 +1/+1 & 포화 / 토큰 보유 아군 피격 시 상대 피해 -1/-1 (최소 1).',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.mdkBalesurge, W_AEL.mdkGlimmersteel]
          },
          {
            key: 'mdk_chooser',
            name: '맨드레이크 육신의 선택자',
            role: '근접 처형',
            w: 8, apl: 2, sv: '5+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['그림자 존재(관통 무시·SV+1)', '그림자 통로', '영혼 수확(APL+1/2D3 회복)', '신체 수집가(후퇴 2D3)'],
              customAlert: '신체 수집가: 장악 범위 내 적이 후퇴 시 이동 전 즉시 2D3 피해! 처치 시 영혼 수확 +1 (APL 3+ 적은 +2).',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.mdkBaleblast, W_AEL.mdkBaleblade]
          },
          {
            key: 'mdk_dirgemaw',
            name: '맨드레이크 더지모',
            role: '교란 · 인터럽트',
            w: 8, apl: 2, sv: '5+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['그림자 존재(관통 무시·SV+1)', '그림자 통로', '유령의 시선(선제 인터럽트)', '착시 투영(1AP·명중-1/이동-2")'],
              customAlert: '유령의 시선: 전략 포석으로 적 1명 지정 → 해당 적 운용 시도 시 더지모가 먼저 운용해 강제 사격/근접!',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.mdkBaleblast, W_AEL.mdkHorrifyingScream, W_AEL.mdkGlimmersteel]
          },
          {
            key: 'mdk_shadeweaver',
            name: '맨드레이크 쉐이드위버',
            role: '포탈 · 연막',
            w: 8, apl: 2, sv: '5+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['그림자 존재(관통 무시·SV+1)', '그림자 포탈(전원 텔레포트)', '어둠 직조(1AP·지속 연막)'],
              customAlert: '그림자 포탈: 포탈 마커 2개를 설치해 모든 아군 맨드레이크가 TP마다 그림자 통로로 통과 가능(생존 무관).',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.mdkBaleblast, W_AEL.mdkGlimmersteel]
          },
          {
            key: 'mdk_warrior',
            name: '맨드레이크 워리어',
            role: '보병',
            duplicate: true,
            w: 8, apl: 2, sv: '5+', m: '7"',
            triggers: {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['그림자 존재(관통 무시·SV+1)', '그림자 통로', '그림자 전사(치명피해+1)'],
              customAlert: '그림자 전사: 그림자 속(Within Shadow)일 때 글리머스틸 블레이드 치명 피해 +1 (4/6).',
              customCond: ''
            },
            slots: [],
            fixedWeapons: [W_AEL.mdkBaleblast, W_AEL.mdkGlimmersteel]
          }
        ]
      }
    },

    weaponRulePatterns: [
      { re: /^(?:정조준|aimed)\*?$/i, fn: () => ({ title: '정조준* (Aimed)', desc: '이번 운용에 3" 초과 이동을 했다면 사용할 수 없으며, 이 무기로 사격했다면 이번 운용에 3" 초과 이동할 수 없습니다.' }) },
      { re: /^(?:대지의\s*분노|earthen\s+wrath)\*?$/i, fn: () => ({ title: '대지의 분노* (Earthen Wrath)', desc: '대상 요원이 엄폐(Cover) 상태라면 이 무기에 살상 5+(Lethal 5+)가 적용됩니다.' }) },
      { re: /^(?:휘감기|tangle)\*?$/i, fn: () => ({ title: '휘감기* (Tangle)', desc: '이 무기로 근접전 또는 반격할 때, 아군의 막기 1회로 상대의 미해결 성공 주사위 2개를 동시에 상쇄합니다.' }) },
      { re: /^(?:스팅어|stinger)\*?$/i, fn: () => ({ title: '스팅어* (Stinger)', desc: '이 무기로 적을 무력화하면 제거하기 전에 그로부터 2" 이내·시야 내 다른 모든 요원에게 각각 D3 피해를 입힙니다. 이로 인해 무력화된 적도 동일 효과를 연쇄 발동합니다.' }) },
      { re: /^(?:박피|flay)\*?$/i, fn: () => ({ title: '박피* (Flay)', desc: '이 무기로 근접전/반격 중 처음으로 결정적 성공 타격을 가할 때, 6" 이내 아군 핸드 오브 디 아콘 1명에게 고통 토큰 1개를 부여합니다.' }) },
      { re: /^(?:영혼타격|soulstrike)\*?$/i, fn: () => ({ title: '영혼타격* (Soulstrike)', desc: '방어 주사위는 방호 수치(SV) 대신 대상의 현재 APL 이하가 나오면 성공, 초과면 실패합니다. 1은 항상 결정적 방호, 6은 항상 실패이며 APL이 없는 모델은 APL 4로 취급합니다(26.11 에라타 · 타 방호 규칙보다 우선).' }) }
    ],

    traits: {
      // 엑소다이트 드래곤 마스터
      '드레이크스티드 기동': '기승 드래곤 마스터 3명(클랜블레이드·레이스토커·스톤싱어)은 예비 대기 상태로 시작해 TP 1 운용 시 아군 가장자리에서 진입합니다. 일반 재배치/질주/돌격/후퇴 대신 Sprint(전진 최대 9"/후진 3"·TP 합계 12")와 Turn(선회)을 사용하며, TP당 2회 운용(운용당 최대 3 AP)합니다. [26.10 에라타] 은폐 명령 중에는 Sprint/Turn 종료 시 적 장악 범위 내 진입 불가.',
      '기승(TP당 2회·최대 3AP)': '기승 드래곤 마스터는 총 APL 4를 보유하며 한 전환점(TP)에 2회 운용(운용당 최대 3 AP 소비)합니다. TP 1에 예비에서 아군 가장자리로 진입하며 일반 이동 대신 Sprint와 Turn을 사용합니다.',
      '수은의 속도': '이동 거리에 따라 속도 등급(속도 3- / 속도 4+ / 속도 7+)이 결정됩니다. 속도 4+는 사격 피격 시 방어 주사위 1개를 일반 성공으로 자동 보전하며, 속도 7+는 1개를 결정적 성공으로 자동 보전합니다.',
      '속도 3-': '엑소다이트 속도 3- 상태: 이동 거리 4" 미만 또는 후진/도약 직후 상태. 자동 방호 보너스는 없으나 정조준 사격이나 넥서스 센티넬 엄호(Guard) 조건을 충족합니다.',
      '속도 4+': '엑소다이트 속도 4+ 상태: 전진 4" 이상 이동 시 달성. 사격 피격 시 방어 주사위 1개를 굴리지 않고 일반 성공으로 자동 보전하며, 질풍의 정밀함(사격 균형)·용의 격노(근접 균형)·유려한 기동(6" 초과 재굴림 차단) 조건을 충족합니다.',
      '속도 7+': '엑소다이트 속도 7+ 상태: 전진 7" 이상 이동 시 달성. 사격 피격 시 방어 주사위 1개를 굴리지 않고 결정적 성공으로 자동 보전하며, 용의 격노(근접 집요)·짓밟기(D3 피해) 최고 단계를 발동합니다.',
      '스케일실드(관통-1)': '클랜블레이드 고유 방어: 사격 공격을 받을 때 공격자가 결정적 성공을 하나도 보전하지 못했다면, 상대 무기의 관통(Piercing) 수치를 1 낮춥니다(관통 1 완전 무시).',
      '클랜블레이드 업그레이드(2종)': '전투 전 5종 중 2종 선택: ① 문송 컬(근접 처치 후 직선 Sprint 마무리) ② 스펙트럴 님버스(턴당 1회 상대 치명 변환 규칙 차단) ③ 포커스드 리플렉션(6" 내 사격 치명 방어당 1 반사 피해) ④ 스피어팁(속도 4+/7+ 첫 근접 타격 피해 +1) ⑤ 블레이디드 스탠스(근접전 주사위 해결 전 일반 막기 1회 선제 수행).',
      '불굴의 다크스케일': '레이스토커 고유 능력: 부상 상태가 되어도 드레이크스티드 송곳니와 발톱 무기의 명중(Hit) 악화 페널티를 무시합니다.',
      '레이스토커 업그레이드(2종)': '전투 전 5종 중 2종 선택: ① 노매드 엑시큐셔너(Sprint 도중 롱 라이플 사격 후 잔여 이동) ② 일루시브 팬텀(총력전 종료 시 비교전이면 무료 선회 또는 3" Sprint) ③ 페이티드 샷(TP당 1회 롱 라이플 차폐 무시 또는 근접전 사격 허용) ④ 넥서스 센티넬(속도 3-에서도 엄호 가능·영거리 명중 페널티 무시) ⑤ 글로밍 맨틀(8" 초과 피격 시 비엄폐 일반 방호+1 / 엄폐 시 결정적 방호 승격).',
      '재생의 노래(1AP)': '스톤싱어 고유 사이킥(1 AP): 시야 내 아군 드래곤 마스터 1명의 체력을 2D3 회복하거나, 시야 내 모든 아군 드래곤 마스터의 체력을 각각 D3 회복합니다.',
      '스톤싱어 업그레이드(2종)': '전투 전 5종 중 2종 선택: ① 창백한 달의 정화(1AP · 아군 상대 디버프/토큰 제거) ② 세계의 통곡(1AP · 적 이동 방해 및 피해) ③ 바람의 은총(1AP · 아군 속도 등급 상승) ④ 씨앗 뿌리기(원격 목표물 APL 1 통제) ⑤ 대지의 분노(4A 3+ 4/3 궤멸 2·포화·엄폐 시 살상 5+ 사이킥 무기 추가).',
      '초자연적 회피(속도 4+/7+)': '드레이콜리스 고유 능력: 돌격·후퇴·재배치 종료 시 시작 지점과의 직선 거리가 5" 초과면 속도 7+, 2" 초과면 속도 4+를 획득합니다(미달 시 운용 종료 시 속도 3-).',
      '야수(레이스토커 연동)': '드레이콜리스는 초기 배치 시 지상에 전개됩니다. 지정된 기본 행동 외 특수 행동·장비 무기 사용이 불가하며, 아군 레이스토커가 전장에 생존해 있을 때만 마커 획득/배치 및 미션 행동을 수행할 수 있습니다.',

      // 핸드 오브 디 아콘
      '고통으로부터의 힘': '핸드 오브 디 아콘 핵심 규칙: 아군 행동 후 적이 부상(미무력화)하면 고통 토큰 +1, 무력화하면 +1(최대 체력 12W 이상 적은 +2)을 획득합니다. 토큰을 소비해 활력 주입 4종(어둠의 생기 APL+1 / 가속 재생 D3+1 회복 / 활력 쇄도 처치 후 무료 질주 / 자극된 감각 눈 1종 재굴림)을 발동합니다. 운용·대응당 1회(단 자극된 감각은 별도로 1회 추가 가능).',
      '소총 사격술(정확 1)': '핸드 오브 디 아콘 팩션 규칙: 이번 운용에 돌격·후퇴·재배치를 하지 않은 상태에서 스플린터 라이플 사격 시 정확 1(Accurate 1)을 부여합니다(사격 후 이동은 자유).',
      '교활함(+1CP)': '아크시바라이트 고유 능력(에라타): 전장에 생존 중일 때 전략 단계 포석(Gambit)에서 첫 기회에 패스(Pass)하면 즉시 +1 CP를 획득합니다(미션팩 전략 포석은 무시).',
      '고문의 시선(고통+1)': '아크시바라이트 고유 능력(에라타 추가): 매 운용당 1회, 고통 토큰을 보유하지 않은 상태에서 사격 또는 근접전 대상을 지정할 때 즉시 고통 토큰 1개를 획득할 수 있습니다.',
      '크림슨 듀얼리스트(근접 2회)': '크림슨 듀얼리스트 고유 능력(에라타): 한 번의 운용 동안 근접전(Fight) 행동을 2회 수행할 수 있습니다.',
      '잔혹한 과시(6" 점령 차단)': '크림슨 듀얼리스트 고유 능력: TP당 1회 장악 범위 내 적을 무력화하면, 자신 또는 무력화된 적 6" 시야 내 다른 적 1명은 다음 TP 시작까지 목표물 통제·마커 획득·미션 행동이 봉쇄됩니다.',
      '휘감기*(막기 2상쇄)': '레이저플레일 특수 규칙: 근접전 또는 반격 시 내 막기 1회로 상대의 미해결 성공 주사위 2개를 동시에 상쇄합니다.',
      '고통의 수류탄(1AP·독성)': '야엘린드라의 사도 고유 행동(1 AP): 6" 시야 내 적 1명과 그 1" 이내 모든 요원에게 독성 판정(1D6, 방호 4+ 이하 +1 → 3+면 D3 피해 및 독성 토큰 부여 · 독성 적은 운용마다 D3 피해).',
      '스팅어*(2" D3 연쇄)': '스팅어 피스톨 특수 규칙: 적을 무력화하면 제거 전 2" 시야 내 다른 모든 요원에게 D3 피해를 입히며, 이로 인해 무력화된 요원도 다시 연쇄 폭발을 일으킵니다.',
      '전투 약물(3종 택1)': '엘릭시칸트 배치 시 팀 전체 전투 약물 1종 선택: ① 페인브링어(3+ 피해 시 6+로 피해 -1) ② 아드레날라이트(전략 단계 준비 시 1명 고통 토큰 +1 [에라타]) ③ 하이펙스(부상 이동력 페널티 무시).',
      '페인브링어': '전투 약물(Painbringer): 3 이상의 피해를 입히는 공격 주사위마다 1D6을 굴려 6이 나오면 그 피해를 1 경감합니다.',
      '아드레날라이트': '전투 약물(Adrenalight · 에라타): 매 전략 단계 준비(Ready) 시점에 이 약물을 보유한 아군 1명을 선택해 고통 토큰 1개를 획득합니다.',
      '하이펙스': '전투 약물(Hypex): 부상(Injured)으로 인한 이동력(M) 감소 페널티를 무시합니다.',
      '약물 투여(1AP·2D3 회복)': '엘릭시칸트 고유 행동(1 AP): 3" 시야 내 아군 1명의 체력을 최대 2D3 회복시키거나, 해당 아군의 전투 약물을 다른 종류로 교체합니다.',
      '고통 불감(피해3+ -1)': '플레이어 고유 방어: 이 요원에게 가해지는 3 이상의 일반 및 결정적 피해는 모두 1씩 감소합니다.',
      '박피*(첫 치명 6" 고통)': '페인 스컬프터 특수 규칙: 근접전/반격 중 처음으로 결정적 성공 타격을 가할 때 6" 이내 아군 1명에게 고통 토큰 1개를 부여합니다.',
      '다크라이트 제한(최대 2)': '핸드 오브 디 아콘 편성 규칙: 팀 전체에서 다크라이트 무기(블래스트 피스톨 · 블래스터 · 다크 랜스)는 합계 최대 2정까지만 편성할 수 있습니다.',
      '무자비한 사냥꾼(사격 2회)': '스카이스플린터 어쌔신 고유 능력: 운용 중 [표식] 행동을 사용하지 않았다면 사격 행동을 2회 수행할 수 있습니다(그중 정확히 1회는 레이저윙 필수).',
      '흉조(적 6/아군 1 재굴림)': '스카이스플린터 어쌔신 고유 능력: 장비 선택 단계에 적 1명 또는 다른 아군 1명을 비밀리에 지목(장비 공개 시 공개). 적은 공격/방어 눈 6 강제 재굴림, 아군은 공격/방어 눈 1 무료 재굴림.',
      '표식(1AP·차폐 무시)': '스카이스플린터 어쌔신 고유 행동(1 AP): 시야 내 적 1명 지정. 이번 TP 끝까지 해당 적 사격 시 원거리 무기에 저밀도 색적(Seek Light) 부여 및 대상 차폐(Obscured) 무시.',
      '가학 경쟁(고통 동반 획득)': '카발라이트 에이전트 고유 능력: TP당 1회, 아군 핸드 오브 디 아콘 요원이 고통 토큰을 획득할 때 고통 토큰이 없는 에이전트 1명도 함께 고통 토큰 1개를 획득합니다.',

      // 맨드레이크
      '그림자 존재(관통 무시·SV+1)': '맨드레이크 핵심 규칙(Umbral Entities): 아군 맨드레이크는 사격 피격 시 상대 무기의 관통(Piercing) 규칙을 완전히 무시합니다. 또한 [그림자 속(Within Shadow)] 상태일 때 방호 수치(SV)가 +1 향상됩니다(5+ → 4+).',
      '그림자 속': '그림자 속(Within Shadow) 조건: ① 자신보다 낮지 않은 고밀도 지형 1" 이내, ② 베이스 일부가 고지(Vantage) 아래, ③ 쉐이드위버 그림자 포탈 마커 장악 범위(1") 내 중 하나라도 충족하면 그림자 속으로 판정합니다.',
      '그림자 통로': '맨드레이크 핵심 규칙(Shadow Passage · 에라타): TP당 1회, 그림자 속 아군 1명이 재배치 시 일반 이동 대신 전장에서 제거 후 다른 그림자 속 위치에 순간이동 재배치합니다(적 장악 범위/유효 대상 불가 · 다음 TP 시작까지 사격/근접 불가).',
      '영혼타격': '맨드레이크 핵심 무기 규칙(Soulstrike* · 26.11 에라타): 방어 주사위는 SV 대신 대상 현재 APL 이하가 성공, 초과가 실패입니다. 눈 1은 항상 결정적 방호, 눈 6은 항상 실패이며 APL이 없는 모델은 APL 4 취급합니다.',
      '섬뜩한 속삭임(6" 운용 차단)': '나이트핀드 고유 능력(에라타): 6" 내 적 운용 선언 시 1D6 > 적 APL이면 해당 적 운용을 차단합니다(이번 TP에 이미 이 규칙이나 더지모 유령의 시선으로 방해한 적은 불가 · 다른 적 없으면 무효).',
      '우블리에스(5+ 1주사위 무시)': '나이트핀드 고유 방어: 준비 상태이거나 허스크블레이드로 적을 처치하면 활성. 활성 중 공격 주사위 피해를 받을 때 1D6 5+면 그 주사위 피해를 무시하고 우블리에스가 비활성화됩니다.',
      '베일파이어(피해±1·포화)': '어비설 고유 능력: 베일파이어 토큰을 가진 적을 아군 맨드레이크가 사격 시 원거리 피해 +1/+1 & 포화 부여. 베일파이어 토큰을 가진 아군 맨드레이크가 사격 피격 시 상대 원거리 피해 -1/-1 (최소 1).',
      '베일파이어 휘감기(1AP)': '어비설 고유 행동(1 AP): 시야 내 토큰이 없는 요원 1명(피아 불문)에게 다음 어비설 운용 시작/무력화/재사용 전까지 베일파이어 토큰을 부여합니다.',
      '영혼 수확(APL+1/2D3 회복)': '육신의 선택자 고유 능력: 신체 수집가 또는 베일블레이드로 적 처치 시 영혼 수확 포인트 +1(적 APL 3+면 +2). 아군 운용 시 1pt를 소모해 전투 끝까지 영구 APL +1 또는 2D3 회복(사망 후에도 소비 가능).',
      '신체 수집가(후퇴 2D3)': '육신의 선택자 고유 능력: 장악 범위 내 적이 후퇴(Fall Back) 행동을 수행할 때 이동하기 전에 즉시 2D3 피해를 입힙니다.',
      '유령의 시선(선제 인터럽트)': '더지모 고유 전략 포석(에라타): 적 1명에게 유령의 시선 토큰 부여. 해당 적 운용 선언 시 더지모가 준비 상태면 먼저 운용할 수 있습니다(나이트핀드 방해 중복 불가 · 반드시 해당 적 사격/근접 필수).',
      '착시 투영(1AP·명중-1/이동-2")': '더지모 고유 행동(1 AP · 에라타): 유효 대상 또는 그림자 속 적 1명 지정. 다음 더지모 운용 시작까지 해당 적 무기 명중 +1 악화 및 이동력 -2" 감소(부상과 비누적).',
      '그림자 포탈(전원 텔레포트)': '쉐이드위버 고유 능력: 그림자 통로로 재배치할 때 출발/도착 장악 범위에 포탈 마커 2개 설치. 모든 아군 맨드레이크가 매 TP 포탈 마커 간 그림자 통로를 별도 사용 가능(쉐이드위버 무력화 후에도 유지).',
      '어둠 직조(1AP·지속 연막)': '쉐이드위버 고유 행동(1 AP): 시야 내 위치(또는 고지)에 연막 수류탄과 동일한 효과의 어둠 직조 마커 배치(다음 TP에도 사라지지 않으며 쉐이드위버 무력화 시 제거).',
      '그림자 전사(치명피해+1)': '맨드레이크 워리어 고유 능력: 그림자 속(Within Shadow) 상태일 때 글리머스틸 블레이드의 결정적 피해량이 +1 증가합니다(4/5 → 4/6).'
    },

    optionSummaries: {
      '속도 3-': '이동 4" 미만 · 방호 보너스 없음 (정조준·엄호 조건)',
      '속도 4+': '사격 피격 시 방어 1개 일반 성공 자동 보전 · 질풍/격노/기동 조건',
      '속도 7+': '사격 피격 시 방어 1개 결정적 성공 자동 보전 · 격노(집요)/짓밟기(D3)',
      '페인브링어': '3+ 피해 주사위마다 1D6 6+ 시 피해 -1 경감',
      '아드레날라이트': '매 전략 단계 준비 시 아군 1명 고통 토큰 +1 획득',
      '하이펙스': '부상(Injured)으로 인한 이동력(M) 감소 페널티 무시',
      '그림자 속': '방호 SV +1 향상(5+→4+) · 황혼의 장막/악몽/그림자 전사 조건 충족'
    },

    combatAbilities: [
      // 엑소다이트 드래곤 마스터
      {
        id: 'edm_mercurial_speed_def', factionId: 'exodite_dragon_masters', phase: 'defense', mode: 'ranged',
        name: '수은의 속도: 자동 방호 보전 (속도 4+/7+)',
        effect: '속도 4+는 방어 주사위 1개 일반 성공 자동 보전, 속도 7+는 1개 결정적 성공 자동 보전합니다.',
        restriction: '현재 속도 4+ 또는 7+ 상태인 엑소다이트 아군 사격 피격 시',
        maxPerTp: null,
        match: (ctx) => {
          const st = extGetStore(ctx.team);
          return st.speedTier === '속도 4+' || st.speedTier === '속도 7+';
        },
        apply: (ctx) => {
          const st = extGetStore(ctx.team);
          if (!combat) return;
          if (st.speedTier === '속도 7+') {
            combat.extraCoverSaves = (combat.extraCoverSaves || 0) + 1;
            combat.promoteDefSaveToCrit = (combat.promoteDefSaveToCrit || 0) + 1;
            toast('수은의 속도 (속도 7+): 결정적 방어 성공 1개 자동 보전!');
          } else {
            combat.extraCoverSaves = (combat.extraCoverSaves || 0) + 1;
            toast('수은의 속도 (속도 4+): 일반 방어 성공 1개 자동 보전!');
          }
        }
      },
      {
        id: 'edm_scaleshield', factionId: 'exodite_dragon_masters', phase: 'defense', mode: 'ranged',
        name: '클랜블레이드: 스케일실드 (관통 -1)',
        effect: '사격 공격에서 결정적 성공이 보전되지 않았다면 상대 무기의 관통(Piercing) 수치를 1 감소시킵니다.',
        restriction: '드래곤 마스터 클랜블레이드 본인 · 치명타 미보전 사격 피격 시',
        maxPerTp: null,
        match: (ctx) => ctx.op && String(ctx.op.name || '').includes('클랜블레이드') && combat && !(combat.atkDice || []).some(d => !d.discarded && d.res === 'crit'),
        apply: () => {
          if (combat) combat.pierceReduction = (combat.pierceReduction || 0) + 1;
          toast('스케일실드 발동! 치명 미보전 → 상대 관통 -1 경감');
        }
      },
      {
        id: 'edm_bladed_stance', factionId: 'exodite_dragon_masters', phase: 'defense', mode: 'melee',
        name: '클랜블레이드: 블레이디드 스탠스 (선제 막기)',
        effect: '근접전 주사위 해결 시작 전 아군이 먼저 일반 막기 1회를 선제 수행합니다.',
        restriction: '클랜블레이드 [블레이디드 스탠스] 업그레이드 선택 시',
        confirmQuestion: '클랜블레이드가 [블레이디드 스탠스] 업그레이드를 선택했습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && String(ctx.op.name || '').includes('클랜블레이드'),
        apply: () => {
          if (combat) combat.meleeFirstTurn = 'def';
          toast('블레이디드 스탠스 발동! 방어자 선제 막기 주도권');
        }
      },

      // 핸드 오브 디 아콘
      {
        id: 'hoa_stimulated_senses_atk', factionId: 'hand_of_the_archon', phase: 'attack', mode: 'any',
        name: '활력 주입: 자극된 감각 (고통 토큰 -1 · 눈 1종 재굴림)',
        effect: '고통 토큰 1개를 소비해 공격 주사위 중 특정 눈 1종을 원하는 만큼 재굴림(집요)합니다.',
        restriction: '고통 토큰 1개 이상 보유 시 · 운용/대응당 1회 (타 활력 주입과 병행 가능)',
        maxPerTp: null,
        match: (ctx) => {
          const st = extGetStore(ctx.team);
          return (st.painTokens || 0) > 0 && combat && (combat.atkDice || []).some(d => !d.auto && d.res === 'miss');
        },
        apply: (ctx) => {
          const st = extGetStore(ctx.team);
          st.painTokens = Math.max(0, (st.painTokens || 0) - 1);
          if (typeof saveState === 'function') saveState();
          if (typeof rerollCeaseless === 'function') rerollCeaseless();
          toast(`자극된 감각 발동! 고통 토큰 -1 (잔여 ${st.painTokens})`);
        }
      },
      {
        id: 'hoa_flayer_insensible', factionId: 'hand_of_the_archon', phase: 'damage', mode: 'any',
        name: '플레이어: 고통 불감 (피해 3+ -1)',
        effect: '3 이상의 일반/결정적 피해마다 받는 피해량을 1 경감합니다.',
        restriction: '카발라이트 플레이어 본인 · 피해 3 이상 시 상시',
        maxPerTp: null,
        match: (ctx) => ctx.op && String(ctx.op.name || '').includes('플레이어') && ctx.dmg >= 3,
        apply: (ctx) => ctx.reduceDmg(1, '고통 불감(Insensible to Pain)! 피해 -1 경감')
      },
      {
        id: 'hoa_painbringer_drug', factionId: 'hand_of_the_archon', phase: 'damage', mode: 'any',
        name: '전투 약물: 페인브링어 (3+ 피해 6+ 시 -1)',
        effect: '3 이상의 피해를 입힐 때 1D6을 굴려 6이 나오면 피해를 1 경감합니다.',
        restriction: '전투 약물 [페인브링어] 활성 시 · 피해 3 이상',
        maxPerTp: null,
        match: (ctx) => extGetStore(ctx.team).combatDrug === '페인브링어' && ctx.dmg >= 3,
        apply: (ctx) => {
          const r = typeof rollD6 === 'function' ? rollD6() : (Math.floor(Math.random() * 6) + 1);
          if (r === 6) ctx.reduceDmg(1, `페인브링어 1D6=${r} (6+ 성공)! 피해 -1 경감`);
          else toast(`페인브링어 1D6=${r} (6 미달 실패)`);
        }
      },

      // 맨드레이크
      {
        id: 'mdk_oubliex_ignore', factionId: 'mandrakes', phase: 'damage', mode: 'any',
        name: '나이트핀드: 우블리에스 (5+ 시 1주사위 피해 무시)',
        effect: '1D6을 굴려 5+가 나오면 공격 주사위 1개의 피해를 무시하고 우블리에스가 비활성화됩니다.',
        restriction: '맨드레이크 나이트핀드 본인 · 우블리에스 활성 중',
        confirmQuestion: '나이트핀드의 우블리에스 토큰이 현재 활성 상태입니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && String(ctx.op.name || '').includes('나이트핀드') && ctx.dmg > 0,
        apply: (ctx) => {
          const r = typeof rollD6 === 'function' ? rollD6() : (Math.floor(Math.random() * 6) + 1);
          if (r >= 5) {
            const blk = ctx.dmgInfo ? (ctx.dmgInfo.critHits > 0 ? ctx.dmgInfo.critDmgVal : ctx.dmgInfo.normDmgVal) : Math.min(ctx.dmg, 4);
            ctx.reduceDmg(blk, `우블리에스 1D6=${r} (5+ 성공)! 공격 1주사위(-${blk} 피해) 무시 (우블리에스 비활성화)`);
          } else {
            toast(`우블리에스 1D6=${r} (5+ 실패 · 활성 유지)`);
          }
        }
      },
      {
        id: 'mdk_balefire_atk', factionId: 'mandrakes', phase: 'attack', mode: 'ranged',
        name: '어비설: 베일파이어 표적 보너스 (피해 +1/+1 · 포화)',
        effect: '베일파이어 토큰을 보유한 적 사격 시 원거리 무기 일반·결정적 피해 +1 및 포화(Saturate)를 적용합니다.',
        restriction: '어비설 생존 & 대상이 베일파이어 토큰 보유 시',
        confirmQuestion: '사격 대상 적 요원이 아군 베일파이어 토큰을 보유 중입니까?',
        maxPerTp: null,
        match: (ctx) => (ctx.team.operatives || []).some(o => o.currentWounds > 0 && String(o.name || '').includes('어비설')),
        apply: () => {
          if (combat) {
            combat.rangedNormDmgBonus = (combat.rangedNormDmgBonus || 0) + 1;
            combat.rangedCritDmgBonus = (combat.rangedCritDmgBonus || 0) + 1;
            combat.extraSaturate = true;
            if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
          }
          toast('베일파이어 표적 발동! 원거리 피해 +1/+1 & 포화 적용');
        }
      }
    ],

    archetypes: {
      exodite_dragon_masters: ['recon', 'seek_destroy'],
      hand_of_the_archon: ['recon', 'seek_destroy'],
      mandrakes: ['infiltration', 'recon']
    },

    guides: {
      exodite_dragon_masters: {
        tags: ['#공룡기병', '#수은의속도', '#소수초정예'],
        concept: '거대한 드레이크스티드에 올라탄 엑소다이트 3인의 삼두정과 사냥 야수 드레이콜리스가 전장을 유린하는 초고속 기병 킬팀.',
        tactics: '초기 배치엔 드레이콜리스 2마리만 전개하고, 체력 24W·APL 4의 기승 드래곤 마스터 3명(클랜블레이드·레이스토커·스톤싱어)은 예비에서 TP 1 가장자리로 진입합니다. 핵심은 [수은의 속도] 관리입니다. 전진 4"+(속도 4+)로 일반 방호 1개, 7"+(속도 7+)로 결정적 방호 1개를 자동 확보하고 [질풍의 정밀함]·[용의 격노]·[유려한 기동]·[짓밟기] 플로이를 모두 연동시키세요. 매 전투 전 각 기승 마스터별 5종 업그레이드 중 2종을 상대에 맞춰 커스터마이징하는 전략적 깊이가 일품입니다.',
        strengths: '기승 마스터 1명당 체력 24W·SV 3+에 속도 7+ 결정적 자동 방호까지 겹쳐 정면 화력으로 쓰러뜨리기 극도로 어렵고, TP당 2회 운용과 12" 기동력으로 전장 어느 각도든 순식간에 파고듭니다.',
        caution: '총 5모델(기승 3+야수 2) 소수 편성이라 선회·직선 Sprint 기동 각도를 잘못 잡으면 지형에 갇혀 화력을 낭비할 수 있습니다. [26.10 에라타] 은폐 명령 중에는 Sprint/Turn으로 적 장악 범위에 진입할 수 없으며, [도약] 플로이는 26.12 패치로 이동량 4"를 소모하니 동선 계산이 중요합니다.',
        recommend: '공룡 기병이라는 압도적인 비주얼과, 속도·선회·업그레이드 조합을 설계하는 하이테크 초정예 플레이를 즐기고 싶은 분께 추천합니다.'
      },
      hand_of_the_archon: {
        tags: ['#고통의힘', '#다크라이트화력', '#드루카리암살'],
        concept: '적의 고통과 죽음을 에너지로 흡수해 행동력과 기동·명중을 폭발시키는 코모라 카발 최정예 공작대.',
        tactics: '적을 부상시키거나 처치할 때마다 쌓이는 [고통 토큰(Power From Pain)]을 관리하는 것이 승리의 열쇠입니다. [아크시바라이트]의 교활함(+1CP)·고문의 시선, [에이전트]의 가학 경쟁, [플레이어]의 박피, [엘릭시칸트]의 아드레날라이트 전투 약물로 초반부터 고통 토큰을 수급하세요. 확보한 토큰으로 [어둠의 생기(APL+1)]·[활력 쇄도(처치 후 무료 질주)]·[자극된 감각(눈 1종 재굴림)]을 터뜨리며 [블래스터]·[다크 랜스] 다크라이트 화기와 [크림슨 듀얼리스트] 2회 근접전으로 상대를 해체합니다.',
        strengths: '사격(다크 랜스·블래스터·샤드카빈·소총 정확 1)과 근접(크림슨 듀얼리스트·플레이어·아크시바라이트) 모두 최상급 화력을 갖추었으며, 고통 토큰이 돌기 시작하는 TP 2~3부터 스노우볼이 걷잡을 수 없이 커집니다.',
        caution: '기본 방호 4+·체력 8W의 유리 대포 성향이므로 노출된 개활지에서 맞교환하면 금세 무너집니다. [밤의 주민] 방어 재굴림과 [어둠에서 죽음을] 선제 기습, [잔혹한 기만] 1AP 후퇴로 치고 빠지는 운영이 필수입니다.',
        recommend: '킬각이 열렸을 때 콤보처럼 연쇄 폭발하는 공격적 스노우볼과, 사격·근접·독성·약물이 어우러진 드루카리 특유의 사악한 전술을 원하시는 분께 추천합니다.'
      },
      mandrakes: {
        tags: ['#그림자텔레포트', '#관통면역', '#영혼타격'],
        concept: '그림자 차원 엘린드라흐에서 기어나와 벽과 지형을 무시하고 출몰하는 공포의 암흑 암살단.',
        tactics: '모든 전술은 [그림자 속(Within Shadow)] 유지에서 출발합니다. 고밀도 지형 1" 내·고지 아래·쉐이드위버 포탈 1" 내에 머무르면 방호 SV 4+ 향상 + [그림자 존재] 관통 완전 무시 + [황혼의 장막] 자동 방호 +1이 겹쳐 플라즈마·멜타에도 놀라운 생존력을 발휘합니다. [베일블래스트]의 [영혼타격*]은 상대 SV 대신 APL 이하로 방호하게 만들어 3+ 아머 엘리트(APL 3)도 쉽게 뚫어버립니다. [쉐이드위버] 그림자 포탈과 [더지모] 유령의 시선 인터럽트, [나이트핀드] 운용 차단으로 상대의 계획을 완벽히 붕괴시키세요.',
        strengths: '상대 관통(Piercing) 무기 완전 면역과 [영혼타격*] 덕분에 고방어 스페이스 마린·중장갑 엘리트 카운터로 탁월하며, 포탈 텔레포트와 [숨을 곳은 없다] 벽 관통으로 전장 기동성이 최상급입니다.',
        caution: '체력이 8W(리더 9W)로 낮고 그림자 밖으로 나가면 SV 5+로 급격히 취약해집니다. 또한 APL 3 엘리트보다 APL 2 호드 상대로는 영혼타격의 효율이 더 높지만, 반대로 화염/포화/근접 난타전에 휘말리지 않도록 그림자 동선을 정밀하게 설계해야 합니다.',
        recommend: '순간이동·은폐 돌격·상대 운용 차단·방어력 무시 화력 등 기상천외한 심리전과 암흑 암살 플레이를 즐기는 분께 추천합니다.'
      }
    },

    tagGlossary: {
      '#공룡기병': '드레이크스티드에 탑승한 3인의 엑소다이트 마스터(24W)와 2마리의 드레이콜리스가 협업하는 기병 특화 킬팀입니다.',
      '#수은의속도': '이동 거리에 따라 속도 3- / 4+ / 7+ 단계가 실시간 변화하며, 고속 유지 시 사격 방어 주사위를 일반 또는 결정적 성공으로 자동 보전합니다.',
      '#소수초정예': '단 5모델로 구성되지만 기승 마스터 3명이 체력 24W·APL 4·TP당 2회 운용을 지녀 압도적인 존재감을 발휘합니다.',
      '#고통의힘': '적을 부상시키거나 처치해 모은 [고통 토큰]을 소비해 APL+1, D3+1 회복, 처치 후 무료 질주, 주사위 재굴림을 발동하는 드루카리 핵심 자원 시스템입니다.',
      '#다크라이트화력': '블래스트 피스톨·블래스터·다크 랜스(최대 2정)의 관통 2 고화력으로 중장갑 엘리트를 단숨에 증발시키는 화력 구성입니다.',
      '#드루카리암살': '유리 대포 스탯 대신 높은 이동력(7"), 독성·약물·근접 결투, 1AP 후퇴와 운용 스킵으로 적을 농락하는 암살 스타일입니다.',
      '#그림자텔레포트': '[그림자 통로]와 쉐이드위버 [그림자 포탈]로 전장 반대편 그림자 지점으로 순간이동해 목표물과 후방을 기습합니다.',
      '#관통면역': '[그림자 존재] 규칙으로 사격 피격 시 상대의 모든 관통(Piercing) 규칙을 완전히 무시해 고관통 화기를 무력화합니다.',
      '#영혼타격': '상대 방호 수치(SV) 대신 대상의 현재 APL 이하 눈으로 방어하게 만드는 맨드레이크 고유 무기 규칙(1 치명·6 실패)입니다.'
    },

    roleGuides: {
      // Exodite Dragon Masters (4)
      edm_clanblade: {
        roleLabel: '기승 근접 에이스 · 리더',
        summary: '문블레이드(5A 3+ 4/6 살상 5+)와 스케일실드(관통 -1)로 적 핵심 진형을 정면 돌파하는 삼두정의 선봉장입니다.',
        tips: '속도 7+를 유지하며 [짓밟기]로 충돌 D3 피해를 입힌 뒤 문블레이드와 송곳니로 마무리하세요. [스피어팁]·[블레이디드 스탠스]·[문송 컬] 업그레이드 조합이 근접 파괴력을 극대화합니다.'
      },
      edm_leystalker: {
        roleLabel: '기승 정밀 저격 · 정찰',
        summary: '롱 라이플(정지 2+ 궤멸 3)과 드레이콜리스 미션 행동 연동으로 원거리 화력과 승점 운영을 동시에 책임지는 사수입니다.',
        tips: '레이스토커가 살아 있어야 드레이콜리스가 미션 행동을 수행할 수 있으므로 생존이 중요합니다. [노매드 엑시큐셔너]로 이동 중 사격하거나 [페이티드 샷]으로 차폐/근접 사격 각을 여세요.'
      },
      edm_stonesinger: {
        roleLabel: '기승 사이커 · 치유/지원',
        summary: '재생의 노래(2D3/광역 D3 회복)와 베놈크레스트 격류 화염, 5종 사이킥 업그레이드로 팀의 유지력과 변수를 책임집니다.',
        tips: '24W 기승 마스터들을 [재생의 노래]로 회복시키면 상대 입장에서 절망적인 내구력을 보여줍니다. [바람의 은총]으로 아군 속도를 끌어올리거나 [대지의 분노]로 엄폐 적을 꿰뚫으세요.'
      },
      edm_drakolithe: {
        roleLabel: '선발 정찰 · 거점 사냥 야수',
        summary: '유일하게 전투 시작부터 지상에 배치되어 초반 거점 선점, 적 시야 교란, 속도 4+/7+ 회피 기동을 수행하는 사냥 드레이크입니다.',
        tips: '초반에 무리한 자살 돌격보다 직선 5" 초과 이동으로 속도 7+ 자동 치명 방호를 챙기며 목표물을 밟고, 레이스토커 생존 하에 미션 행동을 수행하세요.'
      },

      // Hand of the Archon (9)
      hoa_archsybarite: {
        roleLabel: '카발 지휘관 · CP/고통 수급 리더',
        summary: '교활함(+1CP)과 고문의 시선(고통 토큰+1)으로 팀의 자원 순환을 이끌고 베놈 블레이드·블래스트 피스톨로 직접 암살하는 리더입니다.',
        tips: '전략 단계 포석에서 첫 패스로 +1 CP를 챙기며 운영하세요. 블래스트 피스톨 대신 스플린터 피스톨을 들면 거너(블래스터)+헤비 거너(다크 랜스)로 다크라이트 2정을 효율적으로 배분할 수 있습니다.'
      },
      hoa_crimson_duellist: {
        roleLabel: '초고화력 근접 2연타 결투가',
        summary: '레이저플레일(2+ 명중·무자비·막기 2상쇄)과 운용당 근접 2회(에라타)로 적 근접 에이스를 압도하는 결투 전문가입니다.',
        tips: '적을 근접 처치하면 [잔혹한 과시]로 6" 내 적의 거점 점령까지 봉쇄합니다. [칼날의 예술가(파쇄)]나 [독성 코팅(살상 5+)]을 얹으면 엘리트도 한 턴에 베어 넘깁니다.'
      },
      hoa_disciple: {
        roleLabel: '광역 독성 · 연쇄 폭발 지원',
        summary: '고통의 수류탄(광역 독성 토큰)과 스팅어 피스톨(처치 시 2" D3 연쇄 폭발)로 뭉친 적과 보병 호드를 초토화하는 독살자입니다.',
        tips: '거점에 모인 적에게 고통의 수류탄을 던져 독성 토큰을 뿌려두면, 적이 운용할 때마다 D3 피해가 누적되며 [무자비한 가학자]·[부상자 사냥] 조건이 자동으로 열립니다.'
      },
      hoa_elixicant: {
        roleLabel: '전투 약물 버퍼 · 회복 지원',
        summary: '전투 시작 시 팀 전체 전투 약물(페인브링어/아드레날라이트/하이펙스)을 공급하고 1AP로 2D3 회복·약물 교체를 지원하는 약사입니다.',
        tips: '초반 고통 토큰을 안정적으로 쌓으려면 [아드레날라이트]를 선택하고, 근접 맞교환이 필요한 핵심 딜러에게만 [약물 투여]로 [페인브링어]를 교체해 주는 전략이 뛰어납니다.'
      },
      hoa_flayer: {
        roleLabel: '피해 경감 탱커 · 고통 토큰 공급원',
        summary: '3+ 피해 -1 경감(고통 불감) 내구력과 페인 스컬프터(집요·첫 치명 6" 고통 토큰)로 전선을 흔드는 근접 도살자입니다.',
        tips: '일반 카발라이트보다 훨씬 단단하므로 1선 근접 교전에 앞장세우세요. 첫 치명타로 아군 핵심 화기병에게 고통 토큰을 넘겨주는 연계가 강력합니다.'
      },
      hoa_gunner: {
        roleLabel: '기동 대장갑/광역 특수화기',
        summary: '블래스터(관통 2) 또는 슈레더(파쇄·격류 2")를 7" 이동력으로 기동 운용하며 적 방어선을 붕괴시키는 핵심 딜러입니다.',
        tips: '엘리트 상대로는 블래스터, 다수 보병 상대로는 슈레더가 이상적입니다. 고통 토큰 [어둠의 생기(APL+1)]를 받으면 이동→사격→엄폐 복귀까지 한 턴에 해냅니다.'
      },
      hoa_heavy_gunner: {
        roleLabel: '초고화력 장거리 중화기',
        summary: '다크 랜스(6/7 관통 2) 또는 스플린터 캐논(집중 5A/소사 격류)으로 전장 긴 사선을 지배하는 팀의 주포입니다.',
        tips: '중화기(질주 한정) 제약이 있으므로 초반에 좋은 사선을 선점하고, 고통 토큰으로 [자극된 감각] 재굴림과 [활력 쇄도]를 연계해 킬을 확정하세요.'
      },
      hoa_skysplinter: {
        roleLabel: '은폐 정찰 · 2회 사격 저격 암살자',
        summary: '레이저윙(4A 색적·포화·무성)과 샤드카빈(2+ 궤멸 2) 2회 사격, 그리고 [흉조] 주사위 견제로 변수를 창출하는 암살자입니다.',
        tips: '장비 단계에 상대 핵심 딜러에게 [흉조(6 재굴림)]를 걸어 화력을 억제하세요. [정제된 독] 장비로 샤드카빈 일반 피해를 3/2로 끌어올리면 폭발적인 딜량이 나옵니다.'
      },
      hoa_agent: {
        roleLabel: '소총 화력 · 고통 동반 획득 보병',
        summary: '미이동 스플린터 라이플 정확 1 사격과 [가학 경쟁]으로 아군이 고통 토큰을 얻을 때 무료로 토큰을 복사하는 고효율 보병입니다.',
        tips: '다른 스페셜리스트가 첫 킬을 낼 때 에이전트가 고통 토큰을 공짜로 받아 다음 턴 APL 3으로 거점 점령과 미션 행동을 깔끔하게 수행하세요.'
      },

      // Mandrakes (6)
      mdk_nightfiend: {
        roleLabel: '운용 차단 · 암흑 암살 리더',
        summary: '6" 적 운용 차단(섬뜩한 속삭임)과 5+ 피해 무시(우블리에스), 허스크블레이드(5A 4/6 살상 5+ 충격)를 겸비한 최정예 리더입니다.',
        tips: '적 핵심 모델 6" 내 그림자 속에 은폐 대기하면 상대가 원하는 순서대로 운용하지 못하게 압박할 수 있습니다. 우블리에스가 꺼지면 허스크블레이드 처치로 즉시 재활성화하세요.'
      },
      mdk_abyssal: {
        roleLabel: '광역 영혼타격 · 베일파이어 버퍼',
        summary: '베일서지(5A 폭발 2"/살상 5+ 영혼타격)와 1AP [베일파이어 휘감기]로 아군 화력 증폭과 피해 경감을 동시에 지원하는 핵심 요원입니다.',
        tips: '아군 핵심 근접 요원에게 베일파이어를 걸어 피격 피해를 -1 깎아주거나, 반드시 잡아야 할 적 엘리트에게 걸어 아군 베일블래스트를 4/5 포화로 강화하세요.'
      },
      mdk_chooser: {
        roleLabel: '근접 처형 · 영혼 수확 성장 서포터',
        summary: '베일블레이드(5/6 무자비·살상 5+)와 후퇴 차단(2D3 피해), 적 처치 시 영혼 수확 포인트로 아군 영구 APL +1을 부여하는 도살자입니다.',
        tips: '한 번 붙으면 적은 후퇴 시 2D3 피해를 감수해야 합니다. 수확한 영혼 포인트는 사망 후에도 소비 가능하므로 핵심 요원에게 영구 APL +1을 투자해 후반을 지배하세요.'
      },
      mdk_dirgemaw: {
        roleLabel: '선제 인터럽트 · 광역 혼미 디버퍼',
        summary: '전략 포석 [유령의 시선]으로 적 운용에 끼어들어 먼저 타격하고, 2+ 공포의 비명(궤멸 2·혼미)과 [착시 투영]으로 적을 마비시킵니다.',
        tips: '상대가 가장 먼저 움직여야 하는 거너나 리더에게 유령의 시선을 찍어두세요. 착시 투영(명중 악화·이동 -2")은 그림자 속 적에게 시야 없이도 걸 수 있어 매우 강력합니다.'
      },
      mdk_shadeweaver: {
        roleLabel: '그림자 포탈 · 영구 연막 서포터',
        summary: '포탈 마커 2개로 팀 전체의 매 턴 텔레포트를 열어주고, 사라지지 않는 연막([어둠 직조])으로 전장을 암흑으로 덮는 전략의 핵입니다.',
        tips: 'TP 1에 안전한 아군 그림자와 중앙/측면 고밀도 그림자를 잇는 포탈을 깔아두면, 쉐이드위버가 나중에 쓰러져도 남은 아군들이 매 턴 포탈을 타며 전장을 지배합니다.'
      },
      mdk_warrior: {
        roleLabel: '그림자 근접 · 영혼타격 전선 보병',
        summary: '그림자 속일 때 치명 피해 6(4/6 살상 5+)으로 강화되는 글리머스틸 블레이드와 영혼타격 사격으로 거점을 장악하는 기본 전력입니다.',
        tips: '항상 고밀도 지형 1" 내나 포탈 주변 그림자 속을 밟고 교전해 SV 4+와 치명 피해 +1, [황혼의 장막]·[피할 수 없는 악몽] 혜택을 모두 챙기세요.'
      }
    },

    ploys: {
      // ======================================================================
      // 1. 엑소다이트 드래곤 마스터 Ploys & Equipment
      // ======================================================================
      exodite_dragon_masters: {
        strategy: [
          {
            id: 'edm_s1', name: '질풍의 정밀함', eng: 'Wind-Swift Precision', cp: 1,
            desc: '비용: 1 CP · 조건: 아군 엑소다이트 드래곤 마스터가 속도 4+ 이상 상태에서 사격할 때 · 효과: 해당 아군 원거리 무기에 균형(Balanced · 공격 주사위 1개 무료 재굴림) 부여 (교전 자동 반영).'
          },
          {
            id: 'edm_s2', name: '용의 격노', eng: 'Draconic Fury', cp: 1,
            desc: '비용: 1 CP · 조건: 아군 엑소다이트 드래곤 마스터가 근접전(Fight) 수행 시 · 효과: 속도 4+면 근접 무기에 균형(Balanced), 속도 7+면 집요(Ceaseless) 부여 (교전 자동 반영).'
          },
          {
            id: 'edm_s3', name: '유려한 기동', eng: 'Sinuous Flux', cp: 1,
            desc: '비용: 1 CP · 조건: 속도 4+ 이상 아군 드래곤 마스터가 6" 초과 거리에서 사격 피격 시 · 효과: 상대는 공격 주사위를 일절 재굴림할 수 없음 (교전 조건 토글 연동).'
          },
          {
            id: 'edm_s4', name: '짓밟기', eng: 'Ride Them Down', cp: 1,
            desc: '비용: 1 CP · 조건: 기승 아군 운용당 1회, Sprint 이동 종료 시 장악 범위 내 적 1명 지정 · 효과: 4" 이상 이동 시 1 피해, 7" 이상 이동(또는 클랜블레이드) 시 D3 피해.'
          }
        ],
        firefight: [
          {
            id: 'edm_f1', name: '도약', eng: 'Leap', cp: 1,
            timing: '기승 아군 Sprint 행동 수행 시',
            desc: '비용: 1 CP · 조건: 기승 아군이 Sprint 수행 시 · 효과: 일반 이동 대신 원래 위치 수평 1" 이내 재배치(방향 자유 · 2" 초과 지형 통과/바닥 2" 초과 고지 불가 · [26.12 밸런스] 이동량 4" 소모 및 속도 3- 취급).'
          },
          {
            id: 'edm_f2', name: '야수의 굶주림', eng: 'Feral Hunger', cp: 1,
            timing: '송곳니와 발톱 근접 공격 굴림 직후',
            desc: '비용: 1 CP · 조건: 체력이 감소한(Wounded) 적을 드레이크스티드 송곳니와 발톱(또는 드레이콜리스 송곳니와 발톱)으로 근접 공격 굴림 직후 · 효과: 공격 주사위 원하는 만큼 무료 재굴림(혹독 · 교전 즉발 반영).'
          },
          {
            id: 'edm_f3', name: '생존자의 정신', eng: 'Survivalist Spirit', cp: 1,
            timing: '기승 아군 운용/대응 중 행동 전후',
            desc: '비용: 1 CP · 조건: 기승 아군 운용 또는 대응 중 행동 전후 · 효과: 다음 운용 시작까지 부상(Injured)으로 인한 무기 능력치 저하 무시 (교전 자동 반영).'
          },
          {
            id: 'edm_f4', name: '기승 숙련', eng: 'Riding Mastery', cp: 1,
            timing: '기승 아군 Sprint 행동 도중',
            desc: '비용: 1 CP · 조건: 기승 아군이 운용 중 Sprint 행동을 수행할 때 · 효과: 해당 Sprint 도중 마커 획득/배치 또는 미션 행동 수행 가능(이동 중 목표물 통제 판정 허용).'
          }
        ],
        equipment: [
          {
            id: 'edm_e1', name: '릴리에탄 수정 매트릭스', eng: 'Lileathan Crystal Matrices', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군이 솔라 카빈 또는 롱 라이플로 사격할 때 해당 행동 끝까지 관통 1(Piercing 1) 부여 (교전 1탭 버튼).'
          },
          {
            id: 'edm_e2', name: '드래곤스케일 메시', eng: 'Dragonscale Mesh', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 기승 아군이 사격 피격 시 방어 주사위 굴림 단계에서 일반 성공 1개를 결정적 성공으로 보전 (교전 1탭 버튼).'
          },
          {
            id: 'edm_e3', name: '영혼석', eng: 'Spirit Stones', icon: '', max: 0, usageScope: 'passive', handler: 'manual', manualConfirm: true,
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 기승 드래곤 마스터 요원이 무력화될 때마다 즉시 +1 CP를 획득합니다.'
          },
          {
            id: 'edm_e4', name: '클랜 부적', eng: 'Clan Talismans', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 기승 아군이 사격·근접·반격에서 실패 주사위를 2개 이상 굴렸을 때 1개를 버리고 다른 1개를 일반 성공으로 보전 (교전 1탭 버튼).'
          }
        ]
      },

      // ======================================================================
      // 2. 핸드 오브 디 아콘 Ploys & Equipment
      // ======================================================================
      hand_of_the_archon: {
        strategy: [
          {
            id: 'hoa_s1', name: '칼날의 예술가', eng: 'Blade Artists', cp: 1,
            desc: '비용: 1 CP · 조건: 이번 TP 아군 핸드 오브 디 아콘 근접전·반격 시 · 효과: 아군 근접 무기에 파쇄(Rending) 부여 (교전 자동 반영).'
          },
          {
            id: 'hoa_s2', name: '무자비한 가학자', eng: 'Merciless Sadists', cp: 1,
            desc: '비용: 1 CP · 조건: 행동 시작 시점에 이미 체력이 감소한(Wounded) 적 사격·근접 시 [26.10 에라타] · 효과: 아군 무기에 균형(Balanced) 부여 (교전 자동 반영).'
          },
          {
            id: 'hoa_s3', name: '어둠에서 죽음을', eng: 'From Darkness, Death', cp: 1,
            desc: '비용: 1 CP · 조건: 아군 운용 명령 결정 전 유효 대상이 아닌 적 1명 지정 · 효과: 이번 운용 중 해당 적을 향한 첫 사격·근접 시 일반 성공 1개를 결정적 성공으로 승격 (교전 1탭 버튼).'
          },
          {
            id: 'hoa_s4', name: '밤의 주민', eng: 'Denizens of Night', cp: 1,
            desc: '비용: 1 CP · 조건: 적 2" 초과 거리 아군이 고밀도/저밀도 지형 [에라타] 개입 또는 고지 아래에서 사격 피격 시 · 효과: 방어 주사위 1개 무료 재굴림 (교전 조건 토글 연동).'
          }
        ],
        firefight: [
          {
            id: 'hoa_f1', name: '잔혹한 기만', eng: 'Cruel Deception', cp: 1,
            timing: '아군 운용 중 행동 전후 [에라타]',
            desc: '비용: 1 CP · 조건: 아군 핸드 오브 디 아콘 운용 중 행동 전후 · 효과: 이번 운용 동안 후퇴(Fall Back) 행동을 1 AP 덜 소모해 수행 (2 AP → 1 AP).'
          },
          {
            id: 'hoa_f2', name: '교활한 계략', eng: 'Devious Scheme', cp: 1,
            timing: '상대가 0 CP 아닌 총력전 플로이 사용 직후',
            desc: '비용: 1 CP · 조건: 상대가 비용 0 CP가 아닌 총력전 플로이를 사용한 직후 · 효과: 상대가 다음에 그 플로이를 다시 쓸 때 +1 CP 추가 소모 (발동 후 해제 전 재사용 불가).'
          },
          {
            id: 'hoa_f3', name: '극악한 오만', eng: 'Heinous Arrogance', cp: 1,
            timing: '내 아군 운용 차례 시작 시',
            desc: '비용: 1 CP · 조건: 내 차례에 아군 요원을 운용해야 할 때 · 효과: 이번 아군 운용 차례를 건너뛰고(Skip) 상대에게 차례를 넘깁니다.'
          },
          {
            id: 'hoa_f4', name: '부상자 사냥', eng: 'Prey on the Wounded', cp: 1,
            timing: '체력 감소(Wounded) 적 공격 굴림 직후',
            desc: '비용: 1 CP · 조건: 행동 시작 시점에 체력이 감소한 적 [26.10 에라타] 사격·근접 공격 굴림 직후 · 효과: 공격 주사위 원하는 만큼 무료 재굴림(혹독 · 교전 즉발 반영).'
          }
        ],
        equipment: [
          {
            id: 'hoa_e1', name: '체인 스네어', eng: 'Chain Snare', icon: '', max: 1, usageScope: 'per_tp', handler: 'retreat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회 [에라타]: 단독 교전 중인 적이 후퇴 시도 시 2D6(적 최대 W 높으면 1D6) 중 4+면 후퇴 차단(AP 미소모).'
          },
          {
            id: 'hoa_e2', name: '사악한 칼날', eng: 'Wicked Blades', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 핸드 오브 디 아콘 요원의 어레이 오브 블레이드 공격 주사위(ATK) +1 증가 (3A → 4A · 교전 자동 반영).'
          },
          {
            id: 'hoa_e3', name: '독성 코팅', eng: 'Toxin Coating', icon: '', max: 2, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 2회: 아군이 근접전 또는 반격 무기 선택 시 해당 교전 끝까지 살상 5+(Lethal 5+) 부여 (교전 1탭 버튼).'
          },
          {
            id: 'hoa_e4', name: '정제된 독', eng: 'Refined Poison', icon: '', max: 2, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 2회: 샤드카빈·스플린터 캐논·피스톨·라이플·스팅어 피스톨 사격 시 해당 행동 끝까지 일반 피해 +1 증가 (교전 1탭 버튼).'
          }
        ]
      },

      // ======================================================================
      // 3. 맨드레이크 Ploys & Equipment
      // ======================================================================
      mandrakes: {
        strategy: [
          {
            id: 'mdk_s1', name: '스며드는 공포', eng: 'Creeping Horror', cp: 1,
            desc: '비용: 1 CP (TP 1 사용 불가) · 조건: 매 적 운용 종료 직후 · 효과: 은폐 상태의 아군 맨드레이크 1명이 그림자 속에서 시작·종료하는 무료 질주 수행 (아군당 TP 1회).'
          },
          {
            id: 'mdk_s2', name: '황혼의 장막', eng: 'Gloaming Shroud', cp: 1,
            desc: '비용: 1 CP · 조건: 그림자 속 아군 맨드레이크가 사격 피격 시 · 효과: 방어 주사위 1개를 굴리지 않고 일반 성공으로 자동 보전 (엄폐 방호와 중첩 · 교전 자동 반영).'
          },
          {
            id: 'mdk_s3', name: '어둠 속의 칼날', eng: 'Blade in the Dark', cp: 1,
            desc: '비용: 1 CP · 조건: 이번 TP 아군 맨드레이크 돌격 시 · 효과: 그림자 속에서 시작하거나 종료하는 돌격이라면 은폐 명령 상태에서도 돌격 수행 가능.'
          },
          {
            id: 'mdk_s4', name: '피할 수 없는 악몽', eng: 'Inescapable Nightmare', cp: 1,
            desc: '비용: 1 CP · 조건: 그림자 속 아군 맨드레이크가 사격·근접·반격할 때 · 효과: 공격 주사위 1개 무료 재굴림(균형/Balanced · 교전 자동 반영).'
          }
        ],
        firefight: [
          {
            id: 'mdk_f1', name: '시야 밖으로 미끄러지다', eng: 'Slither Out of Sight', cp: 1,
            timing: '아무 요원(피아 불문) 운용 종료 시',
            desc: '비용: 1 CP · 조건: 아무 요원의 운용 종료 시점 · 효과: 그림자 속 교전(Engage) 명령 아군 맨드레이크 1명을 즉시 은폐(Conceal) 명령으로 전환.'
          },
          {
            id: 'mdk_f2', name: '영혼의 만찬', eng: 'Soul Feast', cp: 1,
            timing: '6" 내 적과 교전 주사위 해결 종료 시',
            desc: '비용: 1 CP · 조건: 6" 내 적과 사격·근접·반격 해결 직후 아군 생존 시 · 효과: 피해를 입힌 아군 주사위 수 × 적 현재 APL만큼 체력 회복 (초과 주사위 제외).'
          },
          {
            id: 'mdk_f3', name: '숨을 곳은 없다', eng: 'Nowhere to Hide', cp: 1,
            timing: '아군 운용 중 이동 행동 수행 시',
            desc: '비용: 1 CP · 조건: 아군 운용 중 이동 행동 수행 시 · 효과: 이번 운용 끝까지 지형을 없는 것처럼 관통 이동 가능 (돌격 시 이동력 초과 불가 [에라타] · 배치 가능 위치 종료).'
          },
          {
            id: 'mdk_f4', name: '그림자의 송곳니', eng: "Shadow's Bite", cp: 1,
            timing: '돌격한 적이 그림자 속 아군과 근접전 선언 시',
            desc: '비용: 1 CP · 조건: 돌격한 적이 그림자 속 아군 맨드레이크와 근접전 시 · 효과: 주사위 해결 단계에서 방어자(아군)가 첫 주사위를 선제 해결 (교전 즉발 반영).'
          }
        ],
        equipment: [
          {
            id: 'mdk_e1', name: '체인 스네어', eng: 'Chain Snare', icon: '', max: 1, usageScope: 'per_tp', handler: 'retreat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회 [에라타]: 단독 교전 중인 적이 후퇴 시도 시 2D6(적 최대 W 높으면 1D6) 중 4+면 후퇴 차단(AP 미소모).'
          },
          {
            id: 'mdk_e2', name: '그림자 문양', eng: 'Shadow Glyph', icon: '', max: 1, usageScope: 'per_tp', handler: 'manual', manualConfirm: true,
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회 [에라타]: 그림자 속 아군 운용 시 다음 운용 시작까지 은폐+엄폐 상태에서 2" 이내 제외 모든 유효 대상 규칙(색적·고지) 무시.'
          },
          {
            id: 'mdk_e3', name: '영혼 보석', eng: 'Soul Gem', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군 맨드레이크가 베일블래스트 사격 시 해당 행동 끝까지 폭발 1"(Blast 1") 부여 (교전 1탭 버튼).'
          },
          {
            id: 'mdk_e4', name: '뼈 다트', eng: 'Bone Darts', icon: '', max: 1, usageScope: 'per_tp', handler: 'grant_weapon',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군 맨드레이크 1명이 원거리 무기 [뼈 다트 (4A 3+ 2/4 · 사거리 6", 파쇄, 무성)] 사용 (전투 해결기 자동 추가).'
          }
        ]
      }
    },

    tokens: {
      // 엑소다이트 드래곤 마스터 토큰
      edm_speed: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#052e16"/>
        <circle cx="16" cy="16" r="13.7" fill="#15803d" stroke="#86efac" stroke-width="1.1"/>
        <path d="M8 19 L14 11 L17 15 L24 9 L21 21 L15 17 L8 19 Z" fill="#ffffff"/>
        <path d="M7.5 23 L24.5 23" stroke="#bbf7d0" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
      edm_upgrade: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#14532d"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#16a34a" stroke="#fde047" stroke-width="1.1"/>
        <polygon points="16,6.8 21,16 16,25.2 11,16" fill="#ffffff"/>
        <circle cx="16" cy="16" r="2.2" fill="#15803d"/>
      </svg>`,
      // 핸드 오브 디 아콘 토큰
      hoa_pain: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#3b0764"/>
        <circle cx="16" cy="16" r="13.7" fill="#7e22ce" stroke="#e9d5ff" stroke-width="1.1"/>
        <path d="M16 6.8 C19.8 12.2 22.2 15.6 22.2 19 C22.2 22.5 19.4 25 16 25 C12.6 25 9.8 22.5 9.8 19 C9.8 15.6 12.2 12.2 16 6.8 Z" fill="#ffffff"/>
        <path d="M16 11.5 L16 21.2" stroke="#7e22ce" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
      hoa_drug: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#2e1065"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#9333ea" stroke="#f0abfc" stroke-width="1.1"/>
        <path d="M13 8.5 H19 M16 8.5 V12.5 L21.5 22.5 H10.5 L16 12.5" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M12.5 19.5 H19.5" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      // 맨드레이크 토큰
      mdk_shadow: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#042f2e"/>
        <circle cx="16" cy="16" r="13.7" fill="#0f766e" stroke="#99f6e4" stroke-width="1.1"/>
        <path d="M19.5 8.5 A8 8 0 1 0 19.5 23.5 A6.2 6.2 0 1 1 19.5 8.5 Z" fill="#ffffff"/>
        <circle cx="20.5" cy="16" r="2.2" fill="#5eead4"/>
      </svg>`,
      mdk_portal: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#022c22"/>
        <circle cx="16" cy="16" r="13.7" fill="#0d9488" stroke="#5eead4" stroke-width="1.1"/>
        <ellipse cx="16" cy="16" rx="6.2" ry="9.5" fill="#042f2e" stroke="#ffffff" stroke-width="1.8"/>
        <ellipse cx="16" cy="16" rx="2.6" ry="5.2" fill="#5eead4"/>
      </svg>`,
      mdk_balefire: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#064e3b"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#10b981" stroke="#a7f3d0" stroke-width="1.1"/>
        <path d="M16 6.8 C19.2 11.2 22 14 21.5 18.2 C21.1 21.8 18.8 24.4 16 24.8 C13.2 24.4 10.9 21.8 10.5 18.2 C10 14 12.8 11.2 16 6.8 Z" fill="#ffffff"/>
        <path d="M16 13.5 C17.6 15.8 18.2 17.8 17.8 19.6 C17.5 21 16.8 21.8 16 22 C15.2 21.8 14.5 21 14.2 19.6 C13.8 17.8 14.4 15.8 16 13.5 Z" fill="#047857"/>
      </svg>`
    },

    tokenGuides: {
      exodite_dragon_masters: [
        { key: 'edm_speed', name: '수은의 속도 토큰 (3- / 4+ / 7+)', desc: '속도 4+ 일반 자동 방호 · 속도 7+ 치명 자동 방호' },
        { key: 'edm_upgrade', name: '삼두정 업그레이드 토큰', desc: '기승 마스터 3인별 2종 업그레이드 · 영혼석 추적' }
      ],
      hand_of_the_archon: [
        { key: 'hoa_pain', name: '고통 토큰 (Values 1 & 2)', desc: 'APL+1 · D3+1 회복 · 무료 질주 · 주사위 재굴림 소비' },
        { key: 'hoa_drug', name: '전투 약물 · 독성 · 흉조 토큰', desc: '페인브링어/아드레날라이트/하이펙스 · 독성 D3 · 흉조' }
      ],
      mandrakes: [
        { key: 'mdk_shadow', name: '그림자 통로 · 우블리에스 토큰', desc: '그림자 속 SV+1 · 관통 면역 · 나이트핀드 5+ 무시' },
        { key: 'mdk_portal', name: '그림자 포탈 · 어둠 직조 마커', desc: '전원 포탈 텔레포트 · 지속 연막 구역 표시' },
        { key: 'mdk_balefire', name: '베일파이어 · 영혼 수확 토큰', desc: '원거리 피해 ±1/포화 · 영구 APL+1/2D3 회복' }
      ]
    },

    // ========================================================================
    // 교전 자동화 훅 (combat)
    // ========================================================================
    combat: {
      exodite_dragon_masters: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, atkFf, isMelee, isRanged, targetDamaged } = ctx;
        const st = extGetStore(team);
        const spd = st.speedTier || '속도 4+';
        const isSpd4 = spd === '속도 4+' || spd === '속도 7+';
        const isSpd7 = spd === '속도 7+';
        const profName = String((prof && prof.name) || '');

        if (side === 'atk') {
          if (isRanged && atkStrat.includes('edm_s1') && isSpd4) {
            combat.extraBalanced = true;
            combat.ployNotes.push(`[전략] 질풍의 정밀함(${spd}): 원거리 무기 균형(Balanced) 자동 적용`);
          }
          if (isMelee && atkStrat.includes('edm_s2')) {
            if (isSpd7) {
              combat.extraCeaseless = true;
              combat.ployNotes.push('[전략] 용의 격노(속도 7+): 근접 무기 집요(Ceaseless) 자동 적용');
            } else if (isSpd4) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 용의 격노(속도 4+): 근접 무기 균형(Balanced) 자동 적용');
            }
          }
          if (isMelee && atkFf.includes('edm_f2') && targetDamaged && /송곳니와 발톱/.test(profName)) {
            combat.extraRelentless = true;
            combat.ployNotes.push('[화력] 야수의 굶주림: 부상 적 대상 송곳니와 발톱 혹독(Relentless)');
          }
          if (atkFf.includes('edm_f3')) {
            combat.ignoreAtkInjured = true;
            combat.ployNotes.push('[화력] 생존자의 정신: 부상으로 인한 무기 능력치 저하 무시');
          }
          if (isMelee && attacker && String(attacker.name || '').includes('레이스토커') && /드레이크스티드 송곳니/.test(profName)) {
            combat.ignoreAtkInjured = true;
            combat.ployNotes.push('[요원 특성] 불굴의 다크스케일: 송곳니와 발톱 부상 명중 저하 무시');
          }
          if (isRanged && /대지의 분노/.test(profName) && combat.cover) {
            combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
            combat.ployNotes.push('[무기 규칙] 대지의 분노*: 엄폐(Cover) 대상 → 살상 5+ 자동 적용');
          }
          if (isRanged && /솔라 카빈|롱 라이플/.test(profName)) {
            if (combat.edmCrystalOn) {
              combat.extraPiercing = (combat.extraPiercing || 0) + 1;
              combat.ployNotes.push('[장비] 릴리에탄 수정 매트릭스 적용됨: 관통 1(Piercing 1)');
            } else if (typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'edm_e1')) {
              combat.ployActionBtns.push({
                label: '수정 매트릭스: 관통 1 (TP1회)',
                fn: "extUseEquipFlagInCombat('edmCrystalOn','edm_e1','atk','릴리에탄 수정 매트릭스 (관통 1)')"
              });
            }
          }
          if (!combat.edmTalismanUsed && typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'edm_e4') && attacker && !String(attacker.name || '').includes('드레이콜리스')) {
            combat.ployActionBtns.push({
              label: '클랜 부적: 실패2→성공1 (TP1회)',
              fn: 'useEdmClanTalismansInCombat()'
            });
          }
        } else if (side === 'def') {
          if (isRanged && isSpd4) {
            combat.ployAutoDefSaves = (combat.ployAutoDefSaves || 0) + 1;
            if (isSpd7) {
              combat.promoteDefSaveToCrit = (combat.promoteDefSaveToCrit || 0) + 1;
              combat.ployNotes.push('[수은의 속도] 속도 7+: 사격 방어 주사위 1개 결정적 성공 자동 보전');
            } else {
              combat.ployNotes.push('[수은의 속도] 속도 4+: 사격 방어 주사위 1개 일반 성공 자동 보전');
            }
          }
          if (isRanged && defStrat.includes('edm_s3') && isSpd4 && !combat.closeRange) {
            combat.blockRerollOnes = true;
            combat.ployNotes.push(`[전략] 유려한 기동(${spd} · 6" 초과): 상대 공격 주사위 재굴림 완전 차단`);
          }
          if (isRanged && !combat.edmDragonscaleUsed && typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'edm_e2') && target && !String(target.name || '').includes('드레이콜리스')) {
            combat.ployActionBtns.push({
              label: '드래곤스케일: 일반→치명 방호 (TP1회)',
              fn: 'useEdmDragonscaleInCombat()'
            });
          }
        }
      },

      hand_of_the_archon: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, atkFf, isMelee, isRanged, targetDamaged } = ctx;
        const profName = String((prof && prof.name) || '');

        if (side === 'atk') {
          if (isMelee && atkStrat.includes('hoa_s1')) {
            combat.extraRending = true;
            combat.ployNotes.push('[전략] 칼날의 예술가: 근접 무기 파쇄(Rending) 자동 적용');
          }
          if (atkStrat.includes('hoa_s2') && targetDamaged) {
            combat.extraBalanced = true;
            combat.ployNotes.push('[전략] 무자비한 가학자: 부상(Wounded) 적 공격 시 균형(Balanced)');
          }
          if (atkStrat.includes('hoa_s3') && !combat.hoaDarknessUsed) {
            combat.ployActionBtns.push({
              label: '어둠에서 죽음을: 일반→치명 승격',
              fn: 'useHoaDarknessCritInCombat()'
            });
            combat.ployNotes.push('[전략] 어둠에서 죽음을: 비유효 대상이던 적 첫 공격 시 일반 성공 1개 → 결정적 성공 승격');
          }
          if (atkFf.includes('hoa_f4') && targetDamaged) {
            combat.extraRelentless = true;
            combat.ployNotes.push('[화력] 부상자 사냥: 체력 감소 적 공격 시 혹독(Relentless)');
          }
          if (isRanged && /스플린터 라이플/.test(profName)) {
            const moved = attacker && Array.isArray(attacker.actionsUsed) && attacker.actionsUsed.some(a => /재배치|돌격|후퇴/.test(a));
            if (!moved) {
              combat.extraAccurate += 1;
              combat.ployNotes.push('[팩션 규칙] 소총 사격술: 미이동 스플린터 라이플 → 정확 1(Accurate 1) 자동 적용');
            }
          }
          if (isMelee && /어레이 오브 블레이드/.test(profName) && typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'hoa_e2')) {
            combat.atkDiceMod += 1;
            combat.ployNotes.push('[장비] 사악한 칼날: 어레이 오브 블레이드 ATK +1 (3A → 4A)');
          }
          if (isMelee) {
            if (combat.hoaToxinOn) {
              combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
              combat.ployNotes.push('[장비] 독성 코팅 적용됨: 근접 무기 살상 5+(Lethal 5+)');
            } else if (typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'hoa_e3')) {
              combat.ployActionBtns.push({
                label: '독성 코팅: 근접 살상 5+ (TP2회)',
                fn: "extUseEquipFlagInCombat('hoaToxinOn','hoa_e3','atk','독성 코팅 (살상 5+)')"
              });
            }
          }
          if (isRanged && /샤드카빈|스플린터|스팅어/.test(profName)) {
            if (combat.hoaRefinedPoisonOn) {
              combat.rangedNormDmgBonus = (combat.rangedNormDmgBonus || 0) + 1;
              combat.ployNotes.push('[장비] 정제된 독 적용됨: 독성/스플린터 원거리 일반 피해 +1');
            } else if (typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'hoa_e4')) {
              combat.ployActionBtns.push({
                label: '정제된 독: 일반피해 +1 (TP2회)',
                fn: "extUseEquipFlagInCombat('hoaRefinedPoisonOn','hoa_e4','atk','정제된 독 (일반 피해 +1)')"
              });
            }
          }
        } else if (side === 'def') {
          if (isMelee && defStrat.includes('hoa_s1')) {
            combat.defExtraRending = true;
            combat.ployNotes.push('[전략] 칼날의 예술가: 근접 반격 무기 파쇄(Rending) 자동 적용');
          }
          if (isMelee && target && /어레이 오브 블레이드/.test(String((combat.defProfiles && combat.defProfiles[combat.defProfIdx] && combat.defProfiles[combat.defProfIdx].name) || '')) && typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'hoa_e2')) {
            combat.ployNotes.push('[장비] 사악한 칼날 보유: 어레이 오브 블레이드 반격 시 ATK +1 (4A)');
          }
          if (isRanged && defStrat.includes('hoa_s4')) {
            const on = !!combat.ployConds.hoa_s4_on;
            combat.ployCondChips.push({ key: 'hoa_s4_on', label: '밤의 주민: 적 2" 밖·지형 개입/고지 아래 (방어 재굴림)', active: on });
            if (on) {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
              combat.ployNotes.push('[전략] 밤의 주민: 사격 방어 주사위 1개 무료 재굴림');
            }
          }
          if (isMelee && !combat.hoaToxinDefOn && typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'hoa_e3')) {
            combat.ployActionBtns.push({
              label: '독성 코팅(반격): 살상 5+ (TP2회)',
              fn: "extUseEquipFlagInCombat('hoaToxinDefOn','hoa_e3','def','독성 코팅 반격 (살상 5+)')"
            });
          } else if (isMelee && combat.hoaToxinDefOn) {
            combat.ployNotes.push('[장비] 독성 코팅(반격) 적용됨: 반격 무기 살상 5+');
          }
        }
      },

      mandrakes: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, defFf, isMelee, isRanged } = ctx;
        const st = extGetStore(team);
        const profName = String((prof && prof.name) || '');

        if (side === 'atk') {
          const atkInShadow = (st.withinShadow === '그림자 속') || !!combat.ployConds.mdk_atk_shadow;
          combat.ployCondChips.push({ key: 'mdk_atk_shadow', label: '공격자 그림자 속(Within Shadow)', active: atkInShadow });
          if (atkInShadow && atkStrat.includes('mdk_s4')) {
            combat.extraBalanced = true;
            combat.ployNotes.push('[전략] 피할 수 없는 악몽: 그림자 속 공격 시 균형(Balanced)');
          }
          if (isMelee && atkInShadow && attacker && String(attacker.name || '').includes('워리어') && /글리머스틸/.test(profName)) {
            combat.meleeCritDmgBonus = (combat.meleeCritDmgBonus || 0) + 1;
            combat.ployNotes.push('[요원 특성] 그림자 전사: 그림자 속 글리머스틸 블레이드 치명 피해 +1 (4/6)');
          }
          if (isRanged && /영혼타격/.test(String((prof && prof.wr) || ''))) {
            combat.ployNotes.push('[무기 규칙] 영혼타격*: 방어자는 SV 대신 현재 APL 이하 성공 (1 치명·6 실패 · APL 없음은 4 취급)');
          }
          if (isRanged && /베일블래스트/.test(profName)) {
            if (combat.mdkSoulGemOn) {
              combat.ployNotes.push('[장비] 영혼 보석 적용됨: 베일블래스트 폭발 1"(Blast 1")');
            } else if (typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'mdk_e3')) {
              combat.ployActionBtns.push({
                label: '영혼 보석: 폭발 1" (TP1회)',
                fn: "extUseEquipFlagInCombat('mdkSoulGemOn','mdk_e3','atk','영혼 보석 (폭발 1\")')"
              });
            }
          }
        } else if (side === 'def') {
          if (isRanged) {
            combat.ployPierceReduction = (combat.ployPierceReduction || 0) + 9;
            combat.ployNotes.push('[팩션 규칙] 그림자 존재(Umbral Entities): 상대 사격 무기 관통(Piercing) 완전 무시');
          }
          const defInShadow = (st.withinShadow === '그림자 속') || !!combat.ployConds.mdk_def_shadow;
          combat.ployCondChips.push({ key: 'mdk_def_shadow', label: '방어자 그림자 속 (SV+1 · 장막/악몽)', active: defInShadow });
          if (defInShadow) {
            if (isRanged) {
              if (st.withinShadow !== '그림자 속') {
                combat.ployDefSvBonus += 1;
              }
              combat.ployNotes.push('[팩션 규칙] 그림자 존재(그림자 속): 방호 수치 SV +1 향상 (5+ → 4+)');
              if (defStrat.includes('mdk_s2')) {
                combat.ployAutoDefSaves = (combat.ployAutoDefSaves || 0) + 1;
                combat.ployNotes.push('[전략] 황혼의 장막: 그림자 속 사격 방어 1개 일반 성공 자동 보전 (엄폐 중첩)');
              }
            }
            if (isMelee && defStrat.includes('mdk_s4')) {
              combat.defExtraBalanced = true;
              combat.ployNotes.push('[전략] 피할 수 없는 악몽: 그림자 속 근접 반격 균형(Balanced)');
            }
          }
          if (isMelee && defFf.includes('mdk_f4')) {
            combat.meleeFirstTurn = 'def';
            combat.ployNotes.push('[화력] 그림자의 송곳니: 돌격한 적 상대 그림자 속 방어자 선제 주사위 해결!');
          }
        }
      }
    },

    firefightInstant: {
      edm_f2: (teamKey) => {
        if (typeof combat !== 'undefined' && combat && teamKey === combat.atkTeam) {
          combat.extraRelentless = true;
          if (typeof toast === 'function') toast('야수의 굶주림 발동! 송곳니와 발톱 공격 주사위 원하는 만큼 재굴림(혹독)');
        }
      },
      hoa_f4: (teamKey) => {
        if (typeof combat !== 'undefined' && combat && teamKey === combat.atkTeam) {
          combat.extraRelentless = true;
          if (typeof toast === 'function') toast('부상자 사냥 발동! 공격 주사위 원하는 만큼 재굴림(혹독)');
        }
      },
      mdk_f4: (teamKey) => {
        if (typeof combat !== 'undefined' && combat && combat.mode === 'melee' && teamKey === combat.defTeam) {
          combat.meleeFirstTurn = 'def';
          if (typeof toast === 'function') toast('그림자의 송곳니 발동! 방어자가 근접 첫 주사위를 선제 해결합니다.');
        }
      }
    },

    equipWeapons: {
      mandrakes: (list, team, op, mode, addIfMissing) => {
        if (mode === 'ranged' && typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'mdk_e4')) {
          addIfMissing({
            name: '뼈 다트 (전용 장비·TP1회)',
            atk: 4, hit: '3+', dmg: '2/4',
            wr: '사거리 6", 파쇄, 무성',
            _equipId: 'mdk_e4'
          });
        }
      }
    },

    trackerBanner: {
      exodite_dragon_masters: (team, teamKey) => {
        const st = extGetStore(team);
        const curSpd = st.speedTier || '속도 4+';
        const speeds = ['속도 3-', '속도 4+', '속도 7+'];
        const sumTxt = (typeof FACTION_OPTION_SUMMARIES !== 'undefined' && FACTION_OPTION_SUMMARIES[curSpd]) || '';
        const aliveOps = (team.operatives || []).filter(o => o.currentWounds > 0);
        const resCnt = aliveOps.filter(o => !!o.inReserve).length;
        const boardCnt = aliveOps.length - resCnt;
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-1" style="background:rgba(22,163,74,0.16);border:1px solid rgba(22,163,74,0.55);border-radius:10px;padding:5px 8px;flex-wrap:wrap;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                <button type="button" class="rule-pill rule-pill-emerald" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','수은의 속도',event)">${ktFactionTokenSvg('edm_speed', 15)}<span>수은의 속도 ?</span></button>
                ${speeds.map(s => `<button type="button" class="status-chip ${curSpd === s ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','speedTier','${s}',false)">${s}</button>`).join('')}
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','드레이크스티드 기동',event)">전장 ${boardCnt} · 예비 ${resCnt}</button>
                <button type="button" class="btn btn-xs btn-cyan" style="min-height:26px;padding:2px 8px;" onclick="edmOpenDeployModal('${teamKey}')">배치 설정</button>
              </div>
            </div>
            ${sumTxt ? `<div style="font-size:10.5px;color:#cbd5e1;padding:0 4px;"><b>${curSpd}:</b> ${sumTxt}</div>` : ''}
          </div>`;
      },

      hand_of_the_archon: (team, teamKey) => {
        const st = extGetStore(team);
        const pain = typeof st.painTokens === 'number' ? st.painTokens : 0;
        const drug = st.combatDrug || '';
        const drugs = ['페인브링어', '아드레날라이트', '하이펙스'];
        const hasElix = (team.operatives || []).some(o => o.tplKey === 'hoa_elixicant' || String(o.name || '').includes('엘릭시칸트'));
        const drugSum = (drug && typeof FACTION_OPTION_SUMMARIES !== 'undefined' && FACTION_OPTION_SUMMARIES[drug]) || '';
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(147,51,234,0.16);border:1px solid rgba(147,51,234,0.55);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                <button type="button" class="rule-pill rule-pill-purple" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','고통으로부터의 힘',event)">${ktFactionTokenSvg('hoa_pain', 16)}<span>고통 토큰 ${pain}개 ?</span></button>
                <button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','소총 사격술(정확 1)',event)">소총 정확1 ?</button>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 7px;" onclick="extAdjustCounter('${teamKey}','painTokens',-1,0,20,'고통 토큰')">-</button>
                <button type="button" class="btn btn-xs btn-ghost-orange" style="min-height:26px;padding:2px 7px;" onclick="extAdjustCounter('${teamKey}','painTokens',1,0,20,'고통 토큰')">+</button>
              </div>
            </div>
            ${hasElix ? `
              <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
                <button type="button" class="badge badge-purple shrink-0" style="cursor:pointer;display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','전투 약물(3종 택1)',event)">${ktFactionTokenSvg('hoa_drug', 14)}<span>약물 ?</span></button>
                ${drugs.map(d => `<button type="button" class="status-chip ${drug === d ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','combatDrug','${d}',true)">${d}</button>`).join('')}
              </div>
              ${drugSum ? `<div style="font-size:10.5px;color:#cbd5e1;padding:0 4px;"><b>${drug}:</b> ${drugSum}</div>` : ''}` : ''}
          </div>`;
      },

      mandrakes: (team, teamKey) => {
        const st = extGetStore(team);
        const inShadow = st.withinShadow === '그림자 속';
        const spUsed = !!st.shadowPassageUsed;
        const harvest = typeof st.soulHarvest === 'number' ? st.soulHarvest : 0;
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(20,184,166,0.16);border:1px solid rgba(20,184,166,0.55);border-radius:10px;padding:5px 8px;flex-wrap:wrap;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                <button type="button" class="status-chip ${inShadow ? 'on-orange' : ''}" style="display:inline-flex;align-items:center;gap:4px;" onclick="extSetOption('${teamKey}','withinShadow','그림자 속',true)">${ktFactionTokenSvg('mdk_shadow', 15)}<span>${inShadow ? '그림자 속 ON (SV 4+)' : '그림자 속 OFF'}</span></button>
                <button type="button" class="status-chip ${spUsed ? '' : 'on-orange'}" onclick="extSetOption('${teamKey}','shadowPassageUsed',${spUsed ? 'false' : 'true'},false)">통로 ${spUsed ? '소진' : '가능 1/1'}</button>
                <button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','영혼타격',event)">영혼타격* ?</button>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="badge badge-emerald" style="cursor:pointer;" onclick="openRulePopup('trait','영혼 수확(APL+1/2D3 회복)',event)">수확 ${harvest}pt</button>
                <button type="button" class="btn btn-xs" style="min-height:24px;padding:1px 6px;" onclick="extAdjustCounter('${teamKey}','soulHarvest',-1,0,20,'영혼 수확')">-</button>
                <button type="button" class="btn btn-xs btn-ghost-emerald" style="min-height:24px;padding:1px 6px;" onclick="extAdjustCounter('${teamKey}','soulHarvest',1,0,20,'영혼 수확')">+</button>
              </div>
            </div>
          </div>`;
      }
    },

    tpReset: {
      exodite_dragon_masters: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.speedTier = '속도 4+';
        (team.operatives || []).forEach(o => { o.edmActCount = 0; });
        prescNotes.push(`${who} 기승 마스터 2회 운용 초기화`);
      },
      hand_of_the_archon: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        if (st.combatDrug === '아드레날라이트') {
          st.painTokens = (st.painTokens || 0) + 1;
          prescNotes.push(`${who} 아드레날라이트 고통 토큰 +1 (보유 ${st.painTokens})`);
        }
      },
      mandrakes: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.shadowPassageUsed = false;
        prescNotes.push(`${who} 그림자 통로 1/1 초기화 · 우블리에스 재활성`);
      }
    },

    gambitNotes: {
      exodite_dragon_masters: (team, who) => {
        const notes = [`${who} 엑소다이트: 기승 마스터 3명(클랜블레이드·레이스토커·스톤싱어) TP당 2회 운용(최대 3AP/회) · 속도 등급(3-/4+/7+) 추적`];
        if (typeof state !== 'undefined' && state && state.tp === 1) {
          notes.push(`${who} TP 1 예비 진입: 기승 마스터 3명은 운용 시 아군 킬존 가장자리에서 진입(Turn 수행) · 드레이콜리스 2마리는 지상 초기 배치`);
        }
        return notes;
      },
      hand_of_the_archon: (team, who) => {
        const st = extGetStore(team);
        const notes = [`${who} 핸드 오브 디 아콘: 고통 토큰 <b>${st.painTokens || 0}개</b> 보유 · 아크시바라이트 생존 시 전략 포석 첫 패스 +1 CP (교활함)`];
        if (st.combatDrug === '아드레날라이트') {
          notes.push(`${who} 전투 약물 [아드레날라이트]: 준비 단계에 아군 1명 고통 토큰 +1 획득 체크`);
        }
        return notes;
      },
      mandrakes: (team, who) => {
        const hasDirge = (team.operatives || []).some(o => o.currentWounds > 0 && String(o.name || '').includes('더지모'));
        const notes = [`${who} 맨드레이크: 그림자 통로(TP당 1회) & 쉐이드위버 포탈 텔레포트 준비 · 그림자 속 SV 4+ & 관통 무시`];
        if (hasDirge) {
          notes.push(`${who} 더지모 [유령의 시선] 전략 포석: 적 1명 지정 → 해당 적 운용 시 더지모 선제 인터럽트!`);
        }
        return notes;
      }
    },

    svMod: {
      mandrakes: (op, ownerTeam, baseSv) => {
        const st = extGetStore(ownerTeam);
        if (st.withinShadow === '그림자 속' && baseSv === '5+') return '4+';
        return null;
      }
    },

    moveMod: {
      hand_of_the_archon: () => 0,
      exodite_dragon_masters: () => 0,
      mandrakes: () => 0
    },

    initTeam: {
      exodite_dragon_masters: (team) => {
        const st = extGetStore(team);
        st.speedTier = '속도 3-';
        (team.operatives || []).forEach(o => {
          const isMounted = o.tplKey !== 'edm_drakolithe' && !String(o.name || '').includes('드레이콜리스');
          o.inReserve = isMounted;
          o.edmActCount = 0;
        });
      }
    },

    opPills: {
      exodite_dragon_masters: (op, team, teamKey, livePills) => {
        if (op.currentWounds <= 0) return;
        const isMounted = op.tplKey !== 'edm_drakolithe' && !String(op.name || '').includes('드레이콜리스');
        if (op.inReserve) {
          livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-orange" onclick="openRulePopup('trait','드레이크스티드 기동',event)">${ktFactionTokenSvg('edm_speed', 14)}<span>예비대 대기</span></button>`);
        } else if (isMounted) {
          const actN = Math.min(2, (op.edmActCount || 0) + 1);
          livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-cyan" onclick="openRulePopup('trait','드레이크스티드 기동',event)">${ktFactionTokenSvg('edm_speed', 14)}<span>기승 ${op.ready ? `${actN}/2회차` : '2/2완료'}</span></button>`);
        }
      }
    },

    opControlPanel: {
      exodite_dragon_masters: (op, team, teamKey, readOnlyTurn, remAp) => {
        const isMounted = op.tplKey !== 'edm_drakolithe' && !String(op.name || '').includes('드레이콜리스');
        if (!isMounted) return '';
        if (op.inReserve) {
          return `
            <div class="action-card" style="border-color:rgba(22,163,74,0.65);background:rgba(22,163,74,0.12);">
              <div style="font-weight:900;font-size:13px;color:#86efac;">용기병 예비대 대기 중 (TP 1 전장 진입)</div>
              <div style="font-size:11px;color:#e2e8f0;margin-top:2px;">공식 규칙: 첫 총력전 단계 활성화 시 아군 킬존 가장자리에 베이스를 맞대고 배치되며 <b>Turn(1 AP)</b> 수행으로 간주한 뒤 잔여 AP로 계속 운용합니다.</div>
              <div class="grid-2 mt-2">
                <button type="button" class="btn btn-xs btn-emerald" ${readOnlyTurn || remAp < 1 ? 'disabled' : ''} onclick="edmDeployFromReserve('${teamKey}','${op.id}',1)">가장자리 진입 · Turn (-1 AP)</button>
                <button type="button" class="btn btn-xs" onclick="edmDeployFromReserve('${teamKey}','${op.id}',0)">AP 차감 없이 전장 전환</button>
              </div>
            </div>`;
        }
        const actDone = op.edmActCount || 0;
        if (actDone < 1) {
          return `
            <div class="action-card" style="border-color:rgba(6,182,212,0.5);background:rgba(6,182,212,0.08);">
              <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
                <div>
                  <div style="font-weight:800;font-size:12px;color:#67e8f9;">기승 마스터 2회 운용 (현재 1/2회차)</div>
                  <div style="font-size:10.5px;color:var(--muted);">1회당 최대 3 AP · TP당 총 4 AP · 1회차 종료 후 2회차 준비 상태 유지</div>
                </div>
                <button type="button" class="btn btn-xs btn-cyan shrink-0" ${readOnlyTurn ? 'disabled' : ''} onclick="edmFinishFirstAct('${teamKey}','${op.id}')">1회차 마침 (2회차 대기)</button>
              </div>
            </div>`;
        }
        return '';
      }
    },

    rosterCheck: {
      hand_of_the_archon: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd) return '';
        const sel = (draftObj && draftObj.slotSelections) || {};
        const leaderDark = draftObj.leaderKey === 'hoa_archsybarite' && sel.hoa_archsybarite && sel.hoa_archsybarite.kit === 'blast_venom' ? 1 : 0;
        const gunnerDark = ((draftObj.counts && draftObj.counts.hoa_gunner) || key === 'hoa_gunner') && (!sel.hoa_gunner || sel.hoa_gunner.special === 'blaster') ? 1 : 0;
        const heavyDark = ((draftObj.counts && draftObj.counts.hoa_heavy_gunner) || key === 'hoa_heavy_gunner') && (!sel.hoa_heavy_gunner || sel.hoa_heavy_gunner.heavy === 'dark_lance') ? 1 : 0;
        if (leaderDark + gunnerDark + heavyDark > 2) {
          return '공식 규칙: 다크라이트 무기(블래스트 피스톨·블래스터·다크 랜스)는 팀 전체 최대 2정까지만 편성 가능합니다. 무장 변경 후 추가하세요.';
        }
        return '';
      }
    }
  });
})();

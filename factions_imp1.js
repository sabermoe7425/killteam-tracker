/* ============================================================================
   KILL TEAM 3RD (KT24) v6.70 - 제국 확장팩 1 (factions_imp1.js)
   1. 임페리얼 네이비 브리처 (Imperial Navy Breachers · 2026.11 에라타 반영)
   2. 노비티에이트 (Novitiates · 2026.10 에라타 반영)
   3. 포보스 스트라이크 팀 (Phobos Strike Team · 2026.10 에라타 반영)
   * 선행 로드 필수: data.js, ploy.js, tokens.js, factions_ext_core.js *
   ============================================================================ */
(function () {
  'use strict';
  if (typeof registerFactionPack !== 'function') return;

  // ==========================================================================
  // 1. 공용 인터랙티브 헬퍼 (배너/교전 버튼 콜백용 window 바인딩)
  // ==========================================================================
  window.novAddTpFaith = function (teamKey) {
    const t = typeof state !== 'undefined' && state.teams && state.teams[teamKey];
    if (!t) return;
    const alive = (t.operatives || []).filter(o => o.currentWounds > 0).length;
    const gain = Math.ceil(alive / 2);
    const st = extGetStore(t);
    st.faith = Math.min(99, (typeof st.faith === 'number' ? st.faith : 0) + gain);
    if (typeof saveState === 'function') saveState();
    if (typeof renderTracker === 'function') renderTracker();
    if (typeof toast === 'function') toast(`신앙 포인트 +${gain} 획득 (생존 ${alive}명 ÷ 2 올림 · 현재 ${st.faith} FP)`);
  };

  window.useInbCloseAssaultFailConv = function () {
    if (typeof combat === 'undefined' || !combat || combat.inbCloseAssaultUsed) return;
    const misses = (combat.atkDice || []).filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss');
    if (misses.length < 2) {
      if (typeof toastWarn === 'function') toastWarn('근접 강습 전환은 실패 주사위가 2개 이상일 때 사용할 수 있습니다.');
      return;
    }
    misses[0].discarded = true;
    misses[0].used = true;
    misses[1].res = 'hit';
    misses[1].promotedRes = 'hit';
    misses[1].rerolled = true;
    combat.inbCloseAssaultUsed = true;
    if (combat.mode === 'ranged') {
      if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
      if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
    }
    if (typeof renderCombat === 'function') renderCombat();
    if (typeof toast === 'function') toast('근접 강습 발동: 실패 1개 버림 · 실패 1개 일반 성공 전환!');
  };

  window.usePhoCriticalShotBonus = function () {
    if (typeof combat === 'undefined' || !combat) return;
    const bonus = typeof rollD3 === 'function' ? rollD3() : (Math.floor(Math.random() * 3) + 1);
    combat.phoCritShotBonus = bonus;
    if (typeof addBattleLog === 'function') addBattleLog(`[치명탄] 볼트 무기 결정적 성공 추가 피해 +${bonus} DMG`);
    if (typeof toast === 'function') toast(`치명탄(Critical Shot) D3 = +${bonus} 추가 피해! (최종 피해 적용 시 합산 확인)`);
    if (typeof renderCombat === 'function') renderCombat();
  };

  window.usePhoSiaInCombat = function () {
    if (typeof combat === 'undefined' || !combat) return;
    const atkTeam = state && state.teams && state.teams[combat.atkTeam];
    if (!atkTeam) return;
    const st = extGetStore(atkTeam);
    st.phoSiaOpId = combat.attackerId;
    st.phoSiaTp = state.tp;
    extUseEquipFlagInCombat('phoSiaActive', 'pho_e4', 'atk', '특수 탄약 (SIA · 관통 1)');
  };

  // ==========================================================================
  // 2. 무기 데이터 (W_IMP1)
  // ==========================================================================
  const W_IMP1 = {
    // --- 임페리얼 네이비 브리처 (Imperial Navy Breachers · 2026.11 에라타) ---
    inbNavisShotgun: {
      name: '나비스 샷건', type: 'ranged', profiles: [
        { name: '나비스 샷건 (근거리)', atk: 4, hit: '3+', dmg: '3/3', wr: '사거리 6"' },
        { name: '나비스 샷건 (원거리)', atk: 4, hit: '5+', dmg: '1/2', wr: '-' }
      ]
    },
    inbHeavyShotgun: {
      name: '나비스 헤비 샷건', type: 'ranged', profiles: [
        { name: '나비스 헤비 샷건 (근거리)', atk: 4, hit: '3+', dmg: '3/3', wr: '사거리 6", 집요' },
        { name: '나비스 헤비 샷건 (원거리)', atk: 4, hit: '5+', dmg: '1/2', wr: '집요' }
      ]
    },
    inbBoltPistol: {
      name: '볼트 피스톨', type: 'ranged', profiles: [
        { name: '볼트 피스톨', atk: 4, hit: '4+', dmg: '3/4', wr: '사거리 8"' }
      ]
    },
    inbHeirloomAutopistol: {
      name: '가보 오토피스톨', type: 'ranged', profiles: [
        { name: '가보 오토피스톨', atk: 4, hit: '3+', dmg: '2/4', wr: '사거리 8", 살상 5+' }
      ]
    },
    inbAutopistol: {
      name: '오토피스톨', type: 'ranged', profiles: [
        { name: '오토피스톨', atk: 4, hit: '4+', dmg: '2/3', wr: '사거리 8"' }
      ]
    },
    inbChainsword: {
      name: '체인소드', type: 'melee', profiles: [
        { name: '체인소드', atk: 4, hit: '3+', dmg: '4/5', wr: '-' }
      ]
    },
    inbPowerWeapon: {
      name: '파워 웨폰', type: 'melee', profiles: [
        { name: '파워 웨폰', atk: 4, hit: '3+', dmg: '4/6', wr: '살상 5+' }
      ]
    },
    inbHatchet: {
      name: '나비스 손도끼', type: 'melee', profiles: [
        { name: '나비스 손도끼', atk: 3, hit: '4+', dmg: '3/4', wr: '-' }
      ]
    },
    inbShieldBash: {
      name: '방패 강타', type: 'melee', profiles: [
        { name: '방패 강타', atk: 3, hit: '4+', dmg: '1/2', wr: '무자비, 방패*' }
      ]
    },
    inbDemoCharge: {
      name: '폭파 폭약', type: 'ranged', profiles: [
        { name: '폭파 폭약', atk: 4, hit: '3+', dmg: '4/6', wr: '사거리 3", 폭발 2", 중화기 (재배치 한정), 한도 1, 관통 1, 포화' }
      ]
    },
    inbGrenadierGrenades: {
      name: '프래그/크랙 수류탄 (명중+1)', type: 'ranged', profiles: [
        { name: '프래그 수류탄', atk: 4, hit: '3+', dmg: '2/4', wr: '사거리 6", 폭발 2", 포화' },
        { name: '크랙 수류탄', atk: 4, hit: '3+', dmg: '4/5', wr: '사거리 6", 관통 1, 포화' }
      ]
    },
    inbMeltagun: {
      name: '멜타건', type: 'ranged', profiles: [
        { name: '멜타건', atk: 4, hit: '4+', dmg: '6/3', wr: '사거리 6", 궤멸 4, 관통 2' }
      ]
    },
    inbLasVolley: {
      name: '나비스 라스-발리', type: 'ranged', profiles: [
        { name: '나비스 라스-발리 (집중)', atk: 5, hit: '4+', dmg: '4/5', wr: '중화기 (질주 한정), 파쇄' },
        { name: '나비스 라스-발리 (소사)', atk: 4, hit: '4+', dmg: '4/5', wr: '중화기 (질주 한정), 파쇄, 격류 1"' }
      ]
    },
    inbPlasmaGun: {
      name: '플라즈마 건', type: 'ranged', profiles: [
        { name: '플라즈마 건 (표준)', atk: 4, hit: '4+', dmg: '4/6', wr: '관통 1' },
        { name: '플라즈마 건 (과충전)', atk: 4, hit: '4+', dmg: '5/6', wr: '과열, 살상 5+, 관통 1' }
      ]
    },
    inbGunButt: {
      name: '개머리판', type: 'melee', profiles: [
        { name: '개머리판', atk: 3, hit: '4+', dmg: '2/3', wr: '-' }
      ]
    },
    inbChainfist: {
      name: '체인피스트', type: 'melee', profiles: [
        { name: '체인피스트', atk: 4, hit: '4+', dmg: '5/6', wr: '무자비, 파쇄' }
      ]
    },
    inbGheistskullDet: {
      name: '가이스트스컬 기폭장치', type: 'ranged', profiles: [
        { name: '가이스트스컬 기폭장치', atk: 4, hit: '3+', dmg: '3/4', wr: '폭발 1", 살상 4+, 한도 1, 무성, 혼미, 원격 기폭*' }
      ]
    },

    // --- 노비티에이트 (Novitiates · 2026.10 에라타) ---
    novPlasmaPistol: {
      name: '플라즈마 피스톨', type: 'ranged', profiles: [
        { name: '플라즈마 피스톨 (표준)', atk: 4, hit: '3+', dmg: '3/5', wr: '사거리 8", 관통 1' },
        { name: '플라즈마 피스톨 (과충전)', atk: 4, hit: '3+', dmg: '4/5', wr: '사거리 8", 과열, 살상 5+, 관통 1' }
      ]
    },
    novRelicBoltPistol: {
      name: '렐릭 볼트 피스톨', type: 'ranged', profiles: [
        { name: '렐릭 볼트 피스톨', atk: 4, hit: '3+', dmg: '3/5', wr: '사거리 8", 살상 5+' }
      ]
    },
    novRelicBoltgun: {
      name: '렐릭 볼트건', type: 'ranged', profiles: [
        { name: '렐릭 볼트건', atk: 4, hit: '3+', dmg: '3/5', wr: '살상 5+' }
      ]
    },
    novSupGunButt: {
      name: '개머리판', type: 'melee', profiles: [
        { name: '개머리판', atk: 3, hit: '3+', dmg: '2/3', wr: '-' }
      ]
    },
    novPowerWeapon: {
      name: '파워 웨폰', type: 'melee', profiles: [
        { name: '파워 웨폰', atk: 4, hit: '3+', dmg: '4/6', wr: '살상 5+' }
      ]
    },
    novStakethrower: {
      name: '컨뎀너 스테이크스로어', type: 'ranged', profiles: [
        { name: '컨뎀너 스테이크스로어', atk: 4, hit: '3+', dmg: '3/3', wr: '대-사이커*, 궤멸 2, 결정적 관통 1, 무성' }
      ]
    },
    novNullRod: {
      name: '널 로드', type: 'melee', profiles: [
        { name: '널 로드', atk: 4, hit: '4+', dmg: '3/3', wr: '대-사이커*, 충격' }
      ]
    },
    novAutopistol: {
      name: '오토피스톨', type: 'ranged', profiles: [
        { name: '오토피스톨', atk: 4, hit: '4+', dmg: '2/3', wr: '사거리 8"' }
      ]
    },
    novAutogun: {
      name: '오토건', type: 'ranged', profiles: [
        { name: '오토건', atk: 4, hit: '4+', dmg: '2/3', wr: '-' }
      ]
    },
    novGunButt: {
      name: '개머리판', type: 'melee', profiles: [
        { name: '개머리판', atk: 3, hit: '4+', dmg: '2/3', wr: '-' }
      ]
    },
    novBlade: {
      name: '노비티에이트 블레이드', type: 'melee', profiles: [
        { name: '노비티에이트 블레이드', atk: 4, hit: '4+', dmg: '4/5', wr: '-' }
      ]
    },
    novDialogusStave: {
      name: '다이얼로구스 지팡이', type: 'melee', profiles: [
        { name: '다이얼로구스 지팡이', atk: 4, hit: '4+', dmg: '3/3', wr: '충격' }
      ]
    },
    novDuellingBlades: {
      name: '결투용 쌍검', type: 'melee', profiles: [
        { name: '결투용 쌍검', atk: 4, hit: '3+', dmg: '4/5', wr: '집요, 반격*' }
      ]
    },
    novNeuralWhipsRanged: {
      name: '신경 채찍 (사격)', type: 'ranged', profiles: [
        { name: '신경 채찍 (사격)', atk: 5, hit: '3+', dmg: '2/3', wr: '사거리 3", 살상 5+, 혼미' }
      ]
    },
    novNeuralWhipsMelee: {
      name: '신경 채찍 (근접)', type: 'melee', profiles: [
        { name: '신경 채찍 (근접)', atk: 5, hit: '3+', dmg: '2/3', wr: '살상 5+, 충격' }
      ]
    },
    novSurgicalSaw: {
      name: '외과용 톱', type: 'melee', profiles: [
        { name: '외과용 톱', atk: 4, hit: '4+', dmg: '2/3', wr: '살상 5+, 파쇄' }
      ]
    },
    novEviscerator: {
      name: '페니텐트 에비서레이터', type: 'melee', profiles: [
        { name: '페니텐트 에비서레이터', atk: 4, hit: '4+', dmg: '5/6', wr: '무자비, 광신적 분노*' }
      ]
    },
    novMaceRighteous: {
      name: '정의의 메이스', type: 'melee', profiles: [
        { name: '정의의 메이스', atk: 4, hit: '4+', dmg: '5/5', wr: '무자비, 중상' }
      ]
    },
    novMinistorumFlamer: {
      name: '미니스토룸 플레이머', type: 'ranged', profiles: [
        { name: '미니스토룸 플레이머', atk: 4, hit: '2+', dmg: '4/4', wr: '사거리 8", 포화, 격류 2"' }
      ]
    },

    // --- 포보스 스트라이크 팀 (Phobos Strike Team · 2026.10 에라타) ---
    phoMarksmanCarbine: {
      name: '마크스맨 볼트 카빈', type: 'ranged', profiles: [
        { name: '마크스맨 볼트 카빈', atk: 4, hit: '3+', dmg: '3/4', wr: '살상 5+' }
      ]
    },
    phoOcculusCarbine: {
      name: '오큘러스 볼트 카빈', type: 'ranged', profiles: [
        { name: '오큘러스 볼트 카빈', atk: 4, hit: '3+', dmg: '3/4', wr: '포화' }
      ]
    },
    phoStalkerCarbine: {
      name: '스토커 마크스맨 볼트 카빈', type: 'ranged', profiles: [
        { name: '스토커 마크스맨 볼트 카빈', atk: 4, hit: '2+', dmg: '3/4', wr: '살상 5+, 관통 1' }
      ]
    },
    phoCustomCarbine: {
      name: '커스텀 볼트 카빈', type: 'ranged', profiles: [
        { name: '커스텀 볼트 카빈', atk: 4, hit: '3+', dmg: '3/4', wr: '커스텀*' }
      ]
    },
    phoBoltCarbine: {
      name: '볼트 카빈', type: 'ranged', profiles: [
        { name: '볼트 카빈', atk: 4, hit: '3+', dmg: '3/4', wr: '정확 1' }
      ]
    },
    phoSpecialBoltPistol: {
      name: '특수 볼트 피스톨', type: 'ranged', profiles: [
        { name: '특수 볼트 피스톨', atk: 4, hit: '3+', dmg: '3/4', wr: '사거리 8", 관통 1' }
      ]
    },
    phoRemoteDetonator: {
      name: '원격 기폭 폭약', type: 'ranged', profiles: [
        { name: '원격 기폭 폭약', atk: 4, hit: '2+', dmg: '5/6', wr: '중화기 (질주 한정), 한도 1, 관통 1, 무성, 원격 기폭*' }
      ]
    },
    phoCombatKnife: {
      name: '컴뱃 나이프', type: 'melee', profiles: [
        { name: '컴뱃 나이프', atk: 5, hit: '3+', dmg: '4/5', wr: '-' }
      ]
    },
    phoFists: {
      name: '피스트', type: 'melee', profiles: [
        { name: '피스트', atk: 4, hit: '3+', dmg: '3/4', wr: '-' }
      ]
    }
  };

  // ==========================================================================
  // 3. 팩션 엠블럼 SVG (36x36 · currentColor)
  // ==========================================================================
  const ICONS_IMP1 = {
    // 임페리얼 네이비 브리처: 제국 해군 닻 + 돌파 방패 + 원형 해치
    imperial_navy_breachers: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="18" cy="18" r="13.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>
      <path d="M18 7V26M13 12H23" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <circle cx="18" cy="8.5" r="2" stroke="currentColor" stroke-width="1.5"/>
      <path d="M10.5 21.5C11.5 26 14.5 28 18 28C21.5 28 24.5 26 25.5 21.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M9 22.5L11.5 20L12.5 23M27 22.5L24.5 20L23.5 23" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    // 노비티에이트: 아뎁타 소로리타스 플뢰르-드-리스 (백합 문장)
    novitiates: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 5C20.8 10 21.8 15 18 21C14.2 15 15.2 10 18 5Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M18 21C14 14 7.5 13.5 7 18.5C6.7 21.5 10.5 22.8 13.5 20.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M18 21C22 14 28.5 13.5 29 18.5C29.3 21.5 25.5 22.8 22.5 20.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M11 22.5H25M18 21V31M14.5 28.5L18 31L21.5 28.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    // 포보스 스트라이크 팀: 전술 해골 + 교차 단검/조준선
    phobos_strike_team: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 9L29 27M29 9L7 27" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-opacity="0.65"/>
      <path d="M18 8.5C13.3 8.5 10.5 11.6 10.5 15.6C10.5 18.3 12 20.3 13.8 21.3V25.5H22.2V21.3C24 20.3 25.5 18.3 25.5 15.6C25.5 11.6 22.7 8.5 18 8.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="15" cy="16" r="1.7" fill="currentColor"/>
      <circle cx="21" cy="16" r="1.7" fill="currentColor"/>
      <path d="M16 25.5V22.5M18 25.5V22.5M20 25.5V22.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`
  };

  // ==========================================================================
  // 4. 팩션 로스터 데이터 (FACTIONS)
  // ==========================================================================
  const FACTIONS_IMP1 = {
    imperial_navy_breachers: {
      id: 'imperial_navy_breachers',
      army: 'imperium',
      name: '임페리얼 네이비 브리처',
      eng: 'Imperial Navy Breachers',
      tag: '임페리얼 네이비',
      color: '#0284c7',
      minSize: 11,
      maxSize: 12,
      leaderMode: 'fixed',
      ruleSummary: '진공 장갑(폭발/격류 방어 재굴림) · 돌파 및 소탕(TP 1회 3" 연계 2명 활성화) · 공격/방어 명령 마커',
      ruleText: '서전트-앳-암즈(필수) + 10슬롯 선택 (거너 최대 2명 · C.A.T.+가이스트스컬 각 0.5슬롯, 둘 다 포함 시 12명)',
      recommended: [
        'inb_sergeant', 'inb_axejack', 'inb_endurant', 'inb_grenadier',
        'inb_gunner_plasma', 'inb_gunner_melta', 'inb_hatchcutter',
        'inb_surveyor', 'inb_cat', 'inb_void_jammer', 'inb_gheistskull', 'inb_armsman'
      ],
      leaders: [
        {
          key: 'inb_sergeant', name: '나비스 서전트-앳-암즈', role: '리더', w: 9, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '돌파 및 소탕', '지휘 돌파(0CP)'], customAlert: '', customCond: '' },
          slots: [
            {
              id: 'kit', label: '무장 세트', selected: 'heirloom_power', options: [
                { id: 'heirloom_power', label: '가보 오토피스톨 & 파워 웨폰', weapons: [W_IMP1.inbHeirloomAutopistol, W_IMP1.inbPowerWeapon] },
                { id: 'heirloom_chain', label: '가보 오토피스톨 & 체인소드', weapons: [W_IMP1.inbHeirloomAutopistol, W_IMP1.inbChainsword] },
                { id: 'bolt_power', label: '볼트 피스톨 & 파워 웨폰', weapons: [W_IMP1.inbBoltPistol, W_IMP1.inbPowerWeapon] },
                { id: 'bolt_chain', label: '볼트 피스톨 & 체인소드', weapons: [W_IMP1.inbBoltPistol, W_IMP1.inbChainsword] },
                { id: 'shotgun', label: '나비스 샷건 & 손도끼', weapons: [W_IMP1.inbNavisShotgun, W_IMP1.inbHatchet] }
              ]
            }
          ],
          fixedWeapons: []
        }
      ],
      pool: [
        {
          key: 'inb_axejack', name: '나비스 액스잭', role: '근접', w: 8, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '고무됨(돌격 TP 5+ 피해-1)'], customAlert: '돌격 수행한 TP: 피해 3+ 타격마다 1D6 5+ 시 피해 -1', customCond: '이번 전환점에 돌격(Charge)을 수행했나요?' },
          slots: [], fixedWeapons: [W_IMP1.inbAutopistol, W_IMP1.inbPowerWeapon]
        },
        {
          key: 'inb_endurant', name: '나비스 엔듀런트', role: '방패병', w: 11, apl: 2, sv: '2+', m: '4"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '돌파 방벽', '방패 막기(2개)', '이탈(후퇴 AP-1)'], customAlert: '돌파 방벽: 교전 중 베이스 접촉 아군 1명 사격 차단 / 방패* 막기 1회로 2개 상쇄', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.inbHeavyShotgun, W_IMP1.inbShieldBash]
        },
        {
          key: 'inb_grenadier', name: '나비스 그레네디어', role: '폭발물', w: 8, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑(재굴림2)', '척탄병(무료 수류탄·명중+1)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.inbNavisShotgun, W_IMP1.inbDemoCharge, W_IMP1.inbGrenadierGrenades, W_IMP1.inbHatchet]
        },
        {
          key: 'inb_gunner_plasma', name: '나비스 거너 (플라즈마)', role: '특수화기', w: 9, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '브리처 거너(최대 2)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.inbPlasmaGun, W_IMP1.inbGunButt]
        },
        {
          key: 'inb_gunner_melta', name: '나비스 거너 (멜타)', role: '특수화기', w: 9, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '브리처 거너(최대 2)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.inbMeltagun, W_IMP1.inbGunButt]
        },
        {
          key: 'inb_gunner_las', name: '나비스 거너 (라스-발리)', role: '특수화기', w: 9, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '브리처 거너(최대 2)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.inbLasVolley, W_IMP1.inbGunButt]
        },
        {
          key: 'inb_hatchcutter', name: '나비스 해치커터', role: '돌파', w: 8, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '용접 봉쇄(1AP)', '돌파 지점(1AP)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.inbAutopistol, W_IMP1.inbChainfist]
        },
        {
          key: 'inb_surveyor', name: '나비스 서베이어', role: '정찰지원', w: 8, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '경로 탐색(APL+1)', '원격 조종(C.A.T.)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.inbNavisShotgun, W_IMP1.inbHatchet]
        },
        {
          key: 'inb_cat', name: '나비스 C.A.T. 유닛', role: '정찰기계', w: 5, apl: 2, sv: '5+', m: '8"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['기계(0.5슬롯)', '소모품', '탐지(저밀도 색적·차폐 무시)'], customAlert: '서베이어 무력화 시 행동 불가 · 은폐+엄폐 시 2" 밖 조준 불가', customCond: '' },
          slots: [], fixedWeapons: []
        },
        {
          key: 'inb_void_jammer', name: '나비스 보이드-재머', role: '전자전', w: 8, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '간섭 펄스(APL-1)', '가이스트스컬 기폭'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.inbGheistskullDet, W_IMP1.inbNavisShotgun, W_IMP1.inbHatchet]
        },
        {
          key: 'inb_gheistskull', name: '나비스 가이스트스컬', role: '자폭기계', w: 5, apl: 2, sv: '5+', m: '8"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['기계(0.5슬롯)', '소모품', '부스트(돌격+4")'], customAlert: '보이드-재머의 원격 기폭 주요 대상 · 은폐+엄폐 시 2" 밖 조준 불가', customCond: '' },
          slots: [], fixedWeapons: []
        },
        {
          key: 'inb_armsman', name: '나비스 암즈맨', role: '보병', w: 8, apl: 2, sv: '4+', m: '6"', duplicate: true,
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['진공 장갑', '집단 활성화(GA2)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.inbNavisShotgun, W_IMP1.inbHatchet]
        }
      ]
    },

    novitiates: {
      id: 'novitiates',
      army: 'imperium',
      name: '노비티에이트',
      eng: 'Novitiates',
      tag: '아뎁타 소로리타스',
      color: '#be123c',
      minSize: 10,
      maxSize: 10,
      leaderMode: 'fixed',
      ruleSummary: '신앙의 기적(매 TP ⌈생존/2⌉ FP 획득 · 인도1/축복2/개입3 FP로 주사위 조작) · 대-사이커 & 화염 정화',
      ruleText: '노비티에이트 슈페리어(필수) + 9명 선택 (퍼가투스 최대 2명, 밀리턴트 중복 가능, 총 10명)',
      recommended: [
        'nov_superior', 'nov_condemnor', 'nov_dialogus', 'nov_duellist',
        'nov_exactor', 'nov_hospitaller', 'nov_penitent', 'nov_preceptor',
        'nov_pronatus', 'nov_purgatus'
      ],
      leaders: [
        {
          key: 'nov_superior', name: '노비티에이트 슈페리어', role: '리더', w: 9, apl: 3, sv: '3+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '고무적 귀감(+1~2 FP)'], customAlert: '', customCond: '' },
          slots: [
            {
              id: 'kit', label: '무장 세트', selected: 'plasma_power', options: [
                { id: 'plasma_power', label: '플라즈마 피스톨 & 파워 웨폰', weapons: [W_IMP1.novPlasmaPistol, W_IMP1.novPowerWeapon] },
                { id: 'relic_pistol_power', label: '렐릭 볼트 피스톨 & 파워 웨폰', weapons: [W_IMP1.novRelicBoltPistol, W_IMP1.novPowerWeapon] },
                { id: 'relic_boltgun', label: '렐릭 볼트건 & 개머리판', weapons: [W_IMP1.novRelicBoltgun, W_IMP1.novSupGunButt] }
              ]
            }
          ],
          fixedWeapons: []
        }
      ],
      pool: [
        {
          key: 'nov_condemnor', name: '노비티에이트 컨뎀너', role: '반사이커', w: 7, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '널 로드(6" 사이킥 봉쇄)'], customAlert: '사이킥 사격 피해 면역 · 6" 내 모든 사이킥 규칙/행동 무효화 (26.10 에라타)', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novStakethrower, W_IMP1.novNullRod]
        },
        {
          key: 'nov_dialogus', name: '노비티에이트 다이얼로구스', role: '통신지원', w: 7, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '격앙된 웅변(APL+1)', '자동 확성기(0AP·재굴림 차단)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novAutopistol, W_IMP1.novDialogusStave]
        },
        {
          key: 'nov_duellist', name: '노비티에이트 듀얼리스트', role: '결투가', w: 7, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '반격*(치명 막기 시 5 피해)'], customAlert: '결정적 성공으로 막기 시 상대에게 치명 피해(5) 즉시 부여', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novAutopistol, W_IMP1.novDuellingBlades]
        },
        {
          key: 'nov_exactor', name: '노비티에이트 이그잭터', role: '강화지원', w: 7, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '광란의 채찍질(APL+1·이동+1"·근접2회)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novNeuralWhipsRanged, W_IMP1.novNeuralWhipsMelee]
        },
        {
          key: 'nov_hospitaller', name: '노비티에이트 호스피탈러', role: '의무병', w: 7, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, isMedic: true, medicUsed: false, tags: ['신앙의 기적', '메딕!', '외과 도구(2D3 회복)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novAutopistol, W_IMP1.novSurgicalSaw]
        },
        {
          key: 'nov_penitent', name: '노비티에이트 페니텐트', role: '근접광신', w: 7, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '광신적 분노*(집요)', '파괴를 통한 사면(무료 연속 근접)'], customAlert: '근접전 후 생존 시 즉시 무료 근접전 1회 추가 (광란의 채찍질 시 최대 4회)', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novAutopistol, W_IMP1.novEviscerator]
        },
        {
          key: 'nov_preceptor', name: '노비티에이트 프리셉터', role: '오라근접', w: 7, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '영광의 성가(3" 중상)', '흔들림 없는 귀감(+1~2 FP)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novMaceRighteous]
        },
        {
          key: 'nov_pronatus', name: '노비티에이트 프로나투스', role: '미션전문', w: 7, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '성유물 탐색자(AP-1)', '신성한 획득(+TP FP)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novAutopistol, W_IMP1.novGunButt]
        },
        {
          key: 'nov_purgatus', name: '노비티에이트 퍼가투스', role: '화염방사', w: 7, apl: 2, sv: '4+', m: '6"', duplicate: true, maxCount: 2,
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '화염의 정화(지옥불 0CP)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novMinistorumFlamer, W_IMP1.novGunButt]
        },
        {
          key: 'nov_reliquarius', name: '노비티에이트 렐리콰리우스', role: '깃발', w: 7, apl: 2, sv: '4+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '아이콘 베어러(점령 APL+1)', '성상 거양(1AP·FP 획득)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.novAutopistol, W_IMP1.novGunButt]
        },
        {
          key: 'nov_militant', name: '노비티에이트 밀리턴트', role: '보병', w: 7, apl: 2, sv: '4+', m: '6"', duplicate: true,
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신앙의 기적', '전투 수녀의 신앙(처치 시 FP 환급)'], customAlert: '', customCond: '' },
          slots: [
            {
              id: 'kit', label: '무장 조합', selected: 'melee', options: [
                { id: 'melee', label: '오토피스톨 & 노비티에이트 블레이드', weapons: [W_IMP1.novAutopistol, W_IMP1.novBlade] },
                { id: 'ranged', label: '오토건 & 개머리판', weapons: [W_IMP1.novAutogun, W_IMP1.novGunButt] }
              ]
            }
          ],
          fixedWeapons: []
        }
      ]
    },

    phobos_strike_team: {
      id: 'phobos_strike_team',
      army: 'imperium',
      name: '포보스 스트라이크 팀',
      eng: 'Phobos Strike Team',
      tag: '아뎁투스 아스타르테스',
      color: '#0ea5e9',
      minSize: 6,
      maxSize: 6,
      leaderMode: 'choice',
      ruleSummary: '아스타르테스(2회 사격/근접 · 명령 무관 대응) · 옴니-스크램블러(적 활성화 지연) · 다중 스펙트럼(인커서 차폐 무시) · 공포(리버)',
      ruleText: '서전트 3종 중 택1 + 5명 선택 (워리어 3종 중복 가능, 스페셜리스트 각 1명, 총 6명)',
      recommended: [
        'pho_inf_sgt', 'pho_inf_comms', 'pho_inf_helix',
        'pho_inf_voxbreaker', 'pho_inc_marksman', 'pho_rei_warrior'
      ],
      leaders: [
        {
          key: 'pho_inf_sgt', name: '인필트레이터 서전트', role: '리더', w: 13, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '옴니-스크램블러(인필트레이터)', '전술적 우위(주도권 재굴림/0CP)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoMarksmanCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_inc_sgt', name: '인커서 서전트', role: '리더', w: 13, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '다중 스펙트럼 배열(인커서)', '전술적 우위(주도권 재굴림/0CP)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoOcculusCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_rei_sgt', name: '리버 서전트', role: '리더', w: 13, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '공포(리버 3")', '중력 낙하산 & 그래플', '전술적 우위(주도권 재굴림/0CP)'], customAlert: '', customCond: '' },
          slots: [
            {
              id: 'kit', label: '무장 조합', selected: 'knife', options: [
                { id: 'knife', label: '특수 볼트 피스톨 & 컴뱃 나이프', weapons: [W_IMP1.phoSpecialBoltPistol, W_IMP1.phoCombatKnife] },
                { id: 'carbine', label: '볼트 카빈 & 피스트', weapons: [W_IMP1.phoBoltCarbine, W_IMP1.phoFists] }
              ]
            }
          ],
          fixedWeapons: []
        }
      ],
      pool: [
        {
          key: 'pho_inf_comms', name: '인필트레이터 컴스맨', role: '통신', w: 12, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '옴니-스크램블러(인필트레이터)', '전략 감시(4+ +1CP)', '통신 배열(전략 교체 0CP)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoMarksmanCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_inf_helix', name: '인필트레이터 헬릭스 어뎁트', role: '의무병', w: 12, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, isMedic: true, medicUsed: false, tags: ['아스타르테스(포보스)', '옴니-스크램블러(인필트레이터)', '메딕!(D3 생존)', '헬릭스 건틀릿(D3+3 회복)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoMarksmanCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_inf_saboteur', name: '인필트레이터 사보퇴르', role: '폭파', w: 12, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '옴니-스크램블러(인필트레이터)', '폭약 매설(무료 질주)'], customAlert: '폭약 마커 2" 원격 기폭 (근접전 구역에서는 살상 5+ 부여 · 26.10 에라타)', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoMarksmanCarbine, W_IMP1.phoRemoteDetonator, W_IMP1.phoFists]
        },
        {
          key: 'pho_inf_veteran', name: '인필트레이터 베테랑', role: '베테랑', w: 12, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '옴니-스크램블러(인필트레이터)', '커스텀 카빈(2규칙 선택)'], customAlert: '배너에서 커스텀 볼트 카빈 규칙 2종 선택 시 교전 자동 적용', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoCustomCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_inf_voxbreaker', name: '인필트레이터 복스브레이커', role: '전자전', w: 12, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '옴니-스크램블러(인필트레이터)', '복스브레이크(6" 재굴림 차단)', '오스펙스 스캔(8")'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoMarksmanCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_inf_warrior', name: '인필트레이터 워리어', role: '보병', w: 12, apl: 3, sv: '3+', m: '7"', duplicate: true,
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '옴니-스크램블러(인필트레이터)', '선봉대(미션 AP-1)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoMarksmanCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_inc_marksman', name: '인커서 마크스맨', role: '저격경계', w: 12, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '다중 스펙트럼 배열(인커서)', '표적 추적(은폐 전구역 엄호)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoStalkerCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_inc_minelayer', name: '인커서 마인레이어', role: '지뢰', w: 12, apl: 3, sv: '3+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '다중 스펙트럼 배열(인커서)', '헤이와이어 지뢰(2D3+3·APL-1)'], customAlert: '접근 시 2D3+3 피해 + APL -1 + 즉시 행동 중단 (본인 면역)', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoOcculusCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_inc_warrior', name: '인커서 워리어', role: '보병', w: 12, apl: 3, sv: '3+', m: '7"', duplicate: true,
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '다중 스펙트럼 배열(인커서)', '선봉대(미션 AP-1)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_IMP1.phoOcculusCarbine, W_IMP1.phoFists]
        },
        {
          key: 'pho_rei_warrior', name: '리버 워리어', role: '돌격', w: 12, apl: 3, sv: '3+', m: '7"', duplicate: true,
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['아스타르테스(포보스)', '공포(리버 3")', '중력 낙하산 & 그래플', '선봉대(미션 AP-1)'], customAlert: '', customCond: '' },
          slots: [
            {
              id: 'kit', label: '무장 조합', selected: 'knife', options: [
                { id: 'knife', label: '특수 볼트 피스톨 & 컴뱃 나이프', weapons: [W_IMP1.phoSpecialBoltPistol, W_IMP1.phoCombatKnife] },
                { id: 'carbine', label: '볼트 카빈 & 피스트', weapons: [W_IMP1.phoBoltCarbine, W_IMP1.phoFists] }
              ]
            }
          ],
          fixedWeapons: []
        }
      ]
    }
  };

  // ==========================================================================
  // 5. 특성 사전 (TRAIT_GLOSSARY) & 옵션 요약 & 신규 * 무기 규칙 패턴
  // ==========================================================================
  const TRAITS_IMP1 = {
    // 임페리얼 네이비 브리처
    '진공 장갑': '임페리얼 네이비 브리처 팩션 규칙: 폭발(Blast) 또는 격류(Torrent, 소사 프로필 제외) 무기에 사격 피격 시 방어 주사위 1개를 무료 재굴림합니다(그레네디어는 2개). 주요 대상이 아니면 x" 궤멸 x 스플래시 피해에 면역입니다.',
    '진공 장갑(재굴림2)': '그레네디어 강화 진공 장갑: 폭발 또는 격류(소사 제외) 사격 피격 시 방어 주사위를 최대 2개까지 무료 재굴림하며, 비주요 대상 궤멸 스플래시 피해에 면역입니다.',
    '돌파 및 소탕': '임페리얼 네이비 브리처 팩션 규칙(TP당 1회): 준비 상태인 아군 활성화 시 시야·3" 이내의 다른 준비 상태 아군 1명을 지정하여, 첫 요원 운용 직후 상대 차례 전에 즉시 연속 활성화합니다.',
    '지휘 돌파(0CP)': '서전트-앳-암즈 생존 시 [공격 명령] 또는 [방어 명령] 전략 플로이 비용이 0 CP가 됩니다. 또한 매 활성화 중 1회, 전장의 명령 마커를 재배치하거나 반대 명령으로 0 CP 전환할 수 있습니다.',
    '고무됨(돌격 TP 5+ 피해-1)': '액스잭 고유 능력: 이번 전환점에 돌격(Charge)을 수행했다면, 피해 3 이상의 공격 주사위를 받을 때마다 1D6을 굴려 5+면 피해를 1 경감합니다.',
    '돌파 방벽': '엔듀런트 고유 능력: 엔듀런트가 교전 명령이고 사선을 가로막으며 아군 1명 이하와 베이스가 맞닿아 있을 때, 상대는 베이스가 맞닿은 그 아군을 사격 대상으로 지정할 수 없습니다.',
    '이탈(후퇴 AP-1)': '엔듀런트 고유 능력: 후퇴(Fall Back) 행동 수행 시 필요한 AP가 1 감소합니다(1 AP로 후퇴).',
    '척탄병(무료 수류탄·명중+1)': '그레네디어 고유 능력: 프래그·크랙·섬광 수류탄을 장비 한도 차감 없이 사용하며, 프래그·크랙 수류탄의 명중 수치가 +1 향상(3+)됩니다.',
    '브리처 거너(최대 2)': '임페리얼 네이비 브리처 킬팀은 서로 다른 특수화기 거너(플라즈마·멜타·라스-발리)를 최대 2명까지만 편성할 수 있습니다.',
    '용접 봉쇄(1AP)': '해치커터 고유 행동(1AP): 장악 범위 내 닫힌 해치에 용접 마커를 배치해 다른 요원(본인 제외)의 개방 비용을 +1 AP 증가시킵니다.',
    '돌파 지점(1AP)': '해치커터 고유 행동(1AP): 장악 범위 내 지형에 돌파 마커를 배치합니다. 마커 1" 내 두께 1" 이하 벽은 통과 가능(Accessible) 지형으로 취급됩니다.',
    '경로 탐색(APL+1)': '서베이어 지원 행동(1AP): 서베이어 또는 C.A.T. 유닛 시야·6" 이내 다른 아군(기계 제외) 1명에게 다음 활성화 끝까지 +1 APL을 부여합니다.',
    '원격 조종(C.A.T.)': '서베이어 고유 행동(1AP): 아군 C.A.T. 유닛이 즉시 무료 행동 1회(이동은 최대 3" 제한)를 수행합니다.',
    '기계(0.5슬롯)': 'C.A.T. 유닛(서베이어 필수) 및 가이스트스컬(보이드-재머 필수)은 각 0.5슬롯 취급(둘 다 포함 시 12명 편성). 적 장악 범위 내 행동/반격/지원 불가, 점령 시 APL -1, 은폐+엄폐 시 2" 밖 조준 불가.',
    '탐지(저밀도 색적·차폐 무시)': 'C.A.T. 유닛 고유 행동(1AP): 시야 내 적 1명을 탐지합니다. TP 종료까지 아군 브리처가 해당 적 사격 시 저밀도 색적(Seek Light)을 얻고 대상은 차폐될 수 없습니다.',
    '간섭 펄스(APL-1)': '보이드-재머 고유 행동(1AP): 가이스트스컬 시야·8" 이내 적 1명에게 1D6(유효 대상이면 +1) 3+ 시 다음 활성화 끝까지 APL -1을 부여합니다.',
    '가이스트스컬 기폭': '보이드-재머의 가이스트스컬 기폭장치는 항상 전장의 아군 가이스트스컬을 주요 대상으로 사격하며(엄폐·차폐 불가), 26.11 에라타로 살상 4+가 적용됩니다.',
    '부스트(돌격+4")': '가이스트스컬 고유 행동(1AP · 전투당 1회 · TP1 불가): 이번 활성화의 다음 돌격(Charge) 추가 거리가 +2" 대신 +4"가 됩니다.',
    '집단 활성화(GA2)': '암즈맨 고유 능력: 운용 종료 시 다른 준비 상태 암즈맨 1명을 즉시 연속 활성화합니다(최대 2명 연속 · 돌파 및 소탕 사용 시 미적용).',

    // 노비티에이트
    '신앙의 기적': '노비티에이트 핵심 팩션 규칙: 매 전략 단계 준비 시 ⌈생존 아군 수 ÷ 2⌉ 신앙 포인트(FP) 획득. 사격/근접/반격/사격 방어 주사위 굴림 단계에서 시퀀스당 1회 발동: [인도 1FP] 1개 재굴림 · [축복 2FP] 일반→치명 승격 · [개입 3FP] 실패→일반 승격.',
    '고무적 귀감(+1~2 FP)': '슈페리어 고유 능력: 적 무력화 시 1 FP(적 최대 체력 12+면 2 FP) 획득. (영광스러운 순교 플로이 사용 시 미적용)',
    '널 로드(6" 사이킥 봉쇄)': '컨뎀너 고유 능력(26.10 에라타): 사이킥 원거리 피해 및 사이킥 행동에 완전 면역. 6" 이내 모든 요원은 사이킥 행동·규칙·원거리 무기 사용 및 수혜가 전면 차단되며, 사이킥 근접 무기는 규칙 상실·최대 피해 3/4로 제한됩니다.',
    '격앙된 웅변(APL+1)': '다이얼로구스 지원 행동(1AP): 본인 또는 자동 확성기 마커 6" 이내 시야 확보 아군 1명에게 다음 활성화 끝까지 +1 APL(합산 최대 3).',
    '자동 확성기(0AP·재굴림 차단)': '다이얼로구스 고유 행동(0AP): 수평 8" 내 마커 배치/이동. 마커 3" 이내 적은 사격·근접·반격 시 공격 주사위를 재굴림할 수 없습니다.',
    '반격*(치명 막기 시 5 피해)': '듀얼리스트 결투용 쌍검 고유 규칙: 근접전에서 결정적 성공으로 막기를 수행할 때마다 상대에게 무기의 치명 피해(5)를 즉시 입힙니다.',
    '광란의 채찍질(APL+1·이동+1"·근접2회)': '이그잭터 고유 행동(1AP · 26.10 에라타): 3" 내 다른 아군(슈페리어 제외) 1명에게 다음 활성화 끝까지 APL +1, 이동 +1", 근접전(Fight) 2회 수행 허용을 부여합니다.',
    '외과 도구(2D3 회복)': '호스피탈러 고유 행동(1AP): 장악 범위 내 아군(이번 TP 메딕! 대상 제외)의 체력을 2D3 회복합니다.',
    '광신적 분노*(집요)': '페니텐트 에비서레이터 고유 규칙: 이 무기로 근접 공격(Fight)을 수행할 때 집요(Ceaseless) 무기 규칙을 얻습니다.',
    '파괴를 통한 사면(무료 연속 근접)': '페니텐트 고유 능력: 근접전 수행 후 무력화되지 않으면 즉시 무료 근접전 1회를 연속 수행합니다(최대 2회 연속 · 광란의 채찍질 적용 시 최대 4회).',
    '영광의 성가(3" 중상)': '프리셉터 지원 오라: 3" 이내 아군 노비티에이트의 모든 무기에 중상(Severe) 무기 규칙을 부여합니다.',
    '흔들림 없는 귀감(+1~2 FP)': '프리셉터 고유 능력: 장악 범위 내 준비(Ready) 상태 적을 무력화하면 1 FP(적 최대 체력 12+면 2 FP)를 획득합니다.',
    '성유물 탐색자(AP-1)': '프로나투스 고유 능력: 매 활성화 1회, 마커 집기·배치 또는 미션 행동 비용을 1 AP 절감합니다.',
    '신성한 획득(+TP FP)': '프로나투스 고유 능력(TP당 1회): 목표물/미션 마커 통제가 필요한 미션 행동 수행 시 현재 전환점(TP) 수치만큼 FP를 획득합니다.',
    '화염의 정화(지옥불 0CP)': '퍼가투스 고유 능력(TP당 1회): 본인을 지정해 [타오르는 지옥불] 총력전 플로이를 0 CP로 사용할 수 있습니다.',
    '성상 거양(1AP·FP 획득)': '렐리콰리우스 고유 행동(1AP · TP당 1회): 1 FP 획득. 목표물 마커를 점령 중이면 현재 전환점(TP) 수치만큼 FP를 추가 획득합니다.',
    '전투 수녀의 신앙(처치 시 FP 환급)': '밀리턴트 고유 능력: 사격/근접/반격 중 신앙의 기적을 사용해 적을 무력화하면 소비한 FP를 전액 환급받습니다(성상으로 2회 사용 시 1회분 환급).',

    // 포보스 스트라이크 팀
    '아스타르테스(포보스)': '포보스 스트라이크 팀 핵심 규칙: 활성화당 2회 사격(최소 1회 볼트 무기) 또는 2회 근접전 가능. 또한 명령(교전/은폐)에 관계없이 모든 포보스 요원이 대응(Counteract)을 수행할 수 있습니다.',
    '옴니-스크램블러(인필트레이터)': '포보스 전략 포석(26.10 에라타): 인필트레이터 시야 내 또는 복스브레이커 6" 내 적 1명 지정. 상대가 생존 인필트레이터 수만큼 적 활성화를 완료하거나 마지막 남은 적이 될 때까지 해당 적은 활성화·행동 불가.',
    '다중 스펙트럼 배열(인커서)': '포보스 팩션 규칙: 아군 인커서(INCURSOR) 요원이 사격할 때 적 요원은 차폐(Obscured) 상태가 될 수 없습니다.',
    '공포(리버 3")': '포보스 팩션 규칙: 아군 리버(REIVER) 3" 이내 적은 마커 집기/미션 행동에 +1 AP를 추가 소모하며, 해당 적이 포함된 마커 점령 시 적 APL 총합을 -1로 계산합니다(누적).',
    '전술적 우위(주도권 재굴림/0CP)': '포보스 서전트 3종 공통(각 전투당 1회): ① 주도권 굴림 재굴림 ② 본인 지정 총력전 플로이(지휘 재굴림 포함) 또는 본인 준비·비교전 시 [인내의 매복] 0 CP 사용.',
    '전략 감시(4+ +1CP)': '인필트레이터 컴스맨 고유 능력: 매 전략 단계 준비 시 전장 생존·적 장악 범위 밖이면 1D6 4+로 +1 CP 추가 획득.',
    '통신 배열(전략 교체 0CP)': '인필트레이터 컴스맨 고유 능력(TP당 1회): 아군 활성화/대응 중 행동 전후에 이번 TP에 사용한 전략 플로이 1종을 다른 전략 플로이로 0 CP 교체합니다.',
    '메딕!(D3 생존)': '헬릭스 어뎁트 의무병 규칙(TP당 1회 · 26.10 에라타): 시야·3" 내 비교전 아군이 무력화될 때 1W 대신 D3 W로 생존시키며 해당 행동 끝까지 무력화 불가(이후 1" 내 무료 질주 · 양측 APL -1).',
    '헬릭스 건틀릿(D3+3 회복)': '헬릭스 어뎁트 고유 행동(1AP): 장악 범위 내 아군(이번 TP 메딕! 대상 제외)의 체력을 D3+3 회복합니다.',
    '폭약 매설(무료 질주)': '사보퇴르 고유 능력: 폭약 마커를 운반·회수 가능하며, 폭약 마커 배치(Place Marker) 직후 즉시 무료 질주(Dash)를 수행합니다.',
    '커스텀 카빈(2규칙 선택)': '인필트레이터 베테랑 고유 규칙: 전투 시작 시 [균형, 살상 5+, 결정적 관통 1, 파쇄, 포화] 중 최대 2종을 선택해 전투 내내 커스텀 볼트 카빈에 영구 부여합니다.',
    '복스브레이크(6" 재굴림 차단)': '복스브레이커 고유 능력: 6" 이내 적 요원은 공격 주사위와 방어 주사위를 모두 재굴림할 수 없습니다.',
    '오스펙스 스캔(8")': '복스브레이커 고유 행동(1AP): 다음 활성화 시작까지 8" 이내 적 사격 시 차폐 불가; 사격 아군이 인커서면 저밀도 색적(Seek Light)까지 부여합니다.',
    '선봉대(미션 AP-1)': '워리어 3종 공통(팀 TP당 1회): 선봉대 보유 아군 1명이 마커 집기 또는 미션 행동을 1 AP 절감해 수행합니다.',
    '표적 추적(은폐 전구역 엄호)': '인커서 마크스맨 고유 능력: 킬존 종류와 무관하게 엄호(Guard) 행동을 수행할 수 있으며, 은폐 명령 상태에서도 엄호 가능(인터럽트 사격/근접 시 교전으로 전환).',
    '헤이와이어 지뢰(2D3+3·APL-1)': '인커서 마인레이어 고유 지뢰: 다른 요원(본인 제외)의 장악 범위(1")에 닿는 즉시 제거되며 2D3+3 피해 + 다음 활성화 끝까지 APL -1 + 진행 중이던 행동을 즉시 중단시킵니다.',
    '중력 낙하산 & 그래플': '리버 서전트/워리어 고유 기동(26.10 에라타): 위로 등반(Climb up)할 때 수직 거리를 항상 2"로 취급하며, 낙하(Drop) 시 수직 거리를 완전히 무시합니다.'
  };

  const OPTION_SUMMARIES_IMP1 = {
    '공격 명령': '마커 3" 내 아군 사격·근접·반격 무기 집요(Ceaseless)',
    '방어 명령': '마커 3" 내 아군 사격 방어 시 선택한 눈 1종 전부 재굴림',
    '인도 (1FP)': '공격/방어 주사위 1개 재굴림',
    '축복 (2FP)': '일반 성공 1개 → 결정적 성공 승격',
    '개입 (3FP)': '실패 주사위 1개 → 일반 성공 승격'
  };

  const WEAPON_RULE_PATTERNS_IMP1 = [
    { re: /^(?:반격|riposte)\*?/i, fn: () => ({ title: '반격*', desc: '노비티에이트 듀얼리스트 전용: 근접전에서 결정적 성공으로 막기를 수행할 때마다 상대에게 무기의 치명 피해(5)를 즉시 입힙니다.' }) },
    { re: /^(?:광신적\s*분노|zealous\s+rage)\*?/i, fn: () => ({ title: '광신적 분노*', desc: '노비티에이트 페니텐트 전용: 이 무기로 근접 공격(Fight)을 수행할 때 집요(Ceaseless) 무기 규칙을 얻습니다.' }) },
    { re: /^(?:커스텀|custom)\*?/i, fn: () => ({ title: '커스텀*', desc: '인필트레이터 베테랑 전용: 전투 시작 시 [균형, 살상 5+, 결정적 관통 1, 파쇄, 포화] 중 최대 2종을 선택해 영구 적용합니다.' }) }
  ];

  // ==========================================================================
  // 6. 교전 인터랙티브 능력 (FACTION_COMBAT_ABILITIES)
  // ==========================================================================
  const COMBAT_ABILITIES_IMP1 = [
    // --- 임페리얼 네이비 브리처 ---
    {
      id: 'inb_axejack_emboldened', factionId: 'imperial_navy_breachers', phase: 'damage', mode: 'any',
      name: '액스잭: 고무됨 (돌격 TP 5+ 피해-1)',
      effect: '이번 전환점에 돌격을 수행했다면 3 이상의 피해마다 1D6 5+로 피해를 1 경감합니다.',
      restriction: '나비스 액스잭 본인 · 돌격 수행한 TP · 피해 3 이상 시',
      confirmQuestion: '액스잭이 이번 전환점에 돌격(Charge)을 수행했습니까? 1D6(5+) 피해 경감을 굴리시겠습니까?',
      maxPerTp: null,
      match: (ctx) => ctx.op && ctx.op.name.includes('액스잭') && ctx.dmg >= 3,
      apply: (ctx) => {
        const r = typeof rollD6 === 'function' ? rollD6() : (Math.floor(Math.random() * 6) + 1);
        if (r >= 5) ctx.reduceDmg(1, `액스잭 고무됨 1D6=${r} (5+ 성공)! 피해 -1 경감`);
        else if (typeof toast === 'function') toast(`액스잭 고무됨 1D6=${r} (5+ 실패)`);
      }
    },
    {
      id: 'inb_brace_dr', factionId: 'imperial_navy_breachers', phase: 'damage', mode: 'any',
      name: '반격 대비 (Brace): 3+ 피해 -1 경감',
      effect: '[반격 대비] 전략 플로이 활성 시, 아군 진영 내 또는 이번 TP 미이동 상태라면 3 이상 피해를 주는 공격 주사위마다 피해를 1 경감합니다.',
      restriction: '전략 플로이 [반격 대비(inb_s4)] 활성 & 아군 진영/미이동 조건 · 피해 3 이상 시',
      confirmQuestion: '아군 진영 내부이거나 이번 TP에 돌격/후퇴/재배치를 하지 않았습니까? 반격 대비 피해 -1을 적용할까요?',
      maxPerTp: null,
      match: (ctx) => ctx.dmg >= 3 && ctx.team && Array.isArray(ctx.team.activeStratPloys) && ctx.team.activeStratPloys.includes('inb_s4'),
      apply: (ctx) => {
        const hits3Plus = ctx.dmgInfo
          ? (((ctx.dmgInfo.normDmgVal >= 3 ? ctx.dmgInfo.normalHits : 0) + (ctx.dmgInfo.critDmgVal >= 3 ? ctx.dmgInfo.critHits : 0)) || 1)
          : 1;
        const red = Math.max(1, hits3Plus);
        ctx.reduceDmg(red, `반격 대비(Brace for Counterattack) 발동! 3+ 피해 주사위 ${red}개 각 -1 (총 -${red} DMG)`);
      }
    },
    {
      id: 'inb_void_armour_reroll', factionId: 'imperial_navy_breachers', phase: 'defense', mode: 'ranged',
      name: '진공 장갑: 폭발/격류 방어 재굴림',
      effect: '폭발(Blast) 또는 격류(Torrent · 소사 제외) 사격 피격 시 방어 주사위 1개(그레네디어는 2개)를 무료 재굴림합니다.',
      restriction: '브리처 전원 · 폭발/격류(소사 제외) 무기 피격 시',
      maxPerTp: null,
      match: (ctx) => {
        if (typeof combat === 'undefined' || !combat || !combat.defRolled) return false;
        const prof = combat.profiles && combat.profiles[combat.selProfIdx];
        const wr = prof && typeof parseWeaponRules === 'function' ? parseWeaponRules(prof.wr) : {};
        const isSweep = prof && /소사|sweep/i.test(String(prof.name || ''));
        return (wr.blast > 0 || (wr.torrent >= 0 && !isSweep)) && (combat.defDice || []).some(d => !d.discarded && !d.rerolled && d.res === 'miss');
      },
      apply: (ctx) => {
        const cnt = (ctx.op && ctx.op.name.includes('그레네디어')) ? 2 : 1;
        if (typeof combat !== 'undefined' && combat) combat.defFreeReroll = (combat.defFreeReroll || 0) + cnt;
        if (typeof toast === 'function') toast(`진공 장갑 발동! 방어 무료 재굴림 +${cnt}개`);
      }
    },

    // --- 노비티에이트 (Acts of Faith + Defenders of the Faith + Auto-Chastisers) ---
    {
      id: 'nov_aof_guidance_atk', factionId: 'novitiates', phase: 'attack', mode: 'any',
      name: '신앙의 기적: 인도 (1 FP · 공격 1개 재굴림)',
      effect: '신앙 포인트 1 FP를 소모해 실패한 공격 주사위 1개를 재굴림합니다.',
      restriction: '노비티에이트 전원 · 보유 FP ≥ 1 · 시퀀스당 1회 (성상 보유 시 2종 가능)',
      maxPerTp: null,
      match: (ctx) => {
        const st = extGetStore(ctx.team);
        return (st.faith || 0) >= 1 && typeof combat !== 'undefined' && combat && (combat.atkDice || []).some(d => !d.auto && !d.discarded && d.res === 'miss');
      },
      apply: (ctx) => {
        const st = extGetStore(ctx.team);
        if ((st.faith || 0) < 1) { if (typeof toastWarn === 'function') toastWarn('신앙 포인트(FP)가 부족합니다.'); return; }
        st.faith -= 1;
        if (typeof combat !== 'undefined' && combat) combat.novFaithSpent = true;
        const idx = combat.atkDice.findIndex(d => !d.auto && !d.discarded && d.res === 'miss');
        if (idx >= 0 && typeof rerollAttackDie === 'function') rerollAttackDie(idx);
        if (typeof saveState === 'function') saveState();
        if (typeof renderTracker === 'function') renderTracker();
        if (typeof toast === 'function') toast(`신앙의 기적 [인도 -1 FP] 발동! 공격 1개 재굴림 (잔여 ${st.faith} FP)`);
      }
    },
    {
      id: 'nov_aof_blessing_atk', factionId: 'novitiates', phase: 'attack', mode: 'any',
      name: '신앙의 기적: 축복 (2 FP · 일반→치명 승격)',
      effect: '신앙 포인트 2 FP를 소모해 일반 성공 1개를 결정적 성공으로 승격합니다.',
      restriction: '노비티에이트 전원 · 보유 FP ≥ 2 · 시퀀스당 1회',
      maxPerTp: null,
      match: (ctx) => {
        const st = extGetStore(ctx.team);
        return (st.faith || 0) >= 2 && typeof combat !== 'undefined' && combat && (combat.atkDice || []).some(d => !d.discarded && d.res === 'hit');
      },
      apply: (ctx) => {
        const st = extGetStore(ctx.team);
        if ((st.faith || 0) < 2) { if (typeof toastWarn === 'function') toastWarn('신앙 포인트(2 FP)가 부족합니다.'); return; }
        const hit = combat.atkDice.find(d => !d.discarded && d.res === 'hit');
        if (!hit) return;
        st.faith -= 2;
        hit.res = 'crit';
        hit.promotedRes = 'crit';
        hit.rerolled = true;
        combat.novFaithSpent = true;
        if (typeof applyActivePloysAndEquipToCombat === 'function') applyActivePloysAndEquipToCombat();
        if (combat.mode === 'ranged' && combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
        if (typeof saveState === 'function') saveState();
        if (typeof renderTracker === 'function') renderTracker();
        if (typeof toast === 'function') toast(`신앙의 기적 [축복 -2 FP] 발동! 일반 → 결정적 성공 승격 (잔여 ${st.faith} FP)`);
      }
    },
    {
      id: 'nov_aof_intervention_atk', factionId: 'novitiates', phase: 'attack', mode: 'any',
      name: '신앙의 기적: 개입 (3 FP · 실패→일반 승격)',
      effect: '신앙 포인트 3 FP를 소모해 실패한 공격 주사위 1개를 일반 성공으로 보전합니다.',
      restriction: '노비티에이트 전원 · 보유 FP ≥ 3 · 시퀀스당 1회',
      maxPerTp: null,
      match: (ctx) => {
        const st = extGetStore(ctx.team);
        return (st.faith || 0) >= 3 && typeof combat !== 'undefined' && combat && (combat.atkDice || []).some(d => !d.auto && !d.discarded && d.res === 'miss');
      },
      apply: (ctx) => {
        const st = extGetStore(ctx.team);
        if ((st.faith || 0) < 3) { if (typeof toastWarn === 'function') toastWarn('신앙 포인트(3 FP)가 부족합니다.'); return; }
        const miss = combat.atkDice.find(d => !d.auto && !d.discarded && d.res === 'miss');
        if (!miss) return;
        st.faith -= 3;
        miss.res = 'hit';
        miss.promotedRes = 'hit';
        miss.rerolled = true;
        combat.novFaithSpent = true;
        if (typeof applyActivePloysAndEquipToCombat === 'function') applyActivePloysAndEquipToCombat();
        if (combat.mode === 'ranged') {
          if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
          if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
        }
        if (typeof saveState === 'function') saveState();
        if (typeof renderTracker === 'function') renderTracker();
        if (typeof toast === 'function') toast(`신앙의 기적 [개입 -3 FP] 발동! 실패 → 일반 성공 승격 (잔여 ${st.faith} FP)`);
      }
    },
    {
      id: 'nov_aof_guidance_def', factionId: 'novitiates', phase: 'defense', mode: 'ranged',
      name: '신앙의 기적: 인도 (1 FP · 방어 1개 재굴림)',
      effect: '신앙 포인트 1 FP를 소모해 사격 방어 주사위 1개를 무료 재굴림합니다.',
      restriction: '노비티에이트 전원 · 사격 방어 · 보유 FP ≥ 1',
      maxPerTp: null,
      match: (ctx) => {
        const st = extGetStore(ctx.team);
        return (st.faith || 0) >= 1 && typeof combat !== 'undefined' && combat && combat.defRolled && (combat.defDice || []).some(d => !d.discarded && d.res === 'miss');
      },
      apply: (ctx) => {
        const st = extGetStore(ctx.team);
        if ((st.faith || 0) < 1) return;
        st.faith -= 1;
        combat.defFreeReroll = (combat.defFreeReroll || 0) + 1;
        if (typeof saveState === 'function') saveState();
        if (typeof renderTracker === 'function') renderTracker();
        if (typeof toast === 'function') toast(`신앙의 기적 [인도 -1 FP] 발동! 방어 무료 재굴림 +1 (잔여 ${st.faith} FP)`);
      }
    },
    {
      id: 'nov_aof_blessing_def', factionId: 'novitiates', phase: 'defense', mode: 'ranged',
      name: '신앙의 기적: 축복 (2 FP · 일반 방호→결정적 방호)',
      effect: '신앙 포인트 2 FP를 소모해 일반 방어 성공 1개를 결정적 방호로 승격합니다.',
      restriction: '노비티에이트 전원 · 사격 방어 · 보유 FP ≥ 2',
      maxPerTp: null,
      match: (ctx) => {
        const st = extGetStore(ctx.team);
        return (st.faith || 0) >= 2 && typeof combat !== 'undefined' && combat && combat.defRolled && (combat.defDice || []).some(d => !d.discarded && d.res === 'hit');
      },
      apply: (ctx) => {
        const st = extGetStore(ctx.team);
        if ((st.faith || 0) < 2) return;
        const d = combat.defDice.find(x => !x.discarded && x.res === 'hit');
        if (!d) return;
        st.faith -= 2;
        d.res = 'crit';
        d.rerolled = true;
        if (typeof calcShootingDamage === 'function') calcShootingDamage();
        if (typeof saveState === 'function') saveState();
        if (typeof renderTracker === 'function') renderTracker();
        if (typeof toast === 'function') toast(`신앙의 기적 [축복 -2 FP] 발동! 일반 방호 → 결정적 방호 승격 (잔여 ${st.faith} FP)`);
      }
    },
    {
      id: 'nov_aof_intervention_def', factionId: 'novitiates', phase: 'defense', mode: 'ranged',
      name: '신앙의 기적: 개입 (3 FP · 방어 실패→일반 방호)',
      effect: '신앙 포인트 3 FP를 소모해 실패한 방어 주사위 1개를 일반 방호로 보전합니다.',
      restriction: '노비티에이트 전원 · 사격 방어 · 보유 FP ≥ 3',
      maxPerTp: null,
      match: (ctx) => {
        const st = extGetStore(ctx.team);
        return (st.faith || 0) >= 3 && typeof combat !== 'undefined' && combat && combat.defRolled && (combat.defDice || []).some(d => !d.discarded && d.res === 'miss');
      },
      apply: (ctx) => {
        const st = extGetStore(ctx.team);
        if ((st.faith || 0) < 3) return;
        const d = combat.defDice.find(x => !x.discarded && x.res === 'miss');
        if (!d) return;
        st.faith -= 3;
        d.res = 'hit';
        d.rerolled = true;
        if (typeof calcShootingDamage === 'function') calcShootingDamage();
        if (typeof saveState === 'function') saveState();
        if (typeof renderTracker === 'function') renderTracker();
        if (typeof toast === 'function') toast(`신앙의 기적 [개입 -3 FP] 발동! 실패 → 일반 방호 승격 (잔여 ${st.faith} FP)`);
      }
    },
    {
      id: 'nov_auto_chastisers', factionId: 'novitiates', phase: 'attack', mode: 'any',
      name: '자동 고행기(nov_e3): 자해 2W → 무료 [축복] 발동',
      effect: '본인에게 2 피해를 입히고(무력화 불가) 신앙 포인트 소모 없이 [축복(일반→치명)]을 무료 발동합니다. (실패→일반 3W 자해도 수동 가능)',
      restriction: '전용 장비 [자동 고행기] 보유 · 본인 체력 3W 이상 · TP당 1회',
      maxPerTp: 1,
      match: (ctx) => ctx.op && ctx.op.currentWounds >= 3 && typeof hasTeamEquip === 'function' && hasTeamEquip(ctx.team, 'nov_e3') && typeof combat !== 'undefined' && combat && (combat.atkDice || []).some(d => !d.discarded && d.res === 'hit'),
      apply: (ctx) => {
        const hit = combat.atkDice.find(d => !d.discarded && d.res === 'hit');
        if (!hit) return;
        ctx.op.currentWounds = Math.max(1, ctx.op.currentWounds - 2);
        hit.res = 'crit';
        hit.promotedRes = 'crit';
        hit.rerolled = true;
        if (typeof markTpUsed === 'function') markTpUsed(ctx.team, 'nov_auto_chastisers');
        if (typeof consumeTeamEquipOne === 'function') consumeTeamEquipOne(ctx.teamKey, 'nov_e3', `${ctx.op.name} 자해 -2W → 무료 축복`);
        if (combat.mode === 'ranged' && combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
        if (typeof saveState === 'function') saveState();
        if (typeof renderTracker === 'function') renderTracker();
        if (typeof toast === 'function') toast(`자동 고행기 발동! ${ctx.op.name} 자해 -2W → 무료 축복(일반→치명)`);
      }
    },
    {
      id: 'nov_defenders_faith', factionId: 'novitiates', phase: 'damage', mode: 'any',
      name: '신앙의 수호자: 성공 1개 피해 반감 (최소 2)',
      effect: '목표물 마커 경합 중일 때, 공격 성공 1개(일반/치명 무관)의 피해를 절반(올림, 최소 2)으로 경감합니다.',
      restriction: '전략 플로이 [신앙의 수호자(nov_s2)] 활성 · 목표물 마커 경합 중',
      confirmQuestion: '이 노비티에이트가 목표물 마커를 경합(Contest) 중입니까? 성공 1개 피해 반감을 적용할까요?',
      maxPerTp: null,
      match: (ctx) => ctx.dmg >= 3 && ctx.team && Array.isArray(ctx.team.activeStratPloys) && ctx.team.activeStratPloys.includes('nov_s2'),
      apply: (ctx) => {
        const oneHit = ctx.dmgInfo
          ? (ctx.dmgInfo.critHits > 0 ? ctx.dmgInfo.critDmgVal : ctx.dmgInfo.normDmgVal)
          : ctx.dmg;
        const halved = Math.max(2, Math.ceil(oneHit / 2));
        const red = Math.max(0, oneHit - halved);
        if (red > 0) ctx.reduceDmg(red, `신앙의 수호자 발동! 성공 1개 피해 ${oneHit} → ${halved} (-${red} DMG)`);
        else if (typeof toast === 'function') toast('신앙의 수호자: 해당 성공 피해가 이미 최소치(2) 이하입니다.');
      }
    },

    // --- 포보스 스트라이크 팀 ---
    {
      id: 'pho_purity_seals', factionId: 'phobos_strike_team', phase: 'attack', mode: 'any',
      name: '순결의 인장(pho_e1): 실패 2개 → 일반 성공 1개',
      effect: '실패한 공격 주사위가 2개 이상일 때 1개를 버리고 다른 1개를 일반 성공으로 보전합니다. (TP당 1회)',
      restriction: '전용 장비 [순결의 인장] 보유 · 실패 주사위 2개 이상 · TP당 1회',
      maxPerTp: 1,
      match: (ctx) => typeof hasTeamEquip === 'function' && hasTeamEquip(ctx.team, 'pho_e1') && typeof combat !== 'undefined' && combat && (combat.atkDice || []).filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss').length >= 2,
      apply: (ctx) => {
        const misses = combat.atkDice.filter(d => !d.auto && !d.discarded && !d.used && d.res === 'miss');
        if (misses.length < 2) return;
        misses[0].discarded = true;
        misses[0].used = true;
        misses[1].res = 'hit';
        misses[1].promotedRes = 'hit';
        misses[1].rerolled = true;
        if (typeof markTpUsed === 'function') markTpUsed(ctx.team, 'pho_purity_seals');
        if (typeof consumeTeamEquipOne === 'function') consumeTeamEquipOne(ctx.teamKey, 'pho_e1', '실패 2개 → 일반 성공 1개 전환');
        if (combat.mode === 'ranged') {
          if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
          if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
        }
        if (typeof toast === 'function') toast('순결의 인장 발동! 실패 1개 버림 · 1개 일반 성공 보전 (TP당 1회)');
      }
    }
  ];

  // ==========================================================================
  // 7. 아키타입 (FACTION_ARCHETYPES)
  // ==========================================================================
  const ARCHETYPES_IMP1 = {
    imperial_navy_breachers: ['security', 'seek_destroy'],
    novitiates: ['recon', 'security'],
    phobos_strike_team: ['infiltration', 'recon']
  };

  // ==========================================================================
  // 8. 팩션 입문 가이드 & 태그 사전 (FACTION_GUIDES / FACTION_TAG_GLOSSARY)
  // ==========================================================================
  const GUIDES_IMP1 = {
    imperial_navy_breachers: {
      tags: ['#선상돌파', '#2인연계활성화', '#방패샷건진형'],
      concept: '좁은 함선 복도와 요새 통로를 방패와 샷건, 폭파 도구로 밀고 들어가는 제국 해군 최정예 승선 돌격대.',
      tactics: '매 전환점 1회 발동하는 [돌파 및 소탕]으로 3" 이내 2명을 연속 활성화하는 콤보가 핵심입니다. [표적 제압(+1 APL)]이나 [전격 돌파(정확1+중상)]를 얹어 적이 대응하기 전에 핵심 거점을 한 번에 쓸어버리세요. [서전트-앳-암즈]의 0 CP [공격/방어 명령] 마커와 [엔듀런트] 돌파 방벽(SV 2+), [C.A.T. 탐지]+[가이스트스컬 자폭] 기계 콤보로 실내전과 밀집 전장을 완벽히 지배할 수 있습니다.',
      strengths: '[진공 장갑]으로 폭발/격류 무기에 강하고, 11~12인 인원수와 [돌파 및 소탕]·[GA2 암즈맨] 연속 활성화 덕분에 근거리 교전과 실내전(해치/벽 돌파)에서 폭발적인 템포를 발휘합니다.',
      caution: '주무장인 나비스 샷건의 유효 사거리가 6"로 짧아 탁 트인 개활지 장거리전에서는 접근 경로 설계와 [슬러그 탄] 활용이 필수적입니다.',
      recommend: '방패병을 앞세워 팀워크와 2인 연계 돌파, 폭파·해치 봉쇄 등 밀리터리 특공대식 근접전(CQB) 전술을 즐기고 싶은 분께 추천합니다.'
    },
    novitiates: {
      tags: ['#신앙포인트조작', '#화염과광신', '#반사이커특화'],
      concept: '황제를 향한 불타는 신앙으로 주사위 운명마저 뒤바꾸는 아뎁타 소로리타스 수련 수녀단.',
      tactics: '매 전환점 준비 단계마다 생존 인원의 절반(올림)만큼 얻는 [신앙 포인트(FP)]를 모아 결정적인 순간 [인도(1 FP) · 축복(2 FP) · 개입(3 FP)]으로 주사위를 직접 확정시키는 것이 핵심입니다. [릴리콰리우스]·[프로나투스]·[슈페리어]로 FP를 끊임없이 수급하고, [이그잭터] 광란의 채찍질 + [페니텐트] 연속 근접(최대 4회)과 [퍼가투스] 화염방사기, [프리셉터] 3" 중상 오라로 상대를 압도하세요.',
      strengths: '주사위 운에 휘둘리지 않고 [신앙의 기적]으로 확정 치명타·방어를 만들어내는 안정감이 최상급이며, [컨뎀너] 널 로드로 사이커 팩션을 완벽히 카운터칩니다.',
      caution: '기본 체력 7W · SV 4+로 개개인의 내구도가 약해 [호스피탈러] 메딕 보호와 [눈부신 광휘]·[신앙의 수호자] 방어 플로이 관리가 중요합니다.',
      recommend: '자원(신앙 포인트)을 모아 핵심 교전에서 주사위를 확정 조작하는 전략적 쾌감과, 광신적 근접·화염 컨셉을 좋아하시는 분께 추천합니다.'
    },
    phobos_strike_team: {
      tags: ['#스텔스마린', '#옴니교란', '#전술유연성'],
      concept: '은밀 침투·전자전 교란·다중 스펙트럼 조준으로 적의 계획을 원천 봉쇄하는 포보스 아머 스페이스 마린 특공대.',
      tactics: '[인필트레이터]의 옴니-스크램블러로 상대 핵심 요원의 활성화를 뒤로 미루고, [인커서]의 차폐 무시 사격과 [리버]의 3" 공포(점령 방해·등반 2")를 조합해 전장을 입체적으로 장악합니다. 모든 포보스 요원은 명령에 관계없이 대응(Counteract)할 수 있으며, [게릴라전(1AP 명령 전환)]으로 쏘고 다시 은폐로 숨거나 [인내의 매복]으로 활성화 타이밍을 조율하는 고차원 심리전이 압권입니다.',
      strengths: 'M 7" 고속 기동 + APL 3 + 2회 사격/근접 + [헬릭스 어뎁트] D3 부활 메딕 + [복스브레이커] 재굴림 차단까지, 6인 정예 중 최상급 유틸리티와 미션 수행력을 갖췄습니다.',
      caution: '일반 마린(14W)보다 체력이 12W로 낮고 고관통 중화기가 부족하므로, 정면 화력 맞교환보다는 [게릴라전]·[연막/유틸리티 수류탄]·[특수 탄약]을 활용한 게릴라전 운영이 필수입니다.',
      recommend: '힘으로 밀어붙이는 마린보다 치밀한 전자전·매복·타이밍 싸움으로 상대를 농락하는 엘리트 특수부대 플레이를 원하는 분께 추천합니다.'
    }
  };

  const TAG_GLOSSARY_IMP1 = {
    '#선상돌파': '해치 용접 봉쇄·벽면 돌파 지점 생성·[진공 장갑] 폭발 저항 등 좁은 실내전과 요새 돌파에 최적화된 제국 해군 브리처 특유의 전투 스타일입니다.',
    '#2인연계활성화': 'TP당 1회 [돌파 및 소탕]으로 3" 이내 2명을 연속 활성화하고, [GA2 암즈맨]과 [표적 제압]을 더해 상대가 반응하기 전에 핵심 표적을 제압합니다.',
    '#방패샷건진형': 'SV 2+ [엔듀런트] 방패병이 전선을 막아주는 동안 샷건·특수화기·폭파병이 6" 안으로 파고들어 근접 화력을 쏟아붓는 진형 전술입니다.',
    '#신앙포인트조작': '매 TP 획득하는 신앙 포인트(FP)를 소모해 [인도(1) · 축복(2) · 개입(3)]으로 공격·방어 주사위 결과를 직접 확정 바꾸는 노비티에이트의 핵심 메커니즘입니다.',
    '#화염과광신': '미니스토룸 플레이머 2정과 [타오르는 지옥불] 지속 화상, [이그잭터]+[페니텐트] 연속 근접 돌격으로 적 진형을 불태우고 찢어버리는 화끈한 공격성입니다.',
    '#반사이커특화': '[컨뎀너] 널 로드 6" 범위 내 모든 사이킥 규칙·행동·사격을 전면 차단하고 대-사이커 무기로 사이커를 즉각 처단하는 소로리타스 특화 카운터입니다.',
    '#스텔스마린': 'M 7" 기동력과 [게릴라전] 명령 전환, [은밀 강습]·[인내의 매복]·은폐 대응(Counteract)을 결합해 그림자처럼 치고 빠지는 정예 스페이스 마린입니다.',
    '#옴니교란': '전략 포석 [옴니-스크램블러]로 적 에이스의 활성화를 늦추고, [복스브레이커] 6" 재굴림 차단과 [헤이와이어 지뢰]로 상대 템포를 완전히 끊어놓습니다.',
    '#전술유연성': '[컴스맨]의 0 CP 전략 플로이 실시간 교체, [베테랑] 커스텀 카빈, [인커서] 차폐 무시, [리버] 공포 등 상대에 맞춰 전술을 자유롭게 변주할 수 있습니다.'
  };

  // ==========================================================================
  // 9. 요원별 역할 및 운용 가이드 (OPERATIVE_ROLE_GUIDES)
  // ==========================================================================
  const ROLE_GUIDES_IMP1 = {
    // 임페리얼 네이비 브리처 (13종)
    inb_sergeant: {
      roleLabel: '0CP 명령 지휘 · 근접/사격 리더',
      summary: '[공격 명령]과 [방어 명령] 전략 플로이를 0 CP로 발동하고, 활성화 중 마커 이동 또는 명령 전환까지 수행하는 브리처 지휘관입니다.',
      tips: '생존해 있는 것만으로 매 턴 1 CP를 아껴줍니다. 초중반엔 안전하게 명령 마커를 아군 주력 화력 위치로 옮겨주다가, 가보 오토피스톨+파워 웨폰으로 결정타를 넣으세요.'
    },
    inb_axejack: {
      roleLabel: '돌격 특화 · 근접 브루저',
      summary: '파워 웨폰(살상 5+)의 날카로운 근접 화력과 돌격 턴 5+ 피해 경감(고무됨)으로 거점 근접전을 뚫어내는 돌격병입니다.',
      tips: '[돌파 및 소탕]으로 엔듀런트나 서베이어(+1 APL)와 함께 묶어 돌격시키면 8W 체력 이상의 끈질긴 맷집으로 적 핵심 딜러를 끊어낼 수 있습니다.'
    },
    inb_endurant: {
      roleLabel: 'SV 2+ 방패벽 · 최전선 탱커',
      summary: 'SV 2+ · W 11 스탯과 방패*(막기 1회로 2개 상쇄), 베이스 접촉 아군을 사격으로부터 지키는 [돌파 방벽]을 갖춘 브리처의 철벽입니다.',
      tips: '이동력이 4"로 느리지만 [이탈]로 1 AP 후퇴가 가능합니다. 특수화기 거너나 해치커터 바로 앞에 밀착해 총탄을 대신 막아주며 중앙 통로를 잠그세요.'
    },
    inb_grenadier: {
      roleLabel: '폭파 폭약 · 무료 수류탄 척탄병',
      summary: '폭발 2"·관통 1·포화 4/6 피해의 폭파 폭약과 한도 미차감·명중+1 프래그/크랙 수류탄, 강화 진공 장갑(재굴림 2)을 지닌 핵심 폭발 딜러입니다.',
      tips: '서베이어의 +1 APL과 [돌파 및 소탕]으로 튀어나와 적 밀집 지점에 폭파 폭약을 던지면 단 한 발로 게임의 흐름을 바꿀 수 있습니다.'
    },
    inb_gunner_plasma: {
      roleLabel: '주력 대장갑 특수화기 (거너 최대 2)',
      summary: '관통 1과 과충전 살상 5+로 엘리트와 중장갑 표적을 확실히 녹이는 브리처의 원거리 주포입니다.',
      tips: '[공격 명령(집요)] 마커 3" 안에서 과충전을 쏘면 과열 위험을 줄이면서 안정적으로 치명타를 뽑아낼 수 있습니다.'
    },
    inb_gunner_melta: {
      roleLabel: '근거리 초고관통 킬러 (거너 최대 2)',
      summary: '사거리 6"·관통 2·궤멸 4의 압도적인 대장갑 화력으로 적 리더와 탱커를 일격에 증발시키는 암살 화기병입니다.',
      tips: '엔듀런트 돌파 방벽 뒤에서 안전하게 접근한 뒤, [돌파 및 소탕]으로 튀어나와 6" 내 적 엘리트에게 결정타를 꽂으세요.'
    },
    inb_gunner_las: {
      roleLabel: '고연사 파쇄 중화기 (거너 최대 2)',
      summary: '5공격 4/5 피해에 파쇄(Rending)를 갖춘 나비스 라스-발리로 집중 사격과 격류 1" 소사를 모두 소화하는 중거리 화력병입니다.',
      tips: '중화기(질주 한정)이므로 [서베이어] +1 APL이나 좋은 사선에 미리 자리 잡아 두고 [공격 명령]과 함께 쏘면 호드·엘리트 모두에게 강력합니다.'
    },
    inb_hatchcutter: {
      roleLabel: '체인피스트 · 벽면 돌파/해치 봉쇄',
      summary: '해치 용접 봉쇄와 두께 1" 이하 벽을 통과 지형으로 만드는 [돌파 지점], 무자비·파쇄 체인피스트를 갖춘 공병 스페셜리스트입니다.',
      tips: '실내전에서는 적 진입로 해치를 용접해 상대 템포를 망치고, 개방 지형에서는 벽 뒤에 [돌파 지점]을 뚫어 샷건과 액스잭의 기습 경로를 열어주세요.'
    },
    inb_surveyor: {
      roleLabel: 'APL+1 지원 · C.A.T. 원격 조종',
      summary: '본인 또는 C.A.T. 유닛 6" 내 아군에게 +1 APL을 주고 C.A.T.를 원격 조종하는 브리처의 전술 두뇌입니다.',
      tips: '서베이어가 죽으면 C.A.T. 유닛이 행동을 못 하게 되므로 반드시 엄폐 뒤 2선에서 생존하며 그레네디어·거너·엔듀런트에게 +1 APL을 공급하세요.'
    },
    inb_cat: {
      roleLabel: '0.5슬롯 정찰 기계 · 은폐 탐지',
      summary: 'M 8" 고속 기동과 [탐지(저밀도 색적·차폐 무시)], 은폐+엄폐 시 2" 밖 조준 불가로 아군 사격 각을 여는 정찰 드론입니다.',
      tips: '소모품이라 처치 점수를 주지 않습니다. 안전하게 전진해 숨어 있는 적에게 탐지를 찍고, 서베이어의 경로 탐색 사거리 중계기로도 활용하세요.'
    },
    inb_void_jammer: {
      roleLabel: 'APL-1 전자전 · 가이스트스컬 기폭수',
      summary: '가이스트스컬을 원격 기폭(폭발 1"·살상 4+·혼미·무성)하고 8" 내 적에게 APL -1 [간섭 펄스]를 거는 전자전 요원입니다.',
      tips: '가이스트스컬이 적 뭉친 곳으로 날아가면 은폐 상태에서도 무성(Silent)으로 원격 기폭해 다수에게 치명타와 혼미를 한 번에 먹일 수 있습니다.'
    },
    inb_gheistskull: {
      roleLabel: '0.5슬롯 자폭 기계 · 부스트 돌격',
      summary: 'M 8" 기동력과 [부스트(+4" 돌격)]로 적 진형 한복판에 파고들어 원격 기폭의 중심점이 되는 부유 해골 드론입니다.',
      tips: 'TP 2부터 [부스트]로 12"를 날아가 적 핵심 모델들 사이에 붙으면, 보이드-재머의 원격 기폭으로 엄폐·차폐 무시 광역 폭발을 터뜨릴 수 있습니다.'
    },
    inb_armsman: {
      roleLabel: 'GA2 샷건 · 거점 확보 보병',
      summary: '집단 활성화(GA2)로 2명씩 묶어 움직이며 근거리 샷건 화력과 목표물 점령을 담당하는 기본 브리처입니다.',
      tips: '[근접 강습]과 [슬러그 탄] 효율이 좋아 2명이 동시에 튀어나와 샷건 8발을 집중하면 의외의 화력으로 거점을 탈환할 수 있습니다.'
    },

    // 노비티에이트 (12종)
    nov_superior: {
      roleLabel: 'APL 3 지휘관 · 처치 시 FP 수급',
      summary: '유일한 APL 3 · SV 3+ 스탯과 플라즈마/렐릭 볼터·파워 웨폰, 적 처치 시 +1~2 FP를 벌어오는 팀의 핵심 에이스입니다.',
      tips: '직접 킬각을 잡아 FP를 보충하면서 3 AP로 이동·사격·미션 행동을 모두 해내는 핵심 기물입니다. 호스피탈러와 함께 생존을 우선 관리하세요.'
    },
    nov_condemnor: {
      roleLabel: '6" 사이킥 전면 봉쇄 · 은폐 저격',
      summary: '무성·궤멸 2·결정적 관통 1 스테이크스로어와 6" 내 모든 사이킥을 완전히 무효화하는 [널 로드]를 갖춘 반-사이커 스페셜리스트입니다.',
      tips: '사이커가 없는 상대라도 무성(Silent) + 궤멸 2 + [축복(2 FP)] 콤보로 은폐 상태에서 확정 궤멸 피해를 꽂는 우수한 저격수로 활약합니다.'
    },
    nov_dialogus: {
      roleLabel: 'APL+1 지원 · 적 재굴림 차단',
      summary: '0 AP [자동 확성기] 마커로 3" 내 적의 공격 재굴림을 봉쇄하고, 확성기 6" 내 아군까지 +1 APL을 주는 만능 서포터입니다.',
      tips: '확성기 마커를 중앙 거점에 미리 던져두면 적의 균형/집요/지휘 재굴림을 통째로 막으면서 안전한 후방에서 원격으로 +1 APL을 공급할 수 있습니다.'
    },
    nov_duellist: {
      roleLabel: '반격*(막기 5피해) · 최강 1:1 결투가',
      summary: '집요(Ceaseless) + [반격*(치명 막기 시 5 피해)] 쌍검으로 적 근접 에이스와의 맞대결에서 압도적 교환비를 내는 결투가입니다.',
      tips: '[축복(2 FP)]으로 치명 성공을 확정 확보해 막기만 해도 상대에게 5 피해를 꽂을 수 있습니다. 적 근접 돌격 요원의 진입로에 세워두세요.'
    },
    nov_exactor: {
      roleLabel: '광란의 채찍질 · 근접 버퍼/혼미',
      summary: '아군에게 APL+1·이동+1"·근접 2회를 부여하는 [광란의 채찍질]과 5공격 살상 5+ 신경 채찍을 갖춘 공격형 서포터입니다.',
      tips: '[페니텐트]나 [듀얼리스트]에게 광란의 채찍질을 걸어주는 것이 노비티에이트 최고의 콤보입니다. 본인도 3" 내 적에게 혼미를 걸어 거점을 흔듭니다.'
    },
    nov_hospitaller: {
      roleLabel: '메딕! 부활 · 2D3 치유 의무병',
      summary: 'TP당 1회 3" 내 아군의 치명상을 막아주는 [메딕!]과 2D3 [외과 도구] 회복으로 7W 노비티에이트의 생존력을 떠받치는 필수 요원입니다.',
      tips: '슈페리어·퍼가투스·페니텐트 뒤 3" 엄폐에 은폐 상태로 붙어 다니며 핵심 요원이 한 방에 끊기는 사고를 방지하세요.'
    },
    nov_penitent: {
      roleLabel: '연속 근접 학살자 (최대 4회 근접)',
      summary: '무자비·집요(공격 시) 5/6 에비서레이터와 [파괴를 통한 사면] 무료 연속 근접전으로 적 전선을 갈아버리는 근접 에이스입니다.',
      tips: '이그잭터의 [광란의 채찍질]을 받으면 7" 이동 + 3 APL로 돌격해 최대 4연속 근접전이 가능합니다. 신앙 [축복]으로 6 피해 치명을 확정하세요.'
    },
    nov_preceptor: {
      roleLabel: '3" 중상(Severe) 오라 · 거점 근접전사',
      summary: '3" 내 모든 아군 무기에 [중상]을 부여하는 [영광의 성가]와 무자비·중상 5/5 메이스로 팀 화력 저점을 끌어올리는 요원입니다.',
      tips: '퍼가투스(플레이머)나 사격진 옆에 서 있으면 치명이 안 떠도 중상으로 1개 치명을 확정해 [타오르는 지옥불]·[축성 탄약] 발동을 극대화합니다.'
    },
    nov_pronatus: {
      roleLabel: '미션 행동 AP-1 · 대량 FP 수급',
      summary: '미션/마커 행동 AP -1과 목표물 미션 행동 시 현재 TP만큼 FP를 벌어오는 [신성한 획득]으로 승점과 신앙을 동시에 챙깁니다.',
      tips: 'TP 2~4에 목표물 미션 행동을 수행하면 한 번에 2~4 FP가 쏟아집니다. 전투보다는 안전한 거점 미션 전담으로 굴리는 것이 최고 효율입니다.'
    },
    nov_purgatus: {
      roleLabel: '2+ 화염방사 · 0CP 지옥불 소탕 (최대 2)',
      summary: '4A 2+ 4/4 포화·격류 2"의 강력한 미니스토룸 플레이머와 TP당 1회 0 CP [타오르는 지옥불]로 엄폐 진형을 녹이는 화력 에이스입니다.',
      tips: '프리셉터의 3" 중상 오라나 [축복(2 FP)]을 얹어 치명타를 확정하면 0 CP로 적에게 화상(Blaze) 토큰까지 확실하게 묻힐 수 있습니다.'
    },
    nov_reliquarius: {
      roleLabel: '점령 APL+1 · 성상 거양 FP 공급',
      summary: '목표물 점령 시 APL +1 보정과 [성상 거양(1AP)]으로 매 턴 대량의 FP(목표물 점령 시 1+TP FP)를 뽑아내는 핵심 자원 요원입니다.',
      tips: '아군 쪽 안전 목표물에 은폐로 눌러앉아 매 턴 성상을 거양하기만 해도 팀 전체가 쓸 신앙 포인트가 마르지 않습니다.'
    },
    nov_militant: {
      roleLabel: 'FP 환급 전투 보병 · 거점 보조',
      summary: '신앙의 기적을 써서 적을 처치하면 FP를 전액 돌려받는 [전투 수녀의 신앙]으로 저비용 마무리와 거점 확보를 맡는 기본 수녀입니다.',
      tips: '체력이 깎인 적에게 과감히 [축복]·[개입]을 써서 처치하면 FP를 공짜로 환급받습니다. [축성 탄약] 장착 시 오토건/피스톨 효율도 쏠쏠합니다.'
    },

    // 포보스 스트라이크 팀 (13종)
    pho_inf_sgt: {
      roleLabel: '옴니/주도권 지휘 · 살상 5+ 리더',
      summary: '인필트레이터 옴니-스크램블러 수를 늘리면서 전투당 1회 주도권 재굴림과 0 CP 총력전(인내의 매복 포함)을 제공하는 균형형 리더입니다.',
      tips: '마크스맨 볼트 카빈(살상 5+)으로 안정적인 2회 사격을 넣으며, 결정적 턴에 0 CP [인내의 매복]이나 [초인적 생리학]으로 변수를 만드세요.'
    },
    pho_inc_sgt: {
      roleLabel: '차폐/엄폐 무시 지휘 · 사격 리더',
      summary: '인커서 다중 스펙트럼(차폐 무시) + 포화(엄폐 무시) 오큘러스 카빈에 서전트 [전술적 우위]를 결합한 사격 특화 리더입니다.',
      tips: '연막탄(추가 유틸리티 수류탄)을 깔고 연막 너머 적을 일방적으로 사격하는 포보스 대표 콤보의 중심축으로 활약합니다.'
    },
    pho_rei_sgt: {
      roleLabel: '공포/기동 지휘 · 근접 돌격 리더',
      summary: '리버 [공포(3" 점령 방해)]와 2" 등반·낙하 무시 기동력, 5A 4/5 컴뱃 나이프로 적 후방과 거점을 찢는 공격형 리더입니다.',
      tips: '[은밀 강습] 0 CP 무료 발동과 조합하면 은폐에서 튀어나와 2연타 선제 타격으로 적 엘리트를 반격 전에 삭제할 수 있습니다.'
    },
    pho_inf_comms: {
      roleLabel: '추가 CP · 전략 플로이 실시간 교체',
      summary: '매 TP 4+ 추가 CP 수급과 활성화 중 전략 플로이를 0 CP로 갈아 끼우는 [통신 배열]을 갖춘 포보스 최고의 전술 핵심 요원입니다.',
      tips: '사격 턴엔 [치명적 사격], 돌격 턴엔 [치명적 강습], 마무리엔 [게릴라전]으로 상황에 맞게 전략 플로이를 실시간 전환해 CP 효율을 극대화하세요.'
    },
    pho_inf_helix: {
      roleLabel: 'D3 부활 메딕 · D3+3 회복 의무병',
      summary: 'TP당 1회 아군 무력화를 막고 D3 W로 살려내는 [메딕!]과 D3+3 대량 회복 [헬릭스 건틀릿]으로 12W 포보스의 약점을 완벽 보완합니다.',
      tips: '포보스는 6인 정예라 1명 손실이 치명적입니다. 마크스맨이나 핵심 돌격조 뒤 3"에 은폐로 따라다니며 1턴에 1번씩 확실히 목숨을 구해주세요.'
    },
    pho_inf_saboteur: {
      roleLabel: '원격 폭약 매설 · 무료 질주 공병',
      summary: '폭약 마커 배치 후 즉시 무료 질주로 빠지고, 2" 내 엄폐·차폐 무시 5/6 관통 1 [원격 기폭]으로 거점을 날려버리는 폭파 전문가입니다.',
      tips: '은폐 상태로 중앙 거점에 폭약을 심고 무료 질주로 빠진 뒤, 적이 거점에 들어오는 순간 무성(Silent)으로 원격 기폭해 전멸시키세요.'
    },
    pho_inf_veteran: {
      roleLabel: '커스텀 카빈(2규칙) · 올라운드 사격수',
      summary: '전투 시작 시 5종 무기 규칙 중 2종(예: 살상 5+ & 결정적 관통 1, 또는 포화 & 균형)을 골라 적 팩션에 맞춤 대응하는 베테랑입니다.',
      tips: '상대가 엘리트면 [살상 5+ + 결정적 관통 1], 엄폐 호드면 [포화 + 파쇄/균형]을 배너에서 선택해두면 교전 시 자동 적용됩니다.'
    },
    pho_inf_voxbreaker: {
      roleLabel: '6" 재굴림 차단 · 8" 오스펙스 스캔',
      summary: '6" 내 적의 공격·방어 재굴림을 전면 금지하는 [복스브레이크]와 8" 차폐 무시(+인커서 저밀도 색적) [오스펙스 스캔]을 겸비한 전자전 에이스입니다.',
      tips: '옴니-스크램블러 사거리까지 6" 비시야로 확장해줍니다. 중앙 엄폐 뒤에 자리 잡기만 해도 적의 리롤 플로이와 차폐 전술을 모두 망가뜨립니다.'
    },
    pho_inf_warrior: {
      roleLabel: '선봉대(미션 AP-1) · 인필트레이터 보병',
      summary: '옴니-스크램블러 지연 카운트를 늘려주면서 [선봉대]로 미션/마커 행동을 1 AP 절감해 수행하는 안정적인 정찰 보병입니다.',
      tips: '살상 5+ 카빈과 선봉대 AP 절감을 활용해 외곽 목표물 확보와 2회 사격 견제를 동시에 수행하세요.'
    },
    pho_inc_marksman: {
      roleLabel: '2+ 관통 저격 · 은폐 전구역 엄호',
      summary: '2+ 명중·살상 5+·관통 1 스토커 카빈과 은폐 상태에서도 킬존 무관 [엄호(Guard)]를 거는 [표적 추적]을 갖춘 최상급 저격수입니다.',
      tips: '고지나 중앙 사선에 은폐 상태로 [엄호]를 걸어두면 적이 고개를 내미는 순간 차폐 무시 2+ 관통 사격으로 즉시 인터럽트해 끊어버립니다.'
    },
    pho_inc_minelayer: {
      roleLabel: '헤이와이어 지뢰 · 통로/거점 봉쇄',
      summary: '접촉 즉시 2D3+3 피해 + APL -1 + 진행 행동 중단 효과를 주는 [헤이와이어 지뢰]로 핵심 요충지를 잠그는 지역 통제 요원입니다.',
      tips: '적 근접 돌격 요원이 반드시 밟아야 하는 좁은 통로나 중앙 목표물에 지뢰를 설치하면 상대의 핵심 1턴을 통째로 날려버릴 수 있습니다.'
    },
    pho_inc_warrior: {
      roleLabel: '선봉대 · 차폐/엄폐 무시 인커서 보병',
      summary: '다중 스펙트럼(차폐 무시) + 포화(엄폐 무시) 오큘러스 카빈과 [선봉대] 미션 AP-1을 갖춘 실용적인 사격·미션 보병입니다.',
      tips: '연막탄 너머로 사격하거나 엄폐 의존도가 높은 적 보병을 안정적으로 정리하며 미션 점수를 챙기세요.'
    },
    pho_rei_warrior: {
      roleLabel: '3" 공포 점령 방해 · 고속 근접 돌격병',
      summary: '5A 4/5 컴뱃 나이프, 2" 등반·낙하 무시 기동력, 3" 내 적 미션 +1 AP 및 점령 -1 APL [공포]로 전장을 흔드는 테러 돌격병입니다.',
      tips: '고지나 적 후방 목표물로 단숨에 뛰어올라 [공포]로 점령을 뺏고, [치명적 강습]+[은밀 강습]으로 적 사격 요원을 순식간에 제압하세요.'
    }
  };

  // ==========================================================================
  // 10. 전략/총력전 플로이 및 전용 장비 4종 (FACTION_PLOYS)
  // ==========================================================================
  const PLOYS_IMP1 = {
    imperial_navy_breachers: {
      strategy: [
        {
          id: 'inb_s1', name: '공격 명령', eng: 'Attack Order', cp: 1,
          desc: '비용: 1 CP (서전트-앳-암즈 생존 시 0 CP · 같은 전략 단계에 [방어 명령]과 병행 불가) · 효과: 전장에 공격 명령 마커 배치(다음 준비 단계 제거). 마커 3" 이내 아군 브리처가 사격·근접·반격 시 무기 [집요(Ceaseless)] 부여 (교전 토글 반영).'
        },
        {
          id: 'inb_s2', name: '방어 명령', eng: 'Defence Order', cp: 1,
          desc: '비용: 1 CP (서전트-앳-암즈 생존 시 0 CP · 같은 전략 단계에 [공격 명령]과 병행 불가) · 효과: 전장에 방어 명령 마커 배치(다음 준비 단계 제거). 마커 3" 이내 아군이 사격 피격 시 방어 주사위에서 선택한 눈 1종(예: 모든 2)을 전부 재굴림 (교전 토글 반영).'
        },
        {
          id: 'inb_s3', name: '근접 강습', eng: 'Close Assault', cp: 1,
          desc: '비용: 1 CP · 조건: 3" 이내 적을 상대로 사격 또는 근접전 수행 시 · 효과: 나비스 샷건/헤비 샷건 모든 프로필 피해량 +1/+1 증가; 실패 주사위 2개 이상이면 1개를 버리고 1개를 일반 성공으로 보전 가능 (교전 자동·버튼 반영).'
        },
        {
          id: 'inb_s4', name: '반격 대비', eng: 'Brace for Counterattack', cp: 1,
          desc: '비용: 1 CP · 조건: 아군 진영 내부이거나 이번 TP에 돌격·후퇴·재배치를 하지 않은 아군이 사격·근접·반격 피격 시 · 효과: 피해 3 이상의 일반·결정적 피해 주사위마다 입는 피해 -1 경감 (교전 피해 특성 연동).'
        }
      ],
      firefight: [
        {
          id: 'inb_f1', name: '표적 제압', eng: 'Overwhelm Target', cp: 1,
          timing: '[돌파 및 소탕]으로 아군 2명 연계 활성화 선언 시',
          desc: '비용: 1 CP · 조건: [돌파 및 소탕] 규칙으로 연계 활성화하는 두 아군 중 1명 선택 · 효과: 선택한 아군은 이번 활성화가 끝날 때까지 APL +1 증가.'
        },
        {
          id: 'inb_f2', name: '전격 돌파', eng: 'Blitz', cp: 1,
          timing: '6" 이내 적 대상 사격/근접전 선언 시',
          desc: '비용: 1 CP · 조건: 이번 TP에 사격 또는 근접전을 처음 수행하는 아군이 6" 이내 적 공격 시 · 효과: 무기에 [정확 1(Accurate 1)] 부여; 이번 TP 첫 활성화 아군이면 [중상(Severe)]까지 추가 부여 (교전 자동 반영).'
        },
        {
          id: 'inb_f3', name: '거점 봉쇄', eng: 'Lock It Down', cp: 1,
          timing: '아군 브리처 활성화 시',
          desc: '비용: 1 CP · 조건: 아군 활성화 시 목표물 마커 1개 지정 · 효과: 전투 종료 또는 재사용 전까지 해당 목표물 점령 판정 시 이 요원의 APL을 +1 높게 취급(누적).'
        },
        {
          id: 'inb_f4', name: '갑판 숙련', eng: 'Deck Hand', cp: 1,
          timing: 'APL 1~2인 아군 활성화 중 행동 전/후',
          desc: '비용: 1 CP · 조건: APL 1 또는 2인 아군 활성화 중 · 효과: 이번 활성화 동안 통과 가능(Accessible) 지형 1곳 이동 시 +1" 페널티 무시 및/또는 무료 [해치 조작(돌격·후퇴 중 가능 · 용접 봉쇄 해치는 해치커터만)].'
        }
      ],
      equipment: [
        {
          id: 'inb_e1', name: '호흡기', eng: 'Rebreathers', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
          source: 'KT24 Official PDF (2026.11)', verifiedAt: '2026-12-18',
          desc: '상시: 아군 브리처의 APL 수치 변화(감소/증가)를 무시할 수 있으며, 적 근접 무기의 [충격(Shock)] 규칙에 면역이 됩니다.'
        },
        {
          id: 'inb_e2', name: '슬러그 탄', eng: 'Slugs', icon: '', max: 3, usageScope: 'per_tp', handler: 'combat',
          source: 'KT24 Official PDF (2026.11)', verifiedAt: '2026-12-18',
          desc: 'TP당 최대 3회: [나비스 샷건 (원거리)] 사격 시 명중 +1 (5+ → 4+), 피해 +1/+1 (1/2 → 2/3), [정확 1] 부여 (교전 버튼 자동 반영).'
        },
        {
          id: 'inb_e3', name: '전투 흥분제', eng: 'Combat Stimms', icon: '', max: 0, usageScope: 'passive', handler: 'manual',
          source: 'KT24 Official PDF (2026.11)', verifiedAt: '2026-12-18',
          desc: '상시: 아군 브리처가 부상(Injured) 상태일 때 발생하는 이동력(Move) 감소 페널티를 무시합니다.'
        },
        {
          id: 'inb_e4', name: '시스템 강제 해제기', eng: 'System Override Device', icon: '', max: 1, usageScope: 'per_tp', handler: 'manual',
          source: 'KT24 Official PDF (2026.11 Errata)', verifiedAt: '2026-12-18',
          desc: 'TP당 1회 (26.11 에라타): 아군 브리처 1명이 [돌파(Breach)] 또는 [해치 조작(Operate Hatch)] 행동을 1 AP 절감하여 수행할 수 있습니다.'
        }
      ]
    },

    novitiates: {
      strategy: [
        {
          id: 'nov_s1', name: '열렬한 복수', eng: 'Ardent Vengeance', cp: 1,
          desc: '비용: 1 CP · 조건: 소진(Expended) 상태인 적을 상대로 아군 노비티에이트가 사격·근접·반격 시 · 효과: 해당 아군의 무기에 [맹공(Punishing)] 부여 (교전 자동 반영).'
        },
        {
          id: 'nov_s2', name: '신앙의 수호자', eng: 'Defenders of the Faith', cp: 1,
          desc: '비용: 1 CP · 조건: 목표물 마커를 경합 중인 아군이 사격·근접·반격 피격 시 (26.10 에라타) · 효과: 주사위 해결 단계에서 공격 성공 1개(일반/치명 무관)의 피해를 절반(올림 · 최소 2)으로 경감 (교전 피해 특성 연동).'
        },
        {
          id: 'nov_s3', name: '축복의 회복', eng: 'Blessed Rejuvenation', cp: 1,
          desc: '비용: 1 CP · 조건: 신앙 포인트(FP)를 실제로 소모한 행동 종료 시 (무력화 또는 자동 고행기 0 FP 제외) · 효과: FP를 사용한 아군이 잃은 체력을 최대 D3 회복합니다.'
        },
        {
          id: 'nov_s4', name: '의로운 전진', eng: 'Righteous Advance', cp: 1,
          desc: '비용: 1 CP (TP 1 사용 불가) · 효과: 전장 생존 아군 수의 1/3(내림, 최소 1명)까지 즉시 무료 질주(Dash) 수행 (각각 가장 가까운 적·목표물·적 드롭존 중 하나에 가까워지게 종료).'
        }
      ],
      firefight: [
        {
          id: 'nov_f1', name: '영광스러운 순교', eng: 'Glorious Martyrdom', cp: 1,
          timing: '아군 노비티에이트 무력화 직후 (전장 제거 전)',
          desc: '비용: 1 CP · 효과: 제거 전 시야·2" 이내의 적 요원 1명마다 신앙 포인트 +1 FP 획득 및 각 적에게 개별 D3 피해.'
        },
        {
          id: 'nov_f2', name: '타오르는 지옥불', eng: 'Blazing Inferno', cp: 1,
          timing: '미니스토룸 플레이머 사격 치명 성공으로 피해 부여 시',
          desc: '비용: 1 CP (퍼가투스 TP당 1회 0 CP) · 효과: 대상에게 [화상(Blaze)] 토큰 부여. 화상 보유 적은 활성화 시 D3 피해를 입으며, 행동 전 이번 활성화 APL -1을 감수해야 토큰 제거 가능.'
        },
        {
          id: 'nov_f3', name: '눈부신 광휘', eng: 'Blinding Aura', cp: 1,
          timing: '적이 사격 유효 대상으로 아군 노비티에이트 지정 시',
          desc: '비용: 1 CP · 효과: 해당 활성화/대응 끝까지 2" 초과 거리에 있으면 사격 유효 대상으로 지정 불가(다른 대상 없으면 행동 종료 · 폭발 2차 대상 미적용).'
        },
        {
          id: 'nov_f4', name: '신앙의 인도', eng: 'Guided by Faith', cp: 1,
          timing: '아군 사격 행동 무기 선택 시',
          desc: '비용: 1 CP · 효과: 해당 사격 행동 끝까지 6" 이내 적 사격 시 무기에 [저밀도 색적(Seek Light)] 부여 (교전 자동 반영).'
        }
      ],
      equipment: [
        {
          id: 'nov_e1', name: '신앙의 성상', eng: 'Icon of Faith', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
          source: 'KT24 Official PDF (2026.10)', verifiedAt: '2026-12-18',
          desc: 'TP당 1회: 한 교전 시퀀스에서 서로 다른 [신앙의 기적]을 최대 2회까지 동시 사용할 수 있습니다.'
        },
        {
          id: 'nov_e2', name: '축성 탄약', eng: 'Sanctified Rounds', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
          source: 'KT24 Official PDF (2026.10)', verifiedAt: '2026-12-18',
          desc: '상시: 오토건·오토피스톨·렐릭 볼트 피스톨·렐릭 볼트건 사격 시 신앙 포인트(FP)를 소모하면 해당 시퀀스 끝까지 [결정적 관통 1] 부여 (교전 자동 반영).'
        },
        {
          id: 'nov_e3', name: '자동 고행기', eng: 'Auto-Chastisers', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
          source: 'KT24 Official PDF (2026.10)', verifiedAt: '2026-12-18',
          desc: 'TP당 1회: 공격 주사위 굴림 단계에서 본인에게 1~3 자해(무력화 불가) 후, 자해량 이하 비용의 [신앙의 기적] 1회를 무료 발동 (교전 특성 연동).'
        },
        {
          id: 'nov_e4', name: '성유 도포', eng: 'Holy Embrocations', icon: '', max: 0, usageScope: 'passive', handler: 'manual',
          source: 'KT24 Official PDF (2026.10)', verifiedAt: '2026-12-18',
          desc: '상시: 아군 노비티에이트가 부상(Injured) 상태일 때 발생하는 이동력(Move) 감소 페널티를 무시합니다.'
        }
      ]
    },

    phobos_strike_team: {
      strategy: [
        {
          id: 'pho_s1', name: '게릴라전', eng: 'Guerrilla Warfare', cp: 1,
          desc: '비용: 1 CP · 효과: 이번 TP 동안 아군 포보스 요원이 고유 행동 [게릴라전 (1 AP): 적 장악 범위 밖에서 자신의 명령(교전 ↔ 은폐) 전환]을 수행할 수 있습니다.'
        },
        {
          id: 'pho_s2', name: '두려움을 모르리라', eng: 'And They Shall Know No Fear', cp: 1,
          desc: '비용: 1 CP · 효과: 이번 TP 동안 아군 포보스 요원의 부상(Injured)으로 인한 능력치·무기 명중 페널티를 완전히 무시합니다 (교전 자동 반영).'
        },
        {
          id: 'pho_s3', name: '치명적 사격', eng: 'Deadly Shots', cp: 1,
          desc: '비용: 1 CP (26.10 에라타) · 조건: 이번 활성화에 돌격·후퇴·재배치를 하지 않았거나, 비엄폐 & 6" 초과 거리 적을 사격할 때 · 효과: 원거리 무기에 [균형(Balanced)] 부여 (교전 토글 반영).'
        },
        {
          id: 'pho_s4', name: '치명적 강습', eng: 'Lethal Assaults', cp: 1,
          desc: '비용: 1 CP · 조건: 아군 포보스 요원이 근접전(Fight) 수행 시 · 효과: 근접 무기에 [균형(Balanced)] 부여; 이번 활성화에 돌격(Charge)을 수행했다면 [살상 5+]까지 추가 부여 (교전 자동·토글 반영).'
        }
      ],
      firefight: [
        {
          id: 'pho_f1', name: '인내의 매복', eng: 'Patient Ambush', cp: 1,
          timing: '아군 활성화 차례 시작 시',
          desc: '비용: 1 CP (서전트 전술적 우위 시 0 CP) · 효과: 이번 아군 요원 활성화 차례를 건너뛰고(Skip) 상대에게 차례를 넘깁니다.'
        },
        {
          id: 'pho_f2', name: '치명탄', eng: 'Critical Shot', cp: 1,
          timing: '볼트 무기 사격 결정적 성공 해결 시',
          desc: '비용: 1 CP · 효과: 볼트 무기 사격으로 결정적 성공을 해결할 때 추가로 D3 피해를 입힙니다 (교전 즉발 D3 버튼 연동).'
        },
        {
          id: 'pho_f3', name: '초인적 생리학', eng: 'Transhuman Physiology', cp: 1,
          timing: '사격 피격 방어 주사위 굴림 단계',
          desc: '비용: 1 CP · 효과: 사격 방어 주사위 중 일반 방어 성공 1개를 결정적 방호로 승격합니다 (교전 자동 반영).'
        },
        {
          id: 'pho_f4', name: '은밀 강습', eng: 'Stealth Assault', cp: 1,
          timing: '은폐→교전 전환 후 돌격→근접전 첫 주사위 해결 시',
          desc: '비용: 1 CP · 조건: 은폐 상태로 시작해 교전 전환 후 바로 돌격→근접전(이전 행동 없음) 첫 주사위 해결 시 · 효과: 상대보다 먼저 2번째 공격 주사위를 즉시 연속 해결합니다.'
        }
      ],
      equipment: [
        {
          id: 'pho_e1', name: '순결의 인장', eng: 'Purity Seals', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
          source: 'KT24 Official PDF (2026.10)', verifiedAt: '2026-12-18',
          desc: 'TP당 1회: 사격·근접·반격 시 실패 주사위가 2개 이상이면 1개를 버리고 다른 1개를 일반 성공으로 보전합니다 (교전 특성 연동).'
        },
        {
          id: 'pho_e2', name: '추가 유틸리티 수류탄', eng: 'Additional Utility Grenades', icon: '', max: 4, usageScope: 'per_battle', handler: 'manual',
          source: 'KT24 Official PDF (2026.10)', verifiedAt: '2026-12-18',
          desc: '전투당 총 4개: 공용 유틸리티 수류탄(연막/섬광)을 2개 대신 4개 선택할 수 있습니다 (공용 유틸리티 수류탄과 중복 선택 불가).'
        },
        {
          id: 'pho_e3', name: '전투용 단검', eng: 'Combat Blades', icon: '', max: 0, usageScope: 'passive', handler: 'grant_weapon',
          source: 'KT24 Official PDF (2026.10)', verifiedAt: '2026-12-18',
          desc: '상시: 모든 아군 포보스 요원에게 근접 무기 [전투용 단검 (5A 3+ 3/4)]을 부여합니다 (전투 해결기 근접 무기 자동 추가).'
        },
        {
          id: 'pho_e4', name: '특수 탄약', eng: 'Special Issue Ammunition', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
          source: 'KT24 Official PDF (2026.10)', verifiedAt: '2026-12-18',
          desc: 'TP당 1회: 볼트 카빈·마크스맨 볼트 카빈·오큘러스 볼트 카빈 사격 선택 시, 해당 전환점 끝까지 그 무기에 [관통 1]을 부여합니다 (교전 버튼 자동 반영).'
        }
      ]
    }
  };

  // ==========================================================================
  // 11. 팩션 공식 토큰 SVG (32x32) 및 토큰 도감 (KT_FACTION_TOKENS / FACTION_TOKEN_GUIDES)
  // ==========================================================================
  const TOKENS_IMP1 = {
    inb_attack: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#0c2a42"/>
      <circle cx="16" cy="16" r="13.7" fill="#0284c7" stroke="#bae6fd" stroke-width="1.1"/>
      <path d="M10 22L22 10M22 22L10 10" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="16" cy="16" r="4.2" fill="#0284c7" stroke="#fde047" stroke-width="1.8"/>
    </svg>`,
    inb_defence: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#0c2a42"/>
      <circle cx="16" cy="16" r="13.7" fill="#0369a1" stroke="#7dd3fc" stroke-width="1.1"/>
      <path d="M16 7.5L22.5 10.2V16.6C22.5 20.6 19.6 23.4 16 24.8C12.4 23.4 9.5 20.6 9.5 16.6V10.2Z" fill="#ffffff" stroke="#0c2a42" stroke-width="0.9"/>
      <path d="M16 10.2V22.2M12.2 15H19.8" stroke="#0284c7" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    inb_breach: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
      <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#0f172a"/>
      <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#075985" stroke="#38bdf8" stroke-width="1.1"/>
      <path d="M9 11H23V22H9Z" fill="none" stroke="#ffffff" stroke-width="1.8"/>
      <path d="M13 11L19 22M19 11L13 22" stroke="#fde047" stroke-width="1.8"/>
    </svg>`,
    nov_faith: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#4c0519"/>
      <circle cx="16" cy="16" r="13.7" fill="#be123c" stroke="#fecdd3" stroke-width="1.1"/>
      <path d="M16 7C18 10.6 18.6 14 16 18C13.4 14 14 10.6 16 7Z" fill="#fef08a"/>
      <path d="M10.5 19H21.5M16 17.5V25" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
    nov_blaze: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
      <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#7c2d12"/>
      <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#dc2626" stroke="#fde047" stroke-width="1.1"/>
      <path d="M16 6.8C19.5 11.2 21.5 14.5 21.5 18.2C21.5 21.8 19 24.4 16 24.4C13 24.4 10.5 21.8 10.5 18.2C10.5 14.5 12.5 11.2 16 6.8Z" fill="#fef08a"/>
      <path d="M16 13.5C17.8 16 18.5 17.8 18.5 19.6C18.5 21.2 17.4 22.4 16 22.4C14.6 22.4 13.5 21.2 13.5 19.6C13.5 17.8 14.2 16 16 13.5Z" fill="#ea580c"/>
    </svg>`,
    nov_broadcaster: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#3b0764"/>
      <circle cx="16" cy="16" r="13.7" fill="#9f1239" stroke="#fda4af" stroke-width="1.1"/>
      <path d="M12 12L20 12L22 22H10Z" fill="#ffffff"/>
      <path d="M7.5 14C6.5 16 6.5 18 7.5 20M24.5 14C25.5 16 25.5 18 24.5 20" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    pho_omni: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#082f49"/>
      <circle cx="16" cy="16" r="13.7" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.1"/>
      <path d="M16 7.5V24.5M10.5 12.5C13.5 10.2 18.5 10.2 21.5 12.5M9 17C13 14.2 19 14.2 23 17" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>
      <circle cx="16" cy="10" r="2.2" fill="#fde047"/>
    </svg>`,
    pho_haywire: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
      <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#0f172a"/>
      <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#0369a1" stroke="#38bdf8" stroke-width="1.2"/>
      <circle cx="16" cy="16" r="7.2" fill="none" stroke="#ffffff" stroke-width="1.8"/>
      <polygon points="17.2,10 12.6,16.8 16,16.8 14.8,22.2 19.6,15.2 16.2,15.2" fill="#fde047"/>
    </svg>`,
    pho_sia: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#0c4a6e"/>
      <circle cx="16" cy="16" r="13.7" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.1"/>
      <path d="M13 23.5V13.5C13 10.5 16 8 16 8C16 8 19 10.5 19 13.5V23.5Z" fill="#ffffff"/>
      <path d="M11 18.5H21" stroke="#0369a1" stroke-width="1.8"/>
    </svg>`
  };

  const TOKEN_GUIDES_IMP1 = {
    imperial_navy_breachers: [
      { key: 'inb_attack', name: '공격 명령 마커', desc: '3" 내 아군 무기 집요(Ceaseless) 부여' },
      { key: 'inb_defence', name: '방어 명령 마커', desc: '3" 내 사격 방어 선택한 눈 전부 재굴림' },
      { key: 'inb_breach', name: '돌파 · 용접 마커', desc: '두께 1" 벽 통과(Breach) 또는 해치 +1AP 봉쇄' }
    ],
    novitiates: [
      { key: 'nov_faith', name: '신앙 포인트 (FP)', desc: '인도(1) · 축복(2) · 개입(3) 주사위 조작' },
      { key: 'nov_blaze', name: '화상(Blaze) 토큰', desc: '활성화 시 D3 피해 (제거 시 APL -1)' },
      { key: 'nov_broadcaster', name: '자동 확성기 마커', desc: '3" 내 적 공격 재굴림 차단 · 6" APL+1 중계' }
    ],
    phobos_strike_team: [
      { key: 'pho_omni', name: '옴니-스크램블러 토큰', desc: '지정 적 활성화·행동 지연 (인필트레이터 수만큼)' },
      { key: 'pho_haywire', name: '헤이와이어 지뢰 마커', desc: '접촉 시 2D3+3 피해 · APL-1 · 행동 중단' },
      { key: 'pho_sia', name: '특수 탄약(SIA) 토큰', desc: 'TP당 1회 카빈류 관통 1 부여' }
    ]
  };

  // ==========================================================================
  // 12. 교전 자동화 훅 (combat[fid]) & 장비 무기 (equipWeapons)
  // ==========================================================================
  const COMBAT_IMP1 = {
    imperial_navy_breachers: function (ctx) {
      const { side, atkTeam, defTeam, attacker, target, prof, wr, atkStrat, defStrat, atkFf, isMelee, isRanged } = ctx;
      const pName = String((prof && prof.name) || '');

      if (side === 'atk') {
        const st = extGetStore(atkTeam);
        // 공격 명령 마커 (전략 플로이 inb_s1 또는 배너 선택)
        if (atkStrat.includes('inb_s1') || st.inbOrder === 'attack') {
          const in3 = !!combat.ployConds.inb_s1_3in;
          combat.ployCondChips.push({ key: 'inb_s1_3in', label: '공격 명령 마커 3" 내 (집요)', active: in3 });
          if (in3) {
            combat.extraCeaseless = true;
            combat.ployNotes.push('[전략] 공격 명령(Attack Order): 마커 3" 내 무기 집요(Ceaseless)');
          }
        }
        // C.A.T. 유닛 탐지(Spot)
        if (isRanged && (atkTeam.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'inb_cat')) {
          const spotted = !!combat.ployConds.inb_cat_spot;
          combat.ployCondChips.push({ key: 'inb_cat_spot', label: 'C.A.T. 탐지 표적 (저밀도 색적·차폐 무시)', active: spotted });
          if (spotted) {
            combat.extraSeekLight = true;
            combat.ignoreObscured = true;
            combat.ployNotes.push('[요원 능력] C.A.T. 탐지(Spot): 저밀도 색적(Seek Light) + 대상 차폐 불가');
          }
        }
        // 근접 강습 (inb_s3)
        if (atkStrat.includes('inb_s3')) {
          const in3 = isMelee ? true : !!combat.ployConds.inb_s3_3in;
          if (isRanged) combat.ployCondChips.push({ key: 'inb_s3_3in', label: '근접 강습: 3" 이내 적 (샷건 +1/+1 · 실패전환)', active: in3 });
          if (in3) {
            if (isRanged && /나비스.*샷건/.test(pName)) {
              combat.rangedNormDmgBonus += 1;
              combat.rangedCritDmgBonus += 1;
              combat.ployNotes.push('[전략] 근접 강습(Close Assault): 3" 이내 샷건 피해 +1/+1');
            }
            if (!combat.inbCloseAssaultUsed) {
              combat.ployActionBtns.push({ label: '근접 강습: 실패 2→일반 1 전환', fn: 'useInbCloseAssaultFailConv()' });
            }
            combat.ployNotes.push('[전략] 근접 강습: 실패 2+ 시 1개 버림·1개 일반 성공 전환 가능');
          }
        }
        // 전격 돌파 (inb_f2)
        if (atkFf.includes('inb_f2')) {
          combat.extraAccurate += 1;
          const firstAct = !!combat.ployConds.inb_f2_first;
          combat.ployCondChips.push({ key: 'inb_f2_first', label: '전격 돌파: TP 첫 활성화 (+중상)', active: firstAct });
          if (firstAct) {
            combat.extraSevere = true;
            combat.ployNotes.push('[화력] 전격 돌파(Blitz): 정확 1 + TP 첫 활성화 중상(Severe)');
          } else {
            combat.ployNotes.push('[화력] 전격 돌파(Blitz): 6" 이내 첫 공격 정확 1(Accurate 1)');
          }
        }
        // 슬러그 탄 (inb_e2 · 나비스 샷건 원거리 프로필)
        if (isRanged && /나비스 샷건.*원거리/.test(pName)) {
          if (combat.inbSlugsActive) {
            combat.atkHitMod -= 1;
            combat.rangedNormDmgBonus += 1;
            combat.rangedCritDmgBonus += 1;
            combat.extraAccurate += 1;
            combat.ployNotes.push('[장비] 슬러그 탄 적용됨: 원거리 샷건 명중 4+ · 피해 2/3 · 정확 1');
          } else if (typeof hasTeamEquip === 'function' && hasTeamEquip(atkTeam, 'inb_e2')) {
            combat.ployActionBtns.push({ label: '슬러그 탄 발동 (명중+1·피해+1·정확1 · TP3회)', fn: "extUseEquipFlagInCombat('inbSlugsActive','inb_e2','atk','슬러그 탄')" });
          }
        }
      }

      if (side === 'def') {
        const st = extGetStore(defTeam);
        // 진공 장갑 자동 안내/재굴림
        if (isRanged && wr) {
          const isSweep = /소사|sweep/i.test(pName);
          if (wr.blast > 0 || (wr.torrent >= 0 && !isSweep)) {
            const rr = (target && target.tplKey === 'inb_grenadier') ? 2 : 1;
            if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += rr;
            combat.ployNotes.push(`[팩션 규칙] 진공 장갑(Void Armour): 폭발/격류 피격 방어 무료 재굴림 +${rr}`);
          }
        }
        // 공격 명령 (근접 반격)
        if (isMelee && (defStrat.includes('inb_s1') || st.inbOrder === 'attack')) {
          const in3 = !!combat.ployConds.inb_s1_def3in;
          combat.ployCondChips.push({ key: 'inb_s1_def3in', label: '공격 명령 마커 3" 내 반격 (집요)', active: in3 });
          if (in3) {
            combat.defExtraCeaseless = true;
            combat.ployNotes.push('[전략] 공격 명령(Attack Order): 반격 근접 무기 집요(Ceaseless)');
          }
        }
        // 방어 명령 (inb_s2)
        if (isRanged && (defStrat.includes('inb_s2') || st.inbOrder === 'defence')) {
          const in3 = !!combat.ployConds.inb_s2_3in;
          combat.ployCondChips.push({ key: 'inb_s2_3in', label: '방어 명령 마커 3" 내 (선택 눈 전부 재굴림)', active: in3 });
          if (in3) {
            if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
            combat.ployNotes.push('[전략] 방어 명령(Defence Order): 마커 3" 내 사격 방어 선택한 눈 전부 재굴림');
          }
        }
        // 반격 대비 (inb_s4)
        if (defStrat.includes('inb_s4')) {
          combat.ployNotes.push('[전략] 반격 대비(Brace): 아군 진영/미이동 시 3+ 피해 각 -1 (피해 단계 특성 버튼 발동)');
        }
        // 호흡기 (inb_e1)
        if (typeof hasTeamEquip === 'function' && hasTeamEquip(defTeam, 'inb_e1')) {
          combat.ployNotes.push('[장비] 호흡기(Rebreathers): APL 변화 무시 · 적 근접 충격(Shock) 면역');
        }
      }
    },

    novitiates: function (ctx) {
      const { side, atkTeam, defTeam, attacker, target, prof, atkStrat, defStrat, atkFf, isMelee, isRanged } = ctx;
      const pName = String((prof && prof.name) || '');

      if (side === 'atk') {
        const st = extGetStore(atkTeam);
        combat.ployNotes.push(`[신앙의 기적] 보유 신앙: ${st.faith || 0} FP (공격 특성에서 인도1/축복2/개입3 발동)`);

        // 프리셉터 영광의 성가 3" 오라
        if ((atkTeam.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'nov_preceptor')) {
          const auraOn = (attacker && attacker.tplKey === 'nov_preceptor') || !!combat.ployConds.nov_prec_3in;
          if (!attacker || attacker.tplKey !== 'nov_preceptor') {
            combat.ployCondChips.push({ key: 'nov_prec_3in', label: '프리셉터 3" 영광의 성가 (중상)', active: auraOn });
          }
          if (auraOn) {
            combat.extraSevere = true;
            combat.ployNotes.push('[요원 오라] 영광의 성가(Glorious Hymnal): 3" 이내 무기 중상(Severe)');
          }
        }
        // 페니텐트 광신적 분노* (근접 공격 시 집요)
        if (isMelee && attacker && attacker.tplKey === 'nov_penitent') {
          combat.extraCeaseless = true;
          combat.ployNotes.push('[무기 규칙] 광신적 분노*(Zealous Rage): 근접 공격 시 집요(Ceaseless)');
        }
        // 컨뎀너 대-사이커* 보정
        if (attacker && attacker.tplKey === 'nov_condemnor') {
          const autoPsy = typeof isPsykerOp === 'function' && isPsykerOp(target);
          const vsPsy = autoPsy || !!combat.ployConds.nov_anti_psy;
          if (!autoPsy) combat.ployCondChips.push({ key: 'nov_anti_psy', label: '대-사이커*: 대상 PSYKER (피해+1·살상 5+)', active: vsPsy });
          if (vsPsy) {
            if (isRanged) { combat.rangedNormDmgBonus += 1; combat.rangedCritDmgBonus += 1; }
            else { combat.meleePloyDmgBonus += 1; }
            combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
            combat.ployNotes.push('[무기 규칙] 대-사이커*: PSYKER 대상 피해 +1/+1 · 살상 5+');
          }
        }
        // 열렬한 복수 (nov_s1): 소진 적 상대 맹공
        if (atkStrat.includes('nov_s1') && target && !target.ready) {
          combat.extraPunishing = true;
          combat.ployNotes.push('[전략] 열렬한 복수(Ardent Vengeance): 소진(Expended) 적 대상 맹공(Punishing)');
        }
        // 신앙의 인도 (nov_f4): 6" 내 저밀도 색적
        if (isRanged && atkFf.includes('nov_f4')) {
          combat.extraSeekLight = true;
          combat.ployNotes.push('[화력] 신앙의 인도(Guided by Faith): 6" 이내 대상 저밀도 색적(Seek Light)');
        }
        // 축성 탄약 (nov_e2)
        if (isRanged && typeof hasTeamEquip === 'function' && hasTeamEquip(atkTeam, 'nov_e2') && /오토건|오토피스톨|렐릭 볼트/.test(pName)) {
          const spent = !!combat.novFaithSpent || !!combat.ployConds.nov_e2_fp;
          if (!combat.novFaithSpent) combat.ployCondChips.push({ key: 'nov_e2_fp', label: '축성 탄약: FP 소모 (결정적 관통 1)', active: spent });
          if (spent) {
            combat.ployPiercingCrits = Math.max(combat.ployPiercingCrits || 0, 1);
            combat.ployNotes.push('[장비] 축성 탄약(Sanctified Rounds): FP 소모 시 결정적 관통 1');
          }
        }
      }

      if (side === 'def') {
        const st = extGetStore(defTeam);
        if (isRanged) {
          combat.ployNotes.push(`[신앙의 기적] 방어 보유 신앙: ${st.faith || 0} FP (방어 특성에서 인도1/축복2/개입3 발동)`);
        }
        // 컨뎀너 널 로드: 사이킥 원거리 면역
        if (isRanged && target && target.tplKey === 'nov_condemnor') {
          combat.psychicRangedImmune = true;
          combat.ployNotes.push('[요원 능력] 컨뎀너 널 로드: 사이킥(PSYCHIC) 원거리 공격 피해 완전 면역');
        }
        // 다이얼로구스 자동 확성기 3" 재굴림 차단
        if ((defTeam.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'nov_dialogus')) {
          const nearBroad = !!combat.ployConds.nov_broad_3in;
          combat.ployCondChips.push({ key: 'nov_broad_3in', label: '자동 확성기 3" 내 (적 공격 재굴림 차단)', active: nearBroad });
          if (nearBroad) {
            combat.blockRerollOnes = true;
            combat.ployNotes.push('[요원 능력] 자동 확성기: 3" 이내 공격자 공격 주사위 재굴림 전면 차단');
          }
        }
        // 프리셉터 영광의 성가 (근접 반격)
        if (isMelee && (defTeam.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'nov_preceptor')) {
          const auraOn = (target && target.tplKey === 'nov_preceptor') || !!combat.ployConds.nov_prec_def3in;
          if (!target || target.tplKey !== 'nov_preceptor') {
            combat.ployCondChips.push({ key: 'nov_prec_def3in', label: '프리셉터 3" 성가 반격 (중상)', active: auraOn });
          }
          if (auraOn) {
            combat.defExtraSevere = true;
            combat.ployNotes.push('[요원 오라] 영광의 성가: 반격 무기 중상(Severe)');
          }
        }
        // 열렬한 복수 (근접 반격)
        if (isMelee && defStrat.includes('nov_s1') && attacker && !attacker.ready) {
          combat.defExtraPunishing = true;
          combat.ployNotes.push('[전략] 열렬한 복수: 소진 적 상대 근접 반격 시 맹공(Punishing)');
        }
        // 듀얼리스트 반격* 안내
        if (isMelee && target && target.tplKey === 'nov_duellist') {
          combat.ployNotes.push('[무기 규칙] 듀얼리스트 반격*: 결정적 성공으로 막기 시 상대에게 즉시 5 피해!');
        }
        // 신앙의 수호자 (nov_s2)
        if (defStrat.includes('nov_s2')) {
          combat.ployNotes.push('[전략] 신앙의 수호자: 목표물 경합 중 성공 1개 피해 반감(최소 2 · 피해 단계 발동)');
        }
      }
    },

    phobos_strike_team: function (ctx) {
      const { side, atkTeam, defTeam, attacker, prof, atkStrat, defStrat, atkFf, defFf, isMelee, isRanged } = ctx;
      const pName = String((prof && prof.name) || '');
      const isIncursor = (op) => !!(op && /^pho_inc_/.test(String(op.tplKey || '')));

      if (side === 'atk') {
        const st = extGetStore(atkTeam);
        // 인커서 다중 스펙트럼 배열: 사격 시 적 차폐 불가
        if (isRanged && isIncursor(attacker)) {
          combat.ignoreObscured = true;
          combat.ployNotes.push('[팩션 규칙] 다중 스펙트럼 배열(인커서): 사격 시 적 차폐(Obscured) 불가');
        }
        // 인필트레이터 베테랑 커스텀 볼트 카빈 2규칙 자동 적용
        if (isRanged && attacker && attacker.tplKey === 'pho_inf_veteran' && /커스텀/.test(pName)) {
          const rules = Array.isArray(st.phoVetCustom) ? st.phoVetCustom : [];
          if (rules.length) {
            if (rules.includes('균형')) combat.extraBalanced = true;
            if (rules.includes('살상 5+')) combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
            if (rules.includes('결정적 관통 1')) combat.ployPiercingCrits = Math.max(combat.ployPiercingCrits || 0, 1);
            if (rules.includes('파쇄')) combat.extraRending = true;
            if (rules.includes('포화')) combat.extraSaturate = true;
            combat.ployNotes.push(`[커스텀 카빈] 선택 규칙 적용: ${rules.join(' · ')}`);
          } else {
            combat.ployNotes.push('[커스텀 카빈] 트래커 배너에서 무기 규칙 2종을 선택해 주세요.');
          }
        }
        // 복스브레이커 오스펙스 스캔 (8" 차폐 무시 · 인커서 저밀도 색적)
        if (isRanged && (atkTeam.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'pho_inf_voxbreaker')) {
          const scanOn = !!combat.ployConds.pho_auspex_8in;
          combat.ployCondChips.push({ key: 'pho_auspex_8in', label: `오스펙스 스캔 8" 내 (${isIncursor(attacker) ? '차폐무시+저밀도색적' : '차폐 무시'})`, active: scanOn });
          if (scanOn) {
            combat.ignoreObscured = true;
            if (isIncursor(attacker)) combat.extraSeekLight = true;
            combat.ployNotes.push(`[요원 능력] 오스펙스 스캔: 8" 내 적 차폐 불가${isIncursor(attacker) ? ' + 인커서 저밀도 색적' : ''}`);
          }
        }
        // 두려움을 모르리라 (pho_s2)
        if (atkStrat.includes('pho_s2')) {
          combat.ignoreAtkInjured = true;
          combat.ployNotes.push('[전략] 두려움을 모르리라(ATSKNF): 부상 능력치·무기 페널티 무시');
        }
        // 치명적 사격 (pho_s3)
        if (isRanged && atkStrat.includes('pho_s3')) {
          const dsOn = !!combat.ployConds.pho_s3_on;
          combat.ployCondChips.push({ key: 'pho_s3_on', label: '치명적 사격: 미이동 또는 비엄폐·6"초과 (균형)', active: dsOn });
          if (dsOn) {
            combat.extraBalanced = true;
            combat.ployNotes.push('[전략] 치명적 사격(Deadly Shots): 원거리 무기 균형(Balanced)');
          }
        }
        // 치명적 강습 (pho_s4)
        if (isMelee && atkStrat.includes('pho_s4')) {
          combat.extraBalanced = true;
          const chg = !!combat.ployConds.pho_s4_chg;
          combat.ployCondChips.push({ key: 'pho_s4_chg', label: '치명적 강습: 이번 활성화 돌격 (+살상 5+)', active: chg });
          if (chg) {
            combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
            combat.ployNotes.push('[전략] 치명적 강습(Lethal Assaults): 근접 균형 + 돌격 살상 5+');
          } else {
            combat.ployNotes.push('[전략] 치명적 강습(Lethal Assaults): 근접 무기 균형(Balanced)');
          }
        }
        // 치명탄 (pho_f2)
        if (isRanged && atkFf.includes('pho_f2') && /볼트|bolt/i.test(pName)) {
          combat.ployActionBtns.push({ label: '치명탄 D3 추가 피해 굴림', fn: 'usePhoCriticalShotBonus()' });
          combat.ployNotes.push(`[화력] 치명탄(Critical Shot): 볼트 무기 치명 해결 시 +D3 추가 피해${combat.phoCritShotBonus ? ` (이번 굴림: +${combat.phoCritShotBonus} DMG)` : ''}`);
        }
        // 은밀 강습 (pho_f4)
        if (isMelee && atkFf.includes('pho_f4')) {
          combat.ployNotes.push('[화력] 은밀 강습(Stealth Assault): 첫 주사위 해결 후 상대보다 먼저 2번째 주사위 즉시 연속 해결');
        }
        // 특수 탄약 SIA (pho_e4): 볼트 카빈 / 마크스맨 볼트 카빈 / 오큘러스 볼트 카빈
        if (isRanged && /(?:^볼트 카빈|마크스맨 볼트 카빈|오큘러스 볼트 카빈)/.test(pName)) {
          const siaSameOp = st.phoSiaTp === state.tp && st.phoSiaOpId === combat.attackerId;
          if (combat.phoSiaActive || siaSameOp) {
            combat.extraPiercing = Math.max(combat.extraPiercing || 0, 1);
            combat.ployNotes.push('[장비] 특수 탄약(SIA) 적용됨: 이번 TP 끝까지 관통 1(Piercing 1)');
          } else if (typeof hasTeamEquip === 'function' && hasTeamEquip(atkTeam, 'pho_e4')) {
            combat.ployActionBtns.push({ label: '특수 탄약 발동 (관통 1 · TP 종료까지)', fn: 'usePhoSiaInCombat()' });
          }
        }
        // 전투용 단검 안내
        if (isMelee && typeof hasTeamEquip === 'function' && hasTeamEquip(atkTeam, 'pho_e3')) {
          combat.ployNotes.push('[장비] 전투용 단검 보유: 근접 무기 목록에 5A 3+ 3/4 자동 추가됨');
        }
      }

      if (side === 'def') {
        // 복스브레이커 6" 재굴림 차단
        if ((defTeam.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'pho_inf_voxbreaker')) {
          const voxOn = !!combat.ployConds.pho_vox_6in;
          combat.ployCondChips.push({ key: 'pho_vox_6in', label: '복스브레이크 6" 내 (적 공격·방어 재굴림 차단)', active: voxOn });
          if (voxOn) {
            combat.blockRerollOnes = true;
            combat.ployNotes.push('[요원 능력] 복스브레이크: 6" 내 적은 공격·방어 주사위 재굴림 불가');
          }
        }
        // 초인적 생리학 (pho_f3)
        if (isRanged && defFf.includes('pho_f3')) {
          combat.promoteDefSaveToCrit += 1;
          combat.ployNotes.push('[화력] 초인적 생리학(Transhuman): 일반 방어 성공 1개 → 결정적 방호 승격');
        }
      }
    }
  };

  const EQUIP_WEAPONS_IMP1 = {
    phobos_strike_team: function (list, team, op, mode, addIfMissing) {
      if (mode === 'melee' && typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'pho_e3')) {
        addIfMissing({ name: '전투용 단검 (전용 장비)', atk: 5, hit: '3+', dmg: '3/4', wr: '-', _equipId: 'pho_e3' });
      }
    }
  };

  // ==========================================================================
  // 13. 트래커 인터랙티브 배너 / TP 리셋 / 전략 포석 알림 / 로스터 검증
  // ==========================================================================
  const TRACKER_BANNER_IMP1 = {
    imperial_navy_breachers: function (team, teamKey) {
      const st = extGetStore(team);
      const bcUsed = !!st.inbBreachUsed;
      const ord = st.inbOrder || '';
      const sgtAlive = (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'inb_sergeant');
      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between gap-1" style="background:rgba(2,132,199,0.15);border:1px solid rgba(2,132,199,0.55);border-radius:10px;padding:5px 8px;flex-wrap:wrap;">
            <div class="flex items-center gap-1" style="flex-wrap:wrap;">
              <button type="button" class="rule-pill rule-pill-cyan" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','진공 장갑',event)">${ktFactionTokenSvg('inb_breach', 15)}<span>진공 장갑 ?</span></button>
              <button type="button" class="status-chip ${bcUsed ? '' : 'on-orange'}" onclick="extSetOption('${teamKey}','inbBreachUsed','used',true)">돌파·소탕 ${bcUsed ? '완료' : '준비(TP1회)'}</button>
            </div>
            <div class="flex items-center gap-1">
              <button type="button" class="status-chip ${ord === 'attack' ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','inbOrder','attack',true)">${ktFactionTokenSvg('inb_attack', 13)} 공격명령</button>
              <button type="button" class="status-chip ${ord === 'defence' ? 'on-cyan' : ''}" onclick="extSetOption('${teamKey}','inbOrder','defence',true)">${ktFactionTokenSvg('inb_defence', 13)} 방어명령</button>
            </div>
          </div>
          <div style="font-size:10px;color:#cbd5e1;padding:0 4px;">
            ${ord === 'attack' ? '<b>공격 명령 활성:</b> 마커 3" 내 무기 집요(Ceaseless)' : (ord === 'defence' ? '<b>방어 명령 활성:</b> 마커 3" 내 사격 방어 선택 눈 전부 재굴림' : `명령 마커 미배치 · 서전트 ${sgtAlive ? '생존(명령 0 CP)' : '부재(1 CP)'}`)}
          </div>
        </div>`;
    },

    novitiates: function (team, teamKey) {
      const st = extGetStore(team);
      const fp = typeof st.faith === 'number' ? st.faith : 0;
      const alive = (team.operatives || []).filter(o => o.currentWounds > 0).length;
      const tpGain = Math.ceil(alive / 2);
      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between gap-2" style="background:rgba(190,18,60,0.16);border:1px solid rgba(190,18,60,0.55);border-radius:10px;padding:5px 8px;">
            <div class="flex items-center gap-1" style="flex-wrap:wrap;">
              <button type="button" class="rule-pill rule-pill-red" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','신앙의 기적',event)">${ktFactionTokenSvg('nov_faith', 16)}<span>신앙 ${fp} FP ?</span></button>
              <span class="mono" style="font-size:10px;color:#fecdd3;">인도1 · 축복2 · 개입3</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','faith',-1,0,99,'신앙 포인트')">-</button>
              <button type="button" class="btn btn-xs btn-ghost-orange" style="min-height:26px;padding:2px 6px;" onclick="novAddTpFaith('${teamKey}')" title="생존 아군 절반(올림)만큼 FP 추가">+${tpGain}</button>
              <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','faith',1,0,99,'신앙 포인트')">+</button>
            </div>
          </div>
        </div>`;
    },

    phobos_strike_team: function (team, teamKey) {
      const st = extGetStore(team);
      const infAlive = (team.operatives || []).filter(o => o.currentWounds > 0 && /^pho_inf_/.test(String(o.tplKey || ''))).length;
      const hasVet = (team.operatives || []).some(o => o.tplKey === 'pho_inf_veteran');
      const vetRules = Array.isArray(st.phoVetCustom) ? st.phoVetCustom : [];
      const customChoices = ['균형', '살상 5+', '결정적 관통 1', '파쇄', '포화'];
      const vanUsed = !!st.phoVanguardUsed;
      const vetRow = hasVet ? `
        <div class="flex items-center gap-1 mt-1" style="overflow-x:auto;padding-bottom:2px;">
          <span class="badge badge-cyan shrink-0">커스텀 카빈 ${vetRules.length}/2</span>
          ${customChoices.map(r => `<button type="button" class="status-chip ${vetRules.includes(r) ? 'on-orange' : ''}" onclick="extToggleMultiOption('${teamKey}','phoVetCustom','${r}',2)">${r}</button>`).join('')}
        </div>` : '';
      return `
        <div>
          <div class="flex items-center justify-between gap-1" style="background:rgba(14,165,233,0.15);border:1px solid rgba(14,165,233,0.55);border-radius:10px;padding:5px 8px;flex-wrap:wrap;">
            <div class="flex items-center gap-1" style="flex-wrap:wrap;">
              <button type="button" class="rule-pill rule-pill-cyan" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','옴니-스크램블러(인필트레이터)',event)">${ktFactionTokenSvg('pho_omni', 15)}<span>옴니 지연 ${infAlive}명 ?</span></button>
              <button type="button" class="rule-pill rule-pill-orange" onclick="openRulePopup('trait','아스타르테스(포보스)',event)">은폐 대응 ?</button>
            </div>
            <button type="button" class="status-chip ${vanUsed ? '' : 'on-cyan'}" onclick="extSetOption('${teamKey}','phoVanguardUsed','used',true)">선봉대 AP-1 ${vanUsed ? '완료' : '준비'}</button>
          </div>
          ${vetRow}
        </div>`;
    }
  };

  const TP_RESET_IMP1 = {
    imperial_navy_breachers: function (team, nextTp, prescNotes, who) {
      const st = extGetStore(team);
      st.inbBreachUsed = '';
      st.inbOrder = '';
      if (Array.isArray(prescNotes)) prescNotes.push(`${who} 브리처: 돌파 및 소탕 초기화 · 명령 마커 제거`);
    },
    novitiates: function (team, nextTp, prescNotes, who) {
      const st = extGetStore(team);
      const alive = (team.operatives || []).filter(o => o.currentWounds > 0).length;
      const gain = Math.ceil(alive / 2);
      st.faith = (typeof st.faith === 'number' ? st.faith : 0) + gain;
      if (Array.isArray(prescNotes)) prescNotes.push(`${who} 노비티에이트 신앙 +${gain} FP 획득 (현재 ${st.faith} FP)`);
    },
    phobos_strike_team: function (team, nextTp, prescNotes, who) {
      const st = extGetStore(team);
      st.phoVanguardUsed = '';
      if (st.phoSiaTp && st.phoSiaTp < nextTp) {
        st.phoSiaOpId = '';
        st.phoSiaTp = 0;
      }
      if (Array.isArray(prescNotes)) prescNotes.push(`${who} 포보스: 선봉대(TP 1회) 초기화 · 컴스맨 전략 감시(4+ +1CP) 체크`);
    }
  };

  const GAMBIT_NOTES_IMP1 = {
    imperial_navy_breachers: function (team, who) {
      const sgtAlive = (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'inb_sergeant');
      return `${who} 브리처: [공격 명령] 또는 [방어 명령] 마커 배치 (${sgtAlive ? '<b>서전트 생존 0 CP</b>' : '1 CP'}) · [돌파 및 소탕] TP 1회 준비`;
    },
    novitiates: function (team, who) {
      const st = extGetStore(team);
      const alive = (team.operatives || []).filter(o => o.currentWounds > 0).length;
      return `${who} 노비티에이트 신앙 포인트: <b>${st.faith || 0} FP</b> (매 TP 준비 시 +${Math.ceil(alive / 2)} FP 자동 지급)`;
    },
    phobos_strike_team: function (team, who) {
      const infAlive = (team.operatives || []).filter(o => o.currentWounds > 0 && /^pho_inf_/.test(String(o.tplKey || ''))).length;
      const commsAlive = (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'pho_inf_comms');
      const notes = [];
      if (infAlive > 0) notes.push(`${who} 포보스 전략 포석 [옴니-스크램블러]: 적 1명 지정 → 상대가 <b>${infAlive}명</b> 활성화 완료 전까지 행동 불가`);
      if (commsAlive) notes.push(`${who} 인필트레이터 컴스맨 [전략 감시]: 적 장악 범위 밖이면 1D6 4+ 시 <b>+1 CP</b>`);
      return notes;
    }
  };

  const ROSTER_CHECK_IMP1 = {
    imperial_navy_breachers: function (f, tpl, key, draftObj, isAdd) {
      if (!isAdd) return '';
      const cnts = draftObj.counts || {};
      const gunnerKeys = ['inb_gunner_plasma', 'inb_gunner_melta', 'inb_gunner_las'];
      if (gunnerKeys.includes(key)) {
        const gCnt = gunnerKeys.reduce((acc, k) => acc + (cnts[k] || 0), 0);
        if (gCnt >= 2) return '공식 규칙: 나비스 거너는 서로 다른 화기로 최대 2명까지만 편성할 수 있습니다.';
      }
      if (key === 'inb_cat' && !(cnts.inb_surveyor > 0)) {
        return '공식 규칙: C.A.T. 유닛을 편성하려면 먼저 [나비스 서베이어]를 포함해야 합니다.';
      }
      if (key === 'inb_gheistskull' && !(cnts.inb_void_jammer > 0)) {
        return '공식 규칙: 가이스트스컬을 편성하려면 먼저 [나비스 보이드-재머]를 포함해야 합니다.';
      }
      // 10슬롯(리더 제외) 한도 계산 (C.A.T. & 가이스트스컬 각 0.5슬롯)
      let slotsUsed = 0;
      Object.entries(cnts).forEach(([k, c]) => {
        if (!c) return;
        slotsUsed += (k === 'inb_cat' || k === 'inb_gheistskull') ? (c * 0.5) : c;
      });
      const addCost = (key === 'inb_cat' || key === 'inb_gheistskull') ? 0.5 : 1;
      if (slotsUsed + addCost > 10.001) {
        return '공식 규칙: 12명 편성은 C.A.T. 유닛과 가이스트스컬(각 0.5슬롯)을 모두 포함할 때만 가능합니다 (총 10슬롯 한도).';
      }
      return '';
    }
  };

  // ==========================================================================
  // 14. 통합 등록
  // ==========================================================================
  registerFactionPack({
    weapons: W_IMP1,
    icons: ICONS_IMP1,
    factions: FACTIONS_IMP1,
    traits: TRAITS_IMP1,
    optionSummaries: OPTION_SUMMARIES_IMP1,
    weaponRulePatterns: WEAPON_RULE_PATTERNS_IMP1,
    combatAbilities: COMBAT_ABILITIES_IMP1,
    archetypes: ARCHETYPES_IMP1,
    guides: GUIDES_IMP1,
    tagGlossary: TAG_GLOSSARY_IMP1,
    roleGuides: ROLE_GUIDES_IMP1,
    ploys: PLOYS_IMP1,
    tokens: TOKENS_IMP1,
    tokenGuides: TOKEN_GUIDES_IMP1,
    combat: COMBAT_IMP1,
    equipWeapons: EQUIP_WEAPONS_IMP1,
    trackerBanner: TRACKER_BANNER_IMP1,
    tpReset: TP_RESET_IMP1,
    gambitNotes: GAMBIT_NOTES_IMP1,
    rosterCheck: ROSTER_CHECK_IMP1
  });
})();

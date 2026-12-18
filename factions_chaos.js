/* ============================================================================
   KILL TEAM 3RD (KT24) v6.70 - 카오스 확장 팩션 4종 통합 모듈 (factions_chaos.js)
   1) 블러디드 (Blooded · 26.10 에라타)
   2) 카오스 컬트 (Chaos Cult · 26.11 에라타)
   3) 고어몽거 (Goremongers · 26.08 에라타)
   4) 워프코븐 (Warpcoven · 26.11 에라타)
   ============================================================================ */

(function () {
  if (typeof registerFactionPack !== 'function') return;

  // ==========================================================================
  // 1. 무기 데이터 (W_CHAOS)
  // ==========================================================================
  const W_CHAOS = {
    // --- 블러디드 (Blooded) ---
    bldChieftainAuto: { name:'오토피스톨', type:'ranged', profiles:[{ name:'오토피스톨', atk:4, hit:'3+', dmg:'2/3', wr:'사거리 8"' }] },
    bldChieftainLas: { name:'라스피스톨', type:'ranged', profiles:[{ name:'라스피스톨', atk:4, hit:'3+', dmg:'2/3', wr:'사거리 8"' }] },
    bldChieftainBoltPistol: { name:'볼트 피스톨', type:'ranged', profiles:[{ name:'볼트 피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8"' }] },
    bldChieftainBoltgun: { name:'볼트건', type:'ranged', profiles:[{ name:'볼트건', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },
    bldChieftainPlasma: { name:'플라즈마 피스톨', type:'ranged', profiles:[
      { name:'플라즈마 피스톨 (표준)', atk:4, hit:'3+', dmg:'3/5', wr:'사거리 8", 관통 1' },
      { name:'플라즈마 피스톨 (과충전)', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 8", 과열, 살상 5+, 관통 1' }
    ]},
    bldChieftainBayonet: { name:'총검', type:'melee', profiles:[{ name:'총검', atk:3, hit:'3+', dmg:'2/3', wr:'-' }] },
    bldChieftainChainsword: { name:'체인소드', type:'melee', profiles:[{ name:'체인소드', atk:4, hit:'3+', dmg:'4/5', wr:'-' }] },
    bldChieftainImpBlade: { name:'조악한 칼날', type:'melee', profiles:[{ name:'조악한 칼날', atk:4, hit:'3+', dmg:'2/3', wr:'-' }] },
    bldChieftainPowerWeapon: { name:'파워 웨폰', type:'melee', profiles:[{ name:'파워 웨폰', atk:4, hit:'3+', dmg:'4/6', wr:'살상 5+' }] },
    bldDiabolyk: { name:'다이아볼릭 밤', type:'ranged', profiles:[{ name:'다이아볼릭 밤', atk:4, hit:'3+', dmg:'4/3', wr:'사거리 6", 폭발 2", 궤멸 2, 한도 1, 중화기 (재배치 한정), 관통 1, 포화' }] },
    bldGrenFrag: { name:'프래그 수류탄 (척탄병)', type:'ranged', profiles:[{ name:'프래그 수류탄 (척탄병)', atk:4, hit:'3+', dmg:'2/4', wr:'사거리 6", 폭발 2", 포화' }] },
    bldGrenKrak: { name:'크랙 수류탄 (척탄병)', type:'ranged', profiles:[{ name:'크랙 수류탄 (척탄병)', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 6", 관통 1, 포화' }] },
    bldLasgun: { name:'라스건', type:'ranged', profiles:[{ name:'라스건', atk:4, hit:'4+', dmg:'2/3', wr:'-' }] },
    bldBayonet: { name:'총검', type:'melee', profiles:[{ name:'총검', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },
    bldButcherCleaver: { name:'파워 웨폰 & 클리버', type:'melee', profiles:[{ name:'파워 웨폰 & 클리버', atk:4, hit:'3+', dmg:'4/6', wr:'집요, 살상 5+, 피의 공물*' }] },
    bldStimmNeedle: { name:'스팀 니들', type:'melee', profiles:[{ name:'스팀 니들', atk:3, hit:'5+', dmg:'1/4', wr:'살상 5+' }] },
    bldEnforcerBoltPistol: { name:'볼트 피스톨', type:'ranged', profiles:[{ name:'볼트 피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8"' }] },
    bldEnforcerPowerFist: { name:'파워 피스트', type:'melee', profiles:[{ name:'파워 피스트', atk:4, hit:'4+', dmg:'5/7', wr:'무자비' }] },
    bldSkinningBlades: { name:'가죽 벗기기 칼날', type:'melee', profiles:[{ name:'가죽 벗기기 칼날', atk:4, hit:'3+', dmg:'3/4', wr:'집요, 잠복*' }] },
    bldFlamer: { name:'플레이머', type:'ranged', profiles:[{ name:'플레이머', atk:4, hit:'2+', dmg:'3/3', wr:'사거리 8", 포화, 격류 2"' }] },
    bldGrenadeLauncher: { name:'그레네이드 런처', type:'ranged', profiles:[
      { name:'그레네이드 런처 (프래그)', atk:4, hit:'4+', dmg:'2/4', wr:'폭발 2"' },
      { name:'그레네이드 런처 (크랙)', atk:4, hit:'4+', dmg:'4/5', wr:'관통 1' }
    ]},
    bldMeltagun: { name:'멜타건', type:'ranged', profiles:[{ name:'멜타건', atk:4, hit:'4+', dmg:'6/3', wr:'사거리 6", 궤멸 4, 관통 2' }] },
    bldPlasmaGun: { name:'플라즈마 건', type:'ranged', profiles:[
      { name:'플라즈마 건 (표준)', atk:4, hit:'4+', dmg:'4/6', wr:'관통 1' },
      { name:'플라즈마 건 (과충전)', atk:4, hit:'4+', dmg:'5/6', wr:'과열, 살상 5+, 관통 1' }
    ]},
    bldOgrynMaulClaw: { name:'파워 몰 & 뮤턴트 클로', type:'melee', profiles:[{ name:'파워 몰 & 뮤턴트 클로', atk:4, hit:'3+', dmg:'5/6', wr:'파쇄, 충격' }] },
    bldLongLas: { name:'롱-라스', type:'ranged', profiles:[
      { name:'롱-라스 (기동)', atk:4, hit:'3+', dmg:'3/4', wr:'-' },
      { name:'롱-라스 (거치)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 1, 중화기 (질주 한정), 무성' }
    ]},
    bldHeavyClub: { name:'헤비 클럽', type:'melee', profiles:[{ name:'헤비 클럽', atk:4, hit:'3+', dmg:'4/4', wr:'무자비' }] },
    bldShotgun: { name:'샷건', type:'ranged', profiles:[{ name:'샷건', atk:4, hit:'3+', dmg:'3/3', wr:'사거리 6"' }] },
    bldBayonetShield: { name:'총검 & 방패', type:'melee', profiles:[{ name:'총검 & 방패', atk:3, hit:'3+', dmg:'2/3', wr:'방패*' }] },

    // --- 카오스 컬트 (Chaos Cult) ---
    ccDiabolicalStaveR: { name:'악마의 지팡이 (원거리)', type:'ranged', profiles:[{ name:'악마의 지팡이 (원거리)', atk:4, hit:'4+', dmg:'3/6', wr:'사거리 2", 혼미' }] },
    ccDiabolicalStaveM: { name:'악마의 지팡이 (근접)', type:'melee', profiles:[{ name:'악마의 지팡이 (근접)', atk:4, hit:'4+', dmg:'3/6', wr:'충격, 혼미' }] },
    ccPistol: { name:'피스톨', type:'ranged', profiles:[{ name:'피스톨', atk:4, hit:'4+', dmg:'2/3', wr:'사거리 8"' }] },
    ccCommuneBlade: { name:'코뮨 블레이드', type:'melee', profiles:[{ name:'코뮨 블레이드', atk:4, hit:'4+', dmg:'4/6', wr:'살상 5+' }] },
    ccBurningCenser: { name:'불타는 향로', type:'ranged', profiles:[{ name:'불타는 향로', atk:4, hit:'2+', dmg:'4/4', wr:'사거리 5", 포화, 격류 2"' }] },
    ccCrudeMelee3: { name:'조악한 근접 무기', type:'melee', profiles:[{ name:'조악한 근접 무기', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },
    ccCrudeMelee4: { name:'조악한 근접 무기', type:'melee', profiles:[{ name:'조악한 근접 무기', atk:4, hit:'4+', dmg:'2/3', wr:'-' }] },
    ccInfernalGaze: { name:'지옥의 응시', type:'ranged', profiles:[{ name:'지옥의 응시', atk:5, hit:'3+', dmg:'0/0', wr:'사이킥, 사거리 6", 궤멸 2, 살상 3+' }] },
    ccFists: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:3, hit:'5+', dmg:'1/2', wr:'-' }] },
    ccBlasphemous: { name:'신성모독 부속지', type:'melee', profiles:[{ name:'신성모독 부속지', atk:4, hit:'4+', dmg:'3/4', wr:'집요, 파쇄' }] },
    ccHideousMut: { name:'끔찍한 변이체', type:'melee', profiles:[{ name:'끔찍한 변이체', atk:5, hit:'4+', dmg:'4/5', wr:'집요, 파쇄' }] },

    // --- 고어몽거 (Goremongers) ---
    gmIconKhorne: { name:'코른의 성상', type:'ranged', profiles:[{ name:'코른의 성상', atk:4, hit:'2+', dmg:'4/4', wr:'사거리 8", 포화' }] },
    gmChainblade: { name:'체인블레이드', type:'melee', profiles:[{ name:'체인블레이드', atk:4, hit:'3+', dmg:'4/5', wr:'파쇄' }] },
    gmAutopistol: { name:'오토피스톨', type:'ranged', profiles:[{ name:'오토피스톨', atk:4, hit:'4+', dmg:'2/3', wr:'사거리 8"' }] },
    gmChainglaive: { name:'체인글레이브', type:'melee', profiles:[{ name:'체인글레이브', atk:4, hit:'3+', dmg:'4/5', wr:'파쇄' }] },
    gmRitualBlade: { name:'의식용 검', type:'melee', profiles:[{ name:'의식용 검', atk:4, hit:'3+', dmg:'3/5', wr:'의식*' }] },
    gmFleshskewerR: { name:'플레시스큐어 (원거리)', type:'ranged', profiles:[{ name:'플레시스큐어 (원거리)', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 8", 결정적 관통 1, 혼미, 끌기*' }] },
    gmFleshskewerM: { name:'플레시스큐어 (찌르기)', type:'melee', profiles:[{ name:'플레시스큐어 (찌르기)', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },
    gmDualPistolsR: { name:'쌍수 오토피스톨 (집중)', type:'ranged', profiles:[{ name:'쌍수 오토피스톨 (집중)', atk:4, hit:'3+', dmg:'2/2', wr:'사거리 8", 집요, 궤멸 1, 파쇄' }] },
    gmDualPistolsM: { name:'쌍수 오토피스톨 (영거리)', type:'melee', profiles:[{ name:'쌍수 오토피스톨 (영거리)', atk:4, hit:'3+', dmg:'3/4', wr:'집요, 파쇄' }] },
    gmGreatChainaxe: { name:'그레이트 체인액스', type:'melee', profiles:[{ name:'그레이트 체인액스', atk:4, hit:'3+', dmg:'5/6', wr:'무자비' }] },
    gmPickrippers: { name:'픽리퍼', type:'melee', profiles:[{ name:'픽리퍼', atk:4, hit:'3+', dmg:'4/5', wr:'파쇄' }] },

    // --- 워프코븐 (Warpcoven) ---
    wcDoombolt: { name:'둠볼트', type:'ranged', profiles:[{ name:'둠볼트', atk:4, hit:'3+', dmg:'4/2', wr:'사이킥, 궤멸 2, 살상 5+' }] },
    wcFluxblast: { name:'플럭스블래스트', type:'ranged', profiles:[{ name:'플럭스블래스트', atk:4, hit:'3+', dmg:'3/4', wr:'사이킥, 폭발 2", 파쇄' }] },
    wcFirestorm: { name:'파이어스톰', type:'ranged', profiles:[{ name:'파이어스톰', atk:5, hit:'4+', dmg:'2/3', wr:'사이킥, 포화, 저밀도 색적, 격류 2"' }] },
    wcMindburn: { name:'마인드번', type:'ranged', profiles:[{ name:'마인드번', atk:5, hit:'4+', dmg:'1/1', wr:'사이킥, 살상 5+, 포화, 저밀도 색적, 마인드번*' }] },
    wcInfernoPistol: { name:'인페르노 볼트 피스톨', type:'ranged', profiles:[{ name:'인페르노 볼트 피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8", 관통 1' }] },
    wcWarpflamePistol: { name:'워프플레임 피스톨', type:'ranged', profiles:[{ name:'워프플레임 피스톨', atk:4, hit:'2+', dmg:'3/3', wr:'사거리 6", 관통 1, 격류 1"' }] },
    wcForceStave: { name:'포스 스태프', type:'melee', profiles:[{ name:'포스 스태프', atk:4, hit:'3+', dmg:'4/6', wr:'사이킥, 충격' }] },
    wcKhopesh: { name:'프로스페린 코페시', type:'melee', profiles:[{ name:'프로스페린 코페시', atk:5, hit:'3+', dmg:'4/6', wr:'살상 5+' }] },
    wcSoulreaper: { name:'소울리퍼 캐논', type:'ranged', profiles:[
      { name:'소울리퍼 캐논 (집중)', atk:5, hit:'3+', dmg:'4/5', wr:'관통 1' },
      { name:'소울리퍼 캐논 (소사)', atk:4, hit:'3+', dmg:'4/5', wr:'관통 1, 격류 1"' }
    ]},
    wcWarpflamer: { name:'워프플레이머', type:'ranged', profiles:[{ name:'워프플레이머', atk:4, hit:'2+', dmg:'4/4', wr:'사거리 8", 포화, 관통 1, 격류 2"' }] },
    wcInfernoBoltgun: { name:'인페르노 볼트건', type:'ranged', profiles:[{ name:'인페르노 볼트건', atk:4, hit:'3+', dmg:'3/4', wr:'관통 1' }] },
    wcRubricFists: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:3, hit:'3+', dmg:'3/4', wr:'-' }] },
    wcTzGreataxe: { name:'잔고르 그레이트액스', type:'melee', profiles:[{ name:'잔고르 그레이트액스', atk:4, hit:'3+', dmg:'4/5', wr:'무자비, 살상 5+' }] },
    wcTzGreatblade: { name:'잔고르 그레이트블레이드', type:'melee', profiles:[{ name:'잔고르 그레이트블레이드', atk:4, hit:'3+', dmg:'4/5', wr:'살상 5+, 파쇄' }] },
    wcTzDagger: { name:'잔고르 대거', type:'melee', profiles:[{ name:'잔고르 대거', atk:4, hit:'4+', dmg:'3/5', wr:'-' }] },
    wcTzBlades: { name:'잔고르 블레이드', type:'melee', profiles:[{ name:'잔고르 블레이드', atk:4, hit:'4+', dmg:'4/5', wr:'균형' }] },
    wcTzBladeShield: { name:'잔고르 블레이드 & 방패', type:'melee', profiles:[{ name:'잔고르 블레이드 & 방패', atk:4, hit:'4+', dmg:'3/4', wr:'방패*' }] },
    wcTzAutopistol: { name:'오토피스톨', type:'ranged', profiles:[{ name:'오토피스톨', atk:4, hit:'4+', dmg:'2/3', wr:'사거리 8"' }] },
    wcTzChainsword: { name:'체인소드', type:'melee', profiles:[{ name:'체인소드', atk:4, hit:'4+', dmg:'4/5', wr:'-' }] }
  };

  // 워프코븐 소서러 공통 선택 슬롯 팩토리
  function makeWcSorcSlots() {
    return [{
      id: 'sidearm', label: '보조 무장 선택 (워프플레임 팀당 최대 1)', selected: 'khopesh',
      options: [
        { id: 'khopesh', label: '프로스페린 코페시 (근접 5A 살상 5+)', weapons: [W_CHAOS.wcKhopesh] },
        { id: 'inferno', label: '인페르노 볼트 피스톨 (사거리 8" 관통 1)', weapons: [W_CHAOS.wcInfernoPistol] },
        { id: 'warpflame', label: '워프플레임 피스톨 (사거리 6" 관통 1 격류 1")', weapons: [W_CHAOS.wcWarpflamePistol] }
      ]
    }];
  }

  // ==========================================================================
  // 2. 보조 인터랙티브 전역 핸들러 (배너 & 전투 버튼 연동)
  // ==========================================================================
  const CC_GIFTS = ['기형 날개', '질주', '키틴질', '뿔', '강인한 힘줄', '가시 돌기'];
  const GM_TANK_LEVELS = [
    { id: 'empty', label: '비어있음', short: '비움', color: '#94a3b8' },
    { id: 'half', label: '절반', short: '절반', color: '#f59e0b' },
    { id: 'full', label: '가득 참', short: '가득', color: '#ef4444' }
  ];
  const GM_SANGUAVITAE = ['원기 회복', '광증', '격노', '할퀴기', '쇄도', '분노'];
  const WC_BOONS = [
    '비물질 시야', '시간 보행', '워프의 메아리', '워프 팽창',
    '변이 부속지', '비물질 비행', '운명의 뒤틀림', '아스트랄 포격', '이머테리움의 주인'
  ];

  // 카오스 컬트: 라이브 변이(신도→뮤턴트→토먼트) 실행 모달
  window.ccOpenMutateModal = function (teamKey) {
    const team = state && state.teams && state.teams[teamKey];
    if (!team || team.factionId !== 'chaos_cult') return;
    const ops = team.operatives || [];
    const curMutants = ops.filter(o => o.currentWounds > 0 && o.tplKey === 'cc_mutant').length;
    const curTorments = ops.filter(o => o.currentWounds > 0 && o.tplKey === 'cc_torment').length;
    const st = extGetStore(team);
    const tpTorment = Number(st.ccTpTorment || 0);
    const tpLimit = state.tp <= 2 ? 2 : (state.tp === 3 ? 3 : 4);
    const tpUsed = Number(st.ccTpMutated || 0);

    const candidates = ops.filter(o => o.currentWounds > 0 && (o.tplKey === 'cc_devotee' || o.tplKey === 'cc_mutant'));
    if (!candidates.length) {
      if (typeof toastWarn === 'function') toastWarn('변이 가능한 생존 신도/뮤턴트가 없습니다.');
      return;
    }

    const btns = [];
    candidates.forEach(op => {
      const isDev = op.tplKey === 'cc_devotee';
      const targetName = isDev ? '카오스 뮤턴트' : '카오스 토먼트';
      const capBlocked = isDev ? (curMutants >= 5) : (curTorments >= 3 || tpTorment >= 2);
      btns.push({
        label: `${op.name} (${op.currentWounds}/${op.maxWounds}W) → ${targetName}${capBlocked ? ' [한도 도달]' : ''}`,
        cls: isDev ? 'btn-orange' : 'btn-red',
        onClick: () => {
          if (capBlocked) {
            if (typeof toastWarn === 'function') toastWarn(isDev ? '뮤턴트는 동시에 최대 5명까지 가능합니다.' : '토먼트는 동시 최대 3명, TP당 최대 2회 변이 가능합니다.');
            return;
          }
          if (typeof pushUndo === 'function') pushUndo(`${op.name} 변이 (${targetName})`);
          const lost = Math.max(0, (op.maxWounds || 7) - (op.currentWounds || 0));
          if (isDev) {
            op.tplKey = 'cc_mutant';
            op.name = op.name.replace(/카오스 신도/g, '카오스 뮤턴트');
            if (!op.name.includes('뮤턴트')) op.name = `카오스 뮤턴트 (${op.name})`;
            op.role = '변이체';
            op.maxWounds = 7;
            op.currentWounds = Math.max(1, 7 - lost);
            op.fixedWeapons = clone([W_CHAOS.ccBlasphemous]);
            op.slots = [];
            op.triggers = {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['저주받은 변이체(미션+1AP)', '부자연스러운 재생(피해3+ 5+ -1)', '저주받은 선물(주)'],
              customAlert: '부자연스러운 재생: 피해 3 이상 시 D6 5+로 피해 -1 경감',
              customCond: '3 이상의 피해를 입었습니까? (5+ 피해 -1)'
            };
          } else {
            op.tplKey = 'cc_torment';
            op.name = op.name.replace(/카오스 뮤턴트/g, '카오스 토먼트');
            if (!op.name.includes('토먼트')) op.name = `카오스 토먼트 (${op.name})`;
            op.role = '대형 변이체';
            op.maxWounds = 13;
            op.currentWounds = Math.max(1, 13 - lost);
            op.fixedWeapons = clone([W_CHAOS.ccHideousMut]);
            op.slots = [];
            op.triggers = {
              fnp: 0, dr: 0, deathCheck: false, ignoreInj: false,
              tags: ['저주받은 토먼트(미션 불가)', '야수형(저밀도 은폐 불가)', '부자연스러운 재생(피해3+ 5+ -1)', '저주받은 선물(주+보조)'],
              customAlert: '부자연스러운 재생: 피해 3 이상 시 D6 5+로 피해 -1 경감',
              customCond: '3 이상의 피해를 입었습니까? (5+ 피해 -1)'
            };
            st.ccTpTorment = tpTorment + 1;
          }
          st.ccTpMutated = tpUsed + 1;
          if (typeof addBattleLog === 'function') addBattleLog(`[변이] ${op.name} 전환 완료 (잃은 체력 ${lost} 승계 → ${op.currentWounds}/${op.maxWounds}W)`);
          saveState();
          if (typeof renderTracker === 'function') renderTracker();
          if (typeof toast === 'function') toast(`${op.name} 변이 완료! (${op.currentWounds}/${op.maxWounds}W)`);
        }
      });
    });
    // D3+1 회복 옵션
    const wounded = ops.filter(o => o.currentWounds > 0 && o.currentWounds < o.maxWounds);
    if (wounded.length) {
      wounded.slice(0, 4).forEach(op => {
        btns.push({
          label: `변이 치유 (D3+1): ${op.name} (${op.currentWounds}/${op.maxWounds}W)`,
          cls: 'btn-emerald',
          onClick: () => {
            if (typeof pushUndo === 'function') pushUndo(`${op.name} 변이 회복`);
            const heal = rollD3() + 1;
            const prev = op.currentWounds;
            op.currentWounds = Math.min(op.maxWounds, op.currentWounds + heal);
            st.ccTpMutated = tpUsed + 1;
            if (typeof addBattleLog === 'function') addBattleLog(`[변이 회복] ${op.name} +${heal}W (${prev}→${op.currentWounds}W)`);
            saveState();
            if (typeof renderTracker === 'function') renderTracker();
            if (typeof toast === 'function') toast(`${op.name} 변이 치유 +${heal}W!`);
          }
        });
      });
    }
    btns.push({ label: '닫기', cls: '', onClick: () => {} });
    if (typeof openChoiceModal === 'function') {
      openChoiceModal(
        `변이 (Mutation · TP${state.tp} 포석 ${tpUsed}/${tpLimit})`,
        `현재 생존 뮤턴트 ${curMutants}/5 · 토먼트 ${curTorments}/3 (TP 토먼트 변이 ${tpTorment}/2)\n변이 시 기존 잃은 체력을 승계합니다.`,
        btns
      );
    }
  };

  // 고어몽거: 요원별 고어 탱크 관리 모달
  window.gmOpenTankModal = function (teamKey) {
    const team = state && state.teams && state.teams[teamKey];
    if (!team || team.factionId !== 'goremongers') return;
    const st = extGetStore(team);
    if (!st.gmOpTanks || typeof st.gmOpTanks !== 'object') st.gmOpTanks = {};
    const alive = (team.operatives || []).filter(o => o.currentWounds > 0);
    if (!alive.length) return;
    const cycle = { empty: 'half', half: 'full', full: 'empty' };
    const lblMap = { empty: '비어있음(0)', half: '절반(1)', full: '가득 참(2)' };
    const btns = alive.map(op => {
      const lv = st.gmOpTanks[op.id] || 'half';
      return {
        label: `${op.name}: [${lblMap[lv]}] → 터치해 변경`,
        cls: lv === 'full' ? 'btn-red' : (lv === 'half' ? 'btn-orange' : ''),
        onClick: () => {
          st.gmOpTanks[op.id] = cycle[lv] || 'half';
          st.gmTank = st.gmOpTanks[op.id];
          saveState();
          if (typeof renderTracker === 'function') renderTracker();
          if (typeof toast === 'function') toast(`${op.name} 고어 탱크 → ${lblMap[st.gmOpTanks[op.id]]}`);
          window.gmOpenTankModal(teamKey);
        }
      };
    });
    btns.push({ label: '완료', cls: 'btn-emerald', onClick: () => {} });
    if (typeof openChoiceModal === 'function') {
      openChoiceModal('고어 탱크 (Gore Tanks) 개별 관리', '시작 시 전원 [절반]. 처치(장악 범위/2" 내) 시 +1단계, 생구아비테 사용 시 -1단계입니다.', btns);
    }
  };

  // 워프코븐: 운명 자체가 내 무기 (2D6 예약) 굴리기
  window.wcRollFateDice = function (teamKey) {
    const team = state && state.teams && state.teams[teamKey];
    if (!team) return;
    const st = extGetStore(team);
    const d1 = rollD6(), d2 = rollD6();
    st.wcFateDice = [d1, d2];
    const sum = d1 + d2;
    saveState();
    if (typeof renderTracker === 'function') renderTracker();
    if (typeof addBattleLog === 'function') addBattleLog(`[운명 자체가 내 무기] 2D6 예약: [${d1}, ${d2}] (합계 ${sum}${sum < 9 ? ' · 1회 사용 시 나머지 폐기' : ' · 9+ 둘 다 사용 가능'})`);
    if (typeof toast === 'function') toast(`운명 주사위 [${d1}, ${d2}] (합 ${sum}${sum < 9 ? ' · 1회 한정' : ' · 2회 가능'})`);
  };

  // 워프코븐: 비전 로브 (TP당 1회 치명→일반 피해 전환)
  window.wcUseArcaneRobesInCombat = function () {
    extUseEquipFlagInCombat('wcArcaneRobesUsed', 'wc_e3', 'def', '비전 로브 (치명 피해 → 일반 피해 전환)');
  };

  // 고어몽거: 카오스 인장 (TP당 1회 관통 -1)
  window.gmUseChaosSigilInCombat = function () {
    extUseEquipFlagInCombat('gmChaosSigilUsed', 'gm_e3', 'def', '카오스 인장 (상대 관통 -1)');
  };

  // 카오스 컬트: 불경한 부적 (TP당 1회 사격 일반 방어→치명 방어)
  window.ccUseUnholyTalismanInCombat = function () {
    if (typeof combat === 'undefined' || !combat || combat.mode !== 'ranged' || combat.ccUnholyUsed) return;
    extUseEquipFlagInCombat('ccUnholyUsed', 'cc_e3', 'def', '불경한 부적 (일반 방어 1개 → 치명 방어)');
    if (combat.defRolled && Array.isArray(combat.defDice)) {
      const hit = combat.defDice.find(d => !d.discarded && d.res === 'hit');
      if (hit) {
        hit.res = 'crit';
        hit.rerolled = true;
        if (typeof calcShootingDamage === 'function') calcShootingDamage();
        if (typeof renderCombat === 'function') renderCombat();
      }
    }
  };

  // ==========================================================================
  // 3. 팩션 팩 등록 (registerFactionPack)
  // ==========================================================================
  registerFactionPack({
    weapons: W_CHAOS,

    // --- 36x36 SVG 엠블럼 ---
    icons: {
      blooded: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 3 L21.5 11.5 L30.5 7.5 L25.5 15.5 L33.5 18 L25.5 20.5 L30.5 28.5 L21.5 24.5 L18 33 L14.5 24.5 L5.5 28.5 L10.5 20.5 L2.5 18 L10.5 15.5 L5.5 7.5 L14.5 11.5 Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="18" cy="17.5" r="5.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/>
        <circle cx="16.2" cy="16.8" r="1.1" fill="currentColor"/>
        <circle cx="19.8" cy="16.8" r="1.1" fill="currentColor"/>
        <path d="M15.8 20.8 H20.2 M18 19.6 V22" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
      </svg>`,
      chaos_cult: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 32 L5 8 H31 Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" fill="currentColor" fill-opacity="0.14"/>
        <path d="M12 7 C11.5 3.5 14 2.5 15.5 5.5 M24 7 C24.5 3.5 22 2.5 20.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M13 15 C14.5 12.2 21.5 12.2 23 15 C22 19.2 19.8 22.8 18 24.5 C16.2 22.8 14 19.2 13 15 Z" stroke="currentColor" stroke-width="1.6" fill="currentColor" fill-opacity="0.25"/>
        <circle cx="16" cy="15.8" r="1.2" fill="currentColor"/>
        <circle cx="20" cy="15.8" r="1.2" fill="currentColor"/>
        <path d="M18 17.5 V22.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,
      goremongers: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 6 H27 L24 12 H12 Z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M18 6 V31 M11 18 H25 M13 25 H23" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M8 13 L12 18 L8 23 M28 13 L24 18 L28 23" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M15 31 L18 26 L21 31" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>`,
      warpcoven: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="18" cy="18" r="12.5" stroke="currentColor" stroke-width="1.7" stroke-dasharray="4 2"/>
        <path d="M18 4 C22 9 25 13.5 25 18 C25 22.5 21.8 26.2 18 26.2 C14.2 26.2 11 22.5 11 18 C11 13.5 14 9 18 4 Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/>
        <path d="M12.5 18 C14.4 15.2 16.2 14.3 18 14.3 C19.8 14.3 21.6 15.2 23.5 18 C21.6 20.8 19.8 21.7 18 21.7 C16.2 21.7 14.4 20.8 12.5 18 Z" stroke="currentColor" stroke-width="1.5"/>
        <circle cx="18" cy="18" r="2" fill="currentColor"/>
        <path d="M14 29 L18 33 L22 29" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },

    // --- 팩션 로스터 데이터 ---
    factions: {
      // 1) 블러디드 (Blooded)
      blooded: {
        id: 'blooded', army: 'chaos', name: '블러디드', eng: 'Blooded', tag: '반역자 방위군', color: '#b91c1c',
        minSize: 12, maxSize: 14, leaderMode: 'fixed',
        ruleSummary: '블러디드 토큰(정확 1 · 4명 이상 시 신들의 시선 → 결정적 1 자동 보전) · 오그린/집행관 지원',
        ruleText: '반역자 족장(필수) + 주 목록 9명 + 보조 4선택(집행관·오그린 각 2선택 / 트루퍼 1선택 · 총 12~14명 · 거너+저격수 최대 3 · 플라즈마 최대 1)',
        recommended: [
          'bld_chieftain', 'bld_enforcer', 'bld_ogryn', 'bld_grenadier', 'bld_butcher',
          'bld_commsman', 'bld_corpseman', 'bld_flenser', 'bld_gunner_plasma',
          'bld_gunner_melta', 'bld_sharpshooter', 'bld_trench_sweeper'
        ],
        leaders: [{
          key: 'bld_chieftain', name: '반역자 족장', role: '리더', w: 8, apl: 2, sv: '5+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['블러디드', '피의 성상(토큰 회수)', '힘으로 이끌라(신들의 시선)'], customAlert: '', customCond: '' },
          slots: [{
            id: 'kit', label: '공식 합법 무장 조합 (플라즈마 팀당 최대 1)', selected: 'bolt_chain',
            options: [
              { id: 'bolt_chain', label: '볼트 피스톨 & 체인소드', weapons: [W_CHAOS.bldChieftainBoltPistol, W_CHAOS.bldChieftainChainsword] },
              { id: 'auto_power', label: '오토피스톨 & 파워 웨폰', weapons: [W_CHAOS.bldChieftainAuto, W_CHAOS.bldChieftainPowerWeapon] },
              { id: 'las_power', label: '라스피스톨 & 파워 웨폰', weapons: [W_CHAOS.bldChieftainLas, W_CHAOS.bldChieftainPowerWeapon] },
              { id: 'auto_chain', label: '오토피스톨 & 체인소드', weapons: [W_CHAOS.bldChieftainAuto, W_CHAOS.bldChieftainChainsword] },
              { id: 'las_chain', label: '라스피스톨 & 체인소드', weapons: [W_CHAOS.bldChieftainLas, W_CHAOS.bldChieftainChainsword] },
              { id: 'boltgun_bay', label: '볼트건 & 총검', weapons: [W_CHAOS.bldChieftainBoltgun, W_CHAOS.bldChieftainBayonet] },
              { id: 'plasma_imp', label: '플라즈마 피스톨 & 조악한 칼날 (플라즈마1)', weapons: [W_CHAOS.bldChieftainPlasma, W_CHAOS.bldChieftainImpBlade] }
            ]
          }], fixedWeapons: []
        }],
        pool: [
          { key: 'bld_enforcer', name: '반역자 집행관 (2선택)', role: '지휘/근접', w: 9, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: true, tags: ['2선택 요원', '가혹한 규율가(6" 부상 무시)', '강제 집행(1AP 무료 행동)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldEnforcerBoltPistol, W_CHAOS.bldEnforcerPowerFist] },
          { key: 'bld_ogryn', name: '반역자 오그린 (2선택)', role: '괴수 탱커', w: 16, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['2선택 요원', '근육의 산사태(돌격 D3)', '약물 강화(APL·충격·혼미 면역)', '야수형(저밀도 은폐 불가)', '둔한 지능(미션+1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldOgrynMaulClaw] },
          { key: 'bld_grenadier', name: '유황 척탄병', role: '폭발물', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: true, ignoreInj: false, tags: ['척탄병(무료 수류탄·명중+1)', '폭발적 최후(2" D3+2/D6+2)'], customAlert: '폭발적 최후: 무력화 시 제거 전 2D6(장악 범위 내 1D6) 중 4+ 시 2" 내 모든 요원에게 D3+2 피해 (다이아볼릭 밤 미사용 시 D6+2)', customCond: '유황 척탄병이 무력화되었습니까? 폭발적 최후를 발동하시겠습니까?' },
            slots: [], fixedWeapons: [W_CHAOS.bldDiabolyk, W_CHAOS.bldLasgun, W_CHAOS.bldGrenFrag, W_CHAOS.bldGrenKrak, W_CHAOS.bldBayonet] },
          { key: 'bld_butcher', name: '반역자 도살자', role: '근접 딜러', w: 8, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['불경한 자양(처치 시 D3 회복)', '피의 공물(치명 시 토큰+1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldButcherCleaver] },
          { key: 'bld_commsman', name: '반역자 통신병', role: '통신 지원', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['신호(6" APL+1 · 오그린 제외)', '신성모독 작동(1AP 토큰+1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldLasgun, W_CHAOS.bldBayonet] },
          { key: 'bld_corpseman', name: '반역자 시체처리병', role: '스팀 버퍼', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['정기 투여(전투 전 스팀 1명)', '스팀 투여(회복2D3/광폭/강화)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldLasgun, W_CHAOS.bldBayonet, W_CHAOS.bldStimmNeedle] },
          { key: 'bld_flenser', name: '반역자 가죽벗김이', role: '은폐 암살', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: true, ignoreInj: false, tags: ['비참한 집념(은폐 돌격·사망 타격)', '잠복(지형 인접 살상 5+)'], customAlert: '비참한 집념: 근접전 중 무력화 시 제거 전 미해결 성공 1개로 최후의 타격 가능', customCond: '근접전 중 무력화되었고 미해결 성공이 남아있습니까?' },
            slots: [], fixedWeapons: [W_CHAOS.bldSkinningBlades] },
          { key: 'bld_gunner_plasma', name: '반역자 거너 (플라즈마)', role: '특수화기', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['블러디드', '특수화기(최대 3 · 플라즈마 1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldPlasmaGun, W_CHAOS.bldBayonet] },
          { key: 'bld_gunner_melta', name: '반역자 거너 (멜타)', role: '특수화기', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['블러디드', '특수화기(최대 3)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldMeltagun, W_CHAOS.bldBayonet] },
          { key: 'bld_gunner_grenade', name: '반역자 거너 (유탄)', role: '특수화기', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['블러디드', '특수화기(최대 3)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldGrenadeLauncher, W_CHAOS.bldBayonet] },
          { key: 'bld_gunner_flamer', name: '반역자 거너 (화염)', role: '특수화기', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['블러디드', '특수화기(최대 3)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldFlamer, W_CHAOS.bldBayonet] },
          { key: 'bld_sharpshooter', name: '반역자 저격수', role: '저격', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['위장 망토', '피로 속삭인 이름(표적 시선)', '특수화기(최대 3)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldLongLas, W_CHAOS.bldBayonet] },
          { key: 'bld_thug', name: '반역자 폭력배', role: '전선 탱커', w: 7, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 1, drMinDmg: 3, deathCheck: false, ignoreInj: false, tags: ['질긴 맷집(일반피해3+ -1)'], customAlert: '질긴 맷집: 일반 피해 3 이상 피격 시 피해 -1 (강화 스팀과 비누적 · 26.10)', customCond: '일반 피해 3 이상의 공격을 받았습니까?' },
            slots: [], fixedWeapons: [W_CHAOS.bldHeavyClub] },
          { key: 'bld_trench_sweeper', name: '참호 소탕병', role: '방패 돌격', w: 9, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['방패 막기(2개)', '방패 태세(M-2"·방어 전체 재굴림)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldShotgun, W_CHAOS.bldBayonetShield] },
          { key: 'bld_trooper', name: '반역자 트루퍼', role: '보병 (GA2)', w: 7, apl: 2, sv: '5+', m: '6"', duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['GA2', '블러디드'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.bldLasgun, W_CHAOS.bldBayonet] }
        ]
      },

      // 2) 카오스 컬트 (Chaos Cult)
      chaos_cult: {
        id: 'chaos_cult', army: 'chaos', name: '카오스 컬트', eng: 'Chaos Cult', tag: '다크 코뮨', color: '#991b1b',
        minSize: 14, maxSize: 14, leaderMode: 'fixed',
        ruleSummary: '변이(신도→뮤턴트 최대5→토먼트 최대3 · TP당 2/2/3/4회) · 저주받은 선물 6종(주+보조)',
        ruleText: '고정 편성 14명: 선동가(1) + 축복받은 칼날(2) + 아이코나크(1) + 마인드위치(1) + 카오스 신도(9) · 전투 중 변이로 뮤턴트/토먼트 전환',
        recommended: [
          'cc_demagogue', 'cc_blessed_blade', 'cc_blessed_blade', 'cc_iconarch', 'cc_mindwitch',
          'cc_devotee', 'cc_devotee', 'cc_devotee', 'cc_devotee', 'cc_devotee',
          'cc_devotee', 'cc_devotee', 'cc_devotee', 'cc_devotee'
        ],
        leaders: [{
          key: 'cc_demagogue', name: '컬트 선동가', role: '리더 (다크 코뮨)', w: 8, apl: 2, sv: '5+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['다크 코뮨', '학살 선동(9" 무료 근접)', '긴급 선동(9" 무료 3"돌격/질주)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_CHAOS.ccDiabolicalStaveR, W_CHAOS.ccPistol, W_CHAOS.ccDiabolicalStaveM]
        }],
        pool: [
          { key: 'cc_blessed_blade', name: '축복받은 칼날', role: '호위 (다크 코뮨)', w: 8, apl: 2, sv: '5+', m: '6"', duplicate: true, maxCount: 2,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['다크 코뮨', '베어 넘기기(적 후퇴 D3+1/2D3+2)', '일심동체(6" 동시 운용)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.ccCommuneBlade] },
          { key: 'cc_iconarch', name: '아이코나크', role: '사이커/깃발', w: 8, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['다크 코뮨', '사이커', '아이콘(APL+1)', '파멸의 성상(4" 활력/부패)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.ccBurningCenser, W_CHAOS.ccPistol, W_CHAOS.ccCrudeMelee3] },
          { key: 'cc_mindwitch', name: '마인드위치', role: '사이커 (다크 코뮨)', w: 8, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['다크 코뮨', '사이커', '극악의 홍수(적 APL-1)', '사악한 소용돌이(장악 범위 1피해)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.ccInfernalGaze, W_CHAOS.ccFists] },
          { key: 'cc_devotee', name: '카오스 신도', role: '신도 (GA2)', w: 7, apl: 2, sv: '5+', m: '6"', duplicate: true, maxCount: 9,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['GA2', '변이 대상(처치 시 즉시 변이)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.ccPistol, W_CHAOS.ccCrudeMelee4] },
          { key: 'cc_mutant', name: '카오스 뮤턴트 (변이 형태)', role: '변이체', w: 7, apl: 2, sv: '5+', m: '6"', duplicate: true, maxCount: 5,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['저주받은 변이체(미션+1AP)', '부자연스러운 재생(피해3+ 5+ -1)', '저주받은 선물(주)'], customAlert: '부자연스러운 재생: 피해 3 이상 시 D6 5+로 피해 -1 경감', customCond: '3 이상의 피해를 입었습니까? (5+ 피해 -1)' },
            slots: [], fixedWeapons: [W_CHAOS.ccBlasphemous] },
          { key: 'cc_torment', name: '카오스 토먼트 (변이 형태)', role: '대형 변이체', w: 13, apl: 2, sv: '5+', m: '6"', duplicate: true, maxCount: 3,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['저주받은 토먼트(미션 불가)', '야수형(저밀도 은폐 불가)', '부자연스러운 재생(피해3+ 5+ -1)', '저주받은 선물(주+보조)'], customAlert: '부자연스러운 재생: 피해 3 이상 시 D6 5+로 피해 -1 경감', customCond: '3 이상의 피해를 입었습니까? (5+ 피해 -1)' },
            slots: [], fixedWeapons: [W_CHAOS.ccHideousMut] }
        ]
      },

      // 3) 고어몽거 (Goremongers)
      goremongers: {
        id: 'goremongers', army: 'chaos', name: '고어몽거', eng: 'Goremongers', tag: '코른 광신도', color: '#dc2626',
        minSize: 8, maxSize: 8, leaderMode: 'fixed',
        ruleSummary: '코른의 룬(사격 1회당 최대 8피해 상한) · 고어 탱크(비움/절반/가득) · 생구아비테 6종',
        ruleText: '블러드 헤럴드(필수) + 7명 선택 (총 8명 · 아스피런트 제외 각 1명 제한)',
        recommended: [
          'gm_blood_herald', 'gm_bloodtaker', 'gm_impaler', 'gm_inciter',
          'gm_skullclaimer', 'gm_stalker', 'gm_aspirant', 'gm_aspirant'
        ],
        leaders: [{
          key: 'gm_blood_herald', name: '블러드 헤럴드', role: '리더', w: 11, apl: 2, sv: '5+', m: '7"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['코른의 룬(사격 상한 8W)', '고어 탱크', '코른의 은총(비움→절반)', '임박한 승천(일반피해 1회 무시)'], customAlert: '임박한 승천(전투당 1회): 공격 주사위 1개의 일반 피해를 완전히 무시할 수 있습니다.', customCond: '일반 피해를 받았습니까? 임박한 승천(전투당 1회)을 사용하시겠습니까?' },
          slots: [], fixedWeapons: [W_CHAOS.gmIconKhorne, W_CHAOS.gmChainblade]
        }],
        pool: [
          { key: 'gm_bloodtaker', name: '블러드테이커', role: '혈액 지원', w: 10, apl: 2, sv: '5+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['코른의 룬(사격 상한 8W)', '고어 탱크', '수혈 의식(8" 탱크 전달)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.gmAutopistol, W_CHAOS.gmRitualBlade] },
          { key: 'gm_impaler', name: '임페일러', role: '작살 견인', w: 10, apl: 2, sv: '5+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['코른의 룬(사격 상한 8W)', '고어 탱크', '고어 연료(1AP 플레시스큐어 중상)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.gmAutopistol, W_CHAOS.gmFleshskewerR, W_CHAOS.gmFleshskewerM] },
          { key: 'gm_inciter', name: '인사이터', role: '기동/출혈', w: 10, apl: 2, sv: '5+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['코른의 룬(사격 상한 8W)', '고어 탱크', '질주 난사(1AP 질주+사격)', '사냥 선동(출혈 토큰·8" 충전)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.gmDualPistolsR, W_CHAOS.gmDualPistolsM] },
          { key: 'gm_skullclaimer', name: '스컬클레이머', role: '대형 도끼', w: 10, apl: 2, sv: '5+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['코른의 룬(사격 상한 8W)', '고어 탱크', '야만적 맷집(치명→일반 피해)', '해골 수확(처치 시 +1CP)'], customAlert: '야만적 맷집: 스컬클레이머에게 가해지는 모든 치명 피해는 일반 피해로 변환됩니다.', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.gmAutopistol, W_CHAOS.gmGreatChainaxe] },
          { key: 'gm_stalker', name: '스토커', role: '고지 암살', w: 10, apl: 2, sv: '5+', m: '7"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['코른의 룬(사격 상한 8W)', '고어 탱크', '등반 곡괭이(수직 2")', '옥상 추적자(고지 강습 혹독)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.gmAutopistol, W_CHAOS.gmPickrippers] },
          { key: 'gm_aspirant', name: '아스피런트', role: '광신 돌격병', w: 10, apl: 2, sv: '5+', m: '7"', duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['코른의 룬(사격 상한 8W)', '고어 탱크', '광적인 피의 갈망(근접 후 2" 무료 돌격)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.gmAutopistol, W_CHAOS.gmChainglaive] }
        ]
      },

      // 4) 워프코븐 (Warpcoven)
      warpcoven: {
        id: 'warpcoven', army: 'chaos', name: '워프코븐', eng: 'Warpcoven', tag: '사우전드 선즈', color: '#0891b2',
        minSize: 5, maxSize: 10, leaderMode: 'choice',
        ruleSummary: '아스타르테스(2회 사격/근접 · 소서러 대응 시 무료 1AP 추가) · 젠취의 축복 9종 · 잔고르(0.5선택)',
        ruleText: '총 5선택(소서러·루브릭 각 1선택 / 잔고르 각 0.5선택 · 총 5~10명) · 소서러 최소 1명 필수 · 워프플레임 피스톨/소울리퍼 최대 1',
        recommended: [
          'wc_sorc_destiny', 'wc_sorc_tempyrion_sub', 'wc_sorc_warpfire_sub',
          'wc_rubric_gunner', 'wc_tz_champion', 'wc_tz_horn'
        ],
        leaders: [
          { key: 'wc_sorc_destiny', name: '운명의 소서러', role: '리더 (사이커)', w: 15, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['워프코븐 아스타르테스', '사이커', '젠취의 축복', '운명의 보호(사격 방어 전체 재굴림)', '운명 파괴(9" 적 6 재굴림·점령-1)'], customAlert: '', customCond: '' },
            slots: makeWcSorcSlots(), fixedWeapons: [W_CHAOS.wcDoombolt, W_CHAOS.wcForceStave] },
          { key: 'wc_sorc_tempyrion', name: '시간의 소서러', role: '리더 (사이커)', w: 15, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['워프코븐 아스타르테스', '사이커', '젠취의 축복', '재구성 의식(6" 2D3 치유)', '시간의 흐름(6" 마커 순간이동)'], customAlert: '', customCond: '' },
            slots: makeWcSorcSlots(), fixedWeapons: [W_CHAOS.wcFluxblast, W_CHAOS.wcForceStave] },
          { key: 'wc_sorc_warpfire', name: '워프불꽃 소서러', role: '리더 (사이커)', w: 15, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['워프코븐 아스타르테스', '사이커', '젠취의 축복', '점화(표적 공격 집요)'], customAlert: '', customCond: '' },
            slots: makeWcSorcSlots(), fixedWeapons: [W_CHAOS.wcFirestorm, W_CHAOS.wcMindburn, W_CHAOS.wcForceStave] }
        ],
        pool: [
          { key: 'wc_sorc_destiny_sub', name: '운명의 소서러 (추가)', role: '사이커', w: 15, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['워프코븐 아스타르테스', '사이커', '젠취의 축복', '운명의 보호(사격 방어 전체 재굴림)', '운명 파괴(9" 적 6 재굴림·점령-1)'], customAlert: '', customCond: '' },
            slots: makeWcSorcSlots(), fixedWeapons: [W_CHAOS.wcDoombolt, W_CHAOS.wcForceStave] },
          { key: 'wc_sorc_tempyrion_sub', name: '시간의 소서러 (추가)', role: '사이커', w: 15, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['워프코븐 아스타르테스', '사이커', '젠취의 축복', '재구성 의식(6" 2D3 치유)', '시간의 흐름(6" 마커 순간이동)'], customAlert: '', customCond: '' },
            slots: makeWcSorcSlots(), fixedWeapons: [W_CHAOS.wcFluxblast, W_CHAOS.wcForceStave] },
          { key: 'wc_sorc_warpfire_sub', name: '워프불꽃 소서러 (추가)', role: '사이커', w: 15, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['워프코븐 아스타르테스', '사이커', '젠취의 축복', '점화(표적 공격 집요)'], customAlert: '', customCond: '' },
            slots: makeWcSorcSlots(), fixedWeapons: [W_CHAOS.wcFirestorm, W_CHAOS.wcMindburn, W_CHAOS.wcForceStave] },
          { key: 'wc_rubric_gunner', name: '루브릭 마린 거너', role: '중화기', w: 14, apl: 3, sv: '2+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['워프코븐 아스타르테스', '마법 자동인형(소서러 9" 밖 APL-1)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'heavy', label: '특수 화기 선택', selected: 'soulreaper',
              options: [
                { id: 'soulreaper', label: '소울리퍼 캐논 (5A 관통 1 / 소사)', weapons: [W_CHAOS.wcSoulreaper] },
                { id: 'warpflamer', label: '워프플레이머 (2+ 포화 관통 1 격류 2")', weapons: [W_CHAOS.wcWarpflamer] }
              ]
            }], fixedWeapons: [W_CHAOS.wcRubricFists] },
          { key: 'wc_rubric_icon', name: '루브릭 아이콘 베어러', role: '깃발/사격', w: 14, apl: 3, sv: '2+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['워프코븐 아스타르테스', '마법 자동인형(소서러 9" 밖 APL-1)', '아이콘(APL+1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.wcInfernoBoltgun, W_CHAOS.wcRubricFists] },
          { key: 'wc_rubric_warrior', name: '루브릭 마린 워리어', role: '중장갑 보병', w: 14, apl: 3, sv: '2+', m: '5"', duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['워프코븐 아스타르테스', '마법 자동인형(소서러 9" 밖 APL-1)', '느리지만 확실하게(미이동·대응 집요)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.wcInfernoBoltgun, W_CHAOS.wcRubricFists] },
          { key: 'wc_tz_champion', name: '잔고르 챔피언 (0.5선택)', role: '근접 (0.5)', w: 10, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['잔고르(0.5선택)', '야만적 잔혹함(첫 근접 후 무료 2차 근접)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'melee', label: '양손 무기 선택', selected: 'greataxe',
              options: [
                { id: 'greataxe', label: '잔고르 그레이트액스 (무자비, 살상 5+)', weapons: [W_CHAOS.wcTzGreataxe] },
                { id: 'greatblade', label: '잔고르 그레이트블레이드 (살상 5+, 파쇄)', weapons: [W_CHAOS.wcTzGreatblade] }
              ]
            }], fixedWeapons: [] },
          { key: 'wc_tz_horn', name: '잔고르 호른 베어러 (0.5선택)', role: '기동 지원 (0.5)', w: 9, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['잔고르(0.5선택)', '브레이혼(0AP 잔고르 이동+1")'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.wcTzDagger] },
          { key: 'wc_tz_icon', name: '잔고르 아이콘 베어러 (0.5선택)', role: '깃발 (0.5)', w: 9, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['잔고르(0.5선택)', '아이콘(APL+1)', '무리의 깃발(3" 잔고르 일반피해3+ -1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_CHAOS.wcTzDagger] },
          { key: 'wc_tz_warrior', name: '잔고르 워리어 (0.5선택)', role: '보병 (0.5)', w: 9, apl: 2, sv: '5+', m: '6"', duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['잔고르(0.5선택)', '유물 사냥꾼(적 진영 미션-1AP)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'kit', label: '무장 선택 (방패 시 SV 4+)', selected: 'blades',
              options: [
                { id: 'blades', label: '잔고르 블레이드 (4A 4+ 4/5 균형)', weapons: [W_CHAOS.wcTzBlades] },
                { id: 'shield', label: '잔고르 블레이드 & 방패 (SV 4+ · 방패*)', weapons: [W_CHAOS.wcTzBladeShield] },
                { id: 'pistol', label: '오토피스톨 & 체인소드', weapons: [W_CHAOS.wcTzAutopistol, W_CHAOS.wcTzChainsword] }
              ]
            }], fixedWeapons: [] }
        ]
      }
    },

    // --- 무기 특수 규칙 패턴 추가 ---
    weaponRulePatterns: [
      { re: /^피의\s*공물\*?$/i, fn: () => ({ title: '피의 공물*', desc: '이 무기로 근접전·반격 시 해당 시퀀스에서 처음으로 결정적 성공 타격을 가하면 블러디드 토큰을 1개 획득합니다.' }) },
      { re: /^잠복\*?$/i, fn: () => ({ title: '잠복*', desc: '근접전·반격 시 저밀도 또는 고밀도 지형이 이 요원의 장악 범위(1") 내에 있으면 살상 5+(Lethal 5+) 규칙을 얻습니다.' }) },
      { re: /^의식\*?$/i, fn: () => ({ title: '의식*', desc: '장악 범위 내 적에게 해당 시퀀스 처음으로 피해를 입히면 고어 탱크가 1단계 상승합니다(처치 상승과 중첩).' }) },
      { re: /^끌기\*?$/i, fn: () => ({ title: '끌기* (26.08)', desc: '공격 주사위 해결 시작 시(피해 전) 미차단 성공당 최대 2"씩 대상을 직선으로 끌어옵니다(낙하 수직 거리 무시). 이후 원하는 미차단 공격 주사위를 폐기할 수 있습니다.' }) },
      { re: /^마인드번\*?$/i, fn: () => ({ title: '마인드번*', desc: '이 무기로 대상에게 치명 피해를 입히면 마인드번 토큰을 부여합니다. 토큰이 있는 적은 무기 명중 수치가 +1 악화됩니다(부상과 비누적).' }) }
    ],

    // --- 특성 용어 사전 (TRAIT_GLOSSARY) ---
    traits: {
      // 블러디드
      '블러디드': '블러디드 팩션 규칙: 전략 단계 준비 시·TP 첫 적 처치 시·TP 첫 아군 6" 내 사망 시 블러디드 토큰 +1. 전략 포석으로 요원당 1개 할당하며, 토큰 보유 요원은 무기 [정확 1] 획득. 4명 이상 보유 시 1명을 [신들의 시선] 지정.',
      '신들의 시선': '블러디드 4명 이상 토큰 보유 시 전략 포석으로 1명 지정(또는 족장/저격수 조건 충족). [정확 1]로 보전하는 일반 성공 1개를 결정적 성공으로 대신 보전합니다.',
      '피의 성상(토큰 회수)': '반역자 족장: TP당 1회, 블러디드 토큰을 보유한 아군이 6" 내에서 무력화되면 그 토큰을 풀로 회수합니다.',
      '힘으로 이끌라(신들의 시선)': '반역자 족장(에라타): 블러디드 토큰을 보유했거나 상대 진영 완전 내부에 있으면 [신들의 시선] 상태로 취급합니다.',
      '2선택 요원': '블러디드 편성 규칙: 보조 4선택 슬롯에서 2선택을 차지하는 대형/지휘 요원입니다.',
      '가혹한 규율가(6" 부상 무시)': '반역자 집행관(에라타): 집행관 6" 이내 아군 및 6" 이내에서 운용 시작한 아군은 부상으로 인한 능력치·무기 페널티를 무시합니다.',
      '강제 집행(1AP 무료 행동)': '반역자 집행관(1AP): 시야 내 3" 아군 1명에게 즉시 무료 1AP 행동 수행 명령(최대 2" 이동 · 통신병 신호/신성모독 불가).',
      '근육의 산사태(돌격 D3)': '반역자 오그린: 돌격(Charge) 이동 종료 시 장악 범위 내 적 1명에게 D3 피해를 입힙니다.',
      '약물 강화(APL·충격·혼미 면역)': '반역자 오그린: 자신의 APL 변화를 무시하며 적의 충격(Shock) 및 혼미(Stun) 무기 규칙에 면역입니다.',
      '야수형(저밀도 은폐 불가)': '은폐 명령이어도 적 사격 대상 지정 시 저밀도 지형으로 엄폐 대상 차단을 받을 수 없습니다(엄폐 방호는 유지).',
      '둔한 지능(미션+1AP)': '반역자 오그린(26.10 에라타): 마커 획득 및 미션 행동 수행 시 추가 +1 AP 소모(돌파·해치 조작 제외).',
      '척탄병(무료 수류탄·명중+1)': '유황 척탄병: 공용 프래그/크랙 수류탄을 한도 차감 없이 사용하며 명중 수치가 +1 향상(3+)됩니다.',
      '폭발적 최후(2" D3+2/D6+2)': '유황 척탄병: 무력화 시 제거 전 2D6(적 장악 범위 내 1D6) 중 4+가 나오면 시야 내 2" 모든 요원에게 D3+2 피해(다이아볼릭 밤 미사용 시 D6+2).',
      '불경한 자양(처치 시 D3 회복)': '반역자 도살자: 근접전·반격으로 적 무력화 시 D3 체력 회복(피의 숭배 상징 장비와 중첩).',
      '피의 공물(치명 시 토큰+1)': '반역자 도살자: 파워 웨폰 & 클리버로 첫 치명 타격 시 블러디드 토큰 +1 획득.',
      '신호(6" APL+1 · 오그린 제외)': '반역자 통신병(1AP 지원): 시야 내 6" 아군(오그린 제외) 1명에게 다음 운용 끝까지 APL +1.',
      '신성모독 작동(1AP 토큰+1)': '반역자 통신병(1AP): 자신이 블러디드 토큰을 보유하고 적 장악 범위 밖일 때 블러디드 토큰 +1 획득.',
      '정기 투여(전투 전 스팀 1명)': '반역자 시체처리병: 요원 선택 종료 시 다른 아군 1명에게 전투 동안 [광폭] 또는 [강화] 스팀을 미리 부여합니다.',
      '스팀 투여(회복2D3/광폭/강화)': '반역자 시체처리병(1AP): 장악 범위 아군에게 회복(2D3 치유), 광폭(근접 혹독), 강화(3+ 피해 시 D6 5+로 -1) 중 1개 부여(요원당 각 1회).',
      '비참한 집념(은폐 돌격·사망 타격)': '반역자 가죽벗김이: 은폐 명령 중 돌격 가능, 근접전 중 무력화 시 제거 전 미해결 성공 1개로 최후 타격 가능.',
      '잠복(지형 인접 살상 5+)': '반역자 가죽벗김이: 장악 범위 내 저밀도/고밀도 지형 존재 시 가죽 벗기기 칼날에 살상 5+ 부여.',
      '특수화기(최대 3 · 플라즈마 1)': '블러디드 거너 4종과 저격수는 합쳐서 최대 3명, 플라즈마 무기는 팀 전체 1명 제한입니다.',
      '특수화기(최대 3)': '블러디드 거너 4종과 저격수는 합쳐서 최대 3명까지 편성 가능합니다.',
      '피로 속삭인 이름(표적 시선)': '반역자 저격수(TP1 전략 포석): 적 1명 지정. 해당 적 사격 시 블러디드 토큰 및 신들의 시선 상태로 취급.',
      '질긴 맷집(일반피해3+ -1)': '반역자 폭력배(26.10 에라타): 사격·근접·반격으로 받는 일반 피해 3 이상을 1 경감합니다(강화 스팀과 비누적).',
      '방패 태세(M-2"·방어 전체 재굴림)': '참호 소탕병: 운용 시 선언하면 다음 운용 시작까지 이동력 -2" 대신 사격 방어 주사위를 원하는 만큼 재굴림합니다.',

      // 카오스 컬트
      '변이': '카오스 컬트 핵심 규칙: 전략 포석(TP1:2 / TP2:2 / TP3:3 / TP4+:4회) 및 신도 근접 처치 시 변이 실행(요원당 TP 1회). 신도→뮤턴트(동시 최대5) / 뮤턴트→토먼트(동시 최대3·TP 최대2회) / D3+1 회복 중 선택.',
      '저주받은 선물': '첫 뮤턴트 변이 시 [주 선물] 선택(모든 뮤턴트/토먼트 적용), 첫 토먼트 변이 시 [보조 선물] 선택(모든 토먼트 적용 · 중복 불가).',
      '기형 날개': '저주받은 선물 1(에라타): 위로 등반 시 수직 거리 2" 취급, 낙하 시 수직 거리 무시.',
      '질주': '저주받은 선물 2: 이동력(M) +1" 증가.',
      '키틴질': '저주받은 선물 3: 방호 수치(SV) +1 향상 (5+ → 4+).',
      '뿔': '저주받은 선물 4: 돌격 이동 종료 시 장악 범위 내 적 1명에게 1 피해 (토먼트는 D3 피해).',
      '강인한 힘줄': '저주받은 선물 5: 부상으로 인한 근접 무기 명중 악화 무시 & 근접 무기에 무자비(Brutal) 부여.',
      '가시 돌기': '저주받은 선물 6(에라타): 근접 시 적 지원 불가 & 첫 타격 시 장악 범위 내 다른 모든 적에게 1 피해(토먼트는 D3).',
      '다크 코뮨': '카오스 컬트 지휘부 키워드(선동가·축복받은 칼날·아이코나크·마인드위치). 충실한 추종자 플로이로 일반 컬티스트에게 공격을 떠넘길 수 있습니다.',
      '학살 선동(9" 무료 근접)': '컬트 선동가(1AP 지원): 시야 내 9" 아군 1명에게 즉시 무료 근접전(Fight) 수행 명령.',
      '긴급 선동(9" 무료 3"돌격/질주)': '컬트 선동가(1AP 지원): 시야 내 9" 아군 1명에게 즉시 무료 돌격(최대 3") 또는 질주 수행 명령.',
      '베어 넘기기(적 후퇴 D3+1/2D3+2)': '축복받은 칼날: 장악 범위 내 적이 후퇴 시 이동 전 D3+1 피해(축복받은 칼날 2명 장악 범위면 2D3+2).',
      '일심동체(6" 동시 운용)': '축복받은 칼날: 운용 시 6" 이내 준비 상태인 다른 축복받은 칼날 1명을 동시에 운용해 행동을 번갈아 수행합니다.',
      '파멸의 성상(4" 활력/부패)': '아이코나크(1AP 사이킥): 다음 운용 시작까지 [활력](4" 내 아군 4+ 피해 -1) 또는 [부패](4" 내 적 받는 모든 피해 +1) 선택.',
      '극악의 홍수(적 APL-1)': '마인드위치(1AP 사이킥): 유효 대상 적 1명의 APL을 다음 운용 끝까지 -1 감소시킵니다.',
      '사악한 소용돌이(장악 범위 1피해)': '마인드위치(1AP 사이킥 · 26.11 에라타): 시야 내 소용돌이 마커 배치. 배치 시 및 매 전략 단계 준비 시 마커가 장악 범위(1") 내인 모든 적에게 1 피해.',
      '변이 대상(처치 시 즉시 변이)': '카오스 신도가 장악 범위 내 적을 무력화하면 즉시 변이(뮤턴트 전환 또는 D3+1 회복)할 수 있습니다.',
      '저주받은 변이체(미션+1AP)': '카오스 뮤턴트(에라타): 고유 행동 불가. 마커 획득·미션 행동 시 +1 AP 추가 소모(돌파·해치 조작 제외).',
      '저주받은 토먼트(미션 불가)': '카오스 토먼트(에라타): 데이터카드 외 무기 사용 불가. 마커 획득·고유·미션 행동 불가(돌파·해치 조작 제외).',
      '부자연스러운 재생(피해3+ 5+ -1)': '뮤턴트·토먼트 고유 방어: 공격 주사위가 3 이상의 피해를 입힐 때마다 1D6을 굴려 5+ 시 피해 -1 경감.',
      '저주받은 선물(주)': '모든 뮤턴트는 팀의 [주 저주받은 선물]을 적용받습니다.',
      '저주받은 선물(주+보조)': '모든 토먼트는 팀의 [주 + 보조 저주받은 선물] 2종을 모두 적용받습니다.',

      // 고어몽거
      '코른의 룬(사격 상한 8W)': '고어몽거 핵심 규칙: 모든 고어몽거 요원은 단일 사격(Shoot) 행동으로 8을 초과하는 피해를 입지 않습니다.',
      '고어 탱크': '고어몽거 핵심 자원(비어있음 / 절반 / 가득 참 · 시작 시 전원 절반). 장악 범위 또는 2" 내 처치 시 +1단계, 생구아비테 사용 시 -1단계.',
      '생구아비테': '고어 탱크 1단계 소모 특수 규칙(운용·대응당 동일 규칙 1회·최대 2종 · 광증과 격노 동시 사용 불가): 원기 회복(D3+1) / 광증(+1 APL) / 격노(무료 2차 근접) / 할퀴기(돌격 D3) / 쇄도(이동+1") / 분노(근접 ATK+1).',
      '원기 회복': '생구아비테(26.08 에라타): 고어 탱크 -1단계 → 잃은 체력 D3+1 회복.',
      '광증': '생구아비테: 고어 탱크 -1단계 → 다음 운용 시작까지 APL +1 (격노와 동일 운용 불가).',
      '격노': '생구아비테: 고어 탱크 -1단계 → 이번 운용 근접전 2회 수행 가능(2번째 무료 · 광증과 동일 운용 불가).',
      '할퀴기': '생구아비테: 돌격 중 고어 탱크 -1단계 → 이동 종료 시 장악 범위 적 1명에게 D3 피해.',
      '쇄도': '생구아비테: 돌격/재배치 중 고어 탱크 -1단계 → 해당 행동 끝까지 이동력 +1".',
      '분노': '생구아비테: 근접전 시 고어 탱크 -1단계 → 해당 행동 끝까지 근접 무기 ATK +1.',
      '코른의 은총(비움→절반)': '블러드 헤럴드: 운용당 1회 행동 전후, 자신의 고어 탱크가 비어있으면 절반으로 1단계 상승합니다.',
      '임박한 승천(일반피해 1회 무시)': '블러드 헤럴드: 전투당 1회, 자신에게 가해지는 공격 주사위 1개의 일반 피해를 완전히 무시합니다.',
      '수혈 의식(8" 탱크 전달)': '블러드테이커(1AP): 자신의 고어 탱크 -1단계(생구아비테 아님) → 8" 내 다른 고어몽거 1명의 고어 탱크 +1단계.',
      '고어 연료(1AP 플레시스큐어 중상)': '임페일러(1AP · 26.08 에라타): 고어 탱크 -1단계 → 플레시스큐어를 다음 사용할 때까지 모든 프로필에 중상(Severe) 부여.',
      '질주 난사(1AP 질주+사격)': '인사이터(1AP · 교전): 무료 질주와 무료 사격(집중 프로필 한정)을 원하는 순서로 연속 수행합니다.',
      '사냥 선동(출혈 토큰·8" 충전)': '인사이터: 2" 초과 처치 시 적 8" 내 아군 탱크 +1. 쌍권총 피해(미처치) 시 출혈 토큰 부여 → 8" 내 아군이 토큰 제거하며 탱크 +1.',
      '야만적 맷집(치명→일반 피해)': '스컬클레이머: 자신에게 가해지는 모든 치명(Critical) 피해가 일반(Normal) 피해로 변환됩니다.',
      '해골 수확(처치 시 +1CP)': '스컬클레이머: TP당 1회, 그레이트 체인액스로 적 무력화 시 +1 CP 획득.',
      '등반 곡괭이(수직 2")': '스토커: 위로 등반 시 수직 거리를 2"로 취급합니다.',
      '옥상 추적자(고지 강습 혹독)': '스토커: 2"+ 고지에서 낙하한 운용의 근접전 또는 2"+ 고지 위 적과 근접전 시 근접 무기 혹독(Relentless).',
      '광적인 피의 갈망(근접 후 2" 무료 돌격)': '아스피런트(26.08 에라타): TP당 1회, 근접전 종료 시 적 장악 범위 밖이면 최대 2" 무료 돌격(이후 돌격/질주/재배치 제약 없음).',

      // 워프코븐
      '워프코븐 아스타르테스': '워프코븐 핵심 규칙(26.11 에라타): 헤레틱 아스타르테스 2회 사격/근접(소울리퍼/워프플레이머 2회 사격 시 +1AP · 동일 사이킥 원거리 2회 불가). 은폐여도 대응 가능 & 소서러는 대응 시 무료 1AP 추가 행동 1회(서로 다른 행동 · 사격+근접 동시 불가).',
      '젠취의 축복': '각 소서러가 전투 시작 시 9종 중 서로 다른 고유 축복 1개를 선택해 영구 적용합니다.',
      '비물질 시야': '젠취의 축복: 소서러 원거리 무기에 포화(Saturate) 부여 & 적이 차폐(Obscured) 상태가 될 수 없음.',
      '시간 보행': '젠취의 축복: 소서러 이동력(M) +1" 증가.',
      '워프의 메아리': '젠취의 축복: 대응(Counteract) 시 먼저 명령(은폐↔교전)을 변경할 수 있음.',
      '워프 팽창': '젠취의 축복: 소서러 근접 무기 일반 피해 +1 증가.',
      '변이 부속지': '젠취의 축복: 적 장악 범위 내에서도 마커 획득/설치/미션 행동 가능 & 운용당 1회 -1 AP 할인.',
      '비물질 비행': '젠취의 축복: TP당 1회 돌격/재배치 시 이동력만큼 수평 비행(FLY) 이동 가능.',
      '운명의 뒤틀림': '젠취의 축복: 소서러 사이킥 원거리 무기에 결정적 관통 1(Piercing Crits 1) 부여.',
      '아스트랄 포격': '젠취의 축복: 사이킥 원거리 무기 1개에 궤멸 1 부여(둠볼트는 2" 궤멸 2 · 파이어스톰/마인드번은 저밀도 색적/궤멸 1 중 택1).',
      '이머테리움의 주인': '젠취의 축복: 소서러 사이킥 행동의 사거리 +3" 증가.',
      '운명의 보호(사격 방어 전체 재굴림)': '운명의 소서러(1AP 사이킥): 시야 내 아군 1명은 사격 방어 주사위를 원하는 만큼 재굴림할 수 있습니다.',
      '운명 파괴(9" 적 6 재굴림·점령-1)': '운명의 소서러(1AP 사이킥): 9" 내 적 1명은 공격 주사위 눈 6을 강제 재굴림하며 마커 점령 시 APL -1 취급.',
      '재구성 의식(6" 2D3 치유)': '시간의 소서러(1AP 사이킥 · TP당 1회): 6" 이내 아군 1명의 체력을 2D3 회복합니다.',
      '시간의 흐름(6" 마커 순간이동)': '시간의 소서러(1AP 사이킥): 6" 내 마커 배치. 다음 운용 종료 시 6" 완전 내부에 있으면 아군을 마커 위치로 순간이동.',
      '점화(표적 공격 집요)': '워프불꽃 소서러(1AP 사이킥): 시야 내 적 1명에게 점화 토큰 부여 → 아군 워프코븐 공격 시 집요(Ceaseless) 적용.',
      '마법 자동인형(소서러 9" 밖 APL-1)': '루브릭 마린 공통: 운용 시작 시 아군 소서러 9" 이내에 없으면 APL -1 적용.',
      '느리지만 확실하게(미이동·대응 집요)': '루브릭 마린 워리어: 이번 운용에 돌격/재배치를 하지 않았거나 대응 중일 때 원거리 무기 집요(Ceaseless).',
      '잔고르(0.5선택)': '워프코븐 편성 시 잔고르 2명이 1선택(각 0.5선택)을 차지합니다.',
      '야만적 잔혹함(첫 근접 후 무료 2차 근접)': '잔고르 챔피언: 첫 근접전 후 무력화되지 않았다면 즉시 무료 2차 근접전을 수행할 수 있습니다.',
      '브레이혼(0AP 잔고르 이동+1")': '잔고르 호른 베어러(0AP): 다음 전략 단계 준비 시까지 모든 아군 잔고르의 이동력 +1" 증가.',
      '무리의 깃발(3" 잔고르 일반피해3+ -1)': '잔고르 아이콘 베어러: 3" 이내 아군 잔고르가 받는 일반 피해 3 이상을 1 경감합니다.',
      '유물 사냥꾼(적 진영 미션-1AP)': '잔고르 워리어: 전투당 1회, 상대 진영에서 마커 획득·설치·미션 행동 비용 -1 AP 할인.'
    },

    // --- 팩션 옵션 1줄 요약 ---
    optionSummaries: {
      '기형 날개': '위로 등반 시 수직 2" 취급 · 낙하 수직 거리 무시',
      '질주': '뮤턴트/토먼트 이동력(M) +1"',
      '키틴질': '뮤턴트/토먼트 방호 수치 SV +1 향상 (5+ → 4+)',
      '뿔': '돌격 종료 시 장악 범위 적 1 피해 (토먼트 D3)',
      '강인한 힘줄': '근접 부상 명중 페널티 무시 · 근접 무기 무자비(Brutal)',
      '가시 돌기': '근접 적 지원 불가 · 첫 타격 시 장악 범위 다른 적 1피해(토먼트 D3)',
      '원기 회복': '고어 탱크 -1단계 → 잃은 체력 D3+1 회복',
      '광증': '고어 탱크 -1단계 → 다음 운용 시작까지 APL +1',
      '격노': '고어 탱크 -1단계 → 근접전 2회 (2번째 무료)',
      '할퀴기': '돌격 종료 시 고어 탱크 -1단계 → 장악 범위 적 D3 피해',
      '쇄도': '돌격/재배치 시 고어 탱크 -1단계 → 이동력 +1"',
      '분노': '근접전 시 고어 탱크 -1단계 → 근접 무기 ATK +1',
      '비물질 시야': '소서러 사격 포화 + 적 차폐 불가',
      '시간 보행': '소서러 이동력 +1"',
      '워프의 메아리': '대응 시 먼저 명령(은폐↔교전) 변경 가능',
      '워프 팽창': '소서러 근접 일반 피해 +1',
      '변이 부속지': '적 장악 범위 내 미션 행동 가능 · 운용당 1회 -1AP',
      '비물질 비행': 'TP당 1회 돌격/재배치 수평 비행(FLY)',
      '운명의 뒤틀림': '사이킥 원거리 무기 결정적 관통 1',
      '아스트랄 포격': '사이킥 원거리 궤멸 1 (둠볼트 2" 궤멸 2)',
      '이머테리움의 주인': '사이킥 행동 사거리 +3"'
    },

    // --- 교전 중 수동/조건부 발동 전투 특성 (FACTION_COMBAT_ABILITIES) ---
    combatAbilities: [
      // 블러디드
      {
        id: 'bld_gaze_crit', factionId: 'blooded', phase: 'attack', mode: 'any',
        name: '신들의 시선 (정확 1 → 결정적 승격)',
        effect: '블러디드 토큰의 정확 1로 보전한 일반 성공 1개를 결정적 성공으로 승격합니다.',
        restriction: '신들의 시선 대상(또는 족장·저격수 지정 표적) · 블러디드 토큰 보유 시',
        maxPerTp: null,
        match: () => combat && combat.atkDice && combat.atkDice.some(d => !d.discarded && d.res === 'hit'),
        apply: () => {
          const hit = combat && combat.atkDice.find(d => !d.discarded && d.res === 'hit');
          if (hit) {
            hit.res = 'crit'; hit.promotedRes = 'crit'; hit.rerolled = true;
            if (combat.mode === 'ranged') applyObscuredModifier();
            if (combat.defRolled) calcShootingDamage();
            toast('신들의 시선 발동! 일반 성공 1개 → 결정적 성공 승격');
          }
        }
      },
      {
        id: 'bld_sharpshooter_cloak', factionId: 'blooded', phase: 'defense', mode: 'ranged',
        name: '반역자 저격수: 위장 망토 (+1 엄폐 방호)',
        effect: '엄폐 방호 보전 가능 시 추가 엄폐 방호 1개를 자동 보전합니다 (고지 강화 엄폐와 비누적).',
        restriction: '반역자 저격수 본인 · 엄폐 상태 시',
        maxPerTp: null,
        match: (ctx) => ctx.op && ctx.op.tplKey === 'bld_sharpshooter' && combat && combat.cover,
        apply: () => {
          if (combat) combat.extraCoverSaves = (combat.extraCoverSaves || 0) + 1;
          toast('저격수 위장 망토 발동! 추가 엄폐 방호 +1');
        }
      },
      {
        id: 'bld_fortified_stimm', factionId: 'blooded', phase: 'damage', mode: 'any',
        name: '시체처리병 스팀: 강화 (피해 3+ 5+ 경감)',
        effect: '3 이상 피해에 대해 1D6을 굴려 5+ 시 피해 -1 경감합니다 (폭력배 질긴 맷집과 비누적).',
        restriction: '강화 스팀 투여 요원 · 3 이상 피해 시',
        maxPerTp: null,
        match: (ctx) => ctx.dmg >= 3 && ctx.op && ctx.op.tplKey !== 'bld_thug',
        apply: (ctx) => {
          const r = rollD6();
          if (r >= 5) ctx.reduceDmg(1, `강화 스팀 성공 (1D6=${r})! 피해 -1 경감`);
          else toast(`강화 스팀 1D6=${r} (5+ 실패)`);
        }
      },
      // 카오스 컬트
      {
        id: 'cc_unnatural_regen', factionId: 'chaos_cult', phase: 'damage', mode: 'any',
        name: '부자연스러운 재생 (피해 3+ 5+ 경감)',
        effect: '공격 주사위가 3 이상의 피해를 입힐 때 1D6 5+ 시 피해 -1 경감합니다.',
        restriction: '카오스 뮤턴트 / 카오스 토먼트 전용 · 3 이상 피해 시',
        maxPerTp: null,
        match: (ctx) => ctx.op && (ctx.op.tplKey === 'cc_mutant' || ctx.op.tplKey === 'cc_torment') && ctx.dmg >= 3,
        apply: (ctx) => {
          const r = rollD6();
          if (r >= 5) ctx.reduceDmg(1, `부자연스러운 재생 1D6=${r} (5+ 성공)! 피해 -1 경감`);
          else toast(`부자연스러운 재생 1D6=${r} (5+ 실패)`);
        }
      },
      {
        id: 'cc_vile_blessing', factionId: 'chaos_cult', phase: 'damage', mode: 'any',
        name: '전용 장비: 사악한 축복 (일반 피해 1개 무시)',
        effect: '전투당 1회, 일반 피해 주사위 1개의 피해를 완전히 무시합니다 (신도 제외 · 재생과 동시 불가).',
        restriction: '사악한 축복 장비 선택 · 비신도 요원 · 전투당 1회',
        maxPerTp: 1,
        match: (ctx) => ctx.op && ctx.op.tplKey !== 'cc_devotee' && hasTeamEquip(ctx.team, 'cc_e4') && (ctx.dmgInfo ? ctx.dmgInfo.normalHits > 0 : ctx.dmg > 0),
        apply: (ctx) => {
          markTpUsed(ctx.team, 'cc_vile_blessing');
          consumeTeamEquipOne(combat.defTeam, 'cc_e4', '사악한 축복 일반 피해 1개 무시');
          const ig = (ctx.dmgInfo && ctx.dmgInfo.normDmgVal) ? ctx.dmgInfo.normDmgVal : Math.min(ctx.dmg, 3);
          ctx.reduceDmg(ig, `사악한 축복 발동! 일반 피해 1개 (-${ig}W) 완전 무시`);
        }
      },
      // 고어몽거
      {
        id: 'gm_runes_khorne', factionId: 'goremongers', phase: 'damage', mode: 'ranged',
        name: '코른의 룬 (사격 최대 8피해 상한)',
        effect: '단일 사격 행동으로 입는 총 피해를 최대 8로 제한합니다.',
        restriction: '모든 고어몽거 요원 · 사격 피해 9 이상 시 상시 적용',
        maxPerTp: null,
        match: (ctx) => ctx.dmg > 8,
        apply: (ctx) => {
          const cut = ctx.dmg - 8;
          ctx.reduceDmg(cut, `코른의 룬 발동! 사격 피해 상한 8W 적용 (-${cut}W 경감)`);
        }
      },
      {
        id: 'gm_impending_apotheosis', factionId: 'goremongers', phase: 'damage', mode: 'any',
        name: '블러드 헤럴드: 임박한 승천 (일반 피해 무시)',
        effect: '전투당 1회, 일반 피해 1개를 완전히 무시합니다.',
        restriction: '블러드 헤럴드 본인 · 전투당 1회',
        maxPerTp: 1,
        match: (ctx) => ctx.op && ctx.op.tplKey === 'gm_blood_herald' && (ctx.dmgInfo ? ctx.dmgInfo.normalHits > 0 : ctx.dmg > 0),
        apply: (ctx) => {
          markTpUsed(ctx.team, 'gm_impending_apotheosis');
          const ig = (ctx.dmgInfo && ctx.dmgInfo.normDmgVal) ? ctx.dmgInfo.normDmgVal : Math.min(ctx.dmg, 3);
          ctx.reduceDmg(ig, `임박한 승천 발동! 일반 피해 1개 (-${ig}W) 완전 무시`);
        }
      },
      // 워프코븐
      {
        id: 'wc_all_is_dust', factionId: 'warpcoven', phase: 'damage', mode: 'any',
        name: '화력 플로이: 모든 것은 먼지 (일반 피해 → 1)',
        effect: '루브릭 마린에게 가해지는 일반 피해 주사위 1개의 피해를 1로 줄입니다.',
        restriction: '루브릭 마린 전용 · [모든 것은 먼지(wc_f1)] 발동 시',
        maxPerTp: null,
        match: (ctx) => ctx.op && /^wc_rubric_/.test(ctx.op.tplKey || '') && ctx.dmg > 1,
        apply: (ctx) => {
          const normVal = (ctx.dmgInfo && ctx.dmgInfo.normDmgVal) ? ctx.dmgInfo.normDmgVal : Math.min(ctx.dmg, 3);
          const cut = Math.max(0, normVal - 1);
          if (cut > 0) ctx.reduceDmg(cut, `모든 것은 먼지 발동! 일반 피해 ${normVal} → 1 (-${cut}W 경감)`);
          else toast('모든 것은 먼지 확인 완료');
        }
      },
      {
        id: 'wc_herd_banner', factionId: 'warpcoven', phase: 'damage', mode: 'any',
        name: '잔고르 아이콘: 무리의 깃발 (일반피해 3+ -1)',
        effect: '아이콘 베어러 3" 이내 잔고르가 받는 일반 피해 3 이상을 1 경감합니다.',
        restriction: '잔고르 요원 · 아이콘 베어러 생존 및 3" 이내',
        confirmQuestion: '피격 잔고르가 아군 잔고르 아이콘 베어러 3" 이내에 있습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && /^wc_tz_/.test(ctx.op.tplKey || '') && ctx.dmg >= 3 && (ctx.team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'wc_tz_icon'),
        apply: (ctx) => {
          ctx.reduceDmg(1, '무리의 깃발 발동! 일반 피해 -1 경감');
        }
      }
    ],

    // --- 아키타입 (FACTION_ARCHETYPES) ---
    archetypes: {
      blooded: ['infiltration', 'seek_destroy'],
      chaos_cult: ['infiltration', 'seek_destroy'],
      goremongers: ['recon', 'seek_destroy'],
      warpcoven: ['recon', 'security']
    },

    // --- 팩션 입문 가이드 (FACTION_GUIDES) ---
    guides: {
      blooded: {
        tags: ['#블러디드토큰', '#신들의시선', '#반역자물량'],
        concept: '어둠의 신의 시선을 얻기 위해 동료의 죽음마저 공물로 바치는 광적인 반역자 제국 방위군.',
        tactics: '매 턴과 처치·희생으로 쌓이는 [블러디드 토큰]을 핵심 딜러(거너·도살자·오그린·족장)에게 할당해 상시 [정확 1]을 확보하세요. 토큰 보유 아군이 4명이 되는 순간 [신들의 시선]으로 결정적 성공을 확정 보전하며, [집행관]의 6" 부상 무시·무료 행동과 [오그린]의 괴물 같은 맷집으로 전선을 찢어발기는 운영이 핵심입니다.',
        strengths: '12~14명의 넉넉한 인원에 오그린·집행관·유황 척탄병·플라즈마/멜타 등 화력 수단이 골고루 포진해 있어 거점 점령과 화력 교환 모두에서 강력한 압박을 넣을 수 있습니다.',
        caution: '기본 방어력(SV 5+)과 체력(7W)이 낮아 광역 폭발에 취약하며, 초반에 토큰을 분산시키지 못하면 4명 조건의 [신들의 시선] 발동이 늦어집니다.',
        recommend: '물량 보병과 특수화기, 괴수형 오그린과 잔혹한 카오스 희생 전술(아군 오사·대신 맞기)을 한 팀에서 즐기고 싶은 분께 추천합니다.'
      },
      chaos_cult: {
        tags: ['#실시간변이', '#저주받은선물', '#다크코뮨'],
        concept: '나약한 광신도 무리가 전투가 깊어질수록 끔찍한 뮤턴트와 거대한 악마 토먼트로 진화하는 카오스 컬트.',
        tactics: '14명으로 시작해 매 턴 전략 포석과 근접 처치로 신도를 [뮤턴트]→[토먼트]로 변이시키는 성장형 운영이 핵심입니다. [저주받은 선물] 6종(키틴질 SV 4+, 질주 M+1", 가시 돌기 등)을 상대에 맞춰 조합하고, [다크 코뮨](선동가·아이코나크·마인드위치)은 [충실한 추종자]로 신도를 방패 삼아 생존하며 전선을 지휘하세요.',
        strengths: '후반(TP 3~4)에 토먼트 3기와 뮤턴트가 쏟아져 나오는 시점의 근접 폭발력과 부자연스러운 재생(5+ 피해 경감) 유지력이 압도적입니다.',
        caution: '초반 1~2턴은 SV 5+ 저체력 신도가 많아 원거리 사격에 급격히 깎일 수 있고, 선동가·아이코나크가 일찍 끊기면 지휘·버프가 크게 약해집니다.',
        recommend: '전투 도중 모델이 점점 더 흉악한 괴물로 변신하는 독보적인 테마와, 후반 역전 근접 웨이브를 좋아하시는 분께 추천합니다.'
      },
      goremongers: {
        tags: ['#고어탱크', '#사격상한8W', '#초고속근접'],
        concept: '기계 다리로 7"를 질주하며 적의 피를 고어 탱크에 채워 폭주하는 코른의 광신 암살단.',
        tactics: '[코른의 룬] 덕분에 단일 사격으로 최대 8피해까지만 입어 멜타나 플라즈마에도 원샷 나지 않고 돌진할 수 있습니다. [고어 탱크]를 절반→가득 참으로 유지해 [강화된 폭력(균형/혹독)]과 [생구아비테](격노 2회 근접·광증 APL+1·쇄도 M+1")를 터뜨리고, [임페일러]의 작살 끌기와 [인사이터] 출혈로 피의 연쇄를 이어가세요.',
        strengths: '전원 M 7" 기동력과 사격 8W 피해 상한 덕분에 사격 특화 팀의 1턴 화력을 버티고 순식간에 근접전으로 끌어들이는 돌파력이 최상급입니다.',
        caution: '기본 방어력이 SV 5+라 2회 연속 사격이나 다수 집중 사격에는 쉽게 무너지며, 고어 탱크가 비어있으면 핵심 플로이와 생구아비테가 모두 멈춥니다.',
        recommend: '빠른 이동 속도와 화끈한 근접 연타, 피를 채우고 소모하는 리스크-리턴 자원 관리를 즐기는 공격형 플레이어에게 추천합니다.'
      },
      warpcoven: {
        tags: ['#소서러사이킥', '#젠취의축복', '#하이브리드정예'],
        concept: '3명의 소서러가 시공간과 워프 불꽃을 다루고 불멸의 루브릭 마린과 잔고르 무리가 뒷받침하는 사우전드 선즈.',
        tactics: '소서러 3종(운명·시간·워프불꽃)에게 [젠취의 축복] 9종을 맞춤 배정하는 것이 출발점입니다. [비물질 시야]·[아스트랄 포격]·[시간 보행] 등으로 역할 분담을 하고, 소서러의 대응 추가 1AP와 [사이킥 카발]로 주문을 연계하세요. 루브릭 마린은 소서러 9" 안에서 SV 2+와 [모든 것은 먼지]로 버티고, 잔고르(0.5선택)로 머릿수와 거점 점령을 챙기는 유연한 편성이 빛납니다.',
        strengths: '정예 5~6인 구성부터 잔고르 혼합 8~10인 구성까지 상대에 따라 팀 형태를 완전히 바꿀 수 있고, 방호 무시 사이킥·치유·순간이동·2+ 아머까지 없는 게 없는 만능 툴킷을 갖췄습니다.',
        caution: '소서러별 주문·축복·9" 자동인형 거리 등 챙겨야 할 규칙이 많아 숙련도가 필요하며, 대-사이커 특화 팀(셀레스티안 등) 상대로는 루브릭·잔고르 비중 조절이 중요합니다.',
        recommend: '다채로운 마법 주문과 축복 커스터마이징, 정예 마린과 야수 보병의 하이브리드 편성을 즐기는 전략가에게 추천합니다.'
      }
    },

    // --- 가이드 해시태그 사전 (FACTION_TAG_GLOSSARY) ---
    tagGlossary: {
      '#블러디드토큰': '매 전략 단계·첫 적 처치·첫 아군 6" 내 사망마다 획득해 아군에게 할당하는 블러디드 고유 자원입니다. 보유 요원은 모든 무기에 정확 1을 얻습니다.',
      '#신들의시선': '블러디드 토큰을 보유한 생존 아군이 4명 이상일 때 1명을 지정해 정확 1의 일반 성공을 결정적 성공으로 자동 승격시키는 폭발적 화력 규칙입니다.',
      '#반역자물량': '12~14명 구성에 반역자 오그린·집행관·특수화기 3종을 조합해 물량과 중장갑 돌파력을 동시에 챙기는 편성 스타일입니다.',
      '#실시간변이': '전투 중 전략 포석과 근접 처치로 카오스 신도를 뮤턴트(7W)와 거대한 토먼트(13W)로 직접 진화시키는 카오스 컬트만의 핵심 기믹입니다.',
      '#저주받은선물': '첫 뮤턴트·첫 토먼트 변이 시 6종 중 주/보조 선물을 선택해 팀의 모든 변이체에 영구 능력(SV 4+, M+1", 무자비, 가시 돌기 등)을 부여합니다.',
      '#다크코뮨': '선동가·축복받은 칼날·아이코나크·마인드위치로 이루어진 지휘부입니다. 지원·사이킥·오라 버프로 신도와 변이체 무리를 이끕니다.',
      '#고어탱크': '고어몽거 각 요원이 보유한 3단계(비움/절반/가득) 혈액 자원입니다. 근접 처치로 채우고 생구아비테 특수 행동이나 플로이 강화에 사용합니다.',
      '#사격상한8W': '[코른의 룬] 규칙으로 모든 고어몽거는 단일 사격 행동당 최대 8피해까지만 입어 고화력 원샷 사격을 버티고 돌격할 수 있습니다.',
      '#초고속근접': '전원 이동력 7"와 생구아비테 [쇄도(+1")]·[격노(2회 근접)]로 전장을 가로질러 근접 난전을 강제하는 초공격적 운영입니다.',
      '#소서러사이킥': '운명·시간·워프불꽃 3개 학파 소서러가 둠볼트·플럭스블래스트·치유·순간이동·방어 재굴림 등 강력한 사이킥을 구사합니다.',
      '#젠취의축복': '각 소서러가 9종 축복 중 서로 다른 1종을 골라 사격 포화·이동+1"·비행·결정적 관통·궤멸 등 원하는 역할로 특화합니다.',
      '#하이브리드정예': '소서러·루브릭 마린(1선택)과 잔고르(0.5선택)를 자유롭게 섞어 5~10명 규모로 상대에 맞춘 로스터를 꾸릴 수 있습니다.'
    },

    // --- 전체 요원 역할 가이드 (OPERATIVE_ROLE_GUIDES) ---
    roleGuides: {
      // Blooded (16)
      bld_chieftain: { roleLabel: '토큰 지휘 · 신들의 시선 리더', summary: '블러디드 토큰 보유 또는 적 진영 진입만으로 상시 [신들의 시선]을 발동하고 사망 아군의 토큰을 회수하는 리더입니다.', tips: '볼트 피스톨/파워 웨폰으로 중근거리 마무리를 노리거나, 거너 플라즈마를 쓰지 않을 땐 플라즈마 피스톨로 직접 치명 화력을 꽂으세요.' },
      bld_enforcer: { roleLabel: '부상 무시 오라 · 1AP 강제 지휘', summary: '주변 6" 아군의 부상 페널티를 지우고 3" 내 아군에게 무료 1AP 행동을 강제하는 핵심 규율 장교입니다.', tips: '오그린이나 플라즈마 거너 옆에서 무료 사격/미션 행동을 시켜주고, 파워 피스트로 근접 진입 적을 응징하세요.' },
      bld_ogryn: { roleLabel: '16W 괴수 · 돌격 파쇄 탱커', summary: '16체력과 APL·충격·혼미 면역, 돌격 시 D3 피해로 전선 중앙을 부수는 블러디드의 핵심 탱커입니다.', tips: '미션 행동은 +1AP가 들므로(돌파·해치 제외) 거점 조작보다 중앙 돌격과 적 엘리트 파괴에 집중하세요.' },
      bld_grenadier: { roleLabel: '폭발물 · 자폭 견제 척탄병', summary: '다이아볼릭 밤과 무료 명중 3+ 프래그/크랙 수류탄, 사망 시 2" 자폭으로 적 밀집 대형을 붕괴시킵니다.', tips: '다이아볼릭 밤을 던지기 전에 죽으면 D6+2로 더 크게 터지므로 적 핵심 뭉침 한가운데로 과감히 파고드세요.' },
      bld_butcher: { roleLabel: '토큰 수급 · 흡혈 근접 딜러', summary: '집요·살상 5+ 클리버로 치명타를 뽑아 블러디드 토큰을 생산하고 처치 시 체력을 회복하는 근접 에이스입니다.', tips: '초반에 블러디드 토큰을 얹어 정확 1을 확보하면 치명타 발동과 토큰 수급 선순환이 매우 안정적입니다.' },
      bld_commsman: { roleLabel: 'APL+1 · 토큰 추가 생산 통신병', summary: '아군에게 +1 APL을 공급하고 자신이 토큰을 가진 상태에서 추가 블러디드 토큰을 생산하는 경제 요원입니다.', tips: '1턴에 통신병에게 블러디드 토큰 1개를 배정해 [신성모독 작동]으로 팀 토큰 풀을 빠르게 4개 이상으로 불리세요.' },
      bld_corpseman: { roleLabel: '스팀 버퍼 · 2D3 야전 치유', summary: '전투 전 아군 1명에게 [광폭] 또는 [강화] 스팀을 미리 투여하고 전투 중 2D3 치유·버프를 공급합니다.', tips: '오그린이나 도살자에게 전투 전 [강화(5+ 피해-1)]나 [광폭(근접 혹독)] 스팀을 걸어두면 효율이 극대화됩니다.' },
      bld_flenser: { roleLabel: '은폐 돌격 · 사망 타격 암살자', summary: '은폐 상태로 돌격할 수 있고 지형 옆에서 살상 5+를 얻으며 죽으면서도 최후 타격을 꽂는 암살자입니다.', tips: '엄폐 벽을 끼고 은폐로 접근해 적 저격수나 부상 엘리트를 기습하세요. 맞교환으로 죽어도 1타를 더 넣습니다.' },
      bld_gunner_plasma: { roleLabel: '주력 대장갑 플라즈마 (특수화기)', summary: '관통 1·과충전 살상 5+로 적 엘리트를 녹이는 팀의 핵심 원거리 주포입니다(팀 플라즈마 1개 제한).', tips: '블러디드 토큰과 신들의 시선을 얹어 과충전 사격을 쏘면 고방어 스페이스 마린도 한 번에 빈사로 만듭니다.' },
      bld_gunner_melta: { roleLabel: '6" 초화력 멜타 (특수화기)', summary: '6" 이내 궤멸 4·관통 2로 어떤 탱커든 한 발에 증발시키는 근거리 대장갑 요원입니다.', tips: '통신병 +1 APL이나 집행관 강제 집행과 조합해 엄폐 밖으로 튀어나와 멜타를 꽂으세요.' },
      bld_gunner_grenade: { roleLabel: '프래그/크랙 다목적 유탄수', summary: '호드 상대 프래그(폭발 2")와 엘리트 상대 크랙(관통 1)을 유연하게 전환하는 중거리 화기병입니다.', tips: '거점에 모인 적에게 프래그로 광역 압박을 넣거나, 토큰 정확 1을 받아 크랙 명중 안정성을 높이세요.' },
      bld_gunner_flamer: { roleLabel: '2+ 엄폐 무시 화염 소탕병', summary: '명중 2+·포화·격류 2"로 은폐 엄폐 뒤의 다수 보병을 단번에 소탕하는 근거리 화기병입니다.', tips: '실내전이나 다수 보병 팩션 상대로 좁은 통로와 중앙 거점을 청소할 때 최고의 효율을 냅니다.' },
      bld_sharpshooter: { roleLabel: '표적 지정 · 무성 저격수', summary: 'TP1 지정 표적에게 상시 신들의 시선으로 사격하며 위장 망토로 장거리 총격전을 버티는 저격수입니다.', tips: 'TP1 전략 포석으로 적 핵심 리더나 거너를 [피로 속삭인 이름]으로 지정해 고지 은폐에서 계속 압박하세요.' },
      bld_thug: { roleLabel: '일반 피해 -1 · 전선 돌격 탱커', summary: 'SV 4+와 일반 피해 3+ 경감(질긴 맷집), 무자비 헤비 클럽으로 전선을 버티는 가성비 탱커입니다.', tips: '강화 스팀과 중첩되지 않으므로 스팀은 다른 요원에게 양보하고, 폭력배는 거점 선봉에 세우세요.' },
      bld_trench_sweeper: { roleLabel: '방패 2막기 · 방어 재굴림 호위병', summary: '방패 태세 시 사격 방어 전체 재굴림과 9W·SV 4+로 포화를 받아내며 근접에서 2개씩 막아내는 방패병입니다.', tips: '전진 시 방패 태세를 켜고 아군 핵심 딜러(플라즈마·족장) 앞을 막아주며 [어둠의 총애] 대신 맞기 대상으로도 훌륭합니다.' },
      bld_trooper: { roleLabel: 'GA2 물량 · 거점/희생 보병', summary: '2명 연속 운용(GA2)으로 거점을 선점하고 [어둠의 총애] 대신 맞기 및 토큰 생산을 돕는 기본 보병입니다.', tips: '핵심 요원 3" 내에 붙여두어 대신 맞기 방패로 쓰거나, GA2로 빠르게 외곽 목표물을 확보하세요.' },

      // Chaos Cult (7)
      cc_demagogue: { roleLabel: '무료 돌격/근접 지휘 리더', summary: '9" 이내 아군에게 무료 근접전 또는 무료 3" 돌격/질주를 지시해 변이체 화력을 폭증시키는 리더입니다.', tips: '직접 1선에 나서기보다 신도·축복받은 칼날 뒤에서 [충실한 추종자] 보호를 받으며 토먼트에게 무료 근접전을 걸어주세요.' },
      cc_blessed_blade: { roleLabel: '동시 운용 · 후퇴 차단 호위병', summary: '2명이 6" 내에서 동시 운용되며 살상 5+ 코뮨 블레이드와 적 후퇴 시 D3+1(2명이면 2D3+2) 피해로 적을 묶습니다.', tips: '2명을 함께 붙여 움직여 [일심동체] 협공을 넣고, 적 핵심 요원이 도망치지 못하게 퇴로를 틀어막으세요.' },
      cc_iconarch: { roleLabel: '4" 피해 증감 오라 · 사이커 깃발', summary: '4" 내 아군 피해 -1(활력) 또는 적 받는 피해 +1(부패) 사이킥 오라와 불타는 향로 화염을 겸비한 핵심 지원가입니다.', tips: '전진할 땐 [활력]으로 생존을 챙기고, 토먼트·뮤턴트가 돌격하는 턴엔 [부패]로 전환해 모든 타격 피해를 +1 올리세요.' },
      cc_mindwitch: { roleLabel: '궤멸 2 사이킥 · APL-1/소용돌이', summary: '살상 3+ 궤멸 2 지옥의 응시로 방호를 뚫고, 적 APL -1 및 사악한 소용돌이 장판 피해로 거점을 압박합니다.', tips: '고방어 엘리트(SV 2+/3+)에게 지옥의 응시를 꽂고, 상대가 거점에 붙어 있으면 소용돌이 마커로 매 턴 지속 피해를 주세요.' },
      cc_devotee: { roleLabel: 'GA2 신도 · 변이 예비군', summary: '2명 연속 운용으로 거점을 잡고 근접 처치나 전략 포석을 통해 뮤턴트·토먼트로 진화하는 기반 병력입니다.', tips: '초반에는 은폐로 최대한 생존하며 변이할 몸을 보존하고, 다크 코뮨 3" 내에 1~2명을 남겨 대신 맞기 보험을 챙기세요.' },
      cc_mutant: { roleLabel: '1차 변이 · 집요/파쇄 돌격체', summary: '집요·파쇄 근접 공격과 부자연스러운 재생(5+ 피해-1), 주 저주받은 선물을 받아 전선을 밀어붙이는 1차 변이체입니다.', tips: '열렬한 맹공(근접 정확 2)과 조합하면 명중 4+의 불안정함이 사라집니다. 체력이 깎였다면 토먼트 진화나 D3+1 회복을 노리세요.' },
      cc_torment: { roleLabel: '최종 변이 · 13W 악마 괴수', summary: '13체력·5A 집요·파쇄와 주+보조 2개 저주받은 선물을 모두 갖춘 카오스 컬트의 최종 결전 병기입니다.', tips: '미션 행동은 불가하므로 오직 적 엘리트 분쇄와 거점 장악 방해에 투입하고, [악마 해방]으로 무료 2회 근접전을 퍼부으세요.' },

      // Goremongers (7)
      gm_blood_herald: { roleLabel: '자가 충전 · 2+ 화염 성상 리더', summary: '비어있는 고어 탱크를 스스로 채우고 일반 피해 1회를 무시하며 2+ 포화 코른의 성상으로 원근거리 모두 강한 리더입니다.', tips: '탱크를 아낌없이 생구아비테에 소모해도 [코른의 은총]으로 즉시 절반을 복구할 수 있어 턴마다 압도적인 기동력을 냅니다.' },
      gm_bloodtaker: { roleLabel: '의식 충전 · 8" 혈액 수혈 지원', summary: '의식용 검으로 피해만 줘도 탱크를 채우고 8" 내 아군에게 고어 탱크를 수혈해 팀 전체의 폭주를 유지합니다.', tips: '탱크가 비어 멈춘 스컬클레이머나 임페일러에게 [수혈 의식]으로 피를 공급해 핵심 콤보를 끊기지 않게 이어주세요.' },
      gm_impaler: { roleLabel: '8" 작살 끌기 · 혼미/관통 제어', summary: '플레시스큐어로 8" 적을 끌어오고 혼미·결정적 관통 1을 걸며 [고어 연료]로 중상까지 부여하는 전술 핵심입니다.', tips: '고지나 엄폐 뒤의 적 핵심 사격수를 [끌기*]로 아군 근접 사거리 안으로 당겨온 뒤 아군 돌격으로 깔끔히 처리하세요.' },
      gm_inciter: { roleLabel: '질주+사격 · 출혈 탱크 펌핑', summary: '1AP로 질주+집중 사격을 동시 수행하고 적에게 출혈 토큰을 남겨 8" 내 아군들의 고어 탱크를 채워줍니다.', tips: '쌍수 오토피스톨(집요·궤멸 1·파쇄)로 먼저 적에게 상처를 내 출혈 토큰을 묻히면 뒤따라오는 근접 요원들이 탱크를 채우고 돌격합니다.' },
      gm_skullclaimer: { roleLabel: '치명→일반 방어 · +1CP 도끼 괴수', summary: '받는 치명 피해를 모두 일반 피해로 바꾸는 맷집과 5/6 무자비 그레이트 체인액스, 처치 시 +1CP를 갖춘 주력 딜러입니다.', tips: '고어 탱크 가득 참([강화된 폭력] 혹독) + 생구아비테 [격노] 2회 근접으로 적 엘리트 탱커를 정면에서 쪼개고 CP까지 챙기세요.' },
      gm_stalker: { roleLabel: '고지 등반 · 낙하 강습 혹독 암살자', summary: '수직 2" 등반으로 고지에 올라가 내려찍거나 고지 위 적을 혹독(전체 재굴림)으로 베어 넘기는 암살자입니다.', tips: '적 저격수가 고지에 올라가 있다면 스토커가 가장 완벽한 카운터입니다. 낙하 강습 혹독과 파쇄로 단숨에 끊어내세요.' },
      gm_aspirant: { roleLabel: '7" 체인글레이브 · 연쇄 돌격병', summary: '4/5 파쇄 체인글레이브와 근접 종료 후 2" 무료 돌격([광적인 피의 갈망])으로 적 진형을 휘젓는 기본 돌격병입니다.', tips: '적을 근접 처치한 뒤 2" 무료 돌격으로 인접한 다른 적 사격수에게 달라붙어 상대 사격 각을 봉쇄하는 플레이가 강력합니다.' },

      // Warpcoven (10)
      wc_sorc_destiny: { roleLabel: '둠볼트 · 방어 재굴림 운명 소서러', summary: '궤멸 2·살상 5+ 둠볼트와 아군 사격 방어 전체 재굴림, 적 6 강제 재굴림을 보유한 최상급 올라운더 소서러입니다.', tips: '[아스트랄 포격]을 달면 둠볼트가 2" 궤멸 2 광역기가 됩니다. 아군 루브릭에게 [운명의 보호]를 걸어 불사 전선을 만드세요.' },
      wc_sorc_tempyrion: { roleLabel: '2D3 치유 · 순간이동 시간 소서러', summary: '폭발 2" 파쇄 플럭스블래스트, 6" 2D3 치유([재구성 의식]), 아군 순간이동([시간의 흐름])으로 팀 유지력과 기동성을 책임집니다.', tips: '앞선에서 싸우고 빠지려는 아군 소서러나 루브릭을 [시간의 흐름]으로 안전한 엄폐 뒤로 되돌리고 2D3로 치료하세요.' },
      wc_sorc_warpfire: { roleLabel: '엄폐 무시 화염 · 집요 표식 소서러', summary: '포화·저밀도 색적 파이어스톰과 명중 악화 마인드번, 적에게 [점화](집요) 표식을 찍는 화력·디버프 소서러입니다.', tips: '은폐·엄폐 숨은 적을 파이어스톰으로 태우고, 적 핵심 딜러에게 마인드번 치명타로 명중 -1 디버프를 박아 무력화하세요.' },
      wc_sorc_destiny_sub: { roleLabel: '운명 학파 추가 소서러', summary: '리더 외 추가 편성하는 운명의 소서러입니다. 둠볼트 화력과 운명의 보호·파괴 지원으로 3소서러 진형을 완성합니다.', tips: '다른 소서러 9" 내를 유지해 [소서러 형제단] 집요와 [사이킥 카발] 주문 공유 시너지를 극대화하세요.' },
      wc_sorc_tempyrion_sub: { roleLabel: '시간 학파 추가 소서러', summary: '리더 외 추가 편성하는 시간의 소서러입니다. 2D3 치유와 시간의 흐름 순간이동으로 아군 정예를 살려냅니다.', tips: '중후반 소모전에서 2D3 치유를 매 턴 돌려 소서러·루브릭의 14~15W 맷집을 극대화하세요.' },
      wc_sorc_warpfire_sub: { roleLabel: '워프불꽃 학파 추가 소서러', summary: '리더 외 추가 편성하는 워프불꽃 소서러입니다. 광역 화염과 점화(집요) 지원으로 팀 전체 화력을 끌어올립니다.', tips: '호드 팩션이나 은폐 위주 팀 상대로 파이어스톰과 [비물질 시야] 축복을 조합하면 숨을 곳을 완전히 없앨 수 있습니다.' },
      wc_rubric_gunner: { roleLabel: 'SV 2+ · 소울리퍼/워프플레이머 주포', summary: 'SV 2+ 중장갑에 5A 관통 1 소울리퍼 캐논 또는 2+ 포화 관통 1 워프플레이머를 든 핵심 화력 거점입니다.', tips: '항상 아군 소서러 9" 이내를 유지해 APL 3을 지키고, [모든 것은 먼지] 플로이로 일반 피해를 1로 흘려내세요.' },
      wc_rubric_icon: { roleLabel: 'SV 2+ · 거점 점령 아이콘 베어러', summary: '2+ 아머와 인페르노 볼트건(관통 1), 거점 점령 APL +1로 중앙 목표물을 단단히 틀어쥐는 깃발병입니다.', tips: '소서러 9" 안에서 중앙 거점을 밟고 [운명의 보호]를 받으면 적이 치우기 극도로 까다로운 요새가 됩니다.' },
      wc_rubric_warrior: { roleLabel: 'SV 2+ · 정지/대응 집요 볼터병', summary: '이동 없이 사격하거나 대응 시 인페르노 볼트건(관통 1)에 집요를 얻는 튼튼한 중장갑 보병입니다.', tips: '[마법 탄약(궤멸 1)] 장비를 챙기면 정지 집요 + 관통 1 + 궤멸 1의 압도적인 볼트건 화력이 나옵니다.' },
      wc_tz_champion: { roleLabel: '0.5선택 · 무료 2연타 근접 야수', summary: '0.5선택 가성비로 그레이트액스/블레이드와 첫 근접 생존 시 무료 2차 근접전을 퍼붓는 잔고르 에이스입니다.', tips: '[야만적 무리] 플로이(정확 1+중상)와 [돌연변이 무리] 동시 운용을 묶어 적 후방이나 거점 수비병을 단숨에 찢으세요.' },
      wc_tz_horn: { roleLabel: '0.5선택 · 0AP 잔고르 이동+1"', summary: '0AP [브레이혼]으로 팀 전체 잔고르의 이동력을 7"로 끌어올려 1턴 거점 선점과 돌격 각을 여는 지원병입니다.', tips: '잔고르를 2명 이상 기용한다면 최우선 필수 픽입니다. 매 턴 0AP 브레이혼을 잊지 말고 먼저 울리세요.' },
      wc_tz_icon: { roleLabel: '0.5선택 · 3" 잔고르 피해-1 깃발', summary: '거점 점령 APL +1과 3" 내 잔고르 일반 피해 3+ -1 경감으로 잔고르 무리의 생존력을 끌어올립니다.', tips: '잔고르 챔피언·워리어와 함께 움직이며 중앙 거점 싸움에서 점령 우위와 버티기를 동시에 챙기세요.' },
      wc_tz_warrior: { roleLabel: '0.5선택 · 방패/쌍검/미션 보병', summary: '적 진영 미션 행동 -1AP([유물 사냥꾼])와 방패(SV 4+·2막기) 또는 쌍검(균형)을 고르는 다목적 잔고르입니다.', tips: '전선 막기용은 방패(SV 4+), 공격용은 쌍검(균형)을 선택해 소서러·루브릭이 미션에 AP를 낭비하지 않게 도와주세요.' }
    },

    // --- 전략/총력전 플로이 & 전용 장비 4종 (FACTION_PLOYS) ---
    ploys: {
      blooded: {
        strategy: [
          {
            id: 'bld_s1', name: '영광의 처단', eng: 'Glory Kill', cp: 1,
            desc: '비용: 1 CP (26.10 에라타: 시야 불필요) · 효과: 적 1명 지정. 이번 TP 끝까지 아군 블러디드가 해당 적을 사격·근접·반격 시 무기 [집요(Ceaseless)], 블러디드 토큰 보유 아군은 [혹독(Relentless)] 부여 (교전 자동/토글 반영).'
          },
          {
            id: 'bld_s2', name: '무모한 야망가', eng: 'Reckless Aspirant', cp: 1,
            desc: '비용: 1 CP · 조건: 상대 진영 완전 내부 아군이 사격·근접 시 · 효과: 블러디드 토큰 미보유 아군은 무기 [정확 1(Accurate 1)], 토큰 보유 아군은 무기 [맹공(Punishing)] 부여 (교전 토글 반영).'
          },
          {
            id: 'bld_s3', name: '악의적인 투지', eng: 'Malevolent Grit', cp: 1,
            desc: '비용: 1 CP · 조건: 블러디드 토큰 보유 또는 상대 진영 완전 내부 아군이 사격 피격 시 · 효과: 방어 주사위 1개 무료 재굴림 (교전 자동/토글 반영).'
          },
          {
            id: 'bld_s4', name: '쓰라린 최후', eng: 'Bitter Demise', cp: 1,
            desc: '비용: 1 CP (에라타: 제거 전 적용) · 조건: 아군 블러디드 무력화 시 · 효과: 1D3을 굴려 3(블러디드 토큰 보유 시 2+)이 나오면 시야 내 2" 적 1명에게 주사위 눈만큼 즉시 피해.'
          }
        ],
        firefight: [
          {
            id: 'bld_f1', name: '냉혹한 무시', eng: 'Callous Disregard', cp: 1,
            timing: '사격 유효 대상 지정 시 (아군과 근접 중인 적)',
            desc: '비용: 1 CP · 효과: 아군이 적 장악 범위 내에 있어도 그 적을 사격 대상으로 지정 가능. 단, 실패로 폐기되는 공격 주사위마다 그 눈만큼 대상 장악 범위 내 아군 1명에게 오사 피해.'
          },
          {
            id: 'bld_f2', name: '명성의 순간', eng: 'Moment of Repute', cp: 1,
            timing: '신들의 시선 아군 운용 중 행동 전후',
            desc: '비용: 1 CP · 조건: [신들의 시선] 상태 아군 운용 중 행동 전후 · 효과: 해당 운용 끝까지 APL +1 증가.'
          },
          {
            id: 'bld_f3', name: '보상 획득', eng: 'Reward Earned', cp: 1,
            timing: '토큰 보유 아군이 2" 내 적 무력화 시',
            desc: '비용: 1 CP ([카오스 인장] 장비 보유 시 0 CP!) · 효과: 블러디드 토큰 보유 아군이 2" 이내 적을 무력화할 때 블러디드 토큰 +1 즉시 획득.'
          },
          {
            id: 'bld_f4', name: '어둠의 총애', eng: 'Dark Favour', cp: 1,
            timing: '토큰 보유 아군이 사격(폭발/격류 제외) 또는 근접 대상 지정 시',
            desc: '비용: 1 CP (에라타) · 효과: 토큰 보유 아군 대신 시야 내 3" 다른 아군 1명이 공격 대상이 됨(사격 시 엄폐·차폐는 원래 대상 기준 그대로 적용 · 폭발/격류 불가).'
          }
        ],
        equipment: [
          { id: 'bld_e1', name: '카오스 인장', eng: 'Chaos Sigil', icon: '', max: 0, usageScope: 'passive', handler: 'ploy_discount', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: [보상 획득(Reward Earned)] 화력 플로이의 비용이 0 CP가 됩니다.' },
          { id: 'bld_e2', name: '불길한 전리품', eng: 'Sinister Trophies', icon: '', max: 0, usageScope: 'passive', handler: 'combat', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 블러디드 토큰을 보유한 아군 2" 이내 적이 해당 아군을 사격·근접·반격할 때 공격 주사위 눈 1 재굴림 불가 (교전 자동/토글 반영).' },
          { id: 'bld_e3', name: '피의 숭배 상징', eng: 'Symbols of Bloody Worship', icon: '', max: 0, usageScope: 'passive', handler: 'manual', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 블러디드가 행동 종료 시 무력화되지 않았고 해당 행동 중 적에게 피해를 입혔다면 잃은 체력 1 회복 (도살자 불경한 자양과 중첩).' },
          { id: 'bld_e4', name: '사악한 칼날', eng: 'Wicked Blades', icon: '', max: 0, usageScope: 'passive', handler: 'combat', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 전투 동안 모든 아군의 총검, 총검 & 방패, 조악한 칼날의 일반·치명 피해 모두 +1 증가 (교전 자동 반영).' }
        ]
      },

      chaos_cult: {
        strategy: [
          {
            id: 'cc_s1', name: '고통 속의 환희', eng: 'Exaltation in Pain', cp: 1,
            desc: '비용: 1 CP (에라타) · 효과: 아군 카오스 컬트 무기 명중의 부상 페널티 무시 & 체력이 감소한(Wounded) 아군이 사격 피격 시 방어 주사위 1개 무료 재굴림 (교전 자동 반영).'
          },
          {
            id: 'cc_s2', name: '열렬한 맹공', eng: 'Fervent Onslaught', cp: 1,
            desc: '비용: 1 CP (에라타) · 효과: 아군 카오스 컬트 근접 무기에 [정확 1(Accurate 1)], 뮤턴트 또는 토먼트는 [정확 2(Accurate 2)] 부여 (교전 자동 반영).'
          },
          {
            id: 'cc_s3', name: '악몽의 피조물', eng: 'Creatures of Nightmare', cp: 1,
            desc: '비용: 1 CP · 효과: 목표물 마커 점령 판정 시 아군 뮤턴트·토먼트 2" 이내에 있는 적이 포함된 상대 측 총 APL 합산을 1 낮게 취급 (APL 변화와 누적).'
          },
          {
            id: 'cc_s4', name: '역겨운 오라', eng: 'Sickening Aura', cp: 1,
            desc: '비용: 1 CP (26.11 에라타: 장악 범위) · 효과: 아군 뮤턴트 또는 토먼트의 장악 범위(1") 내 적의 무기 명중 수치가 +1 악화됨 (부상과 비누적 · 교전 자동 반영).'
          }
        ],
        firefight: [
          {
            id: 'cc_f1', name: '충실한 추종자', eng: 'Faithful Follower', cp: 1,
            timing: '다크 코뮨 요원이 사격(폭발/격류 제외) 또는 근접 대상 지정 시',
            desc: '비용: 1 CP (에라타) · 효과: 다크 코뮨 요원 대신 시야 내 3" 비-다크 코뮨 아군 1명이 공격 대상이 됨(사격 시 엄폐·차폐는 원래 대상 기준 그대로 적용 · 폭발/격류 불가).'
          },
          {
            id: 'cc_f2', name: '혐오스러운 변이', eng: 'Abhorrent Mutation', cp: 1,
            timing: '비-다크 코뮨 아군 운용 시',
            desc: '비용: 1 CP · 효과: 운용 중인 비-다크 코뮨 아군 1명에게 [저주받은 선물] 1종을 추가로 부여(전투당 요원별 1회 · 이후 다른 형태로 변이해도 유지).'
          },
          {
            id: 'cc_f3', name: '광란의 최후', eng: 'Frenzied Demise', cp: 1,
            timing: '뮤턴트 또는 토먼트 무력화 시 (제거 전)',
            desc: '비용: 1 CP (에라타) · 효과: 무력화된 뮤턴트/토먼트 제거 전, 시야 내 2" 적 1명에게 D3 피해 (토먼트는 D6 피해).'
          },
          {
            id: 'cc_f4', name: '악마 해방', eng: 'Unleash the Daemon', cp: 1,
            timing: '뮤턴트 또는 토먼트 운용 중 행동 전후',
            desc: '비용: 1 CP (에라타) · 효과: 해당 운용 동안 뮤턴트/토먼트가 근접전(Fight)을 2회 수행 가능하며, 그중 1회는 무료(0 AP).'
          }
        ],
        equipment: [
          { id: 'cc_e1', name: '불길한 경전', eng: 'Baleful Script', icon: '', max: 1, usageScope: 'per_battle', handler: 'gambit', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '전투당 1회 전략 포석: 현재 보유 중인 [저주받은 선물] 1종을 다른 선물로 교체합니다(혐오스러운 변이 개별 선물 교체 시 해당 요원만 적용).' },
          { id: 'cc_e2', name: '은밀한 위장', eng: 'Covert Guises', icon: '', max: 1, usageScope: 'per_battle', handler: 'gambit', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '장비 공개 직후 1D3 굴림 · TP1 전략 포석: 아군 드롭존 완전 내부 카오스 신도 최대 D3명이 즉시 무료 재배치 수행(드롭존 3" 완전 내부 종료).' },
          { id: 'cc_e3', name: '불경한 부적', eng: 'Unholy Talisman', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군 카오스 컬트가 사격 피격 시 방어 주사위 굴림 단계에서 일반 방어 성공 1개를 치명 방어로 승격 보전 (교전 버튼 연동).' },
          { id: 'cc_e4', name: '사악한 축복', eng: 'Vile Blessing', icon: '', max: 1, usageScope: 'per_battle', handler: 'combat', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '전투당 1회: 비-신도 아군이 일반 피해 주사위를 맞을 때 해당 피해 무시(뮤턴트/토먼트는 부자연스러운 재생 굴림 전에 택1 · 피해 특성 팝업 연동).' }
        ]
      },

      goremongers: {
        strategy: [
          {
            id: 'gm_s1', name: '강화된 폭력', eng: 'Enhanced Violence', cp: 1,
            desc: '비용: 1 CP · 효과: 고어 탱크가 [절반]인 아군의 근접 무기에 [균형(Balanced)], [가득 참]인 아군은 [혹독(Relentless)] 부여 (생구아비테 소모 후 기준 판정 · 교전 자동 반영).'
          },
          {
            id: 'gm_s2', name: '증강된 인내력', eng: 'Augmented Endurance', cp: 1,
            desc: '비용: 1 CP · 조건: 아군 고어몽거 사격 피격 시 · 효과: 고어 탱크 [절반]이면 방어 주사위 1개 무료 재굴림, [가득 참]이면 원하는 만큼 재굴림 (교전 자동 반영).'
          },
          {
            id: 'gm_s3', name: '피투성이 집념', eng: 'Gory Tenacity', cp: 1,
            desc: '비용: 1 CP · 조건: 아군이 근접전·반격 중 처음 타격당할 때 · 효과: 그 첫 타격으로 입는 피해를 절반(올림, 최소 2)으로 경감 (교전 자동 안내).'
          },
          {
            id: 'gm_s4', name: '피의 사냥', eng: 'Hunt for Blood', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 고어몽거 1명 선택. 은폐 명령이면 교전으로 변경하고 즉시 최대 3" 무료 돌격(Charge) 수행.'
          }
        ],
        firefight: [
          {
            id: 'gm_f1', name: '억제할 수 없는 공격성', eng: 'Unbridled Aggression', cp: 1,
            timing: '돌격한 운용의 근접 공격 주사위 굴림 종료 시',
            desc: '비용: 1 CP · 조건: 이번 운용에 돌격(Charge)한 아군이 근접전 공격 굴림 종료 시 · 효과: 해당 근접 무기에 [중상(Severe)] 부여 (교전 즉발 반영).'
          },
          {
            id: 'gm_f2', name: '피의 갈증', eng: 'Gorethirst', cp: 1,
            timing: '은폐 명령 아군으로 대응(Counteract) 수행 시',
            desc: '비용: 1 CP · 효과: 은폐 명령 아군이 먼저 교전 명령으로 전환하고 대응 수행 가능(단 돌격·사격·근접전 중 하나만 수행 가능).'
          },
          {
            id: 'gm_f3', name: '파괴적 최후', eng: 'Destructive Demise', cp: 1,
            timing: '아군 고어몽거 무력화 시 (제거 전)',
            desc: '비용: 1 CP · 효과: 제거 전 장악 범위 내 적 1명에게 고어 탱크 단계별 즉시 피해 — 비어있음: D3 / 절반: D3+1 / 가득 참: D3+2.'
          },
          {
            id: 'gm_f4', name: '살점 찢기', eng: 'Lacerate Flesh', cp: 1,
            timing: '고어 탱크가 비어있는 아군 운용·대응 시작 시',
            desc: '비용: 1 CP · 효과: 비어있는 고어 탱크를 즉시 +1단계 상승. 운용/대응 종료 시 1단계 하락(생구아비테 아님), 하락 불가(이미 비움) 시 자해 D3 피해.'
          }
        ],
        equipment: [
          { id: 'gm_e1', name: '피투성이 토템', eng: 'Gory Totem', icon: '', max: 0, usageScope: 'passive', handler: 'combat', isMarker: true, markerLabel: '피투성이 토템 (3" 적 재굴림 차단)', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '아군 진영 완전 내부 배치(다른 마커 2" 초과 · 피투성이 시체 제외): 토템 3" 이내 적이 사격·근접·반격 시 공격 주사위 재굴림 불가 (교전 토글 반영).' },
          { id: 'gm_e2', name: '피투성이 시체', eng: 'Bloody Cadaver', icon: '', max: 0, usageScope: 'passive', handler: 'gambit', isMarker: true, markerLabel: '피투성이 시체 (준비 시 탱크+1)', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '아군 진영 완전 내부 배치(마커 획득 가능): 매 전략 단계 준비 시 시체를 통제 중이며 적 장악 범위 밖인 아군 1명의 고어 탱크 +1단계 상승.' },
          { id: 'gm_e3', name: '카오스 인장', eng: 'Chaos Sigil', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군 고어몽거 사격 피격 시 방어 주사위 굴림 시작 단계에 상대 관통 수치 -1 완화(관통 1 무시 · 교전 버튼 연동).' },
          { id: 'gm_e4', name: '손목 사슬', eng: 'Wrist Chains', icon: '', max: 1, usageScope: 'per_tp', handler: 'grant_weapon', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회 (26.08 에라타): 사격 시 체인블레이드·체인글레이브·그레이트 체인액스(무자비 제외)·픽리퍼를 사거리 2" 원거리 무기로 투척 사격([강화된 폭력] 균형/혹독 유지 · 교전 원거리 무기 자동 추가).' }
        ]
      },

      warpcoven: {
        strategy: [
          {
            id: 'wc_s1', name: '에테르 수호', eng: 'Aetherial Warding', cp: 1,
            desc: '비용: 1 CP · 조건: 아군 워프코븐이 관통 1(Piercing 1) 원거리 무기에 사격 피격 시 · 효과: 상대 무기의 관통 1을 결정적 관통 1(Piercing Crits 1)로 약화 (교전 자동 반영).'
          },
          {
            id: 'wc_s2', name: '운명 자체가 내 무기', eng: 'Fate Itself Is My Weapon', cp: 1,
            desc: '비용: 1 CP · 효과: 2D6을 굴려 예약해 두고, 재굴림 전 아군 또는 상대의 공격 주사위 1개를 예약 주사위로 교체(합계 9 미만이면 1개 사용 시 남은 1개 폐기 · 트래커 배너 2D6 버튼 지원).'
          },
          {
            id: 'wc_s3', name: '소서러 형제단', eng: 'Brotherhood of Sorcerers', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 소서러의 사이킥 무기에 [균형(Balanced)], 9" 이내 다른 아군 소서러가 있으면 [집요(Ceaseless)] 부여 (교전 자동/토글 반영).'
          },
          {
            id: 'wc_s4', name: '야만적 무리', eng: 'Savage Herd', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 잔고르 근접 무기에 [정확 1(Accurate 1)], 근접 지원 중이거나 아군 소서러 6" 시야 내면 [중상(Severe)] 추가 부여 (교전 자동/토글 반영).'
          }
        ],
        firefight: [
          {
            id: 'wc_f1', name: '모든 것은 먼지', eng: 'All Is Dust', cp: 1,
            timing: '루브릭 마린이 공격 주사위로 일반 피해를 입을 때',
            desc: '비용: 1 CP · 효과: 아군 루브릭 마린에게 가해지는 공격 주사위 1개의 일반 피해를 1 피해로 경감 (피해 특성 팝업 연동).'
          },
          {
            id: 'wc_f2', name: '변덕스러운 계획', eng: 'Capricious Plan', cp: 1,
            timing: '소서러 운용 종료 시',
            desc: '비용: 1 CP · 효과: 소서러 운용 종료 시 제약 무시 무료 질주(Dash) 수행 또는 명령(교전↔은폐) 변경.'
          },
          {
            id: 'wc_f3', name: '사이킥 카발', eng: 'Psychic Cabal', cp: 1,
            timing: '아군 소서러 운용 시작 시',
            desc: '비용: 1 CP · 효과: 9" 이내 다른 아군 소서러의 사이킥 고유 행동 1개 또는 이번 TP 미사용 사이킥 원거리 무기 1개를 이번 운용 동안 빌려 사용.'
          },
          {
            id: 'wc_f4', name: '돌연변이 무리', eng: 'Mutant Herd', cp: 1,
            timing: '아군 잔고르 운용 시작 시',
            desc: '비용: 1 CP · 효과: 2" 이내 준비 상태인 다른 아군 잔고르 1명을 동시에 운용해 행동을 번갈아 수행합니다.'
          }
        ],
        equipment: [
          { id: 'wc_e1', name: '마법 탄약', eng: 'Ensorcelled Rounds', icon: '', max: 0, usageScope: 'passive', handler: 'combat', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 워프코븐의 인페르노 볼트건, 인페르노 볼트 피스톨, 오토피스톨에 [궤멸 1(Devastating 1)] 부여 (교전 자동 반영).' },
          { id: 'wc_e2', name: '악마아귀 무기', eng: 'Daemonmaw Weapons', icon: '', max: 0, usageScope: 'passive', handler: 'combat', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 루브릭 마린 근접 무기 ATK +1 (3A→4A), 반격(Retaliate) 시 [정확 1(Accurate 1)] 부여 (교전 자동 반영).' },
          { id: 'wc_e3', name: '비전 로브', eng: 'Arcane Robes', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군 소서러에게 치명 피해를 입히려는 공격 주사위 1개를 일반 피해로 전환 (교전 버튼 연동).' },
          { id: 'wc_e4', name: '마법 두루마리', eng: 'Sorcerous Scrolls', icon: '', max: 1, usageScope: 'per_battle', handler: 'manual', source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '전투당 1회: 아군 소서러가 운용 또는 대응할 때 해당 소서러의 [젠취의 축복]을 미사용 축복 1종으로 즉시 교체.' }
        ]
      }
    },

    // --- 32x32 팩션 공식 토큰 SVG & 가이드 ---
    tokens: {
      bld_token: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#450a0a"/>
        <circle cx="16" cy="16" r="13.7" fill="#b91c1c" stroke="#fca5a5" stroke-width="1.1"/>
        <path d="M16 7 C16 7 10.5 14.2 10.5 18.5 C10.5 21.8 13 24.4 16 24.4 C19 24.4 21.5 21.8 21.5 18.5 C21.5 14.2 16 7 16 7 Z" fill="#ffffff"/>
        <circle cx="16" cy="18.6" r="2.2" fill="#991b1b"/>
      </svg>`,
      bld_gaze: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#450a0a"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#dc2626" stroke="#fde047" stroke-width="1.1"/>
        <path d="M6.8 16 C10 11.4 13 9.8 16 9.8 C19 9.8 22 11.4 25.2 16 C22 20.6 19 22.2 16 22.2 C13 22.2 10 20.6 6.8 16 Z" fill="#ffffff"/>
        <circle cx="16" cy="16" r="3.4" fill="#991b1b"/>
        <path d="M16 12.6 V19.4" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`,
      cc_mutate: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#3b0764"/>
        <circle cx="16" cy="16" r="13.7" fill="#991b1b" stroke="#f0abfc" stroke-width="1.1"/>
        <path d="M16 7 L23.5 19.5 L16 25 L8.5 19.5 Z" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M11 11 C13 7 19 7 21 11" fill="none" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="16" cy="16.5" r="2.5" fill="#ffffff"/>
      </svg>`,
      cc_vortex: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#2e1065"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#7e22ce" stroke="#e9d5ff" stroke-width="1.1"/>
        <path d="M16 8.5 A7.5 7.5 0 1 1 9.4 19.5 M16 12 A4 4 0 1 1 12.5 18" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="1.8" fill="#fde047"/>
      </svg>`,
      gm_tank: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#450a0a"/>
        <circle cx="16" cy="16" r="13.7" fill="#dc2626" stroke="#fecaca" stroke-width="1.1"/>
        <rect x="11" y="8" width="10" height="16" rx="3" fill="none" stroke="#ffffff" stroke-width="1.9"/>
        <rect x="12.5" y="14.5" width="7" height="8" rx="1.5" fill="#fde047"/>
        <path d="M13 8 V6 H19 V8" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`,
      gm_bleed: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#450a0a"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#991b1b" stroke="#fca5a5" stroke-width="1.1"/>
        <path d="M12.5 9.5 C12.5 9.5 9.2 14.5 9.2 17.2 C9.2 19.3 10.7 20.8 12.5 20.8 C14.3 20.8 15.8 19.3 15.8 17.2 C15.8 14.5 12.5 9.5 12.5 9.5 Z M20 12.5 C20 12.5 17.2 16.8 17.2 19.2 C17.2 21 18.5 22.3 20 22.3 C21.5 22.3 22.8 21 22.8 19.2 C22.8 16.8 20 12.5 20 12.5 Z" fill="#ffffff"/>
      </svg>`,
      wc_boon: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#083344"/>
        <circle cx="16" cy="16" r="13.7" fill="#0891b2" stroke="#a5f3fc" stroke-width="1.1"/>
        <path d="M16 6.8 C19.5 11.2 22 14.4 22 18 C22 21.4 19.4 24.2 16 24.2 C12.6 24.2 10 21.4 10 18 C10 14.4 12.5 11.2 16 6.8 Z" fill="#ffffff"/>
        <circle cx="16" cy="17.8" r="2.6" fill="#0891b2"/>
      </svg>`,
      wc_flux: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#164e63"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#0e7490" stroke="#fde047" stroke-width="1.1"/>
        <path d="M10 9.5 H22 L16 16 L22 22.5 H10 L16 16 Z" fill="#ffffff"/>
      </svg>`
    },

    tokenGuides: {
      blooded: [
        { key: 'bld_token', name: '블러디드 토큰', desc: '보유 아군 무기 정확 1 부여' },
        { key: 'bld_gaze', name: '신들의 시선 토큰', desc: '정확 1 일반 성공 → 결정적 성공 승격' }
      ],
      chaos_cult: [
        { key: 'cc_mutate', name: '변이 · 저주받은 선물', desc: '신도→뮤턴트→토먼트 진화 및 주/보조 선물' },
        { key: 'cc_vortex', name: '사악한 소용돌이 마커', desc: '장악 범위 내 적 배치·전략 단계마다 1 피해' }
      ],
      goremongers: [
        { key: 'gm_tank', name: '고어 탱크 토큰', desc: '비어있음 / 절반 / 가득 참 단계 추적' },
        { key: 'gm_bleed', name: '출혈 토큰', desc: '인사이터 쌍권총 부여 · 8" 내 아군 탱크 충전' }
      ],
      warpcoven: [
        { key: 'wc_boon', name: '젠취의 축복 토큰', desc: '소서러별 고유 축복·점화·마인드번 표시' },
        { key: 'wc_flux', name: '시간의 흐름 마커', desc: '6" 내 아군 다음 운용 종료 시 순간이동 지점' }
      ]
    },

    // --- 교전 자동화 (EXTRA_FACTION_COMBAT) ---
    combat: {
      blooded: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, atkFf, isMelee, isRanged } = ctx;
        const st = extGetStore(team);
        if (side === 'atk') {
          const hasBld = !!combat.ployConds.bld_has_token;
          combat.ployCondChips.push({ key: 'bld_has_token', label: '블러디드 토큰 보유 (정확 1)', active: hasBld });
          if (hasBld) {
            combat.extraAccurate += 1;
            combat.ployNotes.push('[팩션 규칙] 블러디드 토큰: 무기 정확 1(Accurate 1) 적용');
          }
          if (st.bldGaze === 'on' || (attacker && attacker.tplKey === 'bld_chieftain' && hasBld)) {
            combat.ployNotes.push('[팩션 규칙] 신들의 시선 활성: 정확 1 일반 성공 → 결정적 성공 승격 가능 (전투 특성 버튼)');
          }
          if (isMelee && attacker && attacker.tplKey === 'bld_flenser') {
            const nearTerr = !!combat.ployConds.bld_stalk_terr;
            combat.ployCondChips.push({ key: 'bld_stalk_terr', label: '잠복*: 지형 장악 범위 (살상 5+)', active: nearTerr });
            if (nearTerr) {
              combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
              combat.ployNotes.push('[무기 규칙] 잠복*: 지형 인접 근접전 살상 5+(Lethal 5+)');
            }
          }
          if ((team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'bld_enforcer')) {
            const nearEnf = (attacker && attacker.tplKey === 'bld_enforcer') || !!combat.ployConds.bld_enf_6in;
            if (!(attacker && attacker.tplKey === 'bld_enforcer')) {
              combat.ployCondChips.push({ key: 'bld_enf_6in', label: '집행관 6" 이내 (부상 무시)', active: nearEnf });
            }
            if (nearEnf) {
              combat.ignoreAtkInjured = true;
              combat.ployNotes.push('[요원 특성] 가혹한 규율가: 집행관 6" 이내 부상 페널티 무시');
            }
          }
          if (atkStrat.includes('bld_s1')) {
            const isMark = !!combat.ployConds.bld_s1_target;
            combat.ployCondChips.push({ key: 'bld_s1_target', label: '영광의 처단 지정 적 (집요/토큰 시 혹독)', active: isMark });
            if (isMark) {
              if (hasBld) {
                combat.extraRelentless = true;
                combat.ployNotes.push('[전략] 영광의 처단(토큰 보유): 지정 적 공격 혹독(Relentless)');
              } else {
                combat.extraCeaseless = true;
                combat.ployNotes.push('[전략] 영광의 처단: 지정 적 공격 집요(Ceaseless)');
              }
            }
          }
          if (atkStrat.includes('bld_s2')) {
            const inOpp = !!combat.ployConds.bld_s2_opp;
            combat.ployCondChips.push({ key: 'bld_s2_opp', label: '무모한 야망가: 상대 진영 내부', active: inOpp });
            if (inOpp) {
              if (hasBld) {
                combat.extraPunishing = true;
                combat.ployNotes.push('[전략] 무모한 야망가(토큰 보유): 상대 진영 내부 맹공(Punishing)');
              } else {
                combat.extraAccurate += 1;
                combat.ployNotes.push('[전략] 무모한 야망가: 상대 진영 내부 정확 1(Accurate 1)');
              }
            }
          }
          if (isRanged && atkFf.includes('bld_f1')) {
            combat.ployNotes.push('[화력] 냉혹한 무시: 아군 장악 범위 적 사격 허용 (실패 주사위 눈만큼 근접 아군 오사 피해)');
          }
          if (isMelee && hasTeamEquip(team, 'bld_e4') && prof && /총검|조악한 칼날/.test(String(prof.name || ''))) {
            combat.meleePloyDmgBonus += 1;
            combat.ployNotes.push('[장비] 사악한 칼날(Wicked Blades): 총검/조악한 칼날 일반·치명 피해 +1');
          }
        } else {
          // def side
          const hasBld = !!combat.ployConds.bld_def_token;
          combat.ployCondChips.push({ key: 'bld_def_token', label: '방어자 블러디드 토큰 보유', active: hasBld });
          if (isMelee && defStrat.includes('bld_s1') && combat.ployConds.bld_s1_target) {
            if (hasBld) {
              combat.defExtraRelentless = true;
              combat.ployNotes.push('[전략] 영광의 처단(반격·토큰): 혹독(Relentless)');
            } else {
              combat.defExtraCeaseless = true;
              combat.ployNotes.push('[전략] 영광의 처단(반격): 집요(Ceaseless)');
            }
          }
          if (isRanged && defStrat.includes('bld_s3')) {
            const gritOn = hasBld || !!combat.ployConds.bld_s3_opp;
            if (!hasBld) combat.ployCondChips.push({ key: 'bld_s3_opp', label: '악의적인 투지: 상대 진영 내부 (방어 재굴림)', active: gritOn });
            if (gritOn) {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
              combat.ployNotes.push('[전략] 악의적인 투지: 사격 방어 주사위 1개 무료 재굴림');
            }
          }
          if (isRanged && target && target.tplKey === 'bld_trench_sweeper') {
            const shOn = !!combat.ployConds.bld_shielding;
            combat.ployCondChips.push({ key: 'bld_shielding', label: '참호 소탕병 방패 태세 (방어 전체 재굴림)', active: shOn });
            if (shOn) {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 3;
              combat.ployNotes.push('[요원 특성] 방패 태세(Shielding): 사격 방어 주사위 원하는 만큼 무료 재굴림');
            }
          }
          if (hasTeamEquip(team, 'bld_e2') && hasBld) {
            const in2 = isMelee ? true : !!combat.ployConds.bld_e2_2in;
            if (isRanged) combat.ployCondChips.push({ key: 'bld_e2_2in', label: '불길한 전리품 2" 이내 (눈 1 재굴림 차단)', active: in2 });
            if (in2) {
              combat.blockRerollOnes = true;
              combat.ployNotes.push('[장비] 불길한 전리품: 토큰 보유 아군 2" 내 적 공격 눈 1 재굴림 차단');
            }
          }
        }
      },

      chaos_cult: (ctx) => {
        const { side, team, attacker, target, atkStrat, defStrat, isMelee, isRanged } = ctx;
        const st = extGetStore(team);
        const gifts = Array.isArray(st.ccGifts) ? st.ccGifts : [];
        const opHasGift = (op, name) => {
          if (!op) return false;
          if (op.tplKey === 'cc_torment') return gifts.includes(name);
          if (op.tplKey === 'cc_mutant') return gifts[0] === name;
          return false;
        };
        if (side === 'atk') {
          if (atkStrat.includes('cc_s1')) {
            combat.ignoreAtkInjured = true;
            combat.ployNotes.push('[전략] 고통 속의 환희: 부상으로 인한 무기 명중 페널티 무시');
          }
          if (isMelee && atkStrat.includes('cc_s2')) {
            const isMut = attacker && (attacker.tplKey === 'cc_mutant' || attacker.tplKey === 'cc_torment');
            combat.extraAccurate += isMut ? 2 : 1;
            combat.ployNotes.push(`[전략] 열렬한 맹공: 근접 무기 정확 ${isMut ? 2 : 1}(Accurate ${isMut ? 2 : 1})`);
          }
          if (isMelee && opHasGift(attacker, '강인한 힘줄')) {
            combat.ignoreAtkInjured = true;
            combat.ployNotes.push('[저주받은 선물] 강인한 힘줄: 근접 부상 명중 무시 & 무자비(Brutal)');
          }
          if ((team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'cc_iconarch')) {
            const detOn = !!combat.ployConds.cc_icon_det;
            combat.ployCondChips.push({ key: 'cc_icon_det', label: '아이코나크 [부패] 4" 내 적 (피해 +1)', active: detOn });
            if (detOn) {
              if (isRanged) { combat.rangedNormDmgBonus += 1; combat.rangedCritDmgBonus += 1; }
              else { combat.meleePloyDmgBonus += 1; }
              combat.ployNotes.push('[사이킥 오라] 파멸의 성상(부패): 4" 내 적 받는 일반·치명 피해 +1');
            }
          }
        } else {
          if (isRanged && defStrat.includes('cc_s1') && target && target.currentWounds < target.maxWounds) {
            if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
            combat.ployNotes.push('[전략] 고통 속의 환희: 체력 감소 아군 사격 방어 주사위 1개 무료 재굴림');
          }
          if (isMelee && defStrat.includes('cc_s2')) {
            const isMut = target && (target.tplKey === 'cc_mutant' || target.tplKey === 'cc_torment');
            combat.defExtraAccurate += isMut ? 2 : 1;
            combat.ployNotes.push(`[전략] 열렬한 맹공(반격): 근접 무기 정확 ${isMut ? 2 : 1}`);
          }
          if (defStrat.includes('cc_s4')) {
            const autoCtrl = isMelee && target && (target.tplKey === 'cc_mutant' || target.tplKey === 'cc_torment');
            const auraOn = autoCtrl || !!combat.ployConds.cc_s4_ctrl;
            if (!autoCtrl) combat.ployCondChips.push({ key: 'cc_s4_ctrl', label: '역겨운 오라: 뮤턴트/토먼트 장악 범위 적 (명중+1)', active: auraOn });
            if (auraOn) {
              const atkInj = attacker && attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj) && !combat.ignoreAtkInjured;
              if (!atkInj) combat.atkHitMod += 1;
              combat.ployNotes.push('[전략] 역겨운 오라(26.11): 뮤턴트/토먼트 장악 범위 내 적 명중 +1 악화 (부상 비누적)');
            }
          }
          if ((team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'cc_iconarch')) {
            const invOn = !!combat.ployConds.cc_icon_inv;
            combat.ployCondChips.push({ key: 'cc_icon_inv', label: '아이코나크 [활력] 4" 내 아군 (피해4+ -1)', active: invOn });
            if (invOn) {
              combat.defDmg4Minus1 = true;
              combat.ployNotes.push('[사이킥 오라] 파멸의 성상(활력): 4" 내 아군 받는 4+ 피해 -1 경감');
            }
          }
          if (isRanged) {
            if (combat.ccUnholyUsed) {
              combat.promoteDefSaveToCrit += 1;
              combat.ployNotes.push('[장비] 불경한 부적 적용됨: 일반 방어 1개 → 치명 방어 승격');
            } else if (hasTeamEquip(team, 'cc_e3')) {
              combat.ployActionBtns.push({ label: '불경한 부적 (일반 방어→치명 · TP1회)', fn: 'ccUseUnholyTalismanInCombat()' });
            }
          }
        }
      },

      goremongers: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, atkFf, isMelee, isRanged } = ctx;
        const st = extGetStore(team);
        const getOpTank = (op) => (op && st.gmOpTanks && st.gmOpTanks[op.id]) || st.gmTank || 'half';
        if (side === 'atk') {
          const tank = getOpTank(attacker);
          const sang = st.gmSang || '';
          const isWristThrown = isRanged && prof && /손목 사슬/.test(String(prof.name || ''));
          if (isMelee && sang === '분노') {
            combat.atkDiceMod += 1;
            combat.ployNotes.push('[생구아비테] 분노(Rage): 근접 무기 ATK +1 적용');
          }
          if ((isMelee || isWristThrown) && atkStrat.includes('gm_s1')) {
            if (tank === 'full') {
              combat.extraRelentless = true;
              combat.ployNotes.push('[전략] 강화된 폭력(고어 탱크 가득 참): 혹독(Relentless) 적용');
            } else if (tank === 'half') {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 강화된 폭력(고어 탱크 절반): 균형(Balanced) 적용');
            } else {
              combat.ployNotes.push('[전략] 강화된 폭력 활성 (고어 탱크 비어있음 — 미적용)');
            }
          }
          if (isMelee && atkStrat.includes('gm_s3')) {
            combat.ployNotes.push('[전략] 피투성이 집념: 근접전 첫 피격 타격 피해 절반(올림, 최소 2) 경감');
          }
          if (isMelee && atkFf.includes('gm_f1')) {
            combat.extraSevere = true;
            combat.ployNotes.push('[화력] 억제할 수 없는 공격성: 돌격 근접전 중상(Severe) 적용');
          }
          if (attacker && attacker.tplKey === 'gm_impaler' && prof && /플레시스큐어/.test(String(prof.name || ''))) {
            const gf = !!combat.ployConds.gm_gore_fuel;
            combat.ployCondChips.push({ key: 'gm_gore_fuel', label: '고어 연료(1AP) 활성 (중상)', active: gf });
            if (gf) {
              combat.extraSevere = true;
              combat.ployNotes.push('[요원 특성] 고어 연료(26.08): 플레시스큐어 중상(Severe) 적용');
            }
          }
          if (isMelee && attacker && attacker.tplKey === 'gm_stalker') {
            const roof = !!combat.ployConds.gm_rooftop;
            combat.ployCondChips.push({ key: 'gm_rooftop', label: '옥상 추적자: 2" 고지 낙하/적 고지 (혹독)', active: roof });
            if (roof) {
              combat.extraRelentless = true;
              combat.ployNotes.push('[요원 특성] 옥상 추적자: 근접 무기 혹독(Relentless)');
            }
          }
        } else {
          const tank = getOpTank(target);
          if (isRanged) {
            combat.ployNotes.push('[팩션 규칙] 코른의 룬: 단일 사격 행동당 최대 8피해 상한 (피해 9+ 시 특성 팝업 자동 경감)');
          }
          if (isRanged && defStrat.includes('gm_s2')) {
            if (tank === 'full') {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 3;
              combat.ployNotes.push('[전략] 증강된 인내력(가득 참): 사격 방어 주사위 원하는 만큼 무료 재굴림');
            } else if (tank === 'half') {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
              combat.ployNotes.push('[전략] 증강된 인내력(절반): 사격 방어 주사위 1개 무료 재굴림');
            }
          }
          if (isMelee && defStrat.includes('gm_s1')) {
            if (tank === 'full') {
              combat.defExtraRelentless = true;
              combat.ployNotes.push('[전략] 강화된 폭력(반격·가득 참): 혹독(Relentless)');
            } else if (tank === 'half') {
              combat.defExtraBalanced = true;
              combat.ployNotes.push('[전략] 강화된 폭력(반격·절반): 균형(Balanced)');
            }
          }
          if (isMelee && defStrat.includes('gm_s3')) {
            combat.ployNotes.push('[전략] 피투성이 집념: 반격 첫 피격 타격 피해 절반(올림, 최소 2) 경감');
          }
          if (target && target.tplKey === 'gm_skullclaimer') {
            combat.defTreatFirstCritAsNorm = true;
            combat.ployNotes.push('[요원 특성] 야만적 맷집(스컬클레이머): 모든 치명 피해 → 일반 피해로 변환');
          }
          if (hasTeamEquip(team, 'gm_e1')) {
            const in3 = !!combat.ployConds.gm_totem_3in;
            combat.ployCondChips.push({ key: 'gm_totem_3in', label: '피투성이 토템 3" 이내 적 (공격 재굴림 차단)', active: in3 });
            if (in3) {
              combat.blockRerollOnes = true;
              combat.ployNotes.push('[장비] 피투성이 토템: 3" 이내 적 공격 주사위 모든 재굴림 불가');
            }
          }
          if (isRanged) {
            if (combat.gmChaosSigilUsed) {
              combat.ployPierceReduction += 1;
              combat.ployNotes.push('[장비] 카오스 인장 적용됨: 상대 관통 -1 완화 (관통 1 무시)');
            } else if (hasTeamEquip(team, 'gm_e3')) {
              combat.ployActionBtns.push({ label: '카오스 인장 (관통 -1 · TP1회)', fn: 'gmUseChaosSigilInCombat()' });
            }
          }
        }
      },

      warpcoven: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, isMelee, isRanged } = ctx;
        const st = extGetStore(team);
        const boons = Array.isArray(st.wcBoons) ? st.wcBoons : [];
        const isSorc = (op) => !!(op && /^wc_sorc_/.test(op.tplKey || ''));
        const isRubric = (op) => !!(op && /^wc_rubric_/.test(op.tplKey || ''));
        const isTzaangor = (op) => !!(op && /^wc_tz_/.test(op.tplKey || ''));
        const isPsyWep = !!(prof && /사이킥|psychic/i.test(String(prof.wr || '')));

        if (side === 'atk') {
          if (isSorc(attacker)) {
            if (isRanged && boons.includes('비물질 시야')) {
              const incOn = !!combat.ployConds.wc_boon_sight;
              combat.ployCondChips.push({ key: 'wc_boon_sight', label: '축복 [비물질 시야] 보유 소서러 (포화·차폐 무시)', active: incOn });
              if (incOn) {
                combat.extraSaturate = true;
                combat.ignoreObscured = true;
                combat.ployNotes.push('[젠취의 축복] 비물질 시야: 포화(Saturate) + 적 차폐 불가');
              }
            }
            if (isMelee && boons.includes('워프 팽창')) {
              const swOn = !!combat.ployConds.wc_boon_swell;
              combat.ployCondChips.push({ key: 'wc_boon_swell', label: '축복 [워프 팽창] 보유 소서러 (근접 일반+1)', active: swOn });
              if (swOn) {
                combat.meleePloyDmgBonus += 1;
                combat.ployNotes.push('[젠취의 축복] 워프 팽창: 근접 무기 일반 피해 +1');
              }
            }
            if (isRanged && isPsyWep && boons.includes('운명의 뒤틀림')) {
              const tfOn = !!combat.ployConds.wc_boon_twist;
              combat.ployCondChips.push({ key: 'wc_boon_twist', label: '축복 [운명의 뒤틀림] 소서러 (결정적 관통 1)', active: tfOn });
              if (tfOn) {
                combat.ployPiercingCrits = Math.max(combat.ployPiercingCrits || 0, 1);
                combat.ployNotes.push('[젠취의 축복] 운명의 뒤틀림: 사이킥 원거리 결정적 관통 1');
              }
            }
            if (isRanged && isPsyWep && boons.includes('아스트랄 포격')) {
              const abOn = !!combat.ployConds.wc_boon_astral;
              combat.ployCondChips.push({ key: 'wc_boon_astral', label: '축복 [아스트랄 포격] 소서러 (궤멸 1)', active: abOn });
              if (abOn) {
                combat.ployDevastating = Math.max(combat.ployDevastating || 0, 1);
                combat.ployNotes.push('[젠취의 축복] 아스트랄 포격: 사이킥 원거리 궤멸 1 (둠볼트는 2" 궤멸 2)');
              }
            }
          }
          if (isSorc(attacker) && isPsyWep && atkStrat.includes('wc_s3')) {
            const nearSorc = !!combat.ployConds.wc_s3_9in;
            combat.ployCondChips.push({ key: 'wc_s3_9in', label: '소서러 형제단: 9" 내 다른 소서러 (집요)', active: nearSorc });
            if (nearSorc) {
              combat.extraCeaseless = true;
              combat.ployNotes.push('[전략] 소서러 형제단(9" 내 다른 소서러): 사이킥 무기 집요(Ceaseless)');
            } else {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 소서러 형제단: 사이킥 무기 균형(Balanced)');
            }
          }
          if (isTzaangor(attacker) && isMelee && atkStrat.includes('wc_s4')) {
            combat.extraAccurate += 1;
            const herdSev = !!combat.ployConds.wc_s4_sev;
            combat.ployCondChips.push({ key: 'wc_s4_sev', label: '야만적 무리: 지원/소서러 6" 내 (중상 추가)', active: herdSev });
            if (herdSev) {
              combat.extraSevere = true;
              combat.ployNotes.push('[전략] 야만적 무리: 잔고르 근접 정확 1 + 중상(Severe)');
            } else {
              combat.ployNotes.push('[전략] 야만적 무리: 잔고르 근접 정확 1(Accurate 1)');
            }
          }
          if (isRanged && attacker && attacker.tplKey === 'wc_rubric_warrior') {
            const movedFar = Array.isArray(attacker.actionsUsed) && attacker.actionsUsed.some(a => /재배치|돌격/.test(a));
            const spOn = (!movedFar || attacker.counteracting) && !combat.ployConds.wc_sp_off;
            if (movedFar && !attacker.counteracting) {
              combat.ployNotes.push('[요원 특성] 느리지만 확실하게: 돌격/재배치 수행으로 미적용');
            } else if (spOn) {
              combat.extraCeaseless = true;
              combat.ployNotes.push('[요원 특성] 느리지만 확실하게: 미이동/대응 사격 집요(Ceaseless)');
            }
          }
          if (isRanged && hasTeamEquip(team, 'wc_e1') && prof && /인페르노 볼트|오토피스톨/.test(String(prof.name || ''))) {
            combat.ployDevastating = Math.max(combat.ployDevastating || 0, 1);
            combat.ployNotes.push('[장비] 마법 탄약(Ensorcelled Rounds): 인페르노 볼트/오토피스톨 궤멸 1');
          }
          if (isMelee && isRubric(attacker) && hasTeamEquip(team, 'wc_e2')) {
            combat.atkDiceMod += 1;
            combat.ployNotes.push('[장비] 악마아귀 무기: 루브릭 마린 근접 ATK +1');
          }
          if ((team.operatives || []).some(o => o.currentWounds > 0 && /warpfire/.test(o.tplKey || ''))) {
            const alight = !!combat.ployConds.wc_alight;
            combat.ployCondChips.push({ key: 'wc_alight', label: '점화(Alight) 토큰 보유 적 (집요)', active: alight });
            if (alight) {
              combat.extraCeaseless = true;
              combat.ployNotes.push('[사이킥] 점화(Alight): 토큰 보유 적 공격 시 집요(Ceaseless)');
            }
          }
        } else {
          if (isRanged && defStrat.includes('wc_s1')) {
            combat.ployPierce1ToCrits = true;
            combat.ployNotes.push('[전략] 에테르 수호: 상대 관통 1 → 결정적 관통 1로 약화');
          }
          if (isMelee && isRubric(target) && hasTeamEquip(team, 'wc_e2')) {
            combat.defExtraAccurate += 1;
            combat.ployNotes.push('[장비] 악마아귀 무기: 루브릭 마린 반격 시 정확 1(Accurate 1) & ATK +1');
          }
          if (isSorc(target)) {
            if (combat.wcArcaneRobesUsed) {
              combat.defTreatFirstCritAsNorm = true;
              combat.ployNotes.push('[장비] 비전 로브 적용됨: 치명 피해 주사위 1개 → 일반 피해 전환');
            } else if (hasTeamEquip(team, 'wc_e3')) {
              combat.ployActionBtns.push({ label: '비전 로브 (치명→일반 피해 · TP1회)', fn: 'wcUseArcaneRobesInCombat()' });
            }
          }
          if (isRanged && (team.operatives || []).some(o => o.currentWounds > 0 && /destiny/.test(o.tplKey || ''))) {
            const prot = !!combat.ployConds.wc_prot_fate;
            combat.ployCondChips.push({ key: 'wc_prot_fate', label: '운명의 보호(사격 방어 전체 재굴림)', active: prot });
            if (prot) {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 3;
              combat.ployNotes.push('[사이킥] 운명의 보호: 사격 방어 주사위 원하는 만큼 무료 재굴림');
            }
          }
        }
      }
    },

    // --- 화력 플로이 즉발 처리 (EXTRA_FACTION_FIREFIGHT_INSTANT) ---
    firefightInstant: {
      bld_f3: (teamKey) => {
        extAdjustCounter(teamKey, 'bldTokens', 1, 0, 14, '보상 획득 → 블러디드 토큰');
      },
      gm_f1: (teamKey) => {
        if (typeof combat !== 'undefined' && combat && combat.mode === 'melee' && teamKey === combat.atkTeam) {
          combat.extraSevere = true;
          const hasCrit = (combat.atkDice || []).some(d => !d.discarded && d.res === 'crit');
          if (!hasCrit) {
            const hit = (combat.atkDice || []).find(d => !d.discarded && d.res === 'hit');
            if (hit) { hit.res = 'crit'; hit.promotedRes = 'crit'; hit.rerolled = true; }
          }
          toast('억제할 수 없는 공격성 발동! 근접 중상(Severe) 적용');
        }
      }
    },

    // --- 장비 부여 무기 자동 추가 (EXTRA_FACTION_EQUIP_WEAPONS) ---
    equipWeapons: {
      goremongers: (list, team, op, mode, addIfMissing) => {
        if (mode !== 'ranged' || !hasTeamEquip(team, 'gm_e4')) return;
        const map = {
          gm_blood_herald: { name: '체인블레이드 [손목 사슬·TP1회]', atk: 4, hit: '3+', dmg: '4/5', wr: '사거리 2", 파쇄' },
          gm_aspirant: { name: '체인글레이브 [손목 사슬·TP1회]', atk: 4, hit: '3+', dmg: '4/5', wr: '사거리 2", 파쇄' },
          gm_skullclaimer: { name: '그레이트 체인액스 [손목 사슬·TP1회]', atk: 4, hit: '3+', dmg: '5/6', wr: '사거리 2"' },
          gm_stalker: { name: '픽리퍼 [손목 사슬·TP1회]', atk: 4, hit: '3+', dmg: '4/5', wr: '사거리 2", 파쇄' }
        };
        const p = op && map[op.tplKey];
        if (p) addIfMissing(p);
      }
    },

    // --- 트래커 상단 인터랙티브 배너 (EXTRA_FACTION_TRACKER_BANNERS) ---
    trackerBanner: {
      blooded: (team, teamKey) => {
        const st = extGetStore(team);
        const pool = typeof st.bldTokens === 'number' ? st.bldTokens : 1;
        const assigned = typeof st.bldAssigned === 'number' ? st.bldAssigned : 0;
        const gazeOn = st.bldGaze === 'on';
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(185,28,28,0.16);border:1px solid rgba(185,28,28,0.55);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
                <button type="button" class="rule-pill rule-pill-red" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','블러디드',event)">${ktFactionTokenSvg('bld_token', 15)}<span>미할당 ${pool} · 보유 ${assigned} ?</span></button>
                <button type="button" class="status-chip ${gazeOn ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','bldGaze','on',true)">${ktFactionTokenSvg('bld_gaze', 13)} 시선 ${gazeOn ? 'ON' : (assigned >= 4 ? '가능' : '4+필요')}</button>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button class="btn btn-xs" style="min-height:24px;padding:1px 6px;" title="미할당 토큰 -1" onclick="extAdjustCounter('${teamKey}','bldTokens',-1,0,14,'미할당 블러디드 토큰')">-</button>
                <button class="btn btn-xs btn-ghost-red" style="min-height:24px;padding:1px 6px;" title="미할당 토큰 +1" onclick="extAdjustCounter('${teamKey}','bldTokens',1,0,14,'미할당 블러디드 토큰')">+토큰</button>
                <button class="btn btn-xs btn-ghost-orange" style="min-height:24px;padding:1px 6px;" title="할당 보유 아군 수 +1" onclick="extAdjustCounter('${teamKey}','bldAssigned',1,0,14,'보유 아군 수')">배치+</button>
                <button class="btn btn-xs" style="min-height:24px;padding:1px 5px;" title="할당 보유 아군 수 -1" onclick="extAdjustCounter('${teamKey}','bldAssigned',-1,0,14,'보유 아군 수')">-1</button>
              </div>
            </div>
          </div>`;
      },

      chaos_cult: (team, teamKey) => {
        const st = extGetStore(team);
        const gifts = Array.isArray(st.ccGifts) ? st.ccGifts : [];
        const tpLimit = state.tp <= 2 ? 2 : (state.tp === 3 ? 3 : 4);
        const tpUsed = Number(st.ccTpMutated || 0);
        const ops = team.operatives || [];
        const mutCnt = ops.filter(o => o.currentWounds > 0 && o.tplKey === 'cc_mutant').length;
        const torCnt = ops.filter(o => o.currentWounds > 0 && o.tplKey === 'cc_torment').length;
        const giftSummary = gifts.length
          ? gifts.map((g, i) => `${i === 0 ? '주' : '보조'}: ${g}(${(typeof FACTION_OPTION_SUMMARIES !== 'undefined' && FACTION_OPTION_SUMMARIES[g]) || ''})`).join(' · ')
          : '저주받은 선물 6종 중 주(뮤턴트)·보조(토먼트) 최대 2종을 선택하세요.';
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(153,27,27,0.16);border:1px solid rgba(153,27,27,0.55);border-radius:10px;padding:5px 8px;">
              <button type="button" class="rule-pill rule-pill-red" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','변이',event)">${ktFactionTokenSvg('cc_mutate', 15)}<span>변이 TP${state.tp} (${tpUsed}/${tpLimit}) · 뮤${mutCnt}/5 · 토${torCnt}/3 ?</span></button>
              <button type="button" class="btn btn-xs btn-red shrink-0" style="min-height:26px;padding:2px 8px;" onclick="ccOpenMutateModal('${teamKey}')">변이 실행</button>
            </div>
            <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
              <button type="button" class="badge badge-orange shrink-0" style="cursor:pointer;" onclick="openRulePopup('trait','저주받은 선물',event)">선물 ${gifts.length}/2 ?</button>
              ${CC_GIFTS.map(g => `<button type="button" class="status-chip ${gifts.includes(g) ? 'on-orange' : ''}" onclick="extToggleMultiOption('${teamKey}','ccGifts','${jsStr(g)}',2)">${esc(g)}</button>`).join('')}
            </div>
            <div style="font-size:10.5px;color:#cbd5e1;padding:0 4px;">${esc(giftSummary)}</div>
          </div>`;
      },

      goremongers: (team, teamKey) => {
        const st = extGetStore(team);
        const curTank = st.gmTank || 'half';
        const curSang = st.gmSang || '';
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(220,38,38,0.16);border:1px solid rgba(220,38,38,0.55);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
                <button type="button" class="rule-pill rule-pill-red" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','고어 탱크',event)">${ktFactionTokenSvg('gm_tank', 15)}<span>고어 탱크 ?</span></button>
                ${GM_TANK_LEVELS.map(lv => `<button type="button" class="status-chip ${curTank === lv.id ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','gmTank','${lv.id}',false)">${lv.short}</button>`).join('')}
              </div>
              <button type="button" class="btn btn-xs btn-ghost-red shrink-0" style="min-height:26px;padding:2px 7px;" onclick="gmOpenTankModal('${teamKey}')">개별 탱크</button>
            </div>
            <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
              <button type="button" class="badge badge-soft-red shrink-0" style="cursor:pointer;" onclick="openRulePopup('trait','생구아비테',event)">생구아비테 ?</button>
              ${GM_SANGUAVITAE.map(s => `<button type="button" class="status-chip ${curSang === s ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','gmSang','${jsStr(s)}',true)">${esc(s)}</button>`).join('')}
            </div>
            ${typeof renderOptionSummaryBar === 'function' ? renderOptionSummaryBar(curSang, 'trait', '생구아비테를 선택하면 1줄 효과 요약과 교전/이동 보정이 자동 반영됩니다.') : ''}
          </div>`;
      },

      warpcoven: (team, teamKey) => {
        const st = extGetStore(team);
        const boons = Array.isArray(st.wcBoons) ? st.wcBoons : [];
        const brayOn = st.wcBrayhorn === 'on';
        const fate = Array.isArray(st.wcFateDice) && st.wcFateDice.length === 2 ? st.wcFateDice : null;
        const boonSummary = boons.length
          ? boons.map(b => `${b}: ${(typeof FACTION_OPTION_SUMMARIES !== 'undefined' && FACTION_OPTION_SUMMARIES[b]) || ''}`).join(' · ')
          : '소서러별 [젠취의 축복]을 최대 3종까지 선택하세요.';
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(8,145,178,0.16);border:1px solid rgba(8,145,178,0.55);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
                <button type="button" class="rule-pill rule-pill-cyan" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','워프코븐 아스타르테스',event)">${ktFactionTokenSvg('wc_boon', 15)}<span>워프코븐 ?</span></button>
                <button type="button" class="status-chip ${brayOn ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','wcBrayhorn','on',true)">브레이혼 ${brayOn ? '+1"M' : 'OFF'}</button>
              </div>
              <button type="button" class="btn btn-xs btn-ghost-cyan shrink-0" style="min-height:26px;padding:2px 7px;" onclick="wcRollFateDice('${teamKey}')">${fate ? `운명 [${fate[0]},${fate[1]}]` : '운명 2D6'}</button>
            </div>
            <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
              <button type="button" class="badge badge-cyan shrink-0" style="cursor:pointer;" onclick="openRulePopup('trait','젠취의 축복',event)">축복 ${boons.length}/3 ?</button>
              ${WC_BOONS.map(b => `<button type="button" class="status-chip ${boons.includes(b) ? 'on-orange' : ''}" onclick="extToggleMultiOption('${teamKey}','wcBoons','${jsStr(b)}',3)">${esc(b)}</button>`).join('')}
            </div>
            <div style="font-size:10.5px;color:#cbd5e1;padding:0 4px;">${esc(boonSummary)}</div>
          </div>`;
      }
    },

    // --- 전환점(TP) 갱신 훅 (EXTRA_FACTION_TP_RESET) ---
    tpReset: {
      blooded: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.bldTokens = (typeof st.bldTokens === 'number' ? st.bldTokens : 0) + 1;
        st.bldGaze = '';
        prescNotes.push(`${who} 블러디드: TP ${nextTp} 준비 시 블러디드 토큰 +1 (미할당 ${st.bldTokens}개) · 신들의 시선 초기화`);
      },
      chaos_cult: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.ccTpMutated = 0;
        st.ccTpTorment = 0;
        const lim = nextTp <= 2 ? 2 : (nextTp === 3 ? 3 : 4);
        prescNotes.push(`${who} 카오스 컬트: TP ${nextTp} 변이 포석 한도 ${lim}회(토먼트 최대 2회) 갱신 · 사악한 소용돌이 장악 범위 1피해 체크`);
      },
      goremongers: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.gmSang = '';
        prescNotes.push(`${who} 고어몽거: 생구아비테 선택 초기화 (피투성이 시체 통제 시 고어 탱크 +1 체크)`);
      },
      warpcoven: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.wcBrayhorn = '';
        st.wcFateDice = null;
        prescNotes.push(`${who} 워프코븐: 브레이혼·운명 주사위 초기화 (소서러 9" 밖 루브릭 APL -1 주의)`);
      }
    },

    // --- 전략 포석 안내 노트 (EXTRA_FACTION_GAMBIT_NOTES) ---
    gambitNotes: {
      blooded: (team, who) => {
        const st = extGetStore(team);
        const n = typeof st.bldTokens === 'number' ? st.bldTokens : 1;
        const notes = [`[${who} 블러디드] 전략 포석: 미할당 블러디드 토큰(${n}개)을 아군에게 할당(요원당 1개) → 4명 이상 보유 시 1명 [신들의 시선] 지정`];
        if (state && state.tp === 1 && (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'bld_sharpshooter')) {
          notes.push(`[${who} 반역자 저격수] TP1 전략 포석: [피로 속삭인 이름] 적 1명 지정 (해당 적 사격 시 상시 시선 취급)`);
        }
        return notes;
      },
      chaos_cult: (team, who) => {
        const tp = (state && state.tp) || 1;
        const lim = tp <= 2 ? 2 : (tp === 3 ? 3 : 4);
        const notes = [`[${who} 카오스 컬트] 전략 포석: 최대 ${lim}명 변이 실행 가능 (신도→뮤턴트 최대5 / 뮤턴트→토먼트 최대3·TP 2회 / D3+1 치유)`];
        if (tp === 1 && hasTeamEquip(team, 'cc_e2')) {
          notes.push(`[${who} 은밀한 위장] TP1 전략 포석: 아군 드롭존 내 신도 D3명 무료 재배치 (드롭존 3" 내 종료)`);
        }
        if (hasTeamEquip(team, 'cc_e1')) {
          notes.push(`[${who} 불길한 경전] 전투당 1회 전략 포석: 저주받은 선물 1종 교체 가능`);
        }
        return notes;
      },
      goremongers: (team, who) => {
        const notes = [];
        if (hasTeamEquip(team, 'gm_e2')) {
          notes.push(`[${who} 피투성이 시체] 전략 단계 준비 시: 마커 통제 중(적 장악 범위 밖) 아군 1명 고어 탱크 +1단계`);
        }
        return notes;
      },
      warpcoven: (team, who) => {
        const notes = [`[${who} 워프코븐] 루브릭 마린 운용 시 아군 소서러 9" 이내 확인 (벗어나면 APL -1)`];
        if ((team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'wc_tz_horn')) {
          notes.push(`[${who} 잔고르 호른 베어러] 0AP [브레이혼] 사용 시 모든 잔고르 이동력 +1"`);
        }
        return notes;
      }
    },

    // --- 방호 수치(SV) 동적 보정 (EXTRA_FACTION_SV_MOD) ---
    svMod: {
      chaos_cult: (op, ownerTeam, baseSv) => {
        const st = extGetStore(ownerTeam);
        const gifts = Array.isArray(st.ccGifts) ? st.ccGifts : [];
        const hasChitin = (op.tplKey === 'cc_torment' && gifts.includes('키틴질')) || (op.tplKey === 'cc_mutant' && gifts[0] === '키틴질');
        if (hasChitin && baseSv === '5+') return '4+';
        return null;
      },
      warpcoven: (op) => {
        if (op && op.tplKey === 'wc_tz_warrior' && Array.isArray(op.slots)) {
          const kit = op.slots.find(s => s.id === 'kit');
          if (kit && kit.selected === 'shield') return '4+';
        }
        return null;
      }
    },

    // --- 이동력(M) 동적 보정 (EXTRA_FACTION_MOVE_MOD) ---
    moveMod: {
      chaos_cult: (op, ownerTeam) => {
        const st = extGetStore(ownerTeam);
        const gifts = Array.isArray(st.ccGifts) ? st.ccGifts : [];
        const hasFleet = (op.tplKey === 'cc_torment' && gifts.includes('질주')) || (op.tplKey === 'cc_mutant' && gifts[0] === '질주');
        return hasFleet ? 1 : 0;
      },
      goremongers: (op, ownerTeam) => {
        const st = extGetStore(ownerTeam);
        return st.gmSang === '쇄도' ? 1 : 0;
      },
      warpcoven: (op, ownerTeam) => {
        const st = extGetStore(ownerTeam);
        if (op && /^wc_tz_/.test(op.tplKey || '') && st.wcBrayhorn === 'on') return 1;
        if (op && /^wc_sorc_/.test(op.tplKey || '') && Array.isArray(st.wcBoons) && st.wcBoons.includes('시간 보행')) return 1;
        return 0;
      }
    },

    // --- 로스터 편성 규칙 검증 (EXTRA_FACTION_ROSTER_CHECK) ---
    rosterCheck: {
      blooded: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd) return '';
        const counts = draftObj.counts || {};
        // 1) 거너 + 저격수 합계 최대 3명
        const specKeys = ['bld_gunner_plasma', 'bld_gunner_melta', 'bld_gunner_grenade', 'bld_gunner_flamer', 'bld_sharpshooter'];
        if (specKeys.includes(key)) {
          const curSpec = specKeys.reduce((acc, k) => acc + (counts[k] || 0), 0);
          if (curSpec >= 3) return '공식 규칙: 블러디드 거너와 저격수는 합계 최대 3명까지만 선택 가능합니다.';
        }
        // 2) 플라즈마 팀당 최대 1개 (족장 플라즈마 피스톨 vs 거너 플라즈마 건)
        if (key === 'bld_gunner_plasma') {
          const chSel = draftObj.slotSelections && draftObj.slotSelections.bld_chieftain && draftObj.slotSelections.bld_chieftain.kit;
          if (chSel === 'plasma_imp') return '공식 규칙: 팀 전체에 플라즈마 무기는 최대 1명만 가능합니다 (족장 무장 변경 필요).';
        }
        // 3) 총 선택 슬롯 14개 (족장 1 + 풀 13: 집행관/오그린 각 2선택, 나머지 1선택)
        let selUsed = draftObj.leaderKey ? 1 : 0;
        Object.entries(counts).forEach(([k, c]) => {
          const w = (k === 'bld_enforcer' || k === 'bld_ogryn') ? 2 : 1;
          selUsed += c * w;
        });
        const addW = (key === 'bld_enforcer' || key === 'bld_ogryn') ? 2 : 1;
        if (selUsed + addW > 14) {
          return '공식 규칙: 블러디드는 총 14선택(족장 1 + 주 9 + 보조 4, 집행관/오그린 각 2선택)까지만 편성 가능합니다.';
        }
        return '';
      },

      chaos_cult: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd) return '';
        if (key === 'cc_mutant' || key === 'cc_torment') {
          return '뮤턴트/토먼트는 전투 시작 시 14명(선동가1·칼날2·아이코나크1·마인드위치1·신도9)에 포함하지 않고, 전투 중 트래커 [변이 실행]으로 전환합니다.';
        }
        return '';
      },

      warpcoven: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd) return '';
        // 1) 리더 소서러와 동일 학파 중복 금지
        if (draftObj.leaderKey && key === `${draftObj.leaderKey}_sub`) {
          return '공식 규칙: 이미 리더로 선택한 소서러 학파는 중복 편성할 수 없습니다.';
        }
        // 2) 총 5선택 (반단위 10: 소서러/루브릭 = 2, 잔고르 = 1)
        const counts = draftObj.counts || {};
        const weightHalf = (k) => /^wc_tz_/.test(k) ? 1 : 2;
        let usedHalf = draftObj.leaderKey ? 2 : 0;
        Object.entries(counts).forEach(([k, c]) => { usedHalf += c * weightHalf(k); });
        if (usedHalf + weightHalf(key) > 10) {
          return '공식 규칙: 워프코븐은 총 5선택(소서러·루브릭 각 1선택 / 잔고르 각 0.5선택)까지만 편성 가능합니다.';
        }
        return '';
      }
    }
  });
})();

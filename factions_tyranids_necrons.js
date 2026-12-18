/* ============================================================================
   KILL TEAM 3RD (KT24) v6.70 - 타이라니드 & 네크론 4개 팩션 통합 모듈
   (factions_tyranids_necrons.js)
   1. 브루드 브라더스 (Brood Brothers · 진스틸러 컬트 · 2026.11 에라타 반영)
   2. 래브너 (Raveners · 타이라니드 하이브 · 2026.10 에라타 반영)
   3. 히에로텍 서클 (Hierotek Circle · 네크론 크립텍 · 2026.11 에라타 반영)
   4. 카놉텍 서클 (Canoptek Circle · 네크론 카놉텍 · 2026.10 에라타 반영)
   * 선행 로드 필수: data.js, ploy.js, tokens.js, factions_ext_core.js *
   ============================================================================ */

(function () {
  const W_TN = {
    // =========================================================================
    // 1. 브루드 브라더스 (Brood Brothers - 2026.11 에라타 반영)
    // =========================================================================
    bbCmdBoltPistol: { name:'볼트 피스톨', type:'ranged', profiles:[{ name:'볼트 피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8"' }] },
    bbCmdAutogun: { name:'드럼 탄창 오토건', type:'ranged', profiles:[{ name:'드럼 탄창 오토건', atk:4, hit:'3+', dmg:'2/3', wr:'집요' }] },
    bbCmdLaspistol: { name:'라스피스톨', type:'ranged', profiles:[{ name:'라스피스톨', atk:4, hit:'3+', dmg:'2/3', wr:'사거리 8"' }] },
    bbCmdChainswordClaw: { name:'체인소드 & 클로우', type:'melee', profiles:[{ name:'체인소드 & 클로우', atk:4, hit:'3+', dmg:'4/5', wr:'균형, 파쇄' }] },
    bbCmdPowerClaw: { name:'파워 웨폰 & 클로우', type:'melee', profiles:[{ name:'파워 웨폰 & 클로우', atk:4, hit:'3+', dmg:'4/6', wr:'균형, 살상 5+' }] },
    bbCmdBayonet: { name:'총검', type:'melee', profiles:[{ name:'총검', atk:3, hit:'3+', dmg:'2/3', wr:'-' }] },

    bbLasgun: { name:'라스건', type:'ranged', profiles:[{ name:'라스건', atk:4, hit:'4+', dmg:'2/3', wr:'-' }] },
    bbBayonet: { name:'총검', type:'melee', profiles:[{ name:'총검', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },
    bbFists: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },
    bbShockMaul: { name:'쇼크 몰', type:'melee', profiles:[{ name:'쇼크 몰', atk:4, hit:'4+', dmg:'4/4', wr:'충격' }] },
    bbFlamer: { name:'플레이머', type:'ranged', profiles:[{ name:'플레이머', atk:4, hit:'2+', dmg:'3/3', wr:'사거리 8", 포화, 격류 2"' }] },
    bbGrenadeLauncher: { name:'그레네이드 런처', type:'ranged', profiles:[
      { name:'그레네이드 런처 (프래그)', atk:4, hit:'4+', dmg:'2/4', wr:'폭발 2"' },
      { name:'그레네이드 런처 (크랙)', atk:4, hit:'4+', dmg:'4/5', wr:'관통 1' }
    ]},
    bbMeltagun: { name:'멜타건', type:'ranged', profiles:[{ name:'멜타건', atk:4, hit:'4+', dmg:'6/3', wr:'사거리 6", 궤멸 4, 관통 2' }] },
    bbPlasmaGun: { name:'플라즈마 건', type:'ranged', profiles:[
      { name:'플라즈마 건 (표준)', atk:4, hit:'4+', dmg:'4/6', wr:'관통 1' },
      { name:'플라즈마 건 (과충전)', atk:4, hit:'4+', dmg:'5/6', wr:'과열, 살상 5+, 관통 1' }
    ]},
    bbLargeKnife: { name:'대형 단검', type:'melee', profiles:[{ name:'대형 단검', atk:4, hit:'4+', dmg:'3/5', wr:'-' }] },
    bbPoisonKnives: { name:'독 묻은 전투 단검', type:'melee', profiles:[{ name:'독 묻은 전투 단검', atk:4, hit:'3+', dmg:'3/4', wr:'집요, 살상 5+' }] },
    bbGeneNeedler: { name:'진-니들러', type:'melee', profiles:[{ name:'진-니들러', atk:1, hit:'4+', dmg:'5/7', wr:'살상 5+, 한도 1' }] },
    bbDemoCharge: { name:'폭파 폭약 (데몰리션 차지)', type:'ranged', profiles:[{ name:'폭파 폭약', atk:4, hit:'3+', dmg:'4/6', wr:'사거리 3", 폭발 2", 중화기 (재배치 한정), 한도 1, 관통 1, 포화' }] },
    bbSapperGrenades: { name:'프래그/크랙 수류탄 (명중+1)', type:'ranged', profiles:[
      { name:'프래그 수류탄 (공병)', atk:4, hit:'3+', dmg:'2/4', wr:'사거리 6", 폭발 2", 포화' },
      { name:'크랙 수류탄 (공병)', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 6", 관통 1, 포화' }
    ]},
    bbSniperRifle: { name:'스나이퍼 라이플', type:'ranged', profiles:[
      { name:'스나이퍼 라이플 (은폐 초탄)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기, 무성, 은폐 초탄*' },
      { name:'스나이퍼 라이플 (기동)', atk:4, hit:'3+', dmg:'3/4', wr:'-' },
      { name:'스나이퍼 라이플 (거치)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기' }
    ]},
    bbCombatShotgun: { name:'컴뱃 샷건', type:'ranged', profiles:[
      { name:'컴뱃 샷건 (근거리)', atk:4, hit:'3+', dmg:'4/4', wr:'사거리 6"' },
      { name:'컴뱃 샷건 (원거리)', atk:4, hit:'5+', dmg:'2/2', wr:'-' }
    ]},
    bbBayonetClaw: { name:'총검 & 클로우', type:'melee', profiles:[{ name:'총검 & 클로우', atk:3, hit:'4+', dmg:'2/3', wr:'균형' }] },

    bbPatriarchClaws: { name:'패트리아크 클로우', type:'melee', profiles:[{ name:'패트리아크 클로우', atk:5, hit:'3+', dmg:'5/6', wr:'혹독, 파쇄' }] },
    bbAutopistol: { name:'오토피스톨', type:'ranged', profiles:[{ name:'오토피스톨', atk:4, hit:'4+', dmg:'2/3', wr:'사거리 8"' }] },
    bbBioDagger: { name:'바이오 대거', type:'melee', profiles:[{ name:'바이오 대거', atk:2, hit:'4+', dmg:'3/6', wr:'살상 4+' }] },
    bbForceStave: { name:'포스 스태프', type:'melee', profiles:[{ name:'포스 스태프', atk:4, hit:'4+', dmg:'4/6', wr:'사이킥, 충격' }] },
    bbScopedNeedlePistol: { name:'스코프드 니들 피스톨', type:'ranged', profiles:[
      { name:'니들 피스톨 (근거리)', atk:4, hit:'3+', dmg:'2/4', wr:'사거리 8", 살상 5+, 무성' },
      { name:'니들 피스톨 (원거리)', atk:4, hit:'3+', dmg:'2/4', wr:'무성' }
    ]},
    bbBoneswordClaw: { name:'본소드 & 톡신 인젝터 클로우', type:'melee', profiles:[{ name:'본소드 & 톡신 클로우', atk:5, hit:'3+', dmg:'4/5', wr:'살상 5+, 파쇄' }] },
    bbFamiliarClaws: { name:'패밀리어 클로우', type:'melee', profiles:[{ name:'패밀리어 클로우', atk:3, hit:'4+', dmg:'2/3', wr:'파쇄' }] },

    // =========================================================================
    // 2. 래브너 (Raveners - 2026.10 에라타 반영)
    // =========================================================================
    ravTailBlade: { name:'테일 블레이드', type:'ranged', profiles:[{ name:'테일 블레이드', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 3", 파쇄, 무성' }] },
    ravPincerTail: { name:'핀서 테일', type:'ranged', profiles:[{ name:'핀서 테일', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 3", 무성' }] },
    ravBoneMace: { name:'본 메이스', type:'ranged', profiles:[{ name:'본 메이스', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 3", 관통 1, 무성' }] },
    ravToxicGlands: { name:'독성 분비선', type:'ranged', profiles:[{ name:'독성 분비선', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 6", 무성, 독성*' }] },
    ravVenomBolt: { name:'베놈 볼트', type:'ranged', profiles:[
      { name:'베놈 볼트 (폭발)', atk:4, hit:'3+', dmg:'3/5', wr:'사거리 8", 폭발 2", 독성*' },
      { name:'베놈 볼트 (집중)', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 8", 관통 1, 독성*' }
    ]},
    ravScythingRending: { name:'사이딩 탤런 & 렌딩 클로우', type:'melee', profiles:[{ name:'사이딩 탤런 & 렌딩 클로우', atk:5, hit:'3+', dmg:'4/5', wr:'파쇄' }] },
    ravToxicScythes: { name:'독성 사이드', type:'melee', profiles:[{ name:'독성 사이드', atk:5, hit:'3+', dmg:'4/5', wr:'살상 5+, 충격, 독성*' }] },
    ravScythingTalons: { name:'사이딩 탤런', type:'melee', profiles:[{ name:'사이딩 탤런', atk:5, hit:'3+', dmg:'4/5', wr:'-' }] },
    ravCrushingClaws: { name:'사이딩 탤런 & 크러싱 클로우', type:'melee', profiles:[{ name:'사이딩 탤런 & 크러싱 클로우', atk:5, hit:'3+', dmg:'4/5', wr:'분쇄*' }] },

    // =========================================================================
    // 3. 히에로텍 서클 (Hierotek Circle - 2026.11 에라타 반영)
    // =========================================================================
    hcAeonstaveRanged: { name:'이온스태프 (원거리)', type:'ranged', profiles:[{ name:'이온스태프', atk:5, hit:'3+', dmg:'3/3', wr:'폭발 2", 살상 5+, 혼미, 증폭*' }] },
    hcAeonstaveMelee: { name:'이온스태프 (근접)', type:'melee', profiles:[{ name:'이온스태프', atk:4, hit:'4+', dmg:'3/4', wr:'살상 5+, 충격' }] },
    hcEntropicRanged: { name:'엔트로픽 랜스 (원거리)', type:'ranged', profiles:[{ name:'엔트로픽 랜스', atk:4, hit:'3+', dmg:'5/3', wr:'궤멸 3, 관통 1, 증폭*' }] },
    hcEntropicMelee: { name:'엔트로픽 랜스 (근접)', type:'melee', profiles:[{ name:'엔트로픽 랜스', atk:4, hit:'4+', dmg:'3/6', wr:'-' }] },
    hcAbyssalRanged: { name:'어비설 랜스 (원거리)', type:'ranged', profiles:[{ name:'어비설 랜스', atk:5, hit:'3+', dmg:'2/2', wr:'폭발 2", 2" 궤멸 1, 관통 2, 증폭*' }] },
    hcAbyssalMelee: { name:'어비설 랜스 (근접)', type:'melee', profiles:[{ name:'어비설 랜스', atk:4, hit:'4+', dmg:'4/4', wr:'궤멸 1' }] },
    hcStaffLightRanged: { name:'스태프 오브 라이트 (원거리)', type:'ranged', profiles:[{ name:'스태프 오브 라이트', atk:6, hit:'3+', dmg:'3/4', wr:'파쇄, 증폭*' }] },
    hcStaffLightMelee: { name:'스태프 오브 라이트 (근접)', type:'melee', profiles:[{ name:'스태프 오브 라이트', atk:4, hit:'4+', dmg:'3/5', wr:'파쇄' }] },
    hcArcaneRanged: { name:'아케인 콘듀잇 (원거리)', type:'ranged', profiles:[{ name:'아케인 콘듀잇', atk:4, hit:'3+', dmg:'4/5', wr:'관통 1, 증폭*' }] },
    hcArcaneMelee: { name:'아케인 콘듀잇 (근접)', type:'melee', profiles:[{ name:'아케인 콘듀잇', atk:3, hit:'4+', dmg:'3/5', wr:'-' }] },
    hcSpark: { name:'스파크', type:'ranged', profiles:[{ name:'스파크', atk:4, hit:'4+', dmg:'2/3', wr:'사거리 4", 관통 1' }] },
    hcAtomiserBeam: { name:'아토마이저 빔', type:'ranged', profiles:[{ name:'아토마이저 빔', atk:4, hit:'4+', dmg:'3/4', wr:'사거리 6", 살상 5+' }] },
    hcPlasmacyteClaws: { name:'클로우', type:'melee', profiles:[{ name:'클로우', atk:3, hit:'5+', dmg:'1/2', wr:'-' }] },
    hcSynapticDisintegrator: { name:'시냅틱 디스인테그레이터', type:'ranged', profiles:[{ name:'시냅틱 디스인테그레이터', atk:4, hit:'2+', dmg:'4/3', wr:'궤멸 2, 중화기 (질주 한정), 관통 1, 혹독' }] },
    hcDeathmarkFists: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:3, hit:'3+', dmg:'3/4', wr:'-' }] },
    hcGaussBlaster: { name:'가우스 블래스터', type:'ranged', profiles:[{ name:'가우스 블래스터', atk:4, hit:'3+', dmg:'4/5', wr:'관통 1' }] },
    hcTeslaCarbine: { name:'테슬라 카빈', type:'ranged', profiles:[{ name:'테슬라 카빈', atk:5, hit:'3+', dmg:'3/3', wr:'2" 궤멸 1' }] },
    hcBayonet: { name:'총검', type:'melee', profiles:[{ name:'총검', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },

    // =========================================================================
    // 4. 카놉텍 서클 (Canoptek Circle - 2026.10 에라타 반영)
    // =========================================================================
    ccirTremorglaiveRanged: { name:'트레머글레이브 (원거리)', type:'ranged', profiles:[
      { name:'트레머글레이브 (물질 분해)', atk:4, hit:'3+', dmg:'4/5', wr:'관통 1, 결정적 관통 2' },
      { name:'트레머글레이브 (지진파)', atk:5, hit:'3+', dmg:'1/2', wr:'폭발 2", 저밀도 색적, 혼미' }
    ]},
    ccirTremorglaiveMelee: { name:'트레머글레이브 (근접)', type:'melee', profiles:[{ name:'트레머글레이브 (후려치기)', atk:4, hit:'4+', dmg:'4/5', wr:'중상, 충격, 혼미' }] },
    ccirTransIsolator: { name:'트랜스디멘셔널 아이솔레이터', type:'ranged', profiles:[{ name:'트랜스디멘셔널 아이솔레이터', atk:5, hit:'4+', dmg:'5/6', wr:'차원 추방*' }] },
    ccirTwinGaussReapers: { name:'트윈 가우스 리퍼', type:'ranged', profiles:[
      { name:'트윈 가우스 리퍼 (집중)', atk:5, hit:'4+', dmg:'4/5', wr:'관통 1, 중상' },
      { name:'트윈 가우스 리퍼 (소사)', atk:4, hit:'4+', dmg:'4/5', wr:'관통 1, 중상, 격류 1"' }
    ]},
    ccirCrawlerClaws: { name:'툼 크롤러 클로우', type:'melee', profiles:[{ name:'툼 크롤러 클로우', atk:4, hit:'4+', dmg:'4/4', wr:'-' }] },
    ccirAccelSpark: { name:'스파크', type:'ranged', profiles:[{ name:'스파크', atk:4, hit:'4+', dmg:'2/3', wr:'사거리 4", 관통 1' }] },
    ccirAccelClaws: { name:'클로우 & 스파크', type:'melee', profiles:[{ name:'클로우 & 스파크', atk:3, hit:'4+', dmg:'3/4', wr:'살상 5+, 혼미' }] },
    ccirReanimBeam: { name:'아토마이저 빔', type:'ranged', profiles:[{ name:'아토마이저 빔', atk:4, hit:'4+', dmg:'3/4', wr:'사거리 6", 살상 5+' }] },
    ccirReanimClaws: { name:'클로우 & 테일', type:'melee', profiles:[{ name:'클로우 & 테일', atk:4, hit:'4+', dmg:'3/4', wr:'-' }] },
    ccirGaussScalpel: { name:'가우스 스캘펠', type:'ranged', profiles:[{ name:'가우스 스캘펠', atk:4, hit:'4+', dmg:'2/3', wr:'관통 1' }] },
    ccirTeslaCaster: { name:'테슬라 캐스터', type:'ranged', profiles:[
      { name:'테슬라 캐스터 (집중)', atk:4, hit:'4+', dmg:'2/3', wr:'-' },
      { name:'테슬라 캐스터 (살아있는 번개)', atk:4, hit:'4+', dmg:'2/3', wr:'폭발 2"' }
    ]},
    ccirWarriorClaws: { name:'클로우 & 테일', type:'melee', profiles:[{ name:'클로우 & 테일', atk:3, hit:'4+', dmg:'3/4', wr:'-' }] }
  };

  registerFactionPack({
    weapons: W_TN,

    weaponRulePatterns: [
      {
        re: /^(?:증폭|magnify)\*?/i,
        fn: () => ({
          title: '증폭* (Magnify)',
          desc: '히에로텍 서클 크립텍/어프렌텍 전용: 시야 내의 교전 명령(적 장악 범위 밖)인 다른 아군 크립텍/어프렌텍을 중계점으로 삼아 유효 대상·엄폐·차폐를 판정하고 사격 종료까지 집요(Ceaseless)를 부여합니다.'
        })
      },
      {
        re: /^(?:분쇄|crush)\*?/i,
        fn: () => ({
          title: '분쇄* (Crush)',
          desc: '래브너 레커 전용: 근접 타격 해결 시 상대와 D6 대결(상대 최대 W ≤ 9이면 내 눈 +1)을 펼쳐 이기면 주사위 차이만큼 최대 +3 추가 피해를 입힙니다.'
        })
      },
      {
        re: /^(?:차원\s*추방|dimensional\s+banishment)\*?/i,
        fn: () => ({
          title: '차원 추방* (Dimensional Banishment · 26.10)',
          desc: '카놉텍 툼 크롤러 전용: 이 무기로 피해를 주거나 결정적 성공을 보전했다면 2D6을 굴려 대상의 남은 체력보다 높으면 즉시 무력화합니다. 메딕!/광란 등 무력화 방지 규칙보다 우선하며 히에로텍 소생 마커 배치도 차단합니다 (네메시스/레드 테러 NPO 제외).'
        })
      }
    ],

    icons: {
      // 브루드 브라더스: 진스틸러 컬트 웜폼(Wyrmform) + 삼지 발톱
      brood_brothers: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 5C11 5 6.5 10.5 7 17.5C7.4 23.5 11.8 27.8 18 30.5C24.2 27.8 28.6 23.5 29 17.5C29.5 10.5 25 5 18 5Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
        <path d="M11 19C11 13.8 14.2 10.5 18 10.5C21.8 10.5 25 13.8 25 19C25 22.8 22.2 25.5 18 25.5C14.8 25.5 12.8 23.5 12.8 21C12.8 18.8 14.6 17.2 17 17.2C18.8 17.2 20 18.4 20 19.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M18 5V10.5M12 7.5L14.5 11.5M24 7.5L21.5 11.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`,
      // 래브너: 땅굴에서 솟구치는 뱀형 포식자 아귀 & 쌍낫 발톱
      raveners: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 27C9 24.5 13 24 18 24C23 24 27 24.5 30 27" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M18 6L23 13L21 24H15L13 13L18 6Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M13 14L6 10L9 19L14 21M23 14L30 10L27 19L22 21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="16" cy="14" r="1.2" fill="currentColor"/><circle cx="20" cy="14" r="1.2" fill="currentColor"/>
      </svg>`,
      // 히에로텍 서클: 네크론 트라이아크 앙크 + 크립텍 단안
      hierotek_circle: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="18,4 25,11 18,18 11,11" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="18" cy="11" r="2.2" fill="currentColor"/>
        <path d="M18 18V32M9 21H27M12 26H24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M12 21L10 26M24 21L26 26" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
      // 카놉텍 서클: 3개 오벨리스크 노드 삼각 매트릭스 + 중심 코어
      canoptek_circle: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="18,7 29,26 7,26" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <polygon points="18,4 21,9 18,12 15,9" fill="currentColor"/>
        <polygon points="7,23 10,27 7,30 4,27" fill="currentColor"/>
        <polygon points="29,23 32,27 29,30 26,27" fill="currentColor"/>
        <circle cx="18" cy="20" r="3.2" stroke="currentColor" stroke-width="1.8" fill="currentColor" fill-opacity="0.28"/>
      </svg>`
    },

    factions: {
      // =======================================================================
      // 1. 브루드 브라더스 (Brood Brothers)
      // =======================================================================
      brood_brothers: {
        id:'brood_brothers', army:'tyranids', name:'브루드 브라더스', eng:'Brood Brothers', tag:'진스틸러 컬트', color:'#7c3aed',
        minSize:10, maxSize:14, leaderMode:'fixed',
        ruleSummary:'교차 사격(공격 후 토큰 부여 → 제거당 1개 재굴림) · 브루드코븐 괴수/사이커 합류 (26.11 에라타)',
        ruleText:'커맨더(필수) + 브루드가드 9명(거너·스나이퍼 합계 최대 3명) + 추가 3슬롯(패트리아크=3 / 마구스·프리무스=2 / 패밀리어 2기=1 / 트루퍼=1 · 코븐 최대 1명)',
        recommended:['bb_commander','bb_patriarch','bb_agitator','bb_gunner_plasma','bb_gunner_melta','bb_sniper','bb_iconward','bb_knife_fighter','bb_medic','bb_sapper','bb_vox'],
        leaders:[
          {
            key:'bb_commander', name:'브루드 브라더 커맨더', role:'리더', w:8, apl:2, sv:'5+', m:'6"',
            triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','협공 지휘(전략 갬빗)'], customAlert:'', customCond:'' },
            slots:[{ id:'kit', label:'무장 세트', selected:'las_power', options:[
              { id:'las_power', label:'라스피스톨 & 파워 웨폰·클로우', weapons:[W_TN.bbCmdLaspistol, W_TN.bbCmdPowerClaw] },
              { id:'bolt_chain', label:'볼트 피스톨 & 체인소드·클로우', weapons:[W_TN.bbCmdBoltPistol, W_TN.bbCmdChainswordClaw] },
              { id:'drum_bayonet', label:'드럼 탄창 오토건 & 총검', weapons:[W_TN.bbCmdAutogun, W_TN.bbCmdBayonet] }
            ]}], fixedWeapons:[]
          }
        ],
        pool:[
          { key:'bb_patriarch', name:'패트리아크', role:'코븐(3슬롯)', w:21, apl:4, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['코븐 리더 승계','알파 포식자(관통 무시·2회 운용)','괴수','정신 지배(2AP)'], customAlert:'알파 포식자: 사격 피격 시 상대 관통(Piercing) 완전 무시 / TP당 최대 2회 운용(최대 4AP·이동 9")', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbPatriarchClaws] },
          { key:'bb_magus', name:'마구스', role:'코븐(2슬롯)', w:9, apl:3, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['코븐 리더 승계','사이커','영적 지도자(26.11)','정신 맹공(1AP)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbAutopistol, W_TN.bbBioDagger, W_TN.bbForceStave] },
          { key:'bb_primus', name:'프리무스', role:'코븐(2슬롯)', w:9, apl:3, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['코븐 리더 승계','패트리아크의 주먹(2회 공격)','책략가(선공 조작)','음모(+1CP)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbScopedNeedlePistol, W_TN.bbBoneswordClaw] },
          { key:'bb_familiar', name:'사이킥 패밀리어', role:'보조(2기=1슬롯)', w:3, apl:2, sv:'5+', m:'6"', duplicate:true, maxCount:2, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소형 은신','GA2','교묘한 잠입'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbFamiliarClaws] },

          { key:'bb_agitator', name:'선동가 (아지테이터)', role:'근접/오라', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','헌신(근접 1회 무시)','사이렌 캐스터(6" 재굴림)'], customAlert:'헌신: TP당 1회 근접전/반격 중 일반 성공 1개의 피해 무시', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbShockMaul] },
          { key:'bb_gunner_plasma', name:'거너 (플라즈마)', role:'특수 ★', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','특수화기(최대 3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbPlasmaGun, W_TN.bbBayonet] },
          { key:'bb_gunner_melta', name:'거너 (멜타)', role:'특수 ★', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','특수화기(최대 3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbMeltagun, W_TN.bbBayonet] },
          { key:'bb_gunner_grenade', name:'거너 (그레네이드)', role:'특수 ★', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','특수화기(최대 3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbGrenadeLauncher, W_TN.bbBayonet] },
          { key:'bb_gunner_flamer', name:'거너 (플레이머)', role:'특수 ★', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','특수화기(최대 3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbFlamer, W_TN.bbBayonet] },
          { key:'bb_sniper', name:'스나이퍼', role:'저격 ★', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','은폐 초탄','특수화기(최대 3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbSniperRifle, W_TN.bbFists] },
          { key:'bb_iconward', name:'아이콘워드', role:'깃발/지원', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','교단 아이콘(4" APL+1)','브루드마인드 헌신(6" 유언)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbLargeKnife] },
          { key:'bb_knife_fighter', name:'나이프 파이터', role:'암살', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','은폐 돌격','반격 자상(1 DMG)'], customAlert:'반격 자상: 근접전/반격 중 적이 일반 성공을 해결할 때마다 적에게 1 피해', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbPoisonKnives] },
          { key:'bb_medic', name:'메딕', role:'의무병', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, isMedic:true, medicUsed:false, tags:['교차 사격','메딕!','메디킷(2D3)','진-니들러'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbLasgun, W_TN.bbBayonet, W_TN.bbGeneNeedler] },
          { key:'bb_sapper', name:'새퍼 (공병)', role:'폭파병', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['교차 사격','폭발물 설치(2D6)','최후의 저항','수류탄 명중+1'], customAlert:'최후의 저항: 무력화 시 제거 전 무료 폭발물(Explosives) 행동 수행 가능', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbDemoCharge, W_TN.bbSapperGrenades, W_TN.bbBayonet] },
          { key:'bb_veteran', name:'베테랑', role:'호위/샷건', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:1, drMinDmg:3, deathCheck:false, ignoreInj:false, tags:['교차 사격','강인함(일반피해3+ -1)','경호원(맹목적 충성 0CP)'], customAlert:'강인함: 일반 피해 3 이상 피격 시 피해 -1 경감 / 리더 호위(맹목적 충성 0CP)', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbCombatShotgun, W_TN.bbBayonetClaw] },
          { key:'bb_vox', name:'복스-오퍼레이터', role:'통신/교란', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','신호(APL+1)','전파 방해(JAM)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbLasgun, W_TN.bbBayonet] },
          { key:'bb_trooper', name:'트루퍼', role:'보병', w:7, apl:2, sv:'5+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['교차 사격','GA2'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.bbLasgun, W_TN.bbBayonet] }
        ]
      },

      // =======================================================================
      // 2. 래브너 (Raveners - 2026.10 에라타 반영)
      // =======================================================================
      raveners: {
        id:'raveners', army:'tyranids', name:'래브너', eng:'Raveners', tag:'타이라니드 하이브', color:'#a21caf',
        minSize:5, maxSize:5, leaderMode:'fixed',
        ruleSummary:'땅굴망(매 TP 5" 연장) · 땅굴 잠복(최대 3기 지하 매복·출현) · 포식 본능(2회 근접·은폐 대응 & 무료 잠복 · 26.10)',
        ruleText:'래브너 프라임(필수) + 4기 선택 (총 5기 · 워리어 외 중복 불가)',
        recommended:['rav_prime','rav_felltalon','rav_tremorscythe','rav_venomspitter','rav_wrecker'],
        leaders:[
          {
            key:'rav_prime', name:'래브너 프라임', role:'리더', w:19, apl:3, sv:'5+', m:'7"',
            triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['땅굴 잠복','포식 본능','신경포식 볏(3" 재굴림 차단)','시냅스 연결(26.10)'], customAlert:'', customCond:'' },
            slots:[], fixedWeapons:[W_TN.ravTailBlade, W_TN.ravScythingRending]
          }
        ],
        pool:[
          { key:'rav_felltalon', name:'래브너 펠탤런', role:'독성 암살', w:18, apl:3, sv:'5+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['땅굴 잠복','포식 본능','독성 돌진(지하 가능·D3+2)','래브너 독성(치명 D3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.ravPincerTail, W_TN.ravToxicGlands, W_TN.ravToxicScythes] },
          { key:'rav_tremorscythe', name:'래브너 트레머사이드', role:'매복 요격', w:18, apl:3, sv:'5+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['땅굴 잠복','포식 본능','지하 매복(2" 인터럽트)','초감각 사냥꾼(잠복 후 은폐 돌격)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.ravPincerTail, W_TN.ravScythingRending] },
          { key:'rav_venomspitter', name:'래브너 베놈스피터', role:'산성 화력', w:18, apl:3, sv:'5+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['땅굴 잠복','포식 본능','배낭 팽창(5A·살상5+·무제한 사거리)','래브너 독성(치명 D3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.ravPincerTail, W_TN.ravVenomBolt, W_TN.ravScythingTalons] },
          { key:'rav_wrecker', name:'래브너 레커', role:'중장갑 분쇄', w:18, apl:3, sv:'4+', m:'7"', triggers:{ fnp:0, dr:1, drMinDmg:4, deathCheck:false, ignoreInj:false, tags:['땅굴 잠복','포식 본능','강화 외골격(피해4+ -1)','분쇄(추가피해+3)'], customAlert:'강화 외골격: 일반·결정적 피해 4 이상 피격 시 피해 -1 경감', customCond:'' }, slots:[], fixedWeapons:[W_TN.ravBoneMace, W_TN.ravCrushingClaws] },
          { key:'rav_warrior', name:'래브너 워리어', role:'추격 포식자', w:18, apl:3, sv:'5+', m:'7"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['땅굴 잠복','포식 본능','본능적 행동(부상/후퇴 적 살상5+)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.ravPincerTail, W_TN.ravScythingTalons] }
        ]
      },

      // =======================================================================
      // 3. 히에로텍 서클 (Hierotek Circle - 2026.11 에라타 반영)
      // =======================================================================
      hierotek_circle: {
        id:'hierotek_circle', army:'necrons', name:'히에로텍 서클', eng:'Hierotek Circle', tag:'네크론 크립텍', color:'#10b981',
        minSize:8, maxSize:8, leaderMode:'choice',
        ruleSummary:'소생 프로토콜(마커 배치→3+ 부활) · 생체 금속(매 TP D3+1 회복) · 증폭(아군 크립텍/어프렌텍 경유 사격 & 집요 · 26.11)',
        ruleText:'크립텍 리더 3종 중 택1 + 플라즈마사이트 2기(액셀러레이터·리애니메이터) + 5명 선택 (총 8기)',
        recommended:['hc_chronomancer','hc_accelerator','hc_reanimator','hc_apprentek','hc_despotek','hc_deathmark','hc_immortal','hc_immortal'],
        leaders:[
          {
            key:'hc_chronomancer', name:'크로노맨서', role:'리더 (크립텍)', w:14, apl:3, sv:'3+', m:'6"',
            triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소생 프로토콜','생체 금속','증폭','간극 지휘','타임스플린터(26.11)','크로노메트론(사격 ATK-1)','나노마인(이동-2")'], customAlert:'', customCond:'' },
            slots:[{ id:'weapon', label:'크립텍 무장 선택', selected:'aeon', options:[
              { id:'aeon', label:'이온스태프 (폭발 2"·혼미)', weapons:[W_TN.hcAeonstaveRanged, W_TN.hcAeonstaveMelee] },
              { id:'entropic', label:'엔트로픽 랜스 (궤멸 3·관통 1)', weapons:[W_TN.hcEntropicRanged, W_TN.hcEntropicMelee] }
            ]}], fixedWeapons:[]
          },
          {
            key:'hc_psychomancer', name:'사이코맨서', role:'리더 (크립텍)', w:14, apl:3, sv:'3+', m:'6"',
            triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소생 프로토콜','생체 금속','증폭','간극 지휘','절망의 전조','악몽의 장막(4" 재굴림·6미만 치명 차단)','광기의 환영'], customAlert:'', customCond:'' },
            slots:[], fixedWeapons:[W_TN.hcAbyssalRanged, W_TN.hcAbyssalMelee]
          },
          {
            key:'hc_technomancer', name:'테크노맨서', role:'리더 (크립텍)', w:14, apl:3, sv:'3+', m:'6"',
            triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소생 프로토콜','생체 금속','증폭','간극 지휘','카놉텍 수리(D3+3·26.11)','무기 증강(2규칙)','금속 보강(피해3+ -1)'], customAlert:'', customCond:'' },
            slots:[], fixedWeapons:[W_TN.hcStaffLightRanged, W_TN.hcStaffLightMelee]
          }
        ],
        pool:[
          { key:'hc_accelerator', name:'플라즈마사이트 액셀러레이터', role:'필수 보조', w:5, apl:2, sv:'5+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소생 프로토콜','생체 금속','소형 은신(스커틀러)','가속(6" APL+1)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.hcSpark, W_TN.hcPlasmacyteClaws] },
          { key:'hc_reanimator', name:'플라즈마사이트 리애니메이터', role:'필수 보조', w:5, apl:2, sv:'5+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소생 프로토콜','생체 금속','소형 은신(스커틀러)','소생 가동(1AP 3+/2AP 자동)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.hcAtomiserBeam, W_TN.hcPlasmacyteClaws] },
          { key:'hc_apprentek', name:'어프렌텍', role:'크립텍 제자', w:11, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소생 프로토콜','생체 금속','증폭','어프렌텍 보조(크립텍 고유행동 1회)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.hcArcaneRanged, W_TN.hcArcaneMelee] },
          { key:'hc_despotek', name:'이모탈 데스포텍', role:'부지휘관', w:11, apl:2, sv:'3+', m:'5"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소생 프로토콜','생체 금속','확고함(점령 APL 3)','간극 지휘'], customAlert:'', customCond:'' },
            slots:[{ id:'gun', label:'주무기 선택', selected:'gauss', options:[
              { id:'gauss', label:'가우스 블래스터 (관통 1)', weapons:[W_TN.hcGaussBlaster] },
              { id:'tesla', label:'테슬라 카빈 (5A·2" 궤멸 1)', weapons:[W_TN.hcTeslaCarbine] }
            ]}], fixedWeapons:[W_TN.hcBayonet] },
          { key:'hc_deathmark', name:'데스마크', role:'차원 저격수', w:10, apl:2, sv:'3+', m:'5"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소생 프로토콜','생체 금속','죽음의 표식(색적)','다차원 시야(차폐 무시)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.hcSynapticDisintegrator, W_TN.hcDeathmarkFists] },
          { key:'hc_immortal', name:'이모탈 가디언', role:'전선 보병', w:10, apl:2, sv:'3+', m:'5"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['소생 프로토콜','생체 금속','확고함(점령 APL 3)'], customAlert:'', customCond:'' },
            slots:[{ id:'gun', label:'주무기 선택', selected:'gauss', options:[
              { id:'gauss', label:'가우스 블래스터 (관통 1)', weapons:[W_TN.hcGaussBlaster] },
              { id:'tesla', label:'테슬라 카빈 (5A·2" 궤멸 1)', weapons:[W_TN.hcTeslaCarbine] }
            ]}], fixedWeapons:[W_TN.hcBayonet] }
        ]
      },

      // =======================================================================
      // 4. 카놉텍 서클 (Canoptek Circle - 2026.10 에라타 반영)
      // =======================================================================
      canoptek_circle: {
        id:'canoptek_circle', army:'necrons', name:'카놉텍 서클', eng:'Canoptek Circle', tag:'네크론 카놉텍', color:'#059669',
        minSize:8, maxSize:8, leaderMode:'fixed',
        ruleSummary:'오벨리스크 노드 매트릭스(6" 연결 시 정확 1 · APL +1 최대 3 · 마커 1" 원격 점령 · 26.10 에라타)',
        ruleText:'지오맨서(필수) + 툼 크롤러 2기(아이솔레이터 최대 1기) + 액셀러레이터 1기 + 리애니메이터 1기 + 워리어 3기 (총 8기)',
        recommended:['ccir_geomancer','ccir_crawler_isolator','ccir_crawler_reaper','ccir_accelerator','ccir_reanimator','ccir_warrior','ccir_warrior','ccir_warrior'],
        leaders:[
          {
            key:'ccir_geomancer', name:'지오맨서', role:'리더 (크립텍)', w:14, apl:3, sv:'3+', m:'6"',
            triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['오벨리스크 노드 매트릭스','노드 원격 제어','지자기 교란(2D6)','카놉텍 통제(1AP)','분자 돌파(순간이동)'], customAlert:'', customCond:'' },
            slots:[], fixedWeapons:[W_TN.ccirTremorglaiveRanged, W_TN.ccirTremorglaiveMelee]
          }
        ],
        pool:[
          { key:'ccir_crawler_isolator', name:'툼 크롤러 (아이솔레이터)', role:'중화기 ★', w:18, apl:2, sv:'3+', m:'5"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['오벨리스크 노드 매트릭스','차원 추방(2D6 즉사)','무기 파수꾼','확고함(점령 APL 3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.ccirTransIsolator, W_TN.ccirCrawlerClaws] },
          { key:'ccir_crawler_reaper', name:'툼 크롤러 (가우스 리퍼)', role:'중화기', w:18, apl:2, sv:'3+', m:'5"', duplicate:true, maxCount:2, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['오벨리스크 노드 매트릭스','무기 파수꾼','확고함(점령 APL 3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.ccirTwinGaussReapers, W_TN.ccirCrawlerClaws] },
          { key:'ccir_accelerator', name:'매크로사이트 액셀러레이터', role:'APL 지원', w:7, apl:2, sv:'4+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['오벨리스크 노드 매트릭스','과충전(APL+1)','두개골 과부하(적 APL-1)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.ccirAccelSpark, W_TN.ccirAccelClaws] },
          { key:'ccir_reanimator', name:'매크로사이트 리애니메이터', role:'수리/구출', w:7, apl:2, sv:'4+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, isMedic:true, medicUsed:false, tags:['오벨리스크 노드 매트릭스','소생 구출(6"/매트릭스)','나노스캐럽 빔(3D3 회복)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W_TN.ccirReanimBeam, W_TN.ccirReanimClaws] },
          { key:'ccir_warrior', name:'매크로사이트 워리어', role:'소모성 보병', w:7, apl:2, sv:'4+', m:'7"', duplicate:true, maxCount:3, triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['오벨리스크 노드 매트릭스','공격적 방어(2" 2+ 1피해)','소모성 구조물(킬옵 제외)','끈질긴 기어다님(매 TP 재생)'], customAlert:'공격적 방어: 2" 내 적에게 무력화 시 제거 전 D3(2+)으로 해당 적에게 1 피해', customCond:'' },
            slots:[{ id:'gun', label:'주무기 선택', selected:'gauss', options:[
              { id:'gauss', label:'가우스 스캘펠 (관통 1)', weapons:[W_TN.ccirGaussScalpel] },
              { id:'tesla', label:'테슬라 캐스터 (폭발 2")', weapons:[W_TN.ccirTeslaCaster] }
            ]}], fixedWeapons:[W_TN.ccirWarriorClaws] }
        ]
      }
    },

    // =========================================================================
    // 특성 · 팩션 규칙 사전 (TRAIT_GLOSSARY)
    // =========================================================================
    traits: {
      // 브루드 브라더스
      '교차 사격': '브루드 브라더스 팩션 규칙(Crossfire): 아군이 적을 사격/근접 공격 후 대상이 생존하면 교차 사격 토큰 +1 부여. 토큰이 있는 적을 공격·반격할 때 원하는 만큼 토큰을 제거해 제거당 공격 주사위 1개를 재굴림합니다.',
      '협공 지휘(전략 갬빗)': '커맨더 고유 능력: 전장에 생존해 있으면 전략 갬빗으로 적 요원 1명을 선택해 교차 사격 토큰 1개를 부여합니다.',
      '코븐 리더 승계': '브루드코븐 요원(패트리아크/마구스/프리무스)을 편성하면 그 요원이 LEADER가 되며 커맨더는 LEADER 키워드를 잃습니다(코븐 최대 1명).',
      '알파 포식자(관통 무시·2회 운용)': '패트리아크 고유 능력: 사격 피격 시 상대 무기의 관통(Piercing)을 무시합니다. 남은 AP가 있다면 같은 TP에 2회 운용 가능(TP당 총 이동 최대 9", 총 4AP).',
      '괴수': '패트리아크 특성: 데이터카드 외 무기·고유 행동(그림자 속으로/정신 지배 제외) 사용 불가. 은폐 시 저밀도 지형으로 표적 지정 차단 불가(엄폐 방호는 유지).',
      '정신 지배(2AP)': '패트리아크 사이킥 행동(2AP): 시야 내 2" 적과 D6+APL 대결에서 승리하면 해당 적을 조종해 무료 행동 1회(이동은 질주 한정)를 강제 수행합니다(전투당 성공 1회).',
      '영적 지도자(26.11)': '마구스 전략 갬빗(2026.11 에라타: 관통 무시 항목 삭제): TP 종료 또는 무력화까지 ① 부상 능력치 페널티 무시 ② APL 수치 변화 무시 중 1종을 팀 전체에 적용합니다.',
      '영적 지도자': '마구스 전략 갬빗(2026.11 에라타): 매 TP ① 부상 페널티 무시 ② APL 변화 무시 중 1종을 선택해 아군 전원에게 적용합니다.',
      '정신 맹공(1AP)': '마구스 사이킥 행동(1AP): 유효 대상 적에게 2 피해(6" 이내면 4 피해)를 주고, D6 > 적 APL이 나오는 동안 반복 추가 피해(최대 8 피해). 텔레파시 과부하(1AP)로 적 APL -1도 가능.',
      '패트리아크의 주먹(2회 공격)': '프리무스 고유 능력: 한 번의 운용 동안 사격 2회 또는 근접전 2회를 수행할 수 있습니다.',
      '책략가(선공 조작)': '프리무스 고유 능력: TP당 1회 선공 대결 후 주사위 +1 또는 재굴림(이전 TP 선공 미보유 시) 중 선택(각 옵션 전투당 1회).',
      '음모(+1CP)': '프리무스 고유 행동(1AP·TP당 1회): 즉시 지휘 포인트 +1 CP를 획득합니다.',
      '소형 은신': '사이킥 패밀리어 특성: 은폐+엄폐 시 색적·고지 등 모든 규칙보다 우선하여 2" 초과에서 유효 대상 지정 불가. 후퇴 비용 -1AP.',
      '교묘한 잠입': '사이킥 패밀리어 특성: 적 장악 범위 내에서도 미션 행동 가능, 적을 통과해 이동 가능, 돌격으로 장악 범위 이탈 가능.',
      '헌신(근접 1회 무시)': '선동가 고유 능력: TP당 1회, 근접전·반격 중 적이 타격으로 가하는 일반 성공 1개의 피해를 무시합니다.',
      '사이렌 캐스터(6" 재굴림)': '선동가 오라: 선동가 6" 이내 적을 아군이 사격·근접·반격할 때 공격 주사위 1개를 재굴림(균형)할 수 있습니다.',
      '특수화기(최대 3)': '브루드 브라더스는 거너 4종과 스나이퍼를 합쳐 최대 3명까지만 편성할 수 있습니다.',
      '교단 아이콘(4" APL+1)': '아이콘워드 고유 능력: 목표물 4" 이내에 있으면 아군 점령 APL 합계를 +1 높게 계산합니다.',
      '브루드마인드 헌신(6" 유언)': '아이콘워드 고유 능력: TP당 1회, 시야 내 6"의 준비 상태 브루드가드가 무력화될 때 제거 전 무료 1AP 행동(근접전·폭발물 제외) 수행 가능(메딕!과 중복 불가).',
      '반격 자상(1 DMG)': '나이프 파이터 고유 능력: 근접전·반격 중 상대가 일반 성공 주사위를 해결할 때마다 상대에게 즉시 1 피해를 입힙니다.',
      '진-니들러': '메딕 전용 일회용 근접 주사기(1A 4+ 5/7 · 살상 5+, 한도 1).',
      '폭발물 설치(2D6)': '새퍼 고유 행동(1AP): 1회차에 지뢰 마커 배치, 2회차(또는 최후의 저항)에 기폭해 마커 2" 내 모든 요원에게 2D6 피해(고밀도 완전 차폐 제외).',
      '최후의 저항': '새퍼 고유 능력: 무력화 시 제거되기 전 무료로 폭발물(Explosives) 행동을 수행할 수 있습니다.',
      '강인함(일반피해3+ -1)': '베테랑 고유 방어: 공격 주사위가 일반 피해 3 이상을 입힐 때마다 피해량을 1 경감합니다.',
      '경호원(맹목적 충성 0CP)': '베테랑 고유 능력: 총력전 플로이 [맹목적 충성]으로 베테랑이 리더 대신 공격을 받아낼 때 비용이 0 CP가 됩니다.',
      '전파 방해(JAM)': '복스-오퍼레이터 고유 행동(1AP 유효대상 / 2AP 시야 내 · TP당 1회): D6을 굴려 대상 적의 운용을 D6회 이후(또는 마지막)로 강제 지연시킵니다.',

      // 래브너
      '땅굴망': '래브너 팩션 규칙(Tunnel): 배치 종료 시 드롭존 가장자리에 0번 땅굴 마커 배치. 매 TP 전략 갬빗으로 이전 마커 5" 내에 순차 번호(1~4) 마커를 연결 배치합니다(실내전 벽 통과 가능). 마커와 직선 연결 구역이 땅굴망입니다.',
      '땅굴 잠복': '래브너 팩션 규칙(Burrow): 배치 시 2기만 지상 배치하고 최대 3기는 지하 대기 가능. 지하 요원은 [땅굴 잠복(1AP)]으로 땅굴망 위에 출현(해당 운용 이동력 -2" · 적 장악 범위 내 출현 가능)하거나 땅굴망 위에서 다시 지하로 잠복합니다.',
      '포식 본능': '래브너 팩션 규칙(Predatory Instincts): 운용당 근접전(Fight) 2회 가능. 은폐/교전 명령 무관하게 대응(Counteract) 가능하며(시작 시 명령 변경 가능), 대응 중 미션 행동을 하지 않았다면 무료 땅굴 잠복을 수행할 수 있습니다.',
      '신경포식 볏(3" 재굴림 차단)': '래브너 프라임 오라: 3" 이내 적은 목표물 점령 총 APL -1, 마커 줍기/미션 행동 +1AP, 공격·방어 주사위 재굴림 불가.',
      '시냅스 연결(26.10)': '래브너 프라임 전략 갬빗(2026.10 에라타): D6을 굴려 현재 TP×2 이상이면 +1 CP 획득, 현재 TP 미만이면 눈만큼 자해 피해.',
      '독성 돌진(지하 가능·D3+2)': '펠탤런 고유 행동(1AP · 지하에서도 사용 가능): 시야 내 2" 적(지하라면 땅굴망 위 적)에게 D3+2 피해 및 독성 토큰 부여.',
      '래브너 독성(치명 D3)': '래브너 고유 독성*: 결정적 성공으로 피해를 입히면 대상에게 독성 토큰 부여. 독성 토큰이 있는 적은 운용 시마다 D3 피해를 입습니다.',
      '지하 매복(2" 인터럽트)': '트레머사이드 고유 능력(TP당 1회 · 2026.10): 지하 대기 중 적이 2" 초과 이동 후(순간이동/비행 재배치 제외) 땅굴망 2" 내에 멈추면 즉시 인터럽트 운용/대응하여 해당 적을 우선 공격합니다.',
      '초감각 사냥꾼(잠복 후 은폐 돌격)': '트레머사이드 고유 능력: 같은 운용/대응에서 땅굴 잠복(출현)을 수행했다면 은폐 명령 상태에서도 돌격할 수 있습니다.',
      '배낭 팽창(5A·살상5+·무제한 사거리)': '베놈스피터 고유 행동(1AP): 다음 베놈 볼트 사격(또는 잠복)까지 베놈 볼트 프로필이 ATK +1(5A), 살상 5+, 사거리 무제한으로 강화됩니다.',
      '강화 외골격(피해4+ -1)': '래브너 레커 고유 방어: 일반 및 결정적 피해 4 이상을 입을 때마다 해당 주사위 피해를 1 경감합니다.',
      '분쇄(추가피해+3)': '래브너 레커 분쇄* 규칙: 근접 타격 해결 시 D6 대결(적 최대 W ≤ 9이면 내 눈 +1)에서 이기면 차이만큼 최대 +3 추가 피해.',
      '본능적 행동(부상/후퇴 적 살상5+)': '래브너 워리어 고유 능력: 체력이 감소한 적 또는 이번 TP에 후퇴한 적을 공격·반격할 때 무기에 살상 5+를 부여합니다.',

      // 히에로텍 서클
      '소생 프로토콜': '히에로텍 서클 팩션 규칙(Reanimation Protocols): 각 아군 최초 무력화 시 위치에 소생 마커 배치. 매 TP 준비 단계에 마커별 D6 3+ 시 부활(전략 단계당 최대 1기 · 마커 3" 내 1W 준비 상태로 재배치).',
      '생체 금속': '히에로텍 서클 팩션 규칙(Living Metal): 매 TP 준비 단계(소생 프로토콜 판정 전)마다 생존한 모든 아군 요원이 각각 D3+1 체력을 회복합니다.',
      '증폭': '히에로텍 서클 팩션 규칙(Magnify*): 크립텍/어프렌텍이 시야 내의 교전 명령(장악 범위 밖)인 다른 크립텍/어프렌텍을 중계점으로 삼아 유효 대상·엄폐·차폐를 판정하고 집요(Ceaseless)를 얻습니다.',
      '간극 지휘': '크립텍·데스포텍 고유 행동(1AP · SUPPORT): 시야 내 6"(또는 데스포텍 6" 중계) 아군 1명에게 무료 1AP 행동 지시(이동 최대 2" · 같은 TP 중복 행동 불가).',
      '타임스플린터(26.11)': '크로노맨서 고유 행동(1AP · TP당 팀 1회 · 26.11 에라타 SUPPORT 제거): TP 2부터 시야 내 5" 소진 아군을 5" 이내 수평 재배치합니다.',
      '크로노메트론(사격 ATK-1)': '크로노맨서 고유 행동(1AP · SUPPORT · 26.11 에라타): 시야 내 6" 아군 1명을 지정해 다음 운용까지 해당 아군을 사격하는 적 무기의 ATK를 1 감소시킵니다.',
      '나노마인(이동-2")': '크로노맨서 고유 행동(1AP): 시야 내 8"에 나노마인 마커 배치. 마커 4" 이내 적은 이동력 -2" 감소.',
      '절망의 전조': '사이코맨서 고유 행동(1AP): 시야 내 절망 마커 배치. 2" 이내 적은 마커 줍기/미션 행동 +1AP 및 목표물 점령 총 APL -1.',
      '악몽의 장막(4" 재굴림·6미만 치명 차단)': '사이코맨서 고유 행동(1AP): 다음 운용까지 4" 이내 적은 공격 주사위 재굴림 불가 및 눈 6 미만 치명(살상·파쇄·중상 등) 보전 불가.',
      '광기의 환영': '사이코맨서 고유 행동(1AP): 시야 내 적에게 광기 토큰 부여. 상대가 운용 시도 시 D6 ≥ 적 APL이면 운용 차단.',
      '카놉텍 수리(D3+3·26.11)': '테크노맨서 고유 행동(1AP · SUPPORT · 26.11 에라타): 시야 내 6" 아군 1명의 체력을 D3+3만큼 회복합니다(TP당 팀 1회).',
      '무기 증강(2규칙)': '테크노맨서 고유 행동(1AP · SUPPORT): 시야 내 6" 아군 무기 1개에 살상 5+, 파쇄, 포화, 중상 중 2종을 부여합니다.',
      '금속 보강(피해3+ -1)': '테크노맨서 고유 행동(1AP · SUPPORT): 시야 내 6" 아군 1명이 피해 3 이상을 입을 때마다 피해 -1 경감.',
      '소형 은신(스커틀러)': '플라즈마사이트 특성: 은폐+엄폐 시 색적·고지 무시하고 2" 초과 표적 지정 불가. 후퇴 비용 -1AP.',
      '가속(6" APL+1)': '플라즈마사이트 액셀러레이터 고유 행동(1AP): 시야 내 6" 데스마크 또는 이모탈에게 다음 운용 끝까지 APL +1 부여.',
      '소생 가동(1AP 3+/2AP 자동)': '플라즈마사이트 리애니메이터 고유 행동(1~2AP): 시야 내 6" 소생 마커 1개를 1AP는 3+ 판정, 2AP는 자동 소생시킵니다.',
      '어프렌텍 보조(크립텍 고유행동 1회)': '어프렌텍 고유 능력: 아군 크립텍의 고유 행동을 공유하며 TP당 1회 수행할 수 있습니다.',
      '확고함(점령 APL 3)': '이모탈·툼 크롤러 고유 능력: 목표물 점령 판정 시 모든 APL 변화를 무시하고 APL 3으로 취급합니다.',
      '죽음의 표식(색적)': '데스마크 고유 능력: 사격 후 생존한 주요 대상에게 표식 부여. 표식 대상에게 데스마크가 사격 시 색적(Seek) 획득.',
      '다차원 시야(차폐 무시)': '데스마크 고유 행동(1AP): 다음 운용까지 사격 시 모든 적 요원의 차폐(Obscured)를 무시합니다.',

      // 카놉텍 서클
      '오벨리스크 노드 매트릭스': '카놉텍 서클 팩션 규칙(2026.10 에라타): TP1 전략 갬빗으로 아군 진영에 노드 마커 3개 배치, TP2+ 매 턴 각 3" 수평 이동. 서로 6" 내 직선 연결(20mm 폭 · 벽 통과 불가) 구역이 매트릭스! 내부 아군은 데이터카드 무기 정확 1 및 APL +1(최대 3) 획득, 노드는 적이 경합하지 않는 1" 내 마커를 원격 통제합니다.',
      '노드 원격 제어': '지오맨서 고유 능력: 목표물 점령이 필요한 미션 행동(줍기/회수 제외)이나 해치 개폐를 자신의 오벨리스크 노드 마커 위치 기준으로 원격 수행할 수 있습니다.',
      '지자기 교란(2D6)': '지오맨서 고유 행동(1AP · 교전 한정): 시야 내 8" 지형 지점 지정 → 2" 내 각 요원별 2D6을 굴려 남은 체력을 초과한 차이만큼 피해를 입힙니다.',
      '카놉텍 통제(1AP)': '지오맨서 고유 행동(1AP · SUPPORT): 시야 내 6" 또는 매트릭스 내 카놉텍 아군 1기에게 무료 1AP 행동 지시(이동 최대 2").',
      '분자 돌파(순간이동)': '지오맨서 고유 행동(1AP · SUPPORT): 시야 내 6" 또는 매트릭스 내 아군의 다음 이동 행동을 이동력(질주 3") 내 수평 순간이동으로 변환합니다(실내전 벽 통과 가능 · 돌격 +2" 없음).',
      '차원 추방(2D6 즉사)': '툼 크롤러 아이솔레이터 전용(26.10): 피해 또는 치명 보전 시 2D6 > 대상 남은 체력이면 즉시 무력화(메딕!/광란/소생 마커 무시).',
      '무기 파수꾼': '툼 크롤러 특성: 은폐 명령 시 저밀도 엄폐로 표적 지정 차단은 불가하나 엄폐 방호는 그대로 유지합니다.',
      '과충전(APL+1)': '매크로사이트 액셀러레이터 고유 행동(1AP): 시야 내 3" 또는 매트릭스 내 다른 카놉텍 아군에게 APL +1 부여.',
      '두개골 과부하(적 APL-1)': '매크로사이트 액셀러레이터 고유 행동(1AP): 시야 내 3" 또는 매트릭스 내 적 1명에게 다음 운용 끝까지 APL -1 부여.',
      '소생 구출(6"/매트릭스)': '매크로사이트 리애니메이터 고유 능력(TP당 1회 · 26.10): 시야 내 6" 또는 매트릭스 내 아군이 무력화될 때 1W로 구출 후 무료 질주(양측 APL -1).',
      '나노스캐럽 빔(3D3 회복)': '매크로사이트 리애니메이터 고유 행동(1AP · TP당 1회): 시야 내 6" 또는 매트릭스 내 아군 체력을 3D3만큼 회복(해당 TP 소생 구출 대상 제외).',
      '공격적 방어(2" 2+ 1피해)': '매크로사이트 워리어 고유 능력(26.10): 2" 내 적에게 무력화될 때 제거 전 D3 2+ 판정으로 해당 적에게 1 피해를 입힙니다.',
      '소모성 구조물(킬옵 제외)': '매크로사이트 워리어 특성: 상대 킬 옵(Kill Op) 시작 인원·처치 카운트 및 생존/탈출/처치 승점 조건에서 완전히 제외됩니다.',
      '끈질긴 기어다님(매 TP 재생)': '매크로사이트 워리어 전략 갬빗: TP 2부터 생존 워리어가 3기 미만이면 드롭존 내에 준비·은폐 상태 워리어 1기를 새로 투입합니다.'
    },

    optionSummaries: {
      '부상 무시': '마구스 영적 지도자: 팀 전체 부상(Injured) 이동·명중 페널티 무시',
      'APL 변화 무시': '마구스 영적 지도자: 팀 전체 적의 APL 감소 등 스탯 변화 무시',
      '살상 5+': '테크노맨서 무기 증강: 지정 무기 눈 5+ 결정적 성공',
      '파쇄': '테크노맨서 무기 증강: 결정적 성공 시 일반 1개 → 치명 승격',
      '포화': '테크노맨서 무기 증강: 대상 엄폐 자동 방호 무시',
      '중상': '테크노맨서 무기 증강: 치명 0개 시 일반 1개 → 치명 승격',
      '매트릭스 활성': '오벨리스크 노드 매트릭스 내부 아군: 데이터카드 무기 정확 1 · APL +1 (최대 3)'
    },

    // =========================================================================
    // 교전 관여 인터랙티브 특성 (FACTION_COMBAT_ABILITIES)
    // =========================================================================
    combatAbilities: [
      // --- 브루드 브라더스 ---
      {
        id: 'bb_crossfire_reroll', factionId: 'brood_brothers', phase: 'attack', mode: 'any',
        name: '교차 사격: 토큰 소모 재굴림',
        effect: '대상의 교차 사격 토큰을 1개 소모해 실패한 공격 주사위 1개를 즉시 재굴림합니다.',
        restriction: '대상에 교차 사격 토큰이 1개 이상 있을 때 (토큰 수만큼 반복 가능)',
        confirmQuestion: '대상에 교차 사격(Crossfire) 토큰이 있습니까? 토큰 1개를 소모해 실패 주사위를 재굴림하시겠습니까?',
        maxPerTp: null,
        match: (ctx) => combat && combat.atkDice && combat.atkDice.some(d => !d.auto && d.res === 'miss'),
        apply: (ctx) => {
          const st = extGetStore(ctx.team);
          if ((st.bbCrossfire || 0) > 0) st.bbCrossfire -= 1;
          const idx = combat.atkDice.findIndex(d => !d.auto && d.res === 'miss');
          if (idx >= 0 && typeof rerollAttackDie === 'function') rerollAttackDie(idx);
          toast('교차 사격 토큰 소모! 공격 주사위 1개 재굴림');
        }
      },
      {
        id: 'bb_patriarch_alpha', factionId: 'brood_brothers', phase: 'defense', mode: 'ranged',
        name: '패트리아크: 알파 포식자 (관통 무시)',
        effect: '사격 피격 시 상대 무기의 관통(Piercing) 규칙을 완전히 무시합니다.',
        restriction: '패트리아크 본인 · 사격 피격 시 상시',
        maxPerTp: null,
        match: (ctx) => ctx.op && ctx.op.name.includes('패트리아크'),
        apply: () => {
          if (combat) combat.pierceReduction = (combat.pierceReduction || 0) + 9;
          toast('패트리아크 알파 포식자! 상대 관통(Piercing) 완전 무시');
        }
      },
      {
        id: 'bb_agitator_devoted', factionId: 'brood_brothers', phase: 'damage', mode: 'melee',
        name: '선동가: 헌신 (일반 피해 1회 무시)',
        effect: '근접전·반격 중 일반 성공 1개의 피해를 완전히 무시합니다.',
        restriction: '선동가(아지테이터) 본인 · 전환점당 1회',
        maxPerTp: 1,
        match: (ctx) => ctx.op && ctx.op.name.includes('선동가') && ctx.dmg > 0,
        apply: (ctx) => {
          markTpUsed(ctx.team, 'bb_agitator_devoted');
          const blk = (ctx.dmgInfo && ctx.dmgInfo.normDmgVal) ? ctx.dmgInfo.normDmgVal : Math.min(ctx.dmg, 3);
          ctx.reduceDmg(blk, `선동가 헌신 발동! 일반 성공 1개 피해(-${blk}) 무시`);
        }
      },
      {
        id: 'bb_veteran_resilient', factionId: 'brood_brothers', phase: 'damage', mode: 'any',
        name: '베테랑: 강인함 (일반 피해 3+ -1)',
        effect: '공격 주사위가 일반 피해 3 이상을 입힐 때 피해량을 1 경감합니다.',
        restriction: '베테랑 본인 · 일반 피해 3 이상 시 상시',
        maxPerTp: null,
        match: (ctx) => ctx.op && ctx.op.name.includes('베테랑') && ctx.dmg >= 3 && (!ctx.dmgInfo || ctx.dmgInfo.normalHits > 0),
        apply: (ctx) => {
          ctx.reduceDmg(1, '베테랑 강인함 발동! 일반 피해 -1 경감');
        }
      },
      {
        id: 'bb_unquestioning_loyalty', factionId: 'brood_brothers', phase: 'defense', mode: 'any',
        name: '맹목적 충성 / 베테랑 경호원 (3" 대신 맞기)',
        effect: '리더가 사격/근접 대상이 될 때 시야 내 3" 브루드가드가 대신 표적이 됩니다 (베테랑은 0 CP, 그 외 1 CP · 폭발/격류 제외).',
        restriction: '리더(커맨더 또는 브루드코븐) 피격 시 · 시야 내 3" 생존 브루드가드 존재',
        confirmQuestion: '시야 내 3" 브루드가드(베테랑 0CP / 일반 1CP)가 리더 대신 공격을 받아내겠습니까?',
        maxPerTp: null,
        match: (ctx) => {
          if (!ctx.op || !/커맨더|패트리아크|마구스|프리무스/.test(ctx.op.name)) return false;
          return ctx.team.operatives.some(o => o.currentWounds > 0 && o.id !== ctx.op.id && !/패트리아크|마구스|프리무스|패밀리어/.test(o.name));
        },
        apply: (ctx) => {
          const guard = ctx.team.operatives.find(o => o.currentWounds > 0 && o.name.includes('베테랑'))
            || ctx.team.operatives.find(o => o.currentWounds > 0 && o.id !== ctx.op.id && !/패트리아크|마구스|프리무스|패밀리어/.test(o.name));
          if (guard && combat) {
            combat.targetId = guard.id;
            if (combat.mode === 'melee' && typeof loadDefMeleeProfiles === 'function') loadDefMeleeProfiles(guard);
            toast(`맹목적 충성 발동! 표적이 [${guard.name}]으로 전환됨${guard.name.includes('베테랑') ? ' (경호원 0CP)' : ' (1CP 확인)'}`);
          }
        }
      },

      // --- 래브너 ---
      {
        id: 'rav_wrecker_carapace', factionId: 'raveners', phase: 'damage', mode: 'any',
        name: '래브너 레커: 강화 외골격 (피해 4+ -1)',
        effect: '일반 및 결정적 피해 4 이상을 입을 때 해당 피해량을 1 경감합니다.',
        restriction: '래브너 레커 본인 · 피해 4 이상 시 상시',
        maxPerTp: null,
        match: (ctx) => ctx.op && ctx.op.name.includes('레커') && ctx.dmg >= 4,
        apply: (ctx) => {
          ctx.reduceDmg(1, '래브너 레커 강화 외골격 발동! 피해 -1 경감');
        }
      },
      {
        id: 'rav_wrecker_crush', factionId: 'raveners', phase: 'attack', mode: 'melee',
        name: '래브너 레커: 분쇄* (D6 대결 +최대 3 피해)',
        effect: '타격 해결 시 상대와 D6 대결(상대 최대 W ≤ 9이면 내 눈 +1)을 굴려 이기면 차이만큼 최대 +3 추가 피해를 입힙니다.',
        restriction: '래브너 레커 근접 타격 시',
        maxPerTp: null,
        match: (ctx) => ctx.op && ctx.op.name.includes('레커') && combat && combat.mode === 'melee',
        apply: () => {
          const target = combat && combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
          const bonus = (target && target.maxWounds <= 9) ? 1 : 0;
          const myR = rollD6() + bonus;
          const oppR = rollD6();
          const diff = Math.min(3, Math.max(0, myR - oppR));
          if (diff > 0) {
            combat.meleeAtkDmg = (combat.meleeAtkDmg || 0) + diff;
            if (Array.isArray(combat.meleeLog)) combat.meleeLog.unshift(`분쇄*(Crush): 내 ${myR}${bonus?'(+1)':''} vs 적 ${oppR} → 추가 피해 +${diff}!`);
            toast(`분쇄* 대결 승리 (${myR} vs ${oppR})! 추가 피해 +${diff}`);
          } else {
            if (Array.isArray(combat.meleeLog)) combat.meleeLog.unshift(`분쇄*(Crush): 내 ${myR}${bonus?'(+1)':''} vs 적 ${oppR} → 추가 피해 없음`);
            toast(`분쇄* 대결 실패 (${myR} vs ${oppR})`);
          }
        }
      },
      {
        id: 'rav_warrior_instinct', factionId: 'raveners', phase: 'attack', mode: 'any',
        name: '래브너 워리어: 본능적 행동 (살상 5+)',
        effect: '체력이 감소한 적 또는 이번 TP에 후퇴한 적 공격 시 살상 5+를 적용합니다.',
        restriction: '래브너 워리어 본인 · 부상/피해 적 또는 후퇴 적 공격 시',
        confirmQuestion: '대상이 체력이 감소했거나 이번 TP에 후퇴한 적입니까? 살상 5+를 적용하시겠습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && ctx.op.name.includes('워리어') && combat,
        apply: () => {
          combat.extraLethal = 5;
          (combat.atkDice || []).forEach(d => { if (!d.auto && d.val >= 5) d.res = 'crit'; });
          if (combat.mode === 'ranged' && typeof applyObscuredModifier === 'function') applyObscuredModifier();
          if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
          toast('래브너 워리어 본능적 행동! 살상 5+ 적용');
        }
      },
      {
        id: 'rav_acid_blood', factionId: 'raveners', phase: 'damage', mode: 'melee',
        name: '장비 [산성 혈액]: 근접 반사 피해 (5+)',
        effect: '근접전·반격 중 피해를 입을 때 D6을 굴려 5+이면 공격한 적에게 1 피해를 반사합니다.',
        restriction: '전용 장비 [산성 혈액(rav_e2)] 선택 시 · 근접 피해 시',
        maxPerTp: null,
        match: (ctx) => ctx.dmg > 0 && typeof hasTeamEquip === 'function' && hasTeamEquip(ctx.team, 'rav_e2'),
        apply: () => {
          const r = rollD6();
          if (r >= 5) {
            const atk = combat && combat.attackerId ? getOp(combat.attackerId, combat.atkTeam) : null;
            if (atk) {
              atk.currentWounds = Math.max(0, atk.currentWounds - 1);
              if (typeof addBattleLog === 'function') addBattleLog(`[산성 혈액] 1D6=${r} (5+ 성공) → ${atk.name}에게 1 반사 피해!`);
            }
            toast(`산성 혈액 1D6=${r} (5+ 성공)! 적에게 1 피해 반사`);
          } else {
            toast(`산성 혈액 1D6=${r} (5+ 실패)`);
          }
        }
      },

      // --- 히에로텍 서클 ---
      {
        id: 'hc_magnify_ceaseless', factionId: 'hierotek_circle', phase: 'attack', mode: 'ranged',
        name: '증폭* (Magnify): 중계 사격 & 집요',
        effect: '시야 내 교전 상태 아군 크립텍/어프렌텍을 경유해 사격하며 무기 규칙 집요(Ceaseless)를 즉시 적용합니다.',
        restriction: '크립텍/어프렌텍 원거리 무기(증폭*) 사격 시',
        confirmQuestion: '시야 내 교전 명령(장악 범위 밖) 아군 크립텍/어프렌텍을 통해 증폭* 사격 중입니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && /크로노맨서|사이코맨서|테크노맨서|어프렌텍/.test(ctx.op.name) && combat && !combat.ceaselessUsed,
        apply: () => {
          combat.extraCeaseless = true;
          if (typeof rerollCeaseless === 'function' && combat.atkDice && combat.atkDice.some(d => !d.auto && d.res === 'miss')) {
            rerollCeaseless();
          }
          toast('증폭*(Magnify) 발동! 집요(Ceaseless) 적용');
        }
      },
      {
        id: 'hc_chronometron_def', factionId: 'hierotek_circle', phase: 'defense', mode: 'ranged',
        name: '크로노메트론: 적 사격 공격 수 -1',
        effect: '크로노메트론 버프를 받은 아군을 사격할 때 적 공격 주사위(일반 성공 1개)를 약화합니다.',
        restriction: '크로노맨서/어프렌텍이 크로노메트론을 부여한 아군 · 사격 피격 시 (26.11)',
        confirmQuestion: '이 아군에 크로노메트론 토큰이 부여되어 있습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.team.operatives.some(o => o.currentWounds > 0 && /크로노맨서|어프렌텍/.test(o.name)),
        apply: () => {
          const hit = combat && combat.atkDice && combat.atkDice.find(d => !d.discarded && d.res === 'hit');
          if (hit) { hit.discarded = true; toast('크로노메트론 적용! 적 공격 주사위 1개 무효화'); }
          else { combat.atkDiceMod = (combat.atkDiceMod || 0) - 1; toast('크로노메트론 적용! 적 사격 ATK -1'); }
        }
      },
      {
        id: 'hc_reinforce_metal', factionId: 'hierotek_circle', phase: 'damage', mode: 'any',
        name: '테크노맨서: 금속 보강 (피해 3+ -1)',
        effect: '금속 보강 토큰이 부여된 아군이 피해 3 이상을 받을 때마다 피해량을 1 경감합니다.',
        restriction: '테크노맨서/어프렌텍의 금속 보강 버프 보유 아군 · 피해 3 이상 시',
        confirmQuestion: '이 아군에 금속 보강(Reinforce Metal) 토큰이 부여되어 있습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.dmg >= 3 && ctx.team.operatives.some(o => o.currentWounds > 0 && /테크노맨서|어프렌텍/.test(o.name)),
        apply: (ctx) => {
          ctx.reduceDmg(1, '금속 보강(Reinforce Metal) 발동! 피해 -1 경감');
        }
      },
      {
        id: 'hc_phase_shifter', factionId: 'hierotek_circle', phase: 'defense', mode: 'ranged',
        name: '장비 [위상 변환기]: 크립텍 관통 -1',
        effect: '크립텍이 사격 피격 시 상대 무기의 관통 수치를 1 완화합니다 (관통 1 무시).',
        restriction: '전용 장비 [위상 변환기(hc_e2)] 선택 & 크립텍 본인 · 전환점당 1회',
        maxPerTp: 1,
        match: (ctx) => ctx.op && /크로노맨서|사이코맨서|테크노맨서/.test(ctx.op.name) && typeof hasTeamEquip === 'function' && hasTeamEquip(ctx.team, 'hc_e2'),
        apply: (ctx) => {
          markTpUsed(ctx.team, 'hc_phase_shifter');
          if (typeof consumeTeamEquipOne === 'function') consumeTeamEquipOne(ctx.teamKey, 'hc_e2', '크립텍 관통 -1 완화');
          if (combat) combat.pierceReduction = (combat.pierceReduction || 0) + 1;
          toast('위상 변환기 발동! 크립텍 피격 관통 -1 완화');
        }
      },

      // --- 카놉텍 서클 ---
      {
        id: 'ccir_dimensional_banish', factionId: 'canoptek_circle', phase: 'attack', mode: 'ranged',
        name: '툼 크롤러: 차원 추방* (2D6 즉사 판정)',
        effect: '트랜스디멘셔널 아이솔레이터로 피해를 주거나 치명 보전 시 2D6을 굴려 대상의 남은 체력보다 높으면 즉시 무력화합니다 (메딕!/광란/소생 차단).',
        restriction: '툼 크롤러(아이솔레이터) 사격 후 · 네메시스/레드 테러 NPO 제외 (26.10)',
        maxPerTp: null,
        match: (ctx) => ctx.op && ctx.op.name.includes('아이솔레이터') && combat && combat.mode === 'ranged',
        apply: () => {
          const target = combat && combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
          const d1 = rollD6(), d2 = rollD6(), sum = d1 + d2;
          const rem = target ? Math.max(0, target.currentWounds - (combat.finalDamage || 0)) : 0;
          if (target && sum > rem) {
            target.currentWounds = 0;
            if (typeof addBattleLog === 'function') addBattleLog(`[차원 추방*] 2D6=${d1}+${d2}=${sum} > 잔여 ${rem}W → ${target.name} 즉시 차원 추방 무력화!`);
            toast(`차원 추방 성공! 2D6=${sum} > 잔여 ${rem}W → 즉시 무력화 (구출·소생 불가)`);
          } else {
            toast(`차원 추방 판정: 2D6=${d1}+${d2}=${sum} (대상 잔여 ${rem}W 이하 · 미발동)`);
          }
        }
      },
      {
        id: 'ccir_shield_flare', factionId: 'canoptek_circle', phase: 'damage', mode: 'any',
        name: '총력전 [실드 플레어]: 일반 피해 1개 무시',
        effect: '오벨리스크 노드 매트릭스 내부이거나 사격선에 매트릭스가 개입할 때 일반 피해 주사위 1개의 피해를 완전히 무시합니다 (1 CP).',
        restriction: '매트릭스 내부/개입 조건 충족 & 총력전 플로이 [실드 플레어] 사용 시',
        confirmQuestion: '아군이 매트릭스 내부이거나 사격선에 매트릭스가 개입합니까? 실드 플레어(1 CP)로 일반 피해 1개를 무시하시겠습니까?',
        maxPerTp: 1,
        match: (ctx) => ctx.dmg > 0 && (!ctx.dmgInfo || ctx.dmgInfo.normalHits > 0),
        apply: (ctx) => {
          markTpUsed(ctx.team, 'ccir_shield_flare');
          const blk = (ctx.dmgInfo && ctx.dmgInfo.normDmgVal) ? ctx.dmgInfo.normDmgVal : Math.min(ctx.dmg, 3);
          ctx.reduceDmg(blk, `실드 플레어 발동! 일반 성공 1개 피해(-${blk}) 완전 무시 (1 CP 확인)`);
        }
      },
      {
        id: 'ccir_phase_shifter', factionId: 'canoptek_circle', phase: 'defense', mode: 'ranged',
        name: '장비 [위상 변환기]: 지오맨서 관통 -1',
        effect: '지오맨서가 사격 피격 시 상대 무기의 관통 수치를 1 완화합니다 (관통 1 무시).',
        restriction: '전용 장비 [위상 변환기(ccir_e4)] 선택 & 지오맨서 본인 · 전환점당 1회',
        maxPerTp: 1,
        match: (ctx) => ctx.op && ctx.op.name.includes('지오맨서') && typeof hasTeamEquip === 'function' && hasTeamEquip(ctx.team, 'ccir_e4'),
        apply: (ctx) => {
          markTpUsed(ctx.team, 'ccir_phase_shifter');
          if (typeof consumeTeamEquipOne === 'function') consumeTeamEquipOne(ctx.teamKey, 'ccir_e4', '지오맨서 관통 -1 완화');
          if (combat) combat.pierceReduction = (combat.pierceReduction || 0) + 1;
          toast('위상 변환기 발동! 지오맨서 피격 관통 -1 완화');
        }
      },
      {
        id: 'ccir_sacrificial_thrall', factionId: 'canoptek_circle', phase: 'defense', mode: 'any',
        name: '총력전 [희생 노예]: 지오맨서 대신 피격 (3")',
        effect: '지오맨서가 사격/근접 표적이 될 때 시야 내 3" 카놉텍 아군이 대신 표적이 됩니다 (1 CP · 폭발/격류 제외).',
        restriction: '지오맨서 피격 시 · 시야 내 3" 생존 카놉텍 아군 존재',
        confirmQuestion: '시야 내 3" 카놉텍 아군이 지오맨서 대신 공격을 받아내겠습니까? (희생 노예 1 CP)',
        maxPerTp: null,
        match: (ctx) => ctx.op && ctx.op.name.includes('지오맨서') && ctx.team.operatives.some(o => o.currentWounds > 0 && o.id !== ctx.op.id),
        apply: (ctx) => {
          const thrall = ctx.team.operatives.find(o => o.currentWounds > 0 && o.name.includes('워리어'))
            || ctx.team.operatives.find(o => o.currentWounds > 0 && o.id !== ctx.op.id);
          if (thrall && combat) {
            combat.targetId = thrall.id;
            if (combat.mode === 'melee' && typeof loadDefMeleeProfiles === 'function') loadDefMeleeProfiles(thrall);
            toast(`희생 노예 발동! 표적이 [${thrall.name}]으로 전환됨 (1 CP 확인)`);
          }
        }
      }
    ],

    // =========================================================================
    // 아키타입 (FACTION_ARCHETYPES)
    // =========================================================================
    archetypes: {
      brood_brothers: ['infiltration', 'security'],
      raveners: ['infiltration', 'seek_destroy'],
      hierotek_circle: ['recon', 'security'],
      canoptek_circle: ['recon', 'security']
    },

    // =========================================================================
    // 입문 가이드 & 해시태그 사전 (FACTION_GUIDES / FACTION_TAG_GLOSSARY)
    // =========================================================================
    guides: {
      brood_brothers: {
        tags: ['#교차사격', '#브루드코븐', '#잠입물량'],
        concept: '인류 제국 방위군 속에 암약하다가 결정적인 순간 봉기하는 진스틸러 컬트 비밀 세포.',
        tactics: '전선 보병들이 먼저 사격·근접으로 적에게 [교차 사격] 토큰을 누적시키고, 플라즈마·멜타 거너나 브루드코븐 에이스가 토큰을 터뜨려 압도적인 명중률로 마무리하는 협공이 핵심입니다. [패트리아크]의 21W·관통 무시·2회 운용으로 전선을 찢거나, [마구스]·[프리무스]와 [사이킥 패밀리어]를 조합해 유연한 13인 변수를 만들 수 있습니다.',
        strengths: '10~14명 규모의 탄탄한 물량과 GA2 트루퍼, [교차 사격] 재굴림 시너지 덕분에 집중 화력과 거점 확보를 동시에 잡기 좋습니다. 브루드코븐 3종 중 상대에 맞춰 괴수·사이커·전략가를 골라 투입할 수 있습니다.',
        caution: '브루드가드 기본 방어력(SV 5+, 7W)이 취약해 개활지 노출 시 쉽게 녹으며, 2026.11 에라타로 마구스의 관통 무시 옵션이 삭제되어 방어 포지셔닝이 더욱 중요해졌습니다.',
        recommend: '가드맨 특유의 물량·특수화기 협공에 21W 괴수 패트리아크나 사이킥 교란까지 얹은, 반전 매력의 잠입 혁명군을 굴리고 싶은 분께 추천합니다.'
      },
      raveners: {
        tags: ['#땅굴매복', '#5인괴수', '#지하출현'],
        concept: '대지 아래 땅굴망을 파고들어 적의 발밑에서 솟구쳐 찢어발기는 타이라니드 최상위 지하 포식자.',
        tactics: '전투 내내 매 TP 5"씩 [땅굴망]을 전진시키고, 최대 3기를 지하에 숨긴 채 원하는 타이밍에 [땅굴 잠복]으로 적 등 뒤나 목표물 바로 위에 출현하는 심리전이 핵심입니다. [포식 본능]으로 은폐 명령에서도 대응하고 무료로 다시 지하로 숨어 반격을 원천 차단하세요.',
        strengths: '18~19W 괴수급 체력 5기가 지하로 숨어 적 사격 턴을 통째로 낭비시킬 수 있으며, [트레머사이드]의 2" 이동 인터럽트와 [레커]의 강화 외골격·분쇄 덕분에 근접 암살력과 생존력이 모두 최상급입니다.',
        caution: '5기 소수 정예이며 기본 방어가 5+(레커 4+)라 땅굴망 바깥 개활지에 노출되면 집중 사격에 빠르게 체력이 깎입니다. 게임 종료 시 지하에 남은 요원은 무력화 처리되므로 TP 4 탈출 동선 계산이 필수입니다.',
        recommend: '상대에게 "어디서 튀어나올지 모르는 공포"를 선사하며, 지형을 뚫고 출현·암살·재잠복을 반복하는 하이브 괴수 팀을 원하시는 분께 추천합니다.'
      },
      hierotek_circle: {
        tags: ['#소생프로토콜', '#생체금속', '#크립텍마법'],
        concept: '고대 네크론 크립텍이 영원한 기계 전사들을 지휘하고 쓰러져도 다시 일으켜 세우는 불멸의 기계 군단.',
        tactics: '전투 전 3종 크립텍([크로노맨서] 기동/방어, [사이코맨서] 교란/디버프, [테크노맨서] 수리/화력 증강) 중 하나를 골라 팀 색깔을 정합니다. [어프렌텍]과 [증폭*]으로 벽 뒤 안전지대에서 화력을 중계하고, 매 TP [생체 금속] D3+1 회복과 [소생 프로토콜] 부활로 장기 소모전에서 상대를 말려 죽이세요.',
        strengths: '매 턴 전원 자동 회복과 쓰러진 요원의 재기동, 데스포텍·이모탈의 [확고함(점령 APL 3)] 덕분에 한 번 장악한 전선을 밀어내기가 극도로 어렵습니다.',
        caution: '이모탈·데스마크의 기본 이동력이 5"로 느려 초반 전개와 거점 전환이 답답할 수 있으며, 크립텍과 리애니메이터가 일찍 끊기면 팀 시너지가 크게 떨어집니다.',
        recommend: '좀처럼 죽지 않는 불멸의 기계 군단과, 크립텍의 시간·정신·수리 아케인 기술을 조합해 전장을 설계하는 지휘관형 플레이를 좋아하는 분께 추천합니다.'
      },
      canoptek_circle: {
        tags: ['#오벨리스크매트릭스', '#차원추방', '#무한워리어'],
        concept: '지오맨서가 3개의 오벨리스크 노드로 에너지 매트릭스를 펼쳐 전장을 재구성하는 카놉텍 기계 군체.',
        tactics: '매 TP 전략 갬빗으로 3개의 [오벨리스크 노드]를 6" 이내로 연결해 에너지 [매트릭스]를 구축하는 것이 모든 운영의 출발점입니다. 매트릭스 안 아군은 무기 [정확 1]과 [APL +1(최대 3)]을 얻으며, [지오맨서]의 분자 돌파 순간이동과 [툼 크롤러]의 18W 화력·차원 추방, 매 TP 재생되는 소모성 [워리어]로 전장을 장악하세요.',
        strengths: '오벨리스크 노드 자체가 적이 없는 1" 내 목표물을 원격 점령하고, 워리어 3기는 상대 킬 옵에 잡히지 않으며 매 TP 보충되므로 미션 점수 싸움과 소모전에서 압도적입니다.',
        caution: '노드 3개의 위치와 6" 직선 연결(벽 통과 불가)을 망치면 매트릭스 버프와 플로이 대부분이 꺼지므로 노드 배치와 [오벨리스크 노드 기동] 타이밍 설계가 매우 중요합니다.',
        recommend: '전장 위에 에너지 삼각망을 그리고 순간이동·원격 점령·차원 즉사 빔까지 다루는, 독창적인 기하학 전술 네크론을 원하시는 분께 추천합니다.'
      }
    },

    tagGlossary: {
      '#교차사격': '아군이 적을 공격할 때마다 교차 사격 토큰을 쌓고, 후속 아군이 토큰을 소모해 공격 주사위를 재굴림하는 브루드 브라더스의 핵심 협공 기믹입니다.',
      '#브루드코븐': '21W 괴수 패트리아크, 팀 버프 사이커 마구스, 2회 공격 전략가 프리무스 중 1명을 리더로 합류시켜 팀의 주력 축을 바꾸는 편성 시스템입니다.',
      '#잠입물량': '10~14명 규모의 브루드가드와 사이킥 패밀리어로 전장을 넓게 깔고 은폐 봉기·거점 점령을 압박하는 운영입니다.',
      '#땅굴매복': '매 TP 5"씩 연장되는 땅굴망을 따라 지하에서 이동·출현·재잠복하며 적의 사선을 무력화하는 래브너의 전술입니다.',
      '#5인괴수': '18~19W 고체력, 7" 기동력, 3 APL을 갖춘 5기 타이라니드 포식자로 압도적인 근접 화력과 내구도를 발휘합니다.',
      '#지하출현': '배치 시 최대 3기를 지하에 숨기고 [땅굴 잠복]과 [지하 매복] 인터럽트로 적 발밑에서 기습하는 플레이입니다.',
      '#소생프로토콜': '아군이 처음 무력화될 때 소생 마커를 남기고 전략 단계 3+ 또는 리애니메이터로 다시 일으켜 세우는 네크론 고유 부활 규칙입니다.',
      '#생체금속': '매 TP 준비 단계마다 생존한 모든 히에로텍 요원이 D3+1 체력을 자동 회복하는 끈질긴 유지력 규칙입니다.',
      '#크립텍마법': '크로노맨서·사이코맨서·테크노맨서 3종 리더의 고유 아케인 행동과 [증폭*] 중계 사격으로 전장을 지배하는 플레이입니다.',
      '#오벨리스크매트릭스': '3개의 오벨리스크 노드 마커를 6" 이내로 연결해 내부 아군에게 정확 1·APL +1을 부여하고 원격 점령까지 수행하는 핵심 기믹입니다.',
      '#차원추방': '툼 크롤러의 트랜스디멘셔널 아이솔레이터가 2D6 > 잔여 체력 판정으로 적을 메딕!/소생 불가 상태로 즉사시키는 초강력 특수 규칙입니다.',
      '#무한워리어': '매크로사이트 워리어는 상대 킬 옵에서 제외되는 소모성 구조물이며 TP 2부터 3기 미만이면 매 턴 드롭존에 새로 투입됩니다.'
    },

    // =========================================================================
    // 요원별 상세 역할 가이드 (OPERATIVE_ROLE_GUIDES) - 전 요원 100% 커버
    // =========================================================================
    roleGuides: {
      // 브루드 브라더스 (18종)
      bb_commander: { roleLabel:'교차 사격 지휘관', summary:'매 TP 전략 갬빗으로 적 1명에게 무료 교차 사격 토큰을 찍고 아군 화력 집중의 신호탄을 쏘는 지휘관입니다.', tips:'브루드코븐이 없을 땐 리더로, 있을 땐 안전한 2선에서 생존하며 매 턴 핵심 표적에 교차 사격 토큰을 공급하세요.' },
      bb_patriarch: { roleLabel:'21W 알파 괴수 · 2회 운용 리더', summary:'21W 체력, 사격 관통 무시, TP당 2회 운용과 5/6 혹독·파쇄 발톱으로 전선을 단신으로 찢어버리는 최종 보스급 리더입니다.', tips:'은폐로 고밀도 엄폐를 타고 접근한 뒤 1차 운용으로 돌격·학살하고, 2차 운용에 [그림자 속으로]로 숨거나 [정신 지배]로 적 에이스를 역이용하세요.' },
      bb_magus: { roleLabel:'영적 지도자 · 사이킥 리더', summary:'매 TP 팀 전체에 부상 무시 또는 APL 변화 무시 버프를 걸고, 정신 맹공·텔레파시 과부하로 적을 무력화하는 사이커 리더입니다.', tips:'2026.11 에라타로 관통 무시가 빠졌으므로 무리한 노출을 피하고, 6" 내 적에게 최대 8피해를 꽂는 [정신 맹공] 각을 노리세요.' },
      bb_primus: { roleLabel:'2회 공격 · 선공/CP 전략가 리더', summary:'한 운용에 2회 사격/근접, 선공 주사위 조작, 매 턴 +1 CP 음모로 팀 전체의 전술 템포를 지배하는 만능 리더입니다.', tips:'초반엔 [음모]로 CP를 불리고 결정적인 TP 2~3에 [책략가]로 선공을 뺏어 무성 니들 피스톨과 본소드 2연타를 꽂으세요.' },
      bb_familiar: { roleLabel:'소형 잠입 · 미션 행동 요원', summary:'은폐+엄폐 시 2" 밖 사격 완전 면역과 적 장악 범위 내 미션 행동으로 승점을 훔쳐 오는 2기 세트 소형 요원입니다.', tips:'전투보다 적 진영 침투, 목표물 미션 행동, 적 발목 묶기에 투입하면 1슬롯으로 엄청난 VP 효율을 뽑아냅니다.' },
      bb_agitator: { roleLabel:'6" 재굴림 오라 · 근접 선봉', summary:'6" 내 적을 공격하는 모든 아군에게 무료 재굴림을 주고, 근접 일반 피해 1회를 무시하며 버티는 돌격 선동가입니다.', tips:'중앙 거점 엄폐 뒤에 붙여두면 아군 전체가 교차 사격 토큰 없이도 안정적인 재굴림을 챙길 수 있습니다.' },
      bb_gunner_plasma: { roleLabel:'주력 대장갑 특수화기', summary:'관통 1과 과충전 살상 5+로 교차 사격 토큰을 가장 맛있게 소화하는 중거리 대장갑 주포입니다.', tips:'과열 페널티를 줄이기 위해 교차 사격 토큰이나 선동가 6" 오라와 함께 쏘면 고방어 엘리트를 한 번에 지울 수 있습니다.' },
      bb_gunner_melta: { roleLabel:'근거리 원샷 멜타 거너', summary:'6" 내 궤멸 4·관통 2로 적 중장갑 에이스를 단발에 삭제하는 근접 폭딜러입니다.', tips:'[봉기] 플로이로 은폐에서 교전 전환 즉시 교차 사격 토큰을 박고 쏘면 명중 안정성이 극대화됩니다.' },
      bb_gunner_grenade: { roleLabel:'프래그/크랙 다목적 유탄수', summary:'광역 폭발 2"로 다수의 적에게 교차 사격 토큰을 뿌리거나 크랙 관통 1로 엘리트를 압박합니다.', tips:'적 물량 팀 상대로 프래그를 쏴 여러 명에게 동시에 피해와 교차 사격 토큰을 누적시키는 운용이 강력합니다.' },
      bb_gunner_flamer: { roleLabel:'2+ 광역 화염 소탕병', summary:'엄폐 무시 포화와 격류 2"로 숨은 적들을 일망타진하며 교차 사격 토큰을 대량 생산합니다.', tips:'좁은 실내전이나 중앙 거점 난전에서 선봉에 서서 적 엄폐 라인을 태워버리세요.' },
      bb_sniper: { roleLabel:'은폐 초탄 장거리 저격수', summary:'2+ 명중과 궤멸 3·무성 은폐 초탄으로 첫 턴부터 상대 핵심 지원가를 끊어내는 저격수입니다.', tips:'고지 엄폐에 미리 자리 잡고 교차 사격 토큰이 찍힌 적을 노리면 궤멸 3 치명타를 매우 안정적으로 뽑아냅니다.' },
      bb_iconward: { roleLabel:'4" 점령 보너스 · 유언 지원 깃발병', summary:'4" 내 목표물 점령 APL +1과 쓰러지는 아군에게 무료 1AP 행동을 주는 [브루드마인드 헌신] 핵심 지원가입니다.', tips:'특수화기 거너나 새퍼 6" 이내에 배치하면 적이 먼저 끊어도 반격 사격이나 미션 행동을 남기고 퇴장시킬 수 있습니다.' },
      bb_knife_fighter: { roleLabel:'은폐 돌격 · 반격 자상 암살자', summary:'은폐 상태 그대로 돌격해 집요·살상 5+ 쌍단검으로 베고, 적이 때려도 1 피해씩 반사하는 근접 암살자입니다.', tips:'적 저격수나 지원 병종을 향해 은폐로 숨어들어 돌격하면 상대가 막아도·때려도 피를 흘리게 만듭니다.' },
      bb_medic: { roleLabel:'메딕! 구출 · 2D3 회복 의무병', summary:'3" 내 브루드가드(패트리아크 제외)를 1W로 살려내고 2D3 치유와 일회용 진-니들러까지 갖춘 의무병입니다.', tips:'플라즈마/멜타 거너와 마구스·프리무스 곁에 붙어 핵심 전력을 1회 더 살려내세요.' },
      bb_sapper: { roleLabel:'2D6 지뢰 · 자폭 폭파병', summary:'폭파 폭약과 2D6 지뢰, 무력화 시 무료 기폭 [최후의 저항]으로 거점 접근 자체를 공포로 만드는 공병입니다.', tips:'중앙 목표물에 지뢰를 깔고 버티면 적이 근접으로 끊더라도 [최후의 저항]으로 2D6 폭발을 안기고 동귀어진할 수 있습니다.' },
      bb_veteran: { roleLabel:'0CP 리더 경호원 · 근접 샷건', summary:'일반 피해 3+ 경감 맷집과 [맹목적 충성] 0CP 발동으로 마구스·프리무스·커맨더의 목숨을 지켜주는 경호원입니다.', tips:'항상 리더 3" 이내 시야를 유지하며 6" 이내 접근한 적에게 3+ 4/4 컴뱃 샷건을 퍼부으세요.' },
      bb_vox: { roleLabel:'APL +1 지원 · 적 운용 지연(JAM)', summary:'아군 브루드가드에게 APL +1을 공급하고, [전파 방해]로 상대 핵심 에이스의 운용 순서를 강제로 뒤로 미룹니다.', tips:'상대 핵심 딜러가 선턴을 잡으려 할 때 JAM으로 묶어두고 아군 거너에게 +1 APL을 줘 먼저 제거하세요.' },
      bb_trooper: { roleLabel:'GA2 교차 사격 점화 보병', summary:'2명 연속 운용(GA2)으로 먼저 사격해 교차 사격 토큰을 찍고 즉시 거점 확보와 후속 타격을 이어가는 기본 보병입니다.', tips:'첫 번째 트루퍼로 토큰을 묻히고 두 번째 트루퍼나 특수화기가 토큰을 소모해 킬을 노리는 콤보가 기본입니다.' },

      // 래브너 (6종)
      rav_prime: { roleLabel:'19W 하이브 리더 · 3" 재굴림 봉쇄', summary:'19W 체력과 3" 내 적 재굴림 차단·점령 방해 오라, 매 TP 시냅스 CP 판정으로 래브너 무리를 이끄는 우두머리입니다.', tips:'적 정예 근접 딜러 옆에 땅굴 출현하면 상대의 집요·균형·지휘 재굴림을 통째로 봉인하고 일방적인 근접전을 펼칠 수 있습니다.' },
      rav_felltalon: { roleLabel:'지하 독성 암살자', summary:'지하에서도 [독성 돌진(D3+2)]을 꽂고 치명 시 매 운용 D3 피해를 주는 독성 토큰을 퍼뜨리는 암살 특화 래브너입니다.', tips:'지하에 숨은 채 땅굴망 위를 밟은 적에게 안전하게 독성 돌진으로 피를 깎고, 다음 기회에 출현해 마무리하세요.' },
      rav_tremorscythe: { roleLabel:'2" 지하 인터럽트 매복수', summary:'적이 땅굴망 2" 안으로 이동하면 지하에서 즉시 튀어나와 먼저 덮치는 [지하 매복]으로 적 기동을 마비시킵니다.', tips:'지하에 대기시켜 두는 것만으로도 상대가 중앙 목표물(땅굴망 인근) 진입을 극도로 꺼리게 만드는 심리전 에이스입니다.' },
      rav_venomspitter: { roleLabel:'폭발 2" · 관통 1 산성 화력수', summary:'[배낭 팽창]으로 베놈 볼트를 5A·살상 5+·무제한 사거리로 강화해 원거리에서 독성과 광역 피해를 꽂는 화력 요원입니다.', tips:'안전한 땅굴망 위에서 배낭 팽창 후 폭발/집중 사격을 퍼붓고, 위험하면 무료 땅굴 잠복으로 숨어드세요.' },
      rav_wrecker: { roleLabel:'SV 4+ · 피해4+ 경감 · 분쇄 탱커', summary:'유일한 4+ 방어와 피해 4+ 경감 외골격, 근접 D6 대결 최대 +3 추가 피해 [분쇄*]를 갖춘 중장갑 파쇄기입니다.', tips:'체력 9 이하 보병 상대로는 분쇄 대결 +1 보너스를 받아 한 번의 타격으로 적을 찢어버리며, 정면 거점 싸움을 책임집니다.' },
      rav_warrior: { roleLabel:'부상/후퇴 적 살상 5+ 추격자', summary:'이미 피가 깎였거나 후퇴로 도망친 적을 상대로 상시 살상 5+를 터뜨려 깔끔하게 마무리하는 추격 포식자입니다.', tips:'독성이나 다른 래브너의 견제로 체력이 깎인 적을 노려 살상 5+ 치명타로 확실히 끊어내세요.' },

      // 히에로텍 서클 (9종)
      hc_chronomancer: { roleLabel:'기동·방어 특화 크립텍 리더', summary:'아군 5" 순간이동(타임스플린터), 사격 ATK -1(크로노메트론), 적 이동 -2"(나노마인)로 전장의 속도를 지배합니다.', tips:'TP 2부터 타임스플린터로 느린 이모탈을 거점에 배달하고, 선봉 요원에게 크로노메트론을 걸어 불멸의 방어선을 만드세요.' },
      hc_psychomancer: { roleLabel:'공포·교란 특화 크립텍 리더', summary:'절망 마커 점령 방해, 4" 재굴림·치명 봉쇄(악몽의 장막), 운용 차단(광기의 환영)으로 상대를 철저히 방해합니다.', tips:'상대가 근접 강습 팀일 때 악몽의 장막을 켜고 중앙을 틀어막으면 상대의 살상·파쇄·재굴림 화력이 완전히 무력화됩니다.' },
      hc_technomancer: { roleLabel:'D3+3 수리·화력 증강 크립텍 리더', summary:'D3+3 강력 수리, 무기 2규칙 증강, 피해 3+ 경감(금속 보강)으로 아군 화력과 맷집을 극한까지 끌어올립니다.', tips:'데스마크나 이모탈에게 살상 5+·포화를 걸어주고, 앞선 요원에게 금속 보강과 D3+3 수리를 몰아주면 좀처럼 쓰러지지 않습니다.' },
      hc_accelerator: { roleLabel:'은신 기동 · 6" APL +1 보조기', summary:'7" 기동과 스커틀러 은신으로 안전하게 따라다니며 이모탈·데스마크에게 +1 APL을 공급하는 필수 지원 드론입니다.', tips:'느린 이모탈이나 중화기(질주 한정) 데스마크에게 가속을 걸어 이동+사격+미션 행동 각을 열어주세요.' },
      hc_reanimator: { roleLabel:'은신 기동 · 강제 소생 보조기', summary:'쓰러진 아군의 소생 마커를 1AP(3+) 또는 2AP(자동)로 즉시 전장에 되살려내는 불멸 엔진의 핵심 드론입니다.', tips:'항상 고밀도 엄폐 뒤에 은폐 상태로 숨겨 생존시키고, 적 킬이 나오자마자 소생 마커 6" 내로 붙어 아군을 되살리세요.' },
      hc_apprentek: { roleLabel:'크립텍 제자 · 증폭 중계 핵심', summary:'크립텍의 고유 행동을 TP당 1회 복사 수행하고, [증폭*]으로 크립텍과 서로 사격선을 중계하는 핵심 중계기입니다.', tips:'크립텍은 안전한 후방에 두고 어프렌텍이 전방 교전 각을 잡아주면 크립텍이 벽 뒤에서 집요(Ceaseless) 보너스를 받고 사격할 수 있습니다.' },
      hc_despotek: { roleLabel:'확고함(APL 3) · 간극 지휘 부관', summary:'목표물 점령 시 APL 3 취급, 크립텍 간극 지휘 사거리 중계, 자체 간극 지휘로 이모탈 라인을 이끄는 부지휘관입니다.', tips:'중앙 목표물 근처에 세워두면 점령 우위와 함께 주변 이모탈·데스마크에게 무료 사격/이동 행동을 하달할 수 있습니다.' },
      hc_deathmark: { roleLabel:'2+ 궤멸 2 · 차원 저격수', summary:'2+ 명중·혹독·관통 1·궤멸 2 시냅틱 디스인테그레이터와 차폐 무시, [차원 매복] 은폐 엄호로 사선을 봉쇄합니다.', tips:'고지에 올린 뒤 [차원 매복] 플로이로 은폐 엄호(Guard)를 서면 상대는 보이지 않는 저격수의 2+ 혹독 사격에 묶이게 됩니다.' },
      hc_immortal: { roleLabel:'확고함(APL 3) · 중장갑 보병', summary:'3+ 방어, 10W, 점령 APL 3에 가우스(관통 1) 또는 테슬라(2" 궤멸 1)를 고르는 탄탄한 네크론 주력 보병입니다.', tips:'상대가 엘리트면 가우스 블래스터, 물량 팀이면 테슬라 카빈 + [살아있는 번개(폭발 2")] 플로이 조합이 매우 강력합니다.' },

      // 카놉텍 서클 (6종)
      ccir_geomancer: { roleLabel:'매트릭스 설계자 · 원격 제어 리더', summary:'노드 원격 미션/해치 제어, 아군 순간이동(분자 돌파), 무료 행동(카놉텍 통제), 2D6 지자기 교란을 지휘하는 핵심 크립텍입니다.', tips:'초반엔 후방 엄폐에서 [희생 노예]와 [위상 변환기]로 안전을 지키며 툼 크롤러를 순간이동·통제시키고, 중후반에 트레머글레이브로 마무리하세요.' },
      ccir_crawler_isolator: { roleLabel:'18W · 차원 추방(2D6 즉사) 주포', summary:'18W 3+ 중장갑과 5A 5/6·차원 추방*(2D6 즉사 · 메딕!/소생 차단)으로 상대 에이스를 지워버리는 팀 유일의 결전 병기입니다.', tips:'매트릭스 안에서 [정확 1]과 [초역학 증폭(집요)]을 받아 쏘면 치명타와 차원 추방으로 적 14~18W 엘리트도 한 턴에 증발시킬 수 있습니다.' },
      ccir_crawler_reaper: { roleLabel:'18W · 관통 1·중상 중화기 탱커', summary:'집중(5A 관통 1·중상)과 소사(격류 1")를 전환하며 점령 APL 3으로 거점을 짓누르는 중장갑 화력 거점입니다.', tips:'지오맨서의 [분자 돌파]로 벽을 넘어 중앙 거점에 던져두면 18W 3+ 맷집과 리애니메이터 구출로 완벽한 벽을 세울 수 있습니다.' },
      ccir_accelerator: { roleLabel:'매트릭스 APL+1 / 적 APL-1 지원기', summary:'3" 또는 매트릭스 전역으로 아군 카놉텍 APL +1 [과충전]과 적 APL -1 [두개골 과부하]를 뿌리는 핵심 조율기입니다.', tips:'매트릭스 안에만 서 있으면 거리에 상관없이 매트릭스 안 아군 툼 크롤러를 과충전하거나 침입한 적의 APL을 깎을 수 있습니다.' },
      ccir_reanimator: { roleLabel:'6"/매트릭스 구출 & 3D3 수리 드론', summary:'TP당 1회 아군을 1W로 살려내는 [소생 구출]과 3D3 대량 회복 [나노스캐럽 빔]으로 18W 툼 크롤러를 불사로 만듭니다.', tips:'리애니메이터와 툼 크롤러 둘 다 매트릭스 안에 두면 6" 거리 제한을 무시하고 원격 구출·3D3 수리가 가능합니다.' },
      ccir_warrior: { roleLabel:'소모성 7" 기동 · 매 TP 재생 보병', summary:'상대 킬 옵에서 제외되며 3기 미만이면 매 TP 드롭존에 새로 보충되는 초고효율 정찰·희생·교란 보병입니다.', tips:'죽어도 상대에게 킬 옵 점수를 주지 않으므로 과감하게 전진해 목표물을 견제하고 [희생 노예] 방패나 [공격적 방어]로 교환하세요.' }
    },

    // =========================================================================
    // 4개 팩션 플로이 (전략 4 · 총력전 4) & 전용 장비 4종 (FACTION_PLOYS)
    // =========================================================================
    ploys: {
      brood_brothers: {
        strategy: [
          { id:'bb_s1', name:'침투 만연', eng:'Pervasive', cp:1,
            desc:'비용: 1 CP · 조건: 이번 TP 아군 각 운용 중 1회 상향 등반(climb up) 시 · 효과: 첫 수직 거리 2"를 무료로 무시합니다 (26.11 에라타).' },
          { id:'bb_s2', name:'봉기', eng:'Uprising', cp:1,
            desc:'비용: 1 CP · 조건: 운용 시작 시 은폐→교전 전환한 아군(적 장악 범위 시작 제외)의 첫 사격/근접 · 효과: 대상을 지정하는 즉시 교차 사격 토큰 1개 부여 (교전 자동 반영).' },
          { id:'bb_s3', name:'매복 엄폐', eng:'Embedded', cp:1,
            desc:'비용: 1 CP · 조건: 고밀도 엄폐 지형으로 엄폐 방호를 보전할 수 있는 아군 피격 시 · 효과: 추가 엄폐 방호 1개 자동 보전 (교전 자동 반영).' },
          { id:'bb_s4', name:'교단 헌신', eng:'Cult Devotion', cp:1,
            desc:'비용: 1 CP · 조건: 패트리아크 제외 아군이 미해결 성공이 남은 채 근접 무력화될 때 · 효과: D6 명중 판정 성공 시 제거 전 일반 성공 1개(치명이면 치명)로 최후의 타격.' }
        ],
        firefight: [
          { id:'bb_f1', name:'무자비한 협공', eng:'Ruthless Coordination', cp:1, timing:'유효 대상 선택 시',
            desc:'비용: 1 CP · 조건: 아군 사격 시 · 효과: 공격자와 대상 모두 시야 내인 다른 아군(장악 범위 밖) 위치 기준으로 엄폐·차폐 개입 여부를 판정합니다 (고지 보너스 불가).' },
          { id:'bb_f2', name:'맹목적 충성', eng:'Unquestioning Loyalty', cp:1, timing:'아군 리더가 사격/근접 표적 지정 시',
            desc:'비용: 1 CP (베테랑이면 0 CP) · 조건: 폭발/격류 제외 · 효과: 시야 내 3" 아군 브루드가드가 리더 대신 표적이 됩니다 (사격 엄폐·차폐는 원래 리더 기준 · 26.11).' },
          { id:'bb_f3', name:'우상 숭배', eng:'Idolisation', cp:1, timing:'리더/아이콘워드 6" 내 아군 공격 굴림 단계',
            desc:'비용: 1 CP · 조건: 리더 제외 아군이 리더 또는 아이콘워드 6" 내에서 공격/반격 시 · 효과: 실패 1개를 일반 성공으로, 또는 일반 성공 1개를 결정적 성공으로 보전 (교전 즉발 반영).' },
          { id:'bb_f4', name:'교활한 잠행', eng:'Insidious', cp:1, timing:'TP 2+ 어느 요원의 운용 종료 후',
            desc:'비용: 1 CP · 조건: TP 1 제외 · 효과: 이동 시작과 종료 모두 적의 유효 대상이 아닌 아군 1명이 즉시 무료 질주(Dash)를 수행합니다.' }
        ],
        equipment: [
          { id:'bb_e1', name:'교단 부적', eng:'Cult Talisman', icon:'', max:1, usageScope:'per_tp', handler:'combat', source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'TP당 1회: 패트리아크 제외 아군이 사격 피격 시 방어 주사위 굴림 단계에서 일반 방호 1개를 결정적 방호로 승격합니다 (교전 버튼 연동).' },
          { id:'bb_e2', name:'위장 잠입', eng:'Covert Guises', icon:'', max:1, usageScope:'per_battle', handler:'manual', manualConfirm:true, source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'장비 공개 시 D3 굴림 · TP 1 전략 갬빗: 드롭존 완전 내부 아군 브루드가드 D3명이 드롭존 3" 내 완전 위치로 무료 재배치합니다.' },
          { id:'bb_e3', name:'교단 단검', eng:'Cult Knives', icon:'', max:0, usageScope:'passive', handler:'weapon', source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'상시: 모든 아군 브루드가드에게 근접 무기 [교단 단검 (3A 4+ 3/4 · -)]이 자동 추가됩니다 (전투 해결기 자동 추가).' },
          { id:'bb_e4', name:'감시초소', eng:'Lookout', icon:'', max:0, usageScope:'passive', handler:'gambit', source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'매 TP 전략 갬빗: 아군 시야 내 적 요원 1명을 선택해 교차 사격 토큰 1개를 부여합니다.' }
        ]
      },

      raveners: {
        strategy: [
          { id:'rav_s1', name:'지하의 죽음', eng:'Death from Below', cp:1,
            desc:'비용: 1 CP · 조건: 이번 TP 아군 근접전(Fight) 시 · 효과: 해당 운용/대응에 땅굴 잠복 수행 시 균형(Balanced), 땅굴망 위라면 집요(Ceaseless) 부여 (교전 자동 반영).' },
          { id:'rav_s2', name:'채찍같은 출현', eng:'Whipcord Emergence', cp:1,
            desc:'비용: 1 CP · 조건: 이번 TP 아군 사격 피격 시 · 효과: 이번 TP 땅굴 잠복 수행 시 방어 1개 재굴림, 땅굴망 위라면 동일 눈 방어 주사위 일괄 재굴림 (26.10 · 교전 자동 반영).' },
          { id:'rav_s3', name:'시야 밖 잠행', eng:'Writhe Out of Sight', cp:1,
            desc:'비용: 1 CP · 조건: 전략 단계 발동 즉시 · 효과: 전장 아군 1기 즉시 무료 땅굴 잠복 (땅굴망 2" 내라면 먼저 무료 후퇴 또는 재배치 가능).' },
          { id:'rav_s4', name:'땅굴 매복자', eng:'Tunnel Lurkers', cp:1,
            desc:'비용: 1 CP · 조건: 이번 TP 땅굴망 위 아군 · 효과: 2" 내 활성 적이 없는 한 저밀도 엄폐 상태로 취급됩니다 (저밀도 색적·고지 적용 · 교전 자동 반영).' }
        ],
        firefight: [
          { id:'rav_f1', name:'유연한 회피', eng:'Slithering Evasion', cp:1, timing:'아군 운용/대응 중 행동 전후',
            desc:'비용: 1 CP · 조건: 아군 운용/대응 중 · 효과: 이번 운용/대응 끝까지 후퇴 비용 -1AP 및 적 장악 범위 내에서도 돌격 선언(이탈) 가능.' },
          { id:'rav_f2', name:'지하의 공포', eng:'Subterranean Horror', cp:1, timing:'적이 땅굴망 위 아군에게 근접전 선언 시',
            desc:'비용: 1 CP · 조건: 땅굴망 위 아군이 근접 공격받을 때 · 효과: 방어자인 아군이 먼저 첫 공격 주사위를 해결합니다 (교전 즉발 반영).' },
          { id:'rav_f3', name:'땅굴 기습', eng:'Burrowing Strike', cp:1, timing:'아군 땅굴 잠복 수행 시 (전략 단계/독성 돌진 제외)',
            desc:'비용: 1 CP · 조건: 땅굴 잠복 제거 전 또는 땅굴망 출현 직후 · 효과: 장악 범위 내 모든 적에게 각각 D3+1 피해를 입힙니다.' },
          { id:'rav_f4', name:'죽음의 광란', eng:'Death Frenzy', cp:1, timing:'아군 무력화 시 제거 전',
            desc:'비용: 1 CP · 조건: 아군 무력화 시 · 효과: 제거 전 장악 범위 내 모든 적에게 D3 피해 (배낭 팽창 상태인 베놈스피터는 2D3 피해).' }
        ],
        equipment: [
          { id:'rav_e1', name:'색포자 위장', eng:'Chromatospore Camouflage', icon:'', max:0, usageScope:'passive', handler:'combat', source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'상시: 아군이 사격 피격 시 엄폐 방호를 보전할 수 있다면 추가 엄폐 방호 1개를 자동 보전합니다 (고지 강화 엄폐와 비중복 · 교전 자동 반영).' },
          { id:'rav_e2', name:'산성 혈액', eng:'Acid Blood', icon:'', max:0, usageScope:'passive', handler:'combat', source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'상시: 근접전·반격 중 공격 주사위가 아군에게 피해를 입힐 때마다 D6을 굴려 5+이면 적에게 1 피해를 반사합니다 (피격 특성 연동).' },
          { id:'rav_e3', name:'변태 육신', eng:'Metamorphic Flesh', icon:'', max:0, usageScope:'passive', handler:'manual', manualConfirm:true, source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'상시: 아군 래브너가 운용(Activation)을 시작할 때마다 최대 D3 체력을 회복합니다.' },
          { id:'rav_e4', name:'초감각', eng:'Heightened Senses', icon:'', max:1, usageScope:'per_battle', handler:'manual', manualConfirm:true, source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'전투당 1회: 선공 굴림 직후 지하에 아군이 있고 땅굴망 5" 내에 적이 있으면 내 선공 주사위를 재굴림합니다.' }
        ]
      },

      hierotek_circle: {
        strategy: [
          { id:'hc_s1', name:'가차없는 맹공', eng:'Relentless Onslaught', cp:1,
            desc:'비용: 1 CP · 조건: 이번 TP 아군이 8" 이내 적을 사격할 때(증폭 중계 기준 제외) · 효과: 원거리 무기에 균형(Balanced) 부여 (교전 자동 반영).' },
          { id:'hc_s2', name:'불멸의 기계신체', eng:'Undying Androids', cp:1,
            desc:'비용: 1 CP · 조건: 이번 TP 엄폐 방호를 보전할 수 없는 아군이 사격 피격 시 · 효과: 주사위를 굴리지 않고 방어 주사위 1개를 일반 성공으로 자동 보전 (교전 자동 반영).' },
          { id:'hc_s3', name:'체계적 말살', eng:'Methodical Elimination', cp:1,
            desc:'비용: 1 CP · 조건: 이번 TP 아군 근접전/반격 · 효과: 근접 무기 정확 1 부여; 이동력 이하 이동 후 근접전 또는 반격 시 정확 2 부여 (교전 자동 반영).' },
          { id:'hc_s4', name:'하수인 통제', eng:'Command Underlings', cp:1,
            desc:'비용: 1 CP · 조건: 전략 단계 발동 즉시 · 효과: [SUPPORT] 크립텍 시야·6" 내 모든 다른 아군 무료 질주, 또는 어프렌텍 시야·3" 내 다른 아군(크립텍 제외) 무료 질주.' }
        ],
        firefight: [
          { id:'hc_f1', name:'대뇌 통제', eng:'Cortical Control', cp:1, timing:'크립텍/어프렌텍 SUPPORT 고유 행동 시',
            desc:'비용: 1 CP · 조건: 크립텍/어프렌텍이 SUPPORT 고유 행동 수행 시 · 효과: 거리 제한을 완전히 무시하고 시야만 확보되면 대상을 지정할 수 있습니다.' },
          { id:'hc_f2', name:'소생된 기능', eng:'Reanimated Function', cp:1, timing:'목표물 점령 판정 시',
            desc:'비용: 1 CP · 조건: 소생 마커 1개 지정 · 효과: 다음 TP까지 해당 소생 마커를 APL 1 아군 요원으로 취급해 목표물을 점령/경합합니다 (순교자 전술 임무 제외).' },
          { id:'hc_f3', name:'살아있는 번개', eng:'Living Lightning', cp:1, timing:'이모탈이 테슬라 카빈 사격 시',
            desc:'비용: 1 CP · 조건: 테슬라 카빈 사격 시 · 효과: 해당 사격 동안 2" 궤멸 1의 2" 광역을 제거하는 대신 궤멸 1 + 폭발 2"를 부여합니다 (교전 반영).' },
          { id:'hc_f4', name:'차원 매복', eng:'Dimensional Ambush', cp:1, timing:'은폐 상태 데스마크 운용 중',
            desc:'비용: 1 CP · 조건: 은폐 명령 데스마크 · 효과: 모든 킬존에서 은폐 상태로 엄호(Guard) 행동을 수행할 수 있습니다 (엄호 사격/근접 인터럽트 시 교전으로 전환).' }
        ],
        equipment: [
          { id:'hc_e1', name:'증폭 도관', eng:'Magnification Conduits', icon:'', max:1, usageScope:'per_tp', handler:'combat', source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'TP당 1회: 크립텍/어프렌텍 사격 시 플라즈마사이트 제외 시야 내 교전 명령(장악 범위 밖) 아군 1명을 증폭* 중계점으로 지정합니다 (교전 버튼 연동).' },
          { id:'hc_e2', name:'위상 변환기', eng:'Phase Shifter', icon:'', max:1, usageScope:'per_tp', handler:'combat', source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'TP당 1회: 아군 크립텍이 사격 피격 시 방어 굴림 시작 단계에 상대 관통 수치를 1 완화합니다 (관통 1 무시 · 교전 버튼 연동).' },
          { id:'hc_e3', name:'테서랙트 큐브', eng:'Tesseract Cube', icon:'', max:2, usageScope:'per_battle', handler:'gambit', source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'매 TP 준비 단계 CP 획득 시(크립텍 생존·장악 범위 밖·당턴 소생 아님): D6 굴려 4+이면 +1 CP(전투 최대 2회), 1이면 전투 끝까지 파손.' },
          { id:'hc_e4', name:'테슬라 직조망', eng:'Tesla Weave', icon:'', max:1, usageScope:'per_tp', handler:'manual', manualConfirm:true, source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'TP당 1회: 적 요원이 아군 장악 범위 내에서 돌격(Charge)을 마칠 때 해당 적에게 즉시 D3+1 피해를 입힙니다.' }
        ]
      },

      canoptek_circle: {
        strategy: [
          { id:'ccir_s1', name:'초차원 방호막', eng:'Hypershielding', cp:1,
            desc:'비용: 1 CP · 조건: 아군 사격 피격 시 매트릭스 내부이거나 사격선에 매트릭스가 개입할 때 · 효과: 방어 주사위 중 선택한 눈 값 1종의 주사위를 모두 재굴림합니다 (교전 자동 반영).' },
          { id:'ccir_s2', name:'초역학 증폭', eng:'Transdynamic Amplification', cp:1,
            desc:'비용: 1 CP · 조건: 아군 사격 시 사격선에 매트릭스가 개입하거나 대상이 매트릭스 내부일 때 · 효과: 원거리 무기에 집요(Ceaseless) 부여 (교전 자동 반영).' },
          { id:'ccir_s3', name:'크립토중력 반발', eng:'Cryptogravitic Repulsion', cp:1,
            desc:'비용: 1 CP · 조건: 적 이동 행동당 1회 · 효과: 적이 매트릭스 내부로 처음 진입할 때 이동 거리를 추가로 +1" 소모한 것으로 취급합니다.' },
          { id:'ccir_s4', name:'영혼 흡수', eng:'Souldrain', cp:1,
            desc:'비용: 1 CP · 조건: 적이 매트릭스 내부이거나 매트릭스 내부 아군과 근접전/반격 시 · 효과: 해당 운용/대응 끝까지 적 근접 무기의 일반·결정적 피해량 각각 -1 (최소 2 · 교전 반영).' }
        ],
        firefight: [
          { id:'ccir_f1', name:'실드 플레어', eng:'Shield Flare', cp:1, timing:'매트릭스 내부/개입 아군이 일반 피해 피격 시',
            desc:'비용: 1 CP · 조건: 매트릭스 내부 또는 사격선 개입 시 · 효과: 일반 피해를 입히는 공격 주사위 1개의 피해를 완전히 무시합니다 (교전 피격 특성 연동).' },
          { id:'ccir_f2', name:'오벨리스크 노드 기동', eng:'Animate Obelisk Nodes', cp:1, timing:'내 운용 또는 대응 차례 시',
            desc:'비용: 1 CP (각성 노드 0 CP) · 조건: 아군 운용/대응 대신 발동 · 효과: 오벨리스크 노드 마커들을 합계 최대 6" 수평 이동합니다 (각 마커 올림 계산 · 0" 이동 패스 가능 · 26.10).' },
          { id:'ccir_f3', name:'노드 응답', eng:'Nodal Response', cp:1, timing:'아군 운용 중 행동 전후',
            desc:'비용: 1 CP · 조건: 아군 운용 중 · 효과: 이번 TP에 사용한 전략 플로이 1개를 교체하거나, 지금 즉시 새 전략 플로이를 발동합니다 (추가 CP 비용 정상 지불).' },
          { id:'ccir_f4', name:'희생 노예', eng:'Sacrificial Thrall', cp:1, timing:'지오맨서가 사격/근접 표적 지정 시',
            desc:'비용: 1 CP · 조건: 폭발/격류 제외 · 효과: 시야 내 3" 카놉텍 아군 1기가 지오맨서 대신 표적이 됩니다 (사격 엄폐·차폐는 원래 지오맨서 기준 · 26.10).' }
        ],
        equipment: [
          { id:'ccir_e1', name:'매트릭스 조작기', eng:'Matrix Manipulator', icon:'', max:1, usageScope:'per_battle', handler:'manual', manualConfirm:true, source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'전투당 1회: 아군 운용/대응 중 발동 시 해당 운용/대응 끝까지 지오맨서를 4번째 오벨리스크 노드 마커로 취급해 매트릭스를 확장합니다 (50mm 베이스 기준).' },
          { id:'ccir_e2', name:'각성된 오벨리스크 노드', eng:'Awakened Obelisk Nodes', icon:'', max:3, usageScope:'per_battle', handler:'manual', manualConfirm:true, source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'장비 공개 시 D3 굴림: 결과 횟수만큼 총력전 플로이 [오벨리스크 노드 기동]을 0 CP로 발동할 수 있습니다.' },
          { id:'ccir_e3', name:'나노스캐럽 관', eng:'Nanoscarab Caskets', icon:'', max:0, usageScope:'passive', handler:'manual', manualConfirm:true, source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'상시: 아군 카놉텍 서클 요원이 운용(Activation)을 시작할 때마다 최대 D3 체력을 회복합니다.' },
          { id:'ccir_e4', name:'위상 변환기', eng:'Phase Shifter', icon:'', max:1, usageScope:'per_tp', handler:'combat', source:'KT24 Official PDF', verifiedAt:'2026-12-18',
            desc:'TP당 1회: 지오맨서가 사격 피격 시 방어 굴림 시작 단계에 상대 관통 수치를 1 완화합니다 (관통 1 무시 · 교전 버튼 연동).' }
        ]
      }
    },

    // =========================================================================
    // 공식 팩션 토큰 SVG & 가이드 (KT_FACTION_TOKENS / FACTION_TOKEN_GUIDES)
    // =========================================================================
    tokens: {
      bb_crossfire: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#2e1065"/>
        <circle cx="16" cy="16" r="13.7" fill="#7c3aed" stroke="#ddd6fe" stroke-width="1.1"/>
        <circle cx="16" cy="16" r="7.5" fill="none" stroke="#ffffff" stroke-width="1.8"/>
        <path d="M16 5.5V11M16 21V26.5M5.5 16H11M21 16H26.5" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="2.2" fill="#ffffff"/>
      </svg>`,
      bb_talisman: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#2e1065"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#5b21b6" stroke="#e9d5ff" stroke-width="1.1"/>
        <path d="M16 7.5L22 16L16 24.5L10 16Z" fill="none" stroke="#ffffff" stroke-width="1.9"/>
        <circle cx="16" cy="16" r="2.4" fill="#fde047"/>
      </svg>`,
      rav_tunnel: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#4a044e"/>
        <circle cx="16" cy="16" r="13.7" fill="#a21caf" stroke="#f5d0fe" stroke-width="1.1"/>
        <ellipse cx="16" cy="18" rx="9" ry="5.5" fill="#4a044e" stroke="#ffffff" stroke-width="1.8"/>
        <path d="M10 15L13 10L16 14L19 10L22 15" fill="none" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      rav_poison: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#3b0764"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#86198f" stroke="#f0abfc" stroke-width="1.1"/>
        <path d="M16 7.5C19.5 13 21.5 15.8 21.5 18.8C21.5 21.8 19 24.2 16 24.2C13 24.2 10.5 21.8 10.5 18.8C10.5 15.8 12.5 13 16 7.5Z" fill="#a3e635" stroke="#ffffff" stroke-width="1.4"/>
      </svg>`,
      hc_reanimation: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#022c22"/>
        <circle cx="16" cy="16" r="13.7" fill="#059669" stroke="#a7f3d0" stroke-width="1.1"/>
        <polygon points="16,6.8 21,11.8 16,16.8 11,11.8" fill="none" stroke="#ffffff" stroke-width="1.8"/>
        <path d="M16 16.8V25.2M11 20.5H21" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      hc_chronometron: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#022c22"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#0f766e" stroke="#99f6e4" stroke-width="1.1"/>
        <path d="M10.5 8.5H21.5L16 16L21.5 23.5H10.5L16 16Z" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linejoin="round"/>
      </svg>`,
      ccir_node: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#022c22"/>
        <circle cx="16" cy="16" r="13.7" fill="#047857" stroke="#6ee7b7" stroke-width="1.1"/>
        <polygon points="16,6.5 22.5,16 16,25.5 9.5,16" fill="#34d399" stroke="#ffffff" stroke-width="1.6"/>
        <path d="M16 10.5V21.5" stroke="#022c22" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
      ccir_breach: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#064e3b"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#0d9488" stroke="#a7f3d0" stroke-width="1.1"/>
        <circle cx="16" cy="16" r="6.8" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-dasharray="3.5 2.5"/>
        <polygon points="16,11.5 20.5,16 16,20.5 11.5,16" fill="#fde047"/>
      </svg>`
    },

    tokenGuides: {
      brood_brothers: [
        { key:'bb_crossfire', name:'교차 사격 토큰', desc:'공격 후 적에 부여 · 소모당 1개 재굴림' },
        { key:'bb_talisman', name:'교단 부적 · 폭약 마커', desc:'일반→치명 방호 승격 / 새퍼 2D6 지뢰' }
      ],
      raveners: [
        { key:'rav_tunnel', name:'땅굴 마커 (0~4)', desc:'매 TP 5" 연장 · 땅굴망 출현/잠복 거점' },
        { key:'rav_poison', name:'래브너 독성 토큰', desc:'치명 피해 시 부여 · 적 운용마다 D3 피해' }
      ],
      hierotek_circle: [
        { key:'hc_reanimation', name:'소생 마커', desc:'최초 무력화 위치 배치 · 3+ 또는 리애니메이터 부활' },
        { key:'hc_chronometron', name:'크립텍 아케인 토큰', desc:'크로노메트론 · 나노마인 · 무기 증강 · 절망 마커' }
      ],
      canoptek_circle: [
        { key:'ccir_node', name:'오벨리스크 노드 마커 (×3)', desc:'6" 직선 연결 매트릭스 · 정확 1 & APL+1' },
        { key:'ccir_breach', name:'분자 돌파 · 소생 토큰', desc:'벽 통과 순간이동 / 리애니메이터 구출 표시' }
      ]
    },

    // =========================================================================
    // 교전 계산 자동화 훅 (EXTRA_FACTION_COMBAT)
    // =========================================================================
    combat: {
      brood_brothers: ({ side, atkTeam, defTeam, attacker, target, atkStrat, defStrat, atkFf, isMelee, isRanged }) => {
        if (side === 'atk') {
          const st = extGetStore(atkTeam);
          if (st.bbMagusMode === '부상 무시') {
            combat.ignoreAtkInjured = true;
            combat.ployNotes.push('[영적 지도자] 마구스 버프: 부상(Injured) 능력치 페널티 무시');
          }
          if (atkStrat.includes('bb_s2')) {
            const on = !!combat.ployConds.bb_s2_uprising;
            combat.ployCondChips.push({ key:'bb_s2_uprising', label:'봉기: 은폐→교전 첫 공격 (즉시 교차사격 토큰)', active:on });
            if (on) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 봉기(Uprising): 표적 지정 즉시 교차 사격 토큰 부여 → 재굴림 활용 가능');
            }
          }
          const hasAgitator = (atkTeam.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('선동가'));
          if (hasAgitator) {
            const agi6 = !!combat.ployConds.bb_agitator_6in;
            combat.ployCondChips.push({ key:'bb_agitator_6in', label:'선동가 사이렌 캐스터: 6" 내 적 (균형)', active:agi6 });
            if (agi6) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[요원 특성] 선동가 사이렌 캐스터: 6" 내 적 공격 시 주사위 1개 재굴림(균형)');
            }
          }
          const cfUse = !!combat.ployConds.bb_crossfire_use;
          combat.ployCondChips.push({ key:'bb_crossfire_use', label:`교차 사격 토큰 소모 (보유 ${st.bbCrossfire||0} · 재굴림)`, active:cfUse });
          if (cfUse) {
            combat.extraBalanced = true;
            combat.ployNotes.push('[교차 사격] 대상의 교차 사격 토큰 소모: 제거당 공격 주사위 1개 재굴림');
          }
          if (atkFf.includes('bb_f3')) {
            combat.ployNotes.push('[화력] 우상 숭배(Idolisation): 리더/아이콘워드 6" 내 실패→일반 또는 일반→치명 승격');
          }
        }
        if (side === 'def') {
          const st = extGetStore(defTeam);
          if (target && target.name.includes('패트리아크') && isRanged) {
            combat.ployPierceReduction = (combat.ployPierceReduction || 0) + 9;
            combat.ployNotes.push('[요원 특성] 패트리아크 알파 포식자: 사격 피격 시 상대 관통(Piercing) 완전 무시');
          }
          if (isRanged && defStrat.includes('bb_s3') && combat.cover) {
            const hv = combat.coverType === 'heavy' || !!combat.ployConds.bb_s3_heavy;
            if (combat.coverType !== 'heavy') {
              combat.ployCondChips.push({ key:'bb_s3_heavy', label:'매복 엄폐: 고밀도 엄폐 방호 (+1)', active:hv });
            }
            if (hv) {
              combat.ployCoverSaves += 1;
              combat.ployNotes.push('[전략] 매복 엄폐(Embedded): 고밀도 엄폐 방호 시 추가 엄폐 방호 +1 자동 보전');
            }
          }
          if (isRanged && target && !target.name.includes('패트리아크')) {
            if (combat.bbCultTalismanUsed) {
              combat.promoteDefSaveToCrit += 1;
              combat.ployNotes.push('[장비] 교단 부적 적용됨: 일반 방호 1개 → 결정적 방호 승격');
            } else if (hasTeamEquip(defTeam, 'bb_e1')) {
              combat.ployActionBtns.push({ label:'교단 부적 사용 (일반→치명 방호 · TP1회)', fn:"extUseEquipFlagInCombat('bbCultTalismanUsed','bb_e1','def','교단 부적(치명 방호 승격)')" });
            }
          }
          if (isMelee && st.bbMagusMode === '부상 무시') {
            combat.ployNotes.push('[영적 지도자] 마구스 버프: 근접 반격 시 부상 페널티 무시');
          }
        }
      },

      raveners: ({ side, atkTeam, defTeam, attacker, target, prof, atkStrat, defStrat, defFf, isMelee, isRanged, targetDamaged }) => {
        if (side === 'atk') {
          if (isMelee && atkStrat.includes('rav_s1')) {
            const onTun = !!combat.ployConds.rav_s1_tunnel;
            const didBur = !onTun && !!combat.ployConds.rav_s1_burrow;
            combat.ployCondChips.push({ key:'rav_s1_tunnel', label:'지하의 죽음: 땅굴망 위 (집요)', active:onTun });
            combat.ployCondChips.push({ key:'rav_s1_burrow', label:'지하의 죽음: 당턴 잠복 수행 (균형)', active:didBur });
            if (onTun) {
              combat.extraCeaseless = true;
              combat.ployNotes.push('[전략] 지하의 죽음(Death from Below): 땅굴망 위 근접전 집요(Ceaseless)');
            } else if (didBur) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 지하의 죽음(Death from Below): 잠복 수행 후 근접전 균형(Balanced)');
            }
          }
          if (attacker && attacker.name.includes('워리어')) {
            const inst = targetDamaged || !!combat.ployConds.rav_warrior_fb;
            if (!targetDamaged) combat.ployCondChips.push({ key:'rav_warrior_fb', label:'본능적 행동: 당턴 후퇴 적 (살상 5+)', active:inst });
            if (inst) {
              combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
              combat.ployNotes.push('[요원 특성] 래브너 워리어 본능적 행동: 피해 입은/후퇴 적 공격 시 살상 5+');
            }
          }
          if (isRanged && attacker && attacker.name.includes('베놈스피터') && prof && /베놈 볼트/.test(String(prof.name || ''))) {
            const sac = !!combat.ployConds.rav_distend_sac;
            combat.ployCondChips.push({ key:'rav_distend_sac', label:'배낭 팽창 활성 (ATK +1 · 살상 5+ · 사거리 무제한)', active:sac });
            if (sac) {
              combat.atkDiceMod += 1;
              combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
              combat.ployNotes.push('[고유 행동] 배낭 팽창: 베놈 볼트 ATK +1(5A) · 살상 5+ · 사거리 제한 해제');
            }
          }
        }
        if (side === 'def') {
          if (target && target.name.includes('레커')) {
            combat.defDmg4Minus1 = true;
            combat.ployNotes.push('[요원 특성] 래브너 레커 강화 외골격: 일반·결정적 피해 4 이상 -1 경감');
          }
          if (isRanged && defStrat.includes('rav_s4')) {
            const onTunCov = !!combat.ployConds.rav_s4_tunnel;
            combat.ployCondChips.push({ key:'rav_s4_tunnel', label:'땅굴 매복자: 땅굴망 위 2" 밖 (저밀도 엄폐)', active:onTunCov });
            if (onTunCov) {
              combat.ployCoverSaves += 1;
              combat.ployNotes.push('[전략] 땅굴 매복자(Tunnel Lurkers): 땅굴망 위 2" 밖 저밀도 엄폐 취급 (+1 엄폐 방호)');
            }
          }
          if (isRanged && defStrat.includes('rav_s2')) {
            const wOn = !!combat.ployConds.rav_s2_whip;
            combat.ployCondChips.push({ key:'rav_s2_whip', label:'채찍같은 출현: 잠복/땅굴망 (방어 재굴림)', active:wOn });
            if (wOn) {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
              combat.ployNotes.push('[전략] 채찍같은 출현(Whipcord Emergence · 26.10): 당턴 잠복 시 1개 / 땅굴망 위라면 동일 눈 방어 주사위 일괄 재굴림');
            }
          }
          if (isRanged && combat.cover && hasTeamEquip(defTeam, 'rav_e1')) {
            combat.ployCoverSaves += 1;
            combat.ployNotes.push('[장비] 색포자 위장(Chromatospore): 엄폐 방호 가능 시 추가 엄폐 방호 +1 (고지 강화 엄폐와 비중복)');
          }
          if (isMelee && defFf.includes('rav_f2')) {
            combat.meleeFirstTurn = 'def';
            combat.ployNotes.push('[화력] 지하의 공포(Subterranean Horror): 땅굴망 위 방어자가 먼저 주사위 해결');
          }
          const hasPrime = (defTeam.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('프라임'));
          if (hasPrime) {
            const in3 = isMelee ? !!(target && target.name.includes('프라임')) : !!combat.ployConds.rav_prime_3in;
            if (!in3) combat.ployCondChips.push({ key:'rav_prime_3in', label:'프라임 신경포식 볏 3" 내 (적 재굴림 차단)', active:!!combat.ployConds.rav_prime_3in });
            if (in3 || !!combat.ployConds.rav_prime_3in) {
              combat.blockRerollOnes = true;
              combat.ployNotes.push('[요원 특성] 래브너 프라임 신경포식 볏: 3" 이내 적 공격·방어 주사위 재굴림 전면 차단');
            }
          }
        }
      },

      hierotek_circle: ({ side, atkTeam, defTeam, attacker, target, prof, atkStrat, defStrat, atkFf, isMelee, isRanged }) => {
        if (side === 'atk') {
          const st = extGetStore(atkTeam);
          if (isRanged && atkStrat.includes('hc_s1')) {
            const in8 = combat.closeRange || !!combat.ployConds.hc_s1_8in;
            if (!combat.closeRange) combat.ployCondChips.push({ key:'hc_s1_8in', label:'가차없는 맹공: 8" 이내 사격 (균형)', active:in8 });
            if (in8) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 가차없는 맹공(Relentless Onslaught): 8" 이내 사격 시 균형(Balanced)');
            }
          }
          if (isMelee && atkStrat.includes('hc_s3')) {
            const acc2 = !!combat.ployConds.hc_s3_acc2;
            combat.ployCondChips.push({ key:'hc_s3_acc2', label:'체계적 말살: 이동력 이하 이동 (정확 2)', active:acc2 });
            combat.extraAccurate += acc2 ? 2 : 1;
            combat.ployNotes.push(`[전략] 체계적 말살(Methodical Elimination): 근접 무기 정확 ${acc2 ? 2 : 1} 자동 적용`);
          }
          if (isRanged && attacker && /크로노맨서|사이코맨서|테크노맨서|어프렌텍/.test(attacker.name)) {
            const magOn = !!combat.ployConds.hc_magnify_on || !!combat.hcMagConduitUsed;
            combat.ployCondChips.push({ key:'hc_magnify_on', label:'증폭* 중계 사격 (집요)', active:magOn });
            if (magOn) {
              combat.extraCeaseless = true;
              combat.ployNotes.push('[팩션 규칙] 증폭*(Magnify): 아군 중계 사격 → 집요(Ceaseless) 자동 적용');
            }
            if (!combat.hcMagConduitUsed && hasTeamEquip(atkTeam, 'hc_e1')) {
              combat.ployActionBtns.push({ label:'증폭 도관 발동 (비-플라즈마사이트 중계 · TP1회)', fn:"extUseEquipFlagInCombat('hcMagConduitUsed','hc_e1','atk','증폭 도관 중계(집요)')" });
            }
          }
          if (isRanged && attacker && attacker.name.includes('데스마크')) {
            const dmOn = !!combat.ployConds.hc_deathmarked;
            combat.ployCondChips.push({ key:'hc_deathmarked', label:'죽음의 표식 대상 (색적/Seek)', active:dmOn });
            if (dmOn) {
              combat.extraSeek = true;
              combat.ployNotes.push('[요원 특성] 데스마크 죽음의 표식: 표식 대상 사격 시 색적(Seek) 적용');
            }
            const mdv = !!combat.ployConds.hc_mdv;
            combat.ployCondChips.push({ key:'hc_mdv', label:'다차원 시야 활성 (차폐 무시)', active:mdv });
            if (mdv) {
              combat.ignoreObscured = true;
              combat.ployNotes.push('[고유 행동] 다차원 시야: 대상 차폐(Obscured) 완전 무시');
            }
          }
          if (isRanged && atkFf.includes('hc_f3') && prof && /테슬라/.test(String(prof.name || ''))) {
            combat.ployNotes.push('[화력] 살아있는 번개(Living Lightning): 테슬라 카빈 → 궤멸 1 + 폭발 2" 적용');
          }
          const augs = Array.isArray(st.hcAugments) ? st.hcAugments : [];
          if (augs.length) {
            const augOn = !!combat.ployConds.hc_augment_on;
            combat.ployCondChips.push({ key:'hc_augment_on', label:`무기 증강 대상 (${augs.join('·')})`, active:augOn });
            if (augOn) {
              if (augs.includes('살상 5+')) combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
              if (augs.includes('파쇄')) combat.extraRending = true;
              if (augs.includes('포화')) combat.extraSaturate = true;
              if (augs.includes('중상')) combat.extraSevere = true;
              combat.ployNotes.push(`[테크노맨서] 무기 증강 적용: ${augs.join(', ')}`);
            }
          }
        }
        if (side === 'def') {
          if (isRanged && defStrat.includes('hc_s2') && !combat.cover) {
            combat.ployAutoDefSaves += 1;
            combat.ployNotes.push('[전략] 불멸의 기계신체(Undying Androids): 비엄폐 피격 시 일반 방어 성공 1개 자동 보전');
          }
          if (isMelee && defStrat.includes('hc_s3')) {
            combat.defExtraAccurate = (combat.defExtraAccurate || 0) + 2;
            combat.ployNotes.push('[전략] 체계적 말살(Methodical Elimination): 반격(Retaliate) 근접 무기 정확 2 자동 적용');
          }
          if (isRanged && target && /크로노맨서|사이코맨서|테크노맨서/.test(target.name)) {
            if (combat.hcPhaseShifterUsed) {
              combat.ployPierceReduction = (combat.ployPierceReduction || 0) + 1;
              combat.ployNotes.push('[장비] 위상 변환기 적용됨: 크립텍 피격 관통 -1 완화 (관통 1 무시)');
            } else if (hasTeamEquip(defTeam, 'hc_e2')) {
              combat.ployActionBtns.push({ label:'위상 변환기 사용 (크립텍 관통 -1 · TP1회)', fn:"extUseEquipFlagInCombat('hcPhaseShifterUsed','hc_e2','def','위상 변환기(관통 -1)')" });
            }
          }
          const hasPsycho = (defTeam.operatives || []).some(o => o.currentWounds > 0 && /사이코맨서|어프렌텍/.test(o.name));
          if (hasPsycho) {
            const ns = !!combat.ployConds.hc_nightmare_4in;
            combat.ployCondChips.push({ key:'hc_nightmare_4in', label:'악몽의 장막 4" 내 (재굴림·6미만 치명 차단)', active:ns });
            if (ns) {
              combat.blockRerollOnes = true;
              combat.tiltingBlockSub6Crits = true;
              combat.ployNotes.push('[사이코맨서] 악몽의 장막: 4" 이내 적 공격 재굴림 및 눈 6 미만 치명 보전 차단');
            }
          }
        }
      },

      canoptek_circle: ({ side, atkTeam, defTeam, target, atkStrat, defStrat, isMelee, isRanged }) => {
        if (side === 'atk') {
          const st = extGetStore(atkTeam);
          const inMat = !!st.ccirMatrixOn || !!combat.ployConds.ccir_in_matrix;
          combat.ployCondChips.push({ key:'ccir_in_matrix', label:'오벨리스크 매트릭스 내부 (정확 1)', active:inMat });
          if (inMat) {
            combat.extraAccurate += 1;
            combat.ployNotes.push('[매트릭스] 오벨리스크 노드 매트릭스 내부(26.10): 데이터카드 무기 정확 1 자동 적용');
          }
          if (isRanged && atkStrat.includes('ccir_s2')) {
            const amp = !!combat.ployConds.ccir_s2_amp;
            combat.ployCondChips.push({ key:'ccir_s2_amp', label:'초역학 증폭: 매트릭스 개입/대상 내부 (집요)', active:amp });
            if (amp) {
              combat.extraCeaseless = true;
              combat.ployNotes.push('[전략] 초역학 증폭(Transdynamic Amplification): 사격 무기 집요(Ceaseless)');
            }
          }
        }
        if (side === 'def') {
          const st = extGetStore(defTeam);
          if (isMelee && (!!st.ccirMatrixOn || !!combat.ployConds.ccir_def_matrix)) {
            combat.defExtraAccurate = (combat.defExtraAccurate || 0) + 1;
            combat.ployNotes.push('[매트릭스] 오벨리스크 노드 매트릭스 내부: 반격 근접 무기 정확 1 적용');
          }
          if (isRanged && defStrat.includes('ccir_s1')) {
            const hs = !!st.ccirMatrixOn || !!combat.ployConds.ccir_s1_hyper;
            combat.ployCondChips.push({ key:'ccir_s1_hyper', label:'초차원 방호막: 매트릭스 개입/내부 (방어 재굴림)', active:hs });
            if (hs) {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
              combat.ployNotes.push('[전략] 초차원 방호막(Hypershielding): 방어 주사위 중 선택한 눈 1종 전부 재굴림');
            }
          }
          if (isMelee && defStrat.includes('ccir_s4')) {
            const sd = !!st.ccirMatrixOn || !!combat.ployConds.ccir_s4_soul;
            combat.ployCondChips.push({ key:'ccir_s4_soul', label:'영혼 흡수: 매트릭스 내 근접 (적 근접 피해 -1, 최소 2)', active:sd });
            if (sd) {
              combat.ployNotes.push('[전략] 영혼 흡수(Souldrain): 적 근접 무기 일반·결정적 피해량 각각 -1 (최소 2)');
            }
          }
          if (isRanged && target && target.name.includes('지오맨서')) {
            if (combat.ccirPhaseShifterUsed) {
              combat.ployPierceReduction = (combat.ployPierceReduction || 0) + 1;
              combat.ployNotes.push('[장비] 위상 변환기 적용됨: 지오맨서 피격 관통 -1 완화 (관통 1 무시)');
            } else if (hasTeamEquip(defTeam, 'ccir_e4')) {
              combat.ployActionBtns.push({ label:'위상 변환기 사용 (지오맨서 관통 -1 · TP1회)', fn:"extUseEquipFlagInCombat('ccirPhaseShifterUsed','ccir_e4','def','위상 변환기(관통 -1)')" });
            }
          }
        }
      }
    },

    // =========================================================================
    // 총력전 플로이 즉발 효과 (EXTRA_FACTION_FIREFIGHT_INSTANT)
    // =========================================================================
    firefightInstant: {
      bb_f3: (teamKey) => {
        if (!combat || teamKey !== combat.atkTeam || !Array.isArray(combat.atkDice)) return;
        const miss = combat.atkDice.find(d => !d.auto && !d.discarded && !d.used && d.res === 'miss');
        const hit = !miss && combat.atkDice.find(d => !d.auto && !d.discarded && !d.used && d.res === 'hit');
        if (miss) {
          miss.res = 'hit'; miss.promotedRes = 'hit'; miss.rerolled = true;
          toast('우상 숭배 발동! 실패 주사위 1개 → 일반 성공 승격');
        } else if (hit) {
          hit.res = 'crit'; hit.promotedRes = 'crit'; hit.rerolled = true;
          toast('우상 숭배 발동! 일반 성공 1개 → 결정적 성공 승격');
        }
      },
      rav_f2: (teamKey) => {
        if (!combat || combat.mode !== 'melee' || teamKey !== combat.defTeam) return;
        combat.meleeFirstTurn = 'def';
        combat.meleeTurn = 'def';
        if (Array.isArray(combat.meleeLog)) combat.meleeLog.unshift('지하의 공포(Subterranean Horror): 방어자가 먼저 주사위 해결!');
        toast('지하의 공포 발동! 방어자 선제 해결');
      }
    },

    // =========================================================================
    // 전용 장비 무기 자동 추가 (EXTRA_FACTION_EQUIP_WEAPONS)
    // =========================================================================
    equipWeapons: {
      brood_brothers: (list, team, op, mode, addIfMissing) => {
        if (mode !== 'melee' || !hasTeamEquip(team, 'bb_e3')) return;
        if (/패트리아크|마구스|프리무스|패밀리어/.test(String(op.name || ''))) return;
        addIfMissing({ name:'교단 단검 (장비)', atk:3, hit:'4+', dmg:'3/4', wr:'-' });
      }
    },

    // =========================================================================
    // 인터랙티브 트래커 HUD 배너 (EXTRA_FACTION_TRACKER_BANNERS)
    // =========================================================================
    trackerBanner: {
      brood_brothers: (team, teamKey) => {
        const st = extGetStore(team);
        const cf = st.bbCrossfire || 0;
        const hasMagus = (team.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('마구스'));
        const mMode = st.bbMagusMode || '';
        const magusRow = hasMagus ? `
          <div class="flex items-center gap-1 mt-1" style="flex-wrap:wrap;">
            <button type="button" class="badge badge-purple shrink-0" style="cursor:pointer;" onclick="openRulePopup('trait','영적 지도자',event)">마구스 영적 지도자 ?</button>
            ${['부상 무시', 'APL 변화 무시'].map(m => `<button type="button" class="status-chip ${mMode===m?'on-orange':''}" onclick="extSetOption('${teamKey}','bbMagusMode','${jsStr(m)}',true)">${esc(m)}</button>`).join('')}
          </div>` : '';
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(124,58,237,0.16);border:1px solid rgba(124,58,237,0.52);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                <button type="button" class="rule-pill rule-pill-purple" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','교차 사격',event)">${ktFactionTokenSvg('bb_crossfire', 15)}<span>교차 사격 ${cf}개 ?</span></button>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','bbCrossfire',-1,0,20,'교차 사격 토큰')">-</button>
                <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','bbCrossfire',1,0,20,'교차 사격 토큰')">+</button>
              </div>
            </div>
            ${magusRow}
          </div>`;
      },

      raveners: (team, teamKey) => {
        const st = extGetStore(team);
        const tun = typeof st.ravTunnel === 'number' ? st.ravTunnel : 0;
        const aliveOps = (team.operatives || []).filter(o => o.currentWounds > 0);
        const ug = aliveOps.filter(o => !!o.burrowed).length;
        const surf = aliveOps.length - ug;
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(162,28,175,0.16);border:1px solid rgba(162,28,175,0.52);border-radius:10px;padding:5px 8px;flex-wrap:wrap;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                <button type="button" class="rule-pill rule-pill-purple" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','땅굴망',event)">${ktFactionTokenSvg('rav_tunnel', 15)}<span>땅굴 #0~#${tun} ?</span></button>
                <button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','땅굴 잠복',event)">지상 ${surf} · 지하 ${ug} ?</button>
                <button type="button" class="rule-pill rule-pill-orange" onclick="openRulePopup('trait','포식 본능',event)">포식 본능 ?</button>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 5px;" onclick="extAdjustCounter('${teamKey}','ravTunnel',-1,0,4,'땅굴 마커 번호')">굴-</button>
                <button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:26px;padding:2px 5px;" onclick="extAdjustCounter('${teamKey}','ravTunnel',1,0,4,'땅굴 마커 번호')">굴+</button>
                <button type="button" class="btn btn-xs btn-cyan" style="min-height:26px;padding:2px 8px;" onclick="ravOpenDeployModal('${teamKey}')">배치 설정</button>
              </div>
            </div>
          </div>`;
      },

      hierotek_circle: (team, teamKey) => {
        const st = extGetStore(team);
        const reanim = st.hcReanimMarkers || 0;
        const hasTech = (team.operatives || []).some(o => o.currentWounds > 0 && /테크노맨서|어프렌텍/.test(o.name));
        const augs = Array.isArray(st.hcAugments) ? st.hcAugments : [];
        const techRow = hasTech ? `
          <div class="flex items-center gap-1 mt-1" style="overflow-x:auto;padding-bottom:2px;">
            <span class="badge badge-emerald shrink-0">무기 증강 ${augs.length}/2</span>
            ${['살상 5+', '파쇄', '포화', '중상'].map(a => `<button type="button" class="status-chip ${augs.includes(a)?'on-orange':''}" onclick="extToggleMultiOption('${teamKey}','hcAugments','${jsStr(a)}',2)">${esc(a)}</button>`).join('')}
          </div>` : '';
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.52);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                <button type="button" class="rule-pill rule-pill-emerald" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','소생 프로토콜',event)">${ktFactionTokenSvg('hc_reanimation', 15)}<span>소생 마커 ${reanim}개 ?</span></button>
                <button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','생체 금속',event)">생체 금속 D3+1 ?</button>
                <button type="button" class="rule-pill rule-pill-orange" onclick="openRulePopup('trait','증폭',event)">증폭* ?</button>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','hcReanimMarkers',-1,0,8,'소생 마커')">-</button>
                <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','hcReanimMarkers',1,0,8,'소생 마커')">+</button>
              </div>
            </div>
            ${techRow}
          </div>`;
      },

      canoptek_circle: (team, teamKey) => {
        const st = extGetStore(team);
        const matOn = !!st.ccirMatrixOn;
        const freeAnim = st.ccirAwakenedRem || 0;
        const deadWarriors = (team.operatives || []).filter(o => o.name.includes('워리어') && o.currentWounds <= 0).length;
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(5,150,105,0.16);border:1px solid rgba(5,150,105,0.55);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                <button type="button" class="rule-pill rule-pill-emerald" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','오벨리스크 노드 매트릭스',event)">${ktFactionTokenSvg('ccir_node', 15)}<span>매트릭스 ${matOn ? '연결 ON' : 'OFF'} ?</span></button>
                <button type="button" class="status-chip ${matOn?'on-orange':''}" onclick="extSetOption('${teamKey}','ccirMatrixOn','1',true)">${matOn ? '정확1·APL+1 ON' : '매트릭스 켜기'}</button>
                ${deadWarriors > 0 ? `<button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','끈질긴 기어다님(매 TP 재생)',event)">워리어 재생 대기 ${deadWarriors} ?</button>` : ''}
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <span class="mono" style="font-size:10px;color:#a7f3d0;">0CP기동 ${freeAnim}</span>
                <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 5px;" onclick="extAdjustCounter('${teamKey}','ccirAwakenedRem',-1,0,3,'각성 노드 0CP 기동')">-</button>
                <button type="button" class="btn btn-xs" style="min-height:26px;padding:2px 5px;" onclick="extAdjustCounter('${teamKey}','ccirAwakenedRem',1,0,3,'각성 노드 0CP 기동')">+</button>
              </div>
            </div>
          </div>`;
      }
    },

    // =========================================================================
    // 전환점(TP) 변경 초기화 & 안내 훅 (EXTRA_FACTION_TP_RESET)
    // =========================================================================
    tpReset: {
      brood_brothers: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.bbMagusMode = '';
        if ((team.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('커맨더'))) {
          prescNotes.push(`${who} 커맨더 협공 지휘: 전략 갬빗으로 적 1명에게 교차 사격 토큰 +1`);
        }
        if ((team.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('마구스'))) {
          prescNotes.push(`${who} 마구스 영적 지도자(26.11): [부상 무시] 또는 [APL 변화 무시] 중 1종 재선택`);
        }
      },
      raveners: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.ravTunnel = Math.min(4, Math.max(st.ravTunnel || 0, nextTp));
        prescNotes.push(`${who} 땅굴망 연장: 전략 갬빗으로 땅굴 마커 #${Math.min(4, nextTp)}을 직전 마커 5" 이내 배치`);
        if ((team.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('프라임'))) {
          prescNotes.push(`${who} 프라임 시냅스 연결(26.10): 1D6 ≥ ${nextTp * 2} 시 +1CP / < ${nextTp} 시 눈만큼 자해 피해`);
        }
      },
      hierotek_circle: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        prescNotes.push(`${who} 생체 금속(준비 단계): 생존 아군 전원 각각 D3+1 체력 회복`);
        if ((st.hcReanimMarkers || 0) > 0) {
          prescNotes.push(`${who} 소생 프로토콜: 소생 마커 ${st.hcReanimMarkers}개 중 3+ 판정으로 최대 1기 부활 (1W 준비 상태)`);
        }
        if (typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'hc_e3')) {
          prescNotes.push(`${who} 테서랙트 큐브: 1D6 4+ 시 +1CP (1이면 파손)`);
        }
      },
      canoptek_circle: (team, nextTp, prescNotes, who) => {
        if (nextTp === 1) {
          prescNotes.push(`${who} 오벨리스크 노드 배치: 전략 갬빗으로 아군 진영 내 노드 마커 3개 배치`);
        } else {
          prescNotes.push(`${who} 오벨리스크 노드 이동: 전략 갬빗으로 각 노드 마커 최대 3" 수평 이동`);
          const aliveWar = (team.operatives || []).filter(o => o.name.includes('워리어') && o.currentWounds > 0).length;
          if (aliveWar < 3) {
            prescNotes.push(`${who} 끈질긴 기어다님: 생존 워리어 ${aliveWar}/3 → 드롭존 내 준비·은폐 워리어 1기 무료 보충`);
          }
        }
      }
    },

    // =========================================================================
    // 전략 단계 갬빗 체크리스트 알림 (EXTRA_FACTION_GAMBIT_NOTES)
    // =========================================================================
    gambitNotes: {
      brood_brothers: (team, who) => {
        const notes = [];
        if ((team.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('커맨더'))) {
          notes.push(`${who} [커맨더 · 협공 지휘] 적 1명에게 교차 사격 토큰 1개 부여`);
        }
        if ((team.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('마구스'))) {
          notes.push(`${who} [마구스 · 영적 지도자(26.11)] 부상 무시 또는 APL 변화 무시 중 1종 선택`);
        }
        if (typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'bb_e4')) {
          notes.push(`${who} [장비 · 감시초소] 아군 시야 내 적 1명에게 교차 사격 토큰 1개 부여`);
        }
        if (typeof state !== 'undefined' && state.tp === 1 && typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'bb_e2')) {
          notes.push(`${who} [장비 · 위장 잠입(TP1)] 드롭존 내 브루드가드 D3명 드롭존 3" 내 무료 재배치`);
        }
        return notes;
      },
      raveners: (team, who) => {
        const tp = (typeof state !== 'undefined' && state.tp) ? state.tp : 1;
        const notes = [`${who} [땅굴망] 순차 번호 땅굴 마커 #${Math.min(4, tp)}을 이전 마커 5" 이내 배치`];
        if ((team.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('프라임'))) {
          notes.push(`${who} [프라임 · 시냅스 연결] 1D6 ≥ ${tp * 2} 시 +1 CP / < ${tp} 시 눈만큼 피해`);
        }
        return notes;
      },
      hierotek_circle: (team, who) => {
        const notes = [
          `${who} [생체 금속] 준비 단계에서 생존 아군 전원 각각 D3+1 회복 (소생 판정보다 먼저)`,
          `${who} [소생 프로토콜] 소생 마커 3+ 부활 체크 (전략 단계당 최대 1기)`
        ];
        if (typeof hasTeamEquip === 'function' && hasTeamEquip(team, 'hc_e3')) {
          notes.push(`${who} [장비 · 테서랙트 큐브] CP 획득 시 1D6 4+ → +1CP (1이면 파손)`);
        }
        return notes;
      },
      canoptek_circle: (team, who) => {
        const tp = (typeof state !== 'undefined' && state.tp) ? state.tp : 1;
        if (tp === 1) {
          return [`${who} [오벨리스크 노드] 아군 진영 완전 내부에 노드 마커 3개 배치 (6" 연결 시 매트릭스 형성)`];
        }
        const notes = [`${who} [오벨리스크 노드] 각 노드 마커 최대 3" 수평 이동`];
        const aliveWar = (team.operatives || []).filter(o => o.name.includes('워리어') && o.currentWounds > 0).length;
        if (aliveWar < 3) {
          notes.push(`${who} [끈질긴 기어다님] 드롭존 내 준비·은폐 매크로사이트 워리어 1기 무료 보충`);
        }
        return notes;
      }
    },

    svMod: {},
    moveMod: {},

    initTeam: {
      raveners: (team) => {
        const st = extGetStore(team);
        st.ravTunnel = 0;
        (team.operatives || []).forEach((o, idx) => {
          o.burrowed = idx >= 2;
        });
      }
    },

    opPills: {
      raveners: (op, team, teamKey, livePills) => {
        if (op.currentWounds <= 0) return;
        const ug = !!op.burrowed;
        livePills.push(`<button type="button" class="rule-pill pill-live-status ${ug ? 'rule-pill-purple' : 'rule-pill-emerald'}" onclick="openRulePopup('trait','땅굴 잠복',event)">${ktFactionTokenSvg('rav_tunnel', 14)}<span>${ug ? '지하 잠복' : '지상 배치'}</span></button>`);
      }
    },

    opControlPanel: {
      raveners: (op, team, teamKey, readOnlyTurn, remAp) => {
        const ug = !!op.burrowed;
        if (ug) {
          return `
            <div class="action-card" style="border-color:rgba(162,28,175,0.65);background:rgba(162,28,175,0.12);">
              <div style="font-weight:900;font-size:13px;color:#f0abfc;">땅굴 잠복 중 (지하 대기)</div>
              <div style="font-size:11px;color:#e2e8f0;margin-top:2px;">땅굴 잠복(1 AP)으로 땅굴망(#0~#${(extGetStore(team).ravTunnel || 0)}) 위에 출현합니다. 출현 운용은 이동력 -2" 적용(적 장악 범위 내 출현 가능).</div>
              <div class="grid-2 mt-2">
                <button type="button" class="btn btn-xs btn-orange" ${readOnlyTurn || remAp < 1 ? 'disabled' : ''} onclick="ravSetBurrow('${teamKey}','${op.id}',false,1,'engage')">교전 출현 (-1 AP)</button>
                <button type="button" class="btn btn-xs btn-cyan" ${readOnlyTurn || remAp < 1 ? 'disabled' : ''} onclick="ravSetBurrow('${teamKey}','${op.id}',false,1,'conceal')">은폐 출현 (-1 AP)</button>
              </div>
              <button type="button" class="btn btn-xs w-full mt-1" onclick="ravSetBurrow('${teamKey}','${op.id}',false,0,'')">AP 차감 없이 지상 상태 전환</button>
            </div>`;
        }
        return `
          <div class="action-card" style="border-color:rgba(162,28,175,0.45);background:rgba(162,28,175,0.08);">
            <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
              <div>
                <div style="font-weight:800;font-size:12px;color:#f0abfc;">땅굴 잠복 (지상 → 지하 복귀)</div>
                <div style="font-size:10.5px;color:var(--muted);">땅굴망 위에서 1 AP(대응 시 무료)로 지하 잠복 가능</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="btn btn-xs btn-ghost-orange" ${readOnlyTurn || remAp < 1 ? 'disabled' : ''} onclick="ravSetBurrow('${teamKey}','${op.id}',true,1,'')">잠복 (-1 AP)</button>
                <button type="button" class="btn btn-xs btn-ghost-cyan" ${readOnlyTurn ? 'disabled' : ''} onclick="ravSetBurrow('${teamKey}','${op.id}',true,0,'')">무료 잠복</button>
              </div>
            </div>
          </div>`;
      }
    },

    // =========================================================================
    // 로스터 편성 제한 검증 (EXTRA_FACTION_ROSTER_CHECK)
    // =========================================================================
    rosterCheck: {
      brood_brothers: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd || !draftObj || !draftObj.counts) return '';
        const c = draftObj.counts;
        const covenKeys = ['bb_patriarch', 'bb_magus', 'bb_primus'];
        const specKeys = ['bb_gunner_plasma', 'bb_gunner_melta', 'bb_gunner_grenade', 'bb_gunner_flamer', 'bb_sniper'];
        const covenCount = covenKeys.reduce((s, k) => s + (c[k] || 0), 0);
        if (covenKeys.includes(key) && covenCount >= 1) {
          return '브루드코븐(패트리아크·마구스·프리무스)은 최대 1명만 편성할 수 있습니다.';
        }
        if (specKeys.includes(key)) {
          const specCnt = specKeys.reduce((s, k) => s + (c[k] || 0), 0);
          if (specCnt >= 3) return '거너 및 스나이퍼는 합계 최대 3명까지 선택 가능합니다.';
        }
        // 추가 3슬롯 계산: 패트리아크=3, 마구스/프리무스=2, 패밀리어(1~2기)=1, 추가 트루퍼(브루드가드 9명 초과분)=각 1
        const nextC = { ...c, [key]: (c[key] || 0) + 1 };
        const hasPat = (nextC.bb_patriarch || 0) > 0;
        const hasMP = ((nextC.bb_magus || 0) + (nextC.bb_primus || 0)) > 0;
        const famCnt = nextC.bb_familiar || 0;
        const bgKeys = f.pool.map(p => p.key).filter(k => !covenKeys.includes(k) && k !== 'bb_familiar');
        const bgNonTrooper = bgKeys.filter(k => k !== 'bb_trooper').reduce((s, k) => s + (nextC[k] || 0), 0);
        if (bgNonTrooper > 9) {
          return '브루드가드 특수 병종은 기본 9명 슬롯을 초과할 수 없습니다 (추가 슬롯은 트루퍼·코븐·패밀리어 전용).';
        }
        const bgTotal = bgKeys.reduce((s, k) => s + (nextC[k] || 0), 0);
        const extraTroopers = Math.max(0, bgTotal - 9);
        const usedExtraSlots = (hasPat ? 3 : 0) + (hasMP ? 2 : 0) + (famCnt > 0 ? 1 : 0) + extraTroopers;
        if (usedExtraSlots > 3) {
          return '추가 선택 3슬롯을 초과했습니다! (패트리아크=3, 마구스/프리무스=2, 패밀리어 2기=1, 9명 초과 트루퍼=각 1)';
        }
        return '';
      },

      hierotek_circle: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd || !draftObj || !draftObj.counts) return '';
        const c = draftObj.counts;
        const plasKeys = ['hc_accelerator', 'hc_reanimator'];
        if (!plasKeys.includes(key)) {
          const nonPlas = Object.entries(c).reduce((s, [k, n]) => s + (plasKeys.includes(k) ? 0 : (n || 0)), 0);
          if (nonPlas >= 5) {
            return '필수 플라즈마사이트 2기(액셀러레이터·리애니메이터)를 제외한 요원은 최대 5명까지 편성할 수 있습니다.';
          }
        }
        return '';
      },

      canoptek_circle: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd || !draftObj || !draftObj.counts) return '';
        const c = draftObj.counts;
        const crawlers = (c.ccir_crawler_isolator || 0) + (c.ccir_crawler_reaper || 0);
        if ((key === 'ccir_crawler_isolator' || key === 'ccir_crawler_reaper') && crawlers >= 2) {
          return '툼 크롤러는 합계 최대 2기까지 편성할 수 있습니다 (아이솔레이터 최대 1기).';
        }
        return '';
      }
    }
  });

  // 래브너 특수 배치 & 땅굴 출현/잠복 헬퍼
  window.ravOpenDeployModal = function (teamKey = 'my') {
    const team = state && state.teams && state.teams[teamKey];
    if (!team || team.factionId !== 'raveners') return;
    const alive = (team.operatives || []).filter(o => o.currentWounds > 0);
    const ugCnt = alive.filter(o => !!o.burrowed).length;
    const isSetup = (state && state.tp <= 1);
    openChoiceModal(
      `래브너 땅굴 배치 설정 (지상 ${alive.length - ugCnt} · 지하 ${ugCnt})`,
      isSetup
        ? '공식 규칙: 초기 배치 시 2기는 지상 배치, 최대 3기는 지하 잠복 상태로 시작합니다. 요원을 터치해 지상 ↔ 지하를 전환하세요.'
        : '생존 래브너의 지상/지하 잠복 상태를 빠르게 전환할 수 있습니다.',
      [
        ...alive.map(o => ({
          label: `${o.name} — ${o.burrowed ? '[지하 잠복] → 지상 전환' : '[지상 배치] → 지하 전환'}`,
          cls: o.burrowed ? 'btn-cyan' : 'btn-orange',
          onClick: () => {
            if (!o.burrowed && isSetup && ugCnt >= 3) {
              toastWarn('공식 규칙: 초기 배치 시 지하 잠복은 최대 3기까지만 가능합니다.');
              return;
            }
            o.burrowed = !o.burrowed;
            saveState();
            renderTracker();
            toast(`${o.name}: ${o.burrowed ? '지하 잠복 대기' : '지상 배치'} 전환`);
            setTimeout(() => ravOpenDeployModal(teamKey), 50);
          }
        })),
        { label: '완료', cls: 'btn-emerald', onClick: () => {} }
      ]
    );
  };

  window.ravSetBurrow = function (teamKey, opId, toBurrow, spendAp = 1, chosenOrder = '') {
    const team = state && state.teams && state.teams[teamKey];
    const op = team && (team.operatives || []).find(o => o.id === opId);
    if (!op) return;
    const rem = typeof getRemAp === 'function' ? getRemAp(op) : (op.remAp || 0);
    if (spendAp > 0 && rem < spendAp) {
      toastWarn(`잔여 AP가 부족합니다! (필요 ${spendAp} AP)`);
      return;
    }
    pushUndo(`${op.name} ${toBurrow ? '땅굴 잠복' : '땅굴 출현'}`);
    op.burrowed = !!toBurrow;
    if (!toBurrow && chosenOrder) op.order = chosenOrder === 'conceal' ? 'conceal' : 'engage';
    if (spendAp > 0) {
      op.remAp = Math.max(0, rem - spendAp);
      if (!Array.isArray(op.actionsUsed)) op.actionsUsed = [];
      op.actionsUsed.push(toBurrow ? '땅굴 잠복' : '땅굴 출현');
    }
    if (typeof addBattleLog === 'function') {
      addBattleLog(`[${teamKey === 'my' ? '내 팀' : '상대'}] ${op.name} ${toBurrow ? '땅굴 잠복 (지하 복귀)' : `땅굴 출현 (${op.order === 'conceal' ? '은폐' : '교전'} · 이번 운용 이동력 -2")`}${spendAp > 0 ? ` (-${spendAp} AP)` : ' (무료)'}`);
    }
    saveState();
    renderTracker();
    if (typeof renderOpControlModal === 'function' && typeof opControlCtx !== 'undefined' && opControlCtx) renderOpControlModal();
    toast(`${op.name} ${toBurrow ? '지하 잠복 완료!' : '땅굴망 지상 출현! (이번 운용 이동 -2")'}`);
  };
})();

/* ============================================================================
   KILL TEAM 3RD (KT24) - 확장 팩션 모듈: 타우 제국 & 보탄 연맹 (factions_tau_votann.js)
   1) 패스파인더 (Pathfinders · 26.11 에라타 반영)
   2) 베스피드 스팅윙 (Vespid Stingwings · 26.10 에라타 반영)
   3) XV26 스텔스 배틀슈트 (XV26 Stealth Battlesuits · 26.10 에라타 반영)
   4) 헤른킨 예거 (Hernkyn Yaegirs · 26.11 에라타 반영)
   * 선행 로드 필수: data.js, ploy.js, tokens.js, factions_ext_core.js *
   ============================================================================ */

(function () {
  // ==========================================================================
  // 1. 무기 데이터 (W_TV)
  // ==========================================================================
  const W_TV = {
    // --- 패스파인더 (Pathfinders · 26.11 PDF) ---
    pfShasuiCarbine: { name: '펄스 카빈 (샤스우이)', type: 'ranged', profiles: [
      { name: '펄스 카빈 (샤스우이)', atk: 4, hit: '3+', dmg: '4/5', wr: '-' }
    ]},
    pfShasuiGunButt: { name: '개머리판 (샤스우이)', type: 'melee', profiles: [
      { name: '개머리판', atk: 3, hit: '4+', dmg: '2/3', wr: '-' }
    ]},
    pfPulseCarbine: { name: '펄스 카빈', type: 'ranged', profiles: [
      { name: '펄스 카빈', atk: 4, hit: '4+', dmg: '4/5', wr: '-' }
    ]},
    pfSuppressedCarbine: { name: '소음 펄스 카빈', type: 'ranged', profiles: [
      { name: '소음 펄스 카빈', atk: 4, hit: '3+', dmg: '4/5', wr: '무성' }
    ]},
    pfFusionGrenade: { name: '퓨전 수류탄', type: 'ranged', profiles: [
      { name: '퓨전 수류탄', atk: 4, hit: '3+', dmg: '4/3', wr: '사거리 6", 궤멸 2, 한도 1, 관통 2, 포화' }
    ]},
    pfMarksmanRailRifle: { name: '마크스맨 레일 라이플', type: 'ranged', profiles: [
      { name: '마크스맨 레일 라이플 (표준)', atk: 4, hit: '3+', dmg: '4/4', wr: '궤멸 2, 살상 5+, 관통 1' },
      { name: '마크스맨 레일 라이플 (다트탄)', atk: 4, hit: '3+', dmg: '3/4', wr: '관통 1, 무성' }
    ]},
    pfIonRifle: { name: '이온 라이플', type: 'ranged', profiles: [
      { name: '이온 라이플 (표준)', atk: 5, hit: '4+', dmg: '4/5', wr: '결정적 관통 1' },
      { name: '이온 라이플 (과충전)', atk: 5, hit: '4+', dmg: '4/5', wr: '과열, 살상 5+, 관통 1' }
    ]},
    pfRailRifle: { name: '레일 라이플', type: 'ranged', profiles: [
      { name: '레일 라이플', atk: 4, hit: '4+', dmg: '4/4', wr: '궤멸 2, 살상 5+, 관통 1' }
    ]},
    pfBurstCannon: { name: '버스트 캐논', type: 'ranged', profiles: [
      { name: '버스트 캐논 (집중)', atk: 5, hit: '4+', dmg: '3/4', wr: '집요, 중화기 (재배치 한정), 맹공' },
      { name: '버스트 캐논 (소사)', atk: 4, hit: '4+', dmg: '3/4', wr: '집요, 중화기 (재배치 한정), 맹공, 격류 1"' }
    ]},
    pfTwinPulseCarbine: { name: '트윈 펄스 카빈', type: 'ranged', profiles: [
      { name: '트윈 펄스 카빈', atk: 4, hit: '4+', dmg: '4/5', wr: '집요' }
    ]},
    pfBionicArm: { name: '바이오닉 암', type: 'melee', profiles: [
      { name: '바이오닉 암', atk: 3, hit: '4+', dmg: '3/4', wr: '-' }
    ]},
    pfGunButt: { name: '개머리판', type: 'melee', profiles: [
      { name: '개머리판', atk: 3, hit: '5+', dmg: '2/3', wr: '-' }
    ]},
    pfFists: { name: '피스트', type: 'melee', profiles: [
      { name: '피스트', atk: 3, hit: '5+', dmg: '2/3', wr: '-' }
    ]},
    pfRam: { name: '충각 (드론)', type: 'melee', profiles: [
      { name: '충각', atk: 3, hit: '5+', dmg: '2/3', wr: '-' }
    ]},

    // --- 베스피드 스팅윙 (Vespid Stingwings · 26.10 PDF) ---
    vspLeaderBlaster: { name: '중성자 블래스터 (리더)', type: 'ranged', profiles: [
      { name: '중성자 블래스터 (리더)', atk: 4, hit: '3+', dmg: '3/3', wr: '궤멸 2' }
    ]},
    vspNeutronBlaster: { name: '중성자 블래스터', type: 'ranged', profiles: [
      { name: '중성자 블래스터', atk: 4, hit: '4+', dmg: '3/3', wr: '궤멸 2' }
    ]},
    vspNeutronRailRifle: { name: '중성자 레일 라이플', type: 'ranged', profiles: [
      { name: '중성자 레일 라이플 (표준)', atk: 4, hit: '4+', dmg: '4/4', wr: '궤멸 2, 중성자 파편*' },
      { name: '중성자 레일 라이플 (조준)', atk: 4, hit: '3+', dmg: '4/4', wr: '궤멸 2, 중화기 (질주 한정), 살상 5+, 중성자 파편*' }
    ]},
    vspNeutronSting: { name: '중성자 스팅', type: 'ranged', profiles: [
      { name: '중성자 스팅', atk: 4, hit: '4+', dmg: '3/3', wr: '사거리 8", 궤멸 2' }
    ]},
    vspNeutronGrenade: { name: '중성자 수류탄', type: 'ranged', profiles: [
      { name: '중성자 수류탄', atk: 4, hit: '4+', dmg: '3/3', wr: '사거리 6", 폭발 2", 궤멸 2, 한도 1, 포화' }
    ]},
    vspNeutronLauncher: { name: '중성자 유탄 발사기', type: 'ranged', profiles: [
      { name: '중성자 유탄 발사기', atk: 4, hit: '4+', dmg: '3/3', wr: '폭발 2", 궤멸 2, 중성자 폭격*' }
    ]},
    vspFlamer: { name: '플레이머', type: 'ranged', profiles: [
      { name: '플레이머 (표준)', atk: 4, hit: '2+', dmg: '3/3', wr: '사거리 8", 포화, 격류 2"' },
      { name: '플레이머 (스카이토치)', atk: 4, hit: '2+', dmg: '3/3', wr: '포화, 격류 0", 스카이토치*' }
    ]},
    vspClaws: { name: '발톱', type: 'melee', profiles: [
      { name: '발톱', atk: 3, hit: '4+', dmg: '3/4', wr: '-' }
    ]},
    vspDroneRam: { name: '충각 (감시 드론)', type: 'melee', profiles: [
      { name: '충각', atk: 3, hit: '5+', dmg: '1/2', wr: '-' }
    ]},

    // --- XV26 스텔스 배틀슈트 (XV26 Stealth Battlesuits · 26.10 PDF) ---
    xv26BurstCannon: { name: '버스트 캐논', type: 'ranged', profiles: [
      { name: '버스트 캐논 (집중)', atk: 5, hit: '4+', dmg: '3/4', wr: '집요' },
      { name: '버스트 캐논 (소사)', atk: 4, hit: '4+', dmg: '3/4', wr: '집요, 격류 1"' }
    ]},
    xv26FusionBlaster: { name: '퓨전 블래스터', type: 'ranged', profiles: [
      { name: '퓨전 블래스터 (근거리)', atk: 4, hit: '4+', dmg: '6/3', wr: '사거리 6", 궤멸 4, 관통 2' },
      { name: '퓨전 블래스터 (원거리)', atk: 4, hit: '4+', dmg: '4/5', wr: '사거리 12", 관통 1' }
    ]},
    xv26PulsePistolRanged: { name: '펄스 피스톨 (원거리)', type: 'ranged', profiles: [
      { name: '펄스 피스톨 (원거리)', atk: 4, hit: '4+', dmg: '4/5', wr: '사거리 8"' }
    ]},
    xv26PulsePistolMelee: { name: '펄스 피스톨 (영거리)', type: 'melee', profiles: [
      { name: '펄스 피스톨 (영거리)', atk: 3, hit: '4+', dmg: '4/5', wr: '정확 1' }
    ]},
    xv26EmpBomb: { name: 'EMP 폭탄', type: 'ranged', profiles: [
      { name: 'EMP 폭탄', atk: 5, hit: '3+', dmg: '2/2', wr: '사거리 4", 폭발 2", 궤멸 1, 중화기 (재배치 한정), 살상 4+, 한도 1, 포화' }
    ]},
    xv26Fists: { name: '배틀슈트 피스트', type: 'melee', profiles: [
      { name: '피스트', atk: 3, hit: '4+', dmg: '3/4', wr: '-' }
    ]},
    xv26TwinPulseCarbine: { name: '트윈 펄스 카빈', type: 'ranged', profiles: [
      { name: '트윈 펄스 카빈', atk: 4, hit: '4+', dmg: '4/5', wr: '집요' }
    ]},
    xv26DroneRam: { name: '충각 (드론)', type: 'melee', profiles: [
      { name: '충각', atk: 3, hit: '5+', dmg: '2/3', wr: '-' }
    ]},

    // --- 헤른킨 예거 (Hernkyn Yaegirs · 26.11 PDF) ---
    hygTheynBoltRevolver: { name: '볼트 리볼버 (세인)', type: 'ranged', profiles: [
      { name: '볼트 리볼버 (세인)', atk: 4, hit: '3+', dmg: '3/5', wr: '사거리 8"' }
    ]},
    hygBoltRevolver: { name: '볼트 리볼버', type: 'ranged', profiles: [
      { name: '볼트 리볼버', atk: 4, hit: '4+', dmg: '3/5', wr: '사거리 8"' }
    ]},
    hygBoltShotgun: { name: '볼트 샷건', type: 'ranged', profiles: [
      { name: '볼트 샷건 (근거리)', atk: 4, hit: '3+', dmg: '4/4', wr: '사거리 6"' },
      { name: '볼트 샷건 (원거리)', atk: 4, hit: '5+', dmg: '2/3', wr: '-' }
    ]},
    hygTheynPlasmaKnife: { name: '플라즈마 나이프 (세인)', type: 'melee', profiles: [
      { name: '플라즈마 나이프', atk: 4, hit: '3+', dmg: '3/5', wr: '살상 5+' }
    ]},
    hygWarriorPlasmaKnife: { name: '플라즈마 나이프', type: 'melee', profiles: [
      { name: '플라즈마 나이프', atk: 4, hit: '4+', dmg: '3/5', wr: '살상 5+' }
    ]},
    hygThrowingPlasmaKnife: { name: '투척 플라즈마 나이프', type: 'ranged', profiles: [
      { name: '투척 플라즈마 나이프', atk: 4, hit: '3+', dmg: '3/5', wr: '사거리 6", 살상 5+, 한도 1, 무성' }
    ]},
    hygDualPlasmaKnives: { name: '쌍 플라즈마 나이프', type: 'melee', profiles: [
      { name: '쌍 플라즈마 나이프', atk: 4, hit: '3+', dmg: '3/5', wr: '집요, 살상 5+' }
    ]},
    hygWroughtlockRevolvers: { name: '로트락 리볼버 쌍권총', type: 'ranged', profiles: [
      { name: '로트락 리볼버', atk: 4, hit: '3+', dmg: '3/5', wr: '사거리 9", 집요, 살상 5+' }
    ]},
    hygApmLauncher: { name: 'APM 런처', type: 'ranged', profiles: [
      { name: 'APM 런처 (철갑탄)', atk: 5, hit: '4+', dmg: '4/5', wr: '중화기 (재배치 한정), 관통 1, 양각대*' },
      { name: 'APM 런처 (돌파탄)', atk: 5, hit: '4+', dmg: '3/5', wr: '폭발 2", 중화기 (재배치 한정), 양각대*' },
      { name: 'APM 런처 (고폭탄)', atk: 5, hit: '4+', dmg: '2/4', wr: '폭발 3", 중화기 (재배치 한정), 양각대*' }
    ]},
    hygEntrencher: { name: '야전삽 (엔트렌처)', type: 'melee', profiles: [
      { name: '야전삽', atk: 3, hit: '4+', dmg: '3/4', wr: '-' }
    ]},
    hygMagnaCoilRifle: { name: '마그나-코일 라이플', type: 'ranged', profiles: [
      { name: '마그나-코일 라이플 (은폐 초탄)', atk: 4, hit: '2+', dmg: '3/3', wr: '궤멸 3, 중화기, 관통 1, 무성, 은폐 초탄*' },
      { name: '마그나-코일 라이플 (기동)', atk: 4, hit: '3+', dmg: '3/4', wr: '중화기 (재배치 한정), 관통 1' },
      { name: '마그나-코일 라이플 (거치)', atk: 4, hit: '2+', dmg: '3/3', wr: '궤멸 3, 중화기, 관통 1' }
    ]},
    hygSinrHandbow: { name: 'SiNR 핸드보우', type: 'ranged', profiles: [
      { name: 'SiNR 핸드보우', atk: 4, hit: '4+', dmg: '3/5', wr: '무성' }
    ]},
    hygThrowingHatchet: { name: '투척 손도끼', type: 'ranged', profiles: [
      { name: '투척 손도끼', atk: 4, hit: '3+', dmg: '3/5', wr: '사거리 6", 한도 1, 파쇄, 무성' }
    ]},
    hygHatchet: { name: '손도끼', type: 'melee', profiles: [
      { name: '손도끼', atk: 4, hit: '3+', dmg: '4/5', wr: '-' }
    ]},
    hygFists: { name: '피스트', type: 'melee', profiles: [
      { name: '피스트', atk: 3, hit: '4+', dmg: '2/3', wr: '-' }
    ]}
  };

  // ==========================================================================
  // 2. 공용 헬퍼 (전역 바인딩 - 트래커 배너 및 교전 인터랙션용)
  // ==========================================================================
  function isPfDrone(op) {
    if (!op) return false;
    const k = String(op.tplKey || '');
    const n = String(op.name || '');
    return k.includes('drone') || /드론|Drone/i.test(n);
  }
  function isPfPulseWeapon(prof) {
    if (!prof) return false;
    return /펄스 카빈|버스트 캐논|트윈 펄스 카빈/i.test(String(prof.name || ''));
  }
  function isVspNeutronWeapon(prof) {
    if (!prof) return false;
    return /중성자|neutron/i.test(String(prof.name || ''));
  }
  function isVspDrone(op) {
    if (!op) return false;
    return op.tplKey === 'vsp_oversight_drone' || /감시 드론|오버사이트|Oversight/i.test(String(op.name || ''));
  }
  function isXv26Drone(op) {
    if (!op) return false;
    return op.tplKey === 'xv26_gun_drone' || op.tplKey === 'xv26_marker_drone' || /드론|Drone/i.test(String(op.name || ''));
  }

  window.tvSetPfArtOfWar = function (teamKey, mode) {
    const t = state && state.teams && state.teams[teamKey];
    if (!t) return;
    const st = extGetStore(t);
    if (st.pfArtActive === mode) {
      st.pfArtActive = '';
      if (mode === 'montka' && st.pfMontkaTp === state.tp) { st.pfMontkaUsed = false; st.pfMontkaTp = 0; }
      if (mode === 'kauyon' && st.pfKauyonTp === state.tp) { st.pfKauyonUsed = false; st.pfKauyonTp = 0; }
    } else {
      if (mode === 'montka' && st.pfMontkaUsed && st.pfMontkaTp !== state.tp) {
        toastWarn('몬트카는 전투당 1회만 선언할 수 있습니다.');
        return;
      }
      if (mode === 'kauyon' && st.pfKauyonUsed && st.pfKauyonTp !== state.tp) {
        toastWarn('카우욘은 전투당 1회만 선언할 수 있습니다.');
        return;
      }
      st.pfArtActive = mode;
      if (mode === 'montka') { st.pfMontkaUsed = true; st.pfMontkaTp = state.tp; }
      if (mode === 'kauyon') { st.pfKauyonUsed = true; st.pfKauyonTp = state.tp; }
    }
    saveState();
    if (typeof renderTracker === 'function') renderTracker();
    toast(st.pfArtActive ? `전쟁의 기술: ${st.pfArtActive === 'montka' ? '몬트카 (이동 +1")' : '카우욘 (은폐 무료 마커라이트)'} 활성!` : '전쟁의 기술 해제');
  };

  window.tvRollVspCommunion = function (teamKey) {
    const t = state && state.teams && state.teams[teamKey];
    if (!t) return;
    const st = extGetStore(t);
    const hasDrone = (t.operatives || []).some(o => o.currentWounds > 0 && isVspDrone(o));
    const hasNeuro = typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(t, 'vsp_e1');
    const r1 = rollD3();
    const r2 = hasNeuro ? rollD3() : 0;
    const base = hasNeuro ? Math.max(r1, r2) : r1;
    const bonus = hasDrone ? 1 : 0;
    const gained = base + bonus;
    st.vspCommunion = (typeof st.vspCommunion === 'number' ? st.vspCommunion : 0) + gained;
    saveState();
    if (typeof renderTracker === 'function') renderTracker();
    const detail = hasNeuro ? `2D3(${r1},${r2}→${base})` : `1D3(${base})`;
    toast(`교감 포인트 +${gained} 획득! (${detail}${bonus ? ' + 감시 드론 1' : ''} · 누적 ${st.vspCommunion}pt)`);
  };

  window.tvRollXv26Beacon = function (teamKey) {
    const t = state && state.teams && state.teams[teamKey];
    if (!t) return;
    const st = extGetStore(t);
    if (!st.xv26BeaconPlaced) {
      toastWarn('호밍 비콘이 전장에 설치(배치)된 상태에서만 굴릴 수 있습니다.');
      return;
    }
    const nearObj = typeof st.xv26BeaconObjCnt === 'number' ? st.xv26BeaconObjCnt : 0;
    const r = rollD6();
    const total = r + nearObj;
    if (total >= 5) {
      t.cp = (t.cp || 0) + 1;
      saveState();
      if (typeof renderTracker === 'function') renderTracker();
      toast(`호밍 비콘 성공! D6(${r}) + 목표물(${nearObj}) = ${total} (5+) → +1 CP!`);
    } else {
      toast(`호밍 비콘 실패: D6(${r}) + 목표물(${nearObj}) = ${total} (5+ 필요)`);
    }
  };

  window.tvCalcHygResourceful = function (teamKey) {
    const t = state && state.teams && state.teams[teamKey];
    if (!t) return;
    const st = extGetStore(t);
    const aliveOps = (t.operatives || []).filter(o => o.currentWounds > 0);
    const base = aliveOps.length >= 5 ? 2 : (aliveOps.length >= 1 ? 1 : 0);
    const theynAlive = aliveOps.some(o => o.tplKey === 'hyg_theyn' || String(o.name || '').includes('세인'));
    const total = base + (theynAlive ? 1 : 0);
    st.hygResourceful = total;
    saveState();
    if (typeof renderTracker === 'function') renderTracker();
    toast(`임기응변 포인트 산정: ${total}pt (생존 ${aliveOps.length}명 → ${base}pt${theynAlive ? ' + 세인 1pt' : ''} · 적 장악 범위 내 요원은 제외 확인)`);
  };

  // ==========================================================================
  // 3. 확장 팩션 등록 (registerFactionPack)
  // ==========================================================================
  registerFactionPack({
    weapons: W_TV,

    // --- 커스텀 36x36 SVG 팩션 엠블럼 ---
    icons: {
      pathfinders: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="18" cy="18" r="12" stroke="currentColor" stroke-width="1.8" fill="currentColor" fill-opacity="0.14"/>
        <circle cx="18" cy="18" r="5" fill="#0e121b" stroke="currentColor" stroke-width="1.8"/>
        <path d="M18 6V13M18 23V30M6 18H13M23 18H30" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="18" cy="18" r="1.8" fill="currentColor"/>
      </svg>`,
      vespid_stingwings: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 9L13 5L5 11L9 17L4 21L12 22L15 20" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"/>
        <path d="M18 9L23 5L31 11L27 17L32 21L24 22L21 20" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"/>
        <path d="M15 12L18 8L21 12L20 23L18 31L16 23L15 12Z" fill="#0e121b" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M15.5 16H20.5M16 20H20" stroke="currentColor" stroke-width="1.3"/>
      </svg>`,
      xv26_stealth_battlesuits: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 8H30L18 31L6 8Z" stroke="currentColor" stroke-width="1.7" fill="currentColor" fill-opacity="0.14" stroke-linejoin="round"/>
        <path d="M13 13C13 10.5 15.2 9 18 9C20.8 9 23 10.5 23 13V21L18 25L13 21V13Z" fill="#0e121b" stroke="currentColor" stroke-width="1.7"/>
        <circle cx="18" cy="15.5" r="2.8" stroke="currentColor" stroke-width="1.5"/>
        <circle cx="18" cy="15.5" r="1" fill="currentColor"/>
        <path d="M16 20.5H20" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,
      hernkyn_yaegirs: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 8H30L18 31L6 8Z" stroke="currentColor" stroke-width="1.7" fill="currentColor" fill-opacity="0.15" stroke-linejoin="round"/>
        <path d="M12 12H24V16H12V12Z" fill="#0e121b" stroke="currentColor" stroke-width="1.6"/>
        <path d="M13 16V23L18 28L23 23V16" fill="#0e121b" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M15.5 14H17M19 14H20.5M15.5 19V24M18 18.5V26.5M20.5 19V24" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`
    },

    // --- 4개 팩션 완전 로스터 데이터 ---
    factions: {
      // 1) 패스파인더 (Pathfinders)
      pathfinders: {
        id: 'pathfinders', army: 'tau', name: '패스파인더', eng: 'Pathfinders', tag: '타우 제국', color: '#f59e0b',
        minSize: 11, maxSize: 12, leaderMode: 'fixed',
        ruleSummary: '마커라이트(1~5단계 누적 버프) · 전쟁의 기술(몬트카/카우욘) · 다종 드론 연계',
        ruleText: '샤스우이(필수) + 11슬롯 선택 (MB3 리콘 드론은 2슬롯 · 웨폰스 엑스퍼트 최대 2명 · 총 11~12명)',
        recommended: [
          'pf_shasui', 'pf_recon_drone', 'pf_marksman', 'pf_weapons_expert', 'pf_weapons_expert',
          'pf_medic', 'pf_comms', 'pf_drone_ctrl', 'pf_grenadier', 'pf_transpectral', 'pf_marker_drone'
        ],
        leaders: [{
          key: 'pf_shasui', name: '샤스우이 패스파인더', role: '리더', w: 8, apl: 2, sv: '5+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['전쟁의 기술(몬트카/카우욘)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_TV.pfShasuiCarbine, W_TV.pfShasuiGunButt]
        }],
        pool: [
          {
            key: 'pf_grenadier', name: '어썰트 그레네디어', role: '폭발물', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['수류탄 전문가(명중+1)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfFusionGrenade, W_TV.pfPulseCarbine, W_TV.pfGunButt]
          },
          {
            key: 'pf_blooded', name: '블러디드', role: '베테랑', w: 8, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['베테랑(몬트카↔카우욘 전환)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfSuppressedCarbine, W_TV.pfBionicArm]
          },
          {
            key: 'pf_comms', name: '컴스 스페셜리스트', role: '통신', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['시그널(6" APL+1)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfPulseCarbine, W_TV.pfFists]
          },
          {
            key: 'pf_drone_ctrl', name: '드론 컨트롤러', role: '드론 제어', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['드론 제어(드론 이동+2"·구원 0CP)', '원격 조종(1AP)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfPulseCarbine, W_TV.pfGunButt]
          },
          {
            key: 'pf_marksman', name: '마크스맨', role: '저격', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['관성 댐퍼(명중 악화 무시)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfMarksmanRailRifle, W_TV.pfGunButt]
          },
          {
            key: 'pf_medic', name: '메디컬 테크니션', role: '의무병', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, isMedic: true, medicUsed: false, tags: ['메딕!', '메디킷(2D3)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfPulseCarbine, W_TV.pfGunButt]
          },
          {
            key: 'pf_transpectral', name: '트랜스펙트럴 인터피어런스', role: '전자전', w: 7, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['시스템 교란(적 APL-1)', '다차원 시야(차폐 무시)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfPulseCarbine, W_TV.pfGunButt]
          },
          {
            key: 'pf_weapons_expert', name: '웨폰스 엑스퍼트', role: '특수화기 ★', w: 7, apl: 2, sv: '5+', m: '6"',
            duplicate: true, maxCount: 2,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['특수화기(최대 2)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'special', label: '특수 화기 선택', selected: 'rail',
              options: [
                { id: 'rail', label: '레일 라이플', weapons: [W_TV.pfRailRifle] },
                { id: 'ion', label: '이온 라이플', weapons: [W_TV.pfIonRifle] }
              ]
            }],
            fixedWeapons: [W_TV.pfGunButt]
          },
          {
            key: 'pf_shasla', name: '샤스라', role: '보병', w: 7, apl: 2, sv: '5+', m: '6"',
            duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['GA2', '최전선의 용기(근접 마커·후퇴-1AP)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfPulseCarbine, W_TV.pfGunButt]
          },
          {
            key: 'pf_recon_drone', name: 'MB3 리콘 드론', role: '중형 드론 (2슬롯)', w: 12, apl: 3, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['드론(2슬롯)', '정밀 분석(3" 광역 마커)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfBurstCannon, W_TV.pfRam]
          },
          {
            key: 'pf_gun_drone', name: 'MV1 건 드론', role: '화력 드론', w: 7, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['드론'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfTwinPulseCarbine, W_TV.pfRam]
          },
          {
            key: 'pf_shield_drone', name: 'MV4 실드 드론', role: '방호 드론', w: 7, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['드론', '방호 생성기(관통 무시·일반1무시·구원 0CP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfRam]
          },
          {
            key: 'pf_marker_drone', name: 'MV7 마커 드론', role: '마커 드론', w: 7, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['드론', '고출력 마커(토큰 2개)', '마커라이트(1AP)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfRam]
          },
          {
            key: 'pf_pulse_drone', name: 'MV31 펄스 액셀러레이터 드론', role: '지원 드론', w: 7, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['드론', '펄스 가속기(3" 살상 5+·중상)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfRam]
          },
          {
            key: 'pf_grav_drone', name: 'MV33 그라브-인히비터 드론', role: '방해 드론', w: 7, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['드론', '중력 억제기(6" 이동+2"·근접명중-1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.pfRam]
          }
        ]
      },

      // 2) 베스피드 스팅윙 (Vespid Stingwings)
      vespid_stingwings: {
        id: 'vespid_stingwings', army: 'tau', name: '베스피드 스팅윙', eng: 'Vespid Stingwings', tag: '타우 보조군', color: '#06b6d4',
        minSize: 11, maxSize: 11, leaderMode: 'fixed',
        ruleSummary: '교감 포인트(누적·사격/임무 제어) · 중성자 충전(이동/비행 후 관통 1) · 비행(FLY)',
        ruleText: '스트레인 리더(필수) + 감시 드론(필수) + 9명 선택 (총 11명 · 26.10 에라타 반영)',
        recommended: [
          'vsp_strain_leader', 'vsp_oversight_drone', 'vsp_longsting', 'vsp_shadestrain',
          'vsp_skyblast', 'vsp_swarmguard', 'vsp_warrior', 'vsp_warrior', 'vsp_warrior', 'vsp_warrior', 'vsp_warrior'
        ],
        leaders: [{
          key: 'vsp_strain_leader', name: '베스피드 스트레인 리더', role: '리더', w: 10, apl: 2, sv: '5+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['비행(FLY)', '중성자 충전', '교감 투구(무료 소모/3" 미션)', '교감 지휘(전략 0CP)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_TV.vspLeaderBlaster, W_TV.vspClaws]
        }],
        pool: [
          {
            key: 'vsp_oversight_drone', name: '감시 드론 (오버사이트)', role: '필수 드론', w: 5, apl: 2, sv: '2+', m: '8"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['비행(FLY)', '회피 드론(관통 무시·은폐엄폐 면역)', '공중 유도(6" 살상 5+·포화)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.vspDroneRam]
          },
          {
            key: 'vsp_longsting', name: '베스피드 롱스팅', role: '저격', w: 9, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['비행(FLY)', '중성자 충전', '중성자 파편(운용 시 D3)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.vspNeutronRailRifle, W_TV.vspClaws]
          },
          {
            key: 'vsp_shadestrain', name: '베스피드 셰이드스트레인', role: '은신 침투', w: 9, apl: 2, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['비행(FLY)', '중성자 충전', '유령 장비(은폐 6" 밖 면역)', '위장(관통 무시·치명 엄폐)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.vspNeutronSting, W_TV.vspNeutronGrenade, W_TV.vspClaws]
          },
          {
            key: 'vsp_skyblast', name: '베스피드 스카이블래스트', role: '폭발 화력', w: 9, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['비행(FLY)', '중성자 충전', '중성자 낙진(2" 내 적 D3)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.vspNeutronLauncher, W_TV.vspClaws]
          },
          {
            key: 'vsp_swarmguard', name: '베스피드 스웜가드', role: '화염 강습', w: 9, apl: 2, sv: '5+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['비행(FLY)', '스카이토치 강습(2AP +2" 비행 소사)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.vspFlamer, W_TV.vspClaws]
          },
          {
            key: 'vsp_warrior', name: '베스피드 워리어', role: '보병', w: 9, apl: 2, sv: '5+', m: '6"',
            duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['비행(FLY)', '중성자 충전', '전사의 본능(교감 미소모 시 정확 1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.vspNeutronBlaster, W_TV.vspClaws]
          }
        ]
      },

      // 3) XV26 스텔스 배틀슈트 (XV26 Stealth Battlesuits)
      xv26_stealth_battlesuits: {
        id: 'xv26_stealth_battlesuits', army: 'tau', name: 'XV26 스텔스 배틀슈트', eng: 'XV26 Stealth Battlesuits', tag: '타우 정찰슈트', color: '#d97706',
        minSize: 7, maxSize: 7, leaderMode: 'fixed',
        ruleSummary: '스텔스 필드(은폐 3" 밖 불가시·후퇴-1AP) · 카우욘(아군 구역 정확 1~3) · 드론 2기 동행',
        ruleText: 'XV26 샤스브레(필수) + MV75 마커 드론 + MV15 건 드론 + 4명 선택 (총 7명 · 퓨전 블래스터 최대 2정)',
        recommended: [
          'xv26_shasvre', 'xv26_marker_drone', 'xv26_gun_drone',
          'xv26_designator', 'xv26_liberator', 'xv26_lodestar', 'xv26_neutraliser'
        ],
        leaders: [{
          key: 'xv26_shasvre', name: 'XV26 샤스브레', role: '리더', w: 13, apl: 3, sv: '3+', m: '6"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['스텔스 필드', '카우욘', 'XV26 드론 컨트롤러', '대의(아군 2+ 전사 시 정확+1)'], customAlert: '', customCond: '' },
          slots: [{
            id: 'main', label: '주무장 (팀 내 퓨전 최대 2정)', selected: 'burst',
            options: [
              { id: 'burst', label: '버스트 캐논', weapons: [W_TV.xv26BurstCannon] },
              { id: 'fusion', label: '퓨전 블래스터', weapons: [W_TV.xv26FusionBlaster] }
            ]
          }],
          fixedWeapons: [W_TV.xv26PulsePistolRanged, W_TV.xv26PulsePistolMelee]
        }],
        pool: [
          {
            key: 'xv26_marker_drone', name: 'MV75 마커 드론', role: '필수 드론', w: 7, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['스텔스 필드', 'XV26 드론(처치 점수 제외)', '마커라이트(표적 중상)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.xv26DroneRam]
          },
          {
            key: 'xv26_gun_drone', name: 'MV15 건 드론', role: '필수 드론', w: 7, apl: 2, sv: '4+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['스텔스 필드', 'XV26 드론(처치 점수 제외)', '광자 유탄 발사기(1AP 이동-2")'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.xv26TwinPulseCarbine, W_TV.xv26DroneRam]
          },
          {
            key: 'xv26_designator', name: 'XV26 데지그네이터', role: '표적 지시', w: 12, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['스텔스 필드', '카우욘', '마커라이트(표적 중상)', '집중 마커라이트(1AP 명중+1)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'main', label: '주무장 (팀 내 퓨전 최대 2정)', selected: 'burst',
              options: [
                { id: 'burst', label: '버스트 캐논', weapons: [W_TV.xv26BurstCannon] },
                { id: 'fusion', label: '퓨전 블래스터', weapons: [W_TV.xv26FusionBlaster] }
              ]
            }],
            fixedWeapons: [W_TV.xv26Fists]
          },
          {
            key: 'xv26_infiltrator', name: 'XV26 인필트레이터', role: '침투병', w: 12, apl: 3, sv: '3+', m: '6"',
            duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['스텔스 필드', '카우욘', '은밀 프로토콜(은폐 대응 임무)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'main', label: '주무장 (팀 내 퓨전 최대 2정)', selected: 'burst',
              options: [
                { id: 'burst', label: '버스트 캐논', weapons: [W_TV.xv26BurstCannon] },
                { id: 'fusion', label: '퓨전 블래스터', weapons: [W_TV.xv26FusionBlaster] }
              ]
            }],
            fixedWeapons: [W_TV.xv26Fists]
          },
          {
            key: 'xv26_liberator', name: 'XV26 리버레이터', role: '폭발물', w: 12, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['스텔스 필드', '카우욘', '척탄병(수류탄 무료·명중+1)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'main', label: '주무장 (팀 내 퓨전 최대 2정)', selected: 'burst',
              options: [
                { id: 'burst', label: '버스트 캐논', weapons: [W_TV.xv26BurstCannon] },
                { id: 'fusion', label: '퓨전 블래스터', weapons: [W_TV.xv26FusionBlaster] }
              ]
            }],
            fixedWeapons: [W_TV.xv26EmpBomb, W_TV.xv26Fists]
          },
          {
            key: 'xv26_lodestar', name: 'XV26 로드스타', role: '비콘 · 차폐', w: 12, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['스텔스 필드', '카우욘', '전자채프 발사기(3" 관통무시·차폐)', '호밍 비콘(5+ +1CP)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'main', label: '주무장 (팀 내 퓨전 최대 2정)', selected: 'burst',
              options: [
                { id: 'burst', label: '버스트 캐논', weapons: [W_TV.xv26BurstCannon] },
                { id: 'fusion', label: '퓨전 블래스터', weapons: [W_TV.xv26FusionBlaster] }
              ]
            }],
            fixedWeapons: [W_TV.xv26Fists]
          },
          {
            key: 'xv26_neutraliser', name: 'XV26 뉴트럴라이저', role: '전자전', w: 12, apl: 3, sv: '3+', m: '6"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['스텔스 필드', '카우욘', '다중스펙트럼 센서(8" 인터럽트 질주/전환)', '시스템 교란(1/2AP 적 APL-1)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'main', label: '주무장 (팀 내 퓨전 최대 2정)', selected: 'burst',
              options: [
                { id: 'burst', label: '버스트 캐논', weapons: [W_TV.xv26BurstCannon] },
                { id: 'fusion', label: '퓨전 블래스터', weapons: [W_TV.xv26FusionBlaster] }
              ]
            }],
            fixedWeapons: [W_TV.xv26Fists]
          }
        ]
      },

      // 4) 헤른킨 예거 (Hernkyn Yaegirs)
      hernkyn_yaegirs: {
        id: 'hernkyn_yaegirs', army: 'votann', name: '헤른킨 예거', eng: 'Hernkyn Yaegirs', tag: '보탄 연맹', color: '#ea580c',
        minSize: 10, maxSize: 10, leaderMode: 'fixed',
        ruleSummary: '임기응변 포인트(APL+1 또는 D3+1 회복) · 대담한 탐험가(TP1 드롭존 4" 전진)',
        ruleText: '예거 세인(필수) + 9명 선택 (총 10명 · 워리어 외 스페셜리스트 각 1명)',
        recommended: [
          'hyg_theyn', 'hyg_bladekyn', 'hyg_bombast', 'hyg_gunner', 'hyg_ironbraek',
          'hyg_riflekyn', 'hyg_tracker', 'hyg_warrior', 'hyg_warrior', 'hyg_warrior'
        ],
        leaders: [{
          key: 'hyg_theyn', name: '예거 세인', role: '리더', w: 9, apl: 2, sv: '4+', m: '5"',
          triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['임기응변', '베테랑 모험가(TP2+ 임기응변+1)', '확고한 신념(전투 1회 1W 생존)'], customAlert: '', customCond: '' },
          slots: [], fixedWeapons: [W_TV.hygTheynBoltRevolver, W_TV.hygBoltShotgun, W_TV.hygTheynPlasmaKnife]
        }],
        pool: [
          {
            key: 'hyg_bladekyn', name: '예거 블레이드킨', role: '근접 암살', w: 8, apl: 2, sv: '4+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['임기응변', '추적자(은폐 돌격)', '꺾이지 않는 강인함(사망 직전 1타)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.hygThrowingPlasmaKnife, W_TV.hygDualPlasmaKnives]
          },
          {
            key: 'hyg_bombast', name: '예거 봄바스트', role: '쌍권총', w: 8, apl: 2, sv: '4+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['임기응변', '로트락 협상(전략 선제사격)', '대담한 살수(처치 시 2" APL-1)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.hygWroughtlockRevolvers, W_TV.hygFists]
          },
          {
            key: 'hyg_gunner', name: '예거 거너', role: '중화기', w: 8, apl: 2, sv: '4+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['임기응변', '양각대(미이동/대응 시 집요)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.hygApmLauncher, W_TV.hygFists]
          },
          {
            key: 'hyg_ironbraek', name: '예거 아이언브레이크', role: '공병 · 지뢰', w: 8, apl: 2, sv: '4+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['임기응변', '지뢰밭(5마커: HY-Pex 3+더미 2)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.hygBoltRevolver, W_TV.hygEntrencher]
          },
          {
            key: 'hyg_riflekyn', name: '예거 라이플킨', role: '저격', w: 8, apl: 2, sv: '4+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['임기응변', '위브베르케 망토(포화 무시·엄폐 강화)', '은폐 초탄(무성)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.hygMagnaCoilRifle, W_TV.hygFists]
          },
          {
            key: 'hyg_tracker', name: '예거 트래커', role: '추적 · 정찰', w: 8, apl: 2, sv: '4+', m: '5"',
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['임기응변', '전대역 바이저(6" 저밀도 색적·차폐 무시)', '추적 본능(6" 소진 적 맹공)'], customAlert: '', customCond: '' },
            slots: [], fixedWeapons: [W_TV.hygSinrHandbow, W_TV.hygThrowingHatchet, W_TV.hygHatchet]
          },
          {
            key: 'hyg_warrior', name: '예거 워리어', role: '보병', w: 8, apl: 2, sv: '4+', m: '5"',
            duplicate: true,
            triggers: { fnp: 0, dr: 0, deathCheck: false, ignoreInj: false, tags: ['임기응변', '용맹함(APL 다음운용 유지·4W 회복)'], customAlert: '', customCond: '' },
            slots: [{
              id: 'loadout', label: '무장 조합', selected: 'shotgun',
              options: [
                { id: 'shotgun', label: '볼트 샷건 & 피스트', weapons: [W_TV.hygBoltShotgun, W_TV.hygFists] },
                { id: 'revolver', label: '볼트 리볼버 & 플라즈마 나이프', weapons: [W_TV.hygBoltRevolver, W_TV.hygWarriorPlasmaKnife] }
              ]
            }],
            fixedWeapons: []
          }
        ]
      }
    },

    // --- 신규 팩션 전용 무기 특수 규칙 패턴 ---
    weaponRulePatterns: [
      { re: /^(?:중성자\s*파편|neutron\s+fragment)\*?$/i, fn: () => ({ title: '중성자 파편*', desc: '대상이 무력화되지 않고 공격 주사위가 1개 이상 해결되었다면 대상에게 중성자 파편 토큰 1개를 부여합니다. 토큰을 가진 적이 운용될 때마다 토큰 1개당 D3 피해를 입힙니다.' }) },
      { re: /^(?:중성자\s*폭격|neutron\s+bombardment)\*?$/i, fn: () => ({ title: '중성자 폭격*', desc: '주요 대상의 장악 범위(1") 내에 중성자 낙진 마커 1개를 배치합니다. 적이 운용 중 마커 2" 이내에 들어가면 운용당 1회 D3 피해를 입힙니다.' }) },
      { re: /^(?:스카이토치|skytorch)\*?$/i, fn: () => ({ title: '스카이토치*', desc: '스카이토치 강습(2AP) 전용 프로필입니다. 이동 출발지~도착지 사이 수평 구역(고지 아래 제외)의 모든 요원을 엄폐·차폐 없이 먼 순서부터 사격합니다.' }) },
      { re: /^(?:양각대|bipod)\*?$/i, fn: () => ({ title: '양각대*', desc: '이번 운용 중 이동하지 않았거나 대응(Counteract) 중 사격할 때 집요(Ceaseless)를 얻습니다. 사격 후 이동은 제한되지 않습니다.' }) }
    ],

    // --- 유닛 특성 & 배너 규칙 팝업 사전 (TRAIT_GLOSSARY) ---
    traits: {
      // Pathfinders
      '마커라이트': '패스파인더 핵심 규칙 (26.11 에라타): 적 1명당 최대 5개 누적(적이 운용 중 이동 시 1회 1개 제거). 아군 사격 시(퓨전 수류탄 제외) 누적 적용 — 1개: 포화·균형 / 2개: 명중 +1(최대 3+) / 3개: 차폐 무시 / 4개: 저밀도 색적 / 5개: 8" 이내 색적(Seek).',
      '마커라이트(1AP)': '1 AP 행동(적 장악 범위 밖): 시야 내 적 1명에게 마커라이트 토큰 1개를 부여합니다. (MV7 마커 드론은 2개, MB3 리콘 드론은 3" 내 시야 확보 적에게도 광역 부여)',
      '전쟁의 기술(몬트카/카우욘)': '샤스우이 전략 갬빗(전장 생존 시): 몬트카(이번 TP 아군 패스파인더 이동력 +1") 또는 카우욘(은폐 상태 아군 운용 중 무료 마커라이트 1회) 중 택1. 각 전술은 전투당 1회만 사용 가능합니다.',
      '전쟁의 기술': '샤스우이 전략 갬빗: 전투 중 몬트카(이동 +1")와 카우욘(은폐 무료 마커라이트)을 각 1회씩 선택해 발동합니다.',
      '수류탄 전문가(명중+1)': '어썰트 그레네디어 고유 능력: 공용 장비 한도를 소모하지 않고 프래그·크랙 수류탄을 사용할 수 있으며, 사용 시 명중 수치가 +1 향상(3+)됩니다.',
      '베테랑(몬트카↔카우욘 전환)': '블러디드 고유 능력: 이번 TP에 전쟁의 기술로 몬트카가 선언되었으면 운용 중 카우욘을, 카우욘이 선언되었으면 몬트카를 대신 적용할 수 있습니다.',
      '시그널(6" APL+1)': '컴스 스페셜리스트 지원 행동(1 AP): 시야 및 6" 이내 다른 아군 패스파인더 1명의 APL을 다음 운용 종료 시까지 +1 증가시킵니다.',
      '드론 제어(드론 이동+2"·구원 0CP)': '드론 컨트롤러 생존 시 아군 모든 드론의 이동력이 +2"(8") 증가하며, [구원 프로토콜] 총력전 플로이 비용이 0 CP로 감소합니다.',
      '원격 조종(1AP)': '드론 컨트롤러 고유 행동(1 AP): 아군 드론 1기에게 즉시 무료 행동 1회 수행 명령(이동 최대 2" · 드론 행동 제한 무시 · 운용당 여러 번 가능하나 동일 드론 동일 행동 반복 불가).',
      '관성 댐퍼(명중 악화 무시)': '마크스맨 고유 능력: 마크스맨 레일 라이플의 명중 수치(3+)에 대한 모든 악화(부상 등) 변화를 무시합니다.',
      '메디킷(2D3)': '메디컬 테크니션 고유 행동(1 AP): 장악 범위 내 아군 패스파인더(드론 제외) 1명의 잃은 체력을 최대 2D3 회복합니다.',
      '시스템 교란(적 APL-1)': '트랜스펙트럴 인터피어런스 고유 행동(1 AP · 은폐/근접 불가): 시야 내 적 1명의 APL을 다음 운용 종료 시까지 -1 감소시킵니다.',
      '다차원 시야(차폐 무시)': '트랜스펙트럴 인터피어런스 상시 능력: 이 요원이 사격할 때 대상 적은 차폐(Obscured) 상태가 될 수 없습니다.',
      '특수화기(최대 2)': '웨폰스 엑스퍼트는 킬팀에 최대 2명까지 편성할 수 있으며 이온 라이플 또는 레일 라이플을 장착합니다.',
      '최전선의 용기(근접 마커·후퇴-1AP)': '샤스라 고유 능력: 적 장악 범위 내에서도 마커라이트 행동을 수행할 수 있으며, 후퇴(Fall Back) 행동 비용이 1 AP 감소(1 AP)합니다.',
      '드론': '타우 드론 공통 규칙: 지정된 전투/이동 행동만 수행 가능(임무 행동 불가), 목표물 통제 시 APL -1 취급, 데이터카드 외 무기 사용 불가, 상단 원반을 머리로 시야 판정.',
      '드론(2슬롯)': 'MB3 리콘 드론은 로스터 편성 시 2명의 슬롯을 차지하는 중형 화력·정찰 드론입니다. (W 12, APL 3, 버스트 캐논 탑재)',
      '정밀 분석(3" 광역 마커)': 'MB3 리콘 드론 고유 능력: 마커라이트 행동 수행 시 지정한 적의 3" 이내 및 시야에 들어오는 다른 모든 적에게도 마커라이트 토큰 1개씩을 동시 부여합니다.',
      '방호 생성기(관통 무시·일반1무시·구원 0CP)': 'MV4 실드 드론 고유 능력: 사격 피격 시 관통(Piercing) 무시, TP당 1회 일반 피해 1개 무효화, 이 드론을 지정한 [구원 프로토콜]은 0 CP.',
      '고출력 마커(토큰 2개)': 'MV7 마커 드론 고유 능력: 마커라이트 행동 수행 시 대상에게 토큰을 1개가 아닌 2개 부여합니다.',
      '펄스 가속기(3" 살상 5+·중상)': 'MV31 펄스 액셀러레이터 드론 고유 행동(1 AP): 다음 운용 시작(또는 무력화) 전까지 3" 내 아군 패스파인더의 펄스 무기 사격에 살상 5+와 중상(Severe)을 부여합니다.',
      '중력 억제기(6" 이동+2"·근접명중-1)': 'MV33 그라브-인히비터 드론 상시 오라: 시야 및 6" 이내 적은 이동(질주 제외) 시 거리가 +2" 추가 소모되고, 근접전/반격 시 명중 수치가 1 악화(부상과 누적!)됩니다.',

      // Vespid Stingwings
      '교감': '베스피드 스팅윙 핵심 규칙 (26.10 에라타): 전략 단계 준비 시 교감 포인트 D3(+감시 드론 생존 시 +1)를 획득하며 이전 TP 포인트가 이월·누적됩니다! 감시 드론 외 요원은 ① 8" 초과/최근접 외 사격, ② 최근접 외 돌격, ③ 마커 획득·미션 행동(돌파/해치 제외), ④ 사격 공격 주사위 1개 재굴림 시 각 1pt 소모.',
      '중성자 충전': '베스피드 스팅윙 핵심 규칙: 아군 베스피드가 이동하거나 비행(FLY)을 수행하면 해당 TP 종료 시까지 중성자 무기(블래스터·레일·스팅·수류탄·유탄발사기)에 관통 1(Piercing 1)이 부여됩니다.',
      '비행(FLY)': '베스피드 이동 규칙: 이동 행동 시 수평 이동력(질주 3", 돌격 추가 거리 없음) 완전 내부의 배치 가능한 지점으로 순간 이동합니다. 밀폐전 벽/해치 통과 불가.',
      '교감 투구(무료 소모/3" 미션)': '스트레인 리더 고유 능력(운용당 1회): 교감 포인트 1pt를 무료로 소모하거나, 1pt를 소모해 3" 내 다른 아군 베스피드 1명이 즉시 무료 1AP 미션 행동을 수행하게 합니다(미션 행동용 교감 1pt 별도 소모).',
      '교감 지휘(전략 0CP)': '스트레인 리더 고유 능력: 편성 시 전략 플로이 1종을 지정해 두면, 리더가 전장에 있고 적 장악 범위 밖인 동안 해당 전략 플로이를 0 CP로 발동합니다.',
      '회피 드론(관통 무시·은폐엄폐 면역)': '감시 드론 고유 능력: 교감 제약 면제, 관통 규칙 무시, 은폐+엄폐 시 2" 초과에서 유효 대상 지정 불가(색적·고지 무시), 목표물 통제 APL -1.',
      '공중 유도(6" 살상 5+·포화)': '감시 드론 지원 행동(1 AP): 다음 운용 시작 전까지 드론 6" 내 아군 베스피드가 드론 시야 내 적을 사격할 때 원거리 무기에 살상 5+와 포화(Saturate)를 부여합니다.',
      '중성자 파편(운용 시 D3)': '롱스팅 무기 효과: 중성자 레일 라이플로 피해를 입은(주사위 해결) 적에게 파편 토큰을 부착하며, 해당 적이 운용될 때마다 토큰당 D3 피해를 입힙니다.',
      '유령 장비(은폐 6" 밖 면역)': '셰이드스트레인 고유 능력: 은폐 명령 상태일 때 적은 6" 이내로 접근하지 않으면 유효 대상으로 지정할 수 없습니다(폭발 2차 대상 제외).',
      '위장(관통 무시·치명 엄폐)': '셰이드스트레인 고유 능력: 유효 대상으로 사격 피격 시 관통 규칙을 무시하고 모든 엄폐 방호를 결정적 성공으로 보전합니다.',
      '중성자 낙진(2" 내 적 D3)': '스카이블래스트 고유 능력: 중성자 유탄으로 설치한 낙진 마커 2" 이내에 들어온 적에게 운용당 1회 D3 피해를 입힙니다.',
      '스카이토치 강습(2AP +2" 비행 소사)': '스웜가드 고유 행동(2 AP · 은폐/근접 불가): 이동력 +2"(8") 비행 재배치 후 출발지~도착지 사이 경로의 모든 요원에게 엄폐·차폐 무시 화염 소사를 퍼붓습니다.',
      '전사의 본능(교감 미소모 시 정확 1)': '베스피드 워리어 고유 능력: 사격 중 교감 포인트를 소모하지 않았다면 중성자 블래스터에 정확 1(Accurate 1)이 부여됩니다.',

      // XV26 Stealth Battlesuits
      '스텔스 필드': 'XV26 핵심 규칙: 은폐 명령 상태인 아군 XV26(드론 포함)은 3" 초과 거리의 적에게 아예 시야가 잡히지 않으며(모든 규칙에 우선), 은폐 상태에서 후퇴(Fall Back) 비용이 1 AP 감소(1 AP)합니다.',
      '카우욘': 'XV26 핵심 규칙: 아군 XV26이 적을 사격할 때 적 위치에 따라 원거리 무기에 정확 X 부여 — 아군 진영 3" 이내: 정확 1 / 아군 진영 내부: 정확 2 / 아군 드롭존 3" 이내: 정확 3.',
      'XV26 드론 컨트롤러': 'XV26 샤스브레 전략 갬빗(전장 생존 시): 아군 XV26 드론 1기를 지정해 다음 운용 종료 시까지 드론 행동 제한과 목표물 통제 APL -1 페널티를 무시합니다.',
      '대의(아군 2+ 전사 시 정확+1)': 'XV26 샤스브레 고유 능력: 샤스브레 생존 중 아군 XV26(드론 제외) 2명 이상이 무력화되었다면, 카우욘 정확 X(최소 정확 1 충족 시) 수치를 +1 추가(최대 정확 3)합니다.',
      'XV26 드론(처치 점수 제외)': 'MV75/MV15 드론 규칙: 지정 행동만 가능·목표물 통제 APL -1이며, 상대의 처치(Kill) 임무와 탈출/생존 승점 계산에서 완전히 제외됩니다.',
      '마커라이트(표적 중상)': '데지그네이터 & MV75 마커 드론 상시 능력: 이 요원의 유효 대상이거나 시야 내 매복 마커 2" 이내인 적은 표식 상태가 되며, 아군 XV26이 사격 시 중상(Severe)을 얻습니다.',
      '집중 마커라이트(1AP 명중+1)': '데지그네이터 고유 행동(1 AP · 26.10 에라타): 시야 내 적 1명을 지정하면 이번 TP 1회 아군 XV26이 데이터카드 원거리 무기로 사격 시 명중 +1 향상(4+→3+)됩니다.',
      '광자 유탄 발사기(1AP 이동-2")': 'MV15 건 드론 고유 행동(1 AP): 시야 내 적 1명에게 D6을 굴려 3+이면 다음 운용 종료 시까지 이동력 -2" 감소시킵니다.',
      '은밀 프로토콜(은폐 대응 임무)': '인필트레이터 고유 능력: 명령과 무관하게 대응(Counteract)할 수 있습니다. 은폐 상태로 대응할 때는 마커 획득/배치 및 미션 행동만 수행 가능합니다.',
      '척탄병(수류탄 무료·명중+1)': '리버레이터 고유 능력: 공용 장비 한도를 소모하지 않고 프래그·크랙·연막·섬광탄을 사용할 수 있으며, 프래그/크랙 사용 시 명중 +1 향상(3+)됩니다.',
      '전자채프 발사기(3" 관통무시·차폐)': '로드스타 고유 반응(TP당 1회 · 적 장악 범위 밖): 적이 아군(드론 제외)을 사격 지정 시, 로드스타 시야·3" 이내이며 공격자 2" 초과 아군은 관통 무시 및 차폐 적용!',
      '호밍 비콘(5+ +1CP)': '로드스타 고유 능력 (에라타 반영): 호밍 비콘 마커를 운반·배치합니다. 전략 단계 준비 시 비콘이 전장에 배치되어 있으면 D6(+6" 내 목표물 수) 굴려 5+ 시 +1 CP 획득!',
      '다중스펙트럼 센서(8" 인터럽트 질주/전환)': '뉴트럴라이저 지원 반응(TP당 1회 · 26.10 에라타): 상대가 8" 내 적을 운용하려 할 때, 뉴트럴라이저 3" 내 아군 XV26 전원이 즉시 무료 질주(적 3" 밖 종료) 또는 명령 전환!',
      '시스템 교란(1/2AP 적 APL-1)': '뉴트럴라이저 고유 행동(1 AP, 은폐 시 2 AP): 시야 내 적 1명의 APL을 다음 운용 종료 시까지 -1 감소시킵니다.',

      // Hernkyn Yaegirs
      '임기응변': '헤른킨 예거 핵심 규칙: TP2부터 전략 단계 준비 시 적 장악 범위 밖 생존 아군 수에 따라 포인트 획득(5명 이상 2pt / 1~4명 1pt, 세인 +1pt · TP 종료 시 소멸). 아군 운용 중(적 장악 범위 밖) 1pt 소모해 APL +1 또는 체력 D3+1 회복!',
      '대담한 탐험가': '헤른킨 예거 TP1 전략 갬빗: 아군 드롭존 완전 내부에 있는 모든 예거가 즉시 무료 재배치 이동을 수행해 드롭존 4" 완전 내부까지 전진합니다.',
      '베테랑 모험가(TP2+ 임기응변+1)': '예거 세인 고유 능력: TP2부터 전략 단계 준비 시 세인이 전장에 있고 적 장악 범위 밖이라면 임기응변 포인트 +1을 추가 획득합니다.',
      '확고한 신념(전투 1회 1W 생존)': '예거 세인 고유 생존기: 전투 중 최초로 무력화될 때 무력화되지 않고 체력 1W로 생존하며 해당 행동의 남은 모든 공격 주사위(아군 포함)를 즉시 폐기합니다.',
      '추적자(은폐 돌격)': '예거 블레이드킨 고유 능력: 은폐 명령 상태에서도 돌격(Charge) 행동을 수행할 수 있습니다.',
      '꺾이지 않는 강인함(사망 직전 1타)': '예거 블레이드킨 고유 능력: 근접전(Fight) 중 무력화되면 제거되기 전 미해결 성공 주사위 1개로 적을 1회 타격하고 쓰러집니다.',
      '로트락 협상(전략 선제사격)': '예거 봄바스트 전략 갬빗: 전략 단계에 즉시 무료 사격 행동을 수행합니다(필요 시 명령을 교전으로 전환 가능).',
      '대담한 살수(처치 시 2" APL-1)': '예거 봄바스트 고유 능력: 로트락 리볼버로 적을 무력화할 때 그 적의 시야·2" 이내 다른 각 적마다 D6을 굴려 적 APL 초과 시 다음 운용 끝까지 APL -1.',
      '양각대(미이동/대응 시 집요)': '예거 거너 APM 런처 규칙: 이번 운용에 이동하지 않았거나 대응 사격 시 집요(Ceaseless) 부여. 사격 후 이동은 자유롭게 가능합니다.',
      '지뢰밭(5마커: HY-Pex 3+더미 2)': '예거 아이언브레이크 고유 규칙: 전투 전 HY-Pex 지뢰 3개 + 더미 2개를 뒤집어 배치(>2" 마커/출입구, >6" 적 드롭존·지뢰 간). 적이 밟으면 3 피해 + D6(<적 SV 시 눈만큼 추가 피해) 및 행동 즉시 강제 종료! 준비 시 1" 내 지뢰 1개 재장전 가능.',
      '위브베르케 망토(포화 무시·엄폐 강화)': '예거 라이플킨 고유 방어: 사격 피격 시 포화(Saturate)를 무시하며, 엄폐 방호 보전 시 추가 엄폐 방호 +1 또는 엄폐 방호 1개를 결정적 성공으로 승격(고지 강화 엄폐와 비중복).',
      '전대역 바이저(6" 저밀도 색적·차폐 무시)': '예거 트래커 고유 능력: 6" 이내 적 사격 시 무기에 저밀도 색적(Seek Light)을 얻고 대상 적은 차폐 상태가 될 수 없습니다.',
      '추적 본능(6" 소진 적 맹공)': '예거 트래커 고유 능력: 6" 이내 소진(Expended)된 적을 사격하거나 근접전할 때 무기에 맹공(Punishing)을 얻습니다.',
      '용맹함(APL 다음운용 유지·4W 회복)': '예거 워리어 고유 강화: 임기응변 포인트 사용 시 APL +1 효과가 다음 운용 시작 시까지 유지되며, 체력 회복량이 D3+1 대신 최대 4W로 고정 강화됩니다.'
    },

    // --- 팩션 배너 옵션 1줄 요약 ---
    optionSummaries: {
      '몬트카': '이번 TP 아군 패스파인더 이동력 +1" 증가 (전투당 1회)',
      '카우욘': '이번 TP 은폐 상태 아군 패스파인더 운용 중 무료 마커라이트 1회 (전투당 1회)'
    },

    // --- 교전 공격·방어 인터랙티브 특성 (FACTION_COMBAT_ABILITIES) ---
    combatAbilities: [
      // Pathfinders
      {
        id: 'pf_shield_ignore_norm', factionId: 'pathfinders', phase: 'damage', mode: 'ranged',
        name: 'MV4 실드 드론: 방호 생성기 (일반 피해 1 무시)',
        effect: '사격으로 들어오는 일반 성공 공격 주사위 1개의 피해를 완전히 무시합니다.',
        restriction: 'MV4 실드 드론 본인 · 전환점당 1회 · 일반 피해 1개 한정',
        maxPerTp: 1,
        match: (ctx) => ctx.op && (ctx.op.tplKey === 'pf_shield_drone' || String(ctx.op.name || '').includes('실드 드론')) && (ctx.dmgInfo ? ctx.dmgInfo.normalHits > 0 : ctx.dmg > 0),
        apply: (ctx) => {
          markTpUsed(ctx.team, 'pf_shield_ignore_norm');
          const cut = ctx.dmgInfo && ctx.dmgInfo.normDmgVal ? ctx.dmgInfo.normDmgVal : Math.min(ctx.dmg, 3);
          ctx.reduceDmg(cut, `방호 생성기 발동! 일반 공격 피해 1개(-${cut} 피해) 무효화`);
        }
      },
      {
        id: 'pf_saviour_redirect', factionId: 'pathfinders', phase: 'defense', mode: 'ranged',
        name: '구원 프로토콜 (3" 내 드론 대신 피격)',
        effect: '폭발·격류 외 사격 피격 시 시야·3" 이내 아군 드론으로 표적을 즉시 전환합니다. (드론 컨트롤러 생존 또는 MV4 실드 드론 지정 시 0 CP)',
        restriction: '드론 제외 아군 피격 시 · 시야·3" 이내 아군 드론 생존 · 폭발/격류 제외',
        confirmQuestion: '시야 및 3" 이내에 아군 드론이 있습니까? (폭발/격류 무기 제외) 구원 프로토콜로 대상을 전환하시겠습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && !isPfDrone(ctx.op) && (ctx.team.operatives || []).some(o => o.currentWounds > 0 && isPfDrone(o)),
        apply: (ctx) => {
          const shield = (ctx.team.operatives || []).find(o => o.currentWounds > 0 && (o.tplKey === 'pf_shield_drone' || String(o.name || '').includes('실드 드론')));
          const drone = shield || (ctx.team.operatives || []).find(o => o.currentWounds > 0 && isPfDrone(o));
          if (drone && combat) {
            combat.targetId = drone.id;
            const ctrlAlive = (ctx.team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'pf_drone_ctrl');
            const free = ctrlAlive || drone.tplKey === 'pf_shield_drone';
            if (!free && ctx.team.cp > 0) ctx.team.cp = Math.max(0, ctx.team.cp - 1);
            toast(`구원 프로토콜 발동 (${free ? '0 CP' : '-1 CP'})! 표적이 [${drone.name}]으로 전환됨`);
          }
        }
      },

      // Vespid Stingwings
      {
        id: 'vsp_communion_reroll', factionId: 'vespid_stingwings', phase: 'attack', mode: 'ranged',
        name: '교감: 공격 주사위 1개 재굴림 (-1pt)',
        effect: '교감 포인트 1pt를 소모해 실패한 사격 공격 주사위 1개를 다시 굴립니다. (사격 시퀀스당 1회)',
        restriction: '감시 드론 제외 · 교감 포인트 1pt 이상 보유 시 · 사격당 1회',
        maxPerTp: null,
        match: (ctx) => {
          if (!ctx.op || isVspDrone(ctx.op) || !combat) return false;
          const st = extGetStore(ctx.team);
          return (st.vspCommunion || 0) > 0 && !combat.vspCommRerollUsed && combat.atkDice.some(d => !d.auto && d.res === 'miss');
        },
        apply: (ctx) => {
          const st = extGetStore(ctx.team);
          st.vspCommunion = Math.max(0, (st.vspCommunion || 0) - 1);
          combat.vspCommRerollUsed = true;
          const idx = combat.atkDice.findIndex(d => !d.auto && d.res === 'miss');
          if (idx >= 0 && typeof rerollAttackDie === 'function') {
            rerollAttackDie(idx);
            toast(`교감 재굴림 (-1pt · 잔여 ${st.vspCommunion}pt)!`);
          }
        }
      },
      {
        id: 'vsp_aerial_agility_save', factionId: 'vespid_stingwings', phase: 'damage', mode: 'ranged',
        name: '공중 기동성: 5+ 일반 피해 1개 회피',
        effect: '1D6을 굴려 5 이상이면 들어오는 일반 공격 주사위 1개의 피해를 무시합니다. (사격당 최대 1개)',
        restriction: '전략 플로이 [공중 기동성] 활성 중 · 적이 이동·배치·대응/인터럽트 사격 시',
        confirmQuestion: '사격한 적이 이번 운용 중 이동/배치되었거나 대응·인터럽트 사격 중입니까? 공중 기동성(5+) 판정을 굴리시겠습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.team && Array.isArray(ctx.team.activeStratPloys) && ctx.team.activeStratPloys.includes('vsp_s2') && (ctx.dmgInfo ? ctx.dmgInfo.normalHits > 0 : ctx.dmg > 0),
        apply: (ctx) => {
          const r = rollD6();
          if (r >= 5) {
            const cut = ctx.dmgInfo && ctx.dmgInfo.normDmgVal ? ctx.dmgInfo.normDmgVal : Math.min(ctx.dmg, 3);
            ctx.reduceDmg(cut, `공중 기동성 1D6=${r} (5+ 성공)! 일반 피해 1개(-${cut}) 회피`);
          } else {
            toast(`공중 기동성 1D6=${r} (5+ 실패)`);
          }
        }
      },
      {
        id: 'vsp_shadestrain_crit_cover', factionId: 'vespid_stingwings', phase: 'defense', mode: 'ranged',
        name: '셰이드스트레인: 위장 (치명 엄폐 방호)',
        effect: '사격 피격 시 관통을 무시하고 엄폐 방호를 결정적 방호(치명 성공)로 보전합니다.',
        restriction: '셰이드스트레인 본인 · 유효 대상 & 엄폐 상태일 때 상시',
        maxPerTp: null,
        match: (ctx) => ctx.op && (ctx.op.tplKey === 'vsp_shadestrain' || String(ctx.op.name || '').includes('셰이드스트레인')) && combat && combat.cover,
        apply: () => {
          if (combat) {
            combat.pierceReduction = (combat.pierceReduction || 0) + 9;
            combat.promoteDefSaveToCrit = (combat.promoteDefSaveToCrit || 0) + 1;
            toast('셰이드스트레인 위장 발동! 관통 무시 + 엄폐 방호 치명 승격');
          }
        }
      },

      // XV26 Stealth Battlesuits
      {
        id: 'xv26_electrochaff_def', factionId: 'xv26_stealth_battlesuits', phase: 'defense', mode: 'ranged',
        name: '로드스타: 전자채프 발사기 (관통 무시·차폐)',
        effect: '이번 사격 행동 끝까지 로드스타 시야·3" 이내이며 공격자 2" 초과 아군은 관통 규칙을 무시하고 차폐(Obscured) 상태가 됩니다.',
        restriction: '로드스타 생존(적 장악 범위 밖) · 드론 제외 아군 피격 시 · 전환점당 1회',
        confirmQuestion: '로드스타가 적 장악 범위 밖이며 피격 아군이 로드스타 3"·시야 내(공격자 2" 초과)에 있습니까?',
        maxPerTp: 1,
        match: (ctx) => ctx.op && !isXv26Drone(ctx.op) && (ctx.team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'xv26_lodestar'),
        apply: (ctx) => {
          markTpUsed(ctx.team, 'xv26_electrochaff_def');
          if (combat) {
            combat.pierceReduction = (combat.pierceReduction || 0) + 9;
            combat.obscured = true;
            if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
            toast('전자채프 발사기 발동! 관통 무시 + 차폐 적용 (TP당 1회)');
          }
        }
      },
      {
        id: 'xv26_saviour_redirect', factionId: 'xv26_stealth_battlesuits', phase: 'defense', mode: 'ranged',
        name: '구원 프로토콜 (3" 내 XV26 드론 대신 피격)',
        effect: '1 CP를 소모해 폭발·격류 외 사격 표적을 시야·3" 이내 아군 XV26 드론으로 전환합니다.',
        restriction: '드론 제외 XV26 피격 시 · 1 CP · 시야·3" 이내 아군 드론 생존',
        confirmQuestion: '시야·3" 이내에 아군 XV26 드론이 있습니까? 1 CP로 구원 프로토콜을 발동하시겠습니까?',
        maxPerTp: null,
        match: (ctx) => ctx.op && !isXv26Drone(ctx.op) && (ctx.team.cp || 0) >= 1 && (ctx.team.operatives || []).some(o => o.currentWounds > 0 && isXv26Drone(o)),
        apply: (ctx) => {
          const drone = (ctx.team.operatives || []).find(o => o.currentWounds > 0 && isXv26Drone(o));
          if (drone && combat) {
            ctx.team.cp = Math.max(0, (ctx.team.cp || 0) - 1);
            combat.targetId = drone.id;
            toast(`구원 프로토콜 발동 (-1 CP)! 표적이 [${drone.name}]으로 전환됨`);
          }
        }
      },

      // Hernkyn Yaegirs
      {
        id: 'hyg_theyn_conviction', factionId: 'hernkyn_yaegirs', phase: 'damage', mode: 'any',
        name: '예거 세인: 확고한 신념 (1W 생존)',
        effect: '전투 중 최초로 무력화될 때 무력화되지 않고 체력 1W로 살아남으며, 남은 모든 공격 주사위를 즉시 폐기합니다.',
        restriction: '예거 세인 본인 · 전투당 1회 · 현재 체력 이상 치명적 피해 시',
        maxPerTp: 1,
        match: (ctx) => {
          if (!ctx.op || (ctx.op.tplKey !== 'hyg_theyn' && !String(ctx.op.name || '').includes('세인'))) return false;
          const st = extGetStore(ctx.team);
          return !st.hygConvictionUsed && ctx.dmg >= ctx.op.currentWounds;
        },
        apply: (ctx) => {
          const st = extGetStore(ctx.team);
          st.hygConvictionUsed = true;
          markTpUsed(ctx.team, 'hyg_theyn_conviction');
          const maxAllow = Math.max(0, ctx.op.currentWounds - 1);
          const cut = Math.max(0, ctx.dmg - maxAllow);
          ctx.reduceDmg(cut, `확고한 신념 발동! 예거 세인이 1W로 생존 (잔여 공격 주사위 전부 폐기)`);
        }
      },
      {
        id: 'hyg_tough_survivalists_cut', factionId: 'hernkyn_yaegirs', phase: 'damage', mode: 'any',
        name: '강인한 생존자: 첫 피해 절반 경감 (최소 2)',
        effect: '이번 TP 해당 요원에게 최초로 피해를 주는 공격 주사위 1개의 피해를 절반(올림, 최소 2)으로 경감합니다.',
        restriction: '전략 플로이 [강인한 생존자] 활성 중 · 요원별 전환점당 1회',
        maxPerTp: 1, perOp: true,
        match: (ctx) => ctx.team && Array.isArray(ctx.team.activeStratPloys) && ctx.team.activeStratPloys.includes('hyg_s3') && ctx.dmg >= 3,
        apply: (ctx) => {
          markTpUsed(ctx.team, `hyg_tough_survivalists_cut_${ctx.op.id}`);
          const singleHit = ctx.dmgInfo
            ? (ctx.dmgInfo.critHits > 0 ? ctx.dmgInfo.critDmgVal : ctx.dmgInfo.normDmgVal)
            : ctx.dmg;
          const halved = Math.max(2, Math.ceil(singleHit / 2));
          const cut = Math.max(0, singleHit - halved);
          ctx.reduceDmg(cut, `강인한 생존자 발동! 첫 타격 ${singleHit} → ${halved} (-${cut} 경감)`);
        }
      },
      {
        id: 'hyg_riflekyn_cloak', factionId: 'hernkyn_yaegirs', phase: 'defense', mode: 'ranged',
        name: '라이플킨: 위브베르케 망토 (포화 무시·엄폐 강화)',
        effect: '상대의 포화(Saturate)를 무시하고, 엄폐 방호 보전 시 추가 엄폐 방호 +1(총 2개)을 보전합니다.',
        restriction: '예거 라이플킨 본인 · 사격 피격 시 상시 (고지 강화 엄폐와 비중복)',
        maxPerTp: null,
        match: (ctx) => ctx.op && (ctx.op.tplKey === 'hyg_riflekyn' || String(ctx.op.name || '').includes('라이플킨')) && combat && combat.cover,
        apply: () => {
          if (combat) {
            combat.ignoreSaturate = true;
            combat.extraCoverSaves = (combat.extraCoverSaves || 0) + 1;
            toast('위브베르케 망토 발동! 포화 무시 + 추가 엄폐 방호 +1');
          }
        }
      },
      {
        id: 'hyg_no_kin_left_atk', factionId: 'hernkyn_yaegirs', phase: 'attack', mode: 'any',
        name: '동족을 남기지 않는다 (실패→성공 / 성공→치명)',
        effect: '전사한 동족 마커 3" 이내 공격 시 실패 주사위 1개를 일반 성공으로 보전하거나, 실패가 없으면 일반 성공 1개를 결정적 성공으로 승격합니다.',
        restriction: '전사한 동족 마커 배치됨 & 3" 이내 사격·근접·반격 시',
        confirmQuestion: '이 요원이 전사한 동족(Fallen Kin) 마커 3" 이내에 있습니까?',
        maxPerTp: null,
        match: (ctx) => {
          const st = extGetStore(ctx.team);
          return !!(st.hygFallenKinPlaced && combat && combat.atkDice && combat.atkDice.some(d => !d.auto && !d.discarded && (d.res === 'miss' || d.res === 'hit')));
        },
        apply: () => {
          if (!combat) return;
          const hit = combat.atkDice.find(d => !d.auto && !d.discarded && d.res === 'hit');
          const miss = combat.atkDice.find(d => !d.auto && !d.discarded && d.res === 'miss');
          if (miss) {
            miss.res = 'hit'; miss.promotedRes = 'hit'; miss.rerolled = true;
            toast('동족을 남기지 않는다 발동! 실패 1개 → 일반 성공 보전');
          } else if (hit) {
            hit.res = 'crit'; hit.promotedRes = 'crit'; hit.rerolled = true;
            toast('동족을 남기지 않는다 발동! 일반 성공 1개 → 결정적 성공 승격');
          }
          if (combat.mode === 'ranged') {
            if (typeof applyObscuredModifier === 'function') applyObscuredModifier();
            if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
          }
        }
      }
    ],

    // --- 아키타입 (Approved Ops) ---
    archetypes: {
      pathfinders: ['infiltration', 'recon'],
      vespid_stingwings: ['recon', 'seek_destroy'],
      xv26_stealth_battlesuits: ['infiltration', 'recon'],
      hernkyn_yaegirs: ['infiltration', 'seek_destroy']
    },

    // --- 팩션 입문 가이드 ---
    guides: {
      pathfinders: {
        tags: ['#마커라이트', '#레일화력', '#드론시너지'],
        concept: '마커라이트 표적 지시와 초장거리 레일·펄스 화력으로 전장을 해체하는 타우 제국 정예 정찰대.',
        tactics: '전투의 핵심은 [마커라이트] 누적입니다. MV7 마커 드론(2개)과 MB3 리콘 드론(3" 광역)으로 핵심 적에게 마커를 2~3개 쌓아두면, 4+ 명중의 레일 라이플·이온 라이플이 3+ 명중·포화·균형·차폐 무시의 괴물 화력으로 탈바꿈합니다. [전쟁의 기술(몬트카/카우욘)]을 결정적 턴에 선언하고, [드론 컨트롤러]와 [MV4 실드 드론]의 0 CP 구원 프로토콜로 특수화기 요원을 지켜내세요.',
        strengths: '11~12명의 풍부한 운용 수와 압도적인 원거리 사격 화력(레일·이온·펄스), 그리고 6종 전용 드론의 유틸리티로 사격전과 정찰 임무에서 최상위권 성능을 발휘합니다.',
        caution: '기본 방호 5+·체력 7W의 유리 대포이며 근접전이 매우 약합니다. [MV33 그라브-인히비터 드론]과 [영거리 일제사격]으로 적 돌격 타이밍을 끊어주지 않으면 순식간에 전열이 무너집니다.',
        recommend: '표적 지시 → 집중 화력이라는 타우 특유의 전술적 콤보를 좋아하고, 다양한 드론과 스페셜리스트 조합을 즐기는 분께 추천합니다.'
      },
      vespid_stingwings: {
        tags: ['#전원비행', '#중성자화력', '#교감포인트'],
        concept: '전원 비행(FLY) 기동력과 중성자 궤멸·관통 화력으로 3차원 전장을 유린하는 타우 제국 공중 보조군.',
        tactics: '모든 요원이 [비행(FLY)]으로 고지와 지형을 자유롭게 넘나들며, 이동/비행만 해도 중성자 무기에 [관통 1]이 자동 부여되는 [중성자 충전]이 핵심입니다. [교감 포인트]는 매 턴 D3(+감시 드론 1)씩 누적·이월되므로 초반에 아껴두었다가 원거리 정밀 사격이나 미션 행동에 투자하세요. [감시 드론]의 6" 살상 5+·포화 지원과 [스웜가드]의 스카이토치 강습으로 상대 진영을 단숨에 흔들 수 있습니다.',
        strengths: '전원 비행의 압도적인 각도 창출과 11명 물량, 모든 기본 소총에 달린 궤멸 2 + 이동 시 관통 1 덕분에 고방호 엘리트 킬팀을 녹이는 데 탁월합니다.',
        caution: '기본 방호 5+에 교감 포인트가 부족하면 8" 내 최근접 적만 사격해야 하는 본능 제약이 걸립니다. [감시 드론]과 [스트레인 리더]의 생존 관리가 승패를 가릅니다.',
        recommend: '고지와 폐허를 날아다니며 기습 화력을 퍼붓는 역동적인 기동전, 그리고 시원한 궤멸+관통 주사위 손맛을 원하는 분께 추천합니다.'
      },
      xv26_stealth_battlesuits: {
        tags: ['#완전은신3인치', '#카우욘매복', '#정예배틀슈트'],
        concept: '3" 밖에서 아예 시야조차 잡히지 않는 스텔스 필드와 카우욘 매복 화력으로 적을 유인해 섬멸하는 최정예 타우 배틀슈트.',
        tactics: '은폐 상태에서는 3" 밖 적에게 아예 보이지 않는 [스텔스 필드]를 활용해 과감하게 거점과 사선을 선점하세요. 적이 아군 진영 쪽으로 다가오는 순간 [카우욘(정확 1~3)]과 [데지그네이터·MV75 마커 드론(중상)]의 버프를 얹은 버스트 캐논·퓨전 블래스터로 일방적 화력을 꽂아넣습니다. [유령 장막]으로 사격 후 다시 은폐로 숨고, [벡터 역추진기]와 [뉴트럴라이저] 센서로 적의 반격을 완벽히 흘려보내세요.',
        strengths: '5기 배틀슈트(12~13W, 3+ 방호, APL 3) + 처치 점수에서 제외되는 드론 2기 구성으로 생존력과 반격 방지 능력이 독보적입니다.',
        caution: '전투 요원이 5명뿐이라 무리하게 먼저 뛰어들어 교전으로 노출되면 역습에 취약합니다. 로드스타(전자채프)·뉴트럴라이저(센서)와 밀집 대형을 유지하며 인내심 있게 싸워야 합니다.',
        recommend: '완벽한 은신·매복·이탈의 심리전을 즐기며, 소수 정예 하이테크 배틀슈트로 깔끔한 비대칭 교전을 펼치고 싶은 분께 추천합니다.'
      },
      hernkyn_yaegirs: {
        tags: ['#임기응변', '#선발전진', '#지뢰와샷건'],
        concept: 'TP1 전원 전진 배치와 임기응변 자급자족으로 전장을 선점하고 지뢰·샷건·플라즈마 나이프로 몰아붙이는 보탄 연맹 정찰 특공대.',
        tactics: '전투 시작 시 [대담한 탐험가]로 전원 드롭존 4" 전진해 중앙 거점과 엄폐를 선점하고, [아이언브레이크]의 지뢰밭 5개(HY-Pex 3+더미 2)로 적의 진입로를 봉쇄하세요. TP2부터 매 턴 들어오는 [임기응변 포인트]로 결정적 순간 APL +1이나 D3+1 회복(워리어 4W)을 꽂아 변수를 창출합니다. [봄바스트]의 전략 단계 선제 사격과 [강인한 생존자]·[완강함]의 끈질긴 맷집으로 중근거리 난전을 압도하세요.',
        strengths: '10명 8W·4+ 방호의 탄탄한 체급에 TP1 선점, 지뢰밭 지역 장악, 근거리 샷건·플라즈마 나이프의 공수 밸런스가 뛰어나 어떤 미션에서도 안정적입니다.',
        caution: '기본 이동력이 5"로 짧은 편이라 TP1 전진 배치와 엄폐 동선 설계가 중요합니다. 임기응변 포인트는 TP 종료 시 소멸하므로 매 턴 아끼지 말고 모두 소진하세요.',
        recommend: '거친 개척자·특공대 감성으로 초반 거점을 선점하고, 지뢰 함정과 끈질긴 생존력으로 상대를 질식시키는 운영을 원하는 분께 추천합니다.'
      }
    },

    // --- 팩션 해시태그 사전 ---
    tagGlossary: {
      '#마커라이트': '패스파인더의 핵심 표적 지시 시스템입니다. 적에게 토큰을 1~5개 누적해 포화·균형·명중+1·차폐 무시·저밀도 색적·8" 색적까지 단계별 사격 버프를 얻습니다.',
      '#레일화력': '마크스맨과 웨폰스 엑스퍼트가 장비하는 레일 라이플(궤멸 2·살상 5+·관통 1)로, 마커라이트와 결합해 고방호 엘리트를 일격에 관통하는 초고화력 사격입니다.',
      '#드론시너지': '리콘·건·실드·마커·펄스·그라브 6종의 전용 드론을 조합해 화력 지원, 광역 마커, 구원 프로토콜 대신 맞기, 적 돌격 방해를 동시에 수행합니다.',
      '#전원비행': '베스피드 스팅윙 모든 요원이 보유한 비행(FLY) 규칙으로, 지형·폐허·고지를 무시하고 수평 거리 내 원하는 위치로 3차원 기동합니다.',
      '#중성자화력': '이동하거나 비행하기만 해도 모든 중성자 무기에 관통 1이 추가되는 [중성자 충전]과 기본 [궤멸 2]가 결합된 강력한 방호 무시 화력입니다.',
      '#교감포인트': '매 TP 전략 단계에 누적·이월되는 전용 자원으로, 원거리 표적 자유 지정, 미션 행동 수행, 사격 주사위 재굴림에 전략적으로 소비합니다.',
      '#완전은신3인치': 'XV26 스텔스 필드의 핵심 효과로, 은폐 상태의 아군은 3" 초과 거리의 적에게 아예 시야가 잡히지 않아 안전하게 거점을 장악합니다.',
      '#카우욘매복': '적이 아군 진영으로 접근할수록 정확 1 → 정확 2 → 정확 3까지 사격 명중 보너스가 폭증하는 타우 인내 사냥 교리입니다.',
      '#정예배틀슈트': '12~13W, 3+ 방호, APL 3의 정예 배틀슈트 5기와 처치 점수에서 제외되는 전용 드론 2기로 구성된 하이테크 침투 팀입니다.',
      '#임기응변': 'TP2부터 매 턴 획득하는 보탄 예거 전용 포인트로, 운용 중 즉석에서 APL +1 또는 체력 D3+1(워리어 4W) 회복을 선택 발동합니다.',
      '#선발전진': 'TP1 전략 갬빗 [대담한 탐험가]로 모든 예거 요원이 드롭존 4" 전방까지 무료 전진 배치해 느린 5" 이동력을 초반부터 보완합니다.',
      '#지뢰와샷건': '아이언브레이크의 HY-Pex 지뢰밭 5개로 길목을 막고, 볼트 샷건과 플라즈마 나이프·안정화 탄환으로 중근거리 교전을 제압하는 전술입니다.'
    },

    // --- 전체 39종 요원별 역할 & 실전 팁 (OPERATIVE_ROLE_GUIDES) ---
    roleGuides: {
      // Pathfinders (16)
      pf_shasui: {
        roleLabel: '지휘관 · 전쟁의 기술 선언',
        summary: '전투 중 몬트카(이동+1")와 카우욘(은폐 무료 마커)을 각 1회씩 선언하는 패스파인더 리더입니다.',
        tips: '3+ 명중 펄스 카빈을 지녀 화력도 준수합니다. 초반 포지셔닝 턴에 몬트카, 본격 사격 턴에 카우욘을 선언할 수 있도록 최소 TP2~3까지 생존시키세요.'
      },
      pf_grenadier: {
        roleLabel: '고화력 폭발 · 수류탄 전문가',
        summary: '한도 1 퓨전 수류탄(관통 2·궤멸 2)과 무료 3+ 프래그/크랙 수류탄으로 뭉친 적과 엘리트를 폭파합니다.',
        tips: '퓨전 수류탄은 마커라이트 혜택을 못 받지만 자체 3+ 명중과 관통 2·포화가 매우 강력합니다. 적 엘리트 6" 각을 노려 결정타를 넣으세요.'
      },
      pf_blooded: {
        roleLabel: '은폐 무성 사격 · 전술 유연성',
        summary: '3+ 명중 무성 소음 펄스 카빈을 들고 몬트카/카우욘을 반대로 전환해 쓸 수 있는 베테랑입니다.',
        tips: '은폐를 유지한 채 안전하게 4/5 피해를 누적하고 마커라이트까지 찍을 수 있어 측면 거점 압박에 최적화되어 있습니다.'
      },
      pf_comms: {
        roleLabel: 'APL 공급 · 통신 지원',
        summary: '6" 내 아군에게 APL +1 시그널을 보내 레일 라이플 요원의 이동→사격→은폐 이탈 각을 열어줍니다.',
        tips: '마크스맨이나 웨폰스 엑스퍼트, 또는 MB3 리콘 드론 뒤쪽 엄폐에 붙어 매 턴 핵심 딜러에게 APL +1을 공급하세요.'
      },
      pf_drone_ctrl: {
        roleLabel: '드론 버퍼 · 원격 조종',
        summary: '생존 시 모든 드론 이동력 +2"(8") 및 구원 프로토콜 0 CP를 제공하고, 원격 조종(1AP)으로 드론을 추가 행동시킵니다.',
        tips: '드론을 2기 이상 편성했다면 최우선 보호 대상입니다. 원격 조종으로 드론이 미션 행동을 수행하거나 사격을 추가할 수 있는 점이 핵심입니다.'
      },
      pf_marksman: {
        roleLabel: '핵심 저격수 · 관성 댐퍼',
        summary: '3+ 명중 레일 라이플과 무성 다트탄을 지니며 부상 등 명중 악화를 무시하는 에이스 저격수입니다.',
        tips: '마커라이트 1~2개만 묻어도 2+ 명중·균형·포화·살상 5+·관통 1·궤멸 2라는 살인적인 사격이 터집니다. 구원 프로토콜로 최우선 보호하세요.'
      },
      pf_medic: {
        roleLabel: '구출 의무병 · 마커 지원',
        summary: '3" 내 핵심 아군(드론 제외)의 무력화를 1회 막아내고 2D3 메디킷으로 전선을 유지합니다.',
        tips: '마크스맨·웨폰스 엑스퍼트 뒤쪽 3" 엄폐에 대기시켜 원거리 맞교환에서 상대의 킬을 무효화하세요.'
      },
      pf_transpectral: {
        roleLabel: '전자전 · 차폐 무시 사수',
        summary: '적 APL -1 시스템 교란과 자체 차폐 무시(다차원 시야)로 적의 연막·어둠의 장막을 뚫어냅니다.',
        tips: '상대 핵심 2AP 요원이나 거점 점령 요원에게 시스템 교란을 걸어 미션 행동을 봉쇄하고 마커라이트로 화력을 지원하세요.'
      },
      pf_weapons_expert: {
        roleLabel: '특수화기 주력 딜러 (최대 2)',
        summary: '레일 라이플(관통 1·궤멸 2·살상 5+) 또는 이온 라이플(5A 과충전 관통 1)을 운용하는 팀의 주포입니다.',
        tips: '엘리트 상대는 레일 라이플, 다수 보병이나 4+ 방호 상대는 이온 라이플도 훌륭합니다. 마커 2개 이상 표적을 노리면 명중 3+로 화력이 폭발합니다.'
      },
      pf_shasla: {
        roleLabel: 'GA2 보병 · 최전선 마커',
        summary: 'GA2 연속 운용과 근접 교전 중 마커라이트·1AP 후퇴 능력을 지닌 최전선 유틸리티 보병입니다.',
        tips: '전선에서 적 돌격을 몸으로 받아낸 뒤 1AP로 가볍게 후퇴하거나, GA2로 마커+사격 콤보를 한 번에 꽂아 넣으세요.'
      },
      pf_recon_drone: {
        roleLabel: '중형 화력·광역 마커 드론 (2슬롯)',
        summary: 'W 12·APL 3의 튼튼한 체급으로 3" 광역 마커라이트와 버스트 캐논 집중/소사 화력을 제공합니다.',
        tips: '2슬롯을 차지하지만 [정밀 분석]으로 적 뭉친 구역 전체에 마커를 뿌리고 버스트 캐논으로 정리하는 효율이 압도적입니다.'
      },
      pf_gun_drone: {
        roleLabel: '기동 화력 드론',
        summary: '집요(Ceaseless)가 달린 트윈 펄스 카빈(4/5)으로 측면 기동 사격을 담당하는 공격형 드론입니다.',
        tips: '드론 컨트롤러의 이동 +2" 버프를 받으면 8" 기동으로 측면 엄폐 뒤 적을 노리거나 구원 프로토콜 방패로도 활약합니다.'
      },
      pf_shield_drone: {
        roleLabel: '0 CP 방패 드론',
        summary: '관통 무시, TP당 1회 일반 피해 무시, 0 CP 구원 프로토콜로 팀의 핵심 딜러를 완벽히 호위합니다.',
        tips: '마크스맨과 웨폰스 엑스퍼트 3" 이내에 항상 동행시키세요. 고관통 저격이나 멜타 사격을 대신 받아내는 가성비가 최상급입니다.'
      },
      pf_marker_drone: {
        roleLabel: '고출력 마커 전담 드론',
        summary: '마커라이트 1회로 토큰을 2개 즉시 부여해 아군 사격의 명중 +1(2토큰) 구간을 단번에 열어줍니다.',
        tips: '무기가 없으므로 은폐나 안전한 고지 사선에서 매 턴 적 핵심 요원에게 마커 2개씩 찍는 데 집중하세요.'
      },
      pf_pulse_drone: {
        roleLabel: '펄스 화력 증폭 드론',
        summary: '1AP 펄스 가속기로 3" 내 아군의 펄스 카빈·버스트 캐논 사격에 살상 5+와 중상을 부여합니다.',
        tips: '샤스우이·블러디드·MB3 리콘 드론 등 펄스 무장 비중이 높을 때 중앙 화력 진지에 배치해 4/5 피해를 치명타로 폭증시키세요.'
      },
      pf_grav_drone: {
        roleLabel: '대근접 중력 방해 드론',
        summary: '6" 내 적의 이동 거리 +2" 페널티와 근접 명중 -1(부상 누적!) 오라로 근접 킬팀의 돌격을 봉쇄합니다.',
        tips: '근접 강팀(네메시스 클로우·머더윙 등) 상대로 전선 중앙 엄폐 뒤에 숨겨두면 상대 돌격 거리를 완벽히 망가뜨릴 수 있습니다.'
      },

      // Vespid Stingwings (7)
      vsp_strain_leader: {
        roleLabel: '리더 · 교감 지휘 & 0 CP 플로이',
        summary: '3+ 명중 중성자 블래스터, 무료 전략 플로이 1종 지정, 교감 포인트 절약·미션 지원을 담당하는 리더입니다.',
        tips: '전략 플로이 [공중 포식자(균형)]나 [공중 기동성]을 0 CP로 지정해 매 턴 공짜 버프를 돌리고, 교감 투구로 아군 미션 행동을 보조하세요.'
      },
      vsp_oversight_drone: {
        roleLabel: '필수 드론 · 교감+1 & 공중 유도',
        summary: '매 턴 교감 포인트 +1 공급, 2+ 방호·관통 무시·은폐 엄폐 면역, 6" 살상 5+·포화 지원의 핵심 엔진입니다.',
        tips: '살아있는 것만으로 교감 포인트가 매 턴 +1 늘어납니다. 은폐+엄폐를 유지한 채 안전하게 고지를 점령해 공중 유도를 뿌리세요.'
      },
      vsp_longsting: {
        roleLabel: '장거리 저격 · 중성자 파편',
        summary: '조준 시 3+ 명중·4/4·살상 5+·궤멸 2 레일 라이플과 운용 시 D3 지속 피해(파편)를 입히는 저격수입니다.',
        tips: '비행으로 고지 사선을 선점한 뒤, 중화기(질주 한정) 조준 사격으로 적 엘리트에게 큰 피해와 파편 토큰을 동시에 꽂으세요.'
      },
      vsp_shadestrain: {
        roleLabel: '은신 침투 · 3+ 고방호 요원',
        summary: '은폐 시 6" 밖 사격 면역, 관통 무시, 치명 엄폐 방호와 한도 1 중성자 수류탄을 지닌 침투 에이스입니다.',
        tips: '3+ 방호와 치명 엄폐 덕분에 거점 선점에 매우 강합니다. 적 뭉친 거점으로 은폐 비행 진입 후 중성자 수류탄으로 폭발시키세요.'
      },
      vsp_skyblast: {
        roleLabel: '광역 폭발 · 중성자 낙진',
        summary: '폭발 2" 중성자 유탄으로 광역 피해를 주고 2" 내 적에게 D3 피해를 주는 낙진 마커를 설치합니다.',
        tips: '이동/비행 후 사격하면 폭발 2"·궤멸 2·관통 1이 동시에 적용됩니다. 중앙 목표물에 낙진 마커를 깔아 적의 진입을 지연시키세요.'
      },
      vsp_swarmguard: {
        roleLabel: '비행 화염 강습 딜러',
        summary: '2+ 명중 플레이머와 8" 비행 경로 전체를 불태우는 2AP [스카이토치 강습]을 보유한 돌파 요원입니다.',
        tips: '적이 일렬이나 거점 주변에 모였을 때 스카이토치 강습으로 엄폐·차폐를 무시하고 전원을 한꺼번에 구워버리세요.'
      },
      vsp_warrior: {
        roleLabel: '비행 주력 보병 · 전사의 본능',
        summary: '교감 포인트 미소모 시 정확 1이 붙는 중성자 블래스터로 8" 내 적에게 안정적인 궤멸 2+관통 1 화력을 쏟습니다.',
        tips: '5명 내외의 워리어들이 비행으로 8" 이내 최근접 각을 잡으면 교감 포인트를 아끼면서도 정확 1+관통 1 사격을 연사할 수 있습니다.'
      },

      // XV26 Stealth Battlesuits (8)
      xv26_shasvre: {
        roleLabel: '리더 · 드론 제어 & 대의',
        summary: '13W·3+·APL 3의 지휘관으로, 전략 갬빗 드론 해방과 아군 2+ 전사 시 카우욘 정확 +1 보정을 제공합니다.',
        tips: '영거리 펄스 피스톨(정확 1·4/5)로 근접 방어력도 준수합니다. 초반엔 MV75/MV15 드론의 미션 제한을 풀어 승점 확보에 활용하세요.'
      },
      xv26_marker_drone: {
        roleLabel: '필수 드론 · 상시 중상 마커',
        summary: '시야 내 유효 대상(또는 매복 마커 2" 내 적)에게 아군 사격 시 중상(Severe)을 부여하는 스텔스 드론입니다.',
        tips: '스텔스 필드(은폐 3" 밖 불가시)와 처치 점수 제외 규칙 덕분에 적 시야를 대담하게 확보하며 팀 전체에 중상 버프를 공급하세요.'
      },
      xv26_gun_drone: {
        roleLabel: '필수 드론 · 광자 유탄 & 화력',
        summary: '트윈 펄스 카빈(집요)과 1AP 광자 유탄(3+ 이동 -2")으로 적 돌격 속도를 꺾는 지원 드론입니다.',
        tips: '처치 승점에 잡히지 않으므로 전방에서 적 근접 에이스에게 광자 유탄을 맞춰 이동력을 깎고, 필요 시 구원 프로토콜로 아군을 보호하세요.'
      },
      xv26_designator: {
        roleLabel: '표적 지시 · 집중 마커(명중+1)',
        summary: '상시 중상(Severe) 표식과 1AP [집중 마커라이트]로 아군 XV26 1회 사격 명중을 3+로 끌어올립니다.',
        tips: '퓨전 블래스터 요원이 발사하기 직전 집중 마커라이트를 찍어주면 3+ 명중·카우욘 정확·중상 콤보로 엘리트를 원샷 킬합니다.'
      },
      xv26_infiltrator: {
        roleLabel: '은밀 대응 · 임무 특화 배틀슈트',
        summary: '은폐 명령을 유지한 채 대응(Counteract)으로 마커 획득·배치·미션 행동을 수행할 수 있습니다.',
        tips: '미션 행동이 많은 시나리오에서 은폐(3" 밖 불가시) 상태를 유지하며 안전하게 승점을 챙기는 숨은 MVP입니다.'
      },
      xv26_liberator: {
        roleLabel: '폭발물 · EMP 폭탄 & 무료 수류탄',
        summary: '살상 4+·폭발 2"·궤멸 1 EMP 폭탄과 무료 3+ 프래그·크랙·연막·섬광탄을 모두 쓰는 만능 폭파병입니다.',
        tips: 'EMP 폭탄(사거리 4")은 고방호 적이나 뭉친 거점에 치명적입니다. 무료 연막·섬광탄으로 아군 진입과 생존까지 보조하세요.'
      },
      xv26_lodestar: {
        roleLabel: 'CP 발전기 · 전자채프 수호자',
        summary: '호밍 비콘으로 매 턴 5+ 추가 CP를 벌고, TP당 1회 전자채프(3" 아군 관통 무시+차폐)로 팀을 보호합니다.',
        tips: 'TP1~2에 목표물 6" 이내 안전한 곳에 호밍 비콘을 설치해 추가 CP를 굴리고, 아군 3" 이내에 머물며 적의 저격/멜타를 전자채프로 무력화하세요.'
      },
      xv26_neutraliser: {
        roleLabel: '전자전 · 8" 인터럽트 센서',
        summary: '8" 내 적 운용 시 3" 아군 전원 무료 질주/명령 전환을 발동하고, 시스템 교란으로 적 APL을 -1 깎습니다.',
        tips: '적이 3" 안으로 파고들어 스텔스 필드를 깨려 할 때 다중스펙트럼 센서로 아군을 3" 밖으로 빼내거나 은폐로 전환해 상대 턴을 완전히 허비시키세요.'
      },

      // Hernkyn Yaegirs (8)
      hyg_theyn: {
        roleLabel: '리더 · 임기응변+1 & 1W 불사',
        summary: '볼트 샷건·리볼버·플라즈마 나이프를 모두 들며 TP2+ 임기응변 +1 공급 및 전투 1회 1W 생존기를 갖췄습니다.',
        tips: '확고한 신념 덕분에 적의 폭딜을 1번 버틸 수 있습니다. 단, TP2부터 임기응변 +1을 위해 초반에는 적 장악 범위 밖에서 생존을 우선하세요.'
      },
      hyg_bladekyn: {
        roleLabel: '은폐 돌격 근접 암살자',
        summary: '은폐 상태로 돌격 가능하며, 집요·살상 5+ 쌍 플라즈마 나이프와 사망 직전 1타 반격으로 근접전을 지배합니다.',
        tips: '은폐 상태로 [진지 점령]의 보호를 받으며 전진한 뒤, 6" 투척 나이프나 은폐 돌격으로 적 핵심 사수나 엘리트를 끊어내세요.'
      },
      hyg_bombast: {
        roleLabel: '전략 단계 선제 사격 딜러',
        summary: '전략 갬빗 [로트락 협상]으로 총력전 시작 전에 무료 사격을 날리고 처치 시 2" 적 APL을 깎는 쌍권총잡이입니다.',
        tips: '9" 사거리·3+ 명중·집요·살상 5+ 쌍권총은 매우 위협적입니다. 전략 단계 선제 사격으로 상대가 행동하기 전에 핵심 모델 1명을 지우세요.'
      },
      hyg_gunner: {
        roleLabel: '중화기 · 다목적 APM 런처',
        summary: '철갑(관통 1)·돌파(폭발 2")·고폭(폭발 3") 3종 탄두와 양각대(미이동 시 집요)를 갖춘 중화기수입니다.',
        tips: '양각대는 사격 후 이동이 가능하므로, 제자리에서 집요 버프를 받아 5A 로켓을 발사한 뒤 곧바로 엄폐 뒤로 빠져나오는 운영이 강력합니다.'
      },
      hyg_ironbraek: {
        roleLabel: '공병 · HY-Pex 지뢰밭 통제',
        summary: '진짜 지뢰 3개 + 더미 2개로 전장 주요 길목을 봉쇄하고, 밟은 적의 행동을 강제 종료시키는 지역 장악가입니다.',
        tips: '적의 목표물 진입로나 돌격 코너에 지뢰를 깔아 심리전을 거세요. 터진 지뢰 근처에서 준비 상태가 되면 1개를 다시 뒤집어 재장전할 수 있습니다.'
      },
      hyg_riflekyn: {
        roleLabel: '저격수 · 위브베르케 망토',
        summary: '은폐 초탄 2+ 명중·궤멸 3·관통 1 마그나-코일 라이플과 포화 무시·강화 엄폐 망토를 지닌 정예 저격수입니다.',
        tips: '위브베르케 망토 덕분에 맞저격 싸움에서 극도로 강합니다. 초반 좋은 고지나 엄폐에 자리 잡아 은폐 초탄으로 적 엘리트를 제거하세요.'
      },
      hyg_tracker: {
        roleLabel: '근중거리 무성 추적자',
        summary: '무성 핸드보우·투척 손도끼와 6" 저밀도 색적·차폐 무시, 소진 적 맹공을 갖춘 은신 사냥꾼입니다.',
        tips: '은폐 상태로 적 6" 이내 엄폐물을 뚫고 사격할 수 있어 상대의 숨은 스페셜리스트나 연막 뒤 표적을 사냥하는 데 최적입니다.'
      },
      hyg_warrior: {
        roleLabel: '임기응변 특화 주력 보병',
        summary: '임기응변 포인트로 APL +1을 다음 운용까지 유지하거나 최대 4W를 회복하는 끈질긴 주력 보병입니다.',
        tips: '샷건(안정화/파이어스톰 탄환 연동)과 리볼버+플라즈마 나이프(장비 장착 시 균형) 중 상대에 맞춰 섞어 편성하세요.'
      }
    },

    // --- 4개 팩션 전략/총력전 플로이 & 전용 장비 4종 (FACTION_PLOYS) ---
    ploys: {
      // 1) Pathfinders
      pathfinders: {
        strategy: [
          {
            id: 'pf_s1', name: '정찰 쇄도', eng: 'Recon Sweep', cp: 1,
            desc: '비용: 1 CP (TP 1 사용 불가) · 효과: 아군 진영 변을 제외한 킬존 가장자리 1곳을 지정 → 그 가장자리 6" 완전 내부 아군 전원이 즉시 무료 질주(Dash) 수행(아군 변 제외 가장자리 6" 완전 내부 종료).'
          },
          {
            id: 'pf_s2', name: '제압 사격', eng: 'Suppressing Fire', cp: 1,
            desc: '비용: 1 CP · 효과: 이번 TP 적이 사격 시, 대상(폭발/격류는 주요 대상)이 가장 가까운 유효 대상(은폐·차폐 패스파인더 제외)이 아니라면 적은 공격 주사위를 재굴림할 수 없습니다 (교전 토글 반영).'
          },
          {
            id: 'pf_s3', name: '유대', eng: 'Bonded', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 패스파인더(드론 제외)가 다른 아군 패스파인더(드론 제외) 3" 이내에서 사격하거나 원거리 반격(영거리 일제사격) 시 원거리 무기에 정확 1(Accurate 1) 부여 (교전 토글 반영).'
          },
          {
            id: 'pf_s4', name: '엄폐 확보', eng: 'Take Cover', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 패스파인더가 사격 피격 시 엄폐 방호를 보전할 수 있다면 방호 수치(SV) +1 향상(예: 5+ → 4+ · 교전 자동 반영).'
          }
        ],
        firefight: [
          {
            id: 'pf_f1', name: '대의명분', eng: 'A Worthy Cause', cp: 1,
            timing: '총력전 단계 시작 시',
            desc: '비용: 1 CP · 효과: 총력전 단계 시작 시 아군 패스파인더(드론 제외) 1명이 즉시 무료 미션 행동 1회를 수행합니다.'
          },
          {
            id: 'pf_f2', name: '지원 사격', eng: 'Supporting Fire', cp: 1,
            timing: '아군 패스파인더 사격 대상 지정 시',
            desc: '비용: 1 CP · 효과: 아군이 6" 이내 적을 사격할 때, 그 적의 장악 범위 내에 다른 아군 패스파인더가 있더라도 유효 대상 지정을 방해하지 않습니다.'
          },
          {
            id: 'pf_f3', name: '구원 프로토콜', eng: 'Saviour Protocols', cp: 1,
            timing: '아군(드론 제외) 사격 표적 지정 시',
            desc: '비용: 1 CP (드론 컨트롤러 생존 또는 MV4 실드 드론 지정 시 0 CP) · 효과: 폭발·격류 외 사격 표적이 된 아군(드론 제외) 대신 시야·3" 이내 아군 드론이 표적이 됩니다(원래 표적의 엄폐·차폐만 승계).'
          },
          {
            id: 'pf_f4', name: '영거리 일제사격', eng: 'Point-Blank Fusillade', cp: 1,
            timing: '아군(드론 제외) 근접 반격(Retaliate) 시',
            desc: '비용: 1 CP · 조건: 운용/대응 시작 시 적 장악 범위 밖이었던 아군(드론 제외) · 효과: 원거리 무기(수류탄 제외)로 반격(막기 불가 · 궤멸/관통/격류 무효). 준비+교전+펄스 무기라면 방어자가 첫 주사위를 선제 해결!'
          }
        ],
        equipment: [
          {
            id: 'pf_e1', name: '표적 분석 광학경', eng: 'Target Analysis Optic', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군 패스파인더(드론 제외)가 마커라이트 토큰이 1개 이상 있는 적을 사격할 때 마커라이트 토큰을 +1개 더 가진 것으로 취급합니다 (교전 1탭 버튼).'
          },
          {
            id: 'pf_e2', name: '고출력 마커라이트', eng: 'High-intensity Markerlight', icon: '', max: 2, usageScope: 'per_tp', handler: 'manual',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 최대 2회(에라타 반영): 아군 패스파인더(MV7 마커 드론 제외)가 마커라이트 행동 수행 시 대상 적에게 토큰 1개 대신 2개를 부여합니다.'
          },
          {
            id: 'pf_e3', name: '광자 수류탄', eng: 'Photon Grenade', icon: '', max: 1, usageScope: 'per_tp', handler: 'manual',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 마커라이트 보유 아군(드론 제외)이 1 AP로 시야 내 적 1명 지정 → D6 3+ 시 다음 운용 종료 시까지 적 이동력 -2" 감소 (에라타 반영).'
          },
          {
            id: 'pf_e4', name: '궤도 정찰 업링크', eng: 'Orbital Survey Uplink', icon: '', max: 1, usageScope: 'per_tp', handler: 'manual',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군이 마커라이트 행동 수행 시 시야와 무관하게 킬존 내 원하는 적 1명에게 마커라이트 토큰 1개를 부여합니다(고출력 마커·정밀 분석과 비중복).'
          }
        ]
      },

      // 2) Vespid Stingwings
      vespid_stingwings: {
        strategy: [
          {
            id: 'vsp_s1', name: '강화 외골격', eng: 'Hardened Exoskeleton', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 베스피드(감시 드론 제외)가 근접전·반격 시 일반 피해량이 4 이상인 적 공격 주사위의 피해량을 1 경감합니다 (교전 자동 반영).'
          },
          {
            id: 'vsp_s2', name: '공중 기동성', eng: 'Aerial Agility', cp: 1,
            desc: '비용: 1 CP · 효과: 적이 이동·배치되었거나 대응·인터럽트 중 아군 베스피드를 사격할 때, 일반 피해를 주는 공격 주사위당 D6 5+ 시 그 피해를 무시합니다(사격당 최대 1개 · 피격 특성 연동).'
          },
          {
            id: 'vsp_s3', name: '공중 포식자', eng: 'Airborne Predators', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 베스피드가 운용 중 이동하거나 비행(FLY)을 수행하면 해당 운용 끝까지 모든 무기에 균형(Balanced) 부여 (교전 토글/자동 반영).'
          },
          {
            id: 'vsp_s4', name: '독침', eng: 'Sting', cp: 1,
            desc: '비용: 1 CP · 효과: 이번 TP 아군 베스피드의 발톱(Claws) 근접 명중 수치가 +1 향상(4+ → 3+)되고, 살상 5+(Lethal 5+)와 충격(Shock)을 얻습니다 (교전 자동 반영).'
          }
        ],
        firefight: [
          {
            id: 'vsp_f1', name: '홑눈 시야', eng: 'Ocelli', cp: 1,
            timing: '비행(FLY)한 운용 중 사격(Shoot) 수행 시',
            desc: '비용: 1 CP · 효과: 이번 사격 행동 끝까지 고지(Vantage)의 1·2번째 핵심 이점(교전 적 정확 1·저밀도 엄폐 은폐 조준)을 얻으며, 고지 높이 차이를 3" 더 높은 것으로 취급합니다(교감 거리·사격선 무관).'
          },
          {
            id: 'vsp_f2', name: '급선회 비행', eng: 'Darting Flight', cp: 1,
            timing: '아군 베스피드 재배치(Reposition) 수행 시',
            desc: '비용: 1 CP · 효과: 해당 재배치 시 추가로 D3" 더 이동/비행할 수 있습니다. 단, 이번 TP 남은 동안 사격 또는 근접전 행동을 수행할 수 없습니다.'
          },
          {
            id: 'vsp_f3', name: '중성자 과부하', eng: 'Neutron Overload', cp: 1,
            timing: '이동/비행 후 4" 내 적에게 중성자 무기 결정적 성공 해결 시',
            desc: '비용: 1 CP · 효과: 이동·비행한 운용 중 중성자 무기로 4" 이내 적에게 결정적 성공을 해결할 때 추가로 D3 피해를 입힙니다.'
          },
          {
            id: 'vsp_f4', name: '맹독 침', eng: 'Vicious Venom', cp: 1,
            timing: '아군(감시 드론 제외) 근접전 결정적 성공 타격 시',
            desc: '비용: 1 CP · 효과: 아군 베스피드(감시 드론 제외)가 근접전(Fight)에서 결정적 성공으로 타격할 때 추가로 D3 피해를 입힙니다.'
          }
        ],
        equipment: [
          {
            id: 'vsp_e1', name: '신경 자극제', eng: 'Neurostimulant', icon: '', max: 0, usageScope: 'passive', handler: 'tp_reset',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 매 전략 단계 준비 시 교감 포인트를 굴릴 때 1D3 대신 2D3을 굴려 더 높은 1개를 선택합니다 (TP 초기화 및 배너 굴림 자동 반영).'
          },
          {
            id: 'vsp_e2', name: '집중 자극제', eng: 'Convergence Stimulant', icon: '', max: 1, usageScope: 'per_tp', handler: 'manual',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 아군 베스피드 1명이 교감 포인트를 소모하지 않고 마커 획득 또는 미션 행동을 수행할 수 있습니다.'
          },
          {
            id: 'vsp_e3', name: '가속 자극제', eng: 'Accelerant Stimulant', icon: '', max: 0, usageScope: 'passive', handler: 'manual',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 베스피드(감시 드론 제외)가 돌격(Charge) 또는 질주(Dash) 수행 시 이동/비행 거리가 +1" 증가합니다.'
          },
          {
            id: 'vsp_e4', name: '공격 자극제', eng: 'Aggression Stimulant', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 베스피드(감시 드론 제외)가 근접전(Fight)을 수행할 때 근접 무기에 집요(Ceaseless)를 얻습니다 (교전 자동 반영).'
          }
        ]
      },

      // 3) XV26 Stealth Battlesuits
      xv26_stealth_battlesuits: {
        strategy: [
          {
            id: 'xv26_s1', name: '인내하는 사냥꾼', eng: 'Patient Hunters', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 XV26이 이미 소진(Expended)된 적을 사격하거나 근접전할 때 무기에 균형(Balanced)을 얻고, 원거리 무기에는 포화(Saturate)를 추가합니다 (교전 자동 반영).'
          },
          {
            id: 'xv26_s2', name: '단결의 유대', eng: 'Bonds of Unity', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 XV26(드론 제외)이 다른 아군(드론 제외) 시야·6" 이내에서 운용될 때, APL 변화를 무시하고 부상 이동 페널티 무시 또는 부상 명중 페널티 무시 중 택1 (교전 토글 반영).'
          },
          {
            id: 'xv26_s3', name: '매복 준비', eng: 'Prepare Ambush', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 진영 완전 내부(적 2" 초과)에 매복 마커 1개 배치. 아군이 마커 2" 이내 적 사격 시 색적(Seek) 부여 후 마커 제거(또는 다음 TP 준비 시 제거 · 교전 토글 반영).'
          },
          {
            id: 'xv26_s4', name: '홀로웨이브 대항책', eng: 'Holowave Countermeasures', cp: 1,
            desc: '비용: 1 CP · 효과: 적이 6" 초과 거리에서 아군 XV26을 사격할 때 공격 주사위 굴림 단계에서 미해결 일반 성공 1개(없으면 결정적 성공 1개)를 폐기합니다(차폐와 비중복 · 교전 자동 반영).'
          }
        ],
        firefight: [
          {
            id: 'xv26_f1', name: '벡터 역추진기', eng: 'Vectored Retro-Thrusters', cp: 1,
            timing: '적이 아군(드론 제외) 장악 범위에서 돌격 종료 시',
            desc: '비용: 1 CP · 효과: 돌격을 인터럽트해 아군이 즉시 무료 후퇴(최대 3" · 상대의 후퇴 차단 규칙 무시!)를 수행합니다. 이후 적은 남은 돌격 거리로 무료 재배치 가능.'
          },
          {
            id: 'xv26_f2', name: '유령 장막', eng: 'Ghostshroud', cp: 1,
            timing: '아군 XV26 운용 종료 시',
            desc: '비용: 1 CP · 효과: 교전(Engage) 명령인 아군의 명령을 즉시 은폐(Conceal)로 전환합니다. (아군 요원별 전투당 1회 제한)'
          },
          {
            id: 'xv26_f3', name: '제트팩 점화', eng: 'Engage Jet Pack', cp: 1,
            timing: '아군(드론 제외) 운용 또는 대응 시작 시',
            desc: '비용: 1 CP · 효과: 해당 운용/대응 끝까지 등반 1회 및 낙하 1회의 수직 거리를 무시합니다(26.10 코멘터리: 철조망 +1" 페널티도 무시).'
          },
          {
            id: 'xv26_f4', name: '구원 프로토콜', eng: 'Saviour Protocols', cp: 1,
            timing: '아군(드론 제외) 사격 표적 지정 시',
            desc: '비용: 1 CP · 효과: 폭발·격류 외 사격 표적이 된 아군(드론 제외) 대신 시야·3" 이내 아군 XV26 드론이 표적이 됩니다(원래 표적의 엄폐·차폐만 승계).'
          }
        ],
        equipment: [
          {
            id: 'xv26_e1', name: 'XV26 멀티트래커', eng: 'XV26 Multitrackers', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 버스트 캐논(소사) 사격 시 ① 격류 2" 또는 ② 격류 3"(2차 대상 최대 1명) 중 택1 적용 (교전 1탭 버튼).'
          },
          {
            id: 'xv26_e2', name: '역네트워크 교란기', eng: 'Counter-Network Jammers', icon: '', max: 0, usageScope: 'passive', handler: 'gambit',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '전략 갬빗(에라타 반영): 목표물·미션 마커 1개 지정. 경합하는 적 중 1명이라도 아군 XV26 3" 이내에 있으면 해당 마커의 적 총 APL 합계를 -1 낮춰 판정합니다.'
          },
          {
            id: 'xv26_e3', name: '고급 블랙선 필터', eng: 'Advanced Blacksun Filters', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 아군 XV26이 차폐(Obscured) 상태 적을 사격할 때 차폐로 인한 공격 성공 1개 폐기를 무시합니다(결정적→일반 강등 등 다른 차폐 효과는 유지 · 교전 안내 반영).'
          },
          {
            id: 'xv26_e4', name: '직결 표적 고정장치', eng: 'Hardwired Target Locks', icon: '', max: 0, usageScope: 'passive', handler: 'manual',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 대응(Counteract) 시 적 3" 초과의 은폐 상태 아군 XV26 1명을 교전으로 전환하며 대응시킬 수 있습니다(단, 해당 대응은 사격 행동만 가능).'
          }
        ]
      },

      // 4) Hernkyn Yaegirs
      hernkyn_yaegirs: {
        strategy: [
          {
            id: 'hyg_s1', name: '은폐 교전', eng: 'Hidden Engagement', cp: 1,
            desc: '비용: 1 CP (26.11 에라타) · 효과: 아군 예거가 표적 시점에서 엄폐 상태일 때 사격 무기에 집요(Ceaseless) 부여; 이미 집요가 있다면 집요+균형(Balanced) 동시 적용 (교전 토글 반영).'
          },
          {
            id: 'hyg_s2', name: '숙련된 검술', eng: 'Masterful Bladework', cp: 1,
            desc: '비용: 1 CP · 효과: 아군 예거가 근접전(Fight)하거나 은폐 상태로 반격(Retaliate) 시 근접 무기 ATK +1(최대 4) 및 균형(Balanced) 부여; 이미 균형이 있다면 집요(Ceaseless) 적용 (교전 자동 반영).'
          },
          {
            id: 'hyg_s3', name: '강인한 생존자', eng: 'Tough Survivalists', cp: 1,
            desc: '비용: 1 CP · 효과: 이번 TP 아군 예거별로 공격 주사위가 최초로 피해를 입힐 때, 그 피해량을 절반(올림, 최소 2)으로 경감합니다 (피격 특성 연동).'
          },
          {
            id: 'hyg_s4', name: '진지 점령', eng: 'In Position', cp: 1,
            desc: '비용: 1 CP · 효과: 은폐 명령 + 엄폐 상태인 아군 예거는 2" 초과 거리에서 사격 유효 대상으로 지정할 수 없습니다(색적·고지 등 모든 규칙에 우선).'
          }
        ],
        firefight: [
          {
            id: 'hyg_f1', name: '완강함', eng: 'Sturdy', cp: 1,
            timing: '아군 예거 사격 피격 시 방어 주사위 수집 단계',
            desc: '비용: 1 CP · 효과: 공격자가 보전한 모든 결정적 성공을 일반 성공으로 강등합니다(이미 해결된 결정적 관통 등 무기 규칙은 유지 · 교전 즉발 반영).'
          },
          {
            id: 'hyg_f2', name: '끈끈한 유대', eng: 'Bonds That Bind', cp: 1,
            timing: '아군 예거 운용 시작 시',
            desc: '비용: 1 CP · 효과: 시야·3" 이내 준비 상태인 다른 아군 예거 1명을 지정해, 첫 아군 소진 직후 연속 운용합니다(이번 TP 로트락 협상을 쓴 봄바스트는 불가).'
          },
          {
            id: 'hyg_f3', name: '동족을 남기지 않는다', eng: 'No Kin Left Behind', cp: 1,
            timing: '아군 예거 무력화 시',
            desc: '비용: 1 CP · 효과: 무력화된 아군 장악 범위에 [전사한 동족] 마커 배치(기존 제거). 마커 3" 내 아군 공격 시 실패 1개→일반 성공 또는 일반 성공 1개→결정적 성공 보전!'
          },
          {
            id: 'hyg_f4', name: '견고한 방어', eng: 'Stalwart Defence', cp: 1,
            timing: '적이 아군 예거 장악 범위에서 돌격 종료 시',
            desc: '비용: 1 CP · 효과: 시야·6" 내(적 장악 범위 밖) 다른 아군 예거 1명이 해당 돌격 적에게 무료 사격 수행(아군 근접 무시 · 수류탄/폭발/x" 궤멸 제외 · 엄호와 동일 운용 병행 불가).'
          }
        ],
        equipment: [
          {
            id: 'hyg_e1', name: '플라즈마 나이프', eng: 'Plasma Knives', icon: '', max: 0, usageScope: 'passive', handler: 'weapon',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 모든 아군 예거에게 플라즈마 나이프(3A 4+ 3/5 · 살상 5+) 근접 무기 추가. 이미 더 좋은 플라즈마 나이프를 가진 요원(세인·워리어)은 기존 무기에 균형(Balanced) 부여!'
          },
          {
            id: 'hyg_e2', name: '안정화 볼트 탄환', eng: 'Stabilised Bolt Shells', icon: '', max: 2, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 2회(에라타 반영): 볼트 샷건(원거리) 사격 시 명중 +1(5+→4+), 일반·치명 피해 +1(2/3→3/4), 정확 1(Accurate 1) 부여 (교전 1탭 버튼).'
          },
          {
            id: 'hyg_e3', name: '파이어스톰 볼트 탄환', eng: 'Firestorm Bolt Shells', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: 'TP당 1회: 볼트 샷건(근거리) 사격 시 폭발 1"(Blast 1") 규칙을 부여합니다 (교전 1탭 버튼).'
          },
          {
            id: 'hyg_e4', name: 'KV-세라마이드 내갑옷', eng: 'KV-Ceramide Undersuit', icon: '', max: 0, usageScope: 'passive', handler: 'combat',
            source: 'KT24 Official PDF', verifiedAt: '2026-12-18',
            desc: '상시: 폭발(Blast)·격류(Torrent) 무기 피격 시 방어 주사위 1개 무료 재굴림, 그리고 직접 표적이 아닌 경우 광역 궤멸(x" 궤멸 x) 피해 면역 (교전 자동 반영).'
          }
        ]
      }
    },

    // --- 32x32 SVG 팩션 공식 토큰 ---
    tokens: {
      pf_markerlight: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#451a03"/>
        <circle cx="16" cy="16" r="13.7" fill="#d97706" stroke="#fde68a" stroke-width="1.1"/>
        <circle cx="16" cy="16" r="7.5" fill="none" stroke="#ffffff" stroke-width="1.8"/>
        <path d="M16 6.2V11M16 21V25.8M6.2 16H11M21 16H25.8" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="2.2" fill="#fef08a"/>
      </svg>`,
      pf_artofwar: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#451a03"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#b45309" stroke="#fde68a" stroke-width="1.1"/>
        <circle cx="16" cy="16" r="7.2" fill="none" stroke="#ffffff" stroke-width="1.8"/>
        <path d="M16 8.8V23.2M16 16L22 12" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      vsp_communion: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#083344"/>
        <circle cx="16" cy="16" r="13.7" fill="#0891b2" stroke="#a5f3fc" stroke-width="1.1"/>
        <polygon points="16,6.8 23.5,12 20.5,22.5 11.5,22.5 8.5,12" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="16" cy="15.5" r="2.8" fill="#a5f3fc"/>
      </svg>`,
      vsp_fragment: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#164e63"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#0e7490" stroke="#67e8f9" stroke-width="1.1"/>
        <polygon points="16,6.5 20.5,14 16,25.5 11.5,14" fill="#ffffff"/>
        <circle cx="16" cy="14" r="2" fill="#0891b2"/>
      </svg>`,
      xv26_beacon: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#451a03"/>
        <circle cx="16" cy="16" r="13.7" fill="#c2410c" stroke="#fed7aa" stroke-width="1.1"/>
        <path d="M10 23L16 9L22 23H10Z" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="16" cy="18" r="2.2" fill="#fef08a"/>
        <path d="M9 12C11 9.5 13.4 8.2 16 8.2C18.6 8.2 21 9.5 23 12" fill="none" stroke="#fed7aa" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,
      xv26_ambush: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#451a03"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#d97706" stroke="#fde68a" stroke-width="1.1"/>
        <path d="M8.5 11.5L13.5 16L8.5 20.5M23.5 11.5L18.5 16L23.5 20.5" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="16" cy="16" r="2.1" fill="#fef08a"/>
      </svg>`,
      hyg_resourceful: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#431407"/>
        <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#ea580c" stroke="#fed7aa" stroke-width="1.1"/>
        <path d="M16 7.5L23 11.5V20.5L16 24.5L9 20.5V11.5L16 7.5Z" fill="none" stroke="#ffffff" stroke-width="1.9"/>
        <circle cx="16" cy="16" r="3" fill="#fef08a"/>
      </svg>`,
      hyg_mine: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#1e293b"/>
        <circle cx="16" cy="16" r="13.7" fill="#334155" stroke="#fb923c" stroke-width="1.2"/>
        <circle cx="16" cy="16" r="7" fill="none" stroke="#ffffff" stroke-width="1.8"/>
        <path d="M16 6.5V11M16 21V25.5M6.5 16H11M21 16H25.5M9.5 9.5L12.5 12.5M19.5 19.5L22.5 22.5M22.5 9.5L19.5 12.5M12.5 19.5L9.5 22.5" stroke="#fdba74" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="2.5" fill="#ef4444"/>
      </svg>`
    },

    tokenGuides: {
      pathfinders: [
        { key: 'pf_markerlight', name: '마커라이트 토큰', desc: '1~5개 누적 사격 버프 (포화·균형 → 명중+1 → 차폐무시 → 색적)' },
        { key: 'pf_artofwar', name: '전쟁의 기술 토큰', desc: '몬트카(이동+1") · 카우욘(은폐 무료 마커) 상태 표시' }
      ],
      vespid_stingwings: [
        { key: 'vsp_communion', name: '교감 포인트 토큰', desc: '누적·이월되는 교감 포인트 (사격 지정·임무·재굴림)' },
        { key: 'vsp_fragment', name: '중성자 파편 · 낙진 마커', desc: '운용 시 / 2" 진입 시 D3 피해 지속' }
      ],
      xv26_stealth_battlesuits: [
        { key: 'xv26_beacon', name: '호밍 비콘 마커', desc: '로드스타 설치 · 전략 단계 5+ 시 +1 CP' },
        { key: 'xv26_ambush', name: '매복 마커', desc: '2" 이내 적 사격 시 색적(Seek) 및 표식 중상' }
      ],
      hernkyn_yaegirs: [
        { key: 'hyg_resourceful', name: '임기응변 포인트', desc: '운용 중 APL +1 또는 체력 D3+1(워리어 4W) 회복' },
        { key: 'hyg_mine', name: 'HY-Pex 지뢰밭 마커', desc: '진짜 지뢰 3 + 더미 2 (3+D6 피해·행동 종료)' }
      ]
    },

    // ========================================================================
    // 4. 전투 해결기 자동 연동 (EXTRA_FACTION_COMBAT)
    // ========================================================================
    combat: {
      // 1) 패스파인더
      pathfinders: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, atkFf, defFf, isRanged, isMelee } = ctx;
        if (side === 'atk') {
          const isFusion = prof && /퓨전 수류탄/.test(String(prof.name || ''));
          if (isRanged && !isFusion && !(prof && prof._isUniversalGrenade)) {
            const opticActive = !!combat.pfOpticUsed;
            const mlChips = [
              { key: 'pf_ml_1', lvl: 1, label: '마커 1+ (포화·균형)' },
              { key: 'pf_ml_2', lvl: 2, label: '마커 2+ (명중+1)' },
              { key: 'pf_ml_3', lvl: 3, label: '마커 3+ (차폐 무시)' },
              { key: 'pf_ml_4', lvl: 4, label: '마커 4+ (저밀도 색적)' },
              { key: 'pf_ml_5', lvl: 5, label: '마커 5 (8" 색적)' }
            ];
            let baseMl = 0;
            mlChips.forEach(c => {
              const on = !!combat.ployConds[c.key];
              combat.ployCondChips.push({ key: c.key, label: c.label, active: on });
              if (on && c.lvl > baseMl) baseMl = c.lvl;
            });
            if (!opticActive && !isPfDrone(attacker) && hasTeamEquip(team, 'pf_e1') && baseMl >= 1 && baseMl < 5) {
              combat.ployActionBtns.push({
                label: '표적 분석 광학경 (마커 +1 · TP1회)',
                fn: "extUseEquipFlagInCombat('pfOpticUsed','pf_e1','atk','표적 분석 광학경 (마커 +1)')"
              });
            }
            const effMl = Math.min(5, baseMl + (opticActive && baseMl >= 1 ? 1 : 0));
            if (effMl >= 1) {
              combat.extraSaturate = true;
              combat.extraBalanced = true;
            }
            if (effMl >= 2 && prof) {
              const baseHit = parseHitVal(prof.hit);
              if (baseHit > 3) combat.atkHitMod -= 1;
            }
            if (effMl >= 3) combat.ignoreObscured = true;
            if (effMl >= 4) combat.extraSeekLight = true;
            if (effMl >= 1) {
              const tierTxt = [
                effMl >= 1 ? '1:포화·균형' : '',
                effMl >= 2 ? '2:명중+1(최대3+)' : '',
                effMl >= 3 ? '3:차폐무시' : '',
                effMl >= 4 ? '4:저밀도색적' : '',
                effMl >= 5 ? '5:8"색적' : ''
              ].filter(Boolean).join(' · ');
              combat.ployNotes.push(`[마커라이트 ${effMl}단계${opticActive ? ' (광학경+1)' : ''}] ${tierTxt}`);
            }
          }
          if (isRanged && attacker && (attacker.tplKey === 'pf_marksman' || String(attacker.name || '').includes('마크스맨'))) {
            combat.ignoreAtkInjured = true;
            combat.ployNotes.push('[요원 특성] 관성 댐퍼: 마크스맨 레일 라이플 명중 악화(부상 등) 무시');
          }
          if (isRanged && attacker && (attacker.tplKey === 'pf_transpectral' || String(attacker.name || '').includes('트랜스펙트럴'))) {
            combat.ignoreObscured = true;
            combat.ployNotes.push('[요원 특성] 다차원 시야: 사격 대상 차폐(Obscured) 무시');
          }
          if (isRanged && isPfPulseWeapon(prof) && (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'pf_pulse_drone')) {
            const pOn = !!combat.ployConds.pf_pulse_acc;
            combat.ployCondChips.push({ key: 'pf_pulse_acc', label: 'MV31 펄스 가속기 3" (살상5+·중상)', active: pOn });
            if (pOn) {
              combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
              combat.extraSevere = true;
              combat.ployNotes.push('[MV31 펄스 액셀러레이터 드론] 3" 내 펄스 무기: 살상 5+ 및 중상(Severe) 적용');
            }
          }
          if (isRanged && atkStrat.includes('pf_s3') && !isPfDrone(attacker)) {
            const bOn = !!combat.ployConds.pf_s3_3in;
            combat.ployCondChips.push({ key: 'pf_s3_3in', label: '유대: 아군 3" 내 (정확 1)', active: bOn });
            if (bOn) {
              combat.extraAccurate += 1;
              combat.ployNotes.push('[전략] 유대(Bonded): 아군(드론 제외) 3" 내 사격 시 정확 1(Accurate 1)');
            }
          }
          if (isRanged && atkFf.includes('pf_f2')) {
            combat.ployNotes.push('[화력] 지원 사격(Supporting Fire): 6" 이내 적 사격 시 아군 근접 교전 대상 차단 무시');
          }
        } else if (side === 'def') {
          if (isRanged && target && (target.tplKey === 'pf_shield_drone' || String(target.name || '').includes('실드 드론'))) {
            combat.ployPierceReduction = (combat.ployPierceReduction || 0) + 9;
            combat.ployNotes.push('[MV4 실드 드론] 방호 생성기: 상대 관통(Piercing) 규칙 완전 무시');
          }
          if (isRanged && defStrat.includes('pf_s4') && combat.cover) {
            combat.ployDefSvBonus += 1;
            combat.ployNotes.push('[전략] 엄폐 확보(Take Cover): 엄폐 방호 보전 시 방호 수치 SV +1 향상');
          }
          if (isRanged && defStrat.includes('pf_s2')) {
            const sOn = !!combat.ployConds.pf_s2_not_closest;
            combat.ployCondChips.push({ key: 'pf_s2_not_closest', label: '제압 사격: 최근접 외 사격 (적 재굴림 차단)', active: sOn });
            if (sOn) {
              combat.blockRerollOnes = true;
              combat.ployNotes.push('[전략] 제압 사격(Suppressing Fire): 최근접 유효 대상 외 사격 시 공격 주사위 재굴림 불가');
            }
          }
          if (isMelee && (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'pf_grav_drone')) {
            const gOn = !!combat.ployConds.pf_grav_6in;
            combat.ployCondChips.push({ key: 'pf_grav_6in', label: 'MV33 그라브 드론 6" (적 근접 명중+1 악화)', active: gOn });
            if (gOn) {
              combat.atkHitMod += 1;
              combat.ployNotes.push('[MV33 그라브-인히비터 드론] 6" 내 적 근접 명중 +1 악화 (부상과 누적!)');
            }
          }
          if (isMelee && defFf.includes('pf_f4')) {
            combat.ployNotes.push('[화력] 영거리 일제사격: 원거리 무기(수류탄 제외)로 반격 · 막기/궤멸/관통/격류 불가 · 준비+교전+펄스 무기 시 방어자 선제 해결');
          }
        }
      },

      // 2) 베스피드 스팅윙
      vespid_stingwings: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, atkFf, isRanged, isMelee } = ctx;
        const movedNow = !!(attacker && Array.isArray(attacker.actionsUsed) && attacker.actionsUsed.some(a => /재배치|질주|돌격|후퇴|비행|강습/.test(String(a))));
        if (side === 'atk') {
          if (isRanged && isVspNeutronWeapon(prof)) {
            const ncOn = movedNow || !!combat.ployConds.vsp_neutron_charge;
            if (!movedNow) combat.ployCondChips.push({ key: 'vsp_neutron_charge', label: '중성자 충전: 이동/비행함 (관통 1)', active: ncOn });
            if (ncOn) {
              combat.extraPiercing = Math.max(combat.extraPiercing || 0, 1);
              combat.ployNotes.push('[팩션 규칙] 중성자 충전(Neutron Charge): 이동/비행 후 중성자 무기 관통 1(Piercing 1)');
            }
          }
          if (isRanged && attacker && attacker.tplKey === 'vsp_warrior' && prof && /중성자 블래스터/.test(String(prof.name || ''))) {
            const wiOff = !!combat.ployConds.vsp_wi_spent;
            combat.ployCondChips.push({ key: 'vsp_wi_spent', label: '전사의 본능: 교감 소모함(미적용)', active: wiOff });
            if (!wiOff && !combat.vspCommRerollUsed) {
              combat.extraAccurate += 1;
              combat.ployNotes.push('[요원 특성] 전사의 본능: 교감 포인트 미소모 사격 시 정확 1(Accurate 1)');
            }
          }
          if (isRanged && !isVspDrone(attacker) && (team.operatives || []).some(o => o.currentWounds > 0 && isVspDrone(o))) {
            const agOn = !!combat.ployConds.vsp_aerial_guidance;
            combat.ployCondChips.push({ key: 'vsp_aerial_guidance', label: '감시 드론 공중 유도 6" (살상5+·포화)', active: agOn });
            if (agOn) {
              combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
              combat.extraSaturate = true;
              combat.ployNotes.push('[감시 드론] 공중 유도(Aerial Guidance): 6" 내 사격 시 살상 5+ 및 포화(Saturate)');
            }
          }
          if (atkStrat.includes('vsp_s3')) {
            const apOn = movedNow || !!combat.ployConds.vsp_s3_moved;
            if (!movedNow) combat.ployCondChips.push({ key: 'vsp_s3_moved', label: '공중 포식자: 이동/비행함 (균형)', active: apOn });
            if (apOn) {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 공중 포식자(Airborne Predators): 이동/비행 운용 중 무기 균형(Balanced)');
            }
          }
          if (isMelee && atkStrat.includes('vsp_s4') && prof && /발톱/.test(String(prof.name || ''))) {
            combat.atkHitMod -= 1;
            combat.ployLethal = Math.min(combat.ployLethal || 6, 5);
            combat.ployNotes.push('[전략] 독침(Sting): 발톱 명중 +1(3+), 살상 5+, 충격(Shock) 부여');
          }
          if (isMelee && !isVspDrone(attacker) && hasTeamEquip(team, 'vsp_e4')) {
            combat.extraCeaseless = true;
            combat.ployNotes.push('[장비] 공격 자극제(Aggression Stimulant): 근접전 무기 집요(Ceaseless)');
          }
          if (isRanged && atkFf.includes('vsp_f1')) {
            combat.ployNotes.push('[화력] 홑눈 시야(Ocelli): 비행 후 사격 시 고지(+3") 이점 적용 (교전 적 정확 1 · 저밀도 엄폐 은폐 조준)');
          }
          if (isRanged && atkFf.includes('vsp_f3')) {
            combat.ployNotes.push('[화력] 중성자 과부하: 4" 이내 적에게 결정적 성공 해결 시 추가 D3 피해!');
          }
          if (isMelee && atkFf.includes('vsp_f4')) {
            combat.ployNotes.push('[화력] 맹독 침: 근접전 결정적 성공 타격 시 추가 D3 피해!');
          }
        } else if (side === 'def') {
          if (isRanged && target && (isVspDrone(target) || target.tplKey === 'vsp_shadestrain')) {
            combat.ployPierceReduction = (combat.ployPierceReduction || 0) + 9;
            combat.ployNotes.push(`[요원 특성] ${isVspDrone(target) ? '회피 드론' : '셰이드스트레인 위장'}: 상대 관통(Piercing) 규칙 무시`);
          }
          if (isMelee && defStrat.includes('vsp_s1') && !isVspDrone(target)) {
            combat.defDmg4Minus1 = true;
            combat.ployNotes.push('[전략] 강화 외골격(Hardened Exoskeleton): 근접 일반 피해 4+ → -1 경감');
          }
          if (isMelee && defStrat.includes('vsp_s4')) {
            combat.ployNotes.push('[전략] 독침(Sting): 발톱 반격 명중 +1(3+), 살상 5+, 충격(Shock)');
          }
        }
      },

      // 3) XV26 스텔스 배틀슈트
      xv26_stealth_battlesuits: (ctx) => {
        const { side, team, attacker, target, prof, atkStrat, defStrat, isRanged, isMelee } = ctx;
        if (side === 'atk') {
          if (isRanged) {
            // 카우욘 (Accurate 1 / 2 / 3)
            const k1 = !!combat.ployConds.xv26_k1;
            const k2 = !!combat.ployConds.xv26_k2;
            const k3 = !!combat.ployConds.xv26_k3;
            combat.ployCondChips.push({ key: 'xv26_k1', label: '카우욘: 진영 3" 내 (정확1)', active: k1 });
            combat.ployCondChips.push({ key: 'xv26_k2', label: '카우욘: 아군 진영 내 (정확2)', active: k2 });
            combat.ployCondChips.push({ key: 'xv26_k3', label: '카우욘: 드롭존 3" 내 (정확3)', active: k3 });
            let kAcc = k3 ? 3 : (k2 ? 2 : (k1 ? 1 : 0));
            const shasvreAlive = (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'xv26_shasvre');
            const deadSuits = (team.operatives || []).filter(o => o.currentWounds <= 0 && !isXv26Drone(o)).length;
            if (kAcc >= 1 && shasvreAlive && deadSuits >= 2) {
              kAcc = Math.min(3, kAcc + 1);
              combat.ployNotes.push(`[샤스브레 대의] 아군 배틀슈트 ${deadSuits}기 무력화 → 카우욘 정확 +1 (최종 정확 ${kAcc})`);
            }
            if (kAcc > 0) {
              combat.extraAccurate += kAcc;
              combat.ployNotes.push(`[팩션 규칙] 카우욘(Kauyon): 정확 ${kAcc}${kAcc === 3 ? ' (드롭존 3" 특례 · 자동 3성공 확인)' : ''}`);
            }

            // 마커라이트 표식 (데지그네이터 / MV75 마커 드론)
            const hasMarkerSrc = (team.operatives || []).some(o => o.currentWounds > 0 && (o.tplKey === 'xv26_designator' || o.tplKey === 'xv26_marker_drone'));
            if (hasMarkerSrc) {
              const mkOn = !!combat.ployConds.xv26_marked;
              combat.ployCondChips.push({ key: 'xv26_marked', label: '마커라이트 표식 (중상/Severe)', active: mkOn });
              if (mkOn) {
                combat.extraSevere = true;
                combat.ployNotes.push('[마커라이트 표식] 표적 지정 적 사격 시 중상(Severe) 부여');
              }
            }
            // 집중 마커라이트 (데지그네이터 1AP -> 명중 +1)
            if ((team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'xv26_designator') && !(prof && prof._isUniversalGrenade)) {
              const fmOn = !!combat.ployConds.xv26_focused_ml;
              combat.ployCondChips.push({ key: 'xv26_focused_ml', label: '집중 마커라이트 (명중+1 · TP1회)', active: fmOn });
              if (fmOn) {
                combat.atkHitMod -= 1;
                combat.ployNotes.push('[데지그네이터] 집중 마커라이트: 데이터카드 원거리 명중 +1 향상');
              }
            }
            // 매복 준비 (xv26_s3)
            if (atkStrat.includes('xv26_s3')) {
              const ambOn = !!combat.ployConds.xv26_ambush_2in;
              combat.ployCondChips.push({ key: 'xv26_ambush_2in', label: '매복 마커 2" 내 (색적/Seek)', active: ambOn });
              if (ambOn) {
                combat.extraSeekLight = true;
                combat.ployNotes.push('[전략] 매복 준비(Prepare Ambush): 매복 마커 2" 내 적 사격 시 색적(Seek) 부여 후 마커 제거');
              }
            }
            // 고급 블랙선 필터 (xv26_e3)
            if (hasTeamEquip(team, 'xv26_e3')) {
              combat.ployNotes.push('[장비] 고급 블랙선 필터: 차폐 적 사격 시 공격 성공 1개 폐기 면제 (치명→일반 강등은 유지)');
            }
            // XV26 멀티트래커 (xv26_e1)
            if (prof && /버스트 캐논 \(소사\)/.test(String(prof.name || ''))) {
              if (combat.xv26MultiUsed) {
                combat.ployNotes.push('[장비] XV26 멀티트래커 적용됨: 격류 2" 또는 격류 3"(2차 대상 최대 1명)');
              } else if (hasTeamEquip(team, 'xv26_e1')) {
                combat.ployActionBtns.push({
                  label: '멀티트래커 사용 (격류 2"/3" · TP1회)',
                  fn: "extUseEquipFlagInCombat('xv26MultiUsed','xv26_e1','atk','XV26 멀티트래커 (격류 2\"/3\")')"
                });
              }
            }
          }
          // 인내하는 사냥꾼 (xv26_s1): 소진 적 대상
          if (atkStrat.includes('xv26_s1') && target && !target.ready) {
            combat.extraBalanced = true;
            if (isRanged) combat.extraSaturate = true;
            combat.ployNotes.push(`[전략] 인내하는 사냥꾼(Patient Hunters): 소진된 적 대상 균형${isRanged ? ' + 포화(Saturate)' : ''}`);
          }
          // 단결의 유대 (xv26_s2)
          if (atkStrat.includes('xv26_s2') && !isXv26Drone(attacker)) {
            const buOn = !!combat.ployConds.xv26_s2_6in;
            combat.ployCondChips.push({ key: 'xv26_s2_6in', label: '단결의 유대 6" (부상 명중 무시)', active: buOn });
            if (buOn) {
              combat.ignoreAtkInjured = true;
              combat.ployNotes.push('[전략] 단결의 유대(Bonds of Unity): 6" 아군 인접 시 APL 변화 및 부상 명중 페널티 무시');
            }
          }
        } else if (side === 'def') {
          if (isRanged && defStrat.includes('xv26_s4') && !combat.closeRange && !combat.obscured) {
            combat.ployNotes.push('[전략] 홀로웨이브 대항책(6" 초과): 공격자는 미해결 일반 성공 1개(없으면 치명 1개)를 폐기해야 함 (차폐와 비중복)');
          }
        }
      },

      // 4) 헤른킨 예거
      hernkyn_yaegirs: (ctx) => {
        const { side, team, attacker, target, prof, wr, atkStrat, defStrat, defFf, isRanged, isMelee } = ctx;
        if (side === 'atk') {
          // 양각대 (거너 APM 런처)
          if (isRanged && prof && /APM 런처/.test(String(prof.name || ''))) {
            const moved = !!(attacker && Array.isArray(attacker.actionsUsed) && attacker.actionsUsed.some(a => /재배치|질주|돌격|후퇴/.test(String(a))));
            const bipodOn = !moved || !!(attacker && attacker.counteracting) || !!combat.ployConds.hyg_bipod_on;
            if (moved) combat.ployCondChips.push({ key: 'hyg_bipod_on', label: '양각대: 미이동/대응 확인 (집요)', active: bipodOn });
            if (bipodOn) {
              combat.extraCeaseless = true;
              combat.ployNotes.push('[무기 규칙] 양각대(Bipod*): 미이동·대응 사격 시 집요(Ceaseless) 자동 적용');
            }
          }
          // 예거 트래커 (전대역 바이저 & 추적 본능)
          if (attacker && (attacker.tplKey === 'hyg_tracker' || String(attacker.name || '').includes('트래커'))) {
            const in6 = !!combat.closeRange || !!combat.ployConds.hyg_trk_6in;
            if (!combat.closeRange) combat.ployCondChips.push({ key: 'hyg_trk_6in', label: '트래커 6" 이내 (색적·차폐무시·맹공)', active: in6 });
            if (in6) {
              if (isRanged) {
                combat.extraSeekLight = true;
                combat.ignoreObscured = true;
                combat.ployNotes.push('[예거 트래커] 전대역 바이저(6"): 저밀도 색적 + 차폐 무시');
              }
              if (target && !target.ready) {
                combat.extraPunishing = true;
                combat.ployNotes.push('[예거 트래커] 추적 본능(6" 소진 적): 맹공(Punishing) 자동 적용');
              }
            }
          }
          // 은폐 교전 (hyg_s1 · 26.11 에라타)
          if (isRanged && atkStrat.includes('hyg_s1')) {
            const heOn = !!combat.ployConds.hyg_s1_cover;
            combat.ployCondChips.push({ key: 'hyg_s1_cover', label: '은폐 교전: 표적 시점 엄폐 (집요/집요+균형)', active: heOn });
            if (heOn) {
              const alreadyCeaseless = !!(wr && wr.ceaseless) || combat.extraCeaseless;
              combat.extraCeaseless = true;
              if (alreadyCeaseless) {
                combat.extraBalanced = true;
                combat.ployNotes.push('[전략] 은폐 교전(26.11 에라타): 이미 집요 보유 → 집요 + 균형(Balanced) 동시 적용!');
              } else {
                combat.ployNotes.push('[전략] 은폐 교전(Hidden Engagement): 사격 무기 집요(Ceaseless) 적용');
              }
            }
          }
          // 플라즈마 나이프 장비 (hyg_e1): 기존 상위 플라즈마 나이프 보유 시 균형 부여
          if (isMelee && hasTeamEquip(team, 'hyg_e1') && prof && /플라즈마 나이프/.test(String(prof.name || '')) && !prof._equipId && prof.atk >= 4) {
            combat.extraBalanced = true;
            combat.ployNotes.push('[장비] 플라즈마 나이프(상위 보유): 기존 플라즈마 나이프에 균형(Balanced) 부여');
          }
          // 숙련된 검술 (hyg_s2)
          if (isMelee && atkStrat.includes('hyg_s2')) {
            if (prof && prof.atk < 4) combat.atkDiceMod += 1;
            const alreadyBal = !!(wr && wr.balanced) || combat.extraBalanced;
            if (alreadyBal) {
              combat.extraCeaseless = true;
              combat.ployNotes.push('[전략] 숙련된 검술: 근접 ATK +1(최대 4) · 이미 균형 보유 → 집요(Ceaseless) 승격!');
            } else {
              combat.extraBalanced = true;
              combat.ployNotes.push('[전략] 숙련된 검술(Masterful Bladework): 근접 ATK +1(최대 4) + 균형(Balanced)');
            }
          }
          // 안정화 볼트 탄환 (hyg_e2)
          if (isRanged && prof && /볼트 샷건 \(원거리\)/.test(String(prof.name || ''))) {
            if (combat.hygStabUsed) {
              combat.atkHitMod -= 1;
              combat.rangedNormDmgBonus += 1;
              combat.rangedCritDmgBonus += 1;
              combat.extraAccurate += 1;
              combat.ployNotes.push('[장비] 안정화 볼트 탄환 적용됨: 명중 +1(4+), 피해 +1/+1(3/4), 정확 1');
            } else if (hasTeamEquip(team, 'hyg_e2')) {
              combat.ployActionBtns.push({
                label: '안정화 볼트 탄환 (4+ · 3/4 · 정확1 · TP2회)',
                fn: "extUseEquipFlagInCombat('hygStabUsed','hyg_e2','atk','안정화 볼트 탄환')"
              });
            }
          }
          // 파이어스톰 볼트 탄환 (hyg_e3)
          if (isRanged && prof && /볼트 샷건 \(근거리\)/.test(String(prof.name || ''))) {
            if (combat.hygFirestormUsed) {
              combat.ployNotes.push('[장비] 파이어스톰 볼트 탄환 적용됨: 폭발 1"(Blast 1")');
            } else if (hasTeamEquip(team, 'hyg_e3')) {
              combat.ployActionBtns.push({
                label: '파이어스톰 볼트 탄환 (폭발 1" · TP1회)',
                fn: "extUseEquipFlagInCombat('hygFirestormUsed','hyg_e3','atk','파이어스톰 볼트 탄환 (폭발 1\")')"
              });
            }
          }
        } else if (side === 'def') {
          if (isRanged && defFf.includes('hyg_f1')) {
            combat.downgradeCritCount = 99;
            combat.ployNotes.push('[화력] 완강함(Sturdy): 공격자의 모든 보전 결정적 성공 → 일반 성공 강등!');
          }
          if (isRanged && hasTeamEquip(team, 'hyg_e4')) {
            const isBlastOrTorrent = !!(wr && (wr.blast > 0 || wr.torrent > 0));
            if (isBlastOrTorrent) {
              if (!combat.ployDefFreeRerollUsed) combat.ployDefFreeReroll += 1;
              combat.ployNotes.push('[장비] KV-세라마이드 내갑옷: 폭발/격류 피격 방어 주사위 1개 무료 재굴림');
            }
          }
          if (isMelee && defStrat.includes('hyg_s2') && target && target.order === 'conceal') {
            combat.defExtraBalanced = true;
            combat.ployNotes.push('[전략] 숙련된 검술: 은폐 반격 시 근접 ATK +1(최대 4) + 균형(이미 균형 시 집요)');
          }
        }
      }
    },

    // ========================================================================
    // 5. 총력전 플로이 즉발 효과 (EXTRA_FACTION_FIREFIGHT_INSTANT)
    // ========================================================================
    firefightInstant: {
      hyg_f1: () => {
        if (!combat || combat.mode !== 'ranged') return;
        let changed = 0;
        (combat.atkDice || []).forEach(d => {
          if (!d.discarded && d.res === 'crit') {
            d.res = 'hit';
            changed += 1;
          }
        });
        if (changed > 0) {
          if (combat.defRolled && typeof calcShootingDamage === 'function') calcShootingDamage();
          if (typeof renderCombat === 'function') renderCombat();
          toast(`완강함(Sturdy) 즉발! 상대 결정적 성공 ${changed}개 → 일반 성공 강등`);
        }
      }
    },

    // ========================================================================
    // 6. 전용 장비 추가 무기 자동 부착 (EXTRA_FACTION_EQUIP_WEAPONS)
    // ========================================================================
    equipWeapons: {
      hernkyn_yaegirs: (list, team, op, mode, addIfMissing) => {
        if (mode !== 'melee') return;
        if (!hasTeamEquip(team, 'hyg_e1')) return;
        const hasBetter = list.some(p => /플라즈마 나이프/.test(String(p.name || '')) && p.atk >= 4);
        if (!hasBetter) {
          addIfMissing({ name: '플라즈마 나이프 (전용 장비)', atk: 3, hit: '4+', dmg: '3/5', wr: '살상 5+', _equipId: 'hyg_e1' });
        }
      }
    },

    // ========================================================================
    // 7. 트래커 상단 인터랙티브 규칙 배너 (EXTRA_FACTION_TRACKER_BANNERS)
    // ========================================================================
    trackerBanner: {
      pathfinders: (team, teamKey) => {
        const st = extGetStore(team);
        const act = st.pfArtActive || '';
        const mUsed = !!st.pfMontkaUsed && st.pfMontkaTp !== state.tp;
        const kUsed = !!st.pfKauyonUsed && st.pfKauyonTp !== state.tp;
        const ctrlAlive = (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'pf_drone_ctrl');
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.5);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
                <button type="button" class="rule-pill rule-pill-orange" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','마커라이트',event)">${ktFactionTokenSvg('pf_markerlight', 15)}<span>마커 1~5 ?</span></button>
                <button type="button" class="status-chip ${act === 'montka' ? 'on-orange' : ''}" ${mUsed ? 'disabled' : ''} onclick="tvSetPfArtOfWar('${teamKey}','montka')">몬트카(M+1")${mUsed ? ' ✓' : ''}</button>
                <button type="button" class="status-chip ${act === 'kauyon' ? 'on-orange' : ''}" ${kUsed ? 'disabled' : ''} onclick="tvSetPfArtOfWar('${teamKey}','kauyon')">카우욘(무료마커)${kUsed ? ' ✓' : ''}</button>
              </div>
              ${ctrlAlive ? '<span class="badge badge-cyan mono shrink-0">드론 M+2"</span>' : ''}
            </div>
            <div style="font-size:10px;color:#cbd5e1;padding:0 4px;">1:포화·균형 · 2:명중+1(3+) · 3:차폐무시 · 4:저밀도색적 · 5:8"색적</div>
          </div>`;
      },

      vespid_stingwings: (team, teamKey) => {
        const st = extGetStore(team);
        const pts = typeof st.vspCommunion === 'number' ? st.vspCommunion : 0;
        const hasDrone = (team.operatives || []).some(o => o.currentWounds > 0 && isVspDrone(o));
        return `
          <div class="flex items-center justify-between gap-2" style="background:rgba(6,182,212,0.14);border:1px solid rgba(6,182,212,0.52);border-radius:10px;padding:5px 8px;">
            <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
              <button type="button" class="rule-pill rule-pill-cyan" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','교감',event)">${ktFactionTokenSvg('vsp_communion', 16)}<span>교감 ${pts}pt ?</span></button>
              <button type="button" class="rule-pill rule-pill-orange" onclick="openRulePopup('trait','중성자 충전',event)">충전(관통1) ?</button>
              <span class="mono" style="font-size:10px;color:#a5f3fc;">${hasDrone ? '드론 +1' : '드론 부재'}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','vspCommunion',-1,0,99,'교감 포인트')">-</button>
              <button class="btn btn-xs btn-ghost-cyan" style="min-height:26px;padding:2px 6px;" onclick="tvRollVspCommunion('${teamKey}')">+D3${hasDrone ? '+1' : ''}</button>
              <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','vspCommunion',1,0,99,'교감 포인트')">+</button>
            </div>
          </div>`;
      },

      xv26_stealth_battlesuits: (team, teamKey) => {
        const st = extGetStore(team);
        const placed = !!st.xv26BeaconPlaced;
        const objCnt = typeof st.xv26BeaconObjCnt === 'number' ? st.xv26BeaconObjCnt : 0;
        const deadSuits = (team.operatives || []).filter(o => o.currentWounds <= 0 && !isXv26Drone(o)).length;
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2" style="background:rgba(217,119,6,0.15);border:1px solid rgba(217,119,6,0.55);border-radius:10px;padding:5px 8px;">
              <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
                <button type="button" class="rule-pill rule-pill-orange" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','스텔스 필드',event)">${ktFactionTokenSvg('xv26_beacon', 15)}<span>은폐 3" 불가시 ?</span></button>
                <button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','카우욘',event)">카우욘${deadSuits >= 2 ? '(+1!)' : ''} ?</button>
                <button type="button" class="status-chip ${placed ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','xv26BeaconPlaced',true,true)">비콘 ${placed ? '설치됨' : '운반중'}</button>
              </div>
              ${placed ? `
                <div class="flex items-center gap-1 shrink-0">
                  <button class="btn btn-xs" style="min-height:26px;padding:2px 5px;" onclick="extAdjustCounter('${teamKey}','xv26BeaconObjCnt',-1,0,3,'6\" 목표물')" title="비콘 6인치 내 목표물 수">-</button>
                  <button class="btn btn-xs btn-ghost-orange" style="min-height:26px;padding:2px 6px;" onclick="tvRollXv26Beacon('${teamKey}')">CP(D6+${objCnt})</button>
                  <button class="btn btn-xs" style="min-height:26px;padding:2px 5px;" onclick="extAdjustCounter('${teamKey}','xv26BeaconObjCnt',1,0,3,'6\" 목표물')" title="비콘 6인치 내 목표물 수">+</button>
                </div>` : ''}
            </div>
            <div style="font-size:10px;color:#fde68a;padding:0 4px;">카우욘: 진영 3"내 정확1 · 진영 내 정확2 · 드롭존 3"내 정확3</div>
          </div>`;
      },

      hernkyn_yaegirs: (team, teamKey) => {
        const st = extGetStore(team);
        const pts = typeof st.hygResourceful === 'number' ? st.hygResourceful : 0;
        const fk = !!st.hygFallenKinPlaced;
        return `
          <div class="flex items-center justify-between gap-2" style="background:rgba(234,88,12,0.15);border:1px solid rgba(234,88,12,0.52);border-radius:10px;padding:5px 8px;">
            <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
              <button type="button" class="rule-pill rule-pill-orange" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','임기응변',event)">${ktFactionTokenSvg('hyg_resourceful', 16)}<span>임기응변 ${pts}pt ?</span></button>
              ${state.tp === 1 ? `<button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','대담한 탐험가',event)">TP1 4" 전진 ?</button>` : ''}
              <button type="button" class="status-chip ${fk ? 'on-orange' : ''}" onclick="extSetOption('${teamKey}','hygFallenKinPlaced',true,true)">동족 마커 ${fk ? 'ON' : 'OFF'}</button>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','hygResourceful',-1,0,9,'임기응변 포인트')">-</button>
              <button class="btn btn-xs btn-ghost-orange" style="min-height:26px;padding:2px 6px;" onclick="tvCalcHygResourceful('${teamKey}')">산정</button>
              <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="extAdjustCounter('${teamKey}','hygResourceful',1,0,9,'임기응변 포인트')">+</button>
            </div>
          </div>`;
      }
    },

    // ========================================================================
    // 8. 전환점(TP) 초기화 훅 (EXTRA_FACTION_TP_RESET)
    // ========================================================================
    tpReset: {
      pathfinders: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        st.pfArtActive = '';
        if (nextTp === 1) {
          st.pfMontkaUsed = false; st.pfKauyonUsed = false;
          st.pfMontkaTp = 0; st.pfKauyonTp = 0;
        }
        prescNotes.push(`${who} 패스파인더: 이전 TP 전쟁의 기술 해제 (미사용 몬트카/카우욘 전략 갬빗 선택 가능)`);
      },
      vespid_stingwings: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        const hasDrone = (team.operatives || []).some(o => o.currentWounds > 0 && isVspDrone(o));
        const hasNeuro = typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(team, 'vsp_e1');
        const r1 = rollD3();
        const r2 = hasNeuro ? rollD3() : 0;
        const base = hasNeuro ? Math.max(r1, r2) : r1;
        const gain = base + (hasDrone ? 1 : 0);
        st.vspCommunion = (typeof st.vspCommunion === 'number' ? st.vspCommunion : 0) + gain;
        prescNotes.push(`${who} 베스피드 교감 +${gain}pt 획득 (누적 ${st.vspCommunion}pt · 26.10 이월 규칙 반영)`);
      },
      xv26_stealth_battlesuits: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        if (st.xv26BeaconPlaced) {
          prescNotes.push(`${who} XV26 호밍 비콘: 준비 단계 D6(+6" 내 목표물 수) 5+ 시 +1 CP 판정 (배너 버튼 사용)`);
        }
      },
      hernkyn_yaegirs: (team, nextTp, prescNotes, who) => {
        const st = extGetStore(team);
        if (nextTp >= 2) {
          const aliveOps = (team.operatives || []).filter(o => o.currentWounds > 0);
          const base = aliveOps.length >= 5 ? 2 : (aliveOps.length >= 1 ? 1 : 0);
          const theynAlive = aliveOps.some(o => o.tplKey === 'hyg_theyn' || String(o.name || '').includes('세인'));
          st.hygResourceful = base + (theynAlive ? 1 : 0);
          prescNotes.push(`${who} 헤른킨 예거 임기응변: 이전 포인트 소멸 → 신규 ${st.hygResourceful}pt 자동 산정 (적 장악 범위 내 아군 제외 확인)`);
        } else {
          st.hygResourceful = 0;
        }
      }
    },

    // ========================================================================
    // 9. 전략 단계 갬빗 안내 (EXTRA_FACTION_GAMBIT_NOTES)
    // ========================================================================
    gambitNotes: {
      pathfinders: (team, who) => {
        const st = extGetStore(team);
        const notes = [];
        const shasuiAlive = (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'pf_shasui');
        if (shasuiAlive && (!st.pfMontkaUsed || !st.pfKauyonUsed)) {
          const rem = [!st.pfMontkaUsed ? '몬트카(이동+1")' : '', !st.pfKauyonUsed ? '카우욘(은폐 무료 마커)' : ''].filter(Boolean).join(' / ');
          notes.push(`${who} 샤스우이 [전쟁의 기술] 갬빗 사용 가능: ${rem}`);
        }
        return notes;
      },
      vespid_stingwings: (team, who) => {
        const notes = [`${who} 베스피드: 준비 단계 교감 포인트 D3(+감시 드론 1) 누적 · 스트레인 리더 지정 전략 플로이 0 CP 확인`];
        return notes;
      },
      xv26_stealth_battlesuits: (team, who) => {
        const notes = [];
        const shasvreAlive = (team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'xv26_shasvre');
        if (shasvreAlive) {
          notes.push(`${who} XV26 샤스브레 [XV26 드론 컨트롤러] 갬빗: 드론 1기 미션 행동·목표물 APL 제한 해제`);
        }
        if (typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(team, 'xv26_e2')) {
          notes.push(`${who} [역네트워크 교란기] 갬빗: 목표물 1곳 지정 → 3" 내 경합 적 총 APL -1`);
        }
        return notes;
      },
      hernkyn_yaegirs: (team, who) => {
        const notes = [];
        if (state && state.tp === 1) {
          notes.push(`${who} 헤른킨 예거 TP1 [대담한 탐험가] 갬빗: 드롭존 내 아군 전원 드롭존 4" 이내까지 무료 재배치!`);
        }
        if ((team.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'hyg_bombast')) {
          notes.push(`${who} 예거 봄바스트 [로트락 협상] 갬빗: 전략 단계 즉시 무료 사격 수행 가능`);
        }
        return notes;
      }
    },

    // ========================================================================
    // 10. 이동력/방호 보정 & 로스터 규칙 검증 (moveMod / svMod / rosterCheck)
    // ========================================================================
    moveMod: {
      pathfinders: (op, ownerTeam) => {
        let mod = 0;
        const st = extGetStore(ownerTeam);
        if (st.pfArtActive === 'montka') mod += 1;
        if (isPfDrone(op) && (ownerTeam.operatives || []).some(o => o.currentWounds > 0 && o.tplKey === 'pf_drone_ctrl')) {
          mod += 2;
        }
        return mod;
      }
    },

    svMod: {},

    rosterCheck: {
      pathfinders: (f, tpl, key, draftObj, isAdd) => {
        if (!isAdd) return '';
        const counts = (draftObj && draftObj.counts) || {};
        let slotsUsed = 0;
        Object.entries(counts).forEach(([k, n]) => {
          slotsUsed += (k === 'pf_recon_drone' ? n * 2 : n);
        });
        const addCost = key === 'pf_recon_drone' ? 2 : 1;
        if (slotsUsed + addCost > 11) {
          return '패스파인더는 리더 외 최대 11슬롯까지만 편성할 수 있습니다 (MB3 리콘 드론은 2슬롯 차지).';
        }
        return '';
      },
      xv26_stealth_battlesuits: (f, tpl, key, draftObj, isAdd) => {
        const counts = (draftObj && draftObj.counts) || {};
        const sels = (draftObj && draftObj.slotSelections) || {};
        let fusionCnt = 0;
        if (sels.xv26_shasvre && sels.xv26_shasvre.main === 'fusion') fusionCnt += 1;
        Object.entries(counts).forEach(([k, n]) => {
          if (n > 0 && sels[k] && sels[k].main === 'fusion') fusionCnt += n;
        });
        if (isAdd && sels[key] && sels[key].main === 'fusion') fusionCnt += 1;
        if (fusionCnt > 2) {
          return 'XV26 스텔스 배틀슈트 킬팀은 퓨전 블래스터를 팀 전체 최대 2정까지만 장비할 수 있습니다.';
        }
        return '';
      }
    }
  });
})();

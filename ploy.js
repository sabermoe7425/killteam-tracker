/* ============================================================================
   KILL TEAM 3RD (KT24) v6.26 - 플로이 · 장비 4종 · 전투 준비 · 고정 규칙 모듈 (ploy.js)
   12개 팩션 전략/총력전 플로이 & 전용 장비 / 공용 장비 4종 선택 / 전투 준비 / 출격 전 고정 팝업
   * 선행 로드 필수: data.js *
   ============================================================================ */

const UNIVERSAL_FIREFIGHT_PLOYS = [
  {
    id: 'cmd_reroll', name: '지휘 재굴림', eng: 'Command Re-roll', cp: 1, repeatable: true,
    timing: '공격 · 방어 · 판정 주사위 직후',
    desc: '방금 굴린 공격/방어/판정 주사위 1개를 다시 굴립니다. (같은 주사위 중복 불가 · CP가 남으면 TP당 여러 번 사용 가능)'
  }
];

const UNIVERSAL_EQUIPMENT = [
  {
    id: 'u_explosive', name: '폭발 수류탄 (프래그/크랙)', eng: 'Explosive Grenades', icon: '', max: 2, usageScope: 'per_battle', isExplosive: true,
    source: 'KT24 Universal Equipment PDF (2026)', verifiedAt: '2026-12-15',
    desc: '전투당 총 2회(프래그 2 / 크랙 2 / 각 1): 프래그(4A 4+ 2/4 · 사거리 6", 폭발 2", 포화) 또는 크랙(4A 4+ 4/5 · 사거리 6", 관통 1, 포화) — 전투 해결기 무기 자동 추가.'
  },
  {
    id: 'u_utility', name: '유틸리티 수류탄 (연막/섬광)', eng: 'Utility Grenades', icon: '', max: 2, usageScope: 'per_battle', isUtility: true,
    source: 'KT24 Universal Equipment PDF & 26.08~12 패치', verifiedAt: '2026-12-15',
    desc: '전투당 총 2회(연막 2 / 섬광 2 / 각 1): 연막탄(6" 내 배치 · 1" 내 2" 밖 차폐 · 연막 내 완전 위치 적 사격 시 관통 2/결정적 관통 2 → 1 완화) 또는 섬광탄(6" 내 대상·1" 스플래시 · 유효 대상 2+ / 그 외 3+ 혼미 · 26.12).'
  },
  {
    id: 'u_ammo', name: '탄약 보관함 (×1)', eng: '1x Ammo Cache', icon: '', max: 1, usageScope: 'per_tp', isMarker: true, markerLabel: '탄약 보관함',
    source: 'KT24 Universal Equipment PDF (2026)', verifiedAt: '2026-12-15',
    desc: '아군 진영 완전 내부 배치 · TP당 1회 [탄약 보급(0 AP)]: 마커 통제 아군이 다음 TP 시작까지 데이터카드 무기 사격 시 공격 주사위 1개 무료 재굴림 (교전 자동 반영).'
  },
  {
    id: 'u_comms', name: '통신 중계기 (×1)', eng: '1x Comms Device', icon: '', max: 0, usageScope: 'passive', isMarker: true, markerLabel: '통신 중계기', manualConfirm: true,
    source: 'KT24 Universal Equipment PDF (2026)', verifiedAt: '2026-12-15',
    desc: '아군 진영 완전 내부 배치 · 이 마커를 통제(장악 범위 1" 내) 중인 아군의 아군 대상 지원(SUPPORT) 규칙 사거리 +3" 확장 (상대 마커 혜택 불가).'
  },
  {
    id: 'u_mines', name: '지뢰 (×1)', eng: '1x Mines', icon: '', max: 1, usageScope: 'per_battle', isMarker: true, markerLabel: '지뢰',
    source: 'KT24 Universal Equipment PDF (Errata)', verifiedAt: '2026-12-15',
    desc: '아군 진영 완전 내부 배치(다른 마커·출입구·접근 지형 2" 초과) · 최초로 요원 장악 범위(1")에 닿으면 마커 제거 후 해당 요원(피아 불문)에게 D3+3 피해 (기폭 버튼 연동).'
  },
  {
    id: 'u_light_barricade', name: '저밀도 엄폐 바리케이드 (×2)', eng: '2x Light Barricades', icon: '', max: 0, usageScope: 'passive', manualConfirm: true,
    source: 'KT24 Universal Equipment PDF (Errata)', verifiedAt: '2026-12-15',
    desc: '저밀도 엄폐 지형(받침대는 무의미·노출) · 전투 전 아군 진영 완전 내부 바닥에 2개 배치 (다른 장비 지형·출입구·접근 지형 2" 초과 이격).'
  },
  {
    id: 'u_heavy_barricade', name: '고밀도 엄폐 바리케이드 (×1)', eng: '1x Heavy Barricade', icon: '', max: 0, usageScope: 'passive', manualConfirm: true,
    source: 'KT24 Universal Equipment PDF (Errata 1.2)', verifiedAt: '2026-12-15',
    desc: '고밀도 엄폐 지형 · 전투 전 아군 드롭존 4" 이내 바닥에 1개 배치 (다른 장비 지형·출입구·접근 지형 2" 초과 이격 · 에라타 1.2).'
  },
  {
    id: 'u_portable_barricade', name: '휴대용 바리케이드 (×1)', eng: '1x Portable Barricade', icon: '', max: 0, usageScope: 'passive', manualConfirm: true,
    source: 'KT24 Universal Equipment PDF (Errata 1.2)', verifiedAt: '2026-12-15',
    desc: '저밀도·보호(엄폐 시 SV +1, 최대 2+)·휴대(바리케이드 안쪽(inside)에 붙어 있어야 연결 및 엄폐 인정 [26.12] · 안쪽 밀착 시 1 AP 이동력 -2" 동반 이동, 등반/낙하/점프/재배치 불가 · 교전 SV +1 토글 연동).'
  },
  {
    id: 'u_ladder', name: '전술 사다리 (×2)', eng: '2x Ladders', icon: '', max: 0, usageScope: 'passive', manualConfirm: true,
    source: 'KT24 Universal Equipment PDF (2026)', verifiedAt: '2026-12-15',
    desc: '무의미·노출 지형 · 등반 시 수직 거리 1" 취급(액션당 1회 제한 · 등반 중 사다리가 장악 범위 1"를 벗어나면 남은 구간 할인 해제 · 26.10 패치) · 아군 진영 2" 이상 지형에 2개 배치.'
  },
  {
    id: 'u_razor_wire', name: '철조망 (×1)', eng: '1x Razor Wire', icon: '', max: 0, usageScope: 'passive', manualConfirm: true,
    source: 'KT24 Universal Equipment PDF (Errata)', verifiedAt: '2026-12-15',
    desc: '노출·방해(Obstructing) 지형 · 아군 진영 바닥 배치(장비 지형·출입구·접근 지형 2" 초과) · 1" 이내에서 통과·넘을 때 이동 거리 추가 +1" 소모 (에라타 반영).'
  },
  {
    id: 'u_breaching_charge', name: '돌파 폭약 (×1)', eng: '1x Breaching Charge', icon: '', max: 1, usageScope: 'per_battle',
    source: 'KT24 Universal Equipment PDF (2026)', verifiedAt: '2026-12-15',
    desc: '전투당 1회: 아군이 돌파(Breach) 행동 수행 시 데이터카드에 breach marker가 있는 것처럼 AP -1 할인(최소 1 AP · 사용 기록 연동).'
  }
];

const FACTION_PLOYS = {
  nemesis_claw: {
    strategy: [
      {
        id: 'nc_s1',
        name: '사냥감 포착',
        eng: 'Preysight',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군 네메시스 클로우가 사격(Shoot) 수행 시 선택 적용 · 효과: 해당 행동 끝까지 원거리 무기에 사거리 6"(Range 6") 및 저밀도 색적(Seek Light) 부여 (26.06 PDF · 교전 토글 반영).'
      },
      {
        id: 'nc_s2',
        name: '어둠으로의 귀환',
        eng: 'Return to Darkness',
        cp: 1,
        desc: '비용: 1 CP · 조건: 전략 단계 발동 즉시 · 효과: 아군 1명 즉시 무료 후퇴 또는 재배치(최대 4" 제한 · 고밀도 지형 장악 범위 내 또는 고지 아래 종료 · 적에게 가까워질 수 없음 · 26.06 PDF).'
      },
      {
        id: 'nc_s3',
        name: '검은 사냥',
        eng: 'The Black Hunt',
        cp: 1,
        desc: '비용: 1 CP · 조건: 행동 시작 시점에 이미 체력이 감소한(Wounded) 적을 사격·근접·반격할 때(26.10.28 패치) · 효과: 공격 주사위 1개 무료 재굴림(균형/Balanced · 교전 자동 반영).'
      },
      {
        id: 'nc_s4',
        name: '우리가 너희를 찾으러 왔다',
        eng: 'We Have Come For You',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군 운용의 첫 행동으로 돌격(Charge)을 마칠 때 · 효과: 장악 범위 내 적 1명에게 즉시 D3 피해 (발동 후 돌격 종료 시 적용).'
      }
    ],
    firefight: [
      {
        id: 'nc_f1',
        name: '비열한 싸움꾼',
        eng: 'Dirty Fighter',
        cp: 1,
        timing: '근접 반격(Retaliate) 주사위 해결 시작 시',
        desc: '비용: 1 CP · 조건: 아군이 근접 반격(방어자) 중 주사위 해결 시작 단계 · 효과: 아군 성공 주사위 1개를 정상 순서보다 먼저 해결 (단 해당 교전에서 추가 성공 해결 불가 · 근접전 연동).'
      },
      {
        id: 'nc_f2',
        name: '거짓 황제에게 죽음을',
        eng: 'Death to the False Emperor',
        cp: 1,
        timing: '제국(IMPERIUM) 적 공격 굴림 직후',
        desc: '비용: 1 CP · 조건: IMPERIUM 키워드 적 사격·근접·반격 공격 굴림 직후 · 효과: 해당 교전 끝까지 집요(Ceaseless) 부여, ADEPTUS ASTARTES 키워드 보유 시 혹독(Relentless) 부여 (교전 즉발 반영).'
      },
      {
        id: 'nc_f3',
        name: '살육의 본능',
        eng: 'Proclivity for Murder',
        cp: 1,
        timing: '장악 범위 내 적 무력화 직후',
        desc: '비용: 1 CP · 조건: 아군이 장악 범위 내 적을 무력화한 직후 · 효과: 즉시 무료 돌격(최대 3") 또는 무료 질주 수행 (이전 행동 제약 무시).'
      },
      {
        id: 'nc_f4',
        name: '복스 비명',
        eng: 'Vox Scream',
        cp: 1,
        timing: '상대가 아군 시야에 들어오는 적 운용 선언 시',
        desc: '비용: 전투 중 1회차 1 CP (이후 사용 시마다 +1 CP 추가 · WCW 패치) · 효과: 1D6 > 적 APL이면 운용 차단 (≤ APL이면 CP 환급 및 이번 TP 재사용 불가 · 주사위 판정 연동).'
      }
    ],
    equipment: [
      { id: 'nc_e1', name: '그리즐리 트로피', eng: 'Grisly Trophy', icon: '', max: 1, usageScope: 'per_battle', handler: 'trophy_token', source: 'KT24 Nemesis Claw Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '전투당 1회: 아군이 2" 내 적을 무력화할 때 트로피 토큰 획득. 토큰 보유 아군 시야·2" 내 적 무기 ATK -1 (교전 자동 반영).' },
      { id: 'nc_e2', name: '플레이드 스킨', eng: 'Flayed Skin', icon: '', max: 0, usageScope: 'passive', handler: 'combat', source: 'KT24 Nemesis Claw Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '상시: 아군 2" 이내 적이 사격·근접·반격 시 공격 주사위 눈 1 재굴림 불가 (교전 자동 반영).' },
      { id: 'nc_e3', name: '체인 스네어', eng: 'Chain Snare', icon: '', max: 1, usageScope: 'per_tp', handler: 'retreat', source: 'KT24 Nemesis Claw Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 아군 1명과 단독 교전 중인 적이 후퇴 시 2D6(적 최대 W 높으면 1D6) 중 4+ 시 후퇴 차단·AP 미소모 (적 후퇴 시 자동 판정).' },
      { id: 'nc_e4', name: '컴스 재머', eng: 'Comms Jammers', icon: '', max: 0, usageScope: 'passive', handler: 'manual', manualConfirm: true, source: 'KT24 Nemesis Claw Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '상시: 아군 3" 이내 적 요원의 APL 수치 증가 불가 (현장 수동 확인·기록 제공).' }
    ]
  },
  death_korps: {
    strategy: [
      {
        id: 'dk_s1',
        name: '공성전',
        eng: 'Siege Warfare',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군 데스 코어 사격 시 · 효과: 아군 원거리 무기에 포화(Saturate) 및 정확 1(Accurate 1) 부여 (26.04 PDF · 교전 자동 반영).'
      },
      {
        id: 'dk_s2',
        name: '엄폐하라',
        eng: 'Take Cover',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 사격 피격 시 엄폐 방호를 보전할 수 있을 때 · 효과: 해당 아군의 방호 수치(SV) +1 향상 (예: 5+ → 4+ · 교전 자동 반영).'
      },
      {
        id: 'dk_s3',
        name: '전선 정리',
        eng: 'Clear the Line',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군 근접전 시 · 효과: 근접 무기에 정확 1(Accurate 1) 부여; 아군 진영 완전 내부 근접전 또는 반격 시 중상(Severe) 추가 부여 (26.04 PDF · 교전 자동 반영).'
      },
      {
        id: 'dk_s4',
        name: '재집결',
        eng: 'Regroup',
        cp: 1,
        desc: '비용: 1 CP (지원 · 크로노미터 장비와 같은 TP 병행 불가) · 효과: 적 3" 초과 아군 1명 지정 → 그 5" 내·비교전 다른 아군 전원 지정 요원 쪽으로 무료 질주(Dash).'
      }
    ],
    firefight: [
      {
        id: 'dk_f1',
        name: '고무적인 지휘',
        eng: 'Inspirational Leadership',
        cp: 1,
        timing: '워치마스터/컨피던트 운용 중',
        desc: '비용: 1 CP (지원) · 조건: 워치마스터 또는 컨피던트 운용 중 행동 전후 · 효과: 즉시 근위병 명령(Guardsman Order) 1종 추가 하달.'
      },
      {
        id: 'dk_f2',
        name: '제병 협동',
        eng: 'Combined Arms',
        cp: 1,
        timing: '이번 TP 다른 아군이 쏜 적 재사격 굴림 직후',
        desc: '비용: 1 CP · 조건: 이번 TP 다른 아군이 사격한 적을 사격해 공격 주사위를 굴린 직후 · 효과: 공격 주사위 원하는 만큼 무료 재굴림(혹독/Relentless · 교전 즉발 반영).'
      },
      {
        id: 'dk_f3',
        name: '삶에서는 수치',
        eng: 'In Life, Shame',
        cp: 1,
        timing: '아군 운용 및 교전 명령 부여 시',
        desc: '비용: 1 CP · 조건: 아군이 운용되며 교전 명령을 받을 때 · 효과: 해당 아군이 모든 근위병 명령을 동시에 수혜 (1명당 1명령 제한 무시 · 요원 선택 기록).'
      },
      {
        id: 'dk_f4',
        name: '죽음으로 속죄',
        eng: 'In Death, Atonement',
        cp: 1,
        timing: '적 장악 범위 밖 준비 상태 아군 무력화 시',
        desc: '비용: 1 CP · 조건: 적 장악 범위 밖 준비(Ready) 상태 아군이 무력화될 때 · 효과: 제거 전 즉시 무료 행동 1회 수행(명령 전환 가능 · 부상 상태 적용).'
      }
    ],
    equipment: [
      { id: 'dk_e1', name: '크로노미터', eng: 'Chronometer', icon: '', max: 1, usageScope: 'per_battle', handler: 'gambit_dash', source: 'KT24 Death Korps Online Rules (26.04)', verifiedAt: '2026-12-14',
        desc: '전투당 1회 전략 포석(TP 1~2): 아군 진영 완전 내부 크리그 전원 무료 질주(적 드롭존/가장자리 쪽). Regroup 플로이와 같은 TP 병행 불가.' },
      { id: 'dk_e2', name: '컴-비드', eng: 'Comm-Beads', icon: '', max: 0, usageScope: 'passive', handler: 'order_remote', source: 'KT24 Death Korps Online Rules (26.04)', verifiedAt: '2026-12-14',
        desc: '상시: 워치마스터/컨피던트가 근위병 명령 하달 시 6" 범위 대신 아군 요원 1명을 전장 어디서나 지정해 명령 전달 가능.' },
      { id: 'dk_e3', name: '손도끼', eng: 'Hand Axes', icon: '', max: 0, usageScope: 'passive', handler: 'grant_weapon', source: 'KT24 Death Korps Online Rules (26.04)', verifiedAt: '2026-12-14',
        desc: '상시: 모든 데스 코어 요원에게 근접 무기 [손도끼 (3A 4+ 3/4)] 부여 (전투 해결기 근접 무기 자동 추가).' },
      { id: 'dk_e4', name: '독가스 포격', eng: 'Gas Bombardment', icon: '', max: 1, usageScope: 'per_battle', handler: 'gas_marker', isMarker: true, markerLabel: '독가스 포격 (3" APL-1)', source: 'KT24 Death Korps Online Rules (26.04)', verifiedAt: '2026-12-14',
        desc: '전투당 1회 전략 포석: 전장에 가스 마커 배치(고지 아래 불가). 3" 이내 모든 요원 APL -1, 다음 전략 단계 준비 시 제거 (마커 자동 등록).' }
    ]
  },
  tempestus_aquilons: {
    strategy: [
      {
        id: 'aq_s1',
        name: '기습 공세',
        eng: 'Sudden Offensive',
        cp: 1,
        desc: '비용: 1 CP · 조건: 생존 아군 수의 절반(올림 = X)에 해당하는 이번 TP 첫 X회 운용 아군 · 효과: 해당 운용 끝까지 모든 무기에 균형(Balanced) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'aq_s2',
        name: '기세 유지',
        eng: 'Maintain Momentum',
        cp: 1,
        desc: '비용: 1 CP · 조건: 준비(Ready) 상태 적을 사격·근접 공격할 때 · 효과: 아군 무기에 중상(Severe) 부여 (26.06 PDF · 교전 자동 반영).'
      },
      {
        id: 'aq_s3',
        name: '상공 관측',
        eng: 'Eye Above',
        cp: 1,
        desc: '비용: 1 CP · 조건: 적 1명 및 3" 이내 다른 적에게 이번 TP 탐지(Detected) 토큰 부여 · 효과: 탐지 적이 아군 사격 시 방어 1개 재굴림, 근접전/반격 시 아군 막기 1회로 상대 성공 2개 상쇄 (토큰·교전 자동 연동).'
      },
      {
        id: 'aq_s4',
        name: '강하 확보',
        eng: 'Drop and Secure',
        cp: 1,
        desc: '비용: 1 CP · 조건: 마커 1개 지정 · 효과: 아군 경합 시 합계 APL +1 취급, 마커 3" 이내 아군 근접 무기 ATK +1 (최대 4 · 교전 토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'aq_f1',
        name: '긴급 강하',
        eng: 'Hot Drop',
        cp: 1,
        timing: '적 진영/착지/2" 고지 하강 후 6" 내 공격 굴림 직후',
        desc: '비용: 1 CP · 조건: 상대 진영 완전 내부이거나 이번 운용 착지·2" 고지 하강한 아군이 6" 이내 적 공격 굴림 직후 · 효과: 공격 주사위 원하는 만큼 재굴림(혹독/Relentless · 26.06 PDF · 교전 즉발).'
      },
      {
        id: 'aq_f2',
        name: '좌표 수정',
        eng: 'Adjust Coordinates',
        cp: 1,
        timing: '상공 대기 아군 착지(Land) 시',
        desc: '비용: 1 CP · 조건: 아군이 착지(Land)할 때 · 효과: 강하 마커 수평 5" 이내 배치 허용 (대신 이번 TP 질주·사격·근접 행동 불가).'
      },
      {
        id: 'aq_f3',
        name: '템페스투스의 귀감',
        eng: 'Tempestus Exemplars',
        cp: 1,
        timing: '아군 운용 중 (서보-센트리·APL 3+ 제외)',
        desc: '비용: 1 CP · 조건: 서보-센트리 및 APL 3+ 제외 아군 운용 중 · 효과: 해당 운용 동안 마커 줍기·배치·미션 행동 AP -1 할인 (조종 창 자동 반영).'
      },
      {
        id: 'aq_f4',
        name: '프로게나',
        eng: 'Progena',
        cp: 1,
        timing: '아군 운용 시 (서보-센트리 제외)',
        desc: '비용: 1 CP · 조건: 서보-센트리 제외 아군 운용 시 · 효과: 체력 최대 2D3 회복 및 해당 운용 끝까지 APL 변화 무시 (발동 시 요원 선택 2D3 즉시 회복·APL 보호 연동).'
      }
    ],
    equipment: [
      { id: 'aq_e1', name: '템페스투스 단검', eng: 'Tempestus Daggers', icon: '', max: 0, usageScope: 'passive', handler: 'grant_weapon', source: 'KT24 Tempestus Aquilons Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '상시: 서보-센트리 제외 모든 아퀼론 요원에게 근접 무기 [템페스투스 단검 (3A 4+ 3/4)] 부여 (전투 해결기 근접 무기 자동 추가).' },
      { id: 'aq_e2', name: '전투 각성제', eng: 'Combat Stimms', icon: '', max: 0, usageScope: 'passive', handler: 'ignore_inj_move', source: 'KT24 Tempestus Aquilons Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '상시: 아군 템페스투스 아퀼론 요원의 부상으로 인한 이동력(M -2") 감소 페널티 무시 (조종 창 이동력 자동 반영).' },
      { id: 'aq_e3', name: '강하 점술', eng: 'Drop Augury', icon: '', max: 1, usageScope: 'per_battle', handler: 'drop_augury', source: 'KT24 Tempestus Aquilons Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '전투당 1회: 상공 대기 아퀼론 운용 시 착지/소진 전에 강하 마커 1개 재이동(적 드롭존에 가까워질 수 없음 · 사용 기록 연동).' },
      { id: 'aq_e4', name: '원격 감시자', eng: 'Remote Overseer', icon: '', max: 1, usageScope: 'per_battle', handler: 'init_reroll', source: 'KT24 Tempestus Aquilons Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '전투당 1회: 주도권(Initiative) 주사위 굴림 직후 아군 주도권 주사위 1회 재굴림 (전략 단계 주도권 팝업 버튼 직접 연동).' }
    ]
  },
  angels_of_death: {
    strategy: [
      {
        id: 'aod_s1',
        name: '적응 전술',
        eng: 'Adaptive Tactics',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 전략 단계 · 효과: 보조 챕터 전술(Secondary Chapter Tactic)을 이번 TP 끝까지 다른 전술로 즉시 교체 (발동 시 교체 창 자동 열림).'
      },
      {
        id: 'aod_s2',
        name: '두려움을 모르리라',
        eng: 'And They Shall Know No Fear',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군 전원 · 효과: 부상(Injured)으로 인한 이동·명중 등 모든 능력치/무기 페널티 무시 (이동·교전 자동 반영).'
      },
      {
        id: 'aod_s3',
        name: '전투 교리',
        eng: 'Combat Doctrine',
        cp: 1,
        desc: '비용: 1 CP · 조건: 발동 시 3대 교리 중 1종 선택(데바스테이터 6" 초과 사격 / 택티컬 6" 이내 사격 / 어썰트 근접전·반격) · 효과: 해당 조건에서 무기 균형(Balanced) 부여 (교리 선택·교전 자동 반영).'
      },
      {
        id: 'aod_s4',
        name: '인도미투스',
        eng: 'Indomitus',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 사격 피격 시 방어 실패 주사위가 2개 이상일 때 · 효과: 실패 주사위 1개를 버리고 다른 실패 1개를 일반 방어 성공으로 전환 (교전 방어 버튼 자동 연동).'
      }
    ],
    firefight: [
      {
        id: 'aod_f1',
        name: '교리 전환',
        eng: 'Adjust Doctrine',
        cp: 1,
        timing: '아군 운용 중 행동 전후 (캡틴 장악 범위 밖 0 CP)',
        desc: '비용: 1 CP · 조건: 이번 TP에 [전투 교리(Combat Doctrine)]를 발동한 상태 · 효과: 선택해 둔 전투 교리를 다른 교리(데바스테이터/택티컬/어썰트)로 즉시 변경 (발동 시 교리 선택창 연동).'
      },
      {
        id: 'aod_f2',
        name: '초인적 생리학',
        eng: 'Transhuman Physiology',
        cp: 1,
        timing: '사격 방어 주사위 굴림 단계',
        desc: '비용: 1 CP · 조건: 아군이 사격 피격 시 방어 주사위 굴림 단계 · 효과: 성공한 일반 방어 주사위 1개를 결정적 방호(치명 방어)로 승격 (교전 즉발 반영).'
      },
      {
        id: 'aod_f3',
        name: '충격 강습',
        eng: 'Shock Assault',
        cp: 1,
        timing: '돌격 후 근접전 주사위 해결 시작 시',
        desc: '비용: 1 CP · 조건: 이번 운용에 돌격(Charge) 후 근접전(Fight) 해결 시작 단계 · 효과: 근접 무기에 충격(Shock) 부여 + 첫 타격 피해 +1 (최대 7 · 교전 즉발 반영).'
      },
      {
        id: 'aod_f4',
        name: '복수의 분노',
        eng: 'Wrath of Vengeance',
        cp: 1,
        timing: '아군 대응(Counteract) 시 (챕터 성유물 0 CP)',
        desc: '비용: 1 CP (챕터 성유물 교전 아군 시 0 CP) · 조건: 아군이 대응(Counteract) 수행 시 · 효과: 해당 대응 중 서로 다른 무료 1 AP 행동 1회 추가 수행 (총 2회 행동 가능).'
      }
    ],
    equipment: [
      { id: 'aod_e1', name: '순결의 인장', eng: 'Purity Seals', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Angels of Death Online Rules (26.08)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 사격·근접·반격 시 실패 주사위 2개 이상이면 1개를 버리고 다른 실패 1개를 일반 성공(Hit)으로 전환 (교전 버튼 연동).' },
      { id: 'aod_e2', name: '틸팅 실드', eng: 'Tilting Shields', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Angels of Death Online Rules (26.08)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 근접 공격·반격 시 상대 공격 굴림 직후(재굴림 전) 발동 → 해당 교전에서 상대는 눈 6 미만 치명 보전(살상·파쇄·중상) 불가.' },
      { id: 'aod_e3', name: '챕터 성유물', eng: 'Chapter Reliquaries', icon: '', max: 0, usageScope: 'passive', handler: 'ploy_discount', source: 'KT24 Angels of Death Online Rules (26.08)', verifiedAt: '2026-12-14',
        desc: '상시: 지정 아군이 교전(Engage) 명령일 때 총력전 플로이 [복수의 분노(Wrath of Vengeance)]를 0 CP로 발동 가능 (플로이 자동 0 CP 할인).' },
      { id: 'aod_e4', name: '오스펙스', eng: 'Auspex', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Angels of Death Online Rules (26.08)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 사격 대상 지정 시 발동 → 해당 운용/대응 끝까지 8" 이내 적 요원의 차폐(Obscured) 무시 (교전 버튼 연동).' }
    ]
  },
  deathwatch: {
    strategy: [
      {
        id: 'dw_s1',
        name: '학살의 방패',
        eng: 'The Shield That Slays',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군 데스워치가 상대 진영(Opponent Territory)에 완전히 들어가 있을 때 · 효과: 일반·치명 피해가 4 이상인 공격의 피해 -1 경감 (26.10 패치 · 교전 조건 토글 반영).'
      },
      {
        id: 'dw_s2',
        name: '두려움을 모르리라',
        eng: 'And They Shall Know No Fear',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 동안 아군 데스워치 전원 · 효과: 부상(Injured)으로 인한 이동·명중 등 모든 능력치/무기 페널티 무시 (이동·교전 자동 반영).'
      },
      {
        id: 'dw_s3',
        name: '임무 전술',
        eng: 'Mission Tactics',
        cp: 1,
        desc: '비용: 1 CP · 조건: 발동 시 은폐(Conceal) 또는 교전(Engage) 중 택1 · 효과: 해당 명령을 가진 적을 사격·근접·반격할 때 아군 무기에 균형(Balanced) 부여 (26.10 패치 · 교전 자동 반영).'
      },
      {
        id: 'dw_s4',
        name: '긴 경계',
        eng: 'The Long Vigil',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군 진영(Your Territory)에 완전히 들어가 있는 아군이 사격 피격 시 · 효과: 방어 주사위 1개 무료 재굴림 (교전 조건 토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'dw_f1',
        name: '고급 오스펙스 스캔',
        eng: 'Advanced Auspex Scan',
        cp: 1,
        timing: '아군 사격(Shoot) 수행 시',
        desc: '비용: 1 CP (오스펙스 삼각측량 요원이 적 장악 범위 밖이면 0 CP) · 효과: 해당 운용/대응 끝까지 원거리 무기에 포화(Saturate) 부여 및 적 차폐(Obscured) 불가 (교전 즉발 반영).'
      },
      {
        id: 'dw_f2',
        name: '초인적 생리학',
        eng: 'Transhuman Physiology',
        cp: 1,
        timing: '사격 방어 주사위 굴림 단계',
        desc: '비용: 1 CP · 조건: 아군 데스워치가 사격 피격 시 방어 굴림 단계 · 효과: 성공한 일반 방어 주사위 1개를 결정적 방호(치명 방어)로 승격 (교전 즉발 반영).'
      },
      {
        id: 'dw_f3',
        name: '외계인을 용납하지 말라',
        eng: 'Suffer Not the Alien',
        cp: 1,
        timing: '비제국(카오스·제노스) 적 공격 시',
        desc: '비용: 1 CP · 대상 팩션 키워드 기준(26.12.02 패치): 제국(IMPERIUM) 추가 효과 없음 / 카오스(CHAOS) 집요(Ceaseless) 부여 / 제노스(XENOS) 혹독(Relentless) 부여 (무기의 기존 집요 보유 여부와 무관하게 적용).'
      },
      {
        id: 'dw_f4',
        name: '오스피케이터 추적',
        eng: 'Auspicator Tracking',
        cp: 1,
        timing: '아군 대응(Counteract) 행동 수행 전',
        desc: '비용: 1 CP · 조건: 아군 데스워치가 대응을 시작해 행동을 수행하기 직전 · 효과: 해당 요원의 명령(은폐↔교전) 즉시 전환 (발동 시 요원 선택 즉시 적용).'
      }
    ],
    equipment: [
      { id: 'dw_e1', name: '디지털 웨폰', eng: 'Digital Weapons', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Deathwatch Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 근접전(Fight) 공격 주사위 굴림 시작 시 대상에게 즉시 1 피해 (교전 버튼 연동).' },
      { id: 'dw_e2', name: '탄약 비축고', eng: 'Ammunition Reserve', icon: '', max: 1, usageScope: 'per_battle', handler: 'sia_double', source: 'KT24 Deathwatch Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '전투당 1회: 한 TP 동안 특수 탄약(SIA)을 최대 2회 사격에 사용 가능(서로 다른 무기 규칙 선택 · 이번 TP SIA 상한 2회 자동 확장).' },
      { id: 'dw_e3', name: '생투스-V 바이오스크라이어 커프', eng: 'Sanctus-V Bioscryer Cuffs', icon: '', max: 0, usageScope: 'passive', handler: 'bioscryer_cuffs', source: 'KT24 Deathwatch Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '요원 운용당 1회(적 장악 범위 밖): ① D3 체력 회복, ② APL 변화 제거, ③ 독성/테러켐/중성자 파편 토큰 제거 중 택1 (26.10.28: 테러켐 행동 종료 피해 전 선제 제거 불가 · 즉발 모달 연동).' },
      { id: 'dw_e4', name: '스크루타보어 서보-스럴', eng: 'Scrutavore Servo-Thrall', icon: '', max: 1, usageScope: 'per_tp', handler: 'servo_thrall', source: 'KT24 Deathwatch Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 아군 운용 중 미션 행동 AP -1(적 장악 범위 내에서도 가능, 단 적과 D6 대결 패배 시 남은 전투 동안 사용 불가).' }
    ]
  },
  murderwing: {
    strategy: [
      {
        id: 'mw_s1',
        name: '약자 도태',
        eng: 'Cull the Weak',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 ① 2" 이상 아래에 있는 적, ② APL이 감소한 적, ③ 운용/대응 시작 시 피해 입은 적을 사격·근접 공격할 때 · 효과: 무기에 응징(Punishing) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'mw_s2',
        name: '공포 주입',
        eng: 'Instil Fear',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군 머더윙이 근접 공격(Fight · 반격 제외) 중일 때 · 효과: 상대 일반 피해(Normal Dmg) 3 이상 타격의 피해 -1 경감 (근접전 자동 반영).'
      },
      {
        id: 'mw_s3',
        name: '상공의 악몽',
        eng: 'Nightmare on High',
        cp: 1,
        desc: '비용: 1 CP · 조건: 전장 바닥보다 2" 이상 높은 곳(고지)에 있거나 이번 TP에 BOOST를 사용한 아군이 사격 피격 시 · 효과: 방어 주사위 1개 무료 재굴림 (교전 자동/토글 반영).'
      },
      {
        id: 'mw_s4',
        name: '상공의 포식자',
        eng: 'Predators Above',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 바닥보다 2" 이상 높은 곳에 있거나 이번 운용에 BOOST를 사용했을 때 · 효과: 해당 운용 끝까지 모든 무기에 균형(Balanced) 부여 (교전 자동/토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'mw_f1',
        name: '살육의 강하',
        eng: 'Murderous Descent',
        cp: 1,
        timing: '적이 수평 3"·2" 이상 아래에서 이동 종료 시',
        desc: '비용: 1 CP · 조건: 적이 돌격·질주·후퇴·재배치를 아군보다 2" 초과 아래·수평 3" 내(근접전 구역은 다른 방 2" 내)에서 마칠 때 · 효과: 적 운용 인터럽트 후 즉시 무료 돌격(Charge) 수행.'
      },
      {
        id: 'mw_f2',
        name: '오래전 잊힌 명예',
        eng: 'Long Forgotten Honour',
        cp: 1,
        timing: '근접 공격/반격 중 결정적 성공 해결 시',
        desc: '비용: 1 CP · 조건: 근접전/반격에서 결정적 성공을 해결할 때 · 효과: 타격·막기 대신 즉시 격돌 종료(남은 주사위 폐기) 후 최대 3" 무료 후퇴 이탈 (교전 즉발 종료 연동).'
      },
      {
        id: 'mw_f3',
        name: '악의적 자기도취',
        eng: 'Malicious Narcissism',
        cp: 1,
        timing: '아군 운용 차례 · 준비 아군 1명만 남았을 때',
        desc: '비용: 1 CP · 조건: 워프 밖 준비 아군이 1명만 남았을 때 · 효과: 이번 TP 동안 적보다 준비 아군이 적으면 운용 스킵 가능(상대가 1명 남을 때까지 지연 · 소진 전 대응 불가).'
      },
      {
        id: 'mw_f4',
        name: '어둠의 날개',
        eng: 'Wings of Darkness',
        cp: 1,
        timing: 'TP 2+ 후퇴/재배치 BOOST 수행 시',
        desc: '비용: 1 CP (TP 1 사용 불가) · 조건: 후퇴 또는 재배치 BOOST 수행 시 · 효과: BOOST 이동 거리 +3" 추가, 대신 다음 TP까지 사격·근접·Carving Blow 불가.'
      }
    ],
    equipment: [
      { id: 'mw_e1', name: '블레이드핀', eng: 'Bladefins', icon: '', max: 0, usageScope: 'passive', handler: 'boost_slice', source: 'KT24 Murderwing Online Rules (26.01)', verifiedAt: '2026-12-14',
        desc: '상시(고유 BOOST 행동 Slice From Above · 1 AP): 재배치/후퇴 중 BOOST로 통과한 적에게 D3+1 피해 (즉발 피해 모달 연동).' },
      { id: 'mw_e2', name: '클로 아머', eng: 'Clawed Armour', icon: '', max: 0, usageScope: 'passive', handler: 'boost_claw', source: 'KT24 Murderwing Online Rules (26.01)', verifiedAt: '2026-12-14',
        desc: '상시(고유 BOOST 행동 Clawed Charge · 0 AP): 돌격 BOOST 착지 시 장악 범위 내 적 1명에게 즉시 1 피해 후 돌격 종료 (즉발 피해 연동).' },
      { id: 'mw_e3', name: '워프 연료', eng: 'Warp Fuel', icon: '', max: 1, usageScope: 'per_tp', handler: 'retreat_pursue', source: 'KT24 Murderwing Online Rules (26.01)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 아군 장악 범위에서 시작한 적이 후퇴를 마치면, 해당 아군 1명이 즉시 최대 3" 무료 재배치 또는 돌격 추격 (적 후퇴 시 자동 알림).' },
      { id: 'mw_e4', name: '복스-캐스터', eng: 'Vox-Casters', icon: '', max: 1, usageScope: 'per_tp', handler: 'vox_stun', source: 'KT24 Murderwing Online Rules (26.01)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회(비은폐 아군 고유 행동): 2" 이내 적에게 1D6 굴림 → 3+ 시 다음 운용 끝까지 APL -1(혼미 자동 부여).' }
    ]
  },
  celestian_insidiants: {
    strategy: [
      {
        id: 'ci_s1',
        name: '의심과 처단',
        eng: 'Suspect & Eliminate',
        cp: 1,
        desc: '비용: 1 CP (고무된 데눈시아 6"/시야 내 대상은 0 CP) · 조건: 적 1명(및 2" 시야 내 적) 또는 마커 경합 적에게 이번 TP 의심 토큰 부여 · 효과: 의심 토큰 적 사격·근접 시 응징(Punishing) 부여 (표식·교전 연동).'
      },
      {
        id: 'ci_s2',
        name: '고통과 희생',
        eng: 'Suffering & Sacrifice',
        cp: 1,
        desc: '비용: 1 CP · 조건: 체력이 감소한(Wounded) 아군 셀레스티안이 사격·근접·반격할 때 · 효과: 모든 무기에 균형(Balanced) 부여 (교전 자동 반영).'
      },
      {
        id: 'ci_s3',
        name: '분노의 결의',
        eng: 'Wrathful Determination',
        cp: 1,
        desc: '비용: 1 CP · 조건: 교전(Engage) 명령인 아군 셀레스티안이 사격 피격 시 · 효과: 방어 주사위 1개 무료 재굴림 (교전 자동 반영).'
      },
      {
        id: 'ci_s4',
        name: '성스러운 회복력',
        eng: 'Holy Resilience',
        cp: 1,
        desc: '비용: 1 CP · 조건: 고무(INSPIRING) 상태인 아군이 근접 공격 또는 반격 중일 때 · 효과: 일반·치명 피해가 4 이상인 타격의 피해 -1 경감 (근접전 자동 반영).'
      }
    ],
    firefight: [
      {
        id: 'ci_f1',
        name: '순교자에게 영광을',
        eng: 'Glory to the Martyrs',
        cp: 1,
        timing: '근접 공격/반격 중 아군 무력화 시',
        desc: '비용: 1 CP · 조건: 근접전/반격 중 아군이 무력화될 때 · 효과: 제거 전 미해결 성공 주사위 1개로 적 타격. 이로 인해 적이 무력화되면 제거 전 고무(INSPIRING) 전환 및 순교 발동.'
      },
      {
        id: 'ci_f2',
        name: '흔들리지 않는 추격',
        eng: 'Unshakeable Pursuit',
        cp: 1,
        timing: '아군 운용 중 행동 전후',
        desc: '비용: 1 CP · 조건: 아군 운용 중 · 효과: 해당 운용 끝까지 이동력(M) 변화 무시, 고무(INSPIRING) 상태면 이동력 +1" 추가 (발동 시 요원 선택 · 조종 창 자동 반영).'
      },
      {
        id: 'ci_f3',
        name: '신앙과 분노',
        eng: 'Faith & Fury',
        cp: 1,
        timing: '근접 공격에서 결정적 성공 타격 직후',
        desc: '비용: 1 CP · 조건: 근접 공격에서 결정적 성공으로 적을 타격한 직후 · 효과: 해당 아군 2" 시야 내 다른 모든 적에게 각각 D3 피해 (발동 시 대상 선택 즉시 피해 적용).'
      },
      {
        id: 'ci_f4',
        name: '열렬한 증오',
        eng: 'Fervent Hate',
        cp: 1,
        timing: '비제국/카오스/사이커 적 공격 굴림 직후',
        desc: '비용: 1 CP · 조건: IMPERIUM 키워드 없는 적 사격·근접·반격 시 · 효과: 집요(Ceaseless) 부여, 대상이 CHAOS 또는 PSYKER 키워드 보유 시 혹독(Relentless) 부여 (교전 즉발 반영).'
      }
    ],
    equipment: [
      { id: 'ci_e1', name: '성유물', eng: 'Saintly Relics', icon: '', max: 2, usageScope: 'per_battle_and_tp1', handler: 'damage', source: 'KT24 Celestian Insidiants Online Rules (26.12)', verifiedAt: '2026-12-15',
        desc: '피격 시 1D6(고무 시 2D6) 굴려 6+면 공격 주사위 1개 피해 완전 무시. 성공 기준 전환점(TP)당 최대 1회 · 전투당 최대 2회 (2026 패치 · 피격 자동 판정).' },
      { id: 'ci_e2', name: '자가 채찍질 장치', eng: 'Auto-Flagellator', icon: '', max: 1, usageScope: 'per_tp', handler: 'auto_flagellator', source: 'KT24 Celestian Insidiants Online Rules (26.12)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회(고무 전환 성공 기준): 아군 운용 시 1D6 굴려 눈/2(올림) 자해 피해, 4+면 즉시 고무(Inspiring) 상태 전환 (주사위+자동 적용).' },
      { id: 'ci_e3', name: '사이크-아웃 수류탄', eng: 'Psyk-Out Grenades', icon: '', max: 2, usageScope: 'per_battle', handler: 'psyk_out', isPsykOut: true, source: 'KT24 Celestian Insidiants Online Rules (26.12)', verifiedAt: '2026-12-14',
        desc: '전투당 2회(섬광탄 2개 제공): 섬광탄 판정 3+ 시 대상에게 눈/2(올림) 피해, 사이커(PSYKER)면 주사위 눈 그대로 피해 (섬광탄 모달 연동).' },
      { id: 'ci_e4', name: '보시페라 모르티스', eng: 'Vocifera Mortis', icon: '', max: 1, usageScope: 'per_battle', handler: 'martyrdom_global', source: 'KT24 Celestian Insidiants Online Rules (26.12)', verifiedAt: '2026-12-14',
        desc: '전투당 1회: 고무 아군 무력화 시 순교(Martyrdom) 축복 대상을 6"·시야 제한 없이 전장 전체 아군 중 선택 가능 (순교 팝업 연동).' }
    ]
  },
  spectre_squad: {
    strategy: [
      {
        id: 'sp_s1',
        name: '매복 일제사격',
        eng: 'Ambushing Volley',
        cp: 1,
        desc: '비용: 1 CP · 조건: 적 3" 초과·비유효 대상 상태에서 운용을 시작한 아군 · 효과: 해당 운용 끝까지 원거리 무기(오토스터버 제압 프로필 제외)에 궤멸 1(기존 궤멸 x면 +1) 부여 (교전 토글 반영).'
      },
      {
        id: 'sp_s2',
        name: '인내',
        eng: 'Patience',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 총력전 단계 · 효과: ① 상대 첫 운용 후 아군 차례 1회 스킵(사용당 1회 제한 · 26.10.28 패치), 또는 ② 이번 TP 마지막 아군 운용 시 사격·근접 혹독(Relentless) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'sp_s3',
        name: '소실',
        eng: 'Disappear',
        cp: 1,
        desc: '비용: 1 CP · 조건: 전략 단계 발동 즉시 · 효과: 아군 1명 즉시 무료 재배치(적/적 드롭존에 가까워질 수 없으며 이번 TP 재배치 재사용 불가 · 발동 시 요원 선택 연동).'
      },
      {
        id: 'sp_s4',
        name: '은밀한 교전',
        eng: 'Hidden Engagement',
        cp: 1,
        desc: '비용: 1 CP · 조건: 대상 관점에서 엄폐(Cover) 중인 아군이 사격할 때 · 효과: 사격 무기에 집요(Ceaseless) 부여, 이미 집요 보유 무기면 집요+균형(Balanced) 부여 (2026 패치 · 교전 자동/토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'sp_f1',
        name: '예민한 반응',
        eng: 'Sharp Reactions',
        cp: 1,
        timing: '은폐 상태 적이 아군 8" 내 행동 직후',
        desc: '비용: 1 CP · 조건: 은폐(Conceal) 명령의 적이 아군 8" 이내에서 행동을 마친 직후 · 효과: 적의 명령과 무관하게 정예 야전술(Elite Fieldcraft)로 해당 적 운용 인터럽트 가능.'
      },
      {
        id: 'sp_f2',
        name: '대비된 방어',
        eng: 'Prepared Defence',
        cp: 1,
        timing: '은폐 또는 준비 상태 아군이 근접 반격 시',
        desc: '비용: 1 CP (야전술 인터럽트 중 불가) · 효과: ① 주사위 해결 시작 시 아군 성공 1개로 먼저 막기, 또는 ② 막기 1회로 상대 미해결 성공 2개 동시 상쇄 (근접전 2개 막기 자동 연동).'
      },
      {
        id: 'sp_f3',
        name: '회피',
        eng: 'Dodge',
        cp: 1,
        timing: '아군 운용 중 행동 전후',
        desc: '비용: 1 CP · 조건: 아군 스펙터 운용 중 · 효과: 해당 운용 동안 후퇴(Fall Back) 행동 AP -1 단축 (2 AP → 1 AP · 요원 조종 창 자동 반영).'
      },
      {
        id: 'sp_f4',
        name: '침묵의 암살자',
        eng: 'Silent Killers',
        cp: 1,
        timing: '은폐·비유효 대상 아군 운용 중',
        desc: '비용: 1 CP · 조건: 은폐 상태이며 적의 유효 대상이 아닌 아군 운용 중 · 효과: 은폐 상태로 돌격(Charge) 가능 + 첫 근접 타격 피해 +3 (단 해당 교전에서 추가 성공 해결 불가 · 조종 창/근접전 연동).'
      }
    ],
    equipment: [
      { id: 'sp_e1', name: '저격 엄호', eng: 'Sniper Overwatch', icon: '', max: 1, usageScope: 'per_tp', handler: 'grant_weapon_tp1', source: 'KT24 Spectre Squad Online Rules (26.05)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 아군 1명이 원거리 무기 [저격 엄호 (4A 3+ 3/3 · 궤멸 2, 중화기(질주 한정), 포화, 무성)] 사격 가능 (무기 자동 주입·TP 1회 차감).' },
      { id: 'sp_e2', name: '비드-피드 삼각측량', eng: 'Vid-Feed Triangulation', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Spectre Squad Online Rules (26.05)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 사격 대상이 다른 아군의 유효 대상이거나 복스-릴레이 비콘 6" 이내이면 차폐(Obscured) 무시 (교전 버튼 연동).' },
      { id: 'sp_e3', name: '스타쉘 조명탄', eng: 'Starshell Flare', icon: '', max: 1, usageScope: 'per_battle_on_success', handler: 'starshell_flare', source: 'KT24 Spectre Squad Online Rules (26.05)', verifiedAt: '2026-12-14',
        desc: '전략 포석: 아군 1명 무료 섬광탄 수행(수량 미차감). 적 APL 감소 성공 시 남은 전투 사용 불가 (섬광탄 모달 직접 연동).' },
      { id: 'sp_e4', name: '고급 위장', eng: 'Advanced Camouflage', icon: '', max: 0, usageScope: 'passive', handler: 'adv_camo', manualConfirm: true, source: 'KT24 Spectre Squad Online Rules (26.05)', verifiedAt: '2026-12-14',
        desc: '상시(고유 행동 1 AP · 비콘 제외 · 적 3" 시야 밖): 다음 운용까지 은폐+엄폐 시 2" 외 색적·고지 포함 모든 유효 대상 지정 차단.' }
    ]
  },
  kasrkin: {
    strategy: [
      {
        id: 'ks_s1',
        name: '섬멸 대형',
        eng: 'Elimination Pattern',
        cp: 1,
        desc: '비용: 1 CP · 조건: 엄폐 방호를 보전할 수 없거나 스캔된 적을 핫샷 무기로 사격 시 · 효과: 결정적 관통 1 부여 (핫샷 발리건이면 관통 1 부여 · 26.01 PDF · 교전 자동/토글 반영).'
      },
      {
        id: 'ks_s2',
        name: '엄폐 교전',
        eng: 'Engage from Cover',
        cp: 1,
        desc: '비용: 1 CP · 조건: 엄폐(Cover) 중인 아군 카스킨이 사격 피격 시 · 효과: 방어 주사위 1개 무료 재굴림 (교전 자동 반영).'
      },
      {
        id: 'ks_s3',
        name: '소탕 작전',
        eng: 'Clearance Sweep',
        cp: 1,
        desc: '비용: 1 CP · 조건: 전장에 소탕 마커 배치(다음 TP 준비 시 제거) · 효과: 마커 수평 5" 내 아군이 마커 수평 5" 내 적 사격 시 집요(Ceaseless) 부여 (교전 토글 반영).'
      },
      {
        id: 'ks_s4',
        name: '신속 재배치',
        eng: 'Relocate',
        cp: 1,
        desc: '비용: 1 CP (TP 1 사용 불가) · 조건: 적 3" 초과 아군 1명 지정 · 효과: 해당 아군 및 그 3" 내·적 3" 초과 다른 아군 전원 즉시 무료 질주(Dash) 수행 (TP 1 사용 차단).'
      }
    ],
    firefight: [
      {
        id: 'ks_f1',
        name: '주도권 장악',
        eng: 'Seize the Initiative',
        cp: 1,
        timing: '총력전 단계 시작 시 (후공 플레이어 전용)',
        desc: '비용: 1 CP (주도권 보유 플레이어 사용 불가 · WCW 패치) · 조건: 총력전 단계 시작 시 · 효과: 아군 1명 즉시 무료 1 AP 행동 수행 (단 해당 행동 중 이동 불가).'
      },
      {
        id: 'ks_f2',
        name: '표적 무력화',
        eng: 'Neutralise Target',
        cp: 1,
        timing: '소진 & 비엄폐/스캔 적 사격 굴림 직후',
        desc: '비용: 1 CP (WCW 패치) · 조건: 소진(Expended) 상태이며 엄폐가 아니거나 스캔된 적 사격 굴림 직후 · 효과: 공격 주사위 원하는 만큼 재굴림(혹독/Relentless · 교전 즉발 반영).'
      },
      {
        id: 'ks_f3',
        name: '엄호 후퇴',
        eng: 'Cover Retreat',
        cp: 1,
        timing: '아군 후퇴(Fall Back) 이동 직후',
        desc: '비용: 1 CP · 조건: 아군이 다른 아군(비교전) 6" 시야 내에서 후퇴 이동을 마칠 때 · 효과: 해당 다른 아군이 즉시 무료 사격 수행 (교전 명령으로 전환 가능).'
      },
      {
        id: 'ks_f4',
        name: '한 치도 물러서지 마라',
        eng: 'Give No Ground',
        cp: 1,
        timing: '아군 운용 중 또는 총력전 단계 종료 시',
        desc: '비용: 1 CP · 조건: 미션/목표물 마커 1개 지정 · 효과: 아군 경합 APL 합계가 2이고 적과 동률이면 아군이 해당 마커 통제.'
      }
    ],
    equipment: [
      { id: 'ks_e1', name: '전술 손잡이', eng: 'Foregrip', icon: '', max: 0, usageScope: 'passive', handler: 'combat', source: 'KT24 Kasrkin Online Rules (26.01)', verifiedAt: '2026-12-14',
        desc: '상시: 3" 이내 적을 데이터카드 원거리 무기(피스톨 제외)로 사격 시 정확 1(Accurate 1) 부여 (교전 조건 토글 반영).' },
      { id: 'ks_e2', name: '카디아의 성유물', eng: 'Relics of Cadia', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Kasrkin Online Rules (26.01)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 사격·근접·반격 시 실패 주사위 2개 이상이면 1개를 버리고 다른 실패 1개를 일반 성공(Hit)으로 전환 (교전 버튼 연동).' },
      { id: 'ks_e3', name: '장거리 조준경', eng: 'Long-Range Scope', icon: '', max: 0, usageScope: 'passive', handler: 'combat', source: 'KT24 Kasrkin Online Rules (26.01 Errata)', verifiedAt: '2026-12-14',
        desc: '상시: 6" 초과 거리 적을 핫샷 무기(피스톨 제외)로 사격 시 포화(Saturate) 부여 (교전 자동 반영).' },
      { id: 'ks_e4', name: '전투 단검', eng: 'Combat Daggers', icon: '', max: 0, usageScope: 'passive', handler: 'grant_weapon', source: 'KT24 Kasrkin Online Rules (26.01)', verifiedAt: '2026-12-14',
        desc: '상시: 모든 카스킨 요원에게 근접 무기 [전투 단검 (3A 4+ 3/4)] 부여 (전투 해결기 근접 무기 자동 추가).' }
    ]
  },
  legionaries: {
    strategy: [
      {
        id: 'leg_s1',
        name: '완강함 (너글)',
        eng: 'Implacable',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군 사격 피격 시 · 효과: 상대 관통 1(Piercing 1) 무기를 결정적 관통 1(Piercing Crits 1)로 약화; 너글(NURGLE) 낙인 아군은 부상 능력치/무기 페널티 무시 (이동·교전 자동 반영).'
      },
      {
        id: 'leg_s2',
        name: '수은의 속도 (슬라네쉬)',
        eng: 'Quicksilver Speed',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 이동한 아군 근접전 시 적 근접 명중 +1 악화; 이동한 슬라네쉬 아군이 6" 초과 사격 피격 시 적 사격 명중 +1 악화 (부상과 비누적 · 교전 토글 반영).'
      },
      {
        id: 'leg_s3',
        name: '변덕스러운 운명 (젠취)',
        eng: 'Fickle Fates',
        cp: 1,
        desc: '비용: 1 CP · 조건: 준비(Ready) 적 사격 시 아군 원거리 균형(Balanced); 준비 상태 젠취 아군이 사격 방어 시 치명 방어 보전하면 실패 1개→일반 방어 전환 (교전 자동 반영).'
      },
      {
        id: 'leg_s4',
        name: '피의 신께 피를 (코른)',
        eng: 'Blood for the Blood God',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군 근접 공격(Fight) 시 · 효과: 비코른 아군은 첫 타격 피해 +1(최대 7); 코른(KHORNE) 낙인 아군은 근접 무기 일반·치명 피해 모두 +1(최대 7 · 교전 자동 반영).'
      }
    ],
    firefight: [
      {
        id: 'leg_f1',
        name: '끝없는 유혈 (코른)',
        eng: 'Unending Bloodshed',
        cp: 1,
        timing: '코른 아군 근접전/반격 중 무력화 시',
        desc: '비용: 1 CP · 조건: 코른(KHORNE) 낙인 아군이 근접전·반격 중 무력화될 때 · 효과: 제거 전 미해결 성공 주사위 1개로 적 타격.'
      },
      {
        id: 'leg_f2',
        name: '악성 오라 (너글)',
        eng: 'Malignant Aura',
        cp: 1,
        timing: '너글 아군 사격 대상 지정 시',
        desc: '비용: 1 CP · 조건: 너글(NURGLE) 낙인 아군 사격 시 · 효과: 해당 행동 끝까지 3" 이내 적(2차 대상 포함)에게 원거리 무기 관통 1(Piercing 1) 부여 (교전 즉발 반영).'
      },
      {
        id: 'leg_f3',
        name: '역겨운 매혹 (슬라네쉬)',
        eng: 'Sickening Captivation',
        cp: 1,
        timing: '슬라네쉬 아군 운용 중 행동 전후',
        desc: '비용: 1 CP · 조건: 슬라네쉬(SLAANESH) 낙인 아군 4" 시야 내 적 1명 지정 · 효과: 대상 적의 다음 운용 끝까지 APL -1 (발동 시 적 선택 즉시 적용).'
      },
      {
        id: 'leg_f4',
        name: '변화와 변이 (젠취)',
        eng: 'Mutability and Change',
        cp: 1,
        timing: '젠취 아군 운용 시 (WCW 패치)',
        desc: '비용: 1 CP · 조건: 젠취(TZEENTCH) 낙인 아군 운용 시 · 효과: 해당 운용 끝까지 APL +1 (단 동일 행동 2회 금지 · 워리어 낙인 변경 금지 · 발동 시 요원 선택 즉시 적용).'
      }
    ],
    equipment: [
      { id: 'leg_e1', name: '오염된 탄약', eng: 'Tainted Rounds', icon: '', max: 1, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Legionaries Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 볼트 피스톨 또는 볼트건 사격 시 해당 행동 끝까지 파쇄(Rending) 부여 (교전 버튼 연동).' },
      { id: 'leg_e2', name: '수호 룬 갑옷', eng: 'Warded Armour', icon: '', max: 1, usageScope: 'per_tp', handler: 'warded_armour', source: 'KT24 Legionaries Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '매 TP 전략 포석: 아군 리저너리 1명 지정 → 다음 전략 단계 준비 시까지 방호 수치 SV 2+ 적용 (SV 표시 및 방어 굴림 자동 반영).' },
      { id: 'leg_e3', name: '사악한 칼날', eng: 'Malefic Blades', icon: '', max: 0, usageScope: 'passive', handler: 'grant_weapon', source: 'KT24 Legionaries Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '상시: 모든 리저너리 요원에게 근접 무기 [사악한 칼날 (5A 3+ 3/4)] 부여 (전투 해결기 근접 무기 자동 추가).' },
      { id: 'leg_e4', name: '카오스 부적', eng: 'Chaos Talismans', icon: '', max: 1, usageScope: 'per_tp', handler: 'chaos_talisman', source: 'KT24 Legionaries Online Rules (26.10)', verifiedAt: '2026-12-14',
        desc: '매 TP 전략 포석: 낙인 1종 선택 → 해당 낙인 아군은 운용당 1회 실패 2개 이상 시 자해 D3 피해를 받고 실패 1개 제거·1개 일반 성공 전환.' }
    ]
  },
  plague_marines: {
    strategy: [
      {
        id: 'pm_s1',
        name: '전염',
        eng: 'Contagion',
        cp: 1,
        desc: '비용: 1 CP (아이콘 베어러 상대 진영 시 0 CP · 25.07 PDF) · 조건: ① 독성 보유+아군 3" 시야 내 적, ② 아이콘 베어러 3" 시야 내 적 · 효과: 해당 적 이동력 -2" & 무기 명중 +1 악화 (부상 비누적 · 교전 반영).'
      },
      {
        id: 'pm_s2',
        name: '육중한 죽음',
        eng: 'Lumbering Death',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 운용 3" 초과 이동하지 않았거나 반격(Retaliate) 중인 아군 · 효과: 아군 모든 무기에 집요(Ceaseless) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'pm_s3',
        name: '파리 떼 구름',
        eng: 'Cloud of Flies',
        cp: 1,
        desc: '비용: 1 CP · 조건: 전장에 파리 떼 마커 배치(다음 TP 준비 시 제거) · 효과: 마커 1" 완전 내부 아군이 3" 초과 사격 피격 시 차폐(Obscured) 적용 (교전 토글 반영).'
      },
      {
        id: 'pm_s4',
        name: '너글링',
        eng: 'Nurglings',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군 3" 내 적 또는 독성 보유+아군 7" 내 적 1명 지정 · 효과: 대상 적의 다음 운용 끝까지 APL -1 (발동 시 적 선택 즉시 적용).'
      }
    ],
    firefight: [
      {
        id: 'pm_f1',
        name: '치명적 맹독',
        eng: 'Virulent Poison',
        cp: 1,
        timing: '아군 운용·대응 중 행동 전후',
        desc: '비용: 1 CP · 조건: 아군 운용/대응 중 택1 → ① 3" 내 적 1명 즉시 독성 부여, ② 2D6 7+ 시 7" 내 적 1명 독성 부여 (발동 시 대상 선택 & 2D6 판정 연동).'
      },
      {
        id: 'pm_f2',
        name: '역겨운 복원력',
        eng: 'Sickening Resilience',
        cp: 1,
        timing: '아군 피격 시',
        desc: '비용: 1 CP · 조건: 아군이 공격 주사위 피해를 받을 때 · 효과: 해당 운용/대응 끝까지 역겨운 강인함 주사위 굴림 없이 자동으로 피해 -1 경감(최소 2 · 피격 자동 반영).'
      },
      {
        id: 'pm_f3',
        name: '부패 파열',
        eng: 'Poisonous Demise',
        cp: 1,
        timing: '아군 무력화(0W) 시 제거 직전',
        desc: '비용: 1 CP · 조건: 아군이 무력화되어 제거되기 직전 · 효과: 3" 시야 내 모든 적에게 독성 토큰 부여, 이미 독성 토큰 보유 시 대신 1 피해 적용 (발동 시 대상 선택 즉시 적용).'
      },
      {
        id: 'pm_f4',
        name: '부패의 저주',
        eng: 'Curse of Rot',
        cp: 1,
        timing: '아군 3" 내(독성 7" 내) 적 주사위 굴림 직후',
        desc: '비용: 1 CP · 조건: 아군 3" 내(독성 시 7" 내) 적과 사격·근접 중 상대 주사위 굴림 직후 · 효과: 상대가 굴린 눈 3마다 즉시 1 피해, 해당 눈 3은 성공 보전·재굴림 불가 (교전 즉발 반영).'
      }
    ],
    equipment: [
      { id: 'pm_e1', name: '역병 종', eng: 'Plague Bells', icon: '', max: 0, usageScope: 'passive', handler: 'ignore_injured', source: 'KT24 Plague Marines Online Rules', verifiedAt: '2026-12-14',
        desc: '상시: 아군 플레이그 마린 전원이 부상(Injured)으로 인한 이동·명중 등 모든 능력치/무기 페널티 무시 (이동력·교전 자동 반영).' },
      { id: 'pm_e2', name: '독성 분출구', eng: 'Poison Vents', icon: '', max: 0, usageScope: 'passive', handler: 'poison_vents', source: 'KT24 Plague Marines Online Rules', verifiedAt: '2026-12-14',
        desc: '상시: 독성 토큰을 가진 적이 아군 플레이그 마린 3" 이내에서 운용 시 독성 피해가 1 대신 D3 피해로 강화 (독성 체크 배너 자동 연동).' },
      { id: 'pm_e3', name: '블라이트 수류탄', eng: 'Blight Grenades', icon: '', max: 2, usageScope: 'per_battle', handler: 'grant_weapon_limited', source: 'KT24 Plague Marines Online Rules', verifiedAt: '2026-12-14',
        desc: '전투당 2회: 아군 전원이 원거리 무기 [블라이트 수류탄 (4A 4+ 2/4 · 사거리 6", 폭발 2", 포화, 중상, 독성)] 사격 가능 (무기 자동 추가).' },
      { id: 'pm_e4', name: '역병 탄약', eng: 'Plague Rounds', icon: '', max: 0, usageScope: 'passive', handler: 'combat', source: 'KT24 Plague Marines Online Rules', verifiedAt: '2026-12-14',
        desc: '상시: 아군 플레이그 마린의 모든 볼트건·볼트 피스톨에 독성(Poison) 및 중상(Severe) 부여 (교전 자동 반영).' }
    ]
  },
  exaction_squad: {
    strategy: [
      {
        id: 'ex_s1',
        name: '죄는 스스로 드러난다',
        eng: 'Guilt Reveals Itself',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 유효 대상 지정 시 · 효과: 아군 4" 이내 적은 엄폐 불가(기존 2" 대신 4" 확장 · 단 2" 밖이면 엄폐 방호 자체는 유지 · 교전 안내 반영).'
      },
      {
        id: 'ex_s2',
        name: '불가침 관할권',
        eng: 'Inviolate Jurisdiction',
        cp: 1,
        desc: '비용: 1 CP · 조건: 목표물 또는 적 2" 이내에 있는 아군이 사격 피격 시 · 효과: 방어 주사위 1개 무료 재굴림 (교전 토글 반영).'
      },
      {
        id: 'ex_s3',
        name: '정의 집행',
        eng: 'Dispense Justice',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 운용 이동력(M) 이하로 이동했거나 대응(Counteract) 중인 아군 근접전·반격 시 · 효과: 근접 무기에 집요(Ceaseless) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'ex_s4',
        name: '최종 칙령',
        eng: 'Terminal Decree',
        cp: 1,
        desc: '비용: 1 CP · 조건: 6" 이내 적 사격 또는 아군 거너(Gunner) 사격 시 · 효과: 원거리 무기에 균형(Balanced) 부여 (교전 자동/토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'ex_f1',
        name: '황제 율법의 긴 팔',
        eng: "Long Arm of the Emperor's Law",
        cp: 1,
        timing: '사거리(Range x) 원거리 무기 사격 시',
        desc: '비용: 1 CP · 조건: 사거리(Range x) 규칙 원거리 무기 사격 시(프래그/크랙 수류탄 제외) · 효과: 해당 사격 끝까지 사거리(x) +3" 확장 (교전 안내 반영).'
      },
      {
        id: 'ex_f2',
        name: '엄격한 처벌',
        eng: 'Exact Punishment',
        cp: 1,
        timing: '6" 내 적의 사격·근접 피격 후 생존 시',
        desc: '비용: 1 CP · 조건: 6" 이내 적의 사격 또는 근접 공격을 받고 아군이 무력화되지 않았을 때 · 효과: 해당 적만을 대상으로 즉시 무료 사격 또는 무료 근접전 수행.'
      },
      {
        id: 'ex_f3',
        name: '잔혹한 지원',
        eng: 'Brutal Backup',
        cp: 1,
        timing: '아군 운용 중 행동 전후',
        desc: '비용: 1 CP · 조건: 활성 아군 장악 범위 내 적 1명 지정 · 효과: 다른 아군 1명이 그 적을 대상으로 즉시 무료 근접전(Fight) 수행.'
      },
      {
        id: 'ex_f4',
        name: '처형 명령',
        eng: 'Execution Order',
        cp: 1,
        timing: '적 미션 행동 시 또는 총력전 종료 시',
        desc: '비용: 1 CP · 조건: 적이 미션 행동 수행 시(돌파/해치 제외) 또는 총력전 종료 시 목표물 통제 적 지정 · 효과: 그 적의 다음 운용 시 준비 아군으로 인터럽트해 그 적을 사격·근접 공격.'
      }
    ],
    equipment: [
      { id: 'ex_e1', name: '점멸 인광 조명등', eng: 'Strobing Phosphor-Lumen', icon: '', max: 0, usageScope: 'passive', handler: 'combat', source: 'KT24 Exaction Squad Online Rules', verifiedAt: '2026-12-14',
        desc: '상시: 아군 2" 이내 적이 사격·근접·반격 시 공격 주사위 눈 1 재굴림 불가 (교전 자동 반영).' },
      { id: 'ex_e2', name: '수갑', eng: 'Manacles', icon: '', max: 1, usageScope: 'per_tp', handler: 'retreat', source: 'KT24 Exaction Squad Online Rules', verifiedAt: '2026-12-14',
        desc: 'TP당 1회: 아군 1명과 단독 교전 중인 적이 후퇴 시 2D6(적 최대 W 높으면 1D6) 중 4+ 시 후퇴 차단·AP 미소모 (적 후퇴 시 자동 판정).' },
      { id: 'ex_e3', name: '특수 탄약 산탄', eng: 'Special Issue Shells', icon: '', max: 2, usageScope: 'per_tp', handler: 'combat', source: 'KT24 Exaction Squad Online Rules', verifiedAt: '2026-12-14',
        desc: 'TP당 2회: 샷건·샷피스톨 사격 시 ① 포화(Saturate), ② 대상 SV 3+↑ 시 관통 1, ③ 격류 1"(2차 대상 최대 1명) 중 택1 (교전 3택1 버튼).' },
      { id: 'ex_e4', name: '강화 미러 바이저', eng: 'Reinforced Mirror-Visor', icon: '', max: 0, usageScope: 'passive', handler: 'apl_shock_immune', source: 'KT24 Exaction Squad Online Rules', verifiedAt: '2026-12-14',
        desc: '상시: 아군 엑서션 스쿼드 요원의 APL 수치 변화 무시 및 적 근접 무기 충격(Shock) 규칙 면역 (APL 계산·근접전 자동 반영).' }
    ]
  }
};

// ============================================================================
// 팀별 플로이 · 장비 4종 · 정찰 필드 보장 헬퍼
// ============================================================================
function ensureTeamPloyFields(team) {
  if (!team) return;
  if (!Array.isArray(team.activeStratPloys)) team.activeStratPloys = [];
  if (!Array.isArray(team.freeStratPloyIds)) team.freeStratPloyIds = [];
  if (typeof team.aodPrimaryTactic !== 'string') team.aodPrimaryTactic = '';
  if (typeof team.aodSecondaryTactic !== 'string') team.aodSecondaryTactic = '';
  if (typeof team.aodAdaptiveOriginalSecondary !== 'string') team.aodAdaptiveOriginalSecondary = '';
  if (!Array.isArray(team.kasrkinSkills)) team.kasrkinSkills = [];
  if (!Array.isArray(team.exMastiffPatterns)) team.exMastiffPatterns = ['aggressive', 'defensive'];
  if (!Array.isArray(team.usedFirefightPloys)) team.usedFirefightPloys = [];
  team.equipLimit = 4;
  if (!Array.isArray(team.selectedEquipIds)) team.selectedEquipIds = [];
  if (!team.tpEquipUsed || typeof team.tpEquipUsed !== 'object') team.tpEquipUsed = {};
  if (!Array.isArray(team.equipUsageLog)) team.equipUsageLog = [];
  team.scouting = '';
  team.freeStratPloy = 0;
}

function getFactionPloyPack(fid) {
  return (fid && FACTION_PLOYS[fid]) ? FACTION_PLOYS[fid] : { strategy: [], firefight: [], equipment: [] };
}

function getAllEquipOptionsForTeam(teamKey) {
  const team = state && state.teams && state.teams[teamKey];
  const fPack = getFactionPloyPack(team && team.factionId);
  return { faction: fPack.equipment || [], universal: UNIVERSAL_EQUIPMENT };
}

// 엄격한 전용 장비 선택 가드 + 사용 주기 판정 (미선택 시 발동 원천 차단)
function hasSelectedTeamEquip(team, eqId) {
  if (!team || !eqId) return false;
  ensureTeamPloyFields(team);
  return team.selectedEquipIds.includes(eqId);
}

function getTeamEquipUsageScope(eqId, item = null) {
  if (item && item.usageScope) return item.usageScope;
  const uFound = UNIVERSAL_EQUIPMENT.find(e => e.id === eqId);
  if (uFound && uFound.usageScope) return uFound.usageScope;
  for (const fid of Object.keys(FACTION_PLOYS)) {
    const found = (FACTION_PLOYS[fid].equipment || []).find(e => e.id === eqId);
    if (found && found.usageScope) return found.usageScope;
  }
  return (item && item.max > 0) ? 'per_battle' : 'passive';
}

function canUseTeamEquip(team, eqId) {
  if (!hasSelectedTeamEquip(team, eqId)) return false;
  const item = Array.isArray(team.equip) ? team.equip.find(e => e && e.id === eqId) : null;
  if (!item) return false;
  const scope = getTeamEquipUsageScope(eqId, item);
  if (scope === 'passive') return true;
  if (scope === 'per_tp') {
    const used = (team.tpEquipUsed && team.tpEquipUsed[eqId]) || 0;
    return used < (item.max || 1);
  }
  if (scope === 'per_battle_and_tp1') {
    const usedTp = (team.tpEquipUsed && team.tpEquipUsed[eqId]) || 0;
    return usedTp < 1 && (item.count || 0) > 0;
  }
  return (item.count || 0) > 0;
}

function recordTeamEquipUse(teamKey, eqId, note = '') {
  const team = state && state.teams && state.teams[teamKey];
  if (!team || !hasSelectedTeamEquip(team, eqId)) return false;
  ensureTeamPloyFields(team);
  const item = Array.isArray(team.equip) ? team.equip.find(e => e && e.id === eqId) : null;
  if (!item) return false;
  const scope = getTeamEquipUsageScope(eqId, item);
  if (scope === 'per_tp') {
    const lim = item.max || 1;
    const used = team.tpEquipUsed[eqId] || 0;
    if (used >= lim) return false;
    team.tpEquipUsed[eqId] = used + 1;
    item.count = Math.max(0, lim - team.tpEquipUsed[eqId]);
  } else if (scope === 'per_battle_and_tp1') {
    const usedTp = team.tpEquipUsed[eqId] || 0;
    if (usedTp >= 1 || (item.count || 0) <= 0) return false;
    team.tpEquipUsed[eqId] = usedTp + 1;
    item.count = Math.max(0, item.count - 1);
  } else if (scope === 'per_battle' || scope === 'per_battle_on_success') {
    if ((item.count || 0) <= 0) return false;
    item.count = Math.max(0, item.count - 1);
  }
  team.equipUsageLog.unshift({ tp: (state && state.tp) || 1, eqId, name: item.name, scope, note: note || '사용 확인' });
  if (team.equipUsageLog.length > 30) team.equipUsageLog.length = 30;
  if (typeof addBattleLog === 'function') addBattleLog(`[${teamKey === 'my' ? '내 팀' : '상대'}] [${item.name}] ${note || '사용'}`);
  saveState();
  return true;
}

function resetPloysForNewTp() {
  if (!state || !state.teams) return;
  ['my', 'enemy'].forEach(k => {
    const t = state.teams[k];
    if (!t) return;
    ensureTeamPloyFields(t);
    t.activeStratPloys = [];
    t.freeStratPloyIds = [];
    t.usedFirefightPloys = [];
    t.freeStratPloy = 0;
    t.dwMissionTacticOrder = '';
    t.aodCombatDoctrine = '';
    if (t.factionId === 'angels_of_death' && t.aodAdaptiveOriginalSecondary) {
      t.aodSecondaryTactic = t.aodAdaptiveOriginalSecondary;
      t.aodAdaptiveOriginalSecondary = '';
      if (t.aodPrimaryTactic && t.aodSecondaryTactic) t.ruleOption = `${t.aodPrimaryTactic} + ${t.aodSecondaryTactic}`;
    }
    if (Array.isArray(t.operatives)) {
      t.operatives.forEach(o => {
        if (o && o.statusTags) {
          if (o.statusTags.suspicion) o.statusTags.suspicion = false;
          if (o.statusTags.detected) o.statusTags.detected = false;
        }
      });
    }
    // TP당 제한 장비만 초기화 (전투당 제한 장비는 유지)
    t.tpEquipUsed = {};
    if (Array.isArray(t.equip)) {
      t.equip.forEach(item => {
        if (!item) return;
        const scope = getTeamEquipUsageScope(item.id, item);
        if (scope === 'per_tp' && item.max > 0) item.count = item.max;
      });
    }
  });
}

// ============================================================================
// 장비 4종 선택 & 동기화 로직
// ============================================================================
function syncTeamEquipFromSelected(teamKey) {
  const team = state.teams[teamKey];
  if (!team) return;
  ensureTeamPloyFields(team);
  const { faction, universal } = getAllEquipOptionsForTeam(teamKey);
  const catalog = [...faction, ...universal];
  const oldEquip = Array.isArray(team.equip) ? team.equip : [];
  const customOnly = oldEquip.filter(e => e && e.custom);

  const rebuilt = [];
  team.selectedEquipIds.forEach(id => {
    const def = catalog.find(x => x.id === id);
    if (!def) return;
    const prev = oldEquip.find(x => x.id === id);
    const scope = def.usageScope || (def.max > 0 ? 'per_battle' : 'passive');
    let initCount = def.max || 0;
    if (scope === 'per_tp') {
      const used = (team.tpEquipUsed && team.tpEquipUsed[def.id]) || 0;
      initCount = Math.max(0, (def.max || 1) - used);
    } else if (prev && (scope === 'per_battle' || scope === 'per_battle_and_tp1' || scope === 'per_battle_on_success')) {
      initCount = Math.min(def.max || 0, prev.count);
    }
    rebuilt.push({
      id: def.id, name: def.name, icon: '',
      count: initCount,
      max: def.max || 0,
      usageScope: scope,
      handler: def.handler || '',
      source: def.source || '',
      verifiedAt: def.verifiedAt || '',
      manualConfirm: !!def.manualConfirm,
      desc: def.desc || '',
      isExplosive: !!def.isExplosive, isUtility: !!def.isUtility,
      isPsykOut: !!def.isPsykOut,
      isMarker: !!def.isMarker, markerLabel: def.markerLabel || '',
      isFaction: faction.some(f => f.id === def.id),
      passive: scope === 'passive'
    });
  });
  team.equip = [...rebuilt, ...customOnly];
}

function toggleSelectTeamEquip(teamKey, eqId) {
  const team = state.teams[teamKey];
  if (!team) return;
  ensureTeamPloyFields(team);
  const idx = team.selectedEquipIds.indexOf(eqId);
  if (idx >= 0) {
    team.selectedEquipIds.splice(idx, 1);
  } else {
    if (team.selectedEquipIds.length >= team.equipLimit) {
      toastWarn(`장비는 최대 ${team.equipLimit}종까지 선택할 수 있습니다!`);
      return;
    }
    team.selectedEquipIds.push(eqId);
  }
  syncTeamEquipFromSelected(teamKey);
  saveState();
  if (!document.getElementById('modal-pregame').classList.contains('hidden')) renderPreGameModal();
  if (!document.getElementById('modal-token-hub').classList.contains('hidden')) renderTokenHub();
  renderTracker();
}

function applyQuickRecommendedEquip(teamKey) {
  const team = state.teams[teamKey];
  if (!team) return;
  ensureTeamPloyFields(team);
  const { faction } = getAllEquipOptionsForTeam(teamKey);
  const picks = ['u_explosive', 'u_utility', 'u_light_barricade'];
  if (faction.length > 0) picks.push(faction[0].id);
  else picks.push('u_ladder');
  team.selectedEquipIds = picks.slice(0, team.equipLimit);
  syncTeamEquipFromSelected(teamKey);
  saveState();
  if (!document.getElementById('modal-pregame').classList.contains('hidden')) renderPreGameModal();
  if (!document.getElementById('modal-token-hub').classList.contains('hidden')) renderTokenHub();
  renderTracker();
  toast('추천 장비 4종 자동 편성 완료!');
}

function useSpecialGrenade(teamKey, eqId, subType) {
  const team = state.teams[teamKey];
  if (!team || !Array.isArray(team.equip)) return;
  const item = team.equip.find(e => e.id === eqId);
  if (!item || item.count <= 0) { toastWarn('남은 수류탄 수량이 0입니다.'); return; }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} 수류탄 사용 (${subType})`);
  item.count = Math.max(0, item.count - 1);

  if (subType === 'smoke') {
    if (!state.board) state.board = defaultBoardState();
    const num = state.board.smokes.length + 1;
    state.board.smokes.push({ id: uid('smk'), label: `연막 구역 #${num} (${teamKey === 'my' ? '내 팀' : '상대'})`, tpPlaced: state.tp, owner: teamKey });
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 연막탄 투척 (연막 #${num} 자동 등록 · 잔여 ${item.count}/${item.max})`);
    saveState(); renderTokenHub(); renderTracker();
    toast(`연막탄 사용! [마커]에 연막 구역 #${num} 자동 등록됨`);
  } else if (subType === 'stun') {
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 섬광탄 투척 (잔여 ${item.count}/${item.max})`);
    saveState(); renderTokenHub(); renderTracker();
    openStunGrenadeModal(teamKey);
  } else if (subType === 'frag' || subType === 'krak') {
    const isFrag = subType === 'frag';
    const profName = isFrag ? '프래그 수류탄 (공용 장비)' : '크랙 수류탄 (공용 장비)';
    const specTxt = isFrag ? '사거리 6", 폭발 2", 포화 · 4A 4+ 2/4' : '사거리 6", 관통 1, 포화 · 4A 4+ 4/5';
    const alive = (team.operatives || []).filter(o => o.currentWounds > 0);
    if (alive.length && typeof openCombat === 'function') {
      // 전투 해결기에서 굴릴 때 자동 차감되므로 여기서는 차감을 되돌리고 투척 요원 선택으로 연결
      item.count = Math.min(item.max, item.count + 1);
      openChoiceModal(`${profName} 투척 요원 선택`, `${specTxt} — 사격 주사위를 굴릴 요원을 선택하면 전투 해결기가 열리며 수량이 자동 차감됩니다.`, [
        ...alive.map(o => ({
          label: `${o.name} (전투 해결기 열기)`, cls: isFrag ? 'btn-orange' : 'btn-red',
          onClick: () => {
            if (typeof closeTokenHub === 'function') closeTokenHub();
            openCombat(o.id, 'ranged', profName, teamKey);
          }
        })),
        {
          label: '수량만 -1 차감 기록', cls: '',
          onClick: () => {
            recordTeamEquipUse(teamKey, eqId, `${profName} 수동 투척 (${specTxt})`);
            renderTokenHub(); renderTracker();
            toast(`${profName} 사용 완료!`);
          }
        }
      ]);
      return;
    }
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${profName} 투척 (${specTxt} · 잔여 ${item.count}/${item.max})`);
    saveState(); renderTokenHub(); renderTracker();
    toast(`${profName} 사용! (${specTxt} · 잔여 ${item.count}/${item.max})`);
  }
}

function useDeployableEquip(teamKey, eqId) {
  const team = state.teams[teamKey];
  if (!team || !Array.isArray(team.equip)) return;
  const item = team.equip.find(e => e.id === eqId);
  if (!item) return;
  const keepCountForUse = (eqId === 'u_ammo' || eqId === 'u_mines');
  if (!keepCountForUse && item.count <= 0) return;
  pushUndo(`${item.name} 배치`);
  if (!keepCountForUse) item.count = Math.max(0, item.count - 1);
  if (item.isMarker && state.board) {
    const lbl = item.markerLabel || item.name;
    const cnt = state.board.markers.filter(m => m.label.startsWith(lbl)).length + 1;
    state.board.markers.push({ id: uid('mk'), label: `${lbl} #${cnt}`, icon: '', active: true, tpPlaced: state.tp });
    toast(`${item.name} 배치! [마커] 탭에 자동 등록됨`);
  } else {
    toast(`${item.name} 사용 (잔여 ${item.count}/${item.max})`);
  }
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${item.name} 사용/배치`);
  saveState(); renderTokenHub(); renderTracker();
}

function buildEquipPickerHtml(teamKey) {
  const team = state.teams[teamKey];
  if (!team) return '';
  ensureTeamPloyFields(team);
  const { faction, universal } = getAllEquipOptionsForTeam(teamKey);
  const selIds = team.selectedEquipIds, cnt = selIds.length, lim = team.equipLimit || 4;

  const renderGrid = (list, isFac) => list.map(eq => {
    const picked = selIds.includes(eq.id);
    const full = !picked && cnt >= lim;
    return `
      <button type="button" class="equip-pick-card ${picked ? 'picked' : ''} ${full ? 'disabled-dim' : ''}" onclick="toggleSelectTeamEquip('${teamKey}','${eq.id}')">
        <div class="flex items-center justify-between gap-1">
          <span style="font-weight:900;font-size:12px;color:#fff;" class="truncate">${esc(eq.name)}</span>
          <span class="badge ${picked ? 'badge-emerald' : (isFac ? 'badge-orange' : '')} shrink-0">${picked ? '✓ 선택' : (eq.max > 0 ? `${eq.max}회` : '상시')}</span>
        </div>
        <div style="font-size:10.5px;color:var(--muted);margin-top:3px;line-height:1.35;">${esc(eq.desc)}</div>
      </button>`;
  }).join('');

  return `
    <div class="space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:11px;font-weight:900;color:${cnt===lim?'var(--emerald)':'var(--orange)'};">선택 현황: ${cnt} / ${lim}종 </span>
        <button type="button" class="btn btn-xs btn-ghost-cyan" onclick="applyQuickRecommendedEquip('${teamKey}')">추천 4종 자동</button>
      </div>
      ${faction.length ? `<div class="space-y-1"><div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">${esc(team.label)} 전용 장비 (4종)</div><div class="equip-pick-grid">${renderGrid(faction, true)}</div></div>` : ''}
      <div class="space-y-1"><div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">공용 장비</div><div class="equip-pick-grid">${renderGrid(universal, false)}</div></div>
    </div>`;
}

let equipPickerOpenInHub = false;

// ============================================================================
// 12개 팩션(리전 오브 댐드 제외) 전용 장비 실전 동작 핸들러 & 수동 확인 기록
// ============================================================================
function assignGrislyTrophyToken(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'nc_e1')) { toastWarn('그리즐리 트로피가 미선택되었거나 이미 사용했습니다.'); return; }
  const alive = (team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) { toastWarn('생존 아군 모델이 없습니다.'); return; }
  openChoiceModal('그리즐리 트로피 토큰 부여 (전투당 1회)', '2" 내 적을 무력화해 트로피 토큰(시야·2" 내 적 ATK -1)을 획득할 요원을 선택하세요.', [
    ...alive.map(o => ({
      label: `${o.name}`, cls: 'btn-red',
      onClick: () => {
        o.hasGrislyTrophy = true;
        recordTeamEquipUse(teamKey, 'nc_e1', `${o.name} 그리즐리 트로피 토큰 획득 (2" 적 ATK-1)`);
        renderTokenHub(); renderTracker();
        toast(`${o.name} 그리즐리 트로피 토큰 획득!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function triggerKriegChronometer(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'dk_e1')) { toastWarn('크로노미터가 미선택되었거나 이미 사용했습니다.'); return; }
  if (state.tp > 2) { toastWarn('크로노미터는 TP 1 또는 TP 2 전략 단계에만 사용할 수 있습니다.'); return; }
  if (Array.isArray(team.activeStratPloys) && team.activeStratPloys.includes('dk_s4')) {
    toastWarn('공식 규칙: 크로노미터와 재집결(Regroup) 플로이는 같은 TP에 병행할 수 없습니다.');
    return;
  }
  team.chronometerTp = state.tp;
  recordTeamEquipUse(teamKey, 'dk_e1', `TP ${state.tp} 전략 포석: 아군 진영 크리그 전원 무료 질주(3")`);
  renderTokenHub(); renderTracker();
  toast('크로노미터 발동! 아군 진영 완전 내부 크리그 전원 무료 질주 수행');
}

function triggerCommBeadsRemoteOrder(teamKey) {
  const team = state.teams[teamKey];
  if (!hasSelectedTeamEquip(team, 'dk_e2')) { toastWarn('컴-비드가 선택되지 않았습니다.'); return; }
  const alive = (team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) { toastWarn('생존 아군 모델이 없습니다.'); return; }
  const curOrder = team.ruleOption || '근위병 명령';
  openChoiceModal('컴-비드 원격 명령 전달 (dk_e2)', `6" 범위 제한 대신 [${curOrder}]을 전달할 원거리 아군 요원 1명을 선택하세요.`, [
    ...alive.map(o => ({
      label: `${o.name}`, cls: 'btn-emerald',
      onClick: () => {
        recordTeamEquipUse(teamKey, 'dk_e2', `[${curOrder}] 원거리 지정 전달 → ${o.name}`);
        renderTokenHub(); renderTracker();
        toast(`컴-비드: [${o.name}]에게 [${curOrder}] 원격 전달 완료!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function triggerKriegGasBombardment(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'dk_e4')) { toastWarn('독가스 포격이 미선택되었거나 이미 사용했습니다.'); return; }
  if (!state.board) state.board = defaultBoardState();
  state.board.markers.push({ id: uid('gas'), label: `독가스 포격 TP${state.tp} (3" APL-1)`, icon: '', kind: 'gas', active: true, isGasMarker: true, tpPlaced: state.tp });
  recordTeamEquipUse(teamKey, 'dk_e4', `TP ${state.tp} 독가스 마커 배치 (3" 내 모든 요원 APL-1 · 다음 TP 자동 제거)`);
  renderTokenHub(); renderTracker();
  toast('독가스 포격 배치! 마커 탭에 등록됨 (다음 TP 준비 단계 자동 제거)');
}

function triggerAquilonDropAugury(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'aq_e3')) { toastWarn('강하 점술이 미선택되었거나 이미 사용했습니다.'); return; }
  recordTeamEquipUse(teamKey, 'aq_e3', '상공 대기 운용 시 강하 마커 1개 재이동 적용');
  renderTokenHub(); renderTracker();
  toast('강하 점술 발동! 강하 마커 1개를 재이동하세요 (적 드롭존 접근 불가).');
}

function useRemoteOverseerReroll(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'aq_e4') || typeof strategyCtx === 'undefined' || !strategyCtx || strategyCtx.initMy === null) {
    toastWarn('전략 단계에서 주도권 주사위를 굴린 직후에만 사용할 수 있습니다.');
    return;
  }
  const newRoll = rollD6();
  if (teamKey === 'my') strategyCtx.initMy = newRoll;
  else strategyCtx.initEn = newRoll;
  strategyCtx.winner = strategyCtx.initMy > strategyCtx.initEn ? 'my'
    : (strategyCtx.initEn > strategyCtx.initMy ? 'enemy'
    : ((state.tp >= 2 && state.prevSecondPlayer) ? state.prevSecondPlayer : 'tie'));
  recordTeamEquipUse(teamKey, 'aq_e4', `주도권 주사위 재굴림 → ${newRoll}`);
  renderStrategyPhaseModal();
  toast(`원격 감시자 재굴림: 새 주도권 눈 [${newRoll}]!`);
}

function triggerAmmoReserve(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'dw_e2')) { toastWarn('탄약 비축고가 미선택되었거나 이미 사용했습니다.'); return; }
  team.ammoReserveTp = state.tp;
  recordTeamEquipUse(teamKey, 'dw_e2', `TP ${state.tp} 특수 탄약(SIA) 사용 상한 1회 → 2회 확장`);
  renderTokenHub(); renderTracker();
  toast(`탄약 비축고 발동! TP ${state.tp} 동안 특수 탄약(SIA) 최대 2회 사용 가능`);
}

function openBioscryerCuffsModal(teamKey) {
  const team = state.teams[teamKey];
  if (!hasSelectedTeamEquip(team, 'dw_e3')) { toastWarn('생투스-V 바이오스크라이어 커프가 선택되지 않았습니다.'); return; }
  const alive = (team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) { toastWarn('생존 아군 모델이 없습니다.'); return; }
  document.getElementById('tr-title').textContent = '생투스-V 바이오스크라이어 커프 (운용당 1회)';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:12px;color:#cbd5e1;">적 장악 범위 밖 아군 1명을 선택해 D3 회복 / APL 변화 제거 / 독성·테러켐 토큰 제거 중 택1 적용합니다.</div>
    <select id="dw-cuff-op" style="min-height:38px;font-size:12px;">
      ${alive.map(o => `<option value="${o.id}">${esc(o.name)} (${o.currentWounds}/${o.maxWounds}W · APL보정 ${o.aplMod||0})</option>`).join('')}
    </select>
    <div class="grid-3 mt-2">
      <button class="btn btn-xs btn-emerald" onclick="applyBioscryerCuffs('${teamKey}','heal')">D3 회복</button>
      <button class="btn btn-xs btn-cyan" onclick="applyBioscryerCuffs('${teamKey}','apl')">APL 복구</button>
      <button class="btn btn-xs btn-orange" onclick="applyBioscryerCuffs('${teamKey}','token')">토큰 제거</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function applyBioscryerCuffs(teamKey, mode) {
  const op = getOp(document.getElementById('dw-cuff-op').value, teamKey);
  if (!op) return;
  ensureOpStatusFields(op);
  if (mode === 'heal') {
    const h = rollD3(); op.currentWounds = Math.min(op.maxWounds, op.currentWounds + h);
    recordTeamEquipUse(teamKey, 'dw_e3', `${op.name} D3=${h} 회복 (${op.currentWounds}/${op.maxWounds}W)`);
    toast(`커프 회복: ${op.name} +${h}W`);
  } else if (mode === 'apl') {
    op.aplMod = 0; op.statusTags.stunned = false; op.remAp = Math.min(getMaxAp(op), getRemAp(op));
    recordTeamEquipUse(teamKey, 'dw_e3', `${op.name} 모든 APL 변화 제거`);
    toast(`커프: ${op.name} APL 변화 제거됨`);
  } else {
    op.statusTags.poisoned = false;
    recordTeamEquipUse(teamKey, 'dw_e3', `${op.name} 독성/테러켐/중성자 토큰 제거`);
    toast(`커프: ${op.name} 상태 토큰 제거됨`);
  }
  closeTriggerModal(); renderTokenHub(); renderTracker();
}

function triggerServoThrall(teamKey, inControlRange = false) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'dw_e4')) { toastWarn('서보-스럴이 미선택되었거나 사용 불가 상태입니다.'); return; }
  if (inControlRange) {
    const myR = rollD6(), enR = rollD6();
    const lost = enR > myR;
    recordTeamEquipUse(teamKey, 'dw_e4', `적 장악 범위 미션 AP-1 · 롤오프(아군 ${myR} vs 적 ${enR}) → ${lost ? '파괴(전투 종료까지 불가)' : '유지'}`);
    if (lost) {
      const item = team.equip.find(e => e.id === 'dw_e4');
      if (item) { item.usageScope = 'per_battle'; item.count = 0; }
      toastWarn(`서보-스럴 롤오프 패배(${myR} vs ${enR}) — 남은 전투 사용 불가!`);
    } else {
      toast(`서보-스럴 미션 AP-1 성공 & 롤오프 승리(${myR} vs ${enR})!`);
    }
  } else {
    recordTeamEquipUse(teamKey, 'dw_e4', '아군 미션 행동 AP -1 할인 적용');
    toast('서보-스럴: 이번 운용 미션 행동 AP -1 적용!');
  }
  renderTokenHub(); renderTracker();
}

function isPloyTargetOnBoard(op, teamKey) {
  return typeof isOnBoardTargetable === 'function' ? isOnBoardTargetable(op, teamKey) : !!(op && op.currentWounds > 0);
}

function triggerMurderwingBoostDmg(teamKey, eqId) {
  const team = state.teams[teamKey];
  if (!hasSelectedTeamEquip(team, eqId)) return;
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const aliveOpp = (state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  if (!aliveOpp.length) { toastWarn('지상에 배치된 대상 적 요원이 없습니다.'); return; }
  const isBlade = eqId === 'mw_e1';
  openChoiceModal(
    isBlade ? '블레이드핀: Slice From Above (1 AP)' : '클로 아머: Clawed Charge (0 AP)',
    isBlade ? '재배치/후퇴 BOOST로 통과한 적에게 D3+1 피해를 적용합니다.' : '돌격 BOOST 착지 시 장악 범위 적에게 1 피해를 적용합니다.',
    [
      ...aliveOpp.map(o => ({
        label: `${o.name} (${o.currentWounds}/${o.maxWounds}W)`, cls: 'btn-red',
        onClick: () => {
          const dmg = isBlade ? (rollD3() + 1) : 1;
          recordTeamEquipUse(teamKey, eqId, `${o.name}에게 ${dmg} 피해 적용`);
          applyDamageWithTriggers(oppKey, o.id, dmg, 0, null);
        }
      })),
      { label: '취소', cls: '', onClick: () => {} }
    ]
  );
}

function triggerMurderwingVoxCasters(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'mw_e4')) { toastWarn('복스-캐스터가 미선택되었거나 이번 TP 사용 완료입니다.'); return; }
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const aliveOpp = (state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  if (!aliveOpp.length) { toastWarn('지상에 배치된 대상 적 요원이 없습니다.'); return; }
  openChoiceModal('복스-캐스터 (TP당 1회 · 2" 적 3+ 시 APL -1)', '비은폐 아군 2" 이내 대상 적을 선택해 1D6(3+) 판정을 굴립니다.', [
    ...aliveOpp.map(o => ({
      label: `${o.name}`, cls: 'btn-orange',
      onClick: () => {
        const d = rollD6();
        const ok = d >= 3;
        if (ok) { ensureOpStatusFields(o); o.statusTags.stunned = true; o.remAp = Math.min(getMaxAp(o), getRemAp(o)); }
        recordTeamEquipUse(teamKey, 'mw_e4', `${o.name} 대상 1D6=${d} (${ok ? '3+ 성공 → 혼미 APL-1' : '실패'})`);
        renderTokenHub(); renderTracker();
        toast(`복스-캐스터 1D6=${d}: ${ok ? `${o.name} 혼미(APL -1) 적용!` : '저항'}`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openAutoFlagellatorModal(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'ci_e2')) { toastWarn('자가 채찍질 장치가 미선택되었거나 이번 TP 고무 전환을 완료했습니다.'); return; }
  const alive = (team.operatives || []).filter(o => o.currentWounds > 0 && !o.inspiring);
  if (!alive.length) { toastWarn('고무 상태가 아닌 생존 아군이 없습니다.'); return; }
  openChoiceModal('자가 채찍질 장치 (Auto-Flagellator)', '아군 운용 시 1D6 굴림 → 눈/2(올림) 자해 피해, 4+면 즉시 고무(Inspiring) 상태 전환!', [
    ...alive.map(o => ({
      label: `${o.name} (${o.currentWounds}/${o.maxWounds}W)`, cls: 'btn-orange',
      onClick: () => {
        const d = rollD6();
        const selfDmg = Math.ceil(d / 2);
        const inspired = d >= 4;
        o.currentWounds = Math.max(0, o.currentWounds - selfDmg);
        if (inspired && o.currentWounds > 0) {
          o.inspiring = true;
          recordTeamEquipUse(teamKey, 'ci_e2', `${o.name} 1D6=${d} → 자해 -${selfDmg}W & 고무 전환 성공!`);
        } else {
          if (typeof addBattleLog === 'function') addBattleLog(`[${o.name}] 자가 채찍질 1D6=${d} → 자해 -${selfDmg}W (고무 미전환 · 횟수 유지)`);
        }
        saveState(); renderTokenHub(); renderTracker();
        toast(`자가 채찍질 1D6=${d}: 자해 -${selfDmg}W ${inspired ? '· 고무 전환 성공!' : '· 고무 실패'}`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function usePsykOutGrenade(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'ci_e3')) { toastWarn('사이크-아웃 수류탄이 미선택되었거나 잔여 횟수가 0입니다.'); return; }
  recordTeamEquipUse(teamKey, 'ci_e3', '사이크-아웃 섬광탄 투척 (3+ 시 눈/2 · 사이커 눈 그대로 피해)');
  renderTokenHub(); renderTracker();
  openStunGrenadeModal(teamKey, { fromPsykOut: true });
}

function useStarshellFlare(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'sp_e3')) { toastWarn('스타쉘 조명탄이 미선택되었거나 이미 성공 소진되었습니다.'); return; }
  openStunGrenadeModal(teamKey, { fromStarshell: true });
}

function openWardedArmourModal(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'leg_e2')) { toastWarn('수호 룬 갑옷이 미선택되었거나 이번 TP 지정 완료입니다.'); return; }
  const alive = (team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) { toastWarn('생존 아군 모델이 없습니다.'); return; }
  openChoiceModal('수호 룬 갑옷 (TP 전략 포석 · SV 2+)', '다음 전략 단계 준비 시까지 방호 수치(SV)를 2+로 강화할 리저너리를 선택하세요.', [
    ...alive.map(o => ({
      label: `${o.name} (현재 SV ${getEffectiveSv(o)})`, cls: 'btn-cyan',
      onClick: () => {
        team.wardedArmourOpId = o.id;
        team.wardedArmourTp = state.tp;
        recordTeamEquipUse(teamKey, 'leg_e2', `${o.name} TP ${state.tp} 방호 SV 2+ 적용`);
        renderTokenHub(); renderTracker();
        toast(`${o.name} 수호 룬 갑옷 활성! (TP ${state.tp} SV 2+)`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openChaosTalismanModal(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'leg_e4')) { toastWarn('카오스 부적이 미선택되었거나 이번 TP 지정 완료입니다.'); return; }
  openChoiceModal('카오스 부적 (TP 전략 포석)', '이번 TP 실패 2+ 시 D3 자해로 일반 성공 1개 전환 혜택을 받을 카오스 낙인을 선택하세요.', [
    ...CHAOS_MARKS.map(mk => ({
      label: `${mk.name} 낙인 선택`, cls: 'btn-orange',
      onClick: () => {
        team.chaosTalismanMark = mk.id;
        team.chaosTalismanTp = state.tp;
        recordTeamEquipUse(teamKey, 'leg_e4', `TP ${state.tp} [${mk.name}] 낙인 지정 완료`);
        renderTokenHub(); renderTracker();
        toast(`카오스 부적: TP ${state.tp} [${mk.name}] 낙인 요원 활성화!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function checkRetreatBlockEquip(movingTeamKey, op, onProceedRetreat) {
  const oppKey = movingTeamKey === 'my' ? 'enemy' : 'my';
  const oppTeam = state && state.teams && state.teams[oppKey];
  if (!oppTeam) { onProceedRetreat(); return; }

  const wrapWithWarpFuel = () => {
    onProceedRetreat();
    if (canUseTeamEquip(oppTeam, 'mw_e3')) {
      openConfirm('워프 연료 추격 발동 (mw_e3 · TP당 1회)',
        `[${op.name}]이(가) 후퇴를 마쳤습니다. 장악 범위에 있던 머더윙 아군 1명이 즉시 최대 3" 무료 재배치 또는 돌격으로 추격할까요?`,
        () => {
          recordTeamEquipUse(oppKey, 'mw_e3', `[${op.name}] 후퇴 직후 3" 무료 추격 발동`);
          renderTracker();
          toast('워프 연료 발동! 머더윙 1명 즉시 최대 3" 무료 재배치/돌격');
        });
    }
  };

  const retreatItem = Array.isArray(oppTeam.equip) ? oppTeam.equip.find(e => e && (e.id === 'nc_e3' || e.id === 'ex_e2' || e.handler === 'retreat') && canUseTeamEquip(oppTeam, e.id)) : null;
  const eqId = retreatItem ? retreatItem.id : (canUseTeamEquip(oppTeam, 'nc_e3') ? 'nc_e3' : (canUseTeamEquip(oppTeam, 'ex_e2') ? 'ex_e2' : ''));
  if (!eqId) { wrapWithWarpFuel(); return; }

  const label = retreatItem ? `${retreatItem.name} (${eqId})` : (eqId === 'nc_e3' ? '체인 스네어 (nc_e3)' : '수갑 (ex_e2)');
  window._pendingRetreatProceed = wrapWithWarpFuel;
  document.getElementById('tr-title').textContent = `${label} 후퇴 차단 판정`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:12.5px;line-height:1.5;color:#e2e8f0;">
      단독 교전 중인 상대 [${label} · TP당 1회]: <b>2D6</b>(적 최대 W가 더 높으면 <b>1D6</b>) 중 <b>4+</b> 시 [${esc(op.name)}]의 후퇴를 차단합니다(AP 미소모).
    </div>
    <div id="retreat-block-area"></div>
    <div id="retreat-block-btns" class="space-y-2 mt-2">
      <div class="grid-2">
        <button class="btn btn-red" onclick="rollRetreatBlockDice('${oppKey}','${eqId}',2,4,'${jsStr(op.name)}')">2D6 굴리기 (4+)</button>
        <button class="btn btn-orange" onclick="rollRetreatBlockDice('${oppKey}','${eqId}',1,4,'${jsStr(op.name)}')">1D6 (상대 최대W 높음)</button>
      </div>
      <button class="btn btn-sm w-full" onclick="closeTriggerModal();if(window._pendingRetreatProceed){const fn=window._pendingRetreatProceed;window._pendingRetreatProceed=null;fn();}">단독 교전 아님 · 후퇴 진행</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function rollRetreatBlockDice(oppKey, eqId, diceCnt, need, opName) {
  const rolls = Array.from({ length: diceCnt }, () => rollD6());
  const blocked = rolls.some(v => v >= need);
  recordTeamEquipUse(oppKey, eqId, `[${opName}] 후퇴 차단 판정 (${rolls.join(', ')}) → ${blocked ? '후퇴 차단 성공' : '실패'}`);
  document.getElementById('retreat-block-area').innerHTML = `
    <div class="dice-row">${rolls.map(v => `<div class="die ${v>=need?'die-crit':'die-miss'} die-anim"><span>${v}</span><span class="die-tag">${need}+</span></div>`).join('')}</div>
    <div class="rule-alert text-center" style="font-size:13px;font-weight:900;${blocked?'border-color:var(--red);background:var(--red-bg);color:#fca5a5;':'border-color:var(--emerald);background:var(--emerald-bg);color:#a7f3d0;'}">
      ${blocked ? `후퇴 차단 성공! [${esc(opName)}]은(는) 후퇴 이동을 수행할 수 없습니다 (AP 미소모).` : `후퇴 차단 실패! [${esc(opName)}]의 후퇴를 정상 진행합니다.`}
    </div>`;
  document.getElementById('retreat-block-btns').innerHTML = blocked
    ? `<button class="btn btn-red w-full" onclick="window._pendingRetreatProceed=null;closeTriggerModal();renderTracker();">후퇴 차단 확정</button>`
    : `<button class="btn btn-emerald w-full" onclick="closeTriggerModal();if(window._pendingRetreatProceed){const fn=window._pendingRetreatProceed;window._pendingRetreatProceed=null;fn();}">후퇴 계속 진행 (-2 AP)</button>`;
}

function logManualEquipConfirm(teamKey, eqId) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, eqId)) { toastWarn('선택되지 않았거나 사용 횟수를 모두 소진한 장비입니다.'); return; }
  recordTeamEquipUse(teamKey, eqId, '현장 조건 수동 확인 및 적용 기록');
  renderTokenHub(); renderTracker();
  toast('장비 수동 적용 확인이 사용 기록에 저장되었습니다.');
}

function runFactionEquipmentSelfTest() {
  const results = [];
  Object.keys(FACTION_PLOYS).forEach(fid => {
    (FACTION_PLOYS[fid].equipment || []).forEach(eq => {
      const dummy = { factionId: fid, selectedEquipIds: [], equip: [], tpEquipUsed: {}, equipUsageLog: [] };
      const blockedUnselected = !canUseTeamEquip(dummy, eq.id);
      const hasMeta = !!(eq.source && eq.verifiedAt && eq.usageScope && eq.handler);
      dummy.selectedEquipIds = [eq.id];
      dummy.equip = [{ id: eq.id, name: eq.name, count: eq.max || 0, max: eq.max || 0, usageScope: eq.usageScope }];
      const allowedSelected = canUseTeamEquip(dummy, eq.id);
      results.push({ id: eq.id, fid, ok: blockedUnselected && hasMeta && allowedSelected });
    });
  });
  return { totalChecked: results.length, passed: results.filter(r => r.ok).length, failed: results.filter(r => !r.ok) };
}


function triggerAmmoCacheResupply(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'u_ammo')) { toastWarn('탄약 보관함이 미선택되었거나 이번 TP 보급을 이미 사용했습니다.'); return; }
  const alive = (team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) { toastWarn('생존 아군 모델이 없습니다.'); return; }
  openChoiceModal('탄약 보급 (Ammo Resupply · 0 AP · TP당 1회)', '아군 탄약 보관함 마커를 통제 중인 요원을 선택하세요. 다음 TP 시작까지 데이터카드 무기 사격 시 공격 주사위 1개 무료 재굴림이 자동 적용됩니다.', [
    ...alive.map(o => ({
      label: `${o.name}`, cls: 'btn-emerald',
      onClick: () => {
        o.ammoCacheTp = state.tp;
        recordTeamEquipUse(teamKey, 'u_ammo', `[${o.name}] 탄약 보급(0 AP) → TP ${state.tp} 데이터카드 사격 1개 무료 재굴림`);
        renderTokenHub(); renderTracker();
        toast(`${o.name} 탄약 보급 완료! (데이터카드 사격 1개 무료 재굴림 자동 적용)`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openUniversalMineDetonateModal(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'u_mines')) { toastWarn('지뢰가 미선택되었거나 이미 기폭되었습니다.'); return; }
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const oppAlive = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  const myAlive = (team.operatives || []).filter(o => isPloyTargetOnBoard(o, teamKey));
  if (!oppAlive.length && !myAlive.length) { toastWarn('지상에 배치된 대상 요원이 없습니다.'); return; }
  openChoiceModal('지뢰 기폭 (1x Mines · 장악 범위 1" 접촉 · D3+3 피해)', '지뢰 마커가 최초로 장악 범위(1")에 들어간 요원(피아 불문)을 선택하세요. 마커가 제거되고 즉시 D3+3 피해가 적용됩니다.', [
    ...oppAlive.map(o => ({
      label: `적: ${o.name} (${o.currentWounds}/${o.maxWounds}W)`, cls: 'btn-red',
      onClick: () => executeUniversalMineDetonate(teamKey, oppKey, o.id)
    })),
    ...myAlive.map(o => ({
      label: `아군: ${o.name} (${o.currentWounds}/${o.maxWounds}W)`, cls: 'btn-orange',
      onClick: () => executeUniversalMineDetonate(teamKey, teamKey, o.id)
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function executeUniversalMineDetonate(ownerTeamKey, victimTeamKey, victimId) {
  const victim = getOp(victimId, victimTeamKey);
  if (!victim) return;
  const d3 = rollD3();
  const dmg = d3 + 3;
  recordTeamEquipUse(ownerTeamKey, 'u_mines', `지뢰 기폭! [${victim.name}]에게 D3(${d3})+3 = ${dmg} 피해`);
  if (state.board && Array.isArray(state.board.markers)) {
    const mIdx = state.board.markers.findIndex(m => m && m.active && String(m.label || '').includes('지뢰'));
    if (mIdx >= 0) state.board.markers.splice(mIdx, 1);
  }
  saveState(); renderTokenHub(); renderTracker();
  applyDamageWithTriggers(victimTeamKey, victim.id, dmg, 0, null);
  toast(`지뢰 기폭! [${victim.name}]에게 D3(${d3})+3 = ${dmg} 피해!`);
}

function triggerBreachingCharge(teamKey) {
  const team = state.teams[teamKey];
  if (!canUseTeamEquip(team, 'u_breaching_charge')) { toastWarn('돌파 폭약이 미선택되었거나 이미 사용했습니다.'); return; }
  recordTeamEquipUse(teamKey, 'u_breaching_charge', '돌파(Breach) 행동 AP -1 할인(최소 1 AP) 사용');
  renderTokenHub(); renderTracker();
  toast('돌파 폭약 사용! 돌파(Breach) 행동 AP -1 할인 적용됨');
}

function renderEquipmentManagerTabHtml(tk) {
  const team = state.teams[tk];
  if (!team) return '';
  ensureTeamPloyFields(team);
  if (!Array.isArray(team.equip)) team.equip = defaultTeamEquip();
  const selCnt = team.selectedEquipIds.length, lim = team.equipLimit || 4;

  const listHtml = team.equip.length ? team.equip.map(eq => {
    const scope = getTeamEquipUsageScope(eq.id, eq);
    const isPassive = scope === 'passive';
    const scopeBadge = scope === 'per_tp'
      ? `<span class="badge badge-cyan mono">TP당 ${eq.count}/${eq.max}</span>`
      : (scope === 'per_battle_and_tp1'
        ? `<span class="badge ${canUseTeamEquip(team,eq.id)?'badge-emerald':'badge-soft-red'} mono">TP1·전투 ${eq.count}/${eq.max}</span>`
        : ((scope === 'per_battle' || scope === 'per_battle_on_success')
          ? `<span class="badge ${eq.count > 0 ? 'badge-emerald' : 'badge-soft-red'} mono">전투당 ${eq.count}/${eq.max}</span>`
          : `<span class="badge badge-cyan">상시</span>`));

    let actionBtns = '';
    if (eq.id === 'nc_e1') actionBtns = `<button class="btn btn-xs btn-red" ${!canUseTeamEquip(team,'nc_e1')?'disabled':''} onclick="assignGrislyTrophyToken('${tk}')">토큰 획득</button>`;
    else if (eq.id === 'dk_e1') actionBtns = `<button class="btn btn-xs btn-orange" ${!canUseTeamEquip(team,'dk_e1')?'disabled':''} onclick="triggerKriegChronometer('${tk}')">무료 질주</button>`;
    else if (eq.id === 'dk_e2') actionBtns = `<button class="btn btn-xs btn-emerald" onclick="triggerCommBeadsRemoteOrder('${tk}')">원격 명령</button>`;
    else if (eq.id === 'dk_e4') actionBtns = `<button class="btn btn-xs btn-orange" ${!canUseTeamEquip(team,'dk_e4')?'disabled':''} onclick="triggerKriegGasBombardment('${tk}')">가스 마커</button>`;
    else if (eq.id === 'aq_e3') actionBtns = `<button class="btn btn-xs btn-cyan" ${!canUseTeamEquip(team,'aq_e3')?'disabled':''} onclick="triggerAquilonDropAugury('${tk}')">마커 재이동</button>`;
    else if (eq.id === 'aq_e4') actionBtns = `<span class="badge badge-cyan">전략 단계 주도권 연동</span>`;
    else if (eq.id === 'aod_e3') actionBtns = `<span class="badge badge-emerald">복수의 분노 0 CP 자동</span>`;
    else if (eq.id === 'dw_e2') actionBtns = `<button class="btn btn-xs btn-orange" ${!canUseTeamEquip(team,'dw_e2')?'disabled':''} onclick="triggerAmmoReserve('${tk}')">SIA 2회 확장</button>`;
    else if (eq.id === 'dw_e3') actionBtns = `<button class="btn btn-xs btn-emerald" onclick="openBioscryerCuffsModal('${tk}')">커프 사용</button>`;
    else if (eq.id === 'dw_e4') actionBtns = `<button class="btn btn-xs btn-cyan" ${!canUseTeamEquip(team,'dw_e4')?'disabled':''} onclick="triggerServoThrall('${tk}',false)">AP-1</button><button class="btn btn-xs btn-orange" ${!canUseTeamEquip(team,'dw_e4')?'disabled':''} onclick="triggerServoThrall('${tk}',true)">교전 중</button>`;
    else if (eq.id === 'mw_e1') actionBtns = `<button class="btn btn-xs btn-red" onclick="triggerMurderwingBoostDmg('${tk}','mw_e1')">통과 D3+1</button>`;
    else if (eq.id === 'mw_e2') actionBtns = `<button class="btn btn-xs btn-orange" onclick="triggerMurderwingBoostDmg('${tk}','mw_e2')">착지 1피해</button>`;
    else if (eq.id === 'mw_e3' || eq.id === 'nc_e3' || eq.id === 'ex_e2') actionBtns = `<span class="badge badge-orange">적 후퇴 시 자동 판정</span>`;
    else if (eq.id === 'mw_e4') actionBtns = `<button class="btn btn-xs btn-orange" ${!canUseTeamEquip(team,'mw_e4')?'disabled':''} onclick="triggerMurderwingVoxCasters('${tk}')">2" 3+ 혼미</button>`;
    else if (eq.id === 'ci_e1') actionBtns = `<span class="badge ${canUseTeamEquip(team,'ci_e1')?'badge-emerald':'badge-soft-red'}">TP당 1회 · 전투 ${eq.count}/2 (6+ 자동)</span>`;
    else if (eq.id === 'ci_e2') actionBtns = `<button class="btn btn-xs btn-orange" ${!canUseTeamEquip(team,'ci_e2')?'disabled':''} onclick="openAutoFlagellatorModal('${tk}')">자해·고무</button>`;
    else if (eq.id === 'ci_e3') actionBtns = `<button class="btn btn-xs btn-red" ${!canUseTeamEquip(team,'ci_e3')?'disabled':''} onclick="usePsykOutGrenade('${tk}')">투척</button>`;
    else if (eq.id === 'ci_e4') actionBtns = `<span class="badge badge-cyan">순교 팝업 자동 연동</span>`;
    else if (eq.id === 'sp_e3') actionBtns = `<button class="btn btn-xs btn-cyan" ${!canUseTeamEquip(team,'sp_e3')?'disabled':''} onclick="useStarshellFlare('${tk}')">무료 섬광탄</button>`;
    else if (eq.id === 'leg_e2') actionBtns = `<button class="btn btn-xs btn-cyan" ${!canUseTeamEquip(team,'leg_e2')?'disabled':''} onclick="openWardedArmourModal('${tk}')">SV 2+ 지정</button>`;
    else if (eq.id === 'leg_e4') actionBtns = `<button class="btn btn-xs btn-orange" ${!canUseTeamEquip(team,'leg_e4')?'disabled':''} onclick="openChaosTalismanModal('${tk}')">낙인 지정</button>`;
    else if (['dk_e3','aq_e1','ks_e4','leg_e3','sp_e1','pm_e3'].includes(eq.id)) actionBtns = `<span class="badge badge-emerald">전투 해결기 무기 자동 추가</span>`;
    else if (['aq_e2','pm_e1','pm_e2','pm_e4','ex_e4','nc_e2','ex_e1','ks_e1','ks_e3'].includes(eq.id)) actionBtns = `<span class="badge badge-emerald">자동 적용 중</span><button class="btn btn-xs" onclick="logManualEquipConfirm('${tk}','${eq.id}')">✓ 확인</button>`;
    else if (['aod_e1','aod_e2','aod_e4','dw_e1','sp_e2','ks_e2','leg_e1','ex_e3'].includes(eq.id)) actionBtns = `<span class="badge badge-cyan">교전 창 버튼 연동</span>`;
    else if (eq.id === 'u_ammo') actionBtns = `<button class="btn btn-xs btn-emerald" ${!canUseTeamEquip(team,'u_ammo')?'disabled':''} onclick="triggerAmmoCacheResupply('${tk}')">탄약 보급 (0AP)</button><button class="btn btn-xs btn-ghost-cyan" onclick="useDeployableEquip('${tk}','u_ammo')">마커 등록</button>`;
    else if (eq.id === 'u_mines') actionBtns = `<button class="btn btn-xs btn-red" ${!canUseTeamEquip(team,'u_mines')?'disabled':''} onclick="openUniversalMineDetonateModal('${tk}')">기폭 (D3+3)</button><button class="btn btn-xs btn-ghost-orange" ${eq.count<=0?'disabled':''} onclick="useDeployableEquip('${tk}','u_mines')">마커 배치</button>`;
    else if (eq.id === 'u_breaching_charge') actionBtns = `<button class="btn btn-xs btn-orange" ${!canUseTeamEquip(team,'u_breaching_charge')?'disabled':''} onclick="triggerBreachingCharge('${tk}')">돌파 AP-1</button>`;
    else if (eq.id === 'u_portable_barricade') actionBtns = `<span class="badge badge-emerald">교전 SV+1 연동</span><button class="btn btn-xs btn-ghost-cyan" onclick="logManualEquipConfirm('${tk}','${eq.id}')">✓ 확인</button>`;
    else if (eq.id === 'u_comms') actionBtns = `<span class="badge badge-cyan">통제 시 SUPPORT +3"</span><button class="btn btn-xs btn-ghost-cyan" onclick="logManualEquipConfirm('${tk}','${eq.id}')">✓ 확인</button>`;
    else if (eq.isFaction && (eq.handler === 'grant_weapon' || eq.handler === 'weapon')) actionBtns = `<span class="badge badge-emerald">전투 해결기 무기 자동 추가</span>${!isPassive ? `<button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="adjustEquipCount('${tk}','${eq.id}',-1)">-1</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>` : ''}`;
    else if (eq.isFaction && eq.handler === 'retreat') actionBtns = `<span class="badge badge-orange">적 후퇴 시 자동 판정</span>`;
    else if (eq.isFaction && eq.handler === 'combat' && isPassive) actionBtns = `<span class="badge badge-emerald">교전 자동 적용 중</span><button class="btn btn-xs" onclick="logManualEquipConfirm('${tk}','${eq.id}')">✓ 확인</button>`;
    else if (eq.isFaction && eq.handler === 'combat' && !isPassive) actionBtns = `<span class="badge badge-cyan">교전 창 버튼 연동</span><button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="adjustEquipCount('${tk}','${eq.id}',-1)">-1</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>`;
    else if (eq.isFaction && ['ploy_discount','tp_reset','gambit'].includes(eq.handler)) actionBtns = `<span class="badge badge-cyan">전략·규칙 연동</span>${!isPassive ? `<button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="adjustEquipCount('${tk}','${eq.id}',-1)">-1</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>` : `<button class="btn btn-xs" onclick="logManualEquipConfirm('${tk}','${eq.id}')">✓ 확인</button>`}`;
    else if (eq.manualConfirm || isPassive) actionBtns = `<button class="btn btn-xs btn-ghost-cyan" onclick="logManualEquipConfirm('${tk}','${eq.id}')">✓ 수동 확인 기록</button>`;
    else if (eq.isExplosive) actionBtns = `<button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="useSpecialGrenade('${tk}','${eq.id}','frag')">프래그</button><button class="btn btn-xs btn-red" ${eq.count<=0?'disabled':''} onclick="useSpecialGrenade('${tk}','${eq.id}','krak')">크랙</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>`;
    else if (eq.isUtility) actionBtns = `<button class="btn btn-xs btn-cyan" ${eq.count<=0?'disabled':''} onclick="useSpecialGrenade('${tk}','${eq.id}','smoke')">연막</button><button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="useSpecialGrenade('${tk}','${eq.id}','stun')">섬광</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>`;
    else if (eq.isMarker) actionBtns = `<button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="useDeployableEquip('${tk}','${eq.id}')">배치 -1</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>`;
    else actionBtns = `<button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="adjustEquipCount('${tk}','${eq.id}',-1)">사용 -1</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>`;

    const metaLine = (eq.source && eq.verifiedAt)
      ? `<div class="mono" style="font-size:9px;color:var(--dim);margin-top:2px;">검수: ${esc(eq.source)} (${esc(eq.verifiedAt)})</div>`
      : '';

    return `
      <div class="action-card ${!isPassive && !canUseTeamEquip(team, eq.id) && eq.isFaction ? 'blocked' : (!isPassive && !eq.isFaction && eq.count===0 ? 'blocked' : '')}" style="padding:10px;">
        <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
          <div class="flex-1" style="min-width:150px;">
            <div style="font-weight:800;font-size:13px;color:#fff;">${esc(eq.name)} ${scopeBadge} ${eq.isFaction ? '<span class="badge badge-orange">전용</span>' : ''}</div>
            <div style="font-size:10.5px;color:var(--muted);margin-top:2px;">${esc(eq.desc || '')}</div>
            ${metaLine}
          </div>
          <div class="flex items-center gap-1 shrink-0" style="flex-wrap:wrap;">${actionBtns}${eq.custom ? `<button class="btn btn-xs btn-ghost-red" onclick="deleteCustomEquipment('${tk}','${eq.id}')">✕</button>` : ''}</div>
        </div>
      </div>`;
  }).join('') : `<div class="card text-center" style="font-size:12px;color:var(--dim);padding:16px;">선택된 장비가 없습니다. 아래 [장비 4종 선택]에서 고르세요.</div>`;

  const logHtml = (team.equipUsageLog && team.equipUsageLog.length) ? `
    <div class="card space-y-1" style="padding:9px 10px;">
      <div class="mono" style="font-size:10px;color:var(--emerald);font-weight:800;">장비 사용 · 수동 확인 기록 (${team.equipUsageLog.length})</div>
      ${team.equipUsageLog.slice(0, 6).map(l => `<div style="font-size:10.5px;color:#cbd5e1;">• [TP${l.tp}] <b>${esc(l.name)}</b>: ${esc(l.note)}</div>`).join('')}
    </div>` : '';

  return `
    <div class="seg-control">
      <button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="tokenHubState.equipTeam='my';renderTokenHub();">내 킬팀 장비</button>
      <button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="tokenHubState.equipTeam='enemy';renderTokenHub();">상대 팀 장비</button>
    </div>
    <div class="card space-y-2" style="padding:10px;border-color:rgba(245,158,11,0.5);">
      <div class="flex items-center justify-between gap-2">
        <div>
          <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">전투 장비 편성 (4종 선택 · 미선택 시 발동 차단)</div>
          <div style="font-size:12px;font-weight:900;color:#fff;">공용 + ${esc(team.label)} 전용 장비 (${selCnt}/${lim}종)</div>
        </div>
        <button class="btn btn-xs ${equipPickerOpenInHub ? 'btn-orange' : 'btn-ghost-orange'}" onclick="equipPickerOpenInHub=!equipPickerOpenInHub;renderTokenHub();">${equipPickerOpenInHub ? '선택창 접기' : '장비 4종 선택'}</button>
      </div>
      ${equipPickerOpenInHub ? `<div style="border-top:1px solid var(--border);padding-top:8px;">${buildEquipPickerHtml(tk)}</div>` : ''}
    </div>
    <div class="space-y-2">${listHtml}</div>
    ${logHtml}
    <div class="card space-y-2" style="padding:10px;">
      <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">+ 커스텀 팀 장비 / 소모품 추가</div>
      <div class="flex gap-2">
        <input type="text" id="th-new-eq-name" placeholder="예: 추가 바리케이드, 특수 아이템" style="min-height:36px;font-size:12px;">
        <input type="number" id="th-new-eq-cnt" value="1" min="1" max="9" style="width:62px;min-height:36px;font-size:12px;">
        <button class="btn btn-xs btn-cyan shrink-0" onclick="addCustomEquipment()">추가</button>
      </div>
    </div>
    <div class="card space-y-2" style="padding:10px;border-color:rgba(6,182,212,0.45);">
      <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">테이블탑 모델 식별 색상·번호 일괄 배정</div>
      <div class="grid-2">
        <button class="btn btn-xs btn-cyan" onclick="autoAssignModelMarkers('${tk}')">색상·번호 자동 배정</button>
        <button class="btn btn-xs" onclick="clearModelMarkers('${tk}')">초기화</button>
      </div>
    </div>`;
}

// ============================================================================
// 전략/총력전 플로이 발동 모달
// ============================================================================
let ployModalCtx = { teamKey: 'my', tab: 'firefight' };
let strategyPloyTabTeam = 'my';

function useStrategyPloy(teamKey, ployId) {
  const team = state.teams[teamKey];
  if (!team) return;
  ensureTeamPloyFields(team);
  const fPack = getFactionPloyPack(team.factionId);
  const ploy = (fPack.strategy || []).find(p => p.id === ployId);
  if (!ploy) return;

  if (team.activeStratPloys.includes(ployId)) {
    team.activeStratPloys = team.activeStratPloys.filter(x => x !== ployId);
    const wasFree = Array.isArray(team.freeStratPloyIds) && team.freeStratPloyIds.includes(ployId);
    if (wasFree) {
      team.freeStratPloyIds = team.freeStratPloyIds.filter(x => x !== ployId);
      team.freeStratPloy = (team.freeStratPloy || 0) + 1;
    } else {
      team.cp += (ploy.cp || 1);
    }
    saveState(); renderTracker();
    if (!document.getElementById('modal-strategy').classList.contains('hidden')) renderStrategyPhaseModal();
    if (!document.getElementById('modal-ploys').classList.contains('hidden')) renderPloyModal();
    if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat();
    toast(wasFree
      ? `전략 플로이 [${ploy.name}] 취소 (0 CP 무료 발동권 복구)`
      : `전략 플로이 [${ploy.name}] 취소 (+${ploy.cp || 1} CP 환불)`);
    return;
  }

  const useFree = (team.freeStratPloy || 0) > 0;
  const cost = useFree ? 0 : (ploy.cp || 1);
  if (!useFree && team.cp < cost) { toastWarn(`CP가 부족합니다! (필요 ${cost} CP / 보유 ${team.cp} CP)`); return; }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} 전략 플로이 [${ploy.name}]`);
  if (useFree) team.freeStratPloy -= 1;
  else team.cp -= cost;
  if (ployId === 'dk_s4' && team.chronometerTp === state.tp) {
    toastWarn('공식 규칙: 이번 TP에 이미 크로노미터(dk_e1)를 사용했으므로 재집결(Regroup)과 병행할 수 없습니다.');
    if (!useFree) team.cp += cost;
    else team.freeStratPloy += 1;
    return;
  }
  if (ployId === 'ks_s4' && state.tp === 1) {
    toastWarn('공식 규칙: [신속 재배치(Relocate)]는 전환점 1(TP 1)에 사용할 수 없습니다.');
    if (!useFree) team.cp += cost;
    else team.freeStratPloy += 1;
    return;
  }
  team.activeStratPloys.push(ployId);
  if (useFree && !team.freeStratPloyIds.includes(ployId)) team.freeStratPloyIds.push(ployId);
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 전략 플로이: ${ploy.name} (${`-${cost} CP`})`);
  saveState(); renderTracker();
  if (!document.getElementById('modal-strategy').classList.contains('hidden')) renderStrategyPhaseModal();
  if (!document.getElementById('modal-ploys').classList.contains('hidden')) renderPloyModal();
  if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat();
  if (ployId === 'aod_s1' && typeof openFactionLockModal === 'function') {
    closePloyModal();
    openFactionLockModal(teamKey, null, { isAdaptive: true });
  } else if (ployId === 'aod_s3') {
    closePloyModal();
    openAodDoctrinePicker(teamKey, false);
  } else if (ployId === 'nc_s2') {
    closePloyModal();
    openNcReturnDarknessPicker(teamKey);
  } else if (ployId === 'aq_s3') {
    closePloyModal();
    openAqDetectedPicker(teamKey);
  } else if (ployId === 'pm_s4') {
    closePloyModal();
    openPloyAplMinusPicker(teamKey, '너글링 (Nurglings · pm_s4)', '아군 3" 내 적 또는 독성 보유+7" 내 적 1명을 선택해 다음 운용까지 APL -1 적용');
  } else if (ployId === 'dw_s3') {
    closePloyModal();
    openDwMissionTacticsPicker(teamKey);
  } else if (ployId === 'ci_s1') {
    closePloyModal();
    openCiSuspicionPicker(teamKey);
  } else if (ployId === 'sp_s3') {
    closePloyModal();
    openSpDisappearPicker(teamKey);
  }
  toast(`전략 플로이 [${ploy.name}] 발동 (${`-${cost} CP`})`);
}

function useFirefightPloy(teamKey, ployId) {
  const team = state.teams[teamKey];
  if (!team) return;
  ensureTeamPloyFields(team);
  const fPack = getFactionPloyPack(team.factionId);
  const allFf = [...UNIVERSAL_FIREFIGHT_PLOYS, ...(fPack.firefight || [])];
  const ploy = allFf.find(p => p.id === ployId);
  if (!ploy) return;

  if (!ploy.repeatable && team.usedFirefightPloys.includes(ployId)) {
    toastWarn(`[${ploy.name}]은(는) 이번 TP에 이미 사용했습니다!`);
    return;
  }
  if (ployId === 'mw_f4' && state.tp === 1) {
    toastWarn('공식 규칙: [어둠의 날개(Wings of Darkness)]는 전환점 1(TP 1)에 사용할 수 없습니다.');
    return;
  }
  if (ployId === 'aod_f1' && !(Array.isArray(team.activeStratPloys) && team.activeStratPloys.includes('aod_s3'))) {
    toastWarn('공식 규칙: 이번 TP에 [전투 교리(Combat Doctrine)]를 먼저 발동해야 [교리 전환]을 사용할 수 있습니다.');
    return;
  }
  const isAodRelicFree = (ployId === 'aod_f4' && hasSelectedTeamEquip(team, 'aod_e3') && (team.operatives || []).some(o => o.currentWounds > 0 && o.order === 'engage'));
  const voxScreamPrev = (ployId === 'nc_f4') ? (team.voxScreamUses || 0) : 0;
  const cost = isAodRelicFree ? 0 : ((ploy.cp || 1) + voxScreamPrev);
  if (team.cp < cost) { toastWarn(`CP가 부족합니다! (필요 ${cost} CP / 보유 ${team.cp} CP)`); return; }
  let committed = false;
  const commitPloy = () => {
    if (committed) return true;
    if (!ploy.repeatable && team.usedFirefightPloys.includes(ployId)) {
      toastWarn(`[${ploy.name}]은(는) 이번 TP에 이미 사용했습니다!`);
      return false;
    }
    if (team.cp < cost) {
      toastWarn(`CP가 부족합니다! (필요 ${cost} CP / 보유 ${team.cp} CP)`);
      return false;
    }
    committed = true;
    pushUndo(`${teamKey==='my'?'내 팀':'상대'} 총력전 플로이 [${ploy.name}]`);
    team.cp -= cost;
    if (isAodRelicFree) recordTeamEquipUse(teamKey, 'aod_e3', '교전 아군 [복수의 분노] 0 CP 발동');
    if (!ploy.repeatable) team.usedFirefightPloys.push(ployId);
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 총력전 플로이: ${ploy.name} (-${cost} CP)`);
    if (typeof applyFirefightPloyToActiveCombat === 'function') {
      applyFirefightPloyToActiveCombat(teamKey, ployId, ploy);
    }
    if (!document.getElementById('modal-ploys').classList.contains('hidden')) renderPloyModal();
    return true;
  };

  // 타겟/옵션 선택창이 뜨는 총력전 플로이는 선택 확정 시점에만 CP 차감 & 사용 기록 (취소 시 손실 없음)
  if (ployId === 'aod_f1') {
    closePloyModal();
    openAodDoctrinePicker(teamKey, true, commitPloy);
    return;
  } else if (ployId === 'nc_f4') {
    closePloyModal();
    openNcVoxScreamModal(teamKey, cost, commitPloy);
    return;
  } else if (ployId === 'dk_f3') {
    closePloyModal();
    openDkInLifeShamePicker(teamKey, commitPloy);
    return;
  } else if (ployId === 'aq_f4') {
    closePloyModal();
    openAqProgenaPicker(teamKey, commitPloy);
    return;
  } else if (ployId === 'leg_f3') {
    closePloyModal();
    openPloyAplMinusPicker(teamKey, '역겨운 매혹 (Sickening Captivation · leg_f3)', '슬라네쉬 아군 4" 시야 내 적 1명을 선택해 다음 운용 끝까지 APL -1 적용', commitPloy);
    return;
  } else if (ployId === 'leg_f4') {
    closePloyModal();
    openLegMutabilityPicker(teamKey, commitPloy);
    return;
  } else if (ployId === 'pm_f1') {
    closePloyModal();
    openPmVirulentPoisonModal(teamKey, commitPloy);
    return;
  } else if (ployId === 'pm_f3') {
    closePloyModal();
    openPoisonousDemisePicker(teamKey, commitPloy);
    return;
  } else if (ployId === 'dw_f4') {
    closePloyModal();
    openDwAuspicatorPicker(teamKey, commitPloy);
    return;
  } else if (ployId === 'ci_f2') {
    closePloyModal();
    openCiUnshakeablePicker(teamKey, commitPloy);
    return;
  } else if (ployId === 'ci_f3') {
    closePloyModal();
    openCiFaithFuryPicker(teamKey, commitPloy);
    return;
  } else if (ployId === 'sp_f4') {
    closePloyModal();
    openSpSilentKillersPicker(teamKey, commitPloy);
    return;
  }

  if (!commitPloy()) return;
  saveState(); renderTracker();
  toast(`총력전 플로이 [${ploy.name}] 발동 (-${cost} CP · 잔여 ${team.cp} CP)`);
}

// 실전 인터랙티브 플로이 효과 실행기 (nc_f2, pm_f3, pm_f4, ex_s1, ex_f4, ks_f1)
function openReturnToDarknessPicker(teamKey) {
  const team = state.teams[teamKey];
  const targets = (team && team.operatives || []).filter(o => o.currentWounds > 0 && o.order === 'engage');
  if (!targets.length) { toast('현재 교전 명령 상태인 생존 아군이 없습니다.'); return; }
  openChoiceModal('어둠으로의 귀환 (nc_f2)', '교전 명령을 즉시 은폐(Conceal)로 전환할 아군 요원을 선택하세요.', [
    ...targets.map(o => ({
      label: `${o.name} (교전 → 은폐)`, cls: 'btn-cyan',
      onClick: () => {
        o.order = 'conceal';
        addBattleLog(`[${o.name}] 어둠으로의 귀환: 교전 → 은폐 전환`);
        saveState(); renderTracker();
        toast(`${o.name} 은폐 명령으로 전환됨!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openGrandfathersGiftPicker(teamKey) {
  const team = state.teams[teamKey];
  const targets = (team && team.operatives || []).filter(o => o.currentWounds > 0);
  if (!targets.length) return;
  openChoiceModal('할아버지의 은총 (pm_f4)', '체력을 즉시 D3+1 회복할 아군 플레이그 마린을 선택하세요.', [
    ...targets.map(o => ({
      label: `${o.name} (${o.currentWounds}/${o.maxWounds}W)`, cls: 'btn-emerald',
      onClick: () => {
        const heal = rollD3() + 1;
        const prev = o.currentWounds;
        o.currentWounds = Math.min(o.maxWounds, o.currentWounds + heal);
        addBattleLog(`[${o.name}] 할아버지의 은총 D3+1=${heal} 회복 (${prev}→${o.currentWounds}W)`);
        saveState(); renderTracker();
        toast(`${o.name} +${heal}W 회복 (${o.currentWounds}/${o.maxWounds}W)`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openPoisonousDemisePicker(teamKey, onCommit = null) {
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const enemies = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  if (!enemies.length) { toastWarn('대상으로 선택할 생존 적 모델이 없습니다.'); return; }
  openChoiceModal('부패 파열 (Poisonous Demise · pm_f3)', '쓰러진 아군 3" 시야 내 적을 선택하세요. 독성 미보유 시 독성 부여, 이미 독성 보유 시 1 피해를 입힙니다.', [
    ...enemies.map(o => {
      const hasP = !!(o.statusTags && o.statusTags.poisoned);
      return {
        label: `${o.name} (${hasP ? '이미 독성 → 1 피해' : '독성 토큰 부여'})`, cls: hasP ? 'btn-red' : 'btn-orange',
        onClick: () => {
          if (typeof onCommit === 'function' && !onCommit()) return;
          ensureOpStatusFields(o);
          if (o.statusTags.poisoned) {
            addBattleLog(`[부패 파열] ${o.name}(독성 보유)에게 1 피해 적용`);
            applyDamageWithTriggers(oppKey, o.id, 1, 0, null);
          } else {
            o.statusTags.poisoned = true;
            addBattleLog(`[부패 파열] ${o.name}에게 독성 토큰 부여`);
            saveState(); renderTracker();
            toast(`${o.name}에게 독성 토큰 부여 완료!`);
          }
        }
      };
    }),
    { label: '닫기', cls: '', onClick: () => {} }
  ]);
}

function openPloyMarkEnemyPicker(teamKey, title) {
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const enemies = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  if (!enemies.length) { toastWarn('지상에 배치된 대상 적 모델이 없습니다.'); return; }
  openChoiceModal(title, '정의의 표식(맹공)을 부여할 적 요원을 선택하세요.', [
    ...enemies.map(o => ({
      label: `${o.name}${o.statusTags && o.statusTags.marked ? ' (이미 표식)' : ''}`, cls: 'btn-cyan',
      onClick: () => {
        ensureOpStatusFields(o);
        o.statusTags.marked = true;
        addBattleLog(`[${o.name}]에게 정의의 표식 부여됨`);
        saveState(); renderTracker();
        toast(`${o.name}에게 정의의 표식 적용 완료!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function useKasrkinSeizeInit(teamKey, mode) {
  const team = state.teams[teamKey];
  if (!team || typeof strategyCtx === 'undefined' || !strategyCtx || strategyCtx.initMy === null) return;
  ensureTeamPloyFields(team);
  if (team.usedFirefightPloys.includes('ks_f1')) { toastWarn('이번 TP에 이미 [주도권 장악]을 사용했습니다.'); return; }
  if (team.cp < 1) { toastWarn('CP가 부족합니다 (1 CP 필요).'); return; }
  pushUndo('카스킨 주도권 장악 (-1 CP)');
  team.cp -= 1;
  team.usedFirefightPloys.push('ks_f1');
  if (mode === 'plus1') {
    if (teamKey === 'my') strategyCtx.initMy = Math.min(6, strategyCtx.initMy + 1);
    else strategyCtx.initEn = Math.min(6, strategyCtx.initEn + 1);
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 주도권 장악(-1 CP): 주도권 눈 +1 보정`);
  } else {
    const r = rollD6();
    if (teamKey === 'my') strategyCtx.initMy = r;
    else strategyCtx.initEn = r;
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 주도권 장악(-1 CP): 주도권 재굴림 → ${r}`);
  }
  strategyCtx.winner = strategyCtx.initMy > strategyCtx.initEn ? 'my'
    : (strategyCtx.initEn > strategyCtx.initMy ? 'enemy'
    : ((state.tp >= 2 && state.prevSecondPlayer) ? state.prevSecondPlayer : 'tie'));
  saveState(); renderTracker(); renderStrategyPhaseModal();
  toast('카스킨 [주도권 장악 (-1 CP)] 적용 완료!');
}

function openPloyModal(teamKey = state.activeTeam, tab = 'firefight') {
  ployModalCtx = { teamKey: teamKey || 'my', tab };
  document.getElementById('modal-ploys').classList.remove('hidden');
  renderPloyModal();
}
function closePloyModal() { document.getElementById('modal-ploys').classList.add('hidden'); }
function openControlPloyModal() {
  const tk = (typeof opControlCtx !== 'undefined' && opControlCtx && opControlCtx.teamKey) ? opControlCtx.teamKey : state.activeTeam;
  openPloyModal(tk, 'firefight');
}
function openCombatPloyModal() {
  const tk = (typeof combat !== 'undefined' && combat && combat.atkTeam) ? combat.atkTeam : state.activeTeam;
  openPloyModal(tk, 'firefight');
}

function renderPloyModal() {
  const tk = ployModalCtx.teamKey || 'my', tab = ployModalCtx.tab || 'firefight';
  const team = state.teams[tk];
  if (!team) return;
  ensureTeamPloyFields(team);
  const fPack = getFactionPloyPack(team.factionId);
  document.getElementById('pl-sub').textContent = `${tk === 'my' ? '내 킬팀' : '상대 팀'} // CP ${team.cp} · 전환점 ${state.tp}`;
  document.getElementById('pl-title').textContent = `${team.label} 플로이`;
  const stratList = fPack.strategy || [];
  const ffList = [...UNIVERSAL_FIREFIGHT_PLOYS, ...(fPack.firefight || [])];

  let listHtml = '';
  if (tab === 'strategy') {
    listHtml = `
      <div class="rule-alert-cyan" style="font-size:11px;line-height:1.45;">
        <b>전략 플로이:</b> 전략 단계에 선언하며 <b>이번 TP 끝까지</b> 지속됩니다.
        
      </div>
      ${stratList.length ? stratList.map(p => {
        const active = team.activeStratPloys.includes(p.id);
        return `<div class="ploy-card ${active ? 'active-strat' : ''}"><div class="flex items-center justify-between gap-2"><div style="min-width:0;"><div style="font-weight:900;font-size:13px;color:#fff;">${active ? '' : ''}${esc(p.name)}</div></div><button class="btn btn-xs ${active ? 'btn-emerald' : 'btn-orange'} shrink-0" onclick="useStrategyPloy('${tk}','${p.id}')">${active ? '✓ 활성 중 (취소)' : (`발동 (-${p.cp} CP)`)}</button></div><div style="font-size:11.5px;color:#cbd5e1;margin-top:5px;line-height:1.45;">${esc(p.desc)}</div><div class="mono" style="font-size:9px;color:var(--dim);margin-top:3px;">${esc(getPloyAuditLabel(team.factionId, p.id))}</div></div>`;
      }).join('') : `<div class="card text-center" style="font-size:12px;color:var(--dim);padding:16px;">등록된 팩션 전략 플로이가 없습니다.</div>`}`;
  } else {
    listHtml = `
      <div class="rule-alert" style="font-size:11px;line-height:1.45;"><b>총력전 플로이:</b> 총력전 단계 중 조건이 충족된 순간 즉발 사용합니다. (팩션 TP당 1회 · 지휘 재굴림 반복 가능)</div>
      ${ffList.map(p => {
        const used = !p.repeatable && team.usedFirefightPloys.includes(p.id);
        return `<div class="ploy-card ${used ? 'used-ff' : ''}"><div class="flex items-center justify-between gap-2"><div style="min-width:0;"><div class="flex items-center gap-1" style="flex-wrap:wrap;"><span style="font-weight:900;font-size:13px;color:#fff;">${p.repeatable ? '↻ ' : ''}${esc(p.name)}</span>${p.repeatable ? '<span class="badge badge-cyan">공용 · 반복 가능</span>' : ''}</div><div class="mono" style="font-size:9.5px;color:var(--orange);margin-top:1px;">타이밍: ${esc(p.timing)}</div></div><button class="btn btn-xs ${used ? '' : 'btn-orange'} shrink-0" ${used ? 'disabled' : ''} onclick="useFirefightPloy('${tk}','${p.id}')">${used ? '이번 TP 사용됨' : `사용 (-${p.cp} CP)`}</button></div><div style="font-size:11.5px;color:#cbd5e1;margin-top:5px;line-height:1.45;">${esc(p.desc)}</div><div class="mono" style="font-size:9px;color:var(--dim);margin-top:3px;">${esc(getPloyAuditLabel(team.factionId, p.id))}</div></div>`;
      }).join('')}`;
  }

  document.getElementById('pl-body').innerHTML = `
    <div class="seg-control">
      <button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="ployModalCtx.teamKey='my';renderPloyModal();">내 킬팀 (CP ${state.teams.my.cp})</button>
      <button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="ployModalCtx.teamKey='enemy';renderPloyModal();">상대 팀 (CP ${state.teams.enemy.cp})</button>
    </div>
    <div class="pack-seg">
      <button type="button" class="${tab==='firefight'?'active-2025':''}" onclick="ployModalCtx.tab='firefight';renderPloyModal();">총력전 플로이 (${ffList.length})</button>
      <button type="button" class="${tab==='strategy'?'active-2024':''}" onclick="ployModalCtx.tab='strategy';renderPloyModal();">전략 플로이 (${team.activeStratPloys.length} 활성)</button>
    </div>
    <div class="space-y-2">${listHtml}</div>`;
}

function buildActivePloysStripHtml(teamKey) {
  const team = state && state.teams && state.teams[teamKey];
  if (!team || !team.factionId) return '';
  ensureTeamPloyFields(team);
  const fPack = getFactionPloyPack(team.factionId);
  const activeObjs = (team.activeStratPloys || []).map(id => (fPack.strategy || []).find(p => p.id === id)).filter(Boolean);
  const chips = activeObjs.map(p => `<button type="button" class="rule-pill rule-pill-orange" onclick="openPloyModal('${teamKey}','strategy')">${esc(p.name)}</button>`).join('');
  return `<div class="ploy-strip mt-1"><div class="flex items-center gap-1 flex-1" style="flex-wrap:wrap;min-width:0;">${chips || `<span style="font-size:10.5px;color:var(--dim);">활성 전략 플로이 없음 (TP ${state.tp})</span>`}</div><button type="button" class="btn btn-xs btn-ghost-orange shrink-0" style="min-height:26px;padding:2px 8px;" onclick="openPloyModal('${teamKey}','firefight')">플로이</button></div>`;
}

function buildStrategyPhasePloysHtml() {
  const isDevlan = (state && state.appMode === 'devlan');
  const tk = isDevlan ? 'my' : (strategyPloyTabTeam || 'my');
  const team = state.teams[tk];
  ensureTeamPloyFields(team);
  const fPack = getFactionPloyPack(team.factionId);
  const list = fPack.strategy || [];
  return `
    <div class="space-y-2">
      ${!isDevlan ? `<div class="seg-control">
        <button type="button" class="seg-btn ${tk==='my'?'active-cyan':''}" style="min-height:32px;font-size:11px;" onclick="strategyPloyTabTeam='my';renderStrategyPhaseModal();">내 팀 (CP ${state.teams.my.cp})</button>
        <button type="button" class="seg-btn ${tk==='enemy'?'active-orange':''}" style="min-height:32px;font-size:11px;" onclick="strategyPloyTabTeam='enemy';renderStrategyPhaseModal();">상대 (CP ${state.teams.enemy.cp})</button>
      </div>` : ''}
      ${list.length ? `<div class="space-y-1">${list.map(p => {
        const active = team.activeStratPloys.includes(p.id);
        return `<div class="ploy-mini-row ${active ? 'active-strat' : ''}"><div class="flex-1" style="min-width:0;"><div style="font-weight:800;font-size:11.5px;color:#fff;">${active ? '' : ''}${esc(p.name)}</div><div style="font-size:10px;color:#cbd5e1;line-height:1.35;">${esc(p.desc)}</div></div><button type="button" class="btn btn-xs ${active ? 'btn-emerald' : 'btn-ghost-orange'} shrink-0" style="min-height:28px;" onclick="useStrategyPloy('${tk}','${p.id}')">${active ? '✓ 활성' : ('-1 CP')}</button></div>`;
      }).join('')}</div>` : `<button type="button" class="btn btn-sm btn-ghost-cyan w-full" onclick="spendStrategyPloyCp('${tk}')">공용 전략 플로이 (-1 CP · 현 ${team.cp})</button>`}
    </div>`;
}

// ============================================================================
// 전투 준비 순차 위저드 (공통 핵심 임무 + 1번 팀 장비 → 1번 팀 인가작전 → 2번 팀 장비 → 2번 팀 인가작전)
// ============================================================================
let preGameCtx = { step: 1, teamKey: 'my' };

function getPreGameTeamDisplayName(team, fallbackLabel) {
  if (!team) return fallbackLabel;
  const f = team.factionId && typeof FACTIONS !== 'undefined' ? FACTIONS[team.factionId] : null;
  if (f && f.name && team.label && team.label !== f.name) {
    return `${fallbackLabel} · ${f.name} (${team.label})`;
  }
  if (f && f.name) return `${fallbackLabel} · ${f.name}`;
  return `${fallbackLabel} · ${team.label || fallbackLabel}`;
}

function getSelectedEquipNamesSummary(team) {
  if (!team || !Array.isArray(team.selectedEquipIds) || !team.selectedEquipIds.length) return '미선택';
  const all = [
    ...(typeof UNIVERSAL_EQUIPMENT !== 'undefined' ? UNIVERSAL_EQUIPMENT : []),
    ...Object.values((typeof FACTION_PLOYS !== 'undefined' && FACTION_PLOYS) || {}).flatMap(p => p.equipment || [])
  ];
  return team.selectedEquipIds.map(id => {
    const found = all.find(e => e.id === id);
    return found ? found.name : id;
  }).join(', ');
}

function openPreGameModal(startStep = 1) {
  ensureTeamPloyFields(state.teams.my);
  ensureTeamPloyFields(state.teams.enemy);
  if (state.mission) state.mission.pack = '2026';
  const maxStep = state.npoMode ? 2 : 4;
  preGameCtx = { step: Math.min(maxStep, Math.max(1, startStep || 1)), teamKey: 'my' };
  document.getElementById('modal-pregame').classList.remove('hidden');
  renderPreGameModal();
}
function closePreGameModal() { document.getElementById('modal-pregame').classList.add('hidden'); }
function skipPreGameToStrategy() { state.preGameDone = true; saveState(); closePreGameModal(); openStrategyPhaseModal(false, { isTp1Start: true }); }

function finishPreGameAndStartTp1() {
  state.preGameDone = true;
  if (state.mission) state.mission.pack = '2026';
  ['my', 'enemy'].forEach(tk => {
    const t = state.teams[tk];
    if (t && t.scores && t.scores.primary && !t.scores.primaryLocked) {
      t.scores.primaryLocked = true;
      t.scores.primaryRevealed = false;
    }
  });
  syncTeamVpTotals();
  addBattleLog('전투 준비 완료 (장비 4종 · 2026 인가 작전 확정) → 전환점 1 시작');
  saveState(); closePreGameModal(); renderTracker();
  openStrategyPhaseModal(false, { isTp1Start: true });
}

function buildPreGameCritPickerHtml(curPack, curCrit) {
  return `
    <div class="card space-y-2" style="padding:11px;border-color:rgba(16,185,129,0.55);">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:var(--emerald);font-weight:800;">공통 핵심 임무 (Crit Op · ${esc(curPack.name)})</span>
        <span class="badge badge-emerald">2026 공식 · 양 팀 공통</span>
      </div>
      <select onchange="selectCritOp(this.value);renderPreGameModal();" style="min-height:38px;font-size:12.5px;font-weight:800;">
        <option value="">-- 핵심 임무 선택 --</option>
        ${curPack.critOps.map(c => `<option value="${c.id}" ${curCrit&&curCrit.id===c.id?'selected':''}>${c.code}. ${esc(c.name)}</option>`).join('')}
      </select>
      ${curCrit ? `<div style="font-size:11px;color:#cbd5e1;line-height:1.45;">• ${esc(curCrit.controlRule)}</div>` : ''}
    </div>`;
}

function buildPreGameTeamOpsHtml(tk, teamDisplayTitle) {
  const team = state.teams[tk];
  if (!team) return '';
  if (!team.scores) team.scores = defaultTeamScores();
  const sc = team.scores;
  const pack = getActiveOpsPack();
  const recArchs = (typeof FACTION_ARCHETYPES !== 'undefined' && FACTION_ARCHETYPES[team.factionId])
    ? FACTION_ARCHETYPES[team.factionId]
    : Object.keys(TAC_OP_ARCHETYPES);
  const curArch = sc.tacArchetype || recArchs[0] || 'security';
  const allTacOps = typeof getAllAvailableTacOps === 'function' ? getAllAvailableTacOps(pack) : (pack.tacOps || []);
  const archTacOps = allTacOps.filter(x => x.archetype === curArch);
  const curTac = getTeamTacOp(tk);
  const accentBorder = tk === 'my' ? 'rgba(6,182,212,0.55)' : 'rgba(245,158,11,0.55)';
  const accentColor = tk === 'my' ? 'var(--cyan)' : 'var(--orange)';
  const accentBtn = tk === 'my' ? 'btn-cyan' : 'btn-orange';

  const customEditHtml = (curTac && curTac.isEditable2026) ? (() => {
    const cm = (sc.customTacMeta && sc.customTacMeta[curTac.id]) || {};
    return `
      <div class="op-section-box space-y-1" style="margin-top:4px;">
        <div class="mono" style="font-size:9.5px;color:var(--cyan);font-weight:800;">실물 2026 카드명·조건 직접 입력 (선택)</div>
        <input type="text" value="${esc(cm.name || '')}" placeholder="실물 카드 정식 이름 입력" onchange="saveCustom2026TacOpMeta('${tk}','name',this.value);renderPreGameModal();" style="min-height:32px;font-size:11.5px;">
        <input type="text" value="${esc(cm.cond1 || '')}" placeholder="1차 득점 조건 메모..." onchange="saveCustom2026TacOpMeta('${tk}','cond1',this.value);renderPreGameModal();" style="min-height:30px;font-size:11px;">
        <input type="text" value="${esc(cm.cond2 || '')}" placeholder="2차 득점 조건 메모..." onchange="saveCustom2026TacOpMeta('${tk}','cond2',this.value);renderPreGameModal();" style="min-height:30px;font-size:11px;">
      </div>`;
  })() : '';

  return `
    <div class="card space-y-2" style="padding:11px;border-color:${accentBorder};">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:${accentColor};font-weight:900;">🃏 ${esc(teamDisplayTitle)} — 비공개 전술 임무 (Tac Op)</span>
        <span class="badge ${curTac ? 'badge-emerald' : 'badge-orange'}">${curTac ? '선택 완료' : '미선택'}</span>
      </div>
      <div class="flex gap-1" style="flex-wrap:wrap;">
        ${Object.values(TAC_OP_ARCHETYPES).map(a => {
          const isRec = recArchs.includes(a.id);
          return `<button type="button" class="btn btn-xs ${curArch===a.id?accentBtn:''}" style="min-height:28px;" onclick="selectTacArchetype('${tk}','${a.id}');renderPreGameModal();">${a.icon} ${a.name.split(' ')[0]}${isRec?' ★':''}</button>`;
        }).join('')}
      </div>
      <select onchange="selectTacOp('${tk}',this.value);renderPreGameModal();" style="min-height:38px;font-size:12px;font-weight:800;">
        <option value="">-- ${esc(teamDisplayTitle)} 전술 임무 카드 선택 --</option>
        ${typeof buildTacOpSelectOptionsHtml === 'function' ? buildTacOpSelectOptionsHtml(archTacOps, curTac ? curTac.id : '') : archTacOps.map(x => `<option value="${x.id}" ${curTac&&curTac.id===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}
      </select>
      ${curTac ? `
        <div class="flex items-center gap-1" style="flex-wrap:wrap;">
          ${curTac.packGroup === '2025_revised' ? '<span class="badge badge-purple">Approved Ops 2025 개정 (13W+)</span>' : (curTac.isVerified === false ? '<span class="badge badge-orange">미검증 수동 슬롯</span>' : '<span class="badge badge-emerald">Approved Ops 2026 공식</span>')}
        </div>
        <div style="font-size:11px;color:#cbd5e1;line-height:1.45;">• ${esc(curTac.desc || curTac.summary || '')}</div>
      ` : `<div style="font-size:10.5px;color:var(--muted);">★ 표시된 아키타입이 해당 팩션 공식 추천 유형입니다.</div>`}
      ${customEditHtml}
    </div>

    <div class="primary-lock-card space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="mono" style="font-size:10.5px;color:#e9d5ff;font-weight:900;">${esc(teamDisplayTitle)} — 비공개 주요 작전 (Primary Op) 잠금</span>
        <span class="badge ${sc.primaryLocked?'badge-emerald':'badge-orange'}">${sc.primaryLocked ? '잠금 완료' : '미잠금'}</span>
      </div>
      ${!sc.primaryLocked ? `
        <div class="grid-3">
          ${[['crit','핵심 임무'],['tac','전술 임무'],['kill','처치 임무']].map(([code, nm]) =>
            `<button type="button" class="btn btn-xs ${sc.primary===code?'btn-orange':''}" onclick="selectTeamPrimaryOp('${tk}','${code}');renderPreGameModal();">${nm}</button>`
          ).join('')}
        </div>
        <button class="btn btn-sm btn-emerald w-full" ${!sc.primary?'disabled':''} onclick="lockTeamPrimaryOp('${tk}');renderPreGameModal();">선택한 주요 작전 비공개 잠금</button>
      ` : `
        <div style="font-size:11.5px;color:#a7f3d0;font-weight:800;">${esc(teamDisplayTitle)} 주요 작전이 비공개로 안전하게 잠겼습니다.</div>
      `}
    </div>`;
}

function goToPreGameStep(nextStep) {
  const maxStep = state.npoMode ? 2 : 4;
  preGameCtx.step = Math.min(maxStep, Math.max(1, nextStep));
  renderPreGameModal();
  const body = document.getElementById('pg-body');
  if (body) body.scrollTop = 0;
}

function advancePreGameFromTeam1Ops() {
  const mySc = state.teams.my && state.teams.my.scores;
  if (mySc && mySc.primary && !mySc.primaryLocked) {
    mySc.primaryLocked = true;
    mySc.primaryRevealed = false;
    saveState();
  }
  if (state.npoMode) {
    finishPreGameAndStartTp1();
    return;
  }
  const t2Name = getPreGameTeamDisplayName(state.teams.enemy, '2번 팀');
  goToPreGameStep(3);
  toast(`1번 팀 인가작전 확정! 이제 ${t2Name} 장비를 선택하세요.`);
}

function renderPreGameModal() {
  const isNpo = !!state.npoMode;
  const maxStep = isNpo ? 2 : 4;
  const step = Math.min(maxStep, Math.max(1, preGameCtx.step || 1));
  const myT = state.teams.my, enT = state.teams.enemy;
  ensureTeamPloyFields(myT); ensureTeamPloyFields(enT);
  if (state.mission) state.mission.pack = '2026';
  const curPack = getActiveOpsPack(), curCrit = getActiveCritOp();
  const mySc = myT.scores || defaultTeamScores();
  const enSc = enT.scores || defaultTeamScores();
  const t1Name = getPreGameTeamDisplayName(myT, '1번 팀');
  const t2Name = getPreGameTeamDisplayName(enT, isNpo ? 'NPO' : '2번 팀');
  const t1OpsDone = !!(mySc.tacOpId && (mySc.primaryLocked || mySc.primary));
  const t2OpsDone = !!(enSc.tacOpId && (enSc.primaryLocked || enSc.primary));

  const subEl = document.getElementById('pg-sub');
  const titleEl = document.getElementById('pg-title');
  if (subEl) subEl.textContent = `전투 준비 // ${step} / ${maxStep}단계`;
  if (titleEl) {
    if (step === 1) titleEl.textContent = `1단계 · 핵심 임무 & ${t1Name} 장비`;
    else if (step === 2) titleEl.textContent = `2단계 · ${t1Name} 비공개 인가작전`;
    else if (step === 3) titleEl.textContent = `3단계 · ${t2Name} 장비`;
    else titleEl.textContent = `4단계 · ${t2Name} 비공개 인가작전`;
  }

  const stepTabsHtml = isNpo
    ? `<div class="seg-control">
        <button class="seg-btn ${step===1?'active-cyan':''}" style="min-height:38px;font-size:11.5px;" onclick="goToPreGameStep(1)">1. 핵심임무·장비 (${myT.selectedEquipIds.length}/4)</button>
        <button class="seg-btn ${step===2?'active-orange':''}" style="min-height:38px;font-size:11.5px;" onclick="goToPreGameStep(2)">2. 인가작전 ${t1OpsDone?'✓':''}</button>
      </div>`
    : `<div class="grid-2" style="gap:5px;">
        <button class="btn btn-xs ${step===1?'btn-cyan':''}" style="min-height:34px;font-size:10.5px;" onclick="goToPreGameStep(1)">1. 핵심·1번장비 (${myT.selectedEquipIds.length}/4)</button>
        <button class="btn btn-xs ${step===2?'btn-cyan':''}" style="min-height:34px;font-size:10.5px;" onclick="goToPreGameStep(2)">2. 1번작전 ${t1OpsDone?'✓':''}</button>
        <button class="btn btn-xs ${step===3?'btn-orange':''}" style="min-height:34px;font-size:10.5px;" onclick="goToPreGameStep(3)">3. 2번장비 (${enT.selectedEquipIds.length}/4)</button>
        <button class="btn btn-xs ${step===4?'btn-orange':''}" style="min-height:34px;font-size:10.5px;" onclick="goToPreGameStep(4)">4. 2번작전 ${t2OpsDone?'✓':''}</button>
      </div>`;

  const critBannerHtml = curCrit
    ? `<div class="rule-alert-cyan" style="font-size:11px;line-height:1.4;padding:7px 10px;"><b>공통 핵심 임무:</b> ${curCrit.code}. ${esc(curCrit.name)}</div>`
    : '';

  let bodyHtml = '';
  if (step === 1) {
    bodyHtml = `
      ${buildPreGameCritPickerHtml(curPack, curCrit)}
      <div class="card space-y-2" style="padding:11px;border-color:rgba(6,182,212,0.55);">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:var(--cyan);font-weight:900;">⚔ ${esc(t1Name)} — 전투 장비 선택 (최대 4종)</span>
          <span class="badge badge-cyan mono">${myT.selectedEquipIds.length} / ${myT.equipLimit || 4}</span>
        </div>
        ${buildEquipPickerHtml('my')}
      </div>`;
  } else if (step === 2) {
    bodyHtml = `
      ${critBannerHtml}
      <div style="font-size:10.5px;color:var(--muted);">공개 장비(${myT.selectedEquipIds.length}종): ${esc(getSelectedEquipNamesSummary(myT))}</div>
      ${buildPreGameTeamOpsHtml('my', t1Name)}`;
  } else if (step === 3) {
    bodyHtml = `
      ${critBannerHtml}
      <div class="rule-alert" style="font-size:11px;line-height:1.4;padding:7px 10px;">
        <b>${esc(t1Name)} 공개 장비 (${myT.selectedEquipIds.length}종):</b> ${esc(getSelectedEquipNamesSummary(myT))}
      </div>
      <div class="card space-y-2" style="padding:11px;border-color:rgba(245,158,11,0.55);">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:10.5px;color:var(--orange);font-weight:900;">⚔ ${esc(t2Name)} — 전투 장비 선택 (최대 4종)</span>
          <span class="badge badge-orange mono">${enT.selectedEquipIds.length} / ${enT.equipLimit || 4}</span>
        </div>
        ${buildEquipPickerHtml('enemy')}
      </div>`;
  } else {
    bodyHtml = `
      ${critBannerHtml}
      <div class="rule-alert" style="font-size:11px;line-height:1.4;padding:7px 10px;">
        <b>${esc(t1Name)} 인가작전:</b> 전술 ${mySc.tacOpId ? '선택됨(비공개)' : '미선택'} · 주요 ${mySc.primaryLocked ? '잠금 완료' : '미잠금'}
      </div>
      ${buildPreGameTeamOpsHtml('enemy', t2Name)}`;
  }

  document.getElementById('pg-body').innerHTML = `${stepTabsHtml}<div class="space-y-2 mt-2">${bodyHtml}</div>`;
  const foot = document.getElementById('pg-foot');
  if (step === 1) {
    foot.innerHTML = `<div class="grid-2"><button class="btn btn-sm" onclick="skipPreGameToStrategy()">건너뛰기 → TP 1</button><button class="btn btn-cyan" onclick="goToPreGameStep(2)">1번 팀 인가작전 →</button></div>`;
  } else if (step === 2) {
    foot.innerHTML = isNpo
      ? `<div class="grid-2"><button class="btn btn-sm" onclick="goToPreGameStep(1)">← 1번 팀 장비</button><button class="btn btn-emerald" onclick="advancePreGameFromTeam1Ops()">인가작전 확정 · 플레이 →</button></div>`
      : `<div class="grid-2"><button class="btn btn-sm" onclick="goToPreGameStep(1)">← 1번 팀 장비</button><button class="btn btn-orange" onclick="advancePreGameFromTeam1Ops()">2번 팀 장비 선택 →</button></div>`;
  } else if (step === 3) {
    foot.innerHTML = `<div class="grid-2"><button class="btn btn-sm" onclick="goToPreGameStep(2)">← 1번 팀 인가작전</button><button class="btn btn-orange" onclick="goToPreGameStep(4)">2번 팀 인가작전 →</button></div>`;
  } else {
    foot.innerHTML = `<div class="grid-2"><button class="btn btn-sm" onclick="goToPreGameStep(3)">← 2번 팀 장비</button><button class="btn btn-emerald" onclick="finishPreGameAndStartTp1()">2번 팀 인가작전 확정 · 플레이 시작 →</button></div>`;
  }
}

// ============================================================================
// 3단계: 출격 전 고정 팝업 (엔젤스 오브 데스 · 리저너리) & 후발 팩션 기믹 엔진
// ============================================================================
const CHAOS_MARKS = [
  { id: 'khorne', name: '코른', icon: '', color: '#ef4444', short: '근접 치명 승격(중상)' },
  { id: 'nurgle', name: '너글', icon: '', color: '#65a30d', short: '피해3+ 시 5+ 경감(-1)' },
  { id: 'slaanesh', name: '슬라네쉬', icon: '', color: '#ec4899', short: '이동력 +1" (M 7")' },
  { id: 'tzeentch', name: '젠취', icon: '', color: '#06b6d4', short: '사격 치명 승격(중상)' },
  { id: 'undivided', name: '언디바이디드', icon: '', color: '#a855f7', short: '6"·근접 집요(Ceaseless)' }
];
const AOD_CHAPTER_TACTICS = [
  { id: '공격적', eng: 'Aggressive', icon: '', desc: '근접 무기에 파쇄(Rending) 부여 (결정적 성공 1+ 시 일반 성공 1개→결정적 성공 승격)' },
  { id: '결투가', eng: 'Dueller', icon: '', desc: '근접전·반격 시 내 결정적 성공 1개로 막기할 때 상대 일반 성공 2개 동시 상쇄' },
  { id: '강인함', eng: 'Hardy', icon: '', desc: '사격 방어 굴림에서 주사위 눈 5+도 결정적 방호로 판정' },
  { id: '기동성', eng: 'Mobile', icon: '', desc: '후퇴(Fall Back)를 수행한 운용에서도 사격 또는 근접전 행동 가능' },
  { id: '불굴', eng: 'Resolute', icon: '', desc: '부상(Injured)으로 인한 이동력 감소·명중 악화 등 능력치 페널티 무시' },
  { id: '명사수', eng: 'Sharpshooter', icon: '', desc: '이번 운용 미이동 + 비-중화기(Heavy 제외) 사격 시 중상(Severe) 부여' },
  { id: '공성 전문가', eng: 'Siege Specialist', icon: '', desc: '원거리 무기에 포화(Saturate · 엄폐 자동 방호 무시) 부여' },
  { id: '은밀함', eng: 'Stealthy', icon: '', desc: '6" 초과 거리의 적에게 엄폐 상태로 사격 피격 시 자동 엄폐 방호 +1 추가' }
];

function getAodActiveTactics(team) {
  if (!team || team.factionId !== 'angels_of_death') return [];
  const res = [];
  if (team.aodPrimaryTactic) res.push(team.aodPrimaryTactic);
  if (team.aodSecondaryTactic && !res.includes(team.aodSecondaryTactic)) res.push(team.aodSecondaryTactic);
  if (!res.length && team.ruleOption) {
    String(team.ruleOption).split('+').map(s => s.trim()).filter(Boolean).forEach(t => {
      if (!res.includes(t)) res.push(t);
    });
  }
  return res;
}

function hasAodTactic(team, tacticId) {
  return getAodActiveTactics(team).includes(tacticId);
}

const KASRKIN_MARTIAL_SKILLS = [
  '화력 집중 (중상)',
  '신속 기동 (이동+1")',
  '냉철한 의지 (피해-1)',
  '카디아를 위하여 (근접+1)'
];

function isKasrkinSergeantAlive(team) {
  if (!team || team.factionId !== 'kasrkin') return false;
  return (team.operatives || []).some(o => o && o.currentWounds > 0 && (o.tplKey === 'ks_sergeant' || String(o.name || '').includes('서전트')));
}

function getKasrkinMaxSkills(team) {
  return isKasrkinSergeantAlive(team) ? 2 : 1;
}

function getKasrkinActiveSkills(team) {
  if (!team || team.factionId !== 'kasrkin') return [];
  let list = Array.isArray(team.kasrkinSkills) ? team.kasrkinSkills.filter(Boolean) : [];
  if (!list.length && team.ruleOption) {
    list = String(team.ruleOption).split('+').map(s => s.trim()).filter(s => KASRKIN_MARTIAL_SKILLS.includes(s));
  }
  const maxN = getKasrkinMaxSkills(team);
  if (list.length > maxN) list = list.slice(0, maxN);
  return list;
}

function hasKasrkinSkill(team, keyword) {
  return getKasrkinActiveSkills(team).some(s => s.includes(keyword));
}

function toggleKasrkinSkill(skillName, teamKey = state.activeTeam) {
  const t = state.teams[teamKey];
  if (!t || t.factionId !== 'kasrkin') return;
  const maxN = getKasrkinMaxSkills(t);
  let cur = getKasrkinActiveSkills(t).slice();
  if (cur.includes(skillName)) {
    cur = cur.filter(s => s !== skillName);
  } else {
    if (cur.length >= maxN) cur.shift();
    cur.push(skillName);
  }
  t.kasrkinSkills = cur;
  t.ruleOption = cur.join(' + ');
  saveState();
  renderTracker();
  if (combat && !document.getElementById('modal-combat').classList.contains('hidden')) renderCombat();
}

const EX_MASTIFF_PATTERNS = [
  { id: 'aggressive', label: '공격적 (근접 혹독)', short: '공격적' },
  { id: 'swift', label: '신속 (이동 +2")', short: '신속' },
  { id: 'defensive', label: '방어적 (방호 SV 3+)', short: '방어적' }
];

function getExMastiffPatterns(team) {
  if (!team || team.factionId !== 'exaction_squad') return [];
  if (!Array.isArray(team.exMastiffPatterns)) return ['aggressive', 'defensive'];
  return team.exMastiffPatterns.slice(0, 2);
}

function toggleExMastiffPattern(patId, teamKey = state.activeTeam) {
  const t = state.teams[teamKey];
  if (!t || t.factionId !== 'exaction_squad') return;
  let cur = getExMastiffPatterns(t).slice();
  if (cur.includes(patId)) {
    cur = cur.filter(x => x !== patId);
  } else {
    if (cur.length >= 2) cur.shift();
    cur.push(patId);
  }
  t.exMastiffPatterns = cur;
  saveState();
  renderTracker();
  if (combat && !document.getElementById('modal-combat').classList.contains('hidden')) renderCombat();
}

function isMastiffOp(op) {
  return !!(op && (op.tplKey === 'ex_mastiff' || String(op.name || '').includes('마스티프')));
}

function getChaosMarkInfo(markId) { return CHAOS_MARKS.find(m => m.id === markId) || null; }
function getEffectiveSv(op) {
  if (!op) return '3+';
  const ownerTeam = (typeof state !== 'undefined' && state && state.teams)
    ? ['my', 'enemy'].map(k => state.teams[k]).find(t => t && Array.isArray(t.operatives) && t.operatives.some(o => o.id === op.id))
    : null;
  if (ownerTeam && hasSelectedTeamEquip(ownerTeam, 'leg_e2') && ownerTeam.wardedArmourTp === state.tp && ownerTeam.wardedArmourOpId === op.id) {
    return '2+';
  }
  if (ownerTeam && ownerTeam.factionId === 'exaction_squad' && isMastiffOp(op) && getExMastiffPatterns(ownerTeam).includes('defensive')) {
    return '3+';
  }
  const baseSv = op.sv || '3+';
  if (op.tplKey === 'ex_proctor' || String(op.name || '').includes('프록터')) {
    const loadout = (op.slots || []).find(s => s.id === 'loadout');
    if (loadout && loadout.selected === 'shield') return '3+';
  }
  if (typeof getExtraFactionSvMod === 'function') {
    const extSv = getExtraFactionSvMod(op, ownerTeam, baseSv);
    if (extSv) return extSv;
  }
  return baseSv;
}
function getEffectiveMove(op) {
  if (!op) return '6"';
  const base = parseInt(String(op.m || '6"').match(/\d+/)?.[0] || '6', 10);
  let bonus = (op.chaosMark === 'slaanesh' ? 1 : 0);
  const ownerTeam = (typeof state !== 'undefined' && state && state.teams)
    ? ['my', 'enemy'].map(k => state.teams[k]).find(t => t && Array.isArray(t.operatives) && t.operatives.some(o => o.id === op.id))
    : null;
  if (ownerTeam && ownerTeam.factionId === 'kasrkin' && hasKasrkinSkill(ownerTeam, '신속 기동')) {
    bonus += 1;
  }
  if (ownerTeam && ownerTeam.factionId === 'death_korps' && ownerTeam.ruleOption === '고정') {
    bonus += 1;
  }
  if (ownerTeam && ownerTeam.factionId === 'exaction_squad' && isMastiffOp(op) && getExMastiffPatterns(ownerTeam).includes('swift')) {
    bonus += 2;
  }
  if (typeof getExtraFactionMoveMod === 'function') {
    bonus += getExtraFactionMoveMod(op, ownerTeam, base);
  }
  return `${base + bonus}"`;
}
function adjustFieldcraft(teamKey, delta) {
  const t = state.teams[teamKey]; if (!t) return;
  t.fieldcraft = Math.max(0, Math.min(9, (t.fieldcraft || 0) + delta));
  saveState(); renderTracker();
}
function resetFieldcraftForTp(teamKey) {
  const t = state.teams[teamKey]; if (!t) return;
  const hasVox = (t.operatives || []).some(o => o.currentWounds > 0 && o.name.includes('복스'));
  t.fieldcraft = 2 + (hasVox ? 1 : 0);
  saveState(); renderTracker();
  toast(`정예 야전술 포인트 갱신: ${t.fieldcraft} pt${hasVox ? ' (복스 +1 포함)' : ''}`);
}
function adjustDamnationPts(teamKey, delta) {
  const t = state.teams[teamKey]; if (!t) return;
  t.damnationPts = Math.max(1, Math.min(6, (t.damnationPts || 1) + delta));
  saveState(); renderTracker();
}

let factionLockCtx = null;

function openFactionLockModal(teamKey, onDone = null, opts = {}) {
  const team = state.teams[teamKey];
  if (!team || (team.factionId !== 'angels_of_death' && team.factionId !== 'legionaries')) { if (onDone) onDone(); return; }
  ensureTeamPloyFields(team);
  const fid = team.factionId;
  const isAdaptive = !!(opts && opts.isAdaptive);
  const activeAod = getAodActiveTactics(team);
  const draftPrimary = activeAod[0] || '공성 전문가';
  const draftSecondary = (activeAod[1] && activeAod[1] !== draftPrimary)
    ? activeAod[1]
    : (AOD_CHAPTER_TACTICS.find(t => t.id !== draftPrimary)?.id || '강인함');
  const draftMarks = {};
  if (fid === 'legionaries') (team.operatives || []).forEach(op => {
    const isPsy = isPsykerOp(op) || String(op.name || '').includes('애콜라이트');
    let m = op.chaosMark || (isPsy ? 'tzeentch' : 'nurgle');
    if (isPsy && m === 'khorne') m = 'tzeentch';
    draftMarks[op.id] = m;
  });
  factionLockCtx = {
    teamKey, fid, onDone, isAdaptive,
    draftPrimary, draftSecondary,
    pickingSlot: isAdaptive ? 'secondary' : 'primary',
    draftMarks
  };
  document.getElementById('modal-faction-lock').classList.remove('hidden');
  renderFactionLockModal();
}
function setFactionLockSlot(slot) {
  if (!factionLockCtx || factionLockCtx.isAdaptive) return;
  factionLockCtx.pickingSlot = slot === 'secondary' ? 'secondary' : 'primary';
  renderFactionLockModal();
}
function setFactionLockTactic(tacticId) {
  if (!factionLockCtx) return;
  if (factionLockCtx.isAdaptive || factionLockCtx.pickingSlot === 'secondary') {
    if (tacticId === factionLockCtx.draftPrimary) {
      toastWarn('주 전술과 서로 다른 보조 챕터 전술을 선택하세요.');
      return;
    }
    factionLockCtx.draftSecondary = tacticId;
  } else {
    factionLockCtx.draftPrimary = tacticId;
    if (factionLockCtx.draftSecondary === tacticId) {
      factionLockCtx.draftSecondary = AOD_CHAPTER_TACTICS.find(t => t.id !== tacticId)?.id || '';
    }
    factionLockCtx.pickingSlot = 'secondary';
  }
  renderFactionLockModal();
}
function setFactionLockMark(opId, markId) {
  if (!factionLockCtx) return;
  const team = state.teams[factionLockCtx.teamKey];
  const op = team && (team.operatives || []).find(o => o.id === opId);
  if (markId === 'khorne' && op && (isPsykerOp(op) || String(op.name || '').includes('애콜라이트'))) {
    toastWarn('공식 규칙: 베일파이어 애콜라이트(사이커)는 코른(Khorne) 낙인을 선택할 수 없습니다.');
    return;
  }
  factionLockCtx.draftMarks[opId] = markId;
  renderFactionLockModal();
}
function applyBatchChaosMarks(preset) {
  if (!factionLockCtx) return;
  const team = state.teams[factionLockCtx.teamKey]; if (!team) return;
  (team.operatives || []).forEach(op => {
    const isPsy = isPsykerOp(op) || String(op.name || '').includes('애콜라이트');
    if (preset === 'mix') {
      if (isPsy) factionLockCtx.draftMarks[op.id] = 'tzeentch';
      else if (/초즌|챔피언|어노인티드|부처|슈라이브/.test(op.name)) factionLockCtx.draftMarks[op.id] = 'khorne';
      else if (/거너|헤비/.test(op.name)) factionLockCtx.draftMarks[op.id] = 'tzeentch';
      else factionLockCtx.draftMarks[op.id] = 'nurgle';
    } else if (preset === 'khorne' && isPsy) {
      factionLockCtx.draftMarks[op.id] = 'tzeentch';
    } else {
      factionLockCtx.draftMarks[op.id] = preset;
    }
  });
  if (preset === 'khorne') toast('전원 코른 적용 (베일파이어 애콜라이트는 공식 규칙상 젠취 유지)');
  renderFactionLockModal();
}
function renderFactionLockModal() {
  if (!factionLockCtx) return;
  const { teamKey, fid, isAdaptive, draftPrimary, draftSecondary, pickingSlot, draftMarks } = factionLockCtx;
  const team = state.teams[teamKey], body = document.getElementById('fl-body'), foot = document.getElementById('fl-foot');

  if (fid === 'angels_of_death') {
    document.getElementById('fl-sub').textContent = isAdaptive ? '적응 전술 // 보조 챕터 전술 교체' : `엔젤스 오브 데스 // ${teamKey === 'my' ? '내 킬팀' : '상대 팀'} 출격 전 2종 고정`;
    document.getElementById('fl-title').textContent = isAdaptive ? '적응 전술: 보조 챕터 전술 변경' : '챕터 전술 2종 선택 및 잠금 (공식 8종)';
    const slotPickerHtml = isAdaptive
      ? `<div class="rule-alert-cyan" style="font-size:11.5px;line-height:1.45;"><b>적응 전술(1 CP):</b> 주 전술 <b>[${esc(draftPrimary)}]</b>은 고정되며, 이번 전환점 끝까지 적용할 <b>보조 챕터 전술</b>을 새로 선택합니다.</div>`
      : `<div class="rule-alert-cyan" style="font-size:11.5px;line-height:1.45;"><b>공식 규칙:</b> 8종 중 서로 다른 <b>주 전술(Primary) 1종 + 보조 전술(Secondary) 1종</b>을 선택해 고정합니다. (전투 중 보조 전술 교체 시 <b>[적응 전술 -1 CP]</b> 사용)</div>
         <div class="grid-2" style="gap:6px;">
           <button type="button" class="btn btn-xs ${pickingSlot==='primary'?'btn-orange':''}" style="min-height:36px;" onclick="setFactionLockSlot('primary')">① 주 전술: <b>${esc(draftPrimary)}</b></button>
           <button type="button" class="btn btn-xs ${pickingSlot==='secondary'?'btn-cyan':''}" style="min-height:36px;" onclick="setFactionLockSlot('secondary')">② 보조 전술: <b>${esc(draftSecondary)}</b></button>
         </div>`;

    body.innerHTML = `${slotPickerHtml}
      <div class="guide-detail-grid">${AOD_CHAPTER_TACTICS.map(t => {
        const isPri = draftPrimary === t.id;
        const isSec = draftSecondary === t.id;
        const disabledForAdaptive = isAdaptive && isPri;
        const badgeHtml = isPri
          ? '<span class="badge badge-orange">★ 주 전술</span>'
          : (isSec ? '<span class="badge badge-cyan">✓ 보조 전술</span>' : '<span class="badge">선택</span>');
        return `<button type="button" class="equip-pick-card ${(isPri || isSec) ? 'picked' : ''} ${disabledForAdaptive ? 'disabled-dim' : ''}" ${disabledForAdaptive ? 'disabled' : ''} onclick="setFactionLockTactic('${jsStr(t.id)}')">
          <div class="flex items-center justify-between gap-2">
            <span style="font-weight:900;font-size:13px;color:#fff;">${esc(t.id)} <span class="mono" style="font-size:9.5px;color:var(--dim);font-weight:700;">${esc(t.eng)}</span></span>
            ${badgeHtml}
          </div>
          <div style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.4;">${esc(t.desc)}</div>
        </button>`;
      }).join('')}</div>`;
    foot.innerHTML = `<button class="btn btn-emerald w-full" style="min-height:46px;font-size:13.5px;" onclick="confirmFactionLockModal()">${isAdaptive ? `[보조: ${esc(draftSecondary)}] 이번 TP 교체 확정 →` : `[주: ${esc(draftPrimary)} · 보조: ${esc(draftSecondary)}] 확정 및 잠금 →`}</button>`;
  } else {
    document.getElementById('fl-sub').textContent = `리저너리 // ${teamKey === 'my' ? '내 킬팀' : '상대 팀'} 모델별 고정`;
    document.getElementById('fl-title').textContent = '카오스의 낙인 지정 및 잠금';
    body.innerHTML = `<div class="rule-alert" style="font-size:11.5px;line-height:1.45;"><b>공식 규칙:</b> 각 리저너리 요원에게 카오스의 낙인 1종을 고정 부여합니다. (베일파이어 애콜라이트는 코른 선택 불가)</div><div class="grid-3"><button type="button" class="btn btn-xs btn-ghost-emerald" onclick="applyBatchChaosMarks('nurgle')">전원 너글</button><button type="button" class="btn btn-xs btn-ghost-red" onclick="applyBatchChaosMarks('khorne')">전원 코른</button><button type="button" class="btn btn-xs btn-ghost-orange" onclick="applyBatchChaosMarks('mix')">★ 추천 혼합</button></div><div class="space-y-2">${(team.operatives || []).map(op => { const isPsy = isPsykerOp(op) || String(op.name || '').includes('애콜라이트'); const curM = draftMarks[op.id] || (isPsy ? 'tzeentch' : 'nurgle'), info = getChaosMarkInfo(curM); return `<div class="card space-y-2" style="padding:9px 10px;"><div class="flex items-center justify-between gap-2"><span style="font-weight:900;font-size:12.5px;color:#fff;" class="truncate">${esc(op.name)}</span><span class="badge mono" style="border-color:${info.color}88;color:${info.color};">${info.icon} ${info.name} · ${info.short}</span></div><div class="flex gap-1" style="flex-wrap:wrap;">${CHAOS_MARKS.map(mk => { const dis = isPsy && mk.id === 'khorne'; return `<button type="button" class="btn btn-xs ${curM===mk.id?'btn-orange':''}" ${dis?'disabled title="사이커는 코른 낙인 불가"':''} style="min-height:28px;padding:2px 7px;" onclick="setFactionLockMark('${op.id}','${mk.id}')">${mk.icon} ${mk.name}</button>`; }).join('')}</div></div>`; }).join('')}</div>`;
    foot.innerHTML = `<button class="btn btn-emerald w-full" style="min-height:46px;font-size:14px;" onclick="confirmFactionLockModal()">요원 ${(team.operatives||[]).length}명 카오스 낙인 확정 및 잠금 →</button>`;
  }
}
function confirmFactionLockModal() {
  if (!factionLockCtx) return;
  const { teamKey, fid, onDone, isAdaptive, draftPrimary, draftSecondary, draftMarks } = factionLockCtx;
  const team = state.teams[teamKey];
  if (team) {
    if (fid === 'angels_of_death') {
      if (isAdaptive) {
        if (!team.aodAdaptiveOriginalSecondary && team.aodSecondaryTactic) {
          team.aodAdaptiveOriginalSecondary = team.aodSecondaryTactic;
        }
        team.aodSecondaryTactic = draftSecondary;
        if (!team.aodPrimaryTactic) team.aodPrimaryTactic = draftPrimary;
      } else {
        team.aodPrimaryTactic = draftPrimary;
        team.aodSecondaryTactic = draftSecondary;
        team.aodAdaptiveOriginalSecondary = '';
      }
      team.ruleOption = `${team.aodPrimaryTactic} + ${team.aodSecondaryTactic}`;
      team.ruleOptionLocked = true;
      addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 챕터 전술 ${isAdaptive ? '보조 교체' : '확정'}: 주[${team.aodPrimaryTactic}] + 보조[${team.aodSecondaryTactic}]`);
      if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat();
    } else if (fid === 'legionaries') {
      (team.operatives || []).forEach(op => {
        const isPsy = isPsykerOp(op) || String(op.name || '').includes('애콜라이트');
        let m = draftMarks[op.id] || (isPsy ? 'tzeentch' : 'nurgle');
        if (isPsy && m === 'khorne') m = 'tzeentch';
        op.chaosMark = m;
      });
      team.ruleOptionLocked = true;
      addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 리저너리 카오스 낙인 전원 확정`);
    }
    saveState();
  }
  const cb = onDone; factionLockCtx = null;
  document.getElementById('modal-faction-lock').classList.add('hidden');
  renderTracker();
  if (cb) cb(); else toast(isAdaptive ? '보조 챕터 전술이 이번 TP 교체되었습니다.' : '팩션 규칙이 확정·잠금되었습니다.');
}
function useAdaptiveTacticsShortcut(teamKey) {
  const team = state.teams[teamKey]; if (!team) return;
  ensureTeamPloyFields(team);
  if (team.activeStratPloys.includes('aod_s1')) { toastWarn('이번 TP에 이미 [적응 전술]을 사용했습니다.'); return; }
  if (team.cp < 1) { toastWarn('CP가 부족합니다! (적응 전술 1 CP 필요)'); return; }
  openConfirm('적응 전술 (-1 CP)', '전략 플로이 [적응 전술(-1 CP)]을 사용해 이번 TP 보조 챕터 전술을 교체할까요?', () => { useStrategyPloy(teamKey, 'aod_s1'); });
}
function unlockFactionRuleOptionFromMenu() {
  const tk = state.activeTeam || 'my', team = state.teams[tk];
  if (!team || !team.ruleOptionLocked) return;
  closeMenuModal();
  openConfirm('팩션 고정 규칙 잠금 해제 (오류 정정)', '처음 설정 실수를 정정할 목적으로만 다시 선택창을 열까요?', () => {
    team.ruleOptionLocked = false; saveState();
    openFactionLockModal(tk, null, { isAdaptive: false });
  });
}


function openDwMissionTacticsPicker(teamKey) {
  const team = state.teams[teamKey];
  if (!team) return;
  openChoiceModal('임무 전술 (Mission Tactics · dw_s3)', '이번 TP 동안 균형(Balanced)을 적용할 적 요원의 명령을 선택하세요.', [
    { label: '교전(Engage) 적 대상 균형', cls: 'btn-orange', onClick: () => { team.dwMissionTacticOrder = 'engage'; saveState(); if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat(); renderTracker(); toast('임무 전술: 교전(Engage) 적 공격 시 균형 적용!'); } },
    { label: '은폐(Conceal) 적 대상 균형', cls: 'btn-cyan', onClick: () => { team.dwMissionTacticOrder = 'conceal'; saveState(); if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat(); renderTracker(); toast('임무 전술: 은폐(Conceal) 적 공격 시 균형 적용!'); } }
  ]);
}

function openDwAuspicatorPicker(teamKey, onCommit = null) {
  const team = state.teams[teamKey];
  const alive = (team && team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) { toastWarn('선택할 생존 데스워치 요원이 없습니다.'); return; }
  openChoiceModal('오스피케이터 추적 (dw_f4)', '대응(Counteract) 행동 전 명령(은폐↔교전)을 전환할 데스워치 요원을 선택하세요.', [
    ...alive.map(o => ({
      label: `${o.name} (${o.order==='engage'?'교전 → 은폐':'은폐 → 교전'})`, cls: 'btn-cyan',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        o.order = o.order === 'engage' ? 'conceal' : 'engage';
        addBattleLog(`[${o.name}] 오스피케이터 추적: 대응 전 ${o.order==='engage'?'교전':'은폐'} 전환`);
        saveState(); renderTracker();
        toast(`${o.name} 명령 전환 완료 (${o.order==='engage'?'교전':'은폐'})!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openCiSuspicionPicker(teamKey) {
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const enemies = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  if (!enemies.length) { toastWarn('지상에 배치된 대상 적 모델이 없습니다.'); return; }
  openChoiceModal('의심과 처단 (Suspect & Eliminate · ci_s1)', '이번 TP 의심 토큰(응징 부여)을 찍을 적 요원을 선택하세요. (2" 시야 내 적도 추가 지정 가능)', [
    ...enemies.map(o => ({
      label: `${o.name}${o.statusTags && o.statusTags.suspicion ? ' (의심 적용됨)' : ''}`, cls: 'btn-orange',
      onClick: () => {
        ensureOpStatusFields(o);
        o.statusTags.suspicion = true;
        addBattleLog(`[${o.name}]에게 의심(Suspicion) 토큰 부여 (TP ${state.tp})`);
        saveState(); renderTracker();
        toast(`${o.name}에게 의심 토큰 적용 완료! (사격·근접 시 응징 자동 적용)`);
      }
    })),
    { label: '완료', cls: 'btn-emerald', onClick: () => {} }
  ]);
}

function openCiUnshakeablePicker(teamKey, onCommit = null) {
  const team = state.teams[teamKey];
  const alive = (team && team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) { toastWarn('선택할 생존 아군 요원이 없습니다.'); return; }
  openChoiceModal('흔들리지 않는 추격 (ci_f2)', '이번 운용 이동력 변화 무시 (+고무 시 이동력 +1")를 적용할 요원을 선택하세요.', [
    ...alive.map(o => ({
      label: `${o.name}${o.inspiring ? ' (고무 +1")' : ''}`, cls: 'btn-orange',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        o.unshakeableTp = state.tp;
        addBattleLog(`[${o.name}] 흔들리지 않는 추격 활성 (이동 페널티 무시${o.inspiring?' · 고무 +1"':''})`);
        saveState(); renderTracker();
        toast(`${o.name} 흔들리지 않는 추격 적용됨!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openCiFaithFuryPicker(teamKey, onCommit = null) {
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const enemies = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  if (!enemies.length) { toastWarn('대상으로 선택할 생존 적 모델이 없습니다.'); return; }
  openChoiceModal('신앙과 분노 (Faith & Fury · ci_f3)', '근접 치명 타격 직후 2" 시야 내 다른 적에게 각각 D3 피해를 적용할 대상을 선택하세요.', [
    ...enemies.map(o => ({
      label: `${o.name} (${o.currentWounds}/${o.maxWounds}W)`, cls: 'btn-red',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        const dmg = rollD3();
        addBattleLog(`[신앙과 분노] ${o.name}에게 D3=${dmg} 피해 적용`);
        applyDamageWithTriggers(oppKey, o.id, dmg, 0, null);
      }
    })),
    { label: '닫기', cls: '', onClick: () => {} }
  ]);
}

function openSpDisappearPicker(teamKey) {
  const team = state.teams[teamKey];
  const alive = (team && team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) return;
  openChoiceModal('소실 (Disappear · sp_s3)', '즉시 무료 재배치(이번 TP 재배치 재사용 불가)를 수행할 스펙터 요원을 선택하세요.', [
    ...alive.map(o => ({
      label: `${o.name}`, cls: 'btn-cyan',
      onClick: () => {
        o.disappearTp = state.tp;
        addBattleLog(`[${o.name}] 소실(Disappear): 무료 재배치 수행 (TP ${state.tp} 추가 재배치 불가)`);
        saveState(); renderTracker();
        toast(`${o.name} 소실 무료 재배치 기록 완료!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openSpSilentKillersPicker(teamKey, onCommit = null) {
  const team = state.teams[teamKey];
  const alive = (team && team.operatives || []).filter(o => o.currentWounds > 0 && o.order === 'conceal');
  if (!alive.length) { toastWarn('현재 은폐(Conceal) 명령 상태인 생존 스펙터 요원이 없습니다.'); return; }
  openChoiceModal('침묵의 암살자 (Silent Killers · sp_f4)', '은폐 돌격 허용 + 근접 첫 타격 +3 피해를 적용할 요원을 선택하세요.', [
    ...alive.map(o => ({
      label: `${o.name}`, cls: 'btn-red',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        o.silentKillersTp = state.tp;
        addBattleLog(`[${o.name}] 침묵의 암살자 활성: 은폐 돌격 가능 · 근접 첫 타격 +3 DMG`);
        saveState(); renderTracker();
        toast(`${o.name} 침묵의 암살자 활성! (은폐 돌격 & 첫 타격 +3 DMG)`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}


function openAodDoctrinePicker(teamKey, isAdjust = false, onCommit = null) {
  const team = state.teams[teamKey];
  if (!team) return;
  const pick = (doc, msg) => {
    if (typeof onCommit === 'function' && !onCommit()) return;
    team.aodCombatDoctrine = doc;
    saveState();
    if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat();
    renderTracker();
    toast(msg);
  };
  const btns = [
    { label: '데바스테이터 교리 (6" 초과 사격 균형)', cls: 'btn-cyan', onClick: () => pick('devastator', '데바스테이터 교리 활성 (6" 초과 사격 균형)!') },
    { label: '택티컬 교리 (6" 이내 사격 균형)', cls: 'btn-orange', onClick: () => pick('tactical', '택티컬 교리 활성 (6" 이내 사격 균형)!') },
    { label: '어썰트 교리 (근접전·반격 균형)', cls: 'btn-red', onClick: () => pick('assault', '어썰트 교리 활성 (근접전·반격 균형)!') }
  ];
  if (isAdjust) btns.push({ label: '취소', cls: '', onClick: () => {} });
  openChoiceModal(isAdjust ? '교리 전환 (Adjust Doctrine · aod_f1)' : '전투 교리 선택 (Combat Doctrine · aod_s3)', '이번 TP에 활성화할 전투 교리 1종을 선택하세요 (해당 조건에서 무기 균형 부여).', btns);
}

function openNcReturnDarknessPicker(teamKey) {
  const team = state.teams[teamKey];
  const alive = (team && team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) return;
  openChoiceModal('어둠으로의 귀환 (Return to Darkness · nc_s2)', '최대 4" 무료 후퇴/재배치(고밀도 지형 장악 범위 또는 고지 아래 종료)를 수행할 요원을 선택하세요.', [
    ...alive.map(o => ({
      label: `${o.name}`, cls: 'btn-cyan',
      onClick: () => {
        addBattleLog(`[${o.name}] 어둠으로의 귀환: 최대 4" 무료 후퇴/재배치 수행`);
        saveState(); renderTracker();
        toast(`${o.name} 어둠으로의 귀환(최대 4") 기록 완료!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openNcVoxScreamModal(teamKey, paidCost, onCommit = null) {
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const enemies = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey) && o.ready);
  if (!enemies.length) { toastWarn('준비 상태인 적 모델이 없습니다.'); return; }
  openChoiceModal(`복스 비명 (Vox Scream · -${paidCost} CP)`, '시야 내 활성화 대상 적을 선택해 1D6 > 적 APL 판정을 굴립니다. (≤ APL 시 CP 환급 · 26.10 패치: 활성화 방해 인터럽트가 모두 해결된 뒤 적 오더 결정)', [
    ...enemies.map(o => ({
      label: `${o.name} (APL ${getMaxAp(o)})`, cls: 'btn-red',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        const team = state.teams[teamKey];
        const d = rollD6();
        const apl = getMaxAp(o);
        if (d > apl) {
          team.voxScreamUses = (team.voxScreamUses || 0) + 1;
          addBattleLog(`[복스 비명] 1D6=${d} > ${o.name} APL(${apl}) → 활성화 차단 성공! (누적 ${team.voxScreamUses}회)`);
          saveState(); renderTracker();
          toast(`복스 비명 성공! (1D6=${d} > APL ${apl}) [${o.name}] 활성화 차단됨!`);
        } else {
          team.cp += paidCost;
          addBattleLog(`[복스 비명] 1D6=${d} ≤ ${o.name} APL(${apl}) → 실패 (${paidCost} CP 환급 · 이번 TP 재사용 불가)`);
          saveState(); renderTracker();
          toast(`복스 비명 실패 (1D6=${d} ≤ APL ${apl}) — ${paidCost} CP 환급됨 (이번 TP 재사용 불가)`);
        }
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openDkInLifeShamePicker(teamKey, onCommit = null) {
  const team = state.teams[teamKey];
  const alive = (team && team.operatives || []).filter(o => o.currentWounds > 0);
  if (!alive.length) { toastWarn('선택할 생존 아군 요원이 없습니다.'); return; }
  openChoiceModal('삶에서는 수치 (In Life, Shame · dk_f3)', '교전(Engage) 명령으로 활성화되며 모든 근위병 명령을 동시에 받을 요원을 선택하세요.', [
    ...alive.map(o => ({
      label: `${o.name}`, cls: 'btn-orange',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        o.order = 'engage';
        o.memo = ((o.memo ? o.memo + ' / ' : '') + `TP${state.tp} 모든 근위병 명령 수혜`).slice(0, 80);
        addBattleLog(`[${o.name}] 삶에서는 수치: 교전 전환 & 모든 근위병 명령 동시 수혜`);
        saveState(); renderTracker();
        toast(`${o.name} 모든 근위병 명령 적용 완료!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openAqDetectedPicker(teamKey) {
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const enemies = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  if (!enemies.length) { toastWarn('지상에 배치된 대상 적 모델이 없습니다.'); return; }
  openChoiceModal('상공 관측 (Eye Above · aq_s3)', '이번 TP 탐지(Detected) 토큰을 부여할 적 요원(및 3" 내 적)을 선택하세요.', [
    ...enemies.map(o => ({
      label: `${o.name}${o.statusTags && o.statusTags.detected ? ' (탐지됨)' : ''}`, cls: 'btn-cyan',
      onClick: () => {
        ensureOpStatusFields(o);
        o.statusTags.detected = true;
        addBattleLog(`[${o.name}]에게 탐지(Detected) 토큰 부여 (TP ${state.tp})`);
        saveState(); renderTracker();
        toast(`${o.name} 탐지 토큰 적용! (사격 방어 재굴림 · 근접 막기 2상쇄 자동 연동)`);
      }
    })),
    { label: '완료', cls: 'btn-emerald', onClick: () => {} }
  ]);
}

function openAqProgenaPicker(teamKey, onCommit = null) {
  const team = state.teams[teamKey];
  const alive = (team && team.operatives || []).filter(o => o.currentWounds > 0 && !String(o.name || '').includes('센트리'));
  if (!alive.length) { toastWarn('선택할 생존 아퀼론 요원이 없습니다.'); return; }
  openChoiceModal('프로게나 (Progena · aq_f4)', '체력 2D3 회복 및 이번 운용 APL 변화 무시를 적용할 아퀼론 요원을 선택하세요.', [
    ...alive.map(o => ({
      label: `${o.name} (${o.currentWounds}/${o.maxWounds}W)`, cls: 'btn-emerald',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        const h1 = rollD3(), h2 = rollD3(), heal = h1 + h2;
        const prev = o.currentWounds;
        o.currentWounds = Math.min(o.maxWounds, o.currentWounds + heal);
        o.progenaTp = state.tp;
        addBattleLog(`[${o.name}] 프로게나: 2D3(${h1}+${h2}=${heal}) 회복 (${prev}→${o.currentWounds}W) & 운용 중 APL 변화 무시`);
        saveState(); renderTracker();
        toast(`${o.name} +${heal}W 회복 & 이번 운용 APL 변화 무시!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openPloyAplMinusPicker(teamKey, title, desc, onCommit = null) {
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const enemies = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  if (!enemies.length) { toastWarn('대상으로 선택할 생존 적 모델이 없습니다.'); return; }
  openChoiceModal(title, desc, [
    ...enemies.map(o => ({
      label: `${o.name} (현재 최대 APL ${getMaxAp(o)})`, cls: 'btn-orange',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        ensureOpStatusFields(o);
        o.statusTags.stunned = true;
        o.remAp = Math.min(getMaxAp(o), getRemAp(o));
        addBattleLog(`[${o.name}] 플로이 효과로 다음 운용 끝까지 APL -1 적용`);
        saveState(); renderTracker();
        toast(`${o.name}에게 APL -1 적용 완료!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openLegMutabilityPicker(teamKey, onCommit = null) {
  const team = state.teams[teamKey];
  const alive = (team && team.operatives || []).filter(o => o.currentWounds > 0 && o.chaosMark === 'tzeentch');
  const pool = alive.length ? alive : (team && team.operatives || []).filter(o => o.currentWounds > 0);
  if (!pool.length) { toastWarn('선택할 생존 아군 요원이 없습니다.'); return; }
  openChoiceModal('변화와 변이 (Mutability and Change · leg_f4)', '이번 운용 끝까지 APL +1(동일 행동 2회 금지)을 적용할 젠취 아군을 선택하세요.', [
    ...pool.map(o => ({
      label: `${o.name}${o.chaosMark==='tzeentch'?' (젠취)':' (비젠취)'}`, cls: 'btn-cyan',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        o.aplMod = (o.aplMod || 0) + 1;
        if (o.ready) o.remAp = getRemAp(o) + 1;
        addBattleLog(`[${o.name}] 변화와 변이: 이번 운용 APL +1 (동일 행동 2회 금지)`);
        saveState(); renderTracker();
        toast(`${o.name} APL +1 적용됨!`);
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function openPmVirulentPoisonModal(teamKey, onCommit = null) {
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const enemies = (state.teams[oppKey] && state.teams[oppKey].operatives || []).filter(o => isPloyTargetOnBoard(o, oppKey));
  if (!enemies.length) { toastWarn('대상으로 선택할 생존 적 모델이 없습니다.'); return; }
  openChoiceModal('치명적 맹독 (Virulent Poison · pm_f1)', '① 3" 내 적은 즉시 독성 부여, ② 7" 내 적은 2D6(7+) 판정으로 독성 토큰을 부여합니다.', [
    ...enemies.map(o => ({
      label: `3" 내 즉시 독성: ${o.name}`, cls: 'btn-emerald',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        ensureOpStatusFields(o); o.statusTags.poisoned = true;
        addBattleLog(`[치명적 맹독 3"] ${o.name}에게 독성 토큰 즉시 부여`);
        saveState(); renderTracker();
        toast(`${o.name}에게 독성 토큰 즉시 부여!`);
      }
    })),
    ...enemies.map(o => ({
      label: `7" 내 2D6(7+): ${o.name}`, cls: 'btn-orange',
      onClick: () => {
        if (typeof onCommit === 'function' && !onCommit()) return;
        const d1 = rollD6(), d2 = rollD6(), sum = d1 + d2;
        if (sum >= 7) {
          ensureOpStatusFields(o); o.statusTags.poisoned = true;
          addBattleLog(`[치명적 맹독 7"] 2D6=${d1}+${d2}=${sum} (7+ 성공) → ${o.name} 독성 부여!`);
          saveState(); renderTracker();
          toast(`2D6=${sum} (7+ 성공)! ${o.name} 독성 부여!`);
        } else {
          addBattleLog(`[치명적 맹독 7"] 2D6=${d1}+${d2}=${sum} (7 미만 실패)`);
          saveState(); renderTracker();
          toast(`2D6=${sum} (7 미만 실패) — 독성 미적용`);
        }
      }
    })),
    { label: '취소', cls: '', onClick: () => {} }
  ]);
}

function getPloyAuditLabel(fid, pid) {
  return '기준: 2026 킬팀 규칙 요약 · 세부 문구·거리는 실물 카드/공식 앱 병행 확인 권장';
}

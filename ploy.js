/* ============================================================================
   KILL TEAM 3RD (KT24) v6.12 - 플로이 · 장비 4종 · 전투 준비 · 고정 규칙 모듈 (ploy.js)
   13개 팩션 전략/화력 플로이 & 전용 장비 / 공용 장비 4종 선택 / 전투 준비 / 출격 전 고정 팝업
   * 선행 로드 필수: data.js *
   ============================================================================ */

const UNIVERSAL_FIREFIGHT_PLOYS = [
  {
    id: 'cmd_reroll', name: '지휘 리롤', eng: 'Command Re-roll', cp: 1, repeatable: true,
    timing: '공격 · 방어 · 판정 주사위 직후',
    desc: '방금 굴린 공격/방어/판정 주사위 1개를 다시 굴립니다. (같은 주사위 중복 불가 · CP가 남으면 TP당 여러 번 사용 가능)'
  }
];

const UNIVERSAL_EQUIPMENT = [
  { id: 'u_explosive', name: '폭발 수류탄 (프래그/크랙)', icon: '', max: 2, isExplosive: true, desc: '총 2회 선택 투척: 프래그(Range 6", Blast 2", 4A 4+ 2/4) 또는 크랙(Range 6", Piercing 1, 4A 4+ 4/5)' },
  { id: 'u_utility', name: '유틸리티 수류탄 (연막/섬광)', icon: '', max: 2, isUtility: true, desc: '총 2회 선택 투척: 연막탄(연막 구역 자동 등록) 또는 섬광탄(26.12 패치 유효 2+ / 그 외 3+ 기절)' },
  { id: 'u_ammo', name: '탄약 보관함 (Ammo Cache)', icon: '', max: 1, isMarker: true, markerLabel: '탄약 보관함', desc: '드롭존 배치 · 1" 이내 아군 사격 시 턴당 1회 공격 주사위 1개 무료 리롤' },
  { id: 'u_light_barricade', name: '경엄폐 바리케이드 (×2)', icon: '', max: 0, desc: '배치 시 아군 구역에 경엄폐(Light) 바리케이드 2개 설치 (엄폐 방어 +1)' },
  { id: 'u_heavy_barricade', name: '중엄폐 바리케이드 (×1)', icon: '', max: 0, desc: '배치 시 아군 구역에 중엄폐(Heavy) 바리케이드 1개 설치 (은신 시 고지대 방어)' },
  { id: 'u_portable_barricade', name: '휴대용 바리케이드', icon: '', max: 0, desc: '1AP로 전진 이동 가능 · 26.12 패치: 바리케이드 내부에 위치해야 엄폐 인정' },
  { id: 'u_ladder', name: '전술 사다리 (×2)', icon: '', max: 0, desc: '지형 벽에 2개 설치 · 해당 위치 등반(Climb) 이동 비용을 1"으로 단축' },
  { id: 'u_razor_wire', name: '철조망 (Razor Wire)', icon: '', max: 0, desc: '지형에 설치 · 적이 통과하거나 넘을 때 추가 이동력 2" 소모 강제' },
  { id: 'u_mines', name: '지뢰 (Mines)', icon: '', max: 1, isMarker: true, markerLabel: '지뢰', desc: '아군 구역에 매설 · 적 모델이 2" 이내 진입 시 폭발해 D3+3 DMG 피해' },
  { id: 'u_comms', name: '통신 중계기 (Comms Device)', icon: '', max: 0, desc: '배치 시 3" 이내 아군 요원의 지원/명령/신호 액션 사거리 +3" 확장' }
];

const FACTION_PLOYS = {
  nemesis_claw: {
    strategy: [
      {
        id: 'nc_s1',
        name: '우리가 너희를 찾으러 왔다',
        eng: 'We Have Come For You',
        cp: 1,
        desc: '비용: 1 CP · 조건: 체력이 감소한 적(최대 W 미만) 근접 공격 시 · 효과: 근접 무기에 Lethal 5+ 부여 (교전 자동 반영).'
      },
      {
        id: 'nc_s2',
        name: '약자 포식',
        eng: 'Prey on the Weak',
        cp: 1,
        desc: '비용: 1 CP · 조건: 체력이 감소한 적(최대 W 미만) 사격·근접 공격 시 · 효과: 해당 무기에 Balanced(실패 1개 무료 리롤) 부여 (교전 자동 반영).'
      },
      {
        id: 'nc_s3',
        name: '살육의 본능',
        eng: 'Proclivity for Murder',
        cp: 1,
        desc: '비용: 1 CP · 조건: 통제 범위 내 적을 근접 처치한 직후 · 효과: 즉시 최대 3" 무료 재배치 또는 돌격 수행.'
      },
      {
        id: 'nc_s4',
        name: '어둠의 거주자',
        eng: 'Denizens of the Night',
        cp: 1,
        desc: '비용: 1 CP · 조건: 8" 초과 거리 경엄폐 1" 내 사격 피격 시 · 효과: 경엄폐도 어둠의 장막(차폐) 조건으로 적용 (교전 자동 반영).'
      }
    ],
    firefight: [
      {
        id: 'nc_f1',
        name: '잔혹한 매복',
        eng: 'Vicious Ambush',
        cp: 1,
        timing: '엄폐/차폐 상태 또는 활성화 첫 공격 시',
        desc: '비용: 1 CP · 조건: 사격·근접 공격 굴림 시 · 효과: Severe 부여(치명타 0개일 때 일반 성공 1개 치명 승격 · 교전 즉발 반영).'
      },
      {
        id: 'nc_f2',
        name: '어둠으로의 귀환',
        eng: 'Return to Darkness',
        cp: 1,
        timing: '아군 활성화 종료 시',
        desc: '비용: 1 CP · 조건: 적 시야 밖 또는 6" 초과 거리에서 활성화 종료 시 · 효과: 교전(Engage) 오더를 즉시 은신(Conceal)으로 전환.'
      },
      {
        id: 'nc_f3',
        name: '비열한 싸움꾼',
        eng: 'Dirty Fighter',
        cp: 1,
        timing: '근접전 해결 시작 시',
        desc: '비용: 1 CP · 조건: 근접전 해결 시작 단계 · 효과: 공격 시 근접 피해 +1 또는 방어 시 첫 피격 피해 -1 경감 (교전 즉발 반영).'
      },
      {
        id: 'nc_f4',
        name: '비인간적 야만성',
        eng: 'Inhuman Savagery',
        cp: 1,
        timing: '근접전 치명타 타격 시',
        desc: '비용: 1 CP · 조건: 근접전에서 치명타 확보 시 · 효과: 상대의 미해결 근접 성공 주사위 1개 즉시 제거 (교전 즉발 반영).'
      }
    ],
    equipment: [
      {
        id: 'nc_e1',
        name: '그리즐리 트로피 (Grisly Trophy)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아군 3" 이내 적이 사격·근접 공격 시 · 효과: 해당 적 무기의 공격 주사위 수(ATK) -1(최소 1 · 교전 자동 반영).'
      },
      {
        id: 'nc_e2',
        name: '플레이드 스킨 (Flayed Skin)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아군 2" 이내 적이 사격·근접·반격 시 · 효과: 상대가 공격 주사위 결과 1을 리롤 불가 (교전 자동 반영).'
      },
      {
        id: 'nc_e3',
        name: '체인 스네어 (Chain Snare)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택 · 조건: 통제 범위 내 적 후퇴(Fall Back) 시(TP당 1회) · 효과: 2D6(적 최대 W 높으면 1D6) 4+ 시 후퇴 차단.'
      },
      {
        id: 'nc_e4',
        name: '컴스 재머 (Comms Jammer)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아군 3" 이내 적 요원 존재 시 · 효과: 해당 적 요원의 APL 수치 증가 불가.'
      }
    ]
  },
  death_korps: {
    strategy: [
      {
        id: 'dk_s1',
        name: '공성전 (Siege Warfare)',
        eng: 'Siege Warfare',
        cp: 1,
        desc: '비용: 1 CP · 조건: 엄폐(Cover) 중인 적을 사격할 때 · 효과: 사격 무기에 Saturate(엄폐 무시) 및 Accurate 1 부여 (교전 자동 반영).'
      },
      {
        id: 'dk_s2',
        name: '참호 구축 (Dig In)',
        eng: 'Dig In',
        cp: 1,
        desc: '비용: 1 CP · 조건: 엄폐(Cover) 중인 아군이 사격 피격 시 · 효과: 방어 굴림 실패 주사위 1개 무료 리롤 (교전 자동 반영).'
      },
      {
        id: 'dk_s3',
        name: '전선 정리 (Clear the Line)',
        eng: 'Clear the Line',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 근접전(Fight/Retaliate) 공격 시 · 효과: 근접 무기에 Balanced(실패 1개 무료 리롤) 부여 (교전 자동 반영).'
      },
      {
        id: 'dk_s4',
        name: '초시계 돌격 (Chronometer)',
        eng: 'Chronometer',
        cp: 1,
        desc: '비용: 1 CP · 조건: TP 1 아군 첫 활성화 시 · 효과: 재배치(Reposition) 이동력 +1" 증가.'
      }
    ],
    firefight: [
      {
        id: 'dk_f1',
        name: '죽음으로 속죄',
        eng: 'In Death, Atonement',
        cp: 1,
        timing: '대기 중인 아군 전투불능(0W) 시',
        desc: '비용: 1 CP · 조건: 대기 중인 아군이 전투불능이 될 때 · 효과: 제거 전 즉시 1 AP 행동(사격·근접·미션 액션) 1회 수행.'
      },
      {
        id: 'dk_f2',
        name: '제병 협동',
        eng: 'Combined Arms',
        cp: 1,
        timing: '이번 TP 다른 아군이 쏜 적 재사격 시',
        desc: '비용: 1 CP · 조건: 이번 TP에 다른 아군이 사격한 적을 재사격할 때 · 효과: 해당 사격에 Relentless(실패 전부 무료 리롤) 부여 (교전 즉발 반영).'
      },
      {
        id: 'dk_f3',
        name: '고무적인 지휘',
        eng: 'Inspirational Leadership',
        cp: 1,
        timing: '워치마스터 활성화 시',
        desc: '비용: 1 CP · 조건: 워치마스터(또는 승계 컨피던트) 활성화 시 · 효과: 6" 이내 모든 아군에게 추가 근위병 명령 1종 전파.'
      },
      {
        id: 'dk_f4',
        name: '전쟁의 단련',
        eng: 'Hardened by War',
        cp: 1,
        timing: '아군 사격·근접 피격 시',
        desc: '비용: 1 CP · 조건: 아군이 공격 피해를 받을 때 · 효과: 이번 공격으로 받는 최종 피해 -1 경감(최소 1 · 교전 즉발 반영).'
      }
    ],
    equipment: [
      {
        id: 'dk_e1',
        name: '참호 삽 (Trench Shovels)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 엄폐(Cover) 중인 아군이 사격 피격 시 · 효과: 상대 무기의 Piercing 수치 -1 경감(최소 0 · 교전 자동 반영) 및 장애물 넘기 보조.'
      },
      {
        id: 'dk_e2',
        name: '복스 비드 (Comm-Beads)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 근위병 명령 하달 시 · 효과: 명령을 받은 아군 3" 이내 다른 아군에게도 명령 중계.'
      },
      {
        id: 'dk_e3',
        name: '교단 묵주 (Rosary)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택(전투당 1회) · 조건: 아군 사격 방어 굴림 시 · 효과: 방어 실패 주사위 1개를 일반 방어 성공으로 전환 (교전 버튼 연동).'
      },
      {
        id: 'dk_e4',
        name: '유산 탄창 (Hand-Me-Downs)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 라스건·볼트건 계열 무기로 6" 이내 사격 시 · 효과: 해당 사격에 Ceaseless(눈 1 리롤) 부여 (교전 자동/토글 반영).'
      }
    ]
  },
  tempestus_aquilons: {
    strategy: [
      {
        id: 'aq_s1',
        name: '강하 소탕 (Drop and Clear)',
        eng: 'Drop and Clear',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 6" 이내 적을 사격할 때(강하 투입 턴 포함) · 효과: 사격 무기에 Balanced(실패 1개 무료 리롤) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'aq_s2',
        name: '긴급 강하 (Hot Drop)',
        eng: 'Hot Drop',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 강하 투입 시 · 효과: 강하 마커 배치 및 강습 투입 거리 제한 완화.'
      },
      {
        id: 'aq_s3',
        name: '선봉 강습 (Vanguard)',
        eng: 'Vanguard',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군 이동·등반 시 · 효과: 경엄폐 넘기(Traverse) 추가 비용 무시 및 수직 하강 기동 보정.'
      },
      {
        id: 'aq_s4',
        name: '상공 관측 (Eye Above)',
        eng: 'Eye Above',
        cp: 1,
        desc: '비용: 1 CP · 조건: 강하 마커 6" 이내 적을 사격할 때 · 효과: 사격 무기에 Accurate 1 및 Seek Light(경엄폐 은신 간파) 부여 (교전 조건 토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'aq_f1',
        name: '폭풍 강습',
        eng: 'Tempestus',
        cp: 1,
        timing: '핫샷 무기 사격 시',
        desc: '비용: 1 CP · 조건: 핫샷 계열 무기로 사격할 때 · 효과: Piercing Crits 1 부여(이미 Piercing Crits 보유 시 Severe 부여 · 교전 즉발 반영).'
      },
      {
        id: 'aq_f2',
        name: '기습 공세',
        eng: 'Sudden Offensive',
        cp: 1,
        timing: '강하 투입 직후 활성화 시',
        desc: '비용: 1 CP · 조건: 강하 투입 직후 사격·근접 공격 시 · 효과: 해당 공격의 명중 요구치 +1 향상(최소 2+ · 교전 즉발 반영).'
      },
      {
        id: 'aq_f3',
        name: '좌표 수정',
        eng: 'Adjust Coordinates',
        cp: 1,
        timing: '강하 투입 직전',
        desc: '비용: 1 CP · 조건: 강하 투입 선언 직전 · 효과: 전장의 강하 마커 1개를 즉시 최대 3" 이동.'
      },
      {
        id: 'aq_f4',
        name: '전장의 후예',
        eng: 'Progeny of Conflict',
        cp: 1,
        timing: '아군 사격 피격 시',
        desc: '비용: 1 CP · 조건: 아군이 사격 공격을 받을 때 · 효과: 방어 주사위 1개를 일반 방어 성공(SAVE)으로 자동 확보 (교전 즉발 반영).'
      }
    ],
    equipment: [
      {
        id: 'aq_e1',
        name: '중력 낙하산 제어기 (Grav-chute Stabilisers)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 강하 투입 배치 시 · 효과: 고지대 착지 허용 및 강하 마커 4" 이내 정밀 배치.'
      },
      {
        id: 'aq_e2',
        name: '전술 조준경 (Target Augury)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 8" 이내 적을 사격할 때 · 효과: 해당 사격에 Seek Light(경엄폐 은신 간파) 부여 (교전 조건 토글 반영).'
      },
      {
        id: 'aq_e3',
        name: '고출력 핫샷 셀 (Hot-Shot Capacitors)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 핫샷 무기 사격 시 · 효과: 해당 사격의 일반 피해 +1 및 Lethal 5+ 부여 (교전 버튼 연동).'
      },
      {
        id: 'aq_e4',
        name: '강하 유도 비콘 (Drop Augury Beacon)',
        icon: '',
        max: 1,
        isMarker: true,
        markerLabel: '강하 비콘',
        desc: '비용: 장비 선택(전투당 1회) · 조건: 전장 배치 시 · 효과: 추가 강하 마커 1개 배치(마커 탭 자동 등록).'
      }
    ]
  },
  angels_of_death: {
    strategy: [
      {
        id: 'aod_s1',
        name: '두려움을 모르리라',
        eng: 'And They Shall Know No Fear',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 동안 아군 전원 · 효과: 부상(Injured) 명중·이동 페널티 및 APL 감소 1회 무시 (교전 자동 반영).'
      },
      {
        id: 'aod_s2',
        name: '데바스테이터 교리',
        eng: 'Devastator Doctrine',
        cp: 1,
        desc: '비용: 1 CP · 조건: 6" 초과 거리의 적 사격 시 · 효과: 사격 무기에 Accurate 1 부여 (교전 자동 반영).'
      },
      {
        id: 'aod_s3',
        name: '택티컬 교리',
        eng: 'Tactical Doctrine',
        cp: 1,
        desc: '비용: 1 CP · 조건: 6" 이내 적 사격 또는 볼트 무기 사격 시 · 효과: 사격 무기에 Balanced(실패 1개 무료 리롤) 부여 (교전 자동 반영).'
      },
      {
        id: 'aod_s4',
        name: '어썰트 교리',
        eng: 'Assault Doctrine',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 근접전(Fight/Retaliate) 공격 시 · 효과: 근접 무기에 Ceaseless(실패 눈 일괄 리롤) 부여 (교전 자동 반영).'
      }
    ],
    firefight: [
      {
        id: 'aod_f1',
        name: '적응 전술 (챕터 전술 변경)',
        eng: 'Adaptive Tactics',
        cp: 1,
        timing: '전략 페이즈 또는 아군 활성화 시',
        desc: '비용: 1 CP · 조건: 아군 활성화 또는 전략 페이즈 · 효과: 고정된 챕터 전술을 다른 전술(명사수/강인함/결투가)로 즉시 교체.'
      },
      {
        id: 'aod_f2',
        name: '초인적 생리학',
        eng: 'Transhuman Physiology',
        cp: 1,
        timing: '아군 사격 피격 시',
        desc: '비용: 1 CP · 조건: 아군이 사격 공격을 받을 때 · 효과: 상대 공격 치명타(Critical) 1개를 일반 명중으로 강등 (교전 즉발 반영).'
      },
      {
        id: 'aod_f3',
        name: '충격 강습',
        eng: 'Shock Assault',
        cp: 1,
        timing: '돌격 후 근접전 시',
        desc: '비용: 1 CP · 조건: 돌격(Charge) 후 근접 공격 시 · 효과: 근접 무기에 Severe 부여 및 타격 피해 +1 (교전 즉발 반영).'
      },
      {
        id: 'aod_f4',
        name: '복수의 분노',
        eng: 'Wrath of Vengeance',
        cp: 1,
        timing: '아군 반격(Counteract) 공격 시',
        desc: '비용: 1 CP · 조건: 반격(Counteract)으로 사격·근접 수행 시 · 효과: 해당 공격에 Balanced(실패 1개 무료 리롤) 부여 (교전 즉발 반영).'
      }
    ],
    equipment: [
      {
        id: 'aod_e1',
        name: '순결의 인장 (Purity Seals)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 사격·근접 공격에서 실패 주사위 2개 이상 시 · 효과: 실패 1개를 버리고 다른 실패 1개를 일반 성공으로 전환 (교전 버튼 연동).'
      },
      {
        id: 'aod_e2',
        name: '틸팅 실드 (Tilting Shields)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 근접전 피격 시(TP당 1회) · 효과: 상대의 첫 근접 치명타 피해를 일반 피해로 완화 (교전 자동/토글 반영).'
      },
      {
        id: 'aod_e3',
        name: '챕터 성유물 (Chapter Reliquaries)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 목표물·마커 통제 판정 시 · 효과: 아군이 경합 중인 목표물의 아군 APL 합계 +1 보정.'
      },
      {
        id: 'aod_e4',
        name: '오스펙스 (Auspex)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택(전투당 1회) · 조건: 8" 이내 적 사격 시 · 효과: 대상의 차폐(Obscured) 페널티 무시 (교전 조건 토글 반영).'
      }
    ]
  },
  deathwatch: {
    strategy: [
      {
        id: 'dw_s1',
        name: '임무 전술: 분노 (Furor)',
        eng: 'Mission Tactics: Furor',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군 사격 공격 시 · 효과: 사격 무기에 Ceaseless(실패 눈 일괄 리롤) 부여 (교전 자동 반영).'
      },
      {
        id: 'dw_s2',
        name: '임무 전술: 망치 (Malleus)',
        eng: 'Mission Tactics: Malleus',
        cp: 1,
        desc: '비용: 1 CP · 조건: 최대 체력 12W 이상 엘리트 적 공격 시 · 효과: 사격·근접 무기에 Severe(치명 0 시 일반 1개→치명 승격) 부여 (교전 자동 반영).'
      },
      {
        id: 'dw_s3',
        name: '임무 전술: 정화 (Purgatus)',
        eng: 'Mission Tactics: Purgatus',
        cp: 1,
        desc: '비용: 1 CP · 조건: 적 리더 또는 목표물 2" 이내 적 공격 시 · 효과: 사격·근접 무기에 Balanced(실패 1개 무료 리롤) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'dw_s4',
        name: '감시 요새 규율',
        eng: 'Watch Fortress Discipline',
        cp: 1,
        desc: '비용: 1 CP · 조건: 반격(Counteract) 또는 경계(Guard) 공격 시 · 효과: 명중 요구치 +1 향상(최소 2+) 및 부상 명중 페널티 무시 (교전 자동/토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'dw_f1',
        name: '추가 특수 탄약 (Extra SIA)',
        eng: 'Special Issue Ammunition',
        cp: 1,
        timing: '볼트 무기 사격 시',
        desc: '비용: 1 CP · 조건: 볼트 계열 무기 사격 시 · 효과: 팀에 선택된 SIA(Lethal 5+/Piercing Crits 1/Rending/Severe/Devastating 1) 즉시 추가 적용 (교전 즉발 반영).'
      },
      {
        id: 'dw_f2',
        name: '베테랑의 전우애',
        eng: 'Brotherhood of Veterans',
        cp: 1,
        timing: '다른 아군 3" 내 사격 피격·근접 시',
        desc: '비용: 1 CP · 조건: 다른 아군 3" 이내일 때 · 효과: 사격 방어 실패 1개 무료 리롤 또는 근접 공격 Balanced 부여 (교전 즉발 반영).'
      },
      {
        id: 'dw_f3',
        name: '초인적 생리학',
        eng: 'Transhuman Physiology',
        cp: 1,
        timing: '아군 사격 피격 시',
        desc: '비용: 1 CP · 조건: 아군이 사격 공격을 받을 때 · 효과: 상대 공격 치명타 1개를 일반 명중으로 강등 (교전 즉발 반영).'
      },
      {
        id: 'dw_f4',
        name: '이단심문소 처단',
        eng: 'Suffer Not the Alien',
        cp: 1,
        timing: '적 요원 처치 직후',
        desc: '비용: 1 CP · 조건: 아군이 적을 전투불능으로 만든 직후 · 효과: 즉시 무료 3" 대시 또는 미션 액션 1회 수행.'
      }
    ],
    equipment: [
      {
        id: 'dw_e1',
        name: '디지털 웨폰 (Digital Weapons)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 근접전 시작 시 · 효과: 상대에게 방어 무시 1 모탈 운드 선제 피해 적용 (교전 버튼 연동).'
      },
      {
        id: 'dw_e2',
        name: '오스펙스 어레이 (Auspex)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 8" 이내 적 사격 시 · 효과: 대상의 차폐(Obscured) 무시 및 Seek Light(경엄폐 은신 간파) 적용 (교전 조건 토글 반영).'
      },
      {
        id: 'dw_e3',
        name: '성역 탄약 파우치 (Sanctified Ammo)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택(전투당 1회) · 조건: 볼트 계열 무기 사격 시 · 효과: 해당 사격에 Saturate(엄폐 자동 방어 무시) 부여 (교전 버튼 연동).'
      },
      {
        id: 'dw_e4',
        name: '정화 인장 (Sanctified Seals)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택(전투당 1회) · 조건: 사격·근접 공격 실패 주사위 발생 시 · 효과: 실패 주사위 1개를 일반 성공(HIT)으로 전환 (교전 버튼 연동).'
      }
    ]
  },
  murderwing: {
    strategy: [
      {
        id: 'mw_s1',
        name: '상공의 공포 (Terror from Above)',
        eng: 'Terror from Above',
        cp: 1,
        desc: '비용: 1 CP · 조건: BOOST 이동을 마친 아군 3" 이내 적이 사격·근접 공격 시 · 효과: 해당 적의 명중 요구치 +1 악화 (교전 조건 토글 반영).'
      },
      {
        id: 'mw_s2',
        name: '랩터 강습 (Raptor Strike)',
        eng: 'Raptor Strike',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 활성화에 BOOST 도약 후 근접 공격 시 · 효과: 근접 무기에 Lethal 5+ 및 Balanced(실패 1개 무료 리롤) 부여 (교전 조건 토글 반영).'
      },
      {
        id: 'mw_s3',
        name: '워프 쇄도 (Warp Surge)',
        eng: 'Warp Surge',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군이 점프 팩 BOOST 이동 시 · 효과: BOOST 이동 거리 +1" 증가 및 지형 이동 페널티 무시.'
      },
      {
        id: 'mw_s4',
        name: '피의 갈증 (Bloodlust)',
        eng: 'Bloodlust',
        cp: 1,
        desc: '비용: 1 CP · 조건: 부상 상태(체력 절반 미만)의 적을 근접 공격할 때 · 효과: 근접 무기의 치명 피해(Crit DMG) +1 증가 (교전 자동 반영).'
      }
    ],
    firefight: [
      {
        id: 'mw_f1',
        name: '치고 빠지기 (Hit and Run)',
        eng: 'Hit and Run',
        cp: 1,
        timing: '아군 근접전 종료 직후',
        desc: '비용: 1 CP · 조건: 아군이 근접전을 마친 직후 · 효과: 점프 팩으로 즉시 최대 3" 무료 후퇴 또는 재배치 이탈.'
      },
      {
        id: 'mw_f2',
        name: '잔혹한 급강하',
        eng: 'Vicious Descent',
        cp: 1,
        timing: '고지대/BOOST 돌격 후 근접전 시작 시',
        desc: '비용: 1 CP · 조건: 고지대 또는 BOOST 돌격으로 근접전 진입 시 · 효과: 대상 적에게 즉시 방어 무시 D3 모탈 운드 선제 피해 (교전 즉발 반영).'
      },
      {
        id: 'mw_f3',
        name: '어둠의 서약 (Dark Pact)',
        eng: 'Dark Pact',
        cp: 1,
        timing: '공격 굴림 시',
        desc: '비용: 1 CP · 조건: 공격자 자해 1 DMG 감수 · 효과: 이번 공격에 Relentless(실패 전부 무료 리롤) 부여 (교전 즉발 반영).'
      },
      {
        id: 'mw_f4',
        name: '포식자의 도약',
        eng: 'Predatory Leap',
        cp: 1,
        timing: '적이 아군 3" 내 이동 종료 시',
        desc: '비용: 1 CP · 조건: 적이 아군 3" 이내에서 이동을 마칠 때 · 효과: 즉시 최대 3" 인터럽트 재배치 또는 돌격 수행.'
      }
    ],
    equipment: [
      {
        id: 'mw_e1',
        name: '워프 추진기 (Warp Thrusters)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 점프 팩 BOOST 이동 시 · 효과: 부상 이동 페널티 무시 및 도약 거리 +1" 증가.'
      },
      {
        id: 'mw_e2',
        name: '공포의 복스 그릴 (Terror Vox-Grille)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아군이 근접전 공격·방어 수행 시 · 효과: 상대의 근접 공격·반격 명중 요구치 +1 악화 (교전 자동 반영).'
      },
      {
        id: 'mw_e3',
        name: '톱니 발톱 (Rending Talons)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아군 근접 공격 굴림 시 · 효과: 근접 무기에 Rending(치명 1+ 시 일반 1개→치명 승격) 부여 (교전 자동 반영).'
      },
      {
        id: 'mw_e4',
        name: '저주받은 부적 (Cursed Talisman)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택(전투당 1회) · 조건: 카오스 로드 저주의 길 판정 실패 시 · 효과: 실패로 인한 자해(+1 DMG)를 0으로 무효화 (저주의 길 자동 연동).'
      }
    ]
  },
  celestian_insidiants: {
    strategy: [
      {
        id: 'ci_s1',
        name: '신앙의 방패 (Shield of Faith)',
        eng: 'Shield of Faith',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 사이킥(PSYCHIC) 또는 모탈 운드(Devastating) 피격 시 · 효과: 해당 피해에 5+ 고통 무시(FNP 5+) 부여 (교전 자동 반영).'
      },
      {
        id: 'ci_s2',
        name: '마녀 사냥꾼 (Witch Hunters)',
        eng: 'Witch Hunters',
        cp: 1,
        desc: '비용: 1 CP · 조건: 고무(INSPIRING) 상태 아군 공격 또는 PSYKER 적 공격 시 · 효과: 해당 무기에 Balanced(실패 1개 무료 리롤) 부여 (교전 자동 반영).'
      },
      {
        id: 'ci_s3',
        name: '정의로운 열정',
        eng: 'Righteous Fervour',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군 돌격 및 근접 공격 시 · 효과: 돌격 거리 +1" 증가 및 근접 첫 타격 피해 +1 증가 (교전 자동 반영).'
      },
      {
        id: 'ci_s4',
        name: '신성한 맹세 (Sacred Vows)',
        eng: 'Sacred Vows',
        cp: 1,
        desc: '비용: 1 CP · 조건: 목표물 2" 이내 아군 공격 시 · 효과: 고무(INSPIRING) 상태로 취급해 Severe(치명 0 시 일반 1개→치명 승격) 적용 (교전 조건 토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'ci_f1',
        name: '신성한 개입',
        eng: 'Divine Intervention',
        cp: 1,
        timing: '아군 사격 피격 시',
        desc: '비용: 1 CP · 조건: 아군 사격 방어 굴림 시 · 효과: 방어 실패 주사위 1개를 일반 방어 성공(SAVE)으로 즉시 전환 (교전 즉발 반영).'
      },
      {
        id: 'ci_f2',
        name: '순교자의 복수',
        eng: "Martyr's Vengeance",
        cp: 1,
        timing: '아군 전투불능 직후 6" 내 아군 공격 시',
        desc: '비용: 1 CP · 조건: 쓰러진 아군 6" 이내 아군이 사격·근접 공격 시 · 효과: 해당 공격에 Relentless(실패 전부 무료 리롤) 부여 (교전 즉발 반영).'
      },
      {
        id: 'ci_f3',
        name: '부정한 자 정화',
        eng: 'Purge the Unclean',
        cp: 1,
        timing: '화염/컨뎀너 사격 시',
        desc: '비용: 1 CP · 조건: 화염(플레이머) 또는 컨뎀너 무기로 사격 시 · 효과: 해당 사격에 Saturate(엄폐 무시) 및 Relentless(실패 전부 리롤) 부여 (교전 즉발 반영).'
      },
      {
        id: 'ci_f4',
        name: '순교의 영혼',
        eng: 'Spirit of the Martyr',
        cp: 1,
        timing: '고무(INSPIRING) 아군 전투불능(0W) 시',
        desc: '비용: 1 CP · 조건: 고무 상태 아군이 전투불능이 될 때 · 효과: 순교 축복을 6" 이내 아군 2명에게 동시 부여 또는 회복량 +1 보강.'
      }
    ],
    equipment: [
      {
        id: 'ci_e1',
        name: '성유물함 (Reliquary)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택(TP당 1회) · 조건: 아군이 공격 피해를 받을 때 · 효과: 성유물 신앙 가호(공격 성공 주사위 1개 피해 무시)와 연동해 핵심 피해 차단.'
      },
      {
        id: 'ci_e2',
        name: '축복받은 성수병 (Blessed Vial)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 1 AP 사용 시 · 효과: 아군 1명 체력 D3+1 회복 또는 독성·기절 상태 해제.'
      },
      {
        id: 'ci_e3',
        name: '은제 말뚝 탄약 (Silver-Tipped Stakes)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 컨뎀너 무기 사격 시 · 효과: 치명 피해 +1 증가(PSYKER 대상 시 Lethal 5+ 추가 · 교전 자동 반영).'
      },
      {
        id: 'ci_e4',
        name: '로자리우스 부적 (Rosarius Talisman)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택(전투당 1회) · 조건: 아군 사격 피격 시 · 효과: 상대 공격 치명타(Critical) 1개를 일반 명중으로 강등 (교전 버튼 연동).'
      }
    ]
  },
  spectre_squad: {
    strategy: [
      {
        id: 'sp_s1',
        name: '야전술 숙련 (Fieldcraft)',
        eng: 'Fieldcraft Mastery',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 전략 페이즈 선언 시 · 효과: 정예 야전술(Fieldcraft) 인터럽트 포인트 +1 즉시 추가 확보 (전략 발동 시 자동 반영).'
      },
      {
        id: 'sp_s2',
        name: '고스트 프로토콜 (Ghost Protocol)',
        eng: 'Ghost Protocol',
        cp: 1,
        desc: '비용: 1 CP · 조건: 엄폐(Cover) 뒤 은신(Conceal) 아군이 6" 초과 거리 사격 피격 시 · 효과: 해당 사격에 차폐(Obscured) 적용 (교전 자동/토글 반영).'
      },
      {
        id: 'sp_s3',
        name: '킬존 매복 (Kill Zone)',
        eng: 'Kill Zone Ambush',
        cp: 1,
        desc: '비용: 1 CP · 조건: 경계(Guard)·반격(Counteract) 또는 인터럽트 사격 시 · 효과: 사격 명중 요구치 +1 향상(최소 2+ · 교전 자동/토글 반영).'
      },
      {
        id: 'sp_s4',
        name: '협동 경계 (Overwatch)',
        eng: 'Coordinated Overwatch',
        cp: 1,
        desc: '비용: 1 CP · 조건: 복스-릴레이 비콘 6" 이내 아군 사격 시(증폭기 장착 시 9" 이내) · 효과: 사격 무기에 Balanced(실패 1개 무료 리롤) 부여 (교전 조건 토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'sp_f1',
        name: '신속 인터럽트',
        eng: 'Snap Interruption',
        cp: 1,
        timing: '적 요원 활성화 종료 시',
        desc: '비용: 1 CP · 조건: 적 요원 활성화가 끝난 직후 · 효과: 정예 야전술 포인트 소모 없이 대기 중인 아군 1명 즉시 인터럽트 수행.'
      },
      {
        id: 'sp_f2',
        name: '그림자 은신',
        eng: 'Fade into Shadow',
        cp: 1,
        timing: '아군 사격 직후',
        desc: '비용: 1 CP · 조건: 아군 요원이 사격을 마친 직후 · 효과: 즉시 은신(Conceal) 오더로 전환 및 최대 2" 엄폐 이동.'
      },
      {
        id: 'sp_f3',
        name: '관측수의 표식',
        eng: "Spotter's Mark",
        cp: 1,
        timing: '아군 사격 선언 시',
        desc: '비용: 1 CP · 조건: 아군이 적을 사격할 때 · 효과: 해당 사격에 Seek Light(경엄폐 은신 간파) 및 Accurate 1 부여 (교전 즉발 반영).'
      },
      {
        id: 'sp_f4',
        name: '전술적 이탈',
        eng: 'Tactical Disengage',
        cp: 1,
        timing: '근접 돌격 피격 후 생존 시',
        desc: '비용: 1 CP · 조건: 상대 근접전 직후 아군이 생존한 경우 · 효과: 즉시 최대 3" 무료 후퇴 이탈.'
      }
    ],
    equipment: [
      {
        id: 'sp_e1',
        name: '위장 그물 (Camo Netting)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 비콘 제외 아군이 엄폐(Cover) 중 사격 피격 시 · 효과: 엄폐 자동 방어 +1 자동 확보 및 상대 Saturate(엄폐 무시) 무효화 (교전 자동 반영).'
      },
      {
        id: 'sp_e2',
        name: '열상 조준경 (Thermal Scope)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 아군 사격 시 · 효과: 대상의 연막·차폐(Obscured) 페널티 완전 무시 (교전 버튼 연동).'
      },
      {
        id: 'sp_e3',
        name: '소음기 키트 (Silencer Kit)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 라스카빈·라스피스톨 계열 무기로 은신(Conceal) 상태 사격 시 · 효과: 해당 무기에 Silent(은신 사격 가능) 특성 부여 (교전 자동 반영).'
      },
      {
        id: 'sp_e4',
        name: '비콘 신호 증폭기 (Signal Booster)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 복스-릴레이 비콘 배치 시 · 효과: 비콘의 신호(APL+1) 및 협동 경계 지원 반경을 6"에서 9"로 확장.'
      }
    ]
  },
  kasrkin: {
    strategy: [
      {
        id: 'ks_s1',
        name: '섬멸 대형 (Elimination Pattern)',
        eng: 'Elimination Pattern',
        cp: 1,
        desc: '비용: 1 CP · 조건: 핫샷 계열 무기로 6" 이내 적 사격 시 · 효과: 사격 무기에 Piercing Crits 1 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'ks_s2',
        name: '신속 재배치 (Relocate)',
        eng: 'Relocate',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군이 대시(Dash) 이동 시 · 효과: 장애물 넘기(Traverse) 추가 이동 비용 무시.'
      },
      {
        id: 'ks_s3',
        name: '소탕 작전 (Clearance Sweep)',
        eng: 'Clearance Sweep',
        cp: 1,
        desc: '비용: 1 CP · 조건: 목표물 2" 이내 적을 사격할 때 · 효과: 사격 무기에 Balanced(실패 1개 무료 리롤) 부여 (교전 조건 토글 반영).'
      },
      {
        id: 'ks_s4',
        name: '엄호 후퇴 (Cover Retreat)',
        eng: 'Cover Retreat',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군이 후퇴(Fall Back) 액션 수행 시 · 효과: 후퇴 AP 비용을 2 AP에서 1 AP로 단축.'
      }
    ],
    firefight: [
      {
        id: 'ks_f1',
        name: '주도권 장악',
        eng: 'Seize the Initiative',
        cp: 1,
        timing: '선공 굴림 직후',
        desc: '비용: 1 CP · 조건: 선공(이니셔티브) 주사위 굴림 직후 · 효과: 선공 주사위 결과 +1 보정 또는 패배 시 1회 재굴림.'
      },
      {
        id: 'ks_f2',
        name: '표적 무력화',
        eng: 'Neutralise Target',
        cp: 1,
        timing: '부상 입은 적 사격 시',
        desc: '비용: 1 CP · 조건: 부상 상태(체력 절반 미만)의 적을 사격할 때 · 효과: 해당 사격에 Relentless(실패 전부 무료 리롤) 부여 (교전 즉발 반영).'
      },
      {
        id: 'ks_f3',
        name: '카디아는 버틴다!',
        eng: 'Cadia Stands!',
        cp: 1,
        timing: '아군 사격 피격 시',
        desc: '비용: 1 CP · 조건: 아군이 사격 공격을 받을 때 · 효과: 방어 주사위 1개를 일반 방어 성공(SAVE)으로 자동 확보 (교전 즉발 반영).'
      },
      {
        id: 'ks_f4',
        name: '추가 무술 숙련',
        eng: 'Tactical Flexibility',
        cp: 1,
        timing: '아군 사격·근접·피격 시',
        desc: '비용: 1 CP · 조건: 아군 교전 시 · 효과: 추가 무술 숙련(사격 Severe / 근접 피해 +1 / 받는 피해 -1) 1종을 즉시 중첩 적용 (교전 즉발 반영).'
      }
    ],
    equipment: [
      {
        id: 'ks_e1',
        name: '전술 손잡이 (Foregrip)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 핫샷 라스건 6" 이내 사격 또는 개머리판 근접 공격 시 · 효과: 해당 공격에 Balanced(실패 1개 무료 리롤) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'ks_e2',
        name: '고출력 캐패시터 (Hot-Shot Capacitors)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 핫샷 계열 무기 사격 시 · 효과: 해당 사격의 일반 피해 +1 증가 (교전 버튼 연동).'
      },
      {
        id: 'ks_e3',
        name: '카라페이스 방탄 패드 (Blast Padding)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: Blast 또는 Torrent 무기 사격 피격 시 · 효과: 방어 굴림 실패 주사위 1개 무료 리롤 (교전 자동 반영).'
      },
      {
        id: 'ks_e4',
        name: '장거리 복스 안테나 (Long-Range Vox)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 복스-트루퍼 전투 통신(APL+1) 사용 시 · 효과: 통신 지원 사거리를 전장 전체로 확장.'
      }
    ]
  },
  legionaries: {
    strategy: [
      {
        id: 'leg_s1',
        name: '피의 신께 피를 (코른)',
        eng: 'Blood for the Blood God',
        cp: 1,
        desc: '비용: 1 CP · 조건: 코른 낙인 아군이 근접전 공격 시 · 효과: 근접전 첫 타격 피해 +1 증가 (교전 자동 반영).'
      },
      {
        id: 'leg_s2',
        name: '완강함 (너글)',
        eng: 'Implacable',
        cp: 1,
        desc: '비용: 1 CP · 조건: 너글 낙인 아군이 사격 피격 시 · 효과: 상대 공격 치명타(Critical) 1개를 일반 명중으로 강등 (교전 자동 반영).'
      },
      {
        id: 'leg_s3',
        name: '수은의 속도 (슬라네쉬)',
        eng: 'Quicksilver Speed',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 슬라네쉬 낙인 아군 이동 시 · 효과: 이동력(M) +1" 추가 증가 (이동력 표시 자동 반영).'
      },
      {
        id: 'leg_s4',
        name: '에테르 방벽 (젠취)',
        eng: 'Aetheric Ward',
        cp: 1,
        desc: '비용: 1 CP · 조건: 젠취 낙인 아군이 사격 피격 시 · 효과: 방어 굴림 실패 주사위 1개 무료 리롤 (교전 자동 반영).'
      }
    ],
    firefight: [
      {
        id: 'leg_f1',
        name: '증오의 일격',
        eng: 'Hate-Fuelled Strike',
        cp: 1,
        timing: '근접전 공격 시',
        desc: '비용: 1 CP · 조건: 아군이 근접 공격 수행 시 · 효과: 근접 무기에 Lethal 5+ 부여 및 치명 피해(Crit DMG) +1 증가 (교전 즉발 반영).'
      },
      {
        id: 'leg_f2',
        name: '역겨운 복원력',
        eng: 'Sickening Resilience',
        cp: 1,
        timing: '너글 낙인 아군 피격 시',
        desc: '비용: 1 CP · 조건: 너글 낙인 아군이 피해 3 이상 피격 시 · 효과: 역겨운 활력(피해 -1 경감) 판정 기준을 5+에서 4+로 강화 (피격 판정 자동 반영).'
      },
      {
        id: 'leg_f3',
        name: '변화무쌍한 전술',
        eng: 'Mutable Tactics',
        cp: 1,
        timing: '아군 활성화 시작 시',
        desc: '비용: 1 CP · 조건: 아군 활성화 시작 시 · 효과: 아군 1명의 카오스 낙인 효과를 이번 TP 동안 다른 신의 낙인으로 전환.'
      },
      {
        id: 'leg_f4',
        name: '끝없는 유혈',
        eng: 'Unending Bloodshed',
        cp: 1,
        timing: '적 근접 처치 직후',
        desc: '비용: 1 CP · 조건: 아군이 적을 근접 처치한 직후 · 효과: 해당 아군 체력 D3 회복 및 즉시 최대 3" 무료 이동.'
      }
    ],
    equipment: [
      {
        id: 'leg_e1',
        name: '오염된 탄약 (Tainted Rounds)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 볼트 계열 무기 사격 시 · 효과: 해당 사격에 Lethal 5+ 및 치명 피해(Crit DMG) +1 부여 (교전 버튼 연동).'
      },
      {
        id: 'leg_e2',
        name: '수호 룬 갑옷 (Warded Armour)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택(전투당 1회) · 조건: 아군이 사격·사이킥 피격 시 · 효과: 상대 무기의 Piercing 수치 -1 경감(Piercing 1 무시 · 교전 버튼 연동).'
      },
      {
        id: 'leg_e3',
        name: '사악한 칼날 (Malefic Blade)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아군이 근접전 공격·반격 시 · 효과: 근접 무기 목록에 사악한 칼날(4A 3+ 4/5) 추가 프로필 자동 제공 (교전 무기 자동 연동).'
      },
      {
        id: 'leg_e4',
        name: '끔찍한 전리품 (Grisly Trophy)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 장착 요원 3" 이내 적 요원 존재 시 · 효과: 해당 적의 거점 점령 APL 합계 -1 압박.'
      }
    ]
  },
  plague_marines: {
    strategy: [
      {
        id: 'pm_s1',
        name: '전염 (Contagion)',
        eng: 'Contagion',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군 3" 이내 적이 사격·근접 공격 시 · 효과: 해당 적의 이동력 -2" 및 공격 명중 요구치 +1 악화 (교전 조건 토글 반영).'
      },
      {
        id: 'pm_s2',
        name: '파리 떼 구름 (Cloud of Flies)',
        eng: 'Cloud of Flies',
        cp: 1,
        desc: '비용: 1 CP · 조건: 지정 아군 주변 6" 초과 거리 사격 피격 시 · 효과: 해당 사격에 차폐(Obscured) 적용 (교전 조건 토글 반영).'
      },
      {
        id: 'pm_s3',
        name: '육중한 죽음 (Lumbering Death)',
        eng: 'Lumbering Death',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군 전원 · 효과: 부상(Injured) 명중·이동 페널티 무시 및 목표물 점령 APL 안정화 (교전 자동 반영).'
      },
      {
        id: 'pm_s4',
        name: '너글링 교란 (Nurglings)',
        eng: 'Nurglings',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 적 요원 1명 지정 시 · 효과: 대상 적의 다음 활성화 시 APL -1 또는 이동 방해.'
      }
    ],
    firefight: [
      {
        id: 'pm_f1',
        name: '치명적 맹독',
        eng: 'Virulent Poison',
        cp: 1,
        timing: '독성(Poison) 토큰 적 공격 시',
        desc: '비용: 1 CP · 조건: 독성(Poison) 토큰이 있는 적을 사격·근접 공격할 때 · 효과: 해당 공격에 Relentless(실패 전부 무료 리롤) 부여 (교전 즉발 반영).'
      },
      {
        id: 'pm_f2',
        name: '역겨운 저항',
        eng: 'Sickening Resilience',
        cp: 1,
        timing: '아군 피해 3 이상 피격 시',
        desc: '비용: 1 CP · 조건: 아군이 피해 3 이상을 받을 때 · 효과: 역겨운 강인함(피해 -1 경감) 판정 기준을 4+에서 3+로 강화 (피격 판정 자동 반영).'
      },
      {
        id: 'pm_f3',
        name: '부패 파열',
        eng: 'Poisonous Demise',
        cp: 1,
        timing: '아군 전투불능(0W) 시',
        desc: '비용: 1 CP · 조건: 아군이 전투불능이 될 때 · 효과: 쓰러진 위치 2" 이내 모든 적에게 D3 피해 및 독성(Poison) 토큰 자동 부여.'
      },
      {
        id: 'pm_f4',
        name: '할아버지의 은총',
        eng: "Grandfather's Gift",
        cp: 1,
        timing: '아군 활성화 시',
        desc: '비용: 1 CP · 조건: 아군 활성화 중 사용 시 · 효과: 아군 1명의 체력을 즉시 D3+1 회복.'
      }
    ],
    equipment: [
      {
        id: 'pm_e1',
        name: '역병 종 (Plague Bells)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 1 AP 사용 시 · 효과: 6" 이내 아군 이동력 +1" 증가.'
      },
      {
        id: 'pm_e2',
        name: '독성 분출구 (Poison Vents)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아군 2" 이내에서 적이 활성화 종료 시 · 효과: 해당 적에게 독성(Poison) 토큰 부여.'
      },
      {
        id: 'pm_e3',
        name: '부패 향로 (Blight Censers)',
        icon: '',
        max: 1,
        isMarker: true,
        markerLabel: '독성 연막',
        desc: '비용: 장비 선택(전투당 1회) · 조건: 전장 배치·사용 시 · 효과: 3" 반경 독성 연막 구역 형성(차폐 · 마커 탭 자동 등록).'
      },
      {
        id: 'pm_e4',
        name: '절망의 성상 (Icon of Despair)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아이콘 베어러 생존 시 6" 이내 아군 역겨운 강인함 판정 실패 시 · 효과: 역겨운 강인함 1D6 실패 시 1회 자동 리롤 지원 (피격 판정 자동 반영).'
      }
    ]
  },
  legion_of_the_damned: {
    strategy: [
      {
        id: 'lotd_s1',
        name: '망령의 전진 (Spectral Advance)',
        eng: 'Spectral Advance',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 아군 이동 시 · 효과: 벽과 지형을 유령처럼 통과(등반·넘기 이동 비용 무시)하며 이동.'
      },
      {
        id: 'lotd_s2',
        name: '파이로모티스 급증 (Pyromortis Surge)',
        eng: 'Pyromortis Surge',
        cp: 1,
        desc: '비용: 1 CP · 조건: 지정 아군 1명 공격 시 · 효과: 해당 요원의 파이로모티스 단계를 +1 높여 적용(4단계 도달 시 피해 +1/+1 · 교전 조건 토글 반영).'
      },
      {
        id: 'lotd_s3',
        name: '장막 너머에서 (From Beyond the Veil)',
        eng: 'From Beyond the Veil',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 현현(증원) 배치된 아군이 6" 이내 사격 시 · 효과: 사격 무기에 Balanced(실패 1개 무료 리롤) 부여 (교전 조건 토글 반영).'
      },
      {
        id: 'lotd_s4',
        name: '꺼지지 않는 불꽃 (Unquenchable Flame)',
        eng: 'Unquenchable Flame',
        cp: 1,
        desc: '비용: 1 CP · 조건: 화염(플레이머)·볼트 계열 무기 사격 시 · 효과: 사격 무기에 Saturate(엄폐 자동 방어 무시) 부여 (교전 자동 반영).'
      }
    ],
    firefight: [
      {
        id: 'lotd_f1',
        name: '유령 위상 회피',
        eng: 'Phantom Phase',
        cp: 1,
        timing: '아군 사격 피격 시',
        desc: '비용: 1 CP · 조건: 아군이 사격 공격을 받을 때 · 효과: 상대 무기의 Piercing 규칙을 완전히 무시하고 방어 주사위 3개 유지 (교전 즉발 반영).'
      },
      {
        id: 'lotd_f2',
        name: '작열하는 응징',
        eng: 'Searing Retribution',
        cp: 1,
        timing: '아군 피격·전투불능 시',
        desc: '비용: 1 CP · 조건: 아군이 6" 이내 적에게 피격되거나 전투불능이 될 때 · 효과: 공격한 적에게 즉시 방어 무시 D3 모탈 운드 화염 반격 (교전 즉발 안내/반영).'
      },
      {
        id: 'lotd_f3',
        name: '영혼불 탄약',
        eng: 'Soulfire Rounds',
        cp: 1,
        timing: '볼트 무기 사격 시',
        desc: '비용: 1 CP · 조건: 볼트 계열 무기로 사격할 때 · 효과: 해당 사격에 Devastating 1 및 Lethal 5+ 부여 (교전 즉발 반영).'
      },
      {
        id: 'lotd_f4',
        name: '공포의 현현',
        eng: 'Dread Apparition',
        cp: 1,
        timing: '현현 투입 직후',
        desc: '비용: 1 CP · 조건: 아군이 현현(증원) 배치된 직후 · 효과: 현현 지점 3" 이내 적 1명에게 기절(APL -1) 부여.'
      }
    ],
    equipment: [
      {
        id: 'lotd_e1',
        name: '지옥불 탄창 (Hellfire)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 볼트 계열 무기 사격 시 · 효과: 해당 사격에 Saturate 및 치명 피해(Crit DMG) +1 부여 (교전 버튼 연동).'
      },
      {
        id: 'lotd_e2',
        name: '해골 성유물 (Skull Reliquary)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아군 3" 이내 적이 근접 공격·반격 수행 시 · 효과: 상대의 근접 명중 요구치 +1 악화 (교전 자동 반영).'
      },
      {
        id: 'lotd_e3',
        name: '불타는 사슬 (Burning Chains)',
        icon: '',
        max: 1,
        desc: '비용: 장비 선택(전투당 1회) · 조건: 근접 교전 중인 적 후퇴(Fall Back) 시 · 효과: 해당 적의 후퇴 이동 차단.'
      },
      {
        id: 'lotd_e4',
        name: '망령 등불 (Spectral Brazier)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 아군 현현(증원) 배치 시 · 효과: 현현 투입 위치를 등불 보유 아군 4" 이내로 자유 지정.'
      }
    ]
  },
  exaction_squad: {
    strategy: [
      {
        id: 'ex_s1',
        name: '죄는 스스로 드러난다',
        eng: 'Guilt Reveals Itself',
        cp: 1,
        desc: '비용: 1 CP · 조건: 이번 TP 전략 페이즈 선언 시 · 효과: 적 요원 1명에게 즉시 정의의 표식(Punishing) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'ex_s2',
        name: '최종 칙령 (Terminal Decree)',
        eng: 'Terminal Decree',
        cp: 1,
        desc: '비용: 1 CP · 조건: 6" 이내 적을 샷건·샷피스톨로 사격할 때 · 효과: 해당 사격에 Balanced(실패 1개 무료 리롤) 부여 (교전 자동/토글 반영).'
      },
      {
        id: 'ex_s3',
        name: '정의 집행 (Dispense Justice)',
        eng: 'Dispense Justice',
        cp: 1,
        desc: '비용: 1 CP · 조건: 근접전 중 아군과 얽힌 적을 사격할 때 · 효과: 근접 중 사격 명중(+1) 페널티 완전 무시 (교전 자동 반영).'
      },
      {
        id: 'ex_s4',
        name: '엄격한 처벌 (Exact Punishment)',
        eng: 'Exact Punishment',
        cp: 1,
        desc: '비용: 1 CP · 조건: 아군이 반격(Counteract) 또는 경계(Guard) 사격 시 · 효과: 해당 사격에 Lethal 5+ 부여 (교전 자동/토글 반영).'
      }
    ],
    firefight: [
      {
        id: 'ex_f1',
        name: '처형 명령 (Execution Order)',
        eng: 'Execution Order',
        cp: 1,
        timing: '정의의 표식 적 공격 시',
        desc: '비용: 1 CP · 조건: 정의의 표식이 찍힌 적을 사격·근접 공격할 때 · 효과: 해당 공격에 Relentless(실패 전부 무료 리롤) 부여 (교전 즉발 반영).'
      },
      {
        id: 'ex_f2',
        name: '제국의 긴 팔',
        eng: 'Long Arm of the Imperium',
        cp: 1,
        timing: '컴뱃 샷건 사격 시',
        desc: '비용: 1 CP · 조건: 컴뱃 샷건 근거리 프로필 사격 시 · 효과: 근거리 사거리를 6"에서 9"로 확장 (교전 안내 반영).'
      },
      {
        id: 'ex_f3',
        name: '잔혹한 진압',
        eng: 'Brutal Subjugation',
        cp: 1,
        timing: '서브덕터/방패 근접 패리 시',
        desc: '비용: 1 CP · 조건: 아군이 근접 패리로 상대 주사위를 상쇄할 때 · 효과: 상쇄한 주사위 1개당 상대에게 방어 무시 1 모탈 운드 반사 (교전 즉발 반영).'
      },
      {
        id: 'ex_f4',
        name: '판결: 유죄',
        eng: 'Verdict: Guilty',
        cp: 1,
        timing: '적이 목표물/미션 액션 수행 시',
        desc: '비용: 1 CP · 조건: 적이 목표물·미션 액션을 수행할 때 · 효과: 대상 적에게 즉시 정의의 표식 부여 및 6" 이내 아군 1명 무료 경계 사격.'
      }
    ],
    equipment: [
      {
        id: 'ex_e1',
        name: '방패 섬광등 (Strobe-Light)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 6" 이내 적이 사격·근접 공격 시 · 효과: 상대 공격 명중 요구치 +1 악화 (교전 버튼 연동).'
      },
      {
        id: 'ex_e2',
        name: '수갑 & 구속구 (Manacles)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 근접 교전 중인 적 후퇴(Fall Back) 시 · 효과: 1D6 3+ 시 해당 적의 후퇴 이동 차단.'
      },
      {
        id: 'ex_e3',
        name: '처형자 산탄 (Executioner)',
        icon: '',
        max: 2,
        desc: '비용: 장비 선택(전투 중 2회) · 조건: 샷건 계열 무기 사격 시 · 효과: 해당 사격에 Seek Light 및 Piercing Crits 1 부여 (교전 버튼 연동).'
      },
      {
        id: 'ex_e4',
        name: '아비테스 확성기 (Loudhailer)',
        icon: '',
        max: 0,
        desc: '비용: 장비 선택 · 조건: 리더 6" 이내 적 요원 존재 시 · 효과: 해당 적의 거점 점령 APL 합계 -1 감소.'
      }
    ]
  }
};

// ============================================================================
// 팀별 플로이 · 장비 4종 · 정찰 필드 보장 헬퍼
// ============================================================================
function ensureTeamPloyFields(team) {
  if (!team) return;
  if (!Array.isArray(team.activeStratPloys)) team.activeStratPloys = [];
  if (!Array.isArray(team.usedFirefightPloys)) team.usedFirefightPloys = [];
  if (typeof team.equipLimit !== 'number' || team.equipLimit < 4) team.equipLimit = 4;
  if (!Array.isArray(team.selectedEquipIds)) team.selectedEquipIds = [];
  if (typeof team.scouting !== 'string') team.scouting = '';
  if (typeof team.freeStratPloy !== 'number') team.freeStratPloy = 0;
}

function getFactionPloyPack(fid) {
  return (fid && FACTION_PLOYS[fid]) ? FACTION_PLOYS[fid] : { strategy: [], firefight: [], equipment: [] };
}

function getAllEquipOptionsForTeam(teamKey) {
  const team = state && state.teams && state.teams[teamKey];
  const fPack = getFactionPloyPack(team && team.factionId);
  return { faction: fPack.equipment || [], universal: UNIVERSAL_EQUIPMENT };
}

function resetPloysForNewTp() {
  if (!state || !state.teams) return;
  ['my', 'enemy'].forEach(k => {
    const t = state.teams[k];
    if (!t) return;
    ensureTeamPloyFields(t);
    t.activeStratPloys = [];
    t.usedFirefightPloys = [];
    t.freeStratPloy = 0;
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
    rebuilt.push({
      id: def.id, name: def.name, icon: '',
      count: prev ? Math.min(def.max, prev.count) : def.max,
      max: def.max, desc: def.desc || '',
      isExplosive: !!def.isExplosive, isUtility: !!def.isUtility,
      isMarker: !!def.isMarker, markerLabel: def.markerLabel || '',
      isFaction: faction.some(f => f.id === def.id),
      passive: def.max === 0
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
  } else if (subType === 'frag') {
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 프래그 수류탄 투척 (Blast 2", 4A 4+ 2/4 · 잔여 ${item.count}/${item.max})`);
    saveState(); renderTokenHub(); renderTracker();
    toast(`프래그 수류탄 사용! (Blast 2", 4A 4+ 2/4 · 잔여 ${item.count}/${item.max})`);
  } else if (subType === 'krak') {
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 크랙 수류탄 투척 (Piercing 1, 4A 4+ 4/5 · 잔여 ${item.count}/${item.max})`);
    saveState(); renderTokenHub(); renderTracker();
    toast(`크랙 수류탄 사용! (Piercing 1, 4A 4+ 4/5 · 잔여 ${item.count}/${item.max})`);
  }
}

function useDeployableEquip(teamKey, eqId) {
  const team = state.teams[teamKey];
  if (!team || !Array.isArray(team.equip)) return;
  const item = team.equip.find(e => e.id === eqId);
  if (!item || item.count <= 0) return;
  pushUndo(`${item.name} 배치`);
  item.count = Math.max(0, item.count - 1);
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
        <span class="mono" style="font-size:11px;font-weight:900;color:${cnt===lim?'var(--emerald)':'var(--orange)'};">선택 현황: ${cnt} / ${lim}종 ${lim>4?'(정찰 +1 포함)':''}</span>
        <button type="button" class="btn btn-xs btn-ghost-cyan" onclick="applyQuickRecommendedEquip('${teamKey}')">추천 4종 자동</button>
      </div>
      ${faction.length ? `<div class="space-y-1"><div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">${esc(team.label)} 전용 장비 (4종)</div><div class="equip-pick-grid">${renderGrid(faction, true)}</div></div>` : ''}
      <div class="space-y-1"><div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">공용 장비 (Universal Equipment)</div><div class="equip-pick-grid">${renderGrid(universal, false)}</div></div>
    </div>`;
}

let equipPickerOpenInHub = false;

function renderEquipmentManagerTabHtml(tk) {
  const team = state.teams[tk];
  if (!team) return '';
  ensureTeamPloyFields(team);
  if (!Array.isArray(team.equip)) team.equip = defaultTeamEquip();
  const selCnt = team.selectedEquipIds.length, lim = team.equipLimit || 4;

  const listHtml = team.equip.length ? team.equip.map(eq => {
    const isPassive = eq.passive || eq.max === 0;
    let actionBtns = '';
    if (isPassive) actionBtns = `<span class="badge badge-cyan">상시/배치</span>`;
    else if (eq.isExplosive) {
      actionBtns = `<button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="useSpecialGrenade('${tk}','${eq.id}','frag')">프래그</button><button class="btn btn-xs btn-red" ${eq.count<=0?'disabled':''} onclick="useSpecialGrenade('${tk}','${eq.id}','krak')">크랙</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>`;
    } else if (eq.isUtility) {
      actionBtns = `<button class="btn btn-xs btn-cyan" ${eq.count<=0?'disabled':''} onclick="useSpecialGrenade('${tk}','${eq.id}','smoke')">연막</button><button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="useSpecialGrenade('${tk}','${eq.id}','stun')">섬광</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>`;
    } else if (eq.isMarker) {
      actionBtns = `<button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="useDeployableEquip('${tk}','${eq.id}')">배치 -1</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>`;
    } else {
      actionBtns = `<button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="adjustEquipCount('${tk}','${eq.id}',-1)">사용 -1</button><button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>`;
    }
    return `
      <div class="action-card ${!isPassive && eq.count===0 ? 'blocked' : ''}" style="padding:10px;">
        <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
          <div class="flex-1" style="min-width:150px;">
            <div style="font-weight:800;font-size:13px;color:#fff;">${esc(eq.name)} ${!isPassive ? `<span class="badge ${eq.count>0?'badge-emerald':'badge-soft-red'} mono">${eq.count} / ${eq.max}</span>` : ''} ${eq.isFaction ? '<span class="badge badge-orange">전용</span>' : ''}</div>
            <div style="font-size:10.5px;color:var(--muted);margin-top:2px;">${esc(eq.desc || '')}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">${actionBtns}${eq.custom ? `<button class="btn btn-xs btn-ghost-red" onclick="deleteCustomEquipment('${tk}','${eq.id}')">✕</button>` : ''}</div>
        </div>
      </div>`;
  }).join('') : `<div class="card text-center" style="font-size:12px;color:var(--dim);padding:16px;">선택된 장비가 없습니다. 아래 [장비 4종 선택]에서 고르세요.</div>`;

  return `
    <div class="seg-control">
      <button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="tokenHubState.equipTeam='my';renderTokenHub();">내 킬팀 장비</button>
      <button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="tokenHubState.equipTeam='enemy';renderTokenHub();">상대 팀 장비</button>
    </div>
    <div class="card space-y-2" style="padding:10px;border-color:rgba(245,158,11,0.5);">
      <div class="flex items-center justify-between gap-2">
        <div>
          <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">KT24 EQUIPMENT LOADOUT (4종 선택)</div>
          <div style="font-size:12px;font-weight:900;color:#fff;">공용 + ${esc(team.label)} 전용 장비 (${selCnt}/${lim}종)</div>
        </div>
        <button class="btn btn-xs ${equipPickerOpenInHub ? 'btn-orange' : 'btn-ghost-orange'}" onclick="equipPickerOpenInHub=!equipPickerOpenInHub;renderTokenHub();">${equipPickerOpenInHub ? '선택창 접기' : '장비 4종 선택'}</button>
      </div>
      ${equipPickerOpenInHub ? `<div style="border-top:1px solid var(--border);padding-top:8px;">${buildEquipPickerHtml(tk)}</div>` : ''}
    </div>
    <div class="space-y-2">${listHtml}</div>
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
// 전략/화력 플로이 발동 모달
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
    team.cp += (ploy.cp || 1);
    if (ployId === 'sp_s1') team.fieldcraft = Math.max(0, (team.fieldcraft || 0) - 1);
    saveState(); renderTracker();
    if (!document.getElementById('modal-strategy').classList.contains('hidden')) renderStrategyPhaseModal();
    if (!document.getElementById('modal-ploys').classList.contains('hidden')) renderPloyModal();
    if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat();
    toast(`전략 플로이 [${ploy.name}] 취소 (+${ploy.cp || 1} CP 환불)`);
    return;
  }

  const useFree = (team.freeStratPloy || 0) > 0;
  const cost = useFree ? 0 : (ploy.cp || 1);
  if (!useFree && team.cp < cost) { toastWarn(`CP가 부족합니다! (필요 ${cost} CP / 보유 ${team.cp} CP)`); return; }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} 전략 플로이 [${ploy.name}]`);
  if (useFree) team.freeStratPloy -= 1;
  else team.cp -= cost;
  team.activeStratPloys.push(ployId);
  if (ployId === 'sp_s1') team.fieldcraft = Math.min(9, (team.fieldcraft || 0) + 1);
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 전략 플로이: ${ploy.name} (${useFree ? '정찰 0 CP' : `-${cost} CP`})`);
  saveState(); renderTracker();
  if (!document.getElementById('modal-strategy').classList.contains('hidden')) renderStrategyPhaseModal();
  if (!document.getElementById('modal-ploys').classList.contains('hidden')) renderPloyModal();
  if (typeof syncPloysToActiveCombat === 'function') syncPloysToActiveCombat();
  toast(`전략 플로이 [${ploy.name}] 발동 (${useFree ? '정찰 무료 0 CP' : `-${cost} CP`})`);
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
  const cost = ploy.cp || 1;
  if (team.cp < cost) { toastWarn(`CP가 부족합니다! (필요 ${cost} CP / 보유 ${team.cp} CP)`); return; }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} 화력 플로이 [${ploy.name}]`);
  team.cp -= cost;
  if (!ploy.repeatable) team.usedFirefightPloys.push(ployId);
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 화력 플로이: ${ploy.name} (-${cost} CP)`);
  saveState(); renderTracker();
  if (!document.getElementById('modal-ploys').classList.contains('hidden')) renderPloyModal();
  if (ployId === 'aod_f1' && typeof openFactionLockModal === 'function') {
    closePloyModal();
    openFactionLockModal(teamKey, null, { isAdaptive: true });
  }
  if (typeof applyFirefightPloyToActiveCombat === 'function') {
    applyFirefightPloyToActiveCombat(teamKey, ployId, ploy);
  }
  toast(`화력 플로이 [${ploy.name}] 발동 (-${cost} CP · 잔여 ${team.cp} CP)`);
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
  document.getElementById('pl-sub').textContent = `${tk === 'my' ? 'MY TEAM' : 'OPPONENT'} // CP ${team.cp} · TP ${state.tp}`;
  document.getElementById('pl-title').textContent = `${team.label} 플로이 (Ploys)`;
  const stratList = fPack.strategy || [];
  const ffList = [...UNIVERSAL_FIREFIGHT_PLOYS, ...(fPack.firefight || [])];

  let listHtml = '';
  if (tab === 'strategy') {
    listHtml = `
      <div class="rule-alert-cyan" style="font-size:11px;line-height:1.45;">
        <b>전략 플로이 (Strategy Ploy):</b> 전략 페이즈에 선언하며 <b>이번 TP 끝까지</b> 지속됩니다.
        ${team.freeStratPloy > 0 ? `<div style="color:var(--emerald);font-weight:900;margin-top:3px;">정찰 보너스: 전략 플로이 ${team.freeStratPloy}회 무료(0 CP)!</div>` : ''}
      </div>
      ${stratList.length ? stratList.map(p => {
        const active = team.activeStratPloys.includes(p.id);
        return `<div class="ploy-card ${active ? 'active-strat' : ''}"><div class="flex items-center justify-between gap-2"><div style="min-width:0;"><div style="font-weight:900;font-size:13px;color:#fff;">${active ? '' : ''}${esc(p.name)}</div><div class="mono" style="font-size:9.5px;color:var(--dim);">${esc(p.eng)}</div></div><button class="btn btn-xs ${active ? 'btn-emerald' : 'btn-orange'} shrink-0" onclick="useStrategyPloy('${tk}','${p.id}')">${active ? '✓ 활성 중 (취소)' : (team.freeStratPloy > 0 ? '발동 (0 CP)' : `발동 (-${p.cp} CP)`)}</button></div><div style="font-size:11.5px;color:#cbd5e1;margin-top:5px;line-height:1.45;">${esc(p.desc)}</div></div>`;
      }).join('') : `<div class="card text-center" style="font-size:12px;color:var(--dim);padding:16px;">등록된 팩션 전략 플로이가 없습니다.</div>`}`;
  } else {
    listHtml = `
      <div class="rule-alert" style="font-size:11px;line-height:1.45;"><b>화력 플로이 (Firefight Ploy):</b> 화력 페이즈 중 조건이 충족된 순간 즉발 사용합니다. (팩션 TP당 1회 · 지휘 리롤 반복 가능)</div>
      ${ffList.map(p => {
        const used = !p.repeatable && team.usedFirefightPloys.includes(p.id);
        return `<div class="ploy-card ${used ? 'used-ff' : ''}"><div class="flex items-center justify-between gap-2"><div style="min-width:0;"><div class="flex items-center gap-1" style="flex-wrap:wrap;"><span style="font-weight:900;font-size:13px;color:#fff;">${p.repeatable ? '↻ ' : ''}${esc(p.name)}</span>${p.repeatable ? '<span class="badge badge-cyan">공용 · 반복 가능</span>' : ''}</div><div class="mono" style="font-size:9.5px;color:var(--orange);margin-top:1px;">타이밍: ${esc(p.timing)}</div></div><button class="btn btn-xs ${used ? '' : 'btn-orange'} shrink-0" ${used ? 'disabled' : ''} onclick="useFirefightPloy('${tk}','${p.id}')">${used ? '이번 TP 사용됨' : `사용 (-${p.cp} CP)`}</button></div><div style="font-size:11.5px;color:#cbd5e1;margin-top:5px;line-height:1.45;">${esc(p.desc)}</div></div>`;
      }).join('')}`;
  }

  document.getElementById('pl-body').innerHTML = `
    <div class="seg-control">
      <button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="ployModalCtx.teamKey='my';renderPloyModal();">내 킬팀 (CP ${state.teams.my.cp})</button>
      <button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="ployModalCtx.teamKey='enemy';renderPloyModal();">상대 팀 (CP ${state.teams.enemy.cp})</button>
    </div>
    <div class="pack-seg">
      <button type="button" class="${tab==='firefight'?'active-2025':''}" onclick="ployModalCtx.tab='firefight';renderPloyModal();">화력 플로이 (${ffList.length})</button>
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
  const tk = strategyPloyTabTeam || 'my';
  const team = state.teams[tk];
  ensureTeamPloyFields(team);
  const fPack = getFactionPloyPack(team.factionId);
  const list = fPack.strategy || [];
  return `
    <div class="space-y-2">
      <div class="seg-control">
        <button type="button" class="seg-btn ${tk==='my'?'active-cyan':''}" style="min-height:32px;font-size:11px;" onclick="strategyPloyTabTeam='my';renderStrategyPhaseModal();">내 팀 (CP ${state.teams.my.cp}${state.teams.my.freeStratPloy>0?' · 무료1':''})</button>
        <button type="button" class="seg-btn ${tk==='enemy'?'active-orange':''}" style="min-height:32px;font-size:11px;" onclick="strategyPloyTabTeam='enemy';renderStrategyPhaseModal();">상대 (CP ${state.teams.enemy.cp}${state.teams.enemy.freeStratPloy>0?' · 무료1':''})</button>
      </div>
      ${list.length ? `<div class="space-y-1">${list.map(p => {
        const active = team.activeStratPloys.includes(p.id);
        return `<div class="ploy-mini-row ${active ? 'active-strat' : ''}"><div class="flex-1" style="min-width:0;"><div style="font-weight:800;font-size:11.5px;color:#fff;">${active ? '' : ''}${esc(p.name)}</div><div style="font-size:10px;color:#cbd5e1;line-height:1.35;">${esc(p.desc)}</div></div><button type="button" class="btn btn-xs ${active ? 'btn-emerald' : 'btn-ghost-orange'} shrink-0" style="min-height:28px;" onclick="useStrategyPloy('${tk}','${p.id}')">${active ? '✓ 활성' : (team.freeStratPloy > 0 ? '0 CP' : '-1 CP')}</button></div>`;
      }).join('')}</div>` : `<button type="button" class="btn btn-sm btn-ghost-cyan w-full" onclick="spendStrategyPloyCp('${tk}')">공용 전략 플로이 (-1 CP · 현 ${team.cp})</button>`}
    </div>`;
}

// ============================================================================
// 일반 대전 전투 준비 3단계 (장비 4종 · 미션/Primary · 정찰)
// ============================================================================
let preGameCtx = { step: 1, teamKey: 'my' };

function openPreGameModal(startStep = 1) {
  ensureTeamPloyFields(state.teams.my);
  ensureTeamPloyFields(state.teams.enemy);
  preGameCtx = { step: startStep, teamKey: 'my' };
  document.getElementById('modal-pregame').classList.remove('hidden');
  renderPreGameModal();
}
function closePreGameModal() { document.getElementById('modal-pregame').classList.add('hidden'); }
function skipPreGameToStrategy() { state.preGameDone = true; saveState(); closePreGameModal(); openStrategyPhaseModal(false, { isTp1Start: true }); }

function pickTeamScouting(teamKey, opt) {
  const team = state.teams[teamKey];
  if (!team) return;
  ensureTeamPloyFields(team);
  team.scouting = (team.scouting === opt) ? '' : opt;
  team.equipLimit = (team.scouting === 'equip') ? 5 : 4;
  if (team.selectedEquipIds.length > team.equipLimit) {
    team.selectedEquipIds = team.selectedEquipIds.slice(0, team.equipLimit);
    syncTeamEquipFromSelected(teamKey);
  }
  team.freeStratPloy = (team.scouting === 'ploy') ? 1 : 0;
  saveState(); renderPreGameModal();
  const labels = { reposition: '3" 무료 전진', equip: '장비 +1 (5종 확장)', ploy: 'TP 1 무료 전략 플로이 (0 CP)', infiltrate: '오더 즉시 변경' };
  if (team.scouting) toast(`${teamKey==='my'?'내 킬팀':'상대 팀'} 정찰: ${labels[team.scouting]}`);
}

function finishPreGameAndStartTp1() {
  state.preGameDone = true;
  addBattleLog('전투 준비 완료 (장비·미션·정찰 확정) → TP 1 시작');
  saveState(); closePreGameModal(); renderTracker();
  openStrategyPhaseModal(false, { isTp1Start: true });
}

function renderPreGameModal() {
  const step = preGameCtx.step || 1, tk = preGameCtx.teamKey || 'my';
  const myT = state.teams.my, enT = state.teams.enemy;
  ensureTeamPloyFields(myT); ensureTeamPloyFields(enT);
  const curPack = getActiveOpsPack(), curCrit = getActiveCritOp();
  const myPrim = !!(myT.scores && myT.scores.primaryLocked);

  const stepTabsHtml = `<div class="ctrl-tabs"><button class="ctrl-tab ${step===1?'active':''}" onclick="preGameCtx.step=1;renderPreGameModal();">1. 장비 (${myT.selectedEquipIds.length}/${myT.equipLimit})</button><button class="ctrl-tab ${step===2?'active':''}" onclick="preGameCtx.step=2;renderPreGameModal();">2. 미션 ${curCrit&&myPrim?'✓':''}</button><button class="ctrl-tab ${step===3?'active':''}" onclick="preGameCtx.step=3;renderPreGameModal();">3. 정찰 ${myT.scouting?'✓':''}</button></div>`;
  let bodyHtml = '';
  if (step === 1) {
    bodyHtml = `<div class="seg-control"><button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="preGameCtx.teamKey='my';renderPreGameModal();">내 킬팀 (${myT.selectedEquipIds.length}/${myT.equipLimit})</button><button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="preGameCtx.teamKey='enemy';renderPreGameModal();">${state.npoMode?'NPO':'상대 팀'} (${enT.selectedEquipIds.length}/${enT.equipLimit})</button></div>${buildEquipPickerHtml(tk)}`;
  } else if (step === 2) {
    const mySc = myT.scores || defaultTeamScores();
    bodyHtml = `
      <div class="card space-y-2" style="padding:11px;">
        <div class="flex items-center justify-between gap-2"><span class="mono" style="font-size:10.5px;color:var(--emerald);font-weight:800;">미션 팩 (${esc(curPack.short)})</span><div class="flex gap-1">${['2024','2025','2026'].map(pid => `<button type="button" class="btn btn-xs ${curPack.id===pid?'btn-emerald':''}" style="min-height:26px;" onclick="setMissionPack('${pid}');renderPreGameModal();">${pid}</button>`).join('')}</div></div>
        <select onchange="selectCritOp(this.value);renderPreGameModal();" style="min-height:38px;font-size:12.5px;font-weight:800;"><option value="">-- Crit Op 미션 선택 --</option>${curPack.critOps.map(c => `<option value="${c.id}" ${curCrit&&curCrit.id===c.id?'selected':''}>${c.code}. ${esc(c.name)}</option>`).join('')}</select>
        ${curCrit ? `<div style="font-size:11px;color:#cbd5e1;line-height:1.45;">• ${esc(curCrit.controlRule)}</div>` : ''}
      </div>
      <div class="primary-lock-card space-y-2">
        <div class="flex items-center justify-between gap-2"><span class="mono" style="font-size:10.5px;color:#e9d5ff;font-weight:900;">내 팀 Primary Op 비공개 잠금</span><span class="badge ${mySc.primaryLocked?'badge-emerald':'badge-orange'}">${mySc.primaryLocked ? '잠금 완료' : '미잠금'}</span></div>
        ${!mySc.primaryLocked ? `<div class="grid-3">${[['crit','Crit Op'],['tac','Tac Op'],['kill','Kill Op']].map(([code, nm]) => `<button type="button" class="btn btn-xs ${mySc.primary===code?'btn-orange':''}" onclick="selectTeamPrimaryOp('my','${code}');renderPreGameModal();">${nm}</button>`).join('')}</div><button class="btn btn-sm btn-emerald w-full" ${!mySc.primary?'disabled':''} onclick="lockTeamPrimaryOp('my');renderPreGameModal();">선택한 Primary Op 비공개 잠금</button>` : `<div style="font-size:11.5px;color:#a7f3d0;font-weight:800;">내 킬팀 Primary Op가 비공개로 안전하게 잠겼습니다.</div>`}
      </div>
      <button class="btn btn-sm btn-ghost-cyan w-full" onclick="closePreGameModal();openTokenHub('mission');">Tac Op 카드 · 상대 Primary Op 상세 설정 열기 →</button>`;
  } else {
    const opts = [
      { id: 'reposition', icon: '', title: '3" 무료 전진', desc: '배치된 요원 1명이 TP 1 시작 전 무료 3" 재배치' },
      { id: 'equip', icon: '', title: '장비 +1 추가', desc: '장비 선택 상한이 4종 → 5종으로 즉시 확장' },
      { id: 'ploy', icon: '', title: '무료 전략 플로이', desc: 'TP 1 전략 페이즈에서 전략 플로이 1회 0 CP' },
      { id: 'infiltrate', icon: '', title: '오더 즉시 변경', desc: 'TP 1 첫 활성화 시 요원 1명의 오더 유연 변경' }
    ];
    const renderScoutBox = (teamK, title, badgeCls) => {
      const t = state.teams[teamK];
      return `<div class="card space-y-2" style="padding:10px;"><div class="flex items-center justify-between"><span class="badge ${badgeCls}">${title}</span><span class="mono" style="font-size:10.5px;color:var(--muted);">${t.scouting ? '선택 완료' : '택 1'}</span></div><div class="grid-2">${opts.map(o => `<button type="button" class="equip-pick-card ${t.scouting===o.id?'picked':''}" onclick="pickTeamScouting('${teamK}','${o.id}')"><div style="font-weight:900;font-size:12px;color:#fff;">${o.icon} ${o.title}</div><div style="font-size:10px;color:var(--muted);margin-top:2px;line-height:1.35;">${o.desc}</div></button>`).join('')}</div></div>`;
    };
    bodyHtml = `<div class="rule-alert-cyan" style="font-size:11px;line-height:1.45;"><b>정찰 (Scouting):</b> 모델 배치 직후 각 팀이 정찰 옵션 1개를 선택합니다.</div>${renderScoutBox('my', '내 킬팀 정찰', 'badge-cyan')}${!state.npoMode ? renderScoutBox('enemy', '상대 팀 정찰', 'badge-orange') : ''}`;
  }
  document.getElementById('pg-body').innerHTML = `${stepTabsHtml}<div class="space-y-2 mt-2">${bodyHtml}</div>`;
  const foot = document.getElementById('pg-foot');
  foot.innerHTML = step < 3
    ? `<div class="grid-2"><button class="btn btn-sm" onclick="skipPreGameToStrategy()">바로 TP 1 선공 »</button><button class="btn btn-emerald" onclick="preGameCtx.step=${step+1};renderPreGameModal();">다음 단계 (${step+1}/3) →</button></div>`
    : `<div class="grid-2">${myT.scouting === 'equip' && myT.selectedEquipIds.length < 5 ? `<button class="btn btn-sm btn-orange" onclick="preGameCtx.step=1;preGameCtx.teamKey='my';renderPreGameModal();">추가 장비 고르기 (4→5)</button>` : `<button class="btn btn-sm" onclick="preGameCtx.step=1;renderPreGameModal();">← 장비 다시 보기</button>`}<button class="btn btn-emerald" onclick="finishPreGameAndStartTp1()">준비 완료 · TP 1 선공 →</button></div>`;
}

// ============================================================================
// 3단계: 출격 전 고정 팝업 (엔젤스 오브 데스 · 리저너리) & 후발 팩션 기믹 엔진
// ============================================================================
const CHAOS_MARKS = [
  { id: 'khorne', name: '코른', icon: '', color: '#ef4444', short: '근접 치명 승격(Severe)' },
  { id: 'nurgle', name: '너글', icon: '', color: '#65a30d', short: '피해3+ 시 5+ 경감(-1)' },
  { id: 'slaanesh', name: '슬라네쉬', icon: '', color: '#ec4899', short: '이동력 +1" (M 7")' },
  { id: 'tzeentch', name: '젠취', icon: '', color: '#06b6d4', short: '사격 치명 승격(Severe)' },
  { id: 'undivided', name: '언디바이디드', icon: '', color: '#a855f7', short: '공격 주사위 1개 리롤' }
];
const AOD_CHAPTER_TACTICS = [
  { id: '명사수 (Sharpshooter)', icon: '', desc: '사격 공격에서 실패한 주사위 1개 무료 리롤' },
  { id: '강인함 (Hardy)', icon: '', desc: '사격 방어 주사위 눈 5+도 치명타 방어(CRIT) 판정' },
  { id: '결투가 (Dueller)', icon: '', desc: '근접 실패 1개 무료 리롤 · 패리 1회로 일반 2개 상쇄' }
];

function getChaosMarkInfo(markId) { return CHAOS_MARKS.find(m => m.id === markId) || null; }
function getEffectiveSv(op) {
  if (!op) return '3+';
  const baseSv = op.sv || '3+';
  if (op.tplKey === 'ex_proctor' || String(op.name || '').includes('프록터')) {
    const loadout = (op.slots || []).find(s => s.id === 'loadout');
    if (loadout && loadout.selected === 'shield') return '3+';
  }
  return baseSv;
}
function getEffectiveMove(op) {
  if (!op) return '6"';
  const base = parseInt(String(op.m || '6"').match(/\d+/)?.[0] || '6', 10);
  let bonus = (op.chaosMark === 'slaanesh' ? 1 : 0);
  if (op.chaosMark === 'slaanesh' && typeof state !== 'undefined' && state && state.teams) {
    const ownerTeam = ['my', 'enemy'].map(k => state.teams[k]).find(t => t && Array.isArray(t.operatives) && t.operatives.some(o => o.id === op.id));
    if (ownerTeam && Array.isArray(ownerTeam.activeStratPloys) && ownerTeam.activeStratPloys.includes('leg_s3')) bonus += 1;
  }
  return `${base + bonus}"`;
}
function getPyromortisStage(op) {
  if (!op || !op.triggers || !Array.isArray(op.triggers.tags)) return 0;
  const tags = op.triggers.tags;
  if (!tags.some(t => String(t).includes('파이로모티스'))) return 0;
  const baseTp = Math.min(4, Math.max(1, (state && state.tp) || 1));
  let bonus = 0;
  if (tags.includes('파이로모티스+1')) bonus += 1;
  if (op.statusTags && op.statusTags.aura) bonus += 1;
  return Math.min(4, baseTp + bonus);
}
function getPyromortisDesc(stage) {
  if (stage >= 4) return 'APL 3 · 2회 공격 · DMG +1/+1';
  if (stage === 3) return 'APL 3 · 2회 사격/근접';
  if (stage === 2) return 'APL 3 자동 강화';
  return '1단계 (기본)';
}
function toggleManifested(id, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  o.manifested = !o.manifested;
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${o.name} ${o.manifested ? '전장 현현(투입) 완료' : '현현 대기로 전환'}`);
  saveState(); renderTracker();
  if (opControlCtx && opControlCtx.opId === o.id) renderOpControlModal();
  toast(o.manifested ? `${o.name} 전장 현현(투입) 완료!` : `${o.name} 현현 대기 상태로 전환`);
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
  const fid = team.factionId;
  const draftTactic = team.ruleOption || AOD_CHAPTER_TACTICS[0].id;
  const draftMarks = {};
  if (fid === 'legionaries') (team.operatives || []).forEach(op => { draftMarks[op.id] = op.chaosMark || 'nurgle'; });
  factionLockCtx = { teamKey, fid, onDone, isAdaptive: !!(opts && opts.isAdaptive), draftTactic, draftMarks };
  document.getElementById('modal-faction-lock').classList.remove('hidden');
  renderFactionLockModal();
}
function setFactionLockTactic(tacticId) { if (!factionLockCtx) return; factionLockCtx.draftTactic = tacticId; renderFactionLockModal(); }
function setFactionLockMark(opId, markId) { if (!factionLockCtx) return; factionLockCtx.draftMarks[opId] = markId; renderFactionLockModal(); }
function applyBatchChaosMarks(preset) {
  if (!factionLockCtx) return;
  const team = state.teams[factionLockCtx.teamKey]; if (!team) return;
  (team.operatives || []).forEach(op => {
    if (preset === 'mix') {
      if (/초즌|챔피언|어노인티드|부처|슈라이브/.test(op.name)) factionLockCtx.draftMarks[op.id] = 'khorne';
      else if (/애콜라이트|거너|헤비/.test(op.name)) factionLockCtx.draftMarks[op.id] = 'tzeentch';
      else factionLockCtx.draftMarks[op.id] = 'nurgle';
    } else factionLockCtx.draftMarks[op.id] = preset;
  });
  renderFactionLockModal();
}
function renderFactionLockModal() {
  if (!factionLockCtx) return;
  const { teamKey, fid, isAdaptive, draftTactic, draftMarks } = factionLockCtx;
  const team = state.teams[teamKey], body = document.getElementById('fl-body'), foot = document.getElementById('fl-foot');

  if (fid === 'angels_of_death') {
    document.getElementById('fl-sub').textContent = isAdaptive ? 'ADAPTIVE TACTICS // 챕터 전술 교체' : `ANGELS OF DEATH // ${teamKey === 'my' ? '내 킬팀' : '상대 팀'} 출격 전 고정`;
    document.getElementById('fl-title').textContent = isAdaptive ? '적응 전술: 챕터 전술 변경' : '챕터 전술 선택 및 잠금';
    body.innerHTML = `<div class="rule-alert-cyan" style="font-size:11.5px;line-height:1.45;"><b>공식 규칙:</b> 챕터 전술은 전투 시작 전 확정하면 임의 변경 불가합니다. (교체 시 화력 플로이 <b>[적응 전술 -1 CP]</b> 사용)</div><div class="space-y-2">${AOD_CHAPTER_TACTICS.map(t => { const sel = draftTactic === t.id; return `<button type="button" class="equip-pick-card ${sel ? 'picked' : ''}" onclick="setFactionLockTactic('${jsStr(t.id)}')"><div class="flex items-center justify-between gap-2"><span style="font-weight:900;font-size:13.5px;color:#fff;">${t.icon} ${esc(t.id)}</span><span class="badge ${sel ? 'badge-emerald' : ''}">${sel ? '✓ 선택됨' : '선택'}</span></div><div style="font-size:11.5px;color:#cbd5e1;margin-top:4px;">${esc(t.desc)}</div></button>`; }).join('')}</div>`;
    foot.innerHTML = `<button class="btn btn-emerald w-full" style="min-height:46px;font-size:14px;" onclick="confirmFactionLockModal()">[${esc(draftTactic.split(' ')[0])}] 챕터 전술 확정 및 잠금 →</button>`;
  } else {
    document.getElementById('fl-sub').textContent = `LEGIONARIES // ${teamKey === 'my' ? '내 킬팀' : '상대 팀'} 모델별 고정`;
    document.getElementById('fl-title').textContent = '카오스의 낙인 지정 및 잠금';
    body.innerHTML = `<div class="rule-alert" style="font-size:11.5px;line-height:1.45;"><b>공식 규칙:</b> 각 리저너리 요원에게 카오스의 낙인 1종을 고정 부여합니다.</div><div class="grid-3"><button type="button" class="btn btn-xs btn-ghost-emerald" onclick="applyBatchChaosMarks('nurgle')">전원 너글</button><button type="button" class="btn btn-xs btn-ghost-red" onclick="applyBatchChaosMarks('khorne')">전원 코른</button><button type="button" class="btn btn-xs btn-ghost-orange" onclick="applyBatchChaosMarks('mix')">★ 추천 혼합</button></div><div class="space-y-2">${(team.operatives || []).map(op => { const curM = draftMarks[op.id] || 'nurgle', info = getChaosMarkInfo(curM); return `<div class="card space-y-2" style="padding:9px 10px;"><div class="flex items-center justify-between gap-2"><span style="font-weight:900;font-size:12.5px;color:#fff;" class="truncate">${esc(op.name)}</span><span class="badge mono" style="border-color:${info.color}88;color:${info.color};">${info.icon} ${info.name} · ${info.short}</span></div><div class="flex gap-1" style="flex-wrap:wrap;">${CHAOS_MARKS.map(mk => `<button type="button" class="btn btn-xs ${curM===mk.id?'btn-orange':''}" style="min-height:28px;padding:2px 7px;" onclick="setFactionLockMark('${op.id}','${mk.id}')">${mk.icon} ${mk.name}</button>`).join('')}</div></div>`; }).join('')}</div>`;
    foot.innerHTML = `<button class="btn btn-emerald w-full" style="min-height:46px;font-size:14px;" onclick="confirmFactionLockModal()">요원 ${(team.operatives||[]).length}명 카오스 낙인 확정 및 잠금 →</button>`;
  }
}
function confirmFactionLockModal() {
  if (!factionLockCtx) return;
  const { teamKey, fid, onDone, draftTactic, draftMarks } = factionLockCtx;
  const team = state.teams[teamKey];
  if (team) {
    if (fid === 'angels_of_death') { team.ruleOption = draftTactic; team.ruleOptionLocked = true; addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 챕터 전술 확정: ${draftTactic}`); }
    else if (fid === 'legionaries') { (team.operatives || []).forEach(op => { op.chaosMark = draftMarks[op.id] || 'nurgle'; }); team.ruleOptionLocked = true; addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 리저너리 카오스 낙인 전원 확정`); }
    saveState();
  }
  const cb = onDone; factionLockCtx = null;
  document.getElementById('modal-faction-lock').classList.add('hidden');
  renderTracker();
  if (cb) cb(); else toast('팩션 규칙이 확정·잠금되었습니다.');
}
function useAdaptiveTacticsShortcut(teamKey) {
  const team = state.teams[teamKey]; if (!team) return;
  ensureTeamPloyFields(team);
  if (team.usedFirefightPloys.includes('aod_f1')) { toastWarn('이번 TP에 이미 [적응 전술]을 사용했습니다.'); return; }
  if (team.cp < 1) { toastWarn('CP가 부족합니다! (적응 전술 1 CP 필요)'); return; }
  openConfirm('적응 전술 (-1 CP)', '화력 플로이 [적응 전술(-1 CP)]을 사용해 고정된 챕터 전술을 다른 전술로 교체할까요?', () => { useFirefightPloy(teamKey, 'aod_f1'); });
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

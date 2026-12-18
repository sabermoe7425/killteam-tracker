/* ============================================================================
   KILL TEAM 3RD (KT24) v6.54 - 데이터 모듈 (data.js)
   무기 / 팩션 / SVG 엠블럼 / 데블란 미션 01~09 / 특성·무기 사전 / 9개 킬팀 전투 특성
   ============================================================================ */

const W = {
  // 네메시스 클로우 (26년 10월 에라타 반영)
  ncPlasmaPistol: { name:'플라즈마 피스톨', type:'ranged', profiles:[
    { name:'플라즈마 피스톨 (표준)', atk:4, hit:'3+', dmg:'3/5', wr:'사거리 8", 관통 1' },
    { name:'플라즈마 피스톨 (과충전)', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 8", 과열, 살상 5+, 관통 1' }
  ]},
  ncBoltPistol: { name:'볼트 피스톨', type:'ranged', profiles:[{ name:'볼트 피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8"' }] },
  ncBoltgun: { name:'볼트건', type:'ranged', profiles:[{ name:'볼트건', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },
  ncScopedBoltPistol: { name:'스코프드 볼트 피스톨', type:'ranged', profiles:[
    { name:'스코프드 볼트 피스톨 (근거리)', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8", 살상 5+' },
    { name:'스코프드 볼트 피스톨 (원거리)', atk:4, hit:'3+', dmg:'3/4', wr:'-' }
  ]},
  ncChainglaive: { name:'노스트라만 체인블레이드', type:'melee', profiles:[{ name:'노스트라만 체인블레이드', atk:5, hit:'3+', dmg:'4/5', wr:'파쇄' }] },
  ncPowerFist: { name:'파워 피스트', type:'melee', profiles:[{ name:'파워 피스트', atk:5, hit:'4+', dmg:'5/7', wr:'무자비' }] },
  ncSkinthiefGlaive: { name:'노스트라만 체인글레이브', type:'melee', profiles:[{ name:'노스트라만 체인글레이브', atk:5, hit:'3+', dmg:'4/6', wr:'파쇄' }] },
  ncPowerMaul: { name:'파워 몰', type:'melee', profiles:[{ name:'파워 몰', atk:5, hit:'3+', dmg:'4/6', wr:'충격' }] },
  ncPowerWeapon: { name:'파워 웨폰', type:'melee', profiles:[{ name:'파워 웨폰', atk:5, hit:'3+', dmg:'4/6', wr:'살상 5+' }] },
  ncChainsword: { name:'체인소드', type:'melee', profiles:[{ name:'체인소드', atk:5, hit:'3+', dmg:'4/5', wr:'-' }] },
  ncTaintedBlade: { name:'테인티드 블레이드', type:'melee', profiles:[{ name:'테인티드 블레이드', atk:5, hit:'3+', dmg:'3/5', wr:'독성' }] },
  ncTerrorchem: { name:'테러켐 바이알', type:'ranged', profiles:[{ name:'테러켐 바이알', atk:5, hit:'3+', dmg:'2/0', wr:'사거리 6", 폭발 2", 궤멸 3, 한도 1, 포화, 독성' }] },
  ncLightningClaws: { name:'라이트닝 클로우', type:'melee', profiles:[{ name:'라이트닝 클로우', atk:5, hit:'3+', dmg:'4/5', wr:'집요, 살상 5+' }] },
  ncPlasmaGun: { name:'플라즈마 건', type:'ranged', profiles:[
    { name:'플라즈마 건 (표준)', atk:4, hit:'3+', dmg:'4/6', wr:'관통 1' },
    { name:'플라즈마 건 (과충전)', atk:4, hit:'3+', dmg:'5/6', wr:'과열, 살상 5+, 관통 1' }
  ]},
  ncMeltagun: { name:'멜타건', type:'ranged', profiles:[{ name:'멜타건', atk:4, hit:'3+', dmg:'6/3', wr:'사거리 6", 궤멸 4, 관통 2' }] },
  ncFlamer: { name:'플레이머', type:'ranged', profiles:[{ name:'플레이머', atk:4, hit:'2+', dmg:'3/3', wr:'사거리 8", 포화, 격류 2"' }] },
  ncHeavyBolter: { name:'헤비 볼터', type:'ranged', profiles:[
    { name:'헤비 볼터 (집중)', atk:5, hit:'3+', dmg:'4/5', wr:'중화기 (재배치 한정), 결정적 관통 1' },
    { name:'헤비 볼터 (소사)', atk:4, hit:'3+', dmg:'4/5', wr:'중화기 (재배치 한정), 결정적 관통 1, 격류 1"' }
  ]},
  ncMissileLauncher: { name:'미사일 런처', type:'ranged', profiles:[
    { name:'미사일 런처 (프래그)', atk:4, hit:'3+', dmg:'3/5', wr:'폭발 2", 중화기 (재배치 한정)' },
    { name:'미사일 런처 (크랙)', atk:4, hit:'3+', dmg:'5/7', wr:'중화기 (재배치 한정), 관통 1' }
  ]},
  ncFists: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },

  // 데스 코어 (26년 4월 에라타 반영)
  dkPlasmaPistol: { name:'플라즈마 피스톨', type:'ranged', profiles:[
    { name:'플라즈마 피스톨 (표준)', atk:4, hit:'4+', dmg:'3/5', wr:'사거리 8", 관통 1' },
    { name:'플라즈마 피스톨 (과충전)', atk:4, hit:'4+', dmg:'4/5', wr:'사거리 8", 과열, 살상 5+, 관통 1' }
  ]},
  dkWmBoltPistol: { name:'볼트 피스톨', type:'ranged', profiles:[{ name:'볼트 피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8"' }] },
  dkWmBoltgun: { name:'볼트건', type:'ranged', profiles:[{ name:'볼트건', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },
  dkWmRelicLaspistol: { name:'렐릭 라스피스톨', type:'ranged', profiles:[{ name:'렐릭 라스피스톨', atk:4, hit:'3+', dmg:'2/4', wr:'사거리 8", 살상 5+' }] },
  dkWmChainsword: { name:'체인소드', type:'melee', profiles:[{ name:'체인소드', atk:4, hit:'3+', dmg:'4/5', wr:'-' }] },
  dkWmBayonet: { name:'총검', type:'melee', profiles:[{ name:'총검', atk:4, hit:'3+', dmg:'2/3', wr:'-' }] },
  dkBoltPistol: { name:'볼트 피스톨', type:'ranged', profiles:[{ name:'볼트 피스톨', atk:4, hit:'4+', dmg:'3/4', wr:'사거리 8"' }] },
  dkBoltgun: { name:'볼트건', type:'ranged', profiles:[{ name:'볼트건', atk:4, hit:'4+', dmg:'3/4', wr:'-' }] },
  dkRelicLaspistol: { name:'렐릭 라스피스톨', type:'ranged', profiles:[{ name:'렐릭 라스피스톨', atk:4, hit:'4+', dmg:'2/4', wr:'사거리 8", 살상 5+' }] },
  dkLasgun: { name:'라스건', type:'ranged', profiles:[{ name:'라스건', atk:4, hit:'4+', dmg:'2/3', wr:'-' }] },
  dkLongLas: { name:'롱-라스', type:'ranged', profiles:[
    { name:'롱-라스 (은폐 초탄)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기, 무성, 은폐 초탄*' },
    { name:'롱-라스 (기동)', atk:4, hit:'3+', dmg:'3/4', wr:'-' },
    { name:'롱-라스 (거치)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기' }
  ]},
  dkMortar: { name:'모타르 바라지', type:'ranged', profiles:[{ name:'모타르 바라지', atk:4, hit:'4+', dmg:'3/5', wr:'폭발 2", 중화기 (질주 한정), 무성' }] },
  dkRemoteMine: { name:'리모트 데토네이터', type:'ranged', profiles:[{ name:'리모트 데토네이터', atk:4, hit:'2+', dmg:'5/6', wr:'중화기 (질주 한정), 한도 1, 관통 1, 무성, 원격 기폭*' }] },
  dkFlamer: { name:'플레이머', type:'ranged', profiles:[{ name:'플레이머', atk:4, hit:'2+', dmg:'3/3', wr:'사거리 8", 포화, 격류 2"' }] },
  dkPlasmaGun: { name:'플라즈마 건', type:'ranged', profiles:[
    { name:'플라즈마 건 (표준)', atk:4, hit:'4+', dmg:'4/6', wr:'관통 1' },
    { name:'플라즈마 건 (과충전)', atk:4, hit:'4+', dmg:'5/6', wr:'과열, 살상 5+, 관통 1' }
  ]},
  dkMeltagun: { name:'멜타건', type:'ranged', profiles:[{ name:'멜타건', atk:4, hit:'4+', dmg:'6/3', wr:'사거리 6", 궤멸 4, 관통 2' }] },
  dkGrenadeLauncher: { name:'그레네이드 런처', type:'ranged', profiles:[
    { name:'그레네이드 (프래그)', atk:4, hit:'4+', dmg:'2/4', wr:'폭발 2"' },
    { name:'그레네이드 (크랙)', atk:4, hit:'4+', dmg:'4/5', wr:'관통 1' }
  ]},
  dkPowerWeapon: { name:'파워 웨폰', type:'melee', profiles:[{ name:'파워 웨폰', atk:4, hit:'3+', dmg:'4/6', wr:'살상 5+' }] },
  dkChainsword: { name:'체인소드', type:'melee', profiles:[{ name:'체인소드', atk:4, hit:'4+', dmg:'4/5', wr:'-' }] },
  dkTrenchClub: { name:'트렌치 클럽', type:'melee', profiles:[{ name:'트렌치 클럽', atk:4, hit:'3+', dmg:'3/3', wr:'충격' }] },
  dkBionicArm: { name:'바이오닉 암', type:'melee', profiles:[{ name:'바이오닉 암', atk:3, hit:'4+', dmg:'4/5', wr:'-' }] },
  dkBayonet: { name:'총검', type:'melee', profiles:[{ name:'총검', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },

  // 템푸스테스 아퀼론 (26년 8월 에라타 반영)
  aqLascarbine: { name:'핫샷 라스카빈', type:'ranged', profiles:[{ name:'핫샷 라스카빈', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },
  aqLaspistol: { name:'핫샷 라스피스톨', type:'ranged', profiles:[{ name:'핫샷 라스피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8"' }] },
  aqRelicBoltPistol: { name:'렐릭 볼트 피스톨', type:'ranged', profiles:[{ name:'렐릭 볼트 피스톨', atk:4, hit:'3+', dmg:'3/5', wr:'사거리 8", 살상 5+' }] },
  aqChainsword: { name:'체인소드', type:'melee', profiles:[{ name:'체인소드', atk:4, hit:'3+', dmg:'4/5', wr:'-' }] },
  aqPowerWeapon: { name:'파워 웨폰', type:'melee', profiles:[{ name:'파워 웨폰', atk:4, hit:'3+', dmg:'4/6', wr:'살상 5+' }] },
  aqTempestorFists: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:3, hit:'3+', dmg:'2/3', wr:'-' }] },
  aqVolleyGun: { name:'핫샷 발리건', type:'ranged', profiles:[
    { name:'핫샷 발리건 (집중)', atk:5, hit:'4+', dmg:'3/4', wr:'결정적 관통 1' },
    { name:'핫샷 발리건 (소사)', atk:4, hit:'4+', dmg:'3/4', wr:'결정적 관통 1, 격류 1"' }
  ]},
  aqTurretGrenade: { name:'그레네이드 런처', type:'ranged', profiles:[
    { name:'그레네이드 (프래그)', atk:4, hit:'4+', dmg:'2/4', wr:'폭발 2"' },
    { name:'그레네이드 (크랙)', atk:4, hit:'4+', dmg:'4/5', wr:'관통 1' }
  ]},
  aqTwinLaspistols: { name:'트윈 핫샷 라스피스톨', type:'ranged', profiles:[
    { name:'핫샷 라스피스톨 (집중)', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8", 집요, 파쇄' },
    { name:'핫샷 라스피스톨 (연사)', atk:4, hit:'4+', dmg:'3/4', wr:'사거리 8", 연사*' },
    { name:'핫샷 라스피스톨 (영거리)', atk:4, hit:'3+', dmg:'3/4', wr:'집요' }
  ]},
  aqMeltaBomb: { name:'멜타 밤', type:'ranged', profiles:[{ name:'멜타 밤', atk:4, hit:'3+', dmg:'5/3', wr:'사거리 3", 궤멸 3, 중화기 (재배치 한정), 한도 1, 관통 2' }] },
  aqLongLas: { name:'핫샷 롱-라스', type:'ranged', profiles:[
    { name:'핫샷 롱-라스 (은폐 초탄)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기, 무성, 은폐 초탄*' },
    { name:'핫샷 롱-라스 (기동)', atk:4, hit:'3+', dmg:'3/4', wr:'-' },
    { name:'핫샷 롱-라스 (거치)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기' }
  ]},
  aqPlasmaCarbine: { name:'플라즈마 카빈', type:'ranged', profiles:[
    { name:'플라즈마 카빈 (표준)', atk:4, hit:'3+', dmg:'4/6', wr:'관통 1' },
    { name:'플라즈마 카빈 (과충전)', atk:4, hit:'3+', dmg:'5/6', wr:'과열, 살상 5+, 관통 1' }
  ]},
  aqMeltaCarbine: { name:'멜타 카빈', type:'ranged', profiles:[{ name:'멜타 카빈', atk:4, hit:'3+', dmg:'6/3', wr:'사거리 6", 궤멸 4, 관통 2' }] },
  aqDagger: { name:'템페스터스 대거', type:'melee', profiles:[{ name:'템페스터스 대거', atk:4, hit:'3+', dmg:'3/4', wr:'집요, 살상 5+' }] },
  aqKnife: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },

  // 엔젤스 오브 데스 (26년 8월 에라타 반영)
  aodPowerFist: { name:'파워 피스트', type:'melee', profiles:[{ name:'파워 피스트', atk:5, hit:'3+', dmg:'5/7', wr:'무자비' }] },
  aodSgtPowerFist: { name:'파워 피스트', type:'melee', profiles:[{ name:'파워 피스트', atk:5, hit:'4+', dmg:'5/7', wr:'무자비' }] },
  aodThunderHammer: { name:'썬더 해머', type:'melee', profiles:[{ name:'썬더 해머', atk:5, hit:'4+', dmg:'5/6', wr:'충격, 혼미' }] },
  aodHeavyBoltPistol: { name:'헤비 볼트 피스톨', type:'ranged', profiles:[{ name:'헤비 볼트 피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8", 결정적 관통 1' }] },
  aodHandFlamer: { name:'핸드 플레이머', type:'ranged', profiles:[{ name:'핸드 플레이머', atk:4, hit:'2+', dmg:'3/3', wr:'사거리 6", 포화, 격류 1"' }] },
  aodBoltRifle: { name:'볼트 라이플', type:'ranged', profiles:[{ name:'볼트 라이플', atk:4, hit:'3+', dmg:'3/4', wr:'결정적 관통 1' }] },
  aodAutoBoltRifle: { name:'오토 볼트 라이플', type:'ranged', profiles:[{ name:'오토 볼트 라이플', atk:4, hit:'3+', dmg:'3/4', wr:'격류 1"' }] },
  aodStalkerBoltRifle: { name:'스토커 볼트 라이플', type:'ranged', profiles:[
    { name:'스토커 볼트 (거치)', atk:4, hit:'3+', dmg:'3/5', wr:'중화기 (질주 한정), 살상 5+, 결정적 관통 1' },
    { name:'스토커 볼트 (기동)', atk:4, hit:'3+', dmg:'3/4', wr:'-' }
  ]},
  aodHeavyBolter: { name:'헤비 볼터', type:'ranged', profiles:[
    { name:'헤비 볼터 (집중)', atk:5, hit:'3+', dmg:'4/5', wr:'결정적 관통 1' },
    { name:'헤비 볼터 (소사)', atk:4, hit:'3+', dmg:'4/5', wr:'결정적 관통 1, 격류 1"' }
  ]},
  aodAuxGrenade: { name:'보조 유탄 발사기', type:'ranged', profiles:[
    { name:'유탄 발사기 (프래그)', atk:4, hit:'3+', dmg:'2/4', wr:'폭발 2"' },
    { name:'유탄 발사기 (크랙)', atk:4, hit:'3+', dmg:'4/5', wr:'관통 1' }
  ]},
  aodGrenades: { name:'크랙/프래그 수류탄 (명중+1)', type:'ranged', profiles:[
    { name:'프래그 수류탄', atk:4, hit:'3+', dmg:'2/4', wr:'사거리 6", 폭발 2", 포화' },
    { name:'크랙 수류탄', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 6", 관통 1, 포화' }
  ]},
  aodSniperRifle: { name:'볼트 스나이퍼 라이플', type:'ranged', profiles:[
    { name:'볼트 스나이퍼 (처형)', atk:4, hit:'2+', dmg:'3/4', wr:'중화기 (질주 한정), 포화, 저밀도 색적, 무성' },
    { name:'볼트 스나이퍼 (하이퍼프래그)', atk:4, hit:'2+', dmg:'2/4', wr:'폭발 1", 중화기 (질주 한정), 무성' },
    { name:'볼트 스나이퍼 (모티스)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기 (질주 한정), 관통 1, 무성' }
  ]},
  aodSgtChainsword: { name:'체인소드 (4A)', type:'melee', profiles:[{ name:'체인소드', atk:4, hit:'3+', dmg:'4/5', wr:'-' }] },
  aodIntSgtPowerWeapon: { name:'파워 웨폰 (4A)', type:'melee', profiles:[{ name:'파워 웨폰', atk:4, hit:'3+', dmg:'4/6', wr:'살상 5+' }] },
  aodIntSgtPowerFist: { name:'파워 피스트 (4A)', type:'melee', profiles:[{ name:'파워 피스트', atk:4, hit:'4+', dmg:'5/7', wr:'무자비' }] },
  aodIntSgtThunderHammer: { name:'썬더 해머 (4A)', type:'melee', profiles:[{ name:'썬더 해머', atk:4, hit:'4+', dmg:'5/6', wr:'충격, 혼미' }] },
  aodChainsword: { name:'체인소드', type:'melee', profiles:[{ name:'체인소드', atk:5, hit:'3+', dmg:'4/5', wr:'-' }] },
  aodPowerWeapon: { name:'파워 웨폰', type:'melee', profiles:[{ name:'파워 웨폰', atk:5, hit:'3+', dmg:'4/6', wr:'살상 5+' }] },

  // NPO 전용 무기
  npoAutogun: { name:'오토건 / 라스건', type:'ranged', profiles:[{ name:'오토건', atk:4, hit:'4+', dmg:'2/3', wr:'-' }] },
  npoBlade: { name:'전투 단검', type:'melee', profiles:[{ name:'전투 단검', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },
  npoBrawlerAxe: { name:'브루탈 도끼/체인소드', type:'melee', profiles:[{ name:'브루탈 도끼', atk:4, hit:'3+', dmg:'4/5', wr:'무자비' }] },
  npoPistol: { name:'오토 피스톨', type:'ranged', profiles:[{ name:'오토 피스톨', atk:4, hit:'4+', dmg:'2/3', wr:'사거리 8"' }] },
  npoMarksmanRifle: { name:'정밀 소총', type:'ranged', profiles:[{ name:'정밀 소총', atk:4, hit:'3+', dmg:'3/4', wr:'살상 5+' }] },
  npoHeavyStubber: { name:'헤비 스터버', type:'ranged', profiles:[{ name:'헤비 스터버', atk:5, hit:'4+', dmg:'3/4', wr:'집요, 중화기' }] },
  npoBossGun: { name:'엘리트 볼터', type:'ranged', profiles:[{ name:'엘리트 볼터', atk:4, hit:'3+', dmg:'4/5', wr:'관통 1' }] },
  npoBossMelee: { name:'엘리트 파워 클로우', type:'melee', profiles:[{ name:'엘리트 파워 클로우', atk:5, hit:'3+', dmg:'5/6', wr:'살상 5+, 무자비' }] },

  // 데스워치 (Deathwatch - 26년 11월 에라타 반영)
  dwSpecialBoltPistol: { name:'특수 볼트 피스톨', type:'ranged', profiles:[{ name:'특수 볼트 피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8", 관통 1' }] },
  dwPowerMaulShield: { name:'파워 몰 & 스톰 실드', type:'melee', profiles:[{ name:'파워 몰 & 스톰 실드', atk:5, hit:'3+', dmg:'4/6', wr:'충격, 방패*' }] },
  dwXenophaseBlade: { name:'제노페이즈 블레이드', type:'melee', profiles:[
    { name:'제노페이즈 (결투)', atk:5, hit:'3+', dmg:'4/6', wr:'무자비, 살상 5+' },
    { name:'제노페이즈 (페이즈 스윕)', atk:4, hit:'3+', dmg:'4/6', wr:'무자비, 살상 5+, 광역 검격*' }
  ]},
  dwFragCannon: { name:'프래그 캐논', type:'ranged', profiles:[
    { name:'프래그 캐논 (철갑탄)', atk:4, hit:'3+', dmg:'5/7', wr:'관통 1, 파쇄' },
    { name:'프래그 캐논 (파편탄)', atk:5, hit:'3+', dmg:'4/5', wr:'격류 2"' }
  ]},
  dwHellstormBoltRifle: { name:'헬스톰 볼트 라이플', type:'ranged', profiles:[{ name:'헬스톰 볼트 라이플', atk:4, hit:'3+', dmg:'4/5', wr:'격류 1"' }] },
  dwMeltaBomb: { name:'멜타 밤', type:'ranged', profiles:[{ name:'멜타 밤', atk:4, hit:'3+', dmg:'5/3', wr:'사거리 3", 궤멸 3, 중화기 (재배치 한정), 한도 1, 관통 2' }] },
  dwHeavyThunderHammer: { name:'헤비 썬더 해머', type:'melee', profiles:[{ name:'헤비 썬더 해머', atk:5, hit:'4+', dmg:'6/7', wr:'충격, 혼미' }] },
  dwMarksmanCarbine: { name:'마크스맨 볼트 카빈', type:'ranged', profiles:[{ name:'마크스맨 볼트 카빈', atk:4, hit:'3+', dmg:'3/4', wr:'살상 5+' }] },
  dwHeavyPlasma: { name:'헤비 플라즈마 인시너레이터', type:'ranged', profiles:[
    { name:'헤비 플라즈마 (표준)', atk:5, hit:'3+', dmg:'4/6', wr:'관통 1' },
    { name:'헤비 플라즈마 (과충전)', atk:5, hit:'3+', dmg:'5/6', wr:'과열, 살상 5+, 관통 1' }
  ]},
  dwCombatKnives: { name:'컴뱃 나이프', type:'melee', profiles:[{ name:'컴뱃 나이프', atk:5, hit:'3+', dmg:'4/5', wr:'-' }] },
  dwInfernusHeavyBolter: { name:'인페르누스 헤비 볼터', type:'ranged', profiles:[
    { name:'인페르누스 (화염)', atk:5, hit:'2+', dmg:'3/3', wr:'사거리 8", 포화, 격류 2"' },
    { name:'인페르누스 (집중 볼트)', atk:5, hit:'3+', dmg:'4/5', wr:'결정적 관통 1' },
    { name:'인페르누스 (소사 볼트)', atk:4, hit:'3+', dmg:'4/5', wr:'결정적 관통 1, 격류 1"' }
  ]},
  dwStalkerBoltRifle: { name:'스토커 볼트 라이플', type:'ranged', profiles:[
    { name:'스토커 볼트 (기동)', atk:4, hit:'3+', dmg:'3/4', wr:'-' },
    { name:'스토커 볼트 (거치)', atk:4, hit:'2+', dmg:'3/5', wr:'중화기 (질주 한정), 살상 5+, 결정적 관통 1' }
  ]},
  dwFists: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },

  // 머더윙 (Murderwing - 26년 11월 에라타 반영)
  mwLightningClaw: { name:'라이트닝 클로우', type:'melee', profiles:[{ name:'라이트닝 클로우', atk:5, hit:'3+', dmg:'4/5', wr:'살상 5+, 파쇄' }] },
  mwRelicClaws: { name:'렐릭 라이트닝 클로우', type:'melee', profiles:[{ name:'렐릭 라이트닝 클로우', atk:5, hit:'3+', dmg:'4/6', wr:'집요, 살상 5+, 파쇄' }] },
  mwPowerFist: { name:'파워 피스트', type:'melee', profiles:[{ name:'파워 피스트', atk:4, hit:'3+', dmg:'5/7', wr:'무자비, 충격' }] },
  mwMutatedClaws: { name:'변이 클로우', type:'melee', profiles:[{ name:'변이 클로우', atk:5, hit:'3+', dmg:'4/5', wr:'파쇄' }] },
  mwGreatChainaxe: { name:'그레이트 체인액스', type:'melee', profiles:[{ name:'그레이트 체인액스', atk:5, hit:'4+', dmg:'5/7', wr:'무자비' }] },
  mwWarpClaws: { name:'라이트닝 클로우 (워프)', type:'melee', profiles:[{ name:'라이트닝 클로우', atk:5, hit:'3+', dmg:'4/5', wr:'집요, 살상 5+, 파쇄' }] },

  // 셀레스티안 인시디언트 (Celestian Insidiants - 26년 11월 에라타 반영)
  ciInfernoPistol: { name:'인페르노 피스톨', type:'ranged', profiles:[{ name:'인페르노 피스톨', atk:4, hit:'3+', dmg:'4/2', wr:'사거리 3", 궤멸 3, 관통 2' }] },
  ciRelicBoltPistol: { name:'렐릭 볼트 피스톨', type:'ranged', profiles:[{ name:'렐릭 볼트 피스톨', atk:4, hit:'3+', dmg:'3/5', wr:'사거리 8", 살상 5+' }] },
  ciRelicCondemnor: { name:'렐릭 컨뎀너 스테이크스로워', type:'ranged', profiles:[{ name:'렐릭 컨뎀너', atk:4, hit:'3+', dmg:'2/2', wr:'궤멸 2, 살상 5+, 결정적 관통 1, 무성, 대-사이커' }] },
  ciCondemnor: { name:'컨뎀너 스테이크스로워', type:'ranged', profiles:[{ name:'컨뎀너 스테이크스로워', atk:4, hit:'3+', dmg:'2/2', wr:'궤멸 1, 결정적 관통 1, 무성, 대-사이커' }] },
  ciNullMace: { name:'널 메이스', type:'melee', profiles:[{ name:'널 메이스', atk:4, hit:'3+', dmg:'4/4', wr:'충격, 대-사이커' }] },
  ciBlessedSwordShield: { name:'축복받은 검 & 방패', type:'melee', profiles:[
    { name:'축복받은 검 (방어 태세)', atk:4, hit:'3+', dmg:'4/6', wr:'방패*' },
    { name:'축복받은 검 (공격 태세)', atk:4, hit:'3+', dmg:'4/6', wr:'살상 5+' }
  ]},
  ciVirge: { name:'훈계의 지팡이', type:'melee', profiles:[{ name:'훈계의 지팡이', atk:4, hit:'4+', dmg:'5/5', wr:'무자비, 충격, 대-사이커' }] },
  ciHandFlamer: { name:'핸드 플레이머', type:'ranged', profiles:[
    { name:'핸드 플레이머 (표준)', atk:4, hit:'2+', dmg:'3/3', wr:'사거리 6", 포화, 격류 1"' },
    { name:'핸드 플레이머 (집중)', atk:4, hit:'2+', dmg:'3/3', wr:'사거리 4", 포화, 저밀도 색적, 격류 0"' }
  ]},
  ciVoiceCondemn: { name:'단죄의 목소리', type:'ranged', profiles:[{ name:'단죄의 목소리', atk:5, hit:'3+', dmg:'1/1', wr:'사거리 6", 색적, 혼미' }] },
  ciStaffDeclam: { name:'선포의 지팡이', type:'melee', profiles:[{ name:'선포의 지팡이', atk:4, hit:'3+', dmg:'3/3', wr:'충격' }] },
  ciBlessedBroadsword: { name:'축복받은 대검', type:'melee', profiles:[{ name:'축복받은 대검', atk:4, hit:'3+', dmg:'4/6', wr:'살상 5+, 무자비' }] },
  ciGunButt: { name:'개머리판', type:'melee', profiles:[{ name:'개머리판', atk:3, hit:'3+', dmg:'2/3', wr:'-' }] },

  // 스펙터 스쿼드 (Spectre Squad - 26년 8월 에라타 반영)
  spScopedCarbine: { name:'스코프드 라스카빈', type:'ranged', profiles:[{ name:'스코프드 라스카빈', atk:4, hit:'3+', dmg:'2/3', wr:'살상 5+, 파쇄' }] },
  spBionicArm: { name:'바이오닉 암', type:'melee', profiles:[{ name:'바이오닉 암', atk:3, hit:'3+', dmg:'3/4', wr:'-' }] },
  spLascarbine: { name:'라스카빈', type:'ranged', profiles:[{ name:'라스카빈', atk:4, hit:'3+', dmg:'2/3', wr:'파쇄' }] },
  spLasrifle: { name:'라스라이플', type:'ranged', profiles:[{ name:'라스라이플', atk:4, hit:'3+', dmg:'2/3', wr:'중화기 (재배치 한정), 살상 5+' }] },
  spLaspistol: { name:'라스피스톨', type:'ranged', profiles:[{ name:'라스피스톨', atk:4, hit:'3+', dmg:'2/3', wr:'사거리 8"' }] },
  spGunButt: { name:'개머리판', type:'melee', profiles:[{ name:'개머리판', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },
  spFists: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },
  spMissileLauncher: { name:'미사일 런처', type:'ranged', profiles:[
    { name:'미사일 런처 (프래그)', atk:4, hit:'3+', dmg:'3/5', wr:'폭발 2", 중화기' },
    { name:'미사일 런처 (크랙)', atk:4, hit:'3+', dmg:'5/7', wr:'중화기, 관통 1' }
  ]},
  spLongLas: { name:'롱-라스', type:'ranged', profiles:[
    { name:'롱-라스 (은폐 초탄)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기, 무성, 은폐 초탄*' },
    { name:'롱-라스 (기동)', atk:4, hit:'3+', dmg:'3/4', wr:'-' },
    { name:'롱-라스 (거치)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기' }
  ]},
  spAutostubber: { name:'오토스터버', type:'ranged', profiles:[
    { name:'오토스터버 (집중)', atk:5, hit:'3+', dmg:'3/4', wr:'중화기 (질주 한정)' },
    { name:'오토스터버 (제압)', atk:5, hit:'5+', dmg:'0/0', wr:'중화기, 살상 5+, 저밀도 색적, 혼미, 격류 1"' },
    { name:'오토스터버 (소사)', atk:4, hit:'3+', dmg:'3/4', wr:'중화기 (질주 한정), 격류 1"' }
  ]},

  // 카스킨 (Kasrkin - 26년 4월 에라타 반영)
  ksHotshotLasgun: { name:'핫샷 라스건', type:'ranged', profiles:[{ name:'핫샷 라스건', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },
  ksHotshotLaspistol: { name:'핫샷 라스피스톨', type:'ranged', profiles:[{ name:'핫샷 라스피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8"' }] },
  ksSgtChainsword: { name:'체인소드', type:'melee', profiles:[{ name:'체인소드', atk:4, hit:'3+', dmg:'4/5', wr:'-' }] },
  ksSgtPowerWeapon: { name:'파워 웨폰', type:'melee', profiles:[{ name:'파워 웨폰', atk:4, hit:'3+', dmg:'4/6', wr:'살상 5+' }] },
  ksSgtGunButt: { name:'개머리판', type:'melee', profiles:[{ name:'개머리판', atk:3, hit:'3+', dmg:'2/3', wr:'-' }] },
  ksGrenadeLauncher: { name:'그레네이드 런처', type:'ranged', profiles:[
    { name:'그레네이드 (프래그)', atk:4, hit:'3+', dmg:'2/4', wr:'폭발 2"' },
    { name:'그레네이드 (크랙)', atk:4, hit:'3+', dmg:'4/5', wr:'관통 1' }
  ]},
  ksVolleyGun: { name:'핫샷 발리건', type:'ranged', profiles:[
    { name:'핫샷 발리건 (집중)', atk:5, hit:'3+', dmg:'3/4', wr:'결정적 관통 1' },
    { name:'핫샷 발리건 (소사)', atk:4, hit:'3+', dmg:'3/4', wr:'결정적 관통 1, 격류 1"' }
  ]},
  ksMarksmanRifle: { name:'핫샷 마크스맨 라이플', type:'ranged', profiles:[
    { name:'마크스맨 라이플 (은폐 초탄)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기, 무성, 은폐 초탄*' },
    { name:'마크스맨 라이플 (기동)', atk:4, hit:'3+', dmg:'3/4', wr:'-' },
    { name:'마크스맨 라이플 (거치)', atk:4, hit:'2+', dmg:'3/3', wr:'궤멸 3, 중화기' }
  ]},

  // 테러 온 데블란 (Terror on Devlan - 공식 NPO 무기)
  dtFleshborer: { name:'플레시보러', type:'ranged', profiles:[{ name:'플레시보러', atk:4, hit:'4+', dmg:'3/4', wr:'-' }] },
  dtTermClaws: { name:'발톱과 이빨', type:'melee', profiles:[{ name:'발톱과 이빨', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },
  dtRipperClaws: { name:'리퍼 발톱과 이빨', type:'melee', profiles:[{ name:'리퍼 발톱과 이빨', atk:5, hit:'4+', dmg:'1/2', wr:'-' }] },
  dtPincerTail: { name:'집게 꼬리', type:'ranged', profiles:[{ name:'집게 꼬리', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 3", 색적' }] },
  dtScythingMaw: { name:'사이드 탈론 & 아귀 (사냥)', type:'melee', profiles:[{ name:'사이드 탈론 & 아귀', atk:6, hit:'3+', dmg:'4/6', wr:'통째로 삼키기*' }] },
  dtScythingLurk: { name:'사이드 탈론 (잠복)', type:'melee', profiles:[{ name:'사이드 탈론 (잠복)', atk:6, hit:'4+', dmg:'4/6', wr:'-' }] },
  // --- 리저너리 (Legionaries) ---
  legPlasmaPistol: { name:'플라즈마 피스톨', type:'ranged', profiles:[
    { name:'플라즈마 피스톨 (표준)', atk:4, hit:'3+', dmg:'3/5', wr:'사거리 8", 관통 1' },
    { name:'플라즈마 피스톨 (과충전)', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 8", 과열, 살상 5+, 관통 1' }
  ]},
  legTaintedBoltPistol: { name:'오염된 볼트 피스톨', type:'ranged', profiles:[{ name:'오염된 볼트 피스톨', atk:4, hit:'3+', dmg:'3/5', wr:'사거리 8", 파쇄' }] },
  legBoltPistol: { name:'볼트 피스톨', type:'ranged', profiles:[{ name:'볼트 피스톨', atk:4, hit:'3+', dmg:'3/4', wr:'사거리 8"' }] },
  legBoltgun: { name:'볼트건', type:'ranged', profiles:[{ name:'볼트건', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },
  legPowerFist: { name:'파워 피스트', type:'melee', profiles:[{ name:'파워 피스트', atk:5, hit:'4+', dmg:'5/7', wr:'무자비' }] },
  legPowerMaul: { name:'파워 몰', type:'melee', profiles:[{ name:'파워 몰', atk:5, hit:'3+', dmg:'4/6', wr:'충격' }] },
  legPowerWeapon: { name:'파워 웨폰', type:'melee', profiles:[{ name:'파워 웨폰', atk:5, hit:'3+', dmg:'4/6', wr:'살상 5+' }] },
  legTaintedChainsword: { name:'오염된 체인소드', type:'melee', profiles:[{ name:'오염된 체인소드', atk:5, hit:'3+', dmg:'4/5', wr:'파쇄' }] },
  legDaemonBlade: { name:'데몬 블레이드', type:'melee', profiles:[{ name:'데몬 블레이드', atk:5, hit:'3+', dmg:'4/7', wr:'살상 5+' }] },
  legDaemonicClaw: { name:'데모닉 클로', type:'melee', profiles:[{ name:'데모닉 클로', atk:5, hit:'3+', dmg:'4/5', wr:'파쇄' }] },
  legFireblast: { name:'파이어블래스트', type:'ranged', profiles:[{ name:'파이어블래스트', atk:4, hit:'3+', dmg:'3/4', wr:'사이킥, 폭발 2", 1" 궤멸 1, 포화' }] },
  legLifeSiphon: { name:'라이프 사이펀', type:'ranged', profiles:[{ name:'라이프 사이펀', atk:5, hit:'3+', dmg:'3/3', wr:'사이킥, 포화, 생명력 흡수*' }] },
  legFellDagger: { name:'펠 대거', type:'melee', profiles:[{ name:'펠 대거', atk:5, hit:'3+', dmg:'3/4', wr:'사이킥, 파쇄, 생명력 흡수*' }] },
  legChainaxe: { name:'양손 체인액스', type:'melee', profiles:[{ name:'양손 체인액스', atk:5, hit:'4+', dmg:'5/7', wr:'무자비' }] },
  legFlamer: { name:'플레이머', type:'ranged', profiles:[{ name:'플레이머', atk:4, hit:'2+', dmg:'3/3', wr:'사거리 8", 포화, 격류 2"' }] },
  legMelta: { name:'멜타건', type:'ranged', profiles:[{ name:'멜타건', atk:4, hit:'3+', dmg:'6/3', wr:'사거리 6", 궤멸 4, 관통 2' }] },
  legPlasmaGun: { name:'플라즈마 건', type:'ranged', profiles:[
    { name:'플라즈마 건 (표준)', atk:4, hit:'3+', dmg:'4/6', wr:'관통 1' },
    { name:'플라즈마 건 (과충전)', atk:4, hit:'3+', dmg:'5/6', wr:'과열, 살상 5+, 관통 1' }
  ]},
  legHeavyBolter: { name:'헤비 볼터', type:'ranged', profiles:[
    { name:'헤비 볼터 (집중)', atk:5, hit:'3+', dmg:'4/5', wr:'중화기 (재배치 한정), 결정적 관통 1' },
    { name:'헤비 볼터 (소사)', atk:4, hit:'3+', dmg:'4/5', wr:'중화기 (재배치 한정), 결정적 관통 1, 격류 1"' }
  ]},
  legMissile: { name:'미사일 런처', type:'ranged', profiles:[
    { name:'미사일 런처 (프래그)', atk:4, hit:'3+', dmg:'3/5', wr:'폭발 2", 중화기 (재배치 한정)' },
    { name:'미사일 런처 (크랙)', atk:4, hit:'3+', dmg:'5/7', wr:'중화기 (재배치 한정), 관통 1' }
  ]},
  legChaincannon: { name:'리퍼 체인캐논', type:'ranged', profiles:[
    { name:'리퍼 체인캐논 (집중)', atk:5, hit:'3+', dmg:'3/4', wr:'집요, 중화기 (재배치 한정), 맹공' },
    { name:'리퍼 체인캐논 (소사)', atk:4, hit:'3+', dmg:'3/4', wr:'집요, 중화기 (재배치 한정), 맹공, 격류 2"' }
  ]},
  legChainsword: { name:'체인소드', type:'melee', profiles:[{ name:'체인소드', atk:5, hit:'3+', dmg:'4/5', wr:'-' }] },
  legFists: { name:'피스트', type:'melee', profiles:[{ name:'피스트', atk:4, hit:'3+', dmg:'3/4', wr:'-' }] },
  legFlensingBlades: { name:'플렌싱 블레이드', type:'melee', profiles:[{ name:'플렌싱 블레이드', atk:5, hit:'3+', dmg:'3/5', wr:'살상 5+' }] },

  // --- 플레이그 마린 (Plague Marines) ---
  pmPlagueSword: { name:'플레이그 소드', type:'melee', profiles:[{ name:'플레이그 소드', atk:5, hit:'3+', dmg:'4/5', wr:'중상, 독성, 맹독*' }] },
  pmBlightGrenade: { name:'블라이트 수류탄 (척탄병)', type:'ranged', profiles:[{ name:'블라이트 수류탄', atk:4, hit:'3+', dmg:'2/4', wr:'사거리 6", 폭발 2", 포화, 중상, 독성, 맹독*' }] },
  pmKrakGrenade: { name:'크랙 수류탄 (척탄병)', type:'ranged', profiles:[{ name:'크랙 수류탄', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 6", 관통 1, 포화' }] },
  pmFlail: { name:'부패의 도리깨', type:'melee', profiles:[{ name:'부패의 도리깨', atk:5, hit:'3+', dmg:'4/5', wr:'무자비, 중상, 충격, 독성' }] },
  pmSpewer: { name:'플레이그 스퓨어', type:'ranged', profiles:[{ name:'플레이그 스퓨어', atk:5, hit:'2+', dmg:'3/3', wr:'사거리 7", 포화, 중상, 격류 2", 독성' }] },
  pmKnifeIcon: { name:'플레이그 나이프', type:'melee', profiles:[{ name:'플레이그 나이프', atk:5, hit:'3+', dmg:'3/4', wr:'중상, 독성' }] },
  pmKnifeWar: { name:'플레이그 나이프', type:'melee', profiles:[{ name:'플레이그 나이프', atk:4, hit:'3+', dmg:'3/4', wr:'중상, 독성' }] },
  pmBoltgunToxic: { name:'볼트건 (맹독)', type:'ranged', profiles:[{ name:'볼트건', atk:4, hit:'3+', dmg:'3/4', wr:'맹독*' }] },
  pmEntropy: { name:'엔트로피', type:'ranged', profiles:[{ name:'엔트로피', atk:4, hit:'3+', dmg:'3/7', wr:'사이킥, 사거리 7", 포화, 중상, 독성' }] },
  pmPlagueWind: { name:'역병의 바람', type:'ranged', profiles:[{ name:'역병의 바람', atk:6, hit:'3+', dmg:'2/3', wr:'사이킥, 포화, 중상, 격류 1", 독성' }] },
  pmCorruptedStaff: { name:'부패한 지팡이', type:'melee', profiles:[{ name:'부패한 지팡이', atk:4, hit:'3+', dmg:'3/4', wr:'사이킥, 중상, 충격, 혼미, 독성' }] },

  // --- 이그잭션 스쿼드 (Exaction Squad) ---
  exShotgunProctor: { name:'컴뱃 샷건 (프록터)', type:'ranged', profiles:[
    { name:'컴뱃 샷건 (근거리)', atk:4, hit:'2+', dmg:'4/4', wr:'사거리 6"' },
    { name:'컴뱃 샷건 (장거리)', atk:4, hit:'4+', dmg:'2/2', wr:'-' }
  ]},
  exShotgun: { name:'컴뱃 샷건', type:'ranged', profiles:[
    { name:'컴뱃 샷건 (근거리)', atk:4, hit:'3+', dmg:'4/4', wr:'사거리 6"' },
    { name:'컴뱃 샷건 (장거리)', atk:4, hit:'5+', dmg:'2/2', wr:'-' }
  ]},
  exShotpistolProctor: { name:'샷피스톨 (프록터)', type:'ranged', profiles:[{ name:'샷피스톨', atk:4, hit:'3+', dmg:'3/3', wr:'사거리 8"' }] },
  exShotpistol: { name:'샷피스톨', type:'ranged', profiles:[{ name:'샷피스톨', atk:4, hit:'4+', dmg:'3/3', wr:'사거리 8"' }] },
  exDomMaulShield: { name:'도미네이터 몰 & 방패', type:'melee', profiles:[{ name:'도미네이터 몰 & 어썰트 실드', atk:4, hit:'3+', dmg:'4/4', wr:'살상 5+, 충격, 방패*, 진압*' }] },
  exShockMaulShield: { name:'쇼크 몰 & 방패', type:'melee', profiles:[{ name:'쇼크 몰 & 어썰트 실드', atk:4, hit:'4+', dmg:'4/4', wr:'충격, 방패*, 진압*' }] },
  exBatonProctor: { name:'진압봉 (프록터)', type:'melee', profiles:[{ name:'진압봉', atk:3, hit:'3+', dmg:'2/3', wr:'-' }] },
  exBaton: { name:'진압봉', type:'melee', profiles:[{ name:'진압봉', atk:3, hit:'4+', dmg:'2/3', wr:'-' }] },
  exExcruciatorMaul: { name:'익스크루시에이터 몰', type:'melee', profiles:[{ name:'익스크루시에이터 몰', atk:4, hit:'3+', dmg:'5/5', wr:'파쇄, 충격' }] },
  exMastiffBite: { name:'기계 턱', type:'melee', profiles:[{ name:'기계 턱', atk:4, hit:'4+', dmg:'3/5', wr:'살상 5+' }] },
  exGrenadeLauncher: { name:'유탄 발사기', type:'ranged', profiles:[{ name:'유탄 발사기', atk:5, hit:'4+', dmg:'4/5', wr:'관통 1' }] },
  exHeavyStubber: { name:'헤비 스터버', type:'ranged', profiles:[
    { name:'헤비 스터버 (집중)', atk:5, hit:'4+', dmg:'4/5', wr:'중화기 (질주 한정)' },
    { name:'헤비 스터버 (소사)', atk:4, hit:'4+', dmg:'4/5', wr:'중화기 (질주 한정), 격류 1"' }
  ]},
  exWebber: { name:'웨버', type:'ranged', profiles:[{ name:'웨버', atk:4, hit:'3+', dmg:'4/5', wr:'사거리 12", 중상, 혼미' }] },
  exExecShotgun: { name:'익스큐셔너 샷건', type:'ranged', profiles:[
    { name:'익스큐셔너 샷건 (은폐 초탄)', atk:4, hit:'2+', dmg:'4/0', wr:'궤멸 4, 중화기, 무성, 은폐 초탄*' },
    { name:'익스큐셔너 샷건 (기동)', atk:4, hit:'3+', dmg:'4/4', wr:'-' },
    { name:'익스큐셔너 샷건 (고정)', atk:4, hit:'2+', dmg:'4/0', wr:'궤멸 4, 중화기' }
  ]},
  exScopedShotpistol: { name:'조준경 샷피스톨', type:'ranged', profiles:[
    { name:'조준경 샷피스톨 (근거리)', atk:4, hit:'3+', dmg:'3/3', wr:'사거리 8", 살상 5+' },
    { name:'조준경 샷피스톨 (장거리)', atk:4, hit:'3+', dmg:'3/3', wr:'-' }
  ]}

};

// ============================================================================
// 2. 팩션 데이터베이스 (10대 팩션 + NPO 적군 부대)
// ============================================================================
const FACTION_ICONS = {
  // 네메시스 클로우: 나이트로드 박쥐 날개 + 해골
  nemesis_claw: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 11L13 8L4 12L7 17L5 22L12 20L15 22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="currentColor" fill-opacity="0.2"/>
    <path d="M18 11L23 8L32 12L29 17L31 22L24 20L21 22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="currentColor" fill-opacity="0.2"/>
    <path d="M13.5 17C13.5 13.8 15.5 11.5 18 11.5C20.5 11.5 22.5 13.8 22.5 17C22.5 19.2 21.3 20.8 20.5 21.8V24.5H15.5V21.8C14.7 20.8 13.5 19.2 13.5 17Z" fill="#0e121b" stroke="currentColor" stroke-width="1.8"/>
    <circle cx="16.2" cy="17.2" r="1.2" fill="currentColor"/><circle cx="19.8" cy="17.2" r="1.2" fill="currentColor"/>
    <path d="M16.8 22V24.5M19.2 22V24.5" stroke="currentColor" stroke-width="1.4"/>
  </svg>`,
  // 데스 코어 오브 크리그: 철모 + 방독면 해골
  death_korps: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 16C8 10.5 12.2 7 18 7C23.8 7 28 10.5 28 16H8Z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.8"/>
    <path d="M6 16H30" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M11 16V22C11 25.5 14 28 18 28C22 28 25 25.5 25 22V16" fill="#0e121b" stroke="currentColor" stroke-width="1.8"/>
    <circle cx="14.5" cy="20" r="2" stroke="currentColor" stroke-width="1.6"/>
    <circle cx="21.5" cy="20" r="2" stroke="currentColor" stroke-width="1.6"/>
    <rect x="16" y="23.5" width="4" height="5.5" rx="1.5" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5"/>
  </svg>`,
  // 템푸스테스 아퀼론: 강하 날개 + 단검
  tempestus_aquilons: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 6L20 12L18 30L16 12L18 6Z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M13 12H23" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M15 15L5 11L7 16L4 19L10 20L8 23L15 21" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M21 15L31 11L29 16L32 19L26 20L28 23L21 21" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
  </svg>`,
  // 엔젤스 오브 데스: 임페리얼 아퀼라 + 아이언 헤일로
  angels_of_death: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 6L20.5 10.5L25 8.5L23.5 13.5L28 15L23.5 17.5L25 22.5L20.5 20.5L18 25L15.5 20.5L11 22.5L12.5 17.5L8 15L12.5 13.5L11 8.5L15.5 10.5L18 6Z" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.18"/>
    <circle cx="18" cy="15.5" r="4.5" fill="#0e121b" stroke="currentColor" stroke-width="1.8"/>
    <circle cx="16.4" cy="15" r="1" fill="currentColor"/><circle cx="19.6" cy="15" r="1" fill="currentColor"/>
    <path d="M12 27L18 30L24 27" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  // 데스워치: 이단심문소 I + 해골
  deathwatch: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 6H24M12 30H24M18 6V30" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M13 11H23M13 25H23" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="18" cy="18" r="5" fill="#0e121b" stroke="currentColor" stroke-width="1.8"/>
    <circle cx="16.3" cy="17.5" r="1.1" fill="currentColor"/><circle cx="19.7" cy="17.5" r="1.1" fill="currentColor"/>
    <path d="M16.5 21H19.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`,
  // 머더윙: 카오스 랩터 뿔 달린 악마 아귀 + 날개 (공식 엠블럼 기반)
  murderwing: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5 9H31L18 31L5 9Z" stroke="currentColor" stroke-width="1.6" fill="currentColor" fill-opacity="0.12" stroke-linejoin="round"/>
    <path d="M13 13L15 10L18 13L21 10L23 13L22 21L18 24L14 21L13 13Z" fill="#0e121b" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M13 15L7 13L9 18L13 19M23 15L29 13L27 18L23 19" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M16 18V21M18 18V21.5M20 18V21" stroke="currentColor" stroke-width="1.3"/>
  </svg>`,
  // 셀레스티안 인시디언트: 성유물 아치 + 해골 + 쌍촛대 (공식 엠블럼 기반)
  celestian_insidiants: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 29V15C12 10.5 14.7 7.5 18 7.5C21.3 7.5 24 10.5 24 15V29H12Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
    <path d="M18 4V7.5M16 5.5H20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="18" cy="15.5" r="3.2" fill="#0e121b" stroke="currentColor" stroke-width="1.6"/>
    <circle cx="16.9" cy="15.2" r="0.8" fill="currentColor"/><circle cx="19.1" cy="15.2" r="0.8" fill="currentColor"/>
    <path d="M15 24V29M18 24V29M21 24V29M12 24H24" stroke="currentColor" stroke-width="1.3"/>
    <path d="M7.5 29V20M7.5 17.5C8.3 16.5 7.5 15 7.5 15C7.5 15 6.7 16.5 7.5 17.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M28.5 29V20M28.5 17.5C29.3 16.5 28.5 15 28.5 15C28.5 15 27.7 16.5 28.5 17.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  // 스펙터 스쿼드: 고글 헬멧 + 저격소총 조준경 (공식 엠블럼 기반)
  spectre_squad: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11 16C11 11 14 8 18 8C22 8 25 11 25 16V20H11V16Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/>
    <rect x="12.5" y="13.5" width="4.5" height="3.2" rx="1" fill="#0e121b" stroke="currentColor" stroke-width="1.4"/>
    <rect x="19" y="13.5" width="4.5" height="3.2" rx="1" fill="#0e121b" stroke="currentColor" stroke-width="1.4"/>
    <circle cx="10" cy="9.5" r="2.2" stroke="currentColor" stroke-width="1.4"/>
    <path d="M6 25H30M15 22.5H23M26 23.5V26.5M10 25L8 28.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  // 카스킨: 카디아의 문(Cadian Gate) 방패 + 번개
  kasrkin: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 8H28V19C28 25 23.5 29 18 31C12.5 29 8 25 8 19V8Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M14 26V14L18 11L22 14V26" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M18 14V25M12 19H24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`,
  // NPO 적군 부대: AI 타겟 조준선 + 해골
  npo_force: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="18" cy="18" r="10" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 3"/>
    <path d="M18 4V10M18 26V32M4 18H10M26 18H32" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <circle cx="18" cy="18" r="4" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.6"/>
  </svg>`,
  // 자유 편성: 커스텀 전술 별 마크
  custom: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="18,6 28,12 28,24 18,30 8,24 8,12" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M18 13V23M13 18H23" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
  // 테러 온 데블란: 레드 테러 타이라니드 아귀 & 갈고리
  devlan_tyranids: `<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 5L23 11L29 8L26 17L31 23L22 25L18 31L14 25L5 23L10 17L7 8L13 11L18 5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
    <circle cx="15" cy="17" r="1.4" fill="currentColor"/><circle cx="21" cy="17" r="1.4" fill="currentColor"/>
    <path d="M14 22L16 25L18 22L20 25L22 22" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  </svg>`,
  legionaries: `<svg viewBox="0 0 36 36" fill="none">
    <circle cx="18" cy="18" r="6" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.18"/>
    <path d="M18 3V12M18 24V33M3 18H12M24 18H33M7.5 7.5L13.5 13.5M22.5 22.5L28.5 28.5M28.5 7.5L22.5 13.5M13.5 22.5L7.5 28.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  plague_marines: `<svg viewBox="0 0 36 36" fill="none">
    <circle cx="18" cy="12" r="5.5" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.18"/>
    <circle cx="11.5" cy="23" r="5.5" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.18"/>
    <circle cx="24.5" cy="23" r="5.5" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.18"/>
  </svg>`,
  exaction_squad: `<svg viewBox="0 0 36 36" fill="none">
    <path d="M8 6H28V19C28 26 18 32 18 32C18 32 8 26 8 19V6Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.15" stroke-linejoin="round"/>
    <path d="M18 11V24M12 15H24M12 15L10 20H14L12 15ZM24 15L22 20H26L24 15Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  </svg>`

};

function getFactionIconHtml(fid, small = false) {
  const f = FACTIONS[fid];
  const color = fid === 'devlan_tyranids' ? '#ef4444' : (f ? f.color : '#94a3b8');
  const svg = FACTION_ICONS[fid] || FACTION_ICONS.custom;
  const cls = small ? 'faction-emblem-sm' : 'faction-emblem';
  return `<span class="${cls}" style="color:${color};border-color:${color}66;">${svg}</span>`;
}

// ============================================================================
// 2-B. 테러 온 데블란 (Joint Ops: Terror on Devlan) 공식 미션 01~09 데이터
// ============================================================================
const DEVLAN_MISSIONS = [
  {
    id: 1, code: '01', name: '사냥의 시작', eng: 'The Hunt Begins',
    nextWin: '미션 02: 흔적을 따라', nextLose: '미션 02: 흔적을 따라',
    dropZones: 6, hasRedTerror: false,
    setupSummary: '초기 배치 시 NPO 0마리. 1번 카드가 나올 때까지 모든 NPO 카드는 스킵(덱 재셔플 금지). 1번 카드가 나오면 터마건트 10마리를 랜덤 드롭존(1~6) 2" 이내에 배치 후 1마리 운용!',
    stratGambit: '1번 카드 등장 이후 매 전략 단계: 터마건트 D3+1마리 랜덤 드롭존(1~6) 증원.',
    missionAction: '탈출(Escape): 플레이어 모델이 NPO 킬존 끝선(우측)을 넘으면 즉시 탈출 처리.',
    victory: '모든 플레이어 모델이 제거되면 종료. 전체 인원의 1/3 이상(올림) 탈출 시 승리!',
    specialDeck: null,
    initSpawn: () => ({ termagants: 0, rippers: 0, redTerror: false, note: '초기 NPO 없음 (1번 카드 등장 시 10마리 출현)' }),
    cardTable: [
      { min:1, max:7, title:'터마건트 1명 운용', desc:'준비 상태인 터마건트 1명 운용 (이번 운용 동안 플레시보러에 균형 부여).' },
      { min:8, max:10, title:'터마건트 2명 연속 운용', desc:'준비 상태인 터마건트 2명을 연속으로 운용 (플레이어 턴 전).' },
      { min:11, max:13, title:'터마건트 1명 증원', desc:'랜덤 NPO 드롭존(1~6) 내에 터마건트 1명 대기+은폐 상태로 배치.' }
    ]
  },
  {
    id: 2, code: '02', name: '흔적을 따라', eng: 'On the Trail',
    nextWin: '미션 03: 적을 알라', nextLose: '미션 03: 적을 알라',
    dropZones: 3, hasRedTerror: true,
    setupSummary: '초기 배치: 각 NPO 드롭존(목표물 3곳 주변)마다 터마건트 D3마리씩 배치. 시작 시 11~13번 카드는 덱에서 제외하고, TP 2 전략 단계에 11~13번을 추가해 셔플 (나올 때까지 재셔플 금지).',
    stratGambit: 'TP 2 준비 단계: 11~13번(레드 테러) 카드를 덱에 추가. 레드 테러가 플레이어를 쓰러뜨리면 Lurk 전환, 지하로 숨으면 이번 판 영구 퇴장.',
    missionAction: '터널 파괴 (1AP): TP 2부터 점령한 목표물 파괴 → 목표물 3" 내 리퍼 스웜(이미 있으면 터마건트) 1마리 소환 후 D3+2 피해.',
    victory: '목표물 3개를 모두 파괴하면 즉시 승리! 전원 무력화 시 패배.',
    specialDeck: { type:'tp2_add', label:'TP2 레드 테러 카드(11~13) 덱 합류', cards:[11,12,13] },
    initSpawn: () => {
      const a = rollD3(), b = rollD3(), c = rollD3();
      return { termagants: Math.min(10, a+b+c), rippers: 0, redTerror: true, note: `드롭존 3곳 D3 굴림: ${a}+${b}+${c} = 터마건트 ${Math.min(10,a+b+c)}마리 배치 (레드 테러 지하 대기)` };
    },
    cardTable: [
      { min:1, max:5, title:'터마건트/리퍼 스웜 1명 운용', desc:'준비 상태인 터마건트 또는 리퍼 스웜 1명 운용.' },
      { min:6, max:7, title:'터마건트 2명 연속 운용', desc:'준비 상태인 터마건트 2명 연속 운용.' },
      { min:8, max:10, title:'터마건트 1명 증원', desc:'파괴되지 않은 랜덤 목표물 3" 이내에 터마건트 1명 대기+은폐 배치.' },
      { min:11, max:13, title:'레드 테러 운용!', desc:'레드 테러 운용! (지하에서 영구 퇴장했다면 버리고 1장 다시 뽑기)' }
    ]
  },
  {
    id: 3, code: '03', name: '적을 알라', eng: 'Know Your Foe',
    nextWin: '미션 04: 야수의 소굴', nextLose: '미션 04: 야수의 소굴',
    dropZones: 3, hasRedTerror: true,
    setupSummary: '초기 배치 시 NPO 0마리. 운용 카드를 뽑을 때마다 터마건트(드롭존 1~3) 및 레드 테러 등장. 레드 테러가 플레이어를 쓰러뜨리면 즉시 Lurk 전환.',
    stratGambit: '특수 전략 없음 (카드로 등장). 스캔 마커를 보유한 플레이어는 NPO 최우선 표적!',
    missionAction: '스캔 (1AP): 레드 테러가 유효 대상일 때 1D6 + 거리(인치) ≤ 9이면 스캔 마커 획득! 탈출(Escape): 우측 NPO 끝선 통과 시 탈출.',
    victory: '전원 제거 시 종료. 전체 1/3 이상(올림) 탈출 + 그중 최소 1명이 스캔 마커를 들고 탈출하면 승리!',
    specialDeck: null,
    initSpawn: () => ({ termagants: 0, rippers: 0, redTerror: true, note: '초기 터마건트 0마리 · 레드 테러 지하 대기 (카드로 출현)' }),
    cardTable: [
      { min:1, max:4, title:'터마건트 1명 운용', desc:'준비 상태인 터마건트 1명 운용 (전장에 없으면 5-6 결과로 1명 증원).' },
      { min:5, max:6, title:'터마건트 1명 증원', desc:'랜덤 NPO 드롭존(1~3) 내에 터마건트 1명 대기+은폐 배치.' },
      { min:7, max:11, title:'레드 테러 운용!', desc:'레드 테러 운용 (지하라면 Emerge로 등장).' },
      { min:12, max:13, title:'레드 테러 운용 (잠복 전환)', desc:'레드 테러 운용. 이미 전장에 있다면 즉시 Lurk 모드로 전환!' }
    ]
  },
  {
    id: 4, code: '04', name: '야수의 소굴', eng: 'Lair of the Beast',
    nextWin: '미션 05: 몰아내기', nextLose: '미션 06: 사냥당하는 사냥꾼',
    dropZones: 1, hasRedTerror: true,
    setupSummary: '초기 배치: 터마건트 10마리를 NPO 드롭존(상단)에 배치. 카드 8~13번은 별도 [수색 덱(Search Deck)]으로 분리!',
    stratGambit: '수색(Search)으로 뽑은 8~13번 카드는 NPO 버린 더미로 들어가 다음 셔플 때 레드 테러 카드로 합류합니다!',
    missionAction: '수색 (1AP): 점령한 목표물에서 [수색 카드 뽑기] 실행 (9, 11, 13번이 나오면 소굴(Lair) 확정!).',
    victory: 'TP 3 이후 매 턴 종료 시 종료 선택 가능. 전장에 소굴(Lair) 3개가 밝혀지고 그중 2개 이상 점령 시 승리!',
    specialDeck: { type:'search', label:'수색 덱 (8~13)', cards:[8,9,10,11,12,13] },
    initSpawn: () => ({ termagants: 10, rippers: 0, redTerror: true, note: '터마건트 10마리 상단 드롭존 배치 · 8~13번 수색 덱 분리 완료' }),
    cardTable: [
      { min:1, max:3, title:'터마건트/리퍼 스웜 1명 운용', desc:'준비 상태인 터마건트 또는 리퍼 스웜 1명 운용.' },
      { min:4, max:5, title:'터마건트 2명 연속 운용', desc:'준비 상태인 터마건트 2명 연속 운용.' },
      { min:6, max:7, title:'터마건트 1명 증원', desc:'NPO 드롭존에 터마건트 1명 배치 (이미 10마리면 무효).' },
      { min:8, max:13, title:'레드 테러 운용!', desc:'레드 테러 운용!' }
    ]
  },
  {
    id: 5, code: '05', name: '몰아내기', eng: 'Flushed Out',
    nextWin: '미션 07: 처형', nextLose: '미션 08: 하늘의 포화',
    dropZones: 3, hasRedTerror: true,
    setupSummary: '초기 배치: NPO 드롭존 1~3의 고지에 각각 터마건트 D3마리 배치. 10~13번은 별도 [매복 덱(Ambush Deck)]으로 분리! 플레이어가 드롭존 2" 이내 접근 시 매복 카드 1장 뽑기.',
    stratGambit: '궁지(Cornered): 레드 테러가 Emerge할 때 2D6 굴려 그 인치 이내에 플레이어가 있으면 이번 운용 APL -1.',
    missionAction: '드롭존 수색: 드롭존 1~3에 2" 이내 진입 시 [매복 카드 뽑기] 실행 (13번 나오면 레드 테러 출현!).',
    victory: '레드 테러가 누적 재생 토큰 3개를 획득하고 지하로 들어가면 즉시 승리!',
    specialDeck: { type:'ambush', label:'매복 덱 (10~13)', cards:[10,11,12,13] },
    initSpawn: () => {
      const a = rollD3(), b = rollD3(), c = rollD3();
      return { termagants: Math.min(10, a+b+c), rippers: 0, redTerror: true, note: `드롭존 1~3 고지: ${a}+${b}+${c} = 터마건트 ${Math.min(10,a+b+c)}마리 · 10~13 매복 덱 분리` };
    },
    cardTable: [
      { min:1, max:4, title:'터마건트 1명 운용', desc:'준비 상태인 터마건트 1명 운용.' },
      { min:5, max:6, title:'터마건트 2명 연속 운용', desc:'준비 상태인 터마건트 2명 연속 운용.' },
      { min:7, max:13, title:'레드 테러 운용!', desc:'레드 테러 운용! (아직 매복 덱에서 등장 전이면 무효/스킵)' }
    ]
  },
  {
    id: 6, code: '06', name: '사냥당하는 사냥꾼', eng: 'The Hunters Hunted',
    nextWin: '미션 08: 하늘의 포화', nextLose: '미션 09: 최후의 항전',
    dropZones: 6, hasRedTerror: true,
    setupSummary: '초기 배치: NPO와 교대 배치. 터마건트 D3+6마리 랜덤 드롭존(1~6) 배치. 플레이어는 1D6(5-6 재굴림)으로 중앙 1~4구역에 분산 배치! 8~13번은 [감지 덱(Sense Deck)] 분리.',
    stratGambit: 'TP 2부터 매 전략 단계: 터마건트 D3+1마리 증원. 사격/근접/피해 행동이 발생할 때마다 감지 덱에서 1장을 버린 더미로 추가!',
    missionAction: '전투 발생 시마다 [감지 카드 1장 추가] 버튼을 눌러 레드 테러 카드를 덱에 합류시키세요.',
    victory: 'TP 3 이후 매 턴 종료 시, 생존한 아군 전원이 같은 플레이어 구역(1~4) 안에 있고 아군 APL 합계가 적보다 4 이상 높으며 레드 테러가 없으면 승리!',
    specialDeck: { type:'sense', label:'감지 덱 (8~13)', cards:[8,9,10,11,12,13] },
    initSpawn: () => {
      const n = Math.min(10, rollD3() + 6);
      return { termagants: n, rippers: 0, redTerror: true, note: `D3+6 결과: 터마건트 ${n}마리 랜덤 드롭존 배치 · 8~13 감지 덱 분리` };
    },
    cardTable: [
      { min:1, max:4, title:'터마건트 1명 운용', desc:'준비 상태인 터마건트 1명 운용.' },
      { min:5, max:7, title:'터마건트 2명 연속 운용', desc:'준비 상태인 터마건트 2명 연속 운용.' },
      { min:8, max:13, title:'레드 테러 운용!', desc:'레드 테러 운용! (첫 등장은 랜덤 드롭존 1~6에 지상 출현)' }
    ]
  },
  {
    id: 7, code: '07', name: '처형', eng: 'Execution',
    nextWin: '영광스러운 캠페인 승리!', nextLose: '미션 08: 하늘의 포화',
    dropZones: 3, hasRedTerror: true,
    setupSummary: '초기 배치: NPO 0마리. 플레이어가 중앙 드롭존 4의 2" 이내 진입 시 레드 테러 등장 (등장 전까지 7~13번 카드 스킵).',
    stratGambit: '매 전략 단계: 터마건트 D3+1마리 드롭존 1~3 증원. 부상당한 야수: 레드 테러가 재생 토큰을 얻을 때마다 최대 Wounds가 D6+4 영구 감소 + 버린 카드 1장 영구 제거(1, 13 제외)!',
    missionAction: '드롭존 4(중앙 요새)에 2" 이내 접근하여 레드 테러를 끌어내고 처치하세요.',
    victory: '레드 테러의 최대 Wounds가 0 이하가 되면 즉시 승리! (영광스러운 캠페인 승리)',
    specialDeck: null,
    initSpawn: () => ({ termagants: 0, rippers: 0, redTerror: true, note: '초기 터마건트 0마리 · 드롭존 4 진입 시 레드 테러 출현' }),
    cardTable: [
      { min:1, max:2, title:'터마건트 1명 운용', desc:'준비 상태인 터마건트 1명 운용.' },
      { min:3, max:4, title:'터마건트 2명 연속 운용', desc:'준비 상태인 터마건트 2명 연속 운용.' },
      { min:5, max:6, title:'터마건트 1명 증원', desc:'드롭존 1~3 중 랜덤 위치에 터마건트 1명 대기+은폐 배치.' },
      { min:7, max:12, title:'레드 테러 운용!', desc:'레드 테러 운용!' },
      { min:13, max:13, title:'레드 테러 광폭화 (APL+1)', desc:'레드 테러 운용! 이번 운용 APL +1 (3AP) & 근접(근접전) 2회 가능!' }
    ]
  },
  {
    id: 8, code: '08', name: '하늘의 포화', eng: 'Fire from the Skies',
    nextWin: '명예로운 캠페인 승리!', nextLose: '미션 09: 최후의 항전',
    dropZones: 3, hasRedTerror: true,
    setupSummary: '초기 배치: NPO 0마리. 매 전략 단계마다 드롭존 1~3 각각 터마건트 D3마리씩 증원.',
    stratGambit: '비콘 폭격으로 레드 테러에게 한 번에 8 이상 피해를 주면 버린 카드 1장 영구 제거(1, 13 제외)!',
    missionAction: '비콘 설치 (1AP): 3" 내 비콘 설치 & 1D6 굴림 → 그 수만큼 운용 후 반경 1D6" 내 모든 모델에 2D6 피해! (고지 아래 제외)',
    victory: '비콘 폭격으로 레드 테러에게 준 누적 피해가 35 이상이 되면 즉시 승리! (명예로운 캠페인 승리)',
    specialDeck: { type:'beacon_dmg', label:'비콘 누적 피해 추적 (목표 35)', cards:[] },
    initSpawn: () => ({ termagants: 0, rippers: 0, redTerror: true, note: '초기 터마건트 0마리 (전략 단계마다 드롭존 1~3 각각 D3 증원)' }),
    cardTable: [
      { min:1, max:4, title:'터마건트 1명 운용', desc:'준비 상태인 터마건트 1명 운용.' },
      { min:5, max:6, title:'터마건트 2명 연속 운용', desc:'준비 상태인 터마건트 2명 연속 운용.' },
      { min:7, max:13, title:'레드 테러 운용!', desc:'레드 테러 운용!' }
    ]
  },
  {
    id: 9, code: '09', name: '최후의 항전', eng: 'Last Stand',
    nextWin: '명예로운 패배 (TP 5 생존)', nextLose: '분전 끝의 패배',
    dropZones: 6, hasRedTerror: true,
    setupSummary: '초기 배치: NPO 0마리. 플레이어는 중앙 요새 내부 배치 & 추가 장비 +2개 선택 가능! 레드 테러 첫 Emerge는 킬존 4개 모서리 중 랜덤.',
    stratGambit: '매 전략 단계: 터마건트 D3+2마리 랜덤 드롭존(1~6) 증원. 영웅적 저항: 레드 테러 체력을 0으로 깎은 모델은 1D6 굴려 버프 & D6만큼 체력 회복!',
    missionAction: '영웅적 저항(1D6): 1-2(다음 카드 확인/버리기) / 3-4(무료 3" 이동·돌격·후퇴) / 5-6(게임 끝까지 APL +1).',
    victory: 'TP 5 시작 시점까지 플레이어 모델이 최소 1명이라도 살아남으면 미션 승리! (전멸할 때까지 무한 서바이벌 가능)',
    specialDeck: null,
    initSpawn: () => ({ termagants: 0, rippers: 0, redTerror: true, note: '초기 터마건트 0마리 · 추가 장비 +2개 가능 · TP 5까지 생존하라!' }),
    cardTable: [
      { min:1, max:4, title:'터마건트 1명 운용', desc:'준비 상태인 터마건트 1명 운용.' },
      { min:5, max:6, title:'터마건트 2명 연속 운용', desc:'준비 상태인 터마건트 2명 연속 운용.' },
      { min:7, max:13, title:'레드 테러 운용!', desc:'레드 테러 운용! (첫 등장은 킬존 랜덤 모서리)' }
    ]
  }
];


const ARMY_CATEGORIES = [
  { id: 'all', name: '전체', icon: '' },
  { id: 'imperium', name: '제국', icon: '' },
  { id: 'chaos', name: '카오스', icon: '' },
  { id: 'aeldari', name: '엘다', icon: '' },
  { id: 'tau', name: '타우', icon: '' },
  { id: 'tyranids', name: '타이라니드', icon: '' },
  { id: 'necrons', name: '네크론', icon: '' },
  { id: 'votann', name: '보탄', icon: '' },
  { id: 'orks', name: '오크', icon: '' },
  { id: 'npo', name: 'NPO', icon: '' }
];

const FACTIONS = {
  nemesis_claw: {
    id:'nemesis_claw', army:'chaos', name:'네메시스 클로우', eng:'Nemesis Claw', tag:'나이트로드', color:'#6366f1',
    minSize:6, maxSize:6, leaderMode:'fixed',
    ruleSummary:'어둠의 장막(은폐/엄폐 시 원거리 방어 보너스) · 공포(근접 압박)',
    ruleText:'비저너리(필수) + 5명 선택 (총 6명)',
    recommended:['nc_visionary','nc_fearmonger','nc_screecher','nc_skinthief','nc_gunner','nc_heavy_gunner'],
    leaders:[{
      key:'nc_visionary', name:'비저너리', role:'리더', w:15, apl:3, sv:'3+', m:'6"',
      triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['어둠의 장막','예지'], customAlert:'', customCond:'' },
      slots:[
        { id:'ranged', label:'사격 무장', selected:'plasma', options:[
          { id:'plasma', label:'플라즈마 피스톨', weapons:[W.ncPlasmaPistol] },
          { id:'bolt', label:'볼트 피스톨', weapons:[W.ncBoltPistol] }
        ]},
        { id:'melee', label:'근접 무장', selected:'glaive', options:[
          { id:'glaive', label:'노스트라만 체인블레이드', weapons:[W.ncChainglaive] },
          { id:'fist', label:'파워 피스트', weapons:[W.ncPowerFist] },
          { id:'maul', label:'파워 몰', weapons:[W.ncPowerMaul] },
          { id:'power', label:'파워 웨폰', weapons:[W.ncPowerWeapon] }
        ]}
      ], fixedWeapons:[]
    }],
    pool:[
      { key:'nc_fearmonger', name:'피어몽거', role:'지원', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['어둠의 장막','공포'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncScopedBoltPistol, W.ncTaintedBlade, W.ncTerrorchem] },
      { key:'nc_screecher', name:'스크리처', role:'근접', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['어둠의 장막','공포','근접 반격'], customAlert:'부상 적 상대 근접 시 재굴림/추가 피해 체크', customCond:'상대 모델이 부상 상태이고 근접 장악 범위(1인치) 내인가요?' }, slots:[], fixedWeapons:[W.ncLightningClaws] },
      { key:'nc_skinthief', name:'스킨시프', role:'암살', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:1, drMeleeOnly:true, deathCheck:false, ignoreInj:false, tags:['어둠의 장막','공포','근접 피해-1'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.ncSkinthiefGlaive] },
      { key:'nc_ventrilokar', name:'벤트릴로카', role:'교란', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['어둠의 장막','교란','아이콘 베어러(점령 APL+1)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.ncChainsword] },
      { key:'nc_gunner', name:'거너', role:'특수화기', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['어둠의 장막'], customAlert:'', customCond:'' },
        slots:[{ id:'main', label:'특수화기 선택', selected:'plasma', options:[
          { id:'plasma', label:'플라즈마 건', weapons:[W.ncPlasmaGun] },
          { id:'melta', label:'멜타건', weapons:[W.ncMeltagun] },
          { id:'flamer', label:'플레이머', weapons:[W.ncFlamer] }
        ]}], fixedWeapons:[W.ncBoltPistol, W.ncFists] },
      { key:'nc_heavy_gunner', name:'헤비 거너', role:'중화기', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['어둠의 장막'], customAlert:'', customCond:'' },
        slots:[{ id:'heavy', label:'중화기 선택', selected:'heavy_bolter', options:[
          { id:'heavy_bolter', label:'헤비 볼터', weapons:[W.ncHeavyBolter] },
          { id:'missile', label:'미사일 런처', weapons:[W.ncMissileLauncher] }
        ]}], fixedWeapons:[W.ncBoltPistol, W.ncFists] },
      { key:'nc_warrior', name:'워리어', role:'보병', w:14, apl:3, sv:'3+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['어둠의 장막'], customAlert:'', customCond:'' },
        slots:[{ id:'kit', label:'로드아웃', selected:'melee', options:[
          { id:'melee', label:'볼트 피스톨 & 체인소드', weapons:[W.ncBoltPistol, W.ncChainsword] },
          { id:'ranged', label:'볼트건 & 피스트', weapons:[W.ncBoltgun, W.ncFists] }
        ]}], fixedWeapons:[] }
    ]
  },

  death_korps: {
    id:'death_korps', army:'imperium', name:'데스 코어 오브 크리그', eng:'Death Korps', tag:'크리그', color:'#10b981',
    minSize:10, maxSize:14, leaderMode:'fixed',
    ruleSummary:'근위병 명령(조준/돌격/엄폐/고정) · 메딕!(1회 구출) · 죽음으로 속죄',
    ruleText:'워치마스터(필수) + 기본 9명 + 추가 트루퍼 최대 4명 (총 10~14명 · 미선택 인원당 무료 전략 플로이)',
    recommended:['dk_watchmaster','dk_confidant','dk_medic','dk_vox','dk_sniper','dk_spotter','dk_bruiser','dk_gunner_plasma','dk_gunner_melta','dk_gunner_grenade'],
    leaders:[{
      key:'dk_watchmaster', name:'워치마스터', role:'리더', w:8, apl:2, sv:'5+', m:'6"',
      triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['근위병 명령','Bring it Down!(Punishing)'], customAlert:'', customCond:'' },
      slots:[{ id:'kit', label:'무장 세트', selected:'plasma_power', options:[
        { id:'plasma_power', label:'플라즈마 피스톨 & 파워 웨폰', weapons:[W.dkPlasmaPistol, W.dkPowerWeapon] },
        { id:'bolt_chain', label:'볼트 피스톨 & 체인소드', weapons:[W.dkWmBoltPistol, W.dkWmChainsword] },
        { id:'relic_power', label:'렐릭 라스피스톨 & 파워 웨폰', weapons:[W.dkWmRelicLaspistol, W.dkPowerWeapon] },
        { id:'boltgun', label:'볼트건 & 총검', weapons:[W.dkWmBoltgun, W.dkWmBayonet] }
      ]}], fixedWeapons:[]
    }],
    pool:[
      { key:'dk_confidant', name:'컨피던트', role:'부지휘', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['지휘 승계','연속 운용'], customAlert:'', customCond:'' },
        slots:[{ id:'kit', label:'무장 선택', selected:'boltgun', options:[
          { id:'boltgun', label:'볼트건 & 총검', weapons:[W.dkBoltgun, W.dkBayonet] },
          { id:'lasgun', label:'라스건 & 총검', weapons:[W.dkLasgun, W.dkBayonet] },
          { id:'pistol', label:'볼트 피스톨 & 체인소드', weapons:[W.dkBoltPistol, W.dkChainsword] },
          { id:'relic', label:'렐릭 라스피스톨 & 체인소드', weapons:[W.dkRelicLaspistol, W.dkChainsword] }
        ]}], fixedWeapons:[] },
      { key:'dk_medic', name:'메딕', role:'의무병', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, isMedic:true, medicUsed:false, tags:['메딕!','메디킷(2D3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkLasgun, W.dkBayonet] },
      { key:'dk_vox', name:'복스-오퍼레이터', role:'통신', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['통신 중계','신호(APL+1)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkLasgun, W.dkBayonet] },
      { key:'dk_sniper', name:'스나이퍼', role:'저격', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['은폐 저격'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkLongLas, W.dkBayonet] },
      { key:'dk_spotter', name:'스포터', role:'관측', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['포격 관측(3" 내 저밀도 색적)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkLasgun, W.dkMortar, W.dkBayonet] },
      { key:'dk_sapper', name:'새퍼', role:'공병', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['원격 지뢰(2")'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkLasgun, W.dkRemoteMine, W.dkBayonet] },
      { key:'dk_bruiser', name:'브루저', role:'근접', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['근접 일반피해 1회 무시','최후의 타격'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkLasgun, W.dkTrenchClub] },
      { key:'dk_veteran', name:'베테랑', role:'고참병', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:1, deathCheck:true, ignoreInj:false, tags:['피해 경감 -1','운용 시 명령'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkLasgun, W.dkBionicArm] },
      { key:'dk_zealot', name:'질럿', role:'광신도', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['사격 방어 전체 재굴림','3" 오라(중상)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkLasgun, W.dkBayonet] },
      { key:'dk_gunner_plasma', name:'거너 (플라즈마)', role:'특수화기', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['죽음으로 속죄'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkPlasmaGun, W.dkBayonet] },
      { key:'dk_gunner_melta', name:'거너 (멜타)', role:'특수화기', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['죽음으로 속죄'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkMeltagun, W.dkBayonet] },
      { key:'dk_gunner_grenade', name:'거너 (그레네이드)', role:'특수화기', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['죽음으로 속죄'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkGrenadeLauncher, W.dkBayonet] },
      { key:'dk_gunner_flamer', name:'거너 (플레이머)', role:'특수화기', w:7, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['죽음으로 속죄'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkFlamer, W.dkBayonet] },
      { key:'dk_trooper', name:'트루퍼', role:'보병', w:7, apl:2, sv:'5+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['GA2'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dkLasgun, W.dkBayonet] }
    ]
  },

  tempestus_aquilons: {
    id:'tempestus_aquilons', army:'imperium', name:'템푸스테스 아퀼론', eng:'Tempestus Aquilons', tag:'강습병', color:'#06b6d4',
    minSize:11, maxSize:11, leaderMode:'fixed',
    ruleSummary:'강하 투입(공중 강하 상태 전환) · 서보-센트리 화력 지원',
    ruleText:'템페스터(필수) + 10명 선택 (총 11명)',
    recommended:['aq_tempestor','aq_sentry','aq_gunfighter','aq_grenadier','aq_marksman','aq_precursor','aq_gunner_plasma','aq_gunner_melta','aq_trooper','aq_trooper','aq_trooper'],
    leaders:[{
      key:'aq_tempestor', name:'템페스터', role:'리더', w:9, apl:3, sv:'4+', m:'6"',
      triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['강하 투입'], customAlert:'', customCond:'' },
      slots:[{ id:'kit', label:'무장 세트', selected:'laspistol_power', options:[
        { id:'laspistol_power', label:'핫샷 라스피스톨 & 파워 웨폰', weapons:[W.aqLaspistol, W.aqPowerWeapon] },
        { id:'relic_chain', label:'렐릭 볼트 피스톨 & 체인소드', weapons:[W.aqRelicBoltPistol, W.aqChainsword] },
        { id:'carbine_fists', label:'핫샷 라스카빈 & 피스트', weapons:[W.aqLascarbine, W.aqTempestorFists] }
      ]}], fixedWeapons:[]
    }],
    pool:[
      { key:'aq_sentry', name:'서보-센트리', role:'포탑', w:10, apl:2, sv:'3+', m:'4"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:true, tags:['부상 무시','사망 시 폭발'], customAlert:'', customCond:'' },
        slots:[{ id:'turret', label:'포탑 주무기', selected:'volley', options:[
          { id:'volley', label:'핫샷 발리건', weapons:[W.aqVolleyGun] },
          { id:'grenade', label:'그레네이드 런처', weapons:[W.aqTurretGrenade] },
          { id:'flamer', label:'플레이머', weapons:[W.ncFlamer] }
        ]}], fixedWeapons:[] },
      { key:'aq_gunfighter', name:'건파이터', role:'쌍권총', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['강하 투입'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aqTwinLaspistols, W.aqKnife] },
      { key:'aq_grenadier', name:'그레네디어', role:'폭발물', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['강하 투입','수류탄 명중+1'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aqLaspistol, W.aqMeltaBomb, W.aqKnife] },
      { key:'aq_marksman', name:'마크스맨', role:'저격', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['강하 투입'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aqLongLas, W.aqKnife] },
      { key:'aq_precursor', name:'프리커서', role:'근접', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['강하 투입','다이내믹(사격/근접 후 무료 3" 질주 · 26.08)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aqLaspistol, W.aqDagger] },
      { key:'aq_gunner_plasma', name:'거너 (플라즈마)', role:'특수화기', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['강하 투입'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aqPlasmaCarbine, W.aqKnife] },
      { key:'aq_gunner_melta', name:'거너 (멜타)', role:'특수화기', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['강하 투입'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aqMeltaCarbine, W.aqKnife] },
      { key:'aq_trooper', name:'트루퍼', role:'강습병', w:8, apl:2, sv:'4+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['강하 투입'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aqLascarbine, W.aqKnife] }
    ]
  },

  angels_of_death: {
    id:'angels_of_death', army:'imperium', name:'엔젤스 오브 데스', eng:'Angels of Death', tag:'스페이스 마린', color:'#f59e0b',
    minSize:6, maxSize:6, leaderMode:'choice',
    ruleSummary:'아스타르테스(2회 사격/근접 가능) · 챕터 전술 8종(주 전술 + 보조 전술 2종 선택)',
    ruleText:'리더 3종 중 택1 + 5명 선택 (총 6명)',
    recommended:['aod_captain','aod_eliminator','aod_heavy_gunner','aod_intercessor_gunner','aod_grenadier','aod_intercessor_warrior'],
    leaders:[
      { key:'aod_captain', name:'스페이스 마린 캡틴', role:'리더', w:15, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','아이언 헤일로'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncPlasmaPistol, W.aodPowerFist] },
      { key:'aod_intercessor_sgt', name:'인터세서 서전트', role:'리더', w:15, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스'], customAlert:'', customCond:'' },
        slots:[
          { id:'ranged', label:'라이플', selected:'bolt', options:[
            { id:'bolt', label:'볼트 라이플', weapons:[W.aodBoltRifle] },
            { id:'auto', label:'오토 볼트 라이플', weapons:[W.aodAutoBoltRifle] },
            { id:'stalker', label:'스토커 볼트 라이플', weapons:[W.aodStalkerBoltRifle] }
          ]},
          { id:'melee', label:'근접 무장 (4A)', selected:'power', options:[
            { id:'power', label:'파워 웨폰 (4A)', weapons:[W.aodIntSgtPowerWeapon] },
            { id:'fist', label:'파워 피스트 (4A)', weapons:[W.aodIntSgtPowerFist] },
            { id:'hammer', label:'썬더 해머 (4A)', weapons:[W.aodIntSgtThunderHammer] },
            { id:'chain', label:'체인소드 (4A)', weapons:[W.aodSgtChainsword] },
            { id:'fists', label:'피스트 (4A)', weapons:[W.ncFists] }
          ]}
        ], fixedWeapons:[] },
      { key:'aod_assault_sgt', name:'어썰트 서전트', role:'리더', w:15, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스'], customAlert:'', customCond:'' },
        slots:[
          { id:'kit', label:'공식 합법 무장 조합 (5A)', selected:'plasma_chain', options:[
            { id:'plasma_chain', label:'플라즈마 피스톨 & 체인소드', weapons:[W.ncPlasmaPistol, W.aodChainsword] },
            { id:'hbolt_fist', label:'헤비 볼트 피스톨 & 파워 피스트', weapons:[W.aodHeavyBoltPistol, W.aodSgtPowerFist] },
            { id:'hbolt_power', label:'헤비 볼트 피스톨 & 파워 웨폰', weapons:[W.aodHeavyBoltPistol, W.aodPowerWeapon] },
            { id:'hbolt_hammer', label:'헤비 볼트 피스톨 & 썬더 해머', weapons:[W.aodHeavyBoltPistol, W.aodThunderHammer] },
            { id:'hbolt_chain', label:'헤비 볼트 피스톨 & 체인소드', weapons:[W.aodHeavyBoltPistol, W.aodChainsword] },
            { id:'flamer_fist', label:'핸드 플레이머 & 파워 피스트', weapons:[W.aodHandFlamer, W.aodSgtPowerFist] },
            { id:'flamer_power', label:'핸드 플레이머 & 파워 웨폰', weapons:[W.aodHandFlamer, W.aodPowerWeapon] },
            { id:'flamer_hammer', label:'핸드 플레이머 & 썬더 해머', weapons:[W.aodHandFlamer, W.aodThunderHammer] },
            { id:'flamer_chain', label:'핸드 플레이머 & 체인소드', weapons:[W.aodHandFlamer, W.aodChainsword] }
          ]}
        ], fixedWeapons:[] }
    ],
    pool:[
      { key:'aod_eliminator', name:'엘리미네이터 스나이퍼', role:'저격', w:12, apl:3, sv:'3+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카멜레올린'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aodSniperRifle, W.ncBoltPistol, W.ncFists] },
      { key:'aod_heavy_gunner', name:'헤비 인터세서 거너', role:'중화기', w:18, apl:3, sv:'3+', m:'5"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:true, tags:['아스타르테스','부상 무시'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aodHeavyBolter, W.ncBoltPistol, W.ncFists] },
      { key:'aod_intercessor_gunner', name:'인터세서 거너', role:'유탄', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스'], customAlert:'', customCond:'' },
        slots:[{ id:'rifle', label:'라이플 선택', selected:'bolt', options:[
          { id:'bolt', label:'볼트 라이플', weapons:[W.aodBoltRifle] },
          { id:'auto', label:'오토 볼트 라이플', weapons:[W.aodAutoBoltRifle] },
          { id:'stalker', label:'스토커 볼트 라이플', weapons:[W.aodStalkerBoltRifle] }
        ]}], fixedWeapons:[W.aodAuxGrenade, W.ncFists] },
      { key:'aod_grenadier', name:'어썰트 그레네디어', role:'돌격', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aodHeavyBoltPistol, W.aodChainsword, W.aodGrenades] },
      { key:'aod_intercessor_warrior', name:'인터세서 워리어', role:'보병', w:14, apl:3, sv:'3+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스'], customAlert:'', customCond:'' },
        slots:[{ id:'rifle', label:'라이플 선택', selected:'bolt', options:[
          { id:'bolt', label:'볼트 라이플', weapons:[W.aodBoltRifle] },
          { id:'auto', label:'오토 볼트 라이플', weapons:[W.aodAutoBoltRifle] },
          { id:'stalker', label:'스토커 볼트 라이플', weapons:[W.aodStalkerBoltRifle] }
        ]}], fixedWeapons:[W.ncFists] },
      { key:'aod_assault_warrior', name:'어썰트 워리어', role:'돌격', w:14, apl:3, sv:'3+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.aodHeavyBoltPistol, W.aodChainsword] }
    ]
  },

  deathwatch: {
    id:'deathwatch', army:'imperium', name:'데스워치', eng:'Deathwatch', tag:'외계인 사냥꾼', color:'#64748b',
    minSize:5, maxSize:5, leaderMode:'none',
    ruleSummary:'베테랑 아스타르테스(2회 사격/근접) · 특수 탄약(SIA) · Suffer Not the Alien(제국 없음 · 카오스 집요 · 제노스 혹독 · 26.12.02)',
    ruleText:'11종 중 중복 없이 5명 선택 (그라비스 최대 1명)',
    recommended:['dw_sergeant','dw_aegis','dw_blademaster','dw_bombard','dw_gunner'],
    leaders:[],
    pool:[
      { key:'dw_sergeant', name:'워치 서전트', role:'리더', w:15, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['베테랑 아스타르테스','전략 지휘(0CP)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncPlasmaPistol, W.aodPowerWeapon] },
      { key:'dw_aegis', name:'이지스 베테랑', role:'방패', w:15, apl:3, sv:'2+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['스톰 실드(관통-1)','방패 막기(2개)'], customAlert:'스톰 실드: 사격 피격 시 상대 관통 -1 (관통 1 무시) / 근접 막기 1개로 성공 2개 방어', customCond:'사격 피격(관통 -1) 또는 스톰 실드 근접 막기 적용 중인가요?' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.dwPowerMaulShield] },
      { key:'dw_blademaster', name:'블레이드마스터', role:'결투가', w:15, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:true, tags:['선제 막기','페이즈 스윕','명중 저하 무시'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dwSpecialBoltPistol, W.dwXenophaseBlade] },
      { key:'dw_bombard', name:'봄바드 베테랑', role:'GRAVIS', w:18, apl:3, sv:'3+', m:'5"', gravis:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['GRAVIS','프래그 캐논'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.dwFragCannon, W.dwFists] },
      { key:'dw_breacher', name:'브리처 베테랑', role:'GRAVIS', w:18, apl:3, sv:'3+', m:'5"', gravis:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['GRAVIS','멜타 밤'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dwHellstormBoltRifle, W.aodAuxGrenade, W.dwMeltaBomb, W.dwFists] },
      { key:'dw_demolisher', name:'데몰리셔 베테랑', role:'해머', w:15, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:1, drMeleeOnly:true, drMinDmg:3, deathCheck:false, ignoreInj:false, tags:['근접 피해-1','돌격 무자비/집요'], customAlert:'공격적 힘: 근접전 시 3 이상 피해 -1 (돌격 시 해머 무자비 & 집요)', customCond:'근접 전투(근접전/반격) 중 3 이상의 피해를 입었나요?' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.dwHeavyThunderHammer] },
      { key:'dw_disruptor', name:'디스럽터 베테랑', role:'전자전', w:13, apl:3, sv:'3+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['옴니-스크램블러','오스펙스 0CP'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dwMarksmanCarbine, W.dwFists] },
      { key:'dw_gunner', name:'거너 베테랑', role:'플라즈마', w:15, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['헤비 플라즈마'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.dwHeavyPlasma, W.dwFists] },
      { key:'dw_headtaker', name:'헤드테이커', role:'암살', w:13, apl:3, sv:'3+', m:'7"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['은폐 돌격','암습 연속 타격'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dwSpecialBoltPistol, W.dwCombatKnives] },
      { key:'dw_hordeslayer', name:'호드-슬레이어', role:'GRAVIS', w:18, apl:3, sv:'3+', m:'5"', gravis:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['GRAVIS','인페르누스'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.dwInfernusHeavyBolter, W.dwFists] },
      { key:'dw_marksman', name:'마크스맨 베테랑', role:'저격', w:15, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['전 구역 엄호'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.dwStalkerBoltRifle, W.dwFists] }
    ]
  },

  murderwing: {
    id:'murderwing', army:'chaos', name:'머더윙', eng:'Murderwing', tag:'카오스 랩터', color:'#9333ea',
    minSize:6, maxSize:6, leaderMode:'fixed',
    ruleSummary:'점프 팩(BOOST 도약 돌격 7" 상향 · 일반 돌격 8" 유지 [26.12.02 패치]) · 아스타르테스(2회 사격/근접)',
    ruleText:'카오스 로드(필수) + 5명 선택 (총 6명 · 플라즈마/멜타 최대 2명)',
    recommended:['mw_lord','mw_champion','mw_curseclaw','mw_depredator','mw_skysear','mw_warptalon'],
    leaders:[{
      key:'mw_lord', name:'카오스 로드', role:'리더', w:15, apl:3, sv:'3+', m:'6"',
      triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['점프 팩','저주의 길'], customAlert:'저주의 길(Path to Damnation): D6 > 저주 포인트 시 피해 경감 / 미만 시 자해', customCond:'저주 포인트(시작 1)를 사용해 D6 도박 판정을 시도하시겠습니까?' },
      slots:[{ id:'kit', label:'무장 세트 선택', selected:'relic_claws', options:[
        { id:'relic_claws', label:'렐릭 라이트닝 클로우 (쌍수)', weapons:[W.mwRelicClaws] },
        { id:'plasma_fist', label:'플라즈마 피스톨 & 파워 피스트', weapons:[W.ncPlasmaPistol, W.mwPowerFist] },
        { id:'plasma_power', label:'플라즈마 피스톨 & 파워 웨폰', weapons:[W.ncPlasmaPistol, W.aodPowerWeapon] },
        { id:'plasma_claw', label:'플라즈마 피스톨 & 라이트닝 클로우', weapons:[W.ncPlasmaPistol, W.mwLightningClaw] },
        { id:'bolt_fist', label:'볼트 피스톨 & 파워 피스트', weapons:[W.ncBoltPistol, W.mwPowerFist] },
        { id:'bolt_power', label:'볼트 피스톨 & 파워 웨폰', weapons:[W.ncBoltPistol, W.aodPowerWeapon] },
        { id:'bolt_claw', label:'볼트 피스톨 & 라이트닝 클로우', weapons:[W.ncBoltPistol, W.mwLightningClaw] }
      ]}], fixedWeapons:[]
    }],
    pool:[
      { key:'mw_champion', name:'챔피언', role:'결투가', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['점프 팩','도전(+1CP)'], customAlert:'', customCond:'' },
        slots:[
          { id:'pistol', label:'피스톨', selected:'plasma', options:[
            { id:'plasma', label:'플라즈마 피스톨', weapons:[W.ncPlasmaPistol] },
            { id:'bolt', label:'볼트 피스톨', weapons:[W.ncBoltPistol] }
          ]},
          { id:'melee', label:'근접 무장', selected:'power', options:[
            { id:'power', label:'파워 웨폰', weapons:[W.aodPowerWeapon] },
            { id:'fist', label:'파워 피스트', weapons:[W.mwPowerFist] }
          ]}
        ], fixedWeapons:[] },
      { key:'mw_curseclaw', name:'커스클로', role:'변이', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:true, ignoreInj:false, tags:['점프 팩','스내치(도약)','최후의 타격'], customAlert:'광란의 공격: 근접 무력화 시 미해결 성공 1개로 최후의 타격 가능', customCond:'근접전 도중 무력화가 되었고 미해결 성공 주사위가 남아있나요?' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.mwMutatedClaws] },
      { key:'mw_depredator', name:'데프레데이터', role:'도끼', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['점프 팩','카빙 블로우(2D3)','처치 시 APL-1'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.mwGreatChainaxe] },
      { key:'mw_huntmaster', name:'헌트마스터', role:'추격', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['점프 팩','상공 강습(2D3+1)','후퇴 저지'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.aodPowerWeapon] },
      { key:'mw_shrieker', name:'슈리커', role:'교란', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['점프 팩','비명(D3·APL-1)','3" 점령 방해'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.aodChainsword] },
      { key:'mw_skysear', name:'스카이시어', role:'특수화기', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['점프 팩','특수화기'], customAlert:'', customCond:'' },
        slots:[{ id:'main', label:'특수화기 선택', selected:'melta', options:[
          { id:'melta', label:'멜타건', weapons:[W.ncMeltagun] },
          { id:'plasma', label:'플라즈마 건', weapons:[W.ncPlasmaGun] },
          { id:'flamer', label:'플레이머', weapons:[W.ncFlamer] }
        ]}], fixedWeapons:[W.ncBoltPistol, W.dwFists] },
      { key:'mw_warptalon', name:'워프 탈론', role:'매복', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['점프 팩','워프 매복(TP2)','3" 밖 차폐'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.mwWarpClaws] },
      { key:'mw_raptor', name:'랩터', role:'강습병', w:14, apl:3, sv:'3+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['점프 팩','도약 시 부상 무시'], customAlert:'', customCond:'' },
        slots:[{ id:'pistol', label:'피스톨 선택', selected:'bolt', options:[
          { id:'bolt', label:'볼트 피스톨', weapons:[W.ncBoltPistol] },
          { id:'plasma', label:'플라즈마 피스톨', weapons:[W.ncPlasmaPistol] }
        ]}], fixedWeapons:[W.aodChainsword] }
    ]
  },

  celestian_insidiants: {
    id:'celestian_insidiants', army:'imperium', name:'셀레스티안 인시디언트', eng:'Celestian Insidiants', tag:'마녀 사냥꾼', color:'#e11d48',
    minSize:9, maxSize:9, leaderMode:'fixed',
    ruleSummary:'고무(중상) · 순교(6" 축복) · 마녀 사냥꾼(사이킥 사격 면역) · 성유물(TP당 1회·전투당 2회)',
    ruleText:'슈페리어(필수) + 8명 선택 (총 9명 · 크리메이터 최대 2명)',
    recommended:['ci_superior','ci_abjuror','ci_censor','ci_cremator','ci_denuncia','ci_mortisanctus','ci_reliquarius','ci_warrior','ci_warrior'],
    leaders:[{
      key:'ci_superior', name:'인시디언트 슈페리어', role:'리더', w:10, apl:3, sv:'3+', m:'6"',
      triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['영적 멘토(6" 고무)','고무 시 0CP 플로이'], customAlert:'', customCond:'' },
      slots:[{ id:'kit', label:'무장 세트', selected:'condemnor', options:[
        { id:'condemnor', label:'렐릭 컨뎀너 & 렐릭 볼트 피스톨 & 널 메이스', weapons:[W.ciRelicCondemnor, W.ciRelicBoltPistol, W.ciNullMace] },
        { id:'inferno', label:'인페르노 피스톨 & 널 메이스', weapons:[W.ciInfernoPistol, W.ciNullMace] }
      ]}], fixedWeapons:[]
    }],
    pool:[
      { key:'ci_abjuror', name:'앱주러', role:'방패 호위', w:11, apl:2, sv:'2+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['2" 대신 맞기','방패 막기(2개)'], customAlert:'신성한 수호자: 턴당 1회 2" 내 아군 대신 피격 가능 / 방어 태세 막기 1개로 성공 2개 방어', customCond:'아군 2" 이내 및 시야 확보 상태인가요? (폭발/격류 제외)' }, slots:[], fixedWeapons:[W.ciBlessedSwordShield] },
      { key:'ci_censor', name:'센서', role:'널 필드', w:9, apl:2, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아이콘(APL+1)','널 필드(적 이동-2"/명중-1)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ciVirge] },
      { key:'ci_cremator', name:'크리메이터', role:'화염', w:9, apl:2, sv:'3+', m:'6"', duplicate:true, maxCount:2, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['화염 정화(6" 고무)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ciHandFlamer, W.ciNullMace] },
      { key:'ci_denuncia', name:'데눈시아', role:'선동/지원', w:9, apl:2, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['고무 소모→축복','의심과 처단 0CP'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ciVoiceCondemn, W.ciStaffDeclam] },
      { key:'ci_mortisanctus', name:'모티산크투스', role:'결투가', w:9, apl:2, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['선제 막기','최후통첩(8")'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ciBlessedBroadsword] },
      { key:'ci_reliquarius', name:'렐리콰리우스', role:'성유물', w:9, apl:2, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['3" 적 점령 APL-1','거점 점령 시 6" 고무'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.ciCondemnor, W.ciGunButt] },
      { key:'ci_warrior', name:'워리어', role:'보병', w:9, apl:2, sv:'3+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['고무 시 결정적 피해+1'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncBoltPistol, W.ciCondemnor, W.ciNullMace] }
    ]
  },

  spectre_squad: {
    id:'spectre_squad', army:'imperium', name:'스펙터 스쿼드', eng:'Spectre Squad', tag:'정찰 특공대', color:'#059669',
    minSize:11, maxSize:11, leaderMode:'fixed',
    ruleSummary:'정예 야전술(적 운용 인터럽트) · 위장 망토(엄폐 방호 +1 또는 결정적 성공 1)',
    ruleText:'베테랑 서전트(필수) + 복스-릴레이 비콘 + 9명 선택 (총 11명)',
    recommended:['sp_sergeant','sp_beacon','sp_medicae','sp_grenadier','sp_guide','sp_gunner','sp_heavy_gunner','sp_loader','sp_sharpshooter','sp_stub_gunner','sp_vox'],
    leaders:[{
      key:'sp_sergeant', name:'베테랑 서전트', role:'리더', w:9, apl:2, sv:'5+', m:'6"',
      triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['임무 하달(0AP)','위장 망토'], customAlert:'', customCond:'' },
      slots:[], fixedWeapons:[W.spScopedCarbine, W.spBionicArm]
    }],
    pool:[
      { key:'sp_beacon', name:'복스-릴레이 비콘', role:'필수 장치', w:3, apl:1, sv:'5+', m:'0"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['선배치','6" 신호(APL+1)','소모품(본체 통과 가능·26.10)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[] },
      { key:'sp_medicae', name:'야전 의무병', role:'의무병', w:8, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, isMedic:true, medicUsed:false, tags:['메딕!','메디킷(2D3)','위장 망토'], customAlert:'', customCond:'' },
        slots:[{ id:'main', label:'주무기 선택', selected:'carbine', options:[
          { id:'carbine', label:'라스카빈 & 개머리판', weapons:[W.spLascarbine, W.spGunButt] },
          { id:'rifle', label:'라스라이플 & 개머리판', weapons:[W.spLasrifle, W.spGunButt] }
        ]}], fixedWeapons:[] },
      { key:'sp_grenadier', name:'그레네디어', role:'폭발물', w:8, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['수류탄 명중+1','멜타 지뢰(2D6+3)'], customAlert:'', customCond:'' },
        slots:[{ id:'main', label:'주무기 선택', selected:'carbine', options:[
          { id:'carbine', label:'라스카빈 & 개머리판', weapons:[W.spLascarbine, W.spGunButt] },
          { id:'rifle', label:'라스라이플 & 개머리판', weapons:[W.spLasrifle, W.spGunButt] }
        ]}], fixedWeapons:[] },
      { key:'sp_guide', name:'가이드', role:'정찰', w:8, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['지형 정찰(등반/해치)','추가 장비'], customAlert:'', customCond:'' },
        slots:[{ id:'main', label:'주무기 선택', selected:'carbine', options:[
          { id:'carbine', label:'라스카빈 & 개머리판', weapons:[W.spLascarbine, W.spGunButt] },
          { id:'rifle', label:'라스라이플 & 개머리판', weapons:[W.spLasrifle, W.spGunButt] }
        ]}], fixedWeapons:[] },
      { key:'sp_gunner', name:'거너', role:'특수화기', w:8, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['위장 망토'], customAlert:'', customCond:'' },
        slots:[{ id:'main', label:'특수화기 선택', selected:'plasma', options:[
          { id:'plasma', label:'플라즈마 건', weapons:[W.ncPlasmaGun] },
          { id:'melta', label:'멜타건', weapons:[W.ncMeltagun] }
        ]}], fixedWeapons:[W.spGunButt] },
      { key:'sp_heavy_gunner', name:'헤비 거너', role:'중화기', w:8, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['화기반(로더 인접 시 질주 가능)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.spLaspistol, W.spMissileLauncher, W.spFists] },
      { key:'sp_loader', name:'로더', role:'장전수', w:8, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['사격 지원(재굴림 1)','무료 사격(1AP)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.spLaspistol, W.spFists] },
      { key:'sp_sharpshooter', name:'샤프슈터', role:'저격', w:8, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['은폐 초탄(무성)','위장 망토'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.spLongLas, W.spGunButt] },
      { key:'sp_stub_gunner', name:'스터브-거너', role:'제압 사격', w:8, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['3" 제압(적 ATK-1)','위장 망토'], customAlert:'제압 사격: 교전 상태 & 시야 내 3" 적 무기 ATK -1 (최소 1)', customCond:'교전 명령이며 적 장악 범위 밖, 대상이 시야 내 3" 이내인가요?' }, slots:[], fixedWeapons:[W.spAutostubber, W.spFists] },
      { key:'sp_vox', name:'복스-오퍼레이터', role:'통신', w:8, apl:2, sv:'5+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['신호(APL+1)','야전술 포인트 +1'], customAlert:'', customCond:'' },
        slots:[{ id:'main', label:'주무기 선택', selected:'rifle', options:[
          { id:'rifle', label:'라스라이플 & 개머리판', weapons:[W.spLasrifle, W.spGunButt] },
          { id:'carbine', label:'라스카빈 & 개머리판', weapons:[W.spLascarbine, W.spGunButt] }
        ]}], fixedWeapons:[] },
      { key:'sp_trooper', name:'트루퍼', role:'정찰병', w:8, apl:2, sv:'5+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['냉철함(0pt 인터럽트)','위장 망토'], customAlert:'', customCond:'' },
        slots:[{ id:'main', label:'주무기 선택', selected:'carbine', options:[
          { id:'carbine', label:'라스카빈 & 개머리판', weapons:[W.spLascarbine, W.spGunButt] },
          { id:'rifle', label:'라스라이플 & 개머리판', weapons:[W.spLasrifle, W.spGunButt] }
        ]}], fixedWeapons:[] }
    ]
  },

  kasrkin: {
    id:'kasrkin', army:'imperium', name:'카스킨', eng:'Kasrkin', tag:'카디아 정예', color:'#16a34a',
    minSize:10, maxSize:10, leaderMode:'fixed',
    ruleSummary:'무술 숙련( 4종 택1·서전트 추가 1) · 속사(이동 안 하면 핫샷 2회 사격)',
    ruleText:'서전트(필수) + 9명 선택 (총 10명 · 거너/샤프슈터 합계 최대 4명)',
    recommended:['ks_sergeant','ks_medic','ks_demo','ks_recon','ks_vox','ks_sharpshooter','ks_gunner_plasma','ks_gunner_melta','ks_gunner_volley','ks_trooper'],
    leaders:[{
      key:'ks_sergeant', name:'카스킨 서전트', role:'리더', w:9, apl:3, sv:'4+', m:'6"',
      triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['베테랑 지휘(숙련+1)','전술 명령(0AP)'], customAlert:'', customCond:'' },
      slots:[{ id:'kit', label:'무장 세트', selected:'plasma_chain', options:[
        { id:'plasma_chain', label:'플라즈마 피스톨 & 체인소드', weapons:[W.ncPlasmaPistol, W.ksSgtChainsword] },
        { id:'bolt_power', label:'볼트 피스톨 & 파워 웨폰', weapons:[W.ncBoltPistol, W.ksSgtPowerWeapon] },
        { id:'laspistol_power', label:'핫샷 라스피스톨 & 파워 웨폰', weapons:[W.ksHotshotLaspistol, W.ksSgtPowerWeapon] },
        { id:'lasgun', label:'핫샷 라스건 & 개머리판', weapons:[W.ksHotshotLasgun, W.ksSgtGunButt] }
      ]}], fixedWeapons:[]
    }],
    pool:[
      { key:'ks_medic', name:'전투 의무병', role:'의무병', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, isMedic:true, medicUsed:false, tags:['메딕!','메디킷(2D3)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ksHotshotLasgun, W.spGunButt] },
      { key:'ks_demo', name:'데모-트루퍼', role:'폭파병', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['멜타 지뢰(2D6+3)','폭발 방호(재굴림 1)'], customAlert:'폭발 방호: 폭발/격류 사격 피격 시 방어 주사위 1개 재굴림', customCond:'폭발 또는 격류 무기(소사 프로필 제외)에 사격 피격 중인가요?' }, slots:[], fixedWeapons:[W.ksHotshotLaspistol, W.spGunButt] },
      { key:'ks_recon', name:'리콘-트루퍼', role:'정찰', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['오스펙스 스캔(8")','재배치 0CP'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ksHotshotLasgun, W.spGunButt] },
      { key:'ks_vox', name:'복스-트루퍼', role:'통신', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['전투 통신(APL+1 ×2회)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ksHotshotLasgun, W.spGunButt] },
      { key:'ks_sharpshooter', name:'샤프슈터', role:'저격 ★', w:8, apl:2, sv:'4+', m:'6"', specLimit:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['위장 망토(포화 무시)','은폐 초탄'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ksMarksmanRifle, W.spGunButt] },
      { key:'ks_gunner_plasma', name:'거너 (플라즈마)', role:'특수 ★', w:8, apl:2, sv:'4+', m:'6"', specLimit:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['특수화기(최대 4)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncPlasmaGun, W.spGunButt] },
      { key:'ks_gunner_melta', name:'거너 (멜타)', role:'특수 ★', w:8, apl:2, sv:'4+', m:'6"', specLimit:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['특수화기(최대 4)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncMeltagun, W.spGunButt] },
      { key:'ks_gunner_volley', name:'거너 (핫샷 발리건)', role:'특수 ★', w:8, apl:2, sv:'4+', m:'6"', specLimit:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['핫샷','특수화기(최대 4)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ksVolleyGun, W.spGunButt] },
      { key:'ks_gunner_grenade', name:'거너 (그레네이드)', role:'특수 ★', w:8, apl:2, sv:'4+', m:'6"', specLimit:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['특수화기(최대 4)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ksGrenadeLauncher, W.spGunButt] },
      { key:'ks_gunner_flamer', name:'거너 (플레이머)', role:'특수 ★', w:8, apl:2, sv:'4+', m:'6"', specLimit:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['특수화기(최대 4)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ncFlamer, W.spGunButt] },
      { key:'ks_trooper', name:'트루퍼', role:'보병', w:8, apl:2, sv:'4+', m:'6"', duplicate:true, triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['적응 장비(연막/섬광탄 무료)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.ksHotshotLasgun, W.spGunButt] }
    ]
  },

  npo_force: {
    id:'npo_force', army:'npo', name:'NPO 적군 부대', eng:'Non-Player Operatives (AI)', tag:'솔로/협동 AI', color:'#ef4444',
    minSize:1, maxSize:20, leaderMode:'none', isNpo:true,
    ruleSummary:'AI 자동 방어 & 근접 대응 · 사격형/돌격형 행동 성향 지원',
    ruleText:'원하는 수량만큼 자유롭게 추가하세요',
    recommended:['npo_boss','npo_heavy','npo_marksman','npo_brawler','npo_brawler','npo_trooper','npo_trooper'],
    leaders:[],
    pool:[
      { key:'npo_trooper', name:'NPO 트루퍼', role:'사격형', w:7, apl:2, sv:'5+', m:'6"', duplicate:true, aiType:'사격형', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['사격형'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.npoAutogun, W.npoBlade] },
      { key:'npo_brawler', name:'NPO 브롤러', role:'돌격형', w:8, apl:2, sv:'5+', m:'6"', duplicate:true, aiType:'돌격형', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['돌격형'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.npoPistol, W.npoBrawlerAxe] },
      { key:'npo_marksman', name:'NPO 마크스맨', role:'사격형', w:8, apl:2, sv:'4+', m:'6"', duplicate:true, aiType:'사격형', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['사격형'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.npoMarksmanRifle, W.npoBlade] },
      { key:'npo_tough', name:'NPO 터프 워리어', role:'돌격형', w:10, apl:2, sv:'4+', m:'6"', duplicate:true, aiType:'돌격형', triggers:{ fnp:0, dr:1, deathCheck:false, ignoreInj:false, tags:['돌격형','피해 경감 -1'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.npoAutogun, W.npoBrawlerAxe] },
      { key:'npo_heavy', name:'NPO 헤비 거너', role:'중화기', w:10, apl:2, sv:'4+', m:'5"', duplicate:true, aiType:'사격형', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['사격형'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.npoHeavyStubber, W.npoBlade] },
      { key:'npo_boss', name:'NPO 보스 / 엘리트', role:'엘리트', w:14, apl:3, sv:'3+', m:'6"', duplicate:true, aiType:'돌격형', triggers:{ fnp:5, dr:0, deathCheck:true, ignoreInj:true, tags:['돌격형','FNP 5+','부상 무시'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.npoBossGun, W.npoBossMelee] }
    ]
  },
  legionaries: {
    id:'legionaries', army:'chaos', name:'리저너리', eng:'Legionaries', tag:'카오스 스페이스 마린', color:'#dc2626',
    minSize:6, maxSize:6, leaderMode:'choice',
    ruleSummary:'카오스의 낙인(코른·너글·슬라네쉬·젠취·언디바이디드) · 아스타르테스 2회 사격/근접',
    ruleText:'리더 2종 택1 + 스페셜리스트/워리어 5명 선택 (총 6명)',
    recommended:['leg_chosen','leg_anointed','leg_balefire','leg_shrivetalon','leg_gunner','leg_heavy'],
    leaders:[
      {
        key:'leg_champ', name:'아스파이어링 챔피언', role:'리더', w:15, apl:3, sv:'3+', m:'6"',
        triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인','신들의 시선(처치 시 APL+1)'], customAlert:'', customCond:'' },
        slots:[
          { id:'ranged', label:'사격 무장', selected:'plasma', options:[
            { id:'plasma', label:'플라즈마 피스톨', weapons:[W.legPlasmaPistol] },
            { id:'tainted', label:'오염된 볼트 피스톨', weapons:[W.legTaintedBoltPistol] }
          ]},
          { id:'melee', label:'근접 무장', selected:'power', options:[
            { id:'power', label:'파워 웨폰', weapons:[W.legPowerWeapon] },
            { id:'fist', label:'파워 피스트', weapons:[W.legPowerFist] },
            { id:'maul', label:'파워 몰', weapons:[W.legPowerMaul] },
            { id:'chainsword', label:'오염된 체인소드', weapons:[W.legTaintedChainsword] }
          ]}
        ], fixedWeapons:[]
      },
      {
        key:'leg_chosen', name:'초즌', role:'리더', w:15, apl:3, sv:'3+', m:'6"',
        triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인','영혼 포식(D3+1 회복)','악마의 오라'], customAlert:'', customCond:'' },
        slots:[
          { id:'ranged', label:'사격 무장', selected:'plasma', options:[
            { id:'plasma', label:'플라즈마 피스톨', weapons:[W.legPlasmaPistol] },
            { id:'tainted', label:'오염된 볼트 피스톨', weapons:[W.legTaintedBoltPistol] }
          ]}
        ], fixedWeapons:[W.legDaemonBlade]
      }
    ],
    pool:[
      { key:'leg_anointed', name:'어노인티드', role:'근접', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인','악마 해방(피해4+ -1·집요·살상 5+)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.legBoltPistol, W.legDaemonicClaw] },
      { key:'leg_balefire', name:'베일파이어 애콜라이트', role:'사이커', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인','사이커','생명력 흡수'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.legBoltPistol, W.legFireblast, W.legLifeSiphon, W.legFellDagger] },
      { key:'leg_butcher', name:'부처', role:'돌격', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인','파괴적 맹공(지원 무시·2" 무료 돌격)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.legBoltPistol, W.legChainaxe] },
      { key:'leg_gunner', name:'거너', role:'화기', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인'], customAlert:'', customCond:'' },
        slots:[{ id:'special', label:'특수 화기', selected:'plasma', options:[
          { id:'plasma', label:'플라즈마 건', weapons:[W.legPlasmaGun] },
          { id:'melta', label:'멜타건', weapons:[W.legMelta] },
          { id:'flamer', label:'플레이머', weapons:[W.legFlamer] }
        ]}], fixedWeapons:[W.legBoltPistol, W.legFists]
      },
      { key:'leg_heavy', name:'헤비 거너', role:'중화기', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인'], customAlert:'', customCond:'' },
        slots:[{ id:'heavy', label:'중화기', selected:'chaincannon', options:[
          { id:'chaincannon', label:'리퍼 체인캐논', weapons:[W.legChaincannon] },
          { id:'hbolter', label:'헤비 볼터', weapons:[W.legHeavyBolter] },
          { id:'missile', label:'미사일 런처', weapons:[W.legMissile] }
        ]}], fixedWeapons:[W.legBoltPistol, W.legFists]
      },
      { key:'leg_icon', name:'아이콘 베어러', role:'깃발', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인','아이콘 베어러(점령 APL+1)','어둠의 신의 총애(+1CP)'], customAlert:'', customCond:'' },
        slots:[{ id:'loadout', label:'무장 조합', selected:'melee', options:[
          { id:'melee', label:'볼트 피스톨 + 체인소드', weapons:[W.legBoltPistol, W.legChainsword] },
          { id:'boltgun', label:'볼트건 + 피스트', weapons:[W.legBoltgun, W.legFists] }
        ]}], fixedWeapons:[]
      },
      { key:'leg_shrivetalon', name:'슈라이브탈론', role:'암살', w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인','선제 반격','공포의 절단(APL-1)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.legBoltPistol, W.legFlensingBlades] },
      { key:'leg_warrior', name:'워리어', role:'보병', duplicate:true, w:14, apl:3, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','카오스의 낙인','지옥의 서약'], customAlert:'', customCond:'' },
        slots:[{ id:'loadout', label:'무장 조합', selected:'boltgun', options:[
          { id:'boltgun', label:'볼트건 + 피스트', weapons:[W.legBoltgun, W.legFists] },
          { id:'melee', label:'볼트 피스톨 + 체인소드', weapons:[W.legBoltPistol, W.legChainsword] }
        ]}], fixedWeapons:[]
      }
    ]
  },

  plague_marines: {
    id:'plague_marines', army:'chaos', name:'플레이그 마린', eng:'Plague Marines', tag:'데스 가드', color:'#65a30d',
    minSize:6, maxSize:6, leaderMode:'fixed',
    ruleSummary:'역겨운 강인함(피해3+ 4+ -1) · 독성( 운용 시 1피해) · 아스타르테스',
    ruleText:'챔피언(필수) + 6종 중 5명 선택 (각 1명 제한, 총 6명)',
    recommended:['pm_champ','pm_bombardier','pm_fighter','pm_heavy','pm_icon','pm_caster'],
    leaders:[{
      key:'pm_champ', name:'플레이그 마린 챔피언', role:'리더', w:15, apl:3, sv:'3+', m:'5"',
      triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','역겨운 강인함','할아버지의 축복(7" 회복)'], customAlert:'', customCond:'' },
      slots:[], fixedWeapons:[W.legPlasmaPistol, W.pmPlagueSword]
    }],
    pool:[
      { key:'pm_bombardier', name:'봄바디어', role:'척탄병', w:14, apl:3, sv:'3+', m:'5"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','역겨운 강인함','척탄병(수류탄 명중+1·독성)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.legBoltgun, W.pmBlightGrenade, W.pmKrakGrenade, W.legFists] },
      { key:'pm_fighter', name:'파이터', role:'근접', w:14, apl:3, sv:'3+', m:'5"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','역겨운 강인함','도리깨 광역(2" D3+2)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.legBoltPistol, W.pmFlail] },
      { key:'pm_heavy', name:'헤비 거너', role:'중화기', w:14, apl:3, sv:'3+', m:'5"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','역겨운 강인함'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.legBoltPistol, W.pmSpewer, W.legFists] },
      { key:'pm_icon', name:'아이콘 베어러', role:'깃발', w:14, apl:3, sv:'3+', m:'5"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','역겨운 강인함','아이콘 베어러(점령 APL+1)','전염의 성상(0CP)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.legBoltPistol, W.pmKnifeIcon] },
      { key:'pm_caster', name:'멀리그넌트 플레이그캐스터', role:'사이커', w:14, apl:3, sv:'3+', m:'5"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','역겨운 강인함','사이커','부패한 활력(치유)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.pmEntropy, W.pmPlagueWind, W.pmCorruptedStaff] },
      { key:'pm_warrior', name:'워리어', role:'보병', w:14, apl:3, sv:'3+', m:'5"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['아스타르테스','역겨운 강인함','혐오스러운 불굴(사격 방어 5+ 치명)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.pmBoltgunToxic, W.pmKnifeWar] }
    ]
  },

  exaction_squad: {
    id:'exaction_squad', army:'imperium', name:'이그잭션 스쿼드', eng:'Exaction Squad', tag:'아뎁투스 아비테스', color:'#2563eb',
    minSize:11, maxSize:11, leaderMode:'fixed',
    ruleSummary:'무자비한 효율(근접전 중 사격 가능) · 정의의 표식(맹공) · 진압(방패 2개 상쇄)',
    ruleText:'프록터-이그잭턴트(필수) + 10명 선택 (거너 최대 2, 서브덕터 최대 4, 총 11명)',
    recommended:['ex_proctor','ex_castigator','ex_chirurgant','ex_leashmaster','ex_mastiff','ex_malocator','ex_marksman','ex_revelatum','ex_vox','ex_gunner','ex_subductor'],
    leaders:[{
      key:'ex_proctor', name:'프록터-이그잭턴트', role:'리더', w:9, apl:2, sv:'4+', m:'6"',
      triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['정의의 표식','눈시오-아퀼라(3" 적 점령-1)','어썰트 실드(장착 시 SV 3+)'], customAlert:'', customCond:'' },
      slots:[{ id:'loadout', label:'무장 조합', selected:'shotgun', options:[
        { id:'shotgun', label:'컴뱃 샷건 + 진압봉', weapons:[W.exShotgunProctor, W.exBatonProctor] },
        { id:'shield', label:'샷피스톨 + 도미네이터 몰 & 방패 (SV 3+)', weapons:[W.exShotpistolProctor, W.exDomMaulShield] }
      ]}], fixedWeapons:[]
    }],
    pool:[
      { key:'ex_castigator', name:'캐스티게이터', role:'집행관', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:true, tags:['정의의 표식','부상 무시','광신적 헌신(피해3+ 5+ -1)','체포(후퇴 차단)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exShotgun, W.exExcruciatorMaul] },
      { key:'ex_chirurgant', name:'카이러건트', role:'의무병', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, isMedic:true, medicUsed:false, tags:['메딕!','메디킷(2D3 회복)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exShotgun, W.exBaton] },
      { key:'ex_leashmaster', name:'리시마스터', role:'조련사', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['정의의 표식','조련사(마스티프 동시 운용)','공격 패턴'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exShotgun, W.exShotpistol, W.exBaton] },
      { key:'ex_mastiff', name:'R-VR 사이버-마스티프', role:'군견', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['야수','체포(명중-1·후퇴 차단)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exMastiffBite] },
      { key:'ex_gunner', name:'거너', role:'화기', duplicate:true, maxCount:2, w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['정의의 표식'], customAlert:'', customCond:'' },
        slots:[{ id:'special', label:'특수 화기 (최대 2명·중복 불가)', selected:'grenade', options:[
          { id:'grenade', label:'유탄 발사기', weapons:[W.exGrenadeLauncher] },
          { id:'stubber', label:'헤비 스터버', weapons:[W.exHeavyStubber] },
          { id:'webber', label:'웨버', weapons:[W.exWebber] }
        ]}], fixedWeapons:[W.exBaton]
      },
      { key:'ex_malocator', name:'맬로케이터', role:'지원', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['정의의 표식','베리스캔트(살상 5+·중상)','예리한 집중(AP-1)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exShotgun, W.exBaton] },
      { key:'ex_marksman', name:'마크스맨', role:'저격', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['정의의 표식','광학 조준(살상 5+·차폐 무시)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exExecShotgun, W.exBaton] },
      { key:'ex_revelatum', name:'레벨라툼', role:'정찰', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['정의의 표식','선발대(TP1 무료 이동)','스팟(8" 저밀도 색적)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exScopedShotpistol, W.exBaton] },
      { key:'ex_subductor', name:'서브덕터', role:'방패병', duplicate:true, maxCount:4, w:8, apl:2, sv:'3+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['정의의 표식','완고한 진압자','진압( 2개 방어·선제 반격)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exShotpistol, W.exShockMaulShield] },
      { key:'ex_vigilant', name:'비질런트', role:'보병', duplicate:true, w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['정의의 표식','근접 엄호(장악 범위 내 사격)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exShotgun, W.exBaton] },
      { key:'ex_vox', name:'복스-시그니파이어', role:'통신', w:8, apl:2, sv:'4+', m:'6"', triggers:{ fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['정의의 표식','시그널(아군 APL+1)'], customAlert:'', customCond:'' }, slots:[], fixedWeapons:[W.exShotgun, W.exBaton] }
    ]
  }

};


// ============================================================================

// 2-C. 유닛 특성 & 무기 특수 규칙 터치 설명 사전 (전 항목 100% 지원)
// ============================================================================
const TRAIT_GLOSSARY = {
  // 상태 & 공통 키워드
  '부상': '현재 체력(W)이 최대 체력의 절반 미만일 때 부상 상태가 됩니다. 이동력(M) -2"(최솟값 4" 미만 불가), 공격 명중 +1 악화 페널티. [2025~2026 에라타] 액션 진행 중 스탯 변화·인터럽트(경계 사격 등)로 입은 부상은 해당 액션이 끝난 뒤 적용됩니다.',
  '엄폐': '지형 1" 이내에 있고 사격선이 해당 지형을 통과하면 방어 주사위 1개를 일반 성공으로 자동 보전합니다. [2025] 동일 지형에서 엄폐+차폐 중복 불가(벽+연막 등 별도 효과는 가능). [26.12] 이동식 바리케이드는 안쪽(inside)에 붙어야 엄폐 인정.',
  '고지': '위→아래(2"↑/4"↑) 교전 대상 사격 시 정확 1/2. 은폐 저밀도 엄폐 적은 조준 가능하나 상대 강화 엄폐(일반 2 또는 치명 1) 부여(Seek Light 무기는 고지 규칙 미사용 선택 가능). [26.10] 아래→위 사격 시 표적 1" 내 Heavy 난간은 Heavy 엄폐로 인정(차폐 미적용).',
  '오라 활성': '주변 아군/적군에게 영향을 주는 오라(공포·널 필드·제압·고무 등)가 발동 중인 상태입니다. 근접전 시 공포 오라 스위치가 자동 연동됩니다.',
  '엄호 중': '엄호 토큰 유지 상태: 적 행동·이동 종료 또는 배치(Set up) 직후 무료 사격/근접 인터럽트 가능. [2025 에라타] 대응(Counteract) 중 엄호 불가, 엄호 인터럽트 수행 요원은 같은 TP 대응 불가.',
  '혼미': '혼미 상태 이상: 대상의 다음 운용이 끝날 때까지 APL이 1 감소합니다. (공식 패치: 섬광탄 6" 대상 및 1" 스플래시 — 투척자의 유효 대상 2+, 비유효 3+)',
  '독성': '독성 상태 이상: 운용 종료 시 또는 팩션 규칙에 따라 추가 피해를 받거나 디버프를 체크합니다.',
  '마커 운반': '미션 목표물(전리품·스캔 데이터 등)을 운반(획득 / 운반) 중인 상태입니다. 무력화 시 그 위치에 마커를 떨어뜨립니다.',
  '대응 완료': '이번 전환점(TP)에 이미 대응(Counteract · 1 AP)을 1회 수행했습니다. 요원당 전환점별 1회 제한이며 다음 TP에 자동 초기화됩니다.',
  'FNP 5+': '고통 무시(5+): 피해를 받을 때마다 피해 1당 1D6을 굴려 5 이상이 나오면 그 피해 1을 무시합니다.',
  'FNP 6+': '고통 무시(6+): 피해를 받을 때마다 피해 1당 1D6을 굴려 6이 나오면 그 피해 1을 무시합니다.',
  '피해 경감 -1': '공격으로 받는 피해(또는 근접 피해)를 1 경감합니다. (최소 피해 1 유지)',
  '메딕!': '턴당 1회, 3" 이내 및 시야 확보 상태의 아군이 무력화(0W)이 될 때 1W로 구출합니다. 구출된 아군은 무료 질주로 메딕 1" 내 이동, 양쪽 모두 APL -1.',
  '사망 체크': '이 모델이 무력화(0W)될 때 진행 중 액션은 즉시 종료 후 제거됩니다. [2025~2026] 죽기 직전 무료 행동 규칙이 겹쳐도(마커 배치 제외) 최대 1회만 수행 가능하며, 제거 전 처리 순서는 해당 대원 플레이어가 결정합니다.',
  '강하 투입': '템푸스테스 아퀼론 전용: 게임 시작 시 공중 대기 후 강하 마커 주변에 배치됩니다. 강하 직후 6" 이내 사격 시 화력 보너스를 노릴 수 있습니다.',
  '강하 완료': '공중 강하가 완료되어 전장에 투입된 상태입니다.',
  '공중 대기': '아직 전장에 강하하지 않고 상공 준비 상태인 상태입니다. 강하 마커를 통해 투입할 수 있습니다.',
  '고무됨': '셀레스티안 인시디언트 고무 상태: 공격 시 결정적 성공이 없으면 일반 성공 1개를 결정적 성공으로 승격(중상)하며, 이 상태에서 사망 시 6" 아군에게 순교 축복을 부여합니다.',

  // 네메시스 클로우
  '어둠의 장막': '어둠의 장막 (26년 10월 에라타): 공격자와 8" 초과 거리이고 고밀도 엄폐 1" 이내(또는 고지 아래)일 때 차폐로 취급됩니다.',
  '예지': '비저너리 고유 능력(예지): 매 TP 시작 시 예지 포인트 1D3을 새로 획득합니다(TP 종료 시 이월 불가). 각 예지 효과는 턴당 1회만 사용 가능하며, 흉조(방어)는 비저너리 본인의 일반 피해 1개만 무시합니다.',
  '공포': '복스 비명 / 공포 오라: 6" 이내 적군의 근접전 명중을 방해하거나 거점 점령(APL)과 운용을 압박합니다.',
  '근접 반격': '근접전 특화: 부상 상태인 적을 상대로 근접 공격 시 재굴림·추가 피해 등 강력한 압박을 가합니다.',
  '교란': '벤트릴로카 고유 능력: 시야 내 적의 명령을 강제로 변경하거나 거점/행동을 교란합니다.',

  // 데스 코어 오브 크리그
  '근위병 명령': '워치마스터가 매 TP 명령(조준/돌격/엄폐/고정)을 하달해 범위 내 아군 전체에 전투/이동 버프를 부여합니다.',
  '지휘 승계': '워치마스터가 무력화가 되어도 컨피던트가 지휘권을 승계하여 근위병 명령을 계속 하달할 수 있습니다.',
  '통신 중계': '복스-오퍼레이터: 근위병 명령을 전장 전체로 중계하고 아군에게 APL +1 신호를 보냅니다.',
  '은폐 저격': '무성 키워드 롱-라스로 은폐 명령을 유지한 채 안전하게 저격 사격이 가능합니다.',
  '포격 관측': '스포터: 모타르 바라지 간접 사격 및 아군 사격 시 은폐 적을 포착해 대상 지정 가능하게 합니다.',
  '사망 시 폭발': '무력화 시 폭발물/동력로 유폭 체크(1D6)로 주변 모델에게 모탈 운드 피해를 줄 수 있습니다.',
  '죽음으로 속죄': '크리그 특유의 헌신 규칙: 아군이 쓰러지더라도 전략 플로이나 최후 행동으로 임무를 완수합니다.',
  'GA2': '그룹 운용 2: 이 모델 1명이 운용을 마친 직후 준비 상태인 다른 트루퍼 1명을 연달아 운용할 수 있습니다.',

  // 템푸스테스 아퀼론
  '부상 무시': '체력이 절반 미만으로 떨어져도 부상 페널티(이동력 -2", 명중 악화)를 받지 않습니다.',

  // 엔젤스 오브 데스
  '아스타르테스': '한 번의 운용 동안 사격 또는 근접(근접전) 행동을 최대 2회 수행할 수 있습니다. (단, 2회 사격 시 최소 1회는 볼트 무기)',
  '아이언 헤일로': '스페이스 마린 캡틴 전용: 턴당 1회, 사격 피격 시 공격 성공 주사위 1개의 피해를 무효화하거나 방호 수치를 극대화합니다.',
  '카멜레올린': '엘리미네이터 전용: 엄폐 상태일 때 추가 방어 성공(총 2개 또는 결정적 방호 1개)을 확보합니다.',

  // 데스워치
  '베테랑 아스타르테스': '한 번의 운용에 사격/근접 2회 수행 가능하며, 대응 시에도 강력한 추가 행동 유연성을 가집니다.',
  '전략 지휘(0CP)': '워치 서전트 생존 시 지정된 전략 플로이 또는 지휘 능력을 0CP로 사용할 수 있습니다.',
  '스톰 실드(관통-1)': '이지스 베테랑 전용: 사격 피격 시 상대 무기의 관통 수치를 1 감소시킵니다(관통 1 무시).',
  '방패 막기(2개)': '방패(방패*) 무기로 근접 막기 시, 내 성공 주사위 1개로 상대의 미해결 성공 2개를 동시에 상쇄할 수 있습니다.',
  '선제 막기': '근접전 피격 시 공격자가 첫 주사위를 해결하기 전에 먼저 막기 1회를 선제 수행할 수 있습니다.',
  '페이즈 스윕': '제노페이즈 블레이드 광역 프로필: 장악 범위 내 다수의 적을 동시에 베어 넘깁니다.',
  '명중 저하 무시': '부상이나 디버프로 인한 명중 수치 악화 페널티를 무시합니다.',
  'GRAVIS': '중장갑 그라비스 아머(18W, M 5"): 데스워치 킬팀 편성 시 최대 1명만 포함할 수 있습니다.',
  '프래그 캐논': '근거리 광역 파편탄(격류 2")과 고화력 철갑탄(관통 1, 파쇄)을 전환하는 중화기입니다.',
  '멜타 밤': '사거리 3" 초근접 일회용(한도 1) 폭탄. 관통 2 + 궤멸 3으로 중장갑을 녹입니다.',
  '근접 피해-1': '데몰리셔 공격적 힘: 근접 전투 중 3 이상의 피해를 받을 때 피해량을 1 경감합니다.',
  '돌격 무자비/집요': '돌격 후 근접전 시 헤비 썬더 해머에 무자비 및 집요 키워드가 추가됩니다.',
  '옴니-스크램블러': '적군의 증원·선배치·운용 순서를 교란하는 전자전 능력입니다.',
  '오스펙스 0CP': '오스펙스 스캔(은폐/차폐 무시) 관련 행동을 CP 소모 없이 지원합니다.',
  '헤비 플라즈마': '5발 공격(ATK 5)과 관통 1을 갖춘 고화력 플라즈마 화기입니다.',
  '은폐 돌격': '은폐 명령 상태에서도 적에게 돌격을 선언할 수 있습니다.',
  '암습 연속 타격': '적에게 근접 암습 시 연속 타격으로 상대가 반격하기 전에 제압합니다.',
  '인페르누스': '화염 방사(포화, 격류 2")와 헤비 볼터 모드를 전환할 수 있는 복합 중화기입니다.',
  '전 구역 엄호': '개방 지형(볼쿠스 등)에서도 실내전처럼 엄호 행동을 수행할 수 있습니다.',

  // 머더윙
  '점프 팩': '도약(BOOST) 이동으로 지형과 적을 뛰어넘어 고지/후방에 급습합니다. [26.12.02 공식 패치] BOOST 비행 돌격 거리가 기존 6"에서 7"로 상향되었으며, 일반 지상 돌격은 기존과 동일하게 8"(M+2")입니다.',
  '저주의 길': '카오스 로드 전용(Path to Damnation): 피격 시 1D6을 굴려 현재 저주 포인트보다 높으면 피해를 경감하고, 낮으면 자해 피해를 입는 도박형 방어입니다.',
  '도전(+1CP)': '챔피언이 적 리더/엘리트를 근접전으로 격파하면 추가 CP를 획득합니다.',
  '스내치(도약)': '커스클로가 점프 팩 도약 이동 중 목표물이나 적을 낚아채며 기동합니다.',
  '최후의 타격': '광란의 공격: 근접전 중 무력화가 되어도 미해결 성공 주사위 1개로 마지막 타격을 날릴 수 있습니다.',
  '카빙 블로우(2D3)': '데프레데이터가 그레이트 체인액스로 주변 적에게 2D3 광역 피해를 가합니다.',
  '처치 시 APL-1': '적을 근접 처치 시 주변 적군에게 공포를 주어 APL을 1 감소시킵니다.',
  '상공 강습(2D3+1)': '헌트마스터가 점프 팩으로 낙하 강습하며 2D3+1 피해를 가합니다.',
  '후퇴 저지': '장악 범위 내 적이 후퇴하려 할 때 이탈을 방해하거나 추가 피해를 줍니다.',
  '비명(D3·APL-1)': '슈리커의 음파 비명: 주변 적에게 D3 피해와 함께 APL -1 디버프를 겁니다.',
  '3" 점령 방해': '3" 이내 적군의 목표물 점령 APL 합산을 방해합니다.',
  '특수화기': '팀 편성 제한(플라즈마/멜타 최대 2명 등)이 적용되는 고화력 화기 운용 모델입니다.',
  '워프 매복(TP2)': 'TP 2부터 워프에서 전장 임의 지점으로 기습 배치할 수 있습니다.',
  '3" 밖 차폐': '워프 탈론은 3" 초과 거리의 적 사격에 대해 차폐 효과를 받습니다.',
  '도약 시 부상 무시': '점프 팩 도약 이동을 수행한 운용 동안 부상 페널티를 무시합니다.',

  // 셀레스티안 인시디언트
  '영적 멘토(6" 고무)': '슈페리어 주변 6" 아군에게 고무 상태를 부여합니다.',
  '고무 시 0CP 플로이': '고무 상태일 때 지정된 전술/전략 플로이를 0CP로 발동합니다.',
  '2" 대신 맞기': '신성한 수호자: 턴당 1회, 2" 이내 시야 확보된 아군이 피격될 때 앱주러가 대신 피해를 받아냅니다(폭발/격류 제외).',
  '아이콘(APL+1)': '거점 점령 판정 시 이 모델의 APL을 +1로 계산합니다.',
  '널 필드(적 이동-2"/명중-1)': '반-사이커 널 필드: 범위 내 적(특히 사이커)의 이동력과 명중을 약화시킵니다.',
  '화염 정화(6" 고무)': '핸드 플레이머로 적을 불태우면 6" 이내 아군을 고무 상태로 만듭니다.',
  '고무 소모→축복': '데눈시아가 아군의 고무 상태를 소모해 즉각적인 전투 축복 효과로 전환합니다.',
  '의심과 처단 0CP': '지정된 처단 계열 플로이를 0CP로 발동할 수 있습니다.',
  '최후통첩(8")': '8" 이내 적 1명을 지목해 결투 압박 및 이동/공격 제한을 겁니다.',
  '3" 적 점령 APL-1': '렐리콰리우스 3" 이내 적군의 거점 점령 APL을 1 감소시킵니다.',
  '거점 점령 시 6" 고무': '목표물을 점령하면 6" 이내 아군에게 고무 상태를 부여합니다.',
  '고무 시 결정적 피해+1': '고무 상태인 워리어는 공격 결정적 성공 피해가 +1 증가합니다.',

  // 스펙터 스쿼드
  '임무 하달(0AP)': '베테랑 서전트가 0AP로 아군에게 전술 임무를 하달해 행동 효율을 높입니다.',
  '위장 망토': '엄폐 상태일 때 일반 방어 성공 1개를 추가로 확보(총 2개)하거나 결정적 방호 1개로 전환할 수 있습니다.',
  '위장 망토(포화 무시)': '위장 망토 효과에 더해, 상대 무기의 포화(엄폐 무시) 키워드까지 무효화합니다.',
  '선배치': '게임 시작 전 전투 시작 전 배치 단계에서 전장 전방에 미리 배치할 수 있습니다.',
  '6" 신호(APL+1)': '비콘 6" 이내 아군에게 통신 신호를 보내 APL +1을 부여합니다.',
  '소모품': '파괴되어도 적의 승점(VP)나 사기 저하에 영향을 주지 않는 일회성 장비입니다.',
  '메디킷(2D3)': '1AP로 인접 아군의 체력을 2D3만큼 회복시킵니다.',
  '수류탄 명중+1': '그레네디어는 수류탄 투척 시 명중 수치가 1 향상됩니다.',
  '멜타 지뢰(2D6+3)': '지뢰를 매설해 접근한 적에게 2D6+3의 치명적인 폭발 피해를 가합니다.',
  '지형 정찰(등반/해치)': '등반, 뛰어넘기, 해치 개방 시 이동력 손실을 줄여주는 정찰 특기입니다.',
  '추가 장비': '전투 전 추가 전술 장비를 무료로 선택해 지참할 수 있습니다.',
  '화기반(로더 인접 시 질주 가능)': '로더와 인접해 있으면 중화기를 들고도 질주 이동과 사격을 병행할 수 있습니다.',
  '사격 지원(재굴림 1)': '로더 2" 이내 아군 사격 시 공격 주사위 1개를 무료로 재굴림(균형)하게 돕습니다.',
  '무료 사격(1AP)': '로더가 1AP를 사용해 인접한 헤비 거너에게 즉시 추가 사격을 지원합니다.',
  '은폐 초탄(무성)': '게임당 1회(또는 은폐 위치에서) 은폐 상태를 유지한 채 무성 저격 초탄을 발사합니다.',
  '은폐 초탄': '은폐 명령 상태에서 발사하는 첫 저격 사격에 무성 및 강화 프로필을 적용합니다.',
  '3" 제압(적 ATK-1)': '스터브-거너가 교전 상태이고 시야 내 3" 이내 적이 공격할 때 적 무기의 ATK를 1 감소시킵니다(최소 1).',
  '신호(APL+1)': '1AP로 아군 모델 1명의 APL을 다음 운용 끝까지 +1 증가시킵니다.',
  '야전술 포인트 +1': '스펙터 스쿼드 고유 자원(정예 야전술 인터럽트 포인트)을 추가로 확보합니다.',
  '냉철함(0pt 인터럽트)': '트루퍼는 야전술 포인트 소모 없이(0pt) 적 운용 인터럽트를 수행할 수 있습니다.',

  // 카스킨
  '베테랑 지휘(숙련+1)': '서전트 생존 시 무술 숙련 효과를 1종 추가로 적용받습니다.',
  '전술 명령(0AP)': '0AP로 아군에게 전술 지시를 내려 화력/기동성을 즉시 보조합니다.',
  '전투 통신(APL+1 ×2회)': '복스-트루퍼가 턴당 최대 2회까지 아군에게 APL +1 신호를 보낼 수 있습니다.',
  '오스펙스 스캔(8")': '8" 이내 적의 은폐/차폐를 간파하여 아군이 사격 대상으로 지정할 수 있게 합니다.',
  '재배치 0CP': '배치 시 0CP로 모델 위치를 재배치할 수 있습니다.',
  '폭발 방호(재굴림 1)': '폭발 또는 격류 무기에 사격 피격 시 방어 주사위 1개를 무료로 재굴림합니다.',
  '특수화기(최대 4)': '카스킨 킬팀은 거너 및 샤프슈터를 합쳐 최대 4명까지만 편성 가능합니다.',
  '핫샷': '카스킨 속사 규칙 적용 대상: 이번 운용에 이동하지 않았다면 핫샷 무기로 2회 사격할 수 있습니다.',
  '적응 장비(연막/섬광탄 무료)': '트루퍼가 연막탄/섬광탄 등 전술 장비를 유연하게 추가 운용합니다.',

  // NPO & 테러 온 데블란
  '사격형': '사격형 NPO 행동 성향: 엄폐를 유지하며 유효 사거리에서 사격하는 것을 최우선으로 행동합니다.',
  '돌격형': '돌격형 NPO 행동 성향: 최단 경로로 플레이어에게 돌격하여 근접(근접전)하는 것을 최우선으로 행동합니다.',
  '보스': '테러 온 데블란의 보스 NPO(레드 테러): 공포의 적 규칙으로 한 턴에 여러 번 운용될 수 있으며 3" 미만 엄폐·차폐를 무시합니다.',
  '불사(생존 본능)': '레드 테러는 체력이 0이 되어도 죽지 않습니다! 사냥 상태면 풀피 회복 후 잠복 전환, 잠복 상태면 재생 토큰 +1 획득 후 풀피 회복합니다.',
  '세로 6" 통제': '레드 테러의 장악 범위는 가로 1", 세로 6"입니다. 고지 위의 아군도 근접 위협 범위에 들어갑니다.',
  'Hidden Horrors': '리퍼 스웜 고유 능력: 은폐 + 엄폐 상태일 때 2" 밖의 적에게 사격 대상으로 지정되지 않습니다.',

  // v6.5 초보자용 팩션 전술·명령·장비·지형 1줄/상세 사전
  '공격적': '엔젤스 오브 데스 챕터 전술(Aggressive): 아군 근접 무기에 파쇄(Rending)를 부여합니다(근접 결정적 성공 1+ 시 일반 성공 1개→결정적 성공 승격).',
  '결투가': '엔젤스 오브 데스 챕터 전술(Dueller): 근접전·반격 시 내 결정적 성공 1개로 막기할 때 상대의 일반 성공 2개를 동시에 상쇄할 수 있습니다.',
  '강인함': '엔젤스 오브 데스 챕터 전술(Hardy): 사격 방어 굴림에서 주사위 눈 5 이상도 결정적 방호로 판정됩니다.',
  '기동성': '엔젤스 오브 데스 챕터 전술(Mobile): 후퇴(Fall Back) 행동을 수행한 운용에서도 사격(Shoot) 또는 근접전(Fight)을 수행할 수 있습니다.',
  '불굴': '엔젤스 오브 데스 챕터 전술(Resolute): 부상(Injured)으로 인한 이동력 감소·명중 악화 등 능력치 페널티를 무시합니다.',
  '명사수': '엔젤스 오브 데스 챕터 전술(Sharpshooter): 이번 운용에 이동(재배치·돌격·후퇴)을 하지 않았고 중화기(Heavy)가 아닌 원거리 무기로 사격 시 중상(Severe)을 부여합니다.',
  '공성 전문가': '엔젤스 오브 데스 챕터 전술(Siege Specialist): 아군 원거리 무기에 포화(Saturate · 엄폐 자동 방호 무시)를 부여합니다.',
  '은밀함': '엔젤스 오브 데스 챕터 전술(Stealthy): 6" 초과 거리의 적에게 엄폐 상태에서 사격 피격 시 자동 엄폐 방호 1개를 추가로 확보합니다.',
  '마녀 사냥꾼의 무기': '셀레스티안 인시디언트 핵심 팩션 규칙: 아군 요원은 사이킥(PSYCHIC) 원거리 무기 공격으로 입는 피해를 완전히 무시(면역)합니다.',
  '조준': '데스 코어 근위병 명령: 사격 공격 굴림에서 눈 1이 나온 주사위를 모두 무료 재굴림(집요)합니다.',
  '돌격': '데스 코어 근위병 명령: 근접전 공격의 명중 수치를 1 향상(최소 2+)시켜 근접 화력을 끌어올립니다.',
  '고정': '데스 코어 근위병 명령: 이번 턴 재배치 이동 거리가 +1" 증가하여 목표물 선점과 우회에 유리합니다.',
  "Light 'Em Up (Severe)": '카스킨 무술 숙련: 사격 공격에서 결정적 성공이 없을 때 일반 성공 1개를 결정적 성공(중상)로 자동 승격합니다.',
  '신속 기동 (이동+1")': '카스킨 무술 숙련: 이번 턴 아군의 이동 거리(재배치 등)를 +1" 늘려 빠르게 거점과 사선을 확보합니다.',
  '냉철한 의지 (피해-1)': '카스킨 무술 숙련: 턴당 1회, 공격으로 받는 최종 피해를 1 경감합니다(최소 피해 1 유지).',
  '카디아를 위하여 (근접+1)': '카스킨 무술 숙련: 근접전 타격 시 일반 및 결정적 피해량을 각각 +1 증가시킵니다.',
  '카오스의 낙인': '리저너리 팩션 규칙: 각 요원이 코른·너글·슬라네쉬·젠취·언디바이디드 낙인을 선택해 근접/내구/기동/사격 보너스를 얻습니다.',
  '역겨운 강인함': '플레이그 마린 팩션 규칙: 3 이상의 피해를 받을 때마다 1D6을 굴려 4+가 나오면 피해 1을 경감하며, 독성 토큰으로 지속 피해를 줍니다.',
  '무자비한 효율': '이그잭션 스쿼드 팩션 규칙: 아군과 근접 교전 중인 적에게도 사격 가능하며, 방패 진압(진압*)과 정의의 표식(맹공)으로 제압합니다.',
  '정예 야전술': '스펙터 스쿼드 팩션 규칙: 야전술 포인트로 적 운용에 인터럽트하며, 위장 망토로 엄폐 방어 성공을 추가 확보합니다.',
  '바리케이드': '엄폐 구조물: 저밀도(×2)·고밀도(드롭존 4" 내 ×1)·휴대용(밀착 엄폐 시 보호 SV +1 최대 2+, 안쪽 밀착 시 1 AP 이동력 -2" 동반 이동)으로 구분됩니다.',
  '사다리': '고지 상층 이동 보조 장비: 등반 시 수직 1" 취급(액션당 1회 · 장악 범위 1" 이탈 시 남은 구간 할인 해제 [26.10]). 위→아래는 2"↑/4"↑, 아래→위는 동일 높이(표적 1" 내 Heavy 난간은 Heavy 엄폐 인정).',

  // v6.54 전체 요원 고유 특성·기능 100% 보완 (미등록 및 오매칭 전수 해결)
  '경계 중': '엄호/경계 대기 상태: 적 행동 종료 시 무료 사격 또는 근접 인터럽트를 수행할 수 있습니다. (대응 중에는 엄호 불가, 엄호 인터럽트 수행 요원은 같은 전환점 대응 불가)',
  '화력 집중 (중상)': '카스킨 무술 숙련: 사격 공격에서 결정적 성공이 없을 때 일반 성공 1개를 결정적 성공(중상)으로 자동 보전합니다.',
  'Bring it Down!(Punishing)': '워치마스터 고유 지휘: 이번 전환점에 사격으로 적에게 피해를 준 표적을 다른 아군이 다시 사격할 때 응징(Punishing: 결정적 성공 보전 시 실패 1개→일반 성공) 효과를 부여합니다.',
  '연속 운용': '컨피던트 고유 능력(지시): 컨피던트가 운용을 마친 직후 6" 이내의 준비 상태인 아군 1명을 즉시 연달아 운용할 수 있습니다.',
  '원격 지뢰(2")': '새퍼 고유 장비: 전장에 지뢰 마커를 매설한 뒤 적이 2" 이내에 접근하거나 원격 기폭 시 폭발 2"·관통 1의 치명적인 광역 폭발 공격을 가합니다.',
  '근접 일반피해 1회 무시': '브루저 고유 방어: 근접전 중 전환점당 1회, 적이 타격으로 가하는 일반 성공 피해 1개를 무시하여 최전방에서 버틸 수 있습니다.',
  '운용 시 명령': '베테랑 고유 능력: 이 모델이 운용을 시작할 때 워치마스터가 없어도 스스로에게 근위병 명령 1종을 적용해 유연하게 행동할 수 있습니다.',
  '사격 방어 전체 재굴림': '질럿 고유 방어: 사격 공격을 방어할 때 실패한 방어 주사위를 전부 무료로 재굴림할 수 있어 생존력이 뛰어납니다.',
  '3" 오라(중상)': '질럿 고유 오라(고양): 질럿 3" 이내 아군이 공격할 때 결정적 성공이 없으면 일반 성공 1개를 결정적 성공(중상)으로 승격시켜 화력을 끌어올립니다.',
  '다이내믹(사격/근접 후 무료 3" 질주 · 26.08)': '프리커서 고유 기동(26.08 패치): 사격 또는 근접전 행동을 마친 직후 즉시 무료 3" 질주(Dash)를 수행해 엄폐로 빠지거나 적 진형을 교란할 수 있습니다.',
  '신들의 시선(처치 시 APL+1)': '아스파이어링 챔피언 고유 능력: 적 요원을 무력화하면 이번 운용이 끝날 때까지 APL이 +1 증가하여 추가 행동이나 거점 점령을 이어갈 수 있습니다.',
  '영혼 포식(D3+1 회복)': '초즌 고유 능력: 근접전으로 적 요원을 무력화할 때마다 데몬 블레이드가 영혼을 흡수해 체력을 D3+1만큼 즉시 회복합니다.',
  '악마의 오라': '초즌 고유 오라: 주변 근접 교전 중인 적에게 위압감을 주어 방어와 근접 대응을 약화시킵니다.',
  '악마 해방(피해4+ -1·집요·살상 5+)': '어노인티드 고유 능력(1 AP): 내면의 악마를 해방하면 미션 행동이 제한되는 대신 4 이상의 피해를 1 경감(최소 1)하고 근접 무기에 집요·살상 5+를 영구 부여합니다.',
  '사이커': '사이킥 능력 보유 요원: 일반 사격·지원 외에도 방호를 무시하는 사이킥 공격이나 아군 치유·버프 등 고유 사이킥 행동을 수행합니다.',
  '생명력 흡수': '베일파이어 애콜라이트 사이킥: 적에게 사이킥 피해를 입히거나 사이킥 행동을 통해 자신 또는 주변 아군의 체력을 회복합니다.',
  '파괴적 맹공(지원 무시·2" 무료 돌격)': '부처 고유 근접 능력: 근접전 시 적의 아군 지원 보너스를 무시하며, 근접으로 적을 처치하면 2" 이내 다른 적에게 무료로 추가 돌격할 수 있습니다.',
  '아이콘 베어러(점령 APL+1)': '아이콘 베어러 고유 효과: 목표물 점령 판정 시 이 모델의 APL 합산을 +1 높게 계산하여 거점 싸움에서 확실한 우위를 점합니다.',
  '어둠의 신의 총애(+1CP)': '리저너리 아이콘 베어러 고유 능력: 이 모델이 목표물을 점령하거나 지정 조건을 충족하면 팀에 추가 지휘 포인트(+1 CP) 또는 무료 플로이 혜택을 제공합니다.',
  '선제 반격': '슈라이브탈론 고유 근접 능력: 적에게 근접 공격을 받을 때 방어자임에도 먼저 타격 주사위를 해결하여 상대가 때리기 전에 제압할 수 있습니다.',
  '공포의 절단(APL-1)': '슈라이브탈론 고유 능력: 거점에 끔찍한 표식을 남기거나 근접 피해를 입힌 적의 APL을 1 감소시켜 목표물 점령과 후속 행동을 마비시킵니다.',
  '지옥의 서약': '리저너리 워리어 고유 능력: 목표물 점령 중이거나 특정 적을 상대로 공격할 때 카오스 낙인 시너지와 함께 추가 재굴림·전투 보너스를 얻습니다.',
  '할아버지의 축복(7" 회복)': '플레이그 마린 챔피언 고유 능력: 7" 이내 아군 또는 자신의 체력을 회복시켜 역병 전사단의 끈질긴 전선 유지력을 끌어올립니다.',
  '척탄병(수류탄 명중+1·독성)': '봄바디어 고유 능력: 수류탄 투척 시 명중 수치가 1 향상되며, 피해를 입은 적들에게 독성(Poison) 토큰을 퍼뜨려 아군 맹독 무기 시너지를 엽니다.',
  '도리깨 광역(2" D3+2)': '플레이그 마린 파이터 고유 근접 능력: 역병 도리깨를 크게 휘둘러 2" 이내 모든 적에게 D3+2의 광역 피해를 가해 뭉친 적을 쓸어버립니다.',
  '전염의 성상(0CP)': '플레이그 마린 아이콘 베어러 고유 능력: 전염 계열 전략/총력전 플로이를 CP 소모 없이(0 CP) 발동하고 주변 적에게 독성을 전파합니다.',
  '부패한 활력(치유)': '멀리그넌트 플레이그캐스터 사이킥(1 AP): 시야 내 아군 모델 1명의 체력을 회복시켜 포화를 맞은 전선 탱커를 되살려냅니다.',
  '혐오스러운 불굴(사격 방어 5+ 치명)': '플레이그 마린 워리어 고유 방어: 사격 공격에 대한 방어 굴림 시 주사위 눈 5 이상도 결정적 방호로 판정되어 원거리 총격전에서 엄청난 맷집을 발휘합니다.',
  '정의의 표식': '이그잭션 스쿼드 핵심 규칙: 적 1명을 표적으로 지정(또는 표식 대상 공격)하면 해당 적을 상대로 공격 시 맹공(Punishing) 등 강력한 집행 보너스를 얻습니다.',
  '눈시오-아퀼라(3" 적 점령-1)': '프록터-이그잭턴트 전용 드론: 전장에 배치한 눈시오-아퀼라 마커 3" 이내 적군의 목표물 점령 APL을 1 감소시켜 거점 싸움을 뒤집습니다.',
  '어썰트 실드(장착 시 SV 3+)': '어썰트 실드 장착 시 기본 방호 수치가 4+에서 3+로 향상되어 사격과 근접 모두에서 탱킹력이 크게 올라갑니다.',
  '광신적 헌신(피해3+ 5+ -1)': '캐스티게이터 고유 방어: 3 이상의 피해를 입을 때마다 1D6을 굴려 5 이상이 나오면 피해량을 1 경감하여 최전선에서 끈질기게 버팁니다.',
  '체포(후퇴 차단)': '캐스티게이터 고유 근접 통제: 장악 범위(1") 내 적이 후퇴(Fall Back)를 시도할 때 이를 저지하거나 추가 제압 페널티를 가합니다.',
  '메디킷(2D3 회복)': '카이러건트 고유 치료(1 AP): 인접 아군 모델의 체력을 2D3만큼 회복시켜 아비테스 진형의 유지력을 지켜냅니다.',
  '조련사(마스티프 동시 운용)': '리시마스터 고유 연계: 리시마스터와 R-VR 사이버-마스티프를 한 차례에 연달아 운용해 적을 먼저 물어뜯고 샷건으로 마무리하는 협공을 펼칩니다.',
  '공격 패턴': '리시마스터 지휘 능력: 사이버-마스티프에게 공격·추격 명령을 하달해 이동 거리나 근접전 화력·체포 효율을 강화합니다.',
  '야수': 'R-VR 사이버-마스티프 특성: 일반 미션 행동(문 열기·장치 조작 등)은 제한되지만 빠른 기동력과 강력한 근접 체포 능력에 특화되어 있습니다.',
  '체포(명중-1·후퇴 차단)': '사이버-마스티프 고유 능력: 마스티프의 장악 범위(1")에 물린 적은 근접 명중이 악화되고 후퇴로 빠져나가기 극도로 어려워집니다.',
  '베리스캔트(살상 5+·중상)': '맬로케이터 고유 분석(1 AP): 적 1명의 약점을 스캔해 아군이 해당 적을 공격할 때 살상 5+ 또는 중상 효과를 부여하여 화력을 폭증시킵니다.',
  '예리한 집중(AP-1)': '맬로케이터 고유 지원: 미션 행동에 필요한 AP 비용을 1 감소시켜(최소 0 AP) 승점 확보와 표적 분석을 한 턴에 병행할 수 있습니다.',
  '광학 조준(살상 5+·차폐 무시)': '이그잭션 마크스맨 고유 저격: 조준 사격 시 적의 차폐 효과를 무시하고 살상 5+를 적용해 숨어 있는 핵심 표적을 정확히 꿰뚫습니다.',
  '선발대(TP1 무료 이동)': '레벨라툼 고유 정찰: 전환점 1 시작 전 또는 초반에 무료 전진 이동을 수행해 유리한 정찰 거점과 시야를 선점합니다.',
  '스팟(8" 저밀도 색적)': '레벨라툼 고유 탐지(1 AP): 8" 이내 은폐·엄폐 중인 적을 색출해 아군 사격 시 저밀도 색적(Seek Light)으로 조준할 수 있게 만듭니다.',
  '완고한 진압자': '서브덕터 고유 방어: 근접전과 사격 포화 속에서 흔들리지 않고 거점을 사수하며, 방패 진압과 연계해 적 엘리트의 진입을 틀어막습니다.',
  '진압( 2개 방어·선제 반격)': '서브덕터 고유 방패 기술: 근접전에서 방패 막기 1회로 적의 일반 성공 2개를 동시 상쇄하거나, 피격 시 먼저 반격·막기를 수행해 적 근접 딜러를 압도합니다.',
  '근접 엄호(장악 범위 내 사격)': '비질런트 고유 능력: 아군 방패병과 근접 교전 중인 적에게도 아군 오사 페널티 없이 컴뱃 샷건으로 지원 사격을 퍼부을 수 있습니다.',
  '시그널(아군 APL+1)': '복스-시그니파이어 고유 통신(1 AP): 시야 내 아군 요원 1명의 APL을 다음 운용 끝까지 +1 증가시켜 사격·이동·미션 행동 각을 열어줍니다.'
};

// v6.5 팩션 옵션·배너 1줄 요약 매핑
const FACTION_OPTION_SUMMARIES = {
  '공격적': '근접 무기 파쇄(Rending) 부여',
  '결투가': '근접 치명 막기 1회로 상대 일반 성공 2개 상쇄',
  '강인함': '사격 방어 5+ 눈도 결정적 방호 판정',
  '기동성': '후퇴한 운용에도 사격·근접 행동 가능',
  '불굴': '부상(Injured) 이동·명중 페널티 무시',
  '명사수': '미이동 + 비-중화기 사격 시 중상(Severe) 부여',
  '공성 전문가': '원거리 무기 포화(Saturate · 엄폐 무시) 부여',
  '은밀함': '6" 초과 엄폐 피격 시 자동 엄폐 방호 +1',
  '조준': '사격 시 눈 1 주사위 전부 무료 재굴림 (집요)',
  '돌격': '근접전 명중 수치 +1 향상 (최소 2+)',
  '엄폐': '엄폐 상태에서 사격 피격 시 방어 주사위 1개 무료 재굴림 (엄폐하라 SV+1과 비중복)',
  '고정': '재배치 이동 거리 +1" 증가',
  '폭발 1"': '전환점당 1회 볼트 무기: 주요 대상 1" 내 주변 모델 추가 광역 사격',
  '궤멸 1': '전환점당 1회 볼트 무기: 결정적 성공마다 즉시 피해 +1',
  '살상 5+': '전환점당 1회 볼트 무기: 주사위 눈 5 이상 결정적 성공 판정',
  '결정적 관통 1': '전환점당 1회 볼트 무기: 결정적 성공 보전 시 상대 방어 주사위 -1',
  '파쇄': '전환점당 1회 볼트 무기: 결정적 성공 보전 시 일반 성공 1개→결정적 성공 보전',
  '중상': '전환점당 1회 볼트 무기: 결정적 성공 0개일 때 일반 성공 1개→결정적 성공 보전',
  '화력 집중 (중상)': '사격 시 결정적 성공이 없으면 일반 성공 1개→결정적 성공 보전',
  '신속 기동 (이동+1")': '이번 전환점 이동 거리 +1" 증가',
  '냉철한 의지 (피해-1)': '전환점당 1회 공격으로 받는 피해 -1 경감 (최소 1)',
  '카디아를 위하여 (근접+1)': '근접전 타격 시 일반·결정적 피해 +1 증가'
};

const WEAPON_RULE_PATTERNS = [
  { re: /^(?:사거리|range)\s*(\d+)/i, fn: (m) => ({ title: `사거리 ${m[1]}"`, desc: `${m[1]}인치 이내의 대상만 유효 대상입니다. 사거리 언급이 없다면 사거리는 무제한입니다.` }) },
  { re: /^(?:살상|lethal)\s*(\d)\+/i, fn: (m) => ({ title: `살상 ${m[1]}+`, desc: `${m[1]} 이상의 주사위 눈을 결정적 성공으로 간주합니다.` }) },
  { re: /^(?:결정적\s*관통|piercing\s+crits)\s*(\d+)/i, fn: (m) => ({ title: `결정적 관통 ${m[1]}`, desc: `결정적 성공을 보전했을 때만 방어자가 준비할 주사위가 ${m[1]}개 감소합니다.` }) },
  { re: /^(?:관통|piercing)\s*(\d+)/i, fn: (m) => ({ title: `관통 ${m[1]}`, desc: `방어자가 준비할 주사위가 ${m[1]}개 감소합니다. (최소 0개)` }) },
  { re: /^(\d+)"\s*(?:궤멸|devastating)\s*(\d+)/i, fn: (m) => ({ title: `${m[1]}" 궤멸 ${m[2]}`, desc: `보전한 결정적 성공마다 주요 대상과 주변 ${m[1]}인치 이내 시야에 들어오는 다른 요원에게 즉시 ${m[2]}의 피해를 입힙니다.` }) },
  { re: /^(?:궤멸|devastating)\s*(\d+)/i, fn: (m) => ({ title: `궤멸 ${m[1]}`, desc: `보전한 결정적 성공 하나마다 대상에게 즉시 ${m[1]}만큼의 피해를 입힙니다. 해당 결정적 성공은 처리 과정에서도 유지됩니다.` }) },
  { re: /^(?:폭발|blast)\s*(\d+)/i, fn: (m) => ({ title: `폭발 ${m[1]}"`, desc: `주요 대상을 사격한 뒤, 그로부터 ${m[1]}인치 이내 시야에 들어오는 모든 요원을 2차 대상으로 사격합니다. 2차 대상은 주요 대상의 엄폐(Cover) 및 차폐(Obscured) 판정을 그대로 적용받습니다.` }) },
  { re: /^(?:격류|torrent)\s*(\d+)/i, fn: (m) => ({ title: `격류 ${m[1]}"`, desc: `주요 대상과 그로부터 ${m[1]}인치 이내이며 아군의 장악 범위 바깥에 있고 시야에 들어오는 다른 적 요원을 2차 대상으로 선택해 사격합니다.` }) },
  { re: /^(?:한도|limited)\s*(\d+)/i, fn: (m) => ({ title: `한도 ${m[1]}`, desc: `전투 중 무기를 ${m[1]}번 사용하면 더 이상 사용할 수 없습니다. 폭발 등 한 번의 행동에서 여러 번 사격해도 1회 사용으로 간주합니다.` }) },
  { re: /^(?:정확|accurate)\s*(\d+)/i, fn: (m) => ({ title: `정확 ${m[1]}`, desc: `공격 주사위 굴림 전에 주사위 중 ${m[1]}개를 일반 성공으로 보전할 수 있습니다. 다수의 정확 규칙이 중첩되어도 최대 정확 2까지만 적용됩니다.` }) },
  { re: /^(?:중화기\s*\(질주\s*한정\)|heavy\s*\(dash only\))/i, fn: () => ({ title: '중화기 (질주 한정)', desc: '운용 중 이동이나 대응 중에는 사용할 수 없으나, 질주 이동과는 병행할 수 있습니다. 엄호 규칙은 방해하지 않습니다.' }) },
  { re: /^(?:중화기\s*\(재배치\s*한정\)|heavy\s*\(reposition only\))/i, fn: () => ({ title: '중화기 (재배치 한정)', desc: '운용 중 이동이나 대응 중에는 사용할 수 없으나, 재배치 이동과는 병행할 수 있습니다. 엄호 규칙은 방해하지 않습니다.' }) },
  { re: /^(?:중화기|heavy)$/i, fn: () => ({ title: '중화기', desc: '운용 중 이동했거나 대응 중에는 사용할 수 없으며, 사격 후에도 이동할 수 없습니다. 엄호 규칙은 방해하지 않습니다.' }) },
  { re: /^(?:무성|silent)/i, fn: () => ({ title: '무성', desc: '은폐 명령 상태일 때도 사격할 수 있습니다.' }) },
  { re: /^(?:과열|hot)/i, fn: () => ({ title: '과열', desc: '사용 후 D6을 굴려 무기의 기본 명중 수치(부상 등 보정 미적용)보다 낮으면 사격한 요원 자신이 주사위 눈의 2배만큼 피해를 입습니다. 한 번의 행동에서 여러 번 사격해도 판정은 1회만 진행합니다.' }) },
  { re: /^(?:저밀도\s*색적|seek\s+light)/i, fn: () => ({ title: '저밀도 색적', desc: '유효 대상을 정할 때 저밀도 지형으로는 엄폐 상태가 될 수 없습니다. 엄폐 방호 자체는 제거하지 않습니다.' }) },
  { re: /^(?:색적|seek|indirect)/i, fn: () => ({ title: '색적', desc: '유효 대상을 정할 때 지형으로 엄폐 상태가 될 수 없습니다. 단, 엄폐 방호는 제거하지 않습니다.' }) },
  { re: /^(?:포화|saturate)/i, fn: () => ({ title: '포화', desc: '방어자는 엄폐 방호를 받을 수 없습니다.' }) },
  { re: /^(?:무자비|brutal)/i, fn: () => ({ title: '무자비', desc: '근접전에서 적은 결정적 성공으로만 막기를 선택할 수 있습니다.' }) },
  { re: /^(?:충격|shock)/i, fn: () => ({ title: '충격', desc: '근접전에서 처음으로 결정적 성공으로 타격할 때, 적의 처리되지 않은 일반 성공 1개를 제거합니다. 일반 성공이 없으면 결정적 성공 1개를 제거합니다.' }) },
  { re: /^(?:혼미|stun)/i, fn: () => ({ title: '혼미', desc: '결정적 성공을 보전했다면 대상 요원은 다음 운용이 끝날 때까지 APL이 1 감소합니다.' }) },
  { re: /^(?:파쇄|rending)/i, fn: () => ({ title: '파쇄', desc: '결정적 성공을 보전했다면 일반 성공 1개를 결정적 성공으로 보전할 수 있습니다.' }) },
  { re: /^(?:중상|severe)/i, fn: () => ({ title: '중상', desc: '결정적 성공을 보전하지 못했다면 일반 성공 1개를 결정적 성공으로 보전합니다. 궤멸과 결정적 관통은 발동하지만 맹공과 파쇄는 적용되지 않습니다.' }) },
  { re: /^(?:집요|ceaseless)/i, fn: () => ({ title: '집요', desc: '주사위 결과 중 눈 값 하나를 선택해 해당 눈이 나온 주사위를 모두 재굴림할 수 있습니다.' }) },
  { re: /^(?:균형|balanced)/i, fn: () => ({ title: '균형', desc: '공격 주사위 1개를 재굴림할 수 있습니다.' }) },
  { re: /^(?:혹독|relentless)/i, fn: () => ({ title: '혹독', desc: '원하는 개수만큼 공격 주사위를 재굴림할 수 있습니다. 이미 재굴림한 주사위는 다시 굴릴 수 없습니다.' }) },
  { re: /^(?:맹공|punishing)/i, fn: () => ({ title: '맹공', desc: '결정적 성공을 보전했다면 실패한 주사위 1개를 일반 성공으로 보전할 수 있습니다.' }) },
  { re: /^(?:방패|shield)/i, fn: () => ({ title: '방패', desc: '근접전에서 막기 1회로 상대의 미처리 성공 2개를 동시에 상쇄할 수 있습니다.' }) },
  { re: /^(?:진압|repress)/i, fn: () => ({ title: '진압', desc: '근접 막기 1회로 상대 미처리 성공 2개를 동시 상쇄하며, 대응 시 방어자가 먼저 주사위를 처리합니다.' }) },
  { re: /^(?:대-사이커|anti-psyker)/i, fn: () => ({ title: '대-사이커', desc: '사이커 대상 공격 시 살상 5+ 및 결정적 피해 +1 특효가 발동합니다.' }) },
  { re: /^(?:광역\s*검격|phase\s+sweep)/i, fn: () => ({ title: '광역 검격', desc: '장악 범위 내 모든 적에게 연속으로 근접전을 수행합니다.' }) },
  { re: /^(?:은폐\s*초탄|concealed\s+position)/i, fn: () => ({ title: '은폐 초탄', desc: '전투 중 은폐 명령 상태에서 첫 사격 시에만 사용할 수 있는 저격 전용 프로필입니다.' }) },
  { re: /^(?:통째로\s*삼키기|swallow\s+whole)/i, fn: () => ({ title: '통째로 삼키기', desc: '근접 결정적 성공 타격 시 D6을 굴려 대상의 남은 체력보다 높으면 즉시 무력화시키고 체력을 D6 회복합니다.' }) },
  { re: /^(?:맹독|toxic)/i, fn: () => ({ title: '맹독', desc: '행동 시작 시 이미 독성 토큰을 가진 적을 공격할 때 일반·결정적 피해량이 각각 +1 증가합니다.' }) },
  { re: /^(?:독성|poison)/i, fn: () => ({ title: '독성', desc: '피해를 입은 적에게 독성 토큰을 부여합니다. 독성 토큰이 있는 적은 운용 시 1 피해를 입습니다.' }) },
  { re: /^(?:생명력\s*흡수|siphon\s+life)/i, fn: () => ({ title: '생명력 흡수', desc: '전환점당 1회, 6인치 이내 아군 1명의 체력을 피해를 준 일반 성공당 1, 결정적 성공당 D3만큼 회복합니다.' }) },
  { re: /^(?:사이킥|psychic)/i, fn: () => ({ title: '사이킥', desc: '워프 에너지 기반 사이킥 무기입니다. 대-사이커나 신앙의 방패 규칙의 대상이 됩니다.' }) },
  { re: /^(?:연사|salvo)/i, fn: () => ({ title: '연사', desc: '조건 충족 시 2개의 다른 유효 대상을 향해 연속 사격할 수 있습니다.' }) },
  { re: /^(?:원격\s*기폭|detonate)/i, fn: () => ({ title: '원격 기폭', desc: '전장에 매설한 지뢰 마커 위치에서 원격 기폭해 범위 내 모델을 타격합니다.' }) }
];

// ============================================================================
// 2-D. 전 9개 킬팀 공격·방어 관여 특성 데이터
// ============================================================================
const FACTION_COMBAT_ABILITIES = [
  // 1) 네메시스 클로우 (비저너리 예지: 매 TP D3·이월 불가·각 효과 턴당 1회·흉조는 본인 일반 피해 1개만 무시)
  {
    id: 'nc_prescience_atk', factionId: 'nemesis_claw', phase: 'attack', mode: 'any',
    name: '예지: 통찰 (공격)',
    effect: '예지 포인트 1을 소모해 실패한 공격 주사위 1개를 일반 성공(성공)으로 승격합니다. (실패가 없으면 일반 성공 1개를 결정적 성공으로 보강하거나 재굴림 체크)',
    restriction: '비저너리 본인 공격 시 · 예지 포인트 1 소모 · 턴당 1회 · 매 TP 시작 시 D3 새로 획득(이월 불가)',
    maxPerTp: 1, usesPrescience: true,
    match: (ctx) => ctx.op && ctx.op.name.includes('비저너리'),
    apply: (ctx) => {
      ctx.team.prescience = Math.max(0, (ctx.team.prescience || 0) - 1);
      markTpUsed(ctx.team, 'nc_prescience_atk');
      const miss = combat && combat.atkDice.find(d => !d.auto && d.res === 'miss');
      if (miss) {
        miss.res = 'hit';
        miss.promotedRes = 'hit';
        miss.rerolled = true;
        if (combat.mode === 'ranged') applyObscuredModifier();
        if (combat.defRolled) calcShootingDamage();
        toast('예지: 통찰 발동! 실패 주사위 1개 → 일반 성공 승격');
      } else {
        toast('예지: 통찰 발동! (예지 포인트 -1)');
      }
    }
  },
  {
    id: 'nc_prescience_def', factionId: 'nemesis_claw', phase: 'damage', mode: 'any',
    name: '예지: 흉조 (일반 피해 1개 무시)',
    effect: '예지 포인트 1을 소모해 비저너리 본인에게 들어오는 일반(일반) 공격 피해 1개를 완전히 무시합니다.',
    restriction: '비저너리 본인 대상 한정 · 일반(일반) 피해 1개만 무시 가능 (결정적 성공/모탈 운드 불가) · 예지 포인트 1 소모 · 턴당 1회 · 이월 불가',
    maxPerTp: 1, usesPrescience: true,
    match: (ctx) => ctx.op && ctx.op.name.includes('비저너리') && (ctx.dmgInfo ? ctx.dmgInfo.normalHits > 0 : ctx.dmg > 0),
    apply: (ctx) => {
      ctx.team.prescience = Math.max(0, (ctx.team.prescience || 0) - 1);
      markTpUsed(ctx.team, 'nc_prescience_def');
      const ignored = ctx.dmgInfo && ctx.dmgInfo.normDmgVal ? ctx.dmgInfo.normDmgVal : Math.min(ctx.dmg, 3);
      ctx.reduceDmg(ignored, `예지: 흉조 발동! 비저너리 일반 피해 1개(-${ignored} 피해) 무시`);
    }
  },
  {
    id: 'nc_midnight_clad', factionId: 'nemesis_claw', phase: 'defense', mode: 'ranged',
    name: '어둠의 장막',
    effect: '사격 방어 시 차폐를 즉시 적용해 공격 결정적 성공을 일반 성공으로 강등하고 일반 성공 1개를 제거합니다.',
    restriction: '공격자와 8" 초과 거리 & 고밀도 엄폐 1" 이내(또는 고지 아래) 조건 (26년 10월 에라타 반영)',
    confirmQuestion: '공격자와 8" 초과 거리이며 고밀도 엄폐 1" 이내(또는 고지 아래)에 있습니까? 어둠의 장막을 발동하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => combat && !combat.midnightClad && !combat.obscured,
    apply: () => {
      if (combat) {
        combat.midnightClad = true;
        applyObscuredModifier();
        toast('어둠의 장막 발동! 차폐 적용');
      }
    }
  },
  {
    id: 'nc_screecher_frenzy', factionId: 'nemesis_claw', phase: 'attack', mode: 'melee',
    name: '스크리처: 피의 광란',
    effect: '부상 상태인 적을 근접 공격할 때 실패 주사위 1개를 무료로 재굴림합니다.',
    restriction: '스크리처 본인 · 대상 모델이 부상(체력 절반 미만) 상태일 때 조건부 상시',
    confirmQuestion: '대상 적이 부상(체력 절반 미만) 상태입니까? 피의 광란을 발동하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('스크리처') && ctx.target && ctx.target.currentWounds < (ctx.target.maxWounds / 2),
    apply: () => {
      const idx = combat ? combat.atkDice.findIndex(d => !d.auto && d.res === 'miss') : -1;
      if (idx >= 0) { rerollAttackDie(idx); toast('피의 광란 발동! 실패 주사위 1개 재굴림'); }
      else toast('피의 광란 확인 완료');
    }
  },

  // 2) 데스 코어 오브 크리그
  {
    id: 'dk_take_aim', factionId: 'death_korps', phase: 'attack', mode: 'ranged',
    name: '근위병 명령: 조준!',
    effect: '사격 공격 굴림에서 눈이 1이 나온 주사위를 모두 무료 재굴림(집요)합니다.',
    restriction: '워치마스터(또는 승계 컨피던트) 생존 & 명령 범위 내 아군 · 이번 TP 조준 명령 활성 시',
    confirmQuestion: '이 아군이 워치마스터(또는 복스) 명령 범위 내에 있습니까? 조준 명령을 적용하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => (!ctx.team.ruleOption || ctx.team.ruleOption.includes('조준')) && combat && combat.atkDice.some(d => !d.auto && d.val === 1),
    apply: (ctx) => {
      ctx.team.ruleOption = '조준';
      rerollCeaseless();
      toast('조준! 명령 발동 — 1 주사위 전부 재굴림');
    }
  },
  {
    id: 'dk_fix_bayonets', factionId: 'death_korps', phase: 'attack', mode: 'melee',
    name: '근위병 명령: 돌격!',
    effect: '근접 공격 굴림의 명중 수치를 1 향상(최소 2+)시켜 실패 주사위를 재판정합니다.',
    restriction: '워치마스터(또는 컨피던트) 명령 범위 내 · 돌격 명령 활성 시 조건부 상시',
    confirmQuestion: '이 아군이 워치마스터(또는 복스) 명령 범위 내에 있습니까? 돌격 명령을 적용하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => (!ctx.team.ruleOption || ctx.team.ruleOption.includes('돌격')),
    apply: (ctx) => {
      ctx.team.ruleOption = '돌격';
      if (combat) {
        combat.combatSupport = true;
        const prof = combat.profiles[combat.selProfIdx];
        const wr = parseWeaponRules(prof.wr);
        const effHit = Math.max(2, parseHitVal(prof.hit) - 1);
        combat.atkDice.forEach(d => { if (!d.auto) d.res = classifyDie(d.val, effHit, wr.lethal); });
        toast('돌격! 명령 발동 — 근접 명중 수치 +1 향상');
      }
    }
  },
  {
    id: 'dk_take_cover', factionId: 'death_korps', phase: 'defense', mode: 'ranged',
    name: '근위병 명령: 엄폐 (방어 재굴림)',
    effect: '엄폐 상태일 때 사격 방어 주사위 1개를 무료로 재굴림합니다. (전략 플로이 [엄폐하라 SV+1]과 별도 적용)',
    restriction: '대상 모델이 엄폐 상태 & 엄폐 명령 활성 시 조건부 상시',
    confirmQuestion: '이 요원이 엄폐 상태이며 명령 범위 내에 있습니까? 엄폐 명령(방어 재굴림)을 적용하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => combat && combat.cover && ctx.team.ruleOption && ctx.team.ruleOption.includes('엄폐'),
    apply: (ctx) => {
      if (combat) { combat.defFreeReroll = (combat.defFreeReroll || 0) + 1; }
      toast('엄폐 명령 발동 — 이번 사격 방어 무료 재굴림 +1');
    }
  },

  // 3) 템푸스테스 아퀼론 (균형/혹독은 기습 공세·긴급 강하 플로이에서 자동 연동)
  {
    id: 'aq_precursor_counter', factionId: 'tempestus_aquilons', phase: 'defense', mode: 'melee',
    name: '프리커서: 근접 반격',
    effect: '근접 피격 시 공격자가 첫 타격을 가하기 전 프리커서의 반격 주사위로 선제 개입(타격/막기)할 수 있습니다.',
    restriction: '프리커서 본인 · 턴당 1회 · 근접 피격 시',
    maxPerTp: 1,
    match: (ctx) => ctx.op && ctx.op.name.includes('프리커서'),
    apply: (ctx) => {
      markTpUsed(ctx.team, 'aq_precursor_counter');
      if (combat) combat.meleeFirstTurn = 'def';
      toast('프리커서 선제 근접 반격 발동! (방어자 주도권)');
    }
  },

  // 4) 엔젤스 오브 데스 (공식 8종 챕터 전술은 combat.js에서 자동 반영됨)
  {
    id: 'aod_iron_halo', factionId: 'angels_of_death', phase: 'damage', mode: 'any',
    name: '캡틴: 아이언 헤일로',
    effect: '스페이스 마린 캡틴에게 들어오는 공격 성공 주사위 1개(일반 또는 결정적 성공 1회분)의 피해를 무효화합니다.',
    restriction: '캡틴 본인 한정 · 턴당 1회 (사격/피격 시)',
    maxPerTp: 1,
    match: (ctx) => ctx.op && ctx.op.name.includes('캡틴') && ctx.dmg > 0,
    apply: (ctx) => {
      markTpUsed(ctx.team, 'aod_iron_halo');
      const blockAmt = ctx.dmgInfo
        ? (ctx.dmgInfo.critHits > 0 ? ctx.dmgInfo.critDmgVal : ctx.dmgInfo.normDmgVal)
        : Math.min(ctx.dmg, 4);
      ctx.reduceDmg(blockAmt, `아이언 헤일로 발동! 공격 피해 1회(-${blockAmt} 피해) 무효화`);
    }
  },
  {
    id: 'aod_camo_cloak', factionId: 'angels_of_death', phase: 'defense', mode: 'ranged',
    name: '엘리미네이터: 카멜레올린 망토',
    effect: '엄폐 상태일 때 추가 일반 방어 성공 1개를 자동 보전합니다 (총 2개 자동 방어).',
    restriction: '엘리미네이터 스나이퍼 본인 · 엄폐 상태일 때 조건부 상시',
    confirmQuestion: '엘리미네이터가 엄폐 상태입니까? 카멜레올린 망토(자동 방호 +1)를 발동하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('엘리미네이터') && combat && combat.cover,
    apply: () => {
      if (combat) combat.extraCoverSaves = (combat.extraCoverSaves || 0) + 1;
      toast('카멜레올린 망토 발동! 자동 방어 +1 추가');
    }
  },

  // 5) 데스워치
  {
    id: 'dw_sia', factionId: 'deathwatch', phase: 'attack', mode: 'ranged',
    name: '데스워치: 특수 탄약',
    effect: '선택한 특수 탄약(살상 5+ / 결정적 관통 1 / 파쇄 / 중상 / 궤멸 1)을 이번 사격에 즉시 적용합니다.',
    restriction: '기본 TP당 1회 (전용 장비 [탄약 비축고(dw_e2)] 사용 시 해당 TP 최대 2회 · 서로 다른 무기 규칙 선택)',
    maxPerTp: 1,
    match: () => true,
    apply: (ctx) => {
      markTpUsed(ctx.team, 'dw_sia');
      const sia = ctx.team.ruleOption || '중상';
      if (combat) {
        if (sia.includes('Lethal') || sia.includes('살상')) {
          combat.extraLethal = 5;
          combat.atkDice.forEach(d => { if (!d.auto && d.val >= 5) d.res = 'crit'; });
          if (combat.mode === 'ranged') applyObscuredModifier();
        } else if (sia.includes('Severe') || sia.includes('Rending') || sia.includes('중상') || sia.includes('파쇄')) {
          const hit = combat.atkDice.find(d => !d.discarded && d.res === 'hit');
          if (hit) { hit.res = 'crit'; hit.promotedRes = 'crit'; hit.rerolled = true; }
        } else if (sia.includes('Piercing') || sia.includes('관통')) {
          combat.extraPiercing = (combat.extraPiercing || 0) + 1;
        } else if (sia.includes('Devastating') || sia.includes('궤멸')) {
          combat.extraDevastating = (combat.extraDevastating || 0) + 1;
        }
        if (combat.defRolled) calcShootingDamage();
      }
      toast(`데스워치 특수 탄약 [${sia}] 발동!`);
    }
  },
  {
    id: 'dw_storm_shield', factionId: 'deathwatch', phase: 'defense', mode: 'ranged',
    name: '이지스: 스톰 실드 (관통 -1)',
    effect: '상대 무기의 관통 수치를 1 감소시켜 방어 주사위를 1개 지킵니다. (관통 1 무효화)',
    restriction: '이지스 베테랑 본인 · 사격 피격 시 조건부 상시',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('이지스'),
    apply: () => {
      if (combat) combat.pierceReduction = (combat.pierceReduction || 0) + 1;
      toast('스톰 실드 발동! 상대 관통 -1 경감');
    }
  },
  {
    id: 'dw_first_parry', factionId: 'deathwatch', phase: 'defense', mode: 'melee',
    name: '블레이드마스터: 선제 막기',
    effect: '근접전 피격 시 공격자가 타격하기 전 블레이드마스터가 먼저 1회 행동(막기)할 수 있습니다.',
    restriction: '블레이드마스터 본인 · 턴당 1회',
    maxPerTp: 1,
    match: (ctx) => ctx.op && ctx.op.name.includes('블레이드마스터'),
    apply: (ctx) => {
      markTpUsed(ctx.team, 'dw_first_parry');
      if (combat) combat.meleeFirstTurn = 'def';
      toast('블레이드마스터 선제 막기 발동! (방어자 주도권)');
    }
  },

  // 6) 머더윙 (BOOST 도약 균형은 전략 플로이 [상공의 포식자(mw_s4)]에서 자동 반영)
  {
    id: 'mw_path_damnation', factionId: 'murderwing', phase: 'damage', mode: 'any',
    name: '카오스 로드: 저주의 길',
    effect: '1D6을 굴려 현재 저주 포인트보다 높으면 받는 피해를 절반(최대 -3) 경감하고 저주 포인트 +1! 이하이면 자해 +1 피해.',
    restriction: '카오스 로드 본인 · 턴당 1회 · 저주 포인트가 쌓일수록 성공 확률이 낮아지는 도박 판정',
    maxPerTp: 1,
    match: (ctx) => ctx.op && ctx.op.name.includes('카오스 로드') && ctx.dmg > 1,
    apply: (ctx) => {
      markTpUsed(ctx.team, 'mw_path_damnation');
      const pts = ctx.team.damnationPts || 1;
      const r = rollD6();
      if (r > pts) {
        const cut = Math.min(3, Math.ceil(ctx.dmg / 2));
        ctx.team.damnationPts = Math.min(6, pts + 1);
        ctx.reduceDmg(cut, `저주의 길 성공 (1D6=${r} > 저주 ${pts}pt)! 피해 -${cut} 경감 · 저주 ${ctx.team.damnationPts}pt로 상승`);
      } else {
        ctx.reduceDmg(-1, `저주의 길 실패 (1D6=${r} ≤ 저주 ${pts}pt)! 어둠의 대가로 피해 +1`);
      }
    }
  },
  {
    id: 'mw_warp_obscure', factionId: 'murderwing', phase: 'defense', mode: 'ranged',
    name: '워프 탈론: 워프 장막 (3" 밖 차폐)',
    effect: '공격자가 3" 초과 거리에 있다면 차폐를 적용합니다.',
    restriction: '워프 탈론 본인 · 공격자와 3" 초과 거리일 때 조건부 상시',
    confirmQuestion: '공격자가 워프 탈론으로부터 3" 초과 거리에 있습니까? 워프 장막(차폐)을 발동하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('워프 탈론') && combat && !combat.obscured,
    apply: () => {
      if (combat) { combat.obscured = true; applyObscuredModifier(); }
      toast('워프 장막 발동! 차폐 적용');
    }
  },

  // 7) 셀레스티안 인시디언트
  {
    id: 'ci_inspiring_severe', factionId: 'celestian_insidiants', phase: 'attack', mode: 'any',
    name: '고무: 중상 승격',
    effect: '결정적 성공이 나오지 않았을 때 일반 성공 1개를 결정적 성공(결정적 성공)로 승격합니다. (워리어는 결정적 피해 +1)',
    restriction: '해당 모델이 고무 상태일 때 조건부 상시',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.inspiring && combat && !combat.atkDice.some(d => !d.discarded && d.res === 'crit') && combat.atkDice.some(d => !d.discarded && d.res === 'hit'),
    apply: () => {
      const hit = combat && combat.atkDice.find(d => !d.discarded && d.res === 'hit');
      if (hit) {
        hit.res = 'crit';
        hit.promotedRes = 'crit';
        hit.rerolled = true;
        if (combat.defRolled) calcShootingDamage();
        toast('고무 발동! 일반 성공 1개 → 결정적 성공 승격');
      }
    }
  },
  {
    id: 'ci_abjuror_guard', factionId: 'celestian_insidiants', phase: 'defense', mode: 'any',
    name: '앱주러: 신성한 수호자 (2" 대신 맞기)',
    effect: '2" 이내 시야 확보된 아군 대신 앱주러(SV 2+)가 이번 공격을 대신 받아냅니다.',
    restriction: '앱주러 생존 & 2" 이내 시야 확보 · 폭발/격류 제외 · 턴당 1회',
    confirmQuestion: '앱주러가 피격 아군의 2" 이내·시야 내에 있습니까? (폭발/격류 제외) 대신 맞기를 발동하시겠습니까?',
    maxPerTp: 1,
    match: (ctx) => {
      if (!ctx.op || ctx.op.name.includes('앱주러')) return false;
      return ctx.team.operatives.some(o => o.currentWounds > 0 && o.name.includes('앱주러'));
    },
    apply: (ctx) => {
      markTpUsed(ctx.team, 'ci_abjuror_guard');
      const abj = ctx.team.operatives.find(o => o.currentWounds > 0 && o.name.includes('앱주러'));
      if (abj && combat) {
        combat.targetId = abj.id;
        if (abj.statusTags) combat.cover = !!abj.statusTags.cover;
        if (combat.mode === 'melee') loadDefMeleeProfiles(abj);
        toast(`신성한 수호자 발동! 대상이 [${abj.name}]으로 전환됨`);
      }
    }
  },
  {
    id: 'ci_morti_parry', factionId: 'celestian_insidiants', phase: 'defense', mode: 'melee',
    name: '모티산크투스: 선제 막기',
    effect: '근접전 피격 시 공격자가 타격하기 전 모티산크투스가 먼저 1회 행동(막기)합니다.',
    restriction: '모티산크투스 본인 · 턴당 1회',
    maxPerTp: 1,
    match: (ctx) => ctx.op && ctx.op.name.includes('모티산크투스'),
    apply: (ctx) => {
      markTpUsed(ctx.team, 'ci_morti_parry');
      if (combat) combat.meleeFirstTurn = 'def';
      toast('모티산크투스 선제 막기 발동!');
    }
  },

  // 8) 스펙터 스쿼드
  {
    id: 'sp_camo_cloak', factionId: 'spectre_squad', phase: 'defense', mode: 'ranged',
    name: '스펙터: 위장 망토',
    effect: '엄폐 상태일 때 추가 일반 방어 성공 1개를 자동 보전합니다 (고지 강화 엄폐와 중첩 불가).',
    restriction: '비콘 제외 스펙터 모델 · 엄폐 상태 & 고지 강화 엄폐 미적용 시',
    confirmQuestion: '이 스펙터 요원이 엄폐 상태(고지 강화 엄폐 미적용)입니까? 위장 망토를 발동하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => {
      if (!ctx.op || ctx.op.name.includes('비콘') || !combat || !combat.cover) return false;
      const prof = combat.profiles && combat.profiles[combat.selProfIdx];
      const vFx = (typeof getVantageEffects === 'function' && prof) ? getVantageEffects(ctx.op, parseWeaponRules(prof.wr)) : null;
      return !(vFx && vFx.enhancedCover);
    },
    apply: () => {
      if (combat) combat.extraCoverSaves = (combat.extraCoverSaves || 0) + 1;
      toast('스펙터 위장 망토 발동! 자동 방어 +1 추가');
    }
  },
  {
    id: 'sp_loader_support', factionId: 'spectre_squad', phase: 'attack', mode: 'ranged',
    name: '로더: 사격 지원 (재굴림 1)',
    effect: '로더의 지원으로 실패한 공격 주사위 1개를 무료 재굴림합니다.',
    restriction: '로더 생존 & 2" 이내 아군 사격 시 · 턴당 1회',
    confirmQuestion: '로더가 사격 아군의 2" 이내에 있습니까? 사격 지원(실패 1개 재굴림)을 발동하시겠습니까?',
    maxPerTp: 1,
    match: (ctx) => ctx.team.operatives.some(o => o.currentWounds > 0 && o.name.includes('로더')) && combat && combat.atkDice.some(d => !d.auto && d.res === 'miss'),
    apply: (ctx) => {
      markTpUsed(ctx.team, 'sp_loader_support');
      const idx = combat.atkDice.findIndex(d => !d.auto && d.res === 'miss');
      if (idx >= 0) rerollAttackDie(idx);
      toast('로더 사격 지원 발동! 주사위 1개 재굴림');
    }
  },
  {
    id: 'sp_stub_suppress', factionId: 'spectre_squad', phase: 'defense', mode: 'ranged',
    name: '스터브-거너: 3" 제압 사격',
    effect: '제압 중인 적이 사격 시 적 공격 성공 주사위 1개를 약화(제거)합니다.',
    restriction: '스터브-거너 교전 명령 & 시야 내 3" 이내 적 공격 시 조건부 상시',
    confirmQuestion: '스터브-거너가 교전 명령이며 공격 적이 3" 이내·시야 내에 있습니까? 제압 사격을 발동하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => ctx.team.operatives.some(o => o.currentWounds > 0 && o.order === 'engage' && o.name.includes('스터브-거너')),
    apply: () => {
      const hit = combat && combat.atkDice.find(d => !d.discarded && d.res === 'hit');
      if (hit) { hit.discarded = true; toast('제압 사격 발동! 적 공격 일반 성공 1개 무력화'); }
      else toast('제압 사격(적 ATK -1) 적용 확인');
    }
  },

  // 9) 카스킨 (화력 집중·카디아를 위하여는 combat.js에서 자동 반영, 냉철한 의지는 피격 시 발동)
  {
    id: 'ks_ice_veins', factionId: 'kasrkin', phase: 'damage', mode: 'any',
    name: '무술 숙련: 냉철한 의지 (피해 -1)',
    effect: '공격으로 받는 피해량을 1 경감합니다. (최소 피해 1 유지)',
    restriction: '무술 숙련 [냉철한 의지] 활성 시(기본 또는 서전트 추가 숙련) · 전환점당 1회',
    maxPerTp: 1,
    match: (ctx) => ctx.dmg > 1 && (typeof hasKasrkinSkill === 'function' ? hasKasrkinSkill(ctx.team, '냉철') : (!ctx.team.ruleOption || ctx.team.ruleOption.includes('냉철'))),
    apply: (ctx) => {
      markTpUsed(ctx.team, 'ks_ice_veins');
      ctx.reduceDmg(1, '냉철한 의지 발동! 피해 -1 경감');
    }
  },
  {
    id: 'ks_blast_padding', factionId: 'kasrkin', phase: 'defense', mode: 'ranged',
    name: '데모-트루퍼: 폭발 방호',
    effect: '폭발 또는 격류 사격 피격 시 방어 주사위 1개를 무료 재굴림(또는 자동 방어 +1)합니다.',
    restriction: '데모-트루퍼 본인 · 폭발/격류 무기 피격 시 조건부 상시',
    confirmQuestion: '폭발 또는 격류 무기에 피격 중입니까? 폭발 방호를 발동하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('데모-트루퍼'),
    apply: () => {
      if (combat) combat.defFreeReroll = (combat.defFreeReroll || 0) + 1;
      toast('폭발 방호 발동! 방어 주사위 1개 무료 재굴림 가능');
    }
  },
  {
    id: 'ks_sharpshooter_cloak', factionId: 'kasrkin', phase: 'defense', mode: 'ranged',
    name: '카스킨 샤프슈터: 위장 망토',
    effect: '상대의 포화(엄폐 무시)를 무효화하고 엄폐 방어 보너스(+1)를 확보합니다.',
    restriction: '카스킨 샤프슈터 본인 · 엄폐 상태 시 조건부 상시',
    confirmQuestion: '샤프슈터가 엄폐 상태입니까? 위장 망토를 발동하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('샤프슈터') && combat && combat.cover,
    apply: () => {
      if (combat) {
        combat.ignoreSaturate = true;
        combat.extraCoverSaves = (combat.extraCoverSaves || 0) + 1;
      }
      toast('샤프슈터 위장 망토 발동! 포화 무시 & 엄폐 방어 +1');
    }
  },
  {
    id: 'leg_nurgle_vigour', factionId: 'legionaries', phase: 'damage', mode: 'any',
    name: '너글의 낙인: 역겨운 활력',
    effect: '일반 피해 3 이상을 받을 때 1D6 5+ 시 피해를 1 경감합니다. (너글 낙인 요원 전용)',
    restriction: '너글 낙인 지정 리저너리 · 피해 3 이상 시',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.chaosMark === 'nurgle' && ctx.dmg >= 3 && (!ctx.dmgInfo || ctx.dmgInfo.normalHits > 0),
    apply: (ctx) => {
      const need = 5;
      const r = rollD6();
      if (r >= need) ctx.reduceDmg(1, `역겨운 활력 1D6=${r} (${need}+ 성공${need===4?'·역겨운 복원력':''})! 피해 -1`);
      else toast(`역겨운 활력 1D6=${r} (${need}+ 실패)`);
    }
  },
  {
    id: 'leg_khorne_severe', factionId: 'legionaries', phase: 'attack', mode: 'melee',
    name: '코른의 낙인: 피의 광기 (중상)',
    effect: '근접 공격에서 결정적 성공이 없을 때 일반 성공 1개를 결정적 성공(결정적 성공)로 승격합니다.',
    restriction: '코른 낙인 지정 리저너리 · 근접 공격 시',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.chaosMark === 'khorne' && combat && !combat.atkDice.some(d => !d.discarded && d.res === 'crit') && combat.atkDice.some(d => !d.discarded && d.res === 'hit'),
    apply: () => {
      const hit = combat && combat.atkDice.find(d => !d.discarded && d.res === 'hit');
      if (hit) { hit.res = 'crit'; hit.promotedRes = 'crit'; hit.rerolled = true; toast('코른의 낙인 발동! 일반 1개 → 결정적 성공 승격'); }
    }
  },
  {
    id: 'leg_tzeentch_severe', factionId: 'legionaries', phase: 'attack', mode: 'ranged',
    name: '젠취의 낙인: 운명의 불꽃 (중상)',
    effect: '사격 공격에서 결정적 성공이 없을 때 일반 성공 1개를 결정적 성공(결정적 성공)로 승격합니다.',
    restriction: '젠취 낙인 지정 리저너리 · 사격 공격 시',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.chaosMark === 'tzeentch' && combat && !combat.atkDice.some(d => !d.discarded && d.res === 'crit') && combat.atkDice.some(d => !d.discarded && d.res === 'hit'),
    apply: () => {
      const hit = combat && combat.atkDice.find(d => !d.discarded && d.res === 'hit');
      if (hit) { hit.res = 'crit'; hit.promotedRes = 'crit'; hit.rerolled = true; if (combat.defRolled) calcShootingDamage(); toast('젠취의 낙인 발동! 일반 1개 → 결정적 성공 승격'); }
    }
  },
  {
    id: 'leg_undivided_reroll', factionId: 'legionaries', phase: 'attack', mode: 'any',
    name: '언디바이디드: 잔혹한 약탈자 (집요)',
    effect: '6" 이내 사격 또는 근접전 공격 시 집요(Ceaseless · 실패한 특정 눈 일괄 재굴림)를 적용합니다.',
    restriction: '언디바이디드 낙인 지정 리저너리 · 6" 이내 사격 또는 근접 공격 시',
    confirmQuestion: '대상이 6" 이내(또는 근접전)에 있습니까? 언디바이디드 집요(Ceaseless)를 발동하시겠습니까?',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.chaosMark === 'undivided' && combat && (combat.mode === 'melee' || combat.closeRange) && combat.atkDice.some(d => !d.auto && d.res === 'miss') && !combat.ceaselessUsed,
    apply: () => {
      if (typeof rerollCeaseless === 'function') rerollCeaseless();
      toast('언디바이디드 낙인 발동! 집요(Ceaseless) 일괄 재굴림');
    }
  },
  {
    id: 'ci_reliquary_ignore', factionId: 'celestian_insidiants', phase: 'damage', mode: 'any',
    name: '성유물(ci_e1): 신앙의 가호 (6+ 시 1주사위 무시)',
    effect: '1D6(고무 상태면 2D6)을 굴려 6이 나오면 공격 성공 주사위 1개의 피해를 완전히 무시합니다.',
    restriction: '전용 장비 [성유물(ci_e1)] 선택 시에만 발동 · 성공 기준 전환점(TP)당 최대 1회 · 전투당 최대 2회 (2026 패치)',
    maxPerTp: null,
    match: (ctx) => ctx.dmg > 0 && typeof canUseTeamEquip === 'function' && canUseTeamEquip(ctx.team, 'ci_e1'),
    apply: (ctx) => {
      const diceCnt = (ctx.op && ctx.op.inspiring) ? 2 : 1;
      const rolls = Array.from({ length: diceCnt }, () => rollD6());
      if (rolls.includes(6)) {
        if (typeof recordTeamEquipUse === 'function') {
          recordTeamEquipUse(ctx.teamKey, 'ci_e1', `${ctx.op ? ctx.op.name : '아군'} (${rolls.join(', ')}) 6+ 성공 → 1주사위 피해 무시`);
        }
        const blk = ctx.dmgInfo
          ? (ctx.dmgInfo.critHits > 0 ? ctx.dmgInfo.critDmgVal : ctx.dmgInfo.normDmgVal)
          : Math.min(ctx.dmg, 4);
        ctx.reduceDmg(blk, `성유물 6+ 성공 (${rolls.join(', ')})! 공격 1주사위(-${blk} 피해) 완전 무시`);
      } else {
        if (typeof addBattleLog === 'function') {
          addBattleLog(`[${ctx.op ? ctx.op.name : '아군'}] 성유물 판정 실패 (${rolls.join(', ')}) — 성공 횟수 미차감`);
        }
        toast(`성유물 판정 실패 (${rolls.join(', ')} · 6 미달, 횟수 유지)`);
      }
    }
  },
  {
    id: 'leg_anointed_unleash', factionId: 'legionaries', phase: 'damage', mode: 'any',
    name: '어노인티드: 악마 해방 피해 경감',
    effect: '악마 해방 상태라면 4 이상의 피해를 1 경감합니다.',
    restriction: '어노인티드 본인 · 피해 4 이상 시',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('어노인티드') && ctx.dmg >= 4,
    apply: (ctx) => ctx.reduceDmg(1, '악마 해방! 받는 피해 -1 경감')
  },
  {
    id: 'leg_shrivetalon_first', factionId: 'legionaries', phase: 'defense', mode: 'melee',
    name: '슈라이브탈론: 사악한 반사신경',
    effect: '근접 반격(방어) 시 공격자보다 먼저 첫 주사위를 해결합니다!',
    restriction: '슈라이브탈론 본인 · 근접 피격 시 상시',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('슈라이브탈론'),
    apply: () => {
      if (combat) combat.meleeFirstTurn = 'def';
      toast('슈라이브탈론 선제 반격! 방어자가 먼저 주사위를 해결합니다.');
    }
  },
  {
    id: 'pm_disgustingly_resilient', factionId: 'plague_marines', phase: 'damage', mode: 'any',
    name: '역겨운 강인함',
    effect: '3 이상의 피해를 받을 때 1D6을 굴려 4+면 피해를 1 경감합니다. ([역겨운 복원력] 활성 시 굴림 없이 자동 -1, 최소 2)',
    restriction: '플레이그 마린 전원 · 피해 3 이상 시 상시',
    maxPerTp: null,
    match: (ctx) => ctx.dmg >= 3,
    apply: (ctx) => {
      if (ctx.dmgInfo && ctx.dmgInfo.pmSickeningResil) {
        const red = Math.max(0, Math.min(1, ctx.dmg - 2));
        ctx.reduceDmg(red, `역겨운 복원력(Sickening Resilience): 주사위 없이 자동 피해 -${red} (최소 2)!`);
        return;
      }
      const r = rollD6();
      if (r >= 4) {
        ctx.reduceDmg(1, `역겨운 강인함 1D6=${r} (4+ 성공)! 피해 -1`);
        return;
      }
      toast(`역겨운 강인함 1D6=${r} (4+ 실패)`);
    }
  },
  {
    id: 'pm_warrior_fortitude', factionId: 'plague_marines', phase: 'defense', mode: 'ranged',
    name: '워리어: 혐오스러운 불굴',
    effect: '사격 방어 주사위에서 5+가 결정적 방호(결정적 성공)로 판정됩니다.',
    restriction: '플레이그 마린 워리어 본인 · 사격 방어 시 상시',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('워리어'),
    apply: () => {
      if (combat) combat.defCritNeed = 5;
      toast('혐오스러운 불굴! 방어 5+ 결정적 방호 적용');
    }
  },
  {
    id: 'ex_repress_first', factionId: 'exaction_squad', phase: 'defense', mode: 'melee',
    name: '진압: 선제 반격',
    effect: '어썰트 실드 장착 요원이 근접 반격(방어) 시 공격자보다 먼저 주사위를 해결합니다! (막기 시 2개 동시 상쇄)',
    restriction: '프록터(방패)/서브덕터 · 근접 피격 시 상시',
    maxPerTp: null,
    match: (ctx) => ctx.op && (ctx.op.name.includes('서브덕터') || ctx.op.name.includes('프록터')),
    apply: () => {
      if (combat) combat.meleeFirstTurn = 'def';
      toast('진압(진압*) 발동! 방어자가 먼저 주사위를 해결합니다.');
    }
  },
  {
    id: 'ex_castigator_zeal', factionId: 'exaction_squad', phase: 'damage', mode: 'any',
    name: '캐스티게이터: 광신적 헌신',
    effect: '3 이상의 피해를 받을 때 1D6 5+ 시 피해를 1 경감합니다.',
    restriction: '캐스티게이터 본인 · 피해 3 이상 시 상시',
    maxPerTp: null,
    match: (ctx) => ctx.op && ctx.op.name.includes('캐스티게이터') && ctx.dmg >= 3,
    apply: (ctx) => {
      const r = rollD6();
      if (r >= 5) ctx.reduceDmg(1, `광신적 헌신 1D6=${r} (5+ 성공)! 피해 -1`);
      else toast(`광신적 헌신 1D6=${r} (실패)`);
    }
  }

];


// ============================================================================
// 2-E. Approved Ops 2024 & 2026 미션(Crit Op) · Tac Op · Primary Op 데이터
// ============================================================================
const TAC_OP_ARCHETYPES = {
  recon:        { id:'recon',        name:'정찰',       icon:'', color:'#06b6d4' },
  seek_destroy: { id:'seek_destroy', name:'수색 및 섬멸', icon:'', color:'#ef4444' },
  security:     { id:'security',     name:'보안',       icon:'', color:'#10b981' },
  infiltration: { id:'infiltration', name:'침투',       icon:'', color:'#a855f7' }
};

const FACTION_ARCHETYPES = {
  nemesis_claw:         ['infiltration', 'seek_destroy'],
  death_korps:          ['security', 'recon'],
  tempestus_aquilons:   ['recon', 'seek_destroy'],
  angels_of_death:      ['security', 'seek_destroy'],
  deathwatch:           ['security', 'seek_destroy'],
  murderwing:           ['recon', 'seek_destroy'],
  celestian_insidiants: ['security', 'seek_destroy'],
  spectre_squad:        ['recon', 'infiltration'],
  kasrkin:              ['security', 'recon'],
  legionaries:          ['security', 'seek_destroy'],
  plague_marines:       ['security', 'seek_destroy'],
  exaction_squad:       ['security', 'seek_destroy'],
  npo_force:            ['recon', 'seek_destroy', 'security', 'infiltration'],
  custom:               ['recon', 'seek_destroy', 'security', 'infiltration']
};

const APPROVED_OPS_PACKS = {
  '2026': {
    id: '2026',
    name: '2026 인가 작전',
    short: '2026 인가 작전',
    badge: '최신 2026 공식',
    desc: '최신 2026 인가 작전 핵심 임무 9종 · 2026 전술 임무(확인 7종 + 미검증 슬롯 5종) · 2025 개정 카드 별도 분류',
    primaryRules: {
      selectPhase: '전환점 1 시작 전 (임무 확정 직후)',
      revealPhase: '전환점 4 종료 후 최종 승점 정산 시 공개',
      scoringRule: '선택한 작전(핵심 / 전술 / 처치) 최종 승점의 절반(올림, 최대 +3 승점)',
      lockRule: '선택 잠금 후 전투 진행 중 변경 불가 · 전환점 4 종료 시 공개 정산'
    },
    critOps: [
      {
        id: 'secure_26', code: '01', name: '확보', eng: '확보',
        objectiveCount: 3, minTp: 2, maxPerTp: 2, maxTotal: 6,
        controlRule: '임무 마커 2" 이내 아군 APL 합계 > 적 APL 합계 시 점령 및 확보 가능.',
        missionAction: { name: '확보', ap: 1, restriction: '점령 중인 임무 마커 · 적 장악 범위(1") 밖', effect: '임무 마커를 아군 확보 상태로 전환합니다.' },
        scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        conditions: [
          { id: 'c1', label: '아군 확보 임무 마커 1개 이상 보유', vp: 1, check: { type: 'secured_min', min: 1 } },
          { id: 'c2', label: '상대보다 많은 임무 마커 확보', vp: 1, check: { type: 'secured_more' } }
        ]
      },
      {
        id: 'loot_26', code: '02', name: '약탈', eng: '약탈',
        objectiveCount: 3, minTp: 2, maxPerTp: 2, maxTotal: 6,
        controlRule: '임무 마커 점령 중 약탈 행동 수행으로 즉시 승점 획득.',
        missionAction: { name: '약탈', ap: 1, restriction: '점령 중인 임무 마커 · 마커당 전환점별 1회 / 전투당 2회', effect: '약탈 1회당 즉시 +1 승점 (전환점당 최대 2 승점).' },
        scoringTiming: '전환점 2~4 약탈 행동 시 즉시 (최대 2 승점/전환점)',
        conditions: [
          { id: 'c1', label: '이번 전환점 약탈 행동 1회 수행', vp: 1, check: { type: 'action_min', min: 1 } },
          { id: 'c2', label: '이번 전환점 약탈 행동 2회 수행', vp: 1, check: { type: 'action_min', min: 2 } }
        ]
      },
      {
        id: 'transmission_26', code: '03', name: '송신', eng: '송신',
        objectiveCount: 3, minTp: 2, maxPerTp: 2, maxTotal: 6,
        controlRule: '송신 활성 임무 마커를 전환점 종료 시 점령해야 득점.',
        missionAction: { name: '송신 개시', ap: 1, restriction: '점령 중인 비송신 임무 마커 · 적 장악 범위 밖', effect: '해당 임무 마커를 송신 활성 상태로 전환합니다.' },
        scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        conditions: [
          { id: 'c1', label: '송신 중인 임무 마커 1개 이상 점령', vp: 1, check: { type: 'tx_ctrl_min', min: 1 } },
          { id: 'c2', label: '상대보다 많은 송신 중 임무 마커 점령', vp: 1, check: { type: 'tx_ctrl_more' } }
        ]
      },
      {
        id: 'align_data_spirits_26', code: '04', name: '데이터-스피릿 정렬', eng: '데이터-스피릿 정렬',
        objectiveCount: 3, minTp: 2, maxPerTp: 2, maxTotal: 6,
        controlRule: '임무 마커 점령 중 정렬(1AP)로 데이터-스피릿을 정렬하여 전환점 종료 시 점령 유지로 득점.',
        missionAction: { name: '데이터-스피릿 정렬', ap: 1, restriction: '점령 중인 임무 마커 · 적 장악 범위(1") 밖', effect: '해당 임무 마커의 데이터-스피릿을 정렬 상태로 전환합니다.' },
        scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        conditions: [
          { id: 'c1', label: '정렬된 임무 마커 1개 이상 점령 또는 이번 전환점 정렬 수행', vp: 1, check: { type: 'tx_or_action_min', min: 1 } },
          { id: 'c2', label: '상대보다 많은 정렬 임무 마커 점령 (또는 2개 이상 정렬 유지)', vp: 1, check: { type: 'tx_ctrl_more' } }
        ]
      },
      {
        id: 'sacred_ground_26', code: '05', name: '성별된 대지', eng: '성별된 대지',
        objectiveCount: 3, minTp: 2, maxPerTp: 2, maxTotal: 6,
        controlRule: '전환점 종료 시 점령 중인 임무 마커를 아군 성별 상태로 표시합니다. 이후 성별 마커를 점령 유지하면 +1 승점, 상대 성별 마커는 1AP 모독으로 해제하며 +1 승점 획득.',
        missionAction: { name: '모독 해제', ap: 1, restriction: '상대가 성별한 임무 마커 점령 중 · 적 장악 범위 밖', effect: '상대의 성별 표시를 제거하고 즉시 +1 승점 조건 충족.' },
        scoringTiming: '전환점 2~4 종료 시 성별 유지 및 모독 행동 시 즉시 (최대 2 승점/전환점)',
        conditions: [
          { id: 'c1', label: '아군 성별 임무 마커 1개 이상 점령 유지 (또는 상대 성별 모독 수행)', vp: 1, check: { type: 'sacred_or_desecrate' } },
          { id: 'c2', label: '성별 임무 마커 2개 점령 유지 또는 상대보다 많이 성별·모독 달성', vp: 1, check: { type: 'sacred_second' } }
        ]
      },
      {
        id: 'key_extraction_26', code: '06', name: '열쇠 추출', eng: '열쇠 추출',
        objectiveCount: 3, minTp: 2, maxPerTp: 2, maxTotal: 6,
        controlRule: '전환점 종료 시 상대보다 많은 임무 마커를 점령하면 +1 승점. 적 본진 마커에서 열쇠 추출(1AP) 수행 시 즉시 +1 승점 및 열쇠 운반(질주 불가). 전투 종료 시 열쇠 확보 시 +2 승점.',
        missionAction: { name: '열쇠 추출', ap: 1, restriction: '적 본진 임무 마커 점령 중 · 운반 중 질주 불가', effect: '열쇠를 추출해 운반 상태가 되며 즉시 +1 승점 조건 충족.' },
        scoringTiming: '전환점 2~4 종료 시(다수 점령 +1) · 추출 시(+1) · 전투 종료 시 열쇠 확보(+2)',
        conditions: [
          { id: 'c1', label: '상대보다 많은 임무 마커 점령', vp: 1, check: { type: 'ctrl_more' } },
          { id: 'c2', label: '적 본진 열쇠 추출 완료 또는 전환점 4 종료 시 열쇠 보유·통제', vp: 1, check: { type: 'key_extract_or_carry' } }
        ]
      },
      {
        id: 'signal_pulse_26', code: '07', name: '신호 펄스', eng: 'Signal Pulse',
        objectiveCount: 3, minTp: 2, maxPerTp: 2, maxTotal: 6,
        controlRule: '목표물 2개 이상 통제 상태에서 미션 행동(신호 조준 · 1AP · TP당 1회)을 수행해야 득점합니다. 목표물 2개 통제 시 1 VP, 3개 통제 시 2 VP이며 1개만 통제한 경우 점수를 얻지 못합니다.',
        missionAction: { name: '신호 조준 (Direct Signal)', ap: 1, maxPerTp: 1, restriction: 'TP당 1회 · 점령 중인 목표물 · 적 장악 범위(1") 밖', effect: '목표물 2개 통제 시 1 VP, 3개 통제 시 2 VP 조건 충족 (목표물 1개 이하 통제 시 0 VP).' },
        scoringTiming: '전환점 2~4 신호 조준 수행 시 (TP당 1회 · 2개 통제 1 VP / 3개 통제 총 2 VP)',
        conditions: [
          { id: 'c1', label: '신호 조준(TP당 1회) + 목표물 2개 이상 통제', vp: 1, check: { type: 'signal_ctrl_min', minCtrl: 2 } },
          { id: 'c2', label: '신호 조준(TP당 1회) + 목표물 3개 통제 (추가 +1, 총 2 VP)', vp: 1, check: { type: 'signal_ctrl_min', minCtrl: 3 } }
        ]
      },
      {
        id: 'unlock_archeotech_26', code: '08', name: '아키오테크 해금', eng: '아키오테크 해금',
        objectiveCount: 3, minTp: 2, maxPerTp: 2, maxTotal: 6,
        controlRule: '아군 본진 마커에 해금 토큰을 두고 시작. 전환점 종료 시 다수 점령 +1 승점. 전투당 1회 코드 입력(1AP)으로 토큰을 중앙(+1) 또는 적 본진(+2)으로 전진, 전투 종료 시 토큰 마커 점령 시 중앙 +2 / 적 본진 +3 승점.',
        missionAction: { name: '코드 입력', ap: 1, restriction: '전투당 1회 · 해금 토큰이 있는 임무 마커 점령 중', effect: '해금 토큰을 중앙(+1 승점) 또는 적 본진(+2 승점) 마커로 전진시킵니다.' },
        scoringTiming: '전환점 2~4 다수 점령(+1) · 코드 입력(중앙+1/적본진+2) · 전투 종료 정산(중앙+2/적본진+3)',
        conditions: [
          { id: 'c1', label: '상대보다 많은 임무 마커 점령 (또는 중앙 코드 입력 +1 승점)', vp: 1, check: { type: 'ctrl_more_or_action', minAction: 1 } },
          { id: 'c2', label: '코드 입력 전진 또는 전환점 4 해금 토큰 마커 점령 보너스', vp: 1, check: { type: 'action_and_ctrl', minAction: 1, minCtrl: 1 } }
        ]
      },
      {
        id: 'sequence_code_26', code: '09', name: '시퀀스 코드', eng: 'Sequence Code',
        objectiveCount: 3, minTp: 1, maxPerTp: 6, maxTotal: 6,
        isSequenceCode: true,
        controlRule: '각 전환점(TP) 시작 시 목표물 #1~#3에 1~6 숫자를 배정하고, 아군이 통제한 목표물의 숫자를 시퀀스에 기록합니다. 전투 종료 후 중복 숫자를 제거한 최장 연속 숫자 시퀀스 길이가 핵심 임무 점수(최대 6 VP)가 됩니다.',
        missionAction: null,
        strategyGambit: '별도 AP 미션 행동 없음 — 각 TP 시작 시 목표물에 1~6 숫자를 배정하고, 통제한 목표물의 숫자를 아래 시퀀스 추적기에 기록합니다.',
        scoringTiming: '전투 종료 후 정산 (중복 제거 후 최장 연속 숫자 시퀀스 길이 = 1~6 VP)',
        conditions: []
      }
    ],
    tacOps: [
      {
        id: 'flare_signal_26', archetype: 'recon', packGroup: '2026_official', isVerified: true,
        name: '조명탄 신호', eng: 'Flare Signal',
        trackType: 'action', revealTiming: '조명탄 신호 마커 배치 시 공개', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026', verifiedAt: '2026-12-14',
        summary: '2026 인가 작전 정찰 전술 임무. 지정 구역·적 진영에 조명탄 신호 마커를 배치하고 유지해 득점합니다.',
        conditions: [
          { id: 't1', label: '1차 조명탄 신호 마커 배치·유지 달성', vp: 1 },
          { id: 't2', label: '2차 추가 조명탄 신호 / 구역 확보 달성', vp: 1 }
        ]
      },
      {
        id: 'scan_enemy_pos_26', archetype: 'recon', packGroup: '2026_official', isVerified: true,
        name: '적 위치 스캔', eng: 'Scan Enemy Positions',
        trackType: 'action', revealTiming: '첫 스캔 행동 시 공개', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026', verifiedAt: '2026-12-14',
        summary: '2026 인가 작전 정찰 전술 임무. 적 요원 또는 적 진영 거점을 스캔해 정보를 확보합니다.',
        conditions: [
          { id: 't1', label: '1차 적 위치 스캔 조건 달성', vp: 1 },
          { id: 't2', label: '2차 추가 스캔 조건 달성', vp: 1 }
        ]
      },
      {
        id: 'recon_slot3_26', archetype: 'recon', packGroup: '2026_unverified', isVerified: false, isEditable2026: true,
        name: '[미검증 슬롯] 정찰 #3 (실물 카드 입력)', eng: 'Recon #3 (Unverified Slot)',
        trackType: 'position', revealTiming: '실물 카드 공개 시점 확인', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026 (미검증 수동 슬롯)', verifiedAt: 'pending',
        summary: '공식 2026 정찰 3번째 카드 전문 검증 전 임시 수동 입력 슬롯입니다. 실물 카드 이름과 조건을 입력해 사용하세요.',
        conditions: [
          { id: 't1', label: '실물 카드 1차 조건 달성 (+1 승점)', vp: 1 },
          { id: 't2', label: '실물 카드 2차 조건 달성 (+1 승점)', vp: 1 }
        ]
      },
      {
        id: 'blood_rites_26', archetype: 'seek_destroy', packGroup: '2026_official', isVerified: true,
        name: '피의 의식', eng: 'Blood Rites',
        trackType: 'kill', revealTiming: '목표물 인근 첫 적 무력화 시 공개', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026', verifiedAt: '2026-12-14',
        summary: '2026 인가 작전 수색 및 섬멸 전술 임무. 목표물 인근 의식 구역에서 적을 무력화해 득점합니다.',
        conditions: [
          { id: 't1', label: '의식 구역 내 적 1명 무력화', vp: 1, minKills: 1 },
          { id: 't2', label: '의식 구역 내 적 2명 이상 무력화', vp: 1, minKills: 2 }
        ]
      },
      {
        id: 'sd_slot2_26', archetype: 'seek_destroy', packGroup: '2026_unverified', isVerified: false, isEditable2026: true,
        name: '[미검증 슬롯] 수색·섬멸 #2 (실물 카드 입력)', eng: 'Seek & Destroy #2 (Unverified Slot)',
        trackType: 'kill', revealTiming: '실물 카드 공개 시점 확인', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026 (미검증 수동 슬롯)', verifiedAt: 'pending',
        summary: '공식 2026 수색·섬멸 2번째 카드 전문 검증 전 임시 수동 입력 슬롯입니다. (기존 Dominate는 Approved Ops 2025 개정 카드로 별도 분리되었습니다.)',
        conditions: [
          { id: 't1', label: '실물 카드 1차 처치 조건 달성 (+1 승점)', vp: 1, minKills: 1 },
          { id: 't2', label: '실물 카드 2차 조건 달성 (+1 승점)', vp: 1 }
        ]
      },
      {
        id: 'sd_slot3_26', archetype: 'seek_destroy', packGroup: '2026_unverified', isVerified: false, isEditable2026: true,
        name: '[미검증 슬롯] 수색·섬멸 #3 (실물 카드 입력)', eng: 'Seek & Destroy #3 (Unverified Slot)',
        trackType: 'kill', revealTiming: '실물 카드 공개 시점 확인', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026 (미검증 수동 슬롯)', verifiedAt: 'pending',
        summary: '공식 2026 수색·섬멸 3번째 카드 전문 검증 전 임시 수동 입력 슬롯입니다. 실물 카드 이름과 조건을 입력해 사용하세요.',
        conditions: [
          { id: 't1', label: '실물 카드 1차 처치 조건 달성 (+1 승점)', vp: 1, minKills: 1 },
          { id: 't2', label: '실물 카드 2차 조건 달성 (+1 승점)', vp: 1 }
        ]
      },
      {
        id: 'secure_perimeter_26', archetype: 'security', packGroup: '2026_official', isVerified: true,
        name: '외곽 방어선 확보', eng: 'Secure Perimeter',
        trackType: 'position', revealTiming: '첫 승점 획득 시 공개', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026', verifiedAt: '2026-12-14',
        summary: '2026 인가 작전 보안 전술 임무. 아군 외곽 엄호 구역을 적 침입으로부터 방어·장악합니다.',
        conditions: [
          { id: 't1', label: '1차 외곽 방어선 확보 조건 달성', vp: 1 },
          { id: 't2', label: '2차 외곽 완전 확보 조건 달성', vp: 1 }
        ]
      },
      {
        id: 'seekers_26', archetype: 'security', packGroup: '2026_official', isVerified: true,
        name: '수색자 확보', eng: 'Seekers',
        trackType: 'objective', revealTiming: '수색자(Seeker) 지정 시 공개', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026', verifiedAt: '2026-12-14',
        summary: '2026 인가 작전 보안 전술 임무. 지정한 수색자(Seeker) 요원들이 서로 다른 목표물 마커를 경합·확보해 득점합니다.',
        conditions: [
          { id: 't1', label: '수색자 요원 1명이 목표물 경합·확보', vp: 1, minObj: 1 },
          { id: 't2', label: '서로 다른 목표물을 각각 수색자 요원이 경합·확보', vp: 1, minObj: 2 }
        ]
      },
      {
        id: 'sec_slot3_26', archetype: 'security', packGroup: '2026_unverified', isVerified: false, isEditable2026: true,
        name: '[미검증 슬롯] 보안 #3 (실물 카드 입력)', eng: 'Security #3 (Unverified Slot)',
        trackType: 'objective', revealTiming: '실물 카드 공개 시점 확인', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026 (미검증 수동 슬롯)', verifiedAt: 'pending',
        summary: '공식 2026 보안 3번째 카드 전문 검증 전 임시 수동 입력 슬롯입니다. 실물 카드 이름과 조건을 입력해 사용하세요.',
        conditions: [
          { id: 't1', label: '실물 카드 1차 조건 달성 (+1 승점)', vp: 1 },
          { id: 't2', label: '실물 카드 2차 조건 달성 (+1 승점)', vp: 1 }
        ]
      },
      {
        id: 'sabotage_26', archetype: 'infiltration', packGroup: '2026_official', isVerified: true,
        name: '사보타주', eng: 'Sabotage',
        trackType: 'action', revealTiming: '첫 사보타주 행동 시 공개', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026', verifiedAt: '2026-12-14',
        summary: '2026 인가 작전 침투 전술 임무. 적 진영 지형·시설에 사보타주 공작을 수행해 득점합니다.',
        conditions: [
          { id: 't1', label: '1차 사보타주 공작 조건 달성', vp: 1 },
          { id: 't2', label: '2차 추가 사보타주 조건 달성', vp: 1 }
        ]
      },
      {
        id: 'intercept_plans_26', archetype: 'infiltration', packGroup: '2026_official', isVerified: true,
        name: '적 작전 탈취', eng: 'Intercept Plans',
        trackType: 'action', revealTiming: '첫 탈취 조건 달성 시 공개', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026', verifiedAt: '2026-12-14',
        summary: '2026 인가 작전 침투 전술 임무. 적 요원·거점으로부터 작전 정보를 탈취합니다.',
        conditions: [
          { id: 't1', label: '1차 적 작전 정보 탈취 조건 달성', vp: 1 },
          { id: 't2', label: '2차 추가 정보 탈취·회수 조건 달성', vp: 1 }
        ]
      },
      {
        id: 'inf_slot3_26', archetype: 'infiltration', packGroup: '2026_unverified', isVerified: false, isEditable2026: true,
        name: '[미검증 슬롯] 침투 #3 (실물 카드 입력)', eng: 'Infiltration #3 (Unverified Slot)',
        trackType: 'action', revealTiming: '실물 카드 공개 시점 확인', scoringTiming: '전환점 2~4 종료 시 (최대 2 승점/전환점)',
        maxPerTp: 2, maxTotal: 6, source: 'Approved Ops 2026 (미검증 수동 슬롯)', verifiedAt: 'pending',
        summary: '공식 2026 침투 3번째 카드 전문 검증 전 임시 수동 입력 슬롯입니다. 실물 카드 이름과 조건을 입력해 사용하세요.',
        conditions: [
          { id: 't1', label: '실물 카드 1차 조건 달성 (+1 승점)', vp: 1 },
          { id: 't2', label: '실물 카드 2차 조건 달성 (+1 승점)', vp: 1 }
        ]
      }
    ],
    legacyTacOps2025: [
      {
        id: 'dominate_25', archetype: 'seek_destroy', packGroup: '2025_revised', isVerified: true, isEditable2026: false,
        name: '[2025 개정] 지배 (Dominate · 13W+ · TP3~4)', eng: 'Dominate (Approved Ops 2025 · Dec 2026 Update)',
        trackType: 'kill', revealTiming: '첫 지배 토큰 획득 시 공개', scoringTiming: '전환점 3~4 종료 시 (생존 아군 토큰 제거 · TP당 최대 3 승점)',
        minTp: 3, maxPerTp: 3, maxTotal: 6, source: 'Approved Ops 2025 (2026.12 개정)', verifiedAt: '2026-12-16',
        summary: 'Approved Ops 2025 수색·섬멸 전술 임무(신규 2026 12종과 별도 분류 · 2026.12 업데이트로 추가 토큰 기준이 12W→13운드 이상으로 변경). 적 처치 시 지배 토큰 1개(최대 체력 13W 이상 적 처치 시 2개)를 획득하며, TP 3~4 종료 시 생존 아군의 토큰을 제거해 TP당 최대 3 VP(총 6 VP)를 얻습니다.',
        conditions: [
          { id: 't1', label: 'TP 3~4 종료 시 생존 아군 지배 토큰 1개 제거 (+1 승점)', vp: 1, minKills: 1 },
          { id: 't2', label: 'TP 3~4 종료 시 생존 아군 지배 토큰 2개째 제거 (+1 승점)', vp: 1, minKills: 1 },
          { id: 't3', label: 'TP 3~4 종료 시 생존 아군 지배 토큰 3개째 제거 (+1 승점)', vp: 1, minKills: 1 }
        ]
      }
    ]
  }
};
Object.defineProperty(APPROVED_OPS_PACKS, '2024', { get: () => APPROVED_OPS_PACKS['2026'], enumerable: false });
Object.defineProperty(APPROVED_OPS_PACKS, '2025', { get: () => APPROVED_OPS_PACKS['2026'], enumerable: false });

// ============================================================================
// 2-F. 전 12개 킬팀 입문 가이드 (한 줄 컨셉 · 핵심 전술 · 강점이 빛나는 상황 · 운영 시 주의점 · 추천 성향)
//      * 모델 수·도색 규모·난이도 제외 · 매력과 실전 운영 감성 중심 *
// ============================================================================
const FACTION_GUIDES = {
  angels_of_death: {
    tags: ['#올라운더', '#챕터전술', '#튼튼한정예'],
    concept: '제국의 상징이자 실수해도 묵직하게 버텨주는 아뎁투스 아스타르테스 최정예 타격대.',
    tactics: '전투 시작 전 공식 8종 챕터 전술 중 [주 전술 + 보조 전술] 2종을 조합하는 것이 핵심입니다. 원거리 엄폐 무시엔 [공성 전문가(포화)], 정지 화력엔 [명사수(중상)], 생존엔 [강인함(5+ 치명 방호)]·[은밀함(6"초과 엄폐+1)], 근접전엔 [공격적(파쇄)]·[결투가(치명 막기 2상쇄)]를 조합하고 필요 시 [적응 전술]로 보조 전술을 교체하세요. [아스타르테스] 규칙으로 볼트 무기 2회 사격 또는 근접 2연타를 꽂아 적의 핵심 모델을 순식간에 지워버리는 운영이 강력합니다.',
    strengths: '전투 시작 전 챕터 전술 2종을 상대에 맞춰 조합할 수 있어 사격·근접·생존 어느 쪽으로도 대응력이 뛰어나며, 상대 로스터를 모를 때 꺼내는 만능 선픽으로 안정적입니다.',
    caution: '6명 정예라 거점 3곳을 동시에 쪼개 잡으면 인원 압박이 생기고, 초반에 보조 전술 방향을 잘못 잡으면 CP를 써서 교체해야 하는 부담이 따릅니다.',
    recommend: '첫 킬팀으로 튼튼하고 직관적인 정통 스페이스 마린의 쾌감을 느끼고 싶을 때, 사격·근접·거점 점령을 균형 있게 굴리고 싶은 분께 추천합니다.'
  },
  death_korps: {
    tags: ['#참호보병', '#명령연계', '#희생과속죄'],
    concept: '방독면 너머 두려움 없이 포화 속으로 전진하고, 쓰러질수록 더욱 강하게 맞서는 불굴의 참호 보병.',
    tactics: '아군이 쓰러져도 "죽음으로 속죄"하는 감성으로 끊임없이 압박하는 물량·시너지 팀입니다. 워치마스터(생존 시)와 복스-오퍼레이터로 매 턴 [근위병 명령]을 넓게 뿌려 [조준(1 재굴림)]·[엄폐(SV 향상)]·[고정(이동+1")]으로 판을 까세요. [메딕!]의 1회 구출로 특수화기 거너(플라즈마·멜타)를 살려내고, GA2 트루퍼 2명 연속 운용으로 적보다 빠르게 거점을 선점하는 운영이 빛납니다.',
    strengths: '최대 14명 물량과 GA2 연계로 거점 점령·미션 액션 경쟁에서 확실한 우위를 잡기 좋고, [메딕!] 구출과 [근위병 명령]으로 특수화기 화력을 안정적으로 유지합니다.',
    caution: '기본 방어력(SV 5+)과 체력이 낮아 폭발(Blast)·격류(Torrent) 광역 무기에 취약하며, 워치마스터나 복스-오퍼레이터가 일찍 끊기면 명령 연계가 급격히 둔해집니다.',
    recommend: '특수 병종(저격·포격관측·공병·의무병)을 유기적으로 조합해 정예 상대를 전술과 물량으로 압도하는 맛을 좋아하시는 분께 추천합니다.'
  },
  nemesis_claw: {
    tags: ['#은폐암살', '#공포지배', '#주사위조작'],
    concept: '어둠 속에서 공포를 심고, 적의 등 뒤를 찢어발기는 나이트 로드 테러 특공대.',
    tactics: '8" 초과 거리 고밀도 엄폐 뒤에서 발동하는 [어둠의 장막(차폐)]으로 적의 원거리 사격을 흘리며 안전하게 거리를 좁히세요. 리더 비저너리의 [예지] 포인트로 결정적인 순간 공격 주사위를 비틀거나 일반 피해를 무시하고, [피어몽거]·[스크리처]·[스킨시프]가 부상 입은 적을 근접에서 무자비하게 마무리하는 암살 운영이 핵심입니다.',
    strengths: '8" 초과 고밀도 엄폐 뒤 [어둠의 장막(차폐)]으로 장거리 사격 팀의 화력을 흘리며 전진할 수 있고, 고밀도 지형이 많은 전장에서 부상 입은 적을 근접 암살로 각개격파하는 구도에 강합니다.',
    caution: '적이 8" 안으로 파고들거나 차폐 무시(스캔 등) 수단을 쓰면 생존력이 급격히 떨어지고, 6명 정예라 초반 무리한 맞교환으로 1~2명을 잃으면 후반 운영이 빡빡해집니다.',
    recommend: '정면 힘싸움보다 은폐·심리전·기습 근접전으로 상대를 흔들고, 다크하고 잔혹한 나이트 로드 특유의 분위기를 즐기고 싶은 분께 추천합니다.'
  },
  tempestus_aquilons: {
    tags: ['#공중강하', '#기습타격', '#서보센트리'],
    concept: '전장 상공에서 강하 마커를 타고 적의 허를 찌르는 제국 최정예 공수 강습 부대.',
    tactics: '모든 요원을 한 번에 배치하지 않고 상공에 대기시킨 뒤, 상대가 빈틈을 보인 측면이나 거점 뒤로 [강하 투입(Drop Insertion)]해 즉시 6" 내 화력을 쏟아붓는 것이 정석입니다. 튼튼한 [서보-센트리] 포탑으로 화력 거점을 고정하고, [건파이터] 쌍권총과 [그레네디어] 멜타 밤으로 적 요충지를 한 턴에 무너뜨리세요.',
    strengths: '[강하 투입]으로 적의 빈틈이나 후방 거점에 직접 떨어져 즉시 6" 내 화력을 꽂을 수 있어, 진형을 넓게 펼친 팀이나 후방 지원 라인을 흔드는 데 매우 강합니다.',
    caution: '착지 지점을 잘못 잡으면 아군이 역습에 바로 갈리기 쉽고, 강하 마커 주변 공간을 상대에게 먼저 봉쇄당하면 전개 자유도가 크게 떨어집니다.',
    recommend: '적의 예측을 깨는 기습 전개와 속도감 있는 공수부대 전술, 시원한 중근거리 화력 집중을 선호하는 분께 추천합니다.'
  },
  deathwatch: {
    tags: ['#특수탄약', '#소수정예', '#스페셜리스트'],
    concept: '각 챕터 최고의 베테랑들이 모여 외계인을 사냥하는 이단심문소 최정예 소수 타격대.',
    tactics: '매 턴 상황에 맞춰 [특수 탄약(특수 탄약)]을 고르는 것이 승부처입니다. 장갑이 두꺼우면 결정적 관통 1, 한 방이 필요하면 살상 5+나 궤멸 1, 뭉쳐 있으면 폭발 1"을 걸어 사격하세요. [이지스] 스톰 실드와 [블레이드마스터] 선제 막기로 전선을 틀어막고, [그라비스] 중화기 요원이 핵심 라인을 쓸어버리는 5인 올스타 운영이 압도적입니다.',
    strengths: '[Suffer Not the Alien]이 카오스(집요)·제노스(혹독) 상대로 즉시 발동해 비제국전 화력 효율이 압도적이며, 특수 탄약(SIA)으로 고방어 정예부터 밀집 물량 팀까지 유연하게 맞출 수 있습니다.',
    caution: '5명 최소 인원 구성이라 1명만 일찍 잃어도 거점 장악력이 크게 흔들리며, 제국(Imperium) 상대전에서는 [Suffer Not the Alien] 효과를 받을 수 없어 특수 탄약 선택이 더욱 중요합니다.',
    recommend: '요원 한 명 한 명이 주인공급 개성과 특수 장비를 갖춘 "소수 정예 어벤저스" 같은 팀을 굴리고 싶은 분께 추천합니다.'
  },
  murderwing: {
    tags: ['#점프팩강습', '#비행돌격7인치', '#고화력근접'],
    concept: '찢어지는 비명과 함께 하늘에서 내리꽂혀 전장을 피바다로 만드는 카오스 랩터 강습대.',
    tactics: '[점프 팩 도약] 이동으로 지형과 엄폐 벽을 단숨에 뛰어넘어 적 후방 저격수나 지원 병종을 덮치는 초고속 기습이 핵심입니다. [26.12.02 공식 패치] 머더윙의 BOOST 비행 돌격 거리가 기존 6"에서 7"로 상향되었습니다(일반 지상 돌격은 8" 유지). [워프 탈론]의 TP 2 워프 매복과 3" 밖 차폐로 사격을 피하고, [카오스 로드]·[챔피언]·[데프레데이터]가 아스타르테스 2회 근접으로 적 진영을 한순간에 붕괴시키세요.',
    strengths: '점프 팩 도약과 7" 비행 돌격으로 벽과 고지를 무시하고 적 후방 저격수·화기반을 단숨에 덮칠 수 있어, 고지·폐허가 빽빽한 전장이나 원거리 진형 붕괴에 압도적입니다.',
    caution: '6명 근접 편중 구성이라 무리하게 깊숙이 뛰어들었다가 대상을 마무리하지 못하면 집중 사격에 고립되기 쉽고, 방패 진압·근접 사격 같은 안티-근접 카운터에 주의해야 합니다.',
    recommend: '지형을 무시하고 날아다니는 폭발적인 기동성과, 공격적이고 화끈한 카오스 근접 강습 스타일을 좋아하시는 분께 추천합니다.'
  },
  celestian_insidiants: {
    tags: ['#순교축복', '#고무중상', '#마녀사냥'],
    concept: '불타는 신앙으로 아군의 희생을 축복으로 바꾸고, 사이커와 이단을 단죄하는 마녀 사냥꾼.',
    tactics: '팀 전체에 [고무] 상태를 퍼뜨려 결정적 성공이 안 떠도 일반 성공을 결정적 성공으로 승격(중상)시키는 화력 폭발이 핵심입니다. [앱주러]가 2" 내 아군 대신 공격을 받아내며 버티고, 고무된 아군이 쓰러지면 [순교]로 주변 6" 아군에게 APL+1·집요·치유 같은 영구 축복을 넘겨 맞교환에서 무조건 이득을 보는 운영을 하세요.',
    strengths: '사이커를 운용하는 팀 상대로 [마녀 사냥꾼]·안티-사이커 효율이 높고, 고무된 아군이 쓰러져도 [순교]로 주변 6" 아군에게 영구 축복을 넘겨 중앙 거점 소모전 뒷심이 강합니다.',
    caution: '상대에 사이커가 없으면 전용 카운터 비중이 줄어들고, [순교] 6" 범위를 챙기려다 아군이 과도하게 뭉치면 상대의 폭발(Blast) 무기에 한꺼번에 노출되기 쉽습니다.',
    recommend: '아군이 쓰러질수록 신앙의 힘으로 반격하는 드라마틱한 역전극과, 방패 호위·화염 정화·광신적 근접전을 즐기고 싶은 분께 추천합니다.'
  },
  spectre_squad: {
    tags: ['#야전술인터럽트', '#위장망토', '#정찰매복'],
    concept: '적의 움직임을 미리 읽고 턴 도중에 끼어들어 흐름을 끊어버리는 베테랑 정찰 특공대.',
    tactics: '[정예 야전술] 포인트로 상대 운용 타이밍에 인터럽트해 적의 계획을 망가뜨리는 게 이 팀의 묘미입니다. [위장 망토]로 엄폐 시 추가 방어를 챙겨 장거리 총격전을 버티고, [로더 + 헤비 거너] 화기반 연계와 [스터브-거너] 제압 사격(적 ATK -1), [샤프슈터] 은폐 초탄으로 전장을 촘촘하게 통제하세요.',
    strengths: '[정예 야전술] 인터럽트로 상대의 핵심 연계나 돌격 타이밍을 끊어 먹기 좋고, [위장 망토] 엄폐 방호 보너스 덕분에 엄폐물이 충분한 장거리 총격전에서 안정적으로 우위를 잡습니다.',
    caution: '기본 방어력(SV 5+)이 낮고 근접전 대응력이 약해 엄폐 무시(포화·색적) 무기나 단숨에 거리를 좁히는 근접 강습 팀에게 붙잡히면 빠르게 무너질 수 있습니다.',
    recommend: '정면 대결보다 치밀한 매복, 타이밍 인터럽트, 정찰·저격 위주의 특수부대 감성을 좋아하는 분께 추천합니다.'
  },
  kasrkin: {
    tags: ['#무술숙련', '#핫샷속사', '#정예화력'],
    concept: '카디아의 자긍심으로 뭉쳐 정밀 사격과 전술 명령으로 전장을 제압하는 제국 최정예 강습병.',
    tactics: '매 턴 상황에 맞춰 [무술 숙련]을 고르는 유연함이 강점입니다. 화력을 몰아칠 땐 [화력 집중(중상)], 빠른 거점 점령엔 [신속 기동(이동+1")], 버틸 땐 [냉철한 의지(피해-1)]을 켜세요. 제자리에서 쏘면 핫샷 무기로 2회 사격하는 [속사]와 특수화기 4인방(플라즈마·멜타·발리건 등)의 집중 사격으로 상대를 녹여버립니다.',
    strengths: '매 턴 상황에 맞춰 [무술 숙련] 버프를 갈아 끼울 수 있고, 정지 [속사]와 특수화기 4인방의 집중 사격 덕분에 사선이 잘 열리는 중거리 화력전에서 폭발적인 결정력을 냅니다.',
    caution: '[속사]의 2회 사격이 정지 상태 기준이라 이동을 강요당하는 미션이나 벽이 빽빽한 근접 난전에서는 화력 포텐셜이 떨어지며, 근접전 자체도 취약한 편입니다.',
    recommend: '깔끔하고 규율 잡힌 밀리터리 특수부대 느낌으로, 매 턴 버프를 골라 묵직한 중거리 사격 화력을 퍼붓고 싶은 분께 추천합니다.'
  },
  legionaries: {
    tags: ['#카오스낙인', '#근접원거리만능', '#악마권능'],
    concept: '4대 카오스 신의 축복을 각자 몸에 새기고 전장을 유린하는 카오스 스페이스 마린 베테랑.',
    tactics: '각 요원에게 [카오스의 낙인(코른·너글·슬라네쉬·젠취 등)]을 조합해 팀 색깔을 원하는 대로 튜닝할 수 있습니다. [초즌]의 영혼 포식 치유와 [어노인티드]의 악마 해방 피해 경감으로 전선을 밀어붙이고, [베일파이어 애콜라이트]의 사이킥 화력과 [리퍼 체인캐논] 집중 사격으로 원근거리 빈틈없이 상대를 압박하세요.',
    strengths: '요원마다 [카오스의 낙인]을 조합해 근접·사격·생존·기동 비중을 자유롭게 튜닝할 수 있고, 사이킥·중화기·근접을 모두 갖춰 어떤 상대를 만나도 약점이 적은 올라운더로 굴리기 좋습니다.',
    caution: '6명 정예에서 핵심 스페셜리스트(초즌·어노인티드·베일파이어)가 일찍 끊기면 화력 공백이 크며, 안티-사이커 팀 상대로는 베일파이어 운용 각을 더 조심해야 합니다.',
    recommend: '카오스 신의 축복을 입맛대로 커스텀하고, 사이킥·중화기·괴물 같은 근접전을 한 팀에서 전부 맛보고 싶은 분께 추천합니다.'
  },
  plague_marines: {
    tags: ['#좀비탱커', '#독성지속딜', '#역겨운강인함'],
    concept: '총탄과 포화를 몸으로 받아내며 전장을 썩어들어가게 만드는 너글의 불사 역병 전사단.',
    tactics: '이동력은 조금 느리지만 3 이상 피해를 4+로 튕겨내는 [역겨운 강인함] 덕분에 거점에 한 번 자리 잡으면 좀처럼 밀려나지 않습니다. 사격과 근접으로 적에게 [독성] 토큰을 묻혀 운용할 때마다 체력을 갉아먹고, 독성 걸린 적에게 추가 피해가 터지는 [맹독*] 무기와 [플레이그캐스터]의 치유·광역기로 장기전을 완전히 지배하세요.',
    strengths: '[역겨운 강인함]의 피해 경감과 치유 덕분에 한 번 점령한 거점을 끝까지 버티는 수성전이 독보적이며, [독성] 지속 피해로 다수 모델이나 정예 모두를 장기 소모전으로 말려 죽이는 데 강합니다.',
    caution: '기본 이동력이 5"로 느려 거점이 넓게 떨어진 전장이나 빠른 이동·탈출이 필요한 미션에서 템포가 밀리기 쉽고, 초반 배치 실수를 뒤늦게 만회하기가 어렵습니다.',
    recommend: '쉽게 쓰러지지 않는 압도적인 탱킹력과, 독성 디버프로 상대를 서서히 말려 죽이는 끈질긴 운영을 선호하는 분께 추천합니다.'
  },
  exaction_squad: {
    tags: ['#근접사격허용', '#방패진압', '#법집행관'],
    concept: '제국 법전 앞에서는 아군과 얽힌 적이라도 주저 없이 샷건을 갈기는 아뎁투스 아비테스.',
    tactics: '[무자비한 효율] 덕분에 아군 방패병과 근접 교전 중인 적에게도 바깥에서 샷건을 쏠 수 있는 유일무이한 전술이 핵심입니다. [서브덕터] 방패병(막기 1회로 2개 상쇄 · 선제 반격)과 [사이버-마스티프] 군견으로 적 에이스를 묶어두고, [정의의 표식(맹공)]과 [컴뱃 샷건]·[웨버]로 묶인 적을 사격으로 정리하세요.',
    strengths: '[서브덕터] 방패병과 군견으로 근접 강습 팀의 발을 묶은 뒤 [무자비한 효율]로 근접 교전 중인 적에게 바깥에서 샷건을 꽂을 수 있어, 근접 돌격 팀을 받아치는 수성·반격에 강합니다.',
    caution: '샷건·방패 중심의 단거리 설계라 탁 트인 장거리 사격전에서는 접근 자체가 부담스럽고, 근접을 피하며 거리를 벌리는 사격 팀 상대로는 핵심 연계 각이 잘 안 나옵니다.',
    recommend: '방패 진압과 군견 체포로 적을 꽁꽁 묶고 샷건으로 제압하는, 색다른 진압 특수경찰(SWAT) 스타일을 원하시는 분께 추천합니다.'
  },
  npo_force: {
    tags: ['#솔로협동AI', '#연습상대', '#자유구성'],
    concept: '혼자 연습하거나 협동전을 즐길 때 자동으로 방어·근접 대응을 계산해 주는 비플레이어(NPO) 적군 부대.',
    tactics: '사격형(사격형)은 엄폐 뒤 사격 우선, 돌격형(돌격형)은 최단 경로 돌격·타격 우선 규칙으로 자동 행동합니다. 원하는 모델 수만큼 자유롭게 편성해 내 킬팀의 화력과 룰을 실전처럼 테스트해 보세요.',
    recommend: '혼자 킬팀 룰을 익히거나, 친구와 2인 협동전(Joint Ops)으로 AI 적군을 상대하고 싶을 때 선택하세요.'
  }
};

const FACTION_TAG_GLOSSARY = {
  '#올라운더': '사격·근접·거점 점령·생존 어느 한쪽으로 치우치지 않고 고르게 강한 균형형 정예 팀입니다. 어떤 미션이나 상대를 만나도 무난하게 대응할 수 있습니다.',
  '#챕터전술': '전투 시작 전 공식 8종 챕터 전술 중 [주 전술 + 보조 전술] 2종을 골라 팀 전체에 적용하는 고유 규칙입니다. 필요 시 [적응 전술] 플로이로 보조 전술을 교체할 수 있습니다.',
  '#튼튼한정예': '6명 소수 정예지만 스페이스 마린 특유의 높은 체력(14~15W), 3+ 방어력, APL 3과 [아스타르테스] 2회 사격·근접 규칙 덕분에 실수해도 버티는 힘이 강합니다.',
  '#참호보병': '최대 14명까지 투입 가능한 물량형 제국 방위군 팀입니다. 특수 병종(거너·저격·포격관측·공병·의무병)과 GA2 트루퍼를 조합해 전선을 촘촘히 장악합니다.',
  '#명령연계': '워치마스터와 복스-오퍼레이터를 통해 매 턴 아군에게 [근위병 명령(조준·돌격·엄폐·고정)]을 전파해 팀 전체의 명중·기동·방어 효율을 끌어올리는 운영입니다.',
  '#희생과속죄': '아군이 쓰러져도 [죽음으로 속죄] 플로이로 반격 각을 만들고, [메딕!]의 1회 구출로 핵심 특수화기 요원을 살려내며 소모전을 유리하게 이끌어 갑니다.',
  '#은폐암살': '8" 초과 거리 고밀도 엄폐 뒤에서 발동하는 [어둠의 장막(차폐)]으로 적 원거리 사격을 흘리며 접근한 뒤, 부상 입은 적을 근접에서 확실히 마무리하는 운영입니다.',
  '#공포지배': '적의 APL이나 행동 효율을 흔드는 나이트 로드 특유의 공포 기믹과 근접 특화 요원(피어몽거·스크리처·스킨시프)으로 전장을 압박합니다.',
  '#주사위조작': '리더 비저너리가 모으는 [예지] 포인트를 소비해 결정적인 순간 공격 주사위 결과를 바꾸거나 일반 피해를 무효화하며 변수 싸움에서 우위를 잡습니다.',
  '#공중강하': '전 요원을 처음부터 배치하지 않고 상공에 대기시킨 뒤, 강하 마커를 활용해 원하는 타이밍에 적 측면이나 거점 뒤로 직접 투입하는 [강하 투입] 규칙입니다.',
  '#기습타격': '강하 직후 6" 이내 근중거리 화력을 한 번에 쏟아붓는 스타일입니다. [건파이터] 쌍권총과 [그레네디어] 멜타 밤 등으로 상대 핵심 지점을 한 턴에 흔듭니다.',
  '#서보센트리': '아퀼론 전용 중화기 포탑 요원입니다. 튼튼한 내구도와 높은 화력으로 주요 사선이나 거점 접근로를 단단하게 틀어막는 화력 거점 역할을 맡습니다.',
  '#특수탄약': '매 턴 상황에 맞춰 [특수 탄약(SIA)]을 골라 사격 무기에 추가 규칙(결정적 관통 1, 살상 5+, 궤멸 1, 폭발 1" 등)을 부여하는 데스워치의 핵심 유연성 규칙입니다.',
  '#소수정예': '단 5명으로 구성되는 최정예 올스타 팀입니다. 인원이 적은 대신 모든 요원이 APL 3과 [베테랑 아스타르테스] 2회 사격·근접 능력을 갖춰 1인 화력이 압도적입니다.',
  '#스페셜리스트': '11종 베테랑 중 중복 없이 5명을 조합해 [이지스] 방패 탱킹, [블레이드마스터] 선제 막기, [그라비스] 중화기 등 역할별 최상급 요원으로 팀을 꾸립니다.',
  '#점프팩강습': '[점프 팩 도약]으로 벽과 지형, 고지를 뛰어넘어 적 진영 깊숙이 단숨에 파고드는 카오스 랩터 특유의 초고속 강습 스타일입니다.',
  '#비행돌격7인치': '2026년 12월 2일 공식 패치로 머더윙의 BOOST 점프 팩 비행 돌격 거리가 기존 6"에서 7"로 상향되었습니다. (일반 지상 돌격은 8" 유지)',
  '#고화력근접': '[카오스 로드]·[챔피언]·[데프레데이터]·[워프 탈론] 등 근접 특화 아스타르테스 요원들이 2회 근접 공격으로 적 진형을 한순간에 붕괴시킵니다.',
  '#순교축복': '[고무] 상태인 아군이 쓰러질 때 발동하는 [순교] 규칙입니다. 주변 6" 아군에게 APL +1, 집요(Ceaseless), 체력 회복 같은 영구 축복을 넘겨 맞교환에서 이득을 봅니다.',
  '#고무중상': '팀 전체에 [고무] 상태를 퍼뜨려 치명타가 안 떠도 일반 성공 1개를 결정적 성공으로 승격시키는 [중상(Severe)] 효과를 안정적으로 터뜨리는 화력 기믹입니다.',
  '#마녀사냥': '사이커를 보유한 적 상대로 빛나는 인시디언트의 대(對)사이커 특화 규칙입니다. 사이킥 사격 면역 및 안티-사이커 보너스로 이단 사이커를 강력하게 견제합니다.',
  '#야전술인터럽트': '[정예 야전술] 포인트를 사용해 상대가 운용하는 도중에 끼어들어 행동을 끊거나 대응하는 스펙터 스쿼드만의 타이밍 교란 규칙입니다.',
  '#위장망토': '엄폐 상태일 때 방어 보너스(자동 방호 강화 또는 결정적 방호 전환)를 챙겨 낮은 기본 방어력(SV 5+)을 보완하고 장거리 총격전에서 버티는 생존 기믹입니다.',
  '#정찰매복': '[샤프슈터] 은폐 초탄, [스터브-거너] 제압 사격(적 ATK -1), [로더+헤비 거너] 화기반 연계로 사선을 촘촘히 깔고 적을 끌어들이는 특수부대식 매복 운영입니다.',
  '#무술숙련': '매 턴 상황에 맞춰 4종 [무술 숙련] 버프(화력 집중[중상], 신속 기동[이동+1"], 냉철한 의지[피해-1] 등)를 골라 적용하는 카스킨의 핵심 전술 규칙입니다.',
  '#핫샷속사': '요원이 이동하지 않고 제자리에서 사격할 때 핫샷 라스건 계열 무기로 2회 사격할 수 있는 [속사] 규칙입니다. 좋은 사선을 잡았을 때 중거리 화력이 폭발합니다.',
  '#정예화력': '플라즈마·멜타·발리건·샤프슈터 등 최대 4명의 특수화기 요원과 서전트 추가 버프를 조합해 중거리에서 적 정예 모델을 빠르게 녹이는 집중 사격 스타일입니다.',
  '#카오스낙인': '요원마다 4대 카오스 신(코른·너글·슬라네쉬·젠취) 또는 언디바이디드 낙인을 새겨 근접·방어·기동·사격 특화를 입맛대로 조합하는 고유 규칙입니다.',
  '#근접원거리만능': '리퍼 체인캐논·특수화기 원거리 라인과 [초즌]·[어노인티드]·[슈라이브탈론] 근접 라인, 사이커까지 모두 갖춰 전 거리에서 빈틈없이 교전할 수 있습니다.',
  '#악마권능': '[어노인티드]의 악마 해방 피해 경감, [초즌]의 영혼 포식 치유, [베일파이어 애콜라이트]의 사이킥 화력 등 카오스 특유의 강력한 개별 특수 능력입니다.',
  '#좀비탱커': '이동력은 5"로 느리지만 높은 체력(14~15W), 3+ 방어력, 피해 경감과 [플레이그캐스터] 치유가 맞물려 거점에 한 번 버티면 좀처럼 쓰러지지 않는 탱킹형 팀입니다.',
  '#독성지속딜': '사격과 근접으로 적에게 [독성] 토큰을 묻혀 적이 운용할 때마다 체력을 갉아먹고, 독성에 걸린 적에게 추가 피해가 터지는 [맹독*] 무기로 장기전을 지배합니다.',
  '#역겨운강인함': '플레이그 마린의 핵심 생존 규칙으로, 3 이상의 피해를 입을 때마다 4+ 판정으로 피해를 경감해 고화력 공격을 끈질기게 버텨냅니다.',
  '#근접사격허용': '[무자비한 효율] 규칙 덕분에 아군과 근접 교전(장악 범위) 중인 적에게도 바깥에서 샷건 등으로 사격할 수 있는 아비테스만의 독보적인 전술입니다.',
  '#방패진압': '[서브덕터] 방패병(막기 1회로 2개 상쇄·선제 반격)과 [사이버-마스티프] 군견으로 상대 근접 에이스의 발을 묶어두고 사격 각을 만드는 진압 운영입니다.',
  '#법집행관': '적에게 [정의의 표식(맹공)]을 찍고 컴뱃 샷건과 웨버로 묶인 대상을 제압하는, 특수 진압경찰(SWAT) 컨셉의 아뎁투스 아비테스 킬팀입니다.',
  '#솔로협동AI': '솔로 플레이나 2인 협동전(Joint Ops) 시 앱이 사격형·돌격형 AI 행동 우선순위를 자동으로 안내해 주는 비플레이어 적군 부대입니다.',
  '#연습상대': '새로 짠 내 킬팀 로스터의 화력, 무기 규칙, 플로이 연계를 실전 전에 가볍게 테스트해 볼 수 있는 연습용 상대 진영입니다.',
  '#자유구성': '사격형·돌격형 일반/정예 NPO 모델을 원하는 수와 조합으로 자유롭게 편성해 난이도를 직접 조절할 수 있습니다.',
};

// ============================================================================
// 2-G. 테러 온 데블란 캠페인 스토리(프롤로그/브리핑/에필로그) & 대체 배치 모드 데이터
// ============================================================================
const DEVLAN_CAMPAIGN_PROLOGUE = {
  title: '행성 데블란의 비명 — RED TERROR 추적 작전',
  body: '제국 변방 행성 데블란(Devlan)의 전초 기지와 연락이 끊겼습니다. 생존자들의 마지막 복스 통신에는 땅속을 파고드는 거대한 붉은 뱀 형상의 타이라니드 포식자 "레드 테러"와 끝없이 몰려드는 터마건트 무리의 비명만 남아 있었습니다. 당신의 킬팀은 폐허가 된 도시로 강하해 야수의 흔적을 쫓고, 소굴을 찾아내 이 악몽을 끝내야 합니다.'
};

const DEVLAN_STORIES = {
  1: {
    brief: '강하 직후, 도시 외곽은 기괴할 정도로 조용합니다. 그러나 1번 경보가 울리는 순간 폐허 사방에서 터마건트 무리가 쏟아져 나옵니다. 탄약을 아끼며 포위망을 뚫고 동쪽 탈출선까지 돌파해야 합니다.',
    why: '초반 정찰대가 전멸하지 않고 살아서 정보를 들고 탈출하는 것이 최우선입니다. 탈출선(우측)을 향해 빠르게 돌파하세요.',
    winEpi: '포위망을 뚫고 탈출한 정찰대가 땅굴 흔적을 확보했습니다. 이제 야수의 발자취를 역추적할 차례입니다.',
    loseEpi: '극소수만 가까스로 후퇴했지만, 부서진 폐허에 남은 거대한 땅굴 자국을 따라 다음 작전을 이어갑니다.'
  },
  2: {
    brief: '터마건트들이 기어 나오는 땅굴 입구 3곳을 발견했습니다. 굴을 폭파하려는 순간, 대지가 갈라지며 소문으로만 듣던 "레드 테러"가 모습을 드러냅니다.',
    why: '적의 증원 통로인 목표물 3곳을 파괴해 무리의 숫자를 줄여야 합니다. 레드 테러와의 정면 소모전은 피하며 목표물에 집중하세요.',
    winEpi: '땅굴 입구 3곳을 모두 붕괴시켰습니다! 분노한 레드 테러가 지하로 사라졌고, 이제 야수의 습성을 분석할 기회를 잡았습니다.',
    loseEpi: '땅굴 파괴에 실패해 병력이 후퇴했습니다. 야수의 정체와 약점을 파악하지 못하면 다음 전투는 더욱 가혹해질 것입니다.'
  },
  3: {
    brief: '상부 사령부에서 레드 테러의 생체 약점을 파악하라는 긴급 지령이 내려왔습니다. 야수의 사정거리 안에서 직접 스캔 데이터를 확보하고 살아서 빠져나가야 합니다.',
    why: '단순 교전이 아니라 스캔 마커를 들고 탈출해야 승리합니다. 스캔 보유 요원은 NPO 최우선 표적이 되므로 엄호가 필수입니다.',
    winEpi: '생체 스캔 데이터를 무사히 확보했습니다! 지하 진동 패턴을 분석해 야수의 본거지 후보 구역을 특정했습니다.',
    loseEpi: '스캔 데이터 회수에 실패했지만, 교전 중 남긴 잔해를 추적해 결국 야수의 소굴 근처에 도달했습니다.'
  },
  4: {
    brief: '폐허 깊은 곳, 타이라니드 점액으로 뒤덮인 의심 구역 6곳이 포착되었습니다. 진짜 소굴(Lair) 3곳을 수색해 점령하면 선제 타격의 주도권을 잡을 수 있습니다.',
    why: '이 미션의 승패에 따라 캠페인 운명이 갈립니다! 승리하면 야수를 몰아내는 [미션 05], 패배하면 포위당하는 [미션 06]으로 분기됩니다.',
    winEpi: '진짜 소굴을 장악하며 주도권을 쥐었습니다! 이제 둥지를 잃고 숨어든 레드 테러를 끌어낼 차례입니다 (→ 미션 05).',
    loseEpi: '수색 도중 함정에 빠져 포위망에 갇혔습니다. 이제 사냥꾼이었던 우리가 사냥감이 되었습니다 (→ 미션 06).'
  },
  5: {
    brief: '소굴을 잃은 레드 테러가 3곳의 폐허 고지 아래에 숨어들었습니다. 매복을 뚫고 야수를 계속 몰아붙여 재생 한계까지 지치게 만들어야 합니다.',
    why: '레드 테러가 재생 토큰 3개를 누적하고 지하로 숨으면 처형(미션 07) 기회가 열립니다. 고지 매복을 엄호하며 압박하세요.',
    winEpi: '연이은 타격에 지친 레드 테러가 중앙 요새 아래로 도주했습니다! 이제 단숨에 숨통을 끊을 결전입니다 (→ 미션 07).',
    loseEpi: '야수를 완전히 몰아내는 데 실패했습니다. 정면 처치 대신 궤도 폭격 비콘으로 화력을 유도해야 합니다 (→ 미션 08).'
  },
  6: {
    brief: '사방에서 몰려드는 무리 때문에 킬팀이 4개 구역으로 흩어졌습니다. 총성이 울릴 때마다 땅속의 야수가 냄새를 맡고 다가옵니다. 한 구역에 합류해 전열을 재정비하세요.',
    why: '전투 소음이 커질수록 레드 테러 카드가 덱에 합류합니다. 불필요한 교전을 줄이고 한 구역으로 빠르게 집결하세요.',
    winEpi: '흩어진 분대가 하나로 합류해 반격 거점을 세웠습니다! 이제 궤도 폭격 유도 작전으로 넘어갑니다 (→ 미션 08).',
    loseEpi: '합류에 실패하고 완전히 포위되었습니다. 퇴로는 끊겼고, 남은 것은 중앙 폐허에서의 최후 항전뿐입니다 (→ 미션 09).'
  },
  7: {
    brief: '드디어 마지막 결전입니다. 상처 입은 레드 테러가 중앙 요새 아래에 웅크리고 있습니다. 재생할 때마다 약해지는 야수를 끝까지 추격해 영구히 처형하세요!',
    why: '레드 테러의 최대 체력을 0까지 깎아내면 캠페인 최고 등급인 "영광스러운 승리"를 달성합니다.',
    winEpi: '거대한 붉은 괴수가 마침내 쓰러졌습니다! 데블란의 악몽은 끝났고, 당신의 킬팀은 전설로 기록되었습니다.',
    loseEpi: '아쉽게 처형에 실패해 후퇴했습니다. 이제 궤도 폭격 비콘으로 도시와 함께 야수를 불태우는 수밖에 없습니다 (→ 미션 08).'
  },
  8: {
    brief: '정면 화력만으로는 괴수를 끝낼 수 없습니다. 레드 테러의 이동 경로에 궤도 폭격 비콘을 설치해 하늘에서 쏟아지는 포화로 야수를 소멸시키세요!',
    why: '비콘 폭격 누적 피해 35를 채우면 승리합니다. 아군도 폭발 반경에 휘말릴 수 있으니 타이밍과 거리 계산이 생명입니다.',
    winEpi: '하늘을 가르는 궤도 포격이 레드 테러를 잿더미로 만들었습니다! 명예로운 캠페인 승리를 거두었습니다.',
    loseEpi: '궤도 폭격 유도가 실패하며 포위망이 좁혀졌습니다. 살아남은 대원들과 최후의 항전을 준비하세요 (→ 미션 09).'
  },
  9: {
    brief: '모든 퇴로가 끊겼습니다. 사방에서 끝없이 밀려드는 터마건트와 레드 테러를 상대로 중앙 폐허를 지키며 구조 신호가 닿는 TP 5까지 버텨내야 합니다!',
    why: '단 한 명이라도 TP 5 시작까지 살아남으면 명예로운 생존입니다. 중앙 고지와 추가 장비 +2개를 최대한 활용해 끝까지 항전하세요.',
    winEpi: '피투성이가 된 채 새벽까지 버텨냈습니다! 궤도 지원이 도착했고, 끝까지 포기하지 않은 대원들은 명예롭게 기억될 것입니다.',
    loseEpi: '마지막 탄창까지 비우며 싸웠지만 압도적인 무리에 잠식되었습니다. 그러나 그들이 벌어들인 시간은 헛되지 않았습니다.'
  }
};

// 대체 배치 모드용 지형 역할 사전 (공식 Volkus 기호 A/B/C/D/I → 일반/자작 지형 대체 가이드)
const DEVLAN_ALT_ROLES = {
  stronghold: {
    code: '고지 건물',
    short: '고지 2층',
    color: '#06b6d4',
    fill: '#0e2c3a',
    stroke: '#22d3ee',
    sizeGuide: '가로 5~6" × 세로 4~5" · 높이 3"↑ (2층 바닥 필수)',
    ruleRole: '고지 + 고밀도 엄폐 거점',
    substitute: '2층 폐허 건물, 옥상이 있는 상자형 구조물, 또는 2층 발판이 달린 아치형 건물 1개로 완벽 대체 가능합니다.',
    tip: '올라가면 정확 1 보너스를 얻는 핵심 거점입니다. 계단이나 사다리 방향이 중앙을 향하게 놓으면 실전 플레이가 매끄럽습니다.'
  },
  lwall: {
    code: 'L자 고밀도 엄폐 벽',
    short: 'L자 고밀도 엄폐',
    color: '#f59e0b',
    fill: '#2b2419',
    stroke: '#f59e0b',
    sizeGuide: '한 변 4~5" × 다른 변 3~4" · 높이 2.5~3" (창문/폐허벽)',
    ruleRole: '고밀도 엄폐 + 차폐 차단벽',
    substitute: 'L자 폐허 벽, ㄱ자 코너 벽, 또는 직선 벽 2개를 직각으로 붙여 대체하세요.',
    tip: '길게 뚫린 사격선(시야)을 끊어주는 역할입니다. 아군과 적 사이 중앙 시야를 적당히 가려주도록 모서리를 대각선이나 직각으로 배치하세요.'
  },
  scatter: {
    code: '저밀도 엄폐물 / 바리케이드',
    short: '저밀도 엄폐',
    color: '#10b981',
    fill: '#132a24',
    stroke: '#34d399',
    sizeGuide: '길이 2~3" · 높이 1~1.5" (허리 높이 장애물)',
    ruleRole: '저밀도 엄폐 · 이동 시 +2"로 뛰어넘기 가능',
    substitute: '바리케이드, 컨테이너, 파이프, 모래주머니, 자작 낮은 벽 등 아무 저밀도 엄폐 소품으로 자유롭게 대체하세요.',
    tip: '개활지에서 은폐 요원이 숨거나 엄폐 방어(+1)를 챙기는 용도입니다. 고지 사격에는 뚫릴 수 있으니 위치를 조심하세요.'
  }
};

// 미션별 대체 배치 지형 목록 (x, y, w, h, role, official, shape, orient, note)
const DEVLAN_ALT_LAYOUTS = {
  1: {
    needSummary: '고지 건물 2개 · L자 고밀도 엄폐 벽 2개 · 저밀도 엄폐물 2~3개',
    pieces: [
      { id:'m1_a', official:'A', role:'stronghold', shape:'vantage', x:74, y:138, w:76, h:54, note:'좌하단 고지 거점: 아군이 초반 포위망을 막고 동쪽 탈출을 준비하는 2층 건물' },
      { id:'m1_b', official:'B', role:'stronghold', shape:'vantage', x:196, y:28, w:74, h:64, note:'우상단 고지 거점: 탈출선 앞쪽 시야를 장악하는 2층 건물' },
      { id:'m1_c', official:'C', role:'lwall', shape:'l_br', x:186, y:130, w:62, h:40, note:'우하단 L자 벽: 탈출선으로 달릴 때 사격을 가려주는 고밀도 엄폐 코너' },
      { id:'m1_d', official:'D', role:'lwall', shape:'l_tl', x:74, y:28, w:46, h:50, note:'좌상단 L자 벽: 1번·6번 드롭존에서 나오는 터마건트 사선을 차단' },
      { id:'m1_s1', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:138, y:96, w:32, h:12, note:'중앙 저밀도 엄폐 바리케이드: 전장 한가운데 돌파 시 숨는 엄폐물' },
      { id:'m1_s2', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:236, y:102, w:26, h:12, note:'탈출선 앞 저밀도 엄폐: 마지막 턴 탈출 직전 은폐 엄폐용' }
    ]
  },
  2: {
    needSummary: '고지 건물 2개 · L자 고밀도 엄폐 벽 2개 · 저밀도 엄폐물 2개 · 목표물 마커 3개',
    pieces: [
      { id:'m2_a', official:'A', role:'stronghold', shape:'vantage', x:102, y:136, w:58, h:70, note:'중앙 하단 고지 건물: 하단 목표물 땅굴을 내려다보는 핵심 거점' },
      { id:'m2_b', official:'B', role:'stronghold', shape:'vantage', x:214, y:94, w:74, h:70, note:'우측 고지 건물: 우측 끝 목표물 땅굴을 감싸는 요새 건물' },
      { id:'m2_c', official:'C', role:'lwall', shape:'l_tl', x:86, y:48, w:46, h:58, note:'좌상단 L자 벽: 상단 땅굴 접근 시 아군을 엄호하는 고밀도 엄폐' },
      { id:'m2_d', official:'D', role:'lwall', shape:'l_tr', x:132, y:48, w:48, h:36, note:'중앙 상단 L자 벽: 상단 목표물 주변 좁은 통로를 형성' },
      { id:'m2_s1', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:58, y:116, w:28, h:12, note:'아군 전진로 저밀도 엄폐물: 1턴 전진 시 사격 엄폐용' },
      { id:'m2_s2', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:180, y:118, w:24, h:12, note:'중앙 통로 저밀도 엄폐물: 우측 건물 진입 전 중간 엄폐' }
    ]
  },
  3: {
    needSummary: '고지 건물 2개 · L자 고밀도 엄폐 벽 2개 · 저밀도 엄폐물 2개',
    pieces: [
      { id:'m3_b', official:'B', role:'stronghold', shape:'vantage', x:34, y:26, w:74, h:68, note:'좌상단 고지 건물: 레드 테러 출현 시 안전하게 스캔을 노리는 2층 거점' },
      { id:'m3_a', official:'A', role:'stronghold', shape:'vantage', x:178, y:120, w:60, h:66, note:'우하단 고지 건물: 탈출선 돌파 전 교전 거점' },
      { id:'m3_c', official:'C', role:'lwall', shape:'l_bl', x:88, y:130, w:44, h:58, note:'좌하단 L자 벽: 하단 우회 루트 시야 차단벽' },
      { id:'m3_d', official:'D', role:'lwall', shape:'l_tr', x:172, y:48, w:54, h:36, note:'우상단 L자 벽: 1번 드롭존 증원 사선 차단' },
      { id:'m3_s1', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:136, y:96, w:28, h:12, note:'중앙 저밀도 엄폐물: 스캔 요원이 숨어가며 접근하는 발판' }
    ]
  },
  4: {
    needSummary: '고지 건물 2개 · L자 고밀도 엄폐 벽 2개 · 저밀도 엄폐물 2개 · 수색 마커 6개',
    pieces: [
      { id:'m4_a', official:'A', role:'stronghold', shape:'vantage', x:232, y:12, w:56, h:64, note:'우상단 고지 건물: 적 본진 우측 수색 구역을 지키는 2층 건물' },
      { id:'m4_b', official:'B', role:'stronghold', shape:'vantage', x:114, y:72, w:72, h:74, note:'정중앙 고지 건물: 전장 한복판의 핵심 요충지(중앙 수색 지점 인접)' },
      { id:'m4_c', official:'C', role:'lwall', shape:'l_br', x:224, y:132, w:48, h:60, note:'우하단 L자 벽: 우하단 목표물 수색 시 시야 차단' },
      { id:'m4_d', official:'D', role:'lwall', shape:'l_tl', x:34, y:54, w:38, h:48, note:'좌측 L자 벽: 아군 배치 구역 북쪽 수색 지점 보호' },
      { id:'m4_s1', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:88, y:168, w:30, h:12, note:'하단 저밀도 엄폐물: 아군 구역에서 중앙 하단 목표물 진입 엄호' }
    ]
  },
  5: {
    needSummary: '고지 건물 2개 · L자 고밀도 엄폐 벽 2개 · 저밀도 엄폐물 2개',
    pieces: [
      { id:'m5_a', official:'A', role:'stronghold', shape:'vantage', x:50, y:14, w:68, h:50, note:'1번 드롭존 고지 건물: 터마건트가 2층에서 내려다보며 매복하는 거점' },
      { id:'m5_b', official:'B', role:'stronghold', shape:'vantage', x:218, y:102, w:66, h:68, note:'3번 드롭존 고지 건물: 우측 매복 구역 2층 요새' },
      { id:'m5_d', official:'D', role:'lwall', shape:'l_tr', x:180, y:20, w:52, h:34, note:'2번 드롭존 L자 벽: 우상단 매복 지점을 감싸는 고밀도 엄폐(고지 발판 1개 올려두면 더욱 좋습니다)' },
      { id:'m5_c', official:'C', role:'lwall', shape:'l_bl', x:48, y:120, w:44, h:54, note:'아군 구역 L자 벽: 초반 1번 고지 저격을 피하는 시작 엄폐물' },
      { id:'m5_s1', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:138, y:96, w:32, h:12, note:'중앙 저밀도 엄폐물: 드롭존 2·3번 수색을 위해 넘어가는 엄폐선' }
    ]
  },
  6: {
    needSummary: '고지 건물 2개 · L자 고밀도 엄폐 벽 2개 · 저밀도 엄폐물 2~3개',
    pieces: [
      { id:'m6_a', official:'A', role:'stronghold', shape:'vantage', x:184, y:48, w:66, h:50, note:'2구역 고지 건물: 분산 배치된 아군이 합류 거점으로 삼기 좋은 2층 건물' },
      { id:'m6_b', official:'B', role:'stronghold', shape:'vantage', x:48, y:136, w:68, h:68, note:'4구역 고지 건물: 좌하단 합류 방어에 유리한 2층 거점' },
      { id:'m6_c', official:'C', role:'lwall', shape:'l_tl', x:48, y:48, w:46, h:34, note:'1구역 L자 벽: 외곽 1·6번 드롭존 사격 차단' },
      { id:'m6_d', official:'D', role:'lwall', shape:'l_br', x:204, y:142, w:46, h:30, note:'3구역 L자 벽: 외곽 3·4번 드롭존 사격 차단' },
      { id:'m6_s1', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:136, y:104, w:28, h:12, note:'정중앙 저밀도 엄폐물: 구역 간 합류 이동 시 은폐 엄폐용' }
    ]
  },
  7: {
    needSummary: '고지 건물 1개 (중앙 요새) · L자 고밀도 엄폐 벽 2개 · 저밀도 엄폐물 2~3개',
    pieces: [
      { id:'m7_a', official:'A', role:'stronghold', shape:'vantage', x:116, y:86, w:68, h:48, note:'중앙 요새 고지 건물 (4번 구역): 2" 내 진입 시 레드 테러가 튀어나오는 핵심 보스 구역' },
      { id:'m7_d', official:'D', role:'lwall', shape:'l_tl', x:16, y:52, w:52, h:36, note:'좌측 L자 벽: 1번 드롭존 증원 터마건트 차단' },
      { id:'m7_c', official:'C', role:'lwall', shape:'l_tr', x:232, y:52, w:56, h:38, note:'우측 L자 벽: 3번 드롭존 증원 터마건트 차단' },
      { id:'m7_s1', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:72, y:148, w:30, h:12, note:'좌하단 저밀도 엄폐물: 중앙 요새로 화력을 집중할 사선 엄폐' },
      { id:'m7_s2', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:198, y:148, w:30, h:12, note:'우하단 저밀도 엄폐물: 측면 포위 사격 엄폐용' }
    ]
  },
  8: {
    needSummary: '고지 건물 1개 · L자 고밀도 엄폐 벽 2개 · 저밀도 엄폐물 2~3개 · 비콘 마커',
    pieces: [
      { id:'m8_b', official:'B', role:'stronghold', shape:'vantage', x:12, y:72, w:74, h:74, note:'아군 진영 고지 건물: 2층 아래는 비콘 폭격을 피할 수 있어 아군 대피·화력 거점으로 중요합니다' },
      { id:'m8_d', official:'D', role:'lwall', shape:'l_tl', x:130, y:14, w:38, h:48, note:'중앙 상단 L자 벽: 상단 비콘 설치 경로 엄호' },
      { id:'m8_c', official:'C', role:'lwall', shape:'l_bl', x:130, y:154, w:38, h:54, note:'중앙 하단 L자 벽: 하단 비콘 설치 경로 엄호' },
      { id:'m8_i', official:'I', role:'scatter', shape:'bar', x:128, y:94, w:22, h:32, note:'중앙 저밀도 엄폐 바리케이드: 개활지 중앙에 비콘을 심고 빠져나오는 엄폐물' },
      { id:'m8_s2', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:194, y:102, w:28, h:12, note:'우측 전방 저밀도 엄폐: 적 증원선 앞쪽 시야 조절용' }
    ]
  },
  9: {
    needSummary: '고지 건물 2개 (중앙 쌍둥이 요새) · 저밀도 엄폐 바리케이드 4개 (사방 외곽 엄폐)',
    pieces: [
      { id:'m9_b', official:'B', role:'stronghold', shape:'vantage', x:86, y:74, w:62, h:72, note:'중앙 좌측 고지 요새: 아군이 사방의 포위를 버텨내는 서쪽 방어 거점' },
      { id:'m9_a', official:'A', role:'stronghold', shape:'vantage', x:152, y:74, w:62, h:72, note:'중앙 우측 고지 요새: 아군이 합동 방어선을 구축하는 동쪽 2층 거점' },
      { id:'m9_s1', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:134, y:52, w:32, h:10, note:'북쪽 저밀도 엄폐 바리케이드: 추가 장비 바리케이드나 낮은 벽 배치 추천' },
      { id:'m9_s2', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:134, y:158, w:32, h:10, note:'남쪽 저밀도 엄폐 바리케이드: 하단 드롭존 돌파 지연용' },
      { id:'m9_s3', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:58, y:98, w:12, h:26, note:'서쪽 저밀도 엄폐 바리케이드: 6번 드롭존 방어선' },
      { id:'m9_s4', official:'저밀도 엄폐', role:'scatter', shape:'bar', x:230, y:98, w:12, h:26, note:'동쪽 저밀도 엄폐 바리케이드: 3번 드롭존 방어선' }
    ]
  }
};


// ============================================================================
// 9. 킬팀 가이드: 전체 요원별 팀 내 역할 및 실전 운용 팁 (v6.54)
// ============================================================================
const OPERATIVE_ROLE_GUIDES = {
  "nc_visionary": {
    "roleLabel": "지휘 · 예지력 서포터",
    "summary": "팀의 핵심 지휘관이자 예지력(Prescience) 토큰으로 아군의 주사위 운용을 조율하는 리더입니다.",
    "tips": "초반에는 무리하게 1선에 서기보다 엄폐와 어둠의 장막을 끼고 생존하며 예지력 토큰을 안정적으로 공급하세요. 결정적인 턴에 파워 피스트·노스트라모 체인글레이브로 마무리 돌격을 넣는 운용이 강력합니다."
  },
  "nc_fearmonger": {
    "roleLabel": "독성 견제 · 공포 디버퍼",
    "summary": "오염된 검과 공포 효과로 목표물 주변 적의 APL과 생존력을 갉아먹는 전술 지원 요원입니다.",
    "tips": "적이 모여 있는 중앙 거점에 테러켐 수류탄·독성 견제를 넣어 상대 점령 계산을 꼬이게 만드세요. 정면 맞딜보다는 거점 압박과 적 약화에 집중하면 효율이 높습니다."
  },
  "nc_screecher": {
    "roleLabel": "초고화력 근접 암살자",
    "summary": "양손 라이트닝 클로로 근접전에서 적 핵심 요원을 단번에 찢어버리는 순수 근접 딜러입니다.",
    "tips": "어둠의 장막으로 원거리 사격을 피하면서 2선 엄폐 뒤에 대기했다가, 적이 접근하는 순간 돌격해 1턴 킬을 노리세요. 한 번 붙으면 웬만한 엘리트도 버티기 힘듭니다."
  },
  "nc_skinthief": {
    "roleLabel": "1:1 결투 · 암살 스페셜리스트",
    "summary": "근접 피해 -1 내구력과 글레이브의 묵직한 화력으로 상대 근접 에이스를 카운터치는 암살자입니다.",
    "tips": "근접 피해 경감 덕분에 맞교환 싸움에 매우 강합니다. 상대의 근접 딜러나 리더가 진입하는 길목에 배치해 정면으로 끊어내는 역할을 맡기세요."
  },
  "nc_ventrilokar": {
    "roleLabel": "교란 · 전술 컨트롤러",
    "summary": "아군 버퍼가 아니라 불안 유발 모방으로 적의 명령·APL·위치를 강제로 흔드는 전술 교란 요원입니다.",
    "tips": "은폐 명령과 엄폐를 유지하며 살아남는 것이 핵심입니다. 적 거너나 핵심 딜러의 명령을 바꾸거나 엄폐 밖으로 끌어내어 우리 스크리처·거너의 킬각을 열어주세요."
  },
  "nc_gunner": {
    "roleLabel": "중거리 특수화기 딜러",
    "summary": "플라즈마·멜타·플레이머 중 상대 팩션에 맞춰 선택해 엘리트와 호드를 모두 녹이는 화력 담당입니다.",
    "tips": "상대가 엘리트(마린)면 플라즈마·멜타, 다수 보병이면 플레이머나 플라즈마가 무난합니다. 고지나 사선이 트인 엄폐에서 결정적 한 발을 노리세요."
  },
  "nc_heavy_gunner": {
    "roleLabel": "장거리 화력 제압 담당",
    "summary": "헤비 볼터 또는 미사일 런처로 전장 긴 사선을 틀어막는 팀의 화력 거점입니다.",
    "tips": "배치 단계부터 중앙 거점이 내려다보이는 고지나 긴 골목에 자리 잡으세요. 적의 이동 동선을 강제로 우회시키는 심리적 압박만으로도 제 몫을 다합니다."
  },
  "nc_warrior": {
    "roleLabel": "다목적 전선 보병",
    "summary": "체력 14·방호 3+ 스탯으로 거점 점령과 근·중거리 교전을 무난하게 수행하는 기본 전력입니다.",
    "tips": "특수 요원들이 킬각을 잡는 동안 위험한 목표물 확보나 선봉 정찰을 맡기세요. 볼트 피스톨+체인소드로 저체력 적 마무리에도 좋습니다."
  },
  "dk_watchmaster": {
    "roleLabel": "전선 지휘 · 근위병 명령관",
    "summary": "매 전환점 근위병 명령(Guard Orders)을 전파해 팀 전체의 화력·기동력을 끌어올리는 리더입니다.",
    "tips": "1선에 무리하게 나가 죽으면 명령 체계가 무너집니다. 복스-오퍼레이터 근처에서 안전하게 생존하며 매 턴 상황에 맞는 명령을 뿌리고, 후반부에 마무리하세요."
  },
  "dk_confidant": {
    "roleLabel": "부지휘관 · 연계 활성화 담당",
    "summary": "워치마스터 부재 시 명령을 승계하고 지시(Directive)로 아군 1명을 연속 운용하게 만드는 보조 리더입니다.",
    "tips": "플라즈마·멜타 거너 옆에 붙여 연속 운용 콤보를 터뜨리면 적이 대응하기 전에 핵심 표적을 삭제할 수 있습니다."
  },
  "dk_medic": {
    "roleLabel": "생존 보장 · 부활 의무병",
    "summary": "전환점당 1회 치명상을 막아주는 메딕 능력과 체력 회복으로 핵심 화기 요원을 지켜내는 의무병입니다.",
    "tips": "항상 플라즈마·멜타 거너나 스나이퍼의 1~3\" 뒤 은폐 엄폐에 붙어 다니세요. 거너가 한 번 더 쏠 수 있게 살려주는 것만으로 승패가 갈립니다."
  },
  "dk_vox": {
    "roleLabel": "명령 중계 · APL 버퍼",
    "summary": "워치마스터의 명령을 전장 전역으로 중계하고 아군에게 +1 APL을 부여하는 전술 통신병입니다.",
    "tips": "초반 거점 미션 행동(점령·스캔 등)이 필요한 요원이나 이동 후 사격이 필요한 거너에게 신호(+1 APL)를 몰아주세요."
  },
  "dk_sniper": {
    "roleLabel": "은폐 장거리 정밀 저격수",
    "summary": "은폐 상태에서도 사격 가능한 사일런트 저격총으로 적 핵심 지원 요원을 견제하는 원거리 딜러입니다.",
    "tips": "전환점 1에 빠르게 고지에 올라가 은폐 상태로 고정 사선을 잡으세요. 치명 피해가 높아 적 체력이 깎인 엘리트를 저격하기 좋습니다."
  },
  "dk_spotter": {
    "roleLabel": "관측 · 엄폐 무력화 지원",
    "summary": "적의 은폐 엄폐를 걷어내고 박격포 포격으로 숨어 있는 적을 끌어내는 관측병입니다.",
    "tips": "스나이퍼나 거너와 같은 시야 축에 두고, 엄폐 뒤에 숨은 적 핵심 요원을 찍어 아군 사격 각을 열어주는 용도로 쓰세요."
  },
  "dk_sapper": {
    "roleLabel": "지뢰 설치 · 지역 봉쇄 공병",
    "summary": "원격 지뢰를 목표물이나 좁은 통로에 매설해 적의 진입 자체를 막는 함정 전문가입니다.",
    "tips": "적 근접 돌격 요원이 반드시 지나야 하는 골목이나 중앙 목표물에 지뢰를 깔아두면 상대 템포를 크게 꺾을 수 있습니다."
  },
  "dk_bruiser": {
    "roleLabel": "전선 방어 · 근접 저지 요원",
    "summary": "근접전 첫 타격을 흘려내는 맷집으로 적의 돌격을 몸으로 받아내는 최전방 방패막이입니다.",
    "tips": "아군 거너 앞 길목을 막아 적 근접 요원의 진입을 저지하고, 1\" 장악 범위로 묶어두는 데 활용하세요."
  },
  "dk_veteran": {
    "roleLabel": "유연한 전선 고참병",
    "summary": "생체 팔과 탄탄한 기본기로 거점 다툼과 근접 견제를 안정적으로 수행하는 다목적 요원입니다.",
    "tips": "특수 요원을 아끼고 싶은 거점 싸움이나 선공 미끼 역할로 투입하면 가성비가 뛰어납니다."
  },
  "dk_zealot": {
    "roleLabel": "아군 치명타 버퍼 · 광신도",
    "summary": "주변 아군의 공격 주사위 치명 판정을 지원해 팀 화력 고점을 끌어올리는 버퍼입니다.",
    "tips": "플라즈마·그레네이드 거너와 스나이퍼가 모여 있는 화력 거점 중앙에 은폐 상태로 붙여두면 팀 전체 딜량이 눈에 띄게 올라갑니다."
  },
  "dk_gunner_plasma": {
    "roleLabel": "주력 대장갑 화력 딜러",
    "summary": "과충전 플라즈마로 스페이스 마린급 엘리트 방호를 뚫어버리는 데스 코어 최고의 주포입니다.",
    "tips": "메딕·복스·질럿의 보호를 최우선으로 받으며 안전하게 킬각을 잡으세요. 과열 위험이 있으니 재굴림 플로이와 함께 쏘는 게 정석입니다."
  },
  "dk_gunner_melta": {
    "roleLabel": "근거리 엘리트 킬러",
    "summary": "짧은 사거리 대신 압도적인 관통과 치명 피해로 적 탱커·리더를 한 방에 지워버리는 암살 화기병입니다.",
    "tips": "은폐 상태로 엄폐를 타고 전진했다가 복스 +1 APL이나 컨피던트 연계로 튀어나와 6\" 안에서 쏘고 빠지세요."
  },
  "dk_gunner_grenade": {
    "roleLabel": "광역 폭발 · 중거리 다목적 화기",
    "summary": "크랙(대장갑)과 프래그(광역) 탄종을 골라 쏘며 뭉친 적과 엘리트를 모두 견제하는 화기병입니다.",
    "tips": "적 호드가 거점에 뭉쳤을 때 프래그로 광역 타격을 넣고, 단일 강적에게는 크랙으로 꾸준한 압박을 가하세요."
  },
  "dk_gunner_flamer": {
    "roleLabel": "근거리 광역 소탕 담당",
    "summary": "엄폐를 무시하는 화염 방사기로 은폐 호드나 좁은 통로의 적을 휩쓸어내는 근접 화력 요원입니다.",
    "tips": "다수 보병 팩션 상대로 중앙 거점을 청소할 때 투입하면 높은 명중률로 안정적인 피해를 뽑아냅니다."
  },
  "dk_trooper": {
    "roleLabel": "물량 점령 · 미션 행동 전담",
    "summary": "단체 운용(GA2)으로 빠르게 거점을 밟고 미션 행동과 몸빵을 담당하는 데스 코어의 척추입니다.",
    "tips": "비싼 특수 요원 대신 트루퍼 2명을 묶어 전진시키며 목표물 점령, 사선 차단, 적 경계 사격 빼기 역할을 맡기세요."
  },
  "aq_tempestor": {
    "roleLabel": "강하 지휘관 · 선봉 리더",
    "summary": "강하 마커 운용과 선봉 화력을 이끄는 템페스투스 아퀼론의 리더입니다.",
    "tips": "초반엔 공중 강하 타이밍을 조율하며 아군 낙하 각을 잡고, 적 배후나 측면에 내려앉아 근접·단거리 화력으로 전선을 흔드세요."
  },
  "aq_sentry": {
    "roleLabel": "원격 화력 거점 포탑",
    "summary": "강하 지점에 배치되어 긴 사선과 높은 연사력으로 적의 이동을 봉쇄하는 자동 화기 포탑입니다.",
    "tips": "적의 접근로가 훤히 보이는 지점이나 목표물 옆에 투하해 지속 화력 압박을 걸고, 아군 강습병이 측면으로 파고들 시간을 벌어주세요."
  },
  "aq_gunfighter": {
    "roleLabel": "근거리 쌍권총 속사 딜러",
    "summary": "두 자루 핫샷 라스피스톨로 근거리에서 폭발적인 연사와 반격 화력을 퍼붓는 기습 요원입니다.",
    "tips": "강하 직후 적 후방이나 측면 6\" 이내에 떨어져 저체력 지원 요원이나 부상당한 적을 빠르게 정리하는 데 최적화되어 있습니다."
  },
  "aq_grenadier": {
    "roleLabel": "폭발물 강습 · 광역 브리처",
    "summary": "멜타 폭탄과 수류탄으로 엄폐 뒤에 숨은 적과 고방어 표적을 동시에 무너뜨리는 폭파 전문가입니다.",
    "tips": "강하 위치 선정이 자유로운 아퀼론 특성상, 적이 안전하다고 믿는 뒤쪽 엄폐에 떨어져 수류탄을 꽂아 넣기 좋습니다."
  },
  "aq_marksman": {
    "roleLabel": "고지 정밀 저격수",
    "summary": "장거리 핫샷 저격으로 적의 핵심 지원병과 노출된 딜러를 끊어내는 원거리 스페셜리스트입니다.",
    "tips": "강하로 유리한 2층 고지를 선점한 뒤, 은폐를 유지하며 전장 중앙 거점으로 올라오는 적을 차례대로 저격하세요."
  },
  "aq_precursor": {
    "roleLabel": "기습 돌격 · 근접 암살자",
    "summary": "강하와 동시에 적 진형 깊숙이 파고들어 근접전으로 적 원거리 딜러를 묶어버리는 돌격 요원입니다.",
    "tips": "적 스나이퍼나 헤비 거너 옆에 떨어져 사격을 봉쇄하고 근접전으로 끌어들이는 카운터 운용이 핵심입니다."
  },
  "aq_gunner_plasma": {
    "roleLabel": "주력 대장갑 특수화기",
    "summary": "공중 강하로 완벽한 사격 각도를 잡은 뒤 플라즈마로 적 엘리트를 제거하는 핵심 화력입니다.",
    "tips": "강하 마커를 적 엄폐 측면으로 밀어 넣어 엄폐를 무력화한 상태에서 쏘면 효율이 극대화됩니다."
  },
  "aq_gunner_melta": {
    "roleLabel": "배후 기습 대장갑 킬러",
    "summary": "짧은 멜타 사거리의 단점을 공중 강하로 완벽히 보완해 적 보스급 모델을 암살하는 요원입니다.",
    "tips": "적 핵심 엘리트나 리더의 사각지대에 낙하해 한 발로 전세를 뒤집는 조커 카드로 아껴두세요."
  },
  "aq_trooper": {
    "roleLabel": "기동 강습 · 거점 확보 보병",
    "summary": "강하로 원하는 목표물 근처에 즉시 투입되어 점령과 미션 행동을 수행하는 정예 강습병입니다.",
    "tips": "상대가 비워둔 후방 목표물이나 측면 거점에 낙하해 승점을 챙기면서 핫샷 카빈으로 꾸준한 화력을 보태세요."
  },
  "aod_captain": {
    "roleLabel": "최전방 돌격 · 근접 괴물 리더",
    "summary": "파워 피스트와 플라즈마 피스톨, 3+ 방호와 높은 체력으로 정면 돌파를 주도하는 근접형 리더입니다.",
    "tips": "아스타르테스 2회 행동으로 적 전선을 정면에서 부수는 데 특화되어 있습니다. 근접 챕터 전술과 조합하면 1:2 교전도 압도합니다."
  },
  "aod_intercessor_sgt": {
    "roleLabel": "중거리 사격 · 올라운더 리더",
    "summary": "볼트 라이플 계열 사격과 근접 무장을 겸비해 안정적인 화력전과 지휘를 수행하는 만능 리더입니다.",
    "tips": "아스타르테스 2회 사격으로 중거리에서 적 보병 2명을 한 턴에 지워버릴 수 있습니다. 안정적인 운영을 원할 때 최고의 선택입니다."
  },
  "aod_assault_sgt": {
    "roleLabel": "근접 압박 · 기동 돌격 리더",
    "summary": "체인소드·파워 웨폰과 피스톨로 거점 난타전에 특화된 돌격형 리더입니다.",
    "tips": "근접전 중심 맵이나 좁은 지형에서 체인소드·플라즈마 피스톨 콤보로 중앙 거점을 강제로 탈환하는 역할을 맡기세요."
  },
  "aod_eliminator": {
    "roleLabel": "은폐 초정밀 저격수",
    "summary": "위장 망토와 볼트 스나이퍼 라이플(3종 탄종)로 원거리에서 적을 완벽히 통제하는 저격수입니다.",
    "tips": "고지에 은폐 배치해 초반부터 적의 이동을 묶으세요. 엄폐 방호 보너스가 뛰어나 원거리 맞대결에서 거의 지지 않습니다."
  },
  "aod_heavy_gunner": {
    "roleLabel": "초고내구 중화기 탱커 (GRAVIS)",
    "summary": "체력 18의 그라비스 아머와 헤비 볼터로 사선 하나를 완전히 잠가버리는 이동식 요새입니다.",
    "tips": "이동력이 5\"로 다소 느리므로 초기 배치 때부터 중앙 목표물이 보이는 위치에 세워두는 게 중요합니다. 높은 체력으로 받아내며 2회 사격으로 맞받아치세요."
  },
  "aod_intercessor_gunner": {
    "roleLabel": "유탄 발사 · 다목적 사격 딜러",
    "summary": "보조 유탄 발사기(크랙·프래그)와 볼트 라이플을 2회 사격으로 연계해 폭발적인 화력을 뽑는 핵심 딜러입니다.",
    "tips": "아스타르테스 2회 사격으로 크랙 유탄 + 볼트 라이플을 한 턴에 꽂아 넣으면 엘리트도 순식간에 빈사 상태가 됩니다."
  },
  "aod_grenadier": {
    "roleLabel": "수류탄 전문 · 거점 돌파 돌격병",
    "summary": "무료 수류탄 활용과 어썰트 근접전으로 뭉친 적과 엄폐 진형을 깨부수는 선봉 요원입니다.",
    "tips": "중앙 거점에 적이 몰려 있을 때 돌진하며 프래그·크랙 수류탄을 던진 뒤 곧바로 근접전으로 연계해 거점을 장악하세요."
  },
  "aod_intercessor_warrior": {
    "roleLabel": "안정적 사격 · 거점 수비 보병",
    "summary": "아스타르테스 2회 사격과 높은 체력으로 사격전과 목표물 유지를 모두 소화하는 표준 마린입니다.",
    "tips": "볼트 라이플과 오토 볼트 중 상대에 맞춰 고르고, 거점을 밟은 채 2회 사격으로 적 접근을 차단하세요."
  },
  "aod_assault_warrior": {
    "roleLabel": "근접 압박 · 측면 돌파 돌격병",
    "summary": "체인소드 5공격의 강력한 근접 화력으로 적 원거리 진형을 붕괴시키는 근접 마린입니다.",
    "tips": "엄폐를 끼고 빠르게 거리를 좁힌 뒤, 적 사격 요원에게 돌격해 총을 못 쏘게 묶어버리는 운용이 핵심입니다."
  },
  "dw_sergeant": {
    "roleLabel": "특수 탄약 지휘 · 정예 리더",
    "summary": "특수 탄약(SIA)과 베테랑 아스타르테스 규칙으로 팀의 전술 완성도를 높이는 데스워치 지휘관입니다.",
    "tips": "상대 방호와 진형에 맞춰 매 턴 SIA 탄종을 최적화하고, 근·원거리 균형 잡힌 무장으로 핵심 교전에 직접 개입하세요."
  },
  "dw_aegis": {
    "roleLabel": "최전방 방패 · 피해 흡수 탱커",
    "summary": "스톰 쉴드의 뛰어난 방어력으로 적의 집중 포화와 근접 돌격을 정면에서 받아내는 방패병입니다.",
    "tips": "중앙 목표물 최전방에 세워 적의 주력 화력을 끌어들이고, 아군 원거리 베테랑들이 안전하게 딜을 넣을 각을 만들어 주세요."
  },
  "dw_blademaster": {
    "roleLabel": "최강 1:1 근접 결투가",
    "summary": "파워 웨폰과 정교한 검술로 적 엘리트·리더와의 근접 맞대결을 제압하는 결투 스페셜리스트입니다.",
    "tips": "적의 가장 위협적인 근접 에이스를 전담 마크하세요. 먼저 치거나 받아칠 때 막기·치명타 교환비가 압도적입니다."
  },
  "dw_bombard": {
    "roleLabel": "중화기 광역 제압 (GRAVIS)",
    "summary": "그라비스 중장갑과 폭발·광역 중화기로 적 진형 전체에 압박을 넣는 화력 지원 요원입니다.",
    "tips": "그라비스 1명 제한 슬롯을 쓰는 만큼, 사선이 넓게 트인 요충지에 자리 잡아 뭉친 적과 엄폐 뒤 표적을 지속적으로 두드리세요."
  },
  "dw_breacher": {
    "roleLabel": "중장갑 돌파 · 근접 화력 (GRAVIS)",
    "summary": "그라비스 내구력과 근거리 돌파 화력으로 좁은 통로와 요새 거점을 뚫어내는 공성 요원입니다.",
    "tips": "실내전이나 엄폐가 빽빽한 중앙 거점에서 앞장서 진입하며 튼튼한 체력으로 진형을 밀어붙이세요."
  },
  "dw_demolisher": {
    "roleLabel": "초고화력 해머 파괴자",
    "summary": "헤비 썬더 해머의 묵직한 한 방으로 적 엘리트와 괴수를 분쇄하는 근접 파괴자입니다.",
    "tips": "치명 한 방 위력이 어마어마합니다. 아군 이지스나 디스럽터가 길을 열어준 뒤 적 고체력 표적에게 꽂아 넣으세요."
  },
  "dw_disruptor": {
    "roleLabel": "전자전 · 적 행동 교란 요원",
    "summary": "복스 교란과 전자전 능력으로 적의 지원·명령·통신 연계를 끊어버리는 테크니컬 서포터입니다.",
    "tips": "적 팀의 통신병·버퍼·핵심 거너 근처에서 교란 능력을 걸어 상대의 콤보 플레이를 무력화하는 데 집중하세요."
  },
  "dw_gunner": {
    "roleLabel": "고관통 플라즈마 사격 딜러",
    "summary": "플라즈마 화기와 데스워치 정예 사격술로 고방어 표적을 녹여버리는 핵심 원거리 딜러입니다.",
    "tips": "적 엘리트나 보스급 표적에 사선을 맞추고, SIA 및 재굴림 플로이와 조합해 확정 킬을 뽑아내세요."
  },
  "dw_headtaker": {
    "roleLabel": "기습 암살 · 표적 제거 전문가",
    "summary": "빠른 진입과 치명적인 근접·암살 능력으로 적 리더와 지원병을 핀포인트 제거하는 암살자입니다.",
    "tips": "측면 엄폐를 타고 돌아 들어가 적의 메딕·리더·스나이퍼 같은 핵심 기물을 먼저 끊어내는 역할을 맡기세요."
  },
  "dw_hordeslayer": {
    "roleLabel": "다수 적 소탕 화력 탱커 (GRAVIS)",
    "summary": "그라비스 장갑과 광역 연사 화기로 다수 보병 팩션을 쓸어버리는 대호드 전문가입니다.",
    "tips": "10~14인 호드 팩션 상대로 중앙에 버티고 서서 접근하는 적 보병들을 화력으로 갈아내는 데 탁월합니다."
  },
  "dw_marksman": {
    "roleLabel": "정밀 저격 · SIA 원거리 딜러",
    "summary": "장거리 볼트 스나이퍼와 특수 탄약(SIA) 시너지로 전장 반대편까지 위협하는 저격수입니다.",
    "tips": "고지에서 은폐를 유지하며 상황에 맞게 SIA를 얹어 쏘세요. 적의 방어 계산을 완전히 무너뜨릴 수 있습니다."
  },
  "mw_lord": {
    "roleLabel": "저주의 길 지휘 · 초고속 돌격 리더",
    "summary": "점프 팩 기동력과 막강한 근접 화력으로 전장 어디든 덮쳐 적을 도륙하는 머더윙의 수장입니다.",
    "tips": "저주 포인트(Damnation)를 관리하며 결정적 타이밍에 7\" 돌격으로 적 핵심 요원을 끊으세요. 지형을 뛰어넘는 기동력이 최대 무기입니다."
  },
  "mw_champion": {
    "roleLabel": "1:1 결투 · 정예 돌격 전사",
    "summary": "점프 팩과 정예 근접 무장으로 적 리더나 근접 스페셜리스트를 맞상대하는 결투가입니다.",
    "tips": "카오스 로드와 양각을 잡아 적의 양측면을 동시에 압박하면 상대가 방어선을 유지하기 매우 어려워집니다."
  },
  "mw_curseclaw": {
    "roleLabel": "변이 근접 · 공포 살육자",
    "summary": "악마적 변이 발톱으로 치명적인 근접 연타를 퍼붓는 순수 근접 돌파 요원입니다.",
    "tips": "저주의 길 버프와 궁합이 매우 좋습니다. 엄폐 뒤에 숨어 있다가 지형을 넘어 적 사격진 한가운데로 떨어지세요."
  },
  "mw_depredator": {
    "roleLabel": "고화력 도끼 · 중장갑 분쇄자",
    "summary": "양손 체인액스급 묵직한 타격력으로 고체력 엘리트와 탱커를 쪼개버리는 근접 강타자입니다.",
    "tips": "체력이 높은 스페이스 마린이나 방패병 상대로 투입해 높은 기본·결정적 피해로 찍어 누르세요."
  },
  "mw_huntmaster": {
    "roleLabel": "추격 · 고립 표적 사냥꾼",
    "summary": "멀리 떨어진 적이나 도망치는 표적을 끝까지 쫓아가 마무리하는 고속 추격 요원입니다.",
    "tips": "상대가 측면 거점을 먹으려고 따로 보낸 단독 요원이나 후방 스나이퍼를 사냥하는 역할에 최적화되어 있습니다."
  },
  "mw_shrieker": {
    "roleLabel": "음파 교란 · 사기 저하 컨트롤러",
    "summary": "복스 비명과 교란 효과로 주변 적의 행동을 위축시키고 아군 돌격 각을 열어주는 교란 요원입니다.",
    "tips": "아군 근접 요원이 돌격하기 직전에 먼저 진입해 적에게 디버프를 걸고 반격·방어 효율을 떨어뜨리세요."
  },
  "mw_skysear": {
    "roleLabel": "고속 기동 특수화기 딜러",
    "summary": "점프 팩으로 고지와 측면을 순식간에 점령해 플라즈마·멜타를 꽂아 넣는 기동 화기병입니다.",
    "tips": "일반 보병은 닿지 못하는 각도에서 엄폐 뒤 적의 측면을 잡아 사격할 수 있는 머더윙 핵심 원거리 화력입니다."
  },
  "mw_warptalon": {
    "roleLabel": "워프 매복 · 기습 암살자",
    "summary": "지형과 시야를 무시하는 기습 돌격으로 적 후방을 초토화하는 매복형 근접 암살자입니다.",
    "tips": "전환점 초반엔 무리하게 노출되지 말고 숨어 있다가, 상대가 진형을 넓힌 순간 후방 지원 요원을 노려 기습하세요."
  },
  "mw_raptor": {
    "roleLabel": "고속 거점 강습 · 표준 강습병",
    "summary": "점프 팩 기동력과 체인소드·피스톨로 거점 점령과 측면 압박을 담당하는 기본 강습병입니다.",
    "tips": "다른 특수 요원들이 킬을 노릴 때 빠르게 목표물을 확보하고, 부상당한 적을 마무리하는 윤활유 역할을 하세요."
  },
  "ci_superior": {
    "roleLabel": "신앙 지휘 · 근접/화력 리더",
    "summary": "인시디언트 킬팀을 이끌며 고무 상태와 전술 지휘로 아군의 전투력을 끌어올리는 리더입니다.",
    "tips": "아군 중심에서 고무 시너지를 유지하며 적절한 타이밍에 0CP 플로이와 근접 마무리로 전선을 지배하세요."
  },
  "ci_abjuror": {
    "roleLabel": "방패 호위 · 최전방 수호자",
    "summary": "방패로 아군 핵심 요원을 호위하고 적의 돌격과 사격을 받아내는 전선 탱커입니다.",
    "tips": "슈페리어나 센서·크리메이터 앞에서 방패벽을 세워 적의 근접 접근을 막아내는 호위 운용이 빛을 발합니다."
  },
  "ci_censor": {
    "roleLabel": "널 필드 · 사이킥/특수능력 카운터",
    "summary": "널 필드(Null Field)로 주변 적의 사이킥과 기믹 능력을 억제하는 전략적 카운터 요원입니다.",
    "tips": "사이커나 오라 버프가 강력한 팩션 상대로 중앙 거점에 배치해 상대 핵심 기믹을 통째로 봉인하세요."
  },
  "ci_cremator": {
    "roleLabel": "광역 화염 · 은폐 소탕 담당",
    "summary": "화염 무기로 엄폐 뒤에 숨은 적과 뭉친 보병을 불태워 전선을 밀어내는 화력 요원입니다.",
    "tips": "좁은 통로나 거점 싸움에서 높은 명중 안정성으로 확실한 피해를 누적시키세요."
  },
  "ci_denuncia": {
    "roleLabel": "선동 · 아군 사기/고무 버퍼",
    "summary": "전장에서 아군을 선동·고무시켜 0CP 플로이 조건과 전투 보너스를 열어주는 핵심 지원가입니다.",
    "tips": "아군 주력 딜러와 뭉쳐 다니며 고무 상태를 끊기지 않게 유지하는 것이 팀 운영의 핵심입니다."
  },
  "ci_mortisanctus": {
    "roleLabel": "성스러운 결투가 · 근접 암살자",
    "summary": "치명적인 근접 무술로 적 핵심 요원과의 1:1 싸움을 제압하는 근접 스페셜리스트입니다.",
    "tips": "아군 방패병 뒤에서 각을 보다가 적이 거점에 들어오는 순간 튀어나와 끊어내는 카운터 펀처로 쓰세요."
  },
  "ci_reliquarius": {
    "roleLabel": "성유물 오라 · 거점 장악 서포터",
    "summary": "성유물의 신성한 가호로 아군의 거점 유지력과 점령 싸움을 강화하는 깃발·지원 요원입니다.",
    "tips": "중앙 핵심 목표물 근처에 자리 잡아 아군의 버티기 싸움과 점령 우위를 굳히세요."
  },
  "ci_warrior": {
    "roleLabel": "표준 전선 보병 · 거점 확보",
    "summary": "균형 잡힌 스탯과 볼터 화력으로 목표물 점령과 화력 보조를 수행하는 기본 셀레스티안입니다.",
    "tips": "특수 요원들이 시너지를 유지하는 동안 외곽 목표물 확보와 화력 지원에 투입하세요."
  },
  "sp_sergeant": {
    "roleLabel": "정예 야전 지휘 · 인터럽트 리더",
    "summary": "정예 야전술(Elite Fieldcraft)과 위장 망토로 매복·인터럽트 전술을 지휘하는 베테랑 리더입니다.",
    "tips": "적의 운용 도중 야전술 포인트로 끼어들어 상대 계획을 망가뜨리고, 위장 망토 엄폐를 활용해 생존력을 극대화하세요."
  },
  "sp_beacon": {
    "roleLabel": "필수 중계 장치 · 작전 거점",
    "summary": "팀의 통신과 야전술·스캔 전술을 보조하는 필수 배치 장치입니다.",
    "tips": "적이 쉽게 파괴하지 못하도록 고밀도 엄폐 뒤 안전한 요충지에 배치해 팀 전체의 전술 범위를 넓히세요."
  },
  "sp_medicae": {
    "roleLabel": "야전 의무병 · 생존 지원",
    "summary": "위장 망토로 은폐 생존하면서 아군 핵심 화기반과 저격수를 치료·보존하는 의무병입니다.",
    "tips": "헤비 거너·샤프슈터·거너 근처 엄폐 뒤에 숨어 결정적인 피해로부터 핵심 화력을 지켜내세요."
  },
  "sp_grenadier": {
    "roleLabel": "매복 폭발물 · 거점 파괴 요원",
    "summary": "강력한 수류탄과 위장 망토로 은폐 접근 후 뭉친 적에게 폭탄을 투척하는 기습 요원입니다.",
    "tips": "야전술 인터럽트와 조합해 적이 거점에 모이자마자 수류탄으로 흩어놓는 플레이가 강력합니다."
  },
  "sp_guide": {
    "roleLabel": "선발 정찰 · 시야/경로 개척",
    "summary": "빠른 정찰과 지형 활용으로 아군의 선점 배치와 사격 표적 지정을 돕는 정찰 전문가입니다.",
    "tips": "초반 미션 목표물 선점과 적 은폐 요원 위치 파악에 최우선으로 활용하세요."
  },
  "sp_gunner": {
    "roleLabel": "특수화기 매복 딜러",
    "summary": "플라즈마·멜타 등 고화력 특수화기에 위장 망토 생존력을 더한 중거리 주포입니다.",
    "tips": "엄폐를 끼고 사격한 뒤 위장 망토의 강화된 엄폐 방호로 적의 반격 사격을 버텨내세요."
  },
  "sp_heavy_gunner": {
    "roleLabel": "중화기 화력 거점 · 로더 연계",
    "summary": "강력한 중화기로 긴 사선을 틀어막으며 로더와 조합 시 화력 효율이 극대화되는 팀의 주포입니다.",
    "tips": "로더와 인접 배치해 장전·지원 시너지를 받으며 전장 중앙의 핵심 통로를 봉쇄하세요."
  },
  "sp_loader": {
    "roleLabel": "화기반 장전 · 화력 지원수",
    "summary": "헤비 거너 및 아군 화기 요원의 사격 효율과 APL·재장전을 보조하는 전술 지원병입니다.",
    "tips": "항상 헤비 거너나 특수화기 거너 곁에 은폐 상태로 붙어 다니며 화력반 콤보를 유지하세요."
  },
  "sp_sharpshooter": {
    "roleLabel": "은폐 초탄 · 장거리 저격수",
    "summary": "위장 망토와 은폐 사격으로 원거리에서 적의 핵심 요원을 안전하게 제거하는 저격 스페셜리스트입니다.",
    "tips": "고지 엄폐에 자리 잡으면 위장 망토 덕분에 적 원거리 반격을 거의 흘려내며 일방적인 저격전을 펼칠 수 있습니다."
  },
  "sp_stub_gunner": {
    "roleLabel": "제압 사격 · 적 화력 약화 디버퍼",
    "summary": "집중 사격으로 적의 공격 주사위 수(ATK -1)를 깎아 아군 피해를 줄이는 제압 전문가입니다.",
    "tips": "적의 가장 무서운 거너나 사격 딜러가 운용하기 전에 먼저 제압 사격을 꽂아 화력을 반토막 내세요."
  },
  "sp_vox": {
    "roleLabel": "통신 중계 · 전술 지휘 지원",
    "summary": "복스-릴레이 비콘 및 서전트와 연계해 아군 행동력과 야전 전술을 조율하는 통신병입니다.",
    "tips": "안전한 2선에서 비콘과 아군을 이어주며 필요한 턴에 APL·명령 지원을 공급하세요."
  },
  "sp_trooper": {
    "roleLabel": "은폐 정찰 · 거점 확보 보병",
    "summary": "위장 망토를 두른 정예 정찰병으로 엄폐 생존력을 앞세워 목표물을 점령하고 시야를 확보합니다.",
    "tips": "은폐 상태로 목표물에 달라붙어 버티면 적 입장에서는 치우기도 까다롭고 무시하기도 어려운 존재가 됩니다."
  },
  "ks_sergeant": {
    "roleLabel": "무술 숙련 증폭 · 정예 지휘관",
    "summary": "생존 시 아군에게 무술 숙련 효과를 1종 추가 부여하고 0AP 전술 명령을 내리는 핵심 리더입니다.",
    "tips": "서전트가 죽으면 추가 숙련 이점이 사라집니다. 초중반엔 반드시 엄폐 뒤에 숨겨 생존시키고, 후반에 플라즈마·파워 웨폰으로 마무리하세요."
  },
  "ks_medic": {
    "roleLabel": "정예 화기반 보호 의무병",
    "summary": "메딕 부활과 2D3 메디킷 회복으로 카스킨의 비싼 특수화기 4인방을 지켜내는 의무병입니다.",
    "tips": "플라즈마·멜타·발리건 거너 뒤 3\" 이내에 은폐 상태로 따라다니며 핵심 딜러의 화력 투사를 보장하세요."
  },
  "ks_demo": {
    "roleLabel": "멜타 지뢰 · 지역 차단 폭파병",
    "summary": "강력한 지뢰와 폭파 능력으로 목표물과 좁은 통로를 원천 봉쇄하는 폭파 전문가입니다.",
    "tips": "적 근접 돌격 요원이 지나가야 할 중앙 거점에 지뢰를 깔아두면 체력 높은 엘리트도 한 번에 빈사 상태로 만들 수 있습니다."
  },
  "ks_recon": {
    "roleLabel": "스캔 표적 지정 · 정찰 지원",
    "summary": "적 은폐 요원을 스캔해 섬멸 대형·표적 무력화 플로이의 조건을 열어주는 핵심 서포터입니다.",
    "tips": "카스킨의 사격 플로이 상당수가 스캔된 적에게 강화 효과를 줍니다. 거너들이 쏘기 전에 리콘으로 먼저 스캔을 찍어주세요."
  },
  "ks_vox": {
    "roleLabel": "APL 지원 · 전술 통신병",
    "summary": "아군 요원에게 +1 APL을 공급해 이동 후 속사나 미션 행동 각을 만들어주는 핵심 지원가입니다.",
    "tips": "멜타·플라즈마 거너에게 +1 APL을 주면 엄폐 밖으로 나와 쏘고 다시 숨거나 거점 행동까지 한 턴에 해낼 수 있습니다."
  },
  "ks_sharpshooter": {
    "roleLabel": "고화력 정밀 저격수 (특수화기)",
    "summary": "강력한 핫샷 마크스맨 라이플로 장거리에서 은폐 사격과 치명 피해를 뽑아내는 저격수입니다.",
    "tips": "무술 숙련 [화력 집중]과 조합하면 결정적 성공이 매우 안정적으로 떠서 적 엘리트도 단숨에 압박할 수 있습니다."
  },
  "ks_gunner_plasma": {
    "roleLabel": "주력 대장갑 화기 (특수화기)",
    "summary": "높은 관통력과 안정적인 사거리로 엘리트·탱커를 녹이는 카스킨 사격진의 에이스입니다.",
    "tips": "화력 집중(중상) 숙련과 엄폐 교전 플로이를 받으며 중거리에서 가장 위협적인 적부터 순서대로 지우세요."
  },
  "ks_gunner_melta": {
    "roleLabel": "근거리 원샷 킬러 (특수화기)",
    "summary": "6\" 안으로 들어온 고체력 적을 단 한 발에 삭제하는 근접 대장갑 특수화기병입니다.",
    "tips": "복스 +1 APL이나 신속 기동(이동+1\") 숙련을 받아 단숨에 사거리 안으로 파고들어 결정타를 날리세요."
  },
  "ks_gunner_volley": {
    "roleLabel": "고연사 핫샷 발리건 (특수화기)",
    "summary": "5공격 고연사 핫샷 화력으로 보병과 경장갑 엘리트를 모두 갈아버리는 중거리 주포입니다.",
    "tips": "섬멸 대형 플로이 적용 시 일반 관통 1까지 붙어 효율이 폭증합니다. 리콘 스캔과 연계해 집중 사격하세요."
  },
  "ks_gunner_grenade": {
    "roleLabel": "크랙/프래그 다목적 유탄수 (특수화기)",
    "summary": "상대 진형에 따라 대장갑(크랙)과 광역(프래그)을 자유롭게 전환하는 유연한 화기병입니다.",
    "tips": "적이 거점에 뭉쳤을 때 프래그로 광역 타격을 넣고, 단일 엘리트에게는 크랙으로 꾸준한 압박을 이어가세요."
  },
  "ks_gunner_flamer": {
    "roleLabel": "근접 광역 화염 소탕 (특수화기)",
    "summary": "엄폐 무시 화염으로 좁은 실내전이나 다수 보병 팩션을 정리하는 근거리 화기병입니다.",
    "tips": "호드 팩션 상대로 중앙 거점 싸움이 치열할 때 특수화기 4슬롯 중 하나로 기용하면 빛을 발합니다."
  },
  "ks_trooper": {
    "roleLabel": "핫샷 속사 · 정예 거점 보병",
    "summary": "제자리 사격 시 핫샷 2회 사격(속사)과 무술 숙련 시너지로 기본 보병 중 최상급 화력을 내는 정예병입니다.",
    "tips": "거점에 미리 자리 잡아 이동 없이 속사 2회 사격을 퍼붓고, 미션 행동과 전선 유지를 담당하세요."
  },
  "leg_champ": {
    "roleLabel": "돌격 지휘 · 근접 괴물 리더",
    "summary": "파워 피스트·데몬 블레이드와 카오스 낙인 시너지로 근접전에서 적을 찍어 누르는 공격형 리더입니다.",
    "tips": "코른·슬라네쉬 낙인을 달아 근접 폭발력을 극대화하고, 적 핵심 엘리트나 리더를 직접 끊어 CP와 흐름을 가져오세요."
  },
  "leg_chosen": {
    "roleLabel": "영혼 포식 치유 · 불사 결투 리더",
    "summary": "데몬 블레이드 치명 화력과 적 처치 시 체력 회복(영혼 포식)으로 장기전에 강한 전천후 리더입니다.",
    "tips": "너글·코른 낙인과 궁합이 뛰어나며, 적 보병을 처치하며 체력을 회복해 전선 한가운데서 좀처럼 쓰러지지 않습니다."
  },
  "leg_anointed": {
    "roleLabel": "악마 해방 · 초고내구 근접 탱커",
    "summary": "악마 해방 시 피해 경감과 강력한 근접 연타로 적 진형을 단신으로 휘젓는 괴수형 전사입니다.",
    "tips": "해방 후에는 미션 행동이 제한되므로, 초반에 빠르게 접근해 적 주력 딜러와 탱커를 1:2로 묶어버리는 데 집중하세요."
  },
  "leg_balefire": {
    "roleLabel": "사이킥 화력 · 치유/지원 사이커",
    "summary": "방호를 무시하는 사이킥 공격과 아군 치유·버프로 팀의 변수 창출을 책임지는 만능 사이커입니다.",
    "tips": "엄폐 뒤에 숨어 고방어 적에게는 사이킥 화력을 꽂고, 앞선에서 피가 깎인 초즌·어노인티드를 치유해 전선을 유지하세요."
  },
  "leg_butcher": {
    "roleLabel": "양손 도끼 · 보병 학살 돌격병",
    "summary": "거대한 체인액스의 높은 피해와 공포 효과로 적의 저체력 보병을 한 방에 썰어버리는 돌격수입니다.",
    "tips": "명중률이 다소 불안정하므로 재굴림 수단이나 코른 낙인과 함께 쓰면 적 보병 팩션을 공포에 떨게 만들 수 있습니다."
  },
  "leg_gunner": {
    "roleLabel": "중거리 대장갑 특수화기",
    "summary": "플라즈마·멜타·플레이머 중 선택해 카오스 낙인 보너스를 얹어 쏘는 핵심 원거리 딜러입니다.",
    "tips": "젠취(치명)나 너글(생존) 낙인을 달고 사선이 트인 엄폐에서 적 엘리트를 정밀 타격하세요."
  },
  "leg_heavy": {
    "roleLabel": "리퍼 체인캐논 · 장거리 화력 제압",
    "summary": "리퍼 체인캐논·헤비 볼터·미사일 런처로 전장 중앙을 화력으로 봉쇄하는 중화기 요원입니다.",
    "tips": "특히 리퍼 체인캐논의 고연사 화력은 젠취 낙인이나 치명 버프와 합쳐지면 어떤 표적이든 벌집으로 만듭니다."
  },
  "leg_icon": {
    "roleLabel": "거점 장악 · 0CP 플로이 깃발병",
    "summary": "아이콘의 힘으로 목표물 점령 싸움에서 우위를 점하고 지정 낙인 플로이 비용을 아껴주는 지원 요원입니다.",
    "tips": "중앙 핵심 목표물 근처에 배치해 점령 싸움을 이기면서 팀 CP 경제까지 챙기는 숨은 MVP 역할을 합니다."
  },
  "leg_shrivetalon": {
    "roleLabel": "은폐 잠입 · 거점 함정 암살자",
    "summary": "쌍단검의 선제 타격과 끔찍한 표식으로 적의 거점 점령과 근접 반격을 방해하는 암살자입니다.",
    "tips": "먼저 중앙 목표물에 표식을 찍어 적 점령을 방해하고, 체력이 깎인 적을 은폐 기습으로 깔끔하게 마무리하세요."
  },
  "leg_warrior": {
    "roleLabel": "다목적 카오스 마린 보병",
    "summary": "원하는 카오스 낙인과 볼터·체인소드 무장을 조합해 빈자리를 채우는 탄탄한 기본 마린입니다.",
    "tips": "특수 요원들이 싸우는 동안 안전하게 외곽 목표물을 지키고 미션 행동을 수행하세요."
  },
  "pm_champ": {
    "roleLabel": "역병 지휘 · 근접/독성 리더",
    "summary": "파워 피스트·플레이그 소드와 역겨운 강인함으로 전선 한가운데를 틀어쥐는 불사 지휘관입니다.",
    "tips": "느린 이동력을 엄폐 전진으로 보완하며 중앙 목표물에 먼저 뿌리내리세요. 독성 토큰을 묻힌 뒤 근접전으로 마무리하면 완벽합니다."
  },
  "pm_bombardier": {
    "roleLabel": "독성 수류탄 · 광역 오염 척탄병",
    "summary": "역병 수류탄으로 뭉친 적에게 광역 피해와 독성 토큰을 한꺼번에 뿌리는 중거리 화력 요원입니다.",
    "tips": "적들이 거점에 모였을 때 수류탄을 던져 다수에게 독성을 묻히면 이후 아군 맹독 무기 시너지가 폭발합니다."
  },
  "pm_fighter": {
    "roleLabel": "대형 역병 무기 · 근접 분쇄자",
    "summary": "거대한 역병 도끼·도리깨로 근접전에 뛰어든 적을 단번에 박살내는 탱커형 근접 딜러입니다.",
    "tips": "역겨운 강인함(피해 경감) 덕분에 맞딜 싸움에서 압도적입니다. 거점을 밟고 적 근접 요원을 정면으로 받아치세요."
  },
  "pm_heavy": {
    "roleLabel": "플레이그 스피워 · 중화기 화염/독성",
    "summary": "강력한 역병 중화기로 엄폐를 무시하고 적 진형에 독성과 대량 피해를 뿌리는 화력 거점입니다.",
    "tips": "중거리 통로나 중앙 목표물이 닿는 위치에 자리 잡아 접근하는 적들에게 피할 수 없는 광역 독성 샤워를 퍼부으세요."
  },
  "pm_icon": {
    "roleLabel": "역병 오라 · 거점 장악 깃발병",
    "summary": "주변 아군의 생존과 독성 전파를 돕고 목표물 점령 우위를 굳히는 핵심 서포터입니다.",
    "tips": "플레이그 마린은 느리지만 한 번 거점을 잡으면 안 밀립니다. 아이콘 베어러를 중앙에 세워 점령전을 굳히세요."
  },
  "pm_caster": {
    "roleLabel": "독성 사이킥 · 광역/치유 사이커",
    "summary": "방호 무시 역병 사이킥으로 적을 녹이고 아군 체력을 회복·보호하는 팀의 핵심 변수입니다.",
    "tips": "사격과 사이킥을 연계해 적에게 독성을 빠르게 쌓고, 포화를 맞은 아군 파이터·챔피언을 치유해 불사신 전선을 완성하세요."
  },
  "pm_warrior": {
    "roleLabel": "불사 거점 수비 · 독성 볼터 보병",
    "summary": "역겨운 강인함과 볼트건 사격으로 목표물을 꿋꿋이 지키는 역병 보병입니다.",
    "tips": "외곽 목표물이나 중앙 측면 엄폐에 박아두면 적 입장에서는 치우기 위해 너무 많은 화력을 낭비하게 됩니다."
  },
  "ex_proctor": {
    "roleLabel": "체포 지휘 · 사격/근접 리더",
    "summary": "컴뱃 샷건과 누비움 쉴드로 아군을 지휘하고 표적을 지정해 집중 사격을 유도하는 아비테스 리더입니다.",
    "tips": "아군 근접·방패병과 함께 전선을 밀어붙이며 핵심 표적에 지휘 보너스를 얹어 빠르게 제압하세요."
  },
  "ex_castigator": {
    "roleLabel": "집행관 · 근접 반격/제압 전사",
    "summary": "전투 곤봉과 처형 능력으로 적의 근접 진입을 응징하고 아군 사기를 지키는 전선 집행관입니다.",
    "tips": "아군 원거리 요원 앞을 지키다가 적이 근접전을 걸어오면 즉각 맞받아쳐 전선을 지탱하세요."
  },
  "ex_chirurgant": {
    "roleLabel": "현장 치료 · 메딕 지원관",
    "summary": "아군 요원의 치명상을 막아주고 체력을 회복해 11인 아비테스 진형의 유지력을 끌어올리는 의무병입니다.",
    "tips": "서브덕터나 마크스맨·거너 뒤에 붙어 핵심 기물이 쓰러지지 않도록 보호하세요."
  },
  "ex_leashmaster": {
    "roleLabel": "군견 지휘 · 협공 조련사",
    "summary": "R-VR 사이버-마스티프와 연계 운용하여 적을 물어뜯고 이동을 봉쇄하는 콤보 요원입니다.",
    "tips": "항상 마스티프와 호흡을 맞춰 먼저 마스티프로 적 핵심 요원을 1\" 장악으로 묶고, 샷건으로 마무리하세요."
  },
  "ex_mastiff": {
    "roleLabel": "초고속 체포 · 적 발묶기 군견",
    "summary": "빠른 기동력과 물어뜯기(Apprehend)로 적 핵심 사격 요원을 꼼짝 못 하게 묶어두는 특수 군견입니다.",
    "tips": "직접 킬을 내기보다 적 스나이퍼·플라즈마 거너에게 달려들어 이동과 사격을 봉쇄하는 역할이 최고입니다."
  },
  "ex_gunner": {
    "roleLabel": "중거리 특수화기 제압 딜러",
    "summary": "그레네이드 런처·헤비 스터버·웨버 중 상대에 맞춰 화력을 보태는 아비테스 화기병입니다.",
    "tips": "방패병들이 전선을 버티는 동안 뒤쪽 엄폐에서 안정적인 중거리 화력으로 적 체력을 깎아내세요."
  },
  "ex_malocator": {
    "roleLabel": "표적 분석 · 미션 행동 서포터",
    "summary": "적 약점 분석과 무료·보너스 미션 행동으로 승점(VP)과 아군 명중 효율을 챙기는 전술 지원가입니다.",
    "tips": "핵심 임무(Crit Op)와 전술 임무(Tac Op) 점수 획득이 필요한 목표물에 최우선 투입하세요."
  },
  "ex_marksman": {
    "roleLabel": "정밀 저격 · 은폐 원거리 딜러",
    "summary": "엑시큐셔너 샷건·저격 화기로 먼 거리에서 적의 엄폐를 뚫고 정밀 사격을 가하는 저격수입니다.",
    "tips": "고지에서 중앙 사선을 확보한 뒤, 죄는 스스로 드러난다 등 아비테스 플로이와 조합해 숨은 적을 저격하세요."
  },
  "ex_revelatum": {
    "roleLabel": "선발 정찰 · 은폐 탐지 요원",
    "summary": "초반 전진 배치와 탐지 능력으로 적의 은폐 매복을 밝혀내는 정찰 전문가입니다.",
    "tips": "1턴부터 빠르게 전방 요충지를 밟아 시야를 열고, 엄폐 뒤에 숨은 적을 색출해 아군 사격 각을 만드세요."
  },
  "ex_subductor": {
    "roleLabel": "전선 방패벽 · 근접 봉쇄 탱커",
    "summary": "어썰트 쉴드와 쇼크 몰의 뛰어난 근접 방어력으로 적 돌격을 완벽히 막아내는 아비테스 핵심 방패병입니다.",
    "tips": "중앙 목표물 길목에 2~3명씩 세워두면 상대 엘리트도 뚫기 매우 까다롭습니다. 근접전으로 묶고 아군이 샷건으로 지원 사격하세요."
  },
  "ex_vigilant": {
    "roleLabel": "근거리 샷건 · 거점 확보 보병",
    "summary": "근거리에서 위력적인 컴뱃 샷건으로 거점을 점령하고 교전 지원에 나서는 기본 집행관입니다.",
    "tips": "서브덕터 뒤에서 6\" 이내로 접근해 샷건을 퍼붓고, 남은 목표물 점령과 미션 행동을 수행하세요."
  },
  "ex_vox": {
    "roleLabel": "APL 지원 · 광역 통신관",
    "summary": "아군에게 +1 APL을 부여하고 명령·플로이 연계를 매끄럽게 돕는 핵심 통신 지원병입니다.",
    "tips": "거너·마크스맨이나 미션 행동을 해야 하는 요원에게 +1 APL을 주며 2선에서 안전하게 운용하세요."
  },
  "npo_trooper": {
    "roleLabel": "표준 사격형 AI (Marksman/Trooper)",
    "summary": "유효 대상이 보이면 사격을 최우선으로 수행하고 엄폐를 찾아 이동하는 기본 NPO 보병입니다.",
    "tips": "PvE 연습 시 사선 차단과 은폐 엄폐의 중요성을 익히기에 가장 좋은 기본 적군입니다."
  },
  "npo_brawler": {
    "roleLabel": "근접 돌격형 AI (Brawler)",
    "summary": "가장 가까운 플레이어 요원을 향해 최단 거리로 돌격해 근접전을 거는 돌격형 NPO입니다.",
    "tips": "1\" 장악 범위와 근접전 막기·타격 교환을 연습하기 좋으며, 사격 요원 앞에 접근하기 전에 끊어야 합니다."
  },
  "npo_marksman": {
    "roleLabel": "원거리 저격형 AI (Marksman)",
    "summary": "고지나 엄폐에 자리 잡고 긴 사거리에서 플레이어를 저격하는 원거리 특화 NPO입니다.",
    "tips": "은폐 이동으로 사선을 피하거나 측면 우회 돌격으로 먼저 제거해야 피해를 줄일 수 있습니다."
  },
  "npo_tough": {
    "roleLabel": "고내구 돌격 전사 AI (Tough)",
    "summary": "높은 체력과 방호로 사격을 버티며 거점으로 밀고 들어오는 엘리트급 근접 NPO입니다.",
    "tips": "관통(Piercing) 무기나 집중 사격으로 미리 체력을 깎아둔 뒤 근접 마무리하는 것이 안전합니다."
  },
  "npo_heavy": {
    "roleLabel": "중화기 화력 거점 AI (Heavy)",
    "summary": "높은 연사력의 중화기로 열린 공간을 제압하는 원거리 보스 보조 NPO입니다.",
    "tips": "정면 개활지 돌파를 피하고 고밀도 엄폐를 끼고 접근해 근접전으로 사격을 봉쇄하세요."
  },
  "npo_boss": {
    "roleLabel": "엘리트 보스 AI (Boss)",
    "summary": "압도적인 체력과 3 APL, 강력한 근·원거리 화력을 모두 갖춘 PvE 최종 표적입니다.",
    "tips": "혼자 맞대결하지 말고 디버프·관통 화기·집중 사격으로 부상 상태를 먼저 만든 뒤 협공으로 마무리하세요."
  }
};

function getOperativeRoleGuide(tpl) {
  if (!tpl) return { roleLabel: '전술 요원', summary: '팀의 전술 임무를 수행하는 요원입니다.', tips: '엄폐와 명령을 활용해 유리한 교전 각을 잡으세요.' };
  if (tpl.key && OPERATIVE_ROLE_GUIDES[tpl.key]) return OPERATIVE_ROLE_GUIDES[tpl.key];
  return {
    roleLabel: tpl.role || '전술 요원',
    summary: `${tpl.name || '요원'}은(는) 팀에서 [${tpl.role || '다목적'}] 역할을 담당합니다.`,
    tips: '보유 무장의 사거리와 특수 규칙을 확인하고, 엄폐와 명령(은폐/교전)을 상황에 맞게 전환해 운용하세요.'
  };
}

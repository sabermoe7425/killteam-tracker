// ============================================================================
// KILL TEAM TACTICAL TRACKER v6.44 - Dedicated Token Visual Library (tokens.js)
// 1) 공용 펀치보드 토큰 17종 (교전·은폐 준비/소진 양면 색상 구분 포함)
// 2) 12개 팩션 공식 토큰 도감 비주얼 (보여주기 전용 · 규칙/버튼 추가 없음)
// ============================================================================

const KT_TOKEN_SVGS = {
  // 교전 앞면 (Engage · 준비 / Ready): 선명한 주황·적색 원형 + 흰색 해골 & 교차 검
  engage: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#7c2d12"/>
    <circle cx="16" cy="16" r="13.7" fill="#ea580c" stroke="#fed7aa" stroke-width="1.2"/>
    <circle cx="16" cy="16" r="11.5" fill="none" stroke="rgba(67,20,7,0.45)" stroke-width="1"/>
    <path d="M9 22.5 L22.5 9 M23 22.5 L9.5 9" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M7.8 20.3 L11.4 23.8 M24.2 20.3 L20.6 23.8" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M16 8.2 C12.4 8.2 10.2 10.6 10.2 13.7 C10.2 15.8 11.4 17.3 12.6 18.1 L12.6 20.6 L19.4 20.6 L19.4 18.1 C20.6 17.3 21.8 15.8 21.8 13.7 C21.8 10.6 19.6 8.2 16 8.2 Z" fill="#ffffff" stroke="#7c2d12" stroke-width="0.7"/>
    <circle cx="13.7" cy="14" r="1.5" fill="#7c2d12"/>
    <circle cx="18.3" cy="14" r="1.5" fill="#7c2d12"/>
    <path d="M15.2 17 L16 15.6 L16.8 17 Z" fill="#7c2d12"/>
    <path d="M14.2 20.6 L14.2 18.8 M16 20.6 L16 18.8 M17.8 20.6 L17.8 18.8" stroke="#7c2d12" stroke-width="1"/>
  </svg>`,
  // 교전 뒷면 (Engage · 소진 / Expended): 다크 차콜 원형 + 주황 테두리 & 주황 해골·교차 검
  engage_expended: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#090d16"/>
    <circle cx="16" cy="16" r="13.7" fill="#1e2430" stroke="#f97316" stroke-width="1.4"/>
    <circle cx="16" cy="16" r="11.4" fill="none" stroke="rgba(249,115,22,0.35)" stroke-width="1"/>
    <path d="M9 22.5 L22.5 9 M23 22.5 L9.5 9" stroke="#fb923c" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M7.8 20.3 L11.4 23.8 M24.2 20.3 L20.6 23.8" stroke="#fb923c" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M16 8.2 C12.4 8.2 10.2 10.6 10.2 13.7 C10.2 15.8 11.4 17.3 12.6 18.1 L12.6 20.6 L19.4 20.6 L19.4 18.1 C20.6 17.3 21.8 15.8 21.8 13.7 C21.8 10.6 19.6 8.2 16 8.2 Z" fill="#fb923c" stroke="#1e2430" stroke-width="0.7"/>
    <circle cx="13.7" cy="14" r="1.5" fill="#1e2430"/>
    <circle cx="18.3" cy="14" r="1.5" fill="#1e2430"/>
    <path d="M15.2 17 L16 15.6 L16.8 17 Z" fill="#1e2430"/>
    <path d="M14.2 20.6 L14.2 18.8 M16 20.6 L16 18.8 M17.8 20.6 L17.8 18.8" stroke="#1e2430" stroke-width="1"/>
  </svg>`,
  // 은폐 앞면 (Conceal · 준비 / Ready): 선명한 스틸블루 원형 + 흰색 스텔스 조준경
  conceal: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#0c2a42"/>
    <circle cx="16" cy="16" r="13.7" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/>
    <circle cx="16" cy="16" r="11.5" fill="none" stroke="rgba(12,42,66,0.45)" stroke-width="1"/>
    <circle cx="16" cy="16" r="7.4" fill="none" stroke="#ffffff" stroke-width="2"/>
    <path d="M16 5.6 L16 11.2 M16 20.8 L16 26.4 M5.6 16 L11.2 16 M20.8 16 L26.4 16" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="16" cy="16" r="2.1" fill="#ffffff"/>
  </svg>`,
  // 은폐 뒷면 (Conceal · 소진 / Expended): 다크 슬레이트 원형 + 시안블루 테두리 & 시안블루 조준경
  conceal_expended: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#090d16"/>
    <circle cx="16" cy="16" r="13.7" fill="#182232" stroke="#38bdf8" stroke-width="1.4"/>
    <circle cx="16" cy="16" r="11.4" fill="none" stroke="rgba(56,189,248,0.35)" stroke-width="1"/>
    <circle cx="16" cy="16" r="7.4" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <path d="M16 5.6 L16 11.2 M16 20.8 L16 26.4 M5.6 16 L11.2 16 M20.8 16 L26.4 16" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="16" cy="16" r="2.1" fill="#38bdf8"/>
  </svg>`,
  // 엄폐 (Cover): 딥블루 원형 펀치보드 토큰 + 흰색 방패 & 조준선
  cover: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#172554"/>
    <circle cx="16" cy="16" r="13.7" fill="#2b5c8f" stroke="#7dd3fc" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="11.4" fill="none" stroke="rgba(23,37,84,0.55)" stroke-width="1"/>
    <circle cx="16" cy="16" r="8.2" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1.4" stroke-dasharray="6 3"/>
    <path d="M16 8.2 L21.8 10.4 L21.8 16.2 C21.8 20.1 19.2 22.8 16 24.2 C12.8 22.8 10.2 20.1 10.2 16.2 L10.2 10.4 Z" fill="#ffffff" stroke="#172554" stroke-width="0.8"/>
    <path d="M16 10.5 L16 22" stroke="#2b5c8f" stroke-width="1.2"/>
  </svg>`,
  // 고지 (Vantage): 골든 앰버 팔각형 펀치보드 토큰 + 흰색 이중 상승 쉐브론
  vantage: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#78350f"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#d99b1e" stroke="#fef08a" stroke-width="1.1"/>
    <path d="M9.2 16.2 L16 9.5 L22.8 16.2" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M9.2 22.4 L16 15.7 L22.8 22.4" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  // 엄호 (Guard): 에메랄드 그린 원형 펀치보드 토큰 + 흰색 방패 & 경계 눈
  guard: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#064e3b"/>
    <circle cx="16" cy="16" r="13.7" fill="#158052" stroke="#6ee7b7" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="11.6" fill="none" stroke="rgba(6,78,59,0.55)" stroke-width="1"/>
    <path d="M16 7.4 L23 10.1 L23 16.4 C23 20.8 19.9 23.8 16 25.3 C12.1 23.8 9 20.8 9 16.4 L9 10.1 Z" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M11 16 C12.4 13.4 14.1 12.4 16 12.4 C17.9 12.4 19.6 13.4 21 16 C19.6 18.6 17.9 19.6 16 19.6 C14.1 19.6 12.4 18.6 11 16 Z" fill="#ffffff"/>
    <circle cx="16" cy="16" r="2" fill="#064e3b"/>
  </svg>`,
  // 혼미 (Stun / -1AP): 오렌지-레드 팔각형 펀치보드 토큰 + 번개 & -1AP
  stun: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#7c2d12"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#d4551d" stroke="#fdba74" stroke-width="1.1"/>
    <polygon points="17.5,4.6 11.4,16.4 15.8,16.4 14.1,27.4 20.9,14.8 16.4,14.8" fill="rgba(254,240,138,0.42)"/>
    <text x="16" y="19.6" text-anchor="middle" fill="#ffffff" font-size="9.6" font-weight="900" font-family="system-ui,sans-serif" letter-spacing="-0.4">-1AP</text>
  </svg>`,
  // 부상 (Injured): 크림슨 레드 원형 펀치보드 토큰 + 흰색 해골 & X 마크
  injured: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#450a0a"/>
    <circle cx="16" cy="16" r="13.7" fill="#b91c1c" stroke="#fca5a5" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="11.6" fill="none" stroke="rgba(69,10,10,0.6)" stroke-width="1"/>
    <path d="M16 9.4 C11.9 9.4 9.6 12.1 9.6 15.4 C9.6 17.6 10.9 19.3 12.2 20.1 L12.2 23.2 L19.8 23.2 L19.8 20.1 C21.1 19.3 22.4 17.6 22.4 15.4 C22.4 12.1 20.1 9.4 16 9.4 Z" fill="#ffffff"/>
    <path d="M13.5 7.6 L18.5 12.6 M18.5 7.6 L13.5 12.6" stroke="#b91c1c" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="13.4" cy="16.4" r="1.7" fill="#7f1d1d"/>
    <circle cx="18.6" cy="16.4" r="1.7" fill="#7f1d1d"/>
    <path d="M14.2 23.2 L14.2 20.8 M16 23.2 L16 20.8 M17.8 23.2 L17.8 20.8" stroke="#7f1d1d" stroke-width="1.2"/>
  </svg>`,
  // 운반 (Carrying): 브라운 팔각형 펀치보드 토큰 + 흰색 보급 상자
  carry: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#451a03"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#a85d24" stroke="#fde68a" stroke-width="1.1"/>
    <polygon points="16,7.6 24,11.8 16,16 8,11.8" fill="#ffffff"/>
    <polygon points="8,13 15.3,16.8 15.3,24.4 8,20.6" fill="#fef3c7"/>
    <polygon points="24,13 16.7,16.8 16.7,24.4 24,20.6" fill="#fde68a"/>
    <path d="M12.2 9.6 L20.2 13.8" stroke="#a85d24" stroke-width="1.3"/>
  </svg>`,
  // 대응 완료 (Counteracted): 슬레이트 팔각형 펀치보드 토큰 + 흰색 번개
  counteract: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#0f172a"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#475569" stroke="#cbd5e1" stroke-width="1.1"/>
    <polygon points="18,6.5 10.6,17.2 15.7,17.2 13.9,25.6 21.6,14.7 16.5,14.7" fill="#ffffff"/>
  </svg>`,
  // 목표물 (Objective): 원형 4분할(청/백) 목표물 마커
  objective: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#172554"/>
    <circle cx="16" cy="16" r="13.7" fill="#25638f" stroke="#93c5fd" stroke-width="1.1"/>
    <path d="M16 4.4 A11.6 11.6 0 0 1 27.6 16 L16 16 Z" fill="#ffffff"/>
    <path d="M16 27.6 A11.6 11.6 0 0 1 4.4 16 L16 16 Z" fill="#ffffff"/>
    <circle cx="16" cy="16" r="11.6" fill="none" stroke="#1e3a8a" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="2.6" fill="#172554" stroke="#ffffff" stroke-width="1"/>
  </svg>`,
  // 연막 (Smoke): 원형 슬레이트 연막 구름 토큰
  smoke: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#1e293b"/>
    <circle cx="16" cy="16" r="13.7" fill="#475569" stroke="#cbd5e1" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="11.4" fill="none" stroke="rgba(15,23,42,0.55)" stroke-width="1"/>
    <path d="M10.5 20.6 C8.4 20.6 7 19.2 7 17.3 C7 15.6 8.2 14.3 9.9 14.1 C10.4 11.4 12.7 9.6 15.6 9.6 C18.1 9.6 20.2 11 21 13.1 C23.3 13.3 25 15 25 17.2 C25 19.2 23.4 20.6 21.2 20.6 Z" fill="#f1f5f9" stroke="#1e293b" stroke-width="0.9"/>
    <path d="M11 22.8 L21 22.8" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 2.5"/>
  </svg>`,
  // 지뢰 (Mine): 팔각형 오렌지-레드 지뢰 폭발 토큰
  mine: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#7c2d12"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#c2410c" stroke="#fdba74" stroke-width="1.1"/>
    <polygon points="16,6.4 18.4,11.6 24.2,9.8 20.8,14.8 25.8,17.8 20,18.8 21.2,24.6 16,20.8 10.8,24.6 12,18.8 6.2,17.8 11.2,14.8 7.8,9.8 13.6,11.6" fill="#ffffff"/>
    <circle cx="16" cy="16" r="2.7" fill="#c2410c"/>
  </svg>`,
  // 특수 마커 (Marker): 원형 슬레이트 마커 토큰
  marker: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#0f172a"/>
    <circle cx="16" cy="16" r="13.7" fill="#334155" stroke="#94a3b8" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="11.4" fill="none" stroke="rgba(15,23,42,0.55)" stroke-width="1"/>
    <rect x="14.5" y="7.5" width="3" height="11.5" rx="1.2" fill="#ffffff"/>
    <circle cx="16" cy="22.8" r="1.9" fill="#ffffff"/>
  </svg>`,
  // 탄약 보급 (Ammo): 팔각형 에메랄드 탄약 보관함 토큰
  ammo: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#064e3b"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#15803d" stroke="#86efac" stroke-width="1.1"/>
    <path d="M10.5 23 L10.5 13 C10.5 10.6 11.7 9 11.7 9 C11.7 9 12.9 10.6 12.9 13 L12.9 23 Z M14.8 23 L14.8 13 C14.8 10.6 16 9 16 9 C16 9 17.2 10.6 17.2 13 L17.2 23 Z M19.1 23 L19.1 13 C19.1 10.6 20.3 9 20.3 9 C20.3 9 21.5 10.6 21.5 13 L21.5 23 Z" fill="#ffffff"/>
    <path d="M9.5 19.6 L22.5 19.6" stroke="#15803d" stroke-width="1.2"/>
  </svg>`,
  // 탐지 / 스캔 (Detected): 원형 시안 레이더/스캔 토큰
  detected: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#083344"/>
    <circle cx="16" cy="16" r="13.7" fill="#0e7490" stroke="#67e8f9" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="9.4" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="1.4"/>
    <circle cx="16" cy="16" r="5.2" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1.4"/>
    <path d="M16 16 L23.2 10.2" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    <circle cx="16" cy="16" r="2" fill="#ffffff"/>
  </svg>`,
  // 강하 마커 (Drop): 원형 스카이블루 강하 마커 토큰
  drop: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#0c4a6e"/>
    <circle cx="16" cy="16" r="13.7" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.1"/>
    <path d="M9.2 12.2 L16 19.2 L22.8 12.2" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16 7.5 L16 18.6" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M9.5 23.2 L22.5 23.2" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
  // 독가스 (Gas): 팔각형 퍼플 독가스 토큰
  gas: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#3b0764"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#6b21a8" stroke="#d8b4fe" stroke-width="1.1"/>
    <circle cx="16" cy="11.4" r="3.4" fill="none" stroke="#ffffff" stroke-width="2"/>
    <circle cx="11.5" cy="19.2" r="3.4" fill="none" stroke="#ffffff" stroke-width="2"/>
    <circle cx="20.5" cy="19.2" r="3.4" fill="none" stroke="#ffffff" stroke-width="2"/>
    <circle cx="16" cy="16.2" r="1.8" fill="#ffffff"/>
  </svg>`
};

// ============================================================================
// 12개 팩션 공식 토큰 도감 SVG (보여주기 전용 · 실물 토큰 및 PDF 마커 가이드 기준)
// ============================================================================
const KT_FACTION_TOKENS = {
  // 1. 네메시스 클로우 (Nemesis Claw): 예지력(Prescience) / 그리즐리 트로피(Grisly Trophy)
  nc_prescience: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#1e1b4b"/>
    <circle cx="16" cy="16" r="13.7" fill="#4338ca" stroke="#a5b4fc" stroke-width="1.1"/>
    <path d="M7.5 16 C10.4 11.4 13.1 9.8 16 9.8 C18.9 9.8 21.6 11.4 24.5 16 C21.6 20.6 18.9 22.2 16 22.2 C13.1 22.2 10.4 20.6 7.5 16 Z" fill="none" stroke="#ffffff" stroke-width="1.9"/>
    <polygon points="17.2,10.8 13.4,16.5 16.2,16.5 14.8,21.4 18.8,15.5 16,15.5" fill="#fde047"/>
  </svg>`,
  nc_trophy: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#450a0a"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#991b1b" stroke="#fca5a5" stroke-width="1.1"/>
    <path d="M16 8 C12.5 8 10.4 10.4 10.4 13.4 C10.4 15.4 11.5 16.9 12.7 17.7 L12.7 20.4 L19.3 20.4 L19.3 17.7 C20.5 16.9 21.6 15.4 21.6 13.4 C21.6 10.4 19.5 8 16 8 Z" fill="#ffffff"/>
    <circle cx="13.8" cy="13.8" r="1.4" fill="#7f1d1d"/>
    <circle cx="18.2" cy="13.8" r="1.4" fill="#7f1d1d"/>
    <path d="M10.5 23.6 L21.5 23.6" stroke="#fca5a5" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  // 2. 데스 코어 오브 크리그 (Death Korps): 근위병 명령 (Guardsman Order)
  dk_order: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#1c271e"/>
    <circle cx="16" cy="16" r="13.7" fill="#3f5a45" stroke="#bbf7d0" stroke-width="1.1"/>
    <path d="M8.5 14 L16 9 L23.5 14 L21 15.5 L16 12.3 L11 15.5 Z" fill="#ffffff"/>
    <path d="M10 19.5 L16 15.5 L22 19.5 L19.8 21 L16 18.4 L12.2 21 Z" fill="#fde047"/>
  </svg>`,
  // 3. 템푸스테스 아퀼론 (Tempestus Aquilons): 강하 구역 / 점프 팩 투입 (Drop Marker)
  aq_drop: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#083344"/>
    <circle cx="16" cy="16" r="13.7" fill="#0369a1" stroke="#7dd3fc" stroke-width="1.1"/>
    <path d="M7.5 13 L16 8.5 L24.5 13 L21.5 15 L16 12 L10.5 15 Z" fill="#ffffff"/>
    <path d="M16 13.5 L16 23.5 M11.5 19.5 L16 24 L20.5 19.5" fill="none" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  // 4. 엔젤스 오브 데스 (Angels of Death): 챕터 전술 (Chapter Tactic)
  aod_tactic: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#451a03"/>
    <circle cx="16" cy="16" r="13.7" fill="#b45309" stroke="#fde68a" stroke-width="1.1"/>
    <path d="M16 7.5 L22.5 10.2 L22.5 16.5 C22.5 20.6 19.7 23.4 16 24.8 C12.3 23.4 9.5 20.6 9.5 16.5 L9.5 10.2 Z" fill="none" stroke="#ffffff" stroke-width="1.9"/>
    <path d="M16 9.5 L16 22.5 M12.2 13.5 L19.8 13.5" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  // 5. 데스워치 (Deathwatch): 특수 탄약 (Special Issue Ammunition · SIA)
  dw_sia: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#0f172a"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#1e293b" stroke="#38bdf8" stroke-width="1.2"/>
    <path d="M13.5 23.5 L13.5 13.2 C13.5 10.2 16 7.8 16 7.8 C16 7.8 18.5 10.2 18.5 13.2 L18.5 23.5 Z" fill="#ffffff"/>
    <path d="M11.5 18.5 L20.5 18.5" stroke="#38bdf8" stroke-width="1.8"/>
    <circle cx="16" cy="14" r="1.6" fill="#0284c7"/>
  </svg>`,
  // 6. 머더윙 (Murderwing): 저주의 길 (Path of Damnation)
  mw_damnation: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#2e1065"/>
    <circle cx="16" cy="16" r="13.7" fill="#6b21a8" stroke="#e9d5ff" stroke-width="1.1"/>
    <path d="M7 12.5 L13.5 15.5 L16 9 L18.5 15.5 L25 12.5 L21 19 L16 23.5 L11 19 Z" fill="#ffffff"/>
    <circle cx="16" cy="16.5" r="2.2" fill="#6b21a8"/>
  </svg>`,
  // 7. 셀레스티안 인시디언트 (Celestian Insidiants): 고무됨 / 순교 (Inspiring / Martyrdom)
  ci_inspiring: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#4c0519"/>
    <circle cx="16" cy="16" r="13.7" fill="#be123c" stroke="#fecdd3" stroke-width="1.1"/>
    <path d="M16 7.2 C18.2 10.6 19.6 12.8 19.6 15.2 C19.6 17.5 18 19.2 16 19.2 C14 19.2 12.4 17.5 12.4 15.2 C12.4 12.8 13.8 10.6 16 7.2 Z" fill="#fef08a"/>
    <path d="M10.5 21.5 L21.5 21.5 M16 18.5 L16 24.5" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
  </svg>`,
  // 8. 스펙터 스쿼드 (Spectre Squad): 정예 야전술 / 위장 망토 (Elite Fieldcraft)
  sp_fieldcraft: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#022c22"/>
    <circle cx="16" cy="16" r="13.7" fill="#047857" stroke="#6ee7b7" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="7.5" fill="none" stroke="#ffffff" stroke-width="1.8"/>
    <path d="M16 6.5 L16 11 M16 21 L16 25.5 M6.5 16 L11 16 M21 16 L25.5 16" stroke="#6ee7b7" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="16" cy="16" r="2.3" fill="#ffffff"/>
  </svg>`,
  // 9. 카스킨 (Kasrkin): 무술 숙련 / 엘리트 포인트 (Martial Mastery / Elite)
  ks_skill: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#14532d"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#15803d" stroke="#bbf7d0" stroke-width="1.1"/>
    <polygon points="16,7.4 18.4,13 24.4,13.5 19.8,17.4 21.2,23.4 16,20.2 10.8,23.4 12.2,17.4 7.6,13.5 13.6,13" fill="#ffffff"/>
  </svg>`,
  // 10. 리저너리 (Legionaries): 카오스의 낙인 (Mark of Chaos) / 수호 룬 갑옷 (Warded Armour)
  leg_mark: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#450a0a"/>
    <circle cx="16" cy="16" r="13.7" fill="#b91c1c" stroke="#fde047" stroke-width="1.1"/>
    <path d="M16 6.5 L16 25.5 M6.5 16 L25.5 16 M9.3 9.3 L22.7 22.7 M22.7 9.3 L9.3 22.7" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="16" cy="16" r="3.4" fill="#b91c1c" stroke="#fde047" stroke-width="1.6"/>
  </svg>`,
  leg_ward: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#083344"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#0e7490" stroke="#67e8f9" stroke-width="1.1"/>
    <path d="M16 7.8 L22 10.4 L22 16.5 C22 20.4 19.4 23 16 24.4 C12.6 23 10 20.4 10 16.5 L10 10.4 Z" fill="#ffffff"/>
    <text x="16" y="18.2" text-anchor="middle" fill="#0e7490" font-size="8.2" font-weight="900" font-family="system-ui,sans-serif">2+</text>
  </svg>`,
  // 11. 플레이그 마린 (Plague Marines): 독성 토큰 (Poison · 너글 삼중 원)
  pm_poison: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#1a2e05"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#4d7c0f" stroke="#bef264" stroke-width="1.1"/>
    <circle cx="16" cy="11.2" r="3.5" fill="none" stroke="#ffffff" stroke-width="2.1"/>
    <circle cx="11.3" cy="19.3" r="3.5" fill="none" stroke="#ffffff" stroke-width="2.1"/>
    <circle cx="20.7" cy="19.3" r="3.5" fill="none" stroke="#ffffff" stroke-width="2.1"/>
  </svg>`,
  // 12. 이그잭션 스쿼드 (Exaction Squad): 정의의 표식 (Mark of Justice) / 눈시오-아퀼라 (Nuncio-Aquila)
  ex_mark: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#172554"/>
    <circle cx="16" cy="16" r="13.7" fill="#1d4ed8" stroke="#fde047" stroke-width="1.1"/>
    <path d="M16 8 L16 23 M10 12.5 L22 12.5 M10 12.5 L8 17.5 L12 17.5 Z M22 12.5 L20 17.5 L24 17.5 Z" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  ex_nuncio: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#0c4a6e"/>
    <circle cx="16" cy="16" r="13.7" fill="#0284c7" stroke="#bae6fd" stroke-width="1.1"/>
    <path d="M7.5 13.5 L14 15.5 L16 11 L18 15.5 L24.5 13.5 L20.5 18.5 L16 17 L11.5 18.5 Z" fill="#ffffff"/>
    <circle cx="16" cy="22" r="2" fill="#fde047"/>
  </svg>`,
  // 공용/특수 상태 보조 토큰 (오라 / 의심 / 레드 테러 사냥·잠복·재생)
  aura: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#3b0764"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#7e22ce" stroke="#e9d5ff" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="8.2" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="4 2.5"/>
    <circle cx="16" cy="16" r="3.5" fill="#ffffff"/>
  </svg>`,
  suspicion: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#7c2d12"/>
    <circle cx="16" cy="16" r="13.7" fill="#d97706" stroke="#fef08a" stroke-width="1.1"/>
    <text x="16" y="21.5" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="900" font-family="system-ui,sans-serif">?</text>
  </svg>`,
  rt_hunt: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#7c2d12"/>
    <circle cx="16" cy="16" r="13.7" fill="#dc2626" stroke="#fdba74" stroke-width="1.1"/>
    <path d="M10 10 L14 16 L10 22 M22 10 L18 16 L22 22 M16 8 L16 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  rt_lurk: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#2e1065"/>
    <circle cx="16" cy="16" r="13.7" fill="#6d28d9" stroke="#ddd6fe" stroke-width="1.1"/>
    <path d="M8 20 C8 13.5 11.5 10 16 10 C20.5 10 24 13.5 24 20 Z" fill="#ffffff"/>
    <path d="M6.5 21.5 L25.5 21.5" stroke="#ddd6fe" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  rt_regen: `<svg viewBox="0 0 32 32" width="__SZ__" height="__SZ__" aria-hidden="true">
    <polygon points="10.2,1.2 21.8,1.2 30.8,10.2 30.8,21.8 21.8,30.8 10.2,30.8 1.2,21.8 1.2,10.2" fill="#064e3b"/>
    <polygon points="10.7,2.5 21.3,2.5 29.5,10.7 29.5,21.3 21.3,29.5 10.7,29.5 2.5,21.3 2.5,10.7" fill="#059669" stroke="#a7f3d0" stroke-width="1.1"/>
    <path d="M14 9 H18 V14 H23 V18 H18 V23 H14 V18 H9 V14 H14 Z" fill="#ffffff"/>
  </svg>`
};

// 12개 팩션별 공식 토큰 도감 메타데이터 (킬팀 가이드 개요 탭 표시용)
const FACTION_TOKEN_GUIDES = {
  nemesis_claw: [
    { key: 'nc_prescience', name: '예지력 토큰', desc: '정예 예측 포인트 추적' },
    { key: 'nc_trophy', name: '그리즐리 트로피', desc: '2" 이내 적 근접 ATK -1' }
  ],
  death_korps: [
    { key: 'dk_order', name: '근위병 명령 토큰', desc: '조준·돌격·엄폐·고정 명령 하달' },
    { key: 'gas', name: '독가스 포격 마커', desc: '3" 구역 내 적 APL -1' }
  ],
  tempestus_aquilons: [
    { key: 'aq_drop', name: '강하 구역 토큰', desc: '공중 대기 요원 전장 투입 위치' }
  ],
  angels_of_death: [
    { key: 'aod_tactic', name: '챕터 전술 토큰', desc: '주/보조 챕터 전술 2종 활성화' }
  ],
  deathwatch: [
    { key: 'dw_sia', name: '특수 탄약 (SIA) 토큰', desc: '전환점별 특수 탄약 탄종 선택' }
  ],
  murderwing: [
    { key: 'mw_damnation', name: '저주의 길 토큰', desc: '저주 포인트 축적 및 승천 판정' }
  ],
  celestian_insidiants: [
    { key: 'ci_inspiring', name: '고무됨 · 순교 토큰', desc: '고무 상태(중상) 및 순교 효과' }
  ],
  spectre_squad: [
    { key: 'sp_fieldcraft', name: '정예 야전술 토큰', desc: '적 운용 인터럽트 포인트' }
  ],
  kasrkin: [
    { key: 'ks_skill', name: '무술 숙련 토큰', desc: '전환점별 숙련 4종 선택' }
  ],
  legionaries: [
    { key: 'leg_mark', name: '카오스의 낙인 토큰', desc: '요원별 5대 카오스 낙인 표시' },
    { key: 'leg_ward', name: '수호 룬 갑옷 토큰', desc: '이번 TP 방호 SV 2+ 강화' }
  ],
  plague_marines: [
    { key: 'pm_poison', name: '독성 토큰', desc: '피격 적 독성 부여 · 운용 시 1 DMG' }
  ],
  exaction_squad: [
    { key: 'ex_mark', name: '정의의 표식 토큰', desc: '지정 표적 사격/근접 맹공 부여' },
    { key: 'ex_nuncio', name: '눈시오-아퀼라 토큰', desc: '범위 스캔 및 엄폐 무력화' }
  ]
};

function ktResolveBoardMarkerKind(m) {
  if (!m) return 'marker';
  const k = (m.kind || m.icon || '').toString().toLowerCase();
  const lbl = (m.label || '').toString();
  if (m.isGasMarker || k === 'gas' || lbl.includes('독가스') || lbl.includes('가스')) return 'gas';
  if (k === 'mine' || lbl.includes('지뢰') || lbl.includes('폭약')) return 'mine';
  if (k === 'drop' || lbl.includes('강하')) return 'drop';
  if (k === 'ammo' || lbl.includes('탄약')) return 'ammo';
  if (k === 'smoke' || lbl.includes('연막')) return 'smoke';
  if (k === 'detected' || lbl.includes('스캔') || lbl.includes('탐지')) return 'detected';
  return 'marker';
}

function ktTokenSvg(kind, size = 18) {
  const raw = KT_TOKEN_SVGS[kind] || KT_TOKEN_SVGS.cover;
  return `<span class="kt-tok-ico">${raw.replace(/__SZ__/g, String(size))}</span>`;
}

function ktFactionTokenSvg(key, size = 17) {
  const raw = KT_FACTION_TOKENS[key] || KT_TOKEN_SVGS.marker;
  return `<span class="kt-tok-ico">${raw.replace(/__SZ__/g, String(size))}</span>`;
}

// 교전 · 은폐 양면 색상 구분 지원 (ready === true: 밝은 컬러 앞면 / ready === false: 어두운 차콜 뒷면)
function ktOrderTokenHtml(order, mode = 'full', size = 18, ready = true) {
  const isEng = order === 'engage';
  const isReady = ready !== false;
  const kind = isEng
    ? (isReady ? 'engage' : 'engage_expended')
    : (isReady ? 'conceal' : 'conceal_expended');
  const lbl = isEng ? '교전' : '은폐';
  const stateTitle = isReady ? `${lbl} (준비 · 앞면)` : `${lbl} (소진 · 뒷면)`;
  if (mode === 'icon') {
    return `<span class="kt-order-ico-wrap ${isReady ? '' : 'is-expended'}" title="${stateTitle}">${ktTokenSvg(kind, size)}</span>`;
  }
  return `<span class="kt-order-pill ${isEng ? 'kt-order-engage' : 'kt-order-conceal'} ${isReady ? '' : 'is-expended'}" title="${stateTitle}">${ktTokenSvg(kind, size)}<span>${lbl}</span></span>`;
}

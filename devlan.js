/* ============================================================================
   KILL TEAM 3RD (KT24) v6.12 - 테러 온 데블란 PvE 전용 모듈 (devlan.js)
   미션 01~09 허브 / SVG 전술 맵 / 초기 배치 주사위 / 1~13 덱 / 레드 테러 전용 팝업
   * 선행 로드 필수: data.js, app.js *
   ============================================================================ */

// 테러 온 데블란 NPO 활성화 대상 강조 헬퍼
function matchesDevlanTarget(op, targetType) {
  if (!op || !targetType) return false;
  if (targetType === 'red_terror') return !!op.isRedTerror;
  if (targetType === 'termagant') return !!op.isTermagant;
  if (targetType === 'term_or_ripper') return !!(op.isTermagant || op.isRipper);
  return false;
}

function getDevlanTargetLabel(targetType) {
  if (targetType === 'red_terror') return '🦂 레드 테러';
  if (targetType === 'termagant') return '🐛 터마건트';
  if (targetType === 'term_or_ripper') return '🐛 터마건트/리퍼 스웜';
  return '🤖 NPO';
}

function isDevlanNpoHighlighted(op, teamKey) {
  if (state.appMode !== 'devlan' || state.turnOwner !== 'enemy' || teamKey !== 'enemy') return false;
  const tType = state.devlan && state.devlan.activeTargetType;
  if (!tType || !op || op.currentWounds <= 0 || !op.ready) return false;
  return matchesDevlanTarget(op, tType);
}

function isDevlanNpoStandby(op, teamKey) {
  if (state.appMode !== 'devlan' || state.turnOwner !== 'enemy' || teamKey !== 'enemy') return false;
  const tType = state.devlan && state.devlan.activeTargetType;
  if (!tType || !op || op.currentWounds <= 0 || !op.ready) return false;
  return !matchesDevlanTarget(op, tType);
}

function clearDevlanActiveTarget() {
  if (!state.devlan) return;
  state.devlan.activeTargetType = null;
  state.devlan.activeCardBuff = '';
}

function focusHighlightedNpo() {
  const dualActive = isUnfolded() && state.foldDualView !== false;
  if (!dualActive && state.activeTeam !== 'enemy') {
    state.activeTeam = 'enemy';
    saveState();
    renderTracker();
  }
  const targets = state.teams.enemy.operatives.filter(o => isDevlanNpoHighlighted(o, 'enemy'));
  if (targets.length === 1) {
    openOpControlModal(targets[0].id, 'enemy');
    return;
  }
  const cardEl = document.querySelector('[data-npo-highlight="1"]');
  if (cardEl) {
    cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast(`🎯 강조 표시된 ${getDevlanTargetLabel(state.devlan.activeTargetType)} 중 이동할 유닛을 터치하세요!`);
  } else {
    toast('현재 대기 중인 강조 대상 NPO가 없습니다.');
  }
}

// ============================================================================
// 6-B. 테러 온 데블란 (Joint Ops PvE) 허브, 전술 맵 & 초기 배치
// ============================================================================
let devlanSetup = null;
let showDeckMap = false;
function getDevlanMission(id = state.devlan.missionId) {
  return DEVLAN_MISSIONS.find(m => m.id === id) || DEVLAN_MISSIONS[0];
}


// 미션 01~09 전술 미니맵 SVG 생성기 (공식 Volkus 기호 ↔ 대체 배치 모드 지원 · v6.12)
function setDevlanTerrainMode(useAlt) {
  if (!state.devlan) state.devlan = defaultState().devlan;
  state.devlan.altTerrainMode = !!useAlt;
  saveState();
  if (currentActiveView === 'devlan') renderDevlanHub();
  if (devlanSetup && !document.getElementById('modal-devlan-setup').classList.contains('hidden')) renderDevlanSetupModal();
  if (!document.getElementById('modal-devlan-deck').classList.contains('hidden')) renderDevlanDeckModal();
}

function openDevlanTerrainTip(missionId, pieceId, ev) {
  if (ev) ev.stopPropagation();
  const layout = (typeof DEVLAN_ALT_LAYOUTS !== 'undefined' && DEVLAN_ALT_LAYOUTS[missionId]) || null;
  const piece = layout && layout.pieces ? layout.pieces.find(p => p.id === pieceId) : null;
  if (!piece) return;
  const roleInfo = (typeof DEVLAN_ALT_ROLES !== 'undefined' && DEVLAN_ALT_ROLES[piece.role]) || DEVLAN_ALT_ROLES.scatter;
  document.getElementById('ri-cat').textContent = `대체 배치 가이드 // 공식 기호 [${piece.official}]`;
  document.getElementById('ri-title').textContent = `🏗️ ${roleInfo.code} (${piece.official})`;
  document.getElementById('ri-body').innerHTML = `
    <div class="space-y-2" style="font-size:12.5px;line-height:1.5;color:#e2e8f0;">
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:${roleInfo.color};">📐 권장 크기 &amp; 룰 역할</div>
        <div>• <b>권장 규격:</b> ${esc(roleInfo.sizeGuide)}</div>
        <div>• <b>게임 룰 역할:</b> ${esc(roleInfo.ruleRole)}</div>
      </div>
      <div class="op-section-box space-y-1">
        <div style="font-weight:900;color:var(--orange);">🧱 보유 지형 대체 방법</div>
        <div>${esc(roleInfo.substitute)}</div>
      </div>
      <div class="op-section-box space-y-1" style="border-color:rgba(16,185,129,0.5);">
        <div style="font-weight:900;color:var(--emerald);">🎯 이 미션(M${String(missionId).padStart(2,'0')}) 배치 포인트</div>
        <div>${esc(piece.note)}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:4px;">💡 ${esc(roleInfo.tip)}</div>
      </div>
    </div>`;
  document.getElementById('modal-rule-info').classList.remove('hidden');
}

function renderAltTerrainPieceSvg(missionId, p) {
  const role = (typeof DEVLAN_ALT_ROLES !== 'undefined' && DEVLAN_ALT_ROLES[p.role]) || { short:'지형', fill:'#2c3a35', stroke:'#94a3b8', color:'#cbd5e1' };
  const x = p.x, y = p.y, w = p.w, h = p.h;
  const clickAttr = `onclick="openDevlanTerrainTip(${missionId},'${p.id}',event)" style="cursor:pointer;"`;

  if (p.shape === 'vantage') {
    // 고지대 2층 건물 탑뷰 (외벽 + 2층 옥상 발판 + 사다리 표시)
    const pad = 6;
    return `
      <g ${clickAttr}>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${role.fill}" stroke="${role.stroke}" stroke-width="1.8"/>
        <rect x="${x+pad}" y="${y+pad}" width="${Math.max(10, w-pad*2)}" height="${Math.max(10, h-pad*2)}" rx="2" fill="#06b6d4" fill-opacity="0.18" stroke="#67e8f9" stroke-width="1" stroke-dasharray="3 2"/>
        <line x1="${x+w/2-6}" y1="${y+h-3}" x2="${x+w/2+6}" y2="${y+h-3}" stroke="#fde68a" stroke-width="2"/>
        <text x="${x+w/2}" y="${y+h/2-1}" fill="#a5f3fc" font-size="8.5" font-weight="900" text-anchor="middle">⬆️ 고지대</text>
        <text x="${x+w/2}" y="${y+h/2+9}" fill="#e2e8f0" font-size="7.5" font-weight="700" text-anchor="middle">2층(${p.official})</text>
      </g>`;
  } else if (p.shape && p.shape.startsWith('l_')) {
    // L자 중엄폐 벽 탑뷰 (방향별 두꺼운 L자 폴리곤)
    const t = Math.max(9, Math.min(13, Math.round(Math.min(w, h) * 0.34)));
    let pts = '';
    if (p.shape === 'l_tl') {
      pts = `${x},${y} ${x+w},${y} ${x+w},${y+t} ${x+t},${y+t} ${x+t},${y+h} ${x},${y+h}`;
    } else if (p.shape === 'l_tr') {
      pts = `${x},${y} ${x+w},${y} ${x+w},${y+h} ${x+w-t},${y+h} ${x+w-t},${y+t} ${x},${y+t}`;
    } else if (p.shape === 'l_bl') {
      pts = `${x},${y} ${x+t},${y} ${x+t},${y+h-t} ${x+w},${y+h-t} ${x+w},${y+h} ${x},${y+h}`;
    } else {
      pts = `${x+w-t},${y} ${x+w},${y} ${x+w},${y+h} ${x},${y+h} ${x},${y+h-t} ${x+w-t},${y+h-t}`;
    }
    const lx = x + w / 2, ly = y + h / 2 + 2;
    return `
      <g ${clickAttr}>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#f59e0b" fill-opacity="0.06" stroke="#f59e0b" stroke-opacity="0.28" stroke-width="0.8" stroke-dasharray="2 2"/>
        <polygon points="${pts}" fill="${role.fill}" stroke="${role.stroke}" stroke-width="1.7" stroke-linejoin="round"/>
        <text x="${lx}" y="${ly}" fill="#fde68a" font-size="7.5" font-weight="900" text-anchor="middle">L자벽(${p.official})</text>
      </g>`;
  } else {
    // 경엄폐 바리케이드/낮은 장애물 탑뷰
    return `
      <g ${clickAttr}>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${role.fill}" stroke="${role.stroke}" stroke-width="1.4" stroke-dasharray="4 2"/>
        <text x="${x+w/2}" y="${y+h/2+3}" fill="#6ee7b7" font-size="7" font-weight="900" text-anchor="middle">경엄폐</text>
      </g>`;
  }
}

function renderDevlanMapSvg(missionId) {
  const isAlt = !!(state.devlan && state.devlan.altTerrainMode);
  const bRect = (x, y, w, h, label) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#2c3a35" stroke="#64748b" stroke-width="1.4"/>
    ${label ? `<text x="${x+w/2}" y="${y+h/2+4}" fill="#cbd5e1" font-size="10" font-weight="800" text-anchor="middle">${label}</text>` : ''}`;
  const dzNum = (x, y, n, isPlayer = false) => `
    <rect x="${x-9}" y="${y-9}" width="18" height="18" rx="4" fill="${isPlayer?'#f59e0b':'#1e293b'}" stroke="${isPlayer?'#fef3c7':'#94a3b8'}" stroke-width="1.2"/>
    <text x="${x}" y="${y+4}" fill="${isPlayer?'#090d14':'#f8fafc'}" font-size="10" font-weight="900" text-anchor="middle">${n}</text>`;
  const objMark = (x, y) => `
    <circle cx="${x}" cy="${y}" r="9" fill="#ef4444" fill-opacity="0.28" stroke="#f97316" stroke-width="1.8" stroke-dasharray="3 2"/>
    <circle cx="${x}" cy="${y}" r="3.5" fill="#fb923c"/>`;
  const escapeEdge = () => `
    <line x1="296" y1="8" x2="296" y2="212" stroke="#10b981" stroke-width="4" stroke-dasharray="6 4"/>
    <text x="284" y="114" fill="#10b981" font-size="9" font-weight="900" text-anchor="middle" transform="rotate(-90 284 114)">ESCAPE ➔</text>`;

  let zones = '';
  let terrain = '';
  let extras = '';

  if (missionId === 1) {
    zones = `
      <rect x="28" y="24" width="32" height="172" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="8" y="6" width="142" height="18" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="6" width="142" height="18" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="274" y="24" width="18" height="172" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="196" width="142" height="18" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="196" width="142" height="18" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="24" width="20" height="172" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      ${dzNum(78,15,1)}${dzNum(220,15,2)}${dzNum(283,110,3)}${dzNum(220,205,4)}${dzNum(78,205,5)}${dzNum(18,110,6)}`;
    terrain = bRect(74,138,76,54,'A') + bRect(196,28,74,64,'B') + bRect(186,130,62,40,'C') + bRect(74,28,46,50,'D');
    extras = escapeEdge();
  } else if (missionId === 2) {
    zones = `
      <rect x="8" y="8" width="26" height="204" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="150" y="8" width="142" height="204" fill="#64748b" fill-opacity="0.16" stroke="#64748b" stroke-width="1" stroke-dasharray="4 3"/>`;
    terrain = bRect(102,136,58,70,'A') + bRect(214,94,74,70,'B') + bRect(86,48,46,58,'C') + bRect(132,48,48,36,'D');
    extras = objMark(142,78) + objMark(142,182) + objMark(252,126);
  } else if (missionId === 3) {
    zones = `
      <rect x="8" y="8" width="26" height="204" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="150" y="8" width="142" height="26" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="266" y="34" width="26" height="152" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="186" width="142" height="26" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1"/>
      ${dzNum(218,21,1)}${dzNum(279,110,2)}${dzNum(218,199,3)}`;
    terrain = bRect(34,26,74,68,'B') + bRect(88,130,44,58,'C') + bRect(172,48,54,36,'D') + bRect(178,120,60,66,'A');
    extras = escapeEdge();
  } else if (missionId === 4) {
    zones = `
      <rect x="8" y="152" width="60" height="60" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="8" y="8" width="284" height="102" fill="#64748b" fill-opacity="0.24" stroke="#94a3b8" stroke-width="1"/>
      <text x="150" y="20" fill="#cbd5e1" font-size="9" font-weight="800" text-anchor="middle">NPO DROP ZONE (상단)</text>`;
    terrain = bRect(232,12,56,64,'A') + bRect(114,72,72,74,'B') + bRect(224,132,48,60,'C') + bRect(34,54,38,48,'D');
    extras = objMark(48,54) + objMark(150,36) + objMark(258,52) + objMark(150,110) + objMark(150,186) + objMark(262,158);
  } else if (missionId === 5) {
    zones = `
      <rect x="8" y="108" width="142" height="104" fill="#f59e0b" fill-opacity="0.28" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="46" y="10" width="76" height="58" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="176" y="10" width="76" height="48" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="214" y="98" width="74" height="76" fill="#64748b" fill-opacity="0.35" stroke="#94a3b8" stroke-width="1.2"/>`;
    terrain = bRect(50,14,68,50,'A') + bRect(180,20,52,34,'D') + bRect(218,102,66,68,'B') + bRect(48,120,44,54,'C');
    extras = dzNum(84,36,1) + dzNum(216,32,2) + dzNum(254,136,3);
  } else if (missionId === 6) {
    zones = `
      <rect x="8" y="8" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="8" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="256" y="44" width="36" height="132" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="176" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="176" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="44" width="36" height="132" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="44" y="44" width="106" height="66" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>
      <rect x="150" y="44" width="106" height="66" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>
      <rect x="150" y="110" width="106" height="66" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>
      <rect x="44" y="110" width="106" height="66" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>`;
    terrain = bRect(48,48,46,34,'C') + bRect(184,48,66,50,'A') + bRect(48,136,68,68,'B') + bRect(204,142,46,30,'D');
    extras = dzNum(78,24,1) + dzNum(220,24,2) + dzNum(274,110,3) + dzNum(220,194,4) + dzNum(78,194,5) + dzNum(26,110,6)
      + dzNum(122,84,1,true) + dzNum(176,84,2,true) + dzNum(176,134,3,true) + dzNum(122,134,4,true);
  } else if (missionId === 7) {
    zones = `
      <path d="M8,110 H68 V176 H232 V110 H292 V212 H8 Z" fill="#f59e0b" fill-opacity="0.3" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="8" y="8" width="60" height="40" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="120" y="8" width="60" height="40" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="232" y="8" width="60" height="40" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="112" y="82" width="76" height="56" fill="#ef4444" fill-opacity="0.25" stroke="#ef4444" stroke-width="1.5"/>`;
    terrain = bRect(16,52,52,36,'D') + bRect(232,52,56,38,'C') + bRect(116,86,68,48,'A');
    extras = dzNum(38,28,1) + dzNum(150,28,2) + dzNum(262,28,3) + dzNum(150,110,4);
  } else if (missionId === 8) {
    zones = `
      <rect x="8" y="8" width="122" height="204" fill="#f59e0b" fill-opacity="0.28" stroke="#f59e0b" stroke-width="1.4"/>
      <rect x="252" y="10" width="40" height="58" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="252" y="81" width="40" height="58" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="252" y="152" width="40" height="58" fill="#64748b" fill-opacity="0.36" stroke="#94a3b8" stroke-width="1.2"/>`;
    terrain = bRect(12,72,74,74,'B') + bRect(130,14,38,48,'D') + bRect(130,154,38,54,'C') + bRect(128,94,22,32,'I');
    extras = dzNum(272,39,1) + dzNum(272,110,2) + dzNum(272,181,3);
  } else {
    zones = `
      <rect x="8" y="8" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="8" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="252" y="44" width="40" height="132" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="150" y="176" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="176" width="142" height="36" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="8" y="44" width="40" height="132" fill="#64748b" fill-opacity="0.34" stroke="#94a3b8" stroke-width="1"/>
      <rect x="84" y="72" width="132" height="76" fill="#f59e0b" fill-opacity="0.32" stroke="#f59e0b" stroke-width="1.6"/>`;
    terrain = bRect(86,74,62,72,'B') + bRect(152,74,62,72,'A');
    extras = dzNum(78,24,1) + dzNum(220,24,2) + dzNum(272,110,3) + dzNum(220,194,4) + dzNum(78,194,5) + dzNum(28,110,6);
  }

  const altLayout = (typeof DEVLAN_ALT_LAYOUTS !== 'undefined' && DEVLAN_ALT_LAYOUTS[missionId]) || null;
  if (isAlt && altLayout && Array.isArray(altLayout.pieces)) {
    terrain = altLayout.pieces.map(p => renderAltTerrainPieceSvg(missionId, p)).join('');
  }

  return `
    <div class="devlan-map-wrap space-y-2">
      <div class="pack-seg">
        <button type="button" class="${!isAlt ? 'active-2024' : ''}" onclick="setDevlanTerrainMode(false)">🗺️ 공식 기호 (A~D)</button>
        <button type="button" class="${isAlt ? 'active-2025' : ''}" onclick="setDevlanTerrainMode(true)">🧱 대체 배치 모드</button>
      </div>
      <svg viewBox="0 0 300 220" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="300" height="220" fill="#0d131f"/>
        <path d="M150 6 V214 M6 110 H294" stroke="#263042" stroke-width="1" stroke-dasharray="4 4"/>
        ${zones}
        ${terrain}
        ${extras}
        <circle cx="150" cy="110" r="2.5" fill="#94a3b8"/>
      </svg>
      <div class="map-legend">
        <span><i class="map-dot" style="background:#f59e0b;"></i>플레이어 배치</span>
        <span><i class="map-dot" style="background:#64748b;"></i>NPO 드롭존(번호)</span>
        ${isAlt ? `
          <span><i class="map-dot" style="background:#06b6d4;"></i>고지대 2층</span>
          <span><i class="map-dot" style="background:#f59e0b;"></i>L자 중엄폐</span>
          <span><i class="map-dot" style="background:#10b981;"></i>경엄폐</span>
        ` : `<span><i class="map-dot" style="background:#2c3a35;border:1px solid #64748b;"></i>Volkus 지형</span>`}
        ${(missionId===2||missionId===4)?`<span><i class="map-dot" style="background:#f97316;border-radius:999px;"></i>목표물</span>`:''}
        ${(missionId===1||missionId===3)?`<span><i class="map-dot" style="background:#10b981;"></i>탈출선</span>`:''}
      </div>
      ${isAlt && altLayout ? `
        <div class="devlan-alt-summary">
          <div style="font-weight:900;color:#fde68a;font-size:11px;">🧱 필요 지형 요약: ${esc(altLayout.needSummary)}</div>
          <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">💡 맵 위의 각 지형 도형을 터치하면 대체 규격과 배치 팁이 바로 열립니다.</div>
        </div>
      ` : ''}
    </div>`;
}

function pickMyTeamForDevlan() {
  state.appMode = 'devlan';
  state.matchFlow = 'devlan';
  state.pickerTarget = 'my';
  saveState();
  goToView('factions');
}

function selectDevlanMission(id) {
  state.devlan.missionId = id;
  saveState();
  renderDevlanHub();
  const briefEl = document.getElementById('dv-briefing');
  if (!briefEl) return;
  if (isUnfolded()) { briefEl.scrollTop = 0; }
  else { briefEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}

function renderDevlanHub() {
  const myTeam = state.teams.my;
  const myEl = document.getElementById('dv-my-team-label');
  myEl.innerHTML = myTeam.operatives.length
    ? `${getFactionIconHtml(myTeam.factionId, true)}${esc(myTeam.label)} (${myTeam.operatives.length}명 편성됨)`
    : `<span style="color:var(--orange);">⚠️ 아직 내 킬팀이 편성되지 않았습니다</span>`;

  const selM = getDevlanMission();
  const startBtn = document.getElementById('btn-start-devlan');
  if (startBtn) { startBtn.textContent = `🦂 M${selM.code}. ${selM.name} 시작 (NPO 자동 배치 & 운드표) →`; }
  document.getElementById('dv-mission-list').innerHTML = DEVLAN_MISSIONS.map(m => `
    <button class="mission-card-btn ${m.id === selM.id ? 'selected' : ''}" onclick="selectDevlanMission(${m.id})">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="badge ${m.id === selM.id ? 'badge-red' : 'badge-soft-red'} mono">M${m.code}</span>
          <span style="font-weight:900;font-size:14px;color:#fff;">${esc(m.name)}</span>
        </div>
        <span class="mono" style="font-size:10px;color:var(--dim);">${esc(m.eng)}</span>
      </div>
      <div class="flex items-center gap-2 mt-1" style="font-size:10px;color:var(--muted);">
        <span>승→ ${esc(m.nextWin)}</span>
        <span>·</span>
        <span>패→ ${esc(m.nextLose)}</span>
      </div>
    </button>
  `).join('');

  const story = (typeof DEVLAN_STORIES !== 'undefined' && DEVLAN_STORIES[selM.id]) || null;
  const prologue = (typeof DEVLAN_CAMPAIGN_PROLOGUE !== 'undefined') ? DEVLAN_CAMPAIGN_PROLOGUE : null;
  const prologueEl = document.getElementById('dv-prologue-slot');
  if (prologueEl && prologue) {
    const pOpen = !!(state.devlan && state.devlan.prologueOpen);
    prologueEl.innerHTML = `
      <div class="devlan-prologue-card space-y-2">
        <button type="button" class="flex items-center justify-between gap-2 w-full text-left" style="background:transparent;padding:0;color:inherit;" onclick="state.devlan.prologueOpen=!state.devlan.prologueOpen;saveState();renderDevlanHub();">
          <div style="min-width:0;">
            <div class="mono" style="font-size:9.5px;color:#fca5a5;font-weight:800;">CAMPAIGN PROLOGUE // 배경 스토리</div>
            <div style="font-weight:900;font-size:13.5px;color:#fff;margin-top:1px;" class="truncate">📖 ${esc(prologue.title)}</div>
          </div>
          <span class="badge badge-soft-red shrink-0">${pOpen ? '접기 ▲' : '읽기 ▼'}</span>
        </button>
        ${pOpen ? `<div style="font-size:12px;color:#e2e8f0;line-height:1.55;border-top:1px solid rgba(239,68,68,0.28);padding-top:8px;">${esc(prologue.body)}</div>` : ''}
      </div>`;
  }

  document.getElementById('dv-briefing').innerHTML = `
    <div class="card space-y-2" style="border-color:rgba(239,68,68,0.5);">
      <div class="flex items-center justify-between">
        <span style="font-weight:900;font-size:15px;color:#fca5a5;">MISSION ${selM.code}: ${esc(selM.name)}</span>
        <span class="badge badge-orange">드롭존 ${selM.dropZones}곳</span>
      </div>
      ${story ? `
        <div class="devlan-story-box space-y-2">
          <div class="mono" style="font-size:9.5px;color:#fca5a5;font-weight:800;">📜 작전 상황 브리핑</div>
          <div style="font-size:12px;color:#f1f5f9;line-height:1.55;">${esc(story.brief)}</div>
          <div class="devlan-why-box"><b>🎯 작전 핵심 이유:</b> ${esc(story.why)}</div>
        </div>
      ` : ''}
      ${renderDevlanMapSvg(selM.id)}
      <div class="rule-alert">
        <div style="font-weight:800;color:var(--orange);margin-bottom:3px;">📦 초기 배치 &amp; 덱 규칙</div>
        <div style="font-size:11px;line-height:1.45;">${esc(selM.setupSummary)}</div>
      </div>
      <div style="font-size:11px;color:#cbd5e1;line-height:1.45;">
        <div><b>⚡ 전략 페이즈/특수:</b> ${esc(selM.stratGambit)}</div>
        <div class="mt-1"><b>🎯 미션 액션:</b> ${esc(selM.missionAction)}</div>
        <div class="mt-1" style="color:var(--emerald);"><b>🏆 승리 조건:</b> ${esc(selM.victory)}</div>
      </div>
      <div style="border-top:1px solid var(--border);padding-top:8px;">
        <div class="mono" style="font-size:10px;color:var(--muted);font-weight:800;margin-bottom:4px;">🃏 NPO 활성화 카드 테이블 (1~13)</div>
        ${selM.cardTable.map(r => `
          <div style="font-size:11px;padding:3px 0;border-bottom:1px solid rgba(38,48,66,0.5);">
            <span class="badge mono" style="margin-right:4px;">${r.min === r.max ? r.min : `${r.min}-${r.max}`}</span>
            <b style="color:#fff;">${esc(r.title)}</b> — <span style="color:var(--muted);">${esc(r.desc)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function makeRedTerrorOp() {
  return {
    id: uid('rt'),
    name: '레드 테러 (Red Terror)',
    role: '보스 NPO',
    maxWounds: 30,
    currentWounds: 30,
    apl: 2,
    sv: '4+',
    m: '6"',
    aplMod: 0,
    remAp: 2,
    actionsUsed: [],
    order: 'engage',
    ready: true,
    dropped: false,
    inspiring: false,
    aiType: '돌격형',
    memo: '통제범위 가로1"/세로6" · 3" 미만 엄폐/시야방해 무시',
    isRedTerror: true,
    rtMode: 'hunt',
    rtUnderground: true,
    rtRegenTokens: 0,
    counteracted: false, limitedUsed: {}, markerColor: '', markerTag: '', statusTags: { cover:false, vantage:false, aura:false, guard:false, stunned:false, poisoned:false, carrying:false },
    triggers: { fnp:0, dr:0, deathCheck:false, ignoreInj:true, tags:['🦂 보스','불사(생존 본능)','세로 6" 통제'], customAlert:'', customCond:'' },
    slots: [],
    fixedWeapons: [W.dtPincerTail, W.dtScythingMaw, W.dtScythingLurk],
    customWeapons: []
  };
}

function makeTermagantOp(num = '') {
  return {
    id: uid('tg'),
    name: num ? `터마건트 #${num}` : '터마건트',
    role: '사격형 NPO',
    maxWounds: 7,
    currentWounds: 7,
    apl: 2,
    sv: '5+',
    m: '6"',
    aplMod: 0,
    remAp: 2,
    actionsUsed: [],
    order: 'conceal',
    ready: true,
    dropped: false,
    inspiring: false,
    aiType: '사격형',
    memo: '',
    isTermagant: true,
    counteracted: false, limitedUsed: {}, markerColor: '', markerTag: '', statusTags: { cover:false, vantage:false, aura:false, guard:false, stunned:false, poisoned:false, carrying:false },
    triggers: { fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['🤖 사격형'], customAlert:'', customCond:'' },
    slots: [],
    fixedWeapons: [W.dtFleshborer, W.dtTermClaws],
    customWeapons: []
  };
}

function makeRipperSwarmOp() {
  return {
    id: uid('rp'),
    name: '리퍼 스웜 (Ripper Swarm)',
    role: '돌격형 NPO',
    maxWounds: 10,
    currentWounds: 10,
    apl: 2,
    sv: '5+',
    m: '6"',
    aplMod: 0,
    remAp: 2,
    actionsUsed: [],
    order: 'conceal',
    ready: true,
    dropped: false,
    inspiring: false,
    aiType: '돌격형',
    memo: 'Hidden Horrors: 은신+엄폐 시 2" 밖 타겟 불가',
    isRipper: true,
    counteracted: false, limitedUsed: {}, markerColor: '', markerTag: '', statusTags: { cover:false, vantage:false, aura:false, guard:false, stunned:false, poisoned:false, carrying:false },
    triggers: { fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:['🤖 돌격형','Hidden Horrors'], customAlert:'', customCond:'' },
    slots: [],
    fixedWeapons: [W.dtRipperClaws],
    customWeapons: []
  };
}

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startDevlanMission() {
  if (!state.teams.my.operatives.length) {
    toast('먼저 [내 킬팀 선택/변경]에서 내 킬팀을 편성해 주세요!');
    pickMyTeamForDevlan();
    return;
  }
  openDevlanSetupModal();
}

function openDevlanSetupModal(carryCurrentHp = false) {
  const m = getDevlanMission();
  const needsRoll = (m.id === 2 || m.id === 5 || m.id === 6);
  devlanSetup = {
    missionId: m.id,
    carryCurrentHp: !!carryCurrentHp,
    rolled: !needsRoll,
    zoneDice: [],
    termagants: m.id === 4 ? 10 : 0,
    redTerror: m.hasRedTerror,
    m6PlayerZones: [],
    testDzRoll: null
  };
  document.getElementById('dvs-title').textContent = `M${m.code}. ${m.name} — 초기 배치 & 주사위`;
  document.getElementById('modal-devlan-setup').classList.remove('hidden');
  renderDevlanSetupModal();
}

function closeDevlanSetupModal() {
  document.getElementById('modal-devlan-setup').classList.add('hidden');
  devlanSetup = null;
}

function rollDevlanSetupDice() {
  if (!devlanSetup) return;
  const m = getDevlanMission(devlanSetup.missionId);
  if (m.id === 2 || m.id === 5) {
    const d = [rollD3(), rollD3(), rollD3()];
    devlanSetup.zoneDice = d;
    devlanSetup.termagants = Math.min(10, d[0] + d[1] + d[2]);
    devlanSetup.rolled = true;
  } else if (m.id === 6) {
    const d = rollD3();
    devlanSetup.zoneDice = [d];
    devlanSetup.termagants = Math.min(10, d + 6);
    devlanSetup.rolled = true;
  }
  renderDevlanSetupModal();
}

function rollM6PlayerZones() {
  if (!devlanSetup) return;
  devlanSetup.m6PlayerZones = state.teams.my.operatives.map(op => {
    let r = rollD6();
    while (r > 4) r = rollD6();
    return { name: op.name, zone: r };
  });
  renderDevlanSetupModal();
}

function rollSetupRandomDz() {
  if (!devlanSetup) return;
  const m = getDevlanMission(devlanSetup.missionId);
  devlanSetup.testDzRoll = Math.floor(Math.random() * m.dropZones) + 1;
  renderDevlanSetupModal();
}

function renderDevlanSetupModal() {
  if (!devlanSetup) return;
  const m = getDevlanMission(devlanSetup.missionId);
  let diceSection = '';

  if (m.id === 2 || m.id === 5) {
    const label = m.id === 2 ? '각 NPO 드롭존(목표물 3곳) 터마건트 D3 굴림' : '드롭존 1~3 고지대별 터마건트 D3 굴림';
    diceSection = `
      <div class="card space-y-2" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:800;font-size:12px;color:var(--orange);">🎲 ${label}</span>
          <button class="btn btn-xs btn-orange" onclick="rollDevlanSetupDice()">🎲 3×D3 굴리기</button>
        </div>
        ${devlanSetup.rolled ? `
          <div class="dice-row">
            ${devlanSetup.zoneDice.map((v, i) => `
              <div class="die die-crit die-anim">
                <span>${v}</span>
                <span class="die-tag">구역 ${i+1}</span>
              </div>
            `).join('')}
          </div>
          <div class="text-center" style="font-size:12px;font-weight:800;color:var(--emerald);">
            총 터마건트 ${devlanSetup.termagants}마리 배치 확정! (최대 10)
          </div>
        ` : `<div class="text-center" style="font-size:12px;color:var(--muted);padding:8px;">[🎲 3×D3 굴리기]를 눌러 구역별 초기 터마건트 수를 결정하세요.</div>`}
      </div>`;
  } else if (m.id === 6) {
    diceSection = `
      <div class="card space-y-2" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:800;font-size:12px;color:var(--orange);">🎲 초기 터마건트 수 (D3 + 6)</span>
          <button class="btn btn-xs btn-orange" onclick="rollDevlanSetupDice()">🎲 D3+6 굴리기</button>
        </div>
        ${devlanSetup.rolled ? `
          <div class="dice-row">
            <div class="die die-crit die-anim"><span>${devlanSetup.zoneDice[0]}</span><span class="die-tag">D3</span></div>
            <div class="die die-auto"><span>+6</span><span class="die-tag">기본</span></div>
            <div class="die die-hit"><span>${devlanSetup.termagants}</span><span class="die-tag">합계</span></div>
          </div>
        ` : `<div class="text-center" style="font-size:12px;color:var(--muted);padding:6px;">[🎲 D3+6 굴리기]를 눌러 초기 터마건트 수를 결정하세요.</div>`}
        <div style="border-top:1px solid var(--border);padding-top:8px;" class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span style="font-weight:800;font-size:12px;color:var(--cyan);">🧭 아군 분산 배치 (1~4구역)</span>
            <button class="btn btn-xs btn-cyan" onclick="rollM6PlayerZones()">🎲 아군 구역 일괄 굴림</button>
          </div>
          ${devlanSetup.m6PlayerZones.length ? `
            <div class="flex gap-1" style="flex-wrap:wrap;">
              ${devlanSetup.m6PlayerZones.map(z => `<span class="badge badge-orange">${esc(z.name)} → <b>${z.zone}구역</b></span>`).join('')}
            </div>
          ` : `<div style="font-size:11px;color:var(--dim);">버튼을 누르면 각 아군 모델이 1~4번 주황 구역 중 어디에 배치될지 자동 굴림됩니다.</div>`}
        </div>
      </div>`;
  } else {
    diceSection = `
      <div class="card space-y-2" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:800;font-size:12px;color:var(--emerald);">📦 고정 초기 배치</span>
          <button class="btn btn-xs btn-ghost-cyan" onclick="rollSetupRandomDz()">🎲 랜덤 드롭존 (1~${m.dropZones})</button>
        </div>
        <div style="font-size:12px;color:#e2e8f0;">
          • 초기 터마건트: <b>${devlanSetup.termagants}마리</b> · 레드 테러: <b>${devlanSetup.redTerror ? '지하 대기 (30W)' : '미출현'}</b>
        </div>
        ${devlanSetup.testDzRoll ? `<div class="badge badge-orange mono" style="padding:5px 10px;">🎲 랜덤 드롭존 결과: [ ${devlanSetup.testDzRoll}번 구역 ]</div>` : ''}
      </div>`;
  }

  document.getElementById('dvs-body').innerHTML = `
    ${renderDevlanMapSvg(m.id)}
    <div class="rule-alert" style="font-size:11px;line-height:1.45;">
      <b style="color:var(--orange);">📋 배치 안내:</b> ${esc(m.setupSummary)}
    </div>
    ${diceSection}
  `;

  const okBtn = document.getElementById('dvs-confirm-btn');
  okBtn.disabled = !devlanSetup.rolled;
  okBtn.textContent = devlanSetup.rolled
    ? `✅ 배치 완료 · 전투 시작! (터마건트 ${devlanSetup.termagants}마리) →`
    : '먼저 위에서 초기 배치 주사위를 굴려주세요!';
}

function confirmStartDevlanMission() {
  if (!devlanSetup || !devlanSetup.rolled) return;
  const m = getDevlanMission(devlanSetup.missionId);
  const npoOps = [];
  if (devlanSetup.redTerror) npoOps.push(makeRedTerrorOp());
  for (let i = 1; i <= devlanSetup.termagants; i++) {
    npoOps.push(makeTermagantOp(i));
  }

  // 덱 초기 구성 (미션별 특수 덱 분리)
  const all13 = [1,2,3,4,5,6,7,8,9,10,11,12,13];
  const sideCards = (m.specialDeck && m.specialDeck.cards && m.specialDeck.cards.length) ? m.specialDeck.cards.slice() : [];
  const mainCards = all13.filter(c => !sideCards.includes(c));

  state.appMode = 'devlan';
  state.tp = 1;
  state.npoMode = true;
  state.teams.my.cp = 2;
  state.teams.my.vp = 0;
  state.teams.my.scores = defaultTeamScores();
  state.teams.my.equip = defaultTeamEquip();
  state.board = defaultBoardState();
  const carryHp = !!(devlanSetup && devlanSetup.carryCurrentHp);
  state.teams.my.operatives.forEach(o => {
    if (!carryHp || typeof o.currentWounds !== 'number' || o.currentWounds <= 0) {
      o.currentWounds = o.maxWounds;
    } else {
      o.currentWounds = Math.min(o.maxWounds, o.currentWounds);
    }
    o.ready = true;
    o.order = 'conceal';
    o.aplMod = 0;
    o.remAp = o.apl;
    o.actionsUsed = [];
  });
  state.teams.my.tpUses = {};
  if (state.teams.my.factionId === 'nemesis_claw') state.teams.my.prescience = rollD3();

  state.teams.enemy = {
    factionId: 'devlan_tyranids',
    label: `데블란 타이라니드 (M${m.code})`,
    cp: 0,
    vp: 0,
    startingCount: countKillOpEligible(npoOps),
    scores: defaultTeamScores(),
    equip: defaultTeamEquip(),
    ruleOption: '',
    tpUses: {},
    prescience: 0,
    operatives: npoOps
  };

  const prevAltMode = !!(state.devlan && state.devlan.altTerrainMode);
  const prevPrologueOpen = !!(state.devlan && state.devlan.prologueOpen);
  state.devlan = {
    missionId: m.id,
    altTerrainMode: prevAltMode,
    prologueOpen: prevPrologueOpen,
    deck: shuffleArr(mainCards),
    discard: [],
    removed: [],
    sideDeck: shuffleArr(sideCards),
    lastCard: null,
    lastResult: null,
    lastSpawnNote: '',
    activeTargetType: null,
    activeCardBuff: '',
    card1Drawn: false,
    tp2Added: false,
    beaconDamage: 0,
    rtTotalRegen: 0
  };

  state.activeTeam = 'my';
  state.turnOwner = 'my';
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  saveState();
  closeDevlanSetupModal();
  goToView('tracker');
  toast(`🦂 M${m.code} ${m.name} 시작! (초기 터마건트 ${npoOps.filter(o=>o.isTermagant).length}마리)`);
}


// ============================================================================
// 6-B-2. 테러 온 데블란 덱: 강제 1장 드로우 · 잠금 & 자동 닫힘 · 자동 소환
// ============================================================================
let devlanDrawLock = false;
let devlanAutoCloseTimer = null;
let devlanForcedBy = '';
let devlanPendingRtPopupId = null;

function clearDevlanAutoClose() {
  if (devlanAutoCloseTimer) {
    clearTimeout(devlanAutoCloseTimer);
    devlanAutoCloseTimer = null;
  }
}

function openDevlanDeckModal(keepLock = false) {
  clearDevlanAutoClose();
  if (!keepLock) {
    devlanDrawLock = false;
    devlanForcedBy = '';
  }
  document.getElementById('modal-devlan-deck').classList.remove('hidden');
  renderDevlanDeckModal();
}

function closeDevlanDeckModal() {
  clearDevlanAutoClose();
  devlanDrawLock = false;
  devlanForcedBy = '';
  document.getElementById('modal-devlan-deck').classList.add('hidden');
  if (devlanPendingRtPopupId) {
    const rtId = devlanPendingRtPopupId;
    devlanPendingRtPopupId = null;
    openRtUndergroundActivationPopup(rtId);
  }
}

function stayInDevlanDeckModal() {
  clearDevlanAutoClose();
  renderDevlanDeckModal();
  toast('창 자동 닫힘 해제 (연속 드로우 잠금은 유지됩니다)');
}

function triggerForcedDevlanDraw(actorName) {
  clearDevlanAutoClose();
  devlanDrawLock = false;
  devlanForcedBy = actorName || '내 요원';
  document.getElementById('modal-devlan-deck').classList.remove('hidden');
  drawDevlanCard(true);
}

function unlockM02RetiredRedraw() {
  clearDevlanAutoClose();
  devlanDrawLock = false;
  drawDevlanCard(true);
}

function drawDevlanCard(isForced = false) {
  if (devlanDrawLock) {
    toast('🔒 이미 1장을 뽑았습니다! 창을 닫고 다음 턴에 다시 뽑으세요.');
    return;
  }
  const m = getDevlanMission();
  const dv = state.devlan;

  if (dv.deck.length === 0) {
    if (m.id === 1 && !dv.card1Drawn) {
      toast('미션 01: 1번 카드가 나올 때까지 덱을 재셔플하지 않습니다!');
      return;
    }
    reshuffleDevlanDeck(true);
  }

  const card = dv.deck.pop();
  dv.discard.push(card);
  dv.lastCard = card;
  dv.lastSpawnNote = '';
  devlanPendingRtPopupId = null;

  let m02RetiredRedraw = false;
  let rtActivated = false;

  if (m.id === 1 && !dv.card1Drawn) {
    if (card === 1) {
      dv.card1Drawn = true;
      const dz = Math.floor(Math.random() * m.dropZones) + 1;
      const added = spawnDevlanUnit('termagant', 10, true);
      dv.lastSpawnNote = `터마건트 ${added}마리 자동 추가 (드롭존 ${dz}번)`;
      dv.lastResult = {
        title: `🚨 1번 카드 등장! 터마건트 ${added}마리 습격!`,
        desc: `랜덤 드롭존 [${dz}번 구역] 2" 내에 터마건트 ${added}마리가 NPO 로스터에 자동 추가되었습니다! 1마리를 즉시 활성화(Balanced)하세요.`
      };
    } else {
      dv.lastResult = {
        title: '⏭️ 활성화 스킵 (미션 01)',
        desc: '1번 카드가 아직 나오지 않았습니다. 이번 NPO 활성화는 건너뛰고 플레이어 턴으로 넘어갑니다.'
      };
    }
  } else {
    const row = m.cardTable.find(r => card >= r.min && card <= r.max);
    dv.lastResult = row ? { title: row.title, desc: row.desc } : { title: `카드 ${card}`, desc: '테이블을 확인하세요.' };

    // 1) 터마건트 증원 카드 자동 소환 (M03 1~4 전장에 생존 터마건트 없을 때도 자동 1명 증원)
    const aliveTerm = state.teams.enemy.operatives.filter(o => o.isTermagant && o.currentWounds > 0).length;
    const isReinforce = (row && row.title.includes('증원')) || (m.id === 3 && card >= 1 && card <= 4 && aliveTerm === 0);
    if (isReinforce) {
      const dz = Math.floor(Math.random() * m.dropZones) + 1;
      const added = spawnDevlanUnit('termagant', 1, true);
      if (added > 0) {
        dv.lastSpawnNote = `터마건트 +${added} 자동 추가 (드롭존 ${dz}번)`;
        dv.lastResult = {
          title: `${row.title} [드롭존 ${dz}번]`,
          desc: `${row.desc} ✅ 상대 NPO 로스터에 터마건트 ${added}마리가 자동 추가되었습니다.`
        };
      } else {
        dv.lastSpawnNote = '터마건트 최대 10마리 (증원 생략)';
      }
    }

    // 2) 레드 테러 활성화 카드 자동 보장 및 활성화
    if (row && row.title.includes('레드 테러')) {
      let rt = state.teams.enemy.operatives.find(o => o.isRedTerror);
      if (!rt) {
        rt = makeRedTerrorOp();
        state.teams.enemy.operatives.unshift(rt);
        dv.lastSpawnNote = '레드 테러 로스터 자동 추가';
      }
      if (m.id === 2 && rt.rtRetired) {
        m02RetiredRedraw = true;
        dv.lastResult = {
          title: '⏭️ 레드 테러 영구 퇴장 (미션 02)',
          desc: '레드 테러가 이미 지하로 숨어 이번 전투에서 떠났습니다. 아래 버튼으로 1장 다시 뽑으세요!'
        };
      } else {
        rt.ready = true;
        if (m.id === 7 && card === 13) {
          rt.aplMod = 1;
        }
        rt.remAp = getMaxAp(rt);
        rt.actionsUsed = [];
        rtActivated = true;
        if (m.id === 3 && (card === 12 || card === 13) && !rt.rtUnderground) {
          rt.rtMode = 'lurk';
        }
        if (rt.rtUnderground) {
          devlanPendingRtPopupId = rt.id;
        }
      }
    }
  }

  // 카드 결과에 따라 움직여야 할 NPO 대상 유형·버프·잠금 횟수 자동 판정
  const resTitle = (dv.lastResult && dv.lastResult.title) || '';
  let targetType = null;
  let cardBuff = '';
  let actsNeeded = 0;

  if (m02RetiredRedraw || resTitle.includes('스킵')) {
    targetType = null;
    actsNeeded = 0;
  } else if (rtActivated || resTitle.includes('레드 테러')) {
    targetType = 'red_terror';
    actsNeeded = 1;
    if (resTitle.includes('광폭화')) cardBuff = '🔥 광폭화 (APL+1 · 근접 2회)';
    else if (resTitle.includes('잠복 전환')) cardBuff = '🕳️ LURK 전환';
  } else if (resTitle.includes('터마건트/리퍼 스웜')) {
    targetType = 'term_or_ripper';
    actsNeeded = 1;
  } else if (resTitle.includes('2명 연속')) {
    targetType = 'termagant';
    actsNeeded = 2;
  } else if (resTitle.includes('습격') || resTitle.includes('활성화')) {
    targetType = 'termagant';
    actsNeeded = 1;
    if (m.id === 1) cardBuff = '⚡ Fleshborer Balanced';
  }

  const readyMatchCnt = targetType
    ? state.teams.enemy.operatives.filter(o => o.currentWounds > 0 && o.ready && matchesDevlanTarget(o, targetType)).length
    : 0;

  if (m02RetiredRedraw) {
    state.turnOwner = 'enemy';
    state.enemyActsLeft = 1;
    clearDevlanActiveTarget();
  } else if (targetType && readyMatchCnt > 0) {
    dv.activeTargetType = targetType;
    dv.activeCardBuff = cardBuff;
    state.enemyActsLeft = Math.min(actsNeeded, readyMatchCnt);
    state.turnOwner = 'enemy';
  } else {
    // 스킵 · 증원 전용 · 대기 중인 해당 NPO 없음 → 즉시 내 턴 복귀
    clearDevlanActiveTarget();
    state.enemyActsLeft = 0;
    state.turnOwner = 'my';
  }

  devlanDrawLock = true;
  dv.m02RetiredRedraw = m02RetiredRedraw;
  saveState();
  renderDevlanDeckModal();
  renderTracker();

  clearDevlanAutoClose();
  if (!m02RetiredRedraw) {
    devlanAutoCloseTimer = setTimeout(() => {
      devlanAutoCloseTimer = null;
      closeDevlanDeckModal();
      const turnHint = state.turnOwner === 'enemy' ? ' (NPO 조종 완료 시 내 팀 잠금 해제)' : ' (다시 내 차례!)';
      toast(`🃏 NPO 카드 [${card}] ${resTitle}${turnHint}`);
    }, 2800);
  }
}

function openRtUndergroundActivationPopup(rtId) {
  const rt = getOp(rtId, 'enemy');
  if (!rt) return;
  const tokens = rt.rtRegenTokens || 0;
  if (tokens > 0) {
    document.getElementById('tr-title').textContent = '♻️ 레드 테러 지하 재생 (Regeneration)';
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;">
        레드 테러가 <b>지하 대기 중</b>에 활성화되었습니다!<br>
        현재 재생 토큰이 <b>${tokens}개</b> 남아 있으므로, 토큰 1개를 소모하고 <b>이번 활성화를 즉시 종료</b>합니다.
      </div>
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal()">닫기</button>
        <button class="btn btn-orange" onclick="consumeRedTerrorRegen('${rt.id}', true);closeTriggerModal();">♻️ 토큰 1개 소모 &amp; 종료</button>
      </div>`;
  } else {
    document.getElementById('tr-title').textContent = '🌋 레드 테러 지상 출현 (Emerge)!';
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;">
        레드 테러가 지하에서 활성화되었으며 <b>남은 재생 토큰이 0개</b>입니다!<br>
        즉시 <b>HUNT(사냥) 모드</b>로 전환하고 <b>지상 출현(Emerge)</b> 액션을 수행합니다. (이번 활성화 이동력 -2")
      </div>
      <div class="cond-check-box">
        <div class="cond-check-title">📍 출현 위치 확인</div>
        <div style="color:#fde68a;">땅굴(Burrow) 마커가 있으면 그 위치에, 없으면 랜덤 NPO 드롭존에 배치하세요. (3" 미만 지형 임시 제거)</div>
      </div>
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal()">나중에 처리</button>
        <button class="btn btn-red" onclick="emergeRedTerrorNow('${rt.id}')">🌋 HUNT 전환 &amp; 지상 출현</button>
      </div>`;
  }
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function emergeRedTerrorNow(rtId) {
  const rt = getOp(rtId, 'enemy');
  if (!rt) return;
  const m = getDevlanMission();
  rt.rtMode = 'hunt';
  rt.rtUnderground = false;
  saveState();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
  closeTriggerModal();
  if (m.id === 5) openM5CorneredPopup();
  else toast('🌋 레드 테러 HUNT 전환 & 지상 출현! (이동력 -2")');
}

function reshuffleDevlanDeck(silent = false) {
  const m = getDevlanMission();
  const dv = state.devlan;
  let pool = [...dv.deck, ...dv.discard];
  if (m.id === 2 && state.tp >= 2 && !dv.tp2Added && dv.sideDeck.length) {
    pool = pool.concat(dv.sideDeck);
    dv.sideDeck = [];
    dv.tp2Added = true;
    if (!silent) toast('🦂 TP 2: 레드 테러 카드(11~13)가 덱에 합류했습니다!');
  }
  dv.deck = shuffleArr(pool);
  dv.discard = [];
  saveState();
  renderDevlanDeckModal();
  renderTracker();
  if (!silent) toast(`🔄 NPO 덱 ${dv.deck.length}장 다시 셔플 완료`);
}

function drawDevlanSideCard() {
  const m = getDevlanMission();
  const dv = state.devlan;
  if (!dv.sideDeck || !dv.sideDeck.length) { toast('남은 특수 덱 카드가 없습니다.'); return; }
  const c = dv.sideDeck.pop();
  dv.discard.push(c);
  dv.lastSpawnNote = '';

  if (m.specialDeck && m.specialDeck.type === 'search') {
    const searchMap = {
      8: '생체 데이터 없음: 이번 전투 중 1회 NPO 카드를 무시하고 다시 뽑기 가능',
      9: '🔥 소굴(Lair) 확정! 수색 덱 다음 카드 1장 확인 후 위/아래 배치',
      10: '흔적 발견: 즉시 +D3 CP 획득!',
      11: '🔥 소굴(Lair) 확정! 리퍼 스웜 1마리 통제 범위 내 자동 소환 + 즉시 무료 근접(Fight)!',
      12: '생체산 파열: 수색한 모델에 D3+1 피해!',
      13: '🔥 소굴(Lair) 확정! 수색한 모델 다음 활성화 끝까지 APL -1'
    };
    if (c === 11) {
      spawnDevlanUnit('ripper', 1, true);
      dv.lastSpawnNote = '리퍼 스웜 +1 자동 소환';
    }
    dv.lastCard = c;
    dv.lastResult = { title: `🔍 수색 결과 [${c}번]`, desc: searchMap[c] || '' };
  } else if (m.specialDeck && m.specialDeck.type === 'ambush') {
    if (c === 13 || dv.sideDeck.length === 0) {
      dv.discard.push(...dv.sideDeck);
      dv.sideDeck = [];
      let rt = state.teams.enemy.operatives.find(o => o.isRedTerror);
      if (!rt) { rt = makeRedTerrorOp(); state.teams.enemy.operatives.unshift(rt); }
      rt.rtUnderground = false; rt.rtMode = 'hunt';
      const extraTerm = spawnDevlanUnit('termagant', rollD3(), true);
      dv.lastSpawnNote = `레드 테러 출현 + 터마건트 +${extraTerm}`;
      dv.lastCard = 13;
      dv.lastResult = { title: '🦂 매복 13번: 레드 테러 출현!', desc: `수색한 드롭존에 레드 테러 지상 출현! 터마건트 ${extraTerm}마리도 자동 추가되었으며 남은 매복 카드가 버린 더미로 합류했습니다.` };
    } else {
      const cnt = spawnDevlanUnit('termagant', rollD3(), true);
      dv.lastSpawnNote = `터마건트 +${cnt} 자동 소환`;
      dv.lastCard = c;
      dv.lastResult = { title: `⚠️ 매복 결과 [${c}번]`, desc: `수색한 드롭존 바닥에 터마건트 ${cnt}마리가 자동 추가되었습니다! (대기+은신)` };
    }
  } else if (m.specialDeck && m.specialDeck.type === 'sense') {
    dv.lastCard = c;
    dv.lastResult = { title: `👁️ 감지 카드 [${c}번] 합류`, desc: '전투 소음으로 레드 테러 카드 1장이 버린 더미에 추가되었습니다. (다음 셔플 시 활성화 덱에 포함)' };
  }
  saveState();
  renderDevlanDeckModal();
  renderTracker();
}

function rollRandomDropZone() {
  const m = getDevlanMission();
  const r = Math.floor(Math.random() * m.dropZones) + 1;
  toast(`🎲 랜덤 NPO 드롭존: [ ${r}번 구역 ] (1~${m.dropZones})`);
}

function spawnDevlanUnit(type, count = 1, silent = false) {
  const enemyOps = state.teams.enemy.operatives;
  let added = 0;
  if (type === 'termagant') {
    const aliveTerm = enemyOps.filter(o => o.isTermagant && o.currentWounds > 0).length;
    const canAdd = Math.max(0, Math.min(count, 10 - aliveTerm));
    if (canAdd === 0) { if (!silent) toast('⚠️ 전장에 생존 터마건트가 이미 10마리(최대)입니다.'); return 0; }
    let nextIdx = enemyOps.filter(o => o.isTermagant).length + 1;
    for (let i = 0; i < canAdd; i++) enemyOps.push(makeTermagantOp(nextIdx++));
    added = canAdd;
    if (!silent) toast(`🦂 터마건트 ${canAdd}마리 증원 완료!`);
  } else if (type === 'ripper') {
    enemyOps.push(makeRipperSwarmOp());
    added = 1;
    if (!silent) toast('🦂 리퍼 스웜 1마리 소환 완료!');
  }
  if (!silent) {
    saveState();
    renderDevlanDeckModal();
    renderTracker();
  }
  return added;
}

function removeDiscardedCard(cardNum) {
  if (cardNum === 1 || cardNum === 13) { toast('⚠️ 1번과 13번 카드는 영구 제거할 수 없습니다.'); return; }
  const idx = state.devlan.discard.indexOf(cardNum);
  if (idx < 0) return;
  openConfirm('카드 영구 제거', `버린 더미의 [${cardNum}번] 카드를 이번 전투에서 영구 제거할까요?`, () => {
    const curIdx = state.devlan.discard.indexOf(cardNum);
    if (curIdx >= 0) {
      state.devlan.discard.splice(curIdx, 1);
      state.devlan.removed.push(cardNum);
      saveState();
      renderDevlanDeckModal();
      toast(`🗑️ [${cardNum}번] 카드 영구 제거됨`);
    }
  });
}

function adjustBeaconDmg(delta) {
  state.devlan.beaconDamage = Math.max(0, (state.devlan.beaconDamage || 0) + delta);
  saveState();
  renderDevlanDeckModal();
  renderTracker();
  if (state.devlan.beaconDamage >= 35) toast('🎖️ 비콘 누적 피해 35 달성! 미션 08 승리!');
}

function toggleRedTerrorMode(id) {
  const rt = getOp(id, 'enemy');
  if (!rt) return;
  rt.rtMode = rt.rtMode === 'hunt' ? 'lurk' : 'hunt';
  saveState();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
  toast(rt.rtMode === 'hunt' ? '🦂 레드 테러: HUNT(사냥) 모드' : '🕳️ 레드 테러: LURK(잠복) 모드');
}


// 6-C. 테러 온 데블란 미션 분기 판정 & 다음 미션 넘어가기
// ============================================================================
function resolveNextMissionId(currentMissionId, outcome) {
  // outcome: 'win' | 'lose'
  if (currentMissionId === 1) return 2;
  if (currentMissionId === 2) return 3;
  if (currentMissionId === 3) return 4;
  if (currentMissionId === 4) return outcome === 'win' ? 5 : 6;
  if (currentMissionId === 5) return outcome === 'win' ? 7 : 8;
  if (currentMissionId === 6) return outcome === 'win' ? 8 : 9;
  if (currentMissionId === 7) return outcome === 'win' ? null : 8; // null = 캠페인 최종 승리
  if (currentMissionId === 8) return outcome === 'win' ? null : 9; // null = 캠페인 승리
  if (currentMissionId === 9) return outcome === 'win' ? null : null; // 종료
  return null;
}

function setDevlanBranchOutcome(outcome) {
  const m = getDevlanMission();
  const nextId = resolveNextMissionId(m.id, outcome);
  state.devlan.branchOutcome = outcome;
  state.devlan.nextMissionId = nextId;
  saveState();
  renderDevlanDeckModal();
  toast(outcome === 'win' ? `🏆 M${m.code} 승리 기록됨!` : `💀 M${m.code} 패배 기록됨!`);
}

function advanceToNextDevlanMission(healAliveOps = false) {
  const curM = getDevlanMission();
  const outcome = state.devlan.branchOutcome;
  if (!outcome) {
    toast('먼저 [미션 승리] 또는 [미션 패배]를 선택해 주세요.');
    return;
  }
  const nextId = state.devlan.nextMissionId;

  // 캠페인 최종 결과 화면(M07/M08 승리 또는 M09 종료)
  if (!nextId) {
    const finalBanner = outcome === 'win'
      ? (curM.id === 7
          ? '🏆 영광스러운 캠페인 승리 (GLORIOUS CAMPAIGN VICTORY)!'
          : (curM.id === 9
              ? '🛡️ 명예로운 패배 (HONOURABLE CAMPAIGN DEFEAT · TP 5 생존)'
              : '🎖️ 명예로운 캠페인 승리 (HONOURABLE CAMPAIGN VICTORY)!'))
      : '💀 분전 끝의 캠페인 패배 (SPIRITED CAMPAIGN DEFEAT)';
    closeDevlanDeckModal();
    openConfirm('캠페인 결과', `${finalBanner}\n\n미션 선택 허브로 돌아가 새 캠페인을 시작할까요?`, () => {
      state.devlan.branchOutcome = null;
      state.devlan.nextMissionId = null;
      saveState();
      goToView('devlan');
    });
    return;
  }

  const nextM = getDevlanMission(nextId);
  // 살아남은 아군 로스터 유지 (전투불능 모델은 제외하거나 체력 복구 옵션 적용)
  const carriedOps = state.teams.my.operatives
    .filter(o => o.currentWounds > 0 || healAliveOps)
    .map(o => ({
      ...clone(o),
      currentWounds: healAliveOps ? o.maxWounds : o.currentWounds,
      ready: true,
      order: 'conceal',
      aplMod: 0,
      remAp: o.apl,
      actionsUsed: []
    }));
  if (carriedOps.length === 0 && state.teams.my.operatives.length > 0) {
    carriedOps.push({
      ...clone(state.teams.my.operatives[0]),
      currentWounds: state.teams.my.operatives[0].maxWounds,
      ready: true,
      order: 'conceal',
      aplMod: 0
    });
  }
  state.teams.my.operatives = carriedOps;
  state.teams.my.cp = 2;
  state.teams.my.tpUses = {};
  if (state.teams.my.factionId === 'nemesis_claw') state.teams.my.prescience = rollD3();
  state.tp = 1;
  state.devlan.missionId = nextM.id;
  state.devlan.branchOutcome = null;
  state.devlan.nextMissionId = null;
  state.turnOwner = 'my';
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  clearDevlanActiveTarget();
  saveState();

  closeDevlanDeckModal();
  openDevlanSetupModal(!healAliveOps);
  toast(`➡️ M${nextM.code}. ${nextM.name} 세팅으로 이동! (생존 아군 ${carriedOps.length}명 인계)`);
}

function buildDevlanBranchSectionHtml() {
  const m = getDevlanMission();
  const outcome = state.devlan.branchOutcome;
  const nextId = state.devlan.nextMissionId;
  const nextM = nextId ? getDevlanMission(nextId) : null;

  const storyObj = (typeof DEVLAN_STORIES !== 'undefined' && DEVLAN_STORIES[m.id]) || null;
  const epiTxt = storyObj ? (outcome === 'win' ? storyObj.winEpi : storyObj.loseEpi) : '';
  const epiHtml = epiTxt ? `<div class="devlan-epilogue-box ${outcome==='lose'?'lose':''}"><b>📖 작전 에필로그:</b> ${esc(epiTxt)}</div>` : '';
  let nextGuideHtml = '';
  if (outcome) {
    if (nextM) {
      nextGuideHtml = `
        <div class="rule-alert-cyan mt-2 space-y-2">
          <div style="font-size:12px;font-weight:800;color:#fff;">
            ${outcome === 'win' ? '🟢 승리 분기 →' : '🔴 패배 분기 →'} <b>MISSION ${nextM.code}: ${esc(nextM.name)}</b>
          </div>
          ${epiHtml}
          <div style="font-size:11px;color:#cbd5e1;">생존 아군 로스터를 유지한 채 다음 미션의 초기 배치(주사위/맵)와 덱을 세팅합니다.</div>
          <div class="grid-2">
            <button class="btn btn-xs btn-cyan" onclick="advanceToNextDevlanMission(false)">➡️ 다음 미션 (현 체력 인계)</button>
            <button class="btn btn-xs btn-emerald" onclick="advanceToNextDevlanMission(true)">💚 다음 미션 (아군 풀피 인계)</button>
          </div>
        </div>`;
    } else {
      const endLabel = outcome === 'win'
        ? (m.id === 7 ? '🏆 영광스러운 캠페인 승리!' : '🎖️ 명예로운 캠페인 승리!')
        : (m.id === 9 ? '🛡️ TP 5 생존 · 명예로운 캠페인 패배' : '💀 분전 끝의 캠페인 패배');
      nextGuideHtml = `
        <div class="rule-alert mt-2 space-y-2" style="border-color:var(--emerald);background:var(--emerald-bg);">
          <div style="font-size:13px;font-weight:900;color:#fff;">${endLabel}</div>
          ${epiHtml}
          <button class="btn btn-sm btn-emerald w-full" onclick="advanceToNextDevlanMission(false)">🏁 캠페인 결과 확인 &amp; 허브로</button>
        </div>`;
    }
  }

  return `
    <div class="card space-y-2" style="padding:10px;border-color:rgba(16,185,129,0.4);">
      <div class="flex items-center justify-between">
        <span class="mono" style="font-size:10px;color:var(--emerald);font-weight:800;">🏁 미션 분기 & 다음 미션 진행</span>
        <span class="badge mono">M${m.code}</span>
      </div>
      <div style="font-size:11px;color:var(--muted);line-height:1.4;">
        <div>• <b>승리 조건:</b> ${esc(m.victory)}</div>
        <div class="mt-1">• <b>다음 분기:</b> 승→ ${esc(m.nextWin)} / 패→ ${esc(m.nextLose)}</div>
      </div>
      <div class="grid-2 mt-1">
        <button class="btn btn-xs ${outcome==='win'?'btn-emerald':'btn-ghost-emerald'}" onclick="setDevlanBranchOutcome('win')">🏆 미션 승리 기록</button>
        <button class="btn btn-xs ${outcome==='lose'?'btn-red':'btn-ghost-red'}" onclick="setDevlanBranchOutcome('lose')">💀 미션 패배 기록</button>
      </div>
      ${nextGuideHtml}
    </div>`;
}

function toggleRedTerrorUnderground(id) {
  const rt = getOp(id, 'enemy');
  if (!rt) return;
  const m = getDevlanMission();
  rt.rtUnderground = !rt.rtUnderground;
  if (rt.rtUnderground) {
    rt.rtRegenTokens = (rt.rtRegenTokens || 0) + 1;
    state.devlan.rtTotalRegen = (state.devlan.rtTotalRegen || 0) + 1;
    if (m.id === 2) {
      rt.rtRetired = true;
      rt.currentWounds = rt.maxWounds;
      saveState();
      renderTracker();
      document.getElementById('tr-title').textContent = '🕳️ 때를 기다리다 (M02) · 영구 퇴장!';
      document.getElementById('tr-body').innerHTML = `
        <div style="font-size:13px;line-height:1.5;">
          레드 테러가 지하로 잠복(Disappear Underground)했습니다.<br>
          <b>미션 02 규칙(Biding Its Time)</b>에 따라 레드 테러는 <b>이번 전투에서 영구 퇴장</b>합니다!<br>
          <span style="color:var(--muted);font-size:11px;">(앞으로 11~13번 카드가 나오면 버리고 1장 다시 뽑으세요.)</span>
        </div>
        <button class="btn btn-emerald w-full" onclick="closeTriggerModal()">확인</button>
      `;
      document.getElementById('modal-trigger').classList.remove('hidden');
      return;
    }
    if (m.id === 7) {
      saveState();
      renderTracker();
      openM7WoundedBeastPopup(rt.id, '레드 테러가 지하로 잠복하며 <b>재생 토큰</b>을 획득했습니다!<br>주사위(1D6+4)를 굴려 레드 테러의 최대 체력을 영구히 깎으세요.');
      return;
    }
    rt.currentWounds = rt.maxWounds;
    if (m.id === 5 && state.devlan.rtTotalRegen >= 3) {
      toast('🏆 레드 테러 누적 재생 토큰 3개 & 지하 잠복! 미션 05 승리!');
    } else {
      toast(`🕳️ 지하 잠복! 재생 토큰 +1 (현재 ${rt.rtRegenTokens}개 · 풀피 회복)`);
    }
  } else {
    rt.rtRetired = false;
    if (m.id === 5) {
      saveState();
      renderTracker();
      openM5CorneredPopup();
      return;
    }
    toast('🦂 지상 출현 (Emerge)! 이번 활성화 이동력 -2"');
  }
  saveState();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
}

function openM7WoundedBeastPopup(rtId, reasonHtml) {
  const rt = getOp(rtId, 'enemy');
  if (!rt) return;
  document.getElementById('tr-title').textContent = '🦂 부상당한 야수 (M07) · 최대 체력 감소!';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">${reasonHtml}</div>
    <div class="rule-alert text-center">
      <div style="font-size:11px;color:var(--muted);">현재 레드 테러 최대 체력</div>
      <div class="mono" style="font-size:22px;font-weight:900;color:var(--orange);">${rt.maxWounds} W</div>
    </div>
    <div id="m7-dice-area"></div>
    <div id="m7-btn-area">
      <button class="btn btn-red w-full" onclick="rollM7WoundedBeast('${rt.id}')">🎲 1D6 + 4 굴려서 최대 체력 깎기</button>
    </div>
  `;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function rollM7WoundedBeast(rtId) {
  const rt = getOp(rtId, 'enemy');
  if (!rt) return;
  const d = rollD6();
  const total = d + 4;
  const prevMax = rt.maxWounds;
  rt.maxWounds = Math.max(0, rt.maxWounds - total);
  rt.currentWounds = rt.maxWounds;
  saveState();
  renderTracker();

  const removable = (state.devlan.discard || []).filter(c => c !== 1 && c !== 13);
  const victoryHtml = rt.maxWounds <= 0
    ? `<div class="rule-alert-cyan text-center mt-2" style="border-color:var(--emerald);background:var(--emerald-bg);"><b style="color:var(--emerald);font-size:14px;">🏆 레드 테러 처치 완료! 영광스러운 캠페인 승리!</b></div>`
    : `
      <div class="card space-y-2 mt-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">🗑️ 추가 보상: 버린 카드 1장 영구 제거 (1·13번 제외)</div>
        <div id="m7-card-pick" class="flex gap-1" style="flex-wrap:wrap;">
          ${removable.length
            ? removable.map(c => `<button class="discard-chip ${c>=7?'rt':''}" onclick="removeM7CardAndClose(${c})">${c}번 제거</button>`).join('')
            : '<span style="font-size:11px;color:var(--dim);">제거할 수 있는 버린 카드가 없습니다.</span>'}
        </div>
      </div>`;

  document.getElementById('m7-dice-area').innerHTML = `
    <div class="dice-row">
      <div class="die die-crit die-anim"><span>${d}</span><span class="die-tag">1D6</span></div>
      <div class="die die-auto"><span>+4</span><span class="die-tag">기본</span></div>
      <div class="die die-hit"><span>-${total}</span><span class="die-tag">최대W</span></div>
    </div>
    <div class="text-center" style="font-size:13px;font-weight:900;color:#fff;">
      최대 체력: <span class="mono" style="color:var(--muted);">${prevMax}W</span> → <span class="mono" style="color:var(--red);">${rt.maxWounds}W</span> (새 최대치로 회복)
    </div>
    ${victoryHtml}
  `;
  document.getElementById('m7-btn-area').innerHTML = `
    <button class="btn btn-orange w-full" onclick="closeTriggerModal()">확인</button>
  `;
}

function removeM7CardAndClose(cardNum) {
  removeDiscardedCard(cardNum);
  closeTriggerModal();
}

function openM5CorneredPopup() {
  document.getElementById('tr-title').textContent = '🦂 궁지 (M05) · 지상 출현 2D6 체크';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">레드 테러가 지상 출현(Emerge)했습니다! (이번 활성화 이동력 -2")<br>2D6을 굴려 그 인치 이내에 플레이어 모델이 있으면 이번 활성화 <b>APL -1</b>!</div>
    <div id="m5-dice-area"></div>
    <div id="m5-btn-area">
      <button class="btn btn-orange w-full" onclick="rollM5Cornered()">🎲 2D6 거리 체크 굴리기</button>
    </div>
  `;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function rollM5Cornered() {
  const d1 = rollD6(), d2 = rollD6();
  const sum = d1 + d2;
  document.getElementById('m5-dice-area').innerHTML = `
    <div class="dice-row">
      <div class="die die-crit die-anim"><span>${d1}</span><span class="die-tag">D6</span></div>
      <div class="die die-crit die-anim"><span>${d2}</span><span class="die-tag">D6</span></div>
    </div>
    <div class="rule-alert-cyan text-center" style="font-size:13px;font-weight:800;">
      출현 위치에서 <span class="mono" style="color:var(--orange);font-size:16px;">${sum}" 이내</span>에 아군이 있다면 레드 테러 <b>APL -1</b>!
    </div>
  `;
  document.getElementById('m5-btn-area').innerHTML = `<button class="btn btn-emerald w-full" onclick="closeTriggerModal()">확인</button>`;
}

function rollM9HeroicDefiance() {
  const d = rollD6();
  const ruleTxt = d >= 5
    ? '5-6: 게임 종료까지 공격 모델 <b>APL +1</b> (모델당 1회) + <b>체력 +' + d + ' 회복</b>!'
    : (d >= 3
      ? '3-4: 공격 모델 즉시 <b>무료 3" 돌격/후퇴/이동</b> + <b>체력 +' + d + ' 회복</b>!'
      : '1-2: 다음 NPO 카드 1장 확인 후 버리거나 위/아래 배치 + <b>체력 +' + d + ' 회복</b>!');
  document.getElementById('m9-dice-area').innerHTML = `
    <div class="dice-row"><div class="die die-crit die-anim"><span>${d}</span><span class="die-tag">1D6</span></div></div>
    <div class="rule-alert text-center" style="font-size:12px;line-height:1.45;">🔥 ${ruleTxt}</div>
  `;
  document.getElementById('m9-btn-area').innerHTML = `<button class="btn btn-emerald w-full" onclick="closeTriggerModal()">확인</button>`;
}

function consumeRedTerrorRegen(id, endActivation = false) {
  const rt = getOp(id, 'enemy');
  if (!rt) return;
  if ((rt.rtRegenTokens || 0) > 0) {
    rt.rtRegenTokens -= 1;
    if (endActivation) {
      rt.ready = false;
      state.enemyActsLeft = Math.max(0, (state.enemyActsLeft || 1) - 1);
      if (state.enemyActsLeft === 0) { state.turnOwner = 'my'; clearDevlanActiveTarget(); }
      toast(`♻️ 재생 토큰 소모 & 레드 테러 턴 종료! (남은 토큰 ${rt.rtRegenTokens}개 · 이제 내 차례)`);
    } else {
      toast(`♻️ 재생 토큰 1개 소모 (남은 토큰 ${rt.rtRegenTokens}개)`);
    }
  } else if (rt.rtUnderground && rt.rtMode === 'lurk') {
    rt.rtMode = 'hunt';
    toast('🦂 재생 완료! 레드 테러가 HUNT 모드로 전환합니다!');
  }
  saveState();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
}


function renderDevlanDeckModal() {
  const m = getDevlanMission();
  const dv = state.devlan;
  document.getElementById('dvd-title').textContent = `M${m.code}. ${m.name} · NPO 덱`;
  const aliveTerm = state.teams.enemy.operatives.filter(o => o.isTermagant && o.currentWounds > 0).length;

  let specialHtml = '';
  if (m.specialDeck && m.specialDeck.type === 'search') {
    specialHtml = `<button class="btn btn-sm btn-ghost-cyan w-full" onclick="drawDevlanSideCard()">🔍 수색 카드 뽑기 (남은 ${dv.sideDeck.length}장)</button>`;
  } else if (m.specialDeck && m.specialDeck.type === 'ambush') {
    specialHtml = `<button class="btn btn-sm btn-ghost-orange w-full" onclick="drawDevlanSideCard()">⚠️ 매복 카드 뽑기 (남은 ${dv.sideDeck.length}장)</button>`;
  } else if (m.specialDeck && m.specialDeck.type === 'sense') {
    specialHtml = `<button class="btn btn-sm btn-ghost-red w-full" onclick="drawDevlanSideCard()">👁️ 전투 발생: 감지 카드 1장 덱에 추가 (남은 ${dv.sideDeck.length}장)</button>`;
  } else if (m.id === 8) {
    specialHtml = `
      <div class="card flex items-center justify-between" style="padding:10px;">
        <div>
          <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">☄️ 비콘 누적 피해 (목표 35)</div>
          <div class="mono" style="font-size:20px;font-weight:900;color:#fff;">${dv.beaconDamage || 0} / 35</div>
        </div>
        <div class="flex gap-1">
          <button class="btn btn-xs" onclick="adjustBeaconDmg(-1)">-1</button>
          <button class="btn btn-xs btn-ghost-orange" onclick="adjustBeaconDmg(5)">+5</button>
          <button class="btn btn-xs btn-orange" onclick="adjustBeaconDmg(1)">+1</button>
        </div>
      </div>`;
  }

  const lockBanner = devlanDrawLock ? `
    <div class="draw-lock-banner">
      <div class="flex-1">
        <b>${devlanForcedBy ? `⚡ [${esc(devlanForcedBy)}] 턴 종료 → 강제 1장 드로우 완료` : '🔒 1장 드로우 완료 (연속 뽑기 잠금)'}</b>
        <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">${devlanAutoCloseTimer ? '잠시 후 자동으로 닫힙니다. (상단 바에 결과 유지)' : '연속 드로우 방지를 위해 닫은 뒤 다시 열어주세요.'}</div>
      </div>
      <div class="flex gap-1 shrink-0">
        ${devlanAutoCloseTimer ? `<button class="btn btn-xs" onclick="stayInDevlanDeckModal()">창 유지</button>` : ''}
        <button class="btn btn-xs btn-emerald" onclick="closeDevlanDeckModal()">닫기</button>
      </div>
    </div>` : '';

  const targetType = dv.activeTargetType;
  const rtOp = state.teams.enemy.operatives.find(o => o.isRedTerror && o.currentWounds > 0);
  const devlanWhyTxt = targetType === 'red_terror'
    ? (rtOp && rtOp.rtMode === 'lurk'
        ? '레드 테러 현재 LURK(잠복) 모드 → 선공 교전 금지, 시야 이탈 후 지하 잠복 & 재생 토큰 확보 최우선'
        : '레드 테러 HUNT(사냥) 모드 → 최단 돌격 후 근접(Swallow Whole 치명 즉사) 우선 · 3" 내 집게 꼬리(Seek)')
    : (targetType === 'term_or_ripper'
        ? '터마건트(사격형: 사선+엄폐 사격 우선) 또는 리퍼 스웜(돌격형: 1" 돌격·Hidden Horrors 은신 활용) 선택 활성화'
        : (targetType === 'termagant'
            ? '터마건트(사격형 Marksman) → 유효 타겟 사격(Fleshborer) 최우선, 사격 후 엄폐 지형으로 이동'
            : '카드 1장을 뽑으면 앱이 활성화 대상과 증원 수량을 자동 결정하고, 테이블 이동·거리 측정은 플레이어가 수동 진행합니다.'));
  const devlanNpoExplainHtml = `
    <div class="npo-reason-box space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span style="font-weight:900;font-size:12px;color:#fff;">🧠 데블란 NPO 행동 이유 · 자동/수동 구분</span>
        <button class="btn btn-xs btn-orange shrink-0" style="min-height:26px;" onclick="closeDevlanDeckModal();openNpoGuideModal();">상황별 가이드 →</button>
      </div>
      <div style="font-size:11px;color:#fde68a;"><b>행동 이유:</b> ${esc(devlanWhyTxt)}</div>
      <div style="font-size:10.5px;color:#cbd5e1;line-height:1.45;">
        <span style="color:var(--cyan);font-weight:800;">🤖 앱 자동:</span> 1~13 덱 드로우 · 증원 주사위 · 방어/근접 AI 판정 · 활성화 대상 강조<br>
        <span style="color:var(--orange);font-weight:800;">✋ 테이블 수동:</span> 실제 미니어처 배치/이동 · 거리·LOS·엄폐 판정
      </div>
    </div>`;

  document.getElementById('dvd-body').innerHTML = `
    ${lockBanner}
    <div class="devlan-card-face space-y-2">
      <div class="flex items-center justify-between">
        <span class="badge badge-soft-red mono">남은 덱: ${dv.deck.length}장</span>
        <span class="badge mono">버린 더미: ${dv.discard.length}장${dv.removed.length ? ` · 제거 ${dv.removed.length}` : ''}</span>
      </div>
      ${dv.lastCard !== null ? `
        <div class="flex items-center gap-3 mt-2">
          <div class="devlan-num-pill mono">${dv.lastCard}</div>
          <div class="flex-1">
            <div style="font-weight:900;font-size:14px;color:#fff;">${esc(dv.lastResult ? dv.lastResult.title : '')}</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:3px;line-height:1.4;">${esc(dv.lastResult ? dv.lastResult.desc : '')}</div>
            ${dv.lastSpawnNote ? `<div class="badge badge-emerald mt-2">✅ ${esc(dv.lastSpawnNote)}</div>` : ''}
          </div>
        </div>
      ` : `<div class="text-center" style="padding:14px 0;color:var(--muted);font-size:12px;">[🃏 NPO 카드 뽑기]를 눌러 NPO 활성화를 결정하세요.</div>`}
      <div class="grid-2 mt-2">
        ${dv.m02RetiredRedraw && devlanDrawLock
          ? `<button class="btn btn-orange" onclick="unlockM02RetiredRedraw()">🔄 M02 퇴장 규칙: 1장 다시 뽑기</button>`
          : `<button class="btn btn-red" ${devlanDrawLock ? 'disabled' : ''} onclick="drawDevlanCard(false)">${devlanDrawLock ? '🔒 1장 뽑기 완료' : '🃏 NPO 카드 뽑기 (1장)'}</button>`
        }
        <button class="btn" onclick="reshuffleDevlanDeck(false)">🔄 덱 다시 셔플</button>
      </div>
    </div>

    ${devlanNpoExplainHtml}

    ${specialHtml}

    <div class="card space-y-2" style="padding:10px;">
      <div class="flex items-center justify-between">
        <span class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">수동 증원 &amp; 드롭존 (생존 터마건트 ${aliveTerm}/10)</span>
        <button class="btn btn-xs btn-ghost-cyan" onclick="rollRandomDropZone()">🎲 드롭존 (1~${m.dropZones})</button>
      </div>
      <div class="grid-3">
        <button class="btn btn-xs btn-ghost-orange" onclick="spawnDevlanUnit('termagant',1)">+ 터마건트 1</button>
        <button class="btn btn-xs btn-ghost-orange" onclick="spawnDevlanUnit('termagant', rollD3()+1)">+ D3+1 증원</button>
        <button class="btn btn-xs btn-ghost-red" onclick="spawnDevlanUnit('ripper',1)">+ 리퍼 스웜</button>
      </div>
    </div>

    <div class="card space-y-2" style="padding:10px;">
      <div class="flex items-center justify-between">
        <span class="mono" style="font-size:10px;color:var(--muted);font-weight:800;">버린 카드 더미 (클릭 시 영구 제거: M07/M08용)</span>
      </div>
      <div class="flex gap-1" style="flex-wrap:wrap;">
        ${dv.discard.length ? dv.discard.map(c => `<button class="discard-chip ${c>=7?'rt':''}" onclick="removeDiscardedCard(${c})">${c}</button>`).join('') : '<span style="font-size:11px;color:var(--dim);">아직 버려진 카드가 없습니다.</span>'}
      </div>
    </div>

    <div class="card space-y-2" style="padding:10px;font-size:11px;color:#cbd5e1;">
      <div class="flex items-center justify-between">
        <span style="font-weight:800;color:var(--orange);">📋 M${m.code} 핵심 요약</span>
        <button class="btn btn-xs btn-ghost-cyan" onclick="showDeckMap=!showDeckMap;renderDevlanDeckModal();">${showDeckMap?'🗺️ 맵 접기':'🗺️ 전술 맵 보기'}</button>
      </div>
      ${showDeckMap ? renderDevlanMapSvg(m.id) : ''}
      <div>• <b>전략:</b> ${esc(m.stratGambit)}</div>
      <div>• <b>액션:</b> ${esc(m.missionAction)}</div>
      <div style="color:var(--emerald);">• <b>승리:</b> ${esc(m.victory)}</div>
      <button class="btn btn-xs w-full mt-2" onclick="closeDevlanDeckModal();goToView('devlan');">🗺️ 다른 미션 선택 / 캠페인 분기 보기</button>
    </div>

    ${buildDevlanBranchSectionHtml()}
  `;
}

// ============================================================================
// 레드 테러 전용 전투·처치 반응 팝업 (Swallow Whole / Predator Lurk)
// ============================================================================
function openSwallowWholePopup(rtId, targetId, estRemWounds) {
  const rt = getOp(rtId, 'enemy');
  const target = getOp(targetId, 'my');
  if (!rt || !target) return;
  document.getElementById('tr-title').textContent = '🩸 통째로 삼키기 (Swallow Whole)!';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">
      레드 테러가 치명타로 타격했습니다!<br>
      1D6을 굴려 <b>${esc(target.name)}</b>의 남은 체력(예상 <b class="mono" style="color:var(--orange);">${estRemWounds}W</b>)보다 <b>높으면</b> 즉시 전투불능 + 레드 테러 체력 회복!
    </div>
    <div id="sw-dice-area"></div>
    <div id="sw-btn-area"><button class="btn btn-red w-full" onclick="rollSwallowWhole('${rt.id}','${target.id}',${estRemWounds})">🎲 통째로 삼키기 1D6 굴리기</button></div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}
function rollSwallowWhole(rtId, targetId, estRemWounds) {
  const rt = getOp(rtId, 'enemy');
  const target = getOp(targetId, 'my');
  if (!rt || !target) return;
  const d = rollD6();
  const swallowed = d > estRemWounds;
  document.getElementById('sw-dice-area').innerHTML = `
    <div class="dice-row"><div class="die ${swallowed?'die-crit':'die-miss'} die-anim"><span>${d}</span><span class="die-tag">1D6</span></div></div>
    <div class="rule-alert text-center" style="font-size:13px;font-weight:800;${swallowed?'border-color:var(--red);background:var(--red-bg);color:#fca5a5;':''}">
      ${swallowed ? `💀 삼켜졌습니다! (${d} > ${estRemWounds}W) ${esc(target.name)} 즉사 &amp; 레드 테러 +${d}W 회복!` : `🛡️ 버텨냈습니다! (${d} ≤ ${estRemWounds}W)`}
    </div>`;
  document.getElementById('sw-btn-area').innerHTML = swallowed
    ? `<button class="btn btn-red w-full" onclick="confirmSwallowWhole('${rt.id}','${target.id}',${d})">💀 즉사 &amp; 레드 테러 +${d}W 회복 적용</button>`
    : `<button class="btn btn-emerald w-full" onclick="closeTriggerModal()">확인 (전투 계속)</button>`;
}
function confirmSwallowWhole(rtId, targetId, healAmt) {
  const rt = getOp(rtId, 'enemy');
  const target = getOp(targetId, 'my');
  if (rt) rt.currentWounds = Math.min(rt.maxWounds, rt.currentWounds + healAmt);
  if (target) { target.currentWounds = 0; target.ready = false; target.remAp = 0; }
  saveState(); closeTriggerModal(); if (combat) closeCombatModal(); renderTracker();
  toast(`🩸 ${target ? target.name : '아군'} 통째로 삼켜짐! 레드 테러 +${healAmt}W 회복`);
  checkDevlanPredatorLurk(target ? target.name : '아군');
}

function checkDevlanPredatorLurk(fallenName) {
  if (state.appMode !== 'devlan') return;
  const m = getDevlanMission();
  if (m.id !== 2 && m.id !== 3) return;
  const rt = state.teams.enemy.operatives.find(o => o.isRedTerror && !o.rtUnderground && !o.rtRetired && o.rtMode === 'hunt');
  if (!rt) return;
  const ruleTitle = m.id === 2 ? '때를 기다리다 (Biding Its Time · M02)' : '변덕스러운 포식자 (Capricious Predator · M03)';
  const extraHint = m.id === 2 ? '<br><span style="color:var(--orange);">※ M02 특수: 이후 레드 테러가 지하로 잠복하면 이번 전투에서 영구 퇴장합니다!</span>' : '';
  document.getElementById('tr-title').textContent = `🦂 ${ruleTitle}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;"><b>${esc(fallenName)}</b>이(가) 전투불능이 되었습니다.<br>만약 <b>레드 테러</b>의 공격으로 쓰러졌다면, 레드 테러는 즉시 <b>LURK(잠복/후퇴) 모드</b>로 전환합니다!${extraHint}</div>
    <div class="grid-2">
      <button class="btn" onclick="closeTriggerModal()">터마건트/기타 처치</button>
      <button class="btn btn-orange" onclick="setRtLurkFromPredator('${rt.id}')">🕳️ 레드 테러 LURK 전환</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function setRtLurkFromPredator(rtId) {
  const rt = getOp(rtId, 'enemy');
  if (rt) { rt.rtMode = 'lurk'; saveState(); renderTracker(); toast('🕳️ 레드 테러 LURK 모드로 전환됨!'); }
  closeTriggerModal();
}

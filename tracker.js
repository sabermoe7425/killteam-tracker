/* ============================================================================
   KILL TEAM 3RD (KT24) v6.26 - 택티컬 운드표 & 조종 창 모듈 (tracker.js)
   3단계 운드표 / 폴드 양팀 분할 뷰 / 3탭 요원 조종 창 / 전략 페이즈 3단계 체크
   * 선행 로드 필수: data.js, app.js *
   ============================================================================ */

// ============================================================================
// 7. 3단계: 간소화된 택티컬 운드표 & 요원 터치 3탭 조종 창
// ============================================================================
function renderTracker() {
  syncTeamVpTotals();
  const tokBtn = document.getElementById('btn-token-hub');
  if (tokBtn && state.board) {
    const expSmokes = (state.board.smokes || []).filter(s => s.tpPlaced < state.tp).length;
    const critOp = getActiveCritOp();
    const mBadge = !critOp && state.appMode === 'killteam' ? ' <span class="badge badge-orange" style="padding:0 4px;">미선택</span>' : '';
    const sBadge = expSmokes > 0 ? ` <span class="badge badge-red" style="padding:0 4px;">${expSmokes}</span>` : '';
    tokBtn.innerHTML = `<span class="hide-mobile-sm"> 미션·점수</span>${mBadge}${sBadge}`;
  }
  const modeSub = document.getElementById('hud-mode-sub');
  const dvBar = document.getElementById('hud-devlan-bar');
  if (state.appMode === 'devlan') {
    const m = getDevlanMission();
    const dv = state.devlan;
    modeSub.textContent = `테러 온 데블란 // 미션 ${m.code}`;
    modeSub.style.color = '#fca5a5';
    dvBar.classList.remove('hidden');
    const lastSummary = dv.lastCard !== null
      ? `최근 [${dv.lastCard}] ${dv.lastResult ? dv.lastResult.title : ''}${dv.lastSpawnNote ? ` · ${dv.lastSpawnNote}` : ''}`
      : '내 요원 턴 종료 시 NPO 카드 1장 자동 드로우';
    dvBar.innerHTML = `
      <div class="flex items-center justify-between gap-2" style="background:rgba(239,68,68,0.13);border:1px solid rgba(239,68,68,0.48);border-radius:10px;padding:4px 8px;">
        <div class="flex items-center gap-1 flex-1" style="min-width:0;">
          <span class="badge badge-red mono shrink-0" style="font-size:9.5px;padding:1px 5px;">M${m.code}·덱${dv.deck.length}</span>
          ${m.id===5 ? `<span class="badge badge-orange mono shrink-0" style="font-size:9px;padding:1px 5px;">재생 ${dv.rtTotalRegen||0}/3</span>` : ''}
          ${m.id===8 ? `<span class="badge badge-orange mono shrink-0" style="font-size:9px;padding:1px 5px;">비콘 ${dv.beaconDamage||0}/35</span>` : ''}
          <span style="font-size:11px;color:#fde68a;font-weight:700;" class="truncate">${esc(lastSummary)}</span>
        </div>
        <button class="btn btn-xs btn-red shrink-0" style="min-height:26px;padding:2px 8px;" onclick="openDevlanDeckModal(false)">🃏 덱</button>
      </div>`;
    const mapSlot = document.getElementById('tracker-devlan-map-slot');
    if (mapSlot) {
      mapSlot.classList.remove('hidden');
      mapSlot.innerHTML = typeof renderDevlanTopMapPanelHtml === 'function' ? renderDevlanTopMapPanelHtml() : '';
    }
  } else {
    modeSub.textContent = '킬팀 // 2026 인가 작전';
    modeSub.style.color = 'var(--cyan)';
    dvBar.classList.add('hidden');
    const mapSlot = document.getElementById('tracker-devlan-map-slot');
    if (mapSlot) { mapSlot.classList.add('hidden'); mapSlot.innerHTML = ''; }
  }

  const turnBarEl = document.getElementById('hud-turn-bar');
  if (turnBarEl) turnBarEl.innerHTML = buildTurnBarHtml();

  const tpWrap = document.getElementById('hud-tp');
  const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
  tpWrap.innerHTML = Array.from({length:maxTp}, (_,i)=>i+1).map(n => {
    const cls = n === state.tp ? 'active' : (n < state.tp ? 'past' : '');
    return `<span class="tp-box ${cls}">${n}</span>`;
  }).join('');

  const dualActive = isUnfolded() && state.foldDualView !== false;
  const foldBtn = document.getElementById('btn-fold-layout');
  if (foldBtn) foldBtn.textContent = dualActive ? '⊞ 2열 집중' : '◫ 양팀 분할';
  updateGlobalUndoButton();
  const sortBtn = document.getElementById('btn-sort-ready');
  if (sortBtn) {
    sortBtn.className = 'btn btn-xs ' + (state.sortReadyFirst !== false ? 'btn-ghost-emerald' : '');
    sortBtn.textContent = state.sortReadyFirst !== false ? '⇅ 대기순' : '⇅ 원래순';
  }
  const cmpBtn = document.getElementById('btn-compact-cards');
  if (cmpBtn) {
    cmpBtn.className = 'btn btn-xs ' + (state.compactCards ? 'btn-ghost-orange' : '');
    cmpBtn.textContent = state.compactCards ? '▤ 간편 ON' : '▤ 간편';
  }
  const hudCmpBtn = document.getElementById('btn-hud-compact');
  if (hudCmpBtn) {
    hudCmpBtn.className = 'btn btn-sm ' + (state.compactCards ? 'btn-ghost-orange' : '');
  }

  document.getElementById('hud-single-controls').classList.toggle('hidden', dualActive);
  document.getElementById('tracker-single-wrap').classList.toggle('hidden', dualActive);
  document.getElementById('tracker-dual-wrap').classList.toggle('hidden', !dualActive);

  if (dualActive) {
    renderDualPane('my');
    renderDualPane('enemy');
    return;
  }

  const myOps = state.teams.my.operatives;
  const enOps = state.teams.enemy.operatives;
  const myAlive = myOps.filter(o => o.currentWounds > 0).length;
  const enAlive = enOps.filter(o => o.currentWounds > 0).length;

  document.getElementById('cnt-my').textContent = `${myAlive}/${myOps.length}`;
  document.getElementById('cnt-enemy').textContent = `${enAlive}/${enOps.length}`;
  document.getElementById('tab-enemy-label').textContent = state.npoMode ? 'NPO 적군' : '상대 킬팀';
  document.getElementById('tab-my').className = 'seg-btn' + (state.activeTeam === 'my' ? ' active-cyan' : '');
  document.getElementById('tab-enemy').className = 'seg-btn' + (state.activeTeam === 'enemy' ? ' active-orange' : '');

  const team = state.teams[state.activeTeam];
  const vpInfo = getTeamScoreBreakdown(state.activeTeam);
  document.getElementById('val-cp').textContent = team.cp;
  document.getElementById('val-vp').textContent = vpInfo.total;
  const vpSubEl = document.getElementById('val-vp-sub');
  if (vpSubEl) vpSubEl.textContent = `핵${vpInfo.crit}·전${vpInfo.tac}·처${vpInfo.kill}`;
  document.getElementById('hud-team-name').innerHTML = `${getFactionIconHtml(team.factionId, true)}${esc(team.label)} (${team.operatives.length}명)`;
  document.getElementById('hud-faction-banner').innerHTML = buildFactionBannerHtml(team, state.activeTeam) + (typeof buildActivePloysStripHtml === 'function' ? buildActivePloysStripHtml(state.activeTeam) : '');

  renderOperatives();
}

function renderDualPane(teamKey) {
  const team = state.teams[teamKey];
  const alive = team.operatives.filter(o => o.currentWounds > 0).length;
  const isMy = teamKey === 'my';
  const titleTag = isMy ? '내 킬팀' : (state.npoMode ? 'NPO 적군' : '상대 킬팀');
  const headEl = document.getElementById(`dual-head-${teamKey}`);
  const listEl = document.getElementById(`dual-list-${teamKey}`);

  headEl.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-1 flex-1" style="min-width:0;">
        <span class="badge ${isMy ? 'badge-cyan' : 'badge-orange'}">${titleTag}</span>
        <span style="font-weight:900;font-size:14px;color:#fff;" class="truncate">${getFactionIconHtml(team.factionId, true)}${esc(team.label)}</span>
        <span class="badge mono">${alive}/${team.operatives.length}</span>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button class="btn btn-xs btn-ghost-red" onclick="openAoeWoundModal('${teamKey}')" title="폭발·격류·오라 광역 체력 정산">광역</button>
        ${isMy ? `<button class="btn btn-xs ${state.compactCards?'btn-ghost-orange':''}" onclick="toggleCompactCards()" title="간편 카드 모드 전환">▤ 간편</button>` : ''}
        <button class="btn btn-xs" onclick="state.matchFlow='single_edit';state.pickerTarget='${teamKey}';goToView('factions');">변경</button>
        <button class="btn btn-xs btn-ghost-cyan" onclick="openOpModal('','${teamKey}')">+ 모델</button>
      </div>
    </div>
    <div class="grid-2">
      <div class="flex items-center justify-between" style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:3px;">
        <button class="btn btn-xs" style="width:32px;height:32px;padding:0;font-size:15px;" onclick="adjustRes('cp',-1,'${teamKey}')">-</button>
        <div class="text-center mono"><span style="font-size:9px;color:var(--orange);font-weight:800;">CP </span><b style="font-size:15px;color:#fff;">${team.cp}</b></div>
        <button class="btn btn-xs" style="width:32px;height:32px;padding:0;font-size:15px;color:var(--orange);" onclick="adjustRes('cp',1,'${teamKey}')">+</button>
      </div>
      <div class="flex items-center justify-between" style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:3px;">
        <button class="btn btn-xs" style="width:32px;height:32px;padding:0;font-size:15px;" onclick="adjustRes('vp',-1,'${teamKey}')">-</button>
        <button type="button" class="text-center mono" style="background:transparent;padding:0 2px;" onclick="openTokenHub('score')" title="점수판 열기">
          <div style="font-size:8px;color:var(--muted);">핵${getTeamScoreBreakdown(teamKey).crit}·전${getTeamScoreBreakdown(teamKey).tac}·처${getTeamScoreBreakdown(teamKey).kill}</div>
          <div><span style="font-size:9px;color:var(--cyan);font-weight:800;">VP </span><b style="font-size:15px;color:#fff;">${getTeamScoreBreakdown(teamKey).total}</b></div>
        </button>
        <button class="btn btn-xs" style="width:32px;height:32px;padding:0;font-size:15px;color:var(--cyan);" onclick="adjustRes('vp',1,'${teamKey}')">+</button>
      </div>
    </div>
    ${buildFactionBannerHtml(team, teamKey)}
    ${typeof buildActivePloysStripHtml === 'function' ? buildActivePloysStripHtml(teamKey) : ''}
  `;

  if (!team.operatives.length) {
    listEl.innerHTML = `
      <div class="card text-center" style="padding:28px 12px;border-style:dashed;">
        <div style="font-size:13px;font-weight:800;color:var(--muted);">배치된 모델 없음</div>
        <div class="flex justify-center gap-2 mt-3">
          <button class="btn btn-sm btn-orange" onclick="state.pickerTarget='${teamKey}';goToView('factions')">킬팀 선택</button>
          <button class="btn btn-sm" onclick="openOpModal('','${teamKey}')">+ 추가</button>
        </div>
      </div>`;
  } else {
    const sortedOps = getSortedOperatives(team.operatives, teamKey);
    listEl.innerHTML = sortedOps.map(op => buildOperativeCardHtml(op, team, teamKey)).join('');
  }
}

function renderOptionSummaryBar(opt, kind, emptyHint) {
  const summaries = (typeof FACTION_OPTION_SUMMARIES !== 'undefined') ? FACTION_OPTION_SUMMARIES : {};
  if (opt && summaries[opt]) {
    return `
      <div class="faction-summary-bar clickable" onclick="openRulePopup('${kind}','${jsStr(opt)}',event)" title="터치하여 상세 룰 보기">
        <span class="flex-1" style="min-width:0;"><b>${esc(opt)}:</b> ${esc(summaries[opt])}</span>
        <span class="badge badge-orange shrink-0">설명 ?</span>
      </div>`;
  }
  return `
    <div class="faction-summary-bar" style="color:var(--muted);border-color:var(--border);">
      <span>${esc(emptyHint)}</span>
    </div>`;
}

function buildFactionBannerHtml(team, teamKey) {
  if (team.factionId === 'nemesis_claw') {
    const presc = team.prescience || 0;
    const atkRem = getTpUsed(team, 'nc_prescience_atk') ? 0 : 1;
    const defRem = getTpUsed(team, 'nc_prescience_def') ? 0 : 1;
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(99,102,241,0.16);border:1px solid rgba(99,102,241,0.5);border-radius:10px;padding:5px 8px;">
        <div class="flex items-center gap-1" style="flex-wrap:wrap;">
          <button type="button" class="rule-pill rule-pill-purple" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','예지',event)">${ktFactionTokenSvg('nc_prescience', 16)}<span>예지 ${presc}pt ?</span></button>
          <button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','어둠의 장막',event)">어둠의 장막 ?</button>
          <span class="mono" style="font-size:10px;color:#cbd5e1;">통찰 ${atkRem}/1 · 흉조 ${defRem}/1</span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustPrescience('${teamKey}',-1)">-</button>
          <button class="btn btn-xs btn-ghost-cyan" style="min-height:26px;padding:2px 6px;" onclick="rerollPrescienceD3('${teamKey}')">D3</button>
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustPrescience('${teamKey}',1)">+</button>
        </div>
      </div>`;
  } else if (team.factionId === 'death_korps') {
    const orders = ['조준', '돌격', '엄폐', '고정'];
    return `
      <div>
        <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
          <button type="button" class="badge badge-emerald" style="cursor:pointer;display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','근위병 명령',event)">${ktFactionTokenSvg('dk_order', 15)}<span>명령 ?</span></button>
          ${orders.map(o => `<button class="status-chip ${team.ruleOption===o?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(o)}','${teamKey}')">${esc(o)}</button>`).join('')}
        </div>
        ${renderOptionSummaryBar(team.ruleOption, 'trait', '근위병 명령을 선택하면 1줄 효과 요약이 바로 표시됩니다.')}
      </div>`;
  } else if (team.factionId === 'angels_of_death') {
    const aTacs = typeof getAodActiveTactics === 'function' ? getAodActiveTactics(team) : [];
    if (aTacs.length) {
      const pri = aTacs[0];
      const sec = aTacs[1] || '';
      const sumParts = aTacs.map(t => {
        const s = (typeof FACTION_OPTION_SUMMARIES !== 'undefined' && FACTION_OPTION_SUMMARIES[t]) || '';
        return s ? `${t}: ${s}` : t;
      }).join(' · ');
      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between gap-2" style="background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.55);border-radius:10px;padding:5px 8px;">
            <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
              <button type="button" class="rule-pill rule-pill-orange" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','${jsStr(pri)}',event)">${ktFactionTokenSvg('aod_tactic', 15)}<span>주: ${esc(pri)} ?</span></button>
              ${sec ? `<button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','${jsStr(sec)}',event)">보조: ${esc(sec)} ?</button>` : ''}
            </div>
            <button type="button" class="btn btn-xs btn-ghost-cyan shrink-0" style="min-height:26px;" onclick="useAdaptiveTacticsShortcut('${teamKey}')">적응 전술(-1CP)</button>
          </div>
          <div style="font-size:10.5px;color:#cbd5e1;padding:0 4px;">${esc(sumParts)}</div>
        </div>`;
    }
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(245,158,11,0.12);border:1px dashed rgba(245,158,11,0.55);border-radius:10px;padding:6px 9px;">
        <button type="button" class="badge badge-orange" style="cursor:pointer;" onclick="openRulePopup('trait','아스타르테스',event)">챕터 전술 미선택 (8종 중 주+보조 2종)</button>
        <button type="button" class="btn btn-xs btn-orange shrink-0" style="min-height:26px;" onclick="openFactionLockModal('${teamKey}')">2종 선택 →</button>
      </div>`;
  } else if (team.factionId === 'deathwatch') {
    const sia = ['폭발 1"', '궤멸 1', '살상 5+', '결정적 관통 1', '파쇄', '중상'];
    const siaMax = (team.ammoReserveTp === state.tp) ? 2 : 1;
    const rem = Math.max(0, siaMax - getTpUsed(team, 'dw_sia'));
    return `
      <div>
        <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
          <button type="button" class="badge badge-cyan" style="cursor:pointer;display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','베테랑 아스타르테스',event)">${ktFactionTokenSvg('dw_sia', 15)}<span>SIA (${rem}/${siaMax}) ?</span></button>
          ${sia.map(s => `<button class="status-chip ${team.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${jsStr(s)}','${teamKey}')">${esc(s)}</button>`).join('')}
        </div>
        ${renderOptionSummaryBar(team.ruleOption, 'weapon', '특수 탄약(SIA)을 고르면 1줄 효과 요약이 표시됩니다 (턴당 1회).')}
      </div>`;
  } else if (team.factionId === 'kasrkin') {
    const skills = typeof KASRKIN_MARTIAL_SKILLS !== 'undefined' ? KASRKIN_MARTIAL_SKILLS : ['화력 집중 (중상)', '신속 기동 (이동+1")', '냉철한 의지 (피해-1)', '카디아를 위하여 (근접+1)'];
    const activeSkills = typeof getKasrkinActiveSkills === 'function' ? getKasrkinActiveSkills(team) : [];
    const sgtAlive = typeof isKasrkinSergeantAlive === 'function' ? isKasrkinSergeantAlive(team) : false;
    const maxSkills = sgtAlive ? 2 : 1;
    const sumHtml = activeSkills.length
      ? `<div class="option-summary-bar" style="flex-wrap:wrap;gap:4px;">${activeSkills.map(s => {
          const desc = (typeof FACTION_OPTION_SUMMARIES !== 'undefined' && FACTION_OPTION_SUMMARIES[s]) || s;
          return `<button type="button" class="rule-pill rule-pill-cyan" style="font-size:10px;" onclick="openRulePopup('trait','${jsStr(s)}',event)">${esc(s)}: ${esc(desc)} ?</button>`;
        }).join('')}</div>`
      : `<div class="option-summary-bar empty">무술 숙련을 최대 ${maxSkills}종까지 선택할 수 있습니다${sgtAlive ? ' (서전트 생존 +1 적용)' : ' (서전트 부재 · 1종 제한)'}.</div>`;
    return `
      <div>
        <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
          <button type="button" class="badge badge-emerald shrink-0" style="cursor:pointer;display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','베테랑 지휘(숙련+1)',event)">${ktFactionTokenSvg('ks_skill', 15)}<span>무술 숙련 ${activeSkills.length}/${maxSkills}${sgtAlive?' (서전트+1)':''} ?</span></button>
          ${skills.map(s => `<button class="status-chip ${activeSkills.includes(s)?'on-orange':''}" onclick="toggleKasrkinSkill('${jsStr(s)}','${teamKey}')">${esc(s)}</button>`).join('')}
        </div>
        ${sumHtml}
      </div>`;
  } else if (team.factionId === 'murderwing') {
    const dp = team.damnationPts || 1;
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(147,51,234,0.16);border:1px solid rgba(147,51,234,0.55);border-radius:10px;padding:5px 8px;">
        <div class="flex items-center gap-1" style="flex-wrap:wrap;">
          <button type="button" class="rule-pill rule-pill-purple" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','저주의 길',event)">${ktFactionTokenSvg('mw_damnation', 16)}<span>저주 ${dp}pt (1D6&gt;${dp}) ?</span></button>
          <button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','점프 팩',event)">점프 팩 ?</button>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustDamnationPts('${teamKey}',-1)">-</button>
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustDamnationPts('${teamKey}',1)">+</button>
        </div>
      </div>`;
  } else if (team.factionId === 'celestian_insidiants') {
    const hasRelic = typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(team, 'ci_e1');
    const relCan = hasRelic && typeof canUseTeamEquip === 'function' && canUseTeamEquip(team, 'ci_e1');
    const relItem = hasRelic && Array.isArray(team.equip) ? team.equip.find(e => e.id === 'ci_e1') : null;
    const relUsedTp = !!(team.tpEquipUsed && team.tpEquipUsed.ci_e1 >= 1);
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(225,29,72,0.14);border:1px solid rgba(225,29,72,0.5);border-radius:10px;padding:5px 8px;">
        <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
          <button type="button" class="rule-pill rule-pill-red" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','고무됨',event)">${ktFactionTokenSvg('ci_inspiring', 16)}<span>고무·순교 ?</span></button>
          <button type="button" class="rule-pill rule-pill-purple" onclick="openRulePopup('trait','마녀 사냥꾼의 무기',event)">사이킥 면역 ?</button>
        </div>
        ${hasRelic ? `<span class="badge ${relCan?'badge-emerald':'badge-soft-red'} mono shrink-0">성유물 ${relItem?relItem.count:0}/2${relUsedTp?'·TP완료':''}</span>` : '<span class="badge mono shrink-0">성유물 미장착</span>'}
      </div>`;
  } else if (team.factionId === 'spectre_squad') {
    const fc = team.fieldcraft || 0;
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(5,150,105,0.16);border:1px solid rgba(5,150,105,0.55);border-radius:10px;padding:5px 8px;">
        <button type="button" class="rule-pill rule-pill-emerald" style="display:inline-flex;align-items:center;gap:4px;" onclick="openRulePopup('trait','정예 야전술',event)">${ktFactionTokenSvg('sp_fieldcraft', 16)}<span>야전술 ${fc}pt · 위장 망토 ?</span></button>
        <div class="flex items-center gap-1 shrink-0">
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustFieldcraft('${teamKey}',-1)">-</button>
          <button class="btn btn-xs btn-ghost-emerald" style="min-height:26px;padding:2px 6px;" onclick="resetFieldcraftForTp('${teamKey}')">↺TP</button>
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustFieldcraft('${teamKey}',1)">+</button>
        </div>
      </div>`;
  } else if (team.factionId === 'tempestus_aquilons') {
    const aq = getAquilonDropStats(team);
    const tpWarn = (state.tp === 1 && aq.tp1NeedMore > 0)
      ? `TP1 +${aq.tp1NeedMore}명 착지 필요`
      : ((state.tp === 2 && aq.airAlive > 0)
        ? `TP2 전원 착지 필수`
        : (aq.airAlive === 0 ? '전원 지상 전개' : `마커 ${aq.markersNow}개`));
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(6,182,212,0.12);border:1px solid ${((state.tp===2 && aq.airAlive>0) || (state.tp===1 && aq.tp1NeedMore>0)) ? 'rgba(245,158,11,0.65)' : 'rgba(6,182,212,0.5)'};border-radius:10px;padding:5px 8px;">
        <button type="button" class="rule-pill rule-pill-cyan" style="display:inline-flex;align-items:center;gap:4px;min-width:0;" onclick="openRulePopup('trait','강하 투입',event)">${ktFactionTokenSvg('aq_drop', 15)}<span class="truncate">지상 ${aq.groundAlive} · 공중 ${aq.airAlive} · ${tpWarn}</span></button>
        <button type="button" class="btn btn-xs btn-cyan shrink-0" style="min-height:26px;padding:2px 8px;" onclick="openAquilonDeployModal('${teamKey}')">배치 설정</button>
      </div>`;
  } else if (team.factionId === 'legionaries') {
    const cnts = {};
    (team.operatives || []).forEach(o => { if (o.chaosMark) cnts[o.chaosMark] = (cnts[o.chaosMark] || 0) + 1; });
    const summary = Object.entries(cnts).map(([id, n]) => {
      const m = typeof getChaosMarkInfo === 'function' ? getChaosMarkInfo(id) : null;
      return m ? `${m.name}${n}` : `${id}${n}`;
    }).join(' · ');
    return `<button type="button" class="badge badge-soft-red w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','카오스의 낙인',event)"><span style="display:inline-flex;align-items:center;gap:5px;">${ktFactionTokenSvg('leg_mark', 16)}<span>${team.ruleOptionLocked ? '[잠금] ' : ''}낙인: ${summary || '미지정'}</span></span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (team.factionId === 'plague_marines') {
    return `<button type="button" class="badge badge-emerald w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','역겨운 강인함',event)"><span style="display:inline-flex;align-items:center;gap:5px;">${ktFactionTokenSvg('pm_poison', 16)}<span>역겨운 강인함(피해3+ 4+경감) · 독성</span></span><span style="opacity:0.85;">설명 ?</span></button>`;
  } else if (team.factionId === 'exaction_squad') {
    const hasMastiff = (team.operatives || []).some(o => o && o.currentWounds > 0 && typeof isMastiffOp === 'function' && isMastiffOp(o));
    const pats = typeof getExMastiffPatterns === 'function' ? getExMastiffPatterns(team) : [];
    const patList = typeof EX_MASTIFF_PATTERNS !== 'undefined' ? EX_MASTIFF_PATTERNS : [];
    const mastiffRow = hasMastiff ? `
      <div class="flex items-center gap-1 mt-1" style="overflow-x:auto;padding-bottom:2px;">
        <span class="badge badge-orange shrink-0">군견 패턴 ${pats.length}/2</span>
        ${patList.map(p => `<button type="button" class="status-chip ${pats.includes(p.id)?'on-orange':''}" onclick="toggleExMastiffPattern('${p.id}','${teamKey}')">${esc(p.label)}</button>`).join('')}
      </div>` : '';
    return `<div><button type="button" class="badge badge-cyan w-full" style="justify-content:space-between;padding:6px 10px;cursor:pointer;" onclick="openRulePopup('trait','무자비한 효율',event)"><span style="display:inline-flex;align-items:center;gap:5px;">${ktFactionTokenSvg('ex_nuncio', 16)}<span>무자비한 효율(근접 사격) · 정의의 표식(맹공) · 방패 SV 3+</span></span><span style="opacity:0.85;">설명 ?</span></button>${mastiffRow}</div>`;
  } else if (teamKey === 'enemy' && state.npoMode) {
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.5);border-radius:10px;padding:5px 9px;">
        <span style="font-size:11px;font-weight:800;color:#fca5a5;" class="truncate">NPO AI 활성 · 자동 방어/근접 대응</span>
        <button type="button" class="btn btn-xs btn-ghost-orange shrink-0" style="min-height:26px;" onclick="openNpoGuideModal()">자동/수동·이유</button>
      </div>`;
  } else if (typeof renderExtraFactionRuleBanner === 'function') {
    return renderExtraFactionRuleBanner(team, teamKey);
  }
  return '';
}

function setFactionRuleOption(opt, teamKey = state.activeTeam) {
  const t = state.teams[teamKey];
  if (!t) return;
  t.ruleOption = (t.ruleOption === opt) ? '' : opt;
  saveState();
  renderTracker();
}

function renderOperatives() {
  if (isUnfolded() && state.foldDualView !== false) {
    renderDualPane('my');
    renderDualPane('enemy');
    return;
  }
  const team = state.teams[state.activeTeam];
  const listEl = document.getElementById('op-list');
  const emptyEl = document.getElementById('empty-box');
  if (!team.operatives.length) {
    listEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');
  const sortedOps = getSortedOperatives(team.operatives, state.activeTeam);
  listEl.innerHTML = sortedOps.map(op => buildOperativeCardHtml(op, team, state.activeTeam)).join('');
}

// 요구사항 ①: 간소화된 요원 로스터 카드 (현황 표기 중심 · 하단 -1W/+1W/턴종료/조종 버튼 바 완전 삭제 · 터치 시 조종 창)
function buildOperativeCardHtml(op, team, teamKey) {
  const dead = op.currentWounds <= 0;
  const injured = !dead && op.currentWounds < (op.maxWounds / 2);
  const pct = Math.max(0, Math.min(100, Math.round((op.currentWounds / op.maxWounds) * 100)));
  const hpCls = dead ? 'hp-dead' : (injured ? 'hp-low' : (pct <= 70 ? 'hp-mid' : 'hp-ok'));
  const turnLocked = !dead && isTeamTurnLocked(teamKey);
  const npoHighlighted = isDevlanNpoHighlighted(op, teamKey);
  const npoStandby = isDevlanNpoStandby(op, teamKey);
  const inProgress = isOpInProgress(op, teamKey);
  const orderCls = !dead && !inProgress && !npoHighlighted && !injured
    ? (op.order === 'engage' ? ' card-order-engage' : ' card-order-conceal')
    : '';
  const cardCls = (dead ? 'card-dead' : (inProgress ? 'card-in-progress' : (npoHighlighted ? 'card-npo-active' : (injured ? 'card-injured' : (!op.ready ? 'card-expended' : '')))))
    + orderCls
    + (turnLocked ? ' card-turn-locked' : '')
    + (npoStandby ? ' card-npo-standby' : '')
    + (state.compactCards ? ' card-compact' : '');
  const maxAp = getMaxAp(op);
  const remAp = dead ? 0 : getRemAp(op);
  const tr = op.triggers || {};

  const apPips = Array.from({ length: maxAp }, (_, i) => `<span class="ap-pip ${i < remAp ? '' : 'spent'}"></span>`).join('');

  // 실시간 상태(전면 강조) vs 고정 패시브 특성(요약 칩으로 분리)
  const livePills = [];
  const passiveTraits = [];

  if (injured) {
    const injLabel = tr.ignoreInj ? '부상 무시' : '부상 (-1명중/-2"M)';
    livePills.push(`<button type="button" class="kt-common-tok ${tr.ignoreInj ? 'kt-tok-cover' : 'kt-tok-inj'}" style="cursor:pointer;" onclick="openRulePopup('trait','${tr.ignoreInj ? '부상 무시' : '부상'}',event)">${ktTokenSvg('injured', 18)}<span>${injLabel}</span></button>`);
  }
  if (dead) livePills.push(`<span class="badge pill-live-status">무력화</span>`);
  if (state.appMode === 'devlan' && teamKey === 'my' && state.devlan && Array.isArray(state.devlan.escapedAllyIds) && state.devlan.escapedAllyIds.includes(op.id)) {
    livePills.push(`<span class="badge pill-live-status badge-emerald">도주 완료</span>`);
  }
  if (state.appMode === 'devlan' && teamKey === 'my' && state.devlan && Array.isArray(state.devlan.m3ScannedOpIds) && state.devlan.m3ScannedOpIds.includes(op.id)) {
    livePills.push(`<span class="kt-common-tok kt-tok-cover">${ktTokenSvg('detected', 17)}<span>스캔 마커</span></span>`);
  }
  if (op.statusTags && op.statusTags.cover) livePills.push(`<button type="button" class="kt-common-tok kt-tok-cover" style="cursor:pointer;" onclick="openRulePopup('trait','엄폐',event)">${ktTokenSvg('cover', 18)}<span>엄폐</span></button>`);
  if (op.statusTags && op.statusTags.vantage) livePills.push(`<button type="button" class="kt-common-tok kt-tok-vantage" style="cursor:pointer;" onclick="openRulePopup('trait','고지',event)">${ktTokenSvg('vantage', 18)}<span>고지</span></button>`);
  if (op.statusTags && op.statusTags.guard) livePills.push(`<button type="button" class="kt-common-tok kt-tok-guard" style="cursor:pointer;" onclick="openRulePopup('trait','엄호 중',event)">${ktTokenSvg('guard', 18)}<span>엄호</span></button>`);
  if (op.statusTags && op.statusTags.stunned) {
    const visorImmune = team.factionId === 'exaction_squad' && typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(team, 'ex_e4');
    livePills.push(`<button type="button" class="kt-common-tok ${visorImmune?'kt-tok-cover':'kt-tok-stun'}" style="cursor:pointer;" onclick="openRulePopup('trait','혼미',event)">${ktTokenSvg('stun', 18)}<span>${visorImmune?'혼미·면역':'혼미 -1AP'}</span></button>`);
  }
  if (op.hasGrislyTrophy && typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(team, 'nc_e1')) {
    livePills.push(`<span class="status-tok status-tok-red">${ktFactionTokenSvg('nc_trophy', 15)}<span>트로피 -1ATK</span></span>`);
  }
  if (team.factionId === 'legionaries' && typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(team, 'leg_e2') && team.wardedArmourTp === state.tp && team.wardedArmourOpId === op.id) {
    livePills.push(`<span class="status-tok status-tok-cyan">${ktFactionTokenSvg('leg_ward', 15)}<span>수호갑옷 SV2+</span></span>`);
  }
  if (op.statusTags && op.statusTags.poisoned) livePills.push(`<button type="button" class="status-tok status-tok-purple" style="cursor:pointer;" onclick="openRulePopup('trait','독성',event)">${ktFactionTokenSvg('pm_poison', 15)}<span>독성</span></button>`);
  if (op.statusTags && op.statusTags.carrying) livePills.push(`<button type="button" class="kt-common-tok kt-tok-carry" style="cursor:pointer;" onclick="openRulePopup('trait','마커 운반',event)">${ktTokenSvg('carry', 18)}<span>운반</span></button>`);
  if (op.statusTags && op.statusTags.aura) livePills.push(`<button type="button" class="status-tok status-tok-purple" style="cursor:pointer;" onclick="openRulePopup('trait','오라 활성',event)">${ktFactionTokenSvg('aura', 15)}<span>오라</span></button>`);
  if (op.counteracted) livePills.push(`<button type="button" class="kt-common-tok kt-tok-counteract" style="cursor:pointer;" onclick="openRulePopup('trait','대응 완료',event)">${ktTokenSvg('counteract', 18)}<span>대응 완료</span></button>`);

  if (team.factionId === 'tempestus_aquilons') {
    const lbl = op.dropped ? '강하 완료' : '공중 대기';
    livePills.push(`<button type="button" class="rule-pill pill-live-status ${op.dropped ? 'rule-pill-cyan' : ''}" onclick="openRulePopup('trait','${op.dropped ? '강하 완료' : '공중 대기'}',event)">${ktFactionTokenSvg('aq_drop', 15)}<span>${lbl}</span></button>`);
    if (op.dropped && op.dropObscuredTp === state.tp) {
      livePills.push(`<button type="button" class="status-tok status-tok-purple" style="cursor:pointer;" onclick="openRulePopup('trait','강하 투입',event)"><span>착지 차폐</span></button>`);
    }
  }
  if (op.chaosMark && typeof getChaosMarkInfo === 'function') {
    const mk = getChaosMarkInfo(op.chaosMark);
    if (mk) livePills.push(`<span class="badge pill-live-status" style="border-color:${mk.color}88;color:${mk.color};">${ktFactionTokenSvg('leg_mark', 14)}<span>${mk.name}</span></span>`);
  }
  if (op.statusTags && op.statusTags.marked) {
    livePills.push(`<span class="badge pill-live-status badge-cyan">${ktFactionTokenSvg('ex_mark', 15)}<span>정의의 표식</span></span>`);
  }
  if (op.statusTags && op.statusTags.suspicion) {
    livePills.push(`<span class="badge pill-live-status badge-orange">${ktFactionTokenSvg('suspicion', 15)}<span>의심 토큰</span></span>`);
  }
  if (op.statusTags && op.statusTags.detected) {
    livePills.push(`<span class="kt-common-tok kt-tok-cover">${ktTokenSvg('detected', 17)}<span>탐지됨</span></span>`);
  }
  if (op.ammoCacheTp === state.tp) {
    livePills.push(`<span class="kt-common-tok kt-tok-guard">${ktTokenSvg('ammo', 17)}<span>탄약 보급 (재굴림)</span></span>`);
  }
  if (team.factionId === 'celestian_insidiants' && op.inspiring) {
    livePills.push(`<button type="button" class="rule-pill pill-live-status rule-pill-orange" onclick="openRulePopup('trait','고무됨',event)">${ktFactionTokenSvg('ci_inspiring', 15)}<span>고무됨</span></button>`);
  }
  if (typeof appendExtraFactionOpPills === 'function') {
    appendExtraFactionOpPills(op, team, teamKey, livePills);
  }
  if (op.isRedTerror) {
    livePills.push(`<span class="badge pill-live-status ${op.rtMode==='hunt'?'badge-orange':'badge-purple'}">${ktFactionTokenSvg(op.rtMode==='hunt'?'rt_hunt':'rt_lurk', 14)}<span>${op.rtMode==='hunt'?'HUNT':'LURK'}</span></span>`);
    livePills.push(`<span class="badge pill-live-status ${op.rtUnderground?'badge-cyan':'badge-soft-red'}">${op.rtUnderground?'지하':'지상'}</span>`);
    if ((op.rtRegenTokens || 0) > 0) livePills.push(`<span class="badge pill-live-status badge-orange">${ktFactionTokenSvg('rt_regen', 14)}<span>재생 ${op.rtRegenTokens}</span></span>`);
  }
  if (tr.isMedic) {
    livePills.push(`<button type="button" class="rule-pill pill-live-status ${tr.medicUsed?'':'rule-pill-emerald'}" onclick="openRulePopup('trait','메딕!',event)">메딕! ${tr.medicUsed?'(소진)':'(대기)'}</button>`);
  }

  if (tr.fnp > 0) passiveTraits.push(`FNP ${tr.fnp}+`);
  if (tr.dr > 0) passiveTraits.push(`피해 경감 -${tr.dr}`);
  if (tr.deathCheck) passiveTraits.push('사망 체크');
  (tr.tags || []).forEach(tg => {
    if (!['FNP 5+','피해 경감 -1','메딕!'].includes(tg) && !passiveTraits.includes(tg)) {
      passiveTraits.push(tg);
    }
  });

  const npoBannerHtml = npoHighlighted ? `
    <div class="npo-active-banner">
      <span>이번 차례 운용 대상${state.enemyActsLeft > 1 ? ` (${state.enemyActsLeft}명 남음)` : ''}</span>
      ${state.devlan.activeCardBuff ? `<button type="button" class="badge badge-orange" style="cursor:pointer;" onclick="openDevlanCardBuffPopup('${jsStr(state.devlan.activeCardBuff)}','${jsStr(op.name)}',event)">${esc(state.devlan.activeCardBuff)} ⓘ</button>` : '<span class="badge badge-red">이동/공격 필요</span>'}
    </div>` : '';

  const markerColor = op.markerColor || '';
  const markerTag = op.markerTag || '';
  const markerBadgeHtml = (markerColor || markerTag)
    ? (markerTag
        ? `<span class="model-tag-pill" style="${markerColor ? `border-color:${markerColor};` : ''}">${markerColor ? `<span class="model-dot" style="width:9px;height:9px;background:${markerColor};color:${markerColor};"></span>` : ''}${esc(markerTag)}</span>`
        : `<span class="model-dot" style="background:${markerColor};color:${markerColor};" title="모델 식별 색상"></span>`)
    : '';

  const pKey = resolveOperativePortraitKey(op, team);
  const statusShortBadge = op.counteracting
    ? `<span class="badge badge-orange" style="border-color:var(--orange);">반격 (${remAp}AP)</span>`
    : (inProgress
        ? `<span class="badge badge-cyan" style="border-color:var(--cyan);">행동 중 (${remAp}AP)</span>`
        : `<span class="badge ${op.ready?'badge-emerald':''}">${op.ready?'● 준비':'✓ 소진'}</span>`);

  // 간편 카드 모드 (다수 팩션 2줄 압축 뷰)
  if (state.compactCards) {
    const quickIcons = [
      injured ? `<span class="kt-common-tok kt-common-tok-sm ${tr.ignoreInj ? 'kt-tok-cover' : 'kt-tok-inj'}">${ktTokenSvg('injured', 15)}<span>${tr.ignoreInj ? '무시' : '부상'}</span></span>` : '',
      op.statusTags && op.statusTags.cover ? `<span class="kt-common-tok kt-common-tok-sm kt-tok-cover">${ktTokenSvg('cover', 15)}<span>엄폐</span></span>` : '',
      op.statusTags && op.statusTags.vantage ? `<span class="kt-common-tok kt-common-tok-sm kt-tok-vantage">${ktTokenSvg('vantage', 15)}<span>고지</span></span>` : '',
      op.statusTags && op.statusTags.guard ? `<span class="kt-common-tok kt-common-tok-sm kt-tok-guard">${ktTokenSvg('guard', 15)}<span>엄호</span></span>` : '',
      op.statusTags && op.statusTags.stunned ? `<span class="kt-common-tok kt-common-tok-sm kt-tok-stun">${ktTokenSvg('stun', 15)}<span>혼미</span></span>` : '',
      op.statusTags && op.statusTags.carrying ? `<span class="kt-common-tok kt-common-tok-sm kt-tok-carry">${ktTokenSvg('carry', 15)}<span>운반</span></span>` : '',
      op.statusTags && op.statusTags.poisoned ? `<span class="status-tok status-tok-sm status-tok-purple">독성</span>` : '',
      tr.isMedic && !tr.medicUsed ? `<span class="status-tok status-tok-sm status-tok-emerald">메딕</span>` : ''
    ].filter(Boolean).join('');

    return `
    <article class="card op-card-clickable ${cardCls}" data-op-id="${op.id}" data-npo-highlight="${npoHighlighted ? '1' : '0'}" onclick="openOpControlModal('${op.id}','${teamKey}')">
      ${npoBannerHtml}
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1 flex-1" style="min-width:0;">
          ${pKey ? `<img class="op-portrait-xs" style="width:28px;height:28px;border-radius:7px;" src="${portraitCache[pKey]}" alt="${esc(op.name)}" onclick="openPortraitPreview('${jsStr(pKey)}','${jsStr(op.name)}',event)">` : ''}
          ${markerBadgeHtml}
          ${ktOrderTokenHtml(op.order, 'icon', 20, op.ready)}
          <span style="font-weight:900;font-size:13.5px;color:#fff;" class="truncate">${esc(op.name)}</span>
          ${quickIcons ? `<span class="flex items-center gap-1" style="flex-shrink:0;">${quickIcons}</span>` : ''}
        </div>
        <div class="flex items-center gap-1 shrink-0 mono">
          ${statusShortBadge}
          <span style="font-size:12px;font-weight:900;color:var(--cyan);">${remAp}AP</span>
        </div>
      </div>
      <div class="flex items-center gap-2 mt-2">
        <div class="hp-track flex-1"><div class="hp-fill ${hpCls}" style="width:${pct}%;"></div></div>
        <span class="mono shrink-0" style="font-size:13px;font-weight:900;min-width:46px;text-align:right;color:${dead?'var(--dim)':(injured?'var(--red)':'#fff')};">${op.currentWounds}/${op.maxWounds}W</span>
      </div>
    </article>`;
  }

  // 기본 카드 모드 (시인성 강화: 교전/은폐 색상 띠 · 큰 체력/AP 숫자 · 실시간 상태 분리)
  const topRowsHtml = `
    <div class="flex items-center justify-between gap-2 mb-2">
      <div class="flex items-center gap-1 flex-1" style="min-width:0;flex-wrap:wrap;">
        ${markerBadgeHtml}
        <span style="font-weight:900;font-size:15.5px;color:#fff;" class="truncate">${esc(op.name)}</span>
        ${op.role ? `<span class="badge badge-subtle">${esc(op.role)}</span>` : ''}
      </div>
      <div class="flex items-center gap-1 shrink-0 mono" onclick="event.stopPropagation()">
        <span class="badge badge-subtle">M ${esc(typeof getEffectiveMove==='function'?getEffectiveMove(op):(op.m||'6"'))}</span>
        <span class="badge badge-subtle">SV ${esc(typeof getEffectiveSv==='function'?getEffectiveSv(op):(op.sv||'3+'))}</span>
        <button class="btn btn-xs" style="min-width:26px;min-height:26px;padding:0 5px;" onclick="openOpModal('${op.id}','${teamKey}')" title="모델 편집 · 삭제">✎</button>
      </div>
    </div>

    <div class="flex items-center justify-between gap-2 mb-2" style="flex-wrap:wrap;">
      <div class="flex items-center gap-1">
        ${ktOrderTokenHtml(op.order, 'full', 19, op.ready)}
        ${statusShortBadge}
      </div>
      <div class="flex items-center gap-2 mono">
        <span style="font-size:12px;color:var(--cyan);font-weight:900;">AP ${remAp}/${maxAp}</span>
        <span class="ap-pip-row">${apPips}</span>
      </div>
    </div>`;

  const passiveChipHtml = passiveTraits.length
    ? `<button type="button" class="passive-summary-chip" onclick="event.stopPropagation();openOpControlModal('${op.id}','${teamKey}','defense',true);" title="터치해 특성 상세 확인">특성 ${passiveTraits.length}개</button>`
    : '';

  return `
  <article class="card op-card-clickable ${cardCls}" data-op-id="${op.id}" data-npo-highlight="${npoHighlighted ? '1' : '0'}" onclick="openOpControlModal('${op.id}','${teamKey}')">
    ${npoBannerHtml}
    ${pKey ? `<div class="flex items-center gap-2 mb-1"><img class="op-portrait-sm" src="${portraitCache[pKey]}" alt="${esc(op.name)}" onclick="openPortraitPreview('${jsStr(pKey)}','${jsStr(op.name)}',event)"><div class="flex-1" style="min-width:0;">${topRowsHtml}</div></div>` : topRowsHtml}

    <div class="mb-2">
      <div class="flex items-center justify-between" style="margin-bottom:4px;">
        <span class="mono" style="font-size:10px;color:var(--muted);font-weight:800;">WOUNDS</span>
        <span class="mono" style="font-size:19px;font-weight:900;line-height:1;color:${dead?'var(--dim)':(injured?'var(--red)':'#fff')};">${op.currentWounds} <span style="font-size:12px;color:var(--dim);">/ ${op.maxWounds}</span></span>
      </div>
      <div class="hp-track"><div class="hp-fill ${hpCls}" style="width:${pct}%;"></div></div>
    </div>

    ${(livePills.length || passiveChipHtml) ? `<div class="flex items-center gap-1" style="flex-wrap:wrap;">${livePills.join('')}${passiveChipHtml}</div>` : ''}

    ${(() => {
      const hist = Array.isArray(op.apHistory) ? op.apHistory : [];
      if (dead || (!hist.length && op.ready)) return '';
      const chips = hist.map(h => `<span class="ap-log-chip">${esc(h.label)}${h.cost > 0 ? `(-${h.cost})` : '(0)'}</span>`).join('<span style="color:var(--dim);">→</span>');
      const endRem = op.ready ? remAp : (typeof op.endRemAp === 'number' ? op.endRemAp : 0);
      return `<div class="ap-log-strip">
        <span class="mono" style="font-size:9.5px;color:var(--muted);font-weight:800;">AP 기록</span>
        ${chips || '<span style="font-size:10px;color:var(--dim);">행동 없음</span>'}
        <span class="mono" style="margin-left:auto;font-size:10px;color:${op.ready?'var(--cyan)':'var(--dim)'};font-weight:800;">${op.ready ? `잔여 ${endRem}AP` : `종료 시 잔여 ${endRem}AP`}</span>
      </div>`;
    })()}

    ${op.memo ? `<div style="font-size:11.5px;color:#fde68a;margin-top:6px;">${esc(op.memo)}</div>` : ''}
    ${turnLocked ? `<div style="font-size:10.5px;color:var(--dim);margin-top:6px;">상대 차례 · 터치해 특성 확인 / 엄폐 / 수동 피격 가능</div>` : ''}
  </article>`;
}

// ============================================================================
// 7-B. 요원 전용 조종 창 (3탭: 이동&AP / 공격·무장 / 엄폐·은폐·특성)
// ============================================================================
function isOpInProgress(op, teamKey) {
  if (!op || op.currentWounds <= 0) return false;
  if (op.counteracting) return true;
  if (!op.ready) return false;
  const maxAp = getMaxAp(op);
  const remAp = getRemAp(op);
  const used = Array.isArray(op.actionsUsed) ? op.actionsUsed : [];
  return remAp < maxAp || used.length > 0;
}

function findInProgressOp(teamKey) {
  const team = state.teams[teamKey];
  if (!team || !Array.isArray(team.operatives)) return null;
  return team.operatives.find(o => isOpInProgress(o, teamKey)) || null;
}

function startCounteractActivation(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op || op.currentWounds <= 0) return;
  ensureOpStatusFields(op);
  pushUndo(`${op.name} 대응 시작`);
  op.counteracting = true;
  op.remAp = 1;
  op.actionsUsed = [];
  op.apHistory = [];
  op.endRemAp = 0;
  op.heavyShotType = '';
  op.lastShotWasBolt = false;
  op.shotBoltLog = [];
  op.actSnapshot = {
    remAp: 0,
    actionsUsed: [],
    apHistory: [],
    endRemAp: 0,
    limitedUsed: clone(op.limitedUsed || {}),
    guard: !!op.statusTags.guard,
    heavyShotType: '',
    lastShotWasBolt: false,
    shotBoltLog: [],
    order: op.order,
    wasCounteracting: true
  };
  state.inProgressOp = { teamKey, opId: op.id };
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${op.name} 대응 개시 (무료 1 AP · 이동 2" 제한)`);
  saveState();
  renderTracker();
  if (opControlCtx && opControlCtx.opId === op.id) renderOpControlModal();
  toast(`${op.name} 대응 시작! 무료 1 AP 지급 (이동 최대 2")`);
}

function captureOpActivationSnapshot(op) {
  ensureOpStatusFields(op);
  if (!op.actSnapshot && (op.ready || op.counteracting) && getRemAp(op) === (op.counteracting ? 1 : getMaxAp(op)) && (!op.actionsUsed || op.actionsUsed.length === 0)) {
    op.actSnapshot = {
      remAp: getRemAp(op),
      actionsUsed: [],
      apHistory: clone(op.apHistory || []),
      endRemAp: op.endRemAp || 0,
      limitedUsed: clone(op.limitedUsed || {}),
      guard: !!op.statusTags.guard,
      heavyShotType: op.heavyShotType || '',
      lastShotWasBolt: !!op.lastShotWasBolt,
      shotBoltLog: clone(op.shotBoltLog || []),
      order: op.order,
      dropped: !!op.dropped,
      dropObscuredTp: op.dropObscuredTp || 0,
      wasCounteracting: !!op.counteracting
    };
  }
}

function cancelOpActivationAndClose(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (op) {
    ensureOpStatusFields(op);
    pushUndo(`${op.name} 이번 행동 취소`);
    const snap = op.actSnapshot;
    const wasCt = !!(op.counteracting || (snap && snap.wasCounteracting));
    op.counteracting = false;
    if (wasCt) {
      op.remAp = 0;
      op.actionsUsed = [];
      op.apHistory = [];
      op.endRemAp = 0;
      op.heavyShotType = '';
      op.lastShotWasBolt = false;
      op.shotBoltLog = [];
      if (snap) {
        op.limitedUsed = clone(snap.limitedUsed || {});
        op.statusTags.guard = !!snap.guard;
        if (snap.order) op.order = snap.order;
      }
      op.ready = false;
    } else if (snap) {
      op.remAp = typeof snap.remAp === 'number' ? snap.remAp : getMaxAp(op);
      op.actionsUsed = Array.isArray(snap.actionsUsed) ? clone(snap.actionsUsed) : [];
      op.apHistory = Array.isArray(snap.apHistory) ? clone(snap.apHistory) : [];
      op.endRemAp = snap.endRemAp || 0;
      op.limitedUsed = clone(snap.limitedUsed || {});
      op.statusTags.guard = !!snap.guard;
      op.heavyShotType = snap.heavyShotType || '';
      op.shotBoltLog = Array.isArray(snap.shotBoltLog) ? clone(snap.shotBoltLog) : [];
      op.lastShotWasBolt = op.shotBoltLog.length ? op.shotBoltLog.some(Boolean) : !!snap.lastShotWasBolt;
      if (snap.order) op.order = snap.order;
      if (typeof snap.dropped === 'boolean') op.dropped = snap.dropped;
      op.dropObscuredTp = snap.dropObscuredTp || 0;
      if (op.currentWounds > 0) op.ready = true;
    } else {
      op.remAp = getMaxAp(op);
      op.actionsUsed = [];
      op.apHistory = [];
      op.endRemAp = 0;
      op.heavyShotType = '';
      op.lastShotWasBolt = false;
      op.shotBoltLog = [];
      if (op.currentWounds > 0) op.ready = true;
    }
    op.actSnapshot = null;
    if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
    addBattleLog(`[${op.name}] ${wasCt ? '대응 취소' : '행동 취소 · AP 복구'}`);
    saveState();
    renderTracker();
    toast(wasCt ? `${op.name}의 대응을 취소했습니다.` : `${op.name}의 이번 행동을 취소하고 AP를 복구했습니다.`);
  }
  closeOpControlModal();
}

function isBoltWeaponName(name) {
  return /볼트|bolt|스토커|stalker|헬스톰|hellstorm/i.test(String(name || ''));
}

function isPrecursorDropLandOnly(op, team, used) {
  if (!op || !team || team.factionId !== 'tempestus_aquilons') return false;
  const isPrecursor = op.tplKey === 'aq_precursor' || String(op.name || '').includes('프리커서');
  if (!isPrecursor) return false;
  const list = Array.isArray(used) ? used : [];
  const repCnt = list.filter(u => u === '재배치').length;
  const hasDropLand = Array.isArray(op.apHistory) && op.apHistory.some(h => h && h.isDropLand);
  return hasDropLand && repCnt <= 1 && !list.includes('질주') && !list.includes('후퇴');
}

function getWeaponAttackBlockReason(op, team, w, prof, used, movedAny) {
  const tr = (op && op.triggers) || {};
  const tags = tr.tags || [];
  const pwr = parseWeaponRules(prof.wr);
  const usedRep = used.includes('재배치');
  const usedDash = used.includes('질주');
  const usedCharge = used.includes('돌격');
  const usedFall = used.includes('후퇴');
  const shootCount = used.filter(u => u === '사격').length;
  const fightCount = used.filter(u => u === '근접').length;
  const hasAodMobile = !!(team && team.factionId === 'angels_of_death' && typeof hasAodTactic === 'function' && hasAodTactic(team, '기동성'));
  const hasRuthlessShoot = !!(team && team.factionId === 'exaction_squad');

  if (w.type === 'ranged' && op.order === 'conceal' && !pwr.silent) {
    return '은폐 중 비소음 불가';
  }
  if (w.type === 'ranged' && usedFall && !hasAodMobile) {
    return '후퇴 후 사격 불가';
  }
  if (w.type === 'ranged' && usedCharge && fightCount === 0 && !hasRuthlessShoot) {
    return '돌격 후 근접 전 사격 불가';
  }
  if (w.type === 'ranged' && pwr.heavyType) {
    // 2025 공식 에라타: Heavy 이동 제한 조건은 일반 활성화와 대응(Counteraction)에 동일하게 적용 (미이동 시 대응 사격 가능)
    if (pwr.heavyType === 'heavy' && movedAny) return '이동 후 중화기 불가';
    if (pwr.heavyType === 'dash_only' && (usedRep || usedCharge || usedFall)) return '질주 외 이동 후 불가';
    if (pwr.heavyType === 'reposition_only' && (usedDash || usedCharge || usedFall)) return '재배치 외 이동 후 불가';
  }
  if (w.type === 'melee') {
    if (usedFall && !hasAodMobile) return '후퇴 후 근접 불가';
    if (usedRep && usedDash) return '이동 후 근접 불가';
    if (usedRep && !isPrecursorDropLandOnly(op, team, used)) return '재배치 후 근접 불가';
    if (usedDash) return '질주 후 근접 불가';
  }

  // KT24 1활성화 1회 액션 제한 (사격·근접 중복 방지 + 팩션 예외 허용)
  const hasAstartes = tags.some(t => t.includes('아스타르테스'));
  const isKasrkinHotshot = (team && team.factionId === 'kasrkin') && (
    tags.some(t => t.includes('핫샷')) || String(prof.name || '').includes('핫샷')
  );
  const isRtFrenzy = !!(op.isRedTerror && state.devlan && String(state.devlan.activeCardBuff || '').includes('광폭화'));

  if (w.type === 'ranged' && shootCount >= 1) {
    if (op.counteracting) return '대응 중 1회 제한';
    if (hasAstartes) {
      if (shootCount >= 2) return '최대 2회 사격 완료';
      if (!op.lastShotWasBolt && !isBoltWeaponName(prof.name)) return '2회째 볼트 무기 필수';
    } else if (isKasrkinHotshot) {
      if (movedAny) return '이동 후 속사 불가';
      if (shootCount >= 2) return '속사 최대 2회 완료';
    } else {
      return '운용당 사격 1회 제한';
    }
  }

  if (w.type === 'melee' && fightCount >= 1) {
    if (op.counteracting) return '대응 중 1회 제한';
    if (hasAstartes) {
      if (fightCount >= 2) return '최대 2회 근접 완료';
    } else if (isRtFrenzy) {
      if (fightCount >= 2) return '광폭화 최대 2회 완료';
    } else {
      return '운용당 근접 1회 제한';
    }
  }
  return '';
}

function openOpControlModal(opId, teamKey = state.activeTeam, tab = 'move', bypassLock = false) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  const readOnlyTurn = op.currentWounds > 0 && isTeamTurnLocked(teamKey);

  // 행동 중 요원 잠금 가이드: 내 차례인데 이미 AP를 쓰고 있는 다른 아군 요원이 있으면 에러플 경고
  if (!readOnlyTurn && !bypassLock && op.currentWounds > 0 && (op.ready || op.counteracting)) {
    const activeOp = findInProgressOp(teamKey);
    if (activeOp && activeOp.id !== op.id) {
      openChoiceModal(
        '행동 중인 요원이 있습니다',
        `현재 [${activeOp.name}]이(가) 운용 진행 중입니다 (잔여 ${getRemAp(activeOp)} AP).
킬팀 규칙상 한 요원의 행동을 마친 뒤 다음 요원을 움직여야 합니다.`,
        [
          {
            label: `[${activeOp.name}] 이어서 조종하기`,
            cls: 'btn-cyan',
            onClick: () => openOpControlModal(activeOp.id, teamKey, 'move', true)
          },
          {
            label: `[${activeOp.name}] 운용 완료 처리하기`,
            cls: 'btn-emerald',
            onClick: () => activeOp.counteracting ? finishCounteractActivation(teamKey, activeOp.id) : finishOperativeActivation(teamKey, activeOp.id)
          },
          {
            label: `[${op.name}] 정보만 잠깐 확인하기`,
            cls: '',
            onClick: () => openOpControlModal(opId, teamKey, tab, true)
          }
        ]
      );
      return;
    }
  }

  if (!readOnlyTurn) captureOpActivationSnapshot(op);
  const hasGuardReady = !!(op.statusTags && op.statusTags.guard);
  const startTab = readOnlyTurn ? (hasGuardReady ? 'attack' : 'defense') : tab;
  opControlCtx = { opId, teamKey, tab: startTab, allowFreeAttack: false, readOnlyTurn };
  document.getElementById('modal-op-control').classList.remove('hidden');
  renderOpControlModal();
  if (readOnlyTurn) {
    toast(hasGuardReady
      ? '엄호 인터럽트 가능! 상대 차례지만 무료 엄호 사격/근접 1회를 실행할 수 있습니다.'
      : '상대 차례 열람 모드: 특성 확인 · 엄폐 · 수동 피격만 가능합니다.');
  }
}

function requestCloseOpControlModal() {
  if (!opControlCtx) { closeOpControlModal(); return; }
  const { opId, teamKey } = opControlCtx;
  const op = getOp(opId, teamKey);
  if (op && isOpInProgress(op, teamKey)) {
    const isCt = !!op.counteracting;
    const rem = getRemAp(op);
    const usedTxt = (op.actionsUsed || []).join(' → ') || (isCt ? '대응 준비 중' : 'AP 소모됨');
    openChoiceModal(
      isCt ? `${op.name} 대응 중` : `${op.name} 행동 중`,
      `이번 턴 수행: ${usedTxt} (잔여 ${rem} AP)
창을 닫기 전에 어떻게 처리할까요?`,
      [
        {
          label: isCt ? `대응 완료하고 닫기` : `운용 완료하고 닫기`,
          cls: isCt ? 'btn-orange' : 'btn-emerald',
          onClick: () => isCt ? finishCounteractActivation(teamKey, op.id) : finishOperativeActivation(teamKey, op.id)
        },
        {
          label: isCt ? `대응 취소 (1 AP 회수)하고 닫기` : `이번 행동 취소 (AP 복구)하고 닫기`,
          cls: 'btn-ghost-red',
          onClick: () => cancelOpActivationAndClose(teamKey, op.id)
        },
        {
          label: isCt ? `잠깐 창만 닫기 (반격 상태 유지)` : `잠깐 창만 닫기 (행동 상태 유지)`,
          cls: '',
          onClick: () => {
            state.inProgressOp = { teamKey, opId: op.id };
            saveState();
            closeOpControlModal();
            renderTracker();
            toast(`${op.name} ${isCt ? '반격' : '행동'} 중 유지 (잔여 ${rem} AP)`);
          }
        }
      ]
    );
    return;
  }
  closeOpControlModal();
}

function closeOpControlModal() {
  document.getElementById('modal-op-control').classList.add('hidden');
  opControlCtx = null;
}

function switchOpControlTab(tab) {
  if (!opControlCtx) return;
  opControlCtx.tab = tab;
  renderOpControlModal();
}

function toggleAllowFreeAttack() {
  if (!opControlCtx) return;
  opControlCtx.allowFreeAttack = !opControlCtx.allowFreeAttack;
  renderOpControlModal();
}

function adjustOpRemAp(delta) {
  if (!opControlCtx) return;
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  captureOpActivationSnapshot(op);
  pushUndo(`${op.name} AP 수동 조정`);
  const maxAp = getMaxAp(op);
  op.remAp = Math.max(0, Math.min(maxAp, getRemAp(op) + delta));
  saveState();
  renderTracker();
  renderOpControlModal();
}

function resetOpActivationAp() {
  if (!opControlCtx) return;
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  pushUndo(`${op.name} AP 초기화`);
  ensureOpStatusFields(op);
  op.counteracting = false;
  op.remAp = getMaxAp(op);
  op.actionsUsed = [];
  op.apHistory = [];
  op.endRemAp = 0;
  op.heavyShotType = '';
  op.lastShotWasBolt = false;
  op.shotBoltLog = [];
  op.actSnapshot = null;
  if (op.currentWounds > 0) op.ready = true;
  state.roundReadyToAdvance = false;
  if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
  saveState();
  renderTracker();
  renderOpControlModal();
  toast(`↺ ${op.name} AP 복구 (${op.remAp}/${getMaxAp(op)})`);
}

function spendActionAp(actionKey, actionLabel, cost) {
  if (!opControlCtx) return;
  const team = state && state.teams && state.teams[opControlCtx.teamKey];
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  ensureOpStatusFields(op);
  const isAirborne = !!(team && team.factionId === 'tempestus_aquilons' && !op.dropped);
  if (actionKey === 'guard') {
    if (isAirborne) { toastWarn('공중 대기 중에는 엄호(Guard)를 수행할 수 없습니다.'); return; }
    if (op.counteracting) { toastWarn('대응(Counteract) 중에는 엄호(Guard)를 수행할 수 없습니다.'); return; }
    if (op.order !== 'engage') { toastWarn('엄호(Guard)는 교전(Engage) 명령 상태에서만 수행할 수 있습니다.'); return; }
    if ((op.statusTags && op.statusTags.guard) || (Array.isArray(op.actionsUsed) && op.actionsUsed.includes('엄호'))) {
      toastWarn('이미 엄호(Guard) 태세 중입니다 (1운용 1회 제한).');
      return;
    }
  }
  if (actionKey === 'mission') {
    if (isAirborne) { toastWarn('공중 대기 중에는 미션 행동을 수행할 수 없습니다.'); return; }
    if (Array.isArray(op.apHistory) && op.apHistory.some(h => h && h.isMissionAction)) {
      toastWarn('미션 행동은 요원 1운용당 1회만 수행할 수 있습니다.');
      return;
    }
    if (state.appMode === 'killteam') {
      const critOpChk = getActiveCritOp();
      const maxTpM = (critOpChk && critOpChk.missionAction && critOpChk.missionAction.maxPerTp) ? critOpChk.missionAction.maxPerTp : 0;
      if (maxTpM > 0 && typeof getTeamMissionActionCount === 'function' && getTeamMissionActionCount(opControlCtx.teamKey, state.tp) >= maxTpM) {
        toastWarn(`이 미션 행동은 TP당 최대 ${maxTpM}회까지만 수행할 수 있습니다.`);
        return;
      }
    }
  }
  const rem = getRemAp(op);
  if (rem < cost) {
    toast(`잔여 AP가 부족합니다! (필요 ${cost} AP / 남음 ${rem} AP)`);
    return;
  }
  if (actionKey === 'fallback' && !window._skipRetreatBlockCheck && typeof checkRetreatBlockEquip === 'function') {
    checkRetreatBlockEquip(opControlCtx.teamKey, op, () => {
      window._skipRetreatBlockCheck = true;
      try { spendActionAp(actionKey, actionLabel, cost); }
      finally { window._skipRetreatBlockCheck = false; }
    });
    return;
  }
  captureOpActivationSnapshot(op);
  pushUndo(`${op.name} ${actionLabel}`);
  op.remAp = rem - cost;
  if (!Array.isArray(op.actionsUsed)) op.actionsUsed = [];
  op.actionsUsed.push(actionLabel);
  if (!Array.isArray(op.apHistory)) op.apHistory = [];
  op.apHistory.push({ tp: state.tp, label: actionLabel, cost, remAfter: op.remAp, isMissionAction: actionKey === 'mission' });
  if (actionKey === 'guard') {
    ensureOpStatusFields(op);
    op.statusTags.guard = true;
  }
  if (actionKey === 'mission' && state.appMode === 'killteam') {
    const critOp = getActiveCritOp();
    if (critOp && critOp.missionAction) {
      const tk = opControlCtx.teamKey;
      const tpKey = String(state.tp);
      if (!state.mission.critActionCounts[tk]) state.mission.critActionCounts[tk] = {};
      state.mission.critActionCounts[tk][tpKey] = (state.mission.critActionCounts[tk][tpKey] || 0) + 1;
    }
  }
  state.inProgressOp = { teamKey: opControlCtx.teamKey, opId: op.id };
  addBattleLog(`[${op.name}] ${actionLabel} (-${cost} AP · 잔여 ${op.remAp} AP)`);
  saveState();
  renderTracker();
  renderOpControlModal();
  toast(actionKey === 'guard'
    ? `엄호 태세 돌입! (-${cost} AP · 카드에 엄호 중 표시)`
    : `${actionLabel} (-${cost} AP · 잔여 ${op.remAp} AP)`);
}

function undoLastAction() {
  if (!opControlCtx) return;
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  ensureOpStatusFields(op);
  if (Array.isArray(op.actionsUsed) && op.actionsUsed.length) {
    pushUndo(`${op.name} 직전 행동 되돌림`);
    const last = op.actionsUsed.pop();
    const poppedHist = op.apHistory.length ? op.apHistory.pop() : null;
    const refund = (poppedHist && typeof poppedHist.cost === 'number') ? poppedHist.cost : (last.includes('후퇴') ? 2 : 1);
    const apCap = op.counteracting ? 1 : getMaxAp(op);
    op.remAp = Math.min(apCap, getRemAp(op) + refund);
    if (last === '엄호' && op.statusTags) op.statusTags.guard = false;
    if (poppedHist && poppedHist.isMissionAction && state.appMode === 'killteam' && state.mission && state.mission.critActionCounts && state.mission.critActionCounts[opControlCtx.teamKey]) {
      const tpK = String(state.tp);
      state.mission.critActionCounts[opControlCtx.teamKey][tpK] = Math.max(0, (state.mission.critActionCounts[opControlCtx.teamKey][tpK] || 0) - 1);
    }
    if (poppedHist && poppedHist.isDropLand) {
      op.dropped = false;
      op.dropObscuredTp = 0;
    }
    if (last === '사격') {
      if (op.shotBoltLog.length > 0) op.shotBoltLog.pop();
      op.lastShotWasBolt = op.shotBoltLog.some(Boolean);
    }
    if (!op.actionsUsed.includes('사격')) {
      op.heavyShotType = '';
      op.shotBoltLog = [];
      op.lastShotWasBolt = false;
    }
    saveState();
    renderTracker();
    renderOpControlModal();
    toast(`'${last}' 되돌림 (+${refund} AP)`);
  } else {
    adjustOpRemAp(1);
  }
}

function openDevlanCardBuffPopup(buffText, opName = '', ev = null) {
  if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
  const raw = String(buffText || '').trim();
  if (!raw) return;

  let targetDesc = opName ? `${opName} 및 해당 NPO 요원` : '이번 카드 운용 대상 NPO';
  let ruleTitle = raw;
  let effectLines = ['이번 NPO 카드에 의해 부여된 특수 효과입니다.'];
  let scopeDesc = '이번 카드 운용 대상 NPO 요원';
  let durationDesc = '이번 카드 운용(활성화) 동안 적용';

  if (/Fleshborer\s*Balanced|플레시보러.*균형/i.test(raw)) {
    targetDesc = 'Fleshborer (플레시보러) 무기 장착 요원';
    ruleTitle = 'Balanced (균형)';
    effectLines = [
      '사격 공격 굴림 시, 실패한 공격 주사위 중 1개를 무료로 재굴림(Balanced)할 수 있습니다.',
      '전투 해결기에서 플레시보러 사격 시 Balanced 재굴림 버튼이 자동으로 활성화됩니다.'
    ];
    scopeDesc = opName ? `${opName} 및 Fleshborer 보유 NPO 요원` : 'Fleshborer 보유 터마건트';
    durationDesc = '이번 카드 운용(활성화) 동안 적용';
  } else if (/광폭화/.test(raw)) {
    targetDesc = '레드 테러 (보스 NPO)';
    ruleTitle = '광폭화 (APL +1 · 근접 2회)';
    effectLines = [
      '이번 운용 동안 레드 테러의 APL이 +1 증가합니다.',
      '한 운용 안에서 근접(Fight) 공격을 최대 2회까지 수행할 수 있습니다.'
    ];
    scopeDesc = '레드 테러 본인';
    durationDesc = '이번 레드 테러 운용 종료 시까지';
  } else if (/잠복\s*전환/.test(raw)) {
    targetDesc = '레드 테러 (보스 NPO)';
    ruleTitle = '잠복(Lurk) 모드 전환';
    effectLines = [
      '레드 테러가 사냥 모드에서 잠복 모드로 전환됩니다.',
      '주도권 교전(사격/근접)을 하지 않고, 시야 이탈 후 지하 잠복 & 재생 토큰 확보를 최우선으로 행동합니다.'
    ];
    scopeDesc = '레드 테러 본인';
    durationDesc = '다음 사냥 모드 전환 시까지 유지';
  }

  const catEl = document.getElementById('ri-cat');
  const titleEl = document.getElementById('ri-title');
  const bodyEl = document.getElementById('ri-body');
  const modalEl = document.getElementById('modal-rule-info');
  if (catEl) catEl.textContent = '데블란 NPO 카드 특수 효과';
  if (titleEl) titleEl.textContent = '카드 특수 효과 상세';
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="card space-y-2" style="padding:12px;border-color:rgba(245,158,11,0.55);background:rgba(245,158,11,0.07);">
        <div style="font-weight:900;font-size:14.5px;color:var(--orange);">${esc(raw)}</div>
        <div style="font-size:12.5px;color:#e2e8f0;line-height:1.6;">
          <div>• <b>적용 대상:</b> ${esc(targetDesc)}</div>
          <div>• <b>규칙 효과:</b> ${esc(ruleTitle)}</div>
          ${effectLines.map(ln => `<div style="padding-left:10px;color:#cbd5e1;">- ${esc(ln)}</div>`).join('')}
          <div>• <b>적용 범위:</b> ${esc(scopeDesc)}</div>
          <div>• <b>지속 시간:</b> ${esc(durationDesc)}</div>
        </div>
      </div>`;
  }
  if (modalEl) modalEl.classList.remove('hidden');
}

function showCombatLaunchErrorPopup(reason, detail = '') {
  const catEl = document.getElementById('ri-cat');
  const titleEl = document.getElementById('ri-title');
  const bodyEl = document.getElementById('ri-body');
  const modalEl = document.getElementById('modal-rule-info');
  if (catEl) catEl.textContent = '전투 해결기 진단 알림';
  if (titleEl) titleEl.textContent = '전투 팝업을 열 수 없음';
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="cond-check-box danger space-y-1">
        <div class="cond-check-title">${esc(reason)}</div>
        ${detail ? `<div style="font-size:11.5px;color:#fecaca;word-break:break-all;">${esc(detail)}</div>` : ''}
      </div>
      <div style="font-size:11.5px;color:#cbd5e1;line-height:1.5;">
        좌측 <b>☰ 메뉴 → 최신 버전 갱신</b>을 한 번 누른 뒤 다시 시도해 주세요. 계속 발생하면 위 오류 문구를 그대로 알려주시면 바로 해결해 드립니다.
      </div>`;
  }
  if (modalEl) modalEl.classList.remove('hidden');
}

function confirmEngageAndAttack(opId, mode, profileName, teamKey, isFreeOverride = false) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  const block = getOrderChangeBlockInfo(op, teamKey);
  if (block) {
    openChoiceModal(
      block.title,
      `${block.msg}\n\n은폐 명령이 확정된 상태에서는 비소음 사격 무기 [${profileName}]을(를) 사용할 수 없습니다.`,
      [
        { label: '규칙 유지 (사격 취소)', cls: 'btn-cyan', onClick: () => {} },
        {
          label: '특수 룰 / 오클릭 예외: 교전 전환 후 사격',
          cls: 'btn-ghost-orange',
          onClick: () => {
            applyOrderChangeForce(opId, 'engage', teamKey, block.shortReason);
            launchAttackFromControl(opId, mode, profileName, teamKey, isFreeOverride);
          }
        }
      ]
    );
    return;
  }
  openChoiceModal(
    '은폐 명령 상태입니다',
    `[${op.name}]은(는) 현재 은폐(Conceal) 상태여서 비소음 사격 무기 [${profileName}]을(를) 바로 쏠 수 없습니다.\n\n운용 시작 전이므로 교전(Engage) 명령으로 전환하고 바로 사격 전투 해결기를 열까요?`,
    [
      {
        label: '교전 전환 후 바로 사격 열기',
        cls: 'btn-orange',
        onClick: () => {
          op.order = 'engage';
          saveState();
          renderTracker();
          if (opControlCtx) renderOpControlModal();
          launchAttackFromControl(opId, mode, profileName, teamKey, isFreeOverride);
        }
      },
      { label: '취소 (은폐 유지)', cls: '', onClick: () => {} }
    ]
  );
}

function launchAttackFromControl(opId, mode, profileName, teamKey, isFreeOverride = false) {
  try {
    const op = getOp(opId, teamKey);
    if (!op) {
      toastWarn('공격할 요원 정보를 찾을 수 없습니다.');
      return;
    }
    ensureOpStatusFields(op);

    // 1회용(Limited) 무기 잔여 횟수만 사전 확인 (실제 차감은 공격 주사위 굴릴 때 후차감!)
    const ws = getOpWeapons(op);
    let matchedProf = null;
    ws.forEach(w => (w.profiles || []).forEach(p => { if (p.name === profileName) matchedProf = p; }));
    if (matchedProf) {
      const lim = getWeaponRemUses(op, matchedProf);
      if (lim && lim.rem <= 0) {
        toast(`'${profileName}'은(는) 사용 횟수를 모두 소진했습니다! (↺ 복구 버튼으로 초기화 가능)`);
        return;
      }
    }

    const rem = getRemAp(op);
    const guardInterruptOutOfTurn = isTeamTurnLocked(teamKey) && !!op.statusTags.guard;
    const usedGuard = guardInterruptOutOfTurn || (rem < 1 && !!op.statusTags.guard);
    if (rem < 1 && !usedGuard && !isFreeOverride) {
      toastWarn('잔여 AP가 0입니다! 특수 룰 무료 공격이라면 상단 [예외 허용]을 켜세요.');
      return;
    }

    if (typeof openCombat !== 'function') {
      showCombatLaunchErrorPopup('전투 해결기 모듈(combat.js)이 로드되지 않았습니다.', 'typeof openCombat === ' + typeof openCombat);
      return;
    }

    if (!guardInterruptOutOfTurn) captureOpActivationSnapshot(op);
    const opened = openCombat(opId, mode, profileName, teamKey, {
      fromControl: true,
      isFreeOverride: !!isFreeOverride,
      usedGuard,
      guardInterruptOutOfTurn,
      openBeforeRoll: (mode === 'ranged' || mode === 'melee')
    });
    const cbModal = document.getElementById('modal-combat');
    if (opened !== false && cbModal && !cbModal.classList.contains('hidden')) {
      closeOpControlModal();
    } else if (opened === false) {
      // openCombat already reported reason via toast/popup
      return;
    } else {
      showCombatLaunchErrorPopup('전투 해결기 창이 열리지 않았습니다.', 'modal-combat 상태가 여전히 hidden입니다.');
    }
  } catch (err) {
    console.error('[launchAttackFromControl]', err);
    showCombatLaunchErrorPopup('공격 실행 중 오류가 발생했습니다.', err && err.message ? err.message : String(err));
  }
}

function restoreWeaponUse(opId, profileName, teamKey) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  ensureOpStatusFields(op);
  if ((op.limitedUsed[profileName] || 0) > 0) {
    op.limitedUsed[profileName] -= 1;
    saveState();
    if (opControlCtx) renderOpControlModal();
    toast(`↺ '${profileName}' 사용 횟수 1회 복구됨`);
  }
}

function checkAllOperativesDoneAndPrompt() {
  const myAlive = state.teams.my.operatives.filter(o => o.currentWounds > 0).length;
  const enAlive = state.teams.enemy.operatives.filter(o => o.currentWounds > 0).length;
  if (myAlive === 0 && enAlive === 0) return false;
  const myReady = state.teams.my.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  const enReady = state.teams.enemy.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  if (myReady > 0 || enReady > 0) return false;

  state.roundReadyToAdvance = true;
  state.turnOwner = 'free';
  state.inProgressOp = null;
  saveState();
  renderTracker();

  // 테러 온 데블란 모드는 턴 수 제한 없음 (M04·M06 TP 3+ 턴 종료 승리 판정 연동)
  if (state.appMode === 'devlan') {
    if (typeof checkDevlanAutoOutcome === 'function' && checkDevlanAutoOutcome('round_end')) {
      return true;
    }
    openChoiceModal(
      `TP ${state.tp} 모든 요원 완료!`,
      `아군과 NPO 요원이 모두 행동을 마쳤습니다.\n다음 턴(TP ${state.tp + 1})으로 넘어가시겠습니까?`,
      [
        { label: `예 — TP ${state.tp + 1}로 넘어가기 (+1 CP · 전원 준비)`, cls: 'btn-emerald', onClick: () => executeNextRound(true) },
        { label: `아니요 — 현재 턴(TP ${state.tp}) 유지`, cls: '', onClick: () => toast(`TP ${state.tp} 유지됨`) }
      ]
    );
    return true;
  }

  const maxTp = 4;
  if (state.tp >= maxTp) {
    openChoiceModal(
      `마지막 전환점(TP ${state.tp}) 완료!`,
      `양 팀의 모든 요원이 행동을 마쳤습니다.
최종 점수판을 열어 결과를 확인하시겠습니까?`,
      [
        { label: '예 — 최종 점수판 확인', cls: 'btn-orange', onClick: () => openTokenHub('score') },
        { label: '아니요 — 현재 화면 유지', cls: '', onClick: () => {} }
      ]
    );
  } else {
    openChoiceModal(
      `TP ${state.tp} 모든 요원 완료!`,
      `내 킬팀과 상대 킬팀의 모든 요원이 행동을 마쳤습니다.
다음 턴(TP ${state.tp + 1})으로 넘어가시겠습니까?`,
      [
        { label: `예 — TP ${state.tp + 1} 전략 단계로 넘어가기`, cls: 'btn-emerald', onClick: () => executeNextRound(true) },
        {
          label: `아니요 — 현재 턴(TP ${state.tp})에 머무르기`,
          cls: '',
          onClick: () => toast(`TP ${state.tp} 유지됨 · 정산 후 상단 [▶ TP ${state.tp + 1}로] 버튼을 누르세요.`)
        }
      ]
    );
  }
  return true;
}

function finishOperativeActivation(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  pushUndo(`${op.name} 운용 완료`);
  ensureOpStatusFields(op);
  const wasStunned = op.statusTags.stunned;
  const usedGuardThisTurn = Array.isArray(op.actionsUsed) && (op.actionsUsed.includes('엄호') || op.actionsUsed.includes('엄호'));
  if (wasStunned) op.statusTags.stunned = false;
  if (!usedGuardThisTurn && op.statusTags.guard) op.statusTags.guard = false;
  op.endRemAp = getRemAp(op);
  op.ready = false;
  op.counteracting = false;
  op.remAp = 0;
  op.heavyShotType = '';
  op.lastShotWasBolt = false;
  op.shotBoltLog = [];
  op.actSnapshot = null;
  if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${op.name} 운용 완료`);

  // GA2 (그룹 활성화 2) 예외 처리: 대기 중인 다른 GA2 모델이 있으면 연달아 1명 더 가능
  const isGa2 = op.triggers && Array.isArray(op.triggers.tags) && op.triggers.tags.includes('GA2');
  const otherGa2Ready = isGa2 && state.teams[teamKey].operatives.some(o =>
    o.id !== op.id && o.currentWounds > 0 && o.ready && o.triggers && Array.isArray(o.triggers.tags) && o.triggers.tags.includes('GA2')
  );
  if (isGa2 && !state.ga2Chain && otherGa2Ready) {
    state.ga2Chain = true;
    state.turnOwner = teamKey;
    saveState();
    closeOpControlModal();
    renderTracker();
    toast(`GA2 발동! 준비 상태인 트루퍼 1명을 연달아 운용할 수 있습니다.`);
    return;
  }
  state.ga2Chain = false;

  // 테러 온 데블란 모드
  if (state.appMode === 'devlan') {
    if (typeof onDevlanActivationEnded === 'function') onDevlanActivationEnded();
    if (teamKey === 'my') {
      saveState();
      closeOpControlModal();
      renderTracker();
      if (!checkAllOperativesDoneAndPrompt()) triggerForcedDevlanDraw(op.name);
      return;
    } else {
      if (op.isRedTerror && op.aplMod > 0) op.aplMod = 0;
      state.enemyActsLeft = Math.max(0, (state.enemyActsLeft || 1) - 1);
      const tType = state.devlan && state.devlan.activeTargetType;
      const matchHasReady = state.teams.enemy.operatives.some(o => o.currentWounds > 0 && o.ready && (!tType || matchesDevlanTarget(o, tType)));
      if (state.enemyActsLeft > 0 && matchHasReady) {
        state.turnOwner = 'enemy';
        saveState();
        closeOpControlModal();
        renderTracker();
        toast(`${getDevlanTargetLabel(tType)} 연속 운용: ${state.enemyActsLeft}명 더 움직여 주세요!`);
      } else {
        state.enemyActsLeft = 0;
        state.turnOwner = 'my';
        clearDevlanActiveTarget();
        syncSingleViewActiveTeam('my');
        saveState();
        closeOpControlModal();
        renderTracker();
        if (!checkAllOperativesDoneAndPrompt()) toast(`NPO 턴 종료! 이제 내 요원을 움직일 수 있습니다.`);
      }
      return;
    }
  }

  closeOpControlModal();
  // 양 팀 모든 요원 완료 체크 → YES/NO 다음 턴 팝업
  if (checkAllOperativesDoneAndPrompt()) return;

  // 일반 킬팀 교대 턴 전환
  const otherTeam = teamKey === 'my' ? 'enemy' : 'my';
  const otherOps = state.teams[otherTeam].operatives;
  const otherHasAlive = otherOps.some(o => o.currentWounds > 0);
  const otherHasReady = otherOps.some(o => o.currentWounds > 0 && o.ready);
  const otherCanCounteract = otherOps.some(o => o.currentWounds > 0 && !o.ready && !o.counteracted && o.order === 'engage');

  if (state.turnLockEnabled && otherHasAlive) {
    if (!otherHasReady && !otherCanCounteract) {
      // 상대 팀에 대기 요원도 반격 가능 요원도 없으면 현재 팀 차례 유지
      state.turnOwner = teamKey;
      saveState();
      renderTracker();
      toast(`${otherTeam==='enemy'?'상대':'내'} 팀 대기/대응 가능 요원 없음 — 남은 요원을 계속 조종하세요!`);
      return;
    }
    state.turnOwner = otherTeam;
    syncSingleViewActiveTeam(otherTeam);
  }
  saveState();
  renderTracker();

  if (state.turnLockEnabled && otherHasAlive) {
    toast(otherTeam === 'enemy'
      ? `✓ ${op.name} 턴 종료! ${state.npoMode?'NPO':'상대 킬팀'} 차례로 넘어갑니다.`
      : `✓ ${op.name} 턴 종료! 내 킬팀 차례로 돌아왔습니다.`);
  } else {
    toast(`✓ ${op.name} 운용 완료!`);
  }
}

function finishCounteractActivation(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  pushUndo(`${op.name} 대응 완료`);
  ensureOpStatusFields(op);
  op.endRemAp = getRemAp(op);
  op.counteracting = false;
  op.counteracted = true;
  op.dropObscuredTp = 0;
  op.remAp = 0;
  op.heavyShotType = '';
  op.lastShotWasBolt = false;
  op.shotBoltLog = [];
  op.actSnapshot = null;
  if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
  if (op.statusTags.guard) op.statusTags.guard = false;
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${op.name} 대응 완료`);
  closeOpControlModal();
  if (state.appMode === 'devlan') {
    if (typeof onDevlanActivationEnded === 'function') onDevlanActivationEnded();
    if (teamKey === 'my') {
      if (!checkAllOperativesDoneAndPrompt()) triggerForcedDevlanDraw(op.name + ' 반격');
      return;
    }
  }
  if (checkAllOperativesDoneAndPrompt()) return;
  const otherTeam = teamKey === 'my' ? 'enemy' : 'my';
  if (state.turnLockEnabled && state.teams[otherTeam].operatives.some(o => o.currentWounds > 0)) {
    state.turnOwner = otherTeam;
    syncSingleViewActiveTeam(otherTeam);
  }
  saveState();
  renderTracker();
  toast(`${op.name} 대응 완료! 상대 차례로 넘어갑니다.`);
}

function triggerPoisonActivationDmg(teamKey, opId, useVentsD3 = false) {
  const op = getOp(opId, teamKey);
  if (!op || op.currentWounds <= 0) return;
  ensureOpStatusFields(op);
  pushUndo(`${op.name} 독성 피해`);
  op.poisonCheckedTp = state.tp;
  const dmgAmt = useVentsD3 ? rollD3() : 1;
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${op.name} 독성 운용 피해 (-${dmgAmt} 피해${useVentsD3 ? ' · 독성 분출구 D3' : ''})`);
  saveState();
  applyDamageWithTriggers(teamKey, op.id, dmgAmt, 0, null, () => {
    const cur = getOp(op.id, teamKey);
    if (cur && cur.currentWounds <= 0 && opControlCtx && opControlCtx.opId === op.id) {
      renderOpControlModal();
    } else if (opControlCtx && opControlCtx.opId === op.id) {
      renderOpControlModal();
    }
  });
}

function dismissPoisonCheck(teamKey, opId, clearTag = false) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  ensureOpStatusFields(op);
  op.poisonCheckedTp = state.tp;
  if (clearTag) op.statusTags.poisoned = false;
  saveState();
  renderTracker();
  if (opControlCtx && opControlCtx.opId === op.id) renderOpControlModal();
  toast(clearTag ? `${op.name} 독성 상태 해제됨` : `✓ 이번 TP 독성 체크 확인 완료`);
}

function renderOpControlModal() {
  if (!opControlCtx) return;
  const { opId, teamKey, tab } = opControlCtx;
  const team = state.teams[teamKey];
  const op = getOp(opId, teamKey);
  if (!op || !team) { closeOpControlModal(); return; }

  const dead = op.currentWounds <= 0;
  const readOnlyTurn = !dead && isTeamTurnLocked(teamKey);
  opControlCtx.readOnlyTurn = readOnlyTurn;
  const injured = !dead && op.currentWounds < (op.maxWounds / 2);
  const tr = op.triggers || {};
  const maxAp = getMaxAp(op);
  const remAp = dead ? 0 : getRemAp(op);
  const effMoveStr = (typeof getEffectiveMove === 'function') ? getEffectiveMove(op) : (op.m || '6"');
  const effSvStr = (typeof getEffectiveSv === 'function') ? getEffectiveSv(op) : (op.sv || '3+');
  const parsedBaseMove = parseInt(String(effMoveStr).match(/\d+/)?.[0] ?? '6', 10);
  const isImmobileOp = (parsedBaseMove <= 0) || (op.tplKey === 'sp_beacon');
  const baseMove = isImmobileOp ? 0 : parsedBaseMove;
  const stratPloys = Array.isArray(team.activeStratPloys) ? team.activeStratPloys : [];
  const hasUnshakeable = (op.unshakeableTp === state.tp);
  const legNurgleImp = (team.factionId === 'legionaries' && op.chaosMark === 'nurgle' && stratPloys.includes('leg_s1'));
  const ignoreInjMove = tr.ignoreInj || hasUnshakeable || legNurgleImp || stratPloys.includes('aod_s2') || stratPloys.includes('dw_s2') || (typeof hasSelectedTeamEquip === 'function' && (hasSelectedTeamEquip(team, 'aq_e2') || hasSelectedTeamEquip(team, 'pm_e1')));
  const unshakeBonus = (hasUnshakeable && op.inspiring) ? 1 : 0;
  const effMove = isImmobileOp ? 0 : Math.max(4, baseMove - (injured && !ignoreInjMove ? 2 : 0) + unshakeBonus);
  const used = Array.isArray(op.actionsUsed) ? op.actionsUsed : [];

  document.getElementById('oc-sub').textContent = `${teamKey==='my'?'내 킬팀':'상대 / NPO'} · ${team.label} · M ${effMove}" · SV ${effSvStr}`;
  document.getElementById('oc-title').textContent = `${op.name} (${op.currentWounds}/${op.maxWounds}W)`;
  const ocSlot = document.getElementById('oc-portrait-slot');
  if (ocSlot) {
    const ocPKey = resolveOperativePortraitKey(op, team);
    if (ocPKey) {
      ocSlot.innerHTML = `<img class="op-portrait-xs" src="${portraitCache[ocPKey]}" alt="${esc(op.name)}" onclick="openPortraitPreview('${jsStr(ocPKey)}','${jsStr(op.name)}',event)">`;
      ocSlot.classList.remove('hidden');
    } else {
      ocSlot.innerHTML = '';
      ocSlot.classList.add('hidden');
    }
  }
  document.getElementById('oc-edit-btn').onclick = () => { closeOpControlModal(); openOpModal(op.id, teamKey); };

  // 상단 잔여 AP 조작 바 + 세분화 취소 도구(3종) + AP 사용 기록
  const pips = Array.from({ length: maxAp }, (_, i) => `<span class="ap-pip ${i < remAp ? '' : 'spent'}"></span>`).join('');
  const apHist = Array.isArray(op.apHistory) ? op.apHistory : [];
  const totalSpentAp = apHist.reduce((s, h) => s + (h.cost || 0), 0);
  const ocStatusTokens = [];
  if (injured) {
    ocStatusTokens.push(`<button type="button" class="kt-common-tok ${tr.ignoreInj ? 'kt-tok-cover' : 'kt-tok-inj'}" style="cursor:pointer;" onclick="openRulePopup('trait','${tr.ignoreInj ? '부상 무시' : '부상'}',event)">${ktTokenSvg('injured', 18)}<span>${tr.ignoreInj ? '부상 무시' : '부상 (-1명중 / -2"M)'}</span></button>`);
  }
  if (op.statusTags && op.statusTags.cover) ocStatusTokens.push(`<button type="button" class="kt-common-tok kt-tok-cover" style="cursor:pointer;" onclick="openRulePopup('trait','엄폐',event)">${ktTokenSvg('cover', 18)}<span>엄폐</span></button>`);
  if (op.statusTags && op.statusTags.vantage) ocStatusTokens.push(`<button type="button" class="kt-common-tok kt-tok-vantage" style="cursor:pointer;" onclick="openRulePopup('trait','고지',event)">${ktTokenSvg('vantage', 18)}<span>고지</span></button>`);
  if (op.statusTags && op.statusTags.guard) ocStatusTokens.push(`<button type="button" class="kt-common-tok kt-tok-guard" style="cursor:pointer;" onclick="openRulePopup('trait','엄호 중',event)">${ktTokenSvg('guard', 18)}<span>엄호</span></button>`);
  if (op.statusTags && op.statusTags.stunned) ocStatusTokens.push(`<button type="button" class="kt-common-tok kt-tok-stun" style="cursor:pointer;" onclick="openRulePopup('trait','혼미',event)">${ktTokenSvg('stun', 18)}<span>혼미 -1AP</span></button>`);
  if (op.statusTags && op.statusTags.carrying) ocStatusTokens.push(`<button type="button" class="kt-common-tok kt-tok-carry" style="cursor:pointer;" onclick="openRulePopup('trait','마커 운반',event)">${ktTokenSvg('carry', 18)}<span>운반</span></button>`);
  if (op.counteracted) ocStatusTokens.push(`<button type="button" class="kt-common-tok kt-tok-counteract" style="cursor:pointer;" onclick="openRulePopup('trait','대응 완료',event)">${ktTokenSvg('counteract', 18)}<span>대응 완료</span></button>`);
  if (team.factionId === 'tempestus_aquilons' && op.dropped && op.dropObscuredTp === state.tp) {
    ocStatusTokens.push(`<button type="button" class="status-tok status-tok-purple" style="cursor:pointer;" onclick="openRulePopup('trait','강하 투입',event)"><span>착지 차폐 (TP ${state.tp})</span></button>`);
  }

  const orderBlock = dead ? { shortReason: '무력화 상태' } : getOrderChangeBlockInfo(op, teamKey);
  document.getElementById('oc-ap-strip').innerHTML = `
    <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
      <div class="flex items-center gap-2">
        <button type="button" class="btn btn-xs ${op.order==='engage'?'btn-orange':'btn-cyan'}" style="min-height:30px;padding:2px 9px 2px 4px;display:inline-flex;align-items:center;gap:5px;${orderBlock&&!dead?'opacity:0.82;':''}" ${dead?'disabled':''} onclick="toggleOrder('${op.id}','${teamKey}')" title="${orderBlock ? esc(`${orderBlock.shortReason} — 터치하여 사유 확인 및 예외 변경`) : '운용 시작 전 · 터치하여 교전/은폐 즉시 전환'}">${ktTokenSvg(op.ready ? op.order : `${op.order}_expended`, 19)}<span>${op.order==='engage'?'교전':'은폐'} ${orderBlock ? '🔒' : '⇄'}</span></button>
        <span class="mono" style="font-size:13px;font-weight:900;color:var(--cyan);">잔여 AP ${remAp}/${maxAp}</span>
        <span class="ap-pip-row">${pips}</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="btn btn-xs btn-ghost-cyan" onclick="undoLastAction()" ${readOnlyTurn||!used.length?'disabled':''} title="마지막 행동 1개만 되돌리기">↺ 직전</button>
        <button class="btn btn-xs btn-ghost-orange" onclick="openUndoScopeModal()" title="행동 취소 · AP 수동 보정 · 상태 복구">취소·AP</button>
        <button class="btn btn-xs mono" onclick="cycleApl('${op.id}','${teamKey}');renderOpControlModal();">APL${op.aplMod?(op.aplMod>0?'+1':'-1'):'±'}</button>
      </div>
    </div>
    ${ocStatusTokens.length ? `<div class="oc-status-strip">${ocStatusTokens.join('')}</div>` : ''}
    ${readOnlyTurn ? ((op.statusTags && op.statusTags.guard) ? `
      <div class="readonly-turn-banner mt-2" style="border-color:var(--emerald);background:rgba(16,185,129,0.14);color:#a7f3d0;">
        <span style="display:inline-flex;align-items:center;gap:5px;">${ktTokenSvg('guard', 17)}<span>엄호 인터럽트 대기 중 — [공격·무장] 탭에서 무료 엄호 공격 가능!</span></span>
        <button class="btn btn-xs btn-emerald shrink-0" onclick="switchOpControlTab('attack')">공격 탭</button>
      </div>` : `
      <div class="readonly-turn-banner mt-2">
        <span>상대 차례 열람 모드 — 이동·공격 잠김 (엄폐·특성·피격만 가능)</span>
        <button class="btn btn-xs shrink-0" onclick="passTurnManually();renderOpControlModal();">⇄ 턴 전환</button>
      </div>`) : ''}
    ${(!dead && !readOnlyTurn && op.ready && op.statusTags && op.statusTags.poisoned && op.poisonCheckedTp !== state.tp) ? `
      <div class="poison-alert-banner mt-2">
        <div class="flex-1" style="min-width:160px;">
          <b>독성 운용 체크 (TP ${state.tp})</b>
          <div style="font-size:10.5px;color:#e9d5ff;">독성 토큰 보유 중 운용 시 <b>1 DMG</b> 피해를 받습니다.</div>
        </div>
        <div class="flex items-center gap-1 shrink-0" style="flex-wrap:wrap;">
          <button class="btn btn-xs btn-red" onclick="triggerPoisonActivationDmg('${teamKey}','${op.id}',false)">-1 피해</button>
          ${(() => { const oppT = state.teams[teamKey === 'my' ? 'enemy' : 'my']; return (oppT && typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(oppT, 'pm_e2')) ? `<button class="btn btn-xs btn-orange" onclick="triggerPoisonActivationDmg('${teamKey}','${op.id}',true)">3"내 -D3</button>` : ''; })()}
          <button class="btn btn-xs" onclick="dismissPoisonCheck('${teamKey}','${op.id}',false)">패스</button>
          <button class="btn btn-xs btn-ghost-cyan" onclick="dismissPoisonCheck('${teamKey}','${op.id}',true)">해제</button>
        </div>
      </div>` : ''}
    ${isDevlanNpoHighlighted(op, teamKey) && state.devlan.activeCardBuff ? `<button type="button" class="badge badge-orange mt-2" style="cursor:pointer;display:inline-flex;align-items:center;gap:4px;" onclick="openDevlanCardBuffPopup('${jsStr(state.devlan.activeCardBuff)}','${jsStr(op.name)}',event)"><span>이번 카드 특수 효과: ${esc(state.devlan.activeCardBuff)}</span><span aria-hidden="true">ⓘ</span></button>` : ''}
    ${(apHist.length || !op.ready) ? `
      <div class="ap-log-strip mt-2">
        <span class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">AP 기록 (사용 ${totalSpentAp}/${maxAp})</span>
        ${apHist.length ? apHist.map(h => `<span class="ap-log-chip">${esc(h.label)} ${h.cost > 0 ? `-${h.cost}AP` : '0AP'}</span>`).join('<span style="color:var(--dim);">→</span>') : '<span style="font-size:10px;color:var(--dim);">기록 없음</span>'}
        ${!op.ready ? `<span class="badge mono" style="margin-left:auto;">종료 시 잔여 ${op.endRemAp||0}AP</span>` : ''}
      </div>` : ''}
  `;

  ['move','attack','defense'].forEach(t => {
    const el = document.getElementById(`oc-tab-${t}`);
    if (el) el.className = 'ctrl-tab' + (tab === t ? ' active' : '');
  });

  const body = document.getElementById('oc-body');

  if (tab === 'move') {
    const usedRep = used.includes('재배치') || (op.disappearTp === state.tp);
    const usedDash = used.includes('질주') || (used.includes('질주') || used.includes('질주'));
    const usedCharge = used.includes('돌격');
    const usedFall = used.includes('후퇴');
    const isCt = !!op.counteracting;
    const isMurderwing = team.factionId === 'murderwing';
    const ctMoveCap = isCt ? Math.min(2, effMove) : effMove;
    const ctChargeCap = isCt ? 2 : (effMove + 2);
    const ctDashCap = isCt ? 2 : 3;
    const hShot = op.heavyShotType || '';
    const heavyBlocksRep = (hShot === 'heavy' || hShot === 'dash_only');
    const heavyBlocksDash = (hShot === 'heavy' || hShot === 'reposition_only');
    const heavyBlocksCharge = !!hShot;
    const heavyBlocksFall = !!hShot;
    const canStealthCharge = (tr.tags || []).some(t => t.includes('은폐 돌격')) || (op.silentKillersTp === state.tp);
    const concealBlocksCharge = (op.order === 'conceal' && !canStealthCharge);
    const isAirborneOp = (team.factionId === 'tempestus_aquilons' && !op.dropped && !dead);
    const repBlocked = isAirborneOp || isImmobileOp || readOnlyTurn || usedRep || usedCharge || usedFall || heavyBlocksRep;
    const dashBlocked = isAirborneOp || isImmobileOp || readOnlyTurn || usedDash || usedCharge || heavyBlocksDash;
    const chargeBlocked = isAirborneOp || isImmobileOp || readOnlyTurn || usedRep || usedDash || usedCharge || usedFall || heavyBlocksCharge || concealBlocksCharge;
    const fallBlocked = isAirborneOp || isImmobileOp || readOnlyTurn || usedRep || usedCharge || usedFall || heavyBlocksFall;

    let rtBlock = '';
    if (op.isRedTerror) {
      rtBlock = `
        <div class="action-card" style="border-color:rgba(239,68,68,0.65);background:rgba(239,68,68,0.08);">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:900;font-size:13px;color:#fca5a5;">레드 테러: 지하 잠복 / 지상 출현 (1 AP)</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">잠복 시 땅굴 마커 배치 &amp; 재생 토큰 +1 · 지상 출현 시 이번 운용 이동력 -2"</div>
            </div>
            <button class="btn btn-xs btn-red shrink-0" onclick="toggleRedTerrorUnderground('${op.id}')">${op.rtUnderground?'지상 출현':'지하 잠복'}</button>
          </div>
          <div class="flex gap-1 mt-1" style="flex-wrap:wrap;">
            <button class="btn btn-xs btn-ghost-orange" onclick="toggleRedTerrorMode('${op.id}')">${op.rtMode==='hunt'?'현재 사냥 → 잠복 전환':'현재 잠복 → 사냥 전환'}</button>
            <button class="btn btn-xs btn-ghost-cyan" onclick="consumeRedTerrorRegen('${op.id}')">재생 토큰 소모 (${op.rtRegenTokens||0})</button>
          </div>
        </div>`;
    }

    const aqAirborneCardHtml = isAirborneOp ? buildAquilonAirbornePanelHtml(op, team, teamKey, readOnlyTurn, remAp) : '';
    const extOpPanelHtml = (!dead && typeof renderExtraFactionOpControlPanel === 'function')
      ? renderExtraFactionOpControlPanel(op, team, teamKey, readOnlyTurn, remAp)
      : '';
    body.innerHTML = `
      ${aqAirborneCardHtml}
      ${extOpPanelHtml}
      ${isCt ? `
        <div class="cond-check-box" style="padding:8px 10px;">
          <div class="cond-check-title">대응 수행 중 · 무료 1 AP · 이동 최대 2" 제한 (엄호 불가 · 중화기 이동제한 동일)</div>
          <div style="font-size:11px;color:#fde68a;">KT24 공식 대응 규칙(2025): 등반·낙하·접근 지형(문 등) 추가 비용 포함 총 이동 최대 <b>2"</b> 제한(일반 대원은 대응으로 문/접근 지형 통과 불가) · 중화기(Heavy)는 이동 제한 조건 동일 적용 · 엄호(Guard) 불가.</div>
        </div>` : ''}
      ${isImmobileOp ? `
        <div class="cond-check-box danger" style="padding:8px 10px;">
          <div class="cond-check-title">이동 불가 고정 장치 (M 0")</div>
          <div style="font-size:11px;color:#fecaca;">이 장치는 이동력이 0"이므로 재배치·질주·돌격·후퇴를 수행할 수 없습니다. (6" 신호 지원·체력 추적만 사용)</div>
        </div>` : `
      <div class="rule-alert-cyan" style="font-size:11px;line-height:1.45;">
        <div><b>현재 이동력:</b> 기본 ${baseMove}" → <b style="color:var(--orange);">적용 ${ctMoveCap}"</b> ${isCt ? '(대응 2" 제한)' : (injured ? (ignoreInjMove ? '(부상 이동 무시)' : `(${ktTokenSvg('injured', 15)} 부상 -2" · 최솟값 4")`) : '(정상)')}</div>
        <div><b>장악 범위:</b> ${op.isRedTerror ? '가로 1" · 세로 6" (레드 테러 특수)' : '가로 1" (시야 확보 시)'} · <b>질주(${ctDashCap}")</b>는 부상 미적용 (등반 불가)</div>
        <div style="font-size:10px;color:#a5f3fc;margin-top:2px;"><b>2025~2026 이동·지형:</b> 등반 최소 2"(질주 불가) · 낙하 행동당 2" 무시 · 점프 2"↑ 고지 출발 난간 넘은 뒤 최고점 기준 수평 4"(착지 1"↓ 무시) · 액션 중 스탯 변화/인터럽트 부상은 액션 종료 후 적용</div>
      </div>`}

      ${(op.statusTags && op.statusTags.guard) ? `
        <div class="action-card used" style="border-color:var(--emerald);">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:900;font-size:13px;color:var(--emerald);display:flex;align-items:center;gap:6px;">${ktTokenSvg('guard', 18)}<span>현재 엄호 대기 중</span></div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">적이 행동·이동을 마치거나 <b>배치(Set up)</b>된 직후 인터럽트 사격/근접 가능 (수행 시 같은 TP 대응 불가).</div>
            </div>
            <button class="btn btn-xs btn-ghost-red shrink-0" onclick="toggleStatusTag('${op.id}','guard','${teamKey}');renderOpControlModal();">엄호 해제</button>
          </div>
        </div>` : ''}
      ${(op.statusTags && op.statusTags.stunned) ? `
        <div class="cond-check-box danger" style="padding:8px 10px;">
          <div style="font-weight:900;font-size:12px;color:#fca5a5;display:flex;align-items:center;gap:6px;">${ktTokenSvg('stun', 18)}<span>혼미 적용 중 — 이번 운용 최대 AP -1 (턴 종료 시 자동 해제)</span></div>
        </div>` : ''}
      ${hShot ? `
        <div class="cond-check-box" style="padding:8px 10px;">
          <div style="font-weight:900;font-size:12px;color:#fde68a;">중화기(중화기) 사격 완료 — ${hShot==='dash_only'?'질주 외 이동 금지':(hShot==='reposition_only'?'재배치 외 이동 금지':'이번 운용 추가 이동 금지')}</div>
        </div>` : ''}
      ${concealBlocksCharge ? `
        <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:rgba(6,182,212,0.5);">
          <span style="font-size:11px;color:var(--cyan);font-weight:800;display:inline-flex;align-items:center;gap:5px;">${ktTokenSvg('conceal', 17)}<span>은폐 상태 — 돌격/비소음 사격 시 교전 전환 필요</span></span>
          <button class="btn btn-xs btn-orange shrink-0" style="display:inline-flex;align-items:center;gap:4px;${orderBlock&&!dead?'opacity:0.82;':''}" ${dead?'disabled':''} onclick="requestOrderChange('${op.id}','engage','${teamKey}')">${ktTokenSvg('engage', 16)}<span>교전 전환${orderBlock ? ' 🔒' : ''}</span></button>
        </div>` : ''}
      ${rtBlock}
      ${(teamKey === 'enemy' && state.npoMode && !dead) ? buildOpControlNpoInlineHtml(op) : ''}

      <div class="action-card ${usedRep?'used':''} ${repBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">재배치 <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">최대 <b>${ctMoveCap}"</b> 이동 · 적 장악 범위(1") 진입 불가</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0" ${dead||remAp<1||repBlocked?'disabled':''} onclick="spendActionAp('reposition','재배치',1)">${usedRep?'사용됨':'사용 (-1 AP)'}</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">1운용 1회 · 돌격·후퇴와 병행 불가</div>
      </div>

      <div class="action-card ${usedDash?'used':''} ${dashBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">질주 <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">최대 <b>${ctDashCap}"</b> 이동 (부상 페널티 미적용) · 적 장악 범위(1") 진입 불가</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0" ${dead||remAp<1||dashBlocked?'disabled':''} onclick="spendActionAp('dash','질주',1)">${usedDash?'사용됨':'사용 (-1 AP)'}</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">1운용 1회 · 돌격과 병행 불가</div>
      </div>

      <div class="action-card ${usedCharge?'used':''} ${chargeBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">돌격 <span class="badge badge-orange mono">1 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">최대 <b>${ctChargeCap}"</b> 이동 ${isCt?'(대응 2" 제한)':(isMurderwing?`(일반 ${effMove+2}" / BOOST 도약 돌격 7" [26.12.02])`:`(${effMove}" + 2")`)} · 적 장악 범위(1") 내 진입 필수</div>
          </div>
          <button class="btn btn-xs btn-orange shrink-0" ${dead||remAp<1||chargeBlocked?'disabled':''} onclick="spendActionAp('charge','돌격',1)">${usedCharge?'사용됨':'사용 (-1 AP)'}</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">1운용 1회 · ${canStealthCharge ? '은폐 돌격 가능' : '교전 명령 필요'} · 재배치·질주·후퇴 병행 불가</div>
      </div>

      ${(() => {
        const hasSpDodge = Array.isArray(team.usedFirefightPloys) && team.usedFirefightPloys.includes('sp_f3');
        const fallCost = hasSpDodge ? 1 : 2;
        const fallTag = hasSpDodge ? ' (회피)' : '';
        return `<div class="action-card ${usedFall?'used':''} ${fallBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">후퇴 <span class="badge ${fallCost===1?'badge-emerald':'badge-soft-red'} mono">${fallCost} AP${fallTag}</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">적 장악 범위(1") 내에서 이탈하여 최대 <b>${ctMoveCap}"</b> 이동</div>
          </div>
          <button class="btn btn-xs btn-ghost-red shrink-0" ${dead||remAp<fallCost||fallBlocked?'disabled':''} onclick="spendActionAp('fallback','후퇴',${fallCost})">${usedFall?'사용됨':`사용 (-${fallCost} AP)`}</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">1운용 1회 · 재배치·돌격과 병행 불가</div>
      </div>`;
      })()}

      ${(() => {
        const alreadyGuarded = !!(op.statusTags && op.statusTags.guard) || used.includes('엄호');
        const guardBlocked = dead || readOnlyTurn || isCt || isAirborneOp || op.order !== 'engage' || alreadyGuarded || remAp < 1;
        const guardLabel = isCt
          ? '대응 중 엄호 불가'
          : (isAirborneOp
            ? '착지 후 엄호 가능'
            : (alreadyGuarded
              ? '엄호 적용 중'
              : (op.order !== 'engage' ? '은폐 중 엄호 불가' : '엄호 (-1 AP)')));
        if (state.appMode === 'devlan' && teamKey === 'my' && state.devlan) {
          const mid = state.devlan.missionId;
          let dvBtn = `<button class="btn btn-sm btn-ghost-orange" onclick="closeOpControlModal();openDevlanDeckModal(false);">데블란 미션 관리</button>`;
          if (mid === 1) {
            const isEsc = Array.isArray(state.devlan.escapedAllyIds) && state.devlan.escapedAllyIds.includes(op.id);
            dvBtn = `<button class="btn btn-sm ${isEsc?'btn-emerald':'btn-ghost-emerald'}" ${isAirborneOp?'disabled':''} onclick="toggleDevlanAllyEscaped('${op.id}');renderOpControlModal();">${isAirborneOp?'착지 후 탈출 가능':(isEsc?'도주 기록됨 (취소)':'탈출선 도주 기록')}</button>`;
          } else if (mid === 2) {
            const intact = (state.devlan.m2Tunnels || []).find(t => !t.destroyed);
            dvBtn = `<button class="btn btn-sm btn-ghost-orange" ${state.tp<2||!intact||dead||readOnlyTurn||isAirborneOp||remAp<1?'disabled':''} onclick="closeOpControlModal();openM2DestroyTunnelModal(${intact?intact.id:1});">터널 파괴 (1AP · TP2+)</button>`;
          } else if (mid === 3) {
            dvBtn = `<button class="btn btn-sm btn-ghost-cyan" ${dead||readOnlyTurn||isAirborneOp||remAp<1?'disabled':''} onclick="closeOpControlModal();openM3ScanModal();">SCAN 행동 (1AP)</button>`;
          } else if (mid === 4) {
            dvBtn = `<button class="btn btn-sm btn-ghost-cyan" ${dead||readOnlyTurn||isAirborneOp||remAp<1?'disabled':''} onclick="closeOpControlModal();openM4SearchModal();">수색 덱 뽑기 (1AP)</button>`;
          } else if (mid === 5) {
            dvBtn = `<button class="btn btn-sm btn-ghost-orange" onclick="closeOpControlModal();openDevlanDeckModal(false);">매복 구역 확인</button>`;
          } else if (mid === 6) {
            dvBtn = `<button class="btn btn-sm btn-ghost-cyan" onclick="closeOpControlModal();openM6ZoneTrackerModal();">구역 1~4 판정기</button>`;
          } else if (mid === 7 && !state.devlan.quarrySighted) {
            dvBtn = `<button class="btn btn-sm btn-ghost-red" onclick="closeOpControlModal();triggerM7QuarrySighted();">구역4 포착 발동</button>`;
          } else if (mid === 8) {
            dvBtn = `<button class="btn btn-sm btn-ghost-orange" ${dead||readOnlyTurn||isAirborneOp||remAp<1?'disabled':''} onclick="closeOpControlModal();openM8PlantBeaconModal();">비콘 설치 (1AP)</button>`;
          } else if (mid === 9) {
            dvBtn = `<button class="btn btn-sm btn-ghost-orange" onclick="closeOpControlModal();openM9HeroicDefianceModal();">영웅적 저항</button>`;
          }
          return `<div class="grid-2">
            ${dvBtn}
            <button class="btn btn-sm" ${guardBlocked?'disabled':''} onclick="spendActionAp('guard','엄호',1)">${guardLabel}</button>
          </div>`;
        }
        const curCrit = getActiveCritOp();
        const mActName = (curCrit && curCrit.missionAction) ? curCrit.missionAction.name : '미션 행동';
        const aqExemp = (team.factionId === 'tempestus_aquilons' && Array.isArray(team.usedFirefightPloys) && team.usedFirefightPloys.includes('aq_f3') && (op.apl || 2) <= 2 && !String(op.name || '').includes('센트리'));
        const baseMCost = (curCrit && curCrit.missionAction) ? (curCrit.missionAction.ap || 1) : 1;
        const mActCost = Math.max(0, baseMCost - (aqExemp ? 1 : 0));
        const usedMissionThisAct = used.includes(mActName) || (Array.isArray(op.apHistory) && op.apHistory.some(h => h && h.isMissionAction));
        const maxTpMission = (curCrit && curCrit.missionAction && curCrit.missionAction.maxPerTp) ? curCrit.missionAction.maxPerTp : 0;
        const tpMissionFull = maxTpMission > 0 && typeof getTeamMissionActionCount === 'function' && getTeamMissionActionCount(teamKey, state.tp) >= maxTpMission;
        const missionBlocked = dead || readOnlyTurn || isAirborneOp || usedMissionThisAct || tpMissionFull || remAp < mActCost;
        const missionLabel = isAirborneOp
          ? '착지 후 미션 가능'
          : (usedMissionThisAct
            ? `${esc(mActName)} 완료`
            : (tpMissionFull ? `TP ${state.tp} 한도 도달` : `${esc(mActName)} (-${mActCost} AP)`));
        return `<div class="grid-2">
          <button class="btn btn-sm ${curCrit&&curCrit.missionAction&&!missionBlocked?'btn-ghost-emerald':''}" ${missionBlocked?'disabled':''} onclick="spendActionAp('mission','${jsStr(mActName)}',${mActCost})">${missionLabel}</button>
          <button class="btn btn-sm" ${guardBlocked?'disabled':''} onclick="spendActionAp('guard','엄호',1)">${guardLabel}</button>
        </div>`;
      })()}
    `;
  } else if (tab === 'attack') {
    const ws = getOpWeapons(op);
    const hasSlots = op.slots && op.slots.length > 0;
    const doubleAttack = (tr.tags || []).some(t => t.includes('아스타르테스') || t.includes('핫샷'));
    const usedRep = used.includes('재배치');
    const usedDash = used.includes('질주') || (used.includes('질주') || used.includes('질주'));
    const usedCharge = used.includes('돌격');
    const usedFall = used.includes('후퇴');
    const movedAny = usedRep || usedDash || usedCharge || usedFall;
    const allowFree = !!(opControlCtx && opControlCtx.allowFreeAttack);
    const hasGuard = !!(op.statusTags && op.statusTags.guard);

    const isAirborneOp = (team.factionId === 'tempestus_aquilons' && !op.dropped && !dead);
    const guardInterruptMode = !dead && !isAirborneOp && readOnlyTurn && hasGuard;
    const precursorDropExempt = usedRep && isPrecursorDropLandOnly(op, team, used);
    let hasRuleBlockedWeapon = false;
    const wRows = [];
    ws.forEach(w => {
      (w.profiles || []).forEach(p => {
        const lim = getWeaponRemUses(op, p);
        const exhausted = lim && lim.rem <= 0;
        const pwr = parseWeaponRules(p.wr);
        const baseRuleReason = isAirborneOp
          ? '공중 대기 중 (착지 필요)'
          : (guardInterruptMode
            ? ((w.type === 'ranged' && op.order === 'conceal' && !pwr.silent) ? '은폐 중 비소음 불가' : '')
            : getWeaponAttackBlockReason(op, team, w, p, used, movedAny));
        if (!isAirborneOp && baseRuleReason && baseRuleReason !== '은폐 중 비소음 불가') {
          hasRuleBlockedWeapon = true;
        }
        const ruleReason = isAirborneOp ? baseRuleReason : (allowFree ? '' : baseRuleReason);
        const apBlocked = !guardInterruptMode && (remAp < 1 && !hasGuard && !allowFree);
        const turnBlocked = readOnlyTurn && !guardInterruptMode;
        const concealOnlyBlocked = !dead && !turnBlocked && !exhausted && !apBlocked && (ruleReason === '은폐 중 비소음 불가');
        const isHardBlocked = dead || turnBlocked || exhausted || (!!ruleReason && !concealOnlyBlocked) || apBlocked;
        const isBlocked = isHardBlocked || concealOnlyBlocked;
        const blockTag = turnBlocked ? '상대 차례' : (exhausted ? '소진됨' : (ruleReason ? `${ruleReason}` : (apBlocked ? '0 AP 부족' : '')));
        const safePName = jsStr(p.name);
        const actionCall = concealOnlyBlocked
          ? `confirmEngageAndAttack('${op.id}','${w.type}','${safePName}','${teamKey}',${allowFree?'true':'false'})`
          : `launchAttackFromControl('${op.id}','${w.type}','${safePName}','${teamKey}',${allowFree?'true':'false'})`;
        wRows.push(`
          <div class="action-card ${isHardBlocked ? 'blocked' : ''}" style="padding:10px;${!isHardBlocked ? 'cursor:pointer;' : ''}" ${!isHardBlocked ? `onclick="${actionCall}"` : ''}>
            <div class="flex items-center justify-between gap-2">
              <div class="flex-1" style="min-width:0;">
                <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                  <span style="font-weight:800;font-size:13px;color:#fff;display:inline-flex;align-items:center;gap:5px;"><span class="badge ${w.type==='ranged'?'badge-cyan':'badge-orange'}" style="font-size:9px;padding:1px 5px;">${w.type==='ranged'?'사격':'근접'}</span><span>${esc(p.name)}</span></span>
                  ${lim ? `<span class="badge ${exhausted ? 'badge-soft-red' : 'badge-orange'} mono">${exhausted ? `소진 0/${lim.limit}` : `잔여 ${lim.rem}/${lim.limit}`}</span>` : ''}
                  ${blockTag && !exhausted ? `<span class="badge badge-soft-red">${esc(blockTag)}</span>` : ''}
                </div>
                <div class="mono" style="font-size:11px;color:var(--muted);margin-top:2px;">ATK <b style="color:#fff;">${p.atk}</b> · HIT <b style="color:#fff;">${esc(p.hit)}</b> · DMG <b style="color:var(--orange);">${esc(p.dmg)}</b></div>
              </div>
              <div class="flex items-center gap-1 shrink-0" onclick="event.stopPropagation()">
                ${lim && lim.used > 0 ? `<button type="button" class="btn btn-xs" style="min-width:30px;padding:0 6px;" title="사용 횟수 복구" onclick="restoreWeaponUse('${op.id}','${safePName}','${teamKey}')">↺</button>` : ''}
                <button type="button" class="btn btn-xs ${concealOnlyBlocked?'btn-ghost-orange':(guardInterruptMode?'btn-emerald':(w.type==='ranged'?'btn-cyan':'btn-orange'))}" ${isHardBlocked ? 'disabled' : ''} onclick="${actionCall}">
                  ${isHardBlocked ? (turnBlocked ? '상대 차례' : (exhausted ? '소진됨' : (ruleReason ? '제한됨' : '0 AP'))) : (concealOnlyBlocked ? '교전 후 사격' : (guardInterruptMode ? `엄호 ${w.type==='ranged'?'사격':'근접'}` : `${w.type==='ranged'?'사격':'근접'} ${remAp>=1?'(-1AP)':(hasGuard?'(엄호)':'(무료)')}`))}
                </button>
              </div>
            </div>
            ${renderWeaponRuleChipsHtml(p.wr)}
          </div>`);
      });
    });

    const aqAirborneAtkHtml = isAirborneOp ? buildAquilonAirbornePanelHtml(op, team, teamKey, readOnlyTurn, remAp) : '';
    body.innerHTML = `
      ${aqAirborneAtkHtml}
      ${!isAirborneOp && op.order === 'conceal' ? `
        <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:rgba(6,182,212,0.55);background:rgba(6,182,212,0.08);">
          <span style="font-size:11px;color:var(--cyan);font-weight:800;display:inline-flex;align-items:center;gap:5px;">${ktTokenSvg('conceal', 17)}<span>은폐 명령 — 무성 무기만 사격 가능</span></span>
          <button class="btn btn-xs btn-orange shrink-0" style="display:inline-flex;align-items:center;gap:4px;${orderBlock&&!dead?'opacity:0.82;':''}" ${dead?'disabled':''} onclick="requestOrderChange('${op.id}','engage','${teamKey}')">${ktTokenSvg('engage', 16)}<span>교전 전환${orderBlock ? ' 🔒' : ''}</span></button>
        </div>` : ''}
      ${!dead && ((remAp < 1 && !hasGuard) || used.includes('사격') || used.includes('근접') || hasRuleBlockedWeapon || allowFree) ? `
        <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:${allowFree?'var(--emerald)':'rgba(239,68,68,0.5)'};">
          <span style="font-size:11px;color:${allowFree?'var(--emerald)':'#fca5a5'};font-weight:800;">${allowFree ? '특수 룰 예외 허용됨 (AP·이동·횟수 제한 해제)' : (movedAny && remAp >= 1 && !used.includes('사격') && !used.includes('근접') ? '이동 후 사격·근접·중화기 제한 적용 중 (특수 상황 시 예외 허용)' : 'KT24 1운용 1회 행동 · 이동·AP 제한 적용 중')}</span>
          <button class="btn btn-xs ${allowFree?'btn-ghost-emerald':'btn-ghost-orange'} shrink-0" onclick="toggleAllowFreeAttack()">${allowFree?'제한 복구':'예외 허용'}</button>
        </div>` : ''}
      <div class="rule-alert" style="font-size:11px;line-height:1.45;">
        <div>• <b>사격 (1 AP):</b> 교전 명령 필요(무성 무기는 은폐 가능) · 주사위를 굴릴 때 AP가 차감됩니다</div>
        <div>• <b>근접 (1 AP):</b> 적 장악 범위(1") 이내 &amp; 시야 확보 (재배치·질주·후퇴 후 기본 잠금${precursorDropExempt ? ' · <span style="color:var(--emerald);font-weight:800;">프리커서 강하 착지 예외 적용</span>' : ''})</div>
        ${doubleAttack ? `<div style="color:var(--emerald);font-weight:800;margin-top:2px;">• ✓ 특수 화력 보유: 조건 충족 시 같은 운용에 2회 공격 가능!</div>` : ''}
      </div>

      <div class="flex items-center justify-between">
        <span class="mono" style="font-size:11px;color:var(--cyan);font-weight:800;">장착 무장 (${ws.length}) · 키워드 터치 시 규칙 설명</span>
        <button class="btn btn-xs ${hasSlots?'btn-ghost-orange':''}" onclick="openLoadoutModal('tracker','${op.id}',event,'${teamKey}')">${hasSlots?'무기 변경 ⇄':'무장 편집'}</button>
      </div>

      <div class="space-y-2">
        ${wRows.length ? wRows.join('') : '<div class="card text-center" style="font-size:12px;color:var(--dim);">장착된 무기가 없습니다. [무장 편집]에서 추가하세요.</div>'}
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--muted);font-weight:800;">비전투 피격 / 체력 수동 보정 (함정·과열·치유 등)</div>
        <div class="grid-3">
          <button class="btn btn-xs btn-ghost-red" ${dead?'disabled':''} onclick="closeOpControlModal();openManualHitModal('${op.id}','${teamKey}')">피격 처리</button>
          <button class="btn btn-xs btn-ghost-orange mono" onclick="applyDamageWithTriggers('${teamKey}','${op.id}',1);if(opControlCtx)renderOpControlModal();">-1 W</button>
          <button class="btn btn-xs btn-ghost-emerald mono" onclick="healWounds('${op.id}',1,'${teamKey}');if(opControlCtx)renderOpControlModal();">+1 W 회복</button>
        </div>
      </div>
    `;
  } else {
    // Tab 3: 엄폐 · 은폐 · 특성
    const allTraits = [];
    if (tr.fnp > 0) allTraits.push(`FNP ${tr.fnp}+`);
    if (tr.dr > 0) allTraits.push('피해 경감 -1');
    if (tr.isMedic) allTraits.push('메딕!');
    if (tr.deathCheck) allTraits.push('사망 체크');
    (tr.tags || []).forEach(tg => { if (!allTraits.includes(tg)) allTraits.push(tg); });

    body.innerHTML = `
      <div class="card space-y-2" style="padding:11px;">
        <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
          <span class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">명령 &amp; 전술 상태 토글</span>
          ${!dead ? (orderBlock
            ? `<span style="font-size:10px;color:#fde68a;font-weight:800;">🔒 ${esc(orderBlock.shortReason)} (터치 시 사유·예외)</span>`
            : `<span style="font-size:10px;color:var(--emerald);font-weight:800;">✓ 운용 시작 전 전환 가능</span>`) : ''}
        </div>
        <div class="grid-2">
          <button class="btn btn-sm ${op.order==='engage'?'btn-orange':'btn-ghost-orange'}" style="display:inline-flex;align-items:center;justify-content:center;gap:6px;${orderBlock&&op.order!=='engage'&&!dead?'opacity:0.78;':''}" ${dead?'disabled':''} onclick="requestOrderChange('${op.id}','engage','${teamKey}')">${ktTokenSvg('engage', 21)}<span>교전${orderBlock&&op.order!=='engage'?' 🔒':''}</span></button>
          <button class="btn btn-sm ${op.order==='conceal'?'btn-cyan':'btn-ghost-cyan'}" style="display:inline-flex;align-items:center;justify-content:center;gap:6px;${orderBlock&&op.order!=='conceal'&&!dead?'opacity:0.78;':''}" ${dead?'disabled':''} onclick="requestOrderChange('${op.id}','conceal','${teamKey}')">${ktTokenSvg('conceal', 21)}<span>은폐${orderBlock&&op.order!=='conceal'?' 🔒':''}</span></button>
        </div>
        <div class="flex gap-2 mt-1" style="flex-wrap:wrap;">
          <button class="t-chip ${(op.statusTags&&op.statusTags.cover)?'active-cyan':''}" onclick="toggleStatusTag('${op.id}','cover','${teamKey}');renderOpControlModal();"><span class="kt-common-tok kt-common-tok-sm kt-tok-cover">${ktTokenSvg('cover', 17)}<span>엄폐</span></span></button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.vantage)?'active-orange':''}" onclick="toggleStatusTag('${op.id}','vantage','${teamKey}');renderOpControlModal();"><span class="kt-common-tok kt-common-tok-sm kt-tok-vantage">${ktTokenSvg('vantage', 17)}<span>고지</span></span></button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.aura)?'active-purple':''}" onclick="toggleStatusTag('${op.id}','aura','${teamKey}');renderOpControlModal();"><span class="status-tok status-tok-sm status-tok-purple">오라</span></button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.guard)?'active-cyan':''}" onclick="toggleStatusTag('${op.id}','guard','${teamKey}');renderOpControlModal();"><span class="kt-common-tok kt-common-tok-sm kt-tok-guard">${ktTokenSvg('guard', 17)}<span>엄호</span></span></button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.stunned)?'active-orange':''}" onclick="toggleStatusTag('${op.id}','stunned','${teamKey}');renderOpControlModal();"><span class="kt-common-tok kt-common-tok-sm kt-tok-stun">${ktTokenSvg('stun', 17)}<span>혼미 -1AP</span></span></button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.poisoned)?'active-purple':''}" onclick="toggleStatusTag('${op.id}','poisoned','${teamKey}');renderOpControlModal();"><span class="status-tok status-tok-sm status-tok-purple">독성</span></button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.carrying)?'active-orange':''}" onclick="toggleStatusTag('${op.id}','carrying','${teamKey}');renderOpControlModal();"><span class="kt-common-tok kt-common-tok-sm kt-tok-carry">${ktTokenSvg('carry', 17)}<span>운반</span></span></button>
          <button class="t-chip ${op.counteracted?'active-orange':''}" onclick="toggleCounteracted('${op.id}','${teamKey}');renderOpControlModal();"><span class="kt-common-tok kt-common-tok-sm kt-tok-counteract">${ktTokenSvg('counteract', 17)}<span>대응 완료</span></span></button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.marked)?'active-cyan':''}" onclick="toggleStatusTag('${op.id}','marked','${teamKey}');renderOpControlModal();"><span class="status-tok status-tok-sm status-tok-cyan">정의의 표식</span></button>
          ${team.factionId==='tempestus_aquilons' ? `<button class="t-chip ${op.dropped?'active-cyan':''}" onclick="toggleDropped('${op.id}','${teamKey}');renderOpControlModal();">${op.dropped?'강하 완료':'공중 대기'}</button>` : ''}
          ${team.factionId==='celestian_insidiants' ? `<button class="t-chip ${op.inspiring?'active-orange':''}" onclick="toggleInspiring('${op.id}','${teamKey}');renderOpControlModal();">${op.inspiring?'고무됨 (중상)':'☆ 고무 해제'}</button>` : ''}
        </div>
      </div>

      <div class="card space-y-2" style="padding:11px;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">테이블탑 모델 식별 색상 &amp; 번호 태그</div>
        <div class="color-palette">
          ${MODEL_COLOR_PALETTE.map(c => `
            <button type="button" class="color-swatch ${(op.markerColor||'')===c.hex?'selected':''}" style="${c.hex?`background:${c.hex};`:''}" title="${c.name}" onclick="setOpMarkerColor('${op.id}','${c.hex}','${teamKey}')">${c.hex?'':'✕'}</button>
          `).join('')}
        </div>
        <input type="text" value="${esc(op.markerTag||'')}" maxlength="10" oninput="setOpMarkerTag('${op.id}',this.value,'${teamKey}')" placeholder="짧은 번호/별명 태그 (예: 1, A, 깃발)">
      </div>

      <div class="card space-y-2" style="padding:11px;font-size:11px;line-height:1.5;color:#cbd5e1;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">KT24 방어 · 시야 핵심 규칙 요약</div>
        <div>• <b style="color:#a5f3fc;">은폐:</b> 엄폐 상태면 2" 밖 적의 사격 대상 지정 불가 (색적·고지 저밀도 엄폐 예외). 사격(무성 제외)·돌격 불가.</div>
        <div>• <b style="color:#a5f3fc;">엄폐:</b> 지형 1" 이내 &amp; 사격선이 지형을 가로지를 때 방어 주사위 1개 자동 보전 (포화 시 무시 · <b>26.12 패치:</b> 휴대용 바리케이드는 내부에 위치해야 엄폐 인정).</div>
        <div>• <b style="color:#fde68a;">차폐:</b> 고밀도 엄폐 지형이 양쪽 1" 초과 떨어져 시야를 가릴 때, 공격 결정적 성공→일반 강등 &amp; 공격 일반 성공 1개 제거.</div>
        <div>• <b style="color:#fde68a;">고지:</b> 2"↑(정확 1)·4"↑(정확 2)은 <b>교전(Engage) 대상</b> 한정. 저밀도 엄폐 뒤 은폐 적 조준 가능(방어자 2일반 또는 1치명). <b>26.10.28:</b> 아래서 고지 위 사격 시 대상 장악 범위 흉벽은 사격선이 아래를 지나도 엄폐 인정.</div>
      </div>

      ${(() => {
        const selIds = Array.isArray(team.selectedEquipIds) ? team.selectedEquipIds : [];
        const selItems = (Array.isArray(team.equip) ? team.equip : []).filter(e => e && (selIds.includes(e.id) || e.custom));
        if (!selItems.length) {
          return `<div class="card flex items-center justify-between gap-2" style="padding:9px 11px;">
            <span style="font-size:11px;color:var(--dim);">선택된 전투 장비 없음 (미선택 장비 발동 차단)</span>
            <button type="button" class="btn btn-xs btn-ghost-orange shrink-0" onclick="closeOpControlModal();openTokenHub('equip');">장비 선택 →</button>
          </div>`;
        }
        return `<div class="card space-y-2" style="padding:10px 11px;border-color:rgba(245,158,11,0.45);">
          <div class="flex items-center justify-between gap-2">
            <span class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">선택된 팀 전투 장비 (${selItems.length})</span>
            <button type="button" class="btn btn-xs btn-ghost-cyan shrink-0" style="min-height:24px;" onclick="closeOpControlModal();openTokenHub('equip');">장비 사용/관리 →</button>
          </div>
          <div class="flex gap-1" style="flex-wrap:wrap;">
            ${selItems.map(eq => {
              const scope = typeof getTeamEquipUsageScope === 'function' ? getTeamEquipUsageScope(eq.id, eq) : 'passive';
              const tag = scope === 'passive' ? '상시' : `${eq.count}/${eq.max}`;
              return `<span class="badge ${eq.isFaction?'badge-orange':'badge-cyan'}">${esc(eq.name)} (${tag})</span>`;
            }).join('')}
          </div>
        </div>`;
      })()}

      <div class="card space-y-2" style="padding:11px;">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">보유 유닛 특성 (터치하여 효과 확인)</div>
        <div class="flex gap-1" style="flex-wrap:wrap;">
          ${allTraits.length ? allTraits.map(tg => `<button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','${esc(tg).replace(/'/g,"\\'")}',event)">${esc(tg)}</button>`).join('') : '<span style="font-size:11px;color:var(--dim);">등록된 특수 특성이 없습니다.</span>'}
        </div>
      </div>

      <div>
        <div style="font-size:10px;color:var(--muted);margin-bottom:4px;">상태 메모 (혼미, 독, 토큰 등)</div>
        <input type="text" value="${esc(op.memo||'')}" oninput="updateMemo('${op.id}',this.value,'${teamKey}')" placeholder="상태 메모 입력...">
      </div>
    `;
  }

  // 하단 고정 푸터: 턴 종료(소진) 및 대응(Counteract) 전용 실행 흐름
  const devlanEndHint = (state.appMode === 'devlan' && teamKey === 'my') ? ' (→ NPO 카드 1장 자동 드로우)' : '';
  const teamReadyCnt = team.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  const canCounteract = !dead && !op.ready && !op.counteracting && !op.counteracted && teamReadyCnt === 0 && op.order === 'engage';
  const isAirborneFooter = (team.factionId === 'tempestus_aquilons' && !op.dropped && !dead);
  document.getElementById('oc-foot').innerHTML = dead ? `
    <div class="grid-2">
      <button class="btn btn-emerald" onclick="healWounds('${op.id}',1,'${teamKey}');renderOpControlModal();">1W 부활</button>
      <button class="btn" onclick="closeOpControlModal()">닫기</button>
    </div>
  ` : (readOnlyTurn ? `
    <div class="grid-2">
      <button class="btn btn-ghost-red" onclick="closeOpControlModal();openManualHitModal('${op.id}','${teamKey}')">피격 처리</button>
      <button class="btn btn-cyan" onclick="closeOpControlModal()">확인 · 닫기</button>
    </div>
  ` : (op.ready ? (isAirborneFooter ? `
    <button class="btn w-full" style="min-height:46px;font-size:13.5px;border-color:rgba(6,182,212,0.55);color:#e2e8f0;" onclick="performAquilonExpend('${teamKey}','${op.id}')">
      상공 소진 (공중 대기 유지 · 턴 종료)${devlanEndHint}
    </button>
  ` : `
    <button class="btn btn-emerald w-full ${remAp===0?'tut-pulse':''}" style="min-height:46px;font-size:14px;" onclick="finishOperativeActivation('${teamKey}','${op.id}')">
      ${remAp===0 ? '✓ 잔여 0 AP — 턴 종료 (운용 완료)' : '✓ 턴 종료 (운용 완료)'}${devlanEndHint}
    </button>
  `) : (op.counteracting ? `
    <div class="space-y-2">
      <button class="btn btn-orange w-full ${remAp===0?'tut-pulse':''}" style="min-height:46px;font-size:14px;" onclick="finishCounteractActivation('${teamKey}','${op.id}')">대응 완료 → 턴 넘기기${devlanEndHint}</button>
      <button class="btn btn-xs btn-ghost-red w-full" onclick="cancelOpActivationAndClose('${teamKey}','${op.id}')">대응 취소 (1 AP 회수)</button>
    </div>
  ` : (canCounteract ? `
    <div class="space-y-2">
      <button class="btn btn-orange w-full" style="min-height:46px;font-size:14px;" onclick="startCounteractActivation('${teamKey}','${op.id}')">대응 시작 (무료 1 AP · 이동 2" 제한)</button>
      <div class="grid-2">
        <button class="btn btn-xs btn-ghost-cyan" onclick="resetOpActivationAp()">준비 상태로 복구</button>
        <button class="btn btn-xs" onclick="closeOpControlModal()">닫기</button>
      </div>
    </div>
  ` : `
    <div class="space-y-2">
      ${op.counteracted ? '<div class="badge badge-orange w-full" style="justify-content:center;padding:5px;">이번 TP 대응 이미 완료 (요원당 1회 제한)</div>' : ''}
      <div class="grid-2">
        <button class="btn btn-ghost-cyan" onclick="resetOpActivationAp()">준비 상태로 되돌리기</button>
        <button class="btn" onclick="closeOpControlModal()">닫기</button>
      </div>
    </div>
  ` ))));
}

function switchTeam(t) { state.activeTeam = t; saveState(); renderTracker(); }
function adjustRes(k, d, teamKey = state.activeTeam) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (k === 'vp') {
    if (state.appMode === 'killteam') {
      openTokenHub(getActiveCritOp() ? 'score' : 'mission');
      toast('VP는 [미션·Op] 조건 충족 시 자동 계산됩니다. 미션 창을 열었습니다.');
      return;
    }
    pushUndo(`${teamKey==='my'?'내 팀':'상대'} VP 보정 ${d>0?'+':''}${d}`);
    if (!t.scores) t.scores = defaultTeamScores();
    t.scores.manualOffset = (t.scores.manualOffset || 0) + d;
    syncTeamVpTotals();
  } else {
    pushUndo(`${teamKey==='my'?'내 팀':'상대'} ${k.toUpperCase()} ${d>0?'+':''}${d}`);
    t[k] = Math.max(0, t[k] + d);
  }
  saveState();
  renderTracker();
}

function handleNextRound() {
  const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
  const nextTp = state.tp >= maxTp ? 1 : state.tp + 1;
  const aqWarns = [];
  ['my', 'enemy'].forEach(tk => {
    const t = state.teams[tk];
    if (!t || t.factionId !== 'tempestus_aquilons') return;
    const who = tk === 'my' ? '내 팀' : '상대 팀';
    const aq = getAquilonDropStats(t);
    if (state.tp === 1 && nextTp === 2 && aq.tp1NeedMore > 0) {
      aqWarns.push(`⚠️ [${who} 아퀼론 TP 1 규칙] 과반수(최소 ${aq.tp1MinGround}명) 지상 배치가 필요합니다 (현재 ${aq.groundTotal}/${aq.total}명 · ${aq.tp1NeedMore}명 부족).`);
    } else if (state.tp === 2 && nextTp === 3 && aq.airAlive > 0) {
      aqWarns.push(`⚠️ [${who} 아퀼론 TP 2 마감] 아직 공중 대기 중인 ${aq.airAlive}명은 TP 3 진입과 동시에 강하 마커 제거로 자동 무력화(0W) 처리됩니다!`);
    }
  });
  let msg = state.appMode === 'devlan'
    ? `TP ${nextTp}로 넘어가고 플레이어 CP +1, 잔여 AP·특성·예지(D3) 초기화 및 NPO 덱 재셔플 후 전략 단계 팝업을 열까요?`
    : `TP ${nextTp}로 넘어가고 잔여 AP·준비 상태·TP 특성·비저너리 예지(D3)를 초기화한 뒤 전략 단계(주도권·CP 지급)를 열까요?`;
  if (aqWarns.length) msg += `\n\n${aqWarns.join('\n')}`;

  openConfirm('다음 전환점으로 진행', msg, () => executeNextRound(true));
}

function executeNextRound(openStrategy = true) {
  const nextTp = state.appMode === 'devlan' ? (state.tp + 1) : (state.tp >= 4 ? 1 : state.tp + 1);
  pushUndo(`TP ${state.tp} → TP ${nextTp} 전환`);

  state.tp = nextTp;
  state.turnOwner = state.appMode === 'devlan' ? 'my' : 'free';
  state.roundReadyToAdvance = false;
  if (nextTp === 1) state.tp1InitPrompted = false;
  state.inProgressOp = null;
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  clearDevlanActiveTarget();
  if (typeof resetPloysForNewTp === 'function') resetPloysForNewTp();
  if (state.board && Array.isArray(state.board.markers)) {
    state.board.markers = state.board.markers.filter(m => !(m.isGasMarker && m.tpPlaced < state.tp));
  }

  const prescNotes = [];
  ['my','enemy'].forEach(k => {
    const team = state.teams[k];
    // 데블란 모드는 여기서 즉시 +1 CP, 일반 킬팀 모드는 전략 페이즈에서 선공(+1)/후공(+2) 결정 시 자동 지급
    if (state.appMode === 'devlan' && k === 'my') team.cp += 1;
    team.tpUses = {};
    if (team.factionId === 'nemesis_claw') {
      const hasVis = team.operatives.some(o => o.currentWounds > 0 && o.name.includes('비저너리'));
      team.prescience = hasVis ? rollD3() : 0;
      if (hasVis) prescNotes.push(`${k==='my'?'내 팀':'상대 팀'} 예지 ${team.prescience}pt`);
    }
    if (team.factionId === 'spectre_squad') {
      const hasVox = team.operatives.some(o => o.currentWounds > 0 && o.name.includes('복스'));
      team.fieldcraft = 2 + (hasVox ? 1 : 0);
      prescNotes.push(`${k==='my'?'내 팀':'상대'} 야전술 ${team.fieldcraft}pt`);
    }
    if (team.factionId === 'tempestus_aquilons') {
      const who = k === 'my' ? '내 팀' : '상대';
      const airOps = team.operatives.filter(o => o.currentWounds > 0 && !o.dropped);
      if (nextTp === 2 && airOps.length > 0) {
        prescNotes.push(`${who} 강하 마커 1개 제거 (TP 2 내 ${airOps.length}명 전원 착지 필수)`);
        addBattleLog(`[${who} 강하 투입] TP 2 진입 — 강하 마커 1개 제거, 잔여 상공 요원 ${airOps.length}명 이번 TP 착지 필수`);
      } else if (nextTp >= 3 && airOps.length > 0) {
        airOps.forEach(o => {
          o.currentWounds = 0;
          o.ready = false;
          o.remAp = 0;
        });
        prescNotes.push(`${who} 미착지 ${airOps.length}명 무력화`);
        addBattleLog(`[${who} 강하 투입] TP 3 진입 — 마지막 강하 마커 제거, 미착지 상공 요원 ${airOps.length}명 자동 무력화`);
      }
    }
    if (typeof runExtraFactionTpReset === 'function') {
      runExtraFactionTpReset(team, nextTp, prescNotes, k === 'my' ? '내 팀' : '상대');
    }
    team.operatives.forEach(o => {
      ensureOpStatusFields(o);
      o.aplMod = 0;
      o.actionsUsed = [];
      o.apHistory = [];
      o.endRemAp = 0;
      o.heavyShotType = '';
      o.lastShotWasBolt = false;
      o.shotBoltLog = [];
      o.actSnapshot = null;
      o.counteracting = false;
      o.counteracted = false;
      o.statusTags.guard = false;
      o.poisonCheckedTp = 0;
      o.dropObscuredTp = 0;
      if (o.currentWounds > 0) {
        o.ready = true;
        o.remAp = getMaxAp(o);
      } else {
        o.remAp = 0;
      }
      if (o.triggers && o.triggers.isMedic) o.triggers.medicUsed = false;
    });
  });

  addBattleLog(`TP ${state.tp} 시작${prescNotes.length ? ` (${prescNotes.join(', ')})` : ''}`);
  const prescStr = prescNotes.length ? ` · ${prescNotes.join(' / ')}` : '';

  if (state.appMode === 'devlan') {
    const m = getDevlanMission();
    if (!(m.id === 1 && !state.devlan.card1Drawn)) reshuffleDevlanDeck(true);
    syncSingleViewActiveTeam('my');
    saveState();
    renderTracker();
    toast(`TP ${state.tp} 시작! 덱 셔플 & 전략 단계 진입${prescStr}`);
    if (!(typeof checkDevlanAutoOutcome === 'function' && checkDevlanAutoOutcome('tp_start'))) {
      if (openStrategy) {
        openStrategyPhaseModal(true, { cpAlreadyGranted: true });
      }
    }
  } else {
    saveState();
    renderTracker();
    if (openStrategy) {
      openStrategyPhaseModal(true);
    } else {
      toast(`TP ${state.tp} 시작!${prescStr}`);
    }
  }
}

let strategyCtx = null;

function openStrategyPhaseModal(isNewTp = false, opts = {}) {
  const isTp1Start = !!(opts && opts.isTp1Start);
  const cpAlreadyGranted = !!(opts && opts.cpAlreadyGranted);
  strategyCtx = {
    isNewTp: !!isNewTp,
    isTp1Start,
    cpAlreadyGranted,
    initMy: null,
    initEn: null,
    winner: null,
    selectedFirst: (state.npoMode || state.appMode === 'devlan') ? 'my' : (isTp1Start ? null : (state.turnOwner === 'my' || state.turnOwner === 'enemy' ? state.turnOwner : null)),
    cpGranted: !isNewTp || isTp1Start || cpAlreadyGranted,
    grantedFirst: cpAlreadyGranted ? 'my' : null
  };
  if (state.appMode === 'devlan' && typeof strategyPloyTabTeam !== 'undefined') {
    strategyPloyTabTeam = 'my';
  }
  // 일반 NPO 모드에서 새 TP 진입 시 플레이어 선공 자동 지정 + CP 지급(데블란 모드는 executeNextRound에서 이미 +1 CP 지급 완료)
  if (isNewTp && state.npoMode && !cpAlreadyGranted) {
    applyStrategyInitPick('my', true);
  }
  document.getElementById('modal-strategy').classList.remove('hidden');
  renderStrategyPhaseModal();
}

function closeStrategyPhaseModal() {
  document.getElementById('modal-strategy').classList.add('hidden');
  strategyCtx = null;
}

function recomputeStrategyInitWinner() {
  if (!strategyCtx || strategyCtx.initMy === null || strategyCtx.initEn === null) return;
  if (strategyCtx.initMy > strategyCtx.initEn) strategyCtx.winner = 'my';
  else if (strategyCtx.initEn > strategyCtx.initMy) strategyCtx.winner = 'enemy';
  else strategyCtx.winner = (state.tp >= 2 && state.prevSecondPlayer) ? state.prevSecondPlayer : 'tie';
}

function ensureTeamInitCards(team) {
  if (!team) return { reroll: 0, mod1: 0, mod2: 0, mod3: 0 };
  if (!team.initCards || typeof team.initCards !== 'object') team.initCards = defaultInitCards();
  ['reroll','mod1','mod2','mod3'].forEach(k => { if (typeof team.initCards[k] !== 'number') team.initCards[k] = 0; });
  return team.initCards;
}

function grantDropZoneRerollCard(teamKey) {
  const t = state.teams[teamKey];
  if (!t) return;
  const c = ensureTeamInitCards(t);
  c.reroll = Math.min(2, c.reroll + 1);
  addBattleLog(`🃏 [${teamKey==='my'?'내 팀':'상대'}] 배치 구역 굴림 패배 보상: 주도권 재굴림 카드 +1`);
  saveState();
  if (!document.getElementById('modal-pregame').classList.contains('hidden')) renderPreGameModal();
  if (strategyCtx) renderStrategyPhaseModal();
  toast(`🃏 ${teamKey==='my'?'내 킬팀':'상대 팀'}에 주도권 [재굴림 카드] 지급됨!`);
}

function useInitiativeCard(teamKey, cardType, sign = 1) {
  if (!strategyCtx || strategyCtx.initMy === null) {
    toastWarn('먼저 주도권 1D6 주사위를 굴려 주세요.');
    return;
  }
  const t = state.teams[teamKey];
  if (!t) return;
  const c = ensureTeamInitCards(t);
  if ((c[cardType] || 0) <= 0) { toastWarn('보유 중인 해당 주도권 보정 카드가 없습니다.'); return; }
  c[cardType] -= 1;
  const who = teamKey === 'my' ? '내 팀' : '상대';
  if (cardType === 'reroll') {
    const nr = rollD6();
    if (teamKey === 'my') strategyCtx.initMy = nr;
    else strategyCtx.initEn = nr;
    addBattleLog(`🃏 [${who}] 주도권 재굴림 카드 사용 → 새 눈 [${nr}]`);
    toast(`🃏 ${who} 주도권 재굴림 카드 사용 → ${nr}!`);
  } else {
    const val = (cardType === 'mod1' ? 1 : (cardType === 'mod2' ? 2 : 3)) * sign;
    if (teamKey === 'my') strategyCtx.initMy += val;
    else strategyCtx.initEn += val;
    const signTxt = val > 0 ? `+${val}` : `${val}`;
    addBattleLog(`🃏 [${who}] 주도권 보정 카드(${signTxt}) 사용 → 합계 ${teamKey==='my'?strategyCtx.initMy:strategyCtx.initEn}`);
    toast(`🃏 ${who} 주도권 보정 카드(${signTxt}) 적용!`);
  }
  recomputeStrategyInitWinner();
  saveState();
  renderStrategyPhaseModal();
}

function rollStrategyInitiative() {
  if (!strategyCtx) return;
  strategyCtx.initMy = rollD6();
  strategyCtx.initEn = rollD6();
  strategyCtx.loserCardGranted = false;
  recomputeStrategyInitWinner();
  renderStrategyPhaseModal();
}

function applyStrategyInitPick(firstTeam, silent = false) {
  if (!strategyCtx) return;
  const secondTeam = firstTeam === 'my' ? 'enemy' : 'my';
  // TP 2+에서는 선공 +1 CP, 후공 +2 CP (KT24 공식 룰)! 이미 지급한 상태에서 선공을 바꾸면 차액 보정
  if (strategyCtx.isNewTp) {
    const isTp2Plus = state.tp >= 2;
    const myGain = firstTeam === 'my' ? 1 : (isTp2Plus ? 2 : 1);
    const enGain = firstTeam === 'enemy' ? 1 : (isTp2Plus ? 2 : 1);
    if (!strategyCtx.cpGranted) {
      state.teams.my.cp += myGain;
      if (!state.npoMode) state.teams.enemy.cp += enGain;
      else state.teams.enemy.cp += 1;
      strategyCtx.cpGranted = true;
      strategyCtx.grantedFirst = firstTeam;
    } else if (strategyCtx.grantedFirst && strategyCtx.grantedFirst !== firstTeam && isTp2Plus && !state.npoMode) {
      // 선공 팀 변경 시 기존 지급분 보정 (+1/-1)
      if (firstTeam === 'my') {
        state.teams.my.cp = Math.max(0, state.teams.my.cp - 1);
        state.teams.enemy.cp += 1;
      } else {
        state.teams.enemy.cp = Math.max(0, state.teams.enemy.cp - 1);
        state.teams.my.cp += 1;
      }
      strategyCtx.grantedFirst = firstTeam;
    }
  }
  strategyCtx.selectedFirst = firstTeam;
  state.prevSecondPlayer = secondTeam;
  state.turnOwner = firstTeam;
  syncSingleViewActiveTeam(firstTeam);
  saveState();
  renderTracker();
  if (!silent) {
    renderStrategyPhaseModal();
    const msg = (strategyCtx.isNewTp && state.tp >= 2 && !state.npoMode)
      ? `${firstTeam==='my'?'내 팀':'상대 팀'} 주도권 확정! (주도권 +1 CP · 후공 +2 CP 지급)`
      : `${firstTeam==='my'?'내 팀':'상대 팀'} 주도권 확정!`;
    toast(msg);
  }
}

function spendStrategyPloyCp(teamKey) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (t.cp <= 0) { toastWarn('CP가 부족합니다.'); return; }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} 전략 플로이 (-1 CP)`);
  t.cp -= 1;
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] 전략 플로이 사용 (-1 CP · 잔여 ${t.cp} CP)`);
  saveState();
  renderTracker();
  renderStrategyPhaseModal();
  toast(`${teamKey==='my'?'내 킬팀':'상대 팀'} 전략 플로이 (-1 CP)`);
}

function clearExpiredSmokesFromStrategy() {
  if (!state.board || !Array.isArray(state.board.smokes)) return;
  const before = state.board.smokes.length;
  state.board.smokes = state.board.smokes.filter(s => s.tpPlaced >= state.tp);
  const removed = before - state.board.smokes.length;
  saveState();
  renderTracker();
  renderStrategyPhaseModal();
  if (removed > 0) toast(`소멸 연막 ${removed}개 정리 완료!`);
}

function finishStrategyPhase() {
  const first = strategyCtx && strategyCtx.selectedFirst;
  if (state.tp === 1) state.tp1InitPrompted = true;
  // Approved Ops 2025/2026 공식 규칙: TP 1~3 주도권 굴림 패배자에게 해당 TP 보정 카드(±1/±2/±3) 지급
  if (!state.npoMode && state.appMode === 'killteam' && strategyCtx && strategyCtx.winner && (strategyCtx.winner === 'my' || strategyCtx.winner === 'enemy') && state.tp >= 1 && state.tp <= 3 && !strategyCtx.loserCardGranted) {
    const loserKey = strategyCtx.winner === 'my' ? 'enemy' : 'my';
    const cardKey = state.tp === 1 ? 'mod1' : (state.tp === 2 ? 'mod2' : 'mod3');
    const c = ensureTeamInitCards(state.teams[loserKey]);
    c[cardKey] += 1;
    strategyCtx.loserCardGranted = true;
    addBattleLog(`🃏 [${loserKey==='my'?'내 팀':'상대'}] TP ${state.tp} 주도권 굴림 패배 보상: [±${state.tp} 보정 카드] 획득`);
  }
  if (first) {
    state.turnOwner = first;
    syncSingleViewActiveTeam(first);
    addBattleLog(`TP ${state.tp} 주도권: ${first==='my'?'내 킬팀':'상대/NPO'}`);
  }
  saveState();
  closeStrategyPhaseModal();
  renderTracker();
  toast(`TP ${state.tp} 총력전 단계 시작! ${first==='my'?'내 요원을 터치해 조종하세요.':(first==='enemy'?'상대/NPO 요원 차례입니다.':'주도권 요원을 터치하세요.')}`);
}

function renderStrategyPhaseModal() {
  if (!strategyCtx) return;
  const myT = state.teams.my;
  const enT = state.teams.enemy;
  const isTp2Plus = state.tp >= 2;
  const expSmokes = (state.board && state.board.smokes || []).filter(s => s.tpPlaced < state.tp).length;

  const isDevlanMode = (state.appMode === 'devlan' && !!state.devlan);
  document.getElementById('st-sub').textContent = isDevlanMode
    ? `데블란 전환점 ${state.tp} // 전략 단계`
    : (strategyCtx.isTp1Start ? '전투 시작 // 전환점 1 주도권' : `전환점 ${state.tp} // 전략 단계`);
  document.getElementById('st-title').textContent = isDevlanMode
    ? `TP ${state.tp} 데블란 전략 단계 체크`
    : (strategyCtx.isTp1Start ? 'TP 1 전투 시작 · 주도권 결정' : `TP ${state.tp} 전략 단계 3단계 체크`);

  let winMsg = '';
  if (strategyCtx.initMy !== null) {
    if (strategyCtx.winner === 'my') {
      winMsg = strategyCtx.initMy === strategyCtx.initEn
        ? '동점 → 직전 턴 후공(내 킬팀) 승리! 주도권/후공을 선택하세요.'
        : '내 킬팀 승리! 주도권을 가져갈지 넘길지 선택하세요.';
    } else if (strategyCtx.winner === 'enemy') {
      winMsg = strategyCtx.initMy === strategyCtx.initEn
        ? '동점 → 직전 턴 후공(상대 팀) 승리! 주도권/후공을 선택하세요.'
        : '상대 팀 승리! 주도권을 가져갈지 넘길지 선택하세요.';
    } else {
      winMsg = 'TP 1 동점! 주도권 주사위를 다시 굴려 주세요.';
    }
  }

  const gambitNotes = [];
  ['my','enemy'].forEach(k => {
    const t = state.teams[k];
    const who = k === 'my' ? '내 팀' : '상대';
    if (t.factionId === 'nemesis_claw') gambitNotes.push(`${who} 비저너리 예지: <b>${t.prescience || 0} pt</b> (TP 종료 시 이월 불가)`);
    if (t.factionId === 'death_korps') gambitNotes.push(`${who} 근위병 명령 (조준 / 돌격 / 엄폐 / 고정) 선언 체크`);
    if (t.factionId === 'kasrkin') gambitNotes.push(`${who} 무술 숙련 선택 체크`);
    if (t.factionId === 'angels_of_death') gambitNotes.push(`${who} 챕터 전술 (주+보조 2종 · 적응 전술) 확인`);
    if (t.factionId === 'deathwatch') gambitNotes.push(`${who} 특수 탄약(SIA) 턴당 1회 준비`);
    if (t.factionId === 'spectre_squad') gambitNotes.push(`${who} 정예 야전술 포인트: <b>${t.fieldcraft || 0} pt</b> (적 운용 인터럽트)`);
    if (t.factionId === 'murderwing') gambitNotes.push(`${who} 카오스 로드 저주 포인트: <b>${t.damnationPts || 1} pt</b>`);
    if (t.factionId === 'tempestus_aquilons' && state.tp <= 2) {
      const aq = getAquilonDropStats(t);
      if (state.tp === 1) {
        gambitNotes.push(`${who} 아퀼론 강하 마커(${aq.markersNow}개) <b>수평 최대 4" 전진</b> (전략 포석 · 무료) · 지상 트루퍼 무료 재배치(드롭존 3" 내) · TP 1 종료 전 최소 <b>${aq.tp1MinGround}명</b> 지상 필수`);
      } else if (state.tp === 2) {
        gambitNotes.push(`${who} 아퀼론 잔여 강하 마커(${aq.markersNow}개) <b>수평 최대 4" 전진</b> · 이번 TP 2 종료 전 상공 잔류 <b>${aq.airAlive}명 전원 착지 필수</b> (미착지 시 TP 3 무력화)`);
      }
    }
    if (typeof collectExtraFactionGambitNotes === 'function') {
      collectExtraFactionGambitNotes(t, who, gambitNotes);
    }
  });
  const aqDeployStratBlock = (state.tp <= 2) ? ['my', 'enemy'].map(tk => {
    const t = state.teams[tk];
    if (!t || t.factionId !== 'tempestus_aquilons') return '';
    const aq = getAquilonDropStats(t);
    const who = tk === 'my' ? '내 팀' : '상대 팀';
    return `
      <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:rgba(6,182,212,0.55);background:rgba(6,182,212,0.08);">
        <div style="font-size:11px;color:#e2e8f0;line-height:1.45;">
          <b style="color:var(--cyan);">${who} 아퀼론 강하 현황:</b> 지상 <b>${aq.groundAlive}명</b> · 공중 대기 <b>${aq.airAlive}명</b> · 강하 마커 <b>${aq.markersNow}개</b>
          ${state.tp === 1 ? `<div style="font-size:10.5px;color:#fde68a;">전투 전 첫 1/3(${aq.minGroundInit}명+) 지상 배치를 먼저 지정해 두세요.</div>` : `<div style="font-size:10.5px;color:#fca5a5;">TP 2 마지막 강하 기회! 공중 대기 요원은 이번 TP 안에 모두 착지해야 합니다.</div>`}
        </div>
        <button type="button" class="btn btn-xs btn-cyan shrink-0" onclick="openAquilonDeployModal('${tk}')">${state.tp===1?'지상 배치 선택':'배치 현황'}</button>
      </div>`;
  }).filter(Boolean).join('') : '';

  const curPack = getActiveOpsPack();
  const curCrit = getActiveCritOp();
  const myTac = getTeamTacOp('my');
  const enTac = getTeamTacOp('enemy');
  const myPrimLocked = !!(myT.scores && myT.scores.primaryLocked);
  const enPrimLocked = !!(enT.scores && enT.scores.primaryLocked);
  const missionReady = !!(curCrit && myPrimLocked);
  const stakeBlock = (curCrit && curCrit.id.startsWith('stake_claim') && state.tp >= 2) ? `
    <div class="strategy-step space-y-2" style="border-color:rgba(245,158,11,0.55);">
      <div style="font-weight:900;font-size:12.5px;color:var(--orange);">영역 선포 — TP ${state.tp} 목표물 지정</div>
      <div class="grid-2">
        <div class="space-y-1">
          <div style="font-size:10.5px;color:var(--cyan);font-weight:800;">내 팀 선포</div>
          <div class="flex gap-1">${(state.board.objectives||[]).map(o => `<button class="btn btn-xs ${(state.mission.stakeTarget.my===o.id)?'btn-cyan':''}" onclick="setStakeClaimTarget('my',${o.id});renderStrategyPhaseModal();">#${o.id}</button>`).join('')}</div>
        </div>
        <div class="space-y-1">
          <div style="font-size:10.5px;color:var(--orange);font-weight:800;">상대 선포</div>
          <div class="flex gap-1">${(state.board.objectives||[]).map(o => `<button class="btn btn-xs ${(state.mission.stakeTarget.enemy===o.id)?'btn-orange':''}" onclick="setStakeClaimTarget('enemy',${o.id});renderStrategyPhaseModal();">#${o.id}</button>`).join('')}</div>
        </div>
      </div>
    </div>` : '';

  const preGameOpsBlock = (state.appMode === 'killteam' && (strategyCtx.isTp1Start || state.tp === 1 || !curCrit)) ? `
    <div class="strategy-step space-y-2" style="border-color:${missionReady?'rgba(16,185,129,0.55)':'rgba(245,158,11,0.75)'};">
      <div class="flex items-center justify-between gap-2">
        <span style="font-weight:900;font-size:12.5px;color:${missionReady?'var(--emerald)':'var(--orange)'};">미션 · 전술 임무 · 주요 작전 준비 (${esc(curPack.short)})</span>
        <button class="btn btn-xs btn-orange shrink-0" onclick="closeStrategyPhaseModal();openTokenHub('mission');">미션 설정</button>
      </div>
      <div style="font-size:11px;color:#cbd5e1;line-height:1.5;">
        <div>• <b>Crit Op:</b> ${curCrit ? `<span style="color:var(--emerald);">${esc(curCrit.name)}</span>` : '<span style="color:#fca5a5;">미선택 (미션을 먼저 선택하세요)</span>'}</div>
        <div>• <b>Tac Op:</b> 내 팀 ${myTac?'선택됨':'미선택'} / 상대 ${enTac?'선택됨':'미선택'}</div>
        <div>• <b>주요 작전 (TP 1 전 비공개 잠금):</b> 내 팀 ${myPrimLocked?'잠금 완료':'미잠금'} / 상대 ${enPrimLocked?'잠금 완료':'미잠금'}</div>
      </div>
    </div>` : '';

  if (isDevlanMode) {
    const dm = typeof getDevlanMission === 'function' ? getDevlanMission() : null;
    const devlanStratBox = (dm && typeof buildDevlanStratReinforceHtml === 'function') ? buildDevlanStratReinforceHtml(dm, state.devlan) : '';
    const devlanDiceTray = (devlanStratBox && typeof renderDevlanDiceTrayHtml === 'function') ? renderDevlanDiceTrayHtml(state.devlan.lastDiceRoll, true) : '';
    const deckReshuffleNote = (dm && dm.id === 1 && !state.devlan.card1Drawn)
      ? 'M01: 1번 카드 미등장 상태 (덱 재셔플 보류)'
      : 'NPO 덱 자동 재셔플 완료';
    document.getElementById('st-body').innerHTML = `
      <div class="rule-alert-cyan" style="font-size:11px;line-height:1.45;">
        <b>데블란 전략 단계:</b> 플레이어(내 킬팀) 선공 고정 · ${deckReshuffleNote}
      </div>

      <!-- STEP 1: 데블란 CP · 전략 단계 증원 · 포석 체크 -->
      <div class="strategy-step space-y-2">
        <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
          <span class="strategy-step-num">1</span>CP 지급 · 미션 전략 증원 &amp; 포석 체크
        </div>
        <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
          ${strategyCtx.isNewTp
            ? `• <b>TP ${state.tp} CP 지급:</b> 내 킬팀 <b style="color:var(--cyan);">+1 CP</b> (현재 <b class="mono" style="color:#fff;">${myT.cp} CP</b>) <span class="badge badge-emerald">지급 완료</span>`
            : `• <b>현재 보유 CP:</b> 내 킬팀 <b class="mono" style="color:var(--cyan);">${myT.cp} CP</b>`}
        </div>
        ${devlanStratBox ? `${devlanStratBox}${devlanDiceTray}` : `<div style="font-size:11px;color:var(--dim);">• 이번 미션(M${dm ? dm.code : ''})은 별도 전략 단계 증원 굴림이 없습니다.</div>`}
        ${aqDeployStratBlock}
      ${gambitNotes.length ? `<div class="rule-alert-cyan space-y-1" style="font-size:11px;line-height:1.45;">${gambitNotes.map(n => `<div>• ${n}</div>`).join('')}</div>` : ''}
        ${expSmokes > 0 ? `
          <div class="flex items-center justify-between gap-2 cond-check-box" style="padding:8px 10px;">
            <span style="font-size:11px;color:#fde68a;font-weight:800;">이전 턴 연막 구역 ${expSmokes}개 소멸 확인 필요</span>
            <button class="btn btn-xs btn-orange shrink-0" onclick="clearExpiredSmokesFromStrategy()">소멸 정리</button>
          </div>` : ''}
      </div>

      <!-- STEP 2: 내 킬팀 전략 플로이 선언 -->
      <div class="strategy-step space-y-2">
        <div class="flex items-center justify-between">
          <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
            <span class="strategy-step-num">2</span>내 킬팀 전략 플로이 선언 (CP ${myT.cp})
          </div>
          <button class="btn btn-xs" onclick="closeStrategyPhaseModal();openDiceTray('free');">주사위 트레이</button>
        </div>
        ${typeof buildStrategyPhasePloysHtml === 'function' ? buildStrategyPhasePloysHtml() : `<button class="btn btn-sm btn-ghost-cyan w-full" onclick="spendStrategyPloyCp('my')">내 팀 플로이 (-1 CP · 현 ${myT.cp})</button>`}
      </div>
    `;
    document.getElementById('st-foot').innerHTML = `
      <button class="btn btn-emerald w-full" style="min-height:46px;font-size:14px;" onclick="finishStrategyPhase()">TP ${state.tp} 총력전 단계 시작 (내 킬팀 선공) →</button>`;
    return;
  }

  document.getElementById('st-body').innerHTML = `
    ${preGameOpsBlock}
    ${stakeBlock}
    <!-- STEP 1: 선공(Initiative) -->
    <div class="strategy-step space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
          <span class="strategy-step-num">1</span>주도권 결정
        </div>
        <button class="btn btn-xs btn-cyan" onclick="rollStrategyInitiative()">1D6 굴리기</button>
      </div>
      ${state.npoMode ? `<div style="font-size:11px;color:var(--cyan);">솔로/NPO전 기본: 주도권 주사위 없이 <b>내 킬팀 주도권</b> (원하면 굴려서 진행 가능)</div>` : ''}
      ${strategyCtx.initMy !== null ? `
        <div class="grid-2" style="padding:6px 0;">
          <div class="text-center"><div style="font-size:10px;color:var(--cyan);font-weight:800;">내 킬팀</div><div class="die ${strategyCtx.initMy>=strategyCtx.initEn?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;"><span>${strategyCtx.initMy}</span></div></div>
          <div class="text-center"><div style="font-size:10px;color:var(--orange);font-weight:800;">상대/NPO</div><div class="die ${strategyCtx.initEn>=strategyCtx.initMy?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;"><span>${strategyCtx.initEn}</span></div></div>
        </div>
        <div style="font-size:11.5px;color:#fde68a;text-align:center;font-weight:800;">${winMsg}</div>
        ${(typeof canUseTeamEquip === 'function' && canUseTeamEquip(myT, 'aq_e4')) ? `<button class="btn btn-xs btn-ghost-cyan w-full" onclick="useRemoteOverseerReroll('my')">원격 감시자(aq_e4): 내 주도권 주사위 재굴림 (전투당 1회)</button>` : ''}
        ${(typeof canUseTeamEquip === 'function' && canUseTeamEquip(enT, 'aq_e4')) ? `<button class="btn btn-xs btn-ghost-orange w-full" onclick="useRemoteOverseerReroll('enemy')">원격 감시자(aq_e4): 상대 주도권 주사위 재굴림 (전투당 1회)</button>` : ''}
        ${!state.npoMode ? (() => {
          const mc = ensureTeamInitCards(myT), ec = ensureTeamInitCards(enT);
          const buildBtns = (tk, c, accent) => {
            const out = [];
            if (c.reroll > 0) out.push(`<button class="btn btn-xs ${accent}" onclick="useInitiativeCard('${tk}','reroll',1)">↻ 재굴림(${c.reroll})</button>`);
            [1,2,3].forEach(n => {
              if (c['mod'+n] > 0) {
                out.push(`<button class="btn btn-xs ${accent}" onclick="useInitiativeCard('${tk}','mod${n}',1)">+${n}</button>`);
                out.push(`<button class="btn btn-xs" onclick="useInitiativeCard('${tk}','mod${n}',-1)">-${n}</button>`);
              }
            });
            return out.length ? out.join('') : `<span style="font-size:10px;color:var(--dim);">보유 카드 없음</span>`;
          };
          return `<div class="op-section-box space-y-1" style="font-size:10.5px;">
            <div class="mono" style="font-size:9.5px;color:var(--orange);font-weight:900;">🃏 2026 주도권 보정 카드 (패배자부터 교대 사용 · 6초과/1미만 허용)</div>
            <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;"><span style="color:var(--cyan);font-weight:800;">내 팀:</span><div class="flex gap-1" style="flex-wrap:wrap;">${buildBtns('my', mc, 'btn-ghost-cyan')}</div></div>
            <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;"><span style="color:var(--orange);font-weight:800;">상대:</span><div class="flex gap-1" style="flex-wrap:wrap;">${buildBtns('enemy', ec, 'btn-ghost-orange')}</div></div>
          </div>`;
        })() : ''}
      ` : (!state.npoMode && state.tp === 1 ? `
        <div class="op-section-box space-y-1" style="font-size:10.5px;">
          <div class="mono" style="font-size:9.5px;color:var(--cyan);font-weight:800;">🃏 배치 구역 굴림 패배자 보상 (재굴림 카드 1장 지급)</div>
          <div class="grid-2">
            <button class="btn btn-xs btn-ghost-cyan" onclick="grantDropZoneRerollCard('my')">내 팀 재굴림 +1 (${ensureTeamInitCards(myT).reroll})</button>
            <button class="btn btn-xs btn-ghost-orange" onclick="grantDropZoneRerollCard('enemy')">상대 재굴림 +1 (${ensureTeamInitCards(enT).reroll})</button>
          </div>
        </div>` : '')}
      <div class="grid-2">
        <button class="btn btn-sm ${strategyCtx.selectedFirst==='my'?'btn-cyan':'btn-ghost-cyan'}" onclick="applyStrategyInitPick('my')">내 킬팀 주도권</button>
        <button class="btn btn-sm ${strategyCtx.selectedFirst==='enemy'?'btn-orange':'btn-ghost-orange'}" onclick="applyStrategyInitPick('enemy')">${state.npoMode?'NPO':'상대'} 주도권</button>
      </div>
    </div>

    <!-- STEP 2: CP 지급 & 팩션 갬빗 -->
    <div class="strategy-step space-y-2">
      <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
        <span class="strategy-step-num">2</span>CP 지급 &amp; 팩션 포석 / 맵 체크
      </div>
      <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
        ${isTp2Plus && !state.npoMode
          ? `• <b>KT24 공식 CP 지급:</b> 주도권 팀 <b style="color:var(--cyan);">+1 CP</b> · 후공 팀 <b style="color:var(--orange);">+2 CP</b> ${strategyCtx.cpGranted?'<span class="badge badge-emerald">지급 완료</span>':'<span class="badge badge-orange">위에서 주도권 선택 시 자동 지급</span>'}`
          : (strategyCtx.isTp1Start
            ? `• <b>TP 1 시작 CP:</b> 양 팀 기본 <b class="mono" style="color:var(--cyan);">3 CP</b> 지급 완료 (TP 2부터 주도권 +1 / 후공 +2 CP 적용)`
            : `• <b>현재 CP:</b> 내 팀 <b class="mono" style="color:var(--cyan);">${myT.cp} CP</b> · 상대 <b class="mono" style="color:var(--orange);">${enT.cp} CP</b>`)}
      </div>
      ${(state.appMode === 'devlan' && state.devlan && typeof buildDevlanStratReinforceHtml === 'function') ? (() => {
        const dm = typeof getDevlanMission === 'function' ? getDevlanMission() : null;
        const box = dm ? buildDevlanStratReinforceHtml(dm, state.devlan) : '';
        const tray = (box && typeof renderDevlanDiceTrayHtml === 'function') ? renderDevlanDiceTrayHtml(state.devlan.lastDiceRoll, true) : '';
        return box ? `${box}${tray}` : '';
      })() : ''}
      ${aqDeployStratBlock}
      ${gambitNotes.length ? `<div class="rule-alert-cyan space-y-1" style="font-size:11px;line-height:1.45;">${gambitNotes.map(n => `<div>• ${n}</div>`).join('')}</div>` : ''}
      ${expSmokes > 0 ? `
        <div class="flex items-center justify-between gap-2 cond-check-box" style="padding:8px 10px;">
          <span style="font-size:11px;color:#fde68a;font-weight:800;">이전 턴 연막 구역 ${expSmokes}개 소멸 확인 필요</span>
          <button class="btn btn-xs btn-orange shrink-0" onclick="clearExpiredSmokesFromStrategy()">소멸 정리</button>
        </div>` : ''}
    </div>

    <!-- STEP 3: 전략 플로이 -->
    <div class="strategy-step space-y-2">
      <div class="flex items-center justify-between">
        <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
          <span class="strategy-step-num">3</span>전략 플로이 선언
        </div>
        <button class="btn btn-xs" onclick="closeStrategyPhaseModal();openDiceTray('free');">주사위 트레이</button>
      </div>
      ${typeof buildStrategyPhasePloysHtml === 'function' ? buildStrategyPhasePloysHtml() : `<div class="grid-2"><button class="btn btn-sm btn-ghost-cyan" onclick="spendStrategyPloyCp('my')">내 팀 플로이 (-1 CP · 현 ${myT.cp})</button><button class="btn btn-sm btn-ghost-orange" onclick="spendStrategyPloyCp('enemy')">상대 플로이 (-1 CP · 현 ${enT.cp})</button></div>`}
    </div>
  `;

  document.getElementById('st-foot').innerHTML = `
    <button class="btn btn-emerald w-full" style="min-height:46px;font-size:14px;" onclick="finishStrategyPhase()">총력전 단계 시작 (${strategyCtx.selectedFirst==='my'?'내 킬팀 주도권':(strategyCtx.selectedFirst==='enemy'?'상대/NPO 주도권':'자유 시작')})
    </button>`;
}

function getOrderChangeBlockInfo(op, teamKey = state.activeTeam) {
  if (!op || op.currentWounds <= 0) {
    return {
      shortReason: '무력화 상태',
      title: '명령 변경 불가',
      msg: '무력화(0W) 상태의 요원은 명령을 변경할 수 없습니다.',
      hardLock: true
    };
  }
  const curLabel = op.order === 'engage' ? '교전' : '은폐';
  const used = Array.isArray(op.actionsUsed) ? op.actionsUsed : [];
  const maxAp = getMaxAp(op);
  const remAp = getRemAp(op);

  if (isTeamTurnLocked(teamKey)) {
    return {
      shortReason: '상대 차례 잠금',
      title: '상대 차례 — 명령 변경 불가',
      msg: `[${op.name}]의 팀 차례가 아니므로 명령을 바꿀 수 없습니다.\n킬팀 규칙상 자신의 차례에 해당 요원이 운용을 시작하는 순간(행동 0회)에만 교전/은폐를 선택할 수 있습니다.`,
      hardLock: false
    };
  }
  if (op.counteracting) {
    return {
      shortReason: '대응(Counteract) 중 잠금',
      title: '대응 중 — 명령 변경 불가',
      msg: `[${op.name}]은(는) 현재 대응(Counteract) 중입니다.\n대응은 이미 소진된 교전 요원이 1 AP 추가 행동을 수행하는 규칙이므로, 대응 도중에는 명령을 바꿀 수 없습니다.`,
      hardLock: false
    };
  }
  if (!op.ready) {
    return {
      shortReason: '턴 종료(소진) 확정',
      title: '운용 완료 — 명령 변경 불가',
      msg: `[${op.name}]은(는) 이미 이번 전환점(TP ${state.tp}) 운용을 마쳐 명령이 [${curLabel}]으로 확정되었습니다.\n다음 전환점(TP ${state.tp + 1})에 이 요원이 다시 운용을 시작할 때까지 명령을 바꿀 수 없습니다.`,
      hardLock: false
    };
  }
  if (used.length > 0 || remAp < maxAp) {
    const usedSummary = used.length ? used.join(' · ') : `AP ${maxAp - remAp} 소모`;
    return {
      shortReason: '운용 시작 후 확정',
      title: '행동 시작 후 — 명령 변경 불가',
      msg: `[${op.name}]은(는) 이미 이번 운용에서 행동(${usedSummary})을 시작해 명령이 [${curLabel}]으로 확정되었습니다.\n킬팀 규칙상 명령은 요원 운용을 시작하는 맨 처음(행동 0회) 시점에만 1회 선택할 수 있습니다.`,
      hardLock: false
    };
  }
  return null;
}

function applyOrderChangeForce(id, nextOrder, teamKey = state.activeTeam, reasonTag = '') {
  const o = getOp(id, teamKey);
  if (!o || o.currentWounds <= 0) return;
  if (o.order === nextOrder) return;
  const nextLabel = nextOrder === 'engage' ? '교전' : '은폐';
  if (typeof pushUndo === 'function') pushUndo(`${o.name} 명령 예외 변경(${nextLabel})`);
  o.order = nextOrder;
  saveState();
  renderOperatives();
  if (opControlCtx && opControlCtx.opId === o.id && opControlCtx.teamKey === teamKey) {
    renderOpControlModal();
  }
  if (typeof addBattleLog === 'function') {
    addBattleLog(`[명령 예외 변경] ${o.name} → ${nextLabel}${reasonTag ? ` (${reasonTag})` : ''}`);
  }
  toast(`[예외 적용] ${o.name} 명령 → ${nextLabel}`);
}

function requestOrderChange(id, targetOrder = null, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o || o.currentWounds <= 0) return;
  const nextOrder = targetOrder || (o.order === 'engage' ? 'conceal' : 'engage');
  if (o.order === nextOrder) return;

  const nextLabel = nextOrder === 'engage' ? '교전' : '은폐';
  const block = getOrderChangeBlockInfo(o, teamKey);
  if (!block) {
    o.order = nextOrder;
    saveState();
    renderOperatives();
    if (opControlCtx && opControlCtx.opId === o.id && opControlCtx.teamKey === teamKey) {
      renderOpControlModal();
    }
    toast(`${o.name} 명령 → ${nextLabel}`);
    return;
  }

  if (block.hardLock) {
    toastWarn(block.msg);
    return;
  }

  openChoiceModal(
    block.title,
    `${block.msg}\n\n특수 플로이·요원 능력 효과이거나 단순 오클릭 수정이 필요한 경우에만 아래 예외 버튼을 사용하세요.`,
    [
      { label: '규칙 유지 (변경 안 함)', cls: 'btn-cyan', onClick: () => {} },
      {
        label: `특수 룰 / 오클릭 예외: ${nextLabel}으로 변경`,
        cls: 'btn-ghost-orange',
        onClick: () => applyOrderChangeForce(id, nextOrder, teamKey, block.shortReason)
      }
    ]
  );
}

function toggleOrder(id, teamKey = state.activeTeam) {
  requestOrderChange(id, null, teamKey);
}
function toggleReady(id, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o && o.currentWounds>0) { o.ready = !o.ready; o.remAp = o.ready ? getMaxAp(o) : 0; saveState(); renderOperatives(); } }
let aqDeployModalTeamKey = null;

function getAquilonDropStats(team) {
  const ops = (team && Array.isArray(team.operatives)) ? team.operatives : [];
  const total = ops.length;
  const minGroundInit = total > 0 ? Math.ceil(total / 3) : 0;
  const maxAirInit = Math.max(0, total - minGroundInit);
  const tp1MinGround = total > 0 ? (Math.floor(total / 2) + 1) : 0;
  const alive = ops.filter(o => o.currentWounds > 0);
  const groundTotal = ops.filter(o => !!o.dropped).length;
  const groundAlive = alive.filter(o => !!o.dropped).length;
  const airAlive = alive.filter(o => !o.dropped).length;
  const tp1NeedMore = Math.max(0, tp1MinGround - groundTotal);
  const inferredMarkers = airAlive <= 0 ? 0 : (airAlive <= Math.ceil(total / 3) ? 1 : 2);
  const initMarkers = (team && typeof team.aqDropMarkersInit === 'number')
    ? Math.max(0, Math.min(2, team.aqDropMarkersInit))
    : inferredMarkers;
  let markersNow = 0;
  if (state.tp <= 1) markersNow = initMarkers;
  else if (state.tp === 2) markersNow = Math.min(1, initMarkers);
  else markersNow = 0;
  return { total, minGroundInit, maxAirInit, tp1MinGround, groundTotal, groundAlive, airAlive, tp1NeedMore, initMarkers, markersNow };
}

function syncAquilonInitMarkers(team) {
  if (!team || team.factionId !== 'tempestus_aquilons') return;
  const ops = Array.isArray(team.operatives) ? team.operatives : [];
  const total = ops.length;
  const airCnt = ops.filter(o => o.currentWounds > 0 && !o.dropped).length;
  if (airCnt <= 0) team.aqDropMarkersInit = 0;
  else if (airCnt <= Math.ceil(total / 3)) team.aqDropMarkersInit = 1;
  else team.aqDropMarkersInit = 2;
}

function buildAquilonAirbornePanelHtml(op, team, teamKey, readOnlyTurn, remAp) {
  const aq = getAquilonDropStats(team);
  const isTrooper = String(op.name || '').includes('트루퍼') || op.tplKey === 'aq_trooper';
  const isPrecursor = String(op.name || '').includes('프리커서') || op.tplKey === 'aq_precursor';
  const landRangeTxt = isTrooper ? '강하 마커 수평 4" 이내 (트루퍼 신속 강하)' : '강하 마커 수평 3" 이내';
  const hasDropAugury = (typeof canUseTeamEquip === 'function' && canUseTeamEquip(team, 'aq_e3'));
  const tpBlocked = state.tp >= 3;
  const canAct = !readOnlyTurn && op.ready;

  return `
    <div class="card space-y-2" style="padding:12px;border:1.5px solid rgba(6,182,212,0.7);background:rgba(6,182,212,0.1);">
      <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
        <div style="font-weight:900;font-size:13.5px;color:#fff;display:inline-flex;align-items:center;gap:6px;">
          ${ktFactionTokenSvg('aq_drop', 18)}
          <span>공중 대기 중 — 착지 또는 소진 선택</span>
        </div>
        <span class="badge badge-cyan mono">TP ${state.tp} · 마커 ${aq.markersNow}개</span>
      </div>

      <div style="font-size:11.5px;color:#e2e8f0;line-height:1.5;">
        <div>• <b>착지 위치:</b> ${landRangeTxt} 또는 내 드롭존 완전 내부 (좌표 보정 1CP 시 5" · 질주/공격 불가)</div>
        <div>• <b>제약 조건:</b> ${isPrecursor ? '<b style="color:var(--emerald);">프리커서 예외: 적 장악 범위(1") 내 착지 가능</b>' : '적 장악 범위(1") 밖'} · 고지(Vantage) 아래 불가</div>
        <div>• <b>착지 효과:</b> <b>재배치(-1 AP)</b>로 처리 + 이번 TP(또는 다음 운용 종료)까지 자동 <b>차폐(Obscured)</b> 적용</div>
        ${state.tp === 1 && aq.tp1NeedMore > 0 ? `<div style="color:#fde68a;font-weight:800;margin-top:2px;">• TP 1 마감: 과반수(${aq.tp1MinGround}명) 지상 필수 — 현재 ${aq.tp1NeedMore}명 추가 착지 필요</div>` : ''}
        ${state.tp === 2 ? `<div style="color:#fca5a5;font-weight:800;margin-top:2px;">• TP 2 마지막 강하 기회! 이번 TP 내 미착지 시 TP 3 진입과 함께 무력화됩니다.</div>` : ''}
      </div>

      ${hasDropAugury && canAct ? `
        <button type="button" class="btn btn-xs btn-ghost-orange w-full" style="min-height:32px;" onclick="useAquilonDropAuguryFromControl('${teamKey}')">
          강하 점술(전투당 1회): 착지·소진 전 강하 마커 1개 재이동
        </button>` : ''}

      ${tpBlocked ? `
        <div class="cond-check-box danger" style="padding:8px 10px;font-size:11.5px;">
          TP 3 이후에는 강하 마커가 모두 제거되어 정상 착지가 불가합니다. (예외 수정이 필요하면 [엄폐·은폐·특성] 탭에서 수동 전환하세요.)
        </div>
      ` : (canAct ? `
        <div class="grid-2" style="gap:8px;">
          <button type="button" class="btn btn-sm btn-orange" style="min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:5px;font-weight:900;" ${remAp<1?'disabled':''} onclick="performAquilonLand('${teamKey}','${op.id}','engage')">
            ${ktTokenSvg('engage', 18)}<span>교전 착지 (-1 AP)</span>
          </button>
          <button type="button" class="btn btn-sm btn-cyan" style="min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:5px;font-weight:900;" ${remAp<1?'disabled':''} onclick="performAquilonLand('${teamKey}','${op.id}','conceal')">
            ${ktTokenSvg('conceal', 18)}<span>은폐 착지 (-1 AP)</span>
          </button>
        </div>
        <button type="button" class="btn btn-sm w-full" style="min-height:38px;font-size:12.5px;" onclick="performAquilonExpend('${teamKey}','${op.id}')">
          소진 (상공 대기 유지 · 이번 턴 운용 종료)
        </button>
      ` : `
        <div style="font-size:11px;color:var(--muted);text-align:center;padding:4px 0;">
          ${readOnlyTurn ? '상대 차례에는 착지·소진을 수행할 수 없습니다.' : '이미 이번 TP 소진(운용 완료) 상태입니다.'}
        </div>
      `)}
    </div>`;
}

function useAquilonDropAuguryFromControl(teamKey) {
  if (typeof triggerAquilonDropAugury === 'function') {
    triggerAquilonDropAugury(teamKey);
    if (opControlCtx) renderOpControlModal();
  }
}

function performAquilonLand(teamKey, opId, chosenOrder = 'engage') {
  const op = getOp(opId, teamKey);
  if (!op || op.currentWounds <= 0) return;
  if (isTeamTurnLocked(teamKey)) {
    toastWarn('현재 상대 차례입니다.');
    return;
  }
  const rem = getRemAp(op);
  if (rem < 1) {
    toastWarn('착지(재배치)에 필요한 잔여 AP가 부족합니다.');
    return;
  }
  ensureOpStatusFields(op);
  captureOpActivationSnapshot(op);
  pushUndo(`${op.name} 강하 착지(${chosenOrder === 'engage' ? '교전' : '은폐'})`);

  op.dropped = true;
  op.order = chosenOrder === 'conceal' ? 'conceal' : 'engage';
  op.dropObscuredTp = state.tp;
  op.remAp = rem - 1;
  if (!Array.isArray(op.actionsUsed)) op.actionsUsed = [];
  op.actionsUsed.push('재배치');
  if (!Array.isArray(op.apHistory)) op.apHistory = [];
  op.apHistory.push({ tp: state.tp, label: '강하 착지(재배치)', cost: 1, remAfter: op.remAp, isDropLand: true });
  state.inProgressOp = { teamKey, opId: op.id };

  const ordLabel = op.order === 'engage' ? '교전' : '은폐';
  addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${op.name} 강하 착지 → ${ordLabel} (재배치 -1 AP · 착지 차폐 적용)`);
  saveState();
  renderTracker();
  renderOpControlModal();
  toast(`${op.name} ${ordLabel}으로 강하 착지! (-1 AP · 착지 차폐 자동 적용)`);
}

function performAquilonExpend(teamKey, opId) {
  const op = getOp(opId, teamKey);
  const team = state.teams[teamKey];
  if (!op || !team || op.currentWounds <= 0) return;
  if (isTeamTurnLocked(teamKey)) {
    toastWarn('현재 상대 차례입니다.');
    return;
  }
  const aq = getAquilonDropStats(team);
  const doExpend = () => {
    addBattleLog(`[${teamKey==='my'?'내 팀':'상대'}] ${op.name} 상공 소진(Expend) — 공중 대기 유지`);
    finishOperativeActivation(teamKey, opId);
    toast(`${op.name} 상공 소진 완료 (공중 대기 유지)`);
  };

  if (state.tp === 2) {
    openChoiceModal(
      'TP 2 상공 소진 경고',
      `[${op.name}]을(를) TP 2에서 착지하지 않고 소진하면 TP 2 종료(TP 3 진입) 시 강하 마커 제거와 함께 자동 무력화(사망) 처리됩니다.\n\n정말 상공 소진하시겠습니까?`,
      [
        { label: '취소 (다시 선택)', cls: 'btn-cyan', onClick: () => {} },
        { label: '상공 소진 확정', cls: 'btn-ghost-red', onClick: doExpend }
      ]
    );
    return;
  }

  if (state.tp === 1) {
    const otherReadyAir = (team.operatives || []).filter(o => o.id !== op.id && o.currentWounds > 0 && !o.dropped && o.ready).length;
    if (aq.groundTotal + otherReadyAir < aq.tp1MinGround) {
      openChoiceModal(
        'TP 1 과반수 착지 규칙 주의',
        `지금 [${op.name}]을(를) 상공 소진하면 TP 1 종료 전까지 과반수(최소 ${aq.tp1MinGround}명) 지상 배치 조건을 채울 수 없게 됩니다. (현재 지상 ${aq.groundTotal}명 · 남은 준비 상공 요원 ${otherReadyAir}명)\n\n그래도 상공 소진하시겠습니까?`,
        [
          { label: '취소 (착지 선택)', cls: 'btn-cyan', onClick: () => {} },
          { label: '그래도 상공 소진', cls: 'btn-ghost-orange', onClick: doExpend }
        ]
      );
      return;
    }
  }
  doExpend();
}

function getAquilonQuotaOptions(total) {
  const q1 = Math.ceil(total / 3);
  const q2 = Math.min(total, q1 * 2);
  const q3 = total;
  return { q1, q2, q3 };
}

function getAquilonSelectedQuota(team, total) {
  const { q1, q2, q3 } = getAquilonQuotaOptions(total);
  const cur = team && typeof team.aqGroundQuota === 'number' ? team.aqGroundQuota : null;
  if (cur === q1 || cur === q2 || cur === q3) return cur;
  const gNow = (team && team.operatives || []).filter(o => o.currentWounds > 0 && o.dropped).length;
  if (gNow >= q3) return q3;
  if (gNow > q1) return q2;
  return q1;
}

function setAquilonGroundQuota(teamKey, quota) {
  const team = state.teams[teamKey];
  if (!team) return;
  const ops = (team.operatives || []).filter(o => o.currentWounds > 0);
  const total = ops.length;
  const q = Math.max(0, Math.min(total, Number(quota) || 0));
  team.aqGroundQuota = q;

  if (q === total) {
    ops.forEach(o => { o.dropped = true; });
  } else {
    const currentlyGround = ops.filter(o => o.dropped);
    if (currentlyGround.length > q) {
      currentlyGround.slice(q).forEach(o => { o.dropped = false; o.dropObscuredTp = 0; });
    }
  }
  syncAquilonInitMarkers(team);
  saveState();
  renderTracker();
  if (strategyCtx) renderStrategyPhaseModal();
  renderAquilonDeployModal();
}

function openAquilonDeployModal(teamKey = 'my') {
  const team = state.teams[teamKey];
  if (!team || team.factionId !== 'tempestus_aquilons') return;
  aqDeployModalTeamKey = teamKey;
  const modal = document.getElementById('modal-aq-deploy');
  if (modal) {
    modal.style.zIndex = '86';
    modal.classList.remove('hidden');
  }
  renderAquilonDeployModal();
}

function closeAquilonDeployModal() {
  const modal = document.getElementById('modal-aq-deploy');
  if (modal) modal.classList.add('hidden');
  aqDeployModalTeamKey = null;
  if (strategyCtx) renderStrategyPhaseModal();
}

function toggleAquilonInitGround(teamKey, opId) {
  const team = state.teams[teamKey];
  const op = getOp(opId, teamKey);
  if (!team || !op) return;
  const ops = (team.operatives || []).filter(o => o.currentWounds > 0);
  const isTp1QuotaMode = state.tp <= 1;
  if (isTp1QuotaMode) {
    const quota = getAquilonSelectedQuota(team, ops.length);
    const groundCnt = ops.filter(o => o.dropped).length;
    if (!op.dropped && groundCnt >= quota) {
      toastWarn(`지상 정원(${quota}명)이 모두 찼습니다. 다른 요원을 먼저 해제하거나 상단 정원을 변경하세요.`);
      return;
    }
  }

  op.dropped = !op.dropped;
  if (!op.dropped) op.dropObscuredTp = 0;
  if (isTp1QuotaMode) syncAquilonInitMarkers(team);
  saveState();
  renderTracker();
  if (strategyCtx) renderStrategyPhaseModal();
  renderAquilonDeployModal();
}

function applyAquilonDeployPreset(teamKey, mode) {
  const team = state.teams[teamKey];
  if (!team) return;
  const ops = (team.operatives || []).filter(o => o.currentWounds > 0);
  const { q1, q2, q3 } = getAquilonQuotaOptions(ops.length);
  if (mode === 'all') {
    team.aqGroundQuota = q3;
    ops.forEach(o => { o.dropped = true; });
  } else {
    const targetQ = (mode === 'two') ? q2 : q1;
    team.aqGroundQuota = targetQ;
    const scoreOp = (o) => {
      const nm = String(o.name || '');
      if (nm.includes('트루퍼')) return 1;
      if (nm.includes('마크스맨')) return 2;
      if (nm.includes('센트리')) return 3;
      if (nm.includes('그레네디어')) return 4;
      if (nm.includes('템페스터')) return 5;
      return 6;
    };
    const sorted = [...ops].sort((a, b) => scoreOp(a) - scoreOp(b));
    const groundIds = new Set(sorted.slice(0, targetQ).map(o => o.id));
    ops.forEach(o => {
      o.dropped = groundIds.has(o.id);
      if (!o.dropped) o.dropObscuredTp = 0;
    });
  }
  syncAquilonInitMarkers(team);
  saveState();
  renderTracker();
  if (strategyCtx) renderStrategyPhaseModal();
  renderAquilonDeployModal();
  const label = mode === 'all' ? '전원 지상 배치' : (mode === 'two' ? `추천 1·2조 (${q2}명 지상)` : `추천 1조 (${q1}명 지상 · 마커 2개)`);
  toast(`아퀼론 ${label} 완료!`);
}

function renderAquilonDeployModal() {
  if (!aqDeployModalTeamKey) return;
  const teamKey = aqDeployModalTeamKey;
  const team = state.teams[teamKey];
  if (!team) return;
  const aq = getAquilonDropStats(team);
  const ops = (team.operatives || []).filter(o => o.currentWounds > 0);
  const { q1, q2, q3 } = getAquilonQuotaOptions(ops.length);
  const isTp1QuotaMode = state.tp <= 1;
  const quota = getAquilonSelectedQuota(team, ops.length);
  const groundCnt = ops.filter(o => o.dropped).length;
  const isQuotaFull = isTp1QuotaMode && groundCnt >= quota;
  const isExact = isTp1QuotaMode && groundCnt === quota;

  const subEl = document.getElementById('aqd-sub');
  const titleEl = document.getElementById('aqd-title');
  const bodyEl = document.getElementById('aqd-body');
  if (subEl) subEl.textContent = `${teamKey==='my'?'내 킬팀':'상대 팀'} · 템페스투스 아퀼론 (TP ${state.tp})`;
  if (titleEl) {
    titleEl.textContent = isTp1QuotaMode
      ? `지상 배치 ${groundCnt}/${quota}명 · 공중 대기 ${ops.length - groundCnt}명`
      : `지상 전개 ${groundCnt}명 · 공중 대기 ${ops.length - groundCnt}명`;
  }
  if (!bodyEl) return;

  bodyEl.innerHTML = `
    <div class="rule-alert-cyan space-y-1" style="font-size:11.5px;line-height:1.5;">
      ${isTp1QuotaMode ? `
        <div>• <b>1단계 — 지상 정원 선택:</b> 1조(<b>${q1}명</b>) · 1·2조(<b>${q2}명</b>) · 전원(<b>${q3}명</b>) 중 선택하세요. 정원이 차면 나머지는 자동 잠금됩니다.</div>
        <div>• <b>강하 마커:</b> 예상 마커 <b style="color:var(--orange);">${aq.markersNow}개</b> · TP 1 종료 전 <b>${aq.tp1MinGround}명+</b> 지상 / TP 2 종료 전 <b>전원 착지</b> 필수</div>
      ` : `
        <div>• <b>TP ${state.tp} 강하 현황:</b> 실제 착지는 공중 대기 요원 운용 창에서 <b>교전/은폐 착지(-1 AP)</b>로 진행하세요.</div>
        <div>• <b>마감 규칙:</b> 잔여 강하 마커 <b style="color:var(--orange);">${aq.markersNow}개</b> · TP 2 종료 전 <b>전원 착지</b> 필수 (미착지 시 TP 3 자동 무력화)</div>
      `}
    </div>

    ${isTp1QuotaMode ? `
      <div class="grid-3" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;">
        <button type="button" class="btn btn-xs ${quota===q1?'btn-cyan':'btn-ghost-cyan'}" style="min-height:36px;line-height:1.25;" onclick="setAquilonGroundQuota('${teamKey}',${q1})">1조 정석<br><b>${q1}명 지상</b></button>
        <button type="button" class="btn btn-xs ${quota===q2?'btn-cyan':'btn-ghost-cyan'}" style="min-height:36px;line-height:1.25;" onclick="setAquilonGroundQuota('${teamKey}',${q2})">1·2조<br><b>${q2}명 지상</b></button>
        <button type="button" class="btn btn-xs ${quota===q3?'btn-emerald':'btn-ghost-emerald'}" style="min-height:36px;line-height:1.25;" onclick="setAquilonGroundQuota('${teamKey}',${q3})">전원<br><b>${q3}명 지상</b></button>
      </div>

      <div class="grid-2" style="gap:8px;">
        <button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:30px;" onclick="applyAquilonDeployPreset('${teamKey}','third')">추천 1조 자동 (${q1}명)</button>
        <button type="button" class="btn btn-xs btn-ghost-emerald" style="min-height:30px;" onclick="applyAquilonDeployPreset('${teamKey}','all')">전원 지상 자동</button>
      </div>

      <div style="font-size:11px;font-weight:800;color:${isExact?'var(--emerald)':'#fde68a'};text-align:center;padding:2px 0;">
        ${isExact ? `✓ 정원 완료 (${groundCnt}/${quota}명) — 교체하려면 기존 요원 1명을 해제하세요.` : `현재 ${groundCnt}/${quota}명 선택됨 — ${quota - groundCnt}명을 더 선택해 주세요.`}
      </div>
    ` : `
      <div style="font-size:11px;font-weight:800;color:#fde68a;text-align:center;padding:2px 0;">
        수동 상태 보정이 필요한 요원만 터치해 지상/공중 상태를 보정하세요.
      </div>
    `}

    <div class="space-y-1">
      ${ops.map(o => {
        const lockedByQuota = !o.dropped && isQuotaFull;
        return `
        <button type="button" class="action-card w-full text-left" ${lockedByQuota?'disabled':''} style="padding:9px 11px;cursor:${lockedByQuota?'not-allowed':'pointer'};opacity:${lockedByQuota?'0.45':'1'};border-color:${o.dropped?'rgba(16,185,129,0.65)':'rgba(6,182,212,0.4)'};background:${o.dropped?'rgba(16,185,129,0.12)':'rgba(6,182,212,0.05)'};" onclick="toggleAquilonInitGround('${teamKey}','${o.id}')">
          <div class="flex items-center justify-between gap-2">
            <div style="min-width:0;">
              <div style="font-weight:900;font-size:13px;color:#fff;">${esc(o.name)}</div>
              <div class="mono" style="font-size:10.5px;color:var(--muted);">${esc(o.role || '')} · APL ${getMaxAp(o)} · ${o.currentWounds}/${o.maxWounds}W</div>
            </div>
            <span class="badge ${o.dropped ? 'badge-emerald' : (lockedByQuota ? '' : 'badge-cyan')} shrink-0">${o.dropped ? '✓ 지상 배치' : (lockedByQuota ? '🔒 정원 참' : '✈ 공중 대기')}</span>
          </div>
        </button>`;
      }).join('')}
    </div>
  `;
}

function toggleDropped(id, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  const team = state.teams[teamKey];
  if (o) {
    o.dropped = !o.dropped;
    if (!o.dropped) o.dropObscuredTp = 0;
    if (team && state.tp === 1) syncAquilonInitMarkers(team);
    saveState();
    renderOperatives();
  }
}
function toggleInspiring(id, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o) { o.inspiring = !o.inspiring; saveState(); renderOperatives(); } }
function toggleStatusTag(id, tag, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  ensureOpStatusFields(o);
  o.statusTags[tag] = !o.statusTags[tag];
  if (tag === 'stunned') {
    o.remAp = Math.min(getMaxAp(o), Math.max(0, getRemAp(o)));
  }
  saveState();
  renderOperatives();
}
function toggleCounteracted(id, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  o.counteracted = !o.counteracted;
  saveState();
  renderOperatives();
}
function setOpMarkerColor(id, hex, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  o.markerColor = hex;
  saveState();
  renderOperatives();
  if (opControlCtx) renderOpControlModal();
}
function setOpMarkerTag(id, val, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  o.markerTag = val;
  saveState();
  renderOperatives();
}
function cycleApl(id, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (o) {
    o.aplMod = o.aplMod===0?1:(o.aplMod===1?-1:0);
    o.remAp = Math.min(getMaxAp(o), Math.max(0, getRemAp(o)));
    saveState();
    renderOperatives();
  }
}
function toggleDrawer(id) { if (openDrawers.has(id)) openDrawers.delete(id); else openDrawers.add(id); renderOperatives(); }
function updateMemo(id, v, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o) { o.memo = v; saveState(); renderTracker(); } }
function healWounds(id, amt, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  pushUndo(`${o.name} +${amt}W 회복`);
  o.currentWounds = Math.min(o.maxWounds, o.currentWounds + amt);
  addBattleLog(`[${o.name}] +${amt}W 회복 (${o.currentWounds}/${o.maxWounds}W)`);
  saveState();
  renderTracker();
}
function deleteOperative(id, teamKey = state.activeTeam) {
  const o = getOp(id, teamKey);
  if (!o) return;
  openConfirm('모델 삭제', `'${o.name}'을(를) 현재 로스터에서 제거할까요?`, () => {
    state.teams[teamKey].operatives = state.teams[teamKey].operatives.filter(x => x.id !== id);
    saveState();
    renderTracker();
    toast(`'${o.name}' 삭제됨`);
  });
}

// ============================================================================
// 폭발 · 격류 · 오라 다수 요원 광역 체력 일괄 정산 모달
// ============================================================================
let aoeWoundCtx = { teamKey: 'my', selectedIds: [] };

function openAoeWoundModal(teamKey = state.activeTeam) {
  const tk = (teamKey === 'enemy' || teamKey === 'my') ? teamKey : (state.activeTeam || 'my');
  aoeWoundCtx = { teamKey: tk, selectedIds: [] };
  const modal = document.getElementById('modal-aoe-wounds');
  if (!modal) return;
  modal.classList.remove('hidden');
  renderAoeWoundModal();
}

function closeAoeWoundModal() {
  const modal = document.getElementById('modal-aoe-wounds');
  if (modal) modal.classList.add('hidden');
}

function setAoeWoundTeam(tk) {
  aoeWoundCtx.teamKey = tk === 'enemy' ? 'enemy' : 'my';
  aoeWoundCtx.selectedIds = [];
  renderAoeWoundModal();
}

function toggleAoeWoundOp(opId) {
  const idx = aoeWoundCtx.selectedIds.indexOf(opId);
  if (idx >= 0) aoeWoundCtx.selectedIds.splice(idx, 1);
  else aoeWoundCtx.selectedIds.push(opId);
  renderAoeWoundModal();
}

function selectAllAoeWoundOps(selectAll) {
  const team = state.teams[aoeWoundCtx.teamKey];
  if (!team) return;
  if (!selectAll) {
    aoeWoundCtx.selectedIds = [];
  } else {
    aoeWoundCtx.selectedIds = (team.operatives || [])
      .filter(o => o.currentWounds > 0 && !(team.factionId === 'tempestus_aquilons' && !o.dropped) && !o.burrowed && !o.inReserve)
      .map(o => o.id);
  }
  renderAoeWoundModal();
}

function renderAoeWoundModal() {
  const body = document.getElementById('aoe-wounds-body');
  if (!body) return;
  const tk = aoeWoundCtx.teamKey;
  const team = state.teams[tk];
  const aliveOps = ((team && team.operatives) || []).filter(o =>
    o.currentWounds > 0 && !(team.factionId === 'tempestus_aquilons' && !o.dropped) && !o.burrowed && !o.inReserve
  );
  const validSet = new Set(aliveOps.map(o => o.id));
  aoeWoundCtx.selectedIds = aoeWoundCtx.selectedIds.filter(id => validSet.has(id));
  const selCnt = aoeWoundCtx.selectedIds.length;

  const opRowsHtml = aliveOps.length ? aliveOps.map(o => {
    const isSel = aoeWoundCtx.selectedIds.includes(o.id);
    const inj = o.currentWounds < (o.maxWounds / 2);
    return `
      <button type="button" class="aoe-op-row ${isSel ? 'is-sel' : ''}" onclick="toggleAoeWoundOp('${o.id}')">
        <div class="flex items-center gap-2 flex-1" style="min-width:0;">
          <span class="badge ${isSel ? 'badge-orange' : ''}" style="min-width:22px;justify-content:center;">${isSel ? '✓' : '+'}</span>
          <span style="font-weight:800;font-size:12.5px;color:#fff;" class="truncate">${esc(o.name)}</span>
          ${inj ? '<span class="badge badge-soft-red">부상</span>' : ''}
        </div>
        <span class="mono shrink-0" style="font-size:12px;font-weight:900;color:${inj ? '#fca5a5' : '#6ee7b7'};">${o.currentWounds}/${o.maxWounds} W</span>
      </button>`;
  }).join('') : `<div class="card text-center" style="font-size:12px;color:var(--dim);padding:16px;">전장에 배치된 생존 요원이 없습니다.</div>`;

  const dis = selCnt === 0 ? 'disabled' : '';
  body.innerHTML = `
    <div class="seg-control">
      <button type="button" class="seg-btn ${tk === 'my' ? 'active-cyan' : ''}" onclick="setAoeWoundTeam('my')">내 킬팀 (${esc(state.teams.my.label)})</button>
      <button type="button" class="seg-btn ${tk === 'enemy' ? 'active-orange' : ''}" onclick="setAoeWoundTeam('enemy')">상대 킬팀 (${esc(state.teams.enemy.label)})</button>
    </div>

    <div class="flex items-center justify-between gap-2">
      <span class="mono" style="font-size:11px;color:var(--orange);font-weight:800;">대상 요원 선택 (${selCnt}/${aliveOps.length}명)</span>
      <div class="flex items-center gap-1">
        <button type="button" class="btn btn-xs" onclick="selectAllAoeWoundOps(true)">전원 선택</button>
        <button type="button" class="btn btn-xs" onclick="selectAllAoeWoundOps(false)">선택 해제</button>
      </div>
    </div>

    <div class="space-y-1" style="max-height:240px;overflow-y:auto;padding-right:2px;">${opRowsHtml}</div>

    <div class="card space-y-2" style="padding:10px;background:var(--deep);">
      <div class="mono" style="font-size:10px;color:#fca5a5;font-weight:800;">광역 피해 일괄 적용 (주사위는 선택 요원별 개별 자동 굴림)</div>
      <div class="grid-4" style="gap:5px;">
        <button type="button" class="btn btn-xs btn-ghost-red" ${dis} onclick="applyAoeWoundBatch('dmg_1')">-1 W</button>
        <button type="button" class="btn btn-xs btn-ghost-red" ${dis} onclick="applyAoeWoundBatch('dmg_2')">-2 W</button>
        <button type="button" class="btn btn-xs btn-ghost-red" ${dis} onclick="applyAoeWoundBatch('dmg_3')">-3 W</button>
        <button type="button" class="btn btn-xs btn-red" ${dis} onclick="applyAoeWoundBatch('dmg_d3')">-D3 W</button>
      </div>
      <div class="grid-3" style="gap:5px;">
        <button type="button" class="btn btn-xs btn-red" ${dis} onclick="applyAoeWoundBatch('dmg_d3_1')">-(D3+1) W</button>
        <button type="button" class="btn btn-xs btn-red" ${dis} onclick="applyAoeWoundBatch('dmg_d3_2')">-(D3+2) W</button>
        <button type="button" class="btn btn-xs btn-red" ${dis} onclick="applyAoeWoundBatch('dmg_d6')">-D6 W</button>
      </div>
      <div class="mono" style="font-size:10px;color:#6ee7b7;font-weight:800;padding-top:4px;border-top:1px solid var(--border);">광역 치유 일괄 적용</div>
      <div class="grid-3" style="gap:5px;">
        <button type="button" class="btn btn-xs btn-ghost-emerald" ${dis} onclick="applyAoeWoundBatch('heal_1')">+1 W 회복</button>
        <button type="button" class="btn btn-xs btn-emerald" ${dis} onclick="applyAoeWoundBatch('heal_d3')">+D3 회복</button>
        <button type="button" class="btn btn-xs btn-emerald" ${dis} onclick="applyAoeWoundBatch('heal_d3_1')">+(D3+1) 회복</button>
      </div>
    </div>
  `;
}

function applyAoeWoundBatch(kind) {
  const tk = aoeWoundCtx.teamKey;
  const team = state.teams[tk];
  if (!team || !aoeWoundCtx.selectedIds.length) return;
  const targets = aoeWoundCtx.selectedIds.map(id => getOp(id, tk)).filter(o => o && o.currentWounds > 0);
  if (!targets.length) return;

  const isHeal = kind.startsWith('heal_');
  pushUndo(`광역 ${isHeal ? '회복' : '피해'} (${targets.length}명)`);
  const details = [];
  let koCnt = 0;

  targets.forEach(op => {
    let amt = 1;
    if (kind === 'dmg_1' || kind === 'heal_1') amt = 1;
    else if (kind === 'dmg_2') amt = 2;
    else if (kind === 'dmg_3') amt = 3;
    else if (kind === 'dmg_d3' || kind === 'heal_d3') amt = rollD3();
    else if (kind === 'dmg_d3_1' || kind === 'heal_d3_1') amt = rollD3() + 1;
    else if (kind === 'dmg_d3_2') amt = rollD3() + 2;
    else if (kind === 'dmg_d6') amt = rollD6();

    if (isHeal) {
      const before = op.currentWounds;
      op.currentWounds = Math.min(op.maxWounds, op.currentWounds + amt);
      details.push(`${op.name} +${op.currentWounds - before}W`);
    } else {
      op.currentWounds = Math.max(0, op.currentWounds - amt);
      if (op.currentWounds === 0) {
        op.ready = false;
        op.remAp = 0;
        koCnt += 1;
        details.push(`${op.name} -${amt}W(무력화)`);
      } else {
        details.push(`${op.name} -${amt}W`);
      }
    }
  });

  const who = tk === 'my' ? '내 팀' : '상대';
  addBattleLog(`[${who} 광역 ${isHeal ? '회복' : '피해'}] ${details.join(', ')}`);
  saveState();
  renderTracker();
  renderAoeWoundModal();
  toast(`${isHeal ? '광역 회복' : '광역 피해'} 적용 완료 (${targets.length}명${koCnt > 0 ? ` · 무력화 ${koCnt}명` : ''}) — ↺ 버튼으로 일괄 취소 가능`);
}




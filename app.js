/* ============================================================================
   KILL TEAM 3RD (KT24) v5 - 애플리케이션 로직 모듈 (app.js)
   상태 관리 / 로스터 / 3탭 요원 조종 창 / 전투 해결기 / 트리거 / 데블란 덱 / 저장 슬롯
   ============================================================================ */

const STORAGE_KEY = 'kt_tactical_v4';
const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const rollD6 = () => Math.floor(Math.random() * 6) + 1;
const rollD3 = () => Math.floor(Math.random() * 3) + 1;

function lookupRuleInfo(kind, rawText) {
  const clean = String(rawText || '').trim();
  if (!clean) return { cat: '규칙 설명', title: '정보 없음', desc: '등록된 설명이 없습니다.' };

  if (kind === 'weapon') {
    for (const p of WEAPON_RULE_PATTERNS) {
      const m = clean.match(p.re);
      if (m) {
        const res = p.fn(m);
        return { cat: '무기 특수 규칙', title: res.title, desc: res.desc };
      }
    }
    return { cat: '무기 특수 규칙', title: clean, desc: `'${clean}' 무기 특수 규칙입니다. 무기 프로필의 조건에 맞춰 전투 해결기에서 적용하세요.` };
  }

  // Trait lookup (exact -> normalized prefix)
  if (TRAIT_GLOSSARY[clean]) {
    return { cat: '유닛 특성', title: clean, desc: TRAIT_GLOSSARY[clean] };
  }
  const stripped = clean.replace(/^[⚠️💉💥🪂✈️✨☆🦂🕳️🌋♻️🛡️⬆️💀🤖]+\s*/g, '').replace(/\s*\([^)]*\)$/, '').trim();
  if (TRAIT_GLOSSARY[stripped]) {
    return { cat: '유닛 특성', title: clean, desc: TRAIT_GLOSSARY[stripped] };
  }
  for (const [k, v] of Object.entries(TRAIT_GLOSSARY)) {
    if (clean.includes(k) || k.includes(stripped)) {
      return { cat: '유닛 특성', title: clean, desc: v };
    }
  }
  return { cat: '유닛 특성', title: clean, desc: `'${clean}' 유닛 고유 특성입니다. 해당 팩션의 데이터카드 조건에 따라 발동합니다.` };
}

function openRulePopup(kind, text, ev) {
  if (ev) ev.stopPropagation();
  const info = lookupRuleInfo(kind, text);
  document.getElementById('ri-cat').textContent = info.cat;
  document.getElementById('ri-title').textContent = info.title;
  document.getElementById('ri-body').innerHTML = `
    <div style="font-size:13px;line-height:1.55;color:#e2e8f0;">${esc(info.desc)}</div>
  `;
  document.getElementById('modal-rule-info').classList.remove('hidden');
}

function closeRulePopup() {
  document.getElementById('modal-rule-info').classList.add('hidden');
}

function renderWeaponRuleChipsHtml(wrStr) {
  if (!wrStr || wrStr === '-') return '';
  const parts = String(wrStr).split(',').map(s => s.trim()).filter(Boolean);
  return `<div class="flex gap-1 mt-1" style="flex-wrap:wrap;">${parts.map(p =>
    `<button type="button" class="rule-pill rule-pill-orange" onclick="openRulePopup('weapon','${esc(p).replace(/'/g,"\\'")}',event)">${esc(p)}</button>`
  ).join('')}</div>`;
}

// ============================================================================
// 2-D. 전 9개 킬팀 공격·방어 관여 특성 발동 확인 시스템
// ============================================================================
function getTpUsed(team, key) {
  if (!team.tpUses) team.tpUses = {};
  return team.tpUses[key] || 0;
}
function markTpUsed(team, key) {
  if (!team.tpUses) team.tpUses = {};
  team.tpUses[key] = (team.tpUses[key] || 0) + 1;
}

function getAbilityUseKey(ab, op) {
  return ab.perOp && op ? `${ab.id}_${op.id}` : ab.id;
}

function getAbilityStatus(ab, team, op) {
  const key = getAbilityUseKey(ab, op);
  const used = getTpUsed(team, key);
  const presc = team.prescience || 0;
  if (ab.usesPrescience) {
    const remTurn = Math.max(0, ab.maxPerTp - used);
    return {
      canUse: remTurn > 0 && presc > 0,
      badge: `턴당 ${remTurn}/${ab.maxPerTp} · 예지 ${presc}pt`,
      exhaustedReason: remTurn <= 0 ? '이번 TP 사용 완료 (0/1)' : (presc <= 0 ? '예지 포인트 부족 (0 pt)' : '')
    };
  }
  if (ab.maxPerTp === null) {
    return { canUse: true, badge: '조건부 상시', exhaustedReason: '' };
  }
  const rem = Math.max(0, ab.maxPerTp - used);
  return {
    canUse: rem > 0,
    badge: `이번 TP ${rem}/${ab.maxPerTp}`,
    exhaustedReason: rem <= 0 ? `이번 TP 사용 완료 (0/${ab.maxPerTp})` : ''
  };
}

let abilityQueue = null;

function collectMatchingAbilities(teamKey, op, phase, mode, extraCtx = {}) {
  const team = state.teams[teamKey];
  if (!team || !op) return [];
  const ctx = { team, teamKey, op, phase, mode, ...extraCtx };
  return FACTION_COMBAT_ABILITIES.filter(ab => {
    if (ab.factionId !== team.factionId) return false;
    if (ab.phase !== phase) return false;
    if (ab.mode !== 'any' && ab.mode !== mode) return false;
    try { return !!ab.match(ctx); } catch (e) { return false; }
  });
}

function openAbilityConfirmQueue(items, ctx, onDone) {
  if (!items || !items.length) {
    if (onDone) onDone();
    return;
  }
  abilityQueue = { items, idx: 0, ctx, onDone };
  document.getElementById('modal-ability-confirm').classList.remove('hidden');
  renderAbilityConfirmModal();
}

function renderAbilityConfirmModal() {
  if (!abilityQueue) return;
  const ab = abilityQueue.items[abilityQueue.idx];
  if (!ab) {
    const cb = abilityQueue.onDone;
    abilityQueue = null;
    document.getElementById('modal-ability-confirm').classList.add('hidden');
    if (cb) cb();
    return;
  }
  const { team, op } = abilityQueue.ctx;
  const st = getAbilityStatus(ab, team, op);
  const phaseLabel = ab.phase === 'attack' ? '공격 특성 발동 확인' : (ab.phase === 'defense' ? '방어 특성 발동 확인' : '피격 방어 특성 발동 확인');

  document.getElementById('ac-sub').textContent = `${phaseLabel} (${abilityQueue.idx + 1}/${abilityQueue.items.length}) · TP ${state.tp}`;
  document.getElementById('ac-title').textContent = ab.name;
  document.getElementById('ac-body').innerHTML = `
    <div class="ability-confirm-card space-y-2">
      <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
        <span style="font-weight:900;font-size:14px;color:#fff;">${esc(op.name)}</span>
        <span class="badge ${st.canUse ? 'badge-emerald' : 'badge-soft-red'} mono">${esc(st.badge)}</span>
      </div>
      <div style="font-size:13px;color:#e2e8f0;line-height:1.5;">
        <b>효과:</b> ${esc(ab.effect)}
      </div>
      <div class="ability-restriction">
        <b>⚠️ 제한 사항:</b> ${esc(ab.restriction)}
      </div>
      ${!st.canUse ? `<div class="badge badge-soft-red w-full" style="justify-content:center;padding:6px;">⛔ ${esc(st.exhaustedReason)} — 다음 TP에 자동 초기화</div>` : ''}
    </div>
    <div class="text-center" style="font-size:13px;font-weight:800;color:var(--orange);">이 특성을 발동시키겠습니까?</div>
    <div class="grid-2">
      <button class="btn" onclick="resolveAbilityConfirm(false)">❌ 발동 안 함</button>
      <button class="btn btn-orange" ${st.canUse ? '' : 'disabled'} onclick="resolveAbilityConfirm(true)">⚡ 발동하기</button>
    </div>
  `;
}

function resolveAbilityConfirm(activate) {
  if (!abilityQueue) return;
  const ab = abilityQueue.items[abilityQueue.idx];
  const ctx = abilityQueue.ctx;
  if (activate && ab) {
    const st = getAbilityStatus(ab, ctx.team, ctx.op);
    if (st.canUse) {
      ab.apply(ctx);
      saveState();
      renderTracker();
      if (combat) renderCombat();
    }
  }
  abilityQueue.idx += 1;
  renderAbilityConfirmModal();
}

function skipAllAbilityConfirms() {
  if (!abilityQueue) {
    document.getElementById('modal-ability-confirm').classList.add('hidden');
    return;
  }
  const cb = abilityQueue.onDone;
  abilityQueue = null;
  document.getElementById('modal-ability-confirm').classList.add('hidden');
  if (cb) cb();
}

function adjustPrescience(teamKey, delta) {
  const t = state.teams[teamKey];
  if (!t) return;
  t.prescience = Math.max(0, (t.prescience || 0) + delta);
  saveState();
  renderTracker();
}

function rerollPrescienceD3(teamKey) {
  const t = state.teams[teamKey];
  if (!t) return;
  t.prescience = rollD3();
  saveState();
  renderTracker();
  toast(`🔮 비저너리 예지 D3 굴림: ${t.prescience} 포인트 획득!`);
}




// ============================================================================
// 2-E. 토큰 대체 시스템 상수 & 헬퍼 (식별 색상 / Kill Op / 공용 장비 / 맵 마커 / 1회용)
// ============================================================================
const MODEL_COLOR_PALETTE = [
  { hex: '', name: '없음' },
  { hex: '#ef4444', name: '빨강' },
  { hex: '#3b82f6', name: '파랑' },
  { hex: '#eab308', name: '노랑' },
  { hex: '#22c55e', name: '초록' },
  { hex: '#f97316', name: '주황' },
  { hex: '#a855f7', name: '보라' },
  { hex: '#ec4899', name: '분홍' },
  { hex: '#f8fafc', name: '하양' }
];

const KT24_KILL_THRESHOLDS = {
  5: [1, 2, 3, 4, 5],
  6: [1, 2, 4, 5, 6],
  7: [1, 3, 4, 6, 7],
  8: [2, 3, 5, 6, 8],
  9: [2, 4, 5, 7, 9],
  10: [2, 4, 6, 8, 10],
  11: [2, 4, 7, 9, 11],
  12: [2, 5, 7, 10, 12],
  13: [3, 5, 8, 10, 13],
  14: [3, 6, 8, 11, 14]
};

function defaultTeamEquip() {
  return [
    { id: 'frag', name: '프래그 수류탄', icon: '💥', count: 2, max: 2, desc: 'Range 6", Blast 2", 4A 4+ 2/4' },
    { id: 'krak', name: '크랙 수류탄', icon: '🎯', count: 2, max: 2, desc: 'Range 6", Piercing 1, 4A 4+ 4/5' },
    { id: 'smoke', name: '연막탄 (Smoke)', icon: '💨', count: 2, max: 2, isSmoke: true, desc: '사용 시 반경 1" 연막 구역 자동 등록 (다음 TP 소멸 체크)' },
    { id: 'stun', name: '섬광탄 (Stun)', icon: '⚡', count: 2, max: 2, desc: 'Range 6", 1D6 3+ 시 대상 기절(APL -1)' }
  ];
}

function defaultTeamScores() {
  return { crit: 0, tac: 0, primary: '', manualOffset: 0 };
}

function defaultBoardState() {
  return {
    objectives: [
      { id: 1, label: '목표물 1', owner: 'none' },
      { id: 2, label: '목표물 2', owner: 'none' },
      { id: 3, label: '목표물 3', owner: 'none' }
    ],
    smokes: [],
    markers: []
  };
}

function getWeaponLimit(wrStr) {
  const s = String(wrStr || '').toLowerCase();
  const lm = s.match(/limited\s*(\d+)/);
  if (lm) return parseInt(lm[1], 10);
  if (s.includes('concealed position')) return 1;
  return 0;
}

function getWeaponRemUses(op, prof) {
  const limit = getWeaponLimit(prof && prof.wr);
  if (!limit) return null;
  const used = (op && op.limitedUsed && op.limitedUsed[prof.name]) || 0;
  return { limit, used, rem: Math.max(0, limit - used) };
}

function calcKillOpGrade(enemyOps) {
  const ops = Array.isArray(enemyOps) ? enemyOps : [];
  const total = ops.length;
  const dead = ops.filter(o => o.currentWounds <= 0).length;
  if (total === 0) return { total: 0, dead: 0, grade: 0, nextNeed: null };
  const clamped = Math.max(5, Math.min(14, total));
  const table = KT24_KILL_THRESHOLDS[clamped];
  let grade = 0;
  for (let i = 0; i < table.length; i++) {
    if (dead >= table[i]) grade = i + 1;
  }
  if (dead >= total && total < 5) grade = 5;
  const nextNeed = grade < 5 ? table[grade] : null;
  return { total, dead, grade, nextNeed };
}

function getTeamScoreBreakdown(teamKey) {
  const team = state.teams[teamKey];
  const oppKey = teamKey === 'my' ? 'enemy' : 'my';
  const oppTeam = state.teams[oppKey];
  if (!team) return { crit:0, tac:0, kill:0, killGrade:0, killAdv:0, deadCount:0, enemyTotal:0, nextKillNeed:null, primary:'', primaryBonus:0, manualOffset:0, total:0 };

  if (!team.scores) team.scores = defaultTeamScores();
  const crit = Math.max(0, Math.min(6, team.scores.crit || 0));
  const tac = Math.max(0, Math.min(6, team.scores.tac || 0));

  const myKill = calcKillOpGrade(oppTeam ? oppTeam.operatives : []);
  const oppKill = calcKillOpGrade(team.operatives);
  const killAdv = (myKill.grade > oppKill.grade && myKill.dead > 0) ? 1 : 0;
  const kill = Math.min(6, myKill.grade + killAdv);

  const primary = team.scores.primary || '';
  let primaryBonus = 0;
  if (primary === 'crit') primaryBonus = Math.ceil(crit / 2);
  else if (primary === 'tac') primaryBonus = Math.ceil(tac / 2);
  else if (primary === 'kill') primaryBonus = Math.ceil(kill / 2);

  const manualOffset = team.scores.manualOffset || 0;
  const total = Math.max(0, crit + tac + kill + primaryBonus + manualOffset);
  return {
    crit, tac, kill,
    killGrade: myKill.grade,
    killAdv,
    deadCount: myKill.dead,
    enemyTotal: myKill.total,
    nextKillNeed: myKill.nextNeed,
    primary, primaryBonus, manualOffset, total
  };
}

function syncTeamVpTotals() {
  ['my', 'enemy'].forEach(k => {
    if (state.teams[k]) {
      state.teams[k].vp = getTeamScoreBreakdown(k).total;
    }
  });
}

function ensureOpStatusFields(o) {
  if (!o.statusTags) o.statusTags = {};
  ['cover','vantage','aura','guard','stunned','poisoned','carrying'].forEach(k => {
    if (typeof o.statusTags[k] !== 'boolean') o.statusTags[k] = false;
  });
  if (typeof o.counteracted !== 'boolean') o.counteracted = false;
  if (!o.limitedUsed || typeof o.limitedUsed !== 'object') o.limitedUsed = {};
  if (typeof o.markerColor !== 'string') o.markerColor = '';
  if (typeof o.markerTag !== 'string') o.markerTag = '';
  if (typeof o.heavyShotType !== 'string') o.heavyShotType = '';
  if (typeof o.actSnapshot === 'undefined') o.actSnapshot = null;
}


// ============================================================================
// 2-F. 요원 사진 저장소 (IndexedDB · 미등록 시 기존 UI 100% 유지)
// ============================================================================
const PORTRAIT_DB_NAME = 'kt_portraits_v1';
const PORTRAIT_STORE_NAME = 'images';
let portraitCache = {};
let portraitDbReady = false;
let pendingOpPhoto = undefined; // undefined=변경없음, ''=삭제, 'data:...'=새 사진

function openPortraitDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { resolve(null); return; }
    try {
      const req = indexedDB.open(PORTRAIT_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PORTRAIT_STORE_NAME)) {
          db.createObjectStore(PORTRAIT_STORE_NAME);
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = () => resolve(null);
    } catch (err) { resolve(null); }
  });
}

async function initPortraitStore() {
  try {
    const db = await openPortraitDB();
    if (!db) { portraitDbReady = true; return; }
    await new Promise((resolve) => {
      const tx = db.transaction(PORTRAIT_STORE_NAME, 'readonly');
      const store = tx.objectStore(PORTRAIT_STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          if (typeof cursor.value === 'string') portraitCache[cursor.key] = cursor.value;
          cursor.continue();
        } else {
          resolve();
        }
      };
      req.onerror = () => resolve();
    });
    portraitDbReady = true;
    if (getPortraitCount() > 0) refreshActiveViewForPortraits();
  } catch (e) {
    portraitDbReady = true;
  }
}

async function savePortraitEntries(map) {
  const entries = Object.entries(map || {}).filter(([k, v]) => k && typeof v === 'string' && v.startsWith('data:image/'));
  if (!entries.length) return 0;
  entries.forEach(([k, v]) => { portraitCache[k] = v; });
  try {
    const db = await openPortraitDB();
    if (db) {
      await new Promise((resolve) => {
        const tx = db.transaction(PORTRAIT_STORE_NAME, 'readwrite');
        const store = tx.objectStore(PORTRAIT_STORE_NAME);
        entries.forEach(([k, v]) => store.put(v, k));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch (e) {}
  return entries.length;
}

async function deletePortraitKeys(keys) {
  const arr = Array.isArray(keys) ? keys : [keys];
  arr.forEach(k => { delete portraitCache[k]; });
  try {
    const db = await openPortraitDB();
    if (db) {
      await new Promise((resolve) => {
        const tx = db.transaction(PORTRAIT_STORE_NAME, 'readwrite');
        const store = tx.objectStore(PORTRAIT_STORE_NAME);
        arr.forEach(k => store.delete(k));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch (e) {}
}

async function clearAllPortraitsStore() {
  portraitCache = {};
  try {
    const db = await openPortraitDB();
    if (db) {
      await new Promise((resolve) => {
        const tx = db.transaction(PORTRAIT_STORE_NAME, 'readwrite');
        tx.objectStore(PORTRAIT_STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch (e) {}
}

function getPortraitCount() {
  return Object.keys(portraitCache).length;
}

function refreshActiveViewForPortraits() {
  if (state.view === 'factions') renderFactions();
  else if (state.view === 'roster') renderRoster();
  else if (state.view === 'tracker') renderTracker();
  if (opControlCtx) renderOpControlModal();
}

function resolveTemplatePortraitKey(tpl) {
  if (!tpl || !tpl.key) return '';
  const selMap = (draft && draft.slotSelections && draft.slotSelections[tpl.key]) || {};
  for (const s of (tpl.slots || [])) {
    const optId = selMap[s.id] || s.selected;
    const varKey = `${tpl.key}__${optId}`;
    if (portraitCache[varKey]) return varKey;
  }
  return portraitCache[tpl.key] ? tpl.key : '';
}

function resolveOpTplKey(op, team) {
  if (!op) return '';
  if (op.tplKey) return op.tplKey;
  const f = team && team.factionId && FACTIONS[team.factionId];
  if (!f) return '';
  const baseName = String(op.name || '').replace(/\s*#\d+$/, '').trim();
  const found = [...(f.leaders || []), ...(f.pool || [])].find(t => t.name === baseName);
  return found ? found.key : '';
}

function resolveOperativePortraitKey(op, team) {
  if (!op) return '';
  const customKey = `op__${op.id}`;
  if (portraitCache[customKey]) return customKey;
  const tplKey = resolveOpTplKey(op, team);
  if (!tplKey) return '';
  for (const s of (op.slots || [])) {
    if (s.selected) {
      const varKey = `${tplKey}__${s.selected}`;
      if (portraitCache[varKey]) return varKey;
    }
  }
  return portraitCache[tplKey] ? tplKey : '';
}

function openPortraitPreview(key, title, ev) {
  if (ev) ev.stopPropagation();
  const src = portraitCache[key];
  if (!src) return;
  document.getElementById('pp-title').textContent = title || '요원 사진';
  document.getElementById('pp-img').src = src;
  document.getElementById('modal-portrait-preview').classList.remove('hidden');
}

function closePortraitPreview() {
  document.getElementById('modal-portrait-preview').classList.add('hidden');
}

function openPortraitModal() {
  document.getElementById('modal-portraits').classList.remove('hidden');
  renderPortraitModal();
}

function closePortraitModal() {
  document.getElementById('modal-portraits').classList.add('hidden');
}

function renderPortraitModal() {
  const total = getPortraitCount();
  const body = document.getElementById('portrait-modal-body');

  // 팩션별 등록 현황 집계
  const rows = [];
  Object.values(FACTIONS).forEach(f => {
    const tplKeys = [...(f.leaders || []), ...(f.pool || [])].map(t => t.key);
    const matchedKeys = Object.keys(portraitCache).filter(k =>
      k === `faction__${f.id}` || tplKeys.some(tk => k === tk || k.startsWith(tk + '__'))
    );
    if (matchedKeys.length > 0) {
      rows.push({ id: f.id, name: f.name, count: matchedKeys.length, total: tplKeys.length, keys: matchedKeys });
    }
  });
  const customKeys = Object.keys(portraitCache).filter(k => k.startsWith('op__'));

  body.innerHTML = `
    <div class="card space-y-2" style="padding:12px;">
      <div class="flex items-center justify-between">
        <span style="font-weight:800;font-size:13px;color:#fff;">저장된 요원 사진</span>
        <span class="badge ${total > 0 ? 'badge-emerald' : ''} mono">${total}장</span>
      </div>
      <div style="font-size:11px;color:var(--muted);line-height:1.45;">
        사진을 등록하지 않으면 기존 화면 그대로 유지됩니다.<br>
        사진 팩(<code>.json</code>)은 이 기기 브라우저에만 저장되며, 새 팩을 불러와도 기존 사진에 자동 병합됩니다.
      </div>
      <div class="grid-3 mt-2">
        <button class="btn btn-xs btn-cyan" onclick="document.getElementById('portrait-pack-input').click()">📥 불러오기</button>
        <button class="btn btn-xs btn-ghost-orange" ${total === 0 ? 'disabled' : ''} onclick="exportPortraitPack()">📤 백업</button>
        <button class="btn btn-xs btn-ghost-red" ${total === 0 ? 'disabled' : ''} onclick="confirmClearPortraits()">🗑️ 비우기</button>
      </div>
    </div>

    ${rows.length || customKeys.length ? `
      <div class="card space-y-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">등록된 사진 목록</div>
        ${rows.map(r => `
          <div class="flex items-center justify-between gap-2" style="padding:6px 8px;background:var(--deep);border:1px solid var(--border);border-radius:9px;">
            <div class="flex items-center gap-2 flex-1" style="min-width:0;">
              ${getFactionIconHtml(r.id, true)}
              <span style="font-weight:800;font-size:12px;color:#fff;" class="truncate">${esc(r.name)}</span>
              <span class="badge badge-emerald mono">${r.count}장</span>
            </div>
            <button class="btn btn-xs btn-ghost-red shrink-0" onclick="deleteFactionPortraits('${r.id}')">삭제</button>
          </div>
        `).join('')}
        ${customKeys.length ? `
          <div class="flex items-center justify-between gap-2" style="padding:6px 8px;background:var(--deep);border:1px solid var(--border);border-radius:9px;">
            <span style="font-weight:800;font-size:12px;color:#fff;">📷 개별 등록 사진</span>
            <span class="badge badge-cyan mono">${customKeys.length}장</span>
          </div>
        ` : ''}
      </div>
    ` : `
      <div class="text-center" style="padding:10px;font-size:11px;color:var(--dim);">
        등록된 사진이 없습니다. 요원 편집(✎)에서 개별 등록하거나 사진 팩(.json)을 불러올 수 있습니다.
      </div>
    `}
  `;
}

async function handlePortraitPackImport(ev) {
  const file = ev.target && ev.target.files && ev.target.files[0];
  if (ev.target) ev.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const imgMap = (parsed && parsed.images && typeof parsed.images === 'object') ? parsed.images : parsed;
    if (!imgMap || typeof imgMap !== 'object') throw new Error('invalid');
    const added = await savePortraitEntries(imgMap);
    if (added === 0) {
      toast('⚠️ 불러올 수 있는 이미지 데이터가 없습니다.');
      return;
    }
    renderPortraitModal();
    refreshActiveViewForPortraits();
    toast(`🖼️ 요원 사진 ${added}장 불러오기 완료! (총 ${getPortraitCount()}장)`);
  } catch (e) {
    toast('⚠️ 올바른 사진 팩(.json) 파일이 아닙니다.');
  }
}

function exportPortraitPack() {
  const total = getPortraitCount();
  if (total === 0) { toast('백업할 사진이 없습니다.'); return; }
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    count: total,
    images: portraitCache
  };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kt_portraits_${total}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`📤 요원 사진 ${total}장 백업 파일 다운로드 시작!`);
}

function deleteFactionPortraits(fid) {
  const f = FACTIONS[fid];
  if (!f) return;
  const tplKeys = [...(f.leaders || []), ...(f.pool || [])].map(t => t.key);
  const keys = Object.keys(portraitCache).filter(k =>
    k === `faction__${f.id}` || tplKeys.some(tk => k === tk || k.startsWith(tk + '__'))
  );
  openConfirm('사진 삭제', `'${f.name}' 사진 ${keys.length}장을 삭제할까요?`, async () => {
    await deletePortraitKeys(keys);
    renderPortraitModal();
    refreshActiveViewForPortraits();
    toast(`🗑️ ${f.name} 사진 삭제됨`);
  });
}

function confirmClearPortraits() {
  openConfirm('요원 사진 전체 비우기', `이 기기에 저장된 요원 사진 ${getPortraitCount()}장을 모두 삭제하고 기본 UI로 되돌릴까요?`, async () => {
    await clearAllPortraitsStore();
    renderPortraitModal();
    refreshActiveViewForPortraits();
    toast('🗑️ 저장된 요원 사진을 모두 비웠습니다.');
  });
}

function compressImageFile(file, maxDim = 320, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        let out = '';
        try { out = canvas.toDataURL('image/webp', quality); } catch (e) {}
        if (!out || !out.startsWith('data:image/webp')) {
          out = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(out);
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleOpPhotoSelect(ev) {
  const file = ev.target && ev.target.files && ev.target.files[0];
  if (ev.target) ev.target.value = '';
  if (!file) return;
  try {
    pendingOpPhoto = await compressImageFile(file, 320, 0.82);
    renderOpModalPhotoPreview();
    toast('📷 사진 준비 완료! [저장하기]를 누르면 적용됩니다.');
  } catch (e) {
    toast('⚠️ 이미지를 불러오지 못했습니다.');
  }
}

function removeCurrentOpPhoto() {
  pendingOpPhoto = '';
  renderOpModalPhotoPreview();
  toast('사진 삭제 예약됨 ([저장하기]를 누르면 반영)');
}

function renderOpModalPhotoPreview() {
  const opId = document.getElementById('op-id').value;
  const existing = opId ? (portraitCache[`op__${opId}`] || '') : '';
  const src = pendingOpPhoto !== undefined ? pendingOpPhoto : existing;
  const prevEl = document.getElementById('op-photo-preview');
  const stEl = document.getElementById('op-photo-status');
  const delBtn = document.getElementById('op-photo-del');
  if (!prevEl || !stEl || !delBtn) return;
  if (src) {
    prevEl.innerHTML = `<img class="op-portrait-xs" src="${src}" alt="미리보기">`;
    prevEl.classList.remove('hidden');
    stEl.textContent = '개별 사진 적용 중';
    delBtn.classList.remove('hidden');
  } else {
    prevEl.innerHTML = '';
    prevEl.classList.add('hidden');
    stEl.textContent = '미등록 시 기본 UI 유지';
    delBtn.classList.add('hidden');
  }
}

function forceRefreshApp() {
  saveState();
  const base = window.location.href.split('?')[0].split('#')[0];
  window.location.replace(`${base}?u=${Date.now()}`);
}

// ============================================================================
// 3. 상태 관리 (localStorage 'kt_tactical_v4' 호환 유지)
// ============================================================================
function defaultState() {
  return {
    appMode: 'killteam',
    view: 'factions',
    pickerTarget: 'my',
    armyFilter: 'all',
    tp: 1,
    activeTeam: 'my',
    npoMode: false,
    foldDualView: true,
    turnLockEnabled: true,
    autoSwitchTeam: true,
    sortReadyFirst: true,
    turnOwner: 'free',
    roundReadyToAdvance: false,
    tp1InitPrompted: false,
    prevSecondPlayer: null,
    inProgressOp: null,
    battleLog: [],
    enemyActsLeft: 0,
    ga2Chain: false,
    snapshots: [null, null, null],
    devlan: {
      missionId: 1,
      deck: [],
      discard: [],
      removed: [],
      sideDeck: [],
      lastCard: null,
      lastResult: null,
      lastSpawnNote: '',
      activeTargetType: null,
      activeCardBuff: '',
      card1Drawn: false,
      tp2Added: false,
      beaconDamage: 0,
      rtTotalRegen: 0,
      branchOutcome: null,
      nextMissionId: null
    },
    board: defaultBoardState(),
    teams: {
      my: { factionId:null, label:'미편성', cp:3, vp:0, scores: defaultTeamScores(), equip: defaultTeamEquip(), ruleOption:'', tpUses:{}, prescience:0, operatives:[] },
      enemy: { factionId:null, label:'미편성', cp:3, vp:0, scores: defaultTeamScores(), equip: defaultTeamEquip(), ruleOption:'', tpUses:{}, prescience:0, operatives:[] }
    }
  };
}

function isUnfolded() { return window.innerWidth >= 680; }
function toggleFoldView() {
  state.foldDualView = state.foldDualView === false ? true : false;
  saveState();
  renderTracker();
  toast(state.foldDualView ? '◫ 폴드 대화면: 양팀 동시 분할 뷰' : '⊞ 폴드 대화면: 2열 집중 뷰');
}

function getMaxAp(op) { const stunPen = (op && op.statusTags && op.statusTags.stunned) ? 1 : 0; return Math.max(1, (op.apl || 2) + (op.aplMod || 0) - stunPen); }
function getRemAp(op) {
  if (typeof op.remAp !== 'number') op.remAp = op.ready ? getMaxAp(op) : 0;
  return Math.max(0, op.remAp);
}

// 교대 활성화 턴 잠금 헬퍼
function isTeamTurnLocked(teamKey) {
  if (!state.turnLockEnabled) return false;
  if (!state.turnOwner || state.turnOwner === 'free') return false;
  if (state.turnOwner === teamKey) return false;
  // 안전장치: 한쪽 팀에 생존 모델이 아예 없으면 잠그지 않음
  const myAlive = state.teams.my.operatives.some(o => o.currentWounds > 0);
  const enAlive = state.teams.enemy.operatives.some(o => o.currentWounds > 0);
  if (!myAlive || !enAlive) return false;
  return true;
}

function flashTurnBar() {
  const bar = document.querySelector('#hud-turn-bar .turn-bar');
  if (!bar) return;
  bar.classList.remove('turn-flash');
  void bar.offsetWidth;
  bar.classList.add('turn-flash');
}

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

function syncSingleViewActiveTeam(targetTeam) {
  const dualActive = isUnfolded() && state.foldDualView !== false;
  if (!dualActive && state.autoSwitchTeam !== false && (targetTeam === 'my' || targetTeam === 'enemy')) {
    state.activeTeam = targetTeam;
  }
}

function passTurnManually() {
  pushUndo('수동 턴 넘기기');
  const next = state.turnOwner === 'my' ? 'enemy' : 'my';
  state.turnOwner = next;
  state.ga2Chain = false;
  state.enemyActsLeft = next === 'enemy' ? 1 : 0;
  if (next === 'my') clearDevlanActiveTarget();
  syncSingleViewActiveTeam(next);
  saveState();
  renderTracker();
  toast(next === 'my' ? '🛡️ 내 킬팀 차례로 전환되었습니다.' : `⚔️ ${state.npoMode ? 'NPO' : '상대 킬팀'} 차례로 넘겼습니다.`);
}

function toggleTurnLock() {
  state.turnLockEnabled = !state.turnLockEnabled;
  if (!state.turnLockEnabled) {
    state.turnOwner = 'free';
    state.enemyActsLeft = 0;
    state.ga2Chain = false;
    clearDevlanActiveTarget();
  }
  saveState();
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
  renderTracker();
  toast(state.turnLockEnabled ? '🔒 교대 턴 잠금 켜짐 (1명씩 번갈아 조종)' : '🔓 교대 턴 잠금 꺼짐 (자유 조종 모드)');
}

function buildTurnBarHtml() {
  const myAlive = state.teams.my.operatives.some(o => o.currentWounds > 0);
  const enAlive = state.teams.enemy.operatives.some(o => o.currentWounds > 0);
  if (!myAlive && !enAlive) return '';

  const myReadyAll = state.teams.my.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  const enReadyAll = state.teams.enemy.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  if (state.roundReadyToAdvance && myReadyAll === 0 && enReadyAll === 0) {
    const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
    if (state.tp >= maxTp) {
      return `
        <div class="turn-bar turn-complete">
          <span class="truncate">🏆 마지막 턴(TP ${state.tp}) 모든 요원 완료 — 최종 점수를 정산하세요</span>
          <button class="btn btn-xs btn-orange shrink-0" style="min-height:28px;padding:2px 9px;" onclick="openTokenHub('score')">🏆 점수판</button>
        </div>`;
    }
    return `
      <div class="turn-bar turn-complete">
        <span class="truncate">🏁 TP ${state.tp} 모든 요원 완료 — 정산 후 다음 턴으로 넘어가세요</span>
        <button class="btn btn-xs btn-emerald shrink-0" style="min-height:28px;padding:2px 10px;" onclick="executeNextRound(true)">▶ TP ${state.tp + 1}로</button>
      </div>`;
  }

  if (!state.turnLockEnabled) {
    return `
      <div class="turn-bar turn-free">
        <span class="truncate">🔓 교대 턴 잠금 OFF (자유 조종 모드)</span>
        <button class="btn btn-xs btn-ghost-emerald shrink-0" style="min-height:26px;padding:2px 8px;" onclick="toggleTurnLock()">🔒 잠금 켜기</button>
      </div>`;
  }

  const dualActive = isUnfolded() && state.foldDualView !== false;
  const enemyName = state.npoMode ? 'NPO' : '상대 킬팀';

  if (state.turnOwner === 'my') {
    const myReady = state.teams.my.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
    const msg = state.ga2Chain
      ? '⚡ 내 킬팀 GA2 연속 차례 (트루퍼 1명 더)'
      : (myReady > 0 ? '🛡️ 내 킬팀 차례 — 요원 1명 터치해 조종' : '⚡ 내 차례 (대기 0명 · 교전 요원 반격 또는 넘기기)');
    return `
      <div class="turn-bar turn-my">
        <span class="truncate">${msg}</span>
        <div class="flex items-center gap-1 shrink-0">
          ${!dualActive && state.activeTeam !== 'my' ? `<button class="btn btn-xs btn-cyan" style="min-height:26px;padding:2px 8px;" onclick="switchTeam('my')">내 팀 보기</button>` : ''}
          <button class="btn btn-xs" style="min-height:26px;padding:2px 8px;" onclick="passTurnManually()">⇄ 턴 넘기기</button>
        </div>
      </div>`;
  } else if (state.turnOwner === 'enemy') {
    const hasDevlanTarget = state.appMode === 'devlan' && state.devlan && state.devlan.activeTargetType;
    const leftTxt = (state.appMode === 'devlan' && state.enemyActsLeft > 1) ? ` (남은 ${state.enemyActsLeft}명)` : '';
    const barMsg = hasDevlanTarget
      ? `🎯 ${getDevlanTargetLabel(state.devlan.activeTargetType)} 차례${leftTxt} — 강조된 NPO 조종`
      : `🔒 ${enemyName} 차례${leftTxt} — 완료 시 내 요원 잠금 해제`;
    return `
      <div class="turn-bar turn-enemy">
        <span class="truncate">${barMsg}</span>
        <div class="flex items-center gap-1 shrink-0">
          ${hasDevlanTarget
            ? `<button class="btn btn-xs btn-orange" style="min-height:26px;padding:2px 8px;" onclick="focusHighlightedNpo()">🎯 대상 조종</button>`
            : (!dualActive && state.activeTeam !== 'enemy' ? `<button class="btn btn-xs btn-orange" style="min-height:26px;padding:2px 8px;" onclick="switchTeam('enemy')">${enemyName} 보기</button>` : '')
          }
          <button class="btn btn-xs" style="min-height:26px;padding:2px 8px;" onclick="passTurnManually()">⇄ 내 턴으로</button>
        </div>
      </div>`;
  } else {
    return `
      <div class="turn-bar turn-free">
        <span class="truncate">⚖️ 교대 턴 대기 — 전략 페이즈에서 선공을 정하거나 요원을 터치하세요</span>
        <button class="btn btn-xs btn-ghost-cyan shrink-0" style="min-height:26px;padding:2px 8px;" onclick="openStrategyPhaseModal(false)">🎲 선공</button>
      </div>`;
  }
}

let state = loadState();
let draft = { factionId:'nemesis_claw', leaderKey:'nc_visionary', counts:{}, slotSelections:{} };
let openDrawers = new Set();
let loadoutCtx = null;
let opControlCtx = null;
let confirmCb = null;
let combat = null;
let diceTray = { tab:'free', count:4, dice:[], history:[], initMy:null, initEnemy:null, checkTarget:3, checkCount:4, checkDice:[] };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const p = JSON.parse(raw);
    if (!p || !p.teams || !p.teams.my || !p.teams.enemy) return defaultState();
    if (!p.appMode) p.appMode = 'killteam';
    if (!p.armyFilter) p.armyFilter = 'all';
    if (typeof p.turnLockEnabled !== 'boolean') p.turnLockEnabled = true;
    if (typeof p.autoSwitchTeam !== 'boolean') p.autoSwitchTeam = true;
    if (typeof p.sortReadyFirst !== 'boolean') p.sortReadyFirst = true;
    if (!p.turnOwner) p.turnOwner = 'free';
    if (typeof p.roundReadyToAdvance !== 'boolean') p.roundReadyToAdvance = false;
    if (typeof p.tp1InitPrompted !== 'boolean') p.tp1InitPrompted = false;
    if (typeof p.prevSecondPlayer === 'undefined') p.prevSecondPlayer = null;
    if (typeof p.inProgressOp === 'undefined') p.inProgressOp = null;
    if (!Array.isArray(p.battleLog)) p.battleLog = [];
    if (typeof p.enemyActsLeft !== 'number') p.enemyActsLeft = 0;
    if (typeof p.ga2Chain !== 'boolean') p.ga2Chain = false;
    if (!p.devlan) p.devlan = defaultState().devlan;
    if (typeof p.devlan.activeTargetType === 'undefined') p.devlan.activeTargetType = null;
    if (typeof p.devlan.activeCardBuff !== 'string') p.devlan.activeCardBuff = '';
    if (!Array.isArray(p.snapshots) || p.snapshots.length !== 3) p.snapshots = [null, null, null];
    if (!p.board) p.board = defaultBoardState();
    if (!Array.isArray(p.board.objectives)) p.board.objectives = defaultBoardState().objectives;
    if (!Array.isArray(p.board.smokes)) p.board.smokes = [];
    if (!Array.isArray(p.board.markers)) p.board.markers = [];
    ['my','enemy'].forEach(k => {
      if (!p.teams[k].tpUses) p.teams[k].tpUses = {};
      if (!p.teams[k].scores) p.teams[k].scores = { crit: 0, tac: 0, primary: '', manualOffset: p.teams[k].vp || 0 };
      if (!Array.isArray(p.teams[k].equip)) p.teams[k].equip = defaultTeamEquip();
      if (typeof p.teams[k].prescience !== 'number') p.teams[k].prescience = p.teams[k].factionId === 'nemesis_claw' ? 2 : 0;
      (p.teams[k].operatives || []).forEach(o => {
        ensureOpStatusFields(o);
        if (typeof o.remAp !== 'number') o.remAp = o.ready ? Math.max(1, (o.apl||2)+(o.aplMod||0)) : 0;
        if (!Array.isArray(o.actionsUsed)) o.actionsUsed = [];
      });
    });
    return p;
  } catch (e) { return defaultState(); }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

function getOp(id, teamKey = state.activeTeam) {
  const t = state.teams[teamKey];
  return t ? t.operatives.find(o => o.id === id) : null;
}

function getOpWeapons(op) {
  const list = [];
  (op.slots || []).forEach(s => {
    const opt = s.options.find(o => o.id === s.selected) || s.options[0];
    if (opt) opt.weapons.forEach(w => list.push(w));
  });
  (op.fixedWeapons || []).forEach(w => list.push(w));
  (op.customWeapons || []).forEach(w => list.push(w));
  return list;
}

// ============================================================================
// 4. 화면 전환 & 좌측 슬라이드 메뉴
// ============================================================================
function openLeftDrawer() {
  const dp = document.getElementById('drawer-portrait-cnt');
  if (dp) dp.textContent = getPortraitCount() > 0 ? `${getPortraitCount()}장` : 'PHOTO';
  const inTut = currentActiveView === 'tutorial';
  document.getElementById('drawer-btn-kt').className = 'drawer-item' + (!inTut && state.appMode === 'killteam' ? ' active-kt' : '');
  document.getElementById('drawer-btn-devlan').className = 'drawer-item' + (!inTut && state.appMode === 'devlan' ? ' active-devlan' : '');
  const tutBtn = document.getElementById('drawer-btn-tut');
  if (tutBtn) tutBtn.className = 'drawer-item' + (inTut ? ' active-tut' : '');
  document.getElementById('left-drawer-backdrop').classList.add('open');
  document.getElementById('left-drawer').classList.add('open');
}
function closeLeftDrawer() {
  document.getElementById('left-drawer-backdrop').classList.remove('open');
  document.getElementById('left-drawer').classList.remove('open');
}
function switchAppMode(mode) {
  state.appMode = mode;
  saveState();
  closeLeftDrawer();
  if (mode === 'devlan') { goToView('devlan'); toast('🦂 테러 온 데블란 PvE 모드로 전환'); }
  else { goToView('factions'); toast('⚔️ 일반 킬팀 모드로 전환'); }
}
let currentActiveView = 'factions';

function goToView(v) {
  currentActiveView = v;
  if (v !== 'tutorial') {
    state.view = v;
    saveState();
  }
  ['factions','roster','tracker','devlan','tutorial'].forEach(id => {
    const el = document.getElementById(`view-${id}`);
    if (el) el.classList.toggle('hidden', id !== v);
  });
  window.scrollTo({ top:0, behavior:'instant' });
  if (v === 'factions') renderFactions();
  else if (v === 'roster') renderRoster();
  else if (v === 'tracker') renderTracker();
  else if (v === 'devlan') renderDevlanHub();
  else if (v === 'tutorial') renderTutorialView();
}


// 5. 1단계: 킬팀 선택창
// ============================================================================
function setPickerTarget(t) {
  state.pickerTarget = t;
  saveState();
  renderFactions();
}

function setArmyFilter(armyId) {
  state.armyFilter = armyId || 'all';
  saveState();
  renderFactions();
}

function renderFactions() {
  const bMy = document.getElementById('f-target-my');
  const bEn = document.getElementById('f-target-enemy');
  bMy.className = 'seg-btn' + (state.pickerTarget === 'my' ? ' active-cyan' : '');
  bEn.className = 'seg-btn' + (state.pickerTarget === 'enemy' ? ' active-orange' : '');

  const pBtn = document.getElementById('btn-f-portraits');
  if (pBtn) {
    const pCnt = getPortraitCount();
    pBtn.textContent = pCnt > 0 ? `🖼️ 사진 (${pCnt})` : '🖼️ 사진';
    pBtn.className = 'btn btn-xs ' + (pCnt > 0 ? 'btn-ghost-cyan' : '');
  }

  const allFactions = Object.values(FACTIONS);
  const curArmy = state.armyFilter || 'all';
  const filterBar = document.getElementById('army-filter-bar');
  if (filterBar && typeof ARMY_CATEGORIES !== 'undefined') {
    filterBar.innerHTML = ARMY_CATEGORIES.map(cat => {
      const cnt = cat.id === 'all' ? allFactions.length : allFactions.filter(f => f.army === cat.id).length;
      return `<button type="button" class="army-pill ${curArmy === cat.id ? 'active' : ''}" onclick="setArmyFilter('${cat.id}')">${cat.icon} ${cat.name}${cnt > 0 ? `<span class="army-cnt mono">${cnt}</span>` : ''}</button>`;
    }).join('');
  }

  const myLen = state.teams.my.operatives.length;
  const enLen = state.teams.enemy.operatives.length;
  const resBtn = document.getElementById('btn-resume-game');
  if (myLen > 0 || enLen > 0) {
    resBtn.classList.remove('hidden');
    document.getElementById('resume-desc').textContent =
      `TP ${state.tp} · ${state.teams.my.label}(${myLen}) vs ${state.teams.enemy.label}(${enLen})${state.npoMode ? ' [NPO AI]' : ''}`;
  } else {
    resBtn.classList.add('hidden');
  }

  const filtered = curArmy === 'all' ? allFactions : allFactions.filter(f => f.army === curArmy);
  const list = document.getElementById('faction-list');
  const cards = filtered.map(f => {
    const fImg = portraitCache[`faction__${f.id}`];
    const iconHtml = fImg
      ? `<img class="faction-portrait-img" src="${fImg}" alt="${esc(f.name)}">`
      : getFactionIconHtml(f.id, false);
    return `
    <button class="faction-card" onclick="openRosterPicker('${f.id}')">
      <div class="faction-stripe" style="background:${f.color};"></div>
      <div class="faction-body">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-1" style="min-width:0;">
            ${iconHtml}
            <div class="flex-1" style="min-width:0;">
              <div class="flex items-center gap-2" style="flex-wrap:wrap;">
                <span style="font-weight:900;font-size:15px;">${f.name}</span>
                <span class="badge">${f.tag}</span>
              </div>
              <div class="mono" style="font-size:10px;color:var(--dim);margin-top:2px;">${f.eng}</div>
            </div>
          </div>
          <span style="color:var(--muted);font-weight:800;">→</span>
        </div>
        <div style="font-size:11px;color:#cbd5e1;margin-top:8px;">⚡ ${f.ruleSummary}</div>
        <div style="font-size:10px;color:var(--orange);margin-top:4px;font-weight:700;">${f.ruleText}</div>
      </div>
    </button>`;
  }).join('');

  const curCatObj = (typeof ARMY_CATEGORIES !== 'undefined') ? ARMY_CATEGORIES.find(c => c.id === curArmy) : null;
  const emptyArmyCard = filtered.length === 0 ? `
    <div class="card text-center" style="padding:20px 14px;border-style:dashed;">
      <div style="font-weight:800;font-size:13px;color:var(--muted);">${curCatObj ? `${curCatObj.icon} ${curCatObj.name}` : '해당 진영'} 킬팀이 아직 등록되지 않았습니다</div>
      <div style="font-size:11px;color:var(--dim);margin-top:4px;">추후 팩션 추가 시 이 카테고리에 자동 표시되며, 아래 [자유 편성]으로도 바로 만들 수 있습니다.</div>
    </div>` : '';

  const customCard = `
    <button class="faction-card" style="border-style:dashed;" onclick="openCustomTeamModal()">
      <div class="faction-stripe" style="background:#64748b;"></div>
      <div class="faction-body">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            ${getFactionIconHtml('custom', false)}
            <div>
              <div class="flex items-center gap-2">
                <span style="font-weight:900;font-size:15px;">자유 편성</span>
                <span class="badge">Custom</span>
              </div>
              <div style="font-size:11px;color:var(--muted);margin-top:3px;">빈 팀을 만들고 운드표에서 모델을 자유롭게 추가합니다.</div>
            </div>
          </div>
          <span style="color:var(--muted);">→</span>
        </div>
      </div>
    </button>
  `;
  list.innerHTML = cards + emptyArmyCard + customCard;
}

function openCustomTeamModal() {
  document.getElementById('ct-name').value = '';
  document.getElementById('modal-custom-team').classList.remove('hidden');
}
function closeCustomTeamModal() {
  document.getElementById('modal-custom-team').classList.add('hidden');
}
function submitCustomTeam(e) {
  e.preventDefault();
  const name = document.getElementById('ct-name').value.trim();
  if (!name) return;
  const k = state.pickerTarget;
  state.teams[k] = { factionId:'custom', label:name, cp:3, vp:0, scores: defaultTeamScores(), equip: defaultTeamEquip(), ruleOption:'', tpUses:{}, prescience:0, operatives:[] };
  if (k === 'enemy') state.npoMode = false;
  state.activeTeam = k;
  saveState();
  closeCustomTeamModal();
  goToView('tracker');
  toast(`'${name}' 자유 편성 완료`);
}

// ============================================================================

// 6. 2단계: 로스터 픽창
// ============================================================================
function openRosterPicker(fid) {
  const f = FACTIONS[fid];
  if (!f) return;
  draft = {
    factionId: fid,
    leaderKey: f.leaders.length > 0 ? f.leaders[0].key : null,
    counts: {},
    slotSelections: {}
  };
  [...f.leaders, ...f.pool].forEach(tpl => {
    if (tpl.slots && tpl.slots.length) {
      draft.slotSelections[tpl.key] = {};
      tpl.slots.forEach(s => { draft.slotSelections[tpl.key][s.id] = s.selected; });
    }
  });
  goToView('roster');
}

function getDraftTpl(key) {
  const f = FACTIONS[draft.factionId];
  return f ? (f.leaders.find(l => l.key === key) || f.pool.find(p => p.key === key)) : null;
}
function getDraftTotal() {
  let n = draft.leaderKey ? 1 : 0;
  Object.values(draft.counts).forEach(c => n += c);
  return n;
}
function getDraftWeapons(tpl) {
  const list = [];
  (tpl.slots || []).forEach(s => {
    const sel = (draft.slotSelections[tpl.key] && draft.slotSelections[tpl.key][s.id]) || s.selected;
    const opt = s.options.find(o => o.id === sel) || s.options[0];
    if (opt) opt.weapons.forEach(w => list.push(w));
  });
  (tpl.fixedWeapons || []).forEach(w => list.push(w));
  return list;
}

function toggleDraftUnique(key) {
  const f = FACTIONS[draft.factionId];
  const tpl = getDraftTpl(key);
  if (draft.counts[key]) draft.counts[key] = 0;
  else {
    if (getDraftTotal() >= f.maxSize) { toast(`최대 ${f.maxSize}명까지 선택 가능합니다.`); return; }
    if (tpl && tpl.gravis) {
      const hasGravis = f.pool.some(p => p.gravis && draft.counts[p.key] > 0);
      if (hasGravis) { toast('⚠️ GRAVIS 모델은 팀에 최대 1명만 편성할 수 있습니다.'); return; }
    }
    if (tpl && tpl.specLimit) {
      const specCnt = f.pool.filter(p => p.specLimit && draft.counts[p.key] > 0).length;
      if (specCnt >= 4) { toast('⚠️ 거너 및 샤프슈터는 합계 최대 4명까지 선택 가능합니다.'); return; }
    }
    draft.counts[key] = 1;
  }
  renderRoster();
}
function adjustDraftDup(key, delta, e) {
  if (e) e.stopPropagation();
  const f = FACTIONS[draft.factionId];
  const tpl = getDraftTpl(key);
  if (delta > 0 && getDraftTotal() >= f.maxSize) { toast(`최대 ${f.maxSize}명까지 선택 가능합니다.`); return; }
  if (delta > 0 && tpl && tpl.maxCount && (draft.counts[key] || 0) >= tpl.maxCount) {
    toast(`⚠️ ${tpl.name}은(는) 최대 ${tpl.maxCount}명까지 선택 가능합니다.`);
    return;
  }
  draft.counts[key] = Math.max(0, (draft.counts[key] || 0) + delta);
  renderRoster();
}
function applyRecommended() {
  const f = FACTIONS[draft.factionId];
  draft.counts = {};
  f.recommended.forEach(k => {
    if (f.leaders.some(l => l.key === k)) draft.leaderKey = k;
    else draft.counts[k] = (draft.counts[k] || 0) + 1;
  });
  renderRoster();
  toast(`${f.name} 추천 조합 적용`);
}
function resetDraft() {
  const f = FACTIONS[draft.factionId];
  draft.leaderKey = f.leaders.length ? f.leaders[0].key : null;
  draft.counts = {};
  renderRoster();
}

function renderRoster() {
  const f = FACTIONS[draft.factionId];
  if (!f) return;
  const total = getDraftTotal();
  const valid = total >= f.minSize && total <= f.maxSize;
  const isMy = state.pickerTarget === 'my';

  const tb = document.getElementById('r-target-badge');
  tb.textContent = isMy ? '내 킬팀' : '상대 킬팀';
  tb.className = 'badge ' + (isMy ? 'badge-cyan' : 'badge-orange');

  document.getElementById('r-faction-name').innerHTML = `${getFactionIconHtml(f.id, true)}${esc(f.name)}`;
  document.getElementById('r-rule-text').textContent = f.ruleText;

  const cb = document.getElementById('r-count-badge');
  const sizeStr = f.minSize === f.maxSize ? `${f.maxSize}명` : `${f.minSize}~${f.maxSize}명`;
  cb.textContent = `${total} / ${sizeStr}`;
  cb.className = 'badge mono ' + (valid ? 'badge-emerald' : 'badge-orange');

  const lSec = document.getElementById('r-leader-sec');
  if (f.leaders.length === 0) {
    lSec.classList.add('hidden');
  } else {
    lSec.classList.remove('hidden');
    document.getElementById('r-leader-hint').textContent = f.leaderMode === 'fixed' ? '자동 필수' : '3종 중 택1';
    document.getElementById('r-leader-list').innerHTML = f.leaders.map(tpl => {
      const sel = draft.leaderKey === tpl.key;
      const ws = getDraftWeapons(tpl);
      const pKey = resolveTemplatePortraitKey(tpl);
      const innerHtml = `
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1">
            <span style="font-weight:800;color:#fff;">${tpl.name}</span>
            <span class="badge badge-orange">리더</span>
          </div>
          <div class="flex gap-1 mono">
            <span class="badge">W ${tpl.w}</span>
            <span class="badge badge-cyan">APL ${tpl.apl}</span>
            <span class="badge">SV ${tpl.sv}</span>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2 mt-2" style="flex-wrap:wrap;">
          <div class="flex gap-1" style="flex-wrap:wrap;">
            ${ws.map(w => `<span class="badge ${w.type==='ranged'?'badge-cyan':'badge-orange'}">${w.type==='ranged'?'🎯':'⚔️'} ${w.name}</span>`).join('')}
          </div>
          ${sel && tpl.slots && tpl.slots.length ? `<button class="btn btn-xs btn-ghost-orange" onclick="openLoadoutModal('draft','${tpl.key}',event)">무기 변경 ⇄</button>` : ''}
        </div>`;
      return `
      <div class="card ${sel ? 'card-selected' : ''}" onclick="${f.leaderMode === 'choice' ? `draft.leaderKey='${tpl.key}';renderRoster();` : ''}" style="${f.leaderMode === 'choice' ? 'cursor:pointer;' : ''}">
        ${pKey ? `<div class="flex items-center gap-3"><img class="op-portrait" src="${portraitCache[pKey]}" alt="${esc(tpl.name)}" onclick="openPortraitPreview('${pKey}','${esc(tpl.name).replace(/'/g,"\\'")}',event)"><div class="flex-1" style="min-width:0;">${innerHtml}</div></div>` : innerHtml}
      </div>`;
    }).join('');
  }

  document.getElementById('r-pool-list').innerHTML = f.pool.map(tpl => {
    const cnt = draft.counts[tpl.key] || 0;
    const sel = cnt > 0;
    const ws = getDraftWeapons(tpl);
    const pKey = resolveTemplatePortraitKey(tpl);
    const innerHtml = `
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1" style="flex-wrap:wrap;">
          ${!tpl.duplicate ? `<span class="badge ${sel ? 'badge-orange' : ''}">${sel ? '✓' : '+'}</span>` : ''}
          <span style="font-weight:800;color:#fff;">${tpl.name}</span>
          <span class="badge">${tpl.role}</span>
          ${tpl.aiType ? `<span class="badge badge-cyan">🤖 ${tpl.aiType}</span>` : ''}
        </div>
        ${tpl.duplicate ? `
          <div class="flex items-center gap-1" onclick="event.stopPropagation()">
            <button class="btn btn-xs" style="width:32px;padding:0;" onclick="adjustDraftDup('${tpl.key}',-1,event)">-</button>
            <span class="mono" style="width:24px;text-align:center;font-weight:900;color:${cnt>0?'var(--orange)':'var(--dim)'};">${cnt}</span>
            <button class="btn btn-xs btn-ghost-orange" style="width:32px;padding:0;" onclick="adjustDraftDup('${tpl.key}',1,event)">+</button>
          </div>
        ` : `
          <div class="flex gap-1 mono">
            <span class="badge">W ${tpl.w}</span>
            <span class="badge badge-cyan">APL ${tpl.apl}</span>
            <span class="badge">SV ${tpl.sv}</span>
          </div>
        `}
      </div>
      <div class="flex items-center justify-between gap-2 mt-2" style="flex-wrap:wrap;">
        <div class="flex gap-1" style="flex-wrap:wrap;">
          ${ws.map(w => `<span class="badge ${w.type==='ranged'?'badge-cyan':'badge-orange'}">${w.type==='ranged'?'🎯':'⚔️'} ${w.name}</span>`).join('')}
        </div>
        ${sel && tpl.slots && tpl.slots.length ? `<button class="btn btn-xs btn-ghost-orange" onclick="openLoadoutModal('draft','${tpl.key}',event)">무기 변경 ⇄</button>` : ''}
      </div>`;
    return `
    <div class="card ${sel ? 'card-selected' : ''}" onclick="${!tpl.duplicate ? `toggleDraftUnique('${tpl.key}')` : ''}" style="${!tpl.duplicate ? 'cursor:pointer;' : ''}">
      ${pKey ? `<div class="flex items-center gap-3"><img class="op-portrait" src="${portraitCache[pKey]}" alt="${esc(tpl.name)}" onclick="openPortraitPreview('${pKey}','${esc(tpl.name).replace(/'/g,"\\'")}',event)"><div class="flex-1" style="min-width:0;">${innerHtml}</div></div>` : innerHtml}
    </div>`;
  }).join('');

  const chips = [];
  if (draft.leaderKey) {
    const l = f.leaders.find(x => x.key === draft.leaderKey);
    if (l) chips.push(`<span class="badge badge-orange">★ ${l.name}</span>`);
  }
  f.pool.forEach(p => {
    const c = draft.counts[p.key] || 0;
    if (c === 1) chips.push(`<span class="badge">${p.name}</span>`);
    else if (c > 1) chips.push(`<span class="badge badge-cyan">${p.name} ×${c}</span>`);
  });
  document.getElementById('r-summary-chips').innerHTML = chips.join('');

  const dep = document.getElementById('btn-deploy');
  dep.className = 'btn w-full ' + (valid ? 'btn-emerald' : 'btn-orange');
  dep.textContent = `전장 투입 (${total}명 · 운드표 시작) →`;
}

function makeOperative(tpl, idx = '') {
  const slots = clone(tpl.slots || []);
  if (draft.slotSelections[tpl.key]) {
    slots.forEach(s => { if (draft.slotSelections[tpl.key][s.id]) s.selected = draft.slotSelections[tpl.key][s.id]; });
  }
  return {
    id: uid('op'),
    tplKey: tpl.key || '',
    name: idx ? `${tpl.name} #${idx}` : tpl.name,
    role: tpl.role || '',
    maxWounds: tpl.w,
    currentWounds: tpl.w,
    apl: tpl.apl,
    sv: tpl.sv || '3+',
    m: tpl.m || '6"',
    aplMod: 0,
    remAp: tpl.apl,
    actionsUsed: [],
    order: 'conceal',
    ready: true,
    dropped: false,
    inspiring: false,
    aiType: tpl.aiType || '',
    memo: '',
    counteracted: false,
    limitedUsed: {},
    markerColor: '',
    markerTag: '',
    statusTags: { cover: false, vantage: false, aura: false, guard: false, stunned: false, poisoned: false, carrying: false },
    triggers: clone(tpl.triggers || { fnp:0, dr:0, deathCheck:false, ignoreInj:false, tags:[], customAlert:'', customCond:'' }),
    slots,
    fixedWeapons: clone(tpl.fixedWeapons || []),
    customWeapons: []
  };
}

function deployRoster() {
  const f = FACTIONS[draft.factionId];
  if (!f) return;
  const total = getDraftTotal();
  if (total === 0) { toast('최소 1명 이상 선택해 주세요.'); return; }

  const ops = [];
  if (draft.leaderKey) {
    const l = f.leaders.find(x => x.key === draft.leaderKey);
    if (l) ops.push(makeOperative(l));
  }
  f.pool.forEach(tpl => {
    const c = draft.counts[tpl.key] || 0;
    for (let i = 1; i <= c; i++) {
      ops.push(makeOperative(tpl, c > 1 ? i : ''));
    }
  });

  const k = state.pickerTarget;
  state.teams[k] = {
    factionId: f.id,
    label: f.name,
    cp: state.appMode === 'devlan' && k === 'my' ? 2 : 3,
    vp: 0,
    scores: defaultTeamScores(),
    equip: defaultTeamEquip(),
    ruleOption: '',
    tpUses: {},
    prescience: f.id === 'nemesis_claw' ? rollD3() : 0,
    operatives: ops
  };
  if (k === 'enemy') state.npoMode = !!f.isNpo;
  state.activeTeam = k;
  if (!hasAnyOperativeActed()) {
    state.turnOwner = 'free';
    state.roundReadyToAdvance = false;
    state.tp1InitPrompted = false;
  }
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  saveState();
  if (state.appMode === 'devlan' && k === 'my') {
    goToView('devlan');
    toast(`${f.name} (${ops.length}명) 편성 완료! 이제 미션을 선택하세요.`);
  } else {
    goToView('tracker');
    const bothReady = state.teams.my.operatives.length > 0 && state.teams.enemy.operatives.length > 0;
    if (maybeTriggerTp1StrategyPhase()) {
      toast(`⚔️ 양 팀 편성 완료! TP 1 선공(Initiative) 주사위를 굴려 시작하세요.`);
    } else if (!bothReady) {
      const otherLabel = k === 'my' ? '상대 킬팀(또는 NPO)' : '내 킬팀';
      toast(`${f.name} (${ops.length}명) 투입 완료! ${otherLabel}도 편성하면 TP 1 선공 팝업이 자동으로 열립니다.`);
    } else {
      toast(f.id === 'nemesis_claw' ? `${f.name} 투입 완료! 🔮 비저너리 예지 ${state.teams[k].prescience} pt 획득 (TP 1)` : `${f.name} (${ops.length}명) 전장 투입 완료!`);
    }
  }
}

function hasAnyOperativeActed() {
  return ['my', 'enemy'].some(k =>
    (state.teams[k] && state.teams[k].operatives || []).some(o =>
      !o.ready || (Array.isArray(o.actionsUsed) && o.actionsUsed.length > 0) || o.currentWounds < o.maxWounds
    )
  );
}

function maybeTriggerTp1StrategyPhase() {
  if (state.appMode !== 'killteam') return false;
  if (state.tp !== 1) return false;
  if (state.tp1InitPrompted) return false;
  if (!state.teams.my.operatives.length || !state.teams.enemy.operatives.length) return false;
  if (hasAnyOperativeActed()) return false;
  state.tp1InitPrompted = true;
  saveState();
  openStrategyPhaseModal(false, { isTp1Start: true });
  return true;
}

// ============================================================================


// ============================================================================
// 6-B. 테러 온 데블란 (Joint Ops PvE) 허브, 전술 맵 & 초기 배치
// ============================================================================
let devlanSetup = null;
let showDeckMap = false;
function getDevlanMission(id = state.devlan.missionId) {
  return DEVLAN_MISSIONS.find(m => m.id === id) || DEVLAN_MISSIONS[0];
}


// 미션 01~09 전술 미니맵 SVG 생성기 (Killzone: Volkus 30" x 22" 기준)
function renderDevlanMapSvg(missionId) {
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

  return `
    <div class="devlan-map-wrap">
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
        <span><i class="map-dot" style="background:#2c3a35;border:1px solid #64748b;"></i>Volkus 지형</span>
        ${(missionId===2||missionId===4)?`<span><i class="map-dot" style="background:#f97316;border-radius:999px;"></i>목표물</span>`:''}
        ${(missionId===1||missionId===3)?`<span><i class="map-dot" style="background:#10b981;"></i>탈출선</span>`:''}
      </div>
    </div>`;
}

function pickMyTeamForDevlan() {
  state.appMode = 'devlan';
  state.pickerTarget = 'my';
  saveState();
  goToView('factions');
}

function selectDevlanMission(id) {
  state.devlan.missionId = id;
  saveState();
  renderDevlanHub();
}

function renderDevlanHub() {
  const myTeam = state.teams.my;
  const myEl = document.getElementById('dv-my-team-label');
  myEl.innerHTML = myTeam.operatives.length
    ? `${getFactionIconHtml(myTeam.factionId, true)}${esc(myTeam.label)} (${myTeam.operatives.length}명 편성됨)`
    : `<span style="color:var(--orange);">⚠️ 아직 내 킬팀이 편성되지 않았습니다</span>`;

  const selM = getDevlanMission();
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

  document.getElementById('dv-briefing').innerHTML = `
    <div class="card space-y-2" style="border-color:rgba(239,68,68,0.5);">
      <div class="flex items-center justify-between">
        <span style="font-weight:900;font-size:15px;color:#fca5a5;">MISSION ${selM.code}: ${esc(selM.name)}</span>
        <span class="badge badge-orange">드롭존 ${selM.dropZones}곳</span>
      </div>
      ${renderDevlanMapSvg(selM.id)}
      <div class="rule-alert">
        <div style="font-weight:800;color:var(--orange);margin-bottom:3px;">📦 초기 배치 & 덱 규칙</div>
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

function openDevlanSetupModal() {
  const m = getDevlanMission();
  const needsRoll = (m.id === 2 || m.id === 5 || m.id === 6);
  devlanSetup = {
    missionId: m.id,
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
  state.teams.my.operatives.forEach(o => {
    o.currentWounds = o.maxWounds;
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
    scores: defaultTeamScores(),
    equip: defaultTeamEquip(),
    ruleOption: '',
    tpUses: {},
    prescience: 0,
    operatives: npoOps
  };

  state.devlan = {
    missionId: m.id,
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
      ? (curM.id === 7 ? '🏆 영광스러운 캠페인 승리 (GLORIOUS CAMPAIGN VICTORY)!' : '🎖️ 명예로운 캠페인 승리 (HONOURABLE CAMPAIGN VICTORY)!')
      : (curM.id === 9 && outcome === 'win' ? '🛡️ 명예로운 패배 (HONOURABLE CAMPAIGN DEFEAT · TP 5 생존)' : '💀 분전 끝의 캠페인 패배 (SPIRITED CAMPAIGN DEFEAT)');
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
  openDevlanSetupModal();
  toast(`➡️ M${nextM.code}. ${nextM.name} 세팅으로 이동! (생존 아군 ${carriedOps.length}명 인계)`);
}

function buildDevlanBranchSectionHtml() {
  const m = getDevlanMission();
  const outcome = state.devlan.branchOutcome;
  const nextId = state.devlan.nextMissionId;
  const nextM = nextId ? getDevlanMission(nextId) : null;

  let nextGuideHtml = '';
  if (outcome) {
    if (nextM) {
      nextGuideHtml = `
        <div class="rule-alert-cyan mt-2 space-y-2">
          <div style="font-size:12px;font-weight:800;color:#fff;">
            ${outcome === 'win' ? '🟢 승리 분기 →' : '🔴 패배 분기 →'} <b>MISSION ${nextM.code}: ${esc(nextM.name)}</b>
          </div>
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
          <button class="btn btn-sm btn-emerald w-full" onclick="advanceToNextDevlanMission(false)">🏁 캠페인 결과 확인 & 허브로</button>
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
// 7. 3단계: 간소화된 택티컬 운드표 & 요원 터치 3탭 조종 창
// ============================================================================
function renderTracker() {
  syncTeamVpTotals();
  const tokBtn = document.getElementById('btn-token-hub');
  if (tokBtn && state.board) {
    const expSmokes = (state.board.smokes || []).filter(s => s.tpPlaced < state.tp).length;
    tokBtn.innerHTML = expSmokes > 0 ? `🎒 토큰 <span class="badge badge-red" style="padding:0 4px;">${expSmokes}</span>` : '🎒 토큰';
  }
  const modeSub = document.getElementById('hud-mode-sub');
  const dvBar = document.getElementById('hud-devlan-bar');
  if (state.appMode === 'devlan') {
    const m = getDevlanMission();
    const dv = state.devlan;
    modeSub.textContent = `TERROR ON DEVLAN // M${m.code}`;
    modeSub.style.color = '#fca5a5';
    dvBar.classList.remove('hidden');
    const lastSummary = dv.lastCard !== null
      ? `최근 [${dv.lastCard}] ${dv.lastResult ? dv.lastResult.title : ''}${dv.lastSpawnNote ? ` · ${dv.lastSpawnNote}` : ''}`
      : '내 요원 턴 종료 시 NPO 카드 1장 자동 드로우';
    dvBar.innerHTML = `
      <div class="flex items-center justify-between gap-2" style="background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.5);border-radius:11px;padding:7px 10px;">
        <div class="flex-1" style="min-width:0;">
          <div class="flex items-center gap-2">
            <span style="font-size:11px;font-weight:900;color:#fca5a5;" class="truncate">🦂 M${m.code}. ${esc(m.name)}</span>
            <span class="badge mono" style="font-size:9px;">덱 ${dv.deck.length}장</span>
            ${m.id===5 ? `<span class="badge badge-orange mono" style="font-size:9px;">재생 ${dv.rtTotalRegen||0}/3</span>` : ''}
            ${m.id===8 ? `<span class="badge badge-orange mono" style="font-size:9px;">비콘 ${dv.beaconDamage||0}/35</span>` : ''}
          </div>
          <div style="font-size:11px;color:#fde68a;font-weight:700;margin-top:2px;" class="truncate">${esc(lastSummary)}</div>
        </div>
        <button class="btn btn-xs btn-red shrink-0" onclick="openDevlanDeckModal(false)">🃏 덱 열기</button>
      </div>`;
  } else {
    modeSub.textContent = 'KILL TEAM // KT24';
    modeSub.style.color = 'var(--cyan)';
    dvBar.classList.add('hidden');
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
    sortBtn.textContent = state.sortReadyFirst !== false ? '⇅ 대기순 ON' : '⇅ 원래순';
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
  document.getElementById('tab-enemy-label').textContent = state.npoMode ? '🤖 NPO 적군' : '⚔️ 상대 킬팀';
  document.getElementById('tab-my').className = 'seg-btn' + (state.activeTeam === 'my' ? ' active-cyan' : '');
  document.getElementById('tab-enemy').className = 'seg-btn' + (state.activeTeam === 'enemy' ? ' active-orange' : '');

  const team = state.teams[state.activeTeam];
  const vpInfo = getTeamScoreBreakdown(state.activeTeam);
  document.getElementById('val-cp').textContent = team.cp;
  document.getElementById('val-vp').textContent = vpInfo.total;
  const vpSubEl = document.getElementById('val-vp-sub');
  if (vpSubEl) vpSubEl.textContent = `C${vpInfo.crit}·T${vpInfo.tac}·K${vpInfo.kill}`;
  document.getElementById('hud-team-name').innerHTML = `${getFactionIconHtml(team.factionId, true)}${esc(team.label)} (${team.operatives.length}명)`;
  document.getElementById('hud-faction-banner').innerHTML = buildFactionBannerHtml(team, state.activeTeam);

  renderOperatives();
}

function renderDualPane(teamKey) {
  const team = state.teams[teamKey];
  const alive = team.operatives.filter(o => o.currentWounds > 0).length;
  const isMy = teamKey === 'my';
  const titleTag = isMy ? '🛡️ 내 킬팀' : (state.npoMode ? '🤖 NPO 적군' : '⚔️ 상대 킬팀');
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
        ${isMy ? `<button class="btn btn-xs ${state.sortReadyFirst!==false?'btn-ghost-emerald':''}" onclick="toggleSortReadyFirst()" title="대기 요원 상단 정렬">⇅</button><button class="btn btn-xs" onclick="copyBattleSummary()" title="전황 1탭 복사">📋</button>` : ''}
        <button class="btn btn-xs" onclick="state.pickerTarget='${teamKey}';goToView('factions');">변경</button>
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
          <div style="font-size:8px;color:var(--muted);">C${getTeamScoreBreakdown(teamKey).crit}·T${getTeamScoreBreakdown(teamKey).tac}·K${getTeamScoreBreakdown(teamKey).kill}</div>
          <div><span style="font-size:9px;color:var(--cyan);font-weight:800;">VP </span><b style="font-size:15px;color:#fff;">${getTeamScoreBreakdown(teamKey).total}</b></div>
        </button>
        <button class="btn btn-xs" style="width:32px;height:32px;padding:0;font-size:15px;color:var(--cyan);" onclick="adjustRes('vp',1,'${teamKey}')">+</button>
      </div>
    </div>
    ${buildFactionBannerHtml(team, teamKey)}
  `;

  if (!team.operatives.length) {
    listEl.innerHTML = `
      <div class="card text-center" style="padding:28px 12px;border-style:dashed;">
        <div style="font-size:13px;font-weight:800;color:var(--muted);">배치된 모델 없음</div>
        <div class="flex justify-center gap-2 mt-3">
          <button class="btn btn-sm btn-orange" onclick="state.pickerTarget='${teamKey}';goToView('factions')">🎯 킬팀 선택</button>
          <button class="btn btn-sm" onclick="openOpModal('','${teamKey}')">+ 추가</button>
        </div>
      </div>`;
  } else {
    const sortedOps = getSortedOperatives(team.operatives, teamKey);
    listEl.innerHTML = sortedOps.map(op => buildOperativeCardHtml(op, team, teamKey)).join('');
  }
}

function buildFactionBannerHtml(team, teamKey) {
  if (team.factionId === 'nemesis_claw') {
    const presc = team.prescience || 0;
    const atkRem = getTpUsed(team, 'nc_prescience_atk') ? 0 : 1;
    const defRem = getTpUsed(team, 'nc_prescience_def') ? 0 : 1;
    return `
      <div class="flex items-center justify-between gap-2" style="background:rgba(99,102,241,0.16);border:1px solid rgba(99,102,241,0.5);border-radius:10px;padding:5px 8px;">
        <div class="flex items-center gap-1" style="flex-wrap:wrap;">
          <button type="button" class="rule-pill rule-pill-purple" onclick="openRulePopup('trait','예지',event)">🔮 예지 ${presc}pt</button>
          <span class="mono" style="font-size:10px;color:#cbd5e1;">이월불가 · 통찰 ${atkRem}/1 · 흉조 ${defRem}/1</span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustPrescience('${teamKey}',-1)">-</button>
          <button class="btn btn-xs btn-ghost-cyan" style="min-height:26px;padding:2px 6px;" onclick="rerollPrescienceD3('${teamKey}')">🎲D3</button>
          <button class="btn btn-xs" style="min-height:26px;padding:2px 6px;" onclick="adjustPrescience('${teamKey}',1)">+</button>
        </div>
      </div>`;
  } else if (team.factionId === 'death_korps') {
    const orders = ['조준 (Take Aim)', '돌격 (Fix Bayonets)', '엄폐 (Take Cover)', '고정 (Move! Move!)'];
    return `
      <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
        <span class="badge badge-emerald">📢 명령</span>
        ${orders.map(o => `<button class="status-chip ${team.ruleOption===o?'on-orange':''}" onclick="setFactionRuleOption('${o}','${teamKey}')">${o}</button>`).join('')}
      </div>`;
  } else if (team.factionId === 'angels_of_death') {
    const tactics = ['명사수 (Sharpshooter)', '강인함 (Hardy)', '결투가 (Dueller)'];
    return `
      <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
        <span class="badge badge-orange">⚔️ 챕터 전술</span>
        ${tactics.map(t => `<button class="status-chip ${team.ruleOption===t?'on-cyan':''}" onclick="setFactionRuleOption('${t}','${teamKey}')">${t}</button>`).join('')}
      </div>`;
  } else if (team.factionId === 'deathwatch') {
    const sia = ['Blast 1"', 'Devastating 1', 'Lethal 5+', 'Piercing Crits 1', 'Rending', 'Severe'];
    const rem = getTpUsed(team, 'dw_sia') ? 0 : 1;
    return `
      <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
        <span class="badge badge-cyan">🎯 SIA (${rem}/1)</span>
        ${sia.map(s => `<button class="status-chip ${team.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${s.replace(/"/g,'&quot;')}','${teamKey}')">${esc(s)}</button>`).join('')}
      </div>`;
  } else if (team.factionId === 'murderwing') {
    return `<div class="badge badge-purple w-full" style="justify-content:center;padding:5px;">🦅 점프 팩(BOOST 도약) · 아스타르테스 2회 사격/근접</div>`;
  } else if (team.factionId === 'celestian_insidiants') {
    return `<div class="badge badge-soft-red w-full" style="justify-content:center;padding:5px;">🔥 고무(INSPIRING): Severe · 순교(사망 시 6" 축복)</div>`;
  } else if (team.factionId === 'spectre_squad') {
    return `<div class="badge badge-emerald w-full" style="justify-content:center;padding:5px;">🌲 정예 야전술(적 활성화 인터럽트) · 위장 망토(엄폐 방어 +1)</div>`;
  } else if (team.factionId === 'kasrkin') {
    const skills = ["Light 'Em Up (Severe)", 'Strike Fast (이동+1")', 'Ice In Your Veins (피해-1)', 'For Cadia! (근접+1)'];
    return `
      <div class="flex items-center gap-1" style="overflow-x:auto;padding-bottom:2px;">
        <span class="badge badge-emerald">🎖️ 무술 숙련</span>
        ${skills.map(s => `<button class="status-chip ${team.ruleOption===s?'on-orange':''}" onclick="setFactionRuleOption('${s.replace(/'/g,"\\'").replace(/"/g,'&quot;')}','${teamKey}')">${esc(s)}</button>`).join('')}
      </div>`;
  } else if (teamKey === 'enemy' && state.npoMode) {
    return `<div class="badge badge-soft-red w-full" style="justify-content:center;padding:5px;">🤖 NPO AI 모드 활성 · 사격/근접 시 자동 방어 및 반격 대응</div>`;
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
  const cardCls = (dead ? 'card-dead' : (inProgress ? 'card-in-progress' : (npoHighlighted ? 'card-npo-active' : (injured ? 'card-injured' : (!op.ready ? 'card-expended' : '')))))
    + (turnLocked ? ' card-turn-locked' : '')
    + (npoStandby ? ' card-npo-standby' : '');
  const maxAp = getMaxAp(op);
  const remAp = dead ? 0 : getRemAp(op);
  const tr = op.triggers || {};

  const apPips = Array.from({ length: maxAp }, (_, i) => `<span class="ap-pip ${i < remAp ? '' : 'spent'}"></span>`).join('');

  // 상태 & 특성 배지 (모두 터치 시 설명 팝업!)
  const traitPills = [];
  if (injured) {
    const injLabel = tr.ignoreInj ? '부상 무시' : '⚠️ 부상 (-1 명중/-2"M)';
    traitPills.push(`<button type="button" class="rule-pill ${tr.ignoreInj ? 'rule-pill-cyan' : 'rule-pill-red'}" onclick="openRulePopup('trait','${tr.ignoreInj ? '부상 무시' : '부상'}',event)">${injLabel}</button>`);
  }
  if (dead) traitPills.push(`<span class="badge">💀 전투불능</span>`);
  if (op.statusTags && op.statusTags.cover) traitPills.push(`<button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','엄폐',event)">🛡️ 엄폐</button>`);
  if (op.statusTags && op.statusTags.vantage) traitPills.push(`<button type="button" class="rule-pill rule-pill-orange" onclick="openRulePopup('trait','고지대',event)">⬆️ 고지대</button>`);
  if (op.statusTags && op.statusTags.aura) traitPills.push(`<button type="button" class="rule-pill rule-pill-purple" onclick="openRulePopup('trait','오라 활성',event)">💀 오라</button>`);
  if (op.statusTags && op.statusTags.guard) traitPills.push(`<button type="button" class="rule-pill rule-pill-emerald" onclick="openRulePopup('trait','경계 중',event)">👁️ 경계 중</button>`);
  if (op.statusTags && op.statusTags.stunned) traitPills.push(`<button type="button" class="rule-pill rule-pill-red" onclick="openRulePopup('trait','기절',event)">💫 기절 (APL-1)</button>`);
  if (op.statusTags && op.statusTags.poisoned) traitPills.push(`<button type="button" class="rule-pill rule-pill-purple" onclick="openRulePopup('trait','독성',event)">🧪 독성</button>`);
  if (op.statusTags && op.statusTags.carrying) traitPills.push(`<button type="button" class="rule-pill rule-pill-orange" onclick="openRulePopup('trait','마커 운반',event)">📦 마커 운반</button>`);
  if (op.counteracted) traitPills.push(`<button type="button" class="rule-pill" onclick="openRulePopup('trait','반격 완료',event)">⚡ 반격 완료</button>`);

  if (team.factionId === 'tempestus_aquilons') {
    const lbl = op.dropped ? '🪂 강하 완료' : '✈️ 공중 대기';
    traitPills.push(`<button type="button" class="rule-pill ${op.dropped ? 'rule-pill-cyan' : ''}" onclick="openRulePopup('trait','${op.dropped ? '강하 완료' : '공중 대기'}',event)">${lbl}</button>`);
  }
  if (team.factionId === 'celestian_insidiants' && op.inspiring) {
    traitPills.push(`<button type="button" class="rule-pill rule-pill-orange" onclick="openRulePopup('trait','고무됨',event)">✨ 고무됨</button>`);
  }
  if (op.isRedTerror) {
    traitPills.push(`<span class="badge ${op.rtMode==='hunt'?'badge-orange':'badge-purple'}">${op.rtMode==='hunt'?'🦂 HUNT':'🕳️ LURK'}</span>`);
    traitPills.push(`<span class="badge ${op.rtUnderground?'badge-cyan':'badge-soft-red'}">${op.rtUnderground?'🕳️ 지하':'🌋 지상'}</span>`);
    if ((op.rtRegenTokens || 0) > 0) traitPills.push(`<span class="badge badge-orange">♻️ 재생 ${op.rtRegenTokens}</span>`);
  }

  if (tr.fnp > 0) traitPills.push(`<button type="button" class="rule-pill rule-pill-emerald" onclick="openRulePopup('trait','FNP ${tr.fnp}+',event)">FNP ${tr.fnp}+</button>`);
  if (tr.dr > 0) traitPills.push(`<button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','피해 경감 -1',event)">피해 경감 -${tr.dr}</button>`);
  if (tr.isMedic) traitPills.push(`<button type="button" class="rule-pill ${tr.medicUsed?'':'rule-pill-emerald'}" onclick="openRulePopup('trait','메딕!',event)">💉 메딕! ${tr.medicUsed?'(소진)':'(대기)'}</button>`);
  if (tr.deathCheck) traitPills.push(`<button type="button" class="rule-pill rule-pill-red" onclick="openRulePopup('trait','사망 체크',event)">💥 사망 체크</button>`);

  (tr.tags || []).forEach(tg => {
    if (!['FNP 5+','피해 경감 -1','메딕!'].includes(tg)) {
      traitPills.push(`<button type="button" class="rule-pill" onclick="openRulePopup('trait','${esc(tg).replace(/'/g,"\\'")}',event)">${esc(tg)}</button>`);
    }
  });

  const npoBannerHtml = npoHighlighted ? `
    <div class="npo-active-banner">
      <span>🎯 이번 차례 활성화 대상${state.enemyActsLeft > 1 ? ` (${state.enemyActsLeft}명 남음)` : ''}</span>
      ${state.devlan.activeCardBuff ? `<span class="badge badge-orange">${esc(state.devlan.activeCardBuff)}</span>` : '<span class="badge badge-red">이동/공격 필요</span>'}
    </div>` : '';

  const markerColor = op.markerColor || '';
  const markerTag = op.markerTag || '';
  const markerBadgeHtml = (markerColor || markerTag)
    ? (markerTag
        ? `<span class="model-tag-pill" style="${markerColor ? `border-color:${markerColor};` : ''}">${markerColor ? `<span class="model-dot" style="width:9px;height:9px;background:${markerColor};color:${markerColor};"></span>` : ''}${esc(markerTag)}</span>`
        : `<span class="model-dot" style="background:${markerColor};color:${markerColor};" title="모델 식별 색상"></span>`)
    : '';
  const markerBorderStyle = (markerColor && !npoHighlighted) ? `style="border-left:4px solid ${markerColor};"` : '';

  const pKey = resolveOperativePortraitKey(op, team);
  const topRowsHtml = `
    <!-- 1행: 식별 마커 · 이름 · 역할 · 기본 스탯 · 편집/삭제 -->
    <div class="flex items-center justify-between gap-2 mb-2">
      <div class="flex items-center gap-1 flex-1" style="min-width:0;flex-wrap:wrap;">
        ${markerBadgeHtml}
        <span style="font-weight:900;font-size:15px;color:#fff;" class="truncate">${esc(op.name)}</span>
        ${op.role ? `<span class="badge">${esc(op.role)}</span>` : ''}
      </div>
      <div class="flex items-center gap-1 shrink-0 mono" onclick="event.stopPropagation()">
        <span class="badge">M ${esc(op.m||'6"')}</span>
        <span class="badge">SV ${esc(op.sv||'3+')}</span>
        <button class="btn btn-xs" style="min-width:26px;min-height:26px;padding:0 5px;" onclick="openOpModal('${op.id}','${teamKey}')" title="편집">✎</button>
        <button class="btn btn-xs btn-ghost-red" style="min-width:26px;min-height:26px;padding:0 5px;" onclick="deleteOperative('${op.id}','${teamKey}')" title="삭제">✕</button>
      </div>
    </div>

    <!-- 2행: 오더 · 대기/완료 · 잔여 AP 한눈에 현황 -->
    <div class="flex items-center justify-between gap-2 mb-2" style="flex-wrap:wrap;">
      <div class="flex items-center gap-1">
        <span class="badge ${op.order==='engage'?'badge-orange':'badge-cyan'}">${op.order==='engage'?'⚔️ 교전':'🛡️ 은신'}</span>
        ${inProgress
          ? `<span class="badge badge-cyan" style="border-color:var(--cyan);">⚡ 행동 중 (${remAp} AP)</span>`
          : `<span class="badge ${op.ready?'badge-emerald':''}">${op.ready?'● 대기':'✓ 완료'}</span>`}
      </div>
      <div class="flex items-center gap-2 mono">
        <span style="font-size:10px;color:var(--cyan);font-weight:800;">AP ${remAp}/${maxAp}</span>
        <span class="ap-pip-row">${apPips}</span>
      </div>
    </div>`;

  return `
  <article class="card op-card-clickable ${cardCls}" ${markerBorderStyle} data-op-id="${op.id}" data-npo-highlight="${npoHighlighted ? '1' : '0'}" onclick="openOpControlModal('${op.id}','${teamKey}')">
    ${npoBannerHtml}
    ${pKey ? `<div class="flex items-center gap-2 mb-1"><img class="op-portrait-sm" src="${portraitCache[pKey]}" alt="${esc(op.name)}" onclick="openPortraitPreview('${pKey}','${esc(op.name).replace(/'/g,"\\'")}',event)"><div class="flex-1" style="min-width:0;">${topRowsHtml}</div></div>` : topRowsHtml}

    <!-- 3행: 체력(Wounds) 게이지 -->
    <div class="mb-2">
      <div class="flex items-center justify-between" style="margin-bottom:4px;">
        <span class="mono" style="font-size:10px;color:var(--muted);font-weight:700;">WOUNDS</span>
        <span class="mono" style="font-size:17px;font-weight:900;color:${dead?'var(--dim)':(injured?'var(--red)':'#fff')};">${op.currentWounds} <span style="font-size:11px;color:var(--dim);">/ ${op.maxWounds}</span></span>
      </div>
      <div class="hp-track"><div class="hp-fill ${hpCls}" style="width:${pct}%;"></div></div>
    </div>

    <!-- 4행: 상태 이상 & 터치 가능한 특성 배지 -->
    ${traitPills.length ? `<div class="flex gap-1" style="flex-wrap:wrap;">${traitPills.join('')}</div>` : ''}

    ${op.memo ? `<div style="font-size:11px;color:#fde68a;margin-top:6px;">📝 ${esc(op.memo)}</div>` : ''}

    <div class="card-tap-hint">
      <span>${turnLocked
        ? `🔒 ${teamKey==='my' ? (state.npoMode ? 'NPO 턴 대기 중 (지금은 이동 불가)' : '상대 턴 대기 중 (지금은 이동 불가)') : '내 킬팀 턴 대기 중 (지금은 이동 불가)'}`
        : (npoHighlighted
          ? '🎯 터치하여 이 NPO 활성화 조종 (완료 시 내 턴 복귀)'
          : (npoStandby
            ? `⏸️ 이번 카드 대상 아님 (${getDevlanTargetLabel(state.devlan.activeTargetType)} 차례)`
            : '터치하여 조종 창 열기 (이동·AP / 공격·무장 / 엄폐·은신)'))
      }</span>
      <span class="mono" style="color:${turnLocked ? 'var(--dim)' : (npoHighlighted ? 'var(--red)' : 'var(--orange)')};font-weight:800;">${turnLocked ? '🔒' : (npoHighlighted ? '🎯' : '▸')}</span>
    </div>
  </article>`;
}

// ============================================================================
// 7-B. 요원 전용 조종 창 (3탭: 이동&AP / 공격·무장 / 엄폐·은신·특성)
// ============================================================================
function isOpInProgress(op, teamKey) {
  if (!op || op.currentWounds <= 0 || !op.ready) return false;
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

function captureOpActivationSnapshot(op) {
  ensureOpStatusFields(op);
  if (!op.actSnapshot && op.ready && getRemAp(op) === getMaxAp(op) && (!op.actionsUsed || op.actionsUsed.length === 0)) {
    op.actSnapshot = {
      remAp: getRemAp(op),
      actionsUsed: [],
      limitedUsed: clone(op.limitedUsed || {}),
      guard: !!op.statusTags.guard,
      heavyShotType: op.heavyShotType || '',
      order: op.order
    };
  }
}

function cancelOpActivationAndClose(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (op) {
    ensureOpStatusFields(op);
    pushUndo(`${op.name} 이번 행동 취소`);
    const snap = op.actSnapshot;
    if (snap) {
      op.remAp = typeof snap.remAp === 'number' ? snap.remAp : getMaxAp(op);
      op.actionsUsed = Array.isArray(snap.actionsUsed) ? clone(snap.actionsUsed) : [];
      op.limitedUsed = clone(snap.limitedUsed || {});
      op.statusTags.guard = !!snap.guard;
      op.heavyShotType = snap.heavyShotType || '';
      if (snap.order) op.order = snap.order;
    } else {
      op.remAp = getMaxAp(op);
      op.actionsUsed = [];
      op.heavyShotType = '';
    }
    op.actSnapshot = null;
    if (op.currentWounds > 0) op.ready = true;
    if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
    addBattleLog(`↩️ [${op.name}] 행동 취소 · AP 복구 (${op.remAp}/${getMaxAp(op)})`);
    saveState();
    renderTracker();
    toast(`↩️ ${op.name}의 이번 행동을 취소하고 AP를 복구했습니다.`);
  }
  closeOpControlModal();
}

function openOpControlModal(opId, teamKey = state.activeTeam, tab = 'move', bypassLock = false) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  if (op.currentWounds > 0 && isTeamTurnLocked(teamKey)) {
    const waitLabel = teamKey === 'my'
      ? (state.npoMode ? '상대 NPO 요원의 턴이 끝날 때까지' : '상대방 요원의 턴이 끝날 때까지')
      : '내 요원의 턴이 끝날 때까지';
    toastWarn(`⛔ 지금은 움직일 수 없습니다! ${waitLabel} 기다려 주세요.`);
    flashTurnBar();
    return;
  }

  // 행동 중 요원 잠금 가이드: 이미 AP를 쓰고 있는 다른 아군 요원이 있으면 에러플 경고
  if (!bypassLock && op.currentWounds > 0 && op.ready) {
    const activeOp = findInProgressOp(teamKey);
    if (activeOp && activeOp.id !== op.id) {
      openChoiceModal(
        '⚡ 행동 중인 요원이 있습니다',
        `현재 [${activeOp.name}]이(가) 활성화 진행 중입니다 (잔여 ${getRemAp(activeOp)} AP).
킬팀 규칙상 한 요원의 행동을 마친 뒤 다음 요원을 움직여야 합니다.`,
        [
          {
            label: `⚡ [${activeOp.name}] 이어서 조종하기`,
            cls: 'btn-cyan',
            onClick: () => openOpControlModal(activeOp.id, teamKey, 'move', true)
          },
          {
            label: `✅ [${activeOp.name}] 활성화 완료 처리하기`,
            cls: 'btn-emerald',
            onClick: () => finishOperativeActivation(teamKey, activeOp.id)
          },
          {
            label: `👀 [${op.name}] 정보만 잠깐 확인하기`,
            cls: '',
            onClick: () => openOpControlModal(opId, teamKey, tab, true)
          }
        ]
      );
      return;
    }
  }

  captureOpActivationSnapshot(op);
  opControlCtx = { opId, teamKey, tab, allowFreeAttack: false };
  document.getElementById('modal-op-control').classList.remove('hidden');
  renderOpControlModal();
}

function requestCloseOpControlModal() {
  if (!opControlCtx) { closeOpControlModal(); return; }
  const { opId, teamKey } = opControlCtx;
  const op = getOp(opId, teamKey);
  if (op && isOpInProgress(op, teamKey)) {
    const rem = getRemAp(op);
    const usedTxt = (op.actionsUsed || []).join(' → ') || 'AP 소모됨';
    openChoiceModal(
      `⚠️ ${op.name} 행동 중`,
      `이번 턴 수행: ${usedTxt} (잔여 ${rem} AP)
창을 닫기 전에 어떻게 처리할까요?`,
      [
        {
          label: `✅ 활성화 완료하고 닫기`,
          cls: 'btn-emerald',
          onClick: () => finishOperativeActivation(teamKey, op.id)
        },
        {
          label: `↩️ 이번 행동 취소 (AP 복구)하고 닫기`,
          cls: 'btn-ghost-red',
          onClick: () => cancelOpActivationAndClose(teamKey, op.id)
        },
        {
          label: `⏸️ 잠깐 창만 닫기 (행동 상태 유지)`,
          cls: '',
          onClick: () => {
            state.inProgressOp = { teamKey, opId: op.id };
            saveState();
            closeOpControlModal();
            renderTracker();
            toast(`⏸️ ${op.name} 행동 중 유지 (잔여 ${rem} AP)`);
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
  op.remAp = getMaxAp(op);
  op.actionsUsed = [];
  op.heavyShotType = '';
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
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  const rem = getRemAp(op);
  if (rem < cost) {
    toast(`⚠️ 잔여 AP가 부족합니다! (필요 ${cost} AP / 남음 ${rem} AP)`);
    return;
  }
  captureOpActivationSnapshot(op);
  pushUndo(`${op.name} ${actionLabel}`);
  op.remAp = rem - cost;
  if (!Array.isArray(op.actionsUsed)) op.actionsUsed = [];
  op.actionsUsed.push(actionLabel);
  if (actionKey === 'guard') {
    ensureOpStatusFields(op);
    op.statusTags.guard = true;
  }
  state.inProgressOp = { teamKey: opControlCtx.teamKey, opId: op.id };
  addBattleLog(`🏃 [${op.name}] ${actionLabel} (-${cost} AP · 잔여 ${op.remAp} AP)`);
  saveState();
  renderTracker();
  renderOpControlModal();
  toast(actionKey === 'guard'
    ? `👁️ 경계(Guard) 태세 돌입! (-${cost} AP · 카드에 경계 중 표시)`
    : `⚡ ${actionLabel} (-${cost} AP · 잔여 ${op.remAp} AP)`);
}

function undoLastAction() {
  if (!opControlCtx) return;
  const op = getOp(opControlCtx.opId, opControlCtx.teamKey);
  if (!op) return;
  if (Array.isArray(op.actionsUsed) && op.actionsUsed.length) {
    pushUndo(`${op.name} 직전 행동 되돌림`);
    const last = op.actionsUsed.pop();
    const refund = last.includes('후퇴') ? 2 : 1;
    op.remAp = Math.min(getMaxAp(op), getRemAp(op) + refund);
    if (last === '경계(Guard)' && op.statusTags) op.statusTags.guard = false;
    if (!op.actionsUsed.includes('사격')) op.heavyShotType = '';
    saveState();
    renderTracker();
    renderOpControlModal();
    toast(`↩️ '${last}' 되돌림 (+${refund} AP)`);
  } else {
    adjustOpRemAp(1);
  }
}

function launchAttackFromControl(opId, mode, profileName, teamKey, isFreeOverride = false) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  ensureOpStatusFields(op);

  // 1회용(Limited) 무기 잔여 횟수만 사전 확인 (실제 차감은 공격 주사위 굴릴 때 후차감!)
  const ws = getOpWeapons(op);
  let matchedProf = null;
  ws.forEach(w => (w.profiles || []).forEach(p => { if (p.name === profileName) matchedProf = p; }));
  if (matchedProf) {
    const lim = getWeaponRemUses(op, matchedProf);
    if (lim && lim.rem <= 0) {
      toast(`⚠️ '${profileName}'은(는) 사용 횟수를 모두 소진했습니다! (↺ 복구 버튼으로 초기화 가능)`);
      return;
    }
  }

  const rem = getRemAp(op);
  const usedGuard = (rem < 1 && !!op.statusTags.guard);
  if (rem < 1 && !usedGuard && !isFreeOverride) {
    toastWarn('⚠️ 잔여 AP가 0입니다! 특수 룰 무료 공격이라면 상단 [⚡ 무료 공격 허용]을 켜세요.');
    return;
  }

  captureOpActivationSnapshot(op);
  closeOpControlModal();
  openCombat(opId, mode, profileName, teamKey, {
    fromControl: true,
    isFreeOverride: !!isFreeOverride,
    usedGuard
  });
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

  const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
  if (state.tp >= maxTp) {
    openChoiceModal(
      `🏆 마지막 터닝 포인트(TP ${state.tp}) 완료!`,
      `양 팀의 모든 요원이 행동을 마쳤습니다.
최종 점수판을 열어 결과를 확인하시겠습니까?`,
      [
        { label: '🏆 예 — 최종 점수판 확인', cls: 'btn-orange', onClick: () => openTokenHub('score') },
        { label: '⏸️ 아니요 — 현재 화면 유지', cls: '', onClick: () => {} }
      ]
    );
  } else {
    openChoiceModal(
      `🏁 TP ${state.tp} 모든 요원 완료!`,
      `내 킬팀과 상대 킬팀의 모든 요원이 행동을 마쳤습니다.
다음 턴(TP ${state.tp + 1})으로 넘어가시겠습니까?`,
      [
        { label: `✅ 예 — TP ${state.tp + 1} 전략 페이즈로 넘어가기`, cls: 'btn-emerald', onClick: () => executeNextRound(true) },
        {
          label: `⏸️ 아니요 — 현재 턴(TP ${state.tp})에 머무르기`,
          cls: '',
          onClick: () => toast(`⏸️ TP ${state.tp} 유지됨 · 정산 후 상단 [▶ TP ${state.tp + 1}로] 버튼을 누르세요.`)
        }
      ]
    );
  }
  return true;
}

function finishOperativeActivation(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  pushUndo(`${op.name} 활성화 완료`);
  ensureOpStatusFields(op);
  const wasStunned = op.statusTags.stunned;
  const usedGuardThisTurn = Array.isArray(op.actionsUsed) && op.actionsUsed.includes('경계(Guard)');
  if (wasStunned) op.statusTags.stunned = false;
  if (!usedGuardThisTurn && op.statusTags.guard) op.statusTags.guard = false;
  op.ready = false;
  op.remAp = 0;
  op.heavyShotType = '';
  op.actSnapshot = null;
  if (state.inProgressOp && state.inProgressOp.opId === op.id) state.inProgressOp = null;
  addBattleLog(`✅ [${teamKey==='my'?'내 팀':'상대'}] ${op.name} 활성화 완료`);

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
    toast(`⚡ GA2 발동! 대기 중인 트루퍼 1명을 연달아 활성화할 수 있습니다.`);
    return;
  }
  state.ga2Chain = false;

  // 테러 온 데블란 모드
  if (state.appMode === 'devlan') {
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
        toast(`🎯 ${getDevlanTargetLabel(tType)} 연속 활성화: ${state.enemyActsLeft}명 더 움직여 주세요!`);
      } else {
        state.enemyActsLeft = 0;
        state.turnOwner = 'my';
        clearDevlanActiveTarget();
        syncSingleViewActiveTeam('my');
        saveState();
        closeOpControlModal();
        renderTracker();
        if (!checkAllOperativesDoneAndPrompt()) toast(`🛡️ NPO 턴 종료! 이제 내 요원을 움직일 수 있습니다.`);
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
      toast(`⚡ ${otherTeam==='enemy'?'상대':'내'} 팀 대기/반격 가능 요원 없음 — 남은 요원을 계속 조종하세요!`);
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
    toast(`✓ ${op.name} 활성화 완료!`);
  }
}

function finishCounteractActivation(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  pushUndo(`${op.name} 반격 완료`);
  ensureOpStatusFields(op);
  op.counteracted = true;
  op.heavyShotType = '';
  op.actSnapshot = null;
  if (op.statusTags.guard) op.statusTags.guard = false;
  addBattleLog(`⚡ [${teamKey==='my'?'내 팀':'상대'}] ${op.name} 반격(Counteract) 완료`);
  closeOpControlModal();
  if (state.appMode === 'devlan' && teamKey === 'my') {
    if (!checkAllOperativesDoneAndPrompt()) triggerForcedDevlanDraw(op.name + ' 반격');
    return;
  }
  if (checkAllOperativesDoneAndPrompt()) return;
  const otherTeam = teamKey === 'my' ? 'enemy' : 'my';
  if (state.turnLockEnabled && state.teams[otherTeam].operatives.some(o => o.currentWounds > 0)) {
    state.turnOwner = otherTeam;
    syncSingleViewActiveTeam(otherTeam);
  }
  saveState();
  renderTracker();
  toast(`⚡ ${op.name} 반격(Counteract) 완료! 상대 차례로 넘어갑니다.`);
}

function renderOpControlModal() {
  if (!opControlCtx) return;
  const { opId, teamKey, tab } = opControlCtx;
  const team = state.teams[teamKey];
  const op = getOp(opId, teamKey);
  if (!op || !team) { closeOpControlModal(); return; }

  const dead = op.currentWounds <= 0;
  const injured = !dead && op.currentWounds < (op.maxWounds / 2);
  const tr = op.triggers || {};
  const maxAp = getMaxAp(op);
  const remAp = dead ? 0 : getRemAp(op);
  const baseMove = parseInt(String(op.m || '6"').match(/\d+/)?.[0] || '6', 10);
  const effMove = Math.max(2, baseMove - (injured && !tr.ignoreInj ? 2 : 0));
  const used = Array.isArray(op.actionsUsed) ? op.actionsUsed : [];

  document.getElementById('oc-sub').textContent = `${teamKey==='my'?'🛡️ 내 킬팀':'⚔️ 상대 / NPO'} · ${team.label} · M ${effMove}" · SV ${op.sv}`;
  document.getElementById('oc-title').textContent = `${op.name} (${op.currentWounds}/${op.maxWounds}W)`;
  const ocSlot = document.getElementById('oc-portrait-slot');
  if (ocSlot) {
    const ocPKey = resolveOperativePortraitKey(op, team);
    if (ocPKey) {
      ocSlot.innerHTML = `<img class="op-portrait-xs" src="${portraitCache[ocPKey]}" alt="${esc(op.name)}" onclick="openPortraitPreview('${ocPKey}','${esc(op.name).replace(/'/g,"\'")}',event)">`;
      ocSlot.classList.remove('hidden');
    } else {
      ocSlot.innerHTML = '';
      ocSlot.classList.add('hidden');
    }
  }
  document.getElementById('oc-edit-btn').onclick = () => { closeOpControlModal(); openOpModal(op.id, teamKey); };

  // 상단 잔여 AP 조작 바
  const pips = Array.from({ length: maxAp }, (_, i) => `<span class="ap-pip ${i < remAp ? '' : 'spent'}"></span>`).join('');
  document.getElementById('oc-ap-strip').innerHTML = `
    <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
      <div class="flex items-center gap-2">
        <span class="badge ${op.order==='engage'?'badge-orange':'badge-cyan'}">${op.order==='engage'?'⚔️ 교전':'🛡️ 은신'}</span>
        <span class="mono" style="font-size:13px;font-weight:900;color:var(--cyan);">잔여 AP ${remAp}/${maxAp}</span>
        <span class="ap-pip-row">${pips}</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="btn btn-xs" onclick="adjustOpRemAp(-1)" ${remAp<=0?'disabled':''}>-1 AP</button>
        <button class="btn btn-xs btn-ghost-cyan" onclick="undoLastAction()">↩️ 되돌리기</button>
        <button class="btn btn-xs btn-ghost-emerald" onclick="resetOpActivationAp()">↺ 복구</button>
        <button class="btn btn-xs mono" onclick="cycleApl('${op.id}','${teamKey}');renderOpControlModal();">APL${op.aplMod?(op.aplMod>0?'+1':'-1'):'±'}</button>
      </div>
    </div>
    ${isDevlanNpoHighlighted(op, teamKey) && state.devlan.activeCardBuff ? `<div class="badge badge-orange mt-2">🎯 이번 카드 특수 효과: ${esc(state.devlan.activeCardBuff)}</div>` : ''}
    ${used.length ? `<div class="flex gap-1 mt-2" style="flex-wrap:wrap;"><span style="font-size:10px;color:var(--dim);">이번 턴 수행:</span>${used.map(u => `<span class="badge badge-emerald">${esc(u)}</span>`).join('')}</div>` : ''}
  `;

  ['move','attack','defense'].forEach(t => {
    const el = document.getElementById(`oc-tab-${t}`);
    if (el) el.className = 'ctrl-tab' + (tab === t ? ' active' : '');
  });

  const body = document.getElementById('oc-body');

  if (tab === 'move') {
    const usedRep = used.includes('재배치');
    const usedDash = used.includes('대시');
    const usedCharge = used.includes('돌격');
    const usedFall = used.includes('후퇴');
    const hShot = op.heavyShotType || '';
    const heavyBlocksRep = (hShot === 'heavy' || hShot === 'dash_only');
    const heavyBlocksDash = (hShot === 'heavy' || hShot === 'reposition_only');
    const heavyBlocksCharge = !!hShot;
    const heavyBlocksFall = !!hShot;
    const canStealthCharge = (tr.tags || []).some(t => t.includes('은신 돌격'));
    const concealBlocksCharge = (op.order === 'conceal' && !canStealthCharge);
    const repBlocked = usedCharge || usedFall || heavyBlocksRep;
    const dashBlocked = usedCharge || heavyBlocksDash;
    const chargeBlocked = usedRep || usedDash || usedFall || heavyBlocksCharge || concealBlocksCharge;
    const fallBlocked = usedRep || usedCharge || heavyBlocksFall;

    let rtBlock = '';
    if (op.isRedTerror) {
      rtBlock = `
        <div class="action-card" style="border-color:rgba(239,68,68,0.65);background:rgba(239,68,68,0.08);">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:900;font-size:13px;color:#fca5a5;">🕳️ 레드 테러: 지하 잠복 / 지상 출현 (1 AP)</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">잠복 시 땅굴 마커 배치 &amp; 재생 토큰 +1 · 지상 출현(Emerge) 시 이번 활성화 이동력 -2"</div>
            </div>
            <button class="btn btn-xs btn-red shrink-0" onclick="toggleRedTerrorUnderground('${op.id}')">${op.rtUnderground?'🌋 지상 출현':'🕳️ 지하 잠복'}</button>
          </div>
          <div class="flex gap-1 mt-1" style="flex-wrap:wrap;">
            <button class="btn btn-xs btn-ghost-orange" onclick="toggleRedTerrorMode('${op.id}')">${op.rtMode==='hunt'?'🦂 현재 HUNT → LURK 전환':'🕳️ 현재 LURK → HUNT 전환'}</button>
            <button class="btn btn-xs btn-ghost-cyan" onclick="consumeRedTerrorRegen('${op.id}')">♻️ 재생 토큰 소모 (${op.rtRegenTokens||0})</button>
          </div>
        </div>`;
    }

    body.innerHTML = `
      <div class="rule-alert-cyan" style="font-size:11px;line-height:1.45;">
        <div><b>📏 현재 이동력:</b> 기본 ${baseMove}" → <b style="color:var(--orange);">적용 ${effMove}"</b> ${injured ? (tr.ignoreInj ? '(부상 무시 적용)' : '(⚠️ 부상 -2" 적용)') : '(정상)'}</div>
        <div><b>🎯 통제 범위:</b> ${op.isRedTerror ? '가로 1" · 세로 6" (레드 테러 특수)' : '가로 1" (시야 확보 시)'} · <b>대시(3")</b>는 부상 페널티 미적용</div>
      </div>

      ${(op.statusTags && op.statusTags.guard) ? `
        <div class="action-card used" style="border-color:var(--emerald);">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:900;font-size:13px;color:var(--emerald);">👁️ 현재 경계(Guard) 대기 중</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">적이 행동을 마쳤을 때 인터럽트 사격/근접을 수행할 수 있습니다.</div>
            </div>
            <button class="btn btn-xs btn-ghost-red shrink-0" onclick="toggleStatusTag('${op.id}','guard','${teamKey}');renderOpControlModal();">경계 해제</button>
          </div>
        </div>` : ''}
      ${(op.statusTags && op.statusTags.stunned) ? `
        <div class="cond-check-box danger" style="padding:8px 10px;">
          <div style="font-weight:900;font-size:12px;color:#fca5a5;">💫 기절(Stunned) 적용 중 — 이번 활성화 최대 AP -1 (턴 종료 시 자동 해제)</div>
        </div>` : ''}
      ${hShot ? `
        <div class="cond-check-box" style="padding:8px 10px;">
          <div style="font-weight:900;font-size:12px;color:#fde68a;">🚫 중화기(Heavy) 사격 완료 — ${hShot==='dash_only'?'대시(Dash) 외 이동 금지':(hShot==='reposition_only'?'재배치(Reposition) 외 이동 금지':'이번 활성화 추가 이동 금지')}</div>
        </div>` : ''}
      ${concealBlocksCharge ? `
        <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:rgba(6,182,212,0.5);">
          <span style="font-size:11px;color:var(--cyan);font-weight:800;">🛡️ 은신(Conceal) 상태 — 돌격/비소음 사격 시 교전 전환 필요</span>
          <button class="btn btn-xs btn-orange shrink-0" onclick="toggleOrder('${op.id}','${teamKey}');renderOpControlModal();">⚔️ 교전 전환</button>
        </div>` : ''}
      ${rtBlock}

      <div class="action-card ${usedRep?'used':''} ${repBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">🏃 재배치 (Reposition) <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">최대 <b>${effMove}"</b> 이동 · 적 통제 범위(1") 진입 불가</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0" ${dead||remAp<1||repBlocked?'disabled':''} onclick="spendActionAp('reposition','재배치',1)">사용 (-1 AP)</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">⚠️ 병행 금지: 같은 활성화에 돌격(Charge)·후퇴(Fall Back)와 함께 사용 불가</div>
      </div>

      <div class="action-card ${usedDash?'used':''} ${dashBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">💨 대시 (Dash) <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">최대 <b>3"</b> 이동 (부상 페널티 미적용) · 적 통제 범위(1") 진입 불가</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0" ${dead||remAp<1||dashBlocked?'disabled':''} onclick="spendActionAp('dash','대시',1)">사용 (-1 AP)</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">⚠️ 병행 금지: 같은 활성화에 돌격(Charge)과 함께 사용 불가</div>
      </div>

      <div class="action-card ${usedCharge?'used':''} ${chargeBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">⚡ 돌격 (Charge) <span class="badge badge-orange mono">1 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">최대 <b>${effMove + 2}"</b> 이동 (${effMove}" + 2") · 적 통제 범위(1") 내 진입 필수</div>
          </div>
          <button class="btn btn-xs btn-orange shrink-0" ${dead||remAp<1||chargeBlocked?'disabled':''} onclick="spendActionAp('charge','돌격',1)">사용 (-1 AP)</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">⚠️ 조건/병행 금지: ${canStealthCharge ? '은신 돌격 가능' : '교전(Engage) 오더 필요'} · 재배치·대시·후퇴와 병행 불가</div>
      </div>

      <div class="action-card ${usedFall?'used':''} ${fallBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:900;font-size:13px;color:#fff;">↩️ 후퇴 (Fall Back) <span class="badge badge-soft-red mono">2 AP</span></div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">적 통제 범위(1") 내에서 이탈하여 최대 <b>${effMove}"</b> 이동</div>
          </div>
          <button class="btn btn-xs btn-ghost-red shrink-0" ${dead||remAp<2||fallBlocked?'disabled':''} onclick="spendActionAp('fallback','후퇴',2)">사용 (-2 AP)</button>
        </div>
        <div style="font-size:10px;color:#fca5a5;">⚠️ 병행 금지: 재배치·돌격과 병행 불가 (대시는 3 AP 모델이면 병행 가능)</div>
      </div>

      <div class="grid-2">
        <button class="btn btn-sm" ${dead||remAp<1?'disabled':''} onclick="spendActionAp('mission','미션 액션',1)">🎯 미션 액션 (-1 AP)</button>
        <button class="btn btn-sm" ${dead||remAp<1?'disabled':''} onclick="spendActionAp('guard','경계(Guard)',1)">👁️ 경계 (-1 AP)</button>
      </div>
    `;
  } else if (tab === 'attack') {
    const ws = getOpWeapons(op);
    const hasSlots = op.slots && op.slots.length > 0;
    const doubleAttack = (tr.tags || []).some(t => t.includes('아스타르테스') || t.includes('핫샷'));
    const usedRep = used.includes('재배치');
    const usedDash = used.includes('대시');
    const usedCharge = used.includes('돌격');
    const usedFall = used.includes('후퇴');
    const movedAny = usedRep || usedDash || usedCharge || usedFall;
    const allowFree = !!(opControlCtx && opControlCtx.allowFreeAttack);
    const hasGuard = !!(op.statusTags && op.statusTags.guard);

    const wRows = [];
    ws.forEach(w => {
      (w.profiles || []).forEach(p => {
        const lim = getWeaponRemUses(op, p);
        const exhausted = lim && lim.rem <= 0;
        const pwr = parseWeaponRules(p.wr);
        const concealBlocked = (w.type === 'ranged' && op.order === 'conceal' && !pwr.silent);
        let heavyReason = '';
        if (w.type === 'ranged' && pwr.heavyType) {
          if (pwr.heavyType === 'heavy' && movedAny) heavyReason = '이동 후 Heavy 불가';
          else if (pwr.heavyType === 'dash_only' && (usedRep || usedCharge || usedFall)) heavyReason = '대시 외 이동 후 불가';
          else if (pwr.heavyType === 'reposition_only' && (usedDash || usedCharge || usedFall)) heavyReason = '재배치 외 이동 후 불가';
        }
        const apBlocked = (remAp < 1 && !hasGuard && !allowFree);
        const isBlocked = dead || exhausted || concealBlocked || !!heavyReason || apBlocked;
        const blockTag = exhausted ? '소진됨' : (concealBlocked ? '🚫 은신 중' : (heavyReason ? `🚫 ${heavyReason}` : (apBlocked ? '0 AP 부족' : '')));
        const safePName = esc(p.name).replace(/'/g,"\\'");
        wRows.push(`
          <div class="action-card ${isBlocked ? 'blocked' : ''}" style="padding:10px;">
            <div class="flex items-center justify-between gap-2">
              <div class="flex-1" style="min-width:0;">
                <div class="flex items-center gap-1" style="flex-wrap:wrap;">
                  <span style="font-weight:800;font-size:13px;color:#fff;">${w.type==='ranged'?'🎯':'⚔️'} ${esc(p.name)}</span>
                  ${lim ? `<span class="badge ${exhausted ? 'badge-soft-red' : 'badge-orange'} mono">${exhausted ? `소진 0/${lim.limit}` : `💣 잔여 ${lim.rem}/${lim.limit}`}</span>` : ''}
                  ${blockTag && !exhausted ? `<span class="badge badge-soft-red">${esc(blockTag)}</span>` : ''}
                </div>
                <div class="mono" style="font-size:11px;color:var(--muted);margin-top:2px;">ATK <b style="color:#fff;">${p.atk}</b> · HIT <b style="color:#fff;">${esc(p.hit)}</b> · DMG <b style="color:var(--orange);">${esc(p.dmg)}</b></div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                ${lim && lim.used > 0 ? `<button class="btn btn-xs" style="min-width:30px;padding:0 6px;" title="사용 횟수 복구" onclick="restoreWeaponUse('${op.id}','${safePName}','${teamKey}')">↺</button>` : ''}
                <button class="btn btn-xs ${w.type==='ranged'?'btn-cyan':'btn-orange'}" ${isBlocked ? 'disabled' : ''} onclick="launchAttackFromControl('${op.id}','${w.type}','${safePName}','${teamKey}',${allowFree?'true':'false'})">
                  ${isBlocked ? (exhausted ? '소진됨' : (concealBlocked ? '은신 차단' : (heavyReason ? 'Heavy 차단' : '0 AP'))) : `${w.type==='ranged'?'🔫 사격':'⚔️ 근접'} ${remAp>=1?'(-1AP)':(hasGuard?'(경계)':'(무료)')}`}
                </button>
              </div>
            </div>
            ${renderWeaponRuleChipsHtml(p.wr)}
          </div>`);
      });
    });

    body.innerHTML = `
      ${op.order === 'conceal' ? `
        <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:rgba(6,182,212,0.55);background:rgba(6,182,212,0.08);">
          <span style="font-size:11px;color:var(--cyan);font-weight:800;">🛡️ 은신(Conceal) 오더 — Silent 무기만 사격 가능</span>
          <button class="btn btn-xs btn-orange shrink-0" onclick="toggleOrder('${op.id}','${teamKey}');renderOpControlModal();">⚔️ 교전 전환</button>
        </div>` : ''}
      ${remAp < 1 && !hasGuard && !dead ? `
        <div class="flex items-center justify-between gap-2 card" style="padding:8px 10px;border-color:${allowFree?'var(--emerald)':'rgba(239,68,68,0.5)'};">
          <span style="font-size:11px;color:${allowFree?'var(--emerald)':'#fca5a5'};font-weight:800;">${allowFree ? '⚡ 특수 룰 무료 공격 허용됨 (AP 차감 없음)' : '⛔ 잔여 AP 0 — 오작동 방지로 공격 버튼이 잠겼습니다'}</span>
          <button class="btn btn-xs ${allowFree?'btn-ghost-emerald':'btn-ghost-orange'} shrink-0" onclick="toggleAllowFreeAttack()">${allowFree?'잠금 복구':'⚡ 무료 공격 허용'}</button>
        </div>` : ''}
      <div class="rule-alert" style="font-size:11px;line-height:1.45;">
        <div>• <b>🔫 사격 (1 AP):</b> 교전(Engage) 오더 필요(Silent 무기는 은신 가능) · 주사위를 굴릴 때 AP가 차감됩니다</div>
        <div>• <b>⚔️ 근접 (1 AP):</b> 적 통제 범위(1") 이내 &amp; 시야(LOS) 확보</div>
        ${doubleAttack ? `<div style="color:var(--emerald);font-weight:800;margin-top:2px;">• ✓ 특수 화력 보유: 조건 충족 시 같은 활성화에 2회 공격 가능!</div>` : ''}
      </div>

      <div class="flex items-center justify-between">
        <span class="mono" style="font-size:11px;color:var(--cyan);font-weight:800;">장착 무장 (${ws.length}) · 키워드 터치 시 규칙 설명</span>
        <button class="btn btn-xs ${hasSlots?'btn-ghost-orange':''}" onclick="openLoadoutModal('tracker','${op.id}',event,'${teamKey}')">${hasSlots?'무기 변경 ⇄':'무장 편집'}</button>
      </div>

      <div class="space-y-2">
        ${wRows.length ? wRows.join('') : '<div class="card text-center" style="font-size:12px;color:var(--dim);">장착된 무기가 없습니다. [무장 편집]에서 추가하세요.</div>'}
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--muted);font-weight:800;">🛡️ 비전투 피격 / 체력 수동 보정 (함정·과열·치유 등)</div>
        <div class="grid-3">
          <button class="btn btn-xs btn-ghost-red" ${dead?'disabled':''} onclick="closeOpControlModal();openManualHitModal('${op.id}','${teamKey}')">🛡️ 피격 처리</button>
          <button class="btn btn-xs btn-ghost-orange mono" onclick="applyDamageWithTriggers('${teamKey}','${op.id}',1);if(opControlCtx)renderOpControlModal();">-1 W</button>
          <button class="btn btn-xs btn-ghost-emerald mono" onclick="healWounds('${op.id}',1,'${teamKey}');if(opControlCtx)renderOpControlModal();">+1 W 회복</button>
        </div>
      </div>
    `;
  } else {
    // Tab 3: 엄폐 · 은신 · 특성
    const allTraits = [];
    if (tr.fnp > 0) allTraits.push(`FNP ${tr.fnp}+`);
    if (tr.dr > 0) allTraits.push('피해 경감 -1');
    if (tr.isMedic) allTraits.push('메딕!');
    if (tr.deathCheck) allTraits.push('사망 체크');
    (tr.tags || []).forEach(tg => { if (!allTraits.includes(tg)) allTraits.push(tg); });

    body.innerHTML = `
      <div class="card space-y-2" style="padding:11px;">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">📍 오더 &amp; 전술 상태 토글</div>
        <div class="grid-2">
          <button class="btn btn-sm ${op.order==='engage'?'btn-orange':'btn-ghost-orange'}" ${dead?'disabled':''} onclick="toggleOrder('${op.id}','${teamKey}');renderOpControlModal();">⚔️ 교전 (Engage)</button>
          <button class="btn btn-sm ${op.order==='conceal'?'btn-cyan':'btn-ghost-cyan'}" ${dead?'disabled':''} onclick="toggleOrder('${op.id}','${teamKey}');renderOpControlModal();">🛡️ 은신 (Conceal)</button>
        </div>
        <div class="flex gap-2 mt-1" style="flex-wrap:wrap;">
          <button class="t-chip ${(op.statusTags&&op.statusTags.cover)?'active-cyan':''}" onclick="toggleStatusTag('${op.id}','cover','${teamKey}');renderOpControlModal();">🛡️ 엄폐 (Cover)</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.vantage)?'active-orange':''}" onclick="toggleStatusTag('${op.id}','vantage','${teamKey}');renderOpControlModal();">⬆️ 고지대 (Vantage)</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.aura)?'active-purple':''}" onclick="toggleStatusTag('${op.id}','aura','${teamKey}');renderOpControlModal();">💀 오라 활성</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.guard)?'active-cyan':''}" onclick="toggleStatusTag('${op.id}','guard','${teamKey}');renderOpControlModal();">👁️ 경계 중</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.stunned)?'active-orange':''}" onclick="toggleStatusTag('${op.id}','stunned','${teamKey}');renderOpControlModal();">💫 기절 (APL-1)</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.poisoned)?'active-purple':''}" onclick="toggleStatusTag('${op.id}','poisoned','${teamKey}');renderOpControlModal();">🧪 독성</button>
          <button class="t-chip ${(op.statusTags&&op.statusTags.carrying)?'active-orange':''}" onclick="toggleStatusTag('${op.id}','carrying','${teamKey}');renderOpControlModal();">📦 마커 운반</button>
          <button class="t-chip ${op.counteracted?'active-orange':''}" onclick="toggleCounteracted('${op.id}','${teamKey}');renderOpControlModal();">⚡ 반격 완료</button>
          ${team.factionId==='tempestus_aquilons' ? `<button class="t-chip ${op.dropped?'active-cyan':''}" onclick="toggleDropped('${op.id}','${teamKey}');renderOpControlModal();">${op.dropped?'🪂 강하 완료':'✈️ 공중 대기'}</button>` : ''}
          ${team.factionId==='celestian_insidiants' ? `<button class="t-chip ${op.inspiring?'active-orange':''}" onclick="toggleInspiring('${op.id}','${teamKey}');renderOpControlModal();">${op.inspiring?'✨ 고무됨 (Severe)':'☆ 고무 해제'}</button>` : ''}
        </div>
      </div>

      <div class="card space-y-2" style="padding:11px;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">🎨 테이블탑 모델 식별 색상 &amp; 번호 태그</div>
        <div class="color-palette">
          ${MODEL_COLOR_PALETTE.map(c => `
            <button type="button" class="color-swatch ${(op.markerColor||'')===c.hex?'selected':''}" style="${c.hex?`background:${c.hex};`:''}" title="${c.name}" onclick="setOpMarkerColor('${op.id}','${c.hex}','${teamKey}')">${c.hex?'':'✕'}</button>
          `).join('')}
        </div>
        <input type="text" value="${esc(op.markerTag||'')}" maxlength="10" oninput="setOpMarkerTag('${op.id}',this.value,'${teamKey}')" placeholder="짧은 번호/별명 태그 (예: 1, A, 깃발)">
      </div>

      <div class="card space-y-2" style="padding:11px;font-size:11px;line-height:1.5;color:#cbd5e1;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">📘 KT24 방어 · 시야 핵심 규칙 요약</div>
        <div>• <b style="color:#a5f3fc;">은신 (Conceal):</b> 엄폐 상태면 2" 밖 적의 사격 타겟 지정 불가 (Seek·고지대 경엄폐 예외). 사격(Silent 제외)·돌격 불가.</div>
        <div>• <b style="color:#a5f3fc;">엄폐 (Cover):</b> 지형 1" 이내 &amp; 사격선이 지형을 가로지를 때 방어 주사위 1개를 일반 성공으로 자동 확보 (Saturate 시 무시).</div>
        <div>• <b style="color:#fde68a;">시야 방해 (Obscured):</b> 중엄폐 지형이 양쪽 1" 초과 떨어져 시야를 가릴 때, 공격 치명타→일반 강등 &amp; 공격 일반 성공 1개 제거.</div>
        <div>• <b style="color:#fde68a;">고지대 (Vantage):</b> 2" 이상 고지대에서 사격 시 <b>Accurate 1</b> 부여, 경엄폐 뒤 은신 적 타겟 가능(대상은 엄폐 세이브 2개 또는 치명 1개 선택).</div>
      </div>

      <div class="card space-y-2" style="padding:11px;">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">⚡ 보유 유닛 특성 (터치하여 효과 확인)</div>
        <div class="flex gap-1" style="flex-wrap:wrap;">
          ${allTraits.length ? allTraits.map(tg => `<button type="button" class="rule-pill rule-pill-cyan" onclick="openRulePopup('trait','${esc(tg).replace(/'/g,"\\'")}',event)">${esc(tg)}</button>`).join('') : '<span style="font-size:11px;color:var(--dim);">등록된 특수 특성이 없습니다.</span>'}
        </div>
      </div>

      <div>
        <div style="font-size:10px;color:var(--muted);margin-bottom:4px;">📝 상태 메모 (기절, 독, 토큰 등)</div>
        <input type="text" value="${esc(op.memo||'')}" oninput="updateMemo('${op.id}',this.value,'${teamKey}')" placeholder="상태 메모 입력...">
      </div>
    `;
  }

  // 하단 고정 푸터: 턴 종료(활성화 완료) 및 반격(Counteract) 지원
  const devlanEndHint = (state.appMode === 'devlan' && teamKey === 'my') ? ' (→ NPO 카드 1장 자동 드로우)' : '';
  const teamReadyCnt = team.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
  const canCounteract = !dead && !op.ready && !op.counteracted && teamReadyCnt === 0 && op.order === 'engage';
  document.getElementById('oc-foot').innerHTML = dead ? `
    <div class="grid-2">
      <button class="btn btn-emerald" onclick="healWounds('${op.id}',1,'${teamKey}');renderOpControlModal();">💚 1W 부활</button>
      <button class="btn" onclick="closeOpControlModal()">닫기</button>
    </div>
  ` : (op.ready ? `
    <button class="btn btn-emerald w-full" style="min-height:46px;font-size:14px;" onclick="finishOperativeActivation('${teamKey}','${op.id}')">
      ✓ 턴 종료 (활성화 완료)${devlanEndHint}
    </button>
  ` : (canCounteract ? `
    <div class="space-y-2">
      <button class="btn btn-orange w-full" style="min-height:44px;font-size:13px;" onclick="finishCounteractActivation('${teamKey}','${op.id}')">⚡ 반격(Counteract 1AP) 완료 → 턴 넘기기</button>
      <div class="grid-2">
        <button class="btn btn-xs btn-ghost-cyan" onclick="resetOpActivationAp()">↩️ 대기 상태로 복구</button>
        <button class="btn btn-xs" onclick="closeOpControlModal()">닫기</button>
      </div>
    </div>
  ` : `
    <div class="space-y-2">
      ${op.counteracted ? '<div class="badge badge-orange w-full" style="justify-content:center;padding:5px;">⚡ 이번 TP 반격(Counteract) 이미 완료 (요원당 1회 제한)</div>' : ''}
      <div class="grid-2">
        <button class="btn btn-ghost-cyan" onclick="resetOpActivationAp()">↩️ 대기 상태로 되돌리기</button>
        <button class="btn" onclick="closeOpControlModal()">닫기</button>
      </div>
    </div>
  `));
}

function switchTeam(t) { state.activeTeam = t; saveState(); renderTracker(); }
function adjustRes(k, d, teamKey = state.activeTeam) {
  const t = state.teams[teamKey];
  if (!t) return;
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} ${k.toUpperCase()} ${d>0?'+':''}${d}`);
  if (k === 'vp') {
    if (!t.scores) t.scores = defaultTeamScores();
    t.scores.crit = Math.max(0, Math.min(6, (t.scores.crit || 0) + d));
    syncTeamVpTotals();
  } else {
    t[k] = Math.max(0, t[k] + d);
  }
  saveState();
  renderTracker();
}

function handleNextRound() {
  const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
  const nextTp = state.tp >= maxTp ? 1 : state.tp + 1;
  const msg = state.appMode === 'devlan'
    ? `TP ${nextTp}로 넘어가고 플레이어 CP +1, 잔여 AP·특성·예지(D3) 초기화 및 NPO 덱을 다시 셔플할까요?`
    : `TP ${nextTp}로 넘어가고 잔여 AP·대기 상태·TP 특성·비저너리 예지(D3)를 초기화한 뒤 전략 페이즈(선공·CP 지급)를 열까요?`;

  openConfirm('다음 터닝 포인트로 진행', msg, () => executeNextRound(true));
}

function executeNextRound(openStrategy = true) {
  const maxTp = (state.appMode === 'devlan' && state.devlan.missionId === 9) ? 5 : 4;
  const nextTp = state.tp >= maxTp ? 1 : state.tp + 1;
  pushUndo(`TP ${state.tp} → TP ${nextTp} 전환`);

  state.tp = nextTp;
  state.turnOwner = state.appMode === 'devlan' ? 'my' : 'free';
  state.roundReadyToAdvance = false;
  if (nextTp === 1) state.tp1InitPrompted = false;
  state.inProgressOp = null;
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  clearDevlanActiveTarget();

  const prescNotes = [];
  ['my','enemy'].forEach(k => {
    const team = state.teams[k];
    // 데블란 모드는 여기서 즉시 +1 CP, 일반 킬팀 모드는 전략 페이즈에서 선공(+1)/후공(+2) 결정 시 자동 지급
    if (state.appMode === 'devlan' && k === 'my') team.cp += 1;
    team.tpUses = {};
    if (team.factionId === 'nemesis_claw') {
      const hasVis = team.operatives.some(o => o.currentWounds > 0 && o.name.includes('비저너리'));
      team.prescience = hasVis ? rollD3() : 0;
      if (hasVis) prescNotes.push(`${k==='my'?'내 팀':'상대 팀'} 🔮 예지 ${team.prescience}pt`);
    }
    team.operatives.forEach(o => {
      ensureOpStatusFields(o);
      o.aplMod = 0;
      o.actionsUsed = [];
      o.heavyShotType = '';
      o.actSnapshot = null;
      o.counteracted = false;
      o.statusTags.guard = false;
      if (o.currentWounds > 0) {
        o.ready = true;
        o.remAp = getMaxAp(o);
      } else {
        o.remAp = 0;
      }
      if (o.triggers && o.triggers.isMedic) o.triggers.medicUsed = false;
    });
  });

  addBattleLog(`🏁 TP ${state.tp} 시작${prescNotes.length ? ` (${prescNotes.join(', ')})` : ''}`);
  const prescStr = prescNotes.length ? ` · ${prescNotes.join(' / ')}` : '';

  if (state.appMode === 'devlan') {
    const m = getDevlanMission();
    if (!(m.id === 1 && !state.devlan.card1Drawn)) reshuffleDevlanDeck(true);
    syncSingleViewActiveTeam('my');
    saveState();
    renderTracker();
    toast(`⚡ TP ${state.tp} 시작! 덱 셔플 & 특성 초기화${prescStr}`);
    openDevlanDeckModal(false);
  } else {
    saveState();
    renderTracker();
    if (openStrategy) {
      openStrategyPhaseModal(true);
    } else {
      toast(`⚡ TP ${state.tp} 시작!${prescStr}`);
    }
  }
}

let strategyCtx = null;

function openStrategyPhaseModal(isNewTp = false, opts = {}) {
  const isTp1Start = !!(opts && opts.isTp1Start);
  strategyCtx = {
    isNewTp: !!isNewTp,
    isTp1Start,
    initMy: null,
    initEn: null,
    winner: null,
    selectedFirst: state.npoMode ? 'my' : (isTp1Start ? null : (state.turnOwner === 'my' || state.turnOwner === 'enemy' ? state.turnOwner : null)),
    cpGranted: !isNewTp || isTp1Start,
    grantedFirst: null
  };
  // NPO 모드에서 새 TP 진입 시 플레이어 선공 자동 지정 + CP 지급(TP2+ 기준: 선공 +1 / NPO +1)
  if (isNewTp && state.npoMode) {
    applyStrategyInitPick('my', true);
  }
  document.getElementById('modal-strategy').classList.remove('hidden');
  renderStrategyPhaseModal();
}

function closeStrategyPhaseModal() {
  document.getElementById('modal-strategy').classList.add('hidden');
  strategyCtx = null;
}

function rollStrategyInitiative() {
  if (!strategyCtx) return;
  strategyCtx.initMy = rollD6();
  strategyCtx.initEn = rollD6();
  if (strategyCtx.initMy > strategyCtx.initEn) {
    strategyCtx.winner = 'my';
  } else if (strategyCtx.initEn > strategyCtx.initMy) {
    strategyCtx.winner = 'enemy';
  } else {
    // KT24: TP 2~4 동점 시 직전 턴 후공이 자동 승리!
    strategyCtx.winner = (state.tp >= 2 && state.prevSecondPlayer) ? state.prevSecondPlayer : 'tie';
  }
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
      ? `${firstTeam==='my'?'🛡️ 내 팀':'⚔️ 상대 팀'} 선공 확정! (선공 +1 CP · 후공 +2 CP 지급)`
      : `${firstTeam==='my'?'🛡️ 내 팀':'⚔️ 상대 팀'} 선공 확정!`;
    toast(msg);
  }
}

function spendStrategyPloyCp(teamKey) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (t.cp <= 0) { toastWarn('CP가 부족합니다.'); return; }
  pushUndo(`${teamKey==='my'?'내 팀':'상대'} 전략 플로이 (-1 CP)`);
  t.cp -= 1;
  addBattleLog(`📜 [${teamKey==='my'?'내 팀':'상대'}] 전략 플로이 사용 (-1 CP · 잔여 ${t.cp} CP)`);
  saveState();
  renderTracker();
  renderStrategyPhaseModal();
  toast(`📜 ${teamKey==='my'?'내 킬팀':'상대 팀'} 전략 플로이 (-1 CP)`);
}

function clearExpiredSmokesFromStrategy() {
  if (!state.board || !Array.isArray(state.board.smokes)) return;
  const before = state.board.smokes.length;
  state.board.smokes = state.board.smokes.filter(s => s.tpPlaced >= state.tp);
  const removed = before - state.board.smokes.length;
  saveState();
  renderTracker();
  renderStrategyPhaseModal();
  if (removed > 0) toast(`💨 소멸 연막 ${removed}개 정리 완료!`);
}

function finishStrategyPhase() {
  const first = strategyCtx && strategyCtx.selectedFirst;
  if (state.tp === 1) state.tp1InitPrompted = true;
  if (first) {
    state.turnOwner = first;
    syncSingleViewActiveTeam(first);
    addBattleLog(`🎲 TP ${state.tp} 선공: ${first==='my'?'🛡️ 내 킬팀':'⚔️ 상대/NPO'}`);
  }
  saveState();
  closeStrategyPhaseModal();
  renderTracker();
  toast(`⚔️ TP ${state.tp} 화력 페이즈 시작! ${first==='my'?'내 요원을 터치해 조종하세요.':(first==='enemy'?'상대/NPO 요원 차례입니다.':'선공 요원을 터치하세요.')}`);
}

function renderStrategyPhaseModal() {
  if (!strategyCtx) return;
  const myT = state.teams.my;
  const enT = state.teams.enemy;
  const isTp2Plus = state.tp >= 2;
  const expSmokes = (state.board && state.board.smokes || []).filter(s => s.tpPlaced < state.tp).length;

  document.getElementById('st-sub').textContent = strategyCtx.isTp1Start ? 'MATCH START // TP 1 INITIATIVE' : `TURNING POINT ${state.tp} // STRATEGY PHASE`;
  document.getElementById('st-title').textContent = strategyCtx.isTp1Start ? '⚔️ TP 1 전투 시작 · 선공 결정' : `⚡ TP ${state.tp} 전략 페이즈 3단계 체크`;

  let winMsg = '';
  if (strategyCtx.initMy !== null) {
    if (strategyCtx.winner === 'my') {
      winMsg = strategyCtx.initMy === strategyCtx.initEn
        ? '⚖️ 동점 → 직전 턴 후공(🛡️ 내 킬팀) 승리! 선공/후공을 선택하세요.'
        : '🛡️ 내 킬팀 승리! 선공을 가져갈지 넘길지 선택하세요.';
    } else if (strategyCtx.winner === 'enemy') {
      winMsg = strategyCtx.initMy === strategyCtx.initEn
        ? '⚖️ 동점 → 직전 턴 후공(⚔️ 상대 팀) 승리! 선공/후공을 선택하세요.'
        : '⚔️ 상대 팀 승리! 선공을 가져갈지 넘길지 선택하세요.';
    } else {
      winMsg = '⚖️ TP 1 동점! 선공 주사위를 다시 굴려 주세요.';
    }
  }

  const gambitNotes = [];
  ['my','enemy'].forEach(k => {
    const t = state.teams[k];
    const who = k === 'my' ? '🛡️ 내 팀' : '⚔️ 상대';
    if (t.factionId === 'nemesis_claw') gambitNotes.push(`${who} 🔮 비저너리 예지: <b>${t.prescience || 0} pt</b> (TP 종료 시 이월 불가)`);
    if (t.factionId === 'death_korps') gambitNotes.push(`${who} 📢 근위병 명령 (Take Aim / Fix Bayonets / Dig In / Move) 선언 체크`);
    if (t.factionId === 'kasrkin') gambitNotes.push(`${who} 🎖️ 무술 숙련 (Skill at Arms) 선택 체크`);
    if (t.factionId === 'angels_of_death') gambitNotes.push(`${who} 🎯 챕터 전술 (명사수/강인함/결투가) 확인`);
    if (t.factionId === 'deathwatch') gambitNotes.push(`${who} 🎯 특수 탄약(SIA) 턴당 1회 준비`);
  });

  document.getElementById('st-body').innerHTML = `
    <!-- STEP 1: 선공(Initiative) -->
    <div class="strategy-step space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
          <span class="strategy-step-num">1</span>선공 (Initiative) 결정
        </div>
        <button class="btn btn-xs btn-cyan" onclick="rollStrategyInitiative()">🎲 1D6 굴리기</button>
      </div>
      ${state.npoMode ? `<div style="font-size:11px;color:var(--cyan);">🤖 솔로/NPO전 기본: 선공 주사위 없이 <b>내 킬팀 선공</b> (원하면 굴려서 진행 가능)</div>` : ''}
      ${strategyCtx.initMy !== null ? `
        <div class="grid-2" style="padding:6px 0;">
          <div class="text-center"><div style="font-size:10px;color:var(--cyan);font-weight:800;">🛡️ 내 킬팀</div><div class="die ${strategyCtx.initMy>=strategyCtx.initEn?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;"><span>${strategyCtx.initMy}</span></div></div>
          <div class="text-center"><div style="font-size:10px;color:var(--orange);font-weight:800;">⚔️ 상대/NPO</div><div class="die ${strategyCtx.initEn>=strategyCtx.initMy?'die-crit':'die-miss'} die-anim" style="margin:4px auto 0;"><span>${strategyCtx.initEn}</span></div></div>
        </div>
        <div style="font-size:11.5px;color:#fde68a;text-align:center;font-weight:800;">${winMsg}</div>
      ` : ''}
      <div class="grid-2">
        <button class="btn btn-sm ${strategyCtx.selectedFirst==='my'?'btn-cyan':'btn-ghost-cyan'}" onclick="applyStrategyInitPick('my')">🛡️ 내 킬팀 선공</button>
        <button class="btn btn-sm ${strategyCtx.selectedFirst==='enemy'?'btn-orange':'btn-ghost-orange'}" onclick="applyStrategyInitPick('enemy')">⚔️ ${state.npoMode?'NPO':'상대'} 선공</button>
      </div>
    </div>

    <!-- STEP 2: CP 지급 & 팩션 갬빗 -->
    <div class="strategy-step space-y-2">
      <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
        <span class="strategy-step-num">2</span>CP 지급 &amp; 팩션 갬빗 / 맵 체크
      </div>
      <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
        ${isTp2Plus && !state.npoMode
          ? `• <b>KT24 공식 CP 지급:</b> 선공 팀 <b style="color:var(--cyan);">+1 CP</b> · 후공 팀 <b style="color:var(--orange);">+2 CP</b> ${strategyCtx.cpGranted?'<span class="badge badge-emerald">지급 완료</span>':'<span class="badge badge-orange">위에서 선공 선택 시 자동 지급</span>'}`
          : (strategyCtx.isTp1Start
            ? `• <b>TP 1 시작 CP:</b> 양 팀 기본 <b class="mono" style="color:var(--cyan);">3 CP</b> 지급 완료 (TP 2부터 선공 +1 / 후공 +2 CP 적용)`
            : `• <b>현재 CP:</b> 내 팀 <b class="mono" style="color:var(--cyan);">${myT.cp} CP</b> · 상대 <b class="mono" style="color:var(--orange);">${enT.cp} CP</b>`)}
      </div>
      ${gambitNotes.length ? `<div class="rule-alert-cyan space-y-1" style="font-size:11px;line-height:1.45;">${gambitNotes.map(n => `<div>• ${n}</div>`).join('')}</div>` : ''}
      ${expSmokes > 0 ? `
        <div class="flex items-center justify-between gap-2 cond-check-box" style="padding:8px 10px;">
          <span style="font-size:11px;color:#fde68a;font-weight:800;">🌫️ 이전 턴 연막 구역 ${expSmokes}개 소멸 확인 필요</span>
          <button class="btn btn-xs btn-orange shrink-0" onclick="clearExpiredSmokesFromStrategy()">💨 소멸 정리</button>
        </div>` : ''}
    </div>

    <!-- STEP 3: 전략 플로이 -->
    <div class="strategy-step space-y-2">
      <div class="flex items-center justify-between">
        <div class="flex items-center" style="font-weight:900;font-size:13px;color:#fff;">
          <span class="strategy-step-num">3</span>전략 플로이 (Strategy Ploy) 선언
        </div>
        <button class="btn btn-xs" onclick="closeStrategyPhaseModal();openDiceTray('free');">🎲 주사위 트레이</button>
      </div>
      <div class="grid-2">
        <button class="btn btn-sm btn-ghost-cyan" onclick="spendStrategyPloyCp('my')">🛡️ 내 팀 플로이 (-1 CP · 현 ${myT.cp})</button>
        <button class="btn btn-sm btn-ghost-orange" onclick="spendStrategyPloyCp('enemy')">⚔️ 상대 플로이 (-1 CP · 현 ${enT.cp})</button>
      </div>
    </div>
  `;

  document.getElementById('st-foot').innerHTML = `
    <button class="btn btn-emerald w-full" style="min-height:46px;font-size:14px;" onclick="finishStrategyPhase()">
      ⚔️ 화력 페이즈 시작 (${strategyCtx.selectedFirst==='my'?'🛡️ 내 킬팀 선공':(strategyCtx.selectedFirst==='enemy'?'⚔️ 상대/NPO 선공':'자유 시작')})
    </button>`;
}

function toggleOrder(id, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o && o.currentWounds>0) { o.order = o.order==='engage'?'conceal':'engage'; saveState(); renderOperatives(); } }
function toggleReady(id, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o && o.currentWounds>0) { o.ready = !o.ready; o.remAp = o.ready ? getMaxAp(o) : 0; saveState(); renderOperatives(); } }
function toggleDropped(id, teamKey = state.activeTeam) { const o = getOp(id, teamKey); if (o) { o.dropped = !o.dropped; saveState(); renderOperatives(); } }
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
  addBattleLog(`💚 [${o.name}] +${amt}W 회복 (${o.currentWounds}/${o.maxWounds}W)`);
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
// 8. 핵심 기능 1: 사격 & 근접 전투 해결기 + 9개 킬팀 특성 발동 확인 연동
// ============================================================================
function parseHitVal(s) {
  const m = String(s || '4+').match(/\d+/);
  return m ? Math.max(2, Math.min(6, parseInt(m[0], 10))) : 4;
}
function parseDmg(s) {
  const parts = String(s || '3/4').split('/').map(x => parseInt(x, 10) || 0);
  return { norm: parts[0] || 3, crit: parts[1] || parts[0] || 4 };
}
function parseWeaponRules(wrStr) {
  const s = String(wrStr || '').toLowerCase();
  const rangeM = s.match(/range\s*(\d+)/);
  const lethalM = s.match(/lethal\s*(\d)/);
  const pierceM = s.match(/piercing\s*(\d)/);
  const devM = s.match(/devastating\s*(\d)/);
  return {
    range: rangeM ? parseInt(rangeM[1], 10) : 0,
    silent: s.includes('silent'),
    lethal: lethalM ? parseInt(lethalM[1], 10) : 6,
    piercing: pierceM ? parseInt(pierceM[1], 10) : 0,
    piercingCrits: s.includes('piercing crits'),
    devastating: devM ? parseInt(devM[1], 10) : 0,
    balanced: s.includes('balanced'),
    ceaseless: s.includes('ceaseless'),
    relentless: s.includes('relentless'),
    brutal: s.includes('brutal'),
    shock: s.includes('shock'),
    rending: s.includes('rending'),
    stun: s.includes('stun'),
    toxic: s.includes('독성') || s.includes('toxic'),
    hot: s.includes('hot'),
    heavyType: s.includes('heavy (dash only)') ? 'dash_only' : (s.includes('heavy (reposition only)') ? 'reposition_only' : (/\bheavy\b/.test(s) ? 'heavy' : ''))
  };
}
function classifyDie(val, hitNeed, lethalNeed) {
  if (val >= lethalNeed) return 'crit';
  if (val >= hitNeed) return 'hit';
  return 'miss';
}

let pendingReturnToControl = null;

function openCombat(attackerId, mode, prefProfileName = '', teamKey = state.activeTeam, opts = {}) {
  const atkTeam = teamKey || state.activeTeam;
  const defTeam = atkTeam === 'my' ? 'enemy' : 'my';
  const attacker = getOp(attackerId, atkTeam);
  if (!attacker) return;

  const ws = getOpWeapons(attacker).filter(w => w.type === mode);
  const flatProfiles = [];
  ws.forEach(w => (w.profiles || []).forEach(p => flatProfiles.push(clone(p))));
  if (!flatProfiles.length) {
    toast(mode === 'ranged' ? '장착된 사격 무기가 없습니다.' : '장착된 근접 무기가 없습니다.');
    return;
  }

  let selIdx = 0;
  if (prefProfileName) {
    const found = flatProfiles.findIndex(p => p.name === prefProfileName);
    if (found >= 0) selIdx = found;
  }

  const aliveTargets = state.teams[defTeam].operatives.filter(o => o.currentWounds > 0);
  const firstTarget = aliveTargets.length ? aliveTargets[0] : null;
  const firstWr = parseWeaponRules(flatProfiles[selIdx].wr);
  const atkTags = attacker.statusTags || {};
  const defTags = (firstTarget && firstTarget.statusTags) || {};

  combat = {
    mode, atkTeam, defTeam, attackerId,
    targetId: firstTarget ? firstTarget.id : null,
    profiles: flatProfiles, selProfIdx: selIdx,
    cover: !!defTags.cover, obscured: false, midnightClad: false,
    closeRange: false, accurate1: false, vantage: !!atkTags.vantage,
    combatSupport: false, fearAura: !!(atkTags.aura || defTags.aura),
    shockBrutal: !!(firstWr.shock || firstWr.brutal), shockApplied: false,
    step: 1, atkDice: [], defDice: [], defRolled: false,
    finalDamage: 0, finalDmgInfo: null,
    defProfiles: [], defProfIdx: 0, defMeleeDice: [],
    meleeTurn: 'atk', meleeFirstTurn: 'atk',
    meleeAtkDmg: 0, meleeDefDmg: 0, meleeAtkNormHits: 0, meleeAtkCritHits: 0,
    meleeDmgBonus: 0, meleeLog: [],
    // 후차감 & 조종 창 자동 복귀 플래그
    fromControl: !!opts.fromControl,
    apCommitted: false,
    isFreeOverride: !!opts.isFreeOverride,
    usedGuard: !!opts.usedGuard,
    // 팩션 특성 보너스 누적
    defSvBonus: 0, defCritNeed: 6, extraCoverSaves: 0,
    pierceReduction: 0, extraPiercing: 0, extraDevastating: 0, defFreeReroll: 0
  };

  if (mode === 'melee' && firstTarget) loadDefMeleeProfiles(firstTarget);

  document.getElementById('cb-subtitle').textContent = mode === 'ranged' ? 'SHOOTING RESOLVER' : 'MELEE FIGHT RESOLVER';
  document.getElementById('cb-title').textContent = `${mode === 'ranged' ? '🔫 사격' : '⚔️ 근접'} · ${attacker.name}`;
  document.getElementById('modal-combat').classList.remove('hidden');
  renderCombat();
}

function loadDefMeleeProfiles(target) {
  const mws = getOpWeapons(target).filter(w => w.type === 'melee');
  const list = [];
  mws.forEach(w => (w.profiles || []).forEach(p => list.push(clone(p))));
  if (!list.length) list.push({ name:'맨손 반격', atk:3, hit:'4+', dmg:'2/3', wr:'-' });
  combat.defProfiles = list;
  combat.defProfIdx = 0;
}
function requestCloseCombatModal() {
  if (!combat) { closeCombatModal(); return; }
  const fc = combat.fromControl;
  const aid = combat.attackerId;
  const at = combat.atkTeam;
  if (!combat.apCommitted) {
    closeCombatModal();
    if (fc) openOpControlModal(aid, at, 'attack', true);
    toast('↩️ 공격 취소 (AP · 1회용 소모 없음)');
    return;
  }
  openChoiceModal(
    '⚠️ 전투가 진행 중입니다',
    '이미 공격 주사위를 굴려 AP가 소모되었습니다.\n피해를 적용하지 않고 전투 창을 닫을까요?',
    [
      { label: '🎲 전투 계속하기', cls: 'btn-cyan', onClick: () => {} },
      {
        label: '✕ 피해 미적용 후 닫기',
        cls: 'btn-ghost-red',
        onClick: () => {
          closeCombatModal();
          if (fc) openOpControlModal(aid, at, 'attack', true);
        }
      }
    ]
  );
}

function closeCombatModal() {
  document.getElementById('modal-combat').classList.add('hidden');
  const foot = document.getElementById('cb-foot');
  if (foot) { foot.innerHTML = ''; foot.classList.add('hidden'); }
  combat = null;
}

function manualCheckCombatAbilities(phase) {
  if (!combat) return;
  const isAtk = phase === 'attack';
  const tKey = isAtk ? combat.atkTeam : combat.defTeam;
  const op = getOp(isAtk ? combat.attackerId : combat.targetId, tKey);
  const target = getOp(isAtk ? combat.targetId : combat.attackerId, isAtk ? combat.defTeam : combat.atkTeam);
  const items = collectMatchingAbilities(tKey, op, phase, combat.mode, { target });
  if (!items.length) { toast('현재 조건에 해당하는 공격/방어 특성이 없습니다.'); return; }
  openAbilityConfirmQueue(items, { team: state.teams[tKey], teamKey: tKey, op, target }, () => renderCombat());
}

function renderCombat() {
  if (!combat) return;
  const body = document.getElementById('cb-body');
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  const prof = combat.profiles[combat.selProfIdx] || combat.profiles[0];
  const wr = parseWeaponRules(prof.wr);
  const isNpoDef = (combat.defTeam === 'enemy' && state.npoMode);
  const atkFaction = state.teams[combat.atkTeam].factionId;
  const defFaction = state.teams[combat.defTeam].factionId;

  const atkInjured = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj);
  const baseHit = parseHitVal(prof.hit);
  let effHit = baseHit + (atkInjured ? 1 : 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  effHit = Math.max(2, Math.min(6, effHit));

  const effAccurate = combat.mode === 'ranged' && (combat.vantage || (combat.closeRange && combat.accurate1));
  const effObscured = combat.mode === 'ranged' && (combat.obscured || combat.midnightClad);
  const rollAtkCount = Math.max(0, prof.atk - (effAccurate ? 1 : 0));

  const notices = [];
  if (atkInjured) notices.push(`⚠️ <b>공격자 부상</b>: 명중 요구치 +1 (${baseHit}+ → ${Math.min(6, baseHit+1)}+)`);
  if (combat.mode === 'melee' && combat.combatSupport) notices.push(`🤝 <b>아군 지원 / 돌격</b>: 공격자 명중 1 향상 → 최종 <b>${effHit}+</b>`);
  if (combat.mode === 'melee' && combat.fearAura) notices.push(`💀 <b>6" 이내 공포/디버프 오라</b>: 방어자 근접 명중 요구치 +1 악화`);
  if (combat.mode === 'melee' && (combat.shockBrutal || wr.shock || wr.brutal)) notices.push(`⚡ <b>돌격/충격 (Shock/Brutal)</b>: 치명 타격 시 상대 일반 성공 1개 제거 / 치명타로만 패리 가능`);
  if (combat.mode === 'ranged' && combat.vantage) notices.push(`⬆️ <b>고지대 (Vantage)</b>: Accurate 1 자동 적용`);
  if (combat.mode === 'ranged' && combat.midnightClad) notices.push(`🌑 <b>어둠의 장막</b>: 8" 초과 &amp; 중엄폐 1" 이내(또는 Vantage 아래) 시야 방해(Obscured) 자동 연동`);
  if (effObscured) notices.push(`🌫️ <b>시야 방해 (Obscured)</b>: 치명타→일반 강등 &amp; 일반 성공 1개 자동 제거`);
  if (combat.mode === 'ranged' && combat.cover) notices.push(`🛡️ <b>엄폐 (Cover)</b>: 방어자 일반 성공 ${1 + (combat.extraCoverSaves||0)}개 자동 확보`);
  if (wr.hot) notices.push(`🔥 <b>Hot (과열)</b>: 실패 주사위 과열 체크 주의`);

  const aliveTargets = state.teams[combat.defTeam].operatives.filter(o => o.currentWounds > 0);
  let html = '';

  if (combat.mode === 'ranged') {
    const concealWarn = attacker.order === 'conceal' && !wr.silent;
    const rangeTxt = wr.range > 0
      ? `<b style="color:var(--orange);">📏 사거리 제한 ${wr.range}" 이내!</b>`
      : `<b>📏 사거리 무제한</b>`;
    html += `
    <div class="cond-check-box ${concealWarn ? 'danger' : ''}">
      <div class="cond-check-title" style="${concealWarn ? 'color:#fca5a5;' : ''}">
        ${concealWarn ? '⚠️ 사격 전 필수 확인 (은신 오더 주의!)' : '📏 사격 거리 · 시야(LOS) 체크'}
      </div>
      <div style="font-size:11px;color:#e2e8f0;line-height:1.45;">
        <div>• ${rangeTxt} · <b>시야(LOS) 확보</b> &amp; <b>적 통제 범위(1") 밖</b> 확인</div>
        ${concealWarn ? `<div style="color:#fca5a5;font-weight:800;margin-top:2px;">• ⚠️ 은신(Conceal) 오더입니다! Silent 무기가 아니면 사격 불가</div>` : ''}
      </div>
    </div>`;
  } else {
    html += `
    <div class="cond-check-box">
      <div class="cond-check-title">⚔️ 근접 거리 (통제 범위) 체크</div>
      <div style="font-size:11px;color:#fde68a;">• 타겟이 <b>통제 범위(1") 이내</b> &amp; <b>시야(LOS) 확보</b> 상태인지 확인하세요.</div>
    </div>`;
  }

  if (attacker.isRedTerror || (target && target.isRedTerror)) {
    const rtRef = attacker.isRedTerror ? attacker : target;
    html += `
    <div class="cond-check-box danger">
      <div class="cond-check-title" style="color:#fca5a5;">🦂 공포의 적 (Fearsome Foe) 특수 경고</div>
      <div style="font-size:11px;color:#fecaca;line-height:1.45;">
        <div>• <b>세로 6" 통제</b> · <b>3" 미만 엄폐/시야방해 무시</b></div>
        ${attacker.isRedTerror && rtRef.rtMode === 'lurk' ? `<div style="color:var(--orange);font-weight:800;">• ⚠️ 현재 LURK 모드입니다! 선공 사격/근접 불가</div>` : ''}
      </div>
    </div>`;
  }

  html += `
  <div class="card space-y-2" style="padding:10px;">
    <div class="grid-2">
      <div>
        <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">공격 무기</div>
        <select onchange="combat.selProfIdx=parseInt(this.value,10);combat.step=1;combat.atkDice=[];renderCombat();" style="min-height:36px;font-size:12px;">
          ${combat.profiles.map((p,i) => `<option value="${i}" ${i===combat.selProfIdx?'selected':''}>${esc(p.name)} (${p.atk}A ${p.hit} ${p.dmg})</option>`).join('')}
        </select>
      </div>
      <div>
        <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">타겟 (${isNpoDef?'🤖 NPO':'상대 모델'})</div>
        <select onchange="onCombatTargetChange(this.value)" style="min-height:36px;font-size:12px;">
          ${aliveTargets.length ? aliveTargets.map(o => `<option value="${o.id}" ${o.id===combat.targetId?'selected':''}>${esc(o.name)} (${o.currentWounds}/${o.maxWounds}W, SV ${o.sv})</option>`).join('') : '<option value="">생존 타겟 없음</option>'}
        </select>
      </div>
    </div>
    ${prof.wr && prof.wr !== '-' ? `<div><div style="font-size:10px;color:var(--muted);">무기 특수 규칙 (터치하여 설명 확인)</div>${renderWeaponRuleChipsHtml(prof.wr)}</div>` : ''}

    <div style="border-top:1px solid var(--border);padding-top:8px;">
      <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;margin-bottom:6px;">📍 거리 · 위치 · 전술 조건 스위치</div>
      ${combat.mode === 'ranged' ? `
        <div class="tactical-chips">
          <button class="t-chip ${combat.cover?'active-cyan':''}" onclick="toggleCombatOpt('cover')">🛡️ 엄폐 (Cover)</button>
          <button class="t-chip ${combat.obscured?'active-orange':''}" onclick="toggleCombatOpt('obscured')">🌫️ 시야 방해 (Obscured)</button>
          <button class="t-chip ${combat.midnightClad?'active-purple':''} ${defFaction==='nemesis_claw'?'faction-ring':''}" onclick="toggleCombatOpt('midnightClad')">🌑 8" 초과·어둠의 장막</button>
          <button class="t-chip ${combat.closeRange?'active-orange':''}" onclick="toggleCombatOpt('closeRange')">🎯 6" 이내 (근거리)</button>
          <button class="t-chip ${combat.vantage?'active-cyan':''}" onclick="toggleCombatOpt('vantage')">⬆️ 고지대 (Vantage)</button>
          ${combat.closeRange && !combat.vantage ? `<button class="t-chip ${combat.accurate1?'active-cyan':''}" onclick="toggleCombatOpt('accurate1')">✓ Accurate 1</button>` : ''}
        </div>
      ` : `
        <div class="tactical-chips">
          <button class="t-chip ${combat.combatSupport?'active-cyan':''}" onclick="toggleCombatOpt('combatSupport')">🤝 아군 지원 (명중+1)</button>
          <button class="t-chip ${combat.fearAura?'active-purple':''}" onclick="toggleCombatOpt('fearAura')">💀 6" 공포/디버프 오라</button>
          <button class="t-chip ${combat.shockBrutal?'active-orange':''}" onclick="toggleCombatOpt('shockBrutal')">⚡ 돌격/충격 (Shock/Brutal)</button>
        </div>
      `}
    </div>
  </div>`;

  if (notices.length) {
    html += `<div class="rule-alert space-y-1"><div style="font-weight:900;color:var(--orange);font-size:11px;">⚡ 적용 중인 전술 규칙</div>${notices.map(n => `<div style="font-size:11px;line-height:1.35;">${n}</div>`).join('')}</div>`;
  }

  html += `<div class="cb-dice-split">
  <div class="card" style="padding:12px;">
    <div class="flex items-center justify-between gap-1 mb-2">
      <span style="font-weight:800;font-size:13px;">1. 공격 굴림 (${rollAtkCount}D6${effAccurate?' + 자동1':''} · ${effHit}+)</span>
      <div class="flex gap-1">
        <button class="btn btn-xs btn-ghost-orange" onclick="manualCheckCombatAbilities('attack')">⚡ 공격 특성</button>
        <button class="btn btn-xs btn-orange" onclick="rollCombatAttack()">🎲 공격 굴리기</button>
      </div>
    </div>
    ${combat.atkDice.length ? `
      <div class="dice-row">
        ${combat.atkDice.map((d, i) => `
          <div class="die ${d.auto?'die-auto':('die-'+d.res)} ${d.rerolled?'die-rerolled':''} die-anim" style="${d.discarded?'opacity:0.32;text-decoration:line-through;':''}" onclick="${d.auto?'':`rerollAttackDie(${i})`}">
            <span>${d.auto?'✓':d.val}</span>
            <span class="die-tag">${d.discarded?'제거':(d.auto?'AUTO':(d.res==='crit'?'CRIT':(d.res==='hit'?'HIT':'MISS')))}</span>
          </div>
        `).join('')}
      </div>
      <div class="text-center" style="font-size:11px;color:var(--muted);">주사위를 탭해 개별 리롤 (Balanced/Ceaseless/Relentless)</div>
      <div class="flex justify-center gap-2 mt-2" style="flex-wrap:wrap;">
        ${wr.ceaseless ? `<button class="btn btn-xs btn-ghost-cyan" onclick="rerollCeaseless()">↻ Ceaseless (1 전부 리롤)</button>` : ''}
        <button class="btn btn-xs btn-ghost-orange" onclick="cpRerollAttack()">↻ 지휘 리롤 (-1 CP)</button>
      </div>
    ` : `<div class="text-center" style="font-size:12px;color:var(--dim);padding:10px;">[공격 굴리기]를 눌러 주사위를 굴리세요.</div>`}
  </div>`;

  if (combat.atkDice.length > 0 && target) {
    const activeAtk = combat.atkDice.filter(d => !d.discarded);
    const atkCrits = activeAtk.filter(d => d.res === 'crit').length;
    const atkHits = activeAtk.filter(d => d.res === 'hit').length;
    const effDev = wr.devastating + (combat.extraDevastating || 0);
    const devDamage = effDev > 0 ? atkCrits * effDev : 0;

    if (combat.mode === 'ranged') {
      const rawPierce = wr.piercing + (wr.piercingCrits && atkCrits > 0 ? 1 : 0) + (combat.extraPiercing || 0);
      const pierceTotal = Math.max(0, rawPierce - (combat.pierceReduction || 0));
      const coverAuto = combat.cover ? 1 + (combat.extraCoverSaves || 0) : 0;
      const defCount = Math.max(0, 3 - pierceTotal - (combat.cover ? 1 : 0));
      const effSv = Math.max(2, parseHitVal(target.sv) - (combat.defSvBonus || 0));

      html += `
      <div class="card" style="padding:12px;">
        <div class="flex items-center justify-between gap-1 mb-2">
          <span style="font-weight:800;font-size:13px;">2. 방어 굴림 (${defCount}D6${coverAuto?` + 엄폐${coverAuto}`:''} · SV ${effSv}+)</span>
          <div class="flex gap-1">
            <button class="btn btn-xs btn-ghost-cyan" onclick="manualCheckCombatAbilities('defense')">⚡ 방어 특성</button>
            ${isNpoDef
              ? `<button class="btn btn-xs btn-cyan" onclick="triggerCombatDefense(true)">🤖 NPO 방어</button>`
              : `<button class="btn btn-xs btn-emerald" onclick="triggerCombatDefense(false)">🛡️ 방어 굴리기</button>`
            }
          </div>
        </div>
        ${combat.defRolled ? `
          <div class="dice-row">
            ${Array.from({length:coverAuto}).map(() => `<div class="die die-auto"><span>✓</span><span class="die-tag">엄폐</span></div>`).join('')}
            ${combat.defDice.map((d, i) => `
              <div class="die die-${d.res} ${d.rerolled?'die-rerolled':''} die-anim" onclick="rerollDefenseDie(${i})">
                <span>${d.val}</span>
                <span class="die-tag">${d.res==='crit'?'CRIT':(d.res==='hit'?'SAVE':'FAIL')}</span>
              </div>
            `).join('')}
          </div>
          ${!isNpoDef ? `<div class="text-center mt-1"><button class="btn btn-xs btn-ghost-orange" onclick="cpRerollDefense()">↻ 방어자 지휘 리롤 (-1 CP)</button></div>` : ''}
          <div class="rule-alert-cyan mt-3 text-center">
            <div style="font-size:11px;color:var(--muted);">최종 관통 데미지 (모탈 운드 ${devDamage} 포함)</div>
            <div class="mono" style="font-size:24px;font-weight:900;color:var(--red);margin:4px 0;">${combat.finalDamage} DMG</div>
          </div>
        ` : `<div class="text-center" style="font-size:12px;color:var(--dim);padding:10px;">유효 공격 성공: 치명타 ${atkCrits} / 일반 ${atkHits}${devDamage?` (모탈 ${devDamage})`:''}</div>`}
      </div>`;
    } else {
      html += renderMeleeClashSection(target, prof, wr, isNpoDef);
    }
  }
  html += `</div>`;

  body.innerHTML = html;

  // 하단 고정 바 (cb-foot): 모바일 한 손 엄지로 바로 피해 적용 / 공격 굴림 가능
  const footEl = document.getElementById('cb-foot');
  if (footEl) {
    if (!combat.atkDice.length) {
      footEl.innerHTML = `<button class="btn btn-orange w-full" style="min-height:46px;font-size:14px;" onclick="rollCombatAttack()">🎲 ${combat.mode==='ranged'?'사격':'근접'} 공격 주사위 굴리기${combat.fromControl && !combat.apCommitted ? (combat.isFreeOverride ? ' (무료)' : (combat.usedGuard ? ' (경계 소모)' : ' (-1 AP 차감)')) : ''}</button>`;
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'ranged' && combat.defRolled && target) {
      footEl.innerHTML = `<button class="btn btn-red w-full" style="min-height:46px;font-size:14px;" onclick="applyCombatDamage()">💥 ${esc(target.name)}에게 ${combat.finalDamage} DMG 적용 완료</button>`;
      footEl.classList.remove('hidden');
    } else if (combat.mode === 'melee' && combat.defMeleeDice.length > 0 && target) {
      footEl.innerHTML = `<button class="btn btn-red w-full" style="min-height:46px;font-size:14px;" onclick="applyMeleeDamage()">⚔️ 근접 격돌 결과 적용 (타겟 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg})</button>`;
      footEl.classList.remove('hidden');
    } else {
      footEl.innerHTML = '';
      footEl.classList.add('hidden');
    }
  }
}

function renderMeleeClashSection(target, prof, wr, isNpoDef) {
  if (!combat.defProfiles.length) loadDefMeleeProfiles(target);
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const defInj = target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj);
  const defHitNeed = Math.min(6, parseHitVal(dProf.hit) + (defInj ? 1 : 0) + (combat.fearAura ? 1 : 0));

  const atkRem = combat.atkDice.filter(d => !d.used && d.res !== 'miss');
  const defRem = combat.defMeleeDice.filter(d => !d.used && d.res !== 'miss');
  const finished = combat.defMeleeDice.length > 0 && atkRem.length === 0 && defRem.length === 0;

  return `
  <div class="card space-y-2" style="padding:12px;">
    <div class="flex items-center justify-between gap-2">
      <span style="font-weight:800;font-size:13px;">2. 방어자 근접 반격 (${dProf.atk}D6 · ${defHitNeed}+)</span>
      <div class="flex gap-1">
        <button class="btn btn-xs btn-ghost-cyan" onclick="manualCheckCombatAbilities('defense')">⚡ 방어 특성</button>
        <button class="btn btn-xs btn-emerald" onclick="triggerMeleeDefense()">⚔️ 반격 굴림</button>
      </div>
    </div>
    <select onchange="combat.defProfIdx=parseInt(this.value,10);combat.defMeleeDice=[];renderCombat();" style="min-height:34px;font-size:11px;">
      ${combat.defProfiles.map((p,i) => `<option value="${i}" ${i===combat.defProfIdx?'selected':''}>${esc(p.name)} (${p.atk}A ${p.hit} ${p.dmg})</option>`).join('')}
    </select>

    ${combat.defMeleeDice.length ? `
      <div class="dice-row">
        ${combat.defMeleeDice.map(d => `
          <div class="die die-${d.res} die-anim" style="${d.used?'opacity:0.28;':''}">
            <span>${d.val}</span>
            <span class="die-tag">${d.used?'사용':(d.res==='crit'?'CRIT':(d.res==='hit'?'HIT':'MISS'))}</span>
          </div>
        `).join('')}
      </div>

      <div class="rule-alert-cyan space-y-2">
        <div class="flex items-center justify-between">
          <span style="font-size:11px;font-weight:800;">
            ${finished ? '✅ 격돌 완료' : (combat.meleeTurn === 'atk' ? '🔥 공격자 차례' : (isNpoDef ? '🤖 NPO 차례' : '🛡️ 방어자 차례'))}
          </span>
          <span class="mono" style="font-size:11px;">공격자 피해:${combat.meleeDefDmg} / 타겟 피해:${combat.meleeAtkDmg}</span>
        </div>

        ${!finished ? (
          combat.meleeTurn === 'def' && isNpoDef
            ? `<button class="btn btn-cyan w-full btn-sm" onclick="npoMeleeStep()">🤖 NPO 자동 대응 실행</button>`
            : `<div class="grid-2">
                <button class="btn btn-orange btn-sm" onclick="meleeAction('strike')">⚔️ 타격 (Strike)</button>
                <button class="btn btn-cyan btn-sm" onclick="meleeAction('parry')">🛡️ 패리 (Parry)</button>
              </div>`
        ) : ''}

        ${combat.meleeLog.length ? `<div style="max-height:76px;overflow-y:auto;font-size:11px;color:#cbd5e1;border-top:1px solid var(--border);padding-top:6px;">${combat.meleeLog.map(l => `<div>• ${esc(l)}</div>`).join('')}</div>` : ''}

        <button class="btn btn-red w-full mt-2" onclick="applyMeleeDamage()">💥 누적 피해 일괄 적용 (타겟 -${combat.meleeAtkDmg} / 공격자 -${combat.meleeDefDmg})</button>
      </div>
    ` : `<div class="text-center" style="font-size:12px;color:var(--dim);padding:8px;">[반격 굴림]을 눌러 근접 격돌을 시작하세요.</div>`}
  </div>`;
}

function onCombatTargetChange(newId) {
  combat.targetId = newId;
  const t = getOp(newId, combat.defTeam);
  if (t && t.statusTags) combat.cover = !!t.statusTags.cover;
  if (combat.mode === 'melee' && t) loadDefMeleeProfiles(t);
  combat.step = 1; combat.atkDice = []; combat.defMeleeDice = [];
  renderCombat();
}
function toggleCombatOpt(key) {
  combat[key] = !combat[key];
  if (combat.atkDice.length > 0 && combat.mode === 'ranged') {
    applyObscuredModifier();
    if (combat.defRolled) calcShootingDamage();
  }
  renderCombat();
}
function applyObscuredModifier() {
  const effObscured = combat.mode === 'ranged' && (combat.obscured || combat.midnightClad);
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const atkInj = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj);
  const effHit = Math.min(6, parseHitVal(prof.hit) + (atkInj ? 1 : 0));

  combat.atkDice.forEach(d => {
    d.discarded = false;
    if (!d.auto) {
      d.res = classifyDie(d.val, effHit, wr.lethal);
      if (effObscured && d.res === 'crit') d.res = 'hit';
    }
  });
  if (effObscured) {
    const hitDie = combat.atkDice.find(d => d.res === 'hit' && !d.discarded);
    if (hitDie) hitDie.discarded = true;
  }
}

function rollCombatAttack() {
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const target = combat.targetId ? getOp(combat.targetId, combat.defTeam) : null;
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);

  // 후차감 확정: 실제로 공격 주사위를 굴리는 순간 AP · Limited · Guard · Heavy 상태 차감!
  if (!combat.apCommitted && attacker) {
    ensureOpStatusFields(attacker);
    const lim = getWeaponRemUses(attacker, prof);
    if (lim && lim.rem <= 0) {
      toastWarn(`⚠️ '${prof.name}'은(는) 사용 횟수를 모두 소진했습니다!`);
      return;
    }
    pushUndo(`${attacker.name} ${combat.mode === 'ranged' ? '사격' : '근접'}`);
    if (lim) {
      attacker.limitedUsed[prof.name] = (attacker.limitedUsed[prof.name] || 0) + 1;
    }
    if (combat.fromControl) {
      const rem = getRemAp(attacker);
      if (combat.usedGuard) {
        attacker.statusTags.guard = false;
        toast('👁️ 경계(Guard) 인터럽트 공격 발동! 경계 해제됨');
      } else if (!combat.isFreeOverride && rem >= 1) {
        attacker.remAp = rem - 1;
      }
      if (!Array.isArray(attacker.actionsUsed)) attacker.actionsUsed = [];
      attacker.actionsUsed.push(combat.mode === 'ranged' ? '사격' : '근접');
      if (combat.mode === 'ranged' && wr.heavyType) {
        attacker.heavyShotType = wr.heavyType;
      }
      state.inProgressOp = { teamKey: combat.atkTeam, opId: attacker.id };
    }
    combat.apCommitted = true;
    saveState();
    renderTracker();
  }
  const atkInj = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj);
  let effHit = parseHitVal(prof.hit) + (atkInj ? 1 : 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  effHit = Math.max(2, Math.min(6, effHit));

  const effAccurate = combat.mode === 'ranged' && (combat.vantage || (combat.closeRange && combat.accurate1));
  const rollCount = Math.max(0, prof.atk - (effAccurate ? 1 : 0));

  combat.atkDice = [];
  if (effAccurate) combat.atkDice.push({ val:6, res:'hit', rerolled:false, used:false, auto:true, discarded:false });
  for (let i = 0; i < rollCount; i++) {
    const v = rollD6();
    combat.atkDice.push({ val:v, res:classifyDie(v, effHit, wr.lethal), rerolled:false, used:false, auto:false, discarded:false });
  }
  if (combat.mode === 'ranged') applyObscuredModifier();

  combat.defRolled = false; combat.defDice = []; combat.defMeleeDice = [];
  combat.meleeAtkDmg = 0; combat.meleeDefDmg = 0; combat.meleeAtkNormHits = 0; combat.meleeAtkCritHits = 0;
  combat.meleeDmgBonus = 0; combat.meleeLog = []; combat.meleeTurn = 'atk'; combat.meleeFirstTurn = 'atk';
  combat.shockApplied = false;
  combat.defSvBonus = 0; combat.defCritNeed = 6; combat.extraCoverSaves = 0;
  combat.pierceReduction = 0; combat.extraPiercing = 0; combat.extraDevastating = 0; combat.defFreeReroll = 0;
  renderCombat();

  // 요구사항 ④: 공격 특성 자동 발동 확인 팝업!
  const atkItems = collectMatchingAbilities(combat.atkTeam, attacker, 'attack', combat.mode, { target });
  if (atkItems.length) {
    openAbilityConfirmQueue(atkItems, { team: state.teams[combat.atkTeam], teamKey: combat.atkTeam, op: attacker, target }, () => {
      if (combat) renderCombat();
    });
  }
}

function rerollAttackDie(idx) {
  if (!combat || (combat.atkDice[idx] && combat.atkDice[idx].auto)) return;
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const atkInj = attacker.currentWounds < (attacker.maxWounds / 2) && !(attacker.triggers && attacker.triggers.ignoreInj);
  let effHit = parseHitVal(prof.hit) + (atkInj ? 1 : 0);
  if (combat.mode === 'melee' && combat.combatSupport) effHit -= 1;
  effHit = Math.max(2, Math.min(6, effHit));

  const v = rollD6();
  combat.atkDice[idx] = { val:v, res:classifyDie(v, effHit, wr.lethal), rerolled:true, used:false, auto:false, discarded:false };
  if (combat.mode === 'ranged') applyObscuredModifier();
  if (combat.defRolled) calcShootingDamage();
  renderCombat();
}
function rerollCeaseless() {
  let cnt = 0;
  combat.atkDice.forEach((d, i) => { if (!d.auto && d.val === 1) { rerollAttackDie(i); cnt++; } });
  if (!cnt) toast('눈이 1인 주사위가 없습니다.');
}
function cpRerollAttack() {
  const team = state.teams[combat.atkTeam];
  if (team.cp <= 0) { toast('CP가 부족합니다.'); return; }
  const idx = combat.atkDice.findIndex(d => !d.auto && d.res === 'miss');
  if (idx < 0) { toast('리롤할 실패 주사위가 없습니다.'); return; }
  team.cp -= 1; saveState(); renderTracker(); rerollAttackDie(idx);
  toast('지휘 리롤(-1 CP) 적용!');
}

function triggerCombatDefense(isNpo) {
  if (!combat) return;
  const target = getOp(combat.targetId, combat.defTeam);
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const defItems = collectMatchingAbilities(combat.defTeam, target, 'defense', 'ranged', { attacker });
  if (defItems.length) {
    openAbilityConfirmQueue(defItems, { team: state.teams[combat.defTeam], teamKey: combat.defTeam, op: target, attacker }, () => {
      if (combat) rollCombatDefense(isNpo);
    });
  } else {
    rollCombatDefense(isNpo);
  }
}

function rollCombatDefense(isNpo) {
  const target = getOp(combat.targetId, combat.defTeam);
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const activeAtk = combat.atkDice.filter(d => !d.discarded);
  const atkCrits = activeAtk.filter(d => d.res === 'crit').length;
  const rawPierce = wr.piercing + (wr.piercingCrits && atkCrits > 0 ? 1 : 0) + (combat.extraPiercing || 0);
  const pierceTotal = Math.max(0, rawPierce - (combat.pierceReduction || 0));
  const defCount = Math.max(0, 3 - pierceTotal - (combat.cover ? 1 : 0));
  const svNeed = Math.max(2, parseHitVal(target.sv) - (combat.defSvBonus || 0));
  const critNeed = combat.defCritNeed || 6;

  combat.defDice = [];
  for (let i = 0; i < defCount; i++) {
    const v = rollD6();
    combat.defDice.push({ val:v, res:classifyDie(v, svNeed, critNeed), rerolled:false });
  }
  combat.defRolled = true;
  calcShootingDamage();
  renderCombat();
  if (isNpo) toast('🤖 NPO 자동 방어 완료');
}

function rerollDefenseDie(idx) {
  const target = getOp(combat.targetId, combat.defTeam);
  const svNeed = Math.max(2, parseHitVal(target.sv) - (combat.defSvBonus || 0));
  const critNeed = combat.defCritNeed || 6;
  const v = rollD6();
  combat.defDice[idx] = { val:v, res:classifyDie(v, svNeed, critNeed), rerolled:true };
  calcShootingDamage();
  renderCombat();
}
function cpRerollDefense() {
  const team = state.teams[combat.defTeam];
  if (team.cp <= 0) { toast('방어자 CP가 부족합니다.'); return; }
  const idx = combat.defDice.findIndex(d => d.res === 'miss');
  if (idx < 0) { toast('리롤할 방어 실패 주사위가 없습니다.'); return; }
  team.cp -= 1; saveState(); renderTracker(); rerollDefenseDie(idx);
  toast('방어자 지휘 리롤(-1 CP) 적용!');
}

function calcShootingDamage() {
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof.wr);
  const dmg = parseDmg(prof.dmg);

  const activeAtk = combat.atkDice.filter(d => !d.discarded);
  let aCrit = activeAtk.filter(d => d.res === 'crit').length;
  let aHit = activeAtk.filter(d => d.res === 'hit').length;
  let dCrit = combat.defDice.filter(d => d.res === 'crit').length;
  let dHit = combat.defDice.filter(d => d.res === 'hit').length + (combat.cover ? 1 + (combat.extraCoverSaves || 0) : 0);

  const effDev = wr.devastating + (combat.extraDevastating || 0);
  const devDamage = effDev > 0 ? aCrit * effDev : 0;

  const cBlock = Math.min(aCrit, dCrit);
  aCrit -= cBlock; dCrit -= cBlock;
  const cBlockNorm = Math.min(aHit, dCrit);
  aHit -= cBlockNorm; dCrit -= cBlockNorm;

  while (dHit > 0 && (aCrit > 0 || aHit > 0)) {
    if (aCrit > 0 && dHit >= 2 && dmg.crit > dmg.norm) { aCrit -= 1; dHit -= 2; }
    else if (aHit > 0) { aHit -= 1; dHit -= 1; }
    else if (aCrit > 0 && dHit >= 2) { aCrit -= 1; dHit -= 2; }
    else break;
  }

  combat.finalDamage = devDamage + (aCrit * dmg.crit) + (aHit * dmg.norm);
  combat.finalDmgInfo = { normalHits: aHit, critHits: aCrit, normDmgVal: dmg.norm, critDmgVal: dmg.crit, devDamage };
}

function tryReturnToOpControl(info) {
  if (!info) return;
  const trHidden = document.getElementById('modal-trigger').classList.contains('hidden');
  const acHidden = document.getElementById('modal-ability-confirm').classList.contains('hidden');
  if (!trHidden || !acHidden) {
    pendingReturnToControl = info;
    return;
  }
  pendingReturnToControl = null;
  const op = getOp(info.opId, info.teamKey);
  if (op && op.currentWounds > 0 && op.ready && !isTeamTurnLocked(info.teamKey)) {
    openOpControlModal(op.id, info.teamKey, getRemAp(op) > 0 ? 'move' : 'attack', true);
  }
}

function applyCombatDamage() {
  const atkTeam = combat.atkTeam;
  const atkId = combat.attackerId;
  const defTeam = combat.defTeam;
  const targetId = combat.targetId;
  const dmg = combat.finalDamage;
  const dmgInfo = combat.finalDmgInfo;
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof && prof.wr);
  const atkCrits = combat.atkDice.filter(d => !d.discarded && d.res === 'crit').length;
  const returnInfo = combat.fromControl ? { teamKey: atkTeam, opId: atkId } : null;
  const atkOp = getOp(atkId, atkTeam);
  const tgt = getOp(targetId, defTeam);
  addBattleLog(`🔫 [${atkOp?atkOp.name:'공격자'}] ${prof?prof.name:'사격'} → ${tgt?tgt.name:'타겟'} (${dmg} DMG)`);
  closeCombatModal();

  if (tgt) {
    ensureOpStatusFields(tgt);
    if (wr.stun && atkCrits > 0) {
      tgt.statusTags.stunned = true;
      tgt.remAp = Math.min(getMaxAp(tgt), getRemAp(tgt));
      saveState();
      toast(`💫 기절(Stun) 자동 적용! ${tgt.name} 다음 활성화 끝까지 APL -1`);
    }
    if (wr.toxic && dmg > 0) {
      tgt.statusTags.poisoned = true;
      saveState();
    }
  }
  if (returnInfo) pendingReturnToControl = returnInfo;
  if (dmg > 0) {
    applyDamageWithTriggers(defTeam, targetId, dmg, 0, dmgInfo);
    setTimeout(() => { if (pendingReturnToControl) tryReturnToOpControl(pendingReturnToControl); }, 80);
  } else {
    renderTracker();
    if (!(wr.stun && atkCrits > 0)) toast('🛡️ 모든 공격을 방어했습니다! (0 피해)');
    tryReturnToOpControl(returnInfo);
  }
}

function triggerMeleeDefense() {
  if (!combat) return;
  const target = getOp(combat.targetId, combat.defTeam);
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const defItems = collectMatchingAbilities(combat.defTeam, target, 'defense', 'melee', { attacker });
  if (defItems.length) {
    openAbilityConfirmQueue(defItems, { team: state.teams[combat.defTeam], teamKey: combat.defTeam, op: target, attacker }, () => {
      if (combat) rollMeleeDefense();
    });
  } else {
    rollMeleeDefense();
  }
}

function rollMeleeDefense() {
  const target = getOp(combat.targetId, combat.defTeam);
  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const wr = parseWeaponRules(dProf.wr);
  const defInj = target.currentWounds < (target.maxWounds / 2) && !(target.triggers && target.triggers.ignoreInj);
  const effHit = Math.min(6, parseHitVal(dProf.hit) + (defInj ? 1 : 0) + (combat.fearAura ? 1 : 0));

  combat.defMeleeDice = [];
  for (let i = 0; i < dProf.atk; i++) {
    const v = rollD6();
    combat.defMeleeDice.push({ val:v, res:classifyDie(v, effHit, wr.lethal), used:false });
  }
  combat.meleeTurn = combat.meleeFirstTurn || 'atk';
  renderCombat();
}

function meleeAction(type) {
  const isAtk = combat.meleeTurn === 'atk';
  const myDice = isAtk ? combat.atkDice : combat.defMeleeDice;
  const oppDice = isAtk ? combat.defMeleeDice : combat.atkDice;
  const prof = isAtk ? combat.profiles[combat.selProfIdx] : combat.defProfiles[combat.defProfIdx];
  const atkWr = parseWeaponRules(combat.profiles[combat.selProfIdx].wr);
  const dmg = parseDmg(prof.dmg);
  const bonus = isAtk ? (combat.meleeDmgBonus || 0) : 0;

  let pick = myDice.find(d => !d.used && d.res === 'crit') || myDice.find(d => !d.used && d.res === 'hit');
  if (!pick) { combat.meleeTurn = isAtk ? 'def' : 'atk'; renderCombat(); return; }

  if (type === 'strike') {
    pick.used = true;
    const dealt = (pick.res === 'crit' ? dmg.crit : dmg.norm) + bonus;
    if (isAtk) {
      combat.meleeAtkDmg += dealt;
      if (pick.res === 'crit') combat.meleeAtkCritHits += 1;
      else combat.meleeAtkNormHits += 1;
    } else {
      combat.meleeDefDmg += dealt;
    }
    combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 타격(${pick.res==='crit'?'치명':'일반'}) → ${dealt} DMG`);

    if (isAtk && pick.res === 'crit' && !combat.shockApplied && (combat.shockBrutal || atkWr.shock)) {
      const oppNorm = oppDice.find(d => !d.used && d.res === 'hit');
      if (oppNorm) { oppNorm.used = true; combat.shockApplied = true; combat.meleeLog.unshift('⚡ 충격(Shock) 발동! 상대 일반 성공 1개 제거'); }
    }

    const atkOp = getOp(combat.attackerId, combat.atkTeam);
    const defOp = getOp(combat.targetId, combat.defTeam);
    if (isAtk && atkOp && atkOp.isRedTerror && defOp && pick.res === 'crit' && String(prof.wr || '').toLowerCase().includes('swallow whole')) {
      combat.meleeLog.unshift('🩸 통째로 삼키기(Swallow Whole) 판정 발동!');
      const nextTurnTmp = isAtk ? 'def' : 'atk';
      const nextDiceTmp = nextTurnTmp === 'atk' ? combat.atkDice : combat.defMeleeDice;
      combat.meleeTurn = nextDiceTmp.some(d => !d.used && d.res !== 'miss') ? nextTurnTmp : combat.meleeTurn;
      renderCombat();
      openSwallowWholePopup(atkOp.id, defOp.id, Math.max(0, defOp.currentWounds - combat.meleeAtkDmg));
      return;
    }
  } else {
    const brutalActive = !isAtk && (combat.shockBrutal || atkWr.brutal);
    if (brutalActive && pick.res !== 'crit') {
      const critPick = myDice.find(d => !d.used && d.res === 'crit');
      if (!critPick) { toast('⚠️ Brutal 공격은 치명타로만 패리할 수 있습니다!'); return; }
      pick = critPick;
    }
    let oppTarget = pick.res === 'crit'
      ? (oppDice.find(d => !d.used && d.res === 'crit') || oppDice.find(d => !d.used && d.res === 'hit'))
      : oppDice.find(d => !d.used && d.res === 'hit');
    if (!oppTarget) { toast('패리할 수 있는 상대 주사위가 없습니다. 타격(Strike)을 선택하세요.'); return; }
    pick.used = true;
    oppTarget.used = true;
    combat.meleeLog.unshift(`${isAtk?'공격자':'방어자'} 패리(${pick.res==='crit'?'치명':'일반'})로 상대 ${oppTarget.res==='crit'?'치명타':'일반 성공'} 상쇄`);
  }

  const nextTurn = isAtk ? 'def' : 'atk';
  const nextDice = nextTurn === 'atk' ? combat.atkDice : combat.defMeleeDice;
  combat.meleeTurn = nextDice.some(d => !d.used && d.res !== 'miss') ? nextTurn : combat.meleeTurn;
  renderCombat();
}

function npoMeleeStep() {
  if (!combat || combat.meleeTurn !== 'def') return;
  const target = getOp(combat.targetId, combat.defTeam);
  const attacker = getOp(combat.attackerId, combat.atkTeam);
  const atkRem = combat.atkDice.filter(d => !d.used && d.res !== 'miss');
  const defRem = combat.defMeleeDice.filter(d => !d.used && d.res !== 'miss');
  if (!defRem.length) { combat.meleeTurn = 'atk'; renderCombat(); return; }

  const dProf = combat.defProfiles[combat.defProfIdx] || combat.defProfiles[0];
  const dmg = parseDmg(dProf.dmg);
  const estAtkHp = attacker ? Math.max(0, attacker.currentWounds - combat.meleeDefDmg) : 99;
  const estDefHp = target ? Math.max(0, target.currentWounds - combat.meleeAtkDmg) : 99;
  const bestDie = defRem.find(d => d.res === 'crit') || defRem[0];
  const canKill = (bestDie.res === 'crit' ? dmg.crit : dmg.norm) >= estAtkHp;
  const atkWr = parseWeaponRules(combat.profiles[combat.selProfIdx].wr);
  const brutalActive = combat.shockBrutal || atkWr.brutal;
  const canParry = atkRem.some(d => (bestDie.res === 'crit' ? true : (!brutalActive && d.res === 'hit')));

  if (canKill || (target && target.aiType === '돌격형') || !canParry || estDefHp > 6) meleeAction('strike');
  else meleeAction('parry');
}

function applyMeleeDamage() {
  const atkTeam = combat.atkTeam;
  const defTeam = combat.defTeam;
  const atkId = combat.attackerId;
  const defId = combat.targetId;
  const toDef = combat.meleeAtkDmg;
  const toAtk = combat.meleeDefDmg;
  const prof = combat.profiles[combat.selProfIdx];
  const wr = parseWeaponRules(prof && prof.wr);
  const atkCrits = combat.meleeAtkCritHits;
  const dmg = parseDmg(prof.dmg);
  const defDmgInfo = { normalHits: combat.meleeAtkNormHits, critHits: combat.meleeAtkCritHits, normDmgVal: dmg.norm, critDmgVal: dmg.crit, devDamage: 0 };
  const returnInfo = combat.fromControl ? { teamKey: atkTeam, opId: atkId } : null;
  const atkOp = getOp(atkId, atkTeam);
  const defTarget = getOp(defId, defTeam);
  addBattleLog(`⚔️ [${atkOp?atkOp.name:'공격자'}] 근접 → ${defTarget?defTarget.name:'타겟'} (적 -${toDef} / 아군 -${toAtk} DMG)`);
  closeCombatModal();

  if (defTarget) {
    ensureOpStatusFields(defTarget);
    if (wr.stun && atkCrits > 0) {
      defTarget.statusTags.stunned = true;
      defTarget.remAp = Math.min(getMaxAp(defTarget), getRemAp(defTarget));
      saveState();
      toast(`💫 근접 기절(Stun) 적용! ${defTarget.name} APL -1`);
    }
    if (wr.toxic && toDef > 0) {
      defTarget.statusTags.poisoned = true;
      saveState();
    }
  }

  if (toAtk > 0) {
    const a = getOp(atkId, atkTeam);
    if (a) {
      a.currentWounds = Math.max(0, a.currentWounds - toAtk);
      if (a.currentWounds === 0) { a.ready = false; a.remAp = 0; addBattleLog(`💀 [${a.name}] 근접 반격으로 전투불능`); }
      saveState();
    }
  }
  if (returnInfo) pendingReturnToControl = returnInfo;
  if (toDef > 0) {
    applyDamageWithTriggers(defTeam, defId, toDef, 0, defDmgInfo);
    setTimeout(() => { if (pendingReturnToControl) tryReturnToOpControl(pendingReturnToControl); }, 80);
  } else {
    renderTracker();
    toast(`근접 격돌 완료 (공격자 -${toAtk} DMG)`);
    tryReturnToOpControl(returnInfo);
  }
}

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

// ============================================================================
// 9. 핵심 기능 2: 피격 처리 & 반응형 트리거 (팩션 방어 특성 → DR → FNP → 메딕/순교/사망)
// ============================================================================
function openManualHitModal(opId, teamKey = state.activeTeam) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  document.getElementById('tr-title').textContent = `🛡️ 피격 처리 · ${op.name}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:12px;color:var(--muted);">상대에게 받은 총 데미지를 입력하면 팩션 방어 특성 · 피해 경감(DR) · 고통 무시(FNP) · 메딕 구출 트리거를 자동 체크합니다.</div>
    <div>
      <div style="font-size:11px;color:var(--muted);margin-bottom:4px;">받은 데미지 (DMG)</div>
      <input type="number" id="mh-dmg" value="4" min="1" max="30">
    </div>
    <div class="grid-4">
      ${[2,3,4,5,6,7,8,10].map(n => `<button type="button" class="btn btn-xs" onclick="document.getElementById('mh-dmg').value=${n}">${n} DMG</button>`).join('')}
    </div>
    <div class="grid-2 mt-2">
      <button class="btn" onclick="closeTriggerModal()">취소</button>
      <button class="btn btn-red" onclick="submitManualHit('${teamKey}','${op.id}')">피해 적용 →</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function submitManualHit(teamKey, opId) {
  const val = parseInt(document.getElementById('mh-dmg').value, 10) || 0;
  closeTriggerModal();
  if (val > 0) applyDamageWithTriggers(teamKey, opId, val, 0, null);
}

function applyDamageWithTriggers(teamKey, opId, dmg, stage = 0, dmgInfo = null) {
  const op = getOp(opId, teamKey);
  if (!op || dmg <= 0) return;
  const tr = op.triggers || {};

  // Stage 0: 전 9개 킬팀 피격 방어 특성 발동 확인 (예지: 흉조, 아이언 헤일로, 저주의 길, Ice In Your Veins 등)
  if (stage === 0) {
    const team = state.teams[teamKey];
    const dmgAbilities = collectMatchingAbilities(teamKey, op, 'damage', 'any', { dmg, dmgInfo, isManual: !dmgInfo });
    if (dmgAbilities.length) {
      let curDmg = dmg;
      const ctx = {
        team, teamKey, op, dmg: curDmg, dmgInfo, isManual: !dmgInfo,
        reduceDmg: (amt, msg) => {
          curDmg = Math.max(0, curDmg - amt);
          ctx.dmg = curDmg;
          if (msg) toast(msg);
        }
      };
      openAbilityConfirmQueue(dmgAbilities, ctx, () => {
        if (curDmg > 0) applyDamageWithTriggers(teamKey, opId, curDmg, 0.5, dmgInfo);
        else { renderTracker(); toast('🛡️ 팩션 방어 특성으로 피해를 모두 막아냈습니다!'); }
      });
      return;
    }
  }

  // Stage 0.5: 커스텀 피격 알림
  if (stage <= 0.5 && tr.customAlert) {
    document.getElementById('tr-title').textContent = `⚡ 특수효과 알림 · ${op.name}`;
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;"><b>${esc(tr.customAlert)}</b></div>
      ${tr.customCond ? `<div class="cond-check-box"><div class="cond-check-title">📏 현장 조건 체크</div><div style="color:#fde68a;">${esc(tr.customCond)}</div></div>` : ''}
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal();applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},1);">❌ 조건 미달 (패스)</button>
        <button class="btn btn-orange" onclick="closeTriggerModal();applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},1);">✅ 확인 · 피해 진행</button>
      </div>`;
    document.getElementById('modal-trigger').classList.remove('hidden');
    return;
  }

  // Stage 1: 피해 경감 (DR)
  if (stage <= 1 && tr.dr > 0 && dmg > 1) {
    const reduced = Math.max(1, dmg - tr.dr);
    document.getElementById('tr-title').textContent = `🛡️ 피해 경감 (-${tr.dr}) · ${op.name}`;
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;">받는 피해 <b>${dmg} DMG</b>를 <b>${reduced} DMG</b>로 경감할 수 있습니다.</div>
      <div class="cond-check-box"><div class="cond-check-title">📏 현장 조건 체크</div><div style="color:#fde68a;">피해 경감 조건이 충족되나요?</div></div>
      <div class="grid-2">
        <button class="btn" onclick="closeTriggerModal();applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},2);">❌ 미적용 (${dmg} DMG)</button>
        <button class="btn btn-cyan" onclick="closeTriggerModal();applyDamageWithTriggers('${teamKey}','${op.id}',${reduced},2);">✅ 경감 적용 (${reduced} DMG)</button>
      </div>`;
    document.getElementById('modal-trigger').classList.remove('hidden');
    return;
  }

  // Stage 2: 고통 무시 (FNP)
  if (stage <= 2 && tr.fnp > 0) {
    document.getElementById('tr-title').textContent = `💚 고통 무시 (FNP ${tr.fnp}+) · ${op.name}`;
    document.getElementById('tr-body').innerHTML = `
      <div style="font-size:13px;line-height:1.5;"><b>${dmg} DMG</b>에 대해 주사위 <b>${dmg}D6</b>을 굴려 <b>${tr.fnp}+</b>마다 피해를 1씩 무시합니다.</div>
      <div id="fnp-dice-area"></div>
      <div id="fnp-btn-area" class="grid-2">
        <button class="btn" onclick="closeTriggerModal();applyDamageWithTriggers('${teamKey}','${op.id}',${dmg},3);">❌ 패스 (${dmg} DMG)</button>
        <button class="btn btn-emerald" onclick="rollFnpDice('${teamKey}','${op.id}',${dmg},${tr.fnp})">🎲 FNP ${dmg}D6 굴리기</button>
      </div>`;
    document.getElementById('modal-trigger').classList.remove('hidden');
    return;
  }

  // Stage 3: 실제 운드 차감 및 전투불능/생존 본능 처리
  const prev = op.currentWounds;
  op.currentWounds = Math.max(0, op.currentWounds - dmg);

  if (op.isRedTerror && op.currentWounds === 0) {
    const m = getDevlanMission();
    const m9Area = m.id === 9 ? `
      <div class="card space-y-2 mt-2" style="padding:10px;border-color:var(--orange);">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">🔥 영웅적 저항 (M09)</div>
        <div id="m9-dice-area" style="font-size:11px;color:var(--muted);">레드 테러를 0W로 깎은 아군 모델이 1D6을 굴려 버프 &amp; 체력을 회복합니다!</div>
        <div id="m9-btn-area"><button class="btn btn-sm btn-orange w-full" onclick="rollM9HeroicDefiance()">🎲 영웅적 저항 1D6 굴리기</button></div>
      </div>` : `<button class="btn btn-orange w-full mt-2" onclick="closeTriggerModal()">확인</button>`;

    if (op.rtMode === 'hunt') {
      op.rtMode = 'lurk'; op.currentWounds = op.maxWounds; saveState(); renderTracker();
      document.getElementById('tr-title').textContent = '🦂 레드 테러: 생존 본능 (LURK 전환!)';
      document.getElementById('tr-body').innerHTML = `
        <div style="font-size:13px;line-height:1.5;">레드 테러는 전투불능이 되지 않습니다!<br>즉시 <b>체력을 모두 회복(${op.maxWounds}W)</b>하고 <b>LURK(잠복/후퇴) 모드</b>로 전환합니다.</div>
        ${m.id === 7 ? `<button class="btn btn-red w-full mt-2" onclick="closeTriggerModal();toggleRedTerrorUnderground('${op.id}');">🕳️ 지금 지하 잠복 &amp; 최대 체력 1D6+4 깎기</button>` : ''}
        ${m9Area}`;
      document.getElementById('modal-trigger').classList.remove('hidden');
      return;
    } else {
      op.rtRegenTokens = (op.rtRegenTokens || 0) + 1;
      state.devlan.rtTotalRegen = (state.devlan.rtTotalRegen || 0) + 1;
      saveState(); renderTracker();
      if (m.id === 7) {
        openM7WoundedBeastPopup(op.id, '<b>LURK 상태</b>에서 레드 테러를 격파해 <b>재생 토큰 +1</b>을 부여했습니다!<br>주사위(1D6+4)를 굴려 레드 테러의 최대 체력을 영구히 깎으세요.');
        return;
      }
      op.currentWounds = op.maxWounds; saveState(); renderTracker();
      document.getElementById('tr-title').textContent = '🦂 레드 테러: 생존 본능 (재생 토큰 +1)';
      document.getElementById('tr-body').innerHTML = `
        <div style="font-size:13px;line-height:1.5;"><b>LURK 상태</b>에서 격파! 레드 테러가 풀피를 회복하고 <b>재생 토큰 +1</b>을 얻었습니다. (누적 ${state.devlan.rtTotalRegen}개)</div>
        ${m9Area}`;
      document.getElementById('modal-trigger').classList.remove('hidden');
      return;
    }
  }

  if (op.currentWounds === 0) {
    op.ready = false; op.remAp = 0;
    if (prev > 0) addBattleLog(`💀 [${teamKey==='my'?'내 팀':'상대'}] ${op.name} 전투불능 (${dmg} DMG)`);
  }
  saveState();
  renderTracker();
  if (opControlCtx && opControlCtx.opId === op.id) renderOpControlModal();

  if (op.currentWounds === 0 && prev > 0) {
    const medic = state.teams[teamKey].operatives.find(o => o.id !== op.id && o.currentWounds > 0 && o.triggers && o.triggers.isMedic && !o.triggers.medicUsed);
    if (medic) { showMedicPopup(teamKey, op.id, medic.id); return; }
    if (state.teams[teamKey].factionId === 'celestian_insidiants' && op.inspiring) { showMartyrdomPopup(op.name); return; }
    if (op.triggers && op.triggers.deathCheck) { showDeathCheckPopup(teamKey, op.id); return; }
    if (teamKey === 'my') checkDevlanPredatorLurk(op.name);
  }
}

function rollFnpDice(teamKey, opId, dmg, fnpNeed) {
  const rolls = []; let saved = 0;
  for (let i = 0; i < dmg; i++) { const v = rollD6(); const ok = v >= fnpNeed; if (ok) saved++; rolls.push({ v, ok }); }
  const finalDmg = Math.max(0, dmg - saved);
  document.getElementById('fnp-dice-area').innerHTML = `
    <div class="dice-row">${rolls.map(r => `<div class="die ${r.ok?'die-hit':'die-miss'} die-anim"><span>${r.v}</span><span class="die-tag">${r.ok?'무시':'피해'}</span></div>`).join('')}</div>
    <div class="text-center" style="font-size:13px;font-weight:900;">무시: <span style="color:var(--emerald);">${saved}</span> · 최종 피해: <span style="color:var(--red);">${finalDmg} DMG</span></div>`;
  document.getElementById('fnp-btn-area').innerHTML = `
    <button class="btn btn-red w-full" style="grid-column:span 2;" onclick="closeTriggerModal();${finalDmg>0?`applyDamageWithTriggers('${teamKey}','${opId}',${finalDmg},3)`:`toast('💚 고통 무시로 모든 피해를 막아냈습니다!')`}">
      ${finalDmg > 0 ? `💥 최종 ${finalDmg} DMG 적용` : '✓ 0 피해 (완료)'}
    </button>`;
}

function showMedicPopup(teamKey, fallenId, medicId) {
  const op = getOp(fallenId, teamKey);
  const medic = getOp(medicId, teamKey);
  if (!op || !medic) return;
  document.getElementById('tr-title').textContent = '💉 메딕! (Medic!) 구출 체크';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;"><b>${esc(op.name)}</b>이(가) 전투불능(0W)이 되었습니다!<br><b>${esc(medic.name)}</b>의 턴당 1회 구출 능력으로 <b>1W</b>로 살릴 수 있습니다. (양쪽 APL -1)</div>
    <div class="cond-check-box"><div class="cond-check-title">📏 현장 조건 체크</div><div style="color:#fde68a;">• 메딕과 아군이 <b>3" 이내</b> &amp; <b>시야(LOS) 확보</b> 상태인가요?<br>• 양쪽 모두 <b>적 통제 범위(1") 밖</b>인가요?</div></div>
    <div class="grid-2">
      <button class="btn" onclick="closeTriggerModal();${teamKey==='my'?`checkDevlanPredatorLurk('${esc(op.name)}')`:''}">❌ 조건 미달 (사망)</button>
      <button class="btn btn-emerald" onclick="execMedicSave('${teamKey}','${op.id}','${medic.id}')">✅ 구출 실행 (1W 부활)</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function execMedicSave(teamKey, fallenId, medicId) {
  const op = getOp(fallenId, teamKey);
  const medic = getOp(medicId, teamKey);
  if (op && medic) {
    op.currentWounds = 1;
    op.aplMod = (op.aplMod || 0) - 1;
    medic.aplMod = (medic.aplMod || 0) - 1;
    medic.triggers.medicUsed = true;
    saveState(); renderTracker();
    toast(`💉 ${op.name} 1W 구출 완료! (양쪽 APL -1)`);
  }
  closeTriggerModal();
}

function showMartyrdomPopup(fallenName) {
  document.getElementById('tr-title').textContent = '🔥 순교 (Martyrdom) · 축복 발동!';
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;">고무(INSPIRING) 상태였던 <b>${esc(fallenName)}</b>이(가) 순교했습니다!<br><b>6" 이내 또는 시야 내</b>의 생존 아군 1명에게 아래 축복 중 하나를 부여하세요:</div>
    <div class="rule-alert space-y-1" style="font-size:11px;">
      <div>• <b>열정(Ardour)</b>: 게임 끝까지 APL +1 (슈페리어 제외)</div>
      <div>• <b>분노(Wrath)</b>: 게임 끝까지 무기에 Ceaseless 부여</div>
      <div>• <b>회복(Restoration)</b>: 체력 D3+2 회복</div>
      <div>• <b>긴급(Exigence)</b>: 순교자 방향으로 즉시 무료 대시 또는 3" 돌격</div>
    </div>
    <button class="btn btn-orange w-full" onclick="closeTriggerModal()">✓ 축복 적용 확인</button>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function showDeathCheckPopup(teamKey, opId) {
  const op = getOp(opId, teamKey);
  if (!op) return;
  document.getElementById('tr-title').textContent = `💥 사망 시 특수 체크 · ${op.name}`;
  document.getElementById('tr-body').innerHTML = `
    <div style="font-size:13px;line-height:1.5;"><b>${esc(op.name)}</b>이(가) 전투불능이 되었습니다! 사망 시 발동 규칙을 체크하세요.</div>
    <div id="dc-dice-area"></div>
    <div id="dc-btn-area" class="grid-2">
      <button class="btn" onclick="closeTriggerModal()">패스</button>
      <button class="btn btn-orange" onclick="rollDeathCheck()">🎲 1D6 체크 굴리기</button>
    </div>`;
  document.getElementById('modal-trigger').classList.remove('hidden');
}

function rollDeathCheck() {
  const d = rollD6();
  document.getElementById('dc-dice-area').innerHTML = `<div class="dice-row"><div class="die ${d>=4?'die-crit':'die-miss'} die-anim"><span>${d}</span><span class="die-tag">1D6</span></div></div>`;
  document.getElementById('dc-btn-area').innerHTML = `<button class="btn btn-emerald w-full" style="grid-column:span 2;" onclick="closeTriggerModal()">확인</button>`;
}

function closeTriggerModal() {
  document.getElementById('modal-trigger').classList.add('hidden');
  if (pendingReturnToControl) {
    setTimeout(() => {
      if (pendingReturnToControl) tryReturnToOpControl(pendingReturnToControl);
    }, 90);
  }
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


// 10. 핵심 기능 3: 하단 플로팅 만능 주사위 트레이
// ============================================================================
function openDiceTray(tab = 'free') {
  diceTray.tab = tab;
  document.getElementById('modal-dice').classList.remove('hidden');
  renderDiceTray();
}
function closeDiceTray() {
  document.getElementById('modal-dice').classList.add('hidden');
}
function switchDiceTab(tab) {
  diceTray.tab = tab;
  renderDiceTray();
}

function renderDiceTray() {
  ['free','init','check'].forEach(t => {
    const b = document.getElementById(`dt-tab-${t}`);
    if (b) b.className = 'btn btn-xs ' + (diceTray.tab === t ? 'btn-orange' : '');
  });

  const el = document.getElementById('dt-content');
  if (diceTray.tab === 'free') {
    el.innerHTML = `
      <div class="grid-4">
        ${[1,2,3,4,5,6].map(n => `<button class="btn btn-sm ${diceTray.count===n?'btn-ghost-orange':''}" onclick="rollFreeDice(${n},6)">${n}D6</button>`).join('')}
        <button class="btn btn-sm btn-ghost-cyan" onclick="rollFreeDice(1,3)">1D3</button>
        <button class="btn btn-sm btn-ghost-cyan" onclick="rollFreeDice(2,3)">2D3</button>
      </div>
      <div class="card" style="padding:12px;">
        ${diceTray.dice.length ? `
          <div class="dice-row">
            ${diceTray.dice.map((d, i) => `
              <div class="die ${d.val===d.sides?'die-crit':(d.val>=4?'die-hit':'die-miss')} ${d.rerolled?'die-rerolled':''} die-anim" onclick="rerollFreeDie(${i})">
                <span>${d.val}</span>
                <span class="die-tag">D${d.sides}</span>
              </div>
            `).join('')}
          </div>
          <div class="text-center mono" style="font-size:12px;color:var(--orange);font-weight:800;">합계: ${diceTray.dice.reduce((s,d)=>s+d.val,0)}</div>
          <div class="text-center mt-1" style="font-size:11px;color:var(--muted);">주사위를 탭하면 개별 리롤됩니다</div>
          <button class="btn btn-xs btn-ghost-orange w-full mt-2" onclick="cpRerollFree()">↻ 지휘 리롤 (-1 CP · 가장 낮은 눈 리롤)</button>
        ` : `<div class="text-center" style="padding:18px 0;color:var(--dim);font-size:12px;">위 버튼을 눌러 주사위를 굴리세요.</div>`}
      </div>
    `;
  } else if (diceTray.tab === 'init') {
    const winTxt = (diceTray.initMy !== null && diceTray.initEnemy !== null)
      ? (diceTray.initMy > diceTray.initEnemy ? '🛡️ 내 킬팀 선공 승리!' : (diceTray.initMy < diceTray.initEnemy ? '⚔️ 상대/NPO 선공 승리!' : '⚖️ 동점! (다시 굴림 또는 이전 턴 후공 우선)'))
      : '선공(이니셔티브) 주사위를 동시에 굴립니다.';
    el.innerHTML = `
      <div class="card text-center space-y-3" style="padding:16px;">
        <div class="grid-2">
          <div class="card" style="background:var(--deep);padding:12px;">
            <div style="font-size:11px;color:var(--cyan);font-weight:800;">🛡️ 내 킬팀</div>
            <div class="dice-row"><div class="die ${diceTray.initMy>diceTray.initEnemy?'die-crit':'die-hit'}"><span>${diceTray.initMy??'-'}</span></div></div>
          </div>
          <div class="card" style="background:var(--deep);padding:12px;">
            <div style="font-size:11px;color:var(--orange);font-weight:800;">${state.npoMode?'🤖 NPO':'⚔️ 상대 킬팀'}</div>
            <div class="dice-row"><div class="die ${diceTray.initEnemy>diceTray.initMy?'die-crit':'die-hit'}"><span>${diceTray.initEnemy??'-'}</span></div></div>
          </div>
        </div>
        <div style="font-weight:900;font-size:14px;color:#fff;">${winTxt}</div>
        <button class="btn btn-orange w-full" onclick="rollInitiative()">🎲 선공 1D6 동시 굴림</button>
      </div>
    `;
  } else {
    const hits = diceTray.checkDice.filter(v => v >= diceTray.checkTarget).length;
    el.innerHTML = `
      <div class="card space-y-3" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span style="font-size:12px;font-weight:800;">목표치</span>
          <div class="flex gap-1">
            ${[2,3,4,5,6].map(t => `<button class="btn btn-xs ${diceTray.checkTarget===t?'btn-orange':''}" onclick="diceTray.checkTarget=${t};renderDiceTray();">${t}+</button>`).join('')}
          </div>
        </div>
        <div class="flex items-center justify-between gap-2">
          <span style="font-size:12px;font-weight:800;">주사위 수</span>
          <div class="flex gap-1">
            ${[1,2,3,4,5,6].map(c => `<button class="btn btn-xs ${diceTray.checkCount===c?'btn-cyan':''}" onclick="diceTray.checkCount=${c};renderDiceTray();">${c}D6</button>`).join('')}
          </div>
        </div>
        <button class="btn btn-emerald w-full" onclick="rollQuickCheck()">🎲 ${diceTray.checkCount}D6 (${diceTray.checkTarget}+ 판정) 굴리기</button>
        ${diceTray.checkDice.length ? `
          <div class="dice-row">
            ${diceTray.checkDice.map(v => `<div class="die ${v===6?'die-crit':(v>=diceTray.checkTarget?'die-hit':'die-miss')} die-anim"><span>${v}</span><span class="die-tag">${v>=diceTray.checkTarget?'성공':'실패'}</span></div>`).join('')}
          </div>
          <div class="text-center mono" style="font-weight:900;color:var(--emerald);font-size:14px;">성공: ${hits} / ${diceTray.checkDice.length}</div>
        ` : ''}
      </div>
    `;
  }
}

function rollFreeDice(count, sides) {
  diceTray.count = count;
  diceTray.dice = Array.from({ length: count }, () => ({
    val: sides === 3 ? rollD3() : rollD6(),
    sides,
    rerolled: false
  }));
  renderDiceTray();
}
function rerollFreeDie(idx) {
  const d = diceTray.dice[idx];
  if (!d) return;
  d.val = d.sides === 3 ? rollD3() : rollD6();
  d.rerolled = true;
  renderDiceTray();
}
function cpRerollFree() {
  const team = state.teams[state.activeTeam];
  if (!team || team.cp <= 0) { toast('현재 팀의 CP가 부족합니다.'); return; }
  if (!diceTray.dice.length) return;
  let minIdx = 0;
  diceTray.dice.forEach((d, i) => { if (d.val < diceTray.dice[minIdx].val) minIdx = i; });
  team.cp -= 1;
  saveState();
  renderTracker();
  rerollFreeDie(minIdx);
  toast('지휘 리롤(-1 CP) 적용!');
}
function rollInitiative() {
  diceTray.initMy = rollD6();
  diceTray.initEnemy = rollD6();
  if (diceTray.initMy !== diceTray.initEnemy && state.turnLockEnabled) {
    state.turnOwner = diceTray.initMy > diceTray.initEnemy ? 'my' : 'enemy';
    saveState();
    if (state.view === 'tracker') renderTracker();
  }
  renderDiceTray();
}
function rollQuickCheck() {
  diceTray.checkDice = Array.from({ length: diceTray.checkCount }, () => rollD6());
  renderDiceTray();
}

// ============================================================================

// 11. 무장 변경 & 커스텀 무기 모달
// ============================================================================
function openLoadoutModal(mode, keyOrId, e, teamKey = state.activeTeam) {
  if (e) e.stopPropagation();
  loadoutCtx = { mode, keyOrId, teamKey };
  document.getElementById('modal-loadout').classList.remove('hidden');
  renderLoadoutModal();
}
function closeLoadoutModal() {
  document.getElementById('modal-loadout').classList.add('hidden');
  loadoutCtx = null;
}

function renderLoadoutModal() {
  if (!loadoutCtx) return;
  const body = document.getElementById('lo-body');
  if (loadoutCtx.mode === 'draft') {
    const tpl = getDraftTpl(loadoutCtx.keyOrId);
    if (!tpl) return;
    document.getElementById('lo-title').textContent = `${tpl.name} · 무장 선택`;
    body.innerHTML = (tpl.slots || []).map(s => {
      const curSel = (draft.slotSelections[tpl.key] && draft.slotSelections[tpl.key][s.id]) || s.selected;
      return `
        <div class="space-y-2">
          <div style="font-size:12px;font-weight:800;color:var(--orange);">${esc(s.label)}</div>
          ${s.options.map(opt => `
            <button class="card w-full text-left ${opt.id===curSel?'card-selected':''}" onclick="selectLoadoutOpt('${s.id}','${opt.id}')">
              <div class="flex items-center justify-between">
                <span style="font-weight:800;color:#fff;">${esc(opt.label)}</span>
                <span class="badge ${opt.id===curSel?'badge-orange':''}">${opt.id===curSel?'선택됨':'선택'}</span>
              </div>
              <div style="font-size:11px;color:var(--muted);margin-top:4px;">
                ${opt.weapons.map(w => w.profiles.map(p => `${p.name} (${p.atk}A ${p.hit} ${p.dmg})`).join(' / ')).join(' + ')}
              </div>
            </button>
          `).join('')}
        </div>`;
    }).join('');
  } else {
    const op = getOp(loadoutCtx.keyOrId, loadoutCtx.teamKey);
    if (!op) return;
    document.getElementById('lo-title').textContent = `${op.name} · 무장 편집`;
    let html = (op.slots || []).map(s => `
      <div class="space-y-2">
        <div style="font-size:12px;font-weight:800;color:var(--orange);">${esc(s.label)}</div>
        ${s.options.map(opt => `
          <button class="card w-full text-left ${opt.id===s.selected?'card-selected':''}" onclick="selectLoadoutOpt('${s.id}','${opt.id}')">
            <div class="flex items-center justify-between">
              <span style="font-weight:800;color:#fff;">${esc(opt.label)}</span>
              <span class="badge ${opt.id===s.selected?'badge-orange':''}">${opt.id===s.selected?'장착 중':'교체'}</span>
            </div>
            <div style="font-size:11px;color:var(--muted);margin-top:4px;">
              ${opt.weapons.map(w => w.profiles.map(p => `${p.name} (${p.atk}A ${p.hit} ${p.dmg})`).join(' / ')).join(' + ')}
            </div>
          </button>
        `).join('')}
      </div>
    `).join('');

    const cws = op.customWeapons || [];
    html += `
      <div class="space-y-2" style="border-top:1px solid var(--border);padding-top:12px;">
        <div class="flex items-center justify-between">
          <span style="font-size:12px;font-weight:800;color:var(--cyan);">커스텀 무기 / 수류탄</span>
          <button class="btn btn-xs btn-ghost-cyan" onclick="openCwModal('${op.id}','${loadoutCtx.teamKey}')">+ 무기 추가</button>
        </div>
        ${cws.length ? cws.map((w, i) => `
          <div class="card flex items-center justify-between" style="padding:10px;">
            <div>
              <div style="font-weight:800;font-size:13px;">${w.type==='ranged'?'🎯':'⚔️'} ${esc(w.name)}</div>
              <div class="mono" style="font-size:11px;color:var(--muted);">${w.profiles[0].atk}A · ${w.profiles[0].hit} · ${w.profiles[0].dmg} ${w.profiles[0].wr && w.profiles[0].wr!=='-'?`· ${w.profiles[0].wr}`:''}</div>
            </div>
            <button class="btn btn-xs btn-ghost-red" onclick="deleteCustomWeapon('${op.id}',${i},'${loadoutCtx.teamKey}')">삭제</button>
          </div>
        `).join('') : `<div style="font-size:11px;color:var(--dim);">추가된 커스텀 무기가 없습니다.</div>`}
      </div>
    `;
    body.innerHTML = html;
  }
}

function selectLoadoutOpt(slotId, optId) {
  if (!loadoutCtx) return;
  if (loadoutCtx.mode === 'draft') {
    if (!draft.slotSelections[loadoutCtx.keyOrId]) draft.slotSelections[loadoutCtx.keyOrId] = {};
    draft.slotSelections[loadoutCtx.keyOrId][slotId] = optId;
    renderLoadoutModal();
    renderRoster();
  } else {
    const op = getOp(loadoutCtx.keyOrId, loadoutCtx.teamKey);
    if (!op) return;
    const s = (op.slots || []).find(x => x.id === slotId);
    if (s) s.selected = optId;
    saveState();
    renderLoadoutModal();
    renderOperatives();
    if (opControlCtx) renderOpControlModal();
  }
}

function openCwModal(opId, teamKey = state.activeTeam) {
  document.getElementById('cw-op-id').value = opId;
  document.getElementById('cw-team').value = teamKey;
  document.getElementById('cw-name').value = '';
  document.getElementById('cw-atk').value = 4;
  document.getElementById('cw-hit').value = '3+';
  document.getElementById('cw-dmg').value = '3/4';
  document.getElementById('cw-wr').value = '';
  setCwType('ranged');
  document.getElementById('modal-cw').classList.remove('hidden');
}
function closeCwModal() { document.getElementById('modal-cw').classList.add('hidden'); }
function setCwType(t) {
  document.getElementById('cw-type').value = t;
  document.getElementById('cw-type-r').className = 'btn btn-sm ' + (t==='ranged'?'btn-ghost-cyan':'');
  document.getElementById('cw-type-m').className = 'btn btn-sm ' + (t==='melee'?'btn-ghost-orange':'');
}
function saveCustomWeapon(e) {
  e.preventDefault();
  const opId = document.getElementById('cw-op-id').value;
  const teamKey = document.getElementById('cw-team').value || state.activeTeam;
  const op = getOp(opId, teamKey);
  if (!op) return;
  const name = document.getElementById('cw-name').value.trim();
  const type = document.getElementById('cw-type').value;
  const atk = parseInt(document.getElementById('cw-atk').value, 10) || 4;
  const hit = document.getElementById('cw-hit').value.trim() || '3+';
  const dmg = document.getElementById('cw-dmg').value.trim() || '3/4';
  const wr = document.getElementById('cw-wr').value.trim() || '-';
  if (!op.customWeapons) op.customWeapons = [];
  op.customWeapons.push({ name, type, profiles:[{ name, atk, hit, dmg, wr }] });
  saveState();
  closeCwModal();
  if (loadoutCtx) renderLoadoutModal();
  renderOperatives();
  if (opControlCtx) renderOpControlModal();
  toast(`'${name}' 무기 추가됨`);
}
function deleteCustomWeapon(opId, idx, teamKey = state.activeTeam) {
  const op = getOp(opId, teamKey);
  if (!op || !op.customWeapons) return;
  op.customWeapons.splice(idx, 1);
  saveState();
  renderLoadoutModal();
  renderOperatives();
  if (opControlCtx) renderOpControlModal();
}

// ============================================================================

// 12. 오퍼레이티브 추가 / 수정 모달
// ============================================================================
function openOpModal(opId = '', teamKey = state.activeTeam) {
  const op = opId ? getOp(opId, teamKey) : null;
  document.getElementById('op-modal-title').textContent = op ? '오퍼레이티브 편집' : '새 오퍼레이티브 추가';
  document.getElementById('op-id').value = op ? op.id : '';
  document.getElementById('op-team').value = teamKey;
  document.getElementById('op-name').value = op ? op.name : '';
  document.getElementById('op-role').value = op ? (op.role || '') : '';
  document.getElementById('op-w').value = op ? op.maxWounds : 10;
  document.getElementById('op-apl').value = op ? op.apl : 2;
  document.getElementById('op-sv').value = op ? (op.sv || '3+') : '3+';
  document.getElementById('op-m').value = op ? (op.m || '6"') : '6"';

  const tr = (op && op.triggers) || {};
  document.getElementById('op-fnp').value = tr.fnp || 0;
  document.getElementById('op-dr').value = tr.dr || 0;
  document.getElementById('op-death-check').checked = !!tr.deathCheck;
  document.getElementById('op-ignore-inj').checked = !!tr.ignoreInj;
  document.getElementById('op-custom-alert').value = tr.customAlert || '';
  document.getElementById('op-custom-cond').value = tr.customCond || '';
  document.getElementById('op-marker-color').value = op ? (op.markerColor || '') : '';
  document.getElementById('op-marker-tag').value = op ? (op.markerTag || '') : '';
  pendingOpPhoto = undefined;
  renderOpModalColorPalette();
  renderOpModalPhotoPreview();

  document.getElementById('modal-op').classList.remove('hidden');
}
function closeOpModal() { document.getElementById('modal-op').classList.add('hidden'); }

function saveOperative(e) {
  e.preventDefault();
  const id = document.getElementById('op-id').value;
  const teamKey = document.getElementById('op-team').value || state.activeTeam;
  const name = document.getElementById('op-name').value.trim();
  if (!name) return;
  const role = document.getElementById('op-role').value.trim();
  const maxWounds = Math.max(1, parseInt(document.getElementById('op-w').value, 10) || 10);
  const apl = Math.max(1, parseInt(document.getElementById('op-apl').value, 10) || 2);
  const sv = document.getElementById('op-sv').value.trim() || '3+';
  const m = document.getElementById('op-m').value.trim() || '6"';
  const fnp = parseInt(document.getElementById('op-fnp').value, 10) || 0;
  const dr = parseInt(document.getElementById('op-dr').value, 10) || 0;
  const deathCheck = document.getElementById('op-death-check').checked;
  const ignoreInj = document.getElementById('op-ignore-inj').checked;
  const customAlert = document.getElementById('op-custom-alert').value.trim();
  const customCond = document.getElementById('op-custom-cond').value.trim();
  const markerColor = document.getElementById('op-marker-color').value || '';
  const markerTag = document.getElementById('op-marker-tag').value.trim();

  let savedOpId = id;
  if (id) {
    const op = getOp(id, teamKey);
    if (op) {
      op.name = name; op.role = role; op.maxWounds = maxWounds;
      op.currentWounds = Math.min(op.currentWounds, maxWounds);
      op.apl = apl; op.sv = sv; op.m = m;
      op.markerColor = markerColor; op.markerTag = markerTag;
      if (!op.triggers) op.triggers = { tags:[] };
      op.triggers.fnp = fnp; op.triggers.dr = dr;
      op.triggers.deathCheck = deathCheck; op.triggers.ignoreInj = ignoreInj;
      op.triggers.customAlert = customAlert; op.triggers.customCond = customCond;
    }
  } else {
    savedOpId = uid('op');
    state.teams[teamKey].operatives.push({
      id: savedOpId, tplKey: '', name, role, maxWounds, currentWounds: maxWounds,
      apl, sv, m, aplMod: 0, remAp: apl, actionsUsed: [], order: 'conceal', ready: true, dropped: false, inspiring: false,
      aiType: (teamKey === 'enemy' && state.npoMode) ? '사격형' : '',
      memo: '', counteracted: false, limitedUsed: {}, markerColor, markerTag,
      statusTags: { cover:false, vantage:false, aura:false, guard:false, stunned:false, poisoned:false, carrying:false },
      triggers: { fnp, dr, deathCheck, ignoreInj, tags:[], customAlert, customCond },
      slots: [], fixedWeapons: [], customWeapons: []
    });
  }
  const photoAction = pendingOpPhoto;
  pendingOpPhoto = undefined;
  if (savedOpId && photoAction !== undefined) {
    if (photoAction) savePortraitEntries({ [`op__${savedOpId}`]: photoAction }).then(() => refreshActiveViewForPortraits());
    else deletePortraitKeys(`op__${savedOpId}`).then(() => refreshActiveViewForPortraits());
  }
  saveState();
  closeOpModal();
  renderTracker();
  if (opControlCtx) renderOpControlModal();
  toast(id ? `'${name}' 수정됨` : `'${name}' 추가됨`);
}

// ============================================================================

// 13. 메뉴, JSON 백업, 확인창, 토스트
// ============================================================================
function openMenuModal() {
  const team = state.teams[state.activeTeam];
  document.getElementById('menu-sub').textContent = `${state.activeTeam==='my'?'내 킬팀':'상대 킬팀'} · ${team.label}`;
  document.getElementById('menu-repick').classList.toggle('hidden', !FACTIONS[team.factionId]);
  const npoBadge = document.getElementById('menu-npo-state');
  npoBadge.textContent = state.npoMode ? 'ON' : 'OFF';
  npoBadge.className = 'badge ' + (state.npoMode ? 'badge-emerald' : '');
  const tlBadge = document.getElementById('menu-turnlock-state');
  if (tlBadge) {
    tlBadge.textContent = state.turnLockEnabled ? 'ON' : 'OFF';
    tlBadge.className = 'badge ' + (state.turnLockEnabled ? 'badge-emerald' : '');
  }
  const asBadge = document.getElementById('menu-autoswitch-state');
  if (asBadge) {
    const on = state.autoSwitchTeam !== false;
    asBadge.textContent = on ? 'ON' : 'OFF';
    asBadge.className = 'badge ' + (on ? 'badge-emerald' : '');
  }
  const srBadge = document.getElementById('menu-sort-state');
  if (srBadge) {
    const on = state.sortReadyFirst !== false;
    srBadge.textContent = on ? 'ON' : 'OFF';
    srBadge.className = 'badge ' + (on ? 'badge-emerald' : '');
  }
  const wlBadge = document.getElementById('menu-wakelock-state');
  if (wlBadge) {
    wlBadge.textContent = wakeLockWanted ? 'ON' : 'OFF';
    wlBadge.className = 'badge ' + (wakeLockWanted ? 'badge-emerald' : '');
  }
  const logBadge = document.getElementById('menu-log-cnt');
  if (logBadge) {
    const lcnt = Array.isArray(state.battleLog) ? state.battleLog.length : 0;
    logBadge.textContent = `${lcnt}건`;
  }
  const mpBadge = document.getElementById('menu-portrait-cnt');
  if (mpBadge) {
    const cnt = getPortraitCount();
    mpBadge.textContent = `${cnt}장`;
    mpBadge.className = 'badge mono ' + (cnt > 0 ? 'badge-emerald' : '');
  }
  document.getElementById('modal-menu').classList.remove('hidden');
}
function closeMenuModal() { document.getElementById('modal-menu').classList.add('hidden'); }
function menuRepick() {
  const fid = state.teams[state.activeTeam].factionId;
  closeMenuModal();
  state.pickerTarget = state.activeTeam;
  if (FACTIONS[fid]) openRosterPicker(fid);
}
function toggleNpoMode() {
  state.npoMode = !state.npoMode;
  saveState();
  openMenuModal();
  renderTracker();
  toast(state.npoMode ? '🤖 상대 팀 NPO AI 모드 켜짐' : '2인 핫시트 모드로 전환');
}

function openJsonModal() {
  closeMenuModal();
  document.getElementById('json-area').value = JSON.stringify(state, null, 2);
  document.getElementById('modal-json').classList.remove('hidden');
}
function closeJsonModal() { document.getElementById('modal-json').classList.add('hidden'); }
function copyJson() {
  const area = document.getElementById('json-area');
  area.select();
  try { document.execCommand('copy'); toast('📋 JSON 데이터가 클립보드에 복사되었습니다.'); }
  catch (e) { toast('복사에 실패했습니다. 직접 선택해 복사해 주세요.'); }
}
function importJson() {
  try {
    const parsed = JSON.parse(document.getElementById('json-area').value);
    if (!parsed || !parsed.teams || !parsed.teams.my || !parsed.teams.enemy) throw new Error('invalid');
    state = parsed;
    saveState();
    closeJsonModal();
    goToView(state.view || 'tracker');
    toast('📥 로스터 데이터 복원 완료!');
  } catch (e) {
    toast('⚠️ 올바른 JSON 형식이 아닙니다.');
  }
}

function confirmResetGame() {
  closeMenuModal();
  openConfirm('게임 전체 초기화', 'TP, CP, VP와 양 팀의 모든 오퍼레이티브 데이터를 초기화하고 1단계로 돌아갈까요?', () => {
    const savedSnaps = Array.isArray(state.snapshots) ? state.snapshots : [null, null, null];
    state = defaultState();
    state.snapshots = savedSnaps;
    saveState();
    goToView('factions');
    toast('🔄 게임이 초기화되었습니다. (저장 슬롯 유지)');
  });
}

// ============================================================================
// 13-B. 현재 상황 저장 / 불러오기 슬롯 (오용 방지를 위해 메뉴/설정 내부에서만 접근)
// ============================================================================
function openSaveSlotsModal() {
  document.getElementById('modal-save-slots').classList.remove('hidden');
  renderSaveSlotsModal();
}
function closeSaveSlotsModal() {
  document.getElementById('modal-save-slots').classList.add('hidden');
}

function buildSnapshotSummary(snap) {
  if (!snap || !snap.data) return '';
  const d = snap.data;
  const myAlive = (d.teams && d.teams.my && d.teams.my.operatives)
    ? d.teams.my.operatives.filter(o => o.currentWounds > 0).length : 0;
  const myTotal = (d.teams && d.teams.my && d.teams.my.operatives)
    ? d.teams.my.operatives.length : 0;
  const enAlive = (d.teams && d.teams.enemy && d.teams.enemy.operatives)
    ? d.teams.enemy.operatives.filter(o => o.currentWounds > 0).length : 0;
  const enTotal = (d.teams && d.teams.enemy && d.teams.enemy.operatives)
    ? d.teams.enemy.operatives.length : 0;
  const modeTag = d.appMode === 'devlan'
    ? `🦂 데블란 M${String((d.devlan && d.devlan.missionId) || 1).padStart(2,'0')}`
    : '⚔️ 일반 킬팀';
  return `${modeTag} · TP ${d.tp} · 내팀 ${myAlive}/${myTotal} · 상대 ${enAlive}/${enTotal}`;
}

function renderSaveSlotsModal() {
  if (!Array.isArray(state.snapshots)) state.snapshots = [null, null, null];
  const body = document.getElementById('save-slots-body');
  body.innerHTML = [0, 1, 2].map(idx => {
    const snap = state.snapshots[idx];
    return `
      <div class="card space-y-2" style="padding:12px;">
        <div class="flex items-center justify-between gap-2">
          <span class="mono" style="font-size:11px;font-weight:900;color:var(--orange);">SAVE SLOT #${idx + 1}</span>
          <span class="mono" style="font-size:10px;color:var(--dim);">${snap ? esc(snap.savedAt) : '비어 있음'}</span>
        </div>
        ${snap ? `
          <div style="font-size:12px;font-weight:800;color:#fff;">${esc(snap.label || `상황 저장 #${idx+1}`)}</div>
          <div class="mono" style="font-size:10px;color:var(--muted);">${esc(buildSnapshotSummary(snap))}</div>
        ` : `<div style="font-size:11px;color:var(--dim);padding:4px 0;">저장된 전투 상황이 없습니다.</div>`}
        <div class="grid-3 mt-1">
          <button class="btn btn-xs btn-ghost-orange" onclick="saveSituationToSlot(${idx})">💾 현재 저장</button>
          <button class="btn btn-xs btn-ghost-cyan" ${!snap?'disabled':''} onclick="loadSituationFromSlot(${idx})">📥 불러오기</button>
          <button class="btn btn-xs btn-ghost-red" ${!snap?'disabled':''} onclick="deleteSituationSlot(${idx})">삭제</button>
        </div>
      </div>`;
  }).join('');
}

function saveSituationToSlot(idx) {
  const payload = clone(state);
  delete payload.snapshots;
  const now = new Date();
  const timeStr = `${String(now.getMonth()+1).padStart(2,'0')}/${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  const label = state.appMode === 'devlan'
    ? `데블란 M${String(state.devlan.missionId||1).padStart(2,'0')} · TP ${state.tp}`
    : `${state.teams.my.label} vs ${state.teams.enemy.label} · TP ${state.tp}`;

  state.snapshots[idx] = {
    savedAt: timeStr,
    label,
    data: payload
  };
  saveState();
  renderSaveSlotsModal();
  toast(`💾 슬롯 #${idx + 1}에 현재 상황을 저장했습니다.`);
}

function loadSituationFromSlot(idx) {
  const snap = state.snapshots && state.snapshots[idx];
  if (!snap || !snap.data) return;
  openConfirm('상황 불러오기', `슬롯 #${idx + 1} (${snap.label}) 상태로 현재 진행 중인 상황을 덮어쓸까요?`, () => {
    const keepSnaps = clone(state.snapshots);
    const restored = clone(snap.data);
    restored.snapshots = keepSnaps;
    state = restored;
    saveState();
    closeSaveSlotsModal();
    goToView(state.view || 'tracker');
    toast(`📥 슬롯 #${idx + 1} 상황을 불러왔습니다!`);
  });
}

function deleteSituationSlot(idx) {
  openConfirm('저장 삭제', `슬롯 #${idx + 1}의 저장 데이터를 삭제할까요?`, () => {
    state.snapshots[idx] = null;
    saveState();
    renderSaveSlotsModal();
    toast(`🗑️ 슬롯 #${idx + 1} 삭제됨`);
  });
}


// ============================================================================
// 13-C. 토큰 대체 허브 (점수판·Kill Op / 팀 공용 장비 / 맵 마커 / 색상 일괄 배정)
// ============================================================================
let tokenHubState = { tab: 'score', equipTeam: 'my' };

function renderOpModalColorPalette() {
  const cur = document.getElementById('op-marker-color').value || '';
  const el = document.getElementById('op-color-palette');
  if (!el) return;
  el.innerHTML = MODEL_COLOR_PALETTE.map(c => `
    <button type="button" class="color-swatch ${cur===c.hex?'selected':''}" style="${c.hex?`background:${c.hex};`:''}" title="${c.name}" onclick="pickOpModalColor('${c.hex}')">${c.hex?'':'✕'}</button>
  `).join('');
}

function pickOpModalColor(hex) {
  document.getElementById('op-marker-color').value = hex;
  renderOpModalColorPalette();
}

function openTokenHub(tab = 'score') {
  tokenHubState.tab = tab;
  tokenHubState.equipTeam = state.activeTeam || 'my';
  document.getElementById('modal-token-hub').classList.remove('hidden');
  renderTokenHub();
}

function closeTokenHub() {
  document.getElementById('modal-token-hub').classList.add('hidden');
}

function switchTokenHubTab(tab) {
  tokenHubState.tab = tab;
  renderTokenHub();
}

function adjustTeamScore(teamKey, field, delta) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (!t.scores) t.scores = defaultTeamScores();
  t.scores[field] = Math.max(0, Math.min(6, (t.scores[field] || 0) + delta));
  syncTeamVpTotals();
  saveState();
  renderTokenHub();
  renderTracker();
}

function setTeamPrimaryOp(teamKey, opType) {
  const t = state.teams[teamKey];
  if (!t) return;
  if (!t.scores) t.scores = defaultTeamScores();
  t.scores.primary = t.scores.primary === opType ? '' : opType;
  syncTeamVpTotals();
  saveState();
  renderTokenHub();
  renderTracker();
}

function adjustEquipCount(teamKey, eqId, delta) {
  const t = state.teams[teamKey];
  if (!t || !Array.isArray(t.equip)) return;
  const item = t.equip.find(e => e.id === eqId);
  if (!item) return;
  const prev = item.count;
  item.count = Math.max(0, Math.min(9, item.count + delta));
  if (delta < 0 && prev > 0 && item.isSmoke) {
    if (!state.board) state.board = defaultBoardState();
    const num = state.board.smokes.length + 1;
    state.board.smokes.push({
      id: uid('smk'),
      label: `연막 구역 #${num} (${teamKey === 'my' ? '내 팀' : '상대'})`,
      tpPlaced: state.tp,
      owner: teamKey
    });
    toast(`💨 연막탄 사용! [📍 맵 마커]에 연막 구역 #${num} (TP ${state.tp}) 자동 등록`);
  } else if (delta < 0 && prev > 0) {
    toast(`${item.icon || '🎒'} ${item.name} 사용 (잔여 ${item.count}/${item.max})`);
  }
  saveState();
  renderTokenHub();
  renderTracker();
}

function addCustomEquipment() {
  const nameEl = document.getElementById('th-new-eq-name');
  const cntEl = document.getElementById('th-new-eq-cnt');
  const name = nameEl ? nameEl.value.trim() : '';
  if (!name) { toast('장비 이름을 입력해 주세요.'); return; }
  const cnt = Math.max(1, Math.min(9, parseInt(cntEl ? cntEl.value : '1', 10) || 1));
  const t = state.teams[tokenHubState.equipTeam];
  if (!t) return;
  if (!Array.isArray(t.equip)) t.equip = defaultTeamEquip();
  t.equip.push({ id: uid('eq'), name, icon: '🎒', count: cnt, max: cnt, desc: '커스텀 공용 장비', custom: true });
  saveState();
  renderTokenHub();
  toast(`🎒 '${name}' (${cnt}개) 추가됨`);
}

function deleteCustomEquipment(teamKey, eqId) {
  const t = state.teams[teamKey];
  if (!t || !Array.isArray(t.equip)) return;
  t.equip = t.equip.filter(e => e.id !== eqId);
  saveState();
  renderTokenHub();
}

function autoAssignModelMarkers(teamKey) {
  const t = state.teams[teamKey];
  if (!t || !t.operatives.length) { toast('배치된 모델이 없습니다.'); return; }
  const colors = MODEL_COLOR_PALETTE.filter(c => c.hex).map(c => c.hex);
  t.operatives.forEach((op, idx) => {
    op.markerColor = colors[idx % colors.length];
    op.markerTag = String(idx + 1);
  });
  saveState();
  renderTracker();
  renderTokenHub();
  toast(`🎨 ${t.label} ${t.operatives.length}명에 식별 색상·번호(1~${t.operatives.length}) 일괄 배정 완료!`);
}

function clearModelMarkers(teamKey) {
  const t = state.teams[teamKey];
  if (!t) return;
  t.operatives.forEach(op => { op.markerColor = ''; op.markerTag = ''; });
  saveState();
  renderTracker();
  toast('모델 식별 색상·번호 초기화됨');
}

function setObjectiveOwner(objId, owner) {
  if (!state.board) state.board = defaultBoardState();
  const obj = state.board.objectives.find(o => o.id === objId);
  if (!obj) return;
  obj.owner = owner;
  saveState();
  renderTokenHub();
}

function addBoardObjective() {
  if (!state.board) state.board = defaultBoardState();
  const nextId = state.board.objectives.reduce((m, o) => Math.max(m, o.id), 0) + 1;
  state.board.objectives.push({ id: nextId, label: `목표물 ${nextId}`, owner: 'none' });
  saveState();
  renderTokenHub();
}

function removeBoardObjective(objId) {
  if (!state.board) return;
  state.board.objectives = state.board.objectives.filter(o => o.id !== objId);
  saveState();
  renderTokenHub();
}

function addSmokeZone() {
  if (!state.board) state.board = defaultBoardState();
  const num = state.board.smokes.length + 1;
  state.board.smokes.push({ id: uid('smk'), label: `연막 구역 #${num}`, tpPlaced: state.tp, owner: state.activeTeam });
  saveState();
  renderTokenHub();
  renderTracker();
}

function removeSmokeZone(smkId) {
  if (!state.board) return;
  state.board.smokes = state.board.smokes.filter(s => s.id !== smkId);
  saveState();
  renderTokenHub();
  renderTracker();
}

function clearExpiredSmokes() {
  if (!state.board) return;
  const before = state.board.smokes.length;
  state.board.smokes = state.board.smokes.filter(s => s.tpPlaced >= state.tp);
  const removed = before - state.board.smokes.length;
  saveState();
  renderTokenHub();
  renderTracker();
  toast(removed > 0 ? `💨 만료된 연막 구역 ${removed}개 제거 완료` : '만료된 연막 구역이 없습니다.');
}

function addBoardMarker(label, icon) {
  if (!state.board) state.board = defaultBoardState();
  const cnt = state.board.markers.filter(m => m.label.startsWith(label)).length + 1;
  state.board.markers.push({ id: uid('mk'), label: `${label} #${cnt}`, icon, active: true, tpPlaced: state.tp });
  saveState();
  renderTokenHub();
}

function toggleBoardMarker(mkId) {
  if (!state.board) return;
  const m = state.board.markers.find(x => x.id === mkId);
  if (m) m.active = !m.active;
  saveState();
  renderTokenHub();
}

function removeBoardMarker(mkId) {
  if (!state.board) return;
  state.board.markers = state.board.markers.filter(x => x.id !== mkId);
  saveState();
  renderTokenHub();
}

function renderTokenHub() {
  ['score','equip','board'].forEach(t => {
    const el = document.getElementById(`th-tab-${t}`);
    if (el) el.className = 'ctrl-tab' + (tokenHubState.tab === t ? ' active' : '');
  });

  const body = document.getElementById('th-body');
  if (tokenHubState.tab === 'score') {
    const myS = getTeamScoreBreakdown('my');
    const enS = getTeamScoreBreakdown('enemy');
    const buildTeamScoreCard = (k, label, s, accent) => `
      <div class="score-box space-y-2" style="border-color:${accent}66;">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:13px;color:${accent};">${label}</span>
          <span class="mono" style="font-size:18px;font-weight:900;color:#fff;">총 ${s.total} VP</span>
        </div>
        <div class="grid-2">
          <div class="card flex items-center justify-between" style="padding:6px 8px;">
            <span style="font-size:11px;font-weight:800;">Crit Op</span>
            <div class="flex items-center gap-1">
              <button class="btn btn-xs" style="min-width:26px;padding:0;" onclick="adjustTeamScore('${k}','crit',-1)">-</button>
              <span class="mono" style="min-width:22px;text-align:center;font-weight:900;color:var(--cyan);">${s.crit}</span>
              <button class="btn btn-xs btn-ghost-cyan" style="min-width:26px;padding:0;" onclick="adjustTeamScore('${k}','crit',1)">+</button>
            </div>
          </div>
          <div class="card flex items-center justify-between" style="padding:6px 8px;">
            <span style="font-size:11px;font-weight:800;">Tac Op</span>
            <div class="flex items-center gap-1">
              <button class="btn btn-xs" style="min-width:26px;padding:0;" onclick="adjustTeamScore('${k}','tac',-1)">-</button>
              <span class="mono" style="min-width:22px;text-align:center;font-weight:900;color:var(--orange);">${s.tac}</span>
              <button class="btn btn-xs btn-ghost-orange" style="min-width:26px;padding:0;" onclick="adjustTeamScore('${k}','tac',1)">+</button>
            </div>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2" style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.4);border-radius:9px;padding:6px 9px;font-size:11px;">
          <div>
            <b style="color:var(--emerald);">☠️ Kill Op 자동: ${s.kill} VP</b>
            <div style="font-size:10px;color:#cbd5e1;">적 처치 ${s.deadCount}/${s.enemyTotal} (등급 ${s.killGrade}${s.killAdv?' +우세1':''})${s.nextKillNeed!==null?` · 다음 등급 ${s.nextKillNeed}처치`:' · 최고 등급!'}</div>
          </div>
        </div>
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span style="font-size:10px;color:var(--muted);font-weight:800;">★ Primary Op (+${s.primaryBonus} VP):</span>
          <div class="flex gap-1">
            ${[['crit','Crit'],['tac','Tac'],['kill','Kill']].map(([code, nm]) =>
              `<button class="btn btn-xs ${s.primary===code?'btn-orange':''}" style="min-height:24px;padding:2px 8px;" onclick="setTeamPrimaryOp('${k}','${code}')">${nm}</button>`
            ).join('')}
          </div>
        </div>
      </div>`;

    body.innerHTML = `
      <div class="card flex items-center justify-between" style="padding:10px 14px;background:var(--deep);">
        <div class="text-center flex-1">
          <div style="font-size:10px;color:var(--cyan);font-weight:800;">🛡️ 내 킬팀</div>
          <div class="mono" style="font-size:24px;font-weight:900;color:#fff;">${myS.total}</div>
        </div>
        <div class="mono" style="font-size:12px;color:var(--dim);font-weight:900;">VS · TP ${state.tp}</div>
        <div class="text-center flex-1">
          <div style="font-size:10px;color:var(--orange);font-weight:800;">${state.npoMode?'🤖 NPO':'⚔️ 상대 킬팀'}</div>
          <div class="mono" style="font-size:24px;font-weight:900;color:#fff;">${enS.total}</div>
        </div>
      </div>
      ${buildTeamScoreCard('my', `🛡️ 내 킬팀 (${esc(state.teams.my.label)})`, myS, '#06b6d4')}
      ${buildTeamScoreCard('enemy', `${state.npoMode?'🤖':'⚔️'} 상대 팀 (${esc(state.teams.enemy.label)})`, enS, '#f59e0b')}
    `;
  } else if (tokenHubState.tab === 'equip') {
    const tk = tokenHubState.equipTeam;
    const team = state.teams[tk];
    if (!Array.isArray(team.equip)) team.equip = defaultTeamEquip();

    body.innerHTML = `
      <div class="seg-control">
        <button class="seg-btn ${tk==='my'?'active-cyan':''}" onclick="tokenHubState.equipTeam='my';renderTokenHub();">🛡️ 내 킬팀 장비</button>
        <button class="seg-btn ${tk==='enemy'?'active-orange':''}" onclick="tokenHubState.equipTeam='enemy';renderTokenHub();">⚔️ 상대 팀 장비</button>
      </div>

      <div class="space-y-2">
        ${team.equip.map(eq => `
          <div class="action-card ${eq.count===0?'blocked':''}" style="padding:10px;">
            <div class="flex items-center justify-between gap-2">
              <div class="flex-1" style="min-width:0;">
                <div style="font-weight:800;font-size:13px;color:#fff;">${esc(eq.icon||'🎒')} ${esc(eq.name)} <span class="badge ${eq.count>0?'badge-emerald':'badge-soft-red'} mono">${eq.count} / ${eq.max}</span></div>
                <div style="font-size:10px;color:var(--muted);margin-top:2px;">${esc(eq.desc||'')}</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button class="btn btn-xs btn-orange" ${eq.count<=0?'disabled':''} onclick="adjustEquipCount('${tk}','${eq.id}',-1)">사용 -1</button>
                <button class="btn btn-xs" onclick="adjustEquipCount('${tk}','${eq.id}',1)">+1</button>
                ${eq.custom ? `<button class="btn btn-xs btn-ghost-red" onclick="deleteCustomEquipment('${tk}','${eq.id}')">✕</button>` : ''}
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--cyan);font-weight:800;">+ 커스텀 팀 장비 / 소모품 추가</div>
        <div class="flex gap-2">
          <input type="text" id="th-new-eq-name" placeholder="예: 바리케이드, 사다리, 지뢰" style="min-height:36px;font-size:12px;">
          <input type="number" id="th-new-eq-cnt" value="2" min="1" max="9" style="width:62px;min-height:36px;font-size:12px;">
          <button class="btn btn-xs btn-cyan shrink-0" onclick="addCustomEquipment()">추가</button>
        </div>
      </div>

      <div class="card space-y-2" style="padding:10px;border-color:rgba(6,182,212,0.45);">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">🎨 테이블탑 모델 식별 색상·번호 일괄 배정</div>
        <div style="font-size:11px;color:var(--muted);">오더 토큰 없이 전장 모델과 앱 카드를 1초 만에 매칭할 수 있도록 팀 전체에 고유 색상 점과 번호(1~N)를 한 번에 배정합니다.</div>
        <div class="grid-2">
          <button class="btn btn-xs btn-cyan" onclick="autoAssignModelMarkers('${tk}')">🎨 색상·번호 자동 배정</button>
          <button class="btn btn-xs" onclick="clearModelMarkers('${tk}')">초기화</button>
        </div>
      </div>
    `;
  } else {
    if (!state.board) state.board = defaultBoardState();
    const objs = state.board.objectives;
    const smokes = state.board.smokes;
    const markers = state.board.markers;
    const expCnt = smokes.filter(s => s.tpPlaced < state.tp).length;

    body.innerHTML = `
      <div class="card space-y-2" style="padding:10px;">
        <div class="flex items-center justify-between">
          <span class="mono" style="font-size:11px;color:var(--orange);font-weight:800;">🎯 목표물 (Objective) 점령 현황</span>
          <button class="btn btn-xs btn-ghost-cyan" onclick="addBoardObjective()">+ 목표물</button>
        </div>
        <div class="space-y-2">
          ${objs.map(o => `
            <div style="background:var(--deep);border:1px solid var(--border);border-radius:10px;padding:8px;">
              <div class="flex items-center justify-between mb-2">
                <span style="font-weight:800;font-size:12px;color:#fff;">📍 ${esc(o.label)}</span>
                ${objs.length > 1 ? `<button class="btn btn-xs btn-ghost-red" style="min-height:22px;padding:0 6px;" onclick="removeBoardObjective(${o.id})">✕</button>` : ''}
              </div>
              <div class="obj-chip-row">
                <button class="btn btn-xs ${o.owner==='none'?'btn-orange':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'none')">중립</button>
                <button class="btn btn-xs ${o.owner==='my'?'btn-cyan':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'my')">🛡️ 내 팀</button>
                <button class="btn btn-xs ${o.owner==='enemy'?'btn-red':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'enemy')">⚔️ 상대</button>
                <button class="btn btn-xs ${o.owner==='contested'?'btn-ghost-orange':''}" style="min-height:28px;font-size:10px;" onclick="setObjectiveOwner(${o.id},'contested')">⚡ 경합</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="flex items-center justify-between gap-1">
          <span class="mono" style="font-size:11px;color:var(--cyan);font-weight:800;">🌫️ 연막 구역 (Smoke · 현재 TP ${state.tp})</span>
          <div class="flex gap-1">
            ${expCnt > 0 ? `<button class="btn btn-xs btn-red" onclick="clearExpiredSmokes()">💨 만료(${expCnt}) 제거</button>` : ''}
            <button class="btn btn-xs btn-ghost-cyan" onclick="addSmokeZone()">+ 연막</button>
          </div>
        </div>
        ${smokes.length ? smokes.map(s => {
          const expired = s.tpPlaced < state.tp;
          return `
            <div class="action-card ${expired ? 'smoke-expired' : ''}" style="padding:8px 10px;">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <div style="font-weight:800;font-size:12px;color:#fff;">🌫️ ${esc(s.label)} <span class="badge mono">TP ${s.tpPlaced} 투척</span></div>
                  ${expired ? `<div style="font-size:10px;color:#fca5a5;font-weight:800;margin-top:2px;">⚠️ 이전 TP 연막 — 이번 TP 준비 단계 소멸 대상!</div>` : `<div style="font-size:10px;color:var(--muted);margin-top:2px;">반경 1" 시야 방해(Obscured) 활성 중</div>`}
                </div>
                <button class="btn btn-xs btn-ghost-red shrink-0" onclick="removeSmokeZone('${s.id}')">제거</button>
              </div>
            </div>`;
        }).join('') : `<div style="font-size:11px;color:var(--dim);text-align:center;padding:6px;">활성화된 연막 구역이 없습니다. (공용 장비에서 연막탄 사용 시 자동 등록)</div>`}
      </div>

      <div class="card space-y-2" style="padding:10px;">
        <div class="flex items-center justify-between gap-1" style="flex-wrap:wrap;">
          <span class="mono" style="font-size:11px;color:var(--emerald);font-weight:800;">💣 지뢰 · 강하 · 특수 마커</span>
          <div class="flex gap-1">
            <button class="btn btn-xs btn-ghost-orange" onclick="addBoardMarker('지뢰','💣')">+ 지뢰</button>
            <button class="btn btn-xs btn-ghost-cyan" onclick="addBoardMarker('강하 마커','🪂')">+ 강하</button>
            <button class="btn btn-xs" onclick="addBoardMarker('특수 마커','📡')">+ 마커</button>
          </div>
        </div>
        ${markers.length ? markers.map(m => `
          <div class="action-card ${m.active ? '' : 'blocked'}" style="padding:8px 10px;">
            <div class="flex items-center justify-between gap-2">
              <div style="font-weight:800;font-size:12px;color:#fff;">${esc(m.icon||'📍')} ${esc(m.label)} <span class="badge ${m.active?'badge-emerald':'badge-soft-red'}">${m.active?'설치됨':'기폭/해제'}</span></div>
              <div class="flex gap-1 shrink-0">
                <button class="btn btn-xs ${m.active?'btn-ghost-orange':'btn-ghost-emerald'}" onclick="toggleBoardMarker('${m.id}')">${m.active?'기폭/사용':'복구'}</button>
                <button class="btn btn-xs btn-ghost-red" onclick="removeBoardMarker('${m.id}')">✕</button>
              </div>
            </div>
          </div>
        `).join('') : `<div style="font-size:11px;color:var(--dim);text-align:center;padding:6px;">설치된 지뢰·강하·특수 마커가 없습니다.</div>`}
      </div>
    `;
  }
}

function openConfirm(title, msg, cb) {
  document.getElementById('cf-title').textContent = title;
  document.getElementById('cf-msg').textContent = msg;
  confirmCb = cb;
  document.getElementById('cf-ok').onclick = () => {
    const fn = confirmCb;
    closeConfirm();
    if (fn) fn();
  };
  document.getElementById('modal-confirm').classList.remove('hidden');
}
function closeConfirm() {
  document.getElementById('modal-confirm').classList.add('hidden');
  confirmCb = null;
}

let toastTimer = null;
function toast(msg) {
  const wrap = document.getElementById('toast-wrap');
  wrap.innerHTML = `<div class="toast">${esc(msg)}</div>`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { wrap.innerHTML = ''; }, 2400);
}
function toastWarn(msg) {
  const wrap = document.getElementById('toast-wrap');
  wrap.innerHTML = `<div class="toast toast-warn">${esc(msg)}</div>`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { wrap.innerHTML = ''; }, 2800);
}

// ============================================================================


// ============================================================================

// ============================================================================
// 13-B. 전역 1단계 되돌리기 · 다중 선택 모달 · Wake Lock · 대기 정렬 · 전황 복사 · 전투 로그
// ============================================================================
const undoStack = [];
const MAX_UNDO_STEPS = 12;

function pushUndo(label) {
  try {
    const snap = clone(state);
    snap.snapshots = null; // 저장 슬롯은 되돌리기에서 제외해 경량화
    undoStack.push({ label: label || '직전 행동', data: snap });
    if (undoStack.length > MAX_UNDO_STEPS) undoStack.shift();
    updateGlobalUndoButton();
  } catch (e) {}
}

function updateGlobalUndoButton() {
  const btn = document.getElementById('btn-global-undo');
  if (!btn) return;
  btn.disabled = undoStack.length === 0;
  btn.title = undoStack.length ? `직전 상태 되돌리기: ${undoStack[undoStack.length - 1].label}` : '되돌릴 기록 없음';
}

function performGlobalUndo() {
  if (!undoStack.length) { toast('되돌릴 기록이 없습니다.'); return; }
  const entry = undoStack.pop();
  const keepSnaps = Array.isArray(state.snapshots) ? state.snapshots : [null, null, null];
  state = entry.data;
  state.snapshots = keepSnaps;
  saveState();
  if (opControlCtx) closeOpControlModal();
  if (combat) closeCombatModal();
  renderTracker();
  updateGlobalUndoButton();
  toast(`↩️ 되돌림: ${entry.label}`);
}

let choiceCallbacks = [];
function openChoiceModal(title, msg, buttons) {
  document.getElementById('ch-title').textContent = title || '선택';
  document.getElementById('ch-msg').textContent = msg || '';
  choiceCallbacks = (buttons || []).map(b => b.onClick || null);
  document.getElementById('ch-btns').innerHTML = (buttons || []).map((b, i) => `
    <button class="btn ${b.cls || ''} w-full" style="min-height:44px;font-size:13px;" onclick="runChoiceAction(${i})">${esc(b.label)}</button>
  `).join('');
  document.getElementById('modal-choice').classList.remove('hidden');
}
function runChoiceAction(idx) {
  const fn = choiceCallbacks[idx];
  closeChoiceModal();
  if (fn) fn();
}
function closeChoiceModal() {
  document.getElementById('modal-choice').classList.add('hidden');
  choiceCallbacks = [];
}

function getSortedOperatives(ops, teamKey) {
  if (!Array.isArray(ops)) return [];
  if (state.sortReadyFirst === false) return ops;
  return ops.map((op, idx) => {
    let rank = 1;
    if (op.currentWounds <= 0) rank = 3;
    else if (isOpInProgress(op, teamKey)) rank = 0;
    else if (op.ready) rank = 1;
    else rank = 2;
    return { op, idx, rank };
  }).sort((a, b) => (a.rank - b.rank) || (a.idx - b.idx)).map(x => x.op);
}

function toggleSortReadyFirst() {
  state.sortReadyFirst = state.sortReadyFirst === false ? true : false;
  saveState();
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
  renderTracker();
  toast(state.sortReadyFirst ? '⇅ 대기 요원 상단 자동 정렬 켜짐' : '⇅ 원래 편성 순서로 표시');
}

function toggleAutoSwitchTeam() {
  state.autoSwitchTeam = state.autoSwitchTeam === false ? true : false;
  saveState();
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
  toast(state.autoSwitchTeam ? '⇄ 턴 종료 시 상대 팀 탭 자동 전환 ON' : '⇄ 팀 탭 수동 전환 모드');
}

// 화면 꺼짐 방지 (Screen Wake Lock API)
let wakeLockSentinel = null;
let wakeLockWanted = false;

async function acquireWakeLock() {
  if (!('wakeLock' in navigator)) return false;
  try {
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
    return true;
  } catch (e) {
    return false;
  }
}

async function toggleWakeLock() {
  if (!('wakeLock' in navigator)) {
    toastWarn('⚠️ 이 브라우저는 화면 꺼짐 방지(Wake Lock)를 지원하지 않습니다.');
    return;
  }
  wakeLockWanted = !wakeLockWanted;
  if (wakeLockWanted) {
    const ok = await acquireWakeLock();
    if (!ok) { wakeLockWanted = false; toastWarn('⚠️ 화면 꺼짐 방지를 활성화할 수 없습니다.'); }
    else toast('☀️ 화면 꺼짐 방지 켜짐 (게임 중 화면이 꺼지지 않습니다)');
  } else {
    if (wakeLockSentinel) { try { await wakeLockSentinel.release(); } catch (e) {} wakeLockSentinel = null; }
    toast('🌙 화면 꺼짐 방지 꺼짐');
  }
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wakeLockWanted && !wakeLockSentinel) {
    acquireWakeLock();
  }
});

// 미니 전투 로그 (최근 30건) & 1탭 전황 복사
function addBattleLog(text) {
  if (!Array.isArray(state.battleLog)) state.battleLog = [];
  const d = new Date();
  const time = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  state.battleLog.unshift({ tp: state.tp, time, text });
  if (state.battleLog.length > 30) state.battleLog.length = 30;
}

function openBattleLogModal() {
  const logs = Array.isArray(state.battleLog) ? state.battleLog : [];
  const body = document.getElementById('bl-body');
  if (!logs.length) {
    body.innerHTML = `<div class="card text-center" style="padding:24px 12px;color:var(--dim);font-size:12px;">아직 기록된 전투 로그가 없습니다.<br>이동·공격·피해·턴 종료 시 자동으로 기록됩니다.</div>`;
  } else {
    body.innerHTML = logs.map(item => `
      <div class="log-item">
        <span class="badge mono shrink-0">TP${item.tp}</span>
        <div class="flex-1" style="min-width:0;color:var(--text);">${esc(item.text)}</div>
        <span class="mono shrink-0" style="font-size:10px;color:var(--dim);">${esc(item.time)}</span>
      </div>
    `).join('');
  }
  document.getElementById('modal-battle-log').classList.remove('hidden');
}
function closeBattleLogModal() { document.getElementById('modal-battle-log').classList.add('hidden'); }
function clearBattleLog() {
  state.battleLog = [];
  saveState();
  openBattleLogModal();
  toast('🗑️ 전투 로그를 비웠습니다.');
}

function buildBattleSummaryText() {
  const fmtTeam = (k, icon) => {
    const t = state.teams[k];
    const vp = getTeamScoreBreakdown(k);
    const extra = [];
    if (t.factionId === 'nemesis_claw') extra.push(`예지 ${t.prescience||0}pt`);
    if (t.ruleOption) extra.push(t.ruleOption);
    const opsTxt = (t.operatives || []).map(o => {
      const dead = o.currentWounds <= 0;
      const ord = o.order === 'engage' ? '교전' : '은신';
      const st = dead ? '전투불능' : (isOpInProgress(o, k) ? `행동중(${getRemAp(o)}AP)` : (o.ready ? `대기(${getRemAp(o)}AP)` : '완료'));
      const tags = [];
      if (o.statusTags) {
        if (o.statusTags.cover) tags.push('엄폐');
        if (o.statusTags.vantage) tags.push('고지대');
        if (o.statusTags.guard) tags.push('경계');
        if (o.statusTags.stunned) tags.push('기절');
        if (o.statusTags.poisoned) tags.push('독성');
        if (o.statusTags.carrying) tags.push('마커');
      }
      const tagStr = tags.length ? ` [${tags.join(',')}]` : '';
      return `  - ${o.name}: ${o.currentWounds}/${o.maxWounds}W | ${ord} | ${st}${tagStr}`;
    }).join('\n');
    return `${icon} ${t.label} (CP ${t.cp} / VP ${vp.total}${extra.length ? ' / ' + extra.join(' · ') : ''})\n${opsTxt || '  (배치 모델 없음)'}`;
  };

  const turnStr = state.turnOwner === 'my' ? '내 킬팀 차례' : (state.turnOwner === 'enemy' ? (state.npoMode ? 'NPO 차례' : '상대 킬팀 차례') : '자유/대기');
  const recent = (state.battleLog || []).slice(0, 5).map(l => `  • [TP${l.tp}] ${l.text}`).join('\n');
  return [
    `[킬팀 전황 요약 | TP ${state.tp} | ${turnStr}]`,
    fmtTeam('my', '🛡️ 내 팀:'),
    fmtTeam('enemy', state.npoMode ? '🤖 NPO:' : '⚔️ 상대 팀:'),
    recent ? `📜 최근 기록:\n${recent}` : ''
  ].filter(Boolean).join('\n\n');
}

async function copyBattleSummary() {
  const txt = buildBattleSummaryText();
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(txt);
      toast('📋 현재 전황이 클립보드에 복사되었습니다! 채팅에 바로 붙여넣으세요.');
      return;
    }
  } catch (e) {}
  // Fallback copy
  try {
    const ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('📋 현재 전황이 복사되었습니다!');
  } catch (e) {
    openChoiceModal('📋 전황 요약 (직접 복사)', txt, [{ label: '닫기', cls: 'btn-cyan', onClick: () => {} }]);
  }
}


// ============================================================================
// 13-D. 킬팀 라이트 룰 정밀 체험 튜토리얼 (3챕터 · 10단계 + 자유 사거리·시야선 실험실)
//       * 팩션 특수효과 제외 · 순수 KT24 라이트 룰 + 실제 앱 조작법 연동 *
// ============================================================================
const TUT_BOARD_W = 18; // 18인치 x 12인치 미니 킬존 (1" = 20px, viewBox 360x240)
const TUT_BOARD_H = 12;
const TUT_SCALE = 20;

const TUT_TERRAINS = [
  { id: 'vantage', type: 'vantage', label: '⬆️ 고지대', x: 2.2, y: 1.0, w: 3.6, h: 2.6 },
  { id: 'light1',  type: 'light',   label: '경엄폐',    x: 4.8, y: 5.4, w: 2.8, h: 0.7 },
  { id: 'heavy1',  type: 'heavy',   label: '중엄폐',    x: 8.8, y: 2.2, w: 0.9, h: 5.2 },
  { id: 'light2',  type: 'light',   label: '경엄폐',    x: 12.2, y: 7.0, w: 0.7, h: 3.0 }
];
const TUT_OBJECTIVE = { x: 9.2, y: 9.9, r: 1.0 };

const TUT_CHAPTERS = [
  { id: 0, title: 'Ch.1 기본과 이동', steps: [0, 1, 2] },
  { id: 1, title: 'Ch.2 전투 판정',   steps: [3, 4, 5, 6] },
  { id: 2, title: 'Ch.3 승리와 실전', steps: [7, 8, 9] }
];

let tutReturnView = 'factions';
let tut = null;

function createTutorialBaseModels() {
  return [
    { id: 'a1', team: 'my',    name: '아군 소총수', role: '사격형', x: 3.2, y: 7.6, hp: 12, maxHp: 12, ap: 3, maxAp: 3, order: 'conceal', ready: true,  sv: '3+', m: 6, icon: '🔫', usedActions: [] },
    { id: 'a2', team: 'my',    name: '아군 돌격병', role: '근접형', x: 6.2, y: 9.2, hp: 12, maxHp: 12, ap: 3, maxAp: 3, order: 'engage',  ready: true,  sv: '3+', m: 6, icon: '⚔️', usedActions: [] },
    { id: 'e1', team: 'enemy', name: '적군 저격수', role: '은신형', x: 13.6, y: 8.6, hp: 8,  maxHp: 8,  ap: 2, maxAp: 2, order: 'conceal', ready: true,  sv: '4+', m: 6, icon: '🎯', usedActions: [] },
    { id: 'e2', team: 'enemy', name: '적군 보병',   role: '교전형', x: 13.6, y: 5.2, hp: 8,  maxHp: 8,  ap: 2, maxAp: 2, order: 'engage',  ready: true,  sv: '4+', m: 6, icon: '🗡️', usedActions: [] }
  ];
}

function initTutorialState(mode = 'course', stepIdx = 0) {
  tut = {
    mode,
    step: stepIdx,
    completedSteps: tut && Array.isArray(tut.completedSteps) ? tut.completedSteps.slice() : [],
    models: createTutorialBaseModels(),
    selectedId: 'a1',
    targetId: 'e1',
    ctrlTab: 'defense',
    weaponRange: 0, // 0=무제한 라이플, 8=피스톨 8", 6=샷건/단거리 6"
    moveMode: '',   // '' | 'reposition' | 'dash' | 'charge'
    moveTarget: null,
    subDone: {},
    combatBox: null,
    cp: 3,
    vpCrit: 0,
    vpTac: 1,
    primaryOp: '',
    initRoll: null, // { my, en, picked }
    objCaptured: false,
    counteractedDone: false,
    turnEnded: false,
    tpAdvanced: false,
    skirmishLog: [],
    sandboxMoveId: 'a1'
  };
  if (mode === 'course') {
    setupTutorialStep(stepIdx);
  } else {
    tut.selectedId = 'a1';
    tut.targetId = 'e1';
    tut.sandboxMoveId = 'a1';
    tut.weaponRange = 0;
    tut.models[0].x = 3.6; tut.models[0].y = 6.8; tut.models[0].order = 'engage';
    tut.models[1].x = 6.2; tut.models[1].y = 9.4; tut.models[1].order = 'engage';
    tut.models[2].x = 13.5; tut.models[2].y = 8.4; tut.models[2].order = 'conceal';
    tut.models[3].x = 13.5; tut.models[3].y = 4.6; tut.models[3].order = 'engage';
  }
}

function setupTutorialStep(idx) {
  if (!tut) return;
  tut.step = idx;
  tut.models = createTutorialBaseModels();
  tut.moveMode = '';
  tut.moveTarget = null;
  tut.subDone = {};
  tut.combatBox = null;
  tut.weaponRange = 0;
  tut.cp = 3;
  tut.vpCrit = 0;
  tut.vpTac = 1;
  tut.primaryOp = '';
  tut.initRoll = null;
  tut.objCaptured = false;
  tut.counteractedDone = false;
  tut.turnEnded = false;
  tut.tpAdvanced = false;
  tut.skirmishLog = [];

  const m = (id) => tut.models.find(x => x.id === id);

  if (idx === 0) {
    // 1단계: 게임 구조 · 선공 · CP
    tut.selectedId = 'a1';
    tut.targetId = null;
    tut.ctrlTab = 'move';
    m('a1').x = 2.6; m('a1').y = 7.4; m('a1').order = 'conceal';
    m('a2').x = 2.6; m('a2').y = 9.8; m('a2').order = 'conceal';
    m('e1').x = 15.2; m('e1').y = 8.4; m('e1').order = 'conceal';
    m('e2').x = 15.2; m('e2').y = 5.0; m('e2').order = 'conceal';
  } else if (idx === 1) {
    // 2단계: 오더(은신/교전) & 왜 멀리서 사격이 불가능할까? (은신 차단 + 사거리 6" 초과)
    tut.selectedId = 'a1';
    tut.targetId = null;
    tut.ctrlTab = 'defense';
    tut.weaponRange = 6; // 처음엔 단거리 6" 무기 장착 상태로 시작해 사거리 초과 체험!
    m('a1').x = 3.2; m('a1').y = 7.4; m('a1').order = 'conceal';
    m('a2').x = 2.4; m('a2').y = 10.2; m('a2').order = 'conceal';
    m('e1').x = 13.5; m('e1').y = 8.6; m('e1').order = 'conceal'; // 경엄폐2 1" 뒤 은신
    m('e2').x = 13.6; m('e2').y = 5.0; m('e2').order = 'engage';  // 거리 ~10.7" (6" 단거리 초과, 무제한 라이플 가능!)
  } else if (idx === 2) {
    // 3단계: 이동 4종(재배치·대시·돌격·후퇴)과 병행 금지
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'move';
    m('a1').x = 2.4; m('a1').y = 8.6; m('a1').order = 'engage'; m('a1').ap = 3;
    m('a2').x = 2.4; m('a2').y = 10.8;
    m('e1').x = 14.2; m('e1').y = 8.6; m('e1').order = 'conceal';
    m('e2').x = 12.0; m('e2').y = 5.0; m('e2').order = 'engage';
    tut.moveTarget = { x: 6.0, y: 6.6, label: '📍 엄폐 뒤 (6" 내)' };
  } else if (idx === 3) {
    // 4단계: 사격 주사위 상쇄(일반 1:1 / 치명 2:1) & 엄폐 자동 방어
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'attack';
    m('a1').x = 6.0; m('a1').y = 6.6; m('a1').order = 'engage'; m('a1').ap = 2;
    m('a2').x = 3.2; m('a2').y = 9.8;
    m('e1').x = 14.4; m('e1').y = 3.2; m('e1').order = 'conceal';
    m('e2').x = 13.5; m('e2').y = 8.4; m('e2').order = 'engage'; m('e2').hp = 8; // 경엄폐2 뒤 교전
  } else if (idx === 4) {
    // 5단계: 시야 방해(Obscured) 강등 체험 & 고지대(Vantage)
    tut.selectedId = 'a1';
    tut.targetId = 'e1';
    tut.ctrlTab = 'attack';
    m('a1').x = 4.2; m('a1').y = 4.6; m('a1').order = 'engage'; m('a1').ap = 3;
    m('a2').x = 3.0; m('a2').y = 10.0;
    m('e1').x = 13.8; m('e1').y = 4.6; m('e1').order = 'engage'; m('e1').hp = 8; // 중엄폐1 너머(>1" 떨어짐 -> 시야 방해!)
    m('e2').x = 14.6; m('e2').y = 8.8; m('e2').order = 'conceal';
    tut.moveTarget = { x: 4.0, y: 2.3, label: '⬆️ 고지대 등반' };
  } else if (idx === 5) {
    // 6단계: 부상(Injured) 페널티 & CP 지휘 리롤
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'attack';
    tut.cp = 2;
    m('a1').x = 6.2; m('a1').y = 6.6; m('a1').order = 'engage'; m('a1').hp = 5; m('a1').ap = 2; // 5/12W 부상!
    m('a2').x = 3.0; m('a2').y = 10.0;
    m('e1').x = 14.6; m('e1').y = 3.2; m('e1').order = 'conceal';
    m('e2').x = 11.4; m('e2').y = 6.6; m('e2').order = 'engage'; m('e2').hp = 6; // 개활지 노출
  } else if (idx === 6) {
    // 7단계: 돌격(8") & 근접전(타격 vs 패리)
    tut.selectedId = 'a2';
    tut.targetId = 'e2';
    tut.ctrlTab = 'move';
    m('a1').x = 4.0; m('a1').y = 2.3; m('a1').order = 'engage';
    m('a2').x = 6.2; m('a2').y = 8.8; m('a2').order = 'engage'; m('a2').ap = 3;
    m('e1').x = 14.5; m('e1').y = 3.5; m('e1').order = 'conceal';
    m('e2').x = 12.6; m('e2').y = 8.8; m('e2').order = 'engage'; m('e2').hp = 7;
    tut.moveTarget = { x: 11.7, y: 8.8, label: '⚔️ 돌격 (1" 진입)' };
  } else if (idx === 7) {
    // 8단계: 목표물 점령 & 승리 점수(Crit / Tac / Kill / Primary Op)
    tut.selectedId = 'a2';
    tut.targetId = 'e1';
    tut.ctrlTab = 'move';
    m('a1').x = 4.0; m('a1').y = 2.3; m('a1').order = 'engage'; m('a1').ready = false; m('a1').ap = 0;
    m('a2').x = 9.2; m('a2').y = 9.8; m('a2').order = 'engage'; m('a2').ap = 1;
    m('e1').x = 14.0; m('e1').y = 4.0; m('e1').order = 'conceal';
    m('e2').x = 12.6; m('e2').y = 8.8; m('e2').hp = 0; m('e2').ready = false; m('e2').ap = 0;
  } else if (idx === 8) {
    // 9단계: 반격(Counteract) & 턴 종료 · 다음 TP
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'attack';
    m('a1').x = 4.0; m('a1').y = 2.3; m('a1').order = 'engage'; m('a1').ready = false; m('a1').ap = 0; // 완료 상태 교전 요원!
    m('a2').x = 9.2; m('a2').y = 9.8; m('a2').order = 'conceal'; m('a2').ready = false; m('a2').ap = 0;
    m('e1').x = 14.2; m('e1').y = 3.6; m('e1').order = 'conceal'; m('e1').ready = false; m('e1').ap = 0;
    m('e2').x = 11.6; m('e2').y = 5.4; m('e2').order = 'engage'; m('e2').ready = true;  m('e2').hp = 6;
  } else {
    // 10단계: 미니 1턴 실전 모의전 (졸업 시험: 아군 2 vs 적군 2)
    tut.selectedId = 'a1';
    tut.targetId = 'e2';
    tut.ctrlTab = 'move';
    m('a1').x = 3.0; m('a1').y = 6.8; m('a1').order = 'engage'; m('a1').ap = 3; m('a1').ready = true;
    m('a2').x = 5.2; m('a2').y = 9.8; m('a2').order = 'engage'; m('a2').ap = 3; m('a2').ready = true;
    m('e1').x = 13.6; m('e1').y = 8.4; m('e1').order = 'conceal'; m('e1').hp = 6; m('e1').ready = true;
    m('e2').x = 12.0; m('e2').y = 5.4; m('e2').order = 'engage';  m('e2').hp = 6; m('e2').ready = true;
    tut.skirmishLog = ['⚔️ 미니 실전 모의전 시작! 배운 룰로 아군 2명을 자유롭게 조작해 1턴을 완주하세요.'];
  }
}

function openTutorialMode(mode = 'course') {
  closeLeftDrawer();
  if (currentActiveView !== 'tutorial') {
    tutReturnView = currentActiveView || state.view || 'factions';
  }
  if (!tut) initTutorialState(mode, 0);
  else {
    tut.mode = mode;
    if (mode === 'course') setupTutorialStep(tut.step || 0);
  }
  goToView('tutorial');
  toast('🎓 킬팀 라이트 룰 정밀 튜토리얼 (현재 게임 데이터는 안전하게 유지됩니다)');
}

function exitTutorialMode() {
  const hasAny = state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0;
  const dest = (tutReturnView && tutReturnView !== 'tutorial') ? tutReturnView : (hasAny ? 'tracker' : 'factions');
  goToView(dest);
}

function switchTutorialMode(mode) {
  if (!tut) initTutorialState(mode, 0);
  else {
    tut.mode = mode;
    if (mode === 'course') setupTutorialStep(tut.step || 0);
    else {
      tut.moveMode = '';
      tut.combatBox = null;
      tut.weaponRange = 0;
      tut.selectedId = 'a1';
      tut.targetId = 'e1';
      tut.sandboxMoveId = 'a1';
    }
  }
  renderTutorialView();
}

function selectTutorialChapter(chapIdx) {
  const ch = TUT_CHAPTERS[chapIdx] || TUT_CHAPTERS[0];
  selectTutorialStep(ch.steps[0]);
}

function selectTutorialStep(idx) {
  if (!tut) initTutorialState('course', idx);
  tut.mode = 'course';
  setupTutorialStep(idx);
  renderTutorialView();
}

// --- 2D 기하학: 점-사각형 거리 & 선분-사각형 교차 판정 ---
function distPointToRect(px, py, r) {
  const dx = Math.max(r.x - px, 0, px - (r.x + r.w));
  const dy = Math.max(r.y - py, 0, py - (r.y + r.h));
  return Math.hypot(dx, dy);
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function segIntersectsSeg(ax, ay, bx, by, cx, cy, dx, dy) {
  const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) => (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return (ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy)) &&
         (ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy));
}

function segIntersectsRect(x1, y1, x2, y2, r) {
  if (pointInRect(x1, y1, r) || pointInRect(x2, y2, r)) return true;
  const rx2 = r.x + r.w, ry2 = r.y + r.h;
  return segIntersectsSeg(x1, y1, x2, y2, r.x, r.y, rx2, r.y) ||
         segIntersectsSeg(x1, y1, x2, y2, rx2, r.y, rx2, ry2) ||
         segIntersectsSeg(x1, y1, x2, y2, rx2, ry2, r.x, ry2) ||
         segIntersectsSeg(x1, y1, x2, y2, r.x, ry2, r.x, r.y);
}

// 순수 라이트 룰 사격 가능 여부 · 사거리 · 엄폐 · 시야 방해 · 고지대 판정 엔진
function evalTutorialLOS(atk, def, weaponRange = 0) {
  if (!atk || !def) return null;
  const rawDist = Math.hypot(def.x - atk.x, def.y - atk.y);
  const dist = Math.round(rawDist * 10) / 10;
  const vantageRect = TUT_TERRAINS.find(t => t.type === 'vantage');
  const atkVantage = vantageRect ? pointInRect(atk.x, atk.y, vantageRect) : false;
  const defVantage = vantageRect ? pointInRect(def.x, def.y, vantageRect) : false;
  const isVantage = atkVantage && !defVantage;

  let hasCover = false;
  let coverType = '';
  let isObscured = false;

  TUT_TERRAINS.forEach(t => {
    if (t.type !== 'light' && t.type !== 'heavy') return;
    const dAtk = distPointToRect(atk.x, atk.y, t);
    const dDef = distPointToRect(def.x, def.y, t);
    const crosses = segIntersectsRect(atk.x, atk.y, def.x, def.y, t);
    if (crosses && dDef <= 1.25 && rawDist > 2.0) {
      hasCover = true;
      if (t.type === 'heavy') coverType = 'heavy';
      else if (!coverType) coverType = 'light';
    }
    if (t.type === 'heavy' && crosses && dAtk > 1.05 && dDef > 1.05) {
      isObscured = true;
    }
  });

  const blockReasons = [];
  let vantageOverride = false;
  let outOfRange = false;

  // 1) 공격자 은신 오더 체크
  if (atk.order === 'conceal') {
    blockReasons.push('공격자 은신(Conceal) 상태: Silent 무기가 아니면 교전(Engage) 오더로 바꿔야 사격할 수 있습니다.');
  }
  // 2) 1" 통제 범위 체크
  if (rawDist <= 1.08) {
    blockReasons.push('적 통제 범위(1") 내 근접 교전 중: 너무 가까워서 사격할 수 없습니다. 근접전(Fight)만 가능합니다.');
  }
  // 3) 무기 사거리(Range) 제한 체크 (멀리 떨어져서 못 쏘는 대표적인 이유!)
  if (weaponRange > 0 && rawDist > weaponRange + 0.05) {
    outOfRange = true;
    blockReasons.push(`무기 사거리 초과 (현재 ${dist}" > 무기 사거리 ${weaponRange}"): 피스톨·샷건·화염방사기처럼 Range 제한이 있는 무기는 사거리 밖 적을 쏠 수 없습니다. 더 가까이 이동하거나 사거리 무제한 무기를 쓰세요.`);
  }
  // 4) 엄폐 뒤 은신 타겟 지정 불가 (멀리 떨어져 있고 시야에 보여도 못 쏘는 대표적인 이유!)
  if (def.order === 'conceal' && hasCover && rawDist > 2.0) {
    if (isVantage && coverType === 'light') {
      vantageOverride = true;
    } else {
      blockReasons.push(`엄폐 뒤 은신 타겟 불가 (거리 ${dist}" > 2"): 타겟이 ${coverType==='heavy'?'중엄폐':'경엄폐'} 1" 이내에서 은신(Conceal) 중이면 2" 밖에서 사격 대상으로 지정할 수 없습니다. (해법: 2" 안으로 접근하거나, 엄폐가 안 걸리는 측면으로 우회하거나, 경엄폐라면 고지대에서 조준)`);
    }
  }

  const canShoot = blockReasons.length === 0;
  const blockedReason = blockReasons[0] || '';

  let lineColor = '#10b981';
  let badgeText = '🎯 개활지 사격 가능';
  if (!canShoot) {
    lineColor = '#ef4444';
    if (rawDist <= 1.08) badgeText = '⚔️ 1" 근접 범위 (사격 불가)';
    else if (outOfRange) badgeText = `🚫 사거리 초과 (${dist}" > ${weaponRange}")`;
    else if (atk.order === 'conceal') badgeText = '🚫 공격자 은신 중 (사격 불가)';
    else badgeText = '🚫 엄폐 뒤 은신 타겟 불가 (2" 초과)';
  } else if (isObscured) {
    lineColor = '#a855f7';
    badgeText = '🌫️ 시야 방해 (Obscured · 치명 강등/성공 -1)';
  } else if (vantageOverride) {
    lineColor = '#06b6d4';
    badgeText = '⬆️ 고지대 은신 관통 사격 (Accurate 1)';
  } else if (isVantage) {
    lineColor = '#06b6d4';
    badgeText = '⬆️ 고지대 사격 (Accurate 1)';
  } else if (hasCover) {
    lineColor = '#f59e0b';
    badgeText = '🛡️ 엄폐 사격 (적 자동 방어 +1)';
  }

  return {
    dist,
    weaponRange,
    outOfRange,
    canShoot,
    blockedReason,
    blockReasons,
    hasCover,
    coverType,
    isObscured,
    isVantage,
    vantageOverride,
    lineColor,
    badgeText
  };
}

function getTutorialStepMeta(idx) {
  const list = [
    {
      num: 1, chap: 0, short: '① 선공·CP', title: '1단계 · 게임 구조(TP 1~4) · 선공 주사위 · CP',
      rule: '킬팀 한 판은 4번의 터닝 포인트(TP 1~4)로 진행됩니다. 매 TP 시작마다 1D6 선공 주사위를 굴려 이긴 쪽이 선공/후공을 고르며, TP 2부터는 후공 팀에게 보상으로 +2 CP(선공은 +1 CP)가 주어집니다.',
      appTip: '실제 앱에서는 양 팀 편성이 끝나거나 다음 라운드로 넘어갈 때 전략 페이즈 팝업이 자동으로 열립니다. 언제든 상단 [🎲 선공] 버튼으로도 열 수 있습니다.',
      tasks: [
        { key: 'rollInit',  text: '아래 전략 페이즈 카드에서 [🎲 선공 1D6 굴리기]를 누르세요' },
        { key: 'pickFirst', text: '[🛡️ 내 팀 선공 확정] 버튼을 눌러 선공 차례를 시작하세요' }
      ]
    },
    {
      num: 2, chap: 0, short: '② 오더·사거리', title: '2단계 · 오더(은신/교전) & 왜 멀리서 사격이 안 될까?',
      rule: '멀리 떨어진 적이 눈앞에 보여도 사격이 막히는 대표 이유는 ① 내가 은신(Conceal) 상태, ② 적이 엄폐 1" 뒤 은신(2" 초과), ③ 무기 사거리(Range 6"/8") 초과입니다. 직접 세 가지를 하나씩 확인해 보세요.',
      appTip: '실제 앱 [🔫 공격·무장] 탭에서는 은신 중 비소음 사격을 자동 차단하고, 무기 이름 아래 주황 배지(Range 6" 등)를 터치하면 규칙 설명이 바로 뜹니다.',
      tasks: [
        { key: 'checkConcealBlock', text: '전장에서 은신 중인 [적군 저격수]를 터치해 "공격자 은신 + 엄폐 뒤 은신" 사격 불가 사유를 확인하세요' },
        { key: 'switchEngage',      text: '조종 창에서 내 요원을 [⚔️ 교전(Engage)] 오더로 전환하세요' },
        { key: 'checkRangeBlock',   text: '단거리 [🔫 샷건 (Range 6")]을 든 채 멀리 있는 [적군 보병]을 터치해 "사거리 6" 초과" 불가 사유를 확인하세요' },
        { key: 'switchRifle',       text: '무기를 [🎯 볼트 라이플 (사거리 무제한)]으로 바꿔 사격 가능(초록/주황 선)으로 전환하세요' }
      ]
    },
    {
      num: 3, chap: 0, short: '③ 이동 4종', title: '3단계 · 이동 4종(재배치·대시·돌격·후퇴)과 병행 금지',
      rule: '이동은 재배치(6", 1AP)·대시(3", 1AP)·돌격(8", 1AP)·후퇴(6", 2AP) 4가지입니다. 재배치+대시는 함께 쓸 수 있지만, 재배치와 돌격·후퇴는 같은 활성화에 병행 금지입니다. 또한 재배치·대시로는 적의 빨간 1" 통제 범위 안에 들어갈 수 없습니다.',
      appTip: '실제 앱 [🏃 이동 & AP] 탭은 이미 쓴 이동과 충돌하는 버튼을 자동으로 잠급니다. 실수로 눌렀다면 상단 [↩️ 되돌리기]나 X 닫기 3지선다로 AP를 복구할 수 있습니다.',
      tasks: [
        { key: 'doRep',   text: '[🏃 재배치 (-1 AP)] 클릭 → 전장의 [📍 엄폐 뒤 (6" 내)]로 이동해 돌격/후퇴가 잠기는 걸 확인하세요' },
        { key: 'doDash',  text: '[💨 대시 3" (-1 AP)] 클릭 → 전장의 [📍 추가 3" 대시]로 이동해 재배치+대시 연계를 체험하세요' },
        { key: 'ackMove', text: '병행 금지 요약 카드에서 [✓ 이동 4종 규칙 확인] 버튼을 누르세요' }
      ]
    },
    {
      num: 4, chap: 1, short: '④ 사격·상쇄', title: '4단계 · 사격 주사위 상쇄(1:1 / 2:1) & 엄폐 자동 방어',
      rule: '사격은 공격 주사위(HIT 이상 성공 · 6 치명타)와 방어 주사위(SV 이상 성공 · 6 치명 방어)를 상쇄합니다. 일반 명중 1개는 일반 방어 1개로 막지만, 치명타 1개를 막으려면 치명 방어 1개 또는 일반 방어 2개가 필요합니다. 엄폐(Cover)는 일반 방어 1개를 굴리지 않고 자동 확보합니다.',
      appTip: '실제 앱은 무기를 누를 때가 아니라 [🎲 공격 굴리기]를 누르는 순간 AP를 후차감합니다. 전투 해결기의 [🛡️ 엄폐] 스위치를 켜면 자동 방어 1개가 반영됩니다.',
      tasks: [
        { key: 'openShoot', text: '[🔫 공격·무장] 탭에서 [🔫 볼트 라이플 사격]을 여세요 (아직 AP 미차감)' },
        { key: 'rollAtk',   text: '[🎲 공격 주사위 굴리기 (-1 AP)]를 눌러 치명 1 + 일반 2 명중을 확인하세요' },
        { key: 'rollDef',   text: '[🛡️ 방어 굴리기]를 눌러 엄폐 ✓ 포함 상쇄 매칭(일반 2개 상쇄 → 치명 1개 관통)을 확인하세요' },
        { key: 'applyDmg',  text: '[💥 4 DMG 피해 적용]을 눌러 적 체력이 깎이는 걸 확인하세요' }
      ]
    },
    {
      num: 5, chap: 1, short: '⑤ 시야방해·고지', title: '5단계 · 시야 방해(Obscured) 강등 & 고지대(Vantage)',
      rule: '사격선이 양쪽 모두 1" 넘게 떨어진 중엄폐(Heavy) 벽을 통과하면 시야 방해(Obscured)가 걸려 공격 치명타가 일반으로 강등되고, 일반 성공 1개가 자동 제거됩니다. 반면 고지대(Vantage, 2"↑)에 올라 내려다보고 쏘면 Accurate 1(주사위 1개 자동 일반 성공) 보너스를 얻습니다.',
      appTip: '실제 앱 전투 해결기에서 [🌫️ 시야 방해]와 [⬆️ 고지대] 칩을 켜면 치명타 강등·제거·자동 성공이 전부 자동 계산됩니다.',
      tasks: [
        { key: 'obsShoot',  text: '중엄폐 너머 [적군 저격수]를 향해 [🌫️ 시야 방해 사격 굴리기]를 눌러 치명타 강등 & 일반 1개 제거를 확인하세요' },
        { key: 'climbVant', text: '[🏃 이동 & AP] 탭 → [🏃 재배치 (-1 AP)] 후 전장의 [⬆️ 고지대 등반] 지점으로 올라가세요' },
        { key: 'vantShoot', text: '[🔫 공격·무장] 탭에서 [⬆️ 고지대 사격 굴리기]를 눌러 ✓ AUTO(Accurate 1)를 확인하세요' }
      ]
    },
    {
      num: 6, chap: 1, short: '⑥ 부상·리롤', title: '6단계 · 부상(Injured) 페널티 & CP 지휘 리롤',
      rule: '체력이 최대치의 절반 미만으로 떨어지면 부상(Injured) 상태가 되어 이동력 -2", 모든 무기 명중 요구치 +1(예: 3+ → 4+) 페널티를 받습니다. 중요한 주사위가 실패했을 때는 팀 자원인 CP를 1 소모해 주사위 1개를 다시 굴릴 수 있습니다(지휘 리롤).',
      appTip: '실제 앱은 체력이 절반 미만이 되면 카드에 빨간 경고 테두리와 [⚠️ 부상] 배지를 띄우고, 전투 해결기 명중 요구치에 +1을 자동 반영합니다.',
      tasks: [
        { key: 'rollInj',  text: '부상(5/12W · 4+ 명중) 상태에서 [🎲 부상 사격 굴리기]를 눌러 눈 3이 실패(MISS)하는 걸 확인하세요' },
        { key: 'cpReroll', text: '[↻ 지휘 리롤 (-1 CP)] 버튼을 눌러 실패한 눈 3을 다시 굴려 명중으로 살려내세요' }
      ]
    },
    {
      num: 7, chap: 1, short: '⑦ 돌격·근접', title: '7단계 · 돌격(8") & 근접전(타격 vs 패리)',
      rule: '근접전(Fight)은 적 1" 통제 범위 안에서만 가능하므로, 먼저 교전 상태로 돌격(Charge: 8")해 1" 안으로 진입합니다. 근접전은 양쪽이 주사위를 동시에 굴린 뒤 공격자부터 번갈아 [타격(피해 주기)] 또는 [패리(상대 성공 주사위 1개 지우기)]를 선택합니다.',
      appTip: '상대 체력이 낮아 내 타격으로 끝낼 수 있으면 바로 타격해 반격을 끊고, 상대가 살아남아 아프게 반격할 것 같으면 패리로 방어하는 것이 핵심입니다.',
      tasks: [
        { key: 'clickCharge', text: '[🏃 이동 & AP] 탭에서 [⚡ 돌격 8" (-1 AP)]을 누르세요' },
        { key: 'doCharge',    text: '전장의 [⚔️ 돌격 (1" 진입)] 지점을 터치해 적군 보병 1" 안으로 붙으세요' },
        { key: 'parryOnce',   text: '[⚔️ 체인소드 근접전] → 주사위 굴림 후 [🛡️ 패리(Parry)]를 1회 눌러 상대 반격을 지워보세요' },
        { key: 'winMelee',    text: '남은 주사위로 [⚔️ 타격(Strike)]을 눌러 적군 보병을 제압하세요' }
      ]
    },
    {
      num: 8, chap: 2, short: '⑧ 목표·점수', title: '8단계 · 목표물 점령 & 승리 점수(Crit / Tac / Kill Op)',
      rule: '킬팀 승패는 총 승리 점수(VP)로 결정됩니다. ① Crit Op(목표물 점령·미션 액션), ② Tac Op(비밀 작전), ③ Kill Op(적 처치 수 비례 자동 점수), ④ Primary Op(셋 중 하나를 지정해 점수의 절반 올림 보너스)를 합산합니다.',
      appTip: '실제 앱 상단 [🎒 토큰 → 🏆 점수판]에서 적을 쓰러뜨릴 때마다 Kill Op 점수가 자동 계산되며, Primary Op를 고르면 총 VP가 바로 반영됩니다.',
      tasks: [
        { key: 'capObj',     text: '목표물 1" 위에서 [🎯 미션 액션 (-1 AP)]을 눌러 Crit Op +1 VP를 획득하세요' },
        { key: 'pickPrimary', text: '아래 미니 점수판에서 [★ Primary Op: Kill Op]를 선택해 보너스 VP가 더해지는 걸 확인하세요' }
      ]
    },
    {
      num: 9, chap: 2, short: '⑨ 반격·TP', title: '9단계 · 반격(Counteract) & 턴 종료 · 다음 TP',
      rule: '내 팀에 대기 중인 요원이 0명인데 상대 팀에 아직 대기 요원이 남았다면, 내 차례에 이미 완료된 [교전(Engage)] 요원 1명으로 무료 1 AP [반격(Counteract)]을 수행할 수 있습니다(요원당 TP별 1회). 양 팀 모두 끝나면 다음 TP로 넘어가 AP·대기 상태가 초기화됩니다.',
      appTip: '실제 앱은 내 팀 대기 요원이 0명일 때 교전 완료 요원을 열면 하단에 [⚡ 반격(Counteract) 완료] 버튼을 띄워주고, 양 팀 모두 끝나면 YES/NO 다음 턴 팝업을 띄웁니다.',
      tasks: [
        { key: 'doCounteract', text: '대기 0명 상황에서 완료된 교전 요원(소총수)으로 [⚡ 반격(Counteract) 사격 실행]을 누르세요' },
        { key: 'nextTp',       text: '양 팀 완료 후 나타나는 라운드 종료 배너에서 [✅ 예 — TP 2로 넘어가기]를 눌러 초기화를 확인하세요' }
      ]
    },
    {
      num: 10, chap: 2, short: '⑩ 미니 실전', title: '10단계 · 🏆 미니 1턴 실전 모의전 (졸업 시험)',
      rule: '지금까지 배운 라이트 룰을 모두 써서 아군 2명(소총수·돌격병)으로 적군 2명을 상대로 1개 라운드를 직접 플레이해 보세요! 내 요원 1명이 턴을 마치면 적군 AI가 자동으로 1명 움직입니다.',
      appTip: '목표물 점령(1 AP) 또는 적 1명 이상 격파를 달성하고, 아군 2명 모두 [✓ 턴 종료]를 마치면 튜토리얼 졸업입니다!',
      tasks: [
        { key: 'skGoal',   text: '목표물을 점령하거나 적군 1명 이상을 격파하세요' },
        { key: 'skFinish', text: '아군 소총수와 아군 돌격병 2명 모두 [✓ 턴 종료]로 활성화를 마치세요' }
      ]
    }
  ];
  return list[idx] || list[0];
}

function isTutStepComplete(idx) {
  if (!tut) return false;
  const meta = getTutorialStepMeta(idx);
  return meta.tasks.every(t => !!tut.subDone[t.key]);
}

function markTutSubDone(key) {
  if (!tut) return;
  if (tut.subDone[key]) return;
  tut.subDone[key] = true;
  if (isTutStepComplete(tut.step) && !tut.completedSteps.includes(tut.step)) {
    tut.completedSteps.push(tut.step);
    toast(`🎉 ${tut.step + 1}단계 완료!`);
  }
}

function getNextTutHintKey() {
  if (!tut || tut.mode !== 'course') return '';
  const meta = getTutorialStepMeta(tut.step);
  const firstPending = meta.tasks.find(t => !tut.subDone[t.key]);
  return firstPending ? firstPending.key : '';
}

function renderTutorialBoardSvg() {
  const atk = tut.models.find(m => m.id === tut.selectedId) || tut.models[0];
  const def = tut.targetId ? tut.models.find(m => m.id === tut.targetId) : null;
  const wRange = tut.weaponRange || 0;
  const los = (atk && def && atk.id !== def.id && def.hp > 0) ? evalTutorialLOS(atk, def, wRange) : null;
  const hintKey = getNextTutHintKey();

  let gridLines = '';
  for (let gx = 1; gx < TUT_BOARD_W; gx++) {
    gridLines += `<line x1="${gx*TUT_SCALE}" y1="0" x2="${gx*TUT_SCALE}" y2="${TUT_BOARD_H*TUT_SCALE}" stroke="#1e293b" stroke-width="${gx%6===0?'1.1':'0.6'}" stroke-dasharray="${gx%6===0?'':'2 3'}"/>`;
  }
  for (let gy = 1; gy < TUT_BOARD_H; gy++) {
    gridLines += `<line x1="0" y1="${gy*TUT_SCALE}" x2="${TUT_BOARD_W*TUT_SCALE}" y2="${gy*TUT_SCALE}" stroke="#1e293b" stroke-width="${gy%6===0?'1.1':'0.6'}" stroke-dasharray="${gy%6===0?'':'2 3'}"/>`;
  }

  const terrainSvg = TUT_TERRAINS.map(t => {
    const x = t.x * TUT_SCALE, y = t.y * TUT_SCALE, w = t.w * TUT_SCALE, h = t.h * TUT_SCALE;
    if (t.type === 'vantage') {
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#0e2938" fill-opacity="0.72" stroke="#06b6d4" stroke-width="1.8" stroke-dasharray="5 3"/>
        <text x="${x + w/2}" y="${y + 13}" fill="#67e8f9" font-size="9" font-weight="900" text-anchor="middle">${t.label} (2"↑)</text>`;
    } else if (t.type === 'heavy') {
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#334155" stroke="#94a3b8" stroke-width="1.8"/>
        <text x="${x + w/2}" y="${y + h/2 + 3}" fill="#f8fafc" font-size="8.5" font-weight="900" text-anchor="middle" transform="rotate(-90 ${x+w/2} ${y+h/2})">${t.label} (시야방해)</text>`;
    } else {
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#45331e" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3 2"/>
        <text x="${x + w/2}" y="${y + h/2 + 3}" fill="#fde68a" font-size="8" font-weight="800" text-anchor="middle">${t.label}</text>`;
    }
  }).join('');

  const ox = TUT_OBJECTIVE.x * TUT_SCALE, oy = TUT_OBJECTIVE.y * TUT_SCALE;
  const objColor = tut.objCaptured ? '#06b6d4' : '#f97316';
  const objSvg = `
    <circle cx="${ox}" cy="${oy}" r="${TUT_SCALE * 1.15}" fill="${objColor}" fill-opacity="0.14" stroke="${objColor}" stroke-width="1.5" stroke-dasharray="4 3"/>
    <circle cx="${ox}" cy="${oy}" r="6" fill="${objColor}" stroke="#fff" stroke-width="1.2"/>
    <text x="${ox}" y="${oy + 18}" fill="${tut.objCaptured ? '#67e8f9' : '#fdba74'}" font-size="8.5" font-weight="900" text-anchor="middle">${tut.objCaptured ? '🛡️ 점령됨 (+1 VP)' : '🎯 목표물'}</text>`;

  // Weapon range ring (when Range 6" or 8" active!) + movement ring + 1" enemy Control Range
  let rangeOverlay = '';
  if (wRange > 0 && atk && atk.hp > 0 && !tut.moveMode) {
    rangeOverlay += `
      <circle cx="${atk.x*TUT_SCALE}" cy="${atk.y*TUT_SCALE}" r="${wRange*TUT_SCALE}" fill="#f59e0b" fill-opacity="0.06" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="5 4"/>
      <text x="${atk.x*TUT_SCALE}" y="${Math.max(12, (atk.y - wRange)*TUT_SCALE + 10)}" fill="#fde68a" font-size="8.5" font-weight="900" text-anchor="middle">사거리 ${wRange}" 한계</text>`;
  }
  if (tut.moveMode && atk) {
    const effM = (atk.hp < atk.maxHp / 2) ? Math.max(2, atk.m - 2) : atk.m;
    const radIn = tut.moveMode === 'charge' ? (effM + 2) : (tut.moveMode === 'dash' ? 3 : effM);
    const col = tut.moveMode === 'charge' ? '#f59e0b' : '#06b6d4';
    rangeOverlay += `<circle cx="${atk.x*TUT_SCALE}" cy="${atk.y*TUT_SCALE}" r="${radIn*TUT_SCALE}" fill="${col}" fill-opacity="0.10" stroke="${col}" stroke-width="1.7" stroke-dasharray="6 4"/>`;
  }
  tut.models.filter(m => m.team === 'enemy' && m.hp > 0).forEach(en => {
    rangeOverlay += `<circle cx="${en.x*TUT_SCALE}" cy="${en.y*TUT_SCALE}" r="${1*TUT_SCALE}" fill="#ef4444" fill-opacity="${tut.moveMode?'0.20':'0.07'}" stroke="#ef4444" stroke-width="${tut.moveMode?'1.4':'0.9'}" stroke-dasharray="3 2"/>`;
  });

  // Guided destination marker
  let targetSpotSvg = '';
  if (tut.mode === 'course' && tut.moveMode && tut.moveTarget && tut.step !== 9) {
    const tx = tut.moveTarget.x * TUT_SCALE, ty = tut.moveTarget.y * TUT_SCALE;
    const col = tut.moveMode === 'charge' ? '#f59e0b' : '#10b981';
    targetSpotSvg = `
      <g onclick="onTutWaypointClick(event)" style="cursor:pointer;">
        <circle cx="${tx}" cy="${ty}" r="14" fill="${col}" fill-opacity="0.28" stroke="${col}" stroke-width="2.2"/>
        <circle cx="${tx}" cy="${ty}" r="5" fill="#fff"/>
        <rect x="${tx - 44}" y="${ty - 29}" width="88" height="16" rx="4" fill="#090d14" stroke="${col}" stroke-width="1.2"/>
        <text x="${tx}" y="${ty - 18}" fill="#fff" font-size="8.5" font-weight="900" text-anchor="middle">${esc(tut.moveTarget.label)}</text>
      </g>`;
  }

  // LOS line
  let losSvg = '';
  if (los && atk && def) {
    const x1 = atk.x * TUT_SCALE, y1 = atk.y * TUT_SCALE;
    const x2 = def.x * TUT_SCALE, y2 = def.y * TUT_SCALE;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    losSvg = `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${los.lineColor}" stroke-width="2.4" stroke-dasharray="${los.canShoot ? '6 3' : '4 4'}"/>
      <rect x="${mx - 23}" y="${my - 9}" width="46" height="16" rx="5" fill="#090d14" stroke="${los.lineColor}" stroke-width="1.2"/>
      <text x="${mx}" y="${my + 2.5}" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">${los.dist}"</text>`;
  }

  // Models
  const modelsSvg = tut.models.map(m => {
    const cx = m.x * TUT_SCALE, cy = m.y * TUT_SCALE;
    const isSel = m.id === tut.selectedId;
    const isTgt = m.id === tut.targetId;
    const dead = m.hp <= 0;
    const injured = !dead && m.hp < (m.maxHp / 2);
    const fill = dead ? '#1e293b' : (m.team === 'my' ? '#083344' : '#3b1219');
    const stroke = dead ? '#475569' : (isSel ? '#22d3ee' : (isTgt ? '#f59e0b' : (m.team === 'my' ? '#06b6d4' : '#ef4444')));
    const pulseEnemy = tut.mode === 'course' && (
      (hintKey === 'checkConcealBlock' && m.id === 'e1') ||
      (hintKey === 'checkRangeBlock' && m.id === 'e2')
    );
    const ordFill = m.order === 'engage' ? '#f59e0b' : '#06b6d4';
    const ordSym = m.order === 'engage' ? '⚔' : '🛡';
    const shortNm = m.name.split(' ')[1] || m.name;
    return `
      <g onclick="onTutModelClick('${m.id}', event)" style="cursor:pointer;${dead?'opacity:0.42;':''}">
        ${pulseEnemy ? `<circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="4 3"/>` : ''}
        ${isSel ? `<circle cx="${cx}" cy="${cy}" r="15" fill="none" stroke="#67e8f9" stroke-width="1.8"/>` : ''}
        <circle cx="${cx}" cy="${cy}" r="11.5" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <text x="${cx}" y="${cy + 4}" font-size="11" text-anchor="middle">${dead ? '💀' : m.icon}</text>
        <circle cx="${cx + 9}" cy="${cy - 9}" r="5.5" fill="${ordFill}" stroke="#090d14" stroke-width="1"/>
        <text x="${cx + 9}" y="${cy - 6.5}" font-size="6.5" text-anchor="middle" fill="#090d14" font-weight="900">${ordSym}</text>
        <rect x="${cx - 28}" y="${cy + 13}" width="56" height="12" rx="3" fill="${injured?'#450a0a':'#090d14'}" fill-opacity="0.9"/>
        <text x="${cx}" y="${cy + 21.5}" fill="${injured?'#fca5a5':'#e2e8f0'}" font-size="7.5" font-weight="800" text-anchor="middle">${esc(shortNm)} ${m.hp}W</text>
      </g>`;
  }).join('');

  const boardFooter = los ? `
    <div class="space-y-1 mt-2">
      <div class="flex items-center justify-between gap-2" style="padding:6px 9px;border-radius:9px;background:var(--deep);border:1px solid ${los.lineColor}88;">
        <span style="font-size:11.5px;font-weight:900;color:${los.lineColor};">${los.badgeText}</span>
        <span class="mono" style="font-size:11px;color:var(--muted);">거리 ${los.dist}" · 무기 ${wRange>0?`Range ${wRange}"`:'무제한'}</span>
      </div>
      ${!los.canShoot ? `
        <div class="tut-reason-card">
          <div style="font-weight:900;margin-bottom:2px;">❓ 왜 사격이 불가능한가요?</div>
          ${los.blockReasons.map(r => `<div>• ${esc(r)}</div>`).join('')}
        </div>` : ''}
    </div>
  ` : `<div class="text-center mt-2" style="font-size:11px;color:var(--dim);">${tut.mode==='course' && tut.step===9 && tut.moveMode ? '전장 위의 원하는 위치를 터치해 이동하세요! (적 1" 빨간 원 주의)' : '전장의 적 토큰을 터치하면 거리·사거리·엄폐·은신 판정 사유가 실시간으로 표시됩니다.'}</div>`;

  return `
    <div class="tut-board-wrap">
      <svg id="tut-svg-board" viewBox="0 0 ${TUT_BOARD_W*TUT_SCALE} ${TUT_BOARD_H*TUT_SCALE}" xmlns="http://www.w3.org/2000/svg" onclick="onTutBoardBgClick(event)">
        <rect x="0" y="0" width="${TUT_BOARD_W*TUT_SCALE}" height="${TUT_BOARD_H*TUT_SCALE}" fill="#0d1320"/>
        ${gridLines}
        ${terrainSvg}
        ${objSvg}
        ${rangeOverlay}
        ${losSvg}
        ${targetSpotSvg}
        ${modelsSvg}
        <text x="6" y="11" fill="#64748b" font-size="8" font-weight="700">1칸 = 1인치 (18" × 12" 라이트 룰 전장)</text>
      </svg>
      ${boardFooter}
    </div>`;
}

function onTutModelClick(modelId, ev) {
  if (ev) ev.stopPropagation();
  if (!tut) return;
  const clicked = tut.models.find(m => m.id === modelId);
  if (!clicked) return;

  if (tut.mode === 'sandbox') {
    tut.sandboxMoveId = clicked.id;
    if (clicked.team === 'enemy') {
      tut.targetId = clicked.id;
      toast(`🎯 타겟·이동 선택: ${clicked.name} — 전장 빈 곳을 터치해 이동 가능`);
    } else {
      tut.selectedId = clicked.id;
      toast(`🛡️ 공격자·이동 선택: ${clicked.name} — 전장 빈 곳을 터치해 이동 가능`);
    }
    renderTutorialView();
    return;
  }

  // Course mode
  if (clicked.team === 'enemy') {
    tut.targetId = clicked.id;
    const atk = tut.models.find(m => m.id === tut.selectedId);
    if (tut.step === 1 && clicked.id === 'e1') {
      markTutSubDone('checkConcealBlock');
      toast('🚫 확인 완료! 엄폐 뒤 은신 적은 2" 밖에서 사격 불가입니다.');
    } else if (tut.step === 1 && clicked.id === 'e2') {
      if (atk && atk.order === 'engage' && tut.weaponRange === 6) {
        markTutSubDone('checkRangeBlock');
        toast('🚫 사거리 6" 초과 확인! 이제 무제한 라이플로 무기를 바꿔 보세요.');
      } else if (atk && atk.order === 'conceal') {
        toastWarn('먼저 내 요원을 [⚔️ 교전(Engage)] 오더로 전환해 주세요!');
      }
    }
  } else {
    if (tut.step === 9 && clicked.hp > 0) {
      tut.selectedId = clicked.id;
      tut.moveMode = '';
      tut.combatBox = null;
    } else if (tut.step !== 9) {
      tut.selectedId = clicked.id;
    }
  }
  renderTutorialView();
}

function onTutWaypointClick(ev) {
  if (ev) ev.stopPropagation();
  if (!tut || !tut.moveMode || !tut.moveTarget) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!atk) return;
  atk.x = tut.moveTarget.x;
  atk.y = tut.moveTarget.y;
  const wasMode = tut.moveMode;
  tut.moveMode = '';

  if (tut.step === 2 && wasMode === 'reposition') {
    markTutSubDone('doRep');
    tut.moveTarget = { x: 8.6, y: 7.4, label: '📍 추가 3" 대시' };
    toast('🏃 재배치(6") 완료! 이제 돌격/후퇴는 잠겼지만 [💨 대시 3"]는 추가로 쓸 수 있습니다.');
  } else if (tut.step === 2 && wasMode === 'dash') {
    markTutSubDone('doDash');
    tut.moveTarget = null;
    toast('💨 대시(3") 완료! 재배치 + 대시로 총 9" 전진했습니다.');
  } else if (tut.step === 4 && wasMode === 'reposition') {
    markTutSubDone('climbVant');
    tut.ctrlTab = 'attack';
    tut.targetId = 'e1';
    tut.combatBox = null;
    toast('⬆️ 고지대 등반 완료! 이제 [⬆️ 고지대 사격 굴리기]를 눌러 Accurate 1을 확인하세요.');
  } else if (tut.step === 6 && wasMode === 'charge') {
    markTutSubDone('doCharge');
    tut.ctrlTab = 'attack';
    tut.targetId = 'e2';
    toast('⚔️ 적 1" 통제 범위 진입 완료! 이제 [⚔️ 체인소드 근접전]을 시작하세요.');
  }
  renderTutorialView();
}

function onTutBoardBgClick(ev) {
  if (!tut) return;
  const svg = document.getElementById('tut-svg-board');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  const x = Math.round(Math.max(0.7, Math.min(TUT_BOARD_W - 0.7, ((ev.clientX - rect.left) / rect.width) * TUT_BOARD_W)) * 10) / 10;
  const y = Math.round(Math.max(0.7, Math.min(TUT_BOARD_H - 0.7, ((ev.clientY - rect.top) / rect.height) * TUT_BOARD_H)) * 10) / 10;

  if (tut.mode === 'sandbox') {
    const sel = tut.models.find(m => m.id === (tut.sandboxMoveId || tut.selectedId));
    if (!sel) return;
    sel.x = x; sel.y = y;
    renderTutorialView();
    return;
  }

  // Step 10 (Mini Skirmish free movement!)
  if (tut.mode === 'course' && tut.step === 9 && tut.moveMode) {
    const atk = tut.models.find(m => m.id === tut.selectedId);
    if (!atk) return;
    const dist = Math.hypot(x - atk.x, y - atk.y);
    const effM = (atk.hp < atk.maxHp / 2) ? Math.max(2, atk.m - 2) : atk.m;
    const maxDist = tut.moveMode === 'charge' ? (effM + 2) : (tut.moveMode === 'dash' ? 3 : effM);
    if (dist > maxDist + 0.15) {
      toastWarn(`⚠️ 이동 거리 초과! 최대 ${maxDist}" 이내 지점을 터치하세요 (선택 ${Math.round(dist*10)/10}").`);
      return;
    }
    const nearEnemy = tut.models.find(e => e.team === 'enemy' && e.hp > 0 && Math.hypot(x - e.x, y - e.y) <= 1.05);
    if (tut.moveMode !== 'charge' && nearEnemy) {
      toastWarn('⛔ 재배치·대시로는 적의 빨간 1" 통제 범위 안으로 들어갈 수 없습니다! (돌격만 가능)');
      return;
    }
    if (tut.moveMode === 'charge' && !nearEnemy) {
      toastWarn('⚠️ 돌격(Charge)은 적의 빨간 1" 통제 범위 안으로 진입해야 합니다!');
      return;
    }
    atk.x = x; atk.y = y;
    const modeName = tut.moveMode === 'charge' ? '돌격' : (tut.moveMode === 'dash' ? '대시' : '재배치');
    tut.moveMode = '';
    tut.skirmishLog.unshift(`🏃 ${atk.name} ${modeName} 완료 (${Math.round(dist*10)/10}")`);
    renderTutorialView();
  }
}

// --- Step 1 Initiative actions ---
function tutStep1RollInit() {
  if (!tut) return;
  tut.initRoll = { my: 5, en: 3, picked: null };
  markTutSubDone('rollInit');
  toast('🎲 선공 굴림 결과: 내 팀 5 vs 상대 3 — 내 팀 승리!');
  renderTutorialView();
}

function tutStep1PickFirst(who) {
  if (!tut || !tut.initRoll) return;
  tut.initRoll.picked = who;
  markTutSubDone('pickFirst');
  toast(who === 'my' ? '🛡️ 내 팀 선공 확정! 화력 페이즈를 시작합니다.' : '⚔️ 상대에게 선공을 넘기고 후공을 선택했습니다.');
  renderTutorialView();
}

// --- Step 2 Order & Weapon Range switch ---
function tutToggleOrder(modelId) {
  if (!tut) return;
  const m = tut.models.find(x => x.id === (modelId || tut.selectedId));
  if (!m) return;
  m.order = m.order === 'engage' ? 'conceal' : 'engage';
  if (tut.mode === 'course' && tut.step === 1 && m.id === 'a1' && m.order === 'engage') {
    markTutSubDone('switchEngage');
    tut.ctrlTab = 'attack';
    toast('⚔️ 교전 전환! 이제 단거리 [🔫 샷건 (6")] 상태로 [적군 보병]을 눌러 사거리 제한을 확인하세요.');
  }
  renderTutorialView();
}

function tutSetWeaponRange(rng) {
  if (!tut) return;
  tut.weaponRange = rng;
  if (tut.mode === 'course' && tut.step === 1 && rng === 0) {
    tut.targetId = 'e2';
    const atk = tut.models.find(m => m.id === 'a1');
    if (atk && atk.order === 'engage') {
      markTutSubDone('switchRifle');
      toast('🎯 볼트 라이플(사거리 무제한) 장착! 이제 멀리 있는 교전 적을 조준할 수 있습니다.');
    } else {
      toastWarn('먼저 내 요원을 교전(Engage) 오더로 바꿔 주세요!');
    }
  }
  renderTutorialView();
}

// --- Movement (Steps 3, 5, 7, 10) ---
function tutStartMove(type) {
  if (!tut) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!atk || !atk.ready) return;
  const cost = type === 'fallback' ? 2 : 1;
  if (atk.ap < cost) { toastWarn(`잔여 AP가 부족합니다! (필요 ${cost} AP)`); return; }
  if (type === 'charge' && atk.order === 'conceal') { toastWarn('돌격은 교전(Engage) 오더가 필요합니다.'); return; }
  if (tut.moveMode === type) return;

  atk.ap = Math.max(0, atk.ap - cost);
  if (!Array.isArray(atk.usedActions)) atk.usedActions = [];
  atk.usedActions.push(type);
  tut.moveMode = type;

  if (tut.step === 2 && type === 'reposition') {
    toast('🏃 -1 AP! 전장의 [📍 엄폐 뒤 (6" 내)] 지점을 터치하세요.');
  } else if (tut.step === 2 && type === 'dash') {
    toast('💨 -1 AP! 전장의 [📍 추가 3" 대시] 지점을 터치하세요.');
  } else if (tut.step === 4 && type === 'reposition') {
    toast('🏃 -1 AP! 전장의 [⬆️ 고지대 등반] 지점을 터치하세요.');
  } else if (tut.step === 6 && type === 'charge') {
    markTutSubDone('clickCharge');
    toast('⚡ -1 AP! 전장의 [⚔️ 돌격 (1" 진입)] 지점을 터치하세요.');
  } else if (tut.step === 9) {
    toast(`📍 전장 위의 원하는 위치를 터치해 ${type==='charge'?'돌격(적 1" 내)':(type==='dash'?'3" 대시':'6" 재배치')}하세요!`);
  }
  renderTutorialView();
}

function tutAckMoveRules() {
  markTutSubDone('ackMove');
  renderTutorialView();
}

// --- Combat (Steps 4, 5, 6, 7, 9, 10) ---
function tutOpenAttack(mode, specialTag = '') {
  if (!tut) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  const def = tut.models.find(m => m.id === tut.targetId);
  if (!atk || !def || def.hp <= 0) { toastWarn('살아있는 타겟을 전장에서 먼저 선택하세요.'); return; }
  if (atk.ap < 1 && specialTag !== 'counteract') { toastWarn('잔여 AP가 부족합니다.'); return; }

  const los = evalTutorialLOS(atk, def, tut.weaponRange || 0);
  if (mode === 'ranged' && los && !los.canShoot) {
    toastWarn(`🚫 ${los.blockedReason}`);
    return;
  }
  if (mode === 'melee' && los && los.dist > 1.15) {
    toastWarn('🚫 근접전은 적 1" 통제 범위 안에서만 가능합니다! 먼저 돌격(Charge)하세요.');
    return;
  }

  tut.combatBox = {
    mode,
    specialTag,
    apDeducted: false,
    rolledAtk: false,
    atkDice: [],
    rolledDef: false,
    defDice: [],
    rerolledOnce: false,
    coverAuto: (mode === 'ranged' && los && los.hasCover) ? 1 : 0,
    isVantage: !!(los && los.isVantage),
    isObscured: !!(los && los.isObscured),
    isInjured: atk.hp < (atk.maxHp / 2),
    cancelLines: [],
    dmg: 0,
    applied: false,
    defMeleeDice: [],
    meleeAtkDmg: 0,
    meleeDefDmg: 0,
    parriedCount: 0,
    meleeLog: []
  };
  if (tut.step === 3 && mode === 'ranged') markTutSubDone('openShoot');
  renderTutorialView();
}

function tutRollCombatAtk() {
  if (!tut || !tut.combatBox) return;
  const cb = tut.combatBox;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!cb.apDeducted && atk && cb.specialTag !== 'counteract') {
    atk.ap = Math.max(0, atk.ap - 1);
    cb.apDeducted = true;
  }

  if (cb.mode === 'ranged') {
    if (tut.step === 3) {
      // Step 4: Deterministic 1 Crit + 2 Hit + 1 Miss so cancellation table is crystal clear
      cb.atkDice = [
        { val: 6, res: 'crit', auto: false, discarded: false },
        { val: 5, res: 'hit',  auto: false, discarded: false },
        { val: 4, res: 'hit',  auto: false, discarded: false },
        { val: 2, res: 'miss', auto: false, discarded: false }
      ];
      cb.rolledAtk = true;
      markTutSubDone('rollAtk');
      toast('🎲 공격 굴림 완료 (-1 AP 후차감): 치명 1 · 일반 2 명중!');
    } else if (tut.step === 4 && cb.specialTag === 'obscured') {
      // Step 5 part 1: Obscured downgrade (6 -> HIT, one HIT discarded!)
      cb.atkDice = [
        { val: 6, res: 'hit',  auto: false, discarded: false, downgraded: true },
        { val: 5, res: 'hit',  auto: false, discarded: true  },
        { val: 4, res: 'hit',  auto: false, discarded: false },
        { val: 2, res: 'miss', auto: false, discarded: false }
      ];
      cb.rolledAtk = true;
      markTutSubDone('obsShoot');
      toast('🌫️ 시야 방해 적용! 6(치명)→일반 강등 & 일반 성공 1개 자동 제거!');
    } else if (tut.step === 4 && cb.isVantage) {
      // Step 5 part 2: Vantage Accurate 1
      cb.atkDice = [
        { val: 6, res: 'hit',  auto: true,  discarded: false },
        { val: 6, res: 'crit', auto: false, discarded: false },
        { val: 4, res: 'hit',  auto: false, discarded: false },
        { val: 2, res: 'miss', auto: false, discarded: false }
      ];
      cb.rolledAtk = true;
      markTutSubDone('vantShoot');
      toast('⬆️ 고지대 Accurate 1 발동! 주사위 1개가 자동 성공(✓ AUTO)되었습니다.');
    } else if (tut.step === 5) {
      // Step 6: Injured (3+ -> 4+) so rolling a '3' is a MISS!
      cb.atkDice = [
        { val: 5, res: 'hit',  auto: false, discarded: false },
        { val: 4, res: 'hit',  auto: false, discarded: false },
        { val: 3, res: 'miss', auto: false, discarded: false, injMiss: true },
        { val: 1, res: 'miss', auto: false, discarded: false }
      ];
      cb.rolledAtk = true;
      markTutSubDone('rollInj');
      toast('⚠️ 부상(4+ 명중) 때문에 눈 3이 실패(MISS)했습니다! CP 리롤로 살려보세요.');
    } else {
      // Step 10 Mini Skirmish: real D6 rolls!
      const hitNeed = cb.isInjured ? 4 : 3;
      const rollCnt = cb.isVantage ? 3 : 4;
      cb.atkDice = [];
      if (cb.isVantage) cb.atkDice.push({ val: 6, res: 'hit', auto: true, discarded: false });
      for (let i = 0; i < rollCnt; i++) {
        const v = rollD6();
        let res = v === 6 ? 'crit' : (v >= hitNeed ? 'hit' : 'miss');
        let downgraded = false;
        if (cb.isObscured && res === 'crit') { res = 'hit'; downgraded = true; }
        cb.atkDice.push({ val: v, res, auto: false, discarded: false, downgraded });
      }
      if (cb.isObscured) {
        const h = cb.atkDice.find(d => d.res === 'hit' && !d.discarded);
        if (h) h.discarded = true;
      }
      cb.rolledAtk = true;
    }
  } else {
    // Melee clash
    if (tut.step === 6) {
      cb.atkDice = [
        { val: 6, res: 'crit', used: false },
        { val: 5, res: 'hit',  used: false },
        { val: 4, res: 'hit',  used: false },
        { val: 2, res: 'miss', used: false }
      ];
      cb.defMeleeDice = [
        { val: 5, res: 'hit',  used: false },
        { val: 4, res: 'hit',  used: false },
        { val: 2, res: 'miss', used: false }
      ];
    } else {
      cb.atkDice = Array.from({ length: 4 }, () => {
        const v = rollD6();
        return { val: v, res: v === 6 ? 'crit' : (v >= 3 ? 'hit' : 'miss'), used: false };
      });
      cb.defMeleeDice = Array.from({ length: 3 }, () => {
        const v = rollD6();
        return { val: v, res: v === 6 ? 'crit' : (v >= 4 ? 'hit' : 'miss'), used: false };
      });
    }
    cb.rolledAtk = true;
    cb.meleeLog = ['🔥 근접 주사위 동시 굴림 완료! 공격자부터 [🛡️ 패리] 또는 [⚔️ 타격]을 선택하세요.'];
  }
  renderTutorialView();
}

function tutStep6CpReroll() {
  if (!tut || !tut.combatBox) return;
  if (tut.cp <= 0) { toastWarn('CP가 부족합니다.'); return; }
  const cb = tut.combatBox;
  const targetDie = cb.atkDice.find(d => d.injMiss) || cb.atkDice.find(d => !d.auto && d.res === 'miss');
  if (!targetDie) return;
  tut.cp -= 1;
  targetDie.val = 6;
  targetDie.res = 'crit';
  targetDie.injMiss = false;
  targetDie.rerolled = true;
  cb.rerolledOnce = true;
  markTutSubDone('cpReroll');
  toast('↻ 지휘 리롤(-1 CP) 성공! 실패했던 눈 3이 치명타(6)로 바뀌었습니다!');
  renderTutorialView();
}

function tutRollCombatDef() {
  if (!tut || !tut.combatBox) return;
  const cb = tut.combatBox;
  if (tut.step === 3) {
    cb.defDice = [
      { val: 4, res: 'hit' },
      { val: 2, res: 'miss' }
    ];
  } else {
    const defCnt = Math.max(0, 3 - (cb.coverAuto ? 1 : 0));
    cb.defDice = Array.from({ length: defCnt }, () => {
      const v = rollD6();
      return { val: v, res: v === 6 ? 'crit' : (v >= 4 ? 'hit' : 'miss') };
    });
  }
  cb.rolledDef = true;

  // Compute exact step-by-step cancellation breakdown!
  const activeAtk = cb.atkDice.filter(d => !d.discarded);
  let aCrit = activeAtk.filter(d => d.res === 'crit').length;
  let aHit  = activeAtk.filter(d => d.res === 'hit').length;
  let dCrit = cb.defDice.filter(d => d.res === 'crit').length;
  let dCover = cb.coverAuto ? 1 : 0;
  let dHit  = cb.defDice.filter(d => d.res === 'hit').length;
  const lines = [];

  while (dCrit > 0 && (aCrit > 0 || aHit > 0)) {
    if (aCrit > 0) { aCrit--; dCrit--; lines.push('🛡️ 치명 방어 1개 ⇄ 🔫 치명타 1개 상쇄 (1:1)'); }
    else { aHit--; dCrit--; lines.push('🛡️ 치명 방어 1개 ⇄ 🔫 일반 명중 1개 상쇄'); }
  }
  let totalNormSaves = dCover + dHit;
  let usedCoverLabel = false;
  while (totalNormSaves > 0 && (aHit > 0 || aCrit > 0)) {
    const src = (!usedCoverLabel && dCover > 0) ? (usedCoverLabel = true, '🛡️ 엄폐 자동 방어 ✓') : '🛡️ 일반 방어 1개';
    if (aHit > 0) {
      aHit--; totalNormSaves--;
      lines.push(`${src} ⇄ 🔫 일반 명중 1개 상쇄 (1:1)`);
    } else if (aCrit > 0 && totalNormSaves >= 2) {
      aCrit--; totalNormSaves -= 2;
      lines.push('🛡️ 일반 방어 2개 ⇄ 🔫 치명타 1개 상쇄 (2:1 규칙!)');
    } else {
      break;
    }
  }
  if (aCrit > 0) lines.push(`💥 막지 못한 치명타 ${aCrit}개 관통 → ${aCrit * 4} DMG`);
  if (aHit > 0)  lines.push(`💥 막지 못한 일반 명중 ${aHit}개 관통 → ${aHit * 3} DMG`);
  if (aCrit === 0 && aHit === 0) lines.push('🛡️ 모든 공격을 완전히 방어했습니다 (0 DMG)');

  cb.cancelLines = lines;
  cb.dmg = (aCrit * 4) + (aHit * 3);
  if (tut.step === 3) markTutSubDone('rollDef');
  renderTutorialView();
}

function tutApplyRangedDmg() {
  if (!tut || !tut.combatBox) return;
  const def = tut.models.find(m => m.id === tut.targetId);
  const dmg = tut.combatBox.dmg;
  if (def) def.hp = Math.max(0, def.hp - dmg);
  tut.combatBox.applied = true;
  if (tut.step === 3) markTutSubDone('applyDmg');
  if (tut.step === 9 && def) {
    tut.skirmishLog.unshift(`🔫 사격 → ${def.name} -${dmg} DMG (잔여 ${def.hp}W)`);
    if (def.hp === 0) markTutSubDone('skGoal');
  }
  toast(`💥 ${def ? def.name : '적군'}에게 ${dmg} DMG 적용!`);
  tut.combatBox = null;
  renderTutorialView();
}

function tutMeleeChoice(action) {
  if (!tut || !tut.combatBox) return;
  const cb = tut.combatBox;
  const def = tut.models.find(m => m.id === tut.targetId);
  const atk = tut.models.find(m => m.id === tut.selectedId);
  const myDie = cb.atkDice.find(d => !d.used && d.res === 'crit') || cb.atkDice.find(d => !d.used && d.res === 'hit');
  if (!myDie) return;

  if (action === 'strike') {
    myDie.used = true;
    const dealt = myDie.res === 'crit' ? 5 : 4;
    cb.meleeAtkDmg += dealt;
    cb.meleeLog.unshift(`🔥 아군 타격(${myDie.res==='crit'?'치명 5':'일반 4'} DMG) → 누적 ${cb.meleeAtkDmg} DMG`);
    if (def && cb.meleeAtkDmg >= def.hp) {
      def.hp = 0;
      cb.applied = true;
      if (tut.step === 6) {
        if (cb.parriedCount === 0) markTutSubDone('parryOnce');
        markTutSubDone('winMelee');
      }
      if (tut.step === 9) {
        tut.skirmishLog.unshift(`⚔️ 근접전 승리! ${def.name} 전투불능!`);
        markTutSubDone('skGoal');
      }
      cb.meleeLog.unshift(`💀 ${def.name} 전투불능! 반격 없이 근접전 승리!`);
      toast(`⚔️ ${def.name} 제압 완료!`);
      renderTutorialView();
      return;
    }
  } else {
    const oppDie = cb.defMeleeDice.find(d => !d.used && d.res !== 'miss');
    if (!oppDie) { toast('패리할 상대 주사위가 없습니다. [⚔️ 타격]으로 마무리하세요!'); return; }
    myDie.used = true;
    oppDie.used = true;
    cb.parriedCount += 1;
    if (tut.step === 6) markTutSubDone('parryOnce');
    cb.meleeLog.unshift('🛡️ 아군 패리! 상대 반격 주사위 1개를 지웠습니다.');
  }

  // Enemy counter-strike
  const oppRem = cb.defMeleeDice.find(d => !d.used && d.res !== 'miss');
  if (oppRem) {
    oppRem.used = true;
    const edmg = oppRem.res === 'crit' ? 4 : 3;
    cb.meleeDefDmg += edmg;
    if (atk) atk.hp = Math.max(1, atk.hp - edmg);
    cb.meleeLog.unshift(`🗡️ 상대 반격 타격! 아군 -${edmg} DMG`);
  }

  // If ally out of dice, finish melee clash cleanly
  const atkLeft = cb.atkDice.some(d => !d.used && d.res !== 'miss');
  if (!atkLeft && def) {
    def.hp = Math.max(0, def.hp - cb.meleeAtkDmg);
    cb.applied = true;
    if (tut.step === 9) {
      tut.skirmishLog.unshift(`⚔️ 근접 종료 (적 -${cb.meleeAtkDmg} / 아군 -${cb.meleeDefDmg} DMG)`);
      if (def.hp === 0) markTutSubDone('skGoal');
    }
  }
  renderTutorialView();
}

// --- Step 8 & 10 Objective & Scoreboard ---
function tutCaptureObjective() {
  if (!tut) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!atk || atk.ap < 1) { toastWarn('잔여 AP가 부족합니다.'); return; }
  const dObj = Math.hypot(atk.x - TUT_OBJECTIVE.x, atk.y - TUT_OBJECTIVE.y);
  if (tut.step === 9 && dObj > 1.6) {
    toastWarn(`⚠️ 목표물(중앙 하단) 1" 이내로 먼저 이동해야 점령할 수 있습니다! (현재 거리 ${Math.round(dObj*10)/10}")`);
    return;
  }
  atk.ap = Math.max(0, atk.ap - 1);
  tut.objCaptured = true;
  tut.vpCrit += 1;
  if (tut.step === 7) markTutSubDone('capObj');
  if (tut.step === 9) {
    tut.skirmishLog.unshift(`🎯 ${atk.name} 목표물 점령! (+1 VP)`);
    markTutSubDone('skGoal');
  }
  toast('🎯 목표물 점령 완료! Crit Op +1 VP 획득!');
  renderTutorialView();
}

function tutPickPrimaryOp(code) {
  if (!tut) return;
  tut.primaryOp = code;
  if (tut.step === 7) markTutSubDone('pickPrimary');
  toast(`★ Primary Op 지정 완료! 선택한 항목 점수의 절반(올림)이 보너스로 추가됩니다.`);
  renderTutorialView();
}

// --- Step 9 Counteract & Next TP ---
function tutRunCounteractDemo() {
  if (!tut) return;
  const e2 = tut.models.find(m => m.id === 'e2');
  if (e2) { e2.hp = Math.max(0, e2.hp - 4); e2.ready = false; e2.ap = 0; }
  tut.counteractedDone = true;
  tut.turnEnded = true;
  markTutSubDone('doCounteract');
  toast('⚡ 반격(Counteract) 사격 완료 (-4 DMG)! 양 팀 모든 요원이 턴을 마쳤습니다.');
  renderTutorialView();
}

function tutAdvanceTpDemo() {
  if (!tut) return;
  tut.tpAdvanced = true;
  tut.models.forEach(m => { if (m.hp > 0) { m.ready = true; m.ap = m.maxAp; } });
  markTutSubDone('nextTp');
  toast('⚡ TP 2 전환 완료! CP 지급 · 모든 생존 요원의 AP와 대기 상태가 초기화되었습니다.');
  renderTutorialView();
}

// --- Step 10 Mini Skirmish Turn End & Enemy AI ---
function tutSkirmishEndOp() {
  if (!tut || tut.step !== 9) return;
  const atk = tut.models.find(m => m.id === tut.selectedId);
  if (!atk || !atk.ready) return;
  atk.ready = false;
  atk.ap = 0;
  tut.moveMode = '';
  tut.combatBox = null;
  tut.skirmishLog.unshift(`✅ ${atk.name} 활성화 완료`);

  // Simple Enemy AI response (1 ready enemy acts!)
  const readyEn = tut.models.find(m => m.team === 'enemy' && m.hp > 0 && m.ready);
  if (readyEn) {
    readyEn.ready = false;
    readyEn.ap = 0;
    const aliveAlly = tut.models.find(m => m.team === 'my' && m.hp > 0);
    if (readyEn.order === 'engage' && aliveAlly) {
      const dmg = 3;
      aliveAlly.hp = Math.max(2, aliveAlly.hp - dmg);
      tut.skirmishLog.unshift(`🤖 ${readyEn.name} 응사! ${aliveAlly.name} -${dmg} DMG (잔여 ${aliveAlly.hp}W)`);
    } else {
      readyEn.x = Math.max(10.5, readyEn.x - 1.5);
      tut.skirmishLog.unshift(`🤖 ${readyEn.name} 엄폐를 유지하며 경계 이동`);
    }
  }

  // Auto-select next ready ally if available
  const nextAlly = tut.models.find(m => m.team === 'my' && m.hp > 0 && m.ready);
  if (nextAlly) {
    tut.selectedId = nextAlly.id;
    toast(`✓ 활성화 완료! 이제 [${nextAlly.name}] 차례입니다.`);
  } else {
    markTutSubDone('skFinish');
    if (isTutStepComplete(9)) {
      toast('🏆 10단계 미니 실전 모의전 클리어! 킬팀 라이트 룰 입문을 마쳤습니다!');
    } else {
      toast('아군 2명 모두 완료! 목표물 점령 또는 적 1명 격파를 달성해 보세요 (↺ 다시 버튼으로 재도전 가능)');
    }
  }
  renderTutorialView();
}

function tutSandboxSelectModel(id) {
  if (!tut) return;
  const m = tut.models.find(x => x.id === id);
  if (!m) return;
  tut.sandboxMoveId = id;
  if (m.team === 'my') tut.selectedId = id;
  else tut.targetId = id;
  renderTutorialView();
}

function renderTutorialView() {
  if (!tut) initTutorialState('course', 0);
  const tabC = document.getElementById('tut-tab-course');
  const tabS = document.getElementById('tut-tab-sandbox');
  if (tabC) tabC.className = 'seg-btn' + (tut.mode === 'course' ? ' active-cyan' : '');
  if (tabS) tabS.className = 'seg-btn' + (tut.mode === 'sandbox' ? ' active-orange' : '');

  const root = document.getElementById('tut-root');
  if (!root) return;

  if (tut.mode === 'sandbox') {
    renderTutorialSandbox(root);
    return;
  }

  const meta = getTutorialStepMeta(tut.step);
  const curChap = TUT_CHAPTERS[meta.chap] || TUT_CHAPTERS[0];
  const hintKey = getNextTutHintKey();
  const stepDone = isTutStepComplete(tut.step);
  const atk = tut.models.find(m => m.id === tut.selectedId) || tut.models[0];
  const pips = Array.from({ length: atk.maxAp }, (_, i) => `<span class="ap-pip ${i < atk.ap ? '' : 'spent'}"></span>`).join('');

  // Chapter Tabs + Step Pills
  const chapHtml = `
    <div class="space-y-2">
      <div class="tut-chap-tabs">
        ${TUT_CHAPTERS.map((ch, ci) => {
          const doneCnt = ch.steps.filter(s => tut.completedSteps.includes(s)).length;
          return `<button class="tut-chap-btn ${meta.chap===ci?'active':''}" onclick="selectTutorialChapter(${ci})">
            <span>${esc(ch.title)}</span>
            <span class="mono" style="font-size:9.5px;opacity:0.85;">${doneCnt}/${ch.steps.length} 완료</span>
          </button>`;
        }).join('')}
      </div>
      <div class="tut-step-pills">
        ${curChap.steps.map(si => {
          const m = getTutorialStepMeta(si);
          const done = tut.completedSteps.includes(si);
          const cur = tut.step === si;
          return `<button class="tut-step-pill ${cur?'active':(done?'done':'')}" onclick="selectTutorialStep(${si})">${done?'✓ ':''}${esc(m.short)}</button>`;
        }).join('')}
      </div>
    </div>`;

  // Coach box (Why + Tasks + Real App Tip)
  const coachHtml = `
    <div class="tut-coach space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span style="font-weight:900;font-size:14px;color:#fde68a;">${esc(meta.title)}</span>
        <button class="btn btn-xs shrink-0" onclick="selectTutorialStep(${tut.step})">↺ 다시</button>
      </div>
      <div style="font-size:12px;color:#e2e8f0;line-height:1.5;">${esc(meta.rule)}</div>
      <div class="tut-app-tip"><b>📱 실제 앱에서는:</b> ${esc(meta.appTip)}</div>
      <div class="space-y-1 mt-1">
        ${meta.tasks.map(t => {
          const done = !!tut.subDone[t.key];
          const isCur = t.key === hintKey;
          return `<div class="tut-task-row ${done?'done':(isCur?'current':'')}">
            <span>${done ? '✅' : (isCur ? '👉' : '⬜')}</span>
            <span class="flex-1">${esc(t.text)}</span>
          </div>`;
        }).join('')}
      </div>
      ${stepDone ? `
        <div class="mt-2">
          ${tut.step < 9
            ? `<button class="btn btn-emerald w-full tut-pulse" onclick="selectTutorialStep(${tut.step + 1})">다음 단계로 (${tut.step + 2}/10) →</button>`
            : `<div class="space-y-2">
                <div class="badge badge-emerald w-full" style="justify-content:center;padding:8px;font-size:12px;">🏆 킬팀 라이트 룰 10단계 입문 완주!</div>
                <div class="grid-2">
                  <button class="btn btn-cyan" onclick="switchTutorialMode('sandbox')">🧪 사거리·시야선 실험실</button>
                  <button class="btn btn-emerald" onclick="exitTutorialMode()">⚔️ 실전 운드표 시작</button>
                </div>
              </div>`}
        </div>` : ''}
    </div>`;

  // Step-specific Interactive Panel
  const simPanelHtml = renderTutorialControlPanelHtml(atk, pips, hintKey);

  root.innerHTML = `
    ${chapHtml}
    <div class="tut-layout">
      <div class="space-y-3">
        ${renderTutorialBoardSvg()}
      </div>
      <div class="space-y-3">
        ${coachHtml}
        ${simPanelHtml}
      </div>
    </div>`;
}

function renderTutorialControlPanelHtml(atk, pips, hintKey) {
  // Step 1: Strategy Phase Initiative Card
  if (tut.step === 0) {
    const ir = tut.initRoll;
    return `
      <div class="card space-y-2" style="padding:12px;border-color:rgba(245,158,11,0.5);">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:13.5px;color:#fff;">⚡ TP 1 전략 페이즈 · 선공(Initiative) 체험</span>
          <span class="badge badge-orange mono">CP ${tut.cp}</span>
        </div>
        <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
          • <b>TP 1:</b> 양 팀 기본 3 CP로 시작<br>
          • <b>TP 2~4:</b> 선공 팀 +1 CP · 후공 팀 +2 CP 지급 (동점 시 직전 후공 승리)
        </div>
        ${!ir ? `
          <button class="btn btn-cyan w-full ${hintKey==='rollInit'?'tut-pulse':''}" onclick="tutStep1RollInit()">🎲 선공 1D6 주사위 굴리기</button>
        ` : `
          <div class="grid-2" style="padding:4px 0;">
            <div class="text-center"><div style="font-size:10px;color:var(--cyan);font-weight:800;">🛡️ 내 팀</div><div class="die die-crit die-anim" style="margin:4px auto 0;width:42px;height:42px;font-size:18px;"><span>${ir.my}</span></div></div>
            <div class="text-center"><div style="font-size:10px;color:var(--orange);font-weight:800;">⚔️ 상대 팀</div><div class="die die-miss die-anim" style="margin:4px auto 0;width:42px;height:42px;font-size:18px;"><span>${ir.en}</span></div></div>
          </div>
          <div class="text-center" style="font-size:11.5px;color:#fde68a;font-weight:800;">🛡️ 내 팀 승리! 선공을 가져갈지 넘길지 선택할 수 있습니다.</div>
          <div class="grid-2">
            <button class="btn btn-sm ${ir.picked==='my'?'btn-cyan':'btn-ghost-cyan'} ${hintKey==='pickFirst'?'tut-pulse':''}" onclick="tutStep1PickFirst('my')">🛡️ 내 팀 선공 확정</button>
            <button class="btn btn-sm ${ir.picked==='enemy'?'btn-orange':'btn-ghost-orange'}" onclick="tutStep1PickFirst('enemy')">⚔️ 상대 선공 넘기기</button>
          </div>
        `}
      </div>`;
  }

  // Step 8: Objective + Mini Scoreboard
  if (tut.step === 7) {
    const killVp = 2; // 적 1명 처치 기준 예시
    const pBonus = tut.primaryOp === 'kill' ? Math.ceil(killVp / 2) : (tut.primaryOp === 'crit' ? Math.ceil(tut.vpCrit / 2) : (tut.primaryOp === 'tac' ? Math.ceil(tut.vpTac / 2) : 0));
    const totalVp = tut.vpCrit + tut.vpTac + killVp + pBonus;
    return `
      <div class="card space-y-2" style="padding:12px;border-color:rgba(16,185,129,0.5);">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:13.5px;color:#fff;">🎯 목표물 점령 &amp; 승리 점수(VP) 체험</span>
          <span class="badge badge-emerald mono">총 ${totalVp} VP</span>
        </div>
        <button class="btn btn-emerald w-full ${hintKey==='capObj'?'tut-pulse':''}" ${tut.objCaptured?'disabled':''} onclick="tutCaptureObjective()">
          ${tut.objCaptured ? '✅ 목표물 점령 완료 (+1 Crit Op VP)' : '🎯 미션 액션: 목표물 점령 (-1 AP · +1 VP)'}
        </button>
        <div class="score-box space-y-2">
          <div class="grid-3 text-center mono" style="font-size:11px;">
            <div class="card" style="padding:6px;"><div style="color:var(--cyan);">Crit Op</div><b style="font-size:15px;">${tut.vpCrit}</b></div>
            <div class="card" style="padding:6px;"><div style="color:var(--orange);">Tac Op</div><b style="font-size:15px;">${tut.vpTac}</b></div>
            <div class="card" style="padding:6px;"><div style="color:var(--emerald);">Kill Op</div><b style="font-size:15px;">${killVp}</b></div>
          </div>
          <div style="font-size:11px;color:var(--muted);">★ Primary Op 선택 (선택한 점수의 절반 올림 = +${pBonus} VP 보너스):</div>
          <div class="grid-3">
            <button class="btn btn-xs ${tut.primaryOp==='crit'?'btn-orange':''}" onclick="tutPickPrimaryOp('crit')">Crit Op</button>
            <button class="btn btn-xs ${tut.primaryOp==='tac'?'btn-orange':''}" onclick="tutPickPrimaryOp('tac')">Tac Op</button>
            <button class="btn btn-xs ${tut.primaryOp==='kill'?'btn-orange':''} ${hintKey==='pickPrimary'?'tut-pulse':''}" onclick="tutPickPrimaryOp('kill')">★ Kill Op</button>
          </div>
        </div>
      </div>`;
  }

  // Step 9: Counteract + TP Transition
  if (tut.step === 8) {
    return `
      <div class="card space-y-2" style="padding:12px;border-color:rgba(245,158,11,0.5);">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:13.5px;color:#fff;">⚡ 반격(Counteract) &amp; 라운드 전환 체험</span>
          <span class="badge mono">아군 대기 0명 · 적 대기 1명</span>
        </div>
        <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
          • 내 팀 대기 요원이 0명일 때, 이미 완료된 <b>교전(Engage) 요원</b>으로 무료 1 AP 반격 가능 (은신 요원은 반격 불가)<br>
          • 반격은 요원당 TP별 최대 1회만 가능합니다.
        </div>
        ${!tut.counteractedDone ? `
          <button class="btn btn-orange w-full ${hintKey==='doCounteract'?'tut-pulse':''}" onclick="tutRunCounteractDemo()">⚡ 완료된 교전 요원(소총수)으로 반격 사격 실행</button>
        ` : (!tut.tpAdvanced ? `
          <div class="rule-alert-cyan space-y-2">
            <div style="font-weight:900;font-size:12.5px;color:#fff;">🏁 TP 1 모든 요원 완료! 다음 턴(TP 2)으로 넘어가시겠습니까?</div>
            <div style="font-size:11px;color:var(--muted);">실제 앱에서도 양 팀 대기 요원이 모두 0명이 되면 이 확인 팝업이 자동으로 뜹니다.</div>
            <button class="btn btn-emerald w-full ${hintKey==='nextTp'?'tut-pulse':''}" onclick="tutAdvanceTpDemo()">✅ 예 — TP 2로 넘어가기 (AP·대기 초기화)</button>
          </div>
        ` : `<div class="badge badge-emerald w-full" style="justify-content:center;padding:8px;">⚡ TP 2 시작! 모든 생존 요원의 AP와 대기 상태가 초기화되었습니다.</div>`)}
      </div>`;
  }

  // Standard 3-Tab Simulated Operative Control Panel (Steps 2, 3, 4, 5, 6, 7, 10)
  const injured = atk.hp > 0 && atk.hp < (atk.maxHp / 2);
  const used = Array.isArray(atk.usedActions) ? atk.usedActions : [];
  const usedRep = used.includes('reposition');
  const usedDash = used.includes('dash');
  const usedCharge = used.includes('charge');
  const repBlocked = usedCharge;
  const dashBlocked = usedCharge;
  const chargeBlocked = usedRep || usedDash || atk.order === 'conceal';
  const fallBlocked = usedRep || usedCharge;

  let tabBody = '';
  if (tut.ctrlTab === 'move') {
    const repPulse = (hintKey === 'doRep' && !tut.moveMode) || (tut.step === 4 && hintKey === 'climbVant' && !tut.moveMode);
    const dashPulse = (hintKey === 'doDash' && !tut.moveMode);
    const chgPulse = (hintKey === 'clickCharge');
    tabBody = `
      <div class="action-card ${usedRep?'used':''} ${repBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:800;font-size:12.5px;color:#fff;">🏃 재배치 (Reposition) <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:10.5px;color:var(--muted);">최대 ${injured?'4" (부상 -2")':'6"'} 이동 · 적 1" 진입 불가 · 돌격/후퇴 병행 금지</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0 ${repPulse?'tut-pulse':''}" ${!atk.ready||atk.ap<1||repBlocked?'disabled':''} onclick="tutStartMove('reposition')">사용 (-1 AP)</button>
        </div>
      </div>
      <div class="action-card ${usedDash?'used':''} ${dashBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:800;font-size:12.5px;color:#fff;">💨 대시 (Dash) <span class="badge badge-cyan mono">1 AP</span></div>
            <div style="font-size:10.5px;color:var(--muted);">최대 3" 추가 이동 (부상 페널티 미적용 · 재배치와 병행 가능)</div>
          </div>
          <button class="btn btn-xs btn-cyan shrink-0 ${dashPulse?'tut-pulse':''}" ${!atk.ready||atk.ap<1||dashBlocked?'disabled':''} onclick="tutStartMove('dash')">사용 (-1 AP)</button>
        </div>
      </div>
      <div class="action-card ${usedCharge?'used':''} ${chargeBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:800;font-size:12.5px;color:#fff;">⚡ 돌격 (Charge) <span class="badge badge-orange mono">1 AP</span></div>
            <div style="font-size:10.5px;color:var(--muted);">최대 8" 이동 (M+2") · 적 1" 통제 범위 진입 · 교전 오더 필수</div>
          </div>
          <button class="btn btn-xs btn-orange shrink-0 ${chgPulse?'tut-pulse':''}" ${!atk.ready||atk.ap<1||chargeBlocked?'disabled':''} onclick="tutStartMove('charge')">${chargeBlocked?(usedRep||usedDash?'병행 금지':'은신 불가'):'사용 (-1 AP)'}</button>
        </div>
      </div>
      <div class="action-card ${fallBlocked?'blocked':''}">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div style="font-weight:800;font-size:12.5px;color:#fff;">↩️ 후퇴 (Fall Back) <span class="badge badge-soft-red mono">2 AP</span></div>
            <div style="font-size:10.5px;color:var(--muted);">적 1" 통제 범위에서 탈출해 6" 이동 · 재배치/돌격 병행 금지</div>
          </div>
          <span class="badge ${fallBlocked?'badge-soft-red':''}">${fallBlocked?'병행 금지 잠김':'근접 이탈용'}</span>
        </div>
      </div>
      ${tut.step === 2 && hintKey === 'ackMove' ? `
        <button class="btn btn-emerald w-full tut-pulse" onclick="tutAckMoveRules()">✓ 이동 4종과 병행 금지 규칙 확인 완료</button>
      ` : ''}
      ${tut.step === 9 ? `
        <button class="btn btn-sm btn-emerald w-full" ${!atk.ready||atk.ap<1||tut.objCaptured?'disabled':''} onclick="tutCaptureObjective()">🎯 미션 액션: 목표물 점령 (-1 AP · 목표물 1" 내)</button>
      ` : ''}`;
  } else if (tut.ctrlTab === 'attack') {
    if (tut.step === 1) {
      // Step 2: Weapon range comparison panel
      tabBody = `
        <div class="card space-y-2" style="padding:10px;">
          <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">🔫 무기 사거리(Range) 비교 체험</div>
          <div class="grid-2">
            <button class="btn btn-sm ${tut.weaponRange===6?'btn-orange':'btn-ghost-orange'}" onclick="tutSetWeaponRange(6)">🔫 샷건 (Range 6")</button>
            <button class="btn btn-sm ${tut.weaponRange===0?'btn-cyan':'btn-ghost-cyan'} ${hintKey==='switchRifle'?'tut-pulse':''}" onclick="tutSetWeaponRange(0)">🎯 볼트 라이플 (무제한)</button>
          </div>
          <div style="font-size:11px;color:var(--muted);line-height:1.45;">
            • <b>Range 6" 무기</b>를 고르면 전장에 노란 6" 원이 표시되며, 원 밖의 적은 교전 상태라도 <b>사거리 초과</b>로 쏠 수 없습니다.<br>
            • <b>볼트 라이플(무제한)</b>로 바꾸면 멀리 있는 교전 적에게 바로 사격선이 열립니다.
          </div>
        </div>`;
    } else if (tut.step === 4) {
      // Step 5: Obscured shot + Vantage shot
      tabBody = !tut.combatBox ? `
        <div class="action-card">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:800;font-size:13px;color:#fff;">🎯 볼트 라이플 (ATK 4 · HIT 3+ · DMG 3/4)</div>
              <div style="font-size:11px;color:var(--muted);">${!tut.subDone.obsShoot?'현재 중엄폐 벽 너머 → 시야 방해(Obscured) 적용 상태':'고지대(Vantage) 위 → Accurate 1 보너스 적용!'}</div>
            </div>
            ${!tut.subDone.obsShoot
              ? `<button class="btn btn-xs btn-orange ${hintKey==='obsShoot'?'tut-pulse':''}" onclick="tutOpenAttack('ranged','obscured')">🌫️ 시야 방해 사격</button>`
              : `<button class="btn btn-xs btn-cyan ${hintKey==='vantShoot'?'tut-pulse':''}" ${!tut.subDone.climbVant?'disabled':''} onclick="tutOpenAttack('ranged','vantage')">⬆️ 고지대 사격</button>`}
          </div>
        </div>` : renderTutorialCombatBoxHtml(hintKey);
    } else if (tut.step === 5) {
      // Step 6: Injured + CP Reroll
      tabBody = !tut.combatBox ? `
        <div class="cond-check-box danger" style="padding:8px 10px;">
          <div style="font-weight:900;font-size:12px;color:#fca5a5;">⚠️ 부상(Injured) 적용 중 (체력 5/12W · 절반 미만)</div>
          <div style="font-size:11px;color:#fecaca;margin-top:2px;">볼트 라이플 명중 요구치가 <b>3+ → 4+</b>로 악화되었습니다!</div>
        </div>
        <div class="action-card">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:800;font-size:13px;color:#fff;">🎯 볼트 라이플 (부상 적용: HIT 4+)</div>
              <div class="mono" style="font-size:11px;color:var(--orange);">보유 CP: ${tut.cp}</div>
            </div>
            <button class="btn btn-xs btn-orange ${hintKey==='rollInj'?'tut-pulse':''}" onclick="tutOpenAttack('ranged','injured');tutRollCombatAtk();">🎲 부상 사격 굴리기</button>
          </div>
        </div>` : renderTutorialCombatBoxHtml(hintKey);
    } else if (tut.step === 6) {
      // Step 7: Melee Fight
      tabBody = !tut.combatBox ? `
        <div class="action-card">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:800;font-size:13px;color:#fff;">⚔️ 체인소드 (ATK 4 · HIT 3+ · DMG 4/5)</div>
              <div style="font-size:10.5px;color:var(--muted);">적 1" 통제 범위 안에서 근접전(Fight) 수행 가능</div>
            </div>
            <button class="btn btn-xs btn-orange ${(hintKey==='parryOnce'||hintKey==='winMelee')?'tut-pulse':''}" ${!tut.subDone.doCharge?'disabled':''} onclick="tutOpenAttack('melee')">⚔️ 근접전 시작</button>
          </div>
        </div>` : renderTutorialCombatBoxHtml(hintKey);
    } else {
      // Step 4 & Step 10 (Ranged + Melee)
      const shootPulse = (hintKey === 'openShoot');
      tabBody = !tut.combatBox ? `
        <div class="action-card">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div style="font-weight:800;font-size:13px;color:#fff;">🎯 볼트 라이플 (사거리 무제한)</div>
              <div class="mono" style="font-size:11px;color:var(--muted);">ATK 4 · HIT ${injured?'4+(부상)':'3+'} · DMG 3/4</div>
            </div>
            <button class="btn btn-xs btn-cyan ${shootPulse?'tut-pulse':''}" ${!atk.ready||atk.ap<1?'disabled':''} onclick="tutOpenAttack('ranged')">🔫 사격 (-1 AP)</button>
          </div>
        </div>
        ${tut.step === 9 ? `
          <div class="action-card">
            <div class="flex items-center justify-between gap-2">
              <div>
                <div style="font-weight:800;font-size:13px;color:#fff;">⚔️ 체인소드 / 나이프 (근접)</div>
                <div class="mono" style="font-size:11px;color:var(--muted);">ATK 4 · HIT ${injured?'4+(부상)':'3+'} · DMG 4/5 (적 1" 내)</div>
              </div>
              <button class="btn btn-xs btn-orange" ${!atk.ready||atk.ap<1?'disabled':''} onclick="tutOpenAttack('melee')">⚔️ 근접 (-1 AP)</button>
            </div>
          </div>` : ''}` : renderTutorialCombatBoxHtml(hintKey);
    }
  } else {
    const ordPulse = (hintKey === 'switchEngage');
    tabBody = `
      <div class="card space-y-2" style="padding:10px;">
        <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">📍 오더(Order) 전환</div>
        <div class="grid-2">
          <button class="btn btn-sm ${atk.order==='engage'?'btn-orange':'btn-ghost-orange'} ${ordPulse?'tut-pulse':''}" onclick="tutToggleOrder('${atk.id}')">⚔️ 교전 (Engage)</button>
          <button class="btn btn-sm ${atk.order==='conceal'?'btn-cyan':'btn-ghost-cyan'}" onclick="tutToggleOrder('${atk.id}')">🛡️ 은신 (Conceal)</button>
        </div>
        <div style="font-size:11px;color:var(--muted);line-height:1.45;">
          • <b>은신:</b> 엄폐 1" 뒤면 2" 밖 적의 사격 차단 (단, 사격·돌격 불가)<br>
          • <b>교전:</b> 사격·돌격 모두 가능 (대신 엄폐 뒤에 있어도 사격 대상이 됨)
        </div>
      </div>`;
  }

  // Step 10 Squad switcher + Turn End + Skirmish Log
  const skirmishHeader = tut.step === 9 ? `
    <div class="grid-2">
      ${tut.models.filter(m => m.team === 'my').map(m => `
        <button class="btn btn-xs ${m.id===tut.selectedId?'btn-cyan':''}" onclick="tut.selectedId='${m.id}';tut.moveMode='';tut.combatBox=null;renderTutorialView();">
          ${m.icon} ${esc(m.name.split(' ')[1])} (${m.ready?`${m.ap}AP`:'완료'})
        </button>`).join('')}
    </div>` : '';

  const skirmishFoot = tut.step === 9 ? `
    <div style="border-top:1px solid var(--border);padding-top:8px;" class="space-y-2">
      <button class="btn btn-emerald w-full" ${!atk.ready?'disabled':''} onclick="tutSkirmishEndOp()">
        ${atk.ready ? `✓ ${esc(atk.name)} 턴 종료 (→ 적 AI 응수)` : '✓ 활성화 완료된 요원'}
      </button>
      ${tut.skirmishLog.length ? `<div class="card" style="padding:8px;max-height:84px;overflow-y:auto;font-size:11px;color:#cbd5e1;">${tut.skirmishLog.map(l => `<div>• ${esc(l)}</div>`).join('')}</div>` : ''}
    </div>` : '';

  return `
    <div class="card space-y-2" style="padding:11px;border-color:rgba(6,182,212,0.45);">
      ${skirmishHeader}
      <div class="flex items-center justify-between gap-2" style="flex-wrap:wrap;">
        <div class="flex items-center gap-1">
          <span style="font-weight:900;font-size:14px;color:#fff;">${atk.icon} ${esc(atk.name)}</span>
          <span class="badge ${atk.order==='engage'?'badge-orange':'badge-cyan'}">${atk.order==='engage'?'⚔️ 교전':'🛡️ 은신'}</span>
          ${injured ? `<span class="badge badge-soft-red">⚠️ 부상</span>` : ''}
        </div>
        <div class="flex items-center gap-1 mono">
          <span style="font-size:11px;color:var(--cyan);font-weight:800;">AP ${atk.ap}/${atk.maxAp}</span>
          <span class="ap-pip-row">${pips}</span>
        </div>
      </div>

      <div class="ctrl-tabs">
        <button class="ctrl-tab ${tut.ctrlTab==='move'?'active':''} ${(hintKey==='doRep'||hintKey==='doDash'||hintKey==='climbVant'||hintKey==='clickCharge')&&tut.ctrlTab!=='move'?'tut-pulse':''}" onclick="tut.ctrlTab='move';renderTutorialView();">🏃 이동 &amp; AP</button>
        <button class="ctrl-tab ${tut.ctrlTab==='attack'?'active':''} ${(hintKey==='openShoot'||hintKey==='checkRangeBlock'||hintKey==='switchRifle'||hintKey==='obsShoot'||hintKey==='vantShoot'||hintKey==='parryOnce'||hintKey==='winMelee')&&tut.ctrlTab!=='attack'?'tut-pulse':''}" onclick="tut.ctrlTab='attack';renderTutorialView();">🔫 공격·무장</button>
        <button class="ctrl-tab ${tut.ctrlTab==='defense'?'active':''} ${hintKey==='switchEngage'&&tut.ctrlTab!=='defense'?'tut-pulse':''}" onclick="tut.ctrlTab='defense';renderTutorialView();">🛡️ 엄폐·은신</button>
      </div>

      <div class="space-y-2">${tabBody}</div>
      ${skirmishFoot}
    </div>`;
}

function renderTutorialCombatBoxHtml(hintKey) {
  const cb = tut.combatBox;
  if (!cb) return '';
  if (cb.mode === 'ranged') {
    const titleSuffix = cb.specialTag === 'obscured' ? '(🌫️ 시야 방해 체험)'
      : (cb.isVantage ? '(⬆️ 고지대 Accurate 1)'
      : (cb.isInjured ? '(⚠️ 부상 4+ · CP 리롤)'
      : (cb.coverAuto ? '(🛡️ 적 엄폐 +1)' : '')));
    return `
      <div class="rule-alert-cyan space-y-2">
        <div class="flex items-center justify-between gap-1">
          <span style="font-weight:900;font-size:12.5px;color:#fff;">🔫 전투 해결기 ${titleSuffix}</span>
          <span class="badge mono">${cb.apDeducted ? 'AP 차감됨' : '주사위 굴릴 때 -1 AP'}</span>
        </div>
        ${!cb.rolledAtk ? `
          <button class="btn btn-orange w-full ${(hintKey==='rollAtk'||hintKey==='obsShoot'||hintKey==='vantShoot')?'tut-pulse':''}" onclick="tutRollCombatAtk()">🎲 공격 주사위 굴리기 (-1 AP)</button>
        ` : `
          <div class="dice-row">
            ${cb.atkDice.map(d => `
              <div class="die ${d.auto?'die-auto':('die-'+d.res)} ${d.rerolled?'die-rerolled':''} die-anim" style="width:44px;height:44px;font-size:16px;${d.discarded?'opacity:0.32;text-decoration:line-through;':''}">
                <span>${d.auto?'✓':d.val}</span>
                <span class="die-tag">${d.discarded?'제거':(d.downgraded?'강등↓':(d.injMiss?'부상실패':(d.auto?'AUTO':d.res.toUpperCase())))}</span>
              </div>`).join('')}
          </div>
          ${cb.specialTag === 'obscured' ? `
            <div style="font-size:11.5px;color:#e9d5ff;line-height:1.45;text-align:center;">
              🌫️ <b>시야 방해(Obscured) 효과:</b> 눈 6이 <b>치명→일반 강등↓</b>되었고, 일반 성공(5) 1개가 <b>제거</b>되어 일반 2개만 남았습니다!
            </div>` : ''}
          ${cb.specialTag === 'vantage' ? `
            <div style="font-size:11.5px;color:#6ee7b7;line-height:1.45;text-align:center;">
              ⬆️ <b>고지대(Vantage) 효과:</b> 주사위 1개가 굴리지 않고 자동 일반 성공(<b>✓ AUTO</b>)으로 확보되었습니다!
            </div>` : ''}
          ${tut.step === 5 ? `
            <div class="space-y-2 text-center">
              ${!cb.rerolledOnce ? `
                <div style="font-size:11.5px;color:#fca5a5;">원래 3+ 명중이지만 <b>부상(+1)</b>으로 4+가 되어 눈 <b>3</b>이 실패했습니다!</div>
                <button class="btn btn-orange w-full tut-pulse" onclick="tutStep6CpReroll()">↻ 지휘 리롤 (-1 CP · 보유 ${tut.cp} CP)</button>
              ` : `<div style="font-size:11.5px;color:#6ee7b7;font-weight:800;">✅ 지휘 리롤(-1 CP)로 실패했던 눈 3을 치명타(6)로 되살렸습니다! (잔여 ${tut.cp} CP)</div>`}
            </div>` : ''}
          ${(tut.step === 3 || tut.step === 9) ? (!cb.rolledDef ? `
            <button class="btn btn-emerald w-full ${hintKey==='rollDef'?'tut-pulse':''}" onclick="tutRollCombatDef()">🛡️ 방어 굴리기 ${cb.coverAuto?'(엄폐 자동 방어 ✓ 포함)':''}</button>
          ` : `
            <div class="dice-row">
              ${cb.coverAuto ? `<div class="die die-auto" style="width:44px;height:44px;font-size:16px;"><span>✓</span><span class="die-tag">엄폐</span></div>` : ''}
              ${cb.defDice.map(d => `<div class="die die-${d.res} die-anim" style="width:44px;height:44px;font-size:16px;"><span>${d.val}</span><span class="die-tag">${d.res==='crit'?'CRIT':(d.res==='hit'?'SAVE':'FAIL')}</span></div>`).join('')}
            </div>
            <div class="space-y-1">
              <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">📊 주사위 상쇄 과정 (일반 1:1 / 치명 2:1)</div>
              ${(cb.cancelLines || []).map(ln => `<div class="tut-cancel-row"><span>${esc(ln)}</span></div>`).join('')}
            </div>
            <button class="btn btn-red w-full ${hintKey==='applyDmg'?'tut-pulse':''}" onclick="tutApplyRangedDmg()">💥 적군에게 ${cb.dmg} DMG 적용하기</button>
          `) : ''}
        `}
      </div>`;
  } else {
    return `
      <div class="rule-alert space-y-2">
        <div class="flex items-center justify-between">
          <span style="font-weight:900;font-size:12.5px;color:#fde68a;">⚔️ 근접전 (Fight) 체험</span>
          <span class="mono" style="font-size:11px;">타겟 피해 ${cb.meleeAtkDmg} / 아군 피해 ${cb.meleeDefDmg}</span>
        </div>
        ${!cb.rolledAtk ? `
          <button class="btn btn-orange w-full tut-pulse" onclick="tutRollCombatAtk()">🎲 근접 주사위 동시 굴리기 (-1 AP)</button>
        ` : `
          <div style="font-size:10.5px;color:var(--cyan);font-weight:800;">아군 주사위 (6 치명 5DMG / 3+ 일반 4DMG)</div>
          <div class="dice-row">
            ${cb.atkDice.map(d => `<div class="die die-${d.res}" style="width:38px;height:38px;font-size:15px;${d.used?'opacity:0.25;':''}"><span>${d.val}</span><span class="die-tag">${d.used?'사용':d.res.toUpperCase()}</span></div>`).join('')}
          </div>
          <div style="font-size:10.5px;color:#fca5a5;font-weight:800;">상대 반격 주사위 (4+ 일반 3DMG)</div>
          <div class="dice-row">
            ${cb.defMeleeDice.map(d => `<div class="die die-${d.res}" style="width:38px;height:38px;font-size:15px;${d.used?'opacity:0.25;':''}"><span>${d.val}</span><span class="die-tag">${d.used?'사용':d.res.toUpperCase()}</span></div>`).join('')}
          </div>
          ${!cb.applied ? `
            <div class="grid-2">
              <button class="btn btn-orange btn-sm ${hintKey==='winMelee'?'tut-pulse':''}" onclick="tutMeleeChoice('strike')">⚔️ 타격 (Strike)</button>
              <button class="btn btn-cyan btn-sm ${hintKey==='parryOnce'?'tut-pulse':''}" onclick="tutMeleeChoice('parry')">🛡️ 패리 (Parry)</button>
            </div>` : ''}
          <div style="font-size:11px;color:#cbd5e1;max-height:76px;overflow-y:auto;">${cb.meleeLog.map(l => `<div>• ${esc(l)}</div>`).join('')}</div>
        `}
      </div>`;
  }
}

function renderTutorialSandbox(root) {
  const atk = tut.models.find(m => m.id === tut.selectedId) || tut.models[0];
  const def = tut.models.find(m => m.id === tut.targetId) || tut.models[2];
  const wRange = tut.weaponRange || 0;
  const los = evalTutorialLOS(atk, def, wRange);

  // Condition-by-condition checklist (Pure Lite Rules - No faction gimmicks!)
  const checks = [];
  if (los) {
    checks.push({ ok: atk.order === 'engage', label: `공격자 오더: ${atk.order==='engage'?'교전(Engage) — 사격 가능':'은신(Conceal) — 사격 불가'}` });
    checks.push({ ok: los.dist > 1.08, label: `근접 통제 거리: ${los.dist > 1.08 ? `1" 밖 (${los.dist}") — 사격 가능` : `1" 이내 (${los.dist}") — 사격 불가 (근접만 가능)`}` });
    checks.push({ ok: !los.outOfRange, label: `무기 사거리: ${wRange===0 ? `무제한 (거리 ${los.dist}") — 통과` : (los.outOfRange ? `사거리 초과! (${los.dist}" > ${wRange}") — 사격 불가` : `사거리 내 (${los.dist}" ≤ ${wRange}") — 통과`)}` });
    const concealHidden = (def.order === 'conceal' && los.hasCover && los.dist > 2.0 && !los.vantageOverride);
    checks.push({ ok: !concealHidden, label: `타겟 은신/엄폐: ${concealHidden ? `엄폐 1" 뒤 은신 (2" 초과) — 타겟 지정 불가` : (los.vantageOverride ? '고지대에서 경엄폐 뒤 은신 관통 가능!' : (los.hasCover ? `엄폐 적용 (${los.coverType==='heavy'?'중엄폐':'경엄폐'}) — 방어 +1` : '개활지 — 엄폐 없음'))}` });
    if (los.isObscured) checks.push({ ok: true, warn: true, label: '시야 방해(Obscured): 중엄폐 벽 통과 → 공격 치명→일반 강등 & 일반 1개 제거' });
    if (los.isVantage)  checks.push({ ok: true, warn: true, label: '고지대(Vantage): 공격자 Accurate 1(자동 성공 1개) 보너스' });
  }

  root.innerHTML = `
    <div class="tut-layout">
      <div class="space-y-3">
        ${renderTutorialBoardSvg()}
      </div>
      <div class="space-y-3">
        <div class="card space-y-2" style="padding:12px;">
          <div class="flex items-center justify-between gap-2">
            <span style="font-weight:900;font-size:14px;color:#fff;">🧪 자유 사거리·시야선 실험실</span>
            <button class="btn btn-xs" onclick="initTutorialState('sandbox',0);renderTutorialView();">↺ 위치 초기화</button>
          </div>
          <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
            아군·적군 중 아무 모델이나 누른 뒤 전장 빈 곳을 터치하면 즉시 이동합니다. 무기 사거리와 오더를 바꿔가며 <b>순수 라이트 룰 시야 판정</b>을 실험해 보세요.
          </div>

          <!-- 무기 사거리 선택 (특수효과 없는 범용 라이트 룰) -->
          <div style="border-top:1px solid var(--border);padding-top:8px;" class="space-y-1">
            <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">🔫 공격자 무기 사거리 설정</div>
            <div class="grid-3">
              <button class="btn btn-xs ${wRange===0?'btn-cyan':''}" onclick="tutSetWeaponRange(0)">무제한 (라이플)</button>
              <button class="btn btn-xs ${wRange===8?'btn-orange':''}" onclick="tutSetWeaponRange(8)">Range 8" (피스톨)</button>
              <button class="btn btn-xs ${wRange===6?'btn-orange':''}" onclick="tutSetWeaponRange(6)">Range 6" (단거리)</button>
            </div>
          </div>

          <div class="grid-2 mt-1">
            <div>
              <div style="font-size:10px;color:var(--cyan);font-weight:800;margin-bottom:4px;">🛡️ 공격자 (선택 후 빈 곳 터치=이동)</div>
              <div class="space-y-1">
                ${tut.models.filter(m => m.team === 'my').map(m => `
                  <div class="flex items-center gap-1">
                    <button class="btn btn-xs flex-1 ${m.id===tut.selectedId?'btn-cyan':''}" onclick="tutSandboxSelectModel('${m.id}')">${m.icon} ${esc(m.name.split(' ')[1]||m.name)}</button>
                    <button class="btn btn-xs ${m.order==='engage'?'btn-orange':'btn-ghost-cyan'}" onclick="tutToggleOrder('${m.id}')">${m.order==='engage'?'⚔️':'🛡️'}</button>
                  </div>`).join('')}
              </div>
            </div>
            <div>
              <div style="font-size:10px;color:var(--orange);font-weight:800;margin-bottom:4px;">⚔️ 타겟 (선택 후 빈 곳 터치=이동)</div>
              <div class="space-y-1">
                ${tut.models.filter(m => m.team === 'enemy').map(m => `
                  <div class="flex items-center gap-1">
                    <button class="btn btn-xs flex-1 ${m.id===tut.targetId?'btn-orange':''}" onclick="tutSandboxSelectModel('${m.id}')">${m.icon} ${esc(m.name.split(' ')[1]||m.name)}</button>
                    <button class="btn btn-xs ${m.order==='engage'?'btn-orange':'btn-ghost-cyan'}" onclick="tutToggleOrder('${m.id}')">${m.order==='engage'?'⚔️':'🛡️'}</button>
                  </div>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="card space-y-2" style="padding:12px;border-color:${los?los.lineColor:'var(--border)'};">
          <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">LITE RULES CHECKLIST // 사격 조건 실시간 판정</div>
          <div class="space-y-1">
            ${checks.map(c => `
              <div class="tut-cancel-row" style="border-color:${c.ok?(c.warn?'rgba(245,158,11,0.5)':'rgba(16,185,129,0.45)'):'rgba(239,68,68,0.6)'};color:${c.ok?(c.warn?'#fde68a':'#a7f3d0'):'#fecaca'};">
                <span>${c.ok ? (c.warn ? '⚡' : '✅') : '🚫'} ${esc(c.label)}</span>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
}

// 14. 초기화 (window.onload)
// ============================================================================
window.onload = function () {
  initPortraitStore();
  const hasAny = state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0;
  if (state.view === 'devlan') goToView('devlan');
  else goToView(hasAny && state.view === 'tracker' ? 'tracker' : 'factions');

  let lastUnfolded = isUnfolded();
  window.addEventListener('resize', () => {
    const now = isUnfolded();
    if (now !== lastUnfolded) {
      lastUnfolded = now;
      if (state.view === 'tracker') renderTracker();
    }
  });
};

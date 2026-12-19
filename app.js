/* ============================================================================
   KILL TEAM 3RD (KT24) v6.54 - 코어 애플리케이션 모듈 (app.js)
   유틸리티 / 상태 관리 / 사진(IndexedDB) / 홈·가이드·로스터 / 설정·슬롯·로그·뒤로가기 차단
   * 분리 모듈: tracker.js · combat.js · ops.js · devlan.js · tutorial.js *
   ============================================================================ */

const STORAGE_KEY = 'kt_tactical_v4';
const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const jsStr = (s) => esc(String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, ' '));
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

  if (kind === 'tag') {
    const withHash = clean.startsWith('#') ? clean : '#' + clean;
    const dict = (typeof FACTION_TAG_GLOSSARY !== 'undefined' && FACTION_TAG_GLOSSARY) ? FACTION_TAG_GLOSSARY : {};
    if (dict[withHash]) {
      return { cat: '팩션 키워드 설명', title: withHash, desc: dict[withHash] };
    }
    if (dict[clean]) {
      return { cat: '팩션 키워드 설명', title: clean, desc: dict[clean] };
    }
    return { cat: '팩션 키워드 설명', title: withHash, desc: `'${withHash}' 팩션의 핵심 특징 키워드입니다.` };
  }

  // Trait lookup (exact -> normalized prefix)
  if (TRAIT_GLOSSARY[clean]) {
    return { cat: '유닛 특성', title: clean, desc: TRAIT_GLOSSARY[clean] };
  }
  const stripped = clean.replace(/^[☆]+\s*/g, '').replace(/\s*\([^)]*\)$/, '').trim();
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

function renderFactionGuideTagsHtml(tags, wrapCls = '') {
  if (!Array.isArray(tags) || !tags.length) return '';
  return `<div class="flex gap-1 ${wrapCls}" style="flex-wrap:wrap;">${tags.map(t =>
    `<button type="button" class="guide-tag" onclick="openRulePopup('tag','${jsStr(t)}',event)">${esc(t)}</button>`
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
  const effMax = (ab.id === 'dw_sia' && team && team.ammoReserveTp === state.tp) ? 2 : ab.maxPerTp;
  const rem = Math.max(0, effMax - used);
  return {
    canUse: rem > 0,
    badge: `이번 TP ${rem}/${effMax}`,
    exhaustedReason: rem <= 0 ? `이번 TP 사용 완료 (0/${effMax})` : ''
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
        <b>제한 사항:</b> ${esc(ab.restriction)}
      </div>
      ${!st.canUse ? `<div class="badge badge-soft-red w-full" style="justify-content:center;padding:6px;">${esc(st.exhaustedReason)} — 다음 TP에 자동 초기화</div>` : ''}
    </div>
    <div class="text-center" style="font-size:13px;font-weight:800;color:var(--orange);line-height:1.45;">${esc(ab.confirmQuestion || '위 조건을 확인했습니다. 이 특성을 발동시키겠습니까?')}</div>
    <div class="grid-2">
      <button class="btn" onclick="resolveAbilityConfirm(false)">발동 안 함</button>
      <button class="btn btn-orange" ${st.canUse ? '' : 'disabled'} onclick="resolveAbilityConfirm(true)">발동하기</button>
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
  toast(`비저너리 예지 D3 굴림: ${t.prescience} 포인트 획득!`);
}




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
    { id: 'frag', name: '프래그 수류탄', icon: '', count: 2, max: 2, desc: '사거리 6", 폭발 2", 포화(Saturate) · 4A 4+ 2/4' },
    { id: 'krak', name: '크랙 수류탄', icon: '', count: 2, max: 2, desc: '사거리 6", 관통 1, 포화(Saturate) · 4A 4+ 4/5' },
    { id: 'smoke', name: '연막탄', icon: '', count: 2, max: 2, isSmoke: true, desc: '사거리 6" 배치 · 1" 내 연막 구역 자동 등록 (2" 밖 차폐)' },
    { id: 'stun', name: '섬광탄', icon: '', count: 2, max: 2, isStun: true, desc: '사거리 6", 1" 스플래시 · 유효 대상 2+ / 그 외 3+ 혼미 [26.12 패치]' }
  ];
}

function defaultInitCards() {
  return { reroll: 0, mod1: 0, mod2: 0, mod3: 0 };
}

function defaultTeamScores() {
  return {
    crit: 0,
    tac: 0,
    primary: '',
    primaryLocked: false,
    primaryRevealed: false,
    tacArchetype: '',
    tacOpId: '',
    tacRevealed: false,
    tacProgress: {},
    tacTrack: { kills: 0, objectives: 0, positions: 0, actions: 0, note: '' },
    manualOffset: 0
  };
}

function defaultSequenceCodeState() {
  return {
    tpNums: {
      '1': [null, null, null],
      '2': [null, null, null],
      '3': [null, null, null],
      '4': [null, null, null]
    },
    collected: { my: [], enemy: [] },
    recordedTps: { my: {}, enemy: {} }
  };
}

function defaultMissionState() {
  return {
    pack: '2026',
    critOpId: '',
    critClaimed: { my: {}, enemy: {} },
    critActionCounts: { my: {}, enemy: {} },
    stakeTarget: { my: null, enemy: null },
    orbObjId: 2,
    disabledObjId: null,
    seqCode: defaultSequenceCodeState()
  };
}

function defaultBoardState() {
  return {
    objectives: [
      { id: 1, label: '목표물 1', owner: 'none', securedBy: 'none', tx: false },
      { id: 2, label: '목표물 2', owner: 'none', securedBy: 'none', tx: false },
      { id: 3, label: '목표물 3', owner: 'none', securedBy: 'none', tx: false }
    ],
    smokes: [],
    markers: []
  };
}
function isExpendableOp(op) {
  if (!op) return false;
  if (op.tplKey === 'sp_beacon') return true;
  const tags = (op.triggers && Array.isArray(op.triggers.tags)) ? op.triggers.tags : [];
  return tags.includes('소모품');
}

function countKillOpEligible(ops) {
  return (Array.isArray(ops) ? ops : []).filter(o => !isExpendableOp(o)).length;
}
function ensureOpStatusFields(o) {
  if (!o.statusTags) o.statusTags = {};
  ['cover','vantage','aura','guard','stunned','poisoned','carrying','marked'].forEach(k => {
    if (typeof o.statusTags[k] !== 'boolean') o.statusTags[k] = false;
  });
  if (typeof o.chaosMark !== 'string') o.chaosMark = '';
  if (typeof o.counteracted !== 'boolean') o.counteracted = false;
  if (typeof o.counteracting !== 'boolean') o.counteracting = false;
  if (typeof o.lastShotWasBolt !== 'boolean') o.lastShotWasBolt = false;
  if (!Array.isArray(o.shotBoltLog)) o.shotBoltLog = [];
  if (!o.limitedUsed || typeof o.limitedUsed !== 'object') o.limitedUsed = {};
  if (typeof o.markerColor !== 'string') o.markerColor = '';
  if (typeof o.markerTag !== 'string') o.markerTag = '';
  if (typeof o.heavyShotType !== 'string') o.heavyShotType = '';
  if (typeof o.actSnapshot === 'undefined') o.actSnapshot = null;
  if (!Array.isArray(o.apHistory)) o.apHistory = [];
  if (typeof o.endRemAp !== 'number') o.endRemAp = 0;
  if (typeof o.poisonCheckedTp !== 'number') o.poisonCheckedTp = 0;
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
  if (currentActiveView === 'home') renderHome();
  else if (currentActiveView === 'guide') renderGuideView();
  else if (state.view === 'factions') renderFactions();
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
        <button class="btn btn-xs btn-cyan" onclick="document.getElementById('portrait-pack-input').click()">불러오기</button>
        <button class="btn btn-xs btn-ghost-orange" ${total === 0 ? 'disabled' : ''} onclick="exportPortraitPack()">백업</button>
        <button class="btn btn-xs btn-ghost-red" ${total === 0 ? 'disabled' : ''} onclick="confirmClearPortraits()">비우기</button>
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
            <span style="font-weight:800;font-size:12px;color:#fff;">개별 등록 사진</span>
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
      toast('불러올 수 있는 이미지 데이터가 없습니다.');
      return;
    }
    renderPortraitModal();
    refreshActiveViewForPortraits();
    toast(`요원 사진 ${added}장 불러오기 완료! (총 ${getPortraitCount()}장)`);
  } catch (e) {
    toast('올바른 사진 팩(.json) 파일이 아닙니다.');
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
  toast(`요원 사진 ${total}장 백업 파일 다운로드 시작!`);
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
    toast(`${f.name} 사진 삭제됨`);
  });
}

function confirmClearPortraits() {
  openConfirm('요원 사진 전체 비우기', `이 기기에 저장된 요원 사진 ${getPortraitCount()}장을 모두 삭제하고 기본 UI로 되돌릴까요?`, async () => {
    await clearAllPortraitsStore();
    renderPortraitModal();
    refreshActiveViewForPortraits();
    toast('저장된 요원 사진을 모두 비웠습니다.');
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
    toast('사진 준비 완료! [저장하기]를 누르면 적용됩니다.');
  } catch (e) {
    toast('이미지를 불러오지 못했습니다.');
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

let isForceRefreshing = false;
let swRegistration = null;

function isOfflineCacheReady() {
  return !!((swRegistration && swRegistration.active) || (navigator.serviceWorker && navigator.serviceWorker.controller));
}

function updateOfflinePillUi() {
  const pill = document.getElementById('home-offline-pill');
  if (!pill) return;
  if (!navigator.onLine) {
    pill.textContent = '오프라인 모드 실행 중 (와이파이 없이 정상 작동)';
    pill.className = 'home-offline-pill ready';
  } else if (isOfflineCacheReady()) {
    pill.textContent = '오프라인 모드 사용 가능 (인터넷 연결 없이 실행 가능)';
    pill.className = 'home-offline-pill ready';
  } else if (window.location.protocol === 'file:') {
    pill.textContent = '로컬 파일 모드 실행 중 (데이터 기기 내부 자동 저장)';
    pill.className = 'home-offline-pill';
  } else {
    pill.textContent = '오프라인 캐시 준비 중... (최초 1회 접속 시 자동 저장)';
    pill.className = 'home-offline-pill';
  }
}

function trackSwWorkerActivation(worker) {
  if (!worker) return;
  worker.addEventListener('statechange', () => {
    if (worker.state === 'activated') updateOfflinePillUi();
  });
}

function registerOfflineServiceWorker() {
  if (!('serviceWorker' in navigator)) { updateOfflinePillUi(); return; }
  if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    updateOfflinePillUi();
    return;
  }
  updateOfflinePillUi();
  navigator.serviceWorker.addEventListener('controllerchange', updateOfflinePillUi);
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then((reg) => {
      swRegistration = reg;
      trackSwWorkerActivation(reg.installing || reg.waiting);
      reg.addEventListener('updatefound', () => trackSwWorkerActivation(reg.installing));
      updateOfflinePillUi();
    })
    .catch(() => { updateOfflinePillUi(); });
  window.addEventListener('online', updateOfflinePillUi);
  window.addEventListener('offline', updateOfflinePillUi);
}

function forceRefreshApp() {
  if (!navigator.onLine) {
    toastWarn('오프라인 상태에서는 최신 버전을 갱신할 수 없습니다. 인터넷 연결 후 다시 시도해 주세요.');
    return;
  }
  openConfirm(
    '최신 버전 갱신',
    '오프라인 캐시를 비우고 서버에서 최신 버전을 다시 불러올까요? (현재 전투·저장 슬롯·요원 사진은 그대로 유지됩니다)',
    async () => {
      isForceRefreshing = true;
      saveState();
      toast('오프라인 캐시를 비우고 최신 버전을 불러오는 중...');
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister()));
        }
      } catch (e) {}
      const base = window.location.href.split('?')[0].split('#')[0];
      window.location.replace(`${base}?u=${Date.now()}`);
    }
  );
}

async function handleHeroBannerSelect(ev) {
  const file = ev.target && ev.target.files && ev.target.files[0];
  if (ev.target) ev.target.value = '';
  if (!file) return;
  try {
    const dataUrl = await compressImageFile(file, 1280, 0.86);
    await savePortraitEntries({ banner__hero: dataUrl });
    renderHome();
    toast('메인 배너가 변경되었습니다! (오프라인 자동 저장)');
  } catch (e) {
    toastWarn('이미지를 불러오지 못했습니다.');
  }
}

function resetHeroBanner() {
  openConfirm('기본 배너 복원', '직접 등록한 메인 배너를 지우고 기본 그림다크 배너로 되돌릴까요?', async () => {
    await deletePortraitKeys('banner__hero');
    renderHome();
    toast('↺ 기본 메인 배너로 복원되었습니다.');
  });
}

// ============================================================================
// 3. 상태 관리 (localStorage 'kt_tactical_v4' 호환 유지)
// ============================================================================
function defaultState() {
  return {
    appMode: 'killteam',
    view: 'home',
    matchFlow: '',
    pickerTarget: 'my',
    armyFilter: 'all',
    guideFilter: 'all',
    tp: 1,
    activeTeam: 'my',
    npoMode: false,
    foldDualView: true,
    turnLockEnabled: true,
    autoSwitchTeam: true,
    sortReadyFirst: true,
    compactCards: false,
    turnOwner: 'free',
    roundReadyToAdvance: false,
    tp1InitPrompted: false,
    preGameDone: false,
    prevSecondPlayer: null,
    inProgressOp: null,
    battleLog: [],
    enemyActsLeft: 0,
    ga2Chain: false,
    snapshots: [null, null, null],
    devlan: {
      missionId: 1,
      altTerrainMode: false,
      prologueOpen: false,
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
      nextMissionId: null,
      topMapOpen: true,
      escapedAllyIds: [],
      m1SpawnAssignments: [],
      m2Tunnels: [
        { id: 1, label: '터널 #1 (상단)', x: 142, y: 78, destroyed: false },
        { id: 2, label: '터널 #2 (하단)', x: 142, y: 182, destroyed: false },
        { id: 3, label: '터널 #3 (우측)', x: 252, y: 126, destroyed: false }
      ],
      m3ScannedOpIds: [],
      m4Lairs: [],
      m4IgnoreRedrawUses: 0,
      m4PeekCard: null,
      m5Zones: { 1: { checked: false, card: null }, 2: { checked: false, card: null }, 3: { checked: false, card: null } },
      m5RtRevealed: false,
      m6SelectedZone: 1,
      m6OpZones: {},
      quarrySighted: false,
      m8Beacons: [],
      m9DefianceUsedOpIds: [],
      m9DefianceHistory: []
    },
    mission: defaultMissionState(),
    board: defaultBoardState(),
    teams: {
      my: { factionId:null, label:'미편성', cp:3, vp:0, startingCount:0, scores: defaultTeamScores(), equip: defaultTeamEquip(), initCards: defaultInitCards(), ruleOption:'', tpUses:{}, prescience:0, operatives:[] },
      enemy: { factionId:null, label:'미편성', cp:3, vp:0, startingCount:0, scores: defaultTeamScores(), equip: defaultTeamEquip(), initCards: defaultInitCards(), ruleOption:'', tpUses:{}, prescience:0, operatives:[] }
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

function getMaxAp(op) {
  const baseApl = (op && op.apl) || 2;
  const ownerTeam = (typeof state !== 'undefined' && state && state.teams && op)
    ? ['my', 'enemy'].map(k => state.teams[k]).find(t => t && Array.isArray(t.operatives) && t.operatives.some(o => o.id === op.id))
    : null;
  if (ownerTeam && ownerTeam.factionId === 'exaction_squad' && typeof hasSelectedTeamEquip === 'function' && hasSelectedTeamEquip(ownerTeam, 'ex_e4')) {
    return Math.max(1, baseApl);
  }
  if (op && op.progenaTp === state.tp) {
    return Math.max(1, baseApl);
  }
  const stunPen = (op && op.statusTags && op.statusTags.stunned) ? 1 : 0;
  // KT24 공식 코어 룰: 중첩되는 모든 APL 보정의 순합은 기본 APL 대비 +1 / -1을 초과할 수 없음
  const netMod = Math.max(-1, Math.min(1, (op.aplMod || 0) - stunPen));
  return Math.max(1, baseApl + netMod);
}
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
  toast(next === 'my' ? '내 킬팀 차례로 전환되었습니다.' : `${state.npoMode ? 'NPO' : '상대 킬팀'} 차례로 넘겼습니다.`);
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
  toast(state.turnLockEnabled ? '교대 턴 잠금 켜짐 (1명씩 번갈아 조종)' : '교대 턴 잠금 꺼짐 (자유 조종 모드)');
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
          <span class="truncate">마지막 턴(TP ${state.tp}) 모든 요원 완료 — 최종 점수를 정산하세요</span>
          <button class="btn btn-xs btn-orange shrink-0" style="min-height:28px;padding:2px 9px;" onclick="openTokenHub('score')">점수판</button>
        </div>`;
    }
    return `
      <div class="turn-bar turn-complete">
        <span class="truncate">TP ${state.tp} 모든 요원 완료 — 정산 후 다음 턴으로 넘어가세요</span>
        <button class="btn btn-xs btn-emerald shrink-0" style="min-height:28px;padding:2px 10px;" onclick="executeNextRound(true)">▶ TP ${state.tp + 1}로</button>
      </div>`;
  }

  if (!state.turnLockEnabled) {
    return `
      <div class="turn-bar turn-free">
        <span class="truncate">교대 턴 잠금 OFF (자유 조종 모드)</span>
        <button class="btn btn-xs btn-ghost-emerald shrink-0" style="min-height:26px;padding:2px 8px;" onclick="toggleTurnLock()">잠금 켜기</button>
      </div>`;
  }

  const dualActive = isUnfolded() && state.foldDualView !== false;
  const enemyName = state.npoMode ? 'NPO' : '상대 킬팀';

  if (state.turnOwner === 'my') {
    const myReady = state.teams.my.operatives.filter(o => o.currentWounds > 0 && o.ready).length;
    const msg = state.ga2Chain
      ? '내 킬팀 GA2 연속 차례 (트루퍼 1명 더)'
      : (myReady > 0 ? '내 킬팀 차례 — 요원 1명 터치해 조종' : '내 차례 (준비 0명 · 교전 요원 반격 또는 넘기기)');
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
      ? `${getDevlanTargetLabel(state.devlan.activeTargetType)} 차례${leftTxt} — 강조된 NPO 조종`
      : `${enemyName} 차례${leftTxt} — 완료 시 내 요원 잠금 해제`;
    return `
      <div class="turn-bar turn-enemy">
        <span class="truncate">${barMsg}</span>
        <div class="flex items-center gap-1 shrink-0">
          ${hasDevlanTarget
            ? `<button class="btn btn-xs btn-orange" style="min-height:26px;padding:2px 8px;" onclick="focusHighlightedNpo()">대상 조종</button>`
            : (!dualActive && state.activeTeam !== 'enemy' ? `<button class="btn btn-xs btn-orange" style="min-height:26px;padding:2px 8px;" onclick="switchTeam('enemy')">${enemyName} 보기</button>` : '')
          }
          <button class="btn btn-xs" style="min-height:26px;padding:2px 8px;" onclick="passTurnManually()">⇄ 내 턴으로</button>
        </div>
      </div>`;
  } else {
    return `
      <div class="turn-bar turn-free">
        <span class="truncate">교대 턴 대기 — 전략 단계에서 주도권을 정하거나 요원을 터치하세요</span>
        <button class="btn btn-xs btn-ghost-cyan shrink-0" style="min-height:26px;padding:2px 8px;" onclick="openStrategyPhaseModal(false)">주도권</button>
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

function normalizeState(p) {
  if (!p || !p.teams || !p.teams.my || !p.teams.enemy) return defaultState();
  if (!p.appMode) p.appMode = 'killteam';
  if (typeof p.matchFlow !== 'string') p.matchFlow = '';
  if (!p.armyFilter) p.armyFilter = 'all';
  if (!p.guideFilter) p.guideFilter = 'all';
  if (typeof p.turnLockEnabled !== 'boolean') p.turnLockEnabled = true;
  if (typeof p.autoSwitchTeam !== 'boolean') p.autoSwitchTeam = true;
  if (typeof p.sortReadyFirst !== 'boolean') p.sortReadyFirst = true;
  if (typeof p.compactCards !== 'boolean') p.compactCards = false;
  if (!p.turnOwner) p.turnOwner = 'free';
  if (typeof p.roundReadyToAdvance !== 'boolean') p.roundReadyToAdvance = false;
  if (typeof p.tp1InitPrompted !== 'boolean') p.tp1InitPrompted = false;
  if (typeof p.prevSecondPlayer === 'undefined') p.prevSecondPlayer = null;
  if (typeof p.inProgressOp === 'undefined') p.inProgressOp = null;
  if (!Array.isArray(p.battleLog)) p.battleLog = [];
  if (typeof p.enemyActsLeft !== 'number') p.enemyActsLeft = 0;
  if (typeof p.ga2Chain !== 'boolean') p.ga2Chain = false;
  if (!p.devlan) p.devlan = defaultState().devlan;
  if (typeof p.devlan.altTerrainMode !== 'boolean') p.devlan.altTerrainMode = false;
  if (typeof p.devlan.prologueOpen !== 'boolean') p.devlan.prologueOpen = false;
  if (typeof p.devlan.activeTargetType === 'undefined') p.devlan.activeTargetType = null;
  if (typeof p.devlan.activeCardBuff !== 'string') p.devlan.activeCardBuff = '';
  if (typeof p.devlan.topMapOpen !== 'boolean') p.devlan.topMapOpen = true;
  if (!Array.isArray(p.devlan.escapedAllyIds)) p.devlan.escapedAllyIds = [];
  if (!Array.isArray(p.devlan.m1SpawnAssignments)) p.devlan.m1SpawnAssignments = [];
  if (!Array.isArray(p.devlan.m2Tunnels) || p.devlan.m2Tunnels.length !== 3) {
    p.devlan.m2Tunnels = [
      { id: 1, label: '터널 #1 (상단)', x: 142, y: 78, destroyed: false },
      { id: 2, label: '터널 #2 (하단)', x: 142, y: 182, destroyed: false },
      { id: 3, label: '터널 #3 (우측)', x: 252, y: 126, destroyed: false }
    ];
  }
  if (!Array.isArray(p.devlan.m3ScannedOpIds)) p.devlan.m3ScannedOpIds = [];
  if (!Array.isArray(p.devlan.m4Lairs)) p.devlan.m4Lairs = [];
  if (typeof p.devlan.m4IgnoreRedrawUses !== 'number') p.devlan.m4IgnoreRedrawUses = 0;
  if (typeof p.devlan.m4PeekCard === 'undefined') p.devlan.m4PeekCard = null;
  if (!p.devlan.m5Zones || typeof p.devlan.m5Zones !== 'object') {
    p.devlan.m5Zones = { 1: { checked: false, card: null }, 2: { checked: false, card: null }, 3: { checked: false, card: null } };
  }
  if (typeof p.devlan.m5RtRevealed !== 'boolean') p.devlan.m5RtRevealed = false;
  if (typeof p.devlan.m6SelectedZone !== 'number') p.devlan.m6SelectedZone = 1;
  if (!p.devlan.m6OpZones || typeof p.devlan.m6OpZones !== 'object') p.devlan.m6OpZones = {};
  if (typeof p.devlan.quarrySighted !== 'boolean') p.devlan.quarrySighted = false;
  if (!Array.isArray(p.devlan.m8Beacons)) p.devlan.m8Beacons = [];
  if (!Array.isArray(p.devlan.m9DefianceUsedOpIds)) p.devlan.m9DefianceUsedOpIds = [];
  if (!Array.isArray(p.devlan.m9DefianceHistory)) p.devlan.m9DefianceHistory = [];
  if (!Array.isArray(p.snapshots) || p.snapshots.length !== 3) p.snapshots = [null, null, null];
  if (!p.mission) p.mission = defaultMissionState();
  p.mission.pack = '2026';
  if (p.mission.critOpId && typeof APPROVED_OPS_PACKS !== 'undefined' && APPROVED_OPS_PACKS['2026'] && !APPROVED_OPS_PACKS['2026'].critOps.some(c => c.id === p.mission.critOpId)) p.mission.critOpId = '';
  if (typeof p.mission.critOpId !== 'string') p.mission.critOpId = '';
  if (!p.mission.critClaimed) p.mission.critClaimed = { my: {}, enemy: {} };
  if (!p.mission.critClaimed.my) p.mission.critClaimed.my = {};
  if (!p.mission.critClaimed.enemy) p.mission.critClaimed.enemy = {};
  if (!p.mission.critActionCounts) p.mission.critActionCounts = { my: {}, enemy: {} };
  if (!p.mission.critActionCounts.my) p.mission.critActionCounts.my = {};
  if (!p.mission.critActionCounts.enemy) p.mission.critActionCounts.enemy = {};
  if (!p.mission.stakeTarget) p.mission.stakeTarget = { my: null, enemy: null };
  if (typeof p.mission.orbObjId !== 'number') p.mission.orbObjId = 2;
  if (typeof p.mission.disabledObjId === 'undefined') p.mission.disabledObjId = null;
  if (!p.mission.seqCode || typeof p.mission.seqCode !== 'object') p.mission.seqCode = defaultSequenceCodeState();
  if (!p.mission.seqCode.tpNums || typeof p.mission.seqCode.tpNums !== 'object') p.mission.seqCode.tpNums = defaultSequenceCodeState().tpNums;
  ['1','2','3','4'].forEach(tpK => {
    if (!Array.isArray(p.mission.seqCode.tpNums[tpK]) || p.mission.seqCode.tpNums[tpK].length < 3) {
      p.mission.seqCode.tpNums[tpK] = [null, null, null];
    }
  });
  if (!p.mission.seqCode.collected || typeof p.mission.seqCode.collected !== 'object') p.mission.seqCode.collected = { my: [], enemy: [] };
  if (!Array.isArray(p.mission.seqCode.collected.my)) p.mission.seqCode.collected.my = [];
  if (!Array.isArray(p.mission.seqCode.collected.enemy)) p.mission.seqCode.collected.enemy = [];
  if (!p.mission.seqCode.recordedTps || typeof p.mission.seqCode.recordedTps !== 'object') p.mission.seqCode.recordedTps = { my: {}, enemy: {} };
  if (!p.mission.seqCode.recordedTps.my) p.mission.seqCode.recordedTps.my = {};
  if (!p.mission.seqCode.recordedTps.enemy) p.mission.seqCode.recordedTps.enemy = {};

  if (!p.board) p.board = defaultBoardState();
  if (!Array.isArray(p.board.objectives)) p.board.objectives = defaultBoardState().objectives;
  p.board.objectives.forEach(o => {
    if (typeof o.securedBy !== 'string') o.securedBy = 'none';
    if (typeof o.tx !== 'boolean') o.tx = false;
  });
  if (!Array.isArray(p.board.smokes)) p.board.smokes = [];
  if (!Array.isArray(p.board.markers)) p.board.markers = [];
  ['my','enemy'].forEach(k => {
    if (p.teams[k].factionId === 'legion_of_the_damned') {
      p.teams[k].factionId = 'custom';
      p.teams[k].label = '자유 편성 (이전 팀 변환)';
      p.teams[k].activeStratPloys = [];
        p.teams[k].freeStratPloyIds = [];
      p.teams[k].usedFirefightPloys = [];
      p.teams[k].selectedEquipIds = (p.teams[k].selectedEquipIds || []).filter(id => !String(id).startsWith('lotd_'));
    }
    if (!p.teams[k].tpUses) p.teams[k].tpUses = {};
    if (!p.teams[k].initCards || typeof p.teams[k].initCards !== 'object') p.teams[k].initCards = defaultInitCards();
    ['reroll','mod1','mod2','mod3'].forEach(ck => { if (typeof p.teams[k].initCards[ck] !== 'number') p.teams[k].initCards[ck] = 0; });
    if (!p.teams[k].scores) p.teams[k].scores = defaultTeamScores();
    const sc = p.teams[k].scores;
    if (typeof sc.primaryLocked !== 'boolean') sc.primaryLocked = false;
    if (typeof sc.primaryRevealed !== 'boolean') sc.primaryRevealed = false;
    if (typeof sc.tacArchetype !== 'string') sc.tacArchetype = '';
    if (typeof sc.tacOpId !== 'string') sc.tacOpId = '';
    if (typeof sc.tacRevealed !== 'boolean') sc.tacRevealed = false;
    if (!sc.tacProgress || typeof sc.tacProgress !== 'object') sc.tacProgress = {};
    if (!sc.tacTrack || typeof sc.tacTrack !== 'object') sc.tacTrack = { kills: 0, objectives: 0, positions: 0, actions: 0, note: '' };
    if (!sc.customTacMeta || typeof sc.customTacMeta !== 'object') sc.customTacMeta = {};
    if (!p.teams[k].tpEquipUsed || typeof p.teams[k].tpEquipUsed !== 'object') p.teams[k].tpEquipUsed = {};
    if (!Array.isArray(p.teams[k].equipUsageLog)) p.teams[k].equipUsageLog = [];
    if (!Array.isArray(p.teams[k].equip)) p.teams[k].equip = defaultTeamEquip();
    p.teams[k].equip.forEach(eq => {
      if (eq && eq.id === 'stun') {
        eq.isStun = true;
        eq.desc = '사거리 6", 유효 대상 2+ / 그 외 3+ 시 혼미(APL -1) [26.12 패치]';
      }
    });
    if (typeof p.teams[k].prescience !== 'number') p.teams[k].prescience = p.teams[k].factionId === 'nemesis_claw' ? 2 : 0;
    if (typeof p.teams[k].ruleOptionLocked !== 'boolean') p.teams[k].ruleOptionLocked = false;
    const _optMap = { '명사수':'명사수', '강인함':'강인함', '결투가':'결투가', '조준':'조준', '돌격':'돌격', '엄폐':'엄폐', '고정':'고정', "Light 'Em Up (Severe)":'화력 집중 (중상)', '신속 기동 (이동+1")':'신속 기동 (이동+1")', '냉철한 의지 (피해-1)':'냉철한 의지 (피해-1)', '카디아를 위하여 (근접+1)':'카디아를 위하여 (근접+1)', 'Lethal 5+':'살상 5+', 'Piercing Crits 1':'결정적 관통 1', 'Rending':'파쇄', 'Severe':'중상', 'Devastating 1':'궤멸 1', 'Blast 1"':'폭발 1"' };
    if (p.teams[k].ruleOption && _optMap[p.teams[k].ruleOption]) p.teams[k].ruleOption = _optMap[p.teams[k].ruleOption];
    if (typeof p.teams[k].fieldcraft !== 'number') p.teams[k].fieldcraft = p.teams[k].factionId === 'spectre_squad' ? 2 : 0;
    if (typeof p.teams[k].damnationPts !== 'number') p.teams[k].damnationPts = 1;
    if (typeof p.teams[k].startingCount !== 'number') p.teams[k].startingCount = countKillOpEligible(p.teams[k].operatives);
    (p.teams[k].operatives || []).forEach(o => {
      ensureOpStatusFields(o);
      if (typeof o.remAp !== 'number') o.remAp = o.ready ? Math.max(1, (o.apl||2)+(o.aplMod||0)) : 0;
      if (!Array.isArray(o.actionsUsed)) o.actionsUsed = [];
    });
  });
  return p;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return normalizeState(JSON.parse(raw));
  } catch (e) { return defaultState(); }
}

function saveState() {
  try {
    if (state && typeof state === 'object') {
      state.lastSavedAt = Date.now();
      if (typeof draft === 'object' && draft && draft.factionId) {
        state.rosterDraft = {
          factionId: draft.factionId,
          leaderKey: draft.leaderKey || '',
          counts: draft.counts || {},
          slotSelections: draft.slotSelections || {}
        };
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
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
  const pCnt = Object.keys(portraitCache).filter(k => k !== 'banner__hero').length;
  if (dp) dp.textContent = pCnt > 0 ? `${pCnt}장` : 'PHOTO';
  const inHome = currentActiveView === 'home';
  const inGuide = currentActiveView === 'guide';
  const inTut = currentActiveView === 'tutorial';
  const homeBtn = document.getElementById('drawer-btn-home');
  if (homeBtn) homeBtn.className = 'drawer-item' + (inHome ? ' active-home' : '');
  const guideBtn = document.getElementById('drawer-btn-guide');
  if (guideBtn) guideBtn.className = 'drawer-item' + (inGuide ? ' active-guide' : '');
  document.getElementById('drawer-btn-kt').className = 'drawer-item' + (!inHome && !inGuide && !inTut && state.appMode === 'killteam' ? ' active-kt' : '');
  document.getElementById('drawer-btn-devlan').className = 'drawer-item' + (!inHome && !inGuide && !inTut && state.appMode === 'devlan' ? ' active-devlan' : '');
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
  if (mode === 'devlan') {
    state.matchFlow = 'devlan';
    goToView('devlan');
    toast('테러 온 데블란 PvE 모드로 전환');
  } else {
    const hasAny = state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0;
    if (hasAny && currentActiveView !== 'factions') {
      goToView('tracker');
      toast('일반 킬팀 운드표로 이동');
    } else {
      startNewMatchFlow();
    }
  }
}

let currentActiveView = 'home';
let rosterBriefingOpen = false;
let rosterBriefingTab = 'overview';

function goToView(v) {
  currentActiveView = v;
  if (v !== 'tutorial' && v !== 'guide') {
    state.view = v;
    saveState();
  }
  ['home','guide','factions','roster','tracker','devlan','tutorial'].forEach(id => {
    const el = document.getElementById(`view-${id}`);
    if (el) el.classList.toggle('hidden', id !== v);
  });
  window.scrollTo({ top:0, behavior:'instant' });
  if (v === 'home') renderHome();
  else if (v === 'guide') renderGuideView();
  else if (v === 'factions') renderFactions();
  else if (v === 'roster') renderRoster();
  else if (v === 'tracker') renderTracker();
  else if (v === 'devlan') renderDevlanHub();
  else if (v === 'tutorial') renderTutorialView();
}

// ============================================================================
// 4-B. 메인 홈 화면 (view-home) & 12개 팩션 입문 가이드 (view-guide / 팝업)
// ============================================================================
function startNewMatchFlow() {
  state.appMode = 'killteam';
  state.matchFlow = 'new_match';
  state.pickerTarget = 'my';
  saveState();
  goToView('factions');
}

function resumeFromHome() {
  const hasAny = state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0;
  if (hasAny) {
    goToView('tracker');
  } else if (state.appMode === 'devlan') {
    goToView('devlan');
  } else {
    startNewMatchFlow();
  }
}

function openRecentOrSlots() {
  const myTeam = state.teams.my;
  if (myTeam && myTeam.factionId && FACTIONS[myTeam.factionId] && myTeam.operatives.length > 0) {
    goToView('tracker');
  } else {
    openSaveSlotsModal();
  }
}

function renderHome() {
  const heroImg = document.getElementById('home-hero-img');
  const resetBtn = document.getElementById('home-banner-reset');
  if (heroImg) {
    const customBanner = portraitCache['banner__hero'];
    heroImg.src = customBanner || './hero.jpg';
    heroImg.style.opacity = '1';
    if (resetBtn) resetBtn.classList.toggle('hidden', !customBanner);
  }

  const myLen = state.teams.my.operatives.length;
  const enLen = state.teams.enemy.operatives.length;
  const hasBattle = myLen > 0 || enLen > 0;
  const resBtn = document.getElementById('home-resume-btn');
  if (resBtn) {
    if (hasBattle) {
      resBtn.classList.remove('hidden');
      const modeTag = state.appMode === 'devlan' ? `데블란 M${String((state.devlan && state.devlan.missionId) || 1).padStart(2,'0')} · ` : '';
      document.getElementById('home-resume-title').textContent = `진행 중인 전투 이어하기 (${modeTag}TP ${state.tp}라운드)`;
      document.getElementById('home-resume-desc').textContent =
        `${state.teams.my.label}(${myLen}) vs ${state.teams.enemy.label}(${enLen})${state.npoMode ? ' [NPO AI]' : ''}`;
    } else {
      resBtn.classList.add('hidden');
    }
  }

  const recentTxt = document.getElementById('home-recent-text');
  if (recentTxt) {
    if (myLen > 0) {
      recentTxt.textContent = `최근 플레이 로스터: ${state.teams.my.label} (${myLen}인)`;
    } else {
      const snapCnt = (state.snapshots || []).filter(Boolean).length;
      recentTxt.textContent = snapCnt > 0 ? `저장된 전투 슬롯 ${snapCnt}개 확인하기` : '상황 저장 슬롯 / 백업 열기';
    }
  }

  updateOfflinePillUi();
}

function openFactionGuideView() {
  closeLeftDrawer();
  goToView('guide');
}

function setGuideFilter(armyId) {
  state.guideFilter = armyId || 'all';
  saveState();
  renderGuideView();
}

function previewRosterFromGuide(fid) {
  state.matchFlow = 'guide_preview';
  state.pickerTarget = 'my';
  openRosterPicker(fid);
}

// ============================================================================
// 보유 킬팀 북마크 (전투 초기화와 완전 분리 · 영구 저장)
// ============================================================================
const OWNED_FACTIONS_KEY = 'kt_owned_factions_v1';
let ownedFactionsCache = null;

function getOwnedFactionIds() {
  if (!Array.isArray(ownedFactionsCache)) {
    try {
      const raw = localStorage.getItem(OWNED_FACTIONS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      ownedFactionsCache = Array.isArray(arr) ? arr.filter(id => typeof id === 'string') : [];
    } catch (e) {
      ownedFactionsCache = [];
    }
  }
  return ownedFactionsCache.filter(id => typeof FACTIONS !== 'undefined' && !!FACTIONS[id]);
}

function saveOwnedFactionIds(ids) {
  ownedFactionsCache = Array.from(new Set((Array.isArray(ids) ? ids : []).filter(id => typeof id === 'string')));
  try {
    localStorage.setItem(OWNED_FACTIONS_KEY, JSON.stringify(ownedFactionsCache));
  } catch (e) {}
}

function isOwnedFaction(fid) {
  return !!fid && getOwnedFactionIds().includes(fid);
}

function toggleOwnedFaction(fid, ev) {
  if (ev) ev.stopPropagation();
  if (!fid || !FACTIONS[fid]) return;
  const cur = getOwnedFactionIds();
  const exists = cur.includes(fid);
  const next = exists ? cur.filter(x => x !== fid) : [...cur, fid];
  saveOwnedFactionIds(next);
  if (currentActiveView === 'guide') renderGuideView();
  else renderFactions();
  toast(exists ? `[${FACTIONS[fid].name}] 보유 킬팀에서 해제됨` : `★ [${FACTIONS[fid].name}] 보유 킬팀으로 북마크됨`);
}

function sortFactionsOwnedFirst(list) {
  const ownedSet = new Set(getOwnedFactionIds());
  if (ownedSet.size === 0) return list;
  const top = [];
  const rest = [];
  list.forEach(f => {
    if (ownedSet.has(f.id)) top.push(f);
    else rest.push(f);
  });
  return [...top, ...rest];
}

function renderOwnedStarBtnHtml(fid) {
  const owned = isOwnedFaction(fid);
  const starSvg = owned
    ? `<svg viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M10 1.8l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.4l-4.94 2.6.94-5.5-4-3.9 5.53-.8L10 1.8z"/></svg>`
    : `<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M10 2.2l2.35 4.76 5.25.76-3.8 3.7.9 5.23L10 14.18l-4.7 2.47.9-5.23-3.8-3.7 5.25-.76L10 2.2z"/></svg>`;
  return `<button type="button" class="owned-star-btn ${owned ? 'is-owned' : ''}" title="${owned ? '보유 킬팀 해제' : '보유 킬팀 북마크'}" aria-label="${owned ? '보유 킬팀 해제' : '보유 킬팀 북마크'}" onclick="toggleOwnedFaction('${fid}',event)">${starSvg}</button>`;
}

// ============================================================================
// 팩션별 내 조립 로스터 프리셋 (최대 3슬롯 · 진입 시 기본 프리셋 자동 적용)
// ============================================================================
const ROSTER_PRESETS_KEY = 'kt_roster_presets_v1';
let rosterPresetsCache = null;
let activeRosterPresetIdx = -1;

function loadAllRosterPresets() {
  if (!rosterPresetsCache || typeof rosterPresetsCache !== 'object') {
    try {
      const raw = localStorage.getItem(ROSTER_PRESETS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      rosterPresetsCache = (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch (e) {
      rosterPresetsCache = {};
    }
  }
  return rosterPresetsCache;
}

function persistAllRosterPresets() {
  try {
    localStorage.setItem(ROSTER_PRESETS_KEY, JSON.stringify(loadAllRosterPresets()));
  } catch (e) {}
}

function getFactionPresetEntry(fid) {
  const all = loadAllRosterPresets();
  const entry = all[fid];
  if (!entry || !Array.isArray(entry.slots)) {
    return { defaultSlot: 0, slots: [null, null, null] };
  }
  const slots = [0, 1, 2].map(i => (entry.slots[i] && typeof entry.slots[i] === 'object') ? entry.slots[i] : null);
  const defIdx = (typeof entry.defaultSlot === 'number' && entry.defaultSlot >= 0 && entry.defaultSlot <= 2 && slots[entry.defaultSlot])
    ? entry.defaultSlot
    : slots.findIndex(s => !!s);
  return { defaultSlot: defIdx >= 0 ? defIdx : 0, slots };
}

function hasSavedFactionPreset(fid) {
  return getFactionPresetEntry(fid).slots.some(s => !!s);
}

function applyPresetSlotToDraft(fid, slotObj) {
  const f = FACTIONS[fid];
  if (!f || !slotObj) return false;
  if (f.leaders.length > 0) {
    const validL = f.leaders.some(l => l.key === slotObj.leaderKey);
    draft.leaderKey = validL ? slotObj.leaderKey : f.leaders[0].key;
  } else {
    draft.leaderKey = null;
  }
  draft.counts = {};
  const validPoolKeys = new Set((f.pool || []).map(p => p.key));
  Object.entries(slotObj.counts || {}).forEach(([k, v]) => {
    const num = Number(v) || 0;
    if (num > 0 && validPoolKeys.has(k)) draft.counts[k] = num;
  });
  [...(f.leaders || []), ...(f.pool || [])].forEach(tpl => {
    if (tpl.slots && tpl.slots.length) {
      if (!draft.slotSelections[tpl.key]) draft.slotSelections[tpl.key] = {};
      const savedMap = (slotObj.slotSelections && slotObj.slotSelections[tpl.key]) || {};
      tpl.slots.forEach(s => {
        const savedOpt = savedMap[s.id];
        const ok = savedOpt && (s.options || []).some(o => o.id === savedOpt);
        draft.slotSelections[tpl.key][s.id] = ok ? savedOpt : s.selected;
      });
    }
  });
  return true;
}

function saveRosterPresetSlot(slotIdx) {
  if (!draft || !draft.factionId || slotIdx < 0 || slotIdx > 2) return;
  const f = FACTIONS[draft.factionId];
  if (!f) return;
  const total = getDraftTotal();
  if (total === 0) {
    toastWarn('최소 1명 이상 편성한 뒤 저장해 주세요.');
    return;
  }
  const all = loadAllRosterPresets();
  const entry = getFactionPresetEntry(f.id);
  const label = `조립 ${slotIdx + 1}`;
  entry.slots[slotIdx] = {
    label,
    leaderKey: draft.leaderKey,
    counts: clone(draft.counts || {}),
    slotSelections: clone(draft.slotSelections || {}),
    total,
    savedAt: Date.now()
  };
  entry.defaultSlot = slotIdx;
  all[f.id] = entry;
  activeRosterPresetIdx = slotIdx;
  persistAllRosterPresets();
  renderRoster();
  toast(`★ [${f.name}] ${label} (${total}명 · 무장 포함) 저장 완료! 다음부터 자동 적용됩니다.`);
}

function selectRosterPresetSlot(slotIdx) {
  if (!draft || !draft.factionId || slotIdx < 0 || slotIdx > 2) return;
  const f = FACTIONS[draft.factionId];
  if (!f) return;
  const all = loadAllRosterPresets();
  const entry = getFactionPresetEntry(f.id);
  const slotObj = entry.slots[slotIdx];
  if (!slotObj) {
    saveRosterPresetSlot(slotIdx);
    return;
  }
  applyPresetSlotToDraft(f.id, slotObj);
  entry.defaultSlot = slotIdx;
  all[f.id] = entry;
  activeRosterPresetIdx = slotIdx;
  persistAllRosterPresets();
  renderRoster();
  toast(`[${slotObj.label}] 로스터·무장 구성 불러오기 완료 (기본 자동 적용 ★)`);
}

function deleteRosterPresetSlot(slotIdx, ev) {
  if (ev) ev.stopPropagation();
  if (!draft || !draft.factionId || slotIdx < 0 || slotIdx > 2) return;
  const f = FACTIONS[draft.factionId];
  const all = loadAllRosterPresets();
  const entry = getFactionPresetEntry(f.id);
  if (!entry.slots[slotIdx]) return;
  entry.slots[slotIdx] = null;
  const nextDef = entry.slots.findIndex(s => !!s);
  entry.defaultSlot = nextDef >= 0 ? nextDef : 0;
  if (entry.slots.every(s => !s)) delete all[f.id];
  else all[f.id] = entry;
  if (activeRosterPresetIdx === slotIdx) activeRosterPresetIdx = -1;
  persistAllRosterPresets();
  renderRoster();
  toast(`조립 ${slotIdx + 1} 프리셋이 삭제되었습니다.`);
}

function buildRosterPresetBarHtml(f) {
  const entry = getFactionPresetEntry(f.id);
  const hasAny = entry.slots.some(s => !!s);
  const slotCards = [0, 1, 2].map(idx => {
    const sl = entry.slots[idx];
    const isDef = sl && entry.defaultSlot === idx;
    const isAct = sl && activeRosterPresetIdx === idx;
    if (!sl) {
      return `
        <div class="preset-slot-box">
          <button type="button" class="btn btn-xs w-full" style="min-height:30px;border-style:dashed;color:var(--muted);" onclick="saveRosterPresetSlot(${idx})">+ 조립 ${idx + 1} 저장</button>
        </div>`;
    }
    return `
      <div class="preset-slot-box ${isAct ? 'is-active' : ''}">
        <button type="button" class="btn btn-xs ${isAct ? 'btn-emerald' : 'btn-ghost-emerald'} w-full" style="min-height:28px;padding:2px 6px;" onclick="selectRosterPresetSlot(${idx})" title="클릭해 불러오기 및 기본 프리셋 지정">${isDef ? '★ ' : ''}조립 ${idx + 1} (${sl.total}명)</button>
        <div class="grid-2" style="gap:3px;">
          <button type="button" class="btn btn-xs" style="min-height:22px;padding:1px 4px;font-size:10px;" onclick="saveRosterPresetSlot(${idx})" title="현재 화면의 인원·무장으로 덮어쓰기">덮어쓰기</button>
          <button type="button" class="btn btn-xs btn-ghost-red" style="min-height:22px;padding:1px 4px;font-size:10px;" onclick="deleteRosterPresetSlot(${idx},event)" title="프리셋 삭제">삭제</button>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="preset-bar-card space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div style="min-width:0;">
          <div class="mono" style="font-size:9.5px;color:var(--emerald);font-weight:800;">내 조립 로스터 프리셋 // 무장 옵션 영구 저장</div>
          <div style="font-size:11px;color:#cbd5e1;margin-top:1px;">${hasAny ? '★ 표시된 조립 프리셋이 팩션 선택 시 <b>자동 세팅</b>됩니다.' : '조립해 둔 인원·무기를 맞춰두고 아래 슬롯에 저장하면 다음부터 자동 적용됩니다.'}</div>
        </div>
      </div>
      <div class="grid-3" style="gap:6px;">${slotCards}</div>
    </div>`;
}

// ============================================================================
// 팩션 · 가이드 한 줄 빠른 검색 (한글 조합 끊김 없는 즉시 필터링)
// ============================================================================
let factionSearchQuery = '';
let guideSearchQuery = '';

function matchesFactionSearch(f, rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return true;
  const armyObj = (typeof ARMY_CATEGORIES !== 'undefined') ? ARMY_CATEGORIES.find(c => c.id === f.army) : null;
  const g = (typeof FACTION_GUIDES !== 'undefined' && FACTION_GUIDES[f.id]) || null;
  const hay = [
    f.name, f.eng, f.tag, f.army,
    armyObj ? armyObj.name : '',
    f.ruleSummary || '',
    g && Array.isArray(g.tags) ? g.tags.join(' ') : ''
  ].join(' ').toLowerCase();
  return q.split(/\s+/).every(tok => hay.includes(tok));
}

function onFactionSearchInput(val) {
  factionSearchQuery = String(val || '');
  const clr = document.getElementById('faction-search-clear');
  if (clr) clr.classList.toggle('hidden', !factionSearchQuery.trim());
  renderFactions();
}

function clearFactionSearch() {
  factionSearchQuery = '';
  const inp = document.getElementById('faction-search-input');
  if (inp) inp.value = '';
  const clr = document.getElementById('faction-search-clear');
  if (clr) clr.classList.add('hidden');
  renderFactions();
}

function onGuideSearchInput(val) {
  guideSearchQuery = String(val || '');
  const clr = document.getElementById('guide-search-clear');
  if (clr) clr.classList.toggle('hidden', !guideSearchQuery.trim());
  renderGuideView();
}

function clearGuideSearch() {
  guideSearchQuery = '';
  const inp = document.getElementById('guide-search-input');
  if (inp) inp.value = '';
  const clr = document.getElementById('guide-search-clear');
  if (clr) clr.classList.add('hidden');
  renderGuideView();
}

function renderGuideView() {
  const playableFactions = Object.values(FACTIONS).filter(f => !f.isNpo);
  const ownedCnt = getOwnedFactionIds().length;
  let curFilter = state.guideFilter || 'all';
  const q = guideSearchQuery.trim();
  const inp = document.getElementById('guide-search-input');
  if (inp && inp.value !== guideSearchQuery) inp.value = guideSearchQuery;
  const clr = document.getElementById('guide-search-clear');
  if (clr) clr.classList.toggle('hidden', !q);

  const armyDefs = (typeof ARMY_CATEGORIES !== 'undefined' ? ARMY_CATEGORIES : [])
    .filter(c => c.id !== 'all' && c.id !== 'npo')
    .map(c => ({ id: c.id, name: c.name, icon: '', cnt: playableFactions.filter(f => f.army === c.id).length }))
    .filter(c => c.cnt > 0);

  if (curFilter !== 'all' && curFilter !== 'owned' && !armyDefs.some(c => c.id === curFilter)) {
    curFilter = 'all';
    state.guideFilter = 'all';
  }

  const filterCats = [
    { id: 'all', name: `전체 ${playableFactions.length}개`, icon: '', cnt: playableFactions.length },
    { id: 'owned', name: '★ 보유', icon: '', cnt: ownedCnt, isOwnedPill: true },
    ...armyDefs
  ];

  const fBar = document.getElementById('guide-filter-bar');
  if (fBar) {
    fBar.innerHTML = filterCats.map(c =>
      `<button type="button" class="army-pill ${c.isOwnedPill ? 'owned-pill ' : ''}${!q && curFilter === c.id ? 'active' : ''}" onclick="if(guideSearchQuery)clearGuideSearch();setGuideFilter('${c.id}')">${c.name}<span class="army-cnt mono">${c.cnt}</span></button>`
    ).join('');
  }

  const rawList = q
    ? playableFactions.filter(f => matchesFactionSearch(f, q))
    : (curFilter === 'owned'
      ? playableFactions.filter(f => isOwnedFaction(f.id))
      : (curFilter === 'all' ? playableFactions : playableFactions.filter(f => f.army === curFilter)));
  const list = (!q && curFilter === 'owned') ? rawList : sortFactionsOwnedFirst(rawList);

  const root = document.getElementById('guide-list');
  if (!root) return;
  if (q && list.length === 0) {
    root.innerHTML = `
      <div class="card text-center space-y-2" style="padding:20px 14px;border-style:dashed;">
        <div style="font-weight:800;font-size:13px;color:var(--muted);">'${esc(q)}' 검색 결과가 없습니다</div>
        <div><button type="button" class="btn btn-xs btn-ghost-cyan" onclick="clearGuideSearch()">검색어 초기화</button></div>
      </div>`;
    return;
  }
  if (!q && curFilter === 'owned' && list.length === 0) {
    root.innerHTML = `
      <div class="card text-center space-y-2" style="padding:20px 14px;border-style:dashed;">
        <div style="font-weight:800;font-size:13px;color:#fcd34d;">아직 보유 표시(★)한 킬팀이 없습니다</div>
        <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">각 팩션 카드 우측의 <b>☆ 버튼</b>을 누르면 내가 소장한 킬팀으로 북마크되며, 전체 목록에서도 항상 맨 위에 먼저 표시됩니다.</div>
        <div><button type="button" class="btn btn-xs btn-ghost-orange" onclick="setGuideFilter('all')">전체 팩션 보기</button></div>
      </div>`;
    return;
  }

  root.innerHTML = list.map(f => {
    const owned = isOwnedFaction(f.id);
    const fImg = portraitCache[`faction__${f.id}`];
    const iconHtml = fImg
      ? `<img class="faction-portrait-img" src="${fImg}" alt="${esc(f.name)}">`
      : getFactionIconHtml(f.id, false);

    return `
      <div role="button" tabindex="0" class="guide-card ${owned ? 'is-owned' : ''} w-full text-left" style="border-left:3px solid ${f.color};padding:12px 14px;cursor:pointer;flex-direction:row;align-items:center;justify-content:space-between;gap:10px;" onclick="openFactionGuideModal('${f.id}', event, 'operatives')">
        <div class="flex items-center gap-3 flex-1" style="min-width:0;">
          <div class="shrink-0">${iconHtml}</div>
          <div class="flex items-center gap-2 flex-1" style="min-width:0;">
            <div style="font-weight:900;font-size:15.5px;color:#fff;" class="truncate">${esc(f.name)}</div>
            ${owned ? '<span class="badge badge-orange shrink-0">★ 보유</span>' : ''}
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          ${renderOwnedStarBtnHtml(f.id)}
          <span class="mono shrink-0" style="font-size:14px;font-weight:900;color:var(--cyan);">→</span>
        </div>
      </div>`;
  }).join('');
}

let factionGuideCtx = { fid: null, tab: 'overview' };

function formatGuideEquipScope(eq) {
  if (!eq) return '상시';
  if (eq.usageScope === 'passive' || !eq.max) return '상시 효과';
  if (eq.usageScope === 'per_tp') return `전환점당 ${eq.max}회`;
  if (eq.usageScope === 'per_battle') return `전투당 ${eq.max}회`;
  if (eq.usageScope === 'per_op') return `요원당 ${eq.max}회`;
  return `최대 ${eq.max}회`;
}

function buildFactionPloysGuideHtml(fid) {
  const fp = (typeof FACTION_PLOYS !== 'undefined' && FACTION_PLOYS[fid]) || null;
  if (!fp) {
    return `<div class="rule-alert" style="font-size:11.5px;color:var(--muted);">이 팩션(NPO/자유 편성)에는 전용 전략·총력전 플로이가 등록되어 있지 않습니다.</div>`;
  }
  const strat = Array.isArray(fp.strategy) ? fp.strategy : [];
  const ff = Array.isArray(fp.firefight) ? fp.firefight : [];
  const renderCard = (p, isFirefight) => `
    <div class="card space-y-1" style="padding:10px;border-color:${isFirefight ? 'rgba(245,158,11,0.45)' : 'rgba(6,182,212,0.42)'};">
      <div class="flex items-center justify-between gap-2">
        <div style="min-width:0;">
          <span style="font-weight:900;font-size:13px;color:#fff;">${esc(p.name)}</span>
          ${p.eng ? `<span class="mono" style="font-size:10px;color:var(--dim);margin-left:5px;">${esc(p.eng)}</span>` : ''}
        </div>
        <span class="badge ${isFirefight ? 'badge-orange' : 'badge-cyan'} mono shrink-0">${p.cp != null ? p.cp : 1} CP</span>
      </div>
      ${p.timing ? `<div style="font-size:10.5px;color:#fde68a;font-weight:700;">타이밍: ${esc(p.timing)}</div>` : ''}
      <div style="font-size:11.5px;color:#cbd5e1;line-height:1.45;">${esc(p.desc || '')}</div>
    </div>`;

  return `
    <div class="space-y-3">
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <span class="mono" style="font-size:11px;font-weight:900;color:var(--cyan);">전략 플로이 (Strategy Ploys · ${strat.length})</span>
        </div>
        ${strat.length ? `<div class="guide-detail-grid">${strat.map(p => renderCard(p, false)).join('')}</div>` : '<div style="font-size:11px;color:var(--dim);">등록된 전략 플로이 없음</div>'}
      </div>
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <span class="mono" style="font-size:11px;font-weight:900;color:var(--orange);">총력전 플로이 (Firefight Ploys · ${ff.length})</span>
        </div>
        ${ff.length ? `<div class="guide-detail-grid">${ff.map(p => renderCard(p, true)).join('')}</div>` : '<div style="font-size:11px;color:var(--dim);">등록된 총력전 플로이 없음</div>'}
      </div>
    </div>`;
}

function buildFactionEquipGuideHtml(fid) {
  const fp = (typeof FACTION_PLOYS !== 'undefined' && FACTION_PLOYS[fid]) || null;
  const eqs = (fp && Array.isArray(fp.equipment)) ? fp.equipment : [];
  if (!eqs.length) {
    return `<div class="rule-alert" style="font-size:11.5px;color:var(--muted);">이 팩션에는 전용 장비가 등록되어 있지 않습니다.</div>`;
  }
  return `
    <div class="space-y-2">
      <div class="mono" style="font-size:11px;font-weight:900;color:var(--emerald);">팩션 전용 장비 (Faction Equipment · ${eqs.length}종)</div>
      <div class="guide-detail-grid">
      ${eqs.map(eq => `
        <div class="card space-y-1" style="padding:10px;border-color:rgba(16,185,129,0.42);">
          <div class="flex items-center justify-between gap-2">
            <div style="min-width:0;">
              <span style="font-weight:900;font-size:13px;color:#fff;">${esc(eq.name)}</span>
              ${eq.eng ? `<span class="mono" style="font-size:10px;color:var(--dim);margin-left:5px;">${esc(eq.eng)}</span>` : ''}
            </div>
            <span class="badge badge-emerald mono shrink-0">${esc(formatGuideEquipScope(eq))}</span>
          </div>
          <div style="font-size:11.5px;color:#cbd5e1;line-height:1.45;">${esc(eq.desc || '')}</div>
        </div>
      `).join('')}
      </div>
    </div>`;
}

function buildFactionOperativesGuideHtml(f) {
  const allOps = [
    ...(f.leaders || []).map(tpl => ({ tpl, isLeader: true })),
    ...(f.pool || []).map(tpl => ({ tpl, isLeader: false }))
  ];
  return `
    <div class="space-y-2">
      <div class="rule-alert-cyan" style="font-size:11px;line-height:1.45;"><b>요원을 터치</b>하면 팀 내 역할, 실전 운용 팁, <b>특성·고유 기능</b>, 상세 무장을 확인할 수 있습니다.
      </div>
      <div class="guide-detail-grid">
      ${allOps.map(({ tpl, isLeader }) => {
        const og = typeof getOperativeRoleGuide === 'function' ? getOperativeRoleGuide(tpl) : { roleLabel: tpl.role, summary: '' };
        const pKey = resolveTemplatePortraitKey(tpl);
        const tags = (tpl.triggers && Array.isArray(tpl.triggers.tags)) ? tpl.triggers.tags : [];
        return `
          <button type="button" class="card w-full text-left" style="padding:10px;cursor:pointer;display:block;border-color:${isLeader ? 'rgba(245,158,11,0.5)' : 'var(--border)'};" onclick="openOperativeGuideDetailModal('${f.id}','${tpl.key}',event)">
            <div class="flex items-center gap-2">
              ${pKey ? `<img class="op-portrait" src="${portraitCache[pKey]}" alt="${esc(tpl.name)}" style="width:42px;height:42px;">` : ''}
              <div class="flex-1" style="min-width:0;">
                <div class="flex items-center justify-between gap-1">
                  <div class="flex items-center gap-1" style="flex-wrap:wrap;min-width:0;">
                    <span style="font-weight:900;font-size:13px;color:#fff;">${esc(tpl.name)}</span>
                    <span class="badge ${isLeader ? 'badge-orange' : 'badge-cyan'}">${esc(isLeader ? '리더' : tpl.role)}</span>
                  </div>
                  <span class="mono shrink-0" style="font-size:10px;color:var(--cyan);font-weight:800;">상세 →</span>
                </div>
                <div class="flex items-center gap-1 mono mt-1" style="flex-wrap:wrap;font-size:10px;">
                  <span class="badge">W ${tpl.w}</span>
                  <span class="badge badge-cyan">APL ${tpl.apl}</span>
                  <span class="badge">SV ${tpl.sv}</span>
                  <span class="badge">M ${esc(tpl.m || '6"')}</span>
                </div>
                ${tags.length ? `<div class="flex gap-1 mt-1" style="flex-wrap:wrap;">${tags.slice(0, 4).map(t => `<span class="badge" style="font-size:9.5px;background:rgba(6,182,212,0.12);border-color:rgba(6,182,212,0.35);color:#a5f3fc;">${esc(t)}</span>`).join('')}</div>` : ''}
                <div style="font-size:11px;color:#cbd5e1;margin-top:5px;line-height:1.35;">${esc(og.summary)}</div>
              </div>
            </div>
          </button>`;
      }).join('')}
      </div>
    </div>`;
}

function setFactionGuideTab(tab) {
  if (!factionGuideCtx.fid) return;
  factionGuideCtx.tab = tab || 'operatives';
  renderFactionGuideModal();
}

function openFactionGuideModal(fid, ev, initTab = 'operatives') {
  if (ev) ev.stopPropagation();
  const f = FACTIONS[fid];
  if (!f) return;
  factionGuideCtx = { fid, tab: initTab || 'operatives' };
  renderFactionGuideModal();
  document.getElementById('modal-faction-guide').classList.remove('hidden');
}

function renderFactionGuideModal() {
  const f = FACTIONS[factionGuideCtx.fid];
  if (!f) return;
  const g = (typeof FACTION_GUIDES !== 'undefined' && FACTION_GUIDES[f.id]) || null;
  const tags = (g && g.tags) ? g.tags : [f.tag];
  const fp = (typeof FACTION_PLOYS !== 'undefined' && FACTION_PLOYS[f.id]) || null;
  const tab = factionGuideCtx.tab || 'operatives';
  const opCount = (f.leaders ? f.leaders.length : 0) + (f.pool ? f.pool.length : 0);

  document.getElementById('fg-icon').innerHTML = getFactionIconHtml(f.id, false);
  document.getElementById('fg-sub').textContent = `${f.eng} // ${f.tag}`;
  document.getElementById('fg-title').textContent = f.name;

  const tabsHtml = `
    <div style="display:grid;grid-template-columns:repeat(${fp ? 4 : 2},1fr);gap:4px;background:var(--deep);padding:4px;border-radius:10px;border:1px solid var(--border);">
      <button type="button" class="btn btn-xs ${tab==='operatives'?'btn-cyan':''}" style="min-height:30px;padding:4px 4px;font-size:11px;" onclick="setFactionGuideTab('operatives')">요원(${opCount})</button>
      ${fp ? `<button type="button" class="btn btn-xs ${tab==='ploys'?'btn-orange':''}" style="min-height:30px;padding:4px 4px;font-size:11px;" onclick="setFactionGuideTab('ploys')">플로이</button>` : ''}
      ${fp ? `<button type="button" class="btn btn-xs ${tab==='equipment'?'btn-emerald':''}" style="min-height:30px;padding:4px 4px;font-size:11px;" onclick="setFactionGuideTab('equipment')">전용장비</button>` : ''}
      <button type="button" class="btn btn-xs ${tab==='overview'?'btn-orange':''}" style="min-height:30px;padding:4px 4px;font-size:11px;" onclick="setFactionGuideTab('overview')">개요</button>
    </div>`;

  let contentHtml = '';
  if (tab === 'operatives') {
    contentHtml = buildFactionOperativesGuideHtml(f);
  } else if (tab === 'ploys') {
    contentHtml = buildFactionPloysGuideHtml(f.id);
  } else if (tab === 'equipment') {
    contentHtml = buildFactionEquipGuideHtml(f.id);
  } else {
    contentHtml = `
      ${renderFactionGuideTagsHtml(tags)}
      ${f.ruleSummary ? `<div class="rule-alert-cyan" style="font-size:11.5px;line-height:1.45;"><b>팩션 핵심 규칙:</b> ${esc(f.ruleSummary)}${f.ruleText ? `<div style="margin-top:3px;color:var(--muted);font-size:11px;">편성: ${esc(f.ruleText)}</div>` : ''}</div>` : ''}
      ${(() => {
        const fToks = (typeof FACTION_TOKEN_GUIDES !== 'undefined' && FACTION_TOKEN_GUIDES[f.id]) || [];
        if (!fToks.length) return '';
        return `
          <div class="guide-sec">
            <div class="guide-sec-label" style="color:#fde68a;">공식 팩션 토큰 시각 가이드</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
              ${fToks.map(tk => `
                <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(15,23,42,0.85);border:1px solid var(--border);border-radius:8px;padding:4px 8px;">
                  ${ktFactionTokenSvg(tk.key, 20)}
                  <div>
                    <div style="font-size:11px;font-weight:800;color:#fff;line-height:1.2;">${esc(tk.name)}</div>
                    <div style="font-size:9.5px;color:var(--muted);line-height:1.2;">${esc(tk.desc)}</div>
                  </div>
                </div>`).join('')}
            </div>
          </div>`;
      })()}
      ${g ? `
        <div class="guide-sec">
          <div class="guide-sec-label" style="color:var(--orange);">한 줄 컨셉 &amp; 분위기</div>
          <div>${esc(g.concept)}</div>
        </div>
        <div class="guide-sec">
          <div class="guide-sec-label" style="color:var(--cyan);">핵심 전술 &amp; 실전 운영법</div>
          <div>${esc(g.tactics)}</div>
        </div>
        ${(g.strengths || g.caution) ? `
          <div class="guide-sec space-y-2" style="border-color:rgba(16,185,129,0.35);">
            ${g.strengths ? `
              <div>
                <div class="guide-sec-label" style="color:#6ee7b7;">강점이 빛나는 상황</div>
                <div>${esc(g.strengths)}</div>
              </div>` : ''}
            ${g.caution ? `
              <div style="${g.strengths ? 'border-top:1px solid rgba(255,255,255,0.08);padding-top:6px;' : ''}">
                <div class="guide-sec-label" style="color:#fca5a5;">운영 시 주의점</div>
                <div>${esc(g.caution)}</div>
              </div>` : ''}
          </div>
        ` : ''}
        <div class="guide-sec">
          <div class="guide-sec-label" style="color:var(--emerald);">이런 분께 추천</div>
          <div>${esc(g.recommend)}</div>
        </div>
      ` : `<div class="guide-sec">${esc(f.ruleSummary)}</div>`}
    `;
  }

  document.getElementById('fg-body').innerHTML = `${tabsHtml}${contentHtml}`;
  document.getElementById('fg-foot').innerHTML = `
    <button class="btn btn-sm w-full" onclick="closeFactionGuideModal()">닫기</button>`;
}

function closeFactionGuideModal() {
  document.getElementById('modal-faction-guide').classList.add('hidden');
}

function getOperativeSpecificCombatAbilities(fid, tpl) {
  if (typeof FACTION_COMBAT_ABILITIES === 'undefined' || !Array.isArray(FACTION_COMBAT_ABILITIES) || !tpl) return [];
  const opName = String(tpl.name || '');
  const tokens = opName
    .replace(/\([^)]*\)/g, ' ')
    .split(/[\s\-·/]+/)
    .map(s => s.trim())
    .filter(s => s.length >= 2 && !['베테랑', '거너', '트루퍼', '워리어', '스페이스', '마린', '플레이그', '카스킨', '인시디언트'].includes(s));

  return FACTION_COMBAT_ABILITIES.filter(ab => {
    if (!ab || ab.factionId !== fid) return false;
    const mSrc = String(ab.match || '');
    const mNameChecks = [];
    const re = /\.name\.includes\(['"]([^'"]+)['"]\)/g;
    let m;
    while ((m = re.exec(mSrc)) !== null) mNameChecks.push(m[1]);
    if (mNameChecks.length > 0) {
      return mNameChecks.some(k => opName.includes(k));
    }
    const hay = `${ab.name || ''} ${ab.restriction || ''}`;
    return tokens.some(tok => hay.includes(tok));
  });
}

function openOperativeGuideDetailModal(fid, tplKey, ev) {
  if (ev) ev.stopPropagation();
  const f = FACTIONS[fid];
  if (!f) return;
  const tpl = (f.leaders || []).find(l => l.key === tplKey) || (f.pool || []).find(p => p.key === tplKey);
  if (!tpl) return;

  const isLeader = (f.leaders || []).some(l => l.key === tplKey);
  const og = typeof getOperativeRoleGuide === 'function' ? getOperativeRoleGuide(tpl) : { roleLabel: tpl.role, summary: '', tips: '' };
  const pKey = resolveTemplatePortraitKey(tpl);
  const tr = tpl.triggers || {};
  const tags = Array.isArray(tr.tags) ? tr.tags : [];

  // 자동 패시브 기능 요약 수집
  const passiveFeatures = [];
  if (tr.fnp > 0) passiveFeatures.push({ title: `고통 무시 (${tr.fnp}+)`, desc: `피해를 입을 때 주사위를 굴려 ${tr.fnp}+가 나오면 해당 피해를 무시합니다.` });
  if (tr.dr > 0) passiveFeatures.push({ title: `피해 경감 (-${tr.dr})`, desc: `공격으로 받는 피해량을 ${tr.dr}만큼 경감합니다(조건 및 최소 피해 규칙 적용).` });
  if (tr.ignoreInj) passiveFeatures.push({ title: '부상 무시', desc: '체력이 절반 미만으로 떨어져도 이동력 감소·명중 악화 등 부상 페널티를 받지 않습니다.' });
  if (tr.isMedic) passiveFeatures.push({ title: '의무병 (치명상 방어)', desc: '전환점당 1회, 인근 아군이 무력화될 피해를 입을 때 체력 1로 살려내고 치료를 지원합니다.' });
  if (tr.deathCheck) passiveFeatures.push({ title: '무력화 시 특수 판정', desc: '무력화될 때 최후의 반격 또는 특수 효과 발동 여부를 판정합니다.' });
  if (tr.customAlert) passiveFeatures.push({ title: '고유 전술 기능', desc: tr.customAlert + (tr.customCond ? ` (발동 조건: ${tr.customCond})` : '') });
  if (tpl.gravis) passiveFeatures.push({ title: '그라비스 중장갑 (팀당 최대 1명)', desc: '높은 내구력을 지닌 중장갑 보병으로, 팀 편성 시 그라비스 모델은 최대 1명까지만 선택 가능합니다.' });

  const opAbilities = getOperativeSpecificCombatAbilities(f.id, tpl);

  document.getElementById('og-icon').innerHTML = pKey
    ? `<img class="op-portrait" src="${portraitCache[pKey]}" alt="${esc(tpl.name)}" style="width:40px;height:40px;">`
    : getFactionIconHtml(f.id, false);
  document.getElementById('og-sub').textContent = `${f.name} // ${isLeader ? '리더' : tpl.role}`;
  document.getElementById('og-title').textContent = tpl.name;

  const renderWeaponRow = (w) => {
    if (!w) return '';
    const profs = Array.isArray(w.profiles) && w.profiles.length
      ? w.profiles
      : [{ name: w.name, atk: w.atk, hit: w.hit, dmg: w.dmg, wr: w.wr || '-' }];
    return profs.map(p => `
      <div class="card" style="padding:8px 10px;background:var(--deep);">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:800;font-size:12px;color:#fff;display:inline-flex;align-items:center;gap:5px;"><span class="badge ${w.type === 'ranged' ? 'badge-cyan' : 'badge-orange'}" style="font-size:9px;padding:1px 5px;">${w.type === 'ranged' ? '사격' : '근접'}</span><span>${esc(p.name || w.name)}</span></span>
          <span class="mono shrink-0" style="font-size:11px;color:${w.type === 'ranged' ? 'var(--cyan)' : 'var(--orange)'};font-weight:900;">A${esc(String(p.atk ?? '-'))} · ${esc(String(p.hit ?? '-'))} · ${esc(String(p.dmg ?? '-'))}</span>
        </div>
        ${renderWeaponRuleChipsHtml(p.wr)}
      </div>`).join('');
  };

  const fixedWeaponsHtml = (tpl.fixedWeapons || []).length
    ? `<div class="space-y-1"><div class="mono" style="font-size:10px;color:var(--muted);font-weight:800;">기본 무장</div>${tpl.fixedWeapons.map(renderWeaponRow).join('')}</div>`
    : '';

  const slotsHtml = (tpl.slots || []).length
    ? tpl.slots.map(s => `
        <div class="space-y-1">
          <div class="mono" style="font-size:10px;color:var(--orange);font-weight:800;">선택 무장 (${esc(s.label)})</div>
          ${(s.options || []).map(opt => `
            <div style="border-left:2px solid rgba(245,158,11,0.45);padding-left:8px;" class="space-y-1">
              <div style="font-size:11px;font-weight:800;color:#fde68a;">• ${esc(opt.label)}</div>
              ${(opt.weapons || []).map(renderWeaponRow).join('')}
            </div>
          `).join('')}
        </div>
      `).join('')
    : '';

  const traitCardsHtml = tags.map(t => {
    const info = lookupRuleInfo('trait', t);
    return `
      <div class="card" style="padding:8px 10px;background:var(--deep);border-color:rgba(6,182,212,0.38);cursor:pointer;" onclick="openRulePopup('trait','${jsStr(t)}',event)">
        <div class="flex items-center justify-between gap-2">
          <span style="font-weight:900;font-size:12px;color:#67e8f9;">✦ ${esc(t)}</span>
          <span class="mono" style="font-size:9.5px;color:var(--dim);">팝업 ?</span>
        </div>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:3px;line-height:1.45;">${esc(info.desc)}</div>
      </div>`;
  }).join('');

  const passiveCardsHtml = passiveFeatures.map(pf => `
    <div class="card" style="padding:8px 10px;background:rgba(245,158,11,0.08);border-color:rgba(245,158,11,0.42);">
      <div style="font-weight:900;font-size:12px;color:#fde68a;">${esc(pf.title)}</div>
      <div style="font-size:11.5px;color:#e2e8f0;margin-top:3px;line-height:1.45;">${esc(pf.desc)}</div>
    </div>`).join('');

  const abilityCardsHtml = opAbilities.map(ab => `
    <div class="card" style="padding:8px 10px;background:rgba(16,185,129,0.08);border-color:rgba(16,185,129,0.42);">
      <div style="font-weight:900;font-size:12px;color:#6ee7b7;">${esc(ab.name)}</div>
      ${ab.restriction ? `<div style="font-size:10px;color:#fde68a;margin-top:2px;">조건: ${esc(ab.restriction)}</div>` : ''}
      <div style="font-size:11.5px;color:#e2e8f0;margin-top:3px;line-height:1.45;">${esc(ab.effect)}</div>
    </div>`).join('');

  const hasAnyFeature = tags.length > 0 || passiveFeatures.length > 0 || opAbilities.length > 0;

  document.getElementById('og-body').innerHTML = `
    <div class="flex items-center gap-1 mono" style="flex-wrap:wrap;">
      <span class="badge ${isLeader ? 'badge-orange' : 'badge-cyan'}">${esc(og.roleLabel)}</span>
      <span class="badge">W ${tpl.w}</span>
      <span class="badge badge-cyan">APL ${tpl.apl}</span>
      <span class="badge">SV ${tpl.sv}</span>
      <span class="badge">M ${esc(tpl.m || '6"')}</span>
    </div>

    <div class="guide-sec">
      <div class="guide-sec-label" style="color:var(--cyan);">팀 내 역할</div>
      <div style="font-size:12.5px;line-height:1.5;color:#f1f5f9;">${esc(og.summary)}</div>
    </div>

    <div class="guide-sec">
      <div class="guide-sec-label" style="color:var(--emerald);">실전 운용 팁</div>
      <div style="font-size:12px;line-height:1.55;color:#e2e8f0;">${esc(og.tips)}</div>
    </div>

    ${hasAnyFeature ? `
      <div class="space-y-2">
        <div class="mono" style="font-size:10.5px;color:var(--orange);font-weight:900;">보유 특성 &amp; 고유 기능</div>
        ${passiveCardsHtml}
        ${traitCardsHtml}
        ${abilityCardsHtml}
      </div>
    ` : ''}

    <div class="space-y-2">
      <div class="mono" style="font-size:10.5px;color:#fff;font-weight:900;">무장 프로필</div>
      ${fixedWeaponsHtml}
      ${slotsHtml}
    </div>
  `;

  document.getElementById('modal-op-guide').classList.remove('hidden');
}

function closeOperativeGuideDetailModal() {
  document.getElementById('modal-op-guide').classList.add('hidden');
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

function skipEnemyAndStartTracker() {
  state.matchFlow = '';
  state.activeTeam = 'my';
  saveState();
  goToView('tracker');
  toast('상대 팀 생략 · 내 킬팀 운드표로 바로 시작합니다!');
}

function renderFactions() {
  const bMy = document.getElementById('f-target-my');
  const bEn = document.getElementById('f-target-enemy');
  bMy.className = 'seg-btn' + (state.pickerTarget === 'my' ? ' active-cyan' : '');
  bEn.className = 'seg-btn' + (state.pickerTarget === 'enemy' ? ' active-orange' : '');

  const subEl = document.getElementById('f-step-sub');
  const titleEl = document.getElementById('f-step-title');
  const flowBanner = document.getElementById('f-flow-banner');
  const isNewMatch = state.matchFlow === 'new_match';
  if (subEl && titleEl) {
    if (isNewMatch && state.pickerTarget === 'my') {
      subEl.textContent = '1/2단계 // 내 킬팀';
      titleEl.textContent = '나의 킬팀 선택';
    } else if (isNewMatch && state.pickerTarget === 'enemy') {
      subEl.textContent = '2/2단계 // 상대 킬팀';
      titleEl.textContent = '상대 킬팀 선택';
    } else if (state.matchFlow === 'devlan') {
      subEl.textContent = '테러 온 데블란 // 내 킬팀';
      titleEl.textContent = '데블란 투입 킬팀 선택';
    } else {
      subEl.textContent = '1단계 // 킬팀 선택';
      titleEl.textContent = state.pickerTarget === 'my' ? '내 킬팀 선택' : '상대 킬팀 선택';
    }
  }
  if (flowBanner) {
    if (isNewMatch && state.pickerTarget === 'my') {
      flowBanner.className = 'step-flow-banner';
      flowBanner.innerHTML = `
        <span>1/2단계: 나의 킬팀을 확정하면 자동으로 <b>상대 킬팀 선택</b>으로 이어집니다.</span>`;
    } else if (isNewMatch && state.pickerTarget === 'enemy') {
      flowBanner.className = 'step-flow-banner';
      flowBanner.innerHTML = `
        <span>내 팀(${esc(state.teams.my.label)}) 확정! 이제 상대 킬팀을 고르세요.</span>
        <button type="button" class="btn btn-xs btn-emerald shrink-0" onclick="skipEnemyAndStartTracker()">상대 생략하고 바로 시작 →</button>`;
    } else {
      flowBanner.className = 'hidden';
      flowBanner.innerHTML = '';
    }
  }

  const pBtn = document.getElementById('btn-f-portraits');
  if (pBtn) {
    const pCnt = Object.keys(portraitCache).filter(k => k !== 'banner__hero').length;
    pBtn.textContent = pCnt > 0 ? `사진 (${pCnt})` : '사진';
    pBtn.className = 'btn btn-xs ' + (pCnt > 0 ? 'btn-ghost-cyan' : '');
  }

  const allFactions = Object.values(FACTIONS);
  const ownedCnt = getOwnedFactionIds().length;
  let curArmy = state.armyFilter || 'all';
  const activeArmies = (typeof ARMY_CATEGORIES !== 'undefined' ? ARMY_CATEGORIES : [])
    .filter(cat => cat.id !== 'all' && allFactions.some(f => f.army === cat.id));
  if (curArmy !== 'all' && curArmy !== 'owned' && !activeArmies.some(cat => cat.id === curArmy)) {
    curArmy = 'all';
    state.armyFilter = 'all';
  }
  const filterPills = [
    { id: 'all', name: '전체', cnt: allFactions.length },
    { id: 'owned', name: '★ 보유', cnt: ownedCnt, isOwnedPill: true },
    ...activeArmies.map(cat => ({ id: cat.id, name: cat.name, cnt: allFactions.filter(f => f.army === cat.id).length }))
  ];
  const q = factionSearchQuery.trim();
  const fInp = document.getElementById('faction-search-input');
  if (fInp && fInp.value !== factionSearchQuery) fInp.value = factionSearchQuery;
  const fClr = document.getElementById('faction-search-clear');
  if (fClr) fClr.classList.toggle('hidden', !q);

  const filterBar = document.getElementById('army-filter-bar');
  if (filterBar) {
    filterBar.innerHTML = filterPills.map(cat =>
      `<button type="button" class="army-pill ${cat.isOwnedPill ? 'owned-pill ' : ''}${!q && curArmy === cat.id ? 'active' : ''}" onclick="if(factionSearchQuery)clearFactionSearch();setArmyFilter('${cat.id}')">${cat.name}<span class="army-cnt mono">${cat.cnt}</span></button>`
    ).join('');
  }

  const myLen = state.teams.my.operatives.length;
  const enLen = state.teams.enemy.operatives.length;
  const resBtn = document.getElementById('btn-resume-game');
  if (myLen > 0 || enLen > 0) {
    resBtn.classList.remove('hidden');
    document.getElementById('resume-desc').textContent =
      `TP ${state.tp} · ${state.teams.my.label}(${myLen}) vs ${state.teams.enemy.label}(${enLen})`;
  } else {
    resBtn.classList.add('hidden');
  }

  const rawFiltered = q
    ? allFactions.filter(f => matchesFactionSearch(f, q))
    : (curArmy === 'owned'
      ? allFactions.filter(f => isOwnedFaction(f.id))
      : (curArmy === 'all' ? allFactions : allFactions.filter(f => f.army === curArmy)));
  const filtered = (!q && curArmy === 'owned') ? rawFiltered : sortFactionsOwnedFirst(rawFiltered);
  const list = document.getElementById('faction-list');
  const cards = filtered.map(f => {
    const owned = isOwnedFaction(f.id);
    const presetSaved = hasSavedFactionPreset(f.id);
    const fImg = portraitCache[`faction__${f.id}`];
    const iconHtml = fImg
      ? `<img class="faction-portrait-img" src="${fImg}" alt="${esc(f.name)}">`
      : getFactionIconHtml(f.id, false);
    const g = (typeof FACTION_GUIDES !== 'undefined' && FACTION_GUIDES[f.id]) || null;
    const tagsHtml = (g && g.tags) ? renderFactionGuideTagsHtml(g.tags, 'mt-2') : '';
    return `
    <div class="faction-card ${owned ? 'is-owned' : ''}" style="cursor:pointer;" onclick="openRosterPicker('${f.id}')">
      <div class="faction-stripe" style="background:${f.color};"></div>
      <div class="faction-body">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-1" style="min-width:0;">
            ${iconHtml}
            <div class="flex-1" style="min-width:0;">
              <div class="flex items-center gap-2" style="flex-wrap:wrap;">
                <span style="font-weight:900;font-size:15px;">${f.name}</span>
                <span class="badge">${f.tag}</span>
                ${owned ? '<span class="badge badge-orange">★ 보유</span>' : ''}
                ${presetSaved ? '<span class="badge badge-emerald">조립 저장됨</span>' : ''}
              </div>
              <div class="mono" style="font-size:10px;color:var(--dim);margin-top:2px;">${f.eng}</div>
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${renderOwnedStarBtnHtml(f.id)}
            <button type="button" class="btn btn-xs btn-ghost-cyan" style="min-height:30px;" onclick="openFactionGuideModal('${f.id}',event)">소개</button>
            <span style="color:var(--muted);font-weight:800;padding-left:2px;">→</span>
          </div>
        </div>
        ${tagsHtml}
        <div style="font-size:11px;color:#cbd5e1;margin-top:7px;">${f.ruleSummary}</div>
        <div style="font-size:10px;color:var(--orange);margin-top:4px;font-weight:700;">${f.ruleText}</div>
      </div>
    </div>`;
  }).join('');

  const curCatObj = (typeof ARMY_CATEGORIES !== 'undefined') ? ARMY_CATEGORIES.find(c => c.id === curArmy) : null;
  const emptyArmyCard = filtered.length === 0 ? (q ? `
    <div class="card text-center space-y-2" style="padding:20px 14px;border-style:dashed;">
      <div style="font-weight:800;font-size:13px;color:var(--muted);">'${esc(q)}' 검색 결과가 없습니다</div>
      <div><button type="button" class="btn btn-xs btn-ghost-cyan" onclick="clearFactionSearch()">검색어 초기화</button></div>
    </div>` : (curArmy === 'owned' ? `
    <div class="card text-center space-y-2" style="padding:20px 14px;border-style:dashed;">
      <div style="font-weight:800;font-size:13px;color:#fcd34d;">아직 보유 표시(★)한 킬팀이 없습니다</div>
      <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">각 팩션 카드 우측의 <b>☆ 버튼</b>을 눌러 소장 중인 킬팀을 북마크해 두면, 전체 목록 맨 위에 고정되고 이 탭에서 한 번에 모아 볼 수 있습니다.</div>
      <div><button type="button" class="btn btn-xs btn-ghost-orange" onclick="setArmyFilter('all')">전체 킬팀 보기</button></div>
    </div>` : `
    <div class="card text-center" style="padding:20px 14px;border-style:dashed;">
      <div style="font-weight:800;font-size:13px;color:var(--muted);">${curCatObj ? `${curCatObj.name}` : '해당 진영'} 킬팀이 아직 등록되지 않았습니다</div>
      <div style="font-size:11px;color:var(--dim);margin-top:4px;">추후 팩션 추가 시 이 카테고리에 자동 표시되며, 아래 [자유 편성]으로도 바로 만들 수 있습니다.</div>
    </div>`)) : '';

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
  state.teams[k] = { factionId:'custom', label:name, cp:3, vp:0, startingCount:0, scores: defaultTeamScores(), equip: defaultTeamEquip(), ruleOption:'', tpUses:{}, prescience:0, operatives:[] };
  if (k === 'enemy') state.npoMode = false;
  state.activeTeam = k;
  saveState();
  closeCustomTeamModal();
  if (state.matchFlow === 'new_match' && k === 'my') {
    state.pickerTarget = 'enemy';
    saveState();
    goToView('factions');
    toast(`'${name}' 확정! 이제 상대 킬팀을 선택하세요.`);
  } else {
    state.matchFlow = '';
    saveState();
    goToView('tracker');
    toast(`'${name}' 자유 편성 완료`);
  }
}

// ============================================================================

// 6. 2단계: 로스터 픽창
// ============================================================================
function goBackFromRoster() {
  if (state.matchFlow === 'guide_preview') {
    state.matchFlow = '';
    goToView('guide');
  } else {
    goToView('factions');
  }
}

function toggleRosterBriefing() {
  rosterBriefingOpen = !rosterBriefingOpen;
  renderRoster();
}
function setRosterBriefingTab(tab) {
  rosterBriefingTab = tab || 'overview';
  rosterBriefingOpen = true;
  renderRoster();
}

function openRosterPicker(fid) {
  const f = FACTIONS[fid];
  if (!f) return;
  rosterBriefingOpen = (state.matchFlow === 'guide_preview');
  rosterBriefingTab = 'overview';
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
  activeRosterPresetIdx = -1;
  const pEntry = getFactionPresetEntry(fid);
  const defSlot = pEntry.slots[pEntry.defaultSlot];
  if (defSlot && applyPresetSlotToDraft(fid, defSlot)) {
    activeRosterPresetIdx = pEntry.defaultSlot;
    toast(`★ 내 조립 프리셋 [${defSlot.label}] 자동 세팅됨!`);
  }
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
      if (hasGravis) { toast('그라비스 모델은 팀에 최대 1명만 편성할 수 있습니다.'); return; }
    }
    if (tpl && tpl.specLimit) {
      const specCnt = f.pool.filter(p => p.specLimit && draft.counts[p.key] > 0).length;
      if (specCnt >= 4) { toast('거너 및 샤프슈터는 합계 최대 4명까지 선택 가능합니다.'); return; }
    }
    if (f.id === 'death_korps' && key !== 'dk_trooper') {
      const nonTrooperCnt = (draft.leaderKey ? 1 : 0) + f.pool.filter(p => p.key !== 'dk_trooper' && draft.counts[p.key] > 0).length;
      if (nonTrooperCnt >= 10) {
        toast('공식 규칙: 데스 코어 10명 초과 인원(11~14명)은 일반 트루퍼만 추가 편성할 수 있습니다.');
        return;
      }
    }
    if (typeof checkExtraFactionRosterLimit === 'function') {
      const errMsg = checkExtraFactionRosterLimit(f, tpl, key, draft, true);
      if (errMsg) { toast(errMsg); return; }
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
    toast(`${tpl.name}은(는) 최대 ${tpl.maxCount}명까지 선택 가능합니다.`);
    return;
  }
  if (delta > 0 && typeof checkExtraFactionRosterLimit === 'function') {
    const errMsg = checkExtraFactionRosterLimit(f, tpl, key, draft, true);
    if (errMsg) { toast(errMsg); return; }
  }
  draft.counts[key] = Math.max(0, (draft.counts[key] || 0) + delta);
  renderRoster();
}
function applyRecommended() {
  const f = FACTIONS[draft.factionId];
  activeRosterPresetIdx = -1;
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
  activeRosterPresetIdx = -1;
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

  const presetEl = document.getElementById('r-preset-bar');
  if (presetEl) presetEl.innerHTML = buildRosterPresetBarHtml(f);

  const briefEl = document.getElementById('r-guide-briefing');
  if (briefEl) {
    const g = (typeof FACTION_GUIDES !== 'undefined' && FACTION_GUIDES[f.id]) || null;
    if (g) {
      briefEl.innerHTML = `
        <div class="roster-briefing-card space-y-2">
          <button type="button" class="flex items-center justify-between gap-2 w-full text-left" style="background:transparent;padding:0;color:inherit;" onclick="toggleRosterBriefing()">
            <div style="min-width:0;">
              <div class="mono" style="font-size:9.5px;color:var(--cyan);font-weight:800;">전술 브리핑 // 팩션 운영 가이드</div>
              <div style="font-size:12px;font-weight:800;color:#fff;margin-top:2px;" class="truncate">${esc(g.concept)}</div>
            </div>
            <span class="badge badge-cyan shrink-0">${rosterBriefingOpen ? '접기 ▲' : '전술 보기 ▼'}</span>
          </button>
          ${rosterBriefingOpen ? `
            <div class="space-y-2" style="border-top:1px solid rgba(6,182,212,0.28);padding-top:8px;">
              ${(typeof FACTION_PLOYS !== 'undefined' && FACTION_PLOYS[f.id]) ? `
                <div class="grid-3" style="gap:4px;">
                  <button type="button" class="btn btn-xs ${rosterBriefingTab==='overview'?'btn-cyan':''}" style="min-height:28px;" onclick="setRosterBriefingTab('overview')">전술 개요</button>
                  <button type="button" class="btn btn-xs ${rosterBriefingTab==='ploys'?'btn-orange':''}" style="min-height:28px;" onclick="setRosterBriefingTab('ploys')">전략·총력전 플로이</button>
                  <button type="button" class="btn btn-xs ${rosterBriefingTab==='equipment'?'btn-emerald':''}" style="min-height:28px;" onclick="setRosterBriefingTab('equipment')">전용 장비</button>
                </div>
              ` : ''}
              ${rosterBriefingTab === 'ploys' && typeof FACTION_PLOYS !== 'undefined' && FACTION_PLOYS[f.id]
                ? buildFactionPloysGuideHtml(f.id)
                : (rosterBriefingTab === 'equipment' && typeof FACTION_PLOYS !== 'undefined' && FACTION_PLOYS[f.id]
                  ? buildFactionEquipGuideHtml(f.id)
                  : `
                    ${renderFactionGuideTagsHtml(g.tags || [])}
                    <div class="guide-sec">
                      <div class="guide-sec-label" style="color:var(--cyan);">핵심 전술 &amp; 실전 운영법</div>
                      <div>${esc(g.tactics)}</div>
                    </div>
                    ${(g.strengths || g.caution) ? `
                      <div class="guide-sec space-y-2" style="border-color:rgba(16,185,129,0.35);">
                        ${g.strengths ? `
                          <div>
                            <div class="guide-sec-label" style="color:#6ee7b7;">강점이 빛나는 상황</div>
                            <div>${esc(g.strengths)}</div>
                          </div>` : ''}
                        ${g.caution ? `
                          <div style="${g.strengths ? 'border-top:1px solid rgba(255,255,255,0.08);padding-top:6px;' : ''}">
                            <div class="guide-sec-label" style="color:#fca5a5;">운영 시 주의점</div>
                            <div>${esc(g.caution)}</div>
                          </div>` : ''}
                      </div>
                    ` : ''}
                    <div class="guide-sec">
                      <div class="guide-sec-label" style="color:var(--emerald);">이런 분께 추천</div>
                      <div>${esc(g.recommend)}</div>
                    </div>
                  `)}
            </div>
          ` : ''}
        </div>`;
    } else {
      briefEl.innerHTML = '';
    }
  }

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
        <div class="roster-card-top">
          <div class="roster-name-row">
            <div class="roster-name-group">
              <span class="roster-name-text">${esc(tpl.name)}</span>
              <span class="badge badge-orange">리더</span>
            </div>
            <div class="roster-stats-row mono">
              <span class="badge">W ${tpl.w}</span>
              <span class="badge badge-cyan">APL ${tpl.apl}</span>
              <span class="badge">SV ${tpl.sv}</span>
            </div>
          </div>
        </div>
        <div class="roster-weapons-row">
          <div class="flex gap-1" style="flex-wrap:wrap;">
            ${ws.map(w => `<span class="badge ${w.type==='ranged'?'badge-cyan':'badge-orange'}">${esc(w.name)}</span>`).join('')}
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" class="btn btn-xs btn-ghost-cyan shrink-0" onclick="openOperativeGuideDetailModal('${f.id}','${tpl.key}',event)">역할</button>
            ${sel && tpl.slots && tpl.slots.length ? `<button class="btn btn-xs btn-ghost-orange shrink-0" onclick="openLoadoutModal('draft','${tpl.key}',event)">무기 변경 ⇄</button>` : ''}
          </div>
        </div>`;
      return `
      <div class="card roster-card ${sel ? 'card-selected' : ''}" onclick="${f.leaderMode === 'choice' ? `draft.leaderKey='${tpl.key}';renderRoster();` : ''}" style="${f.leaderMode === 'choice' ? 'cursor:pointer;' : ''}">
        ${pKey ? `<div class="roster-card-portrait-row"><img class="op-portrait" src="${portraitCache[pKey]}" alt="${esc(tpl.name)}" onclick="openPortraitPreview('${pKey}','${esc(tpl.name).replace(/'/g,"\\'")}',event)"><div class="roster-card-inner">${innerHtml}</div></div>` : `<div class="roster-card-inner">${innerHtml}</div>`}
      </div>`;
    }).join('');
  }

  document.getElementById('r-pool-list').innerHTML = f.pool.map(tpl => {
    const cnt = draft.counts[tpl.key] || 0;
    const sel = cnt > 0;
    const ws = getDraftWeapons(tpl);
    const pKey = resolveTemplatePortraitKey(tpl);
    const innerHtml = `
      <div class="roster-card-top">
        <div class="roster-name-row">
          <div class="roster-name-group">
            ${!tpl.duplicate ? `<span class="badge ${sel ? 'badge-orange' : ''}">${sel ? '✓' : '+'}</span>` : ''}
            <span class="roster-name-text">${esc(tpl.name)}</span>
            <span class="badge">${esc(tpl.role)}</span>
            ${tpl.aiType ? `<span class="badge badge-cyan">${esc(tpl.aiType)}</span>` : ''}
          </div>
          ${tpl.duplicate ? `
            <div class="flex items-center gap-1 shrink-0" onclick="event.stopPropagation()">
              <button class="btn btn-xs" style="width:32px;padding:0;" onclick="adjustDraftDup('${tpl.key}',-1,event)">-</button>
              <span class="mono" style="width:24px;text-align:center;font-weight:900;color:${cnt>0?'var(--orange)':'var(--dim)'};">${cnt}</span>
              <button class="btn btn-xs btn-ghost-orange" style="width:32px;padding:0;" onclick="adjustDraftDup('${tpl.key}',1,event)">+</button>
            </div>
          ` : `
            <div class="roster-stats-row mono">
              <span class="badge">W ${tpl.w}</span>
              <span class="badge badge-cyan">APL ${tpl.apl}</span>
              <span class="badge">SV ${tpl.sv}</span>
            </div>
          `}
        </div>
      </div>
      <div class="roster-weapons-row">
        <div class="flex gap-1" style="flex-wrap:wrap;">
          ${ws.map(w => `<span class="badge ${w.type==='ranged'?'badge-cyan':'badge-orange'}">${esc(w.name)}</span>`).join('')}
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" class="btn btn-xs btn-ghost-cyan shrink-0" onclick="openOperativeGuideDetailModal('${f.id}','${tpl.key}',event)">역할</button>
          ${sel && tpl.slots && tpl.slots.length ? `<button class="btn btn-xs btn-ghost-orange shrink-0" onclick="openLoadoutModal('draft','${tpl.key}',event)">무기 변경 ⇄</button>` : ''}
        </div>
      </div>`;
    return `
    <div class="card roster-card ${sel ? 'card-selected' : ''}" onclick="${!tpl.duplicate ? `toggleDraftUnique('${tpl.key}')` : ''}" style="${!tpl.duplicate ? 'cursor:pointer;' : ''}">
      ${pKey ? `<div class="roster-card-portrait-row"><img class="op-portrait" src="${portraitCache[pKey]}" alt="${esc(tpl.name)}" onclick="openPortraitPreview('${pKey}','${esc(tpl.name).replace(/'/g,"\\'")}',event)"><div class="roster-card-inner">${innerHtml}</div></div>` : `<div class="roster-card-inner">${innerHtml}</div>`}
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
  if (state.matchFlow === 'new_match' && state.pickerTarget === 'my') {
    dep.textContent = `내 킬팀 확정 (${total}명) · 다음: 상대 팀 선택 →`;
  } else if (state.matchFlow === 'guide_preview') {
    dep.textContent = `이 킬팀을 내 팀으로 선택 (${total}명) →`;
  } else if (state.appMode === 'devlan' && state.pickerTarget === 'my') {
    dep.textContent = `편성 완료 (${total}명) · 데블란 미션으로 →`;
  } else if (state.matchFlow === 'single_edit') {
    dep.textContent = `전장 투입 (${total}명 · 운드표 복귀) →`;
  } else {
    dep.textContent = `전장 투입 (${total}명 · 운드표 시작) →`;
  }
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

function finishDeployNavigation(k, f, ops) {
  if (state.appMode === 'devlan' && k === 'my') {
    state.matchFlow = '';
    saveState();
    goToView('devlan');
    toast(`${f.name} (${ops.length}명) 편성 완료! 이제 미션을 선택하세요.`);
  } else if ((state.matchFlow === 'new_match' || state.matchFlow === 'guide_preview') && k === 'my') {
    state.appMode = 'killteam';
    state.matchFlow = 'new_match';
    state.pickerTarget = 'enemy';
    saveState();
    goToView('factions');
    toast(`내 킬팀 [${f.name}] 확정! 바로 상대 킬팀을 선택하세요.`);
  } else {
    state.matchFlow = '';
    saveState();
    goToView('tracker');
    const bothReady = state.teams.my.operatives.length > 0 && state.teams.enemy.operatives.length > 0;
    if (maybeTriggerTp1StrategyPhase()) {
      toast(`양 팀 편성 완료! 전투 준비 후 TP 1 주도권을 시작하세요.`);
    } else if (!bothReady) {
      const otherLabel = k === 'my' ? '상대 킬팀' : '내 킬팀';
      toast(`${f.name} (${ops.length}명) 투입 완료! ${otherLabel}도 편성하면 전투 준비가 자동으로 열립니다.`);
    } else {
      toast(f.id === 'nemesis_claw' ? `${f.name} 투입 완료! 비저너리 예지 ${state.teams[k].prescience} pt 획득 (TP 1)` : `${f.name} (${ops.length}명) 전장 투입 완료!`);
    }
  }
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

  const hasSpectreVox = f.id === 'spectre_squad' && ops.some(o => o.name.includes('복스'));
  const k = state.pickerTarget;
  state.teams[k] = {
    factionId: f.id,
    label: f.name,
    cp: state.appMode === 'devlan' && k === 'my' ? 2 : 3,
    vp: 0,
    startingCount: countKillOpEligible(ops),
    scores: defaultTeamScores(),
    equip: defaultTeamEquip(),
    ruleOption: '',
    ruleOptionLocked: false,
    tpUses: {},
    prescience: f.id === 'nemesis_claw' ? rollD3() : 0,
    fieldcraft: f.id === 'spectre_squad' ? (2 + (hasSpectreVox ? 1 : 0)) : 0,
    damnationPts: 1,
    operatives: ops
  };
  if (typeof runExtraFactionInitTeam === 'function') {
    runExtraFactionInitTeam(state.teams[k]);
  }
  if (k === 'enemy') state.npoMode = !!f.isNpo;
  state.activeTeam = k;
  if (!hasAnyOperativeActed()) {
    state.turnOwner = 'free';
    state.roundReadyToAdvance = false;
    state.tp1InitPrompted = false;
    state.preGameDone = false;
  }
  state.enemyActsLeft = 0;
  state.ga2Chain = false;
  saveState();

  if ((f.id === 'angels_of_death' || f.id === 'legionaries') && typeof openFactionLockModal === 'function') {
    openFactionLockModal(k, () => finishDeployNavigation(k, f, ops));
    return;
  }
  finishDeployNavigation(k, f, ops);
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
  if (!state.preGameDone && typeof openPreGameModal === 'function') {
    openPreGameModal(1);
  } else {
    openStrategyPhaseModal(false, { isTp1Start: true });
  }
  return true;
}

// ============================================================================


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
              <div style="font-weight:800;font-size:13px;display:flex;align-items:center;gap:5px;"><span class="badge ${w.type==='ranged'?'badge-cyan':'badge-orange'}" style="font-size:9px;padding:1px 5px;">${w.type==='ranged'?'사격':'근접'}</span><span>${esc(w.name)}</span></div>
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
  const delOpBtn = document.getElementById('op-delete-btn');
  if (delOpBtn) delOpBtn.classList.toggle('hidden', !op);

  document.getElementById('modal-op').classList.remove('hidden');
}

function deleteOpFromModal() {
  const id = document.getElementById('op-id').value;
  const teamKey = document.getElementById('op-team').value || state.activeTeam;
  if (!id) return;
  closeOpModal();
  deleteOperative(id, teamKey);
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
    if (!hasAnyOperativeActed()) {
      state.teams[teamKey].startingCount = countKillOpEligible(state.teams[teamKey].operatives);
    }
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
  const ulBtn = document.getElementById('menu-unlock-faction');
  if (ulBtn) ulBtn.classList.toggle('hidden', !team.ruleOptionLocked);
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
  const cmpBadge = document.getElementById('menu-compact-state');
  if (cmpBadge) {
    const on = !!state.compactCards;
    cmpBadge.textContent = on ? 'ON' : 'OFF';
    cmpBadge.className = 'badge ' + (on ? 'badge-orange' : '');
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
  toast(state.npoMode ? '상대 팀 NPO AI 모드 켜짐' : '2인 핫시트 모드로 전환');
}

function openJsonModal() {
  closeMenuModal();
  const payload = { ...state, ownedFactions: getOwnedFactionIds(), rosterPresets: loadAllRosterPresets() };
  document.getElementById('json-area').value = JSON.stringify(payload, null, 2);
  document.getElementById('modal-json').classList.remove('hidden');
}
function closeJsonModal() { document.getElementById('modal-json').classList.add('hidden'); }
function copyJson() {
  const area = document.getElementById('json-area');
  area.select();
  try { document.execCommand('copy'); toast('JSON 데이터가 클립보드에 복사되었습니다.'); }
  catch (e) { toast('복사에 실패했습니다. 직접 선택해 복사해 주세요.'); }
}
function importJson() {
  try {
    const parsed = JSON.parse(document.getElementById('json-area').value);
    if (!parsed || !parsed.teams || !parsed.teams.my || !parsed.teams.enemy) throw new Error('invalid');
    if (Array.isArray(parsed.ownedFactions)) {
      saveOwnedFactionIds([...getOwnedFactionIds(), ...parsed.ownedFactions]);
    }
    if (parsed.rosterPresets && typeof parsed.rosterPresets === 'object' && !Array.isArray(parsed.rosterPresets)) {
      rosterPresetsCache = { ...loadAllRosterPresets(), ...parsed.rosterPresets };
      persistAllRosterPresets();
    }
    state = normalizeState(parsed);
    saveState();
    closeJsonModal();
    goToView(state.view || 'tracker');
    toast('로스터 데이터 복원 완료!');
  } catch (e) {
    toast('올바른 JSON 형식이 아닙니다.');
  }
}

function confirmResetGame() {
  closeMenuModal();
  openConfirm('게임 전체 초기화', 'TP, CP, VP와 양 팀의 모든 오퍼레이티브 데이터를 초기화하고 메인 홈으로 돌아갈까요?', () => {
    const savedSnaps = Array.isArray(state.snapshots) ? state.snapshots : [null, null, null];
    state = defaultState();
    state.snapshots = savedSnaps;
    saveState();
    goToView('home');
    toast('게임이 초기화되었습니다. (저장 슬롯 유지)');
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
    ? `데블란 M${String((d.devlan && d.devlan.missionId) || 1).padStart(2,'0')}`
    : '일반 킬팀';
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
          <span class="mono" style="font-size:11px;font-weight:900;color:var(--orange);">저장 슬롯 #${idx + 1}</span>
          <span class="mono" style="font-size:10px;color:var(--dim);">${snap ? esc(snap.savedAt) : '비어 있음'}</span>
        </div>
        ${snap ? `
          <div style="font-size:12px;font-weight:800;color:#fff;">${esc(snap.label || `상황 저장 #${idx+1}`)}</div>
          <div class="mono" style="font-size:10px;color:var(--muted);">${esc(buildSnapshotSummary(snap))}</div>
        ` : `<div style="font-size:11px;color:var(--dim);padding:4px 0;">저장된 전투 상황이 없습니다.</div>`}
        <div class="grid-3 mt-1">
          <button class="btn btn-xs btn-ghost-orange" onclick="saveSituationToSlot(${idx})">현재 저장</button>
          <button class="btn btn-xs btn-ghost-cyan" ${!snap?'disabled':''} onclick="loadSituationFromSlot(${idx})">불러오기</button>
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
  toast(`슬롯 #${idx + 1}에 현재 상황을 저장했습니다.`);
}

function loadSituationFromSlot(idx) {
  const snap = state.snapshots && state.snapshots[idx];
  if (!snap || !snap.data) return;
  openConfirm('상황 불러오기', `슬롯 #${idx + 1} (${snap.label}) 상태로 현재 진행 중인 상황을 덮어쓸까요?`, () => {
    const keepSnaps = clone(state.snapshots);
    const restored = normalizeState(clone(snap.data));
    restored.snapshots = keepSnaps;
    state = restored;
    saveState();
    closeSaveSlotsModal();
    goToView(state.view || 'tracker');
    toast(`슬롯 #${idx + 1} 상황을 불러왔습니다!`);
  });
}

function deleteSituationSlot(idx) {
  openConfirm('저장 삭제', `슬롯 #${idx + 1}의 저장 데이터를 삭제할까요?`, () => {
    state.snapshots[idx] = null;
    saveState();
    renderSaveSlotsModal();
    toast(`슬롯 #${idx + 1} 삭제됨`);
  });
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

function openUndoScopeModal() {
  const ctx = opControlCtx;
  const op = ctx ? getOp(ctx.opId, ctx.teamKey) : null;
  const lastAct = (op && Array.isArray(op.actionsUsed) && op.actionsUsed.length) ? op.actionsUsed[op.actionsUsed.length - 1] : '';
  const globalLast = undoStack.length ? undoStack[undoStack.length - 1].label : '';
  const btns = [];
  if (op && !isTeamTurnLocked(ctx.teamKey)) {
    btns.push({
      label: lastAct ? `직전 행동만 취소 ('${lastAct}' 되돌림 · AP 복구)` : '직전 행동 취소 (현재 기록 없음)',
      cls: lastAct ? 'btn-cyan' : '',
      onClick: () => { if (lastAct) undoLastAction(); else toast('되돌릴 직전 행동이 없습니다.'); }
    });
    btns.push({
      label: `↺ [${op.name}] 이번 운용 전체 취소 (시작 시점 AP·무장 복구)`,
      cls: 'btn-ghost-orange',
      onClick: () => {
        if (op.actSnapshot) cancelOpActivationAndClose(ctx.teamKey, op.id);
        else resetOpActivationAp();
      }
    });
    if (op.currentWounds > 0 && getRemAp(op) > 0) {
      btns.push({
        label: `수동 AP 보정: -1 AP 차감 (현재 ${getRemAp(op)} → ${getRemAp(op) - 1} AP)`,
        cls: '',
        onClick: () => adjustOpRemAp(-1)
      });
    }
    if (op.currentWounds > 0 && getRemAp(op) < getMaxAp(op)) {
      btns.push({
        label: `수동 AP 보정: +1 AP 복구 (현재 ${getRemAp(op)} → ${getRemAp(op) + 1} AP)`,
        cls: '',
        onClick: () => adjustOpRemAp(1)
      });
    }
  }
  btns.push({
    label: globalLast ? `이전 게임 상태 복구 ('${globalLast}' · ${undoStack.length}건)` : '이전 게임 상태 복구 (기록 없음)',
    cls: globalLast ? 'btn-ghost-red' : '',
    onClick: () => performGlobalUndo()
  });
  btns.push({ label: '닫기', cls: '', onClick: () => {} });

  openChoiceModal(
    '행동 취소 · 상태 복구 범위 선택',
    '• 직전 행동 취소: 방금 수행한 이동/공격 1개만 AP 복구\n• 운용 전체 취소: 이 요원의 이번 턴 전체 초기화\n• 이전 게임 상태 복구: 피해·턴 전환 포함 전장 전체 1단계 복구',
    btns
  );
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
  toast(`되돌림: ${entry.label}`);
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
  toast(state.sortReadyFirst ? '⇅ 준비 요원 상단 자동 정렬 켜짐' : '⇅ 원래 편성 순서로 표시');
}

function toggleCompactCards() {
  state.compactCards = !state.compactCards;
  saveState();
  if (!document.getElementById('modal-menu').classList.contains('hidden')) openMenuModal();
  renderTracker();
  toast(state.compactCards ? '▤ 간편 카드 모드 ON (다수 팩션 2줄 압축)' : '▤ 기본 카드 모드 복귀');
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
    toastWarn('이 브라우저는 화면 꺼짐 방지(Wake Lock)를 지원하지 않습니다.');
    return;
  }
  wakeLockWanted = !wakeLockWanted;
  if (wakeLockWanted) {
    const ok = await acquireWakeLock();
    if (!ok) { wakeLockWanted = false; toastWarn('화면 꺼짐 방지를 운용할 수 없습니다.'); }
    else toast('화면 꺼짐 방지 켜짐 (게임 중 화면이 꺼지지 않습니다)');
  } else {
    if (wakeLockSentinel) { try { await wakeLockSentinel.release(); } catch (e) {} wakeLockSentinel = null; }
    toast('화면 꺼짐 방지 꺼짐');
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
  toast('전투 로그를 비웠습니다.');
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
      const ord = o.order === 'engage' ? '교전' : '은폐';
      const st = dead ? '무력화' : (isOpInProgress(o, k) ? `행동중(${getRemAp(o)}AP)` : (o.ready ? `준비(${getRemAp(o)}AP)` : '소진'));
      const tags = [];
      if (o.statusTags) {
        if (o.statusTags.cover) tags.push('엄폐');
        if (o.statusTags.vantage) tags.push('고지');
        if (o.statusTags.guard) tags.push('엄호');
        if (o.statusTags.stunned) tags.push('혼미');
        if (o.statusTags.poisoned) tags.push('독성');
        if (o.statusTags.carrying) tags.push('마커');
      }
      const tagStr = tags.length ? ` [${tags.join(',')}]` : '';
      return `  - ${o.name}: ${o.currentWounds}/${o.maxWounds}W | ${ord} | ${st}${tagStr}`;
    }).join('\n');
    return `${icon} ${t.label} (CP ${t.cp} / VP ${vp.total}${extra.length ? ' / ' + extra.join(' · ') : ''})\n${opsTxt || '  (배치 모델 없음)'}`;
  };

  const pack = getActiveOpsPack();
  const critOp = getActiveCritOp();
  const missionHdr = critOp ? `${pack.name} · ${critOp.name}` : `${pack.name} · 미션 미선택`;
  const turnStr = state.turnOwner === 'my' ? '내 킬팀 차례' : (state.turnOwner === 'enemy' ? (state.npoMode ? 'NPO 차례' : '상대 킬팀 차례') : '자유/대기');
  const recent = (state.battleLog || []).slice(0, 5).map(l => `  • [TP${l.tp}] ${l.text}`).join('\n');
  return [
    `[킬팀 전황 요약 | TP ${state.tp} | ${turnStr} | ${missionHdr}]`,
    fmtTeam('my', '내 팀:'),
    fmtTeam('enemy', state.npoMode ? 'NPO:' : '상대 팀:'),
    recent ? `최근 기록:\n${recent}` : ''
  ].filter(Boolean).join('\n\n');
}

async function copyBattleSummary() {
  const txt = buildBattleSummaryText();
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(txt);
      toast('현재 전황이 클립보드에 복사되었습니다! 채팅에 바로 붙여넣으세요.');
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
    toast('현재 전황이 복사되었습니다!');
  } catch (e) {
    openChoiceModal('전황 요약 (직접 복사)', txt, [{ label: '닫기', cls: 'btn-cyan', onClick: () => {} }]);
  }
}



// ============================================================================
// 13-E. 안드로이드 제스처/TWA 뒤로가기 이탈 완전 방지 · 자동 저장 (v6.54)
//   - 초기 로드 시 무작위 pushState 금지 (크롬 History Manipulation Intervention 회피)
//   - pointerdown/touchstart 제거 -> 실제 사용자 활성화(click/keydown/change) 시점에만 고유 해시 기록
//   - 팝업 닫기 -> 상위 화면 복귀 -> 앱 메인 홈 고정 (뒤로가기로 폰 홈 화면 이탈 차단)
// ============================================================================
let backGuardSeq = 0;
let backGuardDepth = 0;
let backGuardNeedsUserRefresh = false;
let lastGuardPushAt = 0;
let hasUserInteractedRoot = false;
let allowAppExit = false;
const MAX_BACK_GUARD_DEPTH = 20;

function getCleanBaseUrl() {
  return window.location.href.split('#')[0];
}

function hasRealUserActivation() {
  try {
    if (typeof navigator !== 'undefined' && navigator.userActivation) {
      return !!navigator.userActivation.isActive;
    }
  } catch (e) {}
  return true;
}

function pushDistinctBackGuard(isUserGesture = false) {
  if (allowAppExit) return;
  try {
    const base = getCleanBaseUrl();
    const st = history.state;
    const curDepth = (st && typeof st.depth === 'number') ? st.depth : backGuardDepth;
    const nextSeq = backGuardSeq + 1;
    const nextDepth = Math.min(MAX_BACK_GUARD_DEPTH, curDepth + 1);
    backGuardSeq = nextSeq;
    backGuardDepth = nextDepth;
    history.pushState(
      { ktGuard: true, seq: nextSeq, depth: nextDepth, user: !!isUserGesture },
      '',
      base + '#kt-s' + nextSeq
    );
    if (isUserGesture) {
      backGuardNeedsUserRefresh = false;
      lastGuardPushAt = Date.now();
    }
  } catch (e) {}
}

function ensureFloorBackGuard() {
  if (allowAppExit) return;
  // 스택 바닥(ktRoot, depth 0)에 도달했을 때만 안전 가드 1칸 보충
  // 중간 단계(depth > 0)에서는 무권한 pushState를 하지 않아 크롬 유효 스택을 훼손하지 않음
  const st = history.state;
  const atFloor = !st || !st.ktGuard || !!st.ktRoot || backGuardDepth <= 0;
  if (atFloor && hasUserInteractedRoot) {
    pushDistinctBackGuard(false);
  }
}

function closeTopmostOpenPopup() {
  const modalQueue = [
    ['modal-portrait-preview', () => typeof closePortraitPreview === 'function' && closePortraitPreview()],
    ['modal-rule-info', () => typeof closeRulePopup === 'function' && closeRulePopup()],
    ['modal-aoe-wounds', () => typeof closeAoeWoundModal === 'function' && closeAoeWoundModal()],
    ['modal-choice', () => typeof closeChoiceModal === 'function' && closeChoiceModal()],
    ['modal-op-guide', () => typeof closeOperativeGuideDetailModal === 'function' && closeOperativeGuideDetailModal()],
    ['modal-aq-deploy', () => typeof closeAquilonDeployModal === 'function' && closeAquilonDeployModal()],
    ['modal-confirm', () => typeof closeConfirm === 'function' && closeConfirm()],
    ['modal-ability-confirm', () => typeof skipAllAbilityConfirms === 'function' ? skipAllAbilityConfirms() : document.getElementById('modal-ability-confirm').classList.add('hidden')],
    ['modal-faction-lock', () => { const el = document.getElementById('modal-faction-lock'); if (el) el.classList.add('hidden'); }],
    ['modal-faction-guide', () => typeof closeFactionGuideModal === 'function' && closeFactionGuideModal()],
    ['modal-ploys', () => typeof closePloyModal === 'function' && closePloyModal()],
    ['modal-npo-guide', () => typeof closeNpoGuideModal === 'function' && closeNpoGuideModal()],
    ['modal-battle-log', () => typeof closeBattleLogModal === 'function' && closeBattleLogModal()],
    ['modal-strategy', () => typeof closeStrategyPhaseModal === 'function' && closeStrategyPhaseModal()],
    ['modal-pregame', () => typeof closePreGameModal === 'function' && closePreGameModal()],
    ['modal-portraits', () => typeof closePortraitModal === 'function' && closePortraitModal()],
    ['modal-trigger', () => typeof closeTriggerModal === 'function' && closeTriggerModal()],
    ['modal-save-slots', () => typeof closeSaveSlotsModal === 'function' && closeSaveSlotsModal()],
    ['modal-ranged-focus', () => typeof closeRangedFocusModal === 'function' && closeRangedFocusModal()],
    ['modal-melee-focus', () => typeof closeMeleeFocusModal === 'function' && closeMeleeFocusModal()],
    ['modal-combat', () => typeof requestCloseCombatModal === 'function' ? requestCloseCombatModal() : (typeof closeCombatModal === 'function' && closeCombatModal())],
    ['modal-devlan-setup', () => typeof closeDevlanSetupModal === 'function' && closeDevlanSetupModal()],
    ['modal-json', () => typeof closeJsonModal === 'function' && closeJsonModal()],
    ['modal-devlan-deck', () => typeof closeDevlanDeckModal === 'function' && closeDevlanDeckModal()],
    ['modal-cw', () => typeof closeCwModal === 'function' && closeCwModal()],
    ['modal-dice', () => typeof closeDiceTray === 'function' && closeDiceTray()],
    ['modal-custom-team', () => typeof closeCustomTeamModal === 'function' && closeCustomTeamModal()],
    ['modal-op', () => typeof closeOpModal === 'function' && closeOpModal()],
    ['modal-token-hub', () => typeof closeTokenHub === 'function' && closeTokenHub()],
    ['modal-loadout', () => typeof closeLoadoutModal === 'function' && closeLoadoutModal()],
    ['modal-menu', () => typeof closeMenuModal === 'function' && closeMenuModal()],
    ['modal-op-control', () => typeof requestCloseOpControlModal === 'function' ? requestCloseOpControlModal() : (typeof closeOpControlModal === 'function' && closeOpControlModal())]
  ];

  for (let i = 0; i < modalQueue.length; i++) {
    const [id, closeFn] = modalQueue[i];
    const el = document.getElementById(id);
    if (el && !el.classList.contains('hidden')) {
      try { closeFn(); } catch (e) { el.classList.add('hidden'); }
      return true;
    }
  }
  const drawer = document.getElementById('left-drawer');
  if (drawer && drawer.classList.contains('open')) {
    if (typeof closeLeftDrawer === 'function') closeLeftDrawer();
    return true;
  }
  return false;
}

function handleHardwareBackPress(ev) {
  saveState();

  const st = (ev && ev.state) ? ev.state : history.state;
  if (st && typeof st.depth === 'number') {
    backGuardDepth = st.depth;
  } else {
    backGuardDepth = Math.max(0, backGuardDepth - 1);
  }
  backGuardNeedsUserRefresh = true;

  // 1순위: 열린 팝업 · 모달 · 좌측 메뉴 닫기
  if (closeTopmostOpenPopup()) {
    ensureFloorBackGuard();
    return;
  }

  // 2순위: 현재 화면에서 상위 화면으로 단계별 복귀
  if (currentActiveView === 'roster') {
    goToView('factions');
    ensureFloorBackGuard();
    return;
  }
  if (currentActiveView === 'tracker') {
    goToView(state.appMode === 'devlan' ? 'devlan' : 'home');
    ensureFloorBackGuard();
    return;
  }
  if (currentActiveView && currentActiveView !== 'home') {
    goToView('home');
    ensureFloorBackGuard();
    return;
  }

  // 3순위: 앱 메인 홈 도착 시에도 뒤로가기로 폰 홈 화면 이탈 차단
  ensureFloorBackGuard();
  toast('메인 홈 화면입니다. 뒤로가기 종료가 잠겨 있어 앱이 유지됩니다.');
}

function setupExitAndSaveProtection() {
  // 초기 로드 시 pushState 호출 금지! (크롬이 첫 페이지를 건너뛰기 대상으로 분류하지 않도록 보호)
  try {
    if (window.location.hash && window.location.hash.startsWith('#kt-')) {
      history.replaceState({ ktRoot: true, seq: 0, depth: 0 }, '', getCleanBaseUrl());
    } else if (!history.state || !history.state.ktRoot) {
      history.replaceState({ ktRoot: true, seq: 0, depth: 0 }, '', window.location.href);
    }
    backGuardDepth = 0;
  } catch (e) {}

  // 실제 사용자 활성화가 완료된 시점(click / keydown / change)에만 고유 히스토리(#kt-sN) 생성
  const armOnRealUserAction = (ev) => {
    if (allowAppExit) return;
    if (ev && ev.isTrusted === false) return;
    if (!hasRealUserActivation()) return;
    hasUserInteractedRoot = true;

    const now = Date.now();
    const st = history.state;
    const onRoot = !st || !st.ktGuard || !!st.ktRoot;

    if (onRoot || backGuardNeedsUserRefresh) {
      pushDistinctBackGuard(true);
      return;
    }

    if ((now - lastGuardPushAt) >= 80 && backGuardDepth < MAX_BACK_GUARD_DEPTH) {
      pushDistinctBackGuard(true);
    }
  };
  window.addEventListener('click', armOnRealUserAction, { capture: true, passive: true });
  window.addEventListener('keydown', armOnRealUserAction, { capture: true, passive: true });
  window.addEventListener('change', armOnRealUserAction, { capture: true, passive: true });

  window.addEventListener('popstate', (ev) => {
    if (allowAppExit) return;
    handleHardwareBackPress(ev);
  });

  window.addEventListener('pagehide', () => { saveState(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveState();
  });

  window.addEventListener('beforeunload', (e) => {
    saveState();
    if (isForceRefreshing || allowAppExit) return;
    const hasBattle = (state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0);
    const inRoster = (currentActiveView === 'roster');
    if (hasBattle || inRoster) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}

// 14. 초기화 (window.onload) — 마지막 작업 화면 및 편성 중 로스터 자동 복원
// ============================================================================
window.onload = function () {
  registerOfflineServiceWorker();
  initPortraitStore();
  setupExitAndSaveProtection();

  if (state.rosterDraft && state.rosterDraft.factionId && FACTIONS[state.rosterDraft.factionId]) {
    draft = {
      factionId: state.rosterDraft.factionId,
      leaderKey: state.rosterDraft.leaderKey || '',
      counts: state.rosterDraft.counts || {},
      slotSelections: state.rosterDraft.slotSelections || {}
    };
  }

  const hasAny = state.teams.my.operatives.length > 0 || state.teams.enemy.operatives.length > 0;
  const savedView = state.view || 'home';
  if (savedView === 'tracker' && hasAny) {
    goToView('tracker');
    toast(`진행 중이던 전투(TP ${state.tp})를 이어서 불러왔습니다.`);
  } else if (savedView === 'roster' && draft && draft.factionId && FACTIONS[draft.factionId]) {
    goToView('roster');
    toast('편성 중이던 로스터 화면을 이어서 불러왔습니다.');
  } else if (savedView === 'devlan' || savedView === 'factions') {
    goToView(savedView);
  } else {
    goToView('home');
    if (hasAny) {
      toast(`진행 중이던 전투(TP ${state.tp})가 상단 [이어하기]에 준비되어 있습니다.`);
    }
  }

  let lastUnfolded = isUnfolded();
  window.addEventListener('resize', () => {
    const now = isUnfolded();
    if (now !== lastUnfolded) {
      lastUnfolded = now;
      if (currentActiveView === 'tracker') renderTracker();
    }
  });
};

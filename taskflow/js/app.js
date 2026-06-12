/* ===== AUTH GUARD ===== */
(function() {
  const user = sessionStorage.getItem('tf_user');
  if (!user) {
    window.location.href = 'login.html';
  } else {
    const { email, initials } = JSON.parse(user);
    document.addEventListener('DOMContentLoaded', () => {
      const avatarEl = document.getElementById('userAvatar');
      const nameEl   = document.getElementById('userName');
      if (avatarEl) avatarEl.textContent = initials;
      if (nameEl)   nameEl.textContent   = email.split('@')[0];
    });
  }
})();

/* ===== LOGOUT ===== */
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sessionStorage.removeItem('tf_user');
      window.location.href = 'login.html';
    });
  }
});

/* ===== STATE ===== */
let tasks = JSON.parse(localStorage.getItem('tf_tasks') || '[]');
let editId = null;
let detailId = null;
let currentView = 'kanban';
let statusFilter = 'todas';
let priorityFilter = 'todas';
let catFilter = null;

const COLS = [
  { id: 'a-fazer',      label: 'A fazer',      color: '#8b8a99' },
  { id: 'em-andamento', label: 'Em andamento',  color: '#fbbf24' },
  { id: 'concluido',    label: 'Concluído',     color: '#34d399' },
];

const CAT_CLASS = {
  Trabalho: 'badge-work', Pessoal: 'badge-pessoal',
  Estudo: 'badge-estudo', 'Saúde': 'badge-saude', Outro: 'badge-outro',
};

if (tasks.length === 0) {
  const hoje = todayStr();
  tasks = [
    { id: uid(), title: 'Revisar documentação da API', desc: 'Conferir endpoints de autenticação e retorno de erros.', status: 'a-fazer', priority: 'alta', category: 'Trabalho', due: hoje, done: false },
    { id: uid(), title: 'Estudar componentes React', desc: 'Aprender hooks, props, estado e ciclo de vida dos componentes.', status: 'em-andamento', priority: 'media', category: 'Estudo', due: '', done: false },
    { id: uid(), title: 'Planejar sprint da semana', desc: 'Definir prioridades do backlog com o time.', status: 'a-fazer', priority: 'alta', category: 'Trabalho', due: '', done: false },
    { id: uid(), title: 'Ir na academia', desc: '', status: 'concluido', priority: 'baixa', category: 'Saúde', due: '', done: true },
    { id: uid(), title: 'Ler livro de UX Design', desc: 'Capítulos 5 a 8: pesquisa com usuários.', status: 'em-andamento', priority: 'baixa', category: 'Estudo', due: '', done: false },
    { id: uid(), title: 'Enviar relatório mensal', desc: '', status: 'concluido', priority: 'media', category: 'Trabalho', due: '', done: true },
    { id: uid(), title: 'Consulta médica', desc: '', status: 'a-fazer', priority: 'media', category: 'Saúde', due: '', done: false },
  ];
  save();
}

/* ===== UTILS ===== */
function uid() { return '_' + Math.random().toString(36).slice(2, 10); }
function save() { localStorage.setItem('tf_tasks', JSON.stringify(tasks)); }
function todayStr() { return new Date().toISOString().split('T')[0]; }
function isLate(due) { return due && due < todayStr(); }
function isToday(due) { return due === todayStr(); }
function fmtDate(d) {
  if (!d) return '';
  const [y,m,day] = d.split('-');
  const months = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  return `${day} ${months[parseInt(m)-1]}`;
}
function esc(s) { return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

/* ===== FILTERS ===== */
function getFiltered() {
  const q = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
  return tasks.filter(t => {
    if (q && !t.title.toLowerCase().includes(q) && !(t.desc||'').toLowerCase().includes(q)) return false;
    if (statusFilter !== 'todas' && t.status !== statusFilter) return false;
    if (priorityFilter !== 'todas' && t.priority !== priorityFilter) return false;
    if (catFilter && t.category !== catFilter) return false;
    if (currentView === 'today') return isToday(t.due) || (!t.due && !t.done);
    return true;
  });
}

/* ===== RENDER ===== */
function renderAll() {
  renderStats();
  renderProgress();
  renderTodayBadge();
  const filtered = getFiltered();
  updateTaskCount(filtered.length);
  if (currentView === 'list') renderList(filtered);
  else renderKanban(filtered);
  if (detailId) renderDetailContent();
}

function updateTaskCount(n) {
  const el = document.getElementById('taskCount');
  if (el) el.textContent = n === 1 ? '1 tarefa' : `${n} tarefas`;
}

function renderTodayBadge() {
  const n = tasks.filter(t => (isToday(t.due) || !t.due) && !t.done).length;
  const el = document.getElementById('todayBadge');
  el.textContent = n;
  el.className = 'nav-badge' + (n === 0 ? ' zero' : '');
}

function renderProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'concluido').length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  document.getElementById('progressPct').textContent = pct + '%';
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('spPct').textContent = pct + '%';
  document.getElementById('spFill').style.width = pct + '%';
  document.getElementById('progressDetail').textContent = `${done} de ${total} tarefas concluídas`;
}

function renderStats() {
  const all = tasks;
  const dados = [
    { label: 'Total', value: all.length, color: '#7c6ef5', sub: 'tarefas criadas' },
    { label: 'A fazer', value: all.filter(t=>t.status==='a-fazer').length, color: '#8b8a99', sub: 'pendentes' },
    { label: 'Em andamento', value: all.filter(t=>t.status==='em-andamento').length, color: '#fbbf24', sub: 'em progresso' },
    { label: 'Concluídas', value: all.filter(t=>t.status==='concluido').length, color: '#34d399', sub: 'finalizadas' },
  ];
  document.getElementById('statsRow').innerHTML = dados.map(d => `
    <div class="stat-card" style="--stat-color:${d.color}">
      <div class="stat-label">${d.label}</div>
      <div class="stat-value">${d.value}</div>
      <div class="stat-sub">${d.sub}</div>
    </div>
  `).join('');
}

/* ===== KANBAN ===== */
function renderKanban(filtered) {
  document.getElementById('board').className = 'kanban';
  document.getElementById('board').innerHTML = COLS.map(col => {
    const cards = filtered.filter(t => t.status === col.id);
    return `
      <div class="column" id="col-${col.id}"
        ondragover="dragOver(event,'${col.id}')"
        ondragleave="dragLeave(event,'${col.id}')"
        ondrop="dropTask(event,'${col.id}')">
        <div class="col-header">
          <span class="col-indicator" style="background:${col.color}"></span>
          <span class="col-title">${col.label}</span>
          <span class="col-count">${cards.length}</span>
          <button class="col-add" onclick="openModalStatus('${col.id}')" title="Adicionar nesta coluna">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>
          </button>
        </div>
        <div class="col-body">
          ${cards.length === 0 ? emptyState(col.label) : cards.map(t => taskCard(t)).join('')}
        </div>
      </div>`;
  }).join('');
}

function emptyState(col) {
  return `<div class="empty-state">
    <div class="empty-icon">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
    </div>
    <p><strong>Sem tarefas aqui</strong>Arraste um card ou adicione uma nova tarefa em "${col}".</p>
  </div>`;
}

function taskCard(t) {
  const priLabel = { alta:'Alta', media:'Média', baixa:'Baixa' }[t.priority] || t.priority;
  const late = isLate(t.due);
  const catCls = CAT_CLASS[t.category] || 'badge-outro';
  return `
    <div class="task-card" draggable="true" data-priority="${t.priority}"
      ondragstart="dragStart(event,'${t.id}')"
      ondragend="dragEnd(event)"
      onclick="openDetail('${t.id}')">
      <div class="task-top">
        <input type="checkbox" class="task-checkbox" ${t.done?'checked':''}
          onclick="toggleDone(event,'${t.id}')" />
        <span class="task-title${t.done?' done':''}">${esc(t.title)}</span>
      </div>
      ${t.desc ? `<div class="task-desc">${esc(t.desc)}</div>` : ''}
      <div class="task-meta">
        <span class="badge badge-${t.priority}">${priLabel}</span>
        <span class="badge ${catCls}">${esc(t.category)}</span>
        ${t.due ? `<span class="task-due${late?' late':''}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          ${fmtDate(t.due)}${late?' · Atrasado':''}
        </span>` : ''}
      </div>
      <div class="task-actions">
        <div class="action-btn" onclick="deleteTask(event,'${t.id}')" title="Excluir">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
        </div>
      </div>
    </div>`;
}

/* ===== LIST VIEW ===== */
function renderList(filtered) {
  const statusLabel = { 'a-fazer':'A fazer', 'em-andamento':'Em andamento', 'concluido':'Concluído' };
  const statusCls   = { 'a-fazer':'list-status-fazer', 'em-andamento':'list-status-andamento', 'concluido':'list-status-concluido' };
  document.getElementById('board').className = 'list-view';
  if (filtered.length === 0) {
    document.getElementById('board').innerHTML = `<div class="empty-state" style="padding:60px"><div class="empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg></div><p><strong>Nenhuma tarefa encontrada</strong>Ajuste os filtros ou crie uma nova tarefa.</p></div>`;
    return;
  }
  document.getElementById('board').innerHTML = filtered.map(t => {
    const catCls = CAT_CLASS[t.category] || 'badge-outro';
    const late = isLate(t.due);
    return `
      <div class="list-row" data-priority="${t.priority}" onclick="openDetail('${t.id}')">
        <input type="checkbox" class="task-checkbox" ${t.done?'checked':''} onclick="toggleDone(event,'${t.id}')" />
        <span class="list-title${t.done?' done':''}">${esc(t.title)}</span>
        <span class="badge ${catCls}">${esc(t.category)}</span>
        <span class="badge badge-${t.priority}">${{alta:'Alta',media:'Média',baixa:'Baixa'}[t.priority]}</span>
        <span class="list-status ${statusCls[t.status]}">${statusLabel[t.status]}</span>
        ${t.due ? `<span class="task-due${late?' late':''}" style="font-size:11px">${fmtDate(t.due)}${late?' · Atrasado':''}</span>` : ''}
        <div class="list-actions">
          <div class="action-btn" onclick="deleteTask(event,'${t.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
          </div>
        </div>
      </div>`;
  }).join('');
}

/* ===== DRAG & DROP ===== */
let dragId = null;
function dragStart(e, id) {
  dragId = id;
  e.dataTransfer.effectAllowed = 'move';
  setTimeout(() => e.currentTarget.classList.add('dragging'), 0);
}
function dragEnd(e) { e.currentTarget.classList.remove('dragging'); }
function dragOver(e, colId) {
  e.preventDefault();
  document.getElementById('col-' + colId)?.classList.add('drag-target');
}
function dragLeave(e, colId) {
  document.getElementById('col-' + colId)?.classList.remove('drag-target');
}
function dropTask(e, status) {
  e.preventDefault();
  document.querySelectorAll('.column').forEach(c => c.classList.remove('drag-target'));
  if (!dragId) return;
  const t = tasks.find(x => x.id === dragId);
  if (t && t.status !== status) {
    t.status = status;
    t.done = status === 'concluido';
    save(); renderAll();
    toast('Tarefa movida para "' + COLS.find(c=>c.id===status).label + '"', 'success');
  }
  dragId = null;
}

/* ===== DETAIL PANEL ===== */
function openDetail(id) {
  detailId = id;
  renderDetailContent();
  document.getElementById('detailOverlay').classList.add('open');
}
function closeDetail() {
  document.getElementById('detailOverlay').classList.remove('open');
  detailId = null;
}
function handleDetailOverlayClick(e) {
  if (e.target === document.getElementById('detailOverlay')) closeDetail();
}

function renderDetailContent() {
  const t = tasks.find(x => x.id === detailId);
  if (!t) return;
  const priLabel = { alta:'Alta', media:'Média', baixa:'Baixa' }[t.priority] || t.priority;
  const catCls = CAT_CLASS[t.category] || 'badge-outro';
  const late = isLate(t.due);
  document.getElementById('detailBody').innerHTML = `
    <div class="detail-title">${esc(t.title)}</div>
    <div class="detail-badges">
      <span class="badge badge-${t.priority}">${priLabel}</span>
      <span class="badge ${catCls}">${esc(t.category)}</span>
      ${t.done ? '<span class="badge" style="background:var(--green-lt);color:var(--green)">Concluída</span>' : ''}
      ${late ? '<span class="badge" style="background:var(--red-lt);color:var(--red)">Atrasada</span>' : ''}
    </div>

    <div class="detail-section">
      <div class="detail-label">Informações</div>
      <div class="detail-row">
        <span class="detail-row-label">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="11" rx="1"/></svg>
          Status
        </span>
        <span class="detail-row-val">{{ STATUS }}</span>
      </div>
      <div class="detail-row">
        <span class="detail-row-label">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          Prazo
        </span>
        <span class="detail-row-val">${t.due ? fmtDate(t.due) : 'Sem prazo'}</span>
      </div>
    </div>

    <div class="detail-section">
      <div class="detail-label">Descrição</div>
      <div class="detail-desc ${t.desc ? '' : 'empty'}">${t.desc ? esc(t.desc) : 'Sem descrição.'}</div>
    </div>

    <div class="detail-move">
      <div class="detail-label" style="margin-bottom:8px">Mover para</div>
      <div class="move-buttons">
        ${COLS.map(c => `<button class="move-btn ${t.status===c.id?'active':''}" onclick="moveFromDetail('${c.id}')">${c.label}</button>`).join('')}
      </div>
    </div>
  `.replace('{{ STATUS }}', { 'a-fazer':'A fazer', 'em-andamento':'Em andamento', 'concluido':'Concluído' }[t.status]);
}

function moveFromDetail(status) {
  const t = tasks.find(x => x.id === detailId);
  if (!t) return;
  t.status = status;
  t.done = status === 'concluido';
  save(); renderAll();
  toast('Movida para "' + COLS.find(c=>c.id===status).label + '"', 'success');
}

function editFromDetail() {
  closeDetail();
  openEdit(detailId);
}

function deleteFromDetail() {
  const id = detailId;
  closeDetail();
  tasks = tasks.filter(t => t.id !== id);
  save(); renderAll();
  toast('Tarefa removida', 'success');
}

/* ===== MODAL ===== */
function openModal(defaultStatus) {
  editId = null;
  document.getElementById('modalTitle').textContent = 'Nova tarefa';
  document.getElementById('fTitle').value = '';
  document.getElementById('fDesc').value = '';
  document.getElementById('fStatus').value = defaultStatus || 'a-fazer';
  document.getElementById('fPriority').value = 'media';
  document.getElementById('fCategory').value = 'Trabalho';
  document.getElementById('fDue').value = '';
  document.getElementById('overlay').classList.add('open');
  setTimeout(() => document.getElementById('fTitle').focus(), 200);
}

function openModalStatus(status) { openModal(status); }

function openEdit(id) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  editId = id;
  document.getElementById('modalTitle').textContent = 'Editar tarefa';
  document.getElementById('fTitle').value = t.title;
  document.getElementById('fDesc').value = t.desc || '';
  document.getElementById('fStatus').value = t.status;
  document.getElementById('fPriority').value = t.priority;
  document.getElementById('fCategory').value = t.category;
  document.getElementById('fDue').value = t.due || '';
  document.getElementById('overlay').classList.add('open');
  setTimeout(() => document.getElementById('fTitle').focus(), 150);
}

function closeModal() {
  document.getElementById('overlay').classList.remove('open');
  editId = null;
}
function handleOverlayClick(e) {
  if (e.target === document.getElementById('overlay')) closeModal();
}

function saveTask() {
  const title = document.getElementById('fTitle').value.trim();
  if (!title) {
    document.getElementById('fTitle').focus();
    document.getElementById('fTitle').style.borderColor = 'var(--red)';
    setTimeout(() => document.getElementById('fTitle').style.borderColor = '', 1500);
    toast('Informe o título da tarefa', 'error'); return;
  }
  const status = document.getElementById('fStatus').value;
  const data = {
    title,
    desc:     document.getElementById('fDesc').value.trim(),
    status,
    priority: document.getElementById('fPriority').value,
    category: document.getElementById('fCategory').value,
    due:      document.getElementById('fDue').value,
    done:     status === 'concluido',
  };
  if (editId) {
    const idx = tasks.findIndex(t => t.id === editId);
    tasks[idx] = { ...tasks[idx], ...data };
    toast('Tarefa atualizada', 'success');
  } else {
    tasks.unshift({ id: uid(), ...data });
    toast('Tarefa criada', 'success');
  }
  save(); closeModal(); renderAll();
}

function deleteTask(e, id) {
  e.stopPropagation();
  tasks = tasks.filter(t => t.id !== id);
  save(); renderAll();
  toast('Tarefa removida', 'success');
}

function toggleDone(e, id) {
  e.stopPropagation();
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.done = !t.done;
  t.status = t.done ? 'concluido' : 'a-fazer';
  save(); renderAll();
}

/* ===== FILTER ACTIONS ===== */
function setStatusFilter(val, btn) {
  statusFilter = val;
  document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderAll();
}
function setPriorityFilter(val) { priorityFilter = val; renderAll(); }

function filterCat(cat, el) {
  catFilter = catFilter === cat ? null : cat;
  document.querySelectorAll('[data-cat]').forEach(n => n.classList.remove('active'));
  if (catFilter && el) el.classList.add('active');
  renderAll();
}

/* ===== VIEW ===== */
const VIEW_META = {
  kanban: { title: 'Quadro de tarefas', sub: 'Arraste os cards para mover entre colunas' },
  list:   { title: 'Lista de tarefas',  sub: 'Visualização em lista com ordenação por prioridade' },
  today:  { title: 'Tarefas de hoje',   sub: 'Foco nas tarefas do dia atual' },
};
let navItems = [];
function setView(v, el) {
  currentView = v;
  const meta = VIEW_META[v];
  document.getElementById('viewTitle').textContent = meta.title;
  document.getElementById('viewSub').textContent = meta.sub;
  document.querySelectorAll('.nav-item').forEach(n => {
    if (['kanban','list','today'].some(k => n.getAttribute('onclick')?.includes(`'${k}'`))) {
      n.classList.remove('active');
    }
  });
  el?.classList.add('active');
  renderAll();
}

/* ===== TOAST ===== */
function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icon = type === 'success'
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="var(--red)" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
  el.innerHTML = icon + esc(msg);
  document.getElementById('toastArea').appendChild(el);
  setTimeout(() => { el.classList.add('fadeout'); setTimeout(() => el.remove(), 200); }, 2800);
}

/* ===== KEYBOARD ===== */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeDetail(); }
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault(); document.getElementById('searchInput')?.focus();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    if (document.getElementById('overlay').classList.contains('open')) saveTask();
  }
});

/* ===== INIT ===== */
renderAll();

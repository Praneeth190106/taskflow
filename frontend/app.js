/* ═══════════════════════════════════════════
   TaskFlow — app.js
   Vanilla JS — talks to the FastAPI /tasks API
   ═══════════════════════════════════════════ */

const API = '/tasks';

// ── State ──────────────────────────────────
let allTasks   = [];
let filter     = 'all';      // 'all' | 'active' | 'completed'
let editingId  = null;
let toastTimer = null;

// ── Boot ───────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  fetchTasks();

  // Submit on Enter inside title input (Shift+Enter skips)
  document.getElementById('task-title').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddTask();
    }
  });
});

// ── API helpers ────────────────────────────
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

// ── Fetch all tasks ────────────────────────
async function fetchTasks() {
  showSkeletons();
  try {
    allTasks = await apiFetch(API);
    renderTasks();
  } catch (e) {
    showToast('⚠️ Could not load tasks — is the server running?', 'error');
    document.getElementById('tasks-container').innerHTML = '';
  }
}

// ── Create task ────────────────────────────
async function handleAddTask() {
  const titleEl = document.getElementById('task-title');
  const descEl  = document.getElementById('task-desc');
  const btn     = document.getElementById('add-btn');

  const title = titleEl.value.trim();
  if (!title) {
    titleEl.focus();
    titleEl.style.borderColor = '#ef4444';
    setTimeout(() => (titleEl.style.borderColor = ''), 1500);
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Adding…';

  try {
    const task = await apiFetch(API + '/', {
      method: 'POST',
      body: JSON.stringify({ title, description: descEl.value.trim() || null }),
    });
    allTasks.unshift(task);
    titleEl.value = '';
    descEl.value  = '';
    renderTasks();
    showToast('✅ Task added!', 'success');
  } catch (e) {
    showToast('❌ Failed to add task: ' + e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-icon">+</span> Add Task';
  }
}

// ── Toggle complete ────────────────────────
async function handleToggle(id, currentValue) {
  const checkbox = document.getElementById('check-' + id);
  if (checkbox) checkbox.disabled = true;

  try {
    const updated = await apiFetch(`${API}/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ is_completed: !currentValue }),
    });
    const idx = allTasks.findIndex(t => t.id === id);
    if (idx !== -1) allTasks[idx] = updated;
    renderTasks();
    showToast(updated.is_completed ? '✔ Marked complete' : '↩ Marked active', 'success');
  } catch (e) {
    showToast('❌ Update failed: ' + e.message, 'error');
    if (checkbox) checkbox.disabled = false;
  }
}

// ── Open edit modal ────────────────────────
function openEditModal(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;

  editingId = id;
  document.getElementById('edit-title').value = task.title;
  document.getElementById('edit-desc').value   = task.description || '';
  document.getElementById('edit-modal').classList.remove('hidden');
  document.getElementById('edit-title').focus();
}

function closeModal() {
  document.getElementById('edit-modal').classList.add('hidden');
  editingId = null;
}

function handleOverlayClick(e) {
  if (e.target === document.getElementById('edit-modal')) closeModal();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ── Save edit ──────────────────────────────
async function handleSaveEdit() {
  if (!editingId) return;

  const title = document.getElementById('edit-title').value.trim();
  const desc  = document.getElementById('edit-desc').value.trim();

  if (!title) {
    document.getElementById('edit-title').focus();
    return;
  }

  const saveBtn = document.querySelector('.modal-footer .btn-primary');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  try {
    const updated = await apiFetch(`${API}/${editingId}`, {
      method: 'PUT',
      body: JSON.stringify({ title, description: desc || null }),
    });
    const idx = allTasks.findIndex(t => t.id === editingId);
    if (idx !== -1) allTasks[idx] = updated;
    closeModal();
    renderTasks();
    showToast('✏️ Task updated!', 'success');
  } catch (e) {
    showToast('❌ Update failed: ' + e.message, 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Changes';
  }
}

// ── Delete task ────────────────────────────
async function handleDelete(id) {
  const card = document.getElementById('task-' + id);
  if (card) card.classList.add('removing');

  setTimeout(async () => {
    try {
      await apiFetch(`${API}/${id}`, { method: 'DELETE' });
      allTasks = allTasks.filter(t => t.id !== id);
      renderTasks();
      showToast('🗑 Task deleted', 'success');
    } catch (e) {
      if (card) card.classList.remove('removing');
      showToast('❌ Delete failed: ' + e.message, 'error');
    }
  }, 200);
}

// ── Filter ─────────────────────────────────
function setFilter(f) {
  filter = f;
  document.querySelectorAll('.tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.filter === f);
  });
  renderTasks();
}

function getFilteredTasks() {
  if (filter === 'active')    return allTasks.filter(t => !t.is_completed);
  if (filter === 'completed') return allTasks.filter(t =>  t.is_completed);
  return allTasks;
}

// ── Render ─────────────────────────────────
function renderTasks() {
  const container = document.getElementById('tasks-container');
  const filtered  = getFilteredTasks();

  // Stats
  const activeCount    = allTasks.filter(t => !t.is_completed).length;
  const completedCount = allTasks.filter(t =>  t.is_completed).length;
  document.getElementById('active-count').textContent    = activeCount;
  document.getElementById('completed-count').textContent = completedCount;

  // Count label
  const label = document.getElementById('task-count-label');
  label.textContent = filtered.length
    ? `${filtered.length} task${filtered.length !== 1 ? 's' : ''}`
    : '';

  // Empty state
  if (filtered.length === 0) {
    const empties = {
      all:       { icon: '📋', title: 'No tasks yet', sub: 'Add your first task above to get started.' },
      active:    { icon: '🎉', title: 'Nothing left to do!', sub: 'All tasks are completed. Great job!' },
      completed: { icon: '⏳', title: 'Nothing completed yet', sub: 'Complete a task and it will show up here.' },
    };
    const e = empties[filter];
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${e.icon}</div>
        <div class="empty-title">${e.title}</div>
        <div class="empty-subtitle">${e.sub}</div>
      </div>`;
    return;
  }

  container.innerHTML = filtered.map(task => taskCard(task)).join('');
}

function taskCard(task) {
  const date = new Date(task.created_at).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  const descHtml = task.description
    ? `<p class="task-description">${escHtml(task.description)}</p>`
    : '';

  const badge = task.is_completed
    ? `<span class="badge-done">done</span>`
    : '';

  return `
    <div class="task-card ${task.is_completed ? 'completed' : ''}" id="task-${task.id}">
      <input
        type="checkbox"
        class="task-checkbox"
        id="check-${task.id}"
        ${task.is_completed ? 'checked' : ''}
        onchange="handleToggle(${task.id}, ${task.is_completed})"
        aria-label="Toggle task completion"
      />
      <div class="task-body">
        <div class="task-title">${escHtml(task.title)}</div>
        ${descHtml}
        <div class="task-meta">
          <span class="task-date">${date}</span>
          ${badge}
        </div>
      </div>
      <div class="task-actions">
        <button
          class="btn-icon-only edit"
          onclick="openEditModal(${task.id})"
          title="Edit task"
          aria-label="Edit task"
        >✏️</button>
        <button
          class="btn-icon-only delete"
          onclick="handleDelete(${task.id})"
          title="Delete task"
          aria-label="Delete task"
        >🗑</button>
      </div>
    </div>`;
}

// ── Skeletons ──────────────────────────────
function showSkeletons() {
  const container = document.getElementById('tasks-container');
  container.innerHTML = Array(3).fill('<div class="skeleton-card"></div>').join('');
}

// ── Toast ───────────────────────────────────
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className   = `toast ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

// ── Helpers ─────────────────────────────────
function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

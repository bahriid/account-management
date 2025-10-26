/**
 * Renderer Process JavaScript - Compact Table UI
 * Handles UI interactions and communication with main process via IPC
 */

// State management
const state = {
  tasks: new Map(),
  runningCount: 0,
  totalCount: 0,
  rowCounter: 0
};

// DOM Elements
const elements = {
  taskList: document.getElementById('taskList'),
  emptyState: document.getElementById('emptyState'),
  globalConsole: document.getElementById('globalConsole'),
  consolePanel: document.getElementById('consolePanel'),
  taskCounter: document.getElementById('taskCounter'),
  statusText: document.getElementById('statusText'),
  newTaskBtn: document.getElementById('newTaskBtn'),
  startAllBtn: document.getElementById('startAllBtn'),
  stopAllBtn: document.getElementById('stopAllBtn'),
  clearConsoleBtn: document.getElementById('clearConsoleBtn'),
  toggleConsole: document.getElementById('toggleConsole'),
  settingsBtn: document.getElementById('settingsBtn'),
  searchInput: document.getElementById('searchInput'),
  selectAll: document.getElementById('selectAll'),
  newTaskModal: document.getElementById('newTaskModal'),
  newTaskForm: document.getElementById('newTaskForm'),
  cancelTaskBtn: document.getElementById('cancelTaskBtn'),
  taskName: document.getElementById('taskName'),
  taskUrl: document.getElementById('taskUrl'),
  taskUsername: document.getElementById('taskUsername'),
  taskPassword: document.getElementById('taskPassword')
};

/**
 * Initialize the application
 */
function init() {
  setupEventListeners();
  setupIPCListeners();
  loadTasks();
  updateEmptyState();
  addGlobalLog('System initialized');
}

/**
 * Setup UI event listeners
 */
function setupEventListeners() {
  elements.newTaskBtn.addEventListener('click', () => showNewTaskModal());
  elements.startAllBtn.addEventListener('click', () => startAllTasks());
  elements.stopAllBtn.addEventListener('click', () => stopAllTasks());
  elements.clearConsoleBtn.addEventListener('click', () => clearConsole());
  elements.toggleConsole.addEventListener('click', () => toggleConsole());
  elements.newTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    createTask();
  });
  elements.cancelTaskBtn.addEventListener('click', () => hideNewTaskModal());
  elements.newTaskModal.addEventListener('click', (e) => {
    if (e.target === elements.newTaskModal) hideNewTaskModal();
  });
  elements.searchInput.addEventListener('input', (e) => filterTasks(e.target.value));
  elements.selectAll.addEventListener('change', (e) => selectAllRows(e.target.checked));
}

/**
 * Setup IPC event listeners
 */
function setupIPCListeners() {
  window.electronAPI.onTaskUpdate((data) => updateTask(data));
  window.electronAPI.onTaskLog((data) => addTaskLog(data.taskId, data.message));
  window.electronAPI.onAppLog((data) => addGlobalLog(data.message));
}

/**
 * Load existing tasks
 */
async function loadTasks() {
  const result = await window.electronAPI.getTasks();
  if (result.success) {
    result.tasks.forEach(task => addTaskToUI(task));
  }
  updateEmptyState();
}

/**
 * Show/hide empty state
 */
function updateEmptyState() {
  if (state.tasks.size === 0) {
    elements.emptyState.classList.remove('hidden');
    elements.taskList.closest('table').classList.add('hidden');
  } else {
    elements.emptyState.classList.add('hidden');
    elements.taskList.closest('table').classList.remove('hidden');
  }
}

/**
 * Show new task modal
 */
function showNewTaskModal() {
  elements.newTaskModal.classList.remove('hidden');
  elements.taskName.value = '';
  elements.taskUrl.value = 'https://';
  elements.taskUsername.value = '';
  elements.taskPassword.value = '';
  elements.taskName.focus();
}

/**
 * Hide new task modal
 */
function hideNewTaskModal() {
  elements.newTaskModal.classList.add('hidden');
}

/**
 * Create a new task
 */
async function createTask() {
  const taskConfig = {
    name: elements.taskName.value.trim(),
    url: elements.taskUrl.value.trim(),
    username: elements.taskUsername.value.trim(),
    password: elements.taskPassword.value.trim()
  };

  if (!taskConfig.name || !taskConfig.url || !taskConfig.username || !taskConfig.password) {
    alert('Please fill in all fields');
    return;
  }

  const result = await window.electronAPI.createTask(taskConfig);

  if (result.success) {
    addGlobalLog(`Account added: ${taskConfig.name}`);
    hideNewTaskModal();
  } else {
    addGlobalLog(`Error: ${result.error}`);
    alert(`Error: ${result.error}`);
  }
}

/**
 * Add task to UI
 */
function addTaskToUI(task) {
  if (state.tasks.has(task.id)) {
    updateTask(task);
    return;
  }

  state.tasks.set(task.id, task);
  state.totalCount++;
  state.rowCounter++;
  updateCounter();
  updateEmptyState();

  const row = createTableRow(task, state.rowCounter);
  elements.taskList.appendChild(row);
}

/**
 * Create table row for task
 */
function createTableRow(task, rowNum) {
  const tr = document.createElement('tr');
  tr.id = `task-${task.id}`;
  tr.className = 'table-row border-b border-gray-800';

  const statusClass = getStatusClass(task.status);
  const statusDot = getStatusDot(task.status);

  tr.innerHTML = `
    <td class="text-center">
      <input type="checkbox" class="row-checkbox cursor-pointer" data-id="${task.id}">
    </td>
    <td class="text-gray-400">${rowNum}</td>
    <td class="text-white font-medium">${escapeHtml(task.name)}</td>
    <td class="text-gray-400">${escapeHtml(task.username || 'N/A')}</td>
    <td class="text-gray-400 truncate max-w-xs">${escapeHtml(task.url)}</td>
    <td class="text-center">
      <span class="inline-flex items-center space-x-1">
        <span class="status-dot ${statusDot}"></span>
        <span class="text-xs ${statusClass}">${task.status.toUpperCase()}</span>
      </span>
    </td>
    <td class="text-center text-gray-400 text-xs">
      <span class="last-login">Never</span>
    </td>
    <td class="text-center">
      <div class="flex items-center justify-center space-x-1">
        <button class="start-btn icon-btn bg-green-700 hover:bg-green-600 text-white" title="Start">▶</button>
        <button class="stop-btn icon-btn bg-red-700 hover:bg-red-600 text-white" title="Stop">■</button>
        <button class="reset-btn icon-btn bg-yellow-700 hover:bg-yellow-600 text-white" title="Reset Session">⟳</button>
        <button class="delete-btn icon-btn bg-gray-700 hover:bg-gray-600 text-white" title="Delete">🗑</button>
      </div>
    </td>
  `;

  // Add event listeners
  tr.querySelector('.start-btn').addEventListener('click', () => startTask(task.id));
  tr.querySelector('.stop-btn').addEventListener('click', () => stopTask(task.id));
  tr.querySelector('.reset-btn').addEventListener('click', () => clearSession(task.id));
  tr.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));

  return tr;
}

/**
 * Update existing task
 */
function updateTask(taskData) {
  const task = state.tasks.get(taskData.id);
  if (!task) {
    addTaskToUI(taskData);
    return;
  }

  const wasRunning = task.status === 'running';
  Object.assign(task, taskData);
  const isRunning = task.status === 'running';

  if (wasRunning && !isRunning) {
    state.runningCount--;
  } else if (!wasRunning && isRunning) {
    state.runningCount++;
  }
  updateCounter();

  const row = document.getElementById(`task-${task.id}`);
  if (!row) return;

  // Update status
  const statusCell = row.children[5];
  const statusClass = getStatusClass(task.status);
  const statusDot = getStatusDot(task.status);
  statusCell.innerHTML = `
    <span class="inline-flex items-center space-x-1">
      <span class="status-dot ${statusDot}"></span>
      <span class="text-xs ${statusClass}">${task.status.toUpperCase()}</span>
    </span>
  `;

  // Update last login if completed
  if (task.status === 'completed') {
    const lastLoginCell = row.children[6];
    lastLoginCell.querySelector('.last-login').textContent = formatTime(new Date());
  }
}

/**
 * Start a task
 */
async function startTask(taskId) {
  addGlobalLog(`Starting account...`);
  const result = await window.electronAPI.startTask(taskId);
  if (!result.success) {
    addGlobalLog(`Error: ${result.error}`);
  }
}

/**
 * Stop a task
 */
async function stopTask(taskId) {
  addGlobalLog(`Stopping account...`);
  const result = await window.electronAPI.stopTask(taskId);
  if (!result.success) {
    addGlobalLog(`Error: ${result.error}`);
  }
}

/**
 * Clear session
 */
async function clearSession(taskId) {
  if (!confirm('Clear saved session? You will need to login again.')) {
    return;
  }
  addGlobalLog(`Clearing session...`);
  const result = await window.electronAPI.clearSession(taskId);
  if (result.success) {
    addGlobalLog(`Session cleared`);
  } else {
    addGlobalLog(`Error: ${result.error}`);
  }
}

/**
 * Delete a task
 */
async function deleteTask(taskId) {
  if (!confirm('Delete this account and its session data?')) {
    return;
  }
  const result = await window.electronAPI.deleteTask(taskId);
  if (result.success) {
    removeTaskFromUI(taskId);
    addGlobalLog(`Account deleted`);
  } else {
    addGlobalLog(`Error: ${result.error}`);
  }
}

/**
 * Remove task from UI
 */
function removeTaskFromUI(taskId) {
  const task = state.tasks.get(taskId);
  if (!task) return;

  if (task.status === 'running') {
    state.runningCount--;
  }
  state.totalCount--;
  state.tasks.delete(taskId);
  updateCounter();

  const row = document.getElementById(`task-${taskId}`);
  if (row) {
    row.remove();
  }

  updateEmptyState();
}

/**
 * Start all tasks
 */
async function startAllTasks() {
  addGlobalLog(`Starting all accounts...`);
  const result = await window.electronAPI.startAllTasks();
  if (!result.success) {
    addGlobalLog(`Error: ${result.error}`);
  }
}

/**
 * Stop all tasks
 */
async function stopAllTasks() {
  addGlobalLog(`Stopping all accounts...`);
  const result = await window.electronAPI.stopAllTasks();
  if (!result.success) {
    addGlobalLog(`Error: ${result.error}`);
  }
}

/**
 * Add task log (not shown in compact view)
 */
function addTaskLog(taskId, message) {
  // In compact view, task logs go to global console
  addGlobalLog(`[${taskId}] ${message}`);
}

/**
 * Add global log
 */
function addGlobalLog(message) {
  const time = new Date().toLocaleTimeString('en-US', { hour12: false });
  const logEntry = document.createElement('div');
  logEntry.className = 'text-gray-400';
  logEntry.textContent = `[${time}] ${message}`;
  elements.globalConsole.appendChild(logEntry);

  elements.globalConsole.scrollTop = elements.globalConsole.scrollHeight;

  while (elements.globalConsole.children.length > 500) {
    elements.globalConsole.removeChild(elements.globalConsole.firstChild);
  }

  // Update status text
  elements.statusText.textContent = message;
}

/**
 * Clear console
 */
function clearConsole() {
  elements.globalConsole.innerHTML = '<div class="text-gray-500">[00:00:00] Console cleared</div>';
}

/**
 * Toggle console panel
 */
function toggleConsole() {
  elements.consolePanel.classList.toggle('hidden');
}

/**
 * Filter tasks by search
 */
function filterTasks(query) {
  const lowerQuery = query.toLowerCase();
  const rows = elements.taskList.querySelectorAll('tr');

  rows.forEach(row => {
    const name = row.children[2].textContent.toLowerCase();
    const username = row.children[3].textContent.toLowerCase();
    const url = row.children[4].textContent.toLowerCase();

    if (name.includes(lowerQuery) || username.includes(lowerQuery) || url.includes(lowerQuery)) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

/**
 * Select all rows
 */
function selectAllRows(checked) {
  const checkboxes = elements.taskList.querySelectorAll('.row-checkbox');
  checkboxes.forEach(cb => cb.checked = checked);
}

/**
 * Update task counter
 */
function updateCounter() {
  elements.taskCounter.innerHTML = `
    Active: <span class="text-green-400 font-semibold">${state.runningCount}</span> / <span class="text-white font-semibold">${state.totalCount}</span>
  `;
}

/**
 * Get status class
 */
function getStatusClass(status) {
  const classes = {
    idle: 'text-gray-400',
    running: 'text-green-400',
    completed: 'text-blue-400',
    error: 'text-red-400'
  };
  return classes[status] || classes.idle;
}

/**
 * Get status dot class
 */
function getStatusDot(status) {
  const classes = {
    idle: 'status-idle',
    running: 'status-running',
    completed: 'status-idle',
    error: 'status-error'
  };
  return classes[status] || classes.idle;
}

/**
 * Format time
 */
function formatTime(date) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

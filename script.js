const STORAGE_KEY = 'shared_todos';
let tasks = loadTasks();
const isDonePage = location.pathname.endsWith('done.html');
const form = document.getElementById('task-form');
const taskFormSection = document.getElementById('task-form-section');
const pendingList = document.getElementById('pending-list');
const doneList = document.getElementById('done-list');
const homePendingCount = document.getElementById('pending-count');
const homeDoneCount = document.getElementById('done-count');
const taskDateInput = document.getElementById('task-date');
const currentTime = document.getElementById('current-time');
const taskUserInput = document.getElementById('task-user');
const searchDate = document.getElementById('search-date');
const searchText = document.getElementById('search-text');
const searchDept = document.getElementById('search-dept');
const searchUser = document.getElementById('search-user');
const clearFilters = document.getElementById('clear-filters');

if (!isDonePage && form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    addTask();
  });
}

let currentRole = 'admin';

setDefaultDate();
setCurrentTime();
setInterval(setCurrentTime, 1000);

if (searchDate) {
  searchDate.addEventListener('input', renderCurrentPage);
}
if (searchText) {
  searchText.addEventListener('input', renderCurrentPage);
}
if (searchDept) {
  searchDept.addEventListener('change', renderCurrentPage);
}
if (searchUser) {
  searchUser.addEventListener('input', renderCurrentPage);
}
if (clearFilters) {
  clearFilters.addEventListener('click', () => {
    if (searchDate) searchDate.value = '';
    if (searchText) searchText.value = '';
    if (searchDept) searchDept.value = '';
    if (searchUser) searchUser.value = '';
    renderCurrentPage();
  });
}

renderCurrentPage();

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Error loading tasks', error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function syncTasksFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  tasks = raw ? JSON.parse(raw) : [];
}

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) {
    syncTasksFromStorage();
    renderCurrentPage();
  }
});

function addTask() {
  const titleInput = document.getElementById('task-title');
  const descInput = document.getElementById('task-desc');
  const deptInput = document.getElementById('task-dept');
  const dateInput = document.getElementById('task-date');
  const title = titleInput.value.trim();
  const description = descInput.value.trim();
  const department = deptInput.value;
  const assignedUser = taskUserInput ? taskUserInput.value.trim() : '';
  const date = dateInput.value;

  if (!title || !date || !department || !assignedUser) {
    return;
  }

  const titleEnglish = convertRomanUrduToEnglish(title);
  const descriptionEnglish = convertRomanUrduToEnglish(description);

  tasks.push({
    id: crypto.randomUUID(),
    title,
    titleEnglish,
    description,
    descriptionEnglish,
    department,
    assignedUser,
    date,
    status: 'pending',
    createdAt: new Date().toISOString(),
  });

  saveTasks();
  titleInput.value = '';
  descInput.value = '';
  taskUserInput.value = '';
  deptInput.value = '';
  setDefaultDate();
  renderCurrentPage();
}

function setRole(role) {
  renderCurrentPage();
}

function setDefaultDate() {
  if (!taskDateInput) return;
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  taskDateInput.value = `${year}-${month}-${day}`;
}

function convertRomanUrduToEnglish(text) {
  if (!text) return '';
  const dictionary = {
    'kharidari': 'Purchase',
    'kharid': 'Buy',
    'samaan': 'supplies',
    'aaj': 'today',
    'kal': 'tomorrow',
    'report': 'Report',
    'taiyar': 'prepare',
    'karna': 'do',
    'insaf': 'justice',
    'meeting': 'Meeting',
    'maal': 'goods',
    'farokht': 'sales',
    'malaqat': 'meeting',
    'jama': 'submit',
    'manzoor': 'approve',
    'review': 'Review',
    'theek': 'Fix',
    'mukammal': 'Complete',
    'urgent': 'Urgent',
    'zaroori': 'Important',
    'qaabil': 'capable',
    'program': 'Program',
    'task': 'Task',
    'note': 'Note',
    'project': 'Project'
  };

  return text
    .split(/(\s+)/)
    .map((part) => {
      const key = part.toLowerCase();
      return dictionary[key] || part;
    })
    .join('');
}

function renderCurrentPage() {
  setCurrentTime();
  if (isDonePage) {
    renderTasks('done');
  } else {
    updateHomeSummary();
    renderTasks('pending');
  }
}

function renderAdminOverview() {
  // Admin overview section removed
}

function setCurrentTime() {
  if (!currentTime) return;
  const now = new Date();
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
  currentTime.textContent = now.toLocaleString(undefined, options);
}

function updateHomeSummary() {
  const pendingCount = tasks.filter((task) => task.status === 'pending').length;
  const doneCount = tasks.filter((task) => task.status === 'done').length;

  if (homePendingCount) {
    homePendingCount.textContent = `${pendingCount} task(s)`;
  }
  if (homeDoneCount) {
    homeDoneCount.textContent = `${doneCount} task(s)`;
  }
}

function renderTasks(status) {
  const search = searchText ? searchText.value.trim().toLowerCase() : '';
  const dateFilter = searchDate ? searchDate.value : '';
  const deptFilter = searchDept ? searchDept.value : '';
  const userFilter = searchUser ? searchUser.value.trim().toLowerCase() : '';
  const listElement = status === 'done' ? doneList : pendingList;

  if (!listElement) return;
  listElement.innerHTML = '';

  const filtered = tasks
    .filter((task) => task.status === status)
    .filter((task) => {
      const titleText = (task.titleEnglish || task.title || '').toLowerCase();
      const descText = (task.descriptionEnglish || task.description || '').toLowerCase();
      const matchesText = search
        ? titleText.includes(search) || descText.includes(search)
        : true;
      const matchesDate = dateFilter ? task.date === dateFilter : true;
      const matchesDept = deptFilter ? task.department === deptFilter : true;
      const matchesUser = userFilter ? (task.assignedUser || '').toLowerCase().includes(userFilter) : true;
      return matchesText && matchesDate && matchesDept && matchesUser;
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));

  if (filtered.length === 0) {
    listElement.innerHTML = `<div class="empty-state">${status === 'done' ? 'No completed tasks found.' : 'No pending tasks found.'}</div>`;
    return;
  }

  filtered.forEach((task) => {
    const card = document.createElement('article');
    card.className = 'task-item';

    const title = document.createElement('h3');
    title.textContent = task.titleEnglish || task.title;

    const details = document.createElement('p');
    details.textContent = task.descriptionEnglish || task.description || 'No details provided.';

    const meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.innerHTML = `
      <span>Date: ${task.date}</span>
      <span>Department: ${task.department}</span>
      <span>User: ${task.assignedUser || 'N/A'}</span>
      <span>Status: ${status === 'done' ? 'Done' : 'Pending'}</span>
    `;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    if (status === 'pending') {
      const doneBtn = document.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'done';
      doneBtn.textContent = 'Mark done';
      doneBtn.addEventListener('click', () => markTaskDone(task.id));
      actions.appendChild(doneBtn);
    }

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => removeTask(task.id));
    actions.appendChild(removeBtn);

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'secondary';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => showEditForm(task.id));
    actions.appendChild(editBtn);

    card.append(title, details, meta, actions);
    listElement.appendChild(card);
  });
}

function markTaskDone(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;
  task.status = 'done';
  saveTasks();
  renderCurrentPage();
}


function removeTask(id) {
  const index = tasks.findIndex((item) => item.id === id);
  if (index === -1) return;
  tasks.splice(index, 1);
  saveTasks();
  renderCurrentPage();
}

function showEditForm(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  const modalHtml = `
    <div id="edit-modal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.6); display: flex; justify-content: center; align-items: center; z-index: 1000;">
      <div style="background: #1e1e1e; border-radius: 14px; padding: 22px; max-width: 500px; width: 90%; border: 1px solid #2c2c2c;">
        <h3 style="margin: 0 0 16px;">Edit Task</h3>
        <div style="display: grid; gap: 14px;">
          <label style="display: grid; gap: 6px;">
            <span>Title</span>
            <input type="text" id="edit-title" value="${task.title}" style="width: 100%; padding: 10px; border: 1px solid #333; border-radius: 10px; background: #121212; color: #f4f4f4;">
          </label>
          <label style="display: grid; gap: 6px;">
            <span>Description</span>
            <textarea id="edit-desc" style="width: 100%; padding: 10px; border: 1px solid #333; border-radius: 10px; background: #121212; color: #f4f4f4; min-height: 80px; resize: vertical;">${task.description || ''}</textarea>
          </label>
          <label style="display: grid; gap: 6px;">
            <span>Department</span>
            <select id="edit-dept" style="width: 100%; padding: 10px; border: 1px solid #333; border-radius: 10px; background: #121212; color: #f4f4f4;">
              <option value="Chemical Department" ${task.department === 'Chemical Department' ? 'selected' : ''}>Chemical Department</option>
              <option value="QC Lab" ${task.department === 'QC Lab' ? 'selected' : ''}>QC Lab</option>
              <option value="Filling & Packaging Department" ${task.department === 'Filling & Packaging Department' ? 'selected' : ''}>Filling & Packaging Department</option>
              <option value="Printing & Coding Station" ${task.department === 'Printing & Coding Station' ? 'selected' : ''}>Printing & Coding Station</option>
              <option value="Finishing & Final Packing Department" ${task.department === 'Finishing & Final Packing Department' ? 'selected' : ''}>Finishing & Final Packing Department</option>
              <option value="Store / Warehouse Department" ${task.department === 'Store / Warehouse Department' ? 'selected' : ''}>Store / Warehouse Department</option>
              <option value="Security & Admin Department" ${task.department === 'Security & Admin Department' ? 'selected' : ''}>Security & Admin Department</option>
              <option value="Janitorial / Housekeeping Department" ${task.department === 'Janitorial / Housekeeping Department' ? 'selected' : ''}>Janitorial / Housekeeping Department</option>
              <option value="HVAC / Maintenance Department" ${task.department === 'HVAC / Maintenance Department' ? 'selected' : ''}>HVAC / Maintenance Department</option>
            </select>
          </label>
          <label style="display: grid; gap: 6px;">
            <span>Assigned To</span>
            <input type="text" id="edit-user" value="${task.assignedUser}" style="width: 100%; padding: 10px; border: 1px solid #333; border-radius: 10px; background: #121212; color: #f4f4f4;">
          </label>
          <label style="display: grid; gap: 6px;">
            <span>Date</span>
            <input type="date" id="edit-date" value="${task.date}" style="width: 100%; padding: 10px; border: 1px solid #333; border-radius: 10px; background: #121212; color: #f4f4f4;">
          </label>
          <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button id="cancel-edit" style="padding: 10px 16px; border: 1px solid #444; background: #191919; color: #f4f4f4; border-radius: 10px; cursor: pointer;">Cancel</button>
            <button id="save-edit" style="padding: 10px 16px; background: #2d8cf0; color: white; border: none; border-radius: 10px; cursor: pointer;">Save</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const modalDiv = document.createElement('div');
  modalDiv.innerHTML = modalHtml;
  document.body.appendChild(modalDiv);

  document.getElementById('cancel-edit').addEventListener('click', () => {
    modalDiv.remove();
  });

  document.getElementById('save-edit').addEventListener('click', () => {
    const title = document.getElementById('edit-title').value.trim();
    const description = document.getElementById('edit-desc').value.trim();
    const department = document.getElementById('edit-dept').value;
    const assignedUser = document.getElementById('edit-user').value.trim();
    const date = document.getElementById('edit-date').value;

    if (!title || !date || !department || !assignedUser) {
      alert('Please fill in all fields.');
      return;
    }

    const titleEnglish = convertRomanUrduToEnglish(title);
    const descriptionEnglish = convertRomanUrduToEnglish(description);

    task.title = title;
    task.titleEnglish = titleEnglish;
    task.description = description;
    task.descriptionEnglish = descriptionEnglish;
    task.department = department;
    task.assignedUser = assignedUser;
    task.date = date;

    saveTasks();
    modalDiv.remove();
    renderCurrentPage();
  });

  modalDiv.addEventListener('click', (e) => {
    if (e.target.id === 'edit-modal') {
      modalDiv.remove();
    }
  });
}

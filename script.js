const STORAGE_KEY = "kv_organizador_tarefas_v1";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const prioritySelect = document.getElementById("prioritySelect");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const statusFilters = document.getElementById("statusFilters");
const categoryFilter = document.getElementById("categoryFilter");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

const statTotal = document.getElementById("statTotal");
const statPending = document.getElementById("statPending");
const statDone = document.getElementById("statDone");

let tasks = loadTasks();
let currentStatusFilter = "all";
let currentCategoryFilter = "all";

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  statTotal.textContent = total;
  statPending.textContent = pending;
  statDone.textContent = completed;
}

function getFilteredTasks() {
  return tasks.filter((task) => {
    const matchesStatus =
      currentStatusFilter === "all" ||
      (currentStatusFilter === "pending" && !task.completed) ||
      (currentStatusFilter === "completed" && task.completed);

    const matchesCategory =
      currentCategoryFilter === "all" || task.category === currentCategoryFilter;

    return matchesStatus && matchesCategory;
  });
}

function renderTasks() {
  updateStats();
  const filtered = getFilteredTasks();
  taskList.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  filtered.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;

    const leftDiv = document.createElement("div");
    leftDiv.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.ariaLabel = `Marcar "${task.title}" como concluída`;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const textDiv = document.createElement("div");

    const titleEl = document.createElement("p");
    titleEl.className = "task-title";
    titleEl.textContent = task.title;

    const metaDiv = document.createElement("div");
    metaDiv.className = "task-meta";

    const catSpan = document.createElement("span");
    catSpan.className = "badge-cat";
    catSpan.textContent = task.category;

    const prioSpan = document.createElement("span");
    prioSpan.className = `badge-prio ${task.priority.toLowerCase()}`;
    prioSpan.textContent = `Prioridade: ${task.priority}`;

    metaDiv.append(catSpan, prioSpan);
    textDiv.append(titleEl, metaDiv);
    leftDiv.append(checkbox, textDiv);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Excluir";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    li.append(leftDiv, deleteBtn);
    taskList.appendChild(li);
  });
}

function addTask(title, category, priority) {
  const newTask = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title: title.trim(),
    category,
    priority,
    completed: false
  };
  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;

  addTask(title, categorySelect.value, prioritySelect.value);
  taskInput.value = "";
  taskInput.focus();
});

statusFilters.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;

  currentStatusFilter = btn.dataset.filter;
  statusFilters.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  renderTasks();
});

categoryFilter.addEventListener("change", (e) => {
  currentCategoryFilter = e.target.value;
  renderTasks();
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  renderTasks();
});

renderTasks();
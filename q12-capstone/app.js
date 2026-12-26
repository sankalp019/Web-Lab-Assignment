const persistent = document.documentElement.dataset.persist === "true";
const key = "web-lab:tasks:v1";
const list = document.querySelector("#tasks");
let tasks = loadTasks();
let filter = "all";
let nextId = Date.now();

function loadTasks() {
  if (!persistent) return [];
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved.filter(t => t && typeof t.text === "string" &&
      typeof t.id === "number" && typeof t.done === "boolean" &&
      ["Low", "Medium", "High"].includes(t.priority) && typeof t.due === "string") : [];
  } catch { return []; }
}
function saveTasks() {
  if (!persistent) return;
  try { localStorage.setItem(key, JSON.stringify(tasks)); }
  catch { console.warn("Could not save tasks in browser storage."); }
}
function today() {
  const date = new Date();
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function render(shouldSave = true) {
  list.replaceChildren();
  tasks.filter(t => filter === "all" || (filter === "done" ? t.done : !t.done)).forEach(task => {
    const row = document.createElement("li");
    row.className = "task " + task.priority.toLowerCase();
    row.classList.toggle("done", task.done);
    row.classList.toggle("overdue", Boolean(task.due && task.due < today() && !task.done));
    row.dataset.id = task.id;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox"; checkbox.checked = task.done; checkbox.dataset.action = "toggle";
    checkbox.setAttribute("aria-label", "Complete " + task.text);
    const text = document.createElement("span");
    text.className = "text"; text.textContent = task.text;
    const edit = document.createElement("button");
    edit.type = "button"; edit.dataset.action = "edit"; edit.textContent = "Edit";
    const remove = document.createElement("button");
    remove.type = "button"; remove.dataset.action = "delete"; remove.textContent = "✕";
    remove.setAttribute("aria-label", "Delete " + task.text);
    const meta = document.createElement("small");
    meta.textContent = task.priority + (task.due ? " · Due " + task.due : "");
    row.append(checkbox, text, edit, remove, meta);
    list.append(row);
  });
  const left = tasks.filter(t => !t.done).length;
  document.querySelector("#remaining").textContent = left + (left === 1 ? " task left" : " tasks left");
  document.querySelectorAll("[data-filter]").forEach(button =>
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
  if (shouldSave) saveTasks();
}
document.querySelector("#task-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.querySelector("#task-text");
  const text = input.value.trim();
  if (!text) return;
  while (tasks.some(t => t.id === nextId)) nextId++;
  tasks.push({ id: nextId++, text, done: false, due: document.querySelector("#due").value,
    priority: document.querySelector("#priority").value });
  input.value = "";
  render();
  input.focus();
});
list.addEventListener("click", event => {
  const control = event.target.closest("[data-action]");
  const row = event.target.closest("[data-id]");
  if (!control || !row) return;
  const task = tasks.find(t => t.id === Number(row.dataset.id));
  if (!task) return;
  if (control.dataset.action === "toggle") task.done = control.checked;
  if (control.dataset.action === "delete") tasks = tasks.filter(t => t.id !== task.id);
  if (control.dataset.action === "edit") {
    const value = prompt("Edit task", task.text);
    if (value !== null && value.trim()) task.text = value.trim().slice(0, 120);
  }
  render();
});
list.addEventListener("dblclick", event => {
  if (!event.target.matches(".text")) return;
  const task = tasks.find(t => t.id === Number(event.target.closest("[data-id]").dataset.id));
  if (!task) return;
  const value = prompt("Edit task", task.text);
  if (value !== null && value.trim()) { task.text = value.trim().slice(0, 120); render(); }
});
document.querySelector(".filters").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (button) { filter = button.dataset.filter; render(); }
});
document.querySelector("#clear").addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done); render();
});
if (persistent) window.addEventListener("storage", event => {
  if (event.key === key || event.key === null) {
    tasks = loadTasks();
    renderFromStorage();
  }
});
function renderFromStorage() {
  // Avoid writing back a storage event and triggering a cross-tab loop.
  render(false);
}
render();

# Code answers and output

Build a task list with add, complete, delete, filters, a remaining count and clear-completed. Use an array and delegated events. Add edit, due dates and priority. In a second page, create editable, draggable, layered sticky notes.

Open the HTML files through a local server. Screenshots below are browser captures. API and chat screenshots labelled fixture use simulated data.

## [app.js](app.js)

```js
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
```

**Output**

Add, complete, filter, edit and delete tasks. HTML-like input is displayed as text. The browser test verified editing and clearing.

## [index.html](index.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Study To-do</title>
  <link rel="stylesheet" href="style.css">

</head>
<body>
  <main class="app">
    <h1>Study To-do</h1>
    <form id="task-form">
      <label>Task <input id="task-text" required maxlength="120" placeholder="Read CSS notes"></label>
      <label>Due date <input id="due" type="date"></label>
      <label>Priority <select id="priority"><option>Low</option><option selected>Medium</option><option>High</option></select></label>
      <button>Add</button>
    </form>
    <div class="filters" aria-label="Task filters">
      <button data-filter="all" aria-pressed="true">All</button>
      <button data-filter="active" aria-pressed="false">Active</button>
      <button data-filter="done" aria-pressed="false">Done</button>
    </div>
    <ul id="tasks"></ul>
    <p id="remaining" role="status"></p>
    <button id="clear">Clear completed</button>
  <p><a href="notes.html">Open sticky notes</a></p>
  </main>
  <script src="app.js" defer></script>
</body>
</html>
```

**Output**

A task form, filters, list, remaining count and link to sticky notes.

## [notes.html](notes.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sticky notes</title>
  <link rel="stylesheet" href="style.css">

</head>
<body>
  <main class="board-page">
    <h1>Sticky Notes</h1><button id="new">+ New note</button>
    <div id="board" aria-label="Sticky notes board"></div>
    <p>Drag a note using its handle. Edit text directly inside it.</p>
    <a href="index.html">Back to tasks</a>
  </main>
  <script src="notes.js" defer></script>
</body>
</html>
```

**Output**

An editable sticky-note board with a New note button and drag handles.

## [notes.js](notes.js)

```js
const board = document.querySelector("#board");
const colors = ["#fff0ac", "#c7f1df", "#f8d3df", "#d9defe"];
let topLayer = 1;
function addNote() {
  const note = document.createElement("article");
  note.className = "note";
  note.style.background = colors[Math.floor(Math.random() * colors.length)];
  note.style.setProperty("--tilt", (Math.random() * 6 - 3) + "deg");
  note.style.left = Math.max(0, Math.random() * (board.clientWidth - 180)) + "px";
  note.style.top = Math.max(0, Math.random() * (board.clientHeight - 140)) + "px";
  note.style.zIndex = ++topLayer;
  const header = document.createElement("header");
  const handle = document.createElement("button");
  handle.className = "handle"; handle.textContent = "Move";
  const remove = document.createElement("button");
  remove.textContent = "✕"; remove.setAttribute("aria-label", "Delete note");
  const content = document.createElement("div");
  content.contentEditable = "plaintext-only"; content.setAttribute("aria-label", "Note text");
  content.textContent = "Write a note";
  header.append(handle, remove); note.append(header, content); board.append(note);
  note.addEventListener("pointerdown", () => { note.style.zIndex = ++topLayer; });
  remove.addEventListener("click", () => note.remove());
  let drag = null;
  handle.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, left: note.offsetLeft, top: note.offsetTop };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener("pointermove", event => {
    if (!drag) return;
    note.style.left = Math.max(0, Math.min(board.clientWidth - note.offsetWidth, drag.left + event.clientX - drag.x)) + "px";
    note.style.top = Math.max(0, Math.min(board.clientHeight - note.offsetHeight, drag.top + event.clientY - drag.y)) + "px";
  });
  const stop = () => { drag = null; };
  handle.addEventListener("pointerup", stop);
  handle.addEventListener("pointercancel", stop);
  handle.addEventListener("lostpointercapture", stop);
  handle.addEventListener("keydown", event => {
    const delta = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key];
    if (!delta) return;
    event.preventDefault();
    note.style.left = Math.max(0, Math.min(board.clientWidth - note.offsetWidth, note.offsetLeft + delta[0])) + "px";
    note.style.top = Math.max(0, Math.min(board.clientHeight - note.offsetHeight, note.offsetTop + delta[1])) + "px";
  });
}
document.querySelector("#new").addEventListener("click", addNote);
addNote();
```

**Output**

New pastel notes appear at varied positions and angles. Drag the handle or use arrow keys to move a note.

## [style.css](style.css)

```css
* { box-sizing: border-box; }
body { margin: 0; color: #203044; background: #f4f6fa; font: 16px/1.6 system-ui, sans-serif; }
img { max-width: 100%; }
button, input, select, textarea { font: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 3px solid #007d83; outline-offset: 3px; }
[hidden], .hidden { display: none !important; }

body { padding: 1rem; }
.app { max-width: 480px; margin: 2rem auto; background: white; padding: 1.25rem; border-radius: 16px; box-shadow: 0 5px 18px #20304420; }
form { display: grid; gap: .7rem; }
label { display: grid; gap: .25rem; }
input, select, button { min-width: 0; padding: .45rem .65rem; border: 1px solid #a8bac8; border-radius: 7px; }
button { background: #e5eef2; color: #203044; }
button[aria-pressed="true"] { background: #00676c; color: white; }
.filters { display: flex; gap: .4rem; margin: 1rem 0; }
ul { padding: 0; list-style: none; }
.task { display: flex; gap: .5rem; align-items: center; flex-wrap: wrap; padding: .65rem; margin: .5rem 0;
  background: #f4f6fa; border-left: 5px solid #8194a1; border-radius: 5px; }
.task .text { flex: 1 1 120px; overflow-wrap: anywhere; }
.task input { width: 1.1rem; height: 1.1rem; }
.task.done .text { text-decoration: line-through; opacity: .65; }
.task.overdue { background: #ffe3e3; color: #8a1515; }
.task.low { border-color: #4d9e78; } .task.medium { border-color: #cb8c26; } .task.high { border-color: #c44242; }
.task small { flex-basis: 100%; }

.board-page { max-width: 1100px; margin: auto; }
#board { position: relative; height: 65vh; min-height: 350px; overflow: hidden; background: #dce7ee; border-radius: 12px; margin-top: 1rem; }
.note { position: absolute; width: min(175px, 45%); min-height: 125px; border-radius: 5px; padding: .5rem;
  box-shadow: 0 4px 12px #20304444; transform: rotate(var(--tilt)); }
.note header { display: flex; justify-content: space-between; align-items: center; }
.handle { cursor: grab; touch-action: none; background: transparent; border: 0; }
.note [contenteditable] { min-height: 70px; overflow-wrap: anywhere; padding: .3rem; }
```

**Output**

Completed tasks are struck through, overdue tasks are red, and priority is shown by the left border.


### Screenshots

![tasks.png](tasks.png)

![sticky-notes.png](sticky-notes.png)

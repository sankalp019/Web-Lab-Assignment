# Code answers and output

Persist the to-do list and quiz leaderboard with versioned keys. Remember the player, theme and weather cache. Show cache hits within ten minutes and count requests saved. Build a dated expense tracker with validated JSON import and export.

Open the HTML files through a local server. Screenshots below are browser captures. API and chat screenshots labelled fixture use simulated data.

## [app.js](app.js)

```js
let savedRequests = 0;
const statusLine = document.querySelector("#status");
const counter = document.querySelector("#counter");
function readCache(key) {
  try {
    const entry = JSON.parse(localStorage.getItem(key) || "null");
    const age = entry ? Date.now() - entry.time : Infinity;
    return age >= 0 && age < 600000 && entry.data?.current && entry.data?.daily ? entry.data : null;
  } catch { return null; }
}
document.querySelector("#weather-form").addEventListener("submit", async event => {
  event.preventDefault();
  const city = document.querySelector("#city").value.trim();
  const result = document.querySelector("#result");
  const button = event.currentTarget.querySelector("button");
  result.replaceChildren();
  if (!city) { statusLine.textContent = "Enter a city."; return; }
  const key = "web-lab:weather:v1:" + city.toLowerCase();
  const cached = readCache(key);
  button.disabled = true; statusLine.textContent = "Loading...";
  try {
    const data = cached || await fetchWeather(city);
    if (!data) { statusLine.textContent = "City not found."; return; }
    if (cached) { savedRequests += 2; statusLine.textContent = "Cached result."; }
    else {
      try { localStorage.setItem(key, JSON.stringify({ time: Date.now(), data })); }
      catch { console.warn("Weather could not be cached."); }
      statusLine.textContent = "Fresh result.";
    }
    result.append(weatherCard(data));
  } catch { statusLine.textContent = "Weather request failed. Check your connection."; }
  finally { button.disabled = false; counter.textContent = "Network requests saved this visit: " + savedRequests; }
});
```

**Output**

The first search shows Fresh result. Repeating within ten minutes shows Cached result and adds two saved requests.

## [index.html](index.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Storage Lab</title>
  <link rel="stylesheet" href="style.css">
  <script>
    try { document.documentElement.dataset.theme = localStorage.getItem("web-lab:theme:v1") || "light"; }
    catch { document.documentElement.dataset.theme = "light"; }
  </script>
</head>
<body>
  <main>
    <h1>Storage Lab</h1><button id="theme">Switch theme</button>
    <nav><a href="todo/index.html">Persistent to-do</a> · <a href="quiz/index.html">Persistent quiz</a>
    · <a href="tracker.html">Expense tracker</a> · <a href="weather.html">Weather cache</a></nav>
    <p>Tasks, scores, theme and sample weather results are saved on this browser origin.</p>
  </main>
  <script src="theme.js" defer></script>
</body>
</html>
```

**Output**

Storage Lab links to the persistent to-do, quiz, expense tracker and weather cache.

## [quiz/app.js](quiz/app.js)

```js
const questions = [
  ["What structures a web page?", ["CSS", "HTML", "SQL", "Git"], 1],
  ["Which property adds space inside a border?", ["margin", "gap", "padding", "outline"], 2],
  ["Which selector matches a class named card?", ["#card", ".card", "card", "*card"], 1],
  ["Which layout is two-dimensional?", ["Grid", "Float", "Inline", "Position"], 0],
  ["Which method selects the first matching element?", ["append", "querySelector", "fetch", "parse"], 1],
  ["What does JSON.parse return for valid object text?", ["A file", "A style", "A JavaScript value", "A URL"], 2],
  ["Which status means Not Found?", ["200", "301", "500", "404"], 3],
  ["Which storage normally survives a browser restart?", ["A local variable", "localStorage", "sessionStorage", "A timer"], 1]
];
const groups = {
  Faces: [["🙂","smile"],["😎","cool"],["🤓","nerd"],["😃","happy"]],
  Animals: [["🐱","cat"],["🐶","dog"],["🦊","fox"],["🐼","panda"]],
  Food: [["🍎","apple"],["🍕","pizza"],["🍓","strawberry"],["🍜","noodles"]]
};
const persistent = document.documentElement.dataset.persist === "true";
const boardKey = "web-lab:leaderboard:v1", playerKey = "web-lab:player:v1";
const $ = selector => document.querySelector(selector);
let board = readBoard(), index = 0, score = 0, streak = 0, seconds = 15;
let timer = null, advance = null, locked = true, screen = "start", deadline = 0;
let category = "Faces", emoji = "", lastId = null, audio = null;
function readBoard() {
  if (!persistent) return [];
  try {
    const data = JSON.parse(localStorage.getItem(boardKey) || "[]");
    return Array.isArray(data) ? data.filter(x => x && typeof x.name === "string" && Number.isFinite(x.score)) : [];
  } catch { return []; }
}
function saveBoard() {
  if (!persistent) return;
  try { localStorage.setItem(boardKey, JSON.stringify(board)); }
  catch { console.warn("Leaderboard could not be saved."); }
}
function showScreen(name) {
  screen = name;
  ["start", "quiz", "result"].forEach(s => { $("#" + s + "-screen").hidden = s !== name; });
}
function stopTimers() { clearInterval(timer); clearTimeout(advance); timer = null; advance = null; }
function beep(correct) {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    audio = audio || new Audio();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.frequency.value = correct ? 660 : 220;
    gain.gain.value = .035; oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(); oscillator.stop(audio.currentTime + .12);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  } catch { /* Sound is optional when the browser blocks audio. */ }
}
function startGame() {
  stopTimers(); index = 0; score = 0; streak = 0; lastId = null;
  seconds = Number($("#difficulty").value); showScreen("quiz"); showQuestion();
}
function showQuestion() {
  stopTimers(); locked = false;
  const [question, options] = questions[index];
  $("#progress").textContent = "Q" + (index + 1) + "/" + questions.length;
  $("#question").textContent = question; $("#feedback").textContent = "";
  $("#options").replaceChildren();
  options.forEach((option, i) => {
    const button = document.createElement("button");
    button.dataset.index = i; button.textContent = (i + 1) + ". " + option;
    $("#options").append(button);
  });
  deadline = Date.now() + seconds * 1000;
  $("#bar").max = seconds; updateClock();
  timer = setInterval(updateClock, 100);
}
function updateClock() {
  const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  $("#time").textContent = left + " seconds left";
  $("#bar").value = left;
  if (!left) answer(-1);
}
function answer(choice) {
  if (locked || screen !== "quiz") return;
  if (Date.now() >= deadline) choice = -1;
  locked = true; clearInterval(timer);
  const correct = questions[index][2], right = choice === correct;
  if (right) { streak++; score += (10 + Math.max(0, Math.ceil((deadline - Date.now()) / 1000))) * (streak >= 3 ? 2 : 1); }
  else streak = 0;
  $("#options").querySelectorAll("button").forEach((button, i) => {
    button.disabled = true;
    if (i === correct) button.classList.add("right");
    else if (i === choice) button.classList.add("wrong");
  });
  $("#feedback").textContent = choice === -1 ? "Time is up." : right ? "Correct! Score: " + score : "Incorrect.";
  if (choice !== -1) beep(right);
  advance = setTimeout(() => {
    index++;
    if (index < questions.length) showQuestion();
    else finishGame();
  }, 1000);
}
function finishGame() {
  stopTimers(); showScreen("result"); $("#score").textContent = "Final score: " + score;
  $("#save-score").disabled = false;
  if (persistent) {
    try {
      const player = JSON.parse(localStorage.getItem(playerKey) || "{}");
      emoji = typeof player.emoji === "string" ? player.emoji : "";
      $("#player").value = typeof player.name === "string" ? (player.name + " " + emoji).trim() : "";
    } catch { emoji = ""; }
  }
  $("#chosen").textContent = emoji ? "Selected: " + emoji : "";
  renderBoard();
}
function renderBoard() {
  const list = $("#leaderboard"); list.replaceChildren();
  const medals = ["🥇", "🥈", "🥉"];
  board.sort((a, b) => b.score - a.score);
  board.slice(0, 5).forEach((entry, i) => {
    const row = document.createElement("li");
    row.textContent = (medals[i] || "") + " " + (entry.emoji || "") + " " + entry.name + " — " + entry.score;
    row.classList.toggle("mine", entry.id === lastId && lastId !== null); list.append(row);
  });
}
function renderEmoji() {
  const tabs = $("#categories"), items = $("#emojis");
  tabs.replaceChildren(); items.replaceChildren();
  Object.keys(groups).forEach(name => {
    const button = document.createElement("button"); button.type = "button"; button.textContent = name;
    button.setAttribute("aria-pressed", String(name === category));
    button.addEventListener("click", () => { category = name; renderEmoji(); }); tabs.append(button);
  });
  const search = $("#emoji-search").value.trim().toLowerCase();
  groups[category].filter(([, name]) => name.includes(search)).forEach(([icon, name]) => {
    const button = document.createElement("button"); button.type = "button"; button.textContent = icon;
    button.setAttribute("aria-label", name);
    button.addEventListener("click", () => {
      const player = $("#player");
      const name = emoji && player.value.endsWith(emoji) ? player.value.slice(0, -emoji.length).trim() : player.value.trim();
      emoji = icon; player.value = (name + " " + icon).trim().slice(0, 30);
      $("#chosen").textContent = "Selected: " + icon; closePicker();
    });
    items.append(button);
  });
}
function closePicker() { $("#picker").hidden = true; $("#emoji-toggle").setAttribute("aria-expanded", "false"); }
$("#start").addEventListener("click", startGame);
$("#options").addEventListener("click", event => {
  const button = event.target.closest("button[data-index]");
  if (button) answer(Number(button.dataset.index));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closePicker();
  if (screen === "quiz" && /^[1-4]$/.test(event.key) && !event.repeat) answer(Number(event.key) - 1);
});
$("#emoji-toggle").addEventListener("click", () => {
  if (!$("#picker").hidden) { closePicker(); return; }
  $("#picker").hidden = false; $("#emoji-toggle").setAttribute("aria-expanded", "true"); renderEmoji();
});
$("#emoji-search").addEventListener("input", renderEmoji);
document.addEventListener("click", event => {
  if (!$("#picker").contains(event.target) && !$("#emoji-toggle").contains(event.target)) closePicker();
});
$("#score-form").addEventListener("submit", event => {
  event.preventDefault();
  const rawName = $("#player").value.trim();
  const name = emoji && rawName.endsWith(emoji) ? rawName.slice(0, -emoji.length).trim() : rawName;
  if (!name || $("#save-score").disabled) return;
  lastId = Date.now() + Math.random();
  board.push({ id: lastId, name, emoji, score });
  board.sort((a, b) => b.score - a.score); board = board.slice(0, 5); saveBoard();
  if (persistent) {
    try { localStorage.setItem(playerKey, JSON.stringify({ name, emoji })); }
    catch { console.warn("Player could not be saved."); }
  }
  $("#save-score").disabled = true; renderBoard(); closePicker();
});
$("#reset-board").addEventListener("click", () => {
  if (confirm("Delete all leaderboard scores?")) { board = []; saveBoard(); renderBoard(); }
});
$("#again").addEventListener("click", () => { stopTimers(); closePicker(); showScreen("start"); });
```

**Output**

The associated page responds to user actions and restores saved data where enabled.

## [quiz/index.html](quiz/index.html)

```html
<!doctype html>
<html lang="en" data-persist="true">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Web Basics Quiz</title>
  <link rel="stylesheet" href="style.css">

</head>
<body>
  <main class="quiz">
    <section id="start-screen">
      <h1>Web Basics Quiz</h1>
      <label>Difficulty <select id="difficulty"><option value="20">Easy</option><option value="15" selected>Medium</option><option value="8">Hard</option></select></label>
      <button id="start">Start quiz</button>
    </section>
    <section id="quiz-screen" hidden>
      <p id="progress"></p><p id="time" role="status"></p>
      <progress id="bar" max="15" value="15" aria-label="Time remaining"></progress>
      <h2 id="question"></h2><div id="options"></div><p id="feedback" role="status"></p>
    </section>
    <section id="result-screen" hidden>
      <h2>Results</h2><p id="score"></p>
      <form id="score-form">
        <label>Player name <input id="player" maxlength="30" required></label>
        <button type="button" id="emoji-toggle" aria-expanded="false">Choose emoji</button>
        <div id="picker" hidden>
          <div id="categories"></div><label>Search emoji <input id="emoji-search" type="search"></label>
          <div id="emojis"></div>
        </div>
        <p id="chosen"></p><button id="save-score">Save score</button>
      </form>
      <h3>Top 5</h3><ol id="leaderboard"></ol>
      <button id="reset-board">Reset leaderboard</button>
      <button id="again">Play again</button>
    </section>
  </main>
  <script src="app.js" defer></script>
</body>
</html>
```

**Output**

The page renders the controls and content defined above. Use the linked stylesheet and script in the same folder.

## [quiz/style.css](quiz/style.css)

```css
* { box-sizing: border-box; }
body { margin: 0; color: #203044; background: #f4f6fa; font: 16px/1.6 system-ui, sans-serif; }
img { max-width: 100%; }
button, input, select, textarea { font: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 3px solid #007d83; outline-offset: 3px; }
[hidden], .hidden { display: none !important; }

body { padding: 1rem; }
.quiz { max-width: 560px; margin: 2rem auto; background: white; padding: 1.5rem; border-radius: 16px; box-shadow: 0 5px 18px #20304420; }
button, input, select { padding: .5rem .75rem; border: 1px solid #a8bac8; border-radius: 7px; }
button { background: #e5eef2; color: #203044; margin: .2rem; }
button:disabled { cursor: default; }
progress { width: 100%; accent-color: #00676c; }
#options { display: grid; gap: .4rem; }
.right { background: #b7efd1; border-color: #207c49; }
.wrong { background: #ffd0d0; border-color: #a52424; }
.mine { background: #d4f1e9; font-weight: 700; }
#picker { padding: .5rem; border: 1px solid #a8bac8; border-radius: 8px; }
```

**Output**

The associated page uses these styles for layout, colours and responsive states.

## [style.css](style.css)

```css
* { box-sizing: border-box; }
body { margin: 0; color: #203044; background: #f4f6fa; font: 16px/1.6 system-ui, sans-serif; }
img { max-width: 100%; }
button, input, select, textarea { font: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 3px solid #007d83; outline-offset: 3px; }
[hidden], .hidden { display: none !important; }

body { padding: 1rem; } main { max-width: 1050px; margin: auto; }
section { background: white; border: 1px solid #c0d0d9; border-radius: 14px; padding: 1rem; margin: 1rem 0; }
form, .actions { display: flex; flex-wrap: wrap; align-items: end; gap: .6rem; }
label { display: grid; gap: .2rem; } input, button { padding: .5rem .7rem; border: 1px solid #a8bac8; border-radius: 7px; }
button { background: #e5eef2; color: #203044; } button:disabled { opacity: .55; cursor: default; }
.cards, #forecast { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr)); gap: .7rem; }
.result-card { background: #eaf1f3; border-radius: 10px; padding: .8rem; overflow-wrap: anywhere; }
.result-card img { width: 100%; max-width: 180px; }
.spinner { width: 40px; height: 40px; border: 4px solid #c0d0d9; border-top-color: #00676c; border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }

:root { --page: #f4f6fa; --surface: white; --ink: #203044; }
:root[data-theme="dark"] { --page: #172536; --surface: #243e50; --ink: #f3f6ff; color-scheme: dark; }
body { background: var(--page); color: var(--ink); }
section, .result-card { background: var(--surface); }
button { color: #203044; background: #e5eef2; }
```

**Output**

Light and dark palettes use CSS variables. The initial theme is applied before the page is painted.

## [theme.js](theme.js)

```js
document.querySelector("#theme").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("web-lab:theme:v1", root.dataset.theme); }
  catch { console.warn("Theme could not be saved."); }
});
```

**Output**

Switching themes changes the page and saves the choice. Reloading preserves the selection.

## [todo/app.js](todo/app.js)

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

The associated page responds to user actions and restores saved data where enabled.

## [todo/index.html](todo/index.html)

```html
<!doctype html>
<html lang="en" data-persist="true">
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
  </main>
  <script src="app.js" defer></script>
</body>
</html>
```

**Output**

The page renders the controls and content defined above. Use the linked stylesheet and script in the same folder.

## [todo/style.css](todo/style.css)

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
```

**Output**

The associated page uses these styles for layout, colours and responsive states.

## [tracker.html](tracker.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Expense tracker</title>
  <link rel="stylesheet" href="style.css">

</head>
<body>
  <main><h1>Expense Tracker</h1><a href="index.html">Storage Lab</a>
    <section><form id="entry-form">
      <label>Date <input id="date" type="date" required></label>
      <label>Description <input id="description" maxlength="80" required></label>
      <label>Amount (₹) <input id="amount" type="number" min="0.01" step="0.01" required></label>
      <button>Add expense</button>
    </form>
    <ul id="entries"></ul><p id="total"></p>
    <button id="export">Export JSON</button>
    <label>Import JSON <input id="import" type="file" accept=".json,application/json"></label>
    <p id="status" role="status"></p></section></main>
  <script src="tracker.js" defer></script>
</body>
</html>
```

**Output**

Enter a date, description and amount. The list shows the total and offers JSON import and export.

## [tracker.js](tracker.js)

```js
const key = "web-lab:expenses:v1";
const $ = selector => document.querySelector(selector);
function valid(item) {
  return item && typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    typeof item.description === "string" && item.description.length > 0 && item.description.length <= 80 &&
    Number.isSafeInteger(item.cents) && item.cents > 0 && item.cents <= 100000000;
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data.filter(valid) : [];
  } catch { return []; }
}
let entries = load();
function save() {
  try { localStorage.setItem(key, JSON.stringify(entries)); }
  catch { console.warn("Expenses could not be saved."); $("#status").textContent = "Storage unavailable."; }
}
function render() {
  $("#entries").replaceChildren();
  entries.forEach((entry, index) => {
    const li = document.createElement("li");
    li.textContent = entry.date + " · " + entry.description + " · ₹" + (entry.cents / 100).toFixed(2) + " ";
    const remove = document.createElement("button"); remove.textContent = "Remove"; remove.dataset.index = index;
    li.append(remove); $("#entries").append(li);
  });
  $("#total").textContent = "Total: ₹" + (entries.reduce((sum, entry) => sum + entry.cents, 0) / 100).toFixed(2);
}
$("#entry-form").addEventListener("submit", event => {
  event.preventDefault();
  const item = { date: $("#date").value, description: $("#description").value.trim(),
    cents: Math.round(Number($("#amount").value) * 100) };
  if (!valid(item)) { $("#status").textContent = "Enter a valid expense."; return; }
  entries.push(item); $("#entry-form").reset(); save(); render();
});
$("#entries").addEventListener("click", event => {
  if (event.target.matches("button[data-index]")) { entries.splice(Number(event.target.dataset.index), 1); save(); render(); }
});
$("#export").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" }));
  const link = document.createElement("a"); link.href = url; link.download = "expenses.json"; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$("#import").addEventListener("change", event => {
  const file = event.target.files[0]; if (!file) return;
  if (file.size > 1000000) { $("#status").textContent = "File is too large."; event.target.value = ""; return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data) || data.length > 5000 || !data.every(valid)) throw new Error();
      if (confirm("Replace current expenses with imported entries?")) { entries = data; save(); render(); $("#status").textContent = "Import complete."; }
    } catch { $("#status").textContent = "Invalid expense file."; }
    event.target.value = "";
  };
  reader.onerror = () => { $("#status").textContent = "Could not read file."; event.target.value = ""; };
  reader.readAsText(file);
});
render();
```

**Output**

Adding Notebook for ₹40.00 shows Total: ₹40.00. Import validates the file and asks before replacing entries.

## [weather.html](weather.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Weather cache</title>
  <link rel="stylesheet" href="style.css">
  <script src="weather.js" defer></script>
</head>
<body>
  <main><h1>Weather Cache</h1><a href="index.html">Storage Lab</a>
    <section><form id="weather-form"><label>City <input id="city" placeholder="Jaipur"></label><button>Search</button></form>
    <p id="status" role="status"></p><div id="result"></div><p id="counter"></p></section>
  </main>
  <script src="app.js" defer></script>
</body>
</html>
```

**Output**

A city search shows a weather card, five-day forecast and the number of requests saved.

## [weather.js](weather.js)

```js
async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}
function weatherCondition(code) {
  if (code === 0) return ["☀️", "Clear"];
  if ([1, 2, 3].includes(code)) return ["☁️", "Cloudy"];
  if ([45, 48].includes(code)) return ["🌫️", "Fog"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["❄️", "Snow"];
  if ([95, 96, 99].includes(code)) return ["⛈️", "Thunderstorm"];
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["🌧️", "Rain"];
  return ["❔", "Unknown"];
}
async function fetchWeather(city) {
  const places = await getJSON("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(city) + "&count=1&language=en");
  if (!places.results?.length) return null;
  const place = places.results[0];
  const url = "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude +
    "&longitude=" + place.longitude + "&current=temperature_2m,wind_speed_10m,weather_code" +
    "&daily=temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto";
  const weather = await getJSON(url);
  return { name: place.name, country: place.country || "", current: weather.current, daily: weather.daily };
}
function weatherCard(data) {
  const card = document.createElement("article"); card.className = "result-card";
  const title = document.createElement("h3"); title.textContent = data.name + ", " + data.country;
  const [icon, condition] = weatherCondition(data.current.weather_code);
  const detail = document.createElement("p");
  detail.textContent = icon + " " + condition + " · " + data.current.temperature_2m + "°C · Wind " + data.current.wind_speed_10m + " km/h";
  const days = document.createElement("div"); days.id = "forecast";
  data.daily.time.slice(0, 5).forEach((date, i) => {
    const day = document.createElement("div"); day.className = "result-card";
    const weekday = new Date(date + "T12:00:00").toLocaleDateString(undefined, { weekday: "short" });
    day.textContent = weekday + ": " + data.daily.temperature_2m_min[i] + "–" + data.daily.temperature_2m_max[i] + "°C";
    days.append(day);
  });
  card.append(title, detail, days); return card;
}
```

**Output**

The weather helper produces a city card from geocoding and forecast responses.


### Screenshots

![persistent-todo.png](persistent-todo.png)

![tracker.png](tracker.png)

![dark-theme.png](dark-theme.png)

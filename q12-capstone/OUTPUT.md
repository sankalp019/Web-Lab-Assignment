# Code answers and output

Finish a mobile-friendly Study Desk app and add a chat widget. Implement a POST-only serverless endpoint with server-side credentials, input and output limits, safe errors and a useful study role. Include deployment instructions and safety checks.

Open the HTML files through a local server. Screenshots below are browser captures. API and chat screenshots labelled fixture use simulated data.

## [api/chat.mjs](api/chat.mjs)

```mjs
// Enable only after configuring host-level rate limits and a spending cap.
const requests = new Map();
const windowMs = 60000;
function json(body, status = 200, extra = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extra } });
}
function limited(request) {
  // Best-effort per-instance protection. The host must enforce a shared limit.
  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const now = Date.now();
  for (const [key, entry] of requests) if (now - entry.start >= windowMs) requests.delete(key);
  const entry = requests.get(ip) || { start: now, count: 0 };
  if (entry.count >= 10 || (!requests.has(ip) && requests.size >= 1000)) return true;
  entry.count++; requests.set(ip, entry); return false;
}
async function readBody(request) {
  if (!request.body) throw new Error("Missing body");
  const reader = request.body.getReader(), chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4096) { await reader.cancel(); throw new Error("Body too large"); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size); let offset = 0;
  chunks.forEach(chunk => { bytes.set(chunk, offset); offset += chunk.length; });
  return JSON.parse(new TextDecoder().decode(bytes));
}
export default {
  async fetch(request) {
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
    let body;
    try { body = await readBody(request); }
    catch { return json({ error: "Invalid request." }, 400); }
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 500) return json({ error: "Enter 1–500 characters." }, 400);
    if (process.env.ENABLE_AI_CHAT !== "true" || !process.env.ANTHROPIC_API_KEY || !process.env.ANTHROPIC_MODEL)
      return json({ error: "Chat is not configured." }, 503);
    if (limited(request)) return json({ error: "Too many requests." }, 429, { "Retry-After": "60" });
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL, max_tokens: 180,
          system: "You are a friendly study helper for a task app. Give concise, practical study advice in at most three sentences.",
          messages: [{ role: "user", content: message }] }),
        signal: AbortSignal.timeout(20000)
      });
      if (!response.ok) return json({ error: "Helper unavailable." }, 502);
      const data = await response.json();
      const reply = Array.isArray(data.content) ? data.content.filter(block => block.type === "text")
        .map(block => block.text).join("\n").trim() : "";
      return reply ? json({ reply }) : json({ error: "Helper unavailable." }, 502);
    } catch { return json({ error: "Helper unavailable." }, 502); }
  }
};
```

**Output**

GET returns 405; missing or oversized messages return 400. Without configuration, a valid request returns 503. A configured provider response is reduced to reply text.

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

Tasks can be added, completed, filtered and edited. They remain after a reload.

## [chat.js](chat.js)

```js
const $chat = selector => document.querySelector(selector);
const chatKey = "web-lab:chat:v1";
let history = [], sent = 0, pending = null;
try {
  const saved = JSON.parse(localStorage.getItem(chatKey) || "[]");
  if (Array.isArray(saved)) history = saved.filter(x => x && ["user", "assistant"].includes(x.role) &&
    typeof x.text === "string").slice(-40);
} catch { history = []; }
function saveChat() {
  try { localStorage.setItem(chatKey, JSON.stringify(history.slice(-40))); }
  catch { console.warn("Chat history could not be saved."); }
}
function renderChat() {
  const area = $chat("#messages"); area.replaceChildren();
  history.forEach(message => {
    const bubble = document.createElement("p"); bubble.className = "bubble " + message.role;
    bubble.textContent = message.text; area.append(bubble);
  });
  area.scrollTop = area.scrollHeight;
}
function toggleChat(open) {
  $chat("#chat-panel").hidden = !open;
  $chat("#chat-toggle").setAttribute("aria-expanded", String(open));
  if (open) $chat("#message").focus();
}
async function sendMessage(value) {
  const text = value.trim();
  if (!text || text.length > 500 || pending) return;
  if (sent >= 10) { history.push({ role: "assistant", text: "Session message limit reached. Reload to start a new session." }); renderChat(); return; }
  sent++; history.push({ role: "user", text }); saveChat(); renderChat();
  $chat("#message").value = ""; $chat("#send").disabled = true; $chat("#typing").hidden = false;
  const controller = new AbortController(); pending = controller;
  try {
    const response = await fetch("./api/chat", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }), signal: controller.signal });
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (typeof data.reply !== "string") throw new Error();
    if (!controller.signal.aborted) history.push({ role: "assistant", text: data.reply });
  } catch {
    if (!controller.signal.aborted) history.push({ role: "assistant", text: "The helper is unavailable. Please try again later." });
  } finally {
    if (pending === controller) {
      pending = null; $chat("#send").disabled = false; $chat("#typing").hidden = true; saveChat(); renderChat();
    }
  }
}
$chat("#chat-toggle").addEventListener("click", () => toggleChat($chat("#chat-panel").hidden));
$chat("#chat-form").addEventListener("submit", event => { event.preventDefault(); sendMessage($chat("#message").value); });
$chat("#quick").addEventListener("click", event => {
  const button = event.target.closest("[data-question]"); if (button) sendMessage(button.dataset.question);
});
$chat("#chat-clear").addEventListener("click", () => {
  if (pending) { pending.abort(); pending = null; }
  history = []; saveChat(); renderChat(); $chat("#send").disabled = false; $chat("#typing").hidden = true;
});
document.addEventListener("keydown", event => { if (event.key === "Escape" && !$chat("#chat-panel").hidden) {
  toggleChat(false); $chat("#chat-toggle").focus();
} });
renderChat();
```

**Output**

The widget opens, sends a message, shows Typing and displays a reply. The screenshot uses a simulated reply.

## [index.html](index.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Study Desk</title>
  <link rel="stylesheet" href="style.css">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <script src="chat.js" defer></script>
</head>
<body>
  <main class="app">
    <h1>Study Desk</h1><p>Plan your study tasks and ask the helper for guidance.</p>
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
  <button id="chat-toggle" aria-expanded="false" aria-controls="chat-panel" aria-label="Toggle study chat">Chat</button>
  <aside id="chat-panel" aria-label="Study helper" hidden>
    <header><strong>Study helper</strong><button id="chat-clear" type="button">Clear chat</button></header>
    <div id="messages" role="log" aria-live="polite"></div>
    <p id="typing" hidden>Typing...</p>
    <div id="quick"><button type="button" data-question="How should I prioritise tasks?">Prioritise tasks</button>
      <button type="button" data-question="Suggest a short study routine.">Study routine</button></div>
    <form id="chat-form"><label>Message <input id="message" maxlength="500" required autocomplete="off"></label>
      <button id="send">Send</button></form>
    <small>Messages are saved in this browser. Avoid sharing secrets.</small>
  </aside>
</body>
</html>
```

**Output**

Study Desk displays a persistent task list and a floating chat button.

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

#chat-toggle { position: fixed; right: 1rem; bottom: 1rem; border-radius: 50%; width: 56px; height: 56px;
  background: #00676c; color: white; z-index: 10; }
#chat-panel { position: fixed; right: 1rem; bottom: 5rem; width: min(360px, calc(100vw - 2rem));
  max-height: min(75dvh, 650px); overflow: auto; background: white; border: 1px solid #a8bac8;
  border-radius: 14px; padding: .8rem; box-shadow: 0 5px 20px #20304444; z-index: 10; }
#chat-panel header { display: flex; justify-content: space-between; align-items: center; }
#messages { max-height: 32dvh; min-height: 90px; overflow: auto; display: flex; flex-direction: column; gap: .5rem; }
.bubble { margin: 0; padding: .5rem .7rem; border-radius: 10px; max-width: 90%; overflow-wrap: anywhere; }
.user { align-self: flex-end; background: #d4f1e9; } .assistant { align-self: flex-start; background: #e5eef2; }
#quick { display: flex; flex-wrap: wrap; }
@media (max-width: 400px) { #chat-panel { right: .5rem; width: calc(100vw - 1rem); bottom: 4.5rem; } }
```

**Output**

The chat panel fits a 375px screen and uses distinct user and helper bubbles.

## [test-chat.mjs](test-chat.mjs)

```mjs
import test from "node:test";
import assert from "node:assert/strict";
import handler from "./api/chat.mjs";

const request = (body, method = "POST") => new Request("https://example.test/api/chat", {
  method,
  ...(method === "POST" ? { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } } : {})
});

test("rejects non-POST requests", async () => {
  const response = await handler.fetch(request(null, "GET"));
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("Allow"), "POST");
});

test("rejects missing, blank and oversized messages", async () => {
  for (const body of [{}, { message: "   " }, { message: "x".repeat(501) }]) {
    assert.equal((await handler.fetch(request(body))).status, 400);
  }
  const oversized = new Request("https://example.test/api/chat", { method: "POST", body: "x".repeat(5000) });
  assert.equal((await handler.fetch(oversized)).status, 400);
});

test("returns a safe unavailable response when not configured", async () => {
  const previous = process.env.ENABLE_AI_CHAT;
  try {
    process.env.ENABLE_AI_CHAT = "false";
    assert.equal((await handler.fetch(request({ message: "Study tips?" }))).status, 503);
  } finally {
    if (previous === undefined) delete process.env.ENABLE_AI_CHAT;
    else process.env.ENABLE_AI_CHAT = previous;
  }
});

test("handles a simulated provider reply and failure without exposing details", async () => {
  const previous = { ...process.env };
  const originalFetch = globalThis.fetch;
  try {
    process.env.ENABLE_AI_CHAT = "true";
    process.env.ANTHROPIC_API_KEY = "test-only";
    process.env.ANTHROPIC_MODEL = "test-model";
    globalThis.fetch = async (_url, options) => {
      assert.equal(JSON.parse(options.body).max_tokens, 180);
      return Response.json({ content: [{ type: "text", text: "Start small." }] });
    };
    const success = await handler.fetch(request({ message: "Study tips?" }));
    assert.deepEqual(await success.json(), { reply: "Start small." });
    globalThis.fetch = async () => new Response("private provider detail", { status: 500 });
    const failure = await handler.fetch(request({ message: "Study tips?" }));
    assert.equal(failure.status, 502);
    assert.deepEqual(await failure.json(), { error: "Helper unavailable." });
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of ["ENABLE_AI_CHAT", "ANTHROPIC_API_KEY", "ANTHROPIC_MODEL"]) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});
```

**Output**

Four Node tests pass using a simulated provider. No paid API request is made.


### Screenshots

![chat-fixture-desktop.png](chat-fixture-desktop.png)

![chat-fixture-phone.png](chat-fixture-phone.png)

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

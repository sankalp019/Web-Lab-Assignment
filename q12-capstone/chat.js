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

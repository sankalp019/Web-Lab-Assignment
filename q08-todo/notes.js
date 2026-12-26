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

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

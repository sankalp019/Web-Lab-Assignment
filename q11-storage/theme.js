document.querySelector("#theme").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("web-lab:theme:v1", root.dataset.theme); }
  catch { console.warn("Theme could not be saved."); }
});

const $ = selector => document.querySelector(selector);
const pokemonBase = "https://pokeapi.co/api/v2/pokemon/";
const typeColors = { electric: "#fff0a5", fire: "#ffd2a8", water: "#c3e3ff", grass: "#d2f4bc",
  poison: "#e8c9f4", psychic: "#ffcde1", normal: "#e5e6df", flying: "#dcd8ff" };
let page = 0, searchVersion = 0, browseVersion = 0, weatherVersion = 0;
function loading(target) {
  target.replaceChildren();
  const spinner = document.createElement("div"); spinner.className = "spinner";
  spinner.setAttribute("aria-label", "Loading"); target.append(spinner);
}
function pokemonCard(pokemon, compact = false) {
  const card = document.createElement("article"); card.className = "result-card";
  const firstType = pokemon.types[0]?.type.name;
  card.style.background = typeColors[firstType] || "#eaf1f3";
  const image = document.createElement("img");
  image.src = pokemon.sprites.other?.["official-artwork"]?.front_default || pokemon.sprites.front_default || "";
  image.alt = pokemon.name + " artwork"; image.loading = "lazy";
  const title = document.createElement("h3"); title.textContent = "#" + pokemon.id + " " + pokemon.name;
  const types = document.createElement("p"); types.textContent = pokemon.types.map(t => t.type.name).join(", ");
  card.append(image, title, types);
  if (!compact) pokemon.stats.forEach(stat => {
    const row = document.createElement("p"); row.textContent = stat.stat.name + ": " + stat.base_stat;
    const bar = document.createElement("progress"); bar.max = 255; bar.value = stat.base_stat;
    bar.setAttribute("aria-label", stat.stat.name); card.append(row, bar);
  });
  return card;
}
$("#pokemon-form").addEventListener("submit", async event => {
  event.preventDefault();
  const name = $("#pokemon-name").value.trim().toLowerCase().replace(/\s+/g, "-");
  const version = ++searchVersion;
  $("#pokemon-card").replaceChildren();
  if (!name) { $("#pokemon-status").textContent = "Enter a Pokémon name."; return; }
  loading($("#pokemon-status"));
  try {
    const response = await fetch(pokemonBase + encodeURIComponent(name));
    if (response.status === 404) throw new Error("not-found");
    if (!response.ok) throw new Error("request");
    const pokemon = await response.json();
    if (version !== searchVersion) return;
    $("#pokemon-status").replaceChildren(); $("#pokemon-card").append(pokemonCard(pokemon));
  } catch (error) {
    if (version === searchVersion) $("#pokemon-status").textContent =
      error.message === "not-found" ? "Pokémon not found." : "Something went wrong. Try again.";
  }
});
async function fetchBatch(offset, parallel = true) {
  const list = await getJSON(pokemonBase + "?limit=12&offset=" + offset);
  if (parallel) return Promise.all(list.results.map(item => getJSON(item.url)));
  const results = [];
  for (const item of list.results) results.push(await getJSON(item.url));
  return results;
}
async function browse() {
  const version = ++browseVersion;
  $("#previous").disabled = true; $("#next").disabled = true;
  loading($("#pokemon-grid")); $("#page-label").textContent = "Page " + (page + 1);
  try {
    const batch = await fetchBatch(page * 12);
    if (version !== browseVersion) return;
    $("#pokemon-grid").replaceChildren(...batch.map(p => pokemonCard(p, true)));
    $("#next").disabled = batch.length < 12;
  } catch {
    if (version === browseVersion) {
      $("#pokemon-grid").textContent = "Could not load the page. Try Next or Previous.";
      $("#next").disabled = false;
    }
  } finally { if (version === browseVersion) $("#previous").disabled = page === 0; }
}
$("#previous").addEventListener("click", () => { if (page > 0) { page--; browse(); } });
$("#next").addEventListener("click", () => { page++; browse(); });
$("#timing").addEventListener("click", async () => {
  const button = $("#timing"); button.disabled = true;
  $("#timing-result").textContent = "Measuring requests...";
  try {
    let start = performance.now(); await fetchBatch(0, false); const sequential = performance.now() - start;
    start = performance.now(); await fetchBatch(0, true); const parallel = performance.now() - start;
    $("#timing-result").textContent = "Sequential: " + Math.round(sequential) + " ms · Parallel: " + Math.round(parallel) + " ms";
  } catch { $("#timing-result").textContent = "Timing test failed. Check your connection."; }
  finally { button.disabled = false; }
});
$("#weather-form").addEventListener("submit", async event => {
  event.preventDefault();
  const version = ++weatherVersion;
  const cities = [$("#city").value.trim(), $("#compare").value.trim()].filter(Boolean);
  $("#weather-results").replaceChildren();
  if (!$("#city").value.trim()) { $("#weather-status").textContent = "Enter a city."; return; }
  loading($("#weather-status"));
  try {
    const results = await Promise.all(cities.map(fetchWeather));
    if (version !== weatherVersion) return;
    $("#weather-status").textContent = results.includes(null) ? "City not found." : "";
    $("#weather-results").append(...results.filter(Boolean).map(weatherCard));
  } catch {
    if (version === weatherVersion) $("#weather-status").textContent = navigator.onLine ? "Weather request failed." : "No internet connection.";
  }
});
browse();

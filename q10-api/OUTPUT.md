# Code answers and output

Build a Pokémon search and paginated browser with artwork, types and six stats. Fetch 12 details in parallel and compare with sequential timing. Build a two-step weather search with current conditions, five forecast days, error states and side-by-side city comparison.

Open the HTML files through a local server. Screenshots below are browser captures. API and chat screenshots labelled fixture use simulated data.

## [app.js](app.js)

```js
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
```

**Output**

Search shows a card and stat bars, or a friendly not-found message. Next and Previous page through batches of 12. Timing is measured when requested.

## [index.html](index.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>API Lab</title>
  <link rel="stylesheet" href="style.css">
  <script src="weather.js" defer></script>
</head>
<body>
  <main><h1>API Lab</h1>
    <section><h2>Pokémon browser</h2>
      <form id="pokemon-form"><label>Name <input id="pokemon-name" placeholder="Pikachu"></label><button>Search</button></form>
      <div id="pokemon-status" role="status"></div><div id="pokemon-card"></div>
      <h3>Browse</h3><div class="actions"><button id="previous" disabled>Previous</button>
      <button id="next">Next</button><button id="timing">Compare request timing</button></div>
      <p id="page-label">Page 1</p><div id="pokemon-grid" class="cards"></div><p id="timing-result" role="status"></p>
    </section>
    <section><h2>Weather search</h2>
      <form id="weather-form"><label>City <input id="city" placeholder="Jaipur"></label>
      <label>Compare city (optional) <input id="compare" placeholder="Delhi"></label><button>Search weather</button></form>
      <p id="weather-status" role="status"></p><div id="weather-results" class="cards"></div>
    </section>
  </main>
  <script src="app.js" defer></script>
</body>
</html>
```

**Output**

Pokémon search and browsing plus a weather comparison form. The screenshot uses simulated API data.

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
```

**Output**

Responsive result cards and a loading spinner appear while requests run.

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

Geocoding results are followed by a forecast request. Weather cards show temperature, wind, condition and five daily ranges.


### Screenshots

![fixture-demo.png](fixture-demo.png)

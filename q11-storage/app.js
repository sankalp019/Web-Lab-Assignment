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

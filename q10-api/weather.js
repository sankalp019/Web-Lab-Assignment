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

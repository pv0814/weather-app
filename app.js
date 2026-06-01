// ============================================================
// SkyWatch Weather App
// Uses OpenWeatherMap API - Free tier
// Get your free API key at: https://openweathermap.org/api
// ============================================================

const API_KEY = '1365d785269a35e7293aee1ab546abe0'; // 🔑 Replace with your free API key from openweathermap.org
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// ---- DOM refs ----
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');

// ---- Stars ----
function createStars() {
  const container = document.getElementById('stars');
  for (let i = 0; i < 80; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      --d: ${2 + Math.random() * 4}s;
      opacity: ${Math.random()};
      width: ${Math.random() > 0.7 ? 3 : 2}px;
      height: ${Math.random() > 0.7 ? 3 : 2}px;
    `;
    container.appendChild(star);
  }
}

// ---- Clock ----
function updateClock() {
  const now = new Date();
  const opts = { weekday: 'short', month: 'short', day: 'numeric' };
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  document.getElementById('datetime').innerHTML = `${now.toLocaleDateString('en-US', opts)}<br>${time}`;
}

// ---- Weather Icons ----
function getWeatherEmoji(code) {
  if (code >= 200 && code < 300) return '⛈️';
  if (code >= 300 && code < 400) return '🌧️';
  if (code >= 500 && code < 600) return '🌧️';
  if (code >= 600 && code < 700) return '❄️';
  if (code >= 700 && code < 800) return '🌫️';
  if (code === 800) return '☀️';
  if (code === 801) return '🌤️';
  if (code === 802) return '⛅';
  if (code >= 803) return '☁️';
  return '🌡️';
}

// ---- Tips ----
function getWeatherTip(code, temp) {
  if (temp > 35) return '🥵 It\'s very hot! Drink plenty of water, wear light clothing, and avoid going out during peak afternoon hours.';
  if (temp < 10) return '🧥 It\'s cold outside! Wear warm layers and a jacket. Don\'t forget gloves if you\'re heading out!';
  if (code >= 200 && code < 300) return '⛈️ Thunderstorm alert! Stay indoors, avoid open fields and tall trees. Unplug electronics.';
  if (code >= 500 && code < 600) return '☔ Rainy day! Carry an umbrella and be careful on wet roads. Great day for a hot drink!';
  if (code >= 600 && code < 700) return '❄️ Snow expected! Drive carefully, roads may be slippery. Wear waterproof boots!';
  if (code >= 700 && code < 800) return '🌫️ Poor visibility due to fog or haze. Drive slowly and use fog lights if available.';
  if (code === 800) return '😎 Clear sunny skies! Perfect day to go outside. Don\'t forget sunscreen!';
  return '🌤️ Weather looks decent! A comfortable day to step out. Enjoy!';
}

// ---- Format Time ----
function formatTime(unix, offset) {
  const d = new Date((unix + offset) * 1000);
  return d.toUTCString().slice(17, 22);
}

// ---- Days ----
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ---- DEMO MODE (when no API key) ----
function getDemoData(city) {
  const cities = {
    default: {
      name: city || 'Demo City', country: 'IN',
      temp: 28, feels: 31, desc: 'partly cloudy', code: 802,
      humidity: 72, wind: 18, visibility: 9, pressure: 1012,
      sunrise: '06:15', sunset: '18:45',
      forecast: [
        { day: 'Today', icon: '⛅', high: 28, low: 22 },
        { day: 'Tue', icon: '🌧️', high: 25, low: 20 },
        { day: 'Wed', icon: '☀️', high: 31, low: 23 },
        { day: 'Thu', icon: '⛈️', high: 24, low: 19 },
        { day: 'Fri', icon: '🌤️', high: 29, low: 21 },
      ],
      hourly: [
        { time: 'Now', icon: '⛅', temp: 28 },
        { time: '3 PM', icon: '☀️', temp: 30 },
        { time: '6 PM', icon: '🌤️', temp: 27 },
        { time: '9 PM', icon: '🌙', temp: 24 },
        { time: '12 AM', icon: '🌙', temp: 22 },
        { time: '3 AM', icon: '🌙', temp: 21 },
      ]
    }
  };
  return cities.default;
}

// ---- Render Demo ----
function renderDemo(city) {
  const d = getDemoData(city);
  document.getElementById('cityName').textContent = d.name;
  document.getElementById('countryName').textContent = `🇮🇳 ${d.country} — Demo Mode`;
  document.getElementById('weatherIcon').textContent = '⛅';
  document.getElementById('temperature').textContent = `${d.temp}°C`;
  document.getElementById('weatherDesc').textContent = d.desc;
  document.getElementById('feelsLike').textContent = `Feels like ${d.feels}°C`;
  document.getElementById('humidity').textContent = `${d.humidity}%`;
  document.getElementById('wind').textContent = `${d.wind} km/h`;
  document.getElementById('visibility').textContent = `${d.visibility} km`;
  document.getElementById('pressure').textContent = `${d.pressure} hPa`;
  document.getElementById('sunrise').textContent = d.sunrise;
  document.getElementById('sunset').textContent = d.sunset;

  // Forecast
  const fr = document.getElementById('forecastRow');
  fr.innerHTML = d.forecast.map(f => `
    <div class="forecast-day">
      <div class="f-day">${f.day}</div>
      <div class="f-icon">${f.icon}</div>
      <div class="f-high">${f.high}°</div>
      <div class="f-low">${f.low}°</div>
    </div>
  `).join('');

  // Hourly
  const hr = document.getElementById('hourlyRow');
  hr.innerHTML = d.hourly.map(h => `
    <div class="hour-card">
      <div class="h-time">${h.time}</div>
      <div class="h-icon">${h.icon}</div>
      <div class="h-temp">${h.temp}°</div>
    </div>
  `).join('');

  document.getElementById('tipText').textContent = getWeatherTip(802, 28);
}

// ---- Load Weather from API ----
async function loadWeather(city) {
  if (API_KEY === 'YOUR_API_KEY_HERE') {
    renderDemo(city);
    document.getElementById('tipText').textContent =
      '🔑 To get real weather data, open app.js and replace YOUR_API_KEY_HERE with your free key from openweathermap.org';
    return;
  }

  const card = document.getElementById('mainCard');
  card.classList.add('loading');
  document.getElementById('weatherIcon').textContent = '🔄';

  try {
    // Current weather
    const res = await fetch(`${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Unable to load weather');

    const code = data.weather[0].id;
    document.getElementById('cityName').textContent = data.name;
    document.getElementById('countryName').textContent = `🌍 ${data.sys.country}`;
    document.getElementById('weatherIcon').textContent = getWeatherEmoji(code);
    document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById('weatherDesc').textContent = data.weather[0].description;
    document.getElementById('feelsLike').textContent = `Feels like ${Math.round(data.main.feels_like)}°C`;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('wind').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    document.getElementById('sunrise').textContent = formatTime(data.sys.sunrise, data.timezone);
    document.getElementById('sunset').textContent = formatTime(data.sys.sunset, data.timezone);
    document.getElementById('tipText').textContent = getWeatherTip(code, data.main.temp);

    // 5-day forecast
    const fRes = await fetch(`${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    const fData = await fRes.json();

    const dailyMap = {};
    fData.list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const day = DAYS[date.getDay()];
      if (!dailyMap[day]) dailyMap[day] = { temps: [], icon: getWeatherEmoji(item.weather[0].id) };
      dailyMap[day].temps.push(item.main.temp);
    });

    const fr = document.getElementById('forecastRow');
    fr.innerHTML = Object.entries(dailyMap).slice(0, 5).map(([day, v]) => `
      <div class="forecast-day">
        <div class="f-day">${day}</div>
        <div class="f-icon">${v.icon}</div>
        <div class="f-high">${Math.round(Math.max(...v.temps))}°</div>
        <div class="f-low">${Math.round(Math.min(...v.temps))}°</div>
      </div>
    `).join('');

    // Hourly (next 6 slots)
    const hr = document.getElementById('hourlyRow');
    hr.innerHTML = fData.list.slice(0, 6).map(item => {
      const t = new Date(item.dt * 1000);
      return `
        <div class="hour-card">
          <div class="h-time">${t.getHours()}:00</div>
          <div class="h-icon">${getWeatherEmoji(item.weather[0].id)}</div>
          <div class="h-temp">${Math.round(item.main.temp)}°</div>
        </div>
      `;
    }).join('');

  } catch (e) {
    document.getElementById('cityName').textContent = 'City Not Found';
    document.getElementById('weatherDesc').textContent = e.message;
    document.getElementById('weatherIcon').textContent = '❓';
    document.getElementById('temperature').textContent = '--°';
  }

  card.classList.remove('loading');
}

// ---- Events ----
searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (city) loadWeather(city);
});

cityInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const city = cityInput.value.trim();
    if (city) loadWeather(city);
  }
});

// ---- Init ----
createStars();
updateClock();
setInterval(updateClock, 1000);
loadWeather('Hyderabad'); // Default city

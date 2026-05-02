document.addEventListener('DOMContentLoaded', () => {
  const searchForm = document.getElementById('search-form');
  const cityInput = document.getElementById('city-input');
  
  const weatherCard = document.getElementById('weather-card');
  const loadingState = document.getElementById('loading-state');
  const errorState = document.getElementById('error-state');
  const errorMessage = document.getElementById('error-message');

  // Weather display elements
  const temperatureEl = document.getElementById('temperature');
  const conditionEl = document.getElementById('condition');
  const locationNameEl = document.getElementById('location-name');
  const humidityEl = document.getElementById('humidity');
  const windSpeedEl = document.getElementById('wind-speed');
  const apparentTempEl = document.getElementById('apparent-temp');
  const weatherIconEl = document.getElementById('weather-icon');

  // WMO Weather interpretation codes mapping to FontAwesome icons
  const weatherCodes = {
    0: { text: 'Clear sky', icon: 'fa-sun' },
    1: { text: 'Mainly clear', icon: 'fa-sun' },
    2: { text: 'Partly cloudy', icon: 'fa-cloud-sun' },
    3: { text: 'Overcast', icon: 'fa-cloud' },
    45: { text: 'Fog', icon: 'fa-smog' },
    48: { text: 'Depositing rime fog', icon: 'fa-smog' },
    51: { text: 'Light drizzle', icon: 'fa-cloud-rain' },
    53: { text: 'Moderate drizzle', icon: 'fa-cloud-rain' },
    55: { text: 'Dense drizzle', icon: 'fa-cloud-rain' },
    56: { text: 'Light freezing drizzle', icon: 'fa-cloud-rain' },
    57: { text: 'Dense freezing drizzle', icon: 'fa-cloud-rain' },
    61: { text: 'Slight rain', icon: 'fa-cloud-showers-heavy' },
    63: { text: 'Moderate rain', icon: 'fa-cloud-showers-heavy' },
    65: { text: 'Heavy rain', icon: 'fa-cloud-showers-heavy' },
    66: { text: 'Light freezing rain', icon: 'fa-cloud-showers-heavy' },
    67: { text: 'Heavy freezing rain', icon: 'fa-cloud-showers-heavy' },
    71: { text: 'Slight snow fall', icon: 'fa-snowflake' },
    73: { text: 'Moderate snow fall', icon: 'fa-snowflake' },
    75: { text: 'Heavy snow fall', icon: 'fa-snowflake' },
    77: { text: 'Snow grains', icon: 'fa-snowflake' },
    80: { text: 'Slight rain showers', icon: 'fa-cloud-rain' },
    81: { text: 'Moderate rain showers', icon: 'fa-cloud-showers-heavy' },
    82: { text: 'Violent rain showers', icon: 'fa-cloud-showers-heavy' },
    85: { text: 'Slight snow showers', icon: 'fa-snowflake' },
    86: { text: 'Heavy snow showers', icon: 'fa-snowflake' },
    95: { text: 'Thunderstorm', icon: 'fa-cloud-bolt' },
    96: { text: 'Thunderstorm with slight hail', icon: 'fa-cloud-bolt' },
    99: { text: 'Thunderstorm with heavy hail', icon: 'fa-cloud-bolt' },
  };

  searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const city = cityInput.value.trim();
    
    if (!city) return;
    
    // UI state transitions
    hideAll();
    loadingState.classList.remove('hidden');

    try {
      // Fetch data from our custom Flask backend instead of directly from Open-Meteo
      const response = await fetch(`http://127.0.0.1:5001/api/weather?city=${encodeURIComponent(city)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch weather data.');
      }

      // The backend returns a combined object with 'current' and 'location'
      updateUI(data.current, data.location.name, data.location.country);

    } catch (error) {
      showError(error.message);
    }
  });

  function updateUI(current, cityName, countryName) {
    // Update data
    temperatureEl.textContent = Math.round(current.temperature_2m);
    locationNameEl.textContent = `${cityName}, ${countryName}`;
    humidityEl.textContent = `${current.relative_humidity_2m}%`;
    windSpeedEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    apparentTempEl.textContent = `${Math.round(current.apparent_temperature)}°C`;

    // Map weather code
    const weatherInfo = weatherCodes[current.weather_code] || { text: 'Unknown', icon: 'fa-cloud' };
    conditionEl.textContent = weatherInfo.text;
    
    // Update icon class
    weatherIconEl.className = `fa-solid ${weatherInfo.icon}`;

    // Adjust icon color slightly based on day/night if it's clear
    if (current.weather_code <= 2) {
      if (current.is_day === 0) {
        weatherIconEl.className = `fa-solid fa-moon`;
      }
    }

    // Show card
    hideAll();
    weatherCard.classList.remove('hidden');
  }

  function showError(msg) {
    hideAll();
    errorMessage.textContent = msg;
    errorState.classList.remove('hidden');
  }

  function hideAll() {
    weatherCard.classList.add('hidden');
    loadingState.classList.add('hidden');
    errorState.classList.add('hidden');
  }
});

import apiKey from "./config/apiKey.js";

// DOM Elements
const inputSearch = document.querySelector(".city-input");
const btnSearch = document.querySelector(".search-btn");
const btnLocation = document.querySelector(".location-btn");

const notFoundSection = document.querySelector(".not-found");
const searchCitySection = document.querySelector(".search-city");
const weatherInfoSection = document.querySelector(".weather-info");
const loadingSection = document.querySelector(".loading");

const countryTxt = document.querySelector(".country-txt");
const countryDataTxt = document.querySelector(".country-data-txt");
const tempTxt = document.querySelector(".temp-text");
const feelsLikeTxt = document.querySelector(".feels-like-txt");
const condtionTxt = document.querySelector(".condtion-txt");
const humidityTxt = document.querySelector(".humidity-txt");
const windValue = document.querySelector(".wind-value");
const pressureTxt = document.querySelector(".pressure-txt");
const sunriseTxt = document.querySelector(".sunrise-txt");
const sunsetTxt = document.querySelector(".sunset-txt");
const weathersummaryimg = document.querySelector(".weather-summary-img");
const forecastContainer = document.querySelector(".forecast-container");
const recentSearchesContainer = document.querySelector(".recent-searches");

// Local Storage for recent searches
const RECENT_SEARCHES_KEY = "weatherAppRecentSearches";
const MAX_RECENT_SEARCHES = 5;

// Initialize recent searches
let recentSearches = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY)) || [];

// Handle search button
btnSearch.addEventListener("click", () => {
  if (inputSearch.value.trim() !== "") {
    updateweatherInfo(inputSearch.value.trim());
    inputSearch.value = "";
    inputSearch.blur();
  }
});

// Handle Enter key
inputSearch.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && inputSearch.value.trim() !== "") {
    updateweatherInfo(inputSearch.value.trim());
    inputSearch.value = "";
    inputSearch.blur();
  }
});

// Handle location button
if (btnLocation) {
  btnLocation.addEventListener("click", () => {
    getCurrentLocation();
  });
}

// Get current location
function getCurrentLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser");
    return;
  }

  showLoading();
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      updateweatherInfoByCoords(latitude, longitude);
    },
    (error) => {
      hideLoading();
      alert("Unable to retrieve your location. Please search for a city instead.");
      console.error("Geolocation error:", error);
    }
  );
}

// Fetch API Data
async function getFetched(endPoint, city = null, lat = null, lon = null) {
  let apiurl;
  if (lat !== null && lon !== null) {
    apiurl = `https://api.openweathermap.org/data/2.5/${endPoint}?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  } else {
    apiurl = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}&units=metric`;
  }
  const res = await fetch(apiurl);
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
}

// Current date formatter
function getCurrentData() {
  const currentData = new Date();
  const options = {
    weekday: "short",
    day: "2-digit",
    month: "short",
  };
  return currentData.toLocaleDateString("en-GB", options);
}

// Time formatter
function formatTime(timestamp) {
  const date = new Date(timestamp * 1000);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// Weather Icon mapping based on OpenWeatherMap weather condition codes
function getWeatherIcon(id) {
  // Thunderstorm: 200-232
  if (id >= 200 && id <= 232) {
    return "thunderstorm.svg";
  }
  // Drizzle: 300-321
  if (id >= 300 && id <= 321) {
    return "drizzle.svg";
  }
  // Rain: 500-531
  if (id >= 500 && id <= 531) {
    return "rain.svg";
  }
  // Snow: 600-622
  if (id >= 600 && id <= 622) {
    return "snow.svg";
  }
  // Atmosphere/Mist/Fog: 701-781
  if (id >= 701 && id <= 781) {
    return "atmosphere.svg";
  }
  // Clear: 800
  if (id === 800) {
    return "clear.svg";
  }
  // Clouds: 801-804
  // 801: few clouds, 802: scattered clouds, 803: broken clouds, 804: overcast clouds
  if (id >= 801 && id <= 804) {
    return "clouds.svg";
  }
  // Default fallback
  console.warn(`Unknown weather ID: ${id}, using clear.svg`);
  return "clear.svg";
}

// Add to recent searches
function addToRecentSearches(cityName) {
  // Remove if already exists
  recentSearches = recentSearches.filter((city) => city !== cityName);
  // Add to beginning
  recentSearches.unshift(cityName);
  // Keep only max items
  recentSearches = recentSearches.slice(0, MAX_RECENT_SEARCHES);
  // Save to localStorage
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recentSearches));
  updateRecentSearchesUI();
}

// Update recent searches UI
function updateRecentSearchesUI() {
  if (!recentSearchesContainer) return;
  
  if (recentSearches.length === 0) {
    recentSearchesContainer.style.display = "none";
    return;
  }

  recentSearchesContainer.style.display = "flex";
  recentSearchesContainer.innerHTML = recentSearches
    .map(
      (city) => `
    <button class="recent-search-item" onclick="updateweatherInfo('${city}')">${city}</button>
  `
    )
    .join("");
}

// Show loading state
function showLoading() {
  if (loadingSection) {
    loadingSection.style.display = "flex";
  }
  [searchCitySection, notFoundSection, weatherInfoSection].forEach(
    (section) => {
      if (section) section.style.display = "none";
    }
  );
}

// Hide loading state
function hideLoading() {
  if (loadingSection) {
    loadingSection.style.display = "none";
  }
}

// Main update function
async function updateweatherInfo(city) {
  try {
    showLoading();
    const weatherData = await getFetched("weather", city);

    // Handle invalid city
    if (weatherData.cod !== 200) {
      hideLoading();
      showDisplay(notFoundSection);
      return;
    }

    // Add to recent searches
    addToRecentSearches(weatherData.name);

    // Fetch forecast data
    const forecastData = await getFetched("forecast", city);

    hideLoading();
    updateWeatherUI(weatherData, forecastData);
  } catch (error) {
    hideLoading();
    console.error("Error fetching weather data:", error);
    showDisplay(notFoundSection);
  }
}

// Update weather by coordinates
async function updateweatherInfoByCoords(lat, lon) {
  try {
    showLoading();
    const weatherData = await getFetched("weather", null, lat, lon);

    if (weatherData.cod !== 200) {
      hideLoading();
      showDisplay(notFoundSection);
      return;
    }

    // Add to recent searches
    addToRecentSearches(weatherData.name);

    // Fetch forecast data
    const forecastData = await getFetched("forecast", null, lat, lon);

    hideLoading();
    updateWeatherUI(weatherData, forecastData);
  } catch (error) {
    hideLoading();
    console.error("Error fetching weather data:", error);
    showDisplay(notFoundSection);
  }
}

// Update Weather UI
function updateWeatherUI(weatherData, forecastData) {
  // Extract needed data
  const {
    name: country,
    main: { temp, feels_like, humidity, pressure },
    weather: weatherArray,
    wind: { speed },
    sys: { sunrise, sunset },
  } = weatherData;

  // Get first weather condition (API returns array)
  const weatherCondition = weatherArray[0];
  if (!weatherCondition) {
    console.error("No weather condition found in API response");
    return;
  }

  const { id, main, description } = weatherCondition;

  // Debug logging
  console.log("Weather Data:", {
    city: country,
    weatherId: id,
    main: main,
    description: description,
    icon: getWeatherIcon(id)
  });

  // Update UI text
  countryTxt.textContent = country;
  tempTxt.textContent = Math.round(temp) + "°C";
  if (feelsLikeTxt) {
    feelsLikeTxt.textContent = "Feels like " + Math.round(feels_like) + "°C";
  }
  humidityTxt.textContent = humidity + "%";
  windValue.textContent = speed + " m/s";
  if (pressureTxt) {
    pressureTxt.textContent = pressure + " hPa";
  }
  condtionTxt.textContent = description.charAt(0).toUpperCase() + description.slice(1);
  countryDataTxt.textContent = getCurrentData();

  // Update sunrise/sunset
  if (sunriseTxt) {
    sunriseTxt.textContent = formatTime(sunrise);
  }
  if (sunsetTxt) {
    sunsetTxt.textContent = formatTime(sunset);
  }

  // Update weather icon - force reload by adding timestamp to prevent caching
  const iconFileName = getWeatherIcon(id);
  const iconPath = `assets/weather/${iconFileName}`;
  
  // Set src with cache busting to ensure fresh load
  if (weathersummaryimg) {
    weathersummaryimg.src = iconPath + "?t=" + Date.now();
    weathersummaryimg.alt = description;
    weathersummaryimg.onerror = function() {
      console.error(`Failed to load icon: ${iconPath}`);
      // Fallback to clear icon if image fails to load
      this.src = "assets/weather/clear.svg";
    };
  }

  // Update forecast
  if (forecastData && forecastData.list && forecastContainer) {
    updateForecast(forecastData);
  }

  // Show weather info section
  showDisplay(weatherInfoSection);
}

// Update 5-day forecast
function updateForecast(forecastData) {
  if (!forecastContainer) return;

  // Get forecast for next 5 days (one per day)
  const dailyForecasts = [];
  const seenDates = new Set();

  forecastData.list.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const dateKey = date.toDateString();

    // Get one forecast per day (preferably around noon)
    if (!seenDates.has(dateKey)) {
      const hours = date.getHours();
      // Prefer forecasts around 12:00 PM, but accept any if not available
      if (hours >= 11 && hours <= 15 || dailyForecasts.length < 5) {
        dailyForecasts.push(item);
        seenDates.add(dateKey);
      }
    }
  });

  // Limit to 5 days
  const forecastsToShow = dailyForecasts.slice(0, 5);

  forecastContainer.innerHTML = forecastsToShow
    .map((item) => {
      const date = new Date(item.dt * 1000);
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      const weatherId = item.weather[0]?.id || 800;
      const icon = getWeatherIcon(weatherId);
      const temp = Math.round(item.main.temp);
      const altText = item.weather[0]?.description || "Clear";

      return `
        <div class="forecast-item">
          <p class="forecast-day">${dayName}</p>
          <img src="assets/weather/${icon}" alt="${altText}" class="forecast-icon" onerror="this.src='assets/weather/clear.svg'" />
          <p class="forecast-temp">${temp}°C</p>
        </div>
      `;
    })
    .join("");
}

// Display manager
function showDisplay(sec) {
  [searchCitySection, notFoundSection, weatherInfoSection].forEach(
    (section) => {
      if (section) section.style.display = "none";
    }
  );
  if (sec) sec.style.display = "block";
}

// Initialize recent searches on load
updateRecentSearchesUI();

// Make updateweatherInfo available globally for onclick handlers
window.updateweatherInfo = updateweatherInfo;

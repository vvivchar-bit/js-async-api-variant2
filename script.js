const WeatherApp = (() => {
    const API_BASE = "https://api.openweathermap.org/data/2.5";
    const CACHE_TTL = 5 * 60 * 1000;
    const DEFAULT_CITY = "Kyiv";

    const apiKeyInput = document.getElementById("apiKeyInput");
    const saveApiKeyBtn = document.getElementById("saveApiKeyBtn");
    const cityInput = document.getElementById("cityInput");
    const loadCityBtn = document.getElementById("loadCityBtn");
    const geoBtn = document.getElementById("geoBtn");
    const celsiusBtn = document.getElementById("celsiusBtn");
    const fahrenheitBtn = document.getElementById("fahrenheitBtn");
    const loadCompareBtn = document.getElementById("loadCompareBtn");
    const citiesInput = document.getElementById("citiesInput");

    const messageBox = document.getElementById("messageBox");
    const loadingBox = document.getElementById("loadingBox");
    const logBox = document.getElementById("logBox");

    const currentCity = document.getElementById("currentCity");
    const weatherIcon = document.getElementById("weatherIcon");
    const temperature = document.getElementById("temperature");
    const unitLabel = document.getElementById("unitLabel");
    const weatherDescription = document.getElementById("weatherDescription");
    const humidity = document.getElementById("humidity");
    const windSpeed = document.getElementById("windSpeed");
    const feelsLike = document.getElementById("feelsLike");
    const forecastList = document.getElementById("forecastList");
    const citiesGrid = document.getElementById("citiesGrid");

    let units = localStorage.getItem("weatherUnits") || "metric";

    const getUnitSymbol = () => units === "metric" ? "°C" : "°F";
    const getWindUnit = () => units === "metric" ? "м/с" : "mph";

    const addLog = (message, type = "info") => {
        const item = document.createElement("div");
        item.className = `log-item ${type}`;
        item.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        logBox.prepend(item);
    };

    const showMessage = (message, type = "error") => {
        messageBox.textContent = message;
        messageBox.className = `message ${type}`;
    };

    const hideMessage = () => {
        messageBox.className = "message hidden";
    };

    const setLoading = (isLoading) => {
        loadingBox.classList.toggle("hidden", !isLoading);
    };

    const getApiKey = () => localStorage.getItem("openWeatherApiKey") || "";

    const maskApiKey = (url) => {
        const apiKey = getApiKey();

        if (!apiKey) {
            return url;
        }

        return url.replace(apiKey, "API_KEY");
    };

    const buildCacheKey = (url) => {
        return `weather-cache:${units}:${url}`;
    };

    const getFromCache = (url) => {
        const cacheKey = buildCacheKey(url);
        const raw = localStorage.getItem(cacheKey);

        if (!raw) {
            return null;
        }

        try {
            const cached = JSON.parse(raw);
            const isFresh = Date.now() - cached.createdAt < CACHE_TTL;

            if (!isFresh) {
                localStorage.removeItem(cacheKey);
                addLog("Кеш застарів. Виконується новий HTTP-запит.", "warning");
                return null;
            }

            addLog("Дані взято з кешу localStorage.", "warning");
            return cached.data;
        } catch (error) {
            localStorage.removeItem(cacheKey);
            return null;
        }
    };

    const saveToCache = (url, data) => {
        const cacheKey = buildCacheKey(url);

        localStorage.setItem(cacheKey, JSON.stringify({
            createdAt: Date.now(),
            data
        }));
    };

    const validateApiResponse = (data, type) => {
        if (!data || typeof data !== "object") {
            throw new Error("Некоректна відповідь від API.");
        }

        if (type === "weather") {
            if (!data.name || !data.sys || !data.main || !Array.isArray(data.weather) || !data.weather[0]) {
                throw new Error("Відповідь API не містить повних даних поточної погоди.");
            }
        }

        if (type === "forecast") {
            if (!Array.isArray(data.list) || data.list.length === 0) {
                throw new Error("Відповідь API не містить списку прогнозу.");
            }
        }

        return data;
    };

    const fetchJson = async (url, type) => {
        const cached = getFromCache(url);

        if (cached) {
            return cached;
        }

        addLog(`HTTP GET: ${maskApiKey(url)}`, "info");

        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error("HTTP 401: неправильний або неактивний API key.");
            }

            if (response.status === 404) {
                throw new Error("HTTP 404: місто не знайдено.");
            }

            if (response.status === 429) {
                throw new Error("HTTP 429: перевищено ліміт запитів API.");
            }

            throw new Error(`HTTP error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        const validatedData = validateApiResponse(data, type);

        saveToCache(url, validatedData);
        return validatedData;
    };

    const getWeatherByCity = async (city) => {
        const apiKey = getApiKey();

        if (!apiKey) {
            throw new Error("Спочатку збережіть OpenWeather API key.");
        }

        const url = `${API_BASE}/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=${units}&lang=uk`;

        return await fetchJson(url, "weather");
    };

    const getForecastByCity = async (city) => {
        const apiKey = getApiKey();

        if (!apiKey) {
            throw new Error("Спочатку збережіть OpenWeather API key.");
        }

        const url = `${API_BASE}/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=${units}&lang=uk`;

        return await fetchJson(url, "forecast");
    };

    const getWeatherByCoords = async (latitude, longitude) => {
        const apiKey = getApiKey();

        if (!apiKey) {
            throw new Error("Спочатку збережіть OpenWeather API key.");
        }

        const url = `${API_BASE}/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=${units}&lang=uk`;

        return await fetchJson(url, "weather");
    };

    const getForecastByCoords = async (latitude, longitude) => {
        const apiKey = getApiKey();

        if (!apiKey) {
            throw new Error("Спочатку збережіть OpenWeather API key.");
        }

        const url = `${API_BASE}/forecast?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=${units}&lang=uk`;

        return await fetchJson(url, "forecast");
    };

    const renderCurrentWeather = (data) => {
        currentCity.textContent = `${data.name}, ${data.sys.country}`;
        weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        weatherIcon.classList.remove("hidden");

        temperature.textContent = Math.round(data.main.temp);
        unitLabel.textContent = getUnitSymbol();
        weatherDescription.textContent = data.weather[0].description;
        humidity.textContent = `${data.main.humidity}%`;
        windSpeed.textContent = `${data.wind.speed} ${getWindUnit()}`;
        feelsLike.textContent = `${Math.round(data.main.feels_like)}${getUnitSymbol()}`;
    };

    const groupForecastByDays = (forecastData) => {
        const groupedDays = {};

        forecastData.list.forEach((item) => {
            const date = item.dt_txt.split(" ")[0];

            if (!groupedDays[date]) {
                groupedDays[date] = [];
            }

            groupedDays[date].push(item);
        });

        return Object.entries(groupedDays)
            .slice(0, 5)
            .map(([date, items]) => {
                const noonItem = items.find((item) => item.dt_txt.includes("12:00:00")) || items[0];

                const averageTemp = items.reduce((sum, item) => {
                    return sum + item.main.temp;
                }, 0) / items.length;

                return {
                    date,
                    temp: Math.round(averageTemp),
                    description: noonItem.weather[0].description,
                    icon: noonItem.weather[0].icon
                };
            });
    };

    const renderForecast = (forecastData) => {
        const days = groupForecastByDays(forecastData);

        forecastList.innerHTML = days.map((day) => {
            const date = new Date(day.date).toLocaleDateString("uk-UA", {
                weekday: "short",
                day: "2-digit",
                month: "2-digit"
            });

            return `
                <div class="forecast-item">
                    <h3>${date}</h3>
                    <img src="https://openweathermap.org/img/wn/${day.icon}@2x.png" alt="weather">
                    <strong>${day.temp}${getUnitSymbol()}</strong>
                    <p>${day.description}</p>
                </div>
            `;
        }).join("");
    };

    const renderCities = (citiesData) => {
        citiesGrid.innerHTML = citiesData.map((data) => `
            <div class="city-card">
                <h3>${data.name}</h3>
                <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="weather">
                <strong>${Math.round(data.main.temp)}${getUnitSymbol()}</strong>
                <p>${data.weather[0].description}</p>
                <p>Вологість: ${data.main.humidity}%</p>
            </div>
        `).join("");
    };

    const clearWeatherUI = () => {
        currentCity.textContent = "Місто не завантажено";
        weatherIcon.classList.add("hidden");
        temperature.textContent = "--";
        unitLabel.textContent = getUnitSymbol();
        weatherDescription.textContent = "--";
        humidity.textContent = "--";
        windSpeed.textContent = "--";
        feelsLike.textContent = "--";
        forecastList.innerHTML = "";
        citiesGrid.innerHTML = "";
    };

    const loadCityWeather = async (city = DEFAULT_CITY, allowFallback = true) => {
        try {
            hideMessage();
            setLoading(true);

            const [weatherData, forecastData] = await Promise.all([
                getWeatherByCity(city),
                getForecastByCity(city)
            ]);

            renderCurrentWeather(weatherData);
            renderForecast(forecastData);

            cityInput.value = weatherData.name;

            addLog(`Поточну погоду та прогноз для ${weatherData.name} завантажено через OpenWeatherMap API.`, "success");
        } catch (error) {
            addLog(`Try/catch: ${error.message}`, "error");

            if (allowFallback && city !== DEFAULT_CITY) {
                showMessage(`${error.message}. Використовується fallback на дефолтне місто: ${DEFAULT_CITY}.`, "warning");
                addLog(`Fallback: повторний запит для міста ${DEFAULT_CITY}.`, "warning");

                await loadCityWeather(DEFAULT_CITY, false);
                return;
            }

            showMessage(error.message);
            clearWeatherUI();
        } finally {
            setLoading(false);
        }
    };

    const loadByGeolocation = async () => {
        try {
            hideMessage();
            setLoading(true);

            if (!navigator.geolocation) {
                throw new Error("Геолокація не підтримується браузером.");
            }

            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    timeout: 7000
                });
            });

            const { latitude, longitude } = position.coords;

            const [weatherData, forecastData] = await Promise.all([
                getWeatherByCoords(latitude, longitude),
                getForecastByCoords(latitude, longitude)
            ]);

            renderCurrentWeather(weatherData);
            renderForecast(forecastData);

            cityInput.value = weatherData.name;

            addLog(`Погоду за геолокацією завантажено: ${weatherData.name}.`, "success");
        } catch (error) {
            addLog(`Try/catch geolocation: ${error.message}`, "error");
            showMessage(`${error.message}. Використовується fallback на дефолтне місто: ${DEFAULT_CITY}.`, "warning");

            await loadCityWeather(DEFAULT_CITY, false);
        } finally {
            setLoading(false);
        }
    };

    const loadCitiesComparison = async () => {
        try {
            hideMessage();
            setLoading(true);

            const cities = citiesInput.value
                .split(",")
                .map((city) => city.trim())
                .filter(Boolean)
                .slice(0, 5);

            if (cities.length < 3) {
                throw new Error("Введіть мінімум 3 міста для порівняння.");
            }

            const results = await Promise.all(
                cities.map((city) => getWeatherByCity(city))
            );

            renderCities(results);

            addLog(`Promise.all: паралельно завантажено погоду для ${results.length} міст.`, "success");
        } catch (error) {
            addLog(`Try/catch comparison: ${error.message}`, "error");
            showMessage(error.message);
            citiesGrid.innerHTML = "";
        } finally {
            setLoading(false);
        }
    };

    const setUnits = async (newUnits) => {
        units = newUnits;
        localStorage.setItem("weatherUnits", units);

        celsiusBtn.classList.toggle("active", units === "metric");
        fahrenheitBtn.classList.toggle("active", units === "imperial");

        addLog(`Одиниці змінено на ${getUnitSymbol()}. Дані перезавантажуються.`, "warning");

        await loadCityWeather(cityInput.value.trim() || DEFAULT_CITY);
        await loadCitiesComparison();
    };

    const init = async () => {
        const savedKey = getApiKey();

        if (savedKey) {
            apiKeyInput.value = savedKey;
        }

        celsiusBtn.classList.toggle("active", units === "metric");
        fahrenheitBtn.classList.toggle("active", units === "imperial");

        weatherIcon.classList.add("hidden");
        unitLabel.textContent = getUnitSymbol();

        addLog("Weather Dashboard готовий до роботи.", "success");

        if (!savedKey) {
            showMessage("Вставте OpenWeather API key і натисніть «Зберегти ключ».", "warning");
            return;
        }

        await loadCityWeather(DEFAULT_CITY);
        await loadCitiesComparison();
    };

    saveApiKeyBtn.addEventListener("click", async () => {
        const key = apiKeyInput.value.trim();

        if (!key) {
            showMessage("API key не може бути порожнім.");
            return;
        }

        localStorage.setItem("openWeatherApiKey", key);

        hideMessage();
        addLog("API key збережено локально в localStorage.", "success");

        await loadCityWeather(DEFAULT_CITY);
        await loadCitiesComparison();
    });

    loadCityBtn.addEventListener("click", async () => {
        const city = cityInput.value.trim() || DEFAULT_CITY;

        await loadCityWeather(city);
    });

    geoBtn.addEventListener("click", async () => {
        await loadByGeolocation();
    });

    loadCompareBtn.addEventListener("click", async () => {
        await loadCitiesComparison();
    });

    celsiusBtn.addEventListener("click", async () => {
        if (units !== "metric") {
            await setUnits("metric");
        }
    });

    fahrenheitBtn.addEventListener("click", async () => {
        if (units !== "imperial") {
            await setUnits("imperial");
        }
    });

    init();
})();
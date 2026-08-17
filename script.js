// ==========================================
// HTML ELEMENTS
// ==========================================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const weather = document.getElementById("weather");
const welcome = document.getElementById("welcome");
const error = document.getElementById("error");

const city = document.getElementById("city");
const country = document.getElementById("country");

const weatherImage = document.getElementById("weatherImage");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const feelsLike = document.getElementById("feelsLike");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const uv = document.getElementById("uv");
const pressure = document.getElementById("pressure");

const forecast = document.getElementById("forecast");


// ==========================================
// WEATHER CODE → WEATHER DESCRIPTION
// ==========================================

function getWeatherInfo(code) {

    const weatherCodes = {

        0: {
            text: "Clear sky",
            icon: "☀️"
        },

        1: {
            text: "Mainly clear",
            icon: "🌤️"
        },

        2: {
            text: "Partly cloudy",
            icon: "⛅"
        },

        3: {
            text: "Overcast",
            icon: "☁️"
        },

        45: {
            text: "Fog",
            icon: "🌫️"
        },

        48: {
            text: "Fog",
            icon: "🌫️"
        },

        51: {
            text: "Light drizzle",
            icon: "🌦️"
        },

        53: {
            text: "Drizzle",
            icon: "🌦️"
        },

        55: {
            text: "Heavy drizzle",
            icon: "🌧️"
        },

        61: {
            text: "Light rain",
            icon: "🌦️"
        },

        63: {
            text: "Rain",
            icon: "🌧️"
        },

        65: {
            text: "Heavy rain",
            icon: "🌧️"
        },

        71: {
            text: "Light snow",
            icon: "🌨️"
        },

        73: {
            text: "Snow",
            icon: "❄️"
        },

        75: {
            text: "Heavy snow",
            icon: "❄️"
        },

        80: {
            text: "Rain showers",
            icon: "🌦️"
        },

        81: {
            text: "Rain showers",
            icon: "🌧️"
        },

        82: {
            text: "Heavy rain showers",
            icon: "⛈️"
        },

        95: {
            text: "Thunderstorm",
            icon: "⛈️"
        },

        96: {
            text: "Thunderstorm with hail",
            icon: "⛈️"
        },

        99: {
            text: "Heavy thunderstorm",
            icon: "⛈️"
        }

    };

    return weatherCodes[code] || {
        text: "Unknown",
        icon: "🌤️"
    };
}


// ==========================================
// SEARCH CITY
// ==========================================

async function getWeather() {

    const searchCity = cityInput.value.trim();

    if (searchCity === "") {

        showError("Please enter a city name.");

        return;
    }


    try {

        searchBtn.textContent = "Loading...";
        searchBtn.disabled = true;

        error.classList.add("hidden");


        // ==================================
        // STEP 1: FIND CITY
        // ==================================

        const locationURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchCity)}&count=1&language=en&format=json`;


        const locationResponse =
            await fetch(locationURL);


        if (!locationResponse.ok) {

            throw new Error(
                "Unable to find this city."
            );

        }


        const locationData =
            await locationResponse.json();


        if (
            !locationData.results ||
            locationData.results.length === 0
        ) {

            throw new Error(
                "City not found. Try another city."
            );

        }


        const location =
            locationData.results[0];


        // ==================================
        // STEP 2: GET WEATHER
        // ==================================

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=3&timezone=auto`;


        const weatherResponse =
            await fetch(weatherURL);


        if (!weatherResponse.ok) {

            throw new Error(
                "Unable to get weather data."
            );

        }


        const weatherData =
            await weatherResponse.json();


        console.log("LOCATION:", location);

        console.log("WEATHER DATA:", weatherData);

        console.log(
            "TEMPERATURE:",
            weatherData.current.temperature_2m
        );


        // ==================================
        // STEP 3: DISPLAY WEATHER
        // ==================================

        displayWeather(
            location,
            weatherData
        );

    }

    catch (err) {

        console.error(err);

        showError(err.message);

        weather.classList.add("hidden");

    }

    finally {

        searchBtn.textContent = "Search";

        searchBtn.disabled = false;

    }

}


// ==========================================
// DISPLAY CURRENT WEATHER
// ==========================================

function displayWeather(location, data) {

    welcome.classList.add("hidden");

    weather.classList.remove("hidden");


    // Location

    city.textContent =
        location.name;


    country.textContent =
        `${location.admin1 || ""}, ${location.country}`;


    // Current weather

    const current =
        data.current;


    const weatherInfo =
        getWeatherInfo(
            current.weather_code
        );


    temperature.textContent =
        Math.round(
            current.temperature_2m
        );


    condition.textContent =
        weatherInfo.text;


    feelsLike.textContent =
        Math.round(
            current.apparent_temperature
        );


    // Use emoji instead of WeatherAPI image

    weatherImage.removeAttribute("src");

    weatherImage.alt =
        weatherInfo.text;

    weatherImage.style.display =
        "none";


    // Put weather emoji beside temperature

    let weatherEmoji =
        document.getElementById(
            "weatherEmoji"
        );


    if (!weatherEmoji) {

        weatherEmoji =
            document.createElement("div");

        weatherEmoji.id =
            "weatherEmoji";

        weatherEmoji.style.fontSize =
            "75px";

        weatherEmoji.style.marginRight =
            "10px";

        document.querySelector(
            ".main-weather"
        ).prepend(weatherEmoji);

    }


    weatherEmoji.textContent =
        weatherInfo.icon;


    // Details

    humidity.textContent =
        `${current.relative_humidity_2m}%`;


    wind.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;


    // UV

    uv.textContent =
        data.daily.uv_index_max[0];


    // Pressure

    pressure.textContent =
        `${Math.round(current.surface_pressure)} hPa`;


    // Forecast

    displayForecast(
        data.daily
    );

}


// ==========================================
// DISPLAY 3-DAY FORECAST
// ==========================================

function displayForecast(daily) {

    forecast.innerHTML = "";


    for (
        let i = 0;
        i < daily.time.length;
        i++
    ) {

        const date =
            new Date(
                daily.time[i] + "T12:00:00"
            );


        let dayName;


        if (i === 0) {

            dayName = "Today";

        } else {

            dayName =
                date.toLocaleDateString(
                    "en-US",
                    {
                        weekday: "short"
                    }
                );

        }


        const info =
            getWeatherInfo(
                daily.weather_code[i]
            );


        const card =
            document.createElement("div");


        card.className =
            "forecast-card";


        card.style.animationDelay =
            `${i * 0.1}s`;


        card.innerHTML = `

            <h4>${dayName}</h4>

            <div style="
                font-size: 45px;
                margin: 8px 0;
            ">
                ${info.icon}
            </div>

            <p class="forecast-condition">
                ${info.text}
            </p>

            <p class="forecast-temp">
                ${Math.round(daily.temperature_2m_max[i])}° /
                ${Math.round(daily.temperature_2m_min[i])}°
            </p>

        `;


        forecast.appendChild(card);

    }

}


// ==========================================
// ERROR MESSAGE
// ==========================================

function showError(message) {

    error.textContent = message;

    error.classList.remove("hidden");

}


// ==========================================
// SEARCH BUTTON
// ==========================================

searchBtn.addEventListener(
    "click",
    getWeather
);


// ==========================================
// ENTER KEY
// ==========================================

cityInput.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {

            getWeather();

        }

    }
);
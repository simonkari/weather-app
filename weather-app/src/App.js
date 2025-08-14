import React, { useState } from "react";
import "./App.css";

const API_KEY = "01cc2b201afbea2029549cffc48898ea";

// Map weather conditions to gradient backgrounds
const weatherGradients = {
  Clear: "linear-gradient(to bottom, #fceabb, #f8b500)", // sunny
  Clouds: "linear-gradient(to bottom, #bdc3c7, #2c3e50)", // cloudy
  Rain: "linear-gradient(to bottom, #4e54c8, #8f94fb)", // rainy
  Snow: "linear-gradient(to bottom, #e0eafc, #cfdef3)", // snowy
  Thunderstorm: "linear-gradient(to bottom, #373b44, #4286f4)", // storm
  Drizzle: "linear-gradient(to bottom, #89f7fe, #66a6ff)", // drizzle
  Mist: "linear-gradient(to bottom, #d7d2cc, #304352)", // mist/fog
  Default: "linear-gradient(to bottom, #1e3c72, #2a5298)",
};

function App() {
  const [city, setCity] = useState("");
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city name.");
      setCurrentWeather(null);
      setForecast([]);
      return;
    }

    try {
      setError("");

      // Current weather
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          city
        )}&units=metric&appid=${API_KEY}`
      );
      const weatherData = await weatherRes.json();

      if (weatherRes.ok) {
        setCurrentWeather(weatherData);
      } else {
        setError(weatherData.message || "City not found.");
        setCurrentWeather(null);
        setForecast([]);
        return;
      }

      // 5-day forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
          city
        )}&units=metric&appid=${API_KEY}`
      );
      const forecastData = await forecastRes.json();
      const dailyForecast = forecastData.list.filter((item) =>
        item.dt_txt.includes("12:00:00")
      );
      setForecast(dailyForecast);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch weather data.");
      setCurrentWeather(null);
      setForecast([]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") fetchWeather();
  };

  const getBackground = () => {
    if (!currentWeather) return weatherGradients.Default;
    const main = currentWeather.weather[0].main;
    return weatherGradients[main] || weatherGradients.Default;
  };

  return (
    <div className="app" style={{ background: getBackground(), transition: "background 1s ease" }}>
      <h1 className="title">🌤 Weather Dashboard</h1>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button onClick={fetchWeather}>Search</button>
      </div>

      {error && <p className="error">{error}</p>}

      {currentWeather && currentWeather.main && (
        <div className="current-weather">
          <h2>
            {currentWeather.name}, {currentWeather.sys.country}
          </h2>
          <div className="weather-info" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "20px" }}>
            <img
              src={`https://openweathermap.org/img/wn/${currentWeather.weather[0].icon}@2x.png`}
              alt={currentWeather.weather[0].description}
            />
            <div>
              <p className="temp">{Math.round(currentWeather.main.temp)}°C</p>
              <div className="temp-bar">
                <div
                  className="temp-fill"
                  style={{ width: `${(currentWeather.main.temp + 30) * 1.2}%` }} // simple scale
                ></div>
              </div>
              <p className="desc">{currentWeather.weather[0].description}</p>
              <p className="details">Humidity: {currentWeather.main.humidity}%</p>
              <p className="details">Wind: {currentWeather.wind.speed} m/s</p>
            </div>
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="forecast">
          {forecast.map((day, index) => (
            <div className="forecast-day" key={index}>
              <h4>
                {new Date(day.dt_txt).toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </h4>
              <img
                src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`}
                alt={day.weather[0].description}
              />
              <p className="temp">{Math.round(day.main.temp)}°C</p>
              <div className="temp-bar">
                <div
                  className="temp-fill"
                  style={{ width: `${(day.main.temp + 30) * 1.2}%` }}
                ></div>
              </div>
              <p className="desc">{day.weather[0].description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;

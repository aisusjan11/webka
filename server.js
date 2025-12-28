// 1️⃣ Imports
const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

// 2️⃣ App initialization
const app = express();
const PORT = 3000;

// 3️⃣ Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// 4️⃣ Route
app.get("/weather", async (req, res) => {
  const city = req.query.city || "London";

  // -------- MOCK MODE --------
  if (process.env.USE_MOCK_WEATHER === "true") {
    return res.json({
      temperature: 18,
      feels_like: 16,
      description: "clear sky (mock data)",
      coordinates: { lat: 51.5074, lon: -0.1278 },
      wind_speed: 4.5,
      country_code: "GB",
      rain_last_3h: 0,
      country_name: "United Kingdom",
      currency: "GBP",
      note: "Temporary mock data used due to API key activation delay"
    });
  }

  // -------- REAL API MODE --------
  try {
    const weatherResponse = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          q: city,
          appid: process.env.OPENWEATHER_API_KEY,
          units: "metric"
        }
      }
    );

    const data = weatherResponse.data;

    const countryResponse = await axios.get(
      `https://restcountries.com/v3.1/alpha/${data.sys.country}`
    );

    const countryData = countryResponse.data[0];

    res.json({
      temperature: data.main.temp,
      feels_like: data.main.feels_like,
      description: data.weather[0].description,
      coordinates: data.coord,
      wind_speed: data.wind.speed,
      country_code: data.sys.country,
      rain_last_3h: data.rain ? data.rain["3h"] : 0,
      country_name: countryData.name.common,
      currency: Object.keys(countryData.currencies)[0]
    });

  } catch (error) {
    res.status(500).json({
      error: "Weather API unavailable",
      details: error.response?.data || error.message
    });
  }
});

// 5️⃣ Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

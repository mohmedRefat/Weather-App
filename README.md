# Weather App

A beautiful, modern weather application with enhanced features.

## Features

- 🌤️ Current weather conditions
- 📅 5-day weather forecast
- 🌡️ Feels like temperature
- 🌅 Sunrise & sunset times
- 📍 Geolocation support
- 🔍 Recent searches with local storage
- 💨 Wind speed, humidity, and pressure
- ⚡ Loading states and error handling

## Setup

### 1. Get Your API Key

1. Sign up for a free API key at [OpenWeatherMap](https://openweathermap.org/api)
2. Copy `config/apiKey.example.js` to `config/apiKey.js`:
   ```bash
   cp config/apiKey.example.js config/apiKey.js
   ```
3. Open `config/apiKey.js` and replace `YOUR_API_KEY_HERE` with your actual API key

### 2. Start the Server

**Option 1: Python Server (Recommended - No installation needed)**

```bash
python3 server.py
```

The server will automatically open your browser at `http://localhost:8000`

**Option 2: Node.js Server**

If you have Node.js installed:

```bash
npm start
```

Or manually:

```bash
npx http-server -p 8080 -o
```

## Important Notes

- **Do NOT open `index.html` directly in the browser** - ES6 modules require a server
- The API key is stored securely in `config/apiKey.js` and is excluded from git (see `.gitignore`)
- Never commit your `config/apiKey.js` file to version control

## Project Structure

```
Weather-App/
├── config/
│   ├── apiKey.js          # Secure API key storage (not in git)
│   └── apiKey.example.js  # API key template
├── assets/
│   ├── weather/           # Weather icons
│   └── message/           # UI message images
├── index.html             # Main HTML file
├── main.js                # Application logic
├── style.css              # Styles
├── server.py              # Python development server
└── package.json           # Node.js server config
```

## API

This app uses the [OpenWeatherMap API](https://openweathermap.org/api).

## License

MIT

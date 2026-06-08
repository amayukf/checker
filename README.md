# Tinder Checker

**Free online Tinder account status tool** — check any username instantly for profile status, ban detection, photos, age, and registration date.

![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- **Username verification** — confirm if a Tinder username exists
- **Ban & shadowban detection** — identify restricted accounts
- **Profile photo gallery** — view all photos with full-screen zoom
- **Account age analysis** — registration date with smart color coding
- **Session history** — track your last 5 checks
- **100% free** — no login or Tinder account required

## Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start
```

Open **http://localhost:3000** in your browser.

## How It Works

1. Enter a Tinder username (the part after `@` in `tinder.com/@username`)
2. Click **Start Check**
3. View the full account report — status, photos, profile details

## Tech Stack

- **Frontend** — HTML, CSS, Vanilla JavaScript
- **Backend** — Node.js + Express
- **API** — Live Tinder account data proxy

## Project Structure

```
├── public/
│   ├── index.html    # Main UI
│   ├── styles.css    # Styles
│   └── script.js     # Frontend logic
├── server.js         # Express API server
├── package.json
└── README.md
```

## Disclaimer

This tool is not affiliated with Tinder or Match Group. It is intended for educational and account verification purposes only.

## License

MIT

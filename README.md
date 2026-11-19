# RetroPixelizer — Retro Photo Engine (MERN)

A full-stack MERN (MongoDB, Express, React, Node.js) conversion of **RetroPixelizer** (`PIXELFORGE`). It retains the exact visual identity, layout, retro cyberpunk UI, real-time pixelation algorithms, palettes, dithering, and effects of the original application, while introducing a modular component architecture, backend API, health monitoring, and MongoDB Atlas persistence for conversion history and custom palette presets.

---

## Features

- **6 Retro Processing Modes:**
  - `Pixel`: Grid pixelation with nearest palette color quantization.
  - `Dither`: Floyd-Steinberg error diffusion dithering mapped to the selected palette.
  - `ASCII`: Luminance-based ASCII glyph character matrix (` .:-=+*#%@`).
  - `Glitch`: Pixel shift, horizontal scanline tear artifacts, and chromatic noise bursts.
  - `Mosaic`: Tile block averaging with 3D beveled borders.
  - `Halftone`: Frequency-modulated circular halftone dots.
- **10 Authentic Retro Palettes:** GameBoy, CGA, NES, C64, Neon, Mono, Autumn, Ocean, Sunset, Matrix.
- **Fine Adjustment Sliders:** Pixel Size (2–40px), Color Depth (2–32), Contrast (0–200%), Brightness (0–200%), Saturation (0–300%).
- **Post-Processing Toggles:** Grayscale, CRT Scanlines, Vignette, Auto-Apply.
- **Export Options:** PNG, JPG, WEBP downloads with timestamped file naming.
- **Conversion History:** Recent rendering strip with thumbnail restoration.
- **Backend Services:** MongoDB Atlas integration with Mongoose, rate limiting, Helmet security headers, health check endpoint (`/api/health`), and history persistence.

---

## Project Structure

```text
RetroPixelizer/
├── client/                     # React 18 Frontend (Vite)
│   ├── public/
│   │   └── fonts/              # Preserved font assets
│   ├── src/
│   │   ├── assets/             # Client assets
│   │   ├── components/         # Modular UI components
│   │   │   ├── ActionsPanel.jsx
│   │   │   ├── CanvasPanel.jsx
│   │   │   ├── EffectModePanel.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── HistoryPanel.jsx
│   │   │   ├── OptionsPanel.jsx
│   │   │   ├── PalettePanel.jsx
│   │   │   ├── ParametersPanel.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── UploadPanel.jsx
│   │   ├── hooks/
│   │   │   └── usePixelForge.js# Centralized state & effect lifecycle
│   │   ├── pages/
│   │   │   └── Home.jsx        # Main application layout
│   │   ├── services/
│   │   │   └── api.js          # Centralized API service (Axios)
│   │   ├── styles/             # Pixel-identical CSS stylesheets
│   │   │   ├── animations.css
│   │   │   ├── base.css
│   │   │   ├── components.css
│   │   │   ├── layout.css
│   │   │   └── variables.css
│   │   ├── utils/              # Pure mathematical image algorithms
│   │   │   ├── effects.js
│   │   │   ├── helpers.js
│   │   │   └── palettes.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env                    # Real environment variables (gitignored)
│   ├── .env.example            # Environment template
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                     # Node.js + Express Backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js     # MongoDB Atlas connection manager
│   │   │   └── env.js          # Validated environment loader
│   │   ├── controllers/        # Request handlers
│   │   │   ├── healthController.js
│   │   │   ├── historyController.js
│   │   │   └── presetController.js
│   │   ├── middleware/         # Security & operational middleware
│   │   │   ├── errorHandler.js
│   │   │   ├── rateLimiter.js
│   │   │   └── validateHistory.js
│   │   ├── models/             # Mongoose schemas
│   │   │   ├── History.js
│   │   │   └── Preset.js
│   │   ├── routes/             # Express API routers
│   │   │   ├── healthRoutes.js
│   │   │   ├── historyRoutes.js
│   │   │   └── presetRoutes.js
│   │   ├── services/           # Business logic & fallback stores
│   │   │   ├── historyService.js
│   │   │   └── presetService.js
│   │   ├── app.js              # Express app setup
│   │   └── server.js           # Server entry point with port fallback
│   ├── tests/
│   │   └── server.test.js      # Automated API integration tests
│   ├── .env                    # Real environment variables (gitignored)
│   ├── .env.example            # Environment template
│   └── package.json
├── .gitignore                  # Git ignore rules protecting secrets
├── package.json                # Root orchestration scripts
└── README.md
```

---

## Environment Variables

### `server/.env`
| Variable | Description | Default |
| :--- | :--- | :--- |
| `NODE_ENV` | Application environment (`development` or `production`) | `development` |
| `PORT` | Port for the Express API server | `5001` (fallback-enabled) |
| `MONGODB_URI` | MongoDB Atlas connection string | `PASTE_YOUR_ATLAS_CONNECTION_STRING_HERE` |
| `CLIENT_URL` | Allowed origin for CORS | `http://localhost:5173` |
| `MAX_FILE_SIZE_MB` | Maximum upload size in megabytes | `10` |
| `RATE_LIMIT_WINDOW_MIN` | Rate limit window duration (minutes) | `15` |
| `RATE_LIMIT_MAX` | Max requests per IP in the window | `100` |

### `client/.env`
| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL for backend API calls | `http://localhost:5001/api` |

---

## Installation & Setup

1. **Install dependencies across root, server, and client:**
   ```bash
   cd RetroPixelizer
   npm run install:all
   ```

2. **Configure MongoDB Atlas:**
   - Open `server/.env`.
   - Replace `PASTE_YOUR_ATLAS_CONNECTION_STRING_HERE` with your Atlas URI:
     ```env
     MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/retropixelizer?retryWrites=true&w=majority
     ```
   - *Note: If MongoDB URI remains as placeholder, the app runs in standalone fallback mode without breaking.*

3. **Run in Development Mode:**
   ```bash
   npm run dev
   ```
   *Runs backend server (Nodemon) and Vite client concurrently.*

4. **Run Automated Tests:**
   ```bash
   npm test
   ```
   *Executes unit and integration test suites for both client algorithms and backend API routes.*

5. **Build for Production:**
   ```bash
   npm run build
   ```

6. **Start Production Backend:**
   ```bash
   npm start
   ```

---

## MongoDB Atlas Checklist (Manual Actions)

1. **Database User:** Create a database user in Atlas with `readWrite` access to the `retropixelizer` database.
2. **Special Characters:** If your password contains special characters (`@`, `:`, `/`, `#`, etc.), ensure they are URL-encoded.
3. **Network Access / IP Whitelist:** In MongoDB Atlas > Network Access, add your current public IP address or `0.0.0.0/0` (allow from anywhere) for development access.
4. **Secrets Safety:** Never commit `.env` files to git. Verify that `.gitignore` includes `.env`.

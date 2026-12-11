# FreqLabs — Music Streaming & Artist Audio Studio

**Live App:** [https://freq-labs.vercel.app/](https://freq-labs.vercel.app/)

FreqLabs is a full-stack music streaming platform and creator audio studio built with **React**, **Vite**, **Tailwind CSS v4**, **Three.js**, **Express 5**, **MongoDB (Mongoose)**, and **ImageKit**.

It provides role-based accounts for **Listeners** and **Artists**, a real-time Web Audio API equalizer and frequency spectrum visualizer, a cursor- and audio-reactive Three.js WebGL shader backdrop, playlist management with `.m3u` export, and an Artist Studio for uploading tracks and organizing albums.

---

## Project Link

- **Live Deployment:** [https://freq-labs.vercel.app/](https://freq-labs.vercel.app/)
- **GitHub Repository:** [https://github.com/deveshmokhariya/FreqLabs](https://github.com/deveshmokhariya/FreqLabs)

---

## Features

### Listener Experience
- **Listen Now (`/`):** Recently Played quick grid (persisted in `localStorage`), smart mixes (*Heavy Rotation Mix*, *New Arrivals Radio*, *Discovery Shuffle*), Featured Spotlight, Albums grid, Top Charts, and Recently Added tracks.
- **Browse & Search (`/explore`):** Real-time search across tracks and albums, genre filter tabs (`All`, `Electronic`, `Hip-Hop`, `Pop`, `Lo-Fi`, `Synthwave`, `Rock`, `Ambient`, `Indie`), and sorting (`Newest`, `Most Played`, `Most Liked`, `A–Z`).
- **Liked Songs (`/liked`) & Playlists (`/playlist/:playlistId`):** Favorite tracks, create/edit/delete playlists, add or remove tracks, and export playlists as `.m3u` files.
- **Spotlight Command Palette (`Cmd+K` / `Ctrl+K`):** Instant search across tracks, albums, playlists, and navigation/player actions.
- **Theme & Accent Customization:** Toggle between **Dark Titanium** and **Studio Silver Light** modes, with selectable accent colors (*Emerald*, *Apple Music Crimson*, *Studio Blue*).

### Studio Audio Engine & Playback
- **Dock PlayerBar & Mini-Player:** Play/pause, next/previous, scrub timeline, shuffle, repeat (`all` / `one` / `off`), volume/mute, and toggleable compact corner mini-player.
- **Now Playing Sheet (`L`):** Full-screen dual-pane view with 3D tilt album art, A–B section looper, live queue switcher, track telemetry (plays & likes), and real-time frequency spectrum canvas.
- **5-Band Parametric Equalizer (`E`):** Web Audio API biquad filter chain (`60Hz`, `230Hz`, `910Hz`, `3.6kHz`, `14kHz`) with live SVG Bezier curve and built-in presets (*Flat*, *Bass Boost*, *Electronic*, *Vocal*, *Late Night*, *Studio*).
- **Playback Controls:** Stereo balance panner (`L 100%` to `R 100%`), smooth track fade-in (`Off`, `1.5s`, `3s`), playback speed (`0.75x`, `1x`, `1.25x`, `1.5x`), and sleep timer (`Off`, `15m`, `30m`, `60m`).
- **Reactive WebGL Backdrop:** Three.js GLSL shader canvas (`SonicScene3D`) that responds to cursor movement, audio energy, active route, and light/dark theme mode.

### Artist Studio (`/studio`)
- **Role-Protected Creator Workspace:** Register as an `Artist` to unlock track publishing and album management (listeners see a locked overview).
- **Audio & Cover Uploads:** Upload audio files (up to **50 MB**) and optional cover images (stored via ImageKit in `FreqLabs/music` and `FreqLabs/covers`) or pass a cover URL, with local audio preview and automatic duration probing before upload.
- **Catalog & Analytics:** View total streams, total likes, published track count, and album count; edit track metadata (`title`, `genre`, `coverUri`) or delete tracks and albums.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router DOM 6, Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion, Three.js, Lucide React, Web Audio API |
| **Backend** | Node.js (CommonJS), Express 5, Mongoose 9 (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `multer`, `dotenv` |
| **Media Storage** | ImageKit (`@imagekit/nodejs`) |

---

## Prerequisites

Make sure you have the following before running FreqLabs locally:
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** instance (local MongoDB server or a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- **ImageKit** account and private API key ([imagekit.io](https://imagekit.io)) for hosting uploaded audio files and cover artwork

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/deveshmokhariya/FreqLabs.git
cd FreqLabs
```

### 2. Install dependencies
Install both the root backend dependencies and the Vite React client dependencies:
```bash
npm install
npm --prefix client install
```

### 3. Configure environment variables
Create a `.env` file in the root directory (you can copy `.env.example`):
```bash
cp .env.example .env
```
On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

Edit `.env` and fill in your credentials:
```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/freqlabs
JWT_SECRET=replace_with_a_long_random_secret
IMAGEKIT_PRIVATE_KEY=private_xxxxxxxxxxxxxxxxxxxx
```

> **Note:** Never commit `.env` to version control. It is excluded by `.gitignore`.

---

## Running the Application

### Development Mode
Run the backend API server and the Vite frontend dev server in two separate terminals:

**Terminal 1 — Backend API (`http://localhost:3000`):**
```bash
npm run dev
```
*(Uses `npx nodemon server.js` for auto-reload. You can also run `npm start` for `node server.js`.)*

**Terminal 2 — Frontend Client (`http://localhost:5173`):**
```bash
npm run client
```
The Vite dev server proxies all `/api/*` requests to `http://localhost:3000` (configured in `client/vite.config.js`). Open **http://localhost:5173** in your browser.

### Production Mode
Build the frontend bundle into `client/dist` and serve both the API and static React app from Express on port `3000`:
```bash
npm run build
npm start
```
Then open **http://localhost:3000** in your browser.

---

## Deploying to Vercel

This repository includes `vercel.json` and `api/index.js` configured for full-stack Vercel deployment (Vite SPA output from `client/dist` + Express Serverless Function for `/api/*`):

1. In the Vercel Dashboard, click **Add New → Project** and import `https://github.com/deveshmokhariya/FreqLabs`.
2. Leave **Root Directory** as `./`.
3. If Vercel auto-selects **Application Preset: Services** (because it sees both `client/` and the root Express app), change **Application Preset** to **Other** so Vercel uses `vercel.json` directly.
4. Expand **Environment Variables** and add:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `IMAGEKIT_PRIVATE_KEY`
5. Click **Deploy**. `vercel.json` installs both root and `client` dependencies (`--include=dev` so `vite` and Tailwind v4 plugins are available), builds `client/dist`, routes `/api/*` requests to `api/index.js`, and serves SPA routes from `index.html`.

> **Notes for Vercel:**
> - Vercel Serverless Functions enforce a **4.5 MB** request body limit on `POST /api/music/upload` (whereas self-hosting via `npm start` allows up to 50 MB).
> - Ensure your MongoDB Atlas **Network Access** allows connections from Vercel (`0.0.0.0/0` or configured access rules).

---

## Keyboard Shortcuts

Once signed in (when not typing inside an input field):

| Shortcut | Action |
| --- | --- |
| `Space` | Play / Pause |
| `Cmd+K` / `Ctrl+K` | Open Quick Search (Command Palette) |
| `Shift + ←` | Previous track (or restart if past 3s) |
| `Shift + →` | Next track |
| `M` | Mute / Unmute |
| `L` | Toggle Now Playing sheet |
| `E` | Toggle Audio Equalizer & Speed modal |

---

## API Reference

All API routes are prefixed with `/api`. Authentication uses `httpOnly` JWT cookies (`token`).

### Health Check
- `GET /api/health` — Returns `{ status: "ok", service: "freqlabs-api" }`

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new `user` (listener) or `artist` account (`{ username, email, password, role }`)
- `POST /api/auth/login` — Sign in with `identifier` (`username` or `email`) and `password`
- `POST /api/auth/logout` — Clear authentication cookie
- `GET /api/auth/me` — Get current authenticated user profile

### Music & Albums (`/api/music`)
- `GET /api/music` — Fetch tracks (`?search=&genre=&sort=newest|plays|likes|title&limit=50&skip=0`) *(authenticated)*
- `GET /api/music/albums` — Fetch all albums *(authenticated)*
- `GET /api/music/albums/:albumId` — Fetch single album with tracks *(authenticated)*
- `POST /api/music/:musicId/like` — Toggle like on a track *(authenticated)*
- `POST /api/music/:musicId/play` — Increment track play counter *(authenticated)*
- `GET /api/music/my` — Fetch artist's own tracks, albums, and stats *(artist only)*
- `POST /api/music/upload` — Upload `music` (required) and optional `cover` via `multipart/form-data` *(artist only, max 50 MB)*
- `PATCH /api/music/:musicId` — Update track metadata *(artist owner only)*
- `DELETE /api/music/:musicId` — Delete track and remove from albums *(artist owner only)*
- `POST /api/music/album` — Create a new album *(artist only)*
- `PATCH /api/music/albums/:albumId` — Update album *(artist owner only)*
- `DELETE /api/music/albums/:albumId` — Delete album *(artist owner only)*

### Playlists (`/api/playlists`)
- `GET /api/playlists` — Fetch user's playlists and public playlists *(authenticated)*
- `POST /api/playlists` — Create a playlist *(authenticated)*
- `GET /api/playlists/:playlistId` — Fetch playlist details *(authenticated; owner-only if private)*
- `PATCH /api/playlists/:playlistId` — Update playlist *(owner only)*
- `DELETE /api/playlists/:playlistId` — Delete playlist *(owner only)*
- `POST /api/playlists/:playlistId/tracks` — Add a track (`{ musicId }`) to playlist *(owner only)*
- `DELETE /api/playlists/:playlistId/tracks/:musicId` — Remove track from playlist *(owner only)*

---

## Project Structure

```text
FreqLabs/
├── api/
│   └── index.js               # Vercel serverless entrypoint exporting Express app
├── server.js                  # Local entry point: loads .env, connects MongoDB, starts Express
├── vercel.json                # Vercel install, build, outputDirectory (client/dist), and rewrites
├── package.json               # Backend dependencies & workspace scripts
├── .env.example               # Template for required environment variables
├── .gitignore                 # Excludes node_modules, client/dist, .env, logs, and OS files
├── src/
│   ├── app.js                 # Express app, CORS, API routes, static client/dist serving
│   ├── db/db.js               # Mongoose MongoDB connection helper
│   ├── middlewares/
│   │   └── auth.middleware.js # JWT cookie verification (authUser, authArtist)
│   ├── models/                # Mongoose schemas (user, music, album, playlist)
│   ├── controllers/           # Route handlers (auth, music, playlist)
│   ├── routes/                # Express routers (/api/auth, /api/music, /api/playlists)
│   └── services/
│       └── storage.service.js # ImageKit upload integration
└── client/
    ├── index.html
    ├── package.json           # Frontend dependencies & Vite scripts
    ├── vite.config.js         # Vite configuration & /api proxy to localhost:3000
    └── src/
        ├── App.jsx            # Routing, providers, global keyboard shortcuts, shell layout
        ├── index.css          # Tailwind v4 setup, theme CSS variables & glassmorphism styles
        ├── api/client.js      # Fetch API wrapper with credentials
        ├── context/           # AuthContext, PlayerContext (Web Audio EQ/analyser), PlaylistContext, ThemeContext, CursorContext
        ├── components/        # PlayerBar, Sidebar, TopBar, EqualizerModal, VisualizerModal, CommandPalette, SonicScene3D, etc.
        └── pages/             # AuthPage, HomePage, ExplorePage, AlbumDetailPage, PlaylistDetailPage, LikedPage, StudioPage
```

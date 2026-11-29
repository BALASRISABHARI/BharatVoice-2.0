<div align="center">

# 🎙️ BharatVoice 2.0

**Multilingual, Voice-First Civic Assistance Platform — Containerized & CI/CD Automated**

[![BharatVoice CI/CD Pipeline](https://github.com/BALASRISABHARI/BharatVoice-2.0/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/BALASRISABHARI/BharatVoice-2.0/actions/workflows/ci-cd.yml)
![Docker Compose](https://img.shields.io/badge/Docker-Compose_V2-2496ED?logo=docker&logoColor=white)
![Flutter Web & Android](https://img.shields.io/badge/Flutter-Web_%26_Android-02569B?logo=flutter&logoColor=white)
![Node.js 20](https://img.shields.io/badge/Node.js-20_Alpine-339933?logo=nodedotjs&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-Reverse_Proxy-009639?logo=nginx&logoColor=white)

Supporting **English** · **தமிழ் (Tamil)** · **हिंदी (Hindi)** · **తెలుగు (Telugu)** · **मराठी (Marathi)**

[Quick Start](#-quick-start-zero-config-docker) • [System Architecture](#️-system-architecture) • [API Reference](#-api-reference) • [CI/CD Pipeline](#️-automated-cicd-pipeline)

</div>

---

## ✨ Highlights

* **Zero-Config Evaluation (`Demo Mode`):** Boots immediately via `docker compose up --build` with **no `.env` file or API keys required**, allowing instant testing of text queries and citizen application lookups.
* **Dual-Platform Flutter Client:** Single codebase (`mobile_app/lib/main.dart`) engineered with compile-time `kIsWeb` branching—supporting native WAV recording/playback on Android and WebM/in-memory `BytesSource` audio in browsers.
* **Health-Gated Microservice Orchestration:** Nginx waits on an IPv4 `/health` probe (`service_healthy`) before accepting traffic on port `8080`, eliminating `502 Bad Gateway` startup race conditions.
* **Runtime Secret Isolation:** Google Cloud Speech-to-Text & Text-to-Speech credentials are excluded from Git and Docker image layers, injected strictly via read-only bind mounts when `Live Mode` is enabled.

---

## 🏗️ System Architecture

```text
                        ┌─────────────────────────────────────────┐
                        │           Browser / Client              │
                        │         http://localhost:8080           │
                        └────────────────────┬────────────────────┘
                                             │ HTTP (:8080)
                                             ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  Docker Bridge Network (bharatvoice_default)                                        │
│                                                                                     │
│   ┌───────────────────────────────────┐       ┌─────────────────────────────────┐   │
│   │  bharatvoice-frontend             │       │  bharatvoice-backend            │   │
│   │  (nginx:alpine · Port 80)         │       │  (node:20-alpine · Port 3000)   │   │
│   │                                   │ /api/ │                                 │   │
│   │  • Serves Flutter Web SPA         ├──────►│  • Express REST + Multer        │   │
│   │  • 15MB max audio upload limit    │ DNS   │  • IPv4 /health probe           │   │
│   │  • Waits for backend healthy      │       │  • Auto Demo / Live Mode switch │   │
│   └───────────────────────────────────┘       └────────────────┬────────────────┘   │
│                                                                │                    │
└────────────────────────────────────────────────────────────────┼────────────────────┘
                                                                 ▼
                                                  ┌─────────────────────────────┐
                                                  │  Named Volume               │
                                                  │  backend_uploads:/app/uploads│
                                                  └─────────────────────────────┘
```

| Service | Container | Base Image | Ports | Responsibility |
| :--- | :--- | :--- | :--- | :--- |
| **`frontend`** | `bharatvoice-frontend` | `nginx:alpine` *(multi-stage from Flutter)* | `8080:80` | Hosts the compiled Flutter Web SPA and reverse-proxies `/api/*` to `http://backend:3000/`. |
| **`backend`** | `bharatvoice-backend` | `node:20-alpine` | `3000:3000` | Processes voice/text civic queries, resolves intents across 5 languages, and serves status lookups. |

---

## 🚀 Quick Start (Zero-Config Docker)

### Prerequisites
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) with Compose V2 enabled.

### 1. Clone and Launch
```bash
git clone [https://github.com/BALASRISABHARI/BharatVoice-2.0.git](https://github.com/BALASRISABHARI/BharatVoice-2.0.git)
cd BharatVoice-2.0
docker compose up --build -d
```

### 2. Verify & Explore
| Endpoint | URL | Expected Response |
| :--- | :--- | :--- |
| **Web Application** | `http://localhost:8080` | Interactive BharatVoice multilingual UI |
| **Proxied Health Probe** | `http://localhost:8080/api/health` | `{"status":"ok","mode":"demo",...}` |
| **Direct Backend Health** | `http://localhost:3000/health` | `{"status":"ok","mode":"demo",...}` |

### 3. Tear Down
```bash
docker compose down
```

---

## 🔐 Optional: Enabling Live Google Cloud Speech (STT / TTS)

<details>
<summary><b>Click to expand Live Mode setup instructions</b></summary>
<br>

1. Create a local environment file from the template:
   ```bash
   cp .env.example .env
   ```
2. Place your Google Cloud service account JSON key at `backend/service-accountKey.json` *(automatically ignored by `.gitignore` and `.dockerignore`)*.
3. Uncomment the read-only secret mount in `docker-compose.yml`:
   ```yaml
   volumes:
     - backend_uploads:/app/uploads
     - ./backend/service-accountKey.json:/app/service-accountKey.json:ro
   ```
4. Recreate the stack:
   ```bash
   docker compose up --build -d
   ```

</details>

---

## 💻 Local Development (Without Docker)

<details>
<summary><b>Click to expand native Node.js & Flutter commands</b></summary>
<br>

### Backend (`backend/`)
```bash
cd backend
npm install
npm start
# Runs at http://localhost:3000
```

### Frontend (`mobile_app/`)
```bash
cd mobile_app
flutter pub get

# Launch Flutter Web pointing to local Express server
flutter run -d chrome --dart-define=API_BASE_URL=[http://127.0.0.1:3000](http://127.0.0.1:3000)

# Launch on Android Emulator / Device
flutter run
```

</details>

---

## 📡 API Reference

| Method | Direct Route | Nginx Proxy Route | Payload / Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | `/api/health` | Healthcheck returning active mode (`demo` or `live`) and UTC timestamp. |
| `POST` | `/voice` | `/api/voice` | `multipart/form-data` (`audio` file) → STT transcription, intent match, and TTS audio. |
| `POST` | `/query` | `/api/query` | JSON `{"text": "...", "language": "en"}` → Text-based civic intent and status query. |
| `POST` | `/get-status` | `/api/get-status` | JSON lookup for Scholarship, Ration Card, Aadhaar, Pension, or Passport records. |

### Supported Civic Intents
* **Greetings & Time:** `hello`, `vanakkam`, `namaste`, `namaskaram`, `time`, `neram`, `samay`
* **Citizen Services:** Scholarship Status • Ration Card Info • Aadhaar Services • Pension Info • Passport Status

---

## ⚙️ Automated CI/CD Pipeline

Every push or pull request to `main` triggers **`.github/workflows/ci-cd.yml`**, running a 3-job DAG pipeline:

```text
  ┌─────────────────────────┐      ┌─────────────────────────┐
  │       backend-ci        │      │       flutter-ci        │
  │  • npm ci               │      │  • flutter pub get      │
  │  • node --check         │      │  • flutter analyze      │
  │  • Demo Mode /health    │      │  • flutter test         │
  └────────────┬────────────┘      │  • flutter build web    │
               │                   └────────────┬────────────┘
               └───────────────┬────────────────┘
                               ▼
                 ┌───────────────────────────┐
                 │         docker-ci         │
                 │  • docker compose up -d   │
                 │  • Poll :8080/api/health  │
                 │  • docker compose down -v │
                 └───────────────────────────┘
```

---

## 📁 Project Structure

```text
BharatVoice-2.0/
├── .github/workflows/
│   └── ci-cd.yml              # Parallel Backend + Flutter CI & Docker Compose integration test
├── backend/
│   ├── Dockerfile             # Production Node.js 20 Alpine image with IPv4 HEALTHCHECK
│   ├── .dockerignore
│   ├── package.json
│   ├── server.js              # Express API with automatic Demo / Live mode fallback
│   └── usersDataset.js        # Citizen service dataset
├── mobile_app/
│   ├── Dockerfile             # Multi-stage Flutter Web release build + Nginx runtime
│   ├── .dockerignore
│   ├── nginx.conf             # SPA routing, 15MB upload cap, and /api/ reverse proxy
│   ├── lib/main.dart          # Cross-platform Android & Web UI
│   └── test/widget_test.dart  # Automated widget smoke test
├── .env.example               # Environment configuration template
├── docker-compose.yml         # Health-gated multi-container orchestration
└── README.md
```
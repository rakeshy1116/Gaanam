# Gaanam

A full-stack Spotify music analytics web application that analyses your listening habits and generates personalised music recommendations.

**Live MVP:** https://frontend.d3m1pixii726l5.amplifyapp.com/

---

## Architecture

<img width="824" alt="FSE-Architecture-Diagram" src="https://github.com/CSCI-5828-S24/team3-Gaanam-project/assets/33839890/cf7ef4f0-b548-4a3f-ae2b-62bd01a3c145">

### How it works

1. User logs in via **Spotify OAuth** on the frontend
2. The backend `/callback` endpoint exchanges the auth code for an access token and sends a message to **AWS SQS**
3. The **Collector** service picks up the SQS message, fetches the user's top songs and artists from the Spotify API, and stores them in **AWS DynamoDB**
4. The **Analyser** Flask API serves the stored data and Spotify recommendations back to the React frontend

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6 |
| Backend | Python 3, Flask 3 |
| Queue | AWS SQS |
| Database | AWS DynamoDB |
| Hosting | AWS EC2 (backend), AWS Amplify (frontend) |
| Monitoring | Prometheus |
| CI/CD | GitHub Actions |
| Testing | Jest, React Testing Library, Cypress (E2E) |

---

## Project Structure

```
Gaanam/
├── src/                          # React frontend
│   ├── App.js                    # Root component with routing
│   ├── Dashboard.js              # Main dashboard with nav and data display
│   ├── GetTopSong.js             # Top songs table component
│   ├── GetTopArtist.js           # Top artists table component
│   ├── InputDisplay.js           # Landing page / Spotify login
│   ├── css/                      # Component stylesheets
│   ├── data/                     # Mock/demo data (JSON)
│   └── images/                   # Static assets
├── collector_analyser/           # Python backend
│   ├── flask_analyser.py         # Flask API server
│   ├── flask_collector.py        # SQS consumer / data collector
│   ├── dynamodb_util.py          # DynamoDB helper functions
│   ├── sqs_util.py               # SQS helper functions
│   └── *_test.py                 # Unit tests
├── cypress/                      # End-to-end tests
│   └── e2e/                      # Cypress test specs
├── .github/workflows/            # GitHub Actions CI/CD
├── requirements.txt              # Python dependencies
├── package.json                  # Node.js dependencies
└── .env.example                  # Environment variable template
```

---

## Features

- **Top Songs** — View your most-played tracks for the last 4 weeks, 6 months, or 12 months
- **Top Artists** — View your most-listened-to artists across the same time ranges
- **Recommendations** — Get personalised Spotify recommendations based on your listening history
- **Add to Playlist** — Select songs and add them to your Gaanam playlist

---

## Local Development Setup

### Prerequisites

- Node.js 20+
- Python 3.11+
- AWS credentials configured (`~/.aws/credentials` or environment variables)
- A Spotify Developer account and registered app

### 1. Clone the repository

```bash
git clone https://github.com/rakeshy1116/Gaanam.git
cd Gaanam
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in the values:

```env
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
FLASK_SECRET_KEY=your_random_secret_key
SPOTIFY_REDIRECT_URI=http://127.0.0.1:5000/callback
FRONTEND_URL=http://localhost:3000
SQS_QUEUE_URL=https://sqs.us-east-2.amazonaws.com/your_account/your_queue
AWS_DEFAULT_REGION=us-east-2
```

To get Spotify credentials, create an app at https://developer.spotify.com/dashboard and add `http://127.0.0.1:5000/callback` as a Redirect URI.

### 3. Install backend dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the Flask API

```bash
cd collector_analyser
export $(cat ../.env | xargs)
python flask_analyser.py
```

The API will be available at `http://127.0.0.1:5000`.

### 5. Start the collector (in a separate terminal)

```bash
cd collector_analyser
export $(cat ../.env | xargs)
python flask_collector.py
```

### 6. Install frontend dependencies and start React

```bash
npm install
npm start
```

The frontend will open at `http://localhost:3000`.

---

## Running Tests

### Backend unit tests

```bash
python3 collector_analyser/flask_analyser_test_mock.py
python3 collector_analyser/flask_collector_test.py
python3 collector_analyser/dynamodb_util_test.py
```

### Frontend unit tests

```bash
npm test
```

### End-to-end tests (Cypress)

```bash
npx cypress open
```

---

## API Reference

All endpoints are served by `flask_analyser.py` (default port `5000`).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check — returns `{"status": "ok"}` |
| `GET` | `/login` | Redirects to Spotify OAuth login |
| `GET` | `/callback` | Spotify OAuth callback; queues user data collection |
| `GET` | `/topSong/<time_range>/<user_id>` | Returns top 10 songs. `time_range`: `short_term`, `medium_term`, `long_term` |
| `GET` | `/topArtist/<time_range>/<user_id>` | Returns top 10 artists. Same `time_range` values |
| `GET` | `/recommendations/<time_range>/<user_id>` | Returns 5 Spotify recommendations based on top songs |
| `POST` | `/addTracks/<user_id>` | Adds selected tracks to the user's Gaanam playlist |
| `GET` | `/metrics` | Prometheus metrics endpoint |

---

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/main.yml`) runs on every push to `main` and consists of three parallel jobs:

1. **test-backend** — Installs Python dependencies and runs all backend unit tests
2. **test-frontend** — Installs Node dependencies, runs Jest unit tests, and builds the React app
3. **deploy** — Runs only after both test jobs pass; copies code to EC2 and restarts gunicorn

---

## Links

- **Live App:** https://frontend.d3m1pixii726l5.amplifyapp.com/
- **Project Overview:** https://github.com/coloradocollective/5828_S24/wiki/Team-3-:-Gaanam
- **User Stories:** https://github.com/orgs/CSCI-5828-S24/projects/12

# Asset Tracker (FastAPI + Next.js)

A full-stack application for tracking assets with real-time price updates.

## Features

- Live USD prices for any crypto symbol via the free CoinGecko API (BTC, ETH, SOL, ADA, …); unknown symbols fall back to a manually entered price
- Live 24h price change % and trading volume per asset (from CoinGecko's markets endpoint), hidden when unavailable
- Individual price refresh functionality (60s server-side cache to respect API rate limits)
- Favorites system
- Responsive design
- Error handling and loading states

## Tech Stack

- Frontend: Next.js + Tailwind CSS + TypeScript
- Backend: FastAPI + SQLAlchemy + Pydantic
- Database: PostgreSQL (Neon) or SQLite

## Project Structure

```
/asset-tracker
  backend/
    main.py
    db.py
    models.py
    schemas.py
    crud.py
    routes/
      assets.py
      favorites.py
    utils/price_fetcher.py
    requirements.txt
  frontend/
    pages/
    components/
    styles/globals.css
    next.config.js
    tailwind.config.js
```

## Setup

### Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Create .env file
echo "DATABASE_URL=sqlite:///./dev.db" > .env
echo "FRONTEND_ORIGIN=http://localhost:3000" >> .env
echo "ALLOW_ALL_CORS=1" >> .env

# Create tables
python -c "from db import Base, engine; import models; Base.metadata.create_all(bind=engine)"

# Run API
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd frontend
echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api" > .env.local
npm install
npm run dev
```

## PostgreSQL Setup

1. Create a Neon project and get the connection URL
2. Update backend/.env with the PostgreSQL URL
3. Run the table creation command

## API Endpoints

- `GET /assets` - Get all assets
- `POST /assets` - Create new asset
- `PATCH /assets/{id}/favorite` - Toggle favorite
- `PATCH /assets/{id}/price` - Refresh price
- `DELETE /assets/{id}` - Delete asset
- `GET /favorites` - Get favorite assets
- `GET /health` - Health check

## Live Demo

- **Frontend**: https://asset-tracker-kashishpadhiar11s-projects.vercel.app
- **Backend API**: https://asset-tracker-kk7q.onrender.com (docs at `/docs`)

> **First load is slow (~50s).** The backend runs on Render's free tier, which
> spins down when idle. The first request after a period of inactivity — e.g.
> opening the demo fresh — has to cold-start the server and can take ~50 seconds,
> during which prices may appear blank. Give it a moment or reload once; every
> request after that responds instantly.

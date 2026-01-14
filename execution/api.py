from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import glob
import json
import os
from typing import List, Dict
from apscheduler.schedulers.background import BackgroundScheduler
import subprocess
import asyncio
from contextlib import asynccontextmanager

# --- Background Tasks ---
def run_weekly_scrape():
    print("Running scheduled weekly scrape...")
    subprocess.run(["python", "execution/news_fetcher.py"])
    subprocess.run(["python", "execution/summarizer.py", "--mode", "weekly"])

def run_monthly_aggregation():
    print("Running scheduled monthly aggregation...")
    subprocess.run(["python", "execution/summarizer.py", "--mode", "monthly"])

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    scheduler = BackgroundScheduler()
    # Schedule weekly scrape every Monday at 8 AM
    scheduler.add_job(run_weekly_scrape, 'cron', day_of_week='mon', hour=8, minute=0)
    # Schedule monthly aggregation on the 1st of every month at midnight
    scheduler.add_job(run_monthly_aggregation, 'cron', day=1, hour=0, minute=0)
    scheduler.start()
    print("Scheduler started.")
    yield
    # Shutdown
    scheduler.shutdown()

app = FastAPI(title="AI News API", lifespan=lifespan)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development, allow all
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SUMMARIES_DIR = ".tmp/summaries"

@app.get("/api/latest-weekly")
def get_latest_weekly():
    """Returns the most recent weekly digest."""
    files = glob.glob(os.path.join(SUMMARIES_DIR, "weekly_*.json"))
    if not files:
        raise HTTPException(status_code=404, detail="No weekly summaries found")
    
    latest_file = max(files, key=os.path.getctime)
    with open(latest_file, 'r') as f:
        return json.load(f)

@app.get("/api/monthly-archives")
def get_monthly_archives():
    """Returns a list of all monthly reports."""
    files = glob.glob(os.path.join(SUMMARIES_DIR, "monthly_*.json"))
    archives = []
    for file in files:
        with open(file, 'r') as f:
            archives.append(json.load(f))
    
    # Sort by date descending
    archives.sort(key=lambda x: x['date'], reverse=True)
    return archives

@app.get("/api/big-updates")
def get_big_updates():
    """Returns curated big updates."""
    try:
        with open("execution/big_updates_data.json", "r") as f:
            return json.load(f)
    except FileNotFoundError:
        return []

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

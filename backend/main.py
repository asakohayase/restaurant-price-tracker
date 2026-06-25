from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from scraper import scrape_restaurant_prices
import uvicorn

load_dotenv()

app = FastAPI(title="Restaurant Price Tracker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/compare")
async def compare_prices(
    restaurant: str = Query(..., description="Restaurant name"),
    location: str = Query(..., description="City or neighborhood"),
):
    if not restaurant.strip() or not location.strip():
        raise HTTPException(status_code=400, detail="Restaurant and location are required")
    try:
        results = await scrape_restaurant_prices(restaurant.strip(), location.strip())
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

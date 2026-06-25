import httpx
import asyncio
import os

TINYFISH_API_KEY = os.environ.get("TINYFISH_API_KEY", "")
AGENT_URL = "https://agent.tinyfish.ai/v1/automation/run"

PLATFORMS = {
    "doordash": "https://www.doordash.com",
    "ubereats": "https://www.ubereats.com",
    "grubhub": "https://www.grubhub.com",
}

OUTPUT_SCHEMA = {
    "type": "object",
    "properties": {
        "restaurant_name": {"type": "string"},
        "delivery_fee": {"type": "string"},
        "service_fee": {"type": "string"},
        "estimated_delivery_time": {"type": "string"},
        "menu_items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "price": {"type": "number"},
                    "description": {"type": "string"},
                },
                "required": ["name", "price"],
            },
        },
    },
    "required": ["restaurant_name", "menu_items"],
}


async def scrape_platform(
    client: httpx.AsyncClient,
    platform: str,
    base_url: str,
    restaurant: str,
    location: str,
):
    goal = (
        f'Search for "{restaurant}" restaurant in {location} on this delivery platform. '
        f"Navigate to the restaurant's menu page. "
        f"Extract the top 5 most popular or featured menu items with their prices, "
        f"the delivery fee, any service fee shown, and the estimated delivery time. "
        f"If the restaurant is not available on this platform, return null for all fields."
    )

    payload = {
        "url": base_url,
        "goal": goal,
        "output_schema": OUTPUT_SCHEMA,
        "browser_profile": "stealth",
        "agent_config": {"max_steps": 25, "max_duration_seconds": 150},
    }

    try:
        response = await client.post(
            AGENT_URL,
            headers={"X-API-Key": TINYFISH_API_KEY},
            json=payload,
            timeout=200,
        )
        data = response.json()
        if data.get("status") == "COMPLETED" and data.get("result"):
            return {"platform": platform, "data": data["result"], "error": None}
        return {
            "platform": platform,
            "data": None,
            "error": data.get("error", "Agent did not complete successfully"),
        }
    except Exception as e:
        return {"platform": platform, "data": None, "error": str(e)}


async def scrape_restaurant_prices(restaurant: str, location: str):
    async with httpx.AsyncClient() as client:
        tasks = [
            scrape_platform(client, platform, base_url, restaurant, location)
            for platform, base_url in PLATFORMS.items()
        ]
        results = await asyncio.gather(*tasks)

    return {"restaurant": restaurant, "location": location, "platforms": list(results)}

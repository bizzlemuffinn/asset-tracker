import httpx
from typing import Optional


async def fetch_price_coingecko(symbol: str) -> Optional[float]:
  mapping = {
    "BTC": "bitcoin",
    "ETH": "ethereum",
  }
  coin = mapping.get(symbol.upper())
  if not coin:
    return None
  url = f"https://api.coingecko.com/api/v3/simple/price?ids={coin}&vs_currencies=usd"
  async with httpx.AsyncClient(timeout=10) as client:
    resp = await client.get(url)
    resp.raise_for_status()
    data = resp.json()
    return float(data.get(coin, {}).get("usd")) if data.get(coin) else None



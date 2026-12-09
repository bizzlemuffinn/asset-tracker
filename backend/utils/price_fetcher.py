import time
import logging
import httpx
from typing import Optional

logger = logging.getLogger("uvicorn")

COINGECKO_MARKETS_URL = "https://api.coingecko.com/api/v3/coins/markets"

# Simple in-memory price cache so repeated dashboard refreshes don't hammer the
# free (unauthenticated, rate-limited) CoinGecko API. symbol -> (price, ts).
# Successful prices are cached longer; failures (rate limits, transient errors)
# are cached only briefly so one throttled call doesn't blank a symbol for a
# full minute.
_SUCCESS_TTL_SECONDS = 60
_FAILURE_TTL_SECONDS = 10
_price_cache: dict[str, tuple[Optional[float], float]] = {}


async def fetch_price_coingecko(symbol: str) -> Optional[float]:
  """Return the current USD price for a crypto `symbol` (e.g. BTC, ETH, SOL).

  Resolves any symbol via CoinGecko's markets endpoint rather than a hardcoded
  map. On symbol collisions (several coins share a ticker) the coin with the
  best market-cap rank wins. Returns None on unknown symbols, rate limits, or
  any network/parse error so callers can fall back to a user-supplied price and
  never surface a 500.
  """
  key = symbol.strip().upper()
  if not key:
    return None

  cached = _price_cache.get(key)
  if cached:
    ttl = _SUCCESS_TTL_SECONDS if cached[0] is not None else _FAILURE_TTL_SECONDS
    if (time.monotonic() - cached[1]) < ttl:
      return cached[0]

  price: Optional[float] = None
  try:
    params = {"vs_currency": "usd", "symbols": key.lower()}
    async with httpx.AsyncClient(timeout=10) as client:
      resp = await client.get(COINGECKO_MARKETS_URL, params=params)
      resp.raise_for_status()
      coins = resp.json()

    if isinstance(coins, list) and coins:
      matches = [c for c in coins if str(c.get("symbol", "")).upper() == key]
      candidates = matches or coins
      # Prefer the most prominent coin for this ticker (lowest rank number).
      candidates.sort(key=lambda c: (c.get("market_cap_rank") is None, c.get("market_cap_rank") or 0))
      raw_price = candidates[0].get("current_price")
      price = float(raw_price) if raw_price is not None else None
  except Exception as exc:
    logger.warning("CoinGecko price fetch failed for %s: %s", key, exc)
    price = None

  _price_cache[key] = (price, time.monotonic())
  return price

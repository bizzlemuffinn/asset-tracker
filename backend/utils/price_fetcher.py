import time
import logging
import httpx
from typing import Optional, TypedDict

logger = logging.getLogger("uvicorn")

COINGECKO_MARKETS_URL = "https://api.coingecko.com/api/v3/coins/markets"

# Simple in-memory quote cache so repeated dashboard refreshes don't hammer the
# free (unauthenticated, rate-limited) CoinGecko API. symbol -> (quote, ts).
# Successful quotes are cached longer; failures (rate limits, transient errors)
# are cached only briefly so one throttled call doesn't blank a symbol for a
# full minute.
_SUCCESS_TTL_SECONDS = 60
_FAILURE_TTL_SECONDS = 10


class Quote(TypedDict):
  price: float
  change_24h: Optional[float]
  volume_24h: Optional[float]


_quote_cache: dict[str, tuple[Optional[Quote], float]] = {}


async def fetch_quote_coingecko(symbol: str) -> Optional[Quote]:
  """Return a live quote (USD price, 24h % change, 24h volume) for a crypto
  `symbol` (e.g. BTC, ETH, SOL).

  Resolves any symbol via CoinGecko's markets endpoint rather than a hardcoded
  map. On symbol collisions (several coins share a ticker) the coin with the
  best market-cap rank wins. Returns None on unknown symbols, rate limits, or
  any network/parse error so callers can fall back to a user-supplied price and
  never surface a 500.
  """
  key = symbol.strip().upper()
  if not key:
    return None

  cached = _quote_cache.get(key)
  if cached:
    ttl = _SUCCESS_TTL_SECONDS if cached[0] is not None else _FAILURE_TTL_SECONDS
    if (time.monotonic() - cached[1]) < ttl:
      return cached[0]

  quote: Optional[Quote] = None
  try:
    params = {
      "vs_currency": "usd",
      "symbols": key.lower(),
      "price_change_percentage": "24h",
    }
    async with httpx.AsyncClient(timeout=10) as client:
      resp = await client.get(COINGECKO_MARKETS_URL, params=params)
      resp.raise_for_status()
      coins = resp.json()

    if isinstance(coins, list) and coins:
      matches = [c for c in coins if str(c.get("symbol", "")).upper() == key]
      candidates = matches or coins
      # Prefer the most prominent coin for this ticker (lowest rank number).
      candidates.sort(key=lambda c: (c.get("market_cap_rank") is None, c.get("market_cap_rank") or 0))
      top = candidates[0]
      raw_price = top.get("current_price")
      if raw_price is not None:
        change = top.get("price_change_percentage_24h")
        volume = top.get("total_volume")
        quote = {
          "price": float(raw_price),
          "change_24h": float(change) if change is not None else None,
          "volume_24h": float(volume) if volume is not None else None,
        }
  except Exception as exc:
    logger.warning("CoinGecko quote fetch failed for %s: %s", key, exc)
    quote = None

  _quote_cache[key] = (quote, time.monotonic())
  return quote


async def fetch_price_coingecko(symbol: str) -> Optional[float]:
  """Backwards-compatible helper: return just the USD price, or None."""
  quote = await fetch_quote_coingecko(symbol)
  return quote["price"] if quote else None

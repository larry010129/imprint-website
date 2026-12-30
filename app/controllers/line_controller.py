"""Per-order LINE link: records when a customer opens our LINE chat from an order.

LINE only tells the account owner's Messaging API webhook about sent messages, so
without it "opened the chat" is the most we can know. Staff confirm the message.
"""

from __future__ import annotations

import hmac
import logging
import re
from urllib.parse import quote, urlencode

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse

from app.auth import _jwt_secret, get_user_id
from app.database import get_connection
from app.host_redirect import _public_site_base
from app.totp import qr_data_url

log = logging.getLogger(__name__)

router = APIRouter(tags=["line"])

LINE_ADD_URL = "https://lin.ee/ktVBtmx"
# Opens the chat with the text typed in; LINE supports it on iOS and Android only.
LINE_MESSAGE_URL = "https://line.me/R/oaMessage/%40imprint-diamond/?"

_NUMBER_RE = re.compile(r"[\w-]{1,40}", re.ASCII)
_PHONE_RE = re.compile(r"iPhone|iPad|iPod|Android", re.IGNORECASE)
_MAX_ORDERS = 20


def _numbers(raw: str) -> list[str]:
    found = [n for n in raw.split(",") if _NUMBER_RE.fullmatch(n)]
    return list(dict.fromkeys(found))[:_MAX_ORDERS]


def _signature(numbers: list[str]) -> str:
    msg = ("line-order:" + ",".join(numbers)).encode()
    return hmac.new(_jwt_secret().encode(), msg, "sha256").hexdigest()[:20]


@router.get("/api/order-line")
def order_line(request: Request, orders: str = "", qr: bool = False) -> JSONResponse:
    """The signed-in owner's tracked link for these orders, and whether it was used."""
    user_id = get_user_id(request)
    if not user_id:
        raise HTTPException(status_code=401, detail="not signed in")
    with get_connection() as conn, conn.cursor() as cur:
        cur.execute(
            """
            select order_number, status_timestamps ? 'line_opened' as opened
            from orders
            where user_id = %s and order_number = any(%s)
            order by order_number
            """,
            (user_id, _numbers(orders)),
        )
        rows = cur.fetchall()
    if not rows:
        raise HTTPException(status_code=404, detail="not found")

    numbers = [row["order_number"] for row in rows]
    base = _public_site_base() or str(request.base_url).rstrip("/")
    query = urlencode({"o": ",".join(numbers), "t": _signature(numbers)}, safe=",")
    body = {"opened": all(row["opened"] for row in rows), "url": f"{base}/line/open?{query}"}
    if qr:
        body["qr"] = qr_data_url(body["url"])
    return JSONResponse(body, headers={"Cache-Control": "no-store"})


@router.get("/line/open")
def open_line(request: Request, o: str = "", t: str = "") -> RedirectResponse:
    """Stamp the orders, then go to LINE. Always reaches LINE, even if stamping fails."""
    numbers = _numbers(o)
    target = LINE_ADD_URL
    if numbers and hmac.compare_digest(t.encode(), _signature(numbers).encode()):
        if _PHONE_RE.search(request.headers.get("user-agent", "")):
            target = LINE_MESSAGE_URL + quote("訂單編號：" + "、".join(numbers))
        try:
            with get_connection() as conn, conn.cursor() as cur:
                cur.execute(
                    """
                    update orders
                    set status_timestamps = status_timestamps
                      || jsonb_build_object('line_opened', now())
                    where order_number = any(%s)
                      and not (status_timestamps ? 'line_opened')
                    """,
                    (numbers,),
                )
        except Exception:
            log.exception("could not record LINE open")
    return RedirectResponse(
        target, status_code=302, headers={"Cache-Control": "no-store", "X-Robots-Tag": "noindex"}
    )

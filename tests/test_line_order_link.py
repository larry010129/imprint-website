"""Tracked LINE link: only the owner gets it, and only a real link stamps an order."""

from contextlib import contextmanager
from urllib.parse import unquote, urlsplit

import pytest
from fastapi.testclient import TestClient

from app.controllers import line_controller
from main import app

IPHONE = {"user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)"}
client = TestClient(app, follow_redirects=False)


@pytest.fixture
def db(monkeypatch):
    """Orders owned by u1; number -> opened. Records every statement."""
    state = {"orders": {"ID1": False, "ID2": False}, "user": "u1", "sql": []}

    class Cursor:
        def __enter__(self):
            return self

        def __exit__(self, *_):
            return False

        def execute(self, sql, params):
            state["sql"].append(" ".join(sql.split()))
            wanted = params[-1]
            if sql.strip().startswith("update"):
                for number in wanted:
                    if number in state["orders"]:
                        state["orders"][number] = True
                return
            owner = params[0]
            self.rows = [
                {"order_number": n, "opened": seen}
                for n, seen in sorted(state["orders"].items())
                if owner == "u1" and n in wanted
            ]

        def fetchall(self):
            return self.rows

    class Conn:
        cursor = staticmethod(Cursor)

    @contextmanager
    def connect():
        yield Conn()

    monkeypatch.setenv("JWT_SECRET", "test-only-secret-for-line-links-0123456789")
    monkeypatch.setattr(line_controller, "get_connection", connect)
    monkeypatch.setattr(line_controller, "get_user_id", lambda request: state["user"])
    return state


def _link(orders="ID1"):
    parts = urlsplit(client.get(f"/api/order-line?orders={orders}").json()["url"])
    return f"{parts.path}?{parts.query}"


def test_opening_from_phone_stamps_order_and_prefills_number(db):
    link = _link()
    assert client.get("/api/order-line?orders=ID1").json()["opened"] is False

    res = client.get(link, headers=IPHONE)
    assert res.status_code == 302
    assert res.headers["location"].startswith("https://line.me/R/oaMessage/%40imprint-diamond/?")
    assert unquote(res.headers["location"]).endswith("訂單編號：ID1")
    assert client.get("/api/order-line?orders=ID1").json()["opened"] is True
    assert db["orders"]["ID2"] is False


def test_computer_goes_to_add_friend_page(db):
    res = client.get(_link(), headers={"user-agent": "Mozilla/5.0 (Windows NT 10.0)"})
    assert res.headers["location"] == line_controller.LINE_ADD_URL
    assert db["orders"]["ID1"] is True


def test_several_orders_need_every_one_opened(db):
    client.get(_link("ID1"), headers=IPHONE)
    assert client.get("/api/order-line?orders=ID1,ID2").json()["opened"] is False
    client.get(_link("ID1,ID2"), headers=IPHONE)
    assert client.get("/api/order-line?orders=ID1,ID2").json()["opened"] is True


@pytest.mark.parametrize("query", ["o=ID2", "o=ID2&t=bad", "o=ID2&t=%E9%8A%98", ""])
def test_forged_link_reaches_line_without_stamping(db, query):
    res = client.get(f"/line/open?{query}", headers=IPHONE)
    assert res.headers["location"] == line_controller.LINE_ADD_URL
    assert not any(db["orders"].values())


def test_signature_does_not_carry_over_to_another_order(db):
    client.get(_link("ID1").replace("ID1", "ID2"), headers=IPHONE)
    assert not any(db["orders"].values())


def test_database_failure_still_opens_line(db, monkeypatch):
    link = _link()

    def broken():
        raise RuntimeError("db down")

    monkeypatch.setattr(line_controller, "get_connection", broken)
    assert client.get(link, headers=IPHONE).headers["location"].startswith("https://line.me/")


def test_link_is_for_the_owner_only(db):
    db["user"] = "someone-else"
    assert client.get("/api/order-line?orders=ID1").status_code == 404
    db["user"] = None
    assert client.get("/api/order-line?orders=ID1").status_code == 401


def test_qr_only_when_asked(db):
    assert "qr" not in client.get("/api/order-line?orders=ID1").json()
    qr = client.get("/api/order-line?orders=ID1&qr=1").json()["qr"]
    assert qr.startswith("data:image/png;base64,")

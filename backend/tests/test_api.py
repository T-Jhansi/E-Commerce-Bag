import os

os.environ["DATABASE_URL"] = "sqlite:///./test.db"
os.environ["ADMIN_PASSWORD"] = "pw"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def setup_module():
    if os.path.exists("test.db"):
        os.remove("test.db")


def test_flow():
    with TestClient(app) as c:
        products = c.get("/api/products").json()
        assert len(products) == 163
        p = products[0]

        order = c.post("/api/orders", json={
            "lines": [{"productId": p["id"], "quantity": 1}],
            "customerName": "A", "phone": "9999999999", "address": "x", "city": "y", "pincode": "400001",
        })
        assert order.status_code == 201
        o = order.json()
        assert o["total"] == p["price"] + (0 if p["price"] >= 2500 else 99)
        assert c.get(f"/api/products/{p['id']}").json()["stock"] == p["stock"] - 1
        assert c.post("/api/orders", json={"lines": [{"productId": p["id"], "quantity": 9999}],
            "customerName": "A", "phone": "1", "address": "x", "city": "y", "pincode": "1"}).status_code == 409

        assert c.get("/api/orders").status_code == 401
        assert c.get("/api/orders/lookup", params={"q": "9999999999"}).json()[0]["id"] == o["id"]

        tok = c.post("/api/admin/login", json={"username": "admin", "password": "pw"}).json()["token"]
        h = {"Authorization": f"Bearer {tok}"}
        assert c.post("/api/admin/login", json={"username": "admin", "password": "no"}).status_code == 401
        r = c.patch(f"/api/orders/{o['id']}/status", json={"status": "Shipped", "note": "on its way"}, headers=h)
        assert r.json()["status"] == "Shipped" and len(r.json()["notes"]) == 1
        assert c.patch(f"/api/orders/{o['id']}/status", json={"status": "Bogus"}, headers=h).status_code == 422
        assert len(c.get("/api/orders", headers=h).json()) == 1

        w = c.post("/api/warranty", json={"productName": "x", "serialNumber": "S1", "purchaseDate": "2026-01-01",
            "customerName": "A", "phone": "9999999999"}).json()
        assert c.post(f"/api/warranty/{w['id']}/claim", json={"claimReason": "strap"}).json()["status"] == "Claim Requested"

        t = c.post("/api/tickets", json={"customerName": "A", "phone": "9", "bagType": "t", "bagTag": "T", "issue": "zip"})
        assert t.json()["id"] == "FMB-1001"

        dealer = next(d for d in c.get("/api/dealers").json() if d.get("hasClockRoom"))
        b = c.post("/api/bookings", json={"dealerId": dealer["id"], "customerName": "A", "phone": "9",
            "bagDescription": "bag", "dropOffDate": "2026-12-20", "amount": 100,
            "razorpayOrderId": "o", "razorpayPaymentId": "p"})
        assert b.status_code == 201 and len(b.json()["otp"]) == 6

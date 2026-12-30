import re
import secrets
from contextlib import asynccontextmanager
from datetime import date, datetime, timezone
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict

from . import db
from .auth import check_login, make_token, require_admin
from .seed import seed_if_empty
from .config import CORS_ORIGINS, FLAT_SHIPPING, FREE_SHIPPING_THRESHOLD

@asynccontextmanager
async def lifespan(_: FastAPI):
    db.init_db()
    seed_if_empty()
    yield


app = FastAPI(title="North Pole API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"]
TICKET_STATUSES = ["Received", "In Service", "Ready for Pickup", "Returned", "Cancelled"]
WARRANTY_STATUSES = ["Active", "Claim Requested", "Claim Approved", "Claim Rejected", "Expired"]
BOOKING_STATUSES = ["Reserved", "Checked In", "Claimed", "Cancelled"]
CATEGORIES = ["Backpacks", "Travel", "Laptop Bags", "Totes", "Accessories"]


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


class Body(BaseModel):
    """Accepts the frontend's camelCase fields as-is and keeps unknown ones."""

    model_config = ConfigDict(extra="allow")


# ---------------------------------------------------------------- health/auth
@app.get("/api/health")
def health():
    return {"status": "ok"}


class Login(BaseModel):
    username: str
    password: str


@app.post("/api/admin/login")
def admin_login(body: Login):
    if not check_login(body.username, body.password):
        raise HTTPException(401, "Wrong username or password")
    return {"token": make_token(body.username)}


@app.get("/api/admin/verify")
def admin_verify(user: str = Depends(require_admin)):
    return {"user": user}


# ------------------------------------------------------------------- helpers
def _status_update(collection: str, id_: str, statuses: list[str], payload: dict, author: str):
    status = payload.get("status")
    if status not in statuses:
        raise HTTPException(422, f"status must be one of {statuses}")
    with db.session() as s:
        doc = db.get_doc(s, collection, id_)
        if not doc:
            raise HTTPException(404, "Not found")
        doc["status"] = status
        doc["updatedAt"] = now()
        if collection == "bookings":
            if status == "Checked In":
                doc["checkedInAt"] = now()
            if status == "Claimed":
                doc["claimedAt"] = now()
        if payload.get("note"):
            doc.setdefault("notes", []).append(
                {"id": secrets.token_hex(4), "date": now(), "author": author, "text": payload["note"]}
            )
        return db.save_doc(s, collection, doc)


def _add_note(collection: str, id_: str, payload: dict, author: str):
    text = (payload.get("text") or "").strip()
    if not text:
        raise HTTPException(422, "text is required")
    with db.session() as s:
        doc = db.get_doc(s, collection, id_)
        if not doc:
            raise HTTPException(404, "Not found")
        doc.setdefault("notes", []).append(
            {"id": secrets.token_hex(4), "date": now(), "author": author, "text": text}
        )
        doc["updatedAt"] = now()
        return db.save_doc(s, collection, doc)


def _lookup(collection: str, q: str):
    """Customer tracking: match by record id or phone number."""
    q = q.strip().lower()
    if not q:
        return []
    with db.session() as s:
        return [
            d
            for d in db.list_docs(s, collection)
            if d["id"].lower() == q or re.sub(r"\D", "", d.get("phone", "")) == re.sub(r"\D", "", q) != ""
        ]


def _register_admin_crud(collection: str, path: str, statuses: list[str] | None):
    """Admin-only list/get/patch/delete (+status, +notes) for a collection."""

    @app.get(f"/api/{path}", name=f"list_{collection}")
    def list_all(_: str = Depends(require_admin)):
        with db.session() as s:
            docs = db.list_docs(s, collection)
        return sorted(docs, key=lambda d: d.get("createdAt", ""), reverse=True)

    @app.get(f"/api/{path}/lookup", name=f"lookup_{collection}")
    def lookup(q: str):
        return _lookup(collection, q)

    @app.get(f"/api/{path}/{{id_}}", name=f"get_{collection}")
    def get_one(id_: str):
        with db.session() as s:
            doc = db.get_doc(s, collection, id_)
        if not doc:
            raise HTTPException(404, "Not found")
        return doc

    @app.patch(f"/api/{path}/{{id_}}", name=f"patch_{collection}")
    def patch(id_: str, body: Body, _: str = Depends(require_admin)):
        with db.session() as s:
            doc = db.get_doc(s, collection, id_)
            if not doc:
                raise HTTPException(404, "Not found")
            changes = {k: v for k, v in body.model_dump().items() if k not in ("id", "createdAt")}
            doc.update(changes)
            doc["updatedAt"] = now()
            return db.save_doc(s, collection, doc)

    @app.delete(f"/api/{path}/{{id_}}", name=f"delete_{collection}", status_code=204)
    def delete(id_: str, _: str = Depends(require_admin)):
        with db.session() as s:
            if not db.delete_doc(s, collection, id_):
                raise HTTPException(404, "Not found")

    @app.post(f"/api/{path}/{{id_}}/notes", name=f"note_{collection}")
    def note(id_: str, body: Body, admin: str = Depends(require_admin)):
        return _add_note(collection, id_, body.model_dump(), admin)

    if statuses:

        @app.patch(f"/api/{path}/{{id_}}/status", name=f"status_{collection}")
        def status(id_: str, body: Body, admin: str = Depends(require_admin)):
            return _status_update(collection, id_, statuses, body.model_dump(), admin)


# ------------------------------------------------------------------ products
@app.get("/api/products")
def list_products(
    category: str | None = None,
    q: str | None = None,
    featured: bool | None = None,
):
    with db.session() as s:
        items = db.list_docs(s, "products")
    if category:
        items = [p for p in items if p["category"] == category]
    if featured is not None:
        items = [p for p in items if bool(p.get("featured")) == featured]
    if q:
        ql = q.lower()
        items = [p for p in items if ql in p["name"].lower() or ql in p.get("description", "").lower()]
    return sorted(items, key=lambda p: p["id"])


@app.get("/api/products/{id_or_slug}")
def get_product(id_or_slug: str):
    with db.session() as s:
        for p in db.list_docs(s, "products"):
            if id_or_slug in (p["id"], p["slug"]):
                return p
    raise HTTPException(404, "Product not found")


@app.post("/api/products", status_code=201)
def create_product(body: Body, _: str = Depends(require_admin)):
    data = body.model_dump()
    for field in ("name", "category", "price", "description", "colorway", "image", "stock"):
        if data.get(field) in (None, ""):
            raise HTTPException(422, f"{field} is required")
    if data["category"] not in CATEGORIES:
        raise HTTPException(422, f"category must be one of {CATEGORIES}")
    with db.session() as s:
        data["id"] = db.next_id(s, "products", "BAG", start=1, width=3)
        data["slug"] = slugify(data["name"])
        data["createdAt"] = data["updatedAt"] = now()
        return db.save_doc(s, "products", data)


@app.patch("/api/products/{id_}")
def update_product(id_: str, body: Body, _: str = Depends(require_admin)):
    with db.session() as s:
        doc = db.get_doc(s, "products", id_)
        if not doc:
            raise HTTPException(404, "Product not found")
        doc.update({k: v for k, v in body.model_dump().items() if k not in ("id", "slug", "createdAt")})
        doc["updatedAt"] = now()
        return db.save_doc(s, "products", doc)


@app.delete("/api/products/{id_}", status_code=204)
def delete_product(id_: str, _: str = Depends(require_admin)):
    with db.session() as s:
        if not db.delete_doc(s, "products", id_):
            raise HTTPException(404, "Product not found")


# -------------------------------------------------------------------- orders
class OrderLineIn(BaseModel):
    productId: str
    quantity: int


class OrderIn(BaseModel):
    lines: list[OrderLineIn]
    customerName: str
    phone: str
    email: str | None = None
    address: str
    city: str
    pincode: str
    paymentMethod: str = "Cash on Delivery"
    razorpayPaymentId: str | None = None


@app.post("/api/orders", status_code=201)
def create_order(body: OrderIn):
    if not body.lines:
        raise HTTPException(422, "Order has no items")
    if body.paymentMethod not in ("Cash on Delivery", "Razorpay"):
        raise HTTPException(422, "Invalid paymentMethod")
    with db.session() as s:
        lines, subtotal = [], 0
        for item in body.lines:
            product = db.get_doc(s, "products", item.productId)
            if not product:
                raise HTTPException(404, f"Product {item.productId} not found")
            if item.quantity < 1 or item.quantity > product["stock"]:
                raise HTTPException(409, f"Only {product['stock']} of {product['name']} in stock")
            subtotal += product["price"] * item.quantity  # price comes from the server, never the client
            lines.append(
                {"productId": product["id"], "name": product["name"], "price": product["price"], "quantity": item.quantity}
            )
        for line in lines:
            product = db.get_doc(s, "products", line["productId"])
            product["stock"] -= line["quantity"]
            db.save_doc(s, "products", product)
        shipping = 0 if subtotal >= FREE_SHIPPING_THRESHOLD else FLAT_SHIPPING
        order = {
            **body.model_dump(exclude={"lines"}),
            "id": db.next_id(s, "orders", "ORD"),
            "lines": lines,
            "subtotal": subtotal,
            "shipping": shipping,
            "total": subtotal + shipping,
            "status": "Pending",
            "notes": [],
            "createdAt": now(),
            "updatedAt": now(),
        }
        return db.save_doc(s, "orders", order)


_register_admin_crud("orders", "orders", ORDER_STATUSES)


# ------------------------------------------------------------ service tickets
class TicketIn(BaseModel):
    customerName: str
    phone: str
    email: str | None = None
    bagType: str
    bagBrand: str | None = None
    bagTag: str
    issue: str


@app.post("/api/tickets", status_code=201)
def create_ticket(body: TicketIn):
    with db.session() as s:
        ticket = {
            **body.model_dump(),
            "id": db.next_id(s, "tickets", "FMB"),
            "dropOffDate": date.today().isoformat(),
            "status": "Received",
            "notes": [],
            "createdAt": now(),
            "updatedAt": now(),
        }
        return db.save_doc(s, "tickets", ticket)


_register_admin_crud("tickets", "tickets", TICKET_STATUSES)


# ------------------------------------------------------------------ warranty
class WarrantyIn(BaseModel):
    productName: str
    orderId: str | None = None
    serialNumber: str
    purchaseDate: str
    warrantyYears: int = 2
    customerName: str
    phone: str
    email: str | None = None


@app.post("/api/warranty", status_code=201)
def register_warranty(body: WarrantyIn):
    with db.session() as s:
        reg = {
            **body.model_dump(),
            "id": db.next_id(s, "warranty", "WR"),
            "status": "Active",
            "notes": [],
            "createdAt": now(),
            "updatedAt": now(),
        }
        return db.save_doc(s, "warranty", reg)


class ClaimIn(BaseModel):
    claimReason: str


@app.post("/api/warranty/{id_}/claim")
def request_claim(id_: str, body: ClaimIn):
    with db.session() as s:
        reg = db.get_doc(s, "warranty", id_)
        if not reg:
            raise HTTPException(404, "Registration not found")
        if reg["status"] != "Active":
            raise HTTPException(409, f"Cannot claim: status is {reg['status']}")
        reg.update(status="Claim Requested", claimReason=body.claimReason, updatedAt=now())
        return db.save_doc(s, "warranty", reg)


_register_admin_crud("warranty", "warranty", WARRANTY_STATUSES)


# ------------------------------------------------------------------- dealers
@app.get("/api/dealers")
def list_dealers(q: str | None = None):
    with db.session() as s:
        items = db.list_docs(s, "dealers")
    if q:
        ql = q.lower()
        items = [d for d in items if ql in d["city"].lower() or ql in d["state"].lower() or ql in d["name"].lower()]
    return sorted(items, key=lambda d: d["id"])


@app.post("/api/dealers", status_code=201)
def create_dealer(body: Body, _: str = Depends(require_admin)):
    data = body.model_dump()
    for field in ("name", "city", "state", "address", "phone", "lat", "lng"):
        if data.get(field) in (None, ""):
            raise HTTPException(422, f"{field} is required")
    with db.session() as s:
        data["id"] = db.next_id(s, "dealers", "DLR", start=1, width=3)
        data["createdAt"] = data["updatedAt"] = now()
        return db.save_doc(s, "dealers", data)


@app.get("/api/dealers/{id_}")
def get_dealer(id_: str):
    with db.session() as s:
        doc = db.get_doc(s, "dealers", id_)
    if not doc:
        raise HTTPException(404, "Dealer not found")
    return doc


@app.patch("/api/dealers/{id_}")
def update_dealer(id_: str, body: Body, _: str = Depends(require_admin)):
    with db.session() as s:
        doc = db.get_doc(s, "dealers", id_)
        if not doc:
            raise HTTPException(404, "Dealer not found")
        doc.update({k: v for k, v in body.model_dump().items() if k not in ("id", "createdAt")})
        doc["updatedAt"] = now()
        return db.save_doc(s, "dealers", doc)


@app.delete("/api/dealers/{id_}", status_code=204)
def delete_dealer(id_: str, _: str = Depends(require_admin)):
    with db.session() as s:
        if not db.delete_doc(s, "dealers", id_):
            raise HTTPException(404, "Dealer not found")


# ---------------------------------------------------------------- clock room
class BookingIn(BaseModel):
    dealerId: str
    customerName: str
    phone: str
    email: str | None = None
    bagDescription: str
    itemCount: int = 1
    durationDays: int = 1
    dropOffDate: str
    amount: float
    razorpayOrderId: str
    razorpayPaymentId: str


@app.post("/api/bookings", status_code=201)
def create_booking(body: BookingIn):
    with db.session() as s:
        dealer = db.get_doc(s, "dealers", body.dealerId)
        if not dealer or not dealer.get("hasClockRoom"):
            raise HTTPException(422, "That dealer has no Clock Room")
        booking = {
            **body.model_dump(),
            "id": db.next_id(s, "bookings", "CRB"),
            "dealerName": dealer["name"],
            "dealerAddress": dealer["address"],
            "otp": f"{secrets.randbelow(1_000_000):06d}",
            "status": "Reserved",
            "notes": [],
            "createdAt": now(),
            "updatedAt": now(),
        }
        return db.save_doc(s, "bookings", booking)


_register_admin_crud("bookings", "bookings", BOOKING_STATUSES)


# ------------------------------------------------------------- OEM enquiries
class EnquiryIn(BaseModel):
    fullName: str
    company: str
    email: str
    phone: str
    requirementType: str
    bagType: str
    quantity: str
    customisations: list[str] = []
    details: str = ""
    files: list[str] = []


@app.post("/api/enquiries", status_code=201)
def create_enquiry(body: EnquiryIn):
    with db.session() as s:
        enquiry = {
            **body.model_dump(),
            "id": db.next_id(s, "enquiries", "OEM"),
            "createdAt": now(),
            "updatedAt": now(),
        }
        return db.save_doc(s, "enquiries", enquiry)


_register_admin_crud("enquiries", "enquiries", None)


# ---------------------------------------------------------------- newsletter
class NewsletterIn(BaseModel):
    email: str


@app.post("/api/newsletter", status_code=201)
def subscribe_newsletter(body: NewsletterIn):
    email = body.email.strip().lower()
    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email):
        raise HTTPException(422, "Enter a valid email address")
    with db.session() as s:
        for existing in db.list_docs(s, "newsletter"):
            if existing["email"] == email:
                return existing
        sub = {
            "id": db.next_id(s, "newsletter", "NL"),
            "email": email,
            "createdAt": now(),
            "updatedAt": now(),
        }
        return db.save_doc(s, "newsletter", sub)


_register_admin_crud("newsletter", "newsletter", None)

# North Pole API (FastAPI)

Backend for the North Pole bag store. JSON shapes match `src/lib/types.ts`
(camelCase), so the frontend's `lib/*-store.ts` files can be swapped for API calls.

## Run
```
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env      # then edit the admin password / secret
uvicorn app.main:app --reload
```
Docs: http://localhost:8000/docs · Tests: `pytest`

First start creates `data.db` (SQLite) and seeds products + dealers from `seed/`.
For Postgres, set `DATABASE_URL` and `pip install "psycopg[binary]"`.

## Endpoints (`/api/...`)
- Public: `GET products[/{id|slug}]`, `GET dealers`, `POST orders`, `POST tickets`,
  `POST warranty`, `POST warranty/{id}/claim`, `POST bookings`,
  `GET {orders|tickets|warranty|bookings}/{id}` and `/lookup?q=<id or phone>`
- Admin (`POST admin/login` → `Authorization: Bearer <token>`): list, `PATCH`, `DELETE`,
  `PATCH {x}/{id}/status` `{status, note?}`, `POST {x}/{id}/notes` `{text}`,
  and create/update/delete for products and dealers.

Order totals, shipping and stock are computed server-side. Razorpay payment
verification still lives in the Next.js routes for now.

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

## Connecting the frontend
Set `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:8000`) in the frontend's `.env.local`
and restart `npm run dev`. Unset = the old localStorage-only demo. Products, orders and
admin login use the API; other sections (tickets, warranty, dealers, Clock Room) still
use localStorage until they are connected. Add the frontend's origin to `CORS_ORIGINS`.
To go live, deploy the API (needs `SECRET_KEY`, `ADMIN_PASSWORD`, `DATABASE_URL`,
`CORS_ORIGINS=https://<your-site>`), then set `NEXT_PUBLIC_API_URL` on the host.

# RodaRapi — Full-stack starter

Stack: React + Vite, Node.js + Express, MongoDB + Mongoose, JWT.

## Prerequisites
- Node.js LTS (20+ recommended)
- MongoDB Community Server (local) OR MongoDB Atlas
- MongoDB Compass (GUI; optional but recommended)
- Visual Studio Code

## 1. Install MongoDB
Install MongoDB Community Server for Windows and ensure the MongoDB service is running.
Install MongoDB Compass separately. Compass connects to the server; it is not the database server.

Local connection string:
`mongodb://127.0.0.1:27017/rodarapi`

In Compass, paste that string and connect. The `rodarapi` database and collections are created automatically when data is inserted.

## 2. Backend
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env`, then set a long random `JWT_SECRET`.
For local MongoDB keep `MONGO_URI=mongodb://127.0.0.1:27017/rodarapi`.

Create the initial admin:
```bash
npm run seed:admin
```
Default seed admin is `admin@rodarapi.local` / `Admin123!` (change immediately).

Start API:
```bash
npm run dev
```
API runs at `http://localhost:5000`; health check: `http://localhost:5000/api/health`.

## 3. Frontend
Open a second terminal in `frontend`:

```bash
npm install
npm run dev
```
Open the URL printed by Vite (normally `http://localhost:5173`).

## 4. First-time setup
1. Register a Customer account through the website.
2. To create workshop owner/mechanic accounts, register with role `workshop_owner` or `mechanic` for development. In a real deployment, restrict this and require admin approval.
3. Create workshops using the Workshop Owner account.
4. Customer can add vehicles, browse workshops, and submit bookings.
5. Workshop Owner can accept/reject bookings and create a work order.
6. Mechanic can update assigned work order status.
7. Customer can approve the estimate and record payment confirmation workflow.

## Main API
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST/PUT/DELETE /api/vehicles`
- `GET/POST/PUT /api/workshops`
- `GET/POST /api/bookings`, `PATCH /api/bookings/:id/status`
- `POST /api/work-orders`, `PATCH /api/work-orders/:id/estimate`, `PATCH /api/work-orders/:id/approval`, `PATCH /api/work-orders/:id/status`
- `GET /api/dashboard/summary`

## Important implementation notes
- This is a functional MVP foundation, not a production-certified payment or workshop dispatch platform.
- Payments are recorded manually; no card details are collected.
- Booking time slots are requested by customers and confirmed by workshops; there is no live capacity scheduler yet.
- For production: disable public registration of privileged roles, add email verification/password reset, rate limiting, audit logs, robust validation, backups, HTTPS, and a real payment provider.
- Never commit `.env` or publish secrets.

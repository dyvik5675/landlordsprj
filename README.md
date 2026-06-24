# LuxSpace

Premium MERN real estate dealership and brokerage platform with dealer-managed inventory, live client filters, Razorpay advance-token booking, HMAC-SHA256 payment verification, and printable receipts.

## Stack

- Backend: Node.js, Express, MongoDB, Mongoose, JWT, Razorpay, native `crypto`
- Frontend: React, Vite, Framer Motion, Axios, plain CSS

## Setup

1. Install dependencies:

```bash
cd backend
npm install
cd ../frontend
npm install
```

2. Create environment files from the examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Fill `backend/.env` with your MongoDB URI, JWT secret, Razorpay key ID, Razorpay key secret, and admin bootstrap key. Fill `frontend/.env` with the API URL and Razorpay key ID.

4. Start the API:

```bash
cd backend
npm run dev
```

5. Start the frontend:

```bash
cd frontend
npm run dev
```

## Admin Bootstrap

Create the first dealer admin by calling:

```http
POST /api/auth/bootstrap-admin
Content-Type: application/json

{
  "name": "Dealer Admin",
  "email": "admin@example.com",
  "phone": "+919999999999",
  "password": "strong-password",
  "bootstrapKey": "value-from-ADMIN_BOOTSTRAP_KEY"
}
```

After one admin exists, this endpoint refuses additional admin creation.

## Payment Flow

The client asks `/api/bookings/create-order` for a Razorpay order using only `propertyId` and the chosen visit date. The backend loads the property, derives the amount from `property.tokenAmount`, and returns a Razorpay order. On payment completion, `/api/bookings/verify` verifies `razorpay_order_id|razorpay_payment_id` with HMAC-SHA256 before changing the property status to `Token Received` and writing the receipt ledger entry.

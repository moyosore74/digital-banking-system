# Digital Banking System

Production-grade Node.js backend for a startup digital bank. It supports customer onboarding, BVN/NIN verification through the NibssByPhoenix API contract, account creation, intrabank and interbank transfers, balance checks, transaction status, transaction history, customer isolation, rate limiting, login locking, audit logs, and Swagger docs.

## Tech Stack

- Node.js and Express.js
- MongoDB with Mongoose
- JWT authentication
- bcrypt password hashing
- Axios for external API integration
- dotenv
- express-validator
- Winston and Morgan logging
- Swagger UI

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create an environment file:

```bash
cp .env.example .env
```

3. Start MongoDB locally or update `MONGODB_URI` in `.env`.

4. Seed test users and accounts:

```bash
npm run seed
```

5. Start the API:

```bash
npm run dev
```

The API runs on `http://localhost:5000` by default. Swagger documentation is available at `http://localhost:5000/api-docs`.

## Environment Variables

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/digital_banking_system
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
BCRYPT_SALT_ROUNDS=12
INITIAL_ACCOUNT_FUNDING=15000
LOGIN_LOCK_MAX_ATTEMPTS=5
LOGIN_LOCK_WINDOW_MINUTES=15
RATE_LIMIT_WINDOW_MINUTES=15
RATE_LIMIT_MAX_REQUESTS=100
NIBSS_BASE_URL=https://nibssbyphoenix.onrender.com
NIBSS_API_KEY=
NIBSS_SECRET=
NIBSS_MOCK_MODE=true
NIBSS_CREATE_TEST_KYC=false
NIBSS_TIMEOUT_MS=15000
NIBSS_TOKEN_TTL_SECONDS=3300
NIBSS_FINTECH_EMAIL=
NIBSS_BANK_NAME=
```

## Seed Users

| Name | Email | Password | Account |
| --- | --- | --- | --- |
| Ada Johnson | ada@example.com | Password123! | 7011111111 |
| Tunde Bello | tunde@example.com | Password123! | 7022222222 |

## NibssByPhoenix Setup

The Phoenix Swagger contract used by this project exposes:

- `POST /api/fintech/onboard`
- `POST /api/auth/token`
- `POST /api/validateBvn`
- `POST /api/validateNin`
- `POST /api/account/create`
- `GET /api/account/name-enquiry/{accountNumber}`
- `POST /api/transfer`
- `GET /api/transaction/{ref}`
- `GET /api/accounts`
- `GET /api/account/balance/{accountNumber}`
- test KYC helpers: `POST /api/insertBvn` and `POST /api/insertNin`

To request Phoenix credentials:

```bash
NIBSS_FINTECH_EMAIL=you@example.com
NIBSS_BANK_NAME="Your Assigned Bank Name"
npm run nibss:onboard
```

You can also call:

`POST /api/integrations/nibss/onboard-fintech`

```json
{
  "name": "Your Assigned Bank Name",
  "email": "you@example.com"
}
```

After credentials arrive by email, set `NIBSS_API_KEY`, `NIBSS_SECRET`, and `NIBSS_MOCK_MODE=false`.

For fake BVN/NIN test records, either call Phoenix's insert endpoints through:

`POST /api/integrations/nibss/sandbox-identity`

or set `NIBSS_CREATE_TEST_KYC=true` while onboarding a customer locally. Do not use a real BVN or NIN.

## Authentication

Pass the JWT returned from register or login as:

```http
Authorization: Bearer <token>
```

## API Documentation

### Health Check

`GET /health`

### Customer Onboarding

`POST /api/onboarding`

Request:

```json
{
  "fullName": "Ada Johnson",
  "email": "ada@example.com",
  "password": "Password123!",
  "phoneNumber": "+2348011111111",
  "dob": "1990-01-01",
  "verificationType": "BVN",
  "verificationNumber": "12345678901"
}
```

The endpoint verifies the customer using `services/nibssService.js` against `/api/validateBvn` or `/api/validateNin`. With `NIBSS_MOCK_MODE=true`, any numeric 11-digit BVN/NIN passes.

### Register

`POST /api/auth/register`

Same payload as onboarding. Returns a JWT and verified customer profile.

### Login

`POST /api/auth/login`

```json
{
  "email": "ada@example.com",
  "password": "Password123!"
}
```

After five failed attempts by default, the account is temporarily locked.

### Create Account

`POST /api/accounts/create`

Protected. Only verified customers can create one account. The system generates a unique 10-digit account number and funds it with `INITIAL_ACCOUNT_FUNDING`, defaulting to ₦15,000.

### Name Enquiry

`GET /api/accounts/name-enquiry/:accountNumber`

Returns the account holder name and account status.

### Balance

`GET /api/accounts/balance`

Protected. Returns only the authenticated customer's own account balance.

### Profile

`GET /api/accounts/me`

Protected. Returns only the authenticated customer's profile.

### Intrabank Transfer

`POST /api/transactions/transfer/intrabank`

Protected.

```json
{
  "senderAccount": "7011111111",
  "recipientAccount": "7022222222",
  "amount": 1000,
  "description": "Test transfer"
}
```

The sender account must belong to the authenticated customer. Balance updates run inside a MongoDB transaction and use an atomic debit condition.

### Interbank Transfer

`POST /api/transactions/transfer/interbank`

Protected.

```json
{
  "senderAccount": "7011111111",
  "recipientAccount": "1234567890",
  "recipientBankCode": "058",
  "amount": 1000,
  "description": "External transfer"
}
```

This uses `services/nibssService.js` and calls Phoenix `POST /api/transfer` with `{ from, to, amount }`. In mock mode, provider calls return success.

### Transaction Status

`GET /api/transactions/status/:reference`

Protected. A user can only retrieve their own transaction by reference.

### Transaction History

`GET /api/transactions/history?page=1&limit=20&sort=desc`

Protected. Returns only transactions owned by the authenticated customer.

## Data Privacy

Customer isolation is enforced by middleware and query filters:

- Account balance loads by `customerId`.
- Transfers require the sender account to belong to the authenticated customer.
- Transaction history filters by `customerId`.
- Transaction status requires `reference` and `customerId`.
- Profile returns only `req.user`.

## NIBSS By Phoenix Integration Structure

`src/services/nibssService.js` contains:

- Reusable Axios client
- Credential authentication through `POST /api/auth/token`
- Fintech onboarding through `POST /api/fintech/onboard`
- BVN/NIN validation through `POST /api/validateBvn` and `POST /api/validateNin`
- Account creation through `POST /api/account/create`
- Name enquiry, balance enquiry, transfer, transaction status, and account listing
- Mock mode for local development

Set `NIBSS_MOCK_MODE=false` and provide real credentials/endpoints when integrating with a live or sandbox provider.

## Production Notes

- Use a long random `JWT_SECRET`.
- Run MongoDB as a replica set for transaction support.
- Store money in minor units for regulated production systems. This sample uses numbers for clarity.
- Add idempotency keys for public transfer APIs before going live.
- Use a durable queue/outbox for provider settlement workflows.

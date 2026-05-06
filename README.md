# Digital Banking System

A Node.js backend system for a startup digital bank. The system supports customer onboarding, account creation, core banking transactions, transaction history, and integration with the NibssByPhoenix APIs.

## Features

- Customer onboarding with BVN or NIN verification
- NibssByPhoenix API integration
- JWT authentication
- One bank account per verified customer
- Account prefunding with NGN 15,000
- Name enquiry
- Intra-bank transfer
- Inter-bank transfer
- Balance check
- Transaction status check
- Transaction history with pagination
- Customer data isolation
- Rate limiting, audit logs, and failed-login account lock
- Swagger API documentation

## Tech Stack

- Node.js
- Express.js
- MongoDB and Mongoose
- JWT
- bcrypt
- Axios
- dotenv
- express-validator
- Winston and Morgan
- Swagger UI

## Project Setup

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Start MongoDB locally or update `MONGODB_URI` in `.env`.

Seed test users and accounts:

```bash
npm run seed
```

Start the server:

```bash
npm run dev
```

The API runs on:

```text
http://localhost:5000
```

Swagger documentation is available at:

```text
http://localhost:5000/api-docs
```

## Environment Variables

See [.env.example](./.env.example).

Important variables:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/digital_banking_system
JWT_SECRET=replace-with-a-long-random-secret
NIBSS_BASE_URL=https://nibssbyphoenix.onrender.com
NIBSS_API_KEY=
NIBSS_SECRET=
NIBSS_MOCK_MODE=true
```

Use `NIBSS_MOCK_MODE=true` for local testing without real Phoenix credentials.

## NibssByPhoenix Integration

The integration is implemented in:

```text
src/services/nibssService.js
```

It supports the Phoenix endpoints for:

- Fintech onboarding
- Token generation
- BVN validation
- NIN validation
- Account creation
- Name enquiry
- Account balance
- Funds transfer
- Transaction status

To request Phoenix credentials:

```bash
npm run nibss:onboard
```

Set these values first in `.env`:

```env
NIBSS_FINTECH_EMAIL=your-email@example.com
NIBSS_BANK_NAME=Your Bank Name
```

After receiving credentials, update:

```env
NIBSS_API_KEY=your-api-key
NIBSS_SECRET=your-api-secret
NIBSS_MOCK_MODE=false
```

No real BVN or NIN should be used. Test BVN/NIN records can be created through the Phoenix sandbox helper endpoint exposed by this project:

```http
POST /api/integrations/nibss/sandbox-identity
```

## Seed Users

| Name | Email | Password | Account Number |
| --- | --- | --- | --- |
| Ada Johnson | ada@example.com | Password123! | 7011111111 |
| Tunde Bello | tunde@example.com | Password123! | 7022222222 |

## Main API Endpoints

### Authentication

```http
POST /api/auth/register
POST /api/auth/login
```

### Onboarding

```http
POST /api/onboarding
```

Sample request:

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

### Accounts

```http
POST /api/accounts/create
GET /api/accounts/name-enquiry/:accountNumber
GET /api/accounts/balance
GET /api/accounts/me
```

### Transactions

```http
POST /api/transactions/transfer/intrabank
POST /api/transactions/transfer/interbank
GET /api/transactions/status/:reference
GET /api/transactions/history?page=1&limit=20&sort=desc
```

Protected routes require:

```http
Authorization: Bearer <token>
```

## Data Privacy

Customers can only access their own profile, account, balance, and transaction history. Transfers also validate that the sender account belongs to the logged-in customer.

## Postman Collection

A sample Postman collection is included at:

```text
docs/postman_collection.json
```

## Notes

- Each verified customer can create only one account.
- Each created account is funded with NGN 15,000 for testing.
- MongoDB transactions are used for safer balance updates.
- For production, MongoDB should run as a replica set.

# CritiQ

CritiQ is an decentralised web application for handling customer reviews and feedback for products and services. 
It incentivises the reviewer and prevents them from posting gibberish reviews to maintain authenticity.
Companies are assisted with LLMs to improve their competition in market. 
It provides a range of endpoints for managing users, reviews, and validation processes.

## Prerequisites

- Node.js 22 or higher
- MongoDB running locally, or a MongoDB Atlas URI

## Setup

```bash
npm install npm-run-all --save-dev
npm run install:all
```

Create `server/.env` from the example:

```bash
cp server/.env.example server/.env
```

Update the environment variables, especially:

```env
MONGO_DB_URI=mongodb://127.0.0.1:27017/template
ROUTE=/api
PORT=5000
SMTP_MAIL=your-email@example.com
SMTP_PASS=your-app-password
DIAMANTE_SENDER_SECRET=replace-with-sender-secret
```

Start the full project:

```bash
npm start
```

Start only the backend:

```bash
npm start --prefix server
```

Run backend tests:

```bash
npm test --prefix server
```

## Backend hardening summary

The backend was cleaned up according to the backend skill-test requirements.

### What was broken

- API routes were imported and mounted as comments in `server/app.js`, so the backend endpoints were not active.
- Route/controller naming was inconsistent, especially around `question.js` vs `questionController.js`, `customer.js` vs `customerController.js`, and `phone.js` vs `phoneController.js`.
- Some imports used lowercase model paths such as `../models/user` and `../models/question`, while the actual files were `User.js` and `Question.js`. This breaks on case-sensitive systems.
- Controllers used mixed patterns: some used `try/catch`, others used `wrapAsync`, and response shapes were inconsistent.
- `app.js` registered duplicate CORS middleware.
- Request validation was minimal or missing for sensitive/create endpoints.
- OTP email credentials and payment secrets were hardcoded in controllers.
- Logging middleware attempted to reference undefined helpers/objects in some paths.
- No meaningful backend API tests were configured.

### What was standardized

- Re-enabled all existing backend routes under `config.server.route`:
  - `/api/users`
  - `/api/questions`
  - `/api/customers`
  - `/api/phone`
- Added a shared API response contract:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Error responses now use:

```json
{
  "success": false,
  "message": "...",
  "error": {
    "code": 400,
    "details": {}
  },
  "traceId": "..."
}
```

- Added `AppError`, `success`, and `fail` helpers in `server/lib/http.js`.
- Added defensive validation helpers in `server/lib/validate.js`.
- Refactored active controllers to use `wrapAsync` and centralized error handling.
- Moved duplicate legacy controller files to backward-compatible re-exports so routes use one consistent controller flow.
- Added request correlation IDs, endpoint/status/latency logging, and `X-Correlation-Id` response headers.
- Added global request rate limiting and stricter rate limiting for sensitive endpoints:
  - login
  - send OTP
  - send money
- Moved SMTP and payment secrets to environment variables.
- Added minimal API tests using Node's built-in test runner.

## Backend route overview

### Health

```http
GET /api/pingServer
```

### Company/user

```http
POST /api/users/signup
POST /api/users/login
```

### Customer

```http
POST /api/customers/create
POST /api/customers/login
POST /api/customers/sendotp
POST /api/customers/sendmoney
GET  /api/customers/getbalance?pkey=<public-key>
GET  /api/customers/getall
```

### Questions

```http
POST /api/questions
GET  /api/questions/:id
```

### Phone

```http
POST /api/phone
GET  /api/phone?phone=<phone-number>
```

## Notes

- The frontend was kept intact except for backend compatibility through the restored `/api/pingServer` health route.
- Payment and wallet activation flows still depend on external Diamante services. For local development, set `ACTIVATE_DIAMANTE_ACCOUNT=false` if you do not want the customer creation endpoint to call friendbot.
- The server intentionally does not connect to MongoDB when importing `server/app.js`; the database connection is started from `server/server.js`. This keeps API tests easier to run.

## License

This project is licensed under the MIT License.

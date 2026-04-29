# Backend Ledger Service

A robust, production-grade RESTful API for managing financial accounts and transactions with comprehensive ledger tracking capabilities. Built with Node.js, Express, MongoDB, and JWT authentication.

## 🚀 Features

- **User Authentication**: Secure user registration and login with JWT tokens
- **Account Management**: Create and manage multiple accounts per user
- **Transaction Processing**: Handle secure fund transfers with comprehensive logging
- **Ledger Tracking**: Complete audit trail of all transactions with debit/credit entries
- **Idempotency**: Prevent duplicate transactions with idempotency keys
- **Email Notifications**: Automated email confirmations for important operations
- **Global Error Handling**: Standardized error responses across the API
- **MongoDB Session Support**: ACID transactions for data consistency
- **Role-Based Access Control**: Support for system users and regular users

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
  - [Authentication Routes](#authentication-routes)
  - [Account Routes](#account-routes)
  - [Transaction Routes](#transaction-routes)
- [Error Handling](#error-handling)
- [Response Format](#response-format)

## 📦 Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager
- MongoDB (local or cloud instance)
- Nodemailer-compatible email service for notifications

## 🔧 Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/nikhil969rockss/backend-ledger.git
   cd backend-ledger
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

   Or using yarn:

   ```bash
   yarn install
   ```

## 🌍 Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=3000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/ledger-service
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ledger-service

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-characters
JWT_EXPIRY=7d

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@ledger-service.com

# Node Environment
NODE_ENV=development
```

## ▶️ Running the Application

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on the port specified in your `.env` file (default: 3000).

## 📁 Project Structure

```
backend-ledger/
├── src/
│   ├── app.js                          # Express app configuration
│   ├── config/
│   │   └── db.js                       # MongoDB connection
│   ├── controllers/                    # Request handlers
│   │   ├── auth.controller.js
│   │   ├── account.controller.js
│   │   └── transaction.controller.js
│   ├── models/                         # MongoDB schemas
│   │   ├── user.model.js
│   │   ├── account.model.js
│   │   ├── transaction.model.js
│   │   ├── ledger.model.js
│   │   └── blackList.model.js
│   ├── routes/                         # API routes
│   │   ├── auth.routes.js
│   │   ├── account.routes.js
│   │   └── transaction.routes.js
│   ├── services/                       # Business logic
│   │   ├── user.service.js
│   │   ├── account.service.js
│   │   ├── transaction.service.js
│   │   ├── ledger.service.js
│   │   ├── email.service.js
│   │   └── blacklist.service.js
│   ├── middleware/                     # Express middleware
│   │   ├── auth.middleware.js
│   │   └── globalError.middleware.js
│   └── lib/                            # Utility classes
│       ├── ApiError.js
│       ├── ApiResponse.js
│       ├── asyncHandler.js
│       └── token.js
├── server.js                           # Application entry point
├── package.json
└── README.md
```

## 📡 API Documentation

### Base URL

```
http://localhost:3000/api
```

### Response Format

All API responses follow a standardized format:

**Success Response:**

```json
{
  "statusCode": 200,
  "message": "Operation successful",
  "data": {}
}
```

**Error Response:**

```json
{
  "statusCode": 400,
  "message": "Error description",
  "data": null
}
```

---

## 🔐 Authentication Routes

### 1. User Registration

**Endpoint:** `POST /api/auth/register`

**Description:** Register a new user account

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Query Parameters:** None

**Headers:**

```
Content-Type: application/json
```

**Success Response (201 Created):**

```json
{
  "statusCode": 201,
  "message": "user registered successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-04-28T10:30:00.000Z",
      "updatedAt": "2024-04-28T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (400 Bad Request):**

```json
{
  "statusCode": 400,
  "message": "Email, password and name are required",
  "data": null
}
```

**Error Response (400 Bad Request - User Exists):**

```json
{
  "statusCode": 400,
  "message": "User already exists with this email",
  "data": null
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePassword123"
  }'
```

---

### 2. User Login

**Endpoint:** `POST /api/auth/login`

**Description:** Authenticate a user and receive a JWT token

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Query Parameters:** None

**Headers:**

```
Content-Type: application/json
```

**Success Response (200 OK):**

```json
{
  "statusCode": 200,
  "message": "user logged in successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-04-28T10:30:00.000Z",
      "updatedAt": "2024-04-28T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401 Unauthorized):**

```json
{
  "statusCode": 401,
  "message": "Email or password is INVALID",
  "data": null
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securePassword123"
  }'
```

---

### 3. User Logout

**Endpoint:** `POST /api/auth/logout`

**Description:** Logout the current user and invalidate the JWT token

**Request Body:**

```json
{}
```

**Query Parameters:** None

**Headers:**

```
Content-Type: application/json
Authorization: Bearer <your-jwt-token>
```

**Alternative:** Token can be sent via cookie instead of Authorization header

**Success Response (200 OK):**

```json
{
  "statusCode": 200,
  "message": "User logged out successfully",
  "data": null
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 💳 Account Routes

> **Note:** All account routes require authentication. Include the JWT token in the `Authorization` header as `Bearer <token>` or in cookies.

### 1. Create Account

**Endpoint:** `POST /api/accounts`

**Description:** Create a new account for the authenticated user

**Request Body:**

```json
{}
```

**Query Parameters:** None

**Headers:**

```
Content-Type: application/json
Authorization: Bearer <your-jwt-token>
```

**Success Response (201 Created):**

```json
{
  "statusCode": 201,
  "message": "Account created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "user": "507f1f77bcf86cd799439011",
    "status": "ACTIVE",
    "currency": "INR",
    "createdAt": "2024-04-28T10:35:00.000Z",
    "updatedAt": "2024-04-28T10:35:00.000Z"
  }
}
```

**Error Response (401 Unauthorized):**

```json
{
  "statusCode": 401,
  "message": "Unauthorized - Invalid or missing token",
  "data": null
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:3000/api/accounts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### 2. Get User Accounts

**Endpoint:** `GET /api/accounts`

**Description:** Retrieve all accounts belonging to the authenticated user

**Request Body:** None

**Query Parameters:** None

**Headers:**

```
Authorization: Bearer <your-jwt-token>
```

**Success Response (200 OK):**

```json
{
  "statusCode": 200,
  "message": "Accounts retrieved successfully",
  "data": {
    "accounts": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "user": "507f1f77bcf86cd799439011",
        "status": "ACTIVE",
        "currency": "INR",
        "createdAt": "2024-04-28T10:35:00.000Z",
        "updatedAt": "2024-04-28T10:35:00.000Z"
      },
      {
        "_id": "507f1f77bcf86cd799439013",
        "user": "507f1f77bcf86cd799439011",
        "status": "ACTIVE",
        "currency": "INR",
        "createdAt": "2024-04-28T11:00:00.000Z",
        "updatedAt": "2024-04-28T11:00:00.000Z"
      }
    ],
    "totalAccounts": 2
  }
}
```

**Error Response (401 Unauthorized):**

```json
{
  "statusCode": 401,
  "message": "Unauthorized - Invalid or missing token",
  "data": null
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:3000/api/accounts \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### 3. Get Account Balance

**Endpoint:** `GET /api/accounts/balance/:accountId`

**Description:** Retrieve the current balance of a specific account

**Route Parameters:**

- `accountId` (required): MongoDB ObjectId of the account

**Request Body:** None

**Query Parameters:** None

**Headers:**

```
Authorization: Bearer <your-jwt-token>
```

**Success Response (200 OK):**

```json
{
  "statusCode": 200,
  "message": "Account balance retrieved successfully",
  "data": {
    "accontId": "507f1f77bcf86cd799439012",
    "balance": 50000.0
  }
}
```

**Error Response (404 Not Found):**

```json
{
  "statusCode": 404,
  "message": "Account not found",
  "data": null
}
```

**Error Response (401 Unauthorized):**

```json
{
  "statusCode": 401,
  "message": "Unauthorized - Invalid or missing token",
  "data": null
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:3000/api/accounts/balance/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 💸 Transaction Routes

### 1. Create Transaction

**Endpoint:** `POST /api/transactions`

**Description:** Create a new fund transfer transaction between two accounts. Implements a comprehensive 10-step validation and processing flow with MongoDB session support for ACID compliance.

**Authentication:** Required (standard user)

**Request Body:**

```json
{
  "fromAccount": "507f1f77bcf86cd799439012",
  "toAccount": "507f1f77bcf86cd799439013",
  "amount": 1000.0,
  "idempotencyKey": "unique-transaction-id-12345"
}
```

**Field Descriptions:**

- `fromAccount` (required, string): MongoDB ObjectId of the sender's account
- `toAccount` (required, string): MongoDB ObjectId of the recipient's account
- `amount` (required, number): Amount to transfer (must be positive)
- `idempotencyKey` (required, string): Unique identifier to prevent duplicate transactions

**Query Parameters:** None

**Headers:**

```
Content-Type: application/json
Authorization: Bearer <your-jwt-token>
```

**Processing Steps:**

1. Validate request fields
2. Verify idempotency key (prevents duplicate transactions)
3. Check account status (both must be ACTIVE)
4. Validate sender balance from ledger
5. Create transaction record (PENDING status)
6. Create DEBIT ledger entry (sender)
7. Create CREDIT ledger entry (recipient)
8. Mark transaction as COMPLETED
9. Commit MongoDB transaction session
10. Send email notifications

**Success Response (201 Created):**

```json
{
  "statusCode": 201,
  "message": "Transaction processed successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439020",
    "fromAccount": "507f1f77bcf86cd799439012",
    "toAccount": "507f1f77bcf86cd799439013",
    "amount": 1000.0,
    "status": "COMPLETED",
    "idempotencyKey": "unique-transaction-id-12345",
    "createdAt": "2024-04-28T12:00:00.000Z",
    "updatedAt": "2024-04-28T12:00:01.000Z"
  }
}
```

"data": {
"\_id": "507f1f77bcf86cd799439020",
"fromAccount": "507f1f77bcf86cd799439012",
"toAccount": "507f1f77bcf86cd799439013",
"amount": 1000.0,
"status": "COMPLETED",
"idempotencyKey": "unique-transaction-id-12345",
"createdAt": "2024-04-28T12:00:00.000Z",
"updatedAt": "2024-04-28T12:00:01.000Z"
}
}

````

**Already Completed Response (200 OK - Idempotency):**

```json
{
  "statusCode": 200,
  "message": "Transaction already completed",
  "data": {
    "transactionDetails": {
      "_id": "507f1f77bcf86cd799439020",
      "fromAccount": "507f1f77bcf86cd799439012",
      "toAccount": "507f1f77bcf86cd799439013",
      "amount": 1000.0,
      "status": "COMPLETED",
      "idempotencyKey": "unique-transaction-id-12345",
      "createdAt": "2024-04-28T12:00:00.000Z",
      "updatedAt": "2024-04-28T12:00:01.000Z"
    }
  }
}
````

**In Progress Response (200 OK):**

```json
{
  "statusCode": 200,
  "message": "Transaction is still in progress"
}
```

**Error Response (400 Bad Request - Missing Fields):**

```json
{
  "statusCode": 400,
  "message": "fromAccount, toAccount, amount, idempotencyKey are required",
  "data": null
}
```

**Error Response (404 Not Found - Invalid Account):**

```json
{
  "statusCode": 404,
  "message": "Invalid fromAccount or toAccount",
  "data": null
}
```

**Error Response (400 Bad Request - Inactive Account):**

```json
{
  "statusCode": 400,
  "message": "Both fromAccount and toAccount must be ACTIVE to process transaction",
  "data": null
}
```

**Error Response (400 Bad Request - Insufficient Balance):**

```json
{
  "statusCode": 400,
  "message": "Insufficient balance. Current balance is 500.00. Requested amount is 1000",
  "data": null
}
```

**Error Response (500 Internal Server Error - Failed Transaction):**

```json
{
  "statusCode": 500,
  "message": "Transaction is Pending due to some issue, please retry after sometime",
  "data": null
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "fromAccount": "507f1f77bcf86cd799439012",
    "toAccount": "507f1f77bcf86cd799439013",
    "amount": 1000.00,
    "idempotencyKey": "unique-transaction-id-12345"
  }'
```

---

### 2. Create Initial Funds Transaction

**Endpoint:** `POST /api/transactions/system/initial-funds`

**Description:** Create an initial funds transaction from a system user to an account. This route is restricted to authenticated system users only.

**Authentication:** Required (system user only)

**Request Body:**

```json
{
  "toAccount": "507f1f77bcf86cd799439012",
  "amount": 50000.0,
  "idempotencyKey": "initial-funds-transaction-001"
}
```

**Field Descriptions:**

- `toAccount` (required, string): MongoDB ObjectId of the recipient's account
- `amount` (required, number): Amount to credit (must be positive)
- `idempotencyKey` (required, string): Unique identifier for the initial funds transaction

**Query Parameters:** None

**Headers:**

```
Content-Type: application/json
Authorization: Bearer <system-user-jwt-token>
```

**Success Response (200 OK):**

```json
{
  "statusCode": 200,
  "message": "Intial FUNDS transaction has been completed successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439025",
    "fromAccount": "507f1f77bcf86cd799439030",
    "toAccount": "507f1f77bcf86cd799439012",
    "amount": 50000.0,
    "status": "COMPLETED",
    "idempotencyKey": "initial-funds-transaction-001",
    "createdAt": "2024-04-28T13:00:00.000Z",
    "updatedAt": "2024-04-28T13:00:00.000Z"
  }
}
```

**Error Response (400 Bad Request - Missing Fields):**

```json
{
  "statusCode": 400,
  "message": "toAccount, amount and idempotencyKey are required",
  "data": null
}
```

**Error Response (400 Bad Request - Invalid Account):**

```json
{
  "statusCode": 400,
  "message": "Invalid toAccount",
  "data": null
}
```

**Error Response (400 Bad Request - System User Account Not Found):**

```json
{
  "statusCode": 400,
  "message": "System user account not found",
  "data": null
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "statusCode": 500,
  "message": "Transaction is Pending due to some issue, please retry after sometime",
  "data": null
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:3000/api/transactions/system/initial-funds \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "toAccount": "507f1f77bcf86cd799439012",
    "amount": 50000.00,
    "idempotencyKey": "initial-funds-transaction-001"
  }'
```

---

## ⚠️ Error Handling

The API implements comprehensive error handling with standardized error responses. All errors follow this format:

```json
{
  "statusCode": <http-status-code>,
  "message": "<error-description>",
  "data": null
}
```

### Common HTTP Status Codes

| Code | Description                                                    |
| ---- | -------------------------------------------------------------- |
| 200  | OK - Request successful                                        |
| 201  | Created - Resource successfully created                        |
| 400  | Bad Request - Invalid input or validation error                |
| 401  | Unauthorized - Missing or invalid authentication token         |
| 403  | Forbidden - Insufficient permissions (e.g., not a system user) |
| 404  | Not Found - Resource does not exist                            |
| 500  | Internal Server Error - Server-side error                      |

### Common Error Messages

- `Email, password and name are required` - Missing required registration fields
- `User already exists with this email` - Email already registered
- `Email or password is INVALID` - Incorrect credentials
- `Unauthorized - Invalid or missing token` - Missing or expired JWT token
- `Account not found` - Referenced account does not exist
- `Insufficient balance` - Sender account has insufficient funds
- `Invalid fromAccount or toAccount` - Account IDs don't exist
- `Both fromAccount and toAccount must be ACTIVE` - One or both accounts are not active

## 🔐 Authentication Details

### JWT Token Management

- Tokens are issued upon successful registration and login
- Tokens are stored in cookies and can also be passed via `Authorization: Bearer <token>` header
- Tokens expire based on the `JWT_EXPIRY` setting in `.env`
- Upon logout, tokens are added to a blacklist to prevent reuse

### Protected Routes

The following routes require a valid JWT token in the `Authorization` header or cookies:

- All `/api/accounts` routes
- All `/api/transactions` routes
- `/api/auth/logout`

### System User Routes

System user routes require both authentication AND a `systemUser` flag in the user document:

- `/api/transactions/system/initial-funds` - System users only

---

## 🗄️ Data Models

### User Model

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed with bcryptjs),
  systemUser: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### Account Model

```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User),
  status: String (ACTIVE | FROZEN | CLOSED),
  currency: String (default: INR),
  createdAt: Date,
  updatedAt: Date
}
```

### Transaction Model

```javascript
{
  _id: ObjectId,
  fromAccount: ObjectId (ref: Account),
  toAccount: ObjectId (ref: Account),
  amount: Number,
  status: String (PENDING | COMPLETED | FAILED | REVERSED),
  idempotencyKey: String (unique),
  createdAt: Date,
  updatedAt: Date
}
```

### Ledger Model

```javascript
{
  _id: ObjectId,
  account: ObjectId (ref: Account),
  transaction: ObjectId (ref: Transaction),
  type: String (DEBIT | CREDIT),
  amount: Number,
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 📝 Best Practices for API Usage

1. **Use Idempotency Keys**: Always provide unique `idempotencyKey` values for transactions to prevent duplicate processing
2. **Check Account Status**: Verify accounts are in ACTIVE status before initiating transactions
3. **Validate Balance**: Check account balance before attempting transfers
4. **Handle Errors Gracefully**: Implement proper error handling for all API calls
5. **Secure Token Storage**: Store JWT tokens securely on the client side
6. **Monitor Logs**: Use application logs to track transaction flows for debugging

---

## 🤝 Support & Documentation

For additional information or issues:

- Review the source code in the `src/` directory
- Check error messages for specific guidance
- Examine controller files for implementation details

---

**Last Updated:** April 28, 2026

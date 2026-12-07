# Warehouse Inventory API

## Project description

Warehouse Inventory API is an Express.js REST API for warehouse inventory management. It provides authentication, product inventory queries, supplier management, and user administration backed by PostgreSQL.

ERD: https://www.drawdb.app/editor?shareId=45f8c542c753d2da1ec33d31c4edd0cb

## Technologies used

- Node.js
- Express 5
- TypeScript
- PostgreSQL 16
- Docker Compose
- pg
- JSON Web Tokens (jsonwebtoken)
- Argon2 password hashing
- Zod request validation
- cookie-parser
- CORS
- dotenv

## Setup instructions

### Prerequisites

- Node.js and npm
- Docker and Docker Compose

### 1. Install dependencies

```powershell
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`, then replace the example values:

```powershell
Copy-Item .env.example .env
```

The application requires `DATABASE_URL` and `JWT_SECRET`. `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` are used by Docker Compose.

### 3. Start PostgreSQL

```powershell
docker compose up -d
```

PostgreSQL is available on host port `5433`.

### 4. Start the API

```powershell
npm run dev
```

The API listens on `http://localhost:3000`.

## Database setup instructions

The database is initialized by `database/init.sql` the first time the PostgreSQL Docker volume is created. It creates the warehouse, category, supplier, product, inventory, purchase, sales, and user tables and inserts seed data.

To start from a clean database and rerun the initialization script:

```powershell
docker compose down -v
docker compose up -d
```

The Docker Compose configuration:

- exposes PostgreSQL at `127.0.0.1:5433`
- creates a persistent `postgres_data` volume
- mounts `database/init.sql` into PostgreSQL's initialization directory

Seeded users are present in `database/init.sql`. Use `/api/auth/login` with an account and password known to your local setup to obtain a session cookie.

## API endpoints

Base URL: `http://localhost:3000`

| Method  | Endpoint                     | Access           | Description                                                   |
| ------- | ---------------------------- | ---------------- | ------------------------------------------------------------- |
| `POST`  | `/api/auth/register`         | Public           | Creates a user account                                        |
| `POST`  | `/api/auth/login`            | Public           | Validates credentials and creates an HTTP-only session cookie |
| `POST`  | `/api/auth/logout`           | Public           | Clears the session cookie                                     |
| `GET`   | `/api/auth/me`               | Authenticated    | Returns the current authenticated user                        |
| `GET`   | `/api/products`              | Authenticated    | Lists paginated product inventory                             |
| `GET`   | `/api/suppliers`             | Admin or manager | Lists all suppliers                                           |
| `PATCH` | `/api/suppliers/:supplierId` | Admin            | Updates a supplier                                            |
| `GET`   | `/api/users`                 | Admin            | Lists all users                                               |
| `GET`   | `/api/users/:userId`         | Admin            | Gets a user by ID                                             |

### Product query parameters

`GET /api/products` accepts:

| Parameter    | Type                         | Default | Description                                     |
| ------------ | ---------------------------- | ------- | ----------------------------------------------- |
| `page`       | positive integer             | `1`     | Page number                                     |
| `limit`      | positive integer, maximum 50 | `10`    | Results per page                                |
| `categoryId` | positive integer             | -       | Filters by category                             |
| `productId`  | positive integer             | -       | Filters by product                              |
| `lowStock`   | `true` or `false`            | -       | Filters to quantities at or below reorder point |

### Example request bodies

Register:

```json
{
  "name": "Example User",
  "email": "example@warehouse.test",
  "password": "password123"
}
```

Login:

```json
{
  "email": "admin@warehouse.test",
  "password": "Password123!"
}
```

Update supplier:

```json
{
  "supplier_name": "Updated Supplier",
  "phone": "111-2001",
  "email": "sales@techsource.com",
  "address": "12 Example Street"
}
```

## Authentication explanation

The API uses Argon2 to hash passwords and an HS256 JWT signed with `JWT_SECRET`.

After a successful login, the server sets an HTTP-only cookie named `session` containing a JWT with the user ID and role. The token expires after 15 minutes. Protected routes read the cookie, verify the JWT, and add `req.userId` and `req.role` to the request.

Role authorization is applied as follows:

- `admin`: can access all admin-protected routes
- `manager`: can list suppliers
- `staff`: can access general authenticated routes

For Postman and browser clients, allow cookies for `http://localhost:3000`, log in first, and then call protected routes. Postman maintains the cookie jar and sends the session cookie automatically.

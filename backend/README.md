# BookSwap Backend

This is the backend API for the BookSwap app, built with Node.js, Express, and MongoDB.

## Features
- RESTful API for books (CRUD)
- User authentication with JWT
- Image upload support
- MongoDB integration via Mongoose

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and update values as needed.
3. Start MongoDB locally or provide a remote URI.
4. Run the server:
   ```bash
   npm run dev
   ```

## API Endpoints (to be implemented)
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and get JWT
- `GET /api/books` — List all books
- `POST /api/books` — Add a new book
- `PUT /api/books/:id` — Update a book
- `DELETE /api/books/:id` — Delete a book
- `POST /api/upload` — Upload book images

## Docker Support
A `Dockerfile` and `docker-compose.yml` can be added for containerized deployment.

---

Replace placeholder secrets and URIs before deploying to production.

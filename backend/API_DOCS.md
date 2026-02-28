# BookSwap Backend API Documentation

## Authentication
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and get JWT

## Books
- `GET /api/books` — List all books
- `POST /api/books` — Add a new book (auth required, supports image upload)
- `PUT /api/books/:id` — Update a book (auth required)
- `DELETE /api/books/:id` — Delete a book (auth required)

### Book Fields
- title (string, required)
- author (string, required)
- condition (string, required)
- price (number, required)
- image (file, optional)
- description (string, optional)
- sellerName (string, required)
- sellerPhone (string, required)
- sellerEmail (string, required)
- sellerLocation (string, required)

### Auth
- Register: name, email, password (all required)
- Login: email, password (required)

### JWT
- Send JWT as `Authorization: Bearer <token>` for protected endpoints

### Error Responses
- All errors return JSON with an `error` field and appropriate HTTP status code.

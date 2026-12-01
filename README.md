# Smart Library — MongoDB + Mongoose setup

The React app now uses the Express API instead of saving books, favorites, reservations, and borrowings in `localStorage`. The backend stores data in MongoDB. Only the login token and current user display session are kept in browser storage.

## 1. Requirements

- Node.js (LTS) and npm
- MongoDB Community Server running locally, OR a MongoDB Atlas connection string

## 2. Configure MongoDB

### Local MongoDB
Install and start MongoDB Community Server. The default connection string in the example is:

`mongodb://127.0.0.1:27017/smart_library`

### MongoDB Atlas
Create a free cluster, create a database user, allow your computer's IP in Network Access, and copy the Node.js connection string. Replace the local URI in `backend/.env` with that Atlas URI. Do not share your database password or commit `.env`.

## 3. Start the backend

Open a terminal in the project folder:

```bash
cd backend
npm install
```

Create a file named `.env` inside `backend` by copying `.env.example`. Set a long random value for `JWT_SECRET`. Example:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart_library
JWT_SECRET=put_a_long_random_secret_here
CLIENT_ORIGIN=http://localhost:3000
```

Then run:

```bash
npm run seed
npm run dev
```

The seed command inserts the six sample books without duplicating them. Backend should say `Connected to MongoDB` and `Server running at http://localhost:5000`.

## 4. Start the React frontend

Open a SECOND terminal in the project root (the folder containing the main `package.json`):

```bash
npm install
npm start
```

Open `http://localhost:3000`. The frontend calls `http://localhost:5000/api` by default. If your API runs elsewhere, create a `.env` in the project root with `REACT_APP_API_URL=http://localhost:5000/api`, then restart React.

## 5. Test the app

1. Register a Student account with a valid email and password of at least 6 characters.
2. Log in using that account. Explore Books should show the six seeded books.
3. Add a favorite, reserve a book, then check Favorites and Reservations.
4. Log out and create a separate Librarian account. Log in as librarian; librarian views can see all reservations and borrowings.
5. From Reservations, approve a pending reservation. Check Borrowings, then mark it returned.
6. Edit profile information and refresh the page to confirm it remains saved.
7. Stop and restart the backend, then log in again. The records should still be present because they are stored in MongoDB.

For a quick backend check, open `http://localhost:5000/` and expect:

```json
{"message":"Smart Library API is running."}
```

## 6. Collections created by Mongoose

- `users`: account, role, profile fields, bcrypt-hashed password
- `books`: title, author, category, description, availability
- `favorites`: references to a user and a book
- `reservations`: references to a user and a book, reservation date and status
- `borrowings`: references to a user and a book, borrow/return dates and status

Mongoose creates these collections when the first documents are saved. References use MongoDB ObjectIds. Passwords are hashed with bcrypt and are never returned by the API. Login returns a JWT used by protected API routes.

## 7. API routes

All routes are prefixed with `/api`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register account |
| POST | `/auth/login` | Login and receive JWT |
| GET | `/auth/me` | Get current account (JWT required) |
| PUT | `/auth/profile` | Update profile (JWT required) |
| GET | `/library/data` | Load books and current user's data (JWT required) |
| POST | `/library/books` | Add book (librarian) |
| PUT | `/library/books/:id` | Edit book (librarian) |
| DELETE | `/library/books/:id` | Delete book (librarian; no active loan/pending reservation) |
| POST | `/library/favorites/:bookId` | Toggle favorite (JWT required) |
| POST | `/library/reservations/:bookId` | Reserve book (JWT required) |
| DELETE | `/library/reservations/:id` | Cancel pending reservation (JWT required) |
| POST | `/library/reservations/:id/approve` | Approve and create borrowing (librarian) |
| PATCH | `/library/borrowings/:id/return` | Mark borrowing returned (librarian) |

## Important notes

- This project currently allows a person to choose `Librarian` during public registration because that is how the supplied frontend works. That is acceptable for a classroom demo, but **not secure for a real library**. A production system should create librarian accounts only through an administrator or invitation process.
- Existing records saved in the old browser `localStorage` are not automatically imported into MongoDB. The sample book catalogue is seeded; register accounts again and recreate test favorites/reservations/borrowings.
- The original frontend has no librarian book-management screen. The backend book create/update/delete endpoints are ready, but those operations currently require an API client such as Postman until a management page is added.

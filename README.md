# EventBook - Event Ticket Booking System

A full-stack ticket booking app built for the Incubyte TDD Kata.
Users can find upcoming events (concerts, conferences, sports, theatre), book tickets and cancel bookings.
Admins can create, change and delete events and add seats.

The backend was built **test-first (TDD)**: every feature has a failing test commit first, then the code that makes it pass, then a clean-up where needed. You can see this Red → Green → Refactor rhythm in the git history (`test:` → `feat:`/`fix:` → `refactor:`).

## Live demo

| Part | Link |
|---|---|
| Website | https://eventbook-tickets.vercel.app |
| Backend API | https://eventbook-api.vercel.app/api/health |

Demo accounts (type the password, or copy it without any space at the end):

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | admin123 |
| User | asha@example.com | asha1234 |

## Features

**Users**
- Register and log in (JWT token, password stored as a bcrypt hash)
- See all upcoming events, soonest first
- Search by name, venue, category, date range and price range
- Book tickets with a ticket picker; the Book button is disabled when an event is sold out or has started
- My Tickets: all bookings with price and status; Cancel only where it is allowed

**Admins**
- Create, update and delete events
- Add seats to an event

**Business rules (all covered by tests)**
1. The event code is unique, on create and on update, with a clear error (409).
2. Tickets must be a whole number from 1 up to the seats left. A wrong request is rejected (400) and the seats do not change.
3. Events that have already started cannot be booked.
4. A booking stores the user, event, tickets, total price (price at booking time × tickets), booking time and status (confirmed / cancelled).
5. Cancel: only the owner, only before the event starts, never twice. The tickets go back to the seats.
6. Taking seats is **atomic**: one `findOneAndUpdate` with `seatsAvailable >= tickets` and `$inc`. A concurrency test sends 20 bookings at the same moment for 5 seats and checks that exactly 5 succeed.
7. Event details are checked: the date must be in the future, the name and venue must be 3 to 100 characters with letters, the code must be 3 to 20 letters, numbers or dashes, price is at most 1,000,000 and seats at most 100,000.
8. Register is checked: a valid email, a password of at least 6 characters, and name, email and password must be text. Emails are saved in small letters, so `ASHA@example.com` and `asha@example.com` are the same user.

## Tech stack

- **Backend:** Node.js, Express 5, MongoDB with Mongoose, JWT, bcrypt (plain JavaScript, CommonJS)
- **Tests:** Jest, Supertest, mongodb-memory-server (an in-memory MongoDB only for tests)
- **Frontend:** React (Vite, JSX), Tailwind CSS, React Router, Axios, lucide-react icons
- **Hosting:** Vercel (frontend and backend), MongoDB Atlas (database)

## Project structure

```
backend/
  src/
    routes/        URLs and which middleware protects them
    controllers/   read the request, send the response
    services/      all business rules
    models/        Mongoose models (User, Event, Booking)
    middleware/    authenticate, requireAdmin, error handler
    app.js         the Express app
    server.js      starts the app on your computer
    db.js          connects to MongoDB once
  api/index.js     entry point on Vercel
  scripts/         make-admin script
  tests/           Jest + Supertest tests
frontend/
  src/
    pages/         Login, Register, Events, My Bookings, Admin
    components/    Navbar, EventCard, BookingModal, EventForm, ...
    context/       logged-in user (AuthContext)
    api/client.js  Axios client that adds the token
docs/screenshots/  screenshots used below
```

## Run it on your computer

You need **Node.js 20+** and **MongoDB** (local, or a MongoDB Atlas connection string).

### Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in the values
npm run dev               # starts on http://localhost:5000
```

`.env` values:

| Name | Example | What it is |
|---|---|---|
| `PORT` | `5000` | Port of the API |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/event-booking` | MongoDB connection string |
| `JWT_SECRET` | any long random text | Secret used to sign login tokens |
| `CLIENT_URL` | `http://localhost:5173` | Frontend address allowed by CORS |

Make an admin (register the user in the app first):

```bash
npm run make-admin -- someone@example.com
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm run dev               # opens on http://localhost:5173
```

### Run the tests

```bash
cd backend
npm test                  # all tests
npm run test:coverage     # tests + coverage report

cd ../frontend
npm test                  # frontend tests (Vitest + React Testing Library)
```

**CI:** GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs the backend tests with coverage, the frontend tests and the frontend build on every push to `main`.

## API

All event and booking routes need the header `Authorization: Bearer <token>`.

| Method | URL | Who | What |
|---|---|---|---|
| POST | `/api/auth/register` | anyone | create an account |
| POST | `/api/auth/login` | anyone | get a token |
| POST | `/api/events` | admin | create an event |
| GET | `/api/events` | user | upcoming events |
| GET | `/api/events/search` | user | filters: `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| PUT | `/api/events/:id` | admin | update an event |
| DELETE | `/api/events/:id` | admin | delete an event (not if it has confirmed bookings) |
| POST | `/api/events/:id/book` | user | body `{ "tickets": 2 }` |
| POST | `/api/events/:id/add-seats` | admin | body `{ "seats": 50 }` |
| GET | `/api/bookings/me` | user | my bookings, newest first |
| POST | `/api/bookings/:id/cancel` | owner | cancel a booking |

Errors always come back as JSON: `{ "message": "..." }` with a matching status (400, 401, 403, 404, 409).

## Test report

Output of `npm run test:coverage` in `backend/`:

```
------------------------|---------|----------|---------|---------|-------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------------|---------|----------|---------|---------|-------------------
All files               |   97.67 |    96.17 |     100 |   97.64 |                   
  app.js                |     100 |      100 |     100 |     100 |                   
  db.js                 |   77.77 |      100 |     100 |   77.77 | 18-19             
  auth.controller.js    |     100 |      100 |     100 |     100 |                   
  booking.controller.js |     100 |      100 |     100 |     100 |                   
  event.controller.js   |     100 |      100 |     100 |     100 |                   
  authenticate.js       |     100 |      100 |     100 |     100 |                   
  error-handler.js      |      75 |       75 |     100 |      75 | 14-15             
  require-admin.js      |     100 |      100 |     100 |     100 |                   
  booking.model.js      |     100 |      100 |     100 |     100 |                   
  event.model.js        |     100 |      100 |     100 |     100 |                   
  user.model.js         |     100 |      100 |     100 |     100 |                   
  auth.routes.js        |     100 |      100 |     100 |     100 |                   
  booking.routes.js     |     100 |      100 |     100 |     100 |                   
  event.routes.js       |     100 |      100 |     100 |     100 |                   
  auth.service.js       |     100 |      100 |     100 |     100 |                   
  booking.service.js    |   94.73 |       90 |     100 |   94.73 | 15,88             
  event.service.js      |   99.12 |    97.02 |     100 |   99.09 | 178               
  app-error.js          |     100 |      100 |     100 |     100 |                   
------------------------|---------|----------|---------|---------|-------------------
Test Suites: 21 passed, 21 total
Tests:       89 passed, 89 total
```

Output of `npm test` in `frontend/`:

```
 Test Files  4 passed (4)
      Tests  19 passed (19)
```

The frontend tests cover the date and price helpers, the rules for the Book and Cancel buttons, the booking window (ticket limits, booking, server errors) and the admin event form.

## Screenshots

| Login | Events |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Events](docs/screenshots/02-events.png) |

| Booking | My Tickets |
|---|---|
| ![Booking](docs/screenshots/03-booking-modal.png) | ![My Tickets](docs/screenshots/04-my-bookings.png) |

| Admin | Mobile |
|---|---|
| ![Admin](docs/screenshots/05-admin.png) | ![Mobile](docs/screenshots/06-mobile.png) |

## Assumptions and decisions

- **Roles:** everyone who registers is a normal user. An admin is made with the `make-admin` script, so nobody can sign up as admin.
- **401 vs 403:** 401 = not logged in or bad token. 403 = logged in, but not allowed (for example not an admin, or not the owner of a booking).
- **Login errors:** a wrong email and a wrong password give the same message, so nobody can find out which emails are registered.
- **Upcoming only:** the event list and search show only events that have not started.
- **Update:** an update is merged with the saved event and goes through the same checks as create. An event may keep its own code.
- **Wrong id format:** an id like `abc` gives 404 "not found", the same as an id that does not exist.
- **Search:** name and venue match part of the text in any letter case. Special characters in the search text are escaped, so they are searched as plain text.
- **Event photo:** an admin can add an optional image URL (http or https, up to 500 characters). Without one, or if the link is broken, the app shows a photo for the event's category.
- **Seats and price:** an event may be created with 0 seats (sold out) and get seats later. Price 0 means a free event.
- **Delete:** an event with confirmed bookings cannot be deleted (409), so no confirmed booking points to a missing event.
- **Cancel twice at the same moment:** the status change is atomic (only if still "confirmed"), so seats come back only once.
- **Frontend limit:** one booking can have up to 10 tickets (the backend accepts any whole number up to the seats left).
- **Checks in two places:** the admin form checks the same limits in the browser for quick feedback, but the backend checks again, because anyone can call the API directly.
- **Frontend history:** the backend was built test-first in small steps. The first version of the frontend came in one large commit, without tests. Frontend tests were added later, and the rules for the Book and Cancel buttons were then moved into a tested file with a test-first cycle.
- **Known limit:** booking is two database steps (take seats, then save the booking) without a transaction. If saving the booking failed right after taking the seats, those seats would be lost. This is rare and is noted as a possible improvement.
- **Tests:** each test file uses its own in-memory database, so files running at the same time never share data.

## My AI Usage

**Tool I used**
- **Claude Code** (in VS Code): the only AI tool I used for this project.

**How I used it**
- I set up the project and built the login part with Claude explaining each line.
- For events, bookings and the frontend, Claude Code wrote the code using strict TDD: a failing test first, then the code, then clean-up. I reviewed and tested it. Every commit where AI helped says so in the commit message and has the `Co-authored-by: Claude` trailer.
- I used Claude Code to deploy the app to Vercel, to set up the GitHub Actions CI and to write this README.
- The full AI chat history is in the `prompts/` folder.

**What I learned**
- TDD catches real bugs. A test showed that 20 tickets were sold for 5 seats when many people booked at the same moment. One atomic database update fixed it.
- AI is fast, but I have to understand and check its code myself.
- Next time I would plan my time better and write more of the code myself.

# Sanns Padel Club Management

A web-based club management platform for padel clubs, designed to streamline player management, session scheduling, booking tracking, and payment administration.

## Live Demo

https://sannspadel.netlify.app/login.html

## Screenshots

### Login
![Login](Screenshots 1.png)

### Dashboard
![Dashboard](Screenshots 2.png)

## Features

* Secure admin authentication using Supabase
* Player management system
* Session scheduling and calendar management
* Player assignment and booking tracking
* Payment status monitoring
* Revenue tracking dashboard
* Weekly calendar view
* Responsive dashboard interface
* Dark mode support

## Technologies Used

* HTML5
* CSS3
* JavaScript (ES6)
* Supabase Authentication
* Supabase PostgreSQL
* Netlify

## Screenshots

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Session Management

![Sessions](screenshots/sessions.png)

### Player Management

![Players](screenshots/players.png)

## Project Structure

```text
scripts/
├── auth.js
├── bookings.js
├── dashboard.js
├── login.js
├── players.js
├── sessions.js
├── supabase.js
├── ui.js
└── utils.js
```

## Database

Database schema is included in:

```text
supabase-schema.sql
```

The application uses Supabase for:

* Authentication
* Player management
* Session scheduling
* Booking tracking
* Payment records

## Local Development

1. Create a Supabase project
2. Run `supabase-schema.sql`
3. Configure credentials in `scripts/supabase.js`
4. Start a local server

Example:

```bash
python -m http.server 4173
```

Open:

```text
http://localhost:4173/login.html
```

## Author

Yelivio

# Sanns Padel Club Management

A simple, responsive club management web application built with vanilla HTML, CSS, JavaScript, and Supabase.

## Features
- Admin authentication with Supabase
- Dashboard with session summaries
- Player management
- Session scheduling
- Player assignment and booking tracking
- Payment status management
- Responsive sidebar dashboard layout
- Dark mode support
- Weekly calendar view

## Project Structure
- `login.html` - admin sign-in page
- `dashboard.html` - main app shell and data management UI
- `styles.css` - global styles, responsive layout, dark mode support
- `scripts/` - modular JavaScript files
- `supabase-schema.sql` - database schema for Supabase

## Setup Instructions

1. Create a new Supabase project at https://app.supabase.io
2. Open the SQL editor and run `supabase-schema.sql`
3. Copy your Supabase project URL and anon key
4. Open `scripts/supabase.js` and replace the placeholder values with your project credentials
5. Host the app with a static file server or local development server

### Run locally

You can use any static server. Example with Python:

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173/login.html` in your browser.

## Supabase Notes
- Use Supabase Auth to register admin users
- Existing profile metadata is stored in the `profiles` table
- Session bookings and payments are tracked using `bookings` and `payments`

## Recommended Workflow
1. Log in as admin from `login.html`
2. Create or edit sessions
3. Add players and assign them to sessions
4. Track payment status and view revenue on the dashboard

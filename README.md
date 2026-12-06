# UH Sugar Land Student Center

Hanif Abdulrazaq · CIS 2336 · Fall 2026

This course project helps students find a room at a proposed UH Sugar Land student center. Students can compare five rooms by size and amenities, check availability, and reserve an hour.

## Run locally

With Node.js 20 or newer installed, open a terminal in the folder containing `package.json` and run both commands.

```sh
npm ci
npm start
```

Open [the student center](http://localhost:8080). Keep the terminal open while booking. Press Ctrl+C to stop the server.

## Try a booking

Select **Book a room**, choose a room and an available time on a future date, then enter your group size, name, and email. A successful reservation shows a confirmation number. Restarting the server clears all reservations.

## Code and tests

The HTML, CSS, and JavaScript are in `frontend/`. The Node.js and Express server in `backend/app.js` checks availability and prevents double bookings. Run `npm test` to check the pages and booking rules.

See the [References page](frontend/reference.html) for project credits.

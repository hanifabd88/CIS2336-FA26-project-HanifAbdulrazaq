# UH Sugar Land Student Center

Hanif Abdulrazaq · CIS 2336 · Fall 2026

Students can check availability and book one of five rooms for an hour. Restarting the server clears all bookings.

## Run the site

Install Node.js 20 or newer. Open a terminal in the folder containing `package.json` and run:

```sh
npm ci
npm start
```

Open [the student center](http://localhost:8080) and select **Book a room**. Keep the terminal open while using the site. Press Ctrl+C to stop it.

## Develop and test

The pages and browser code are in `frontend/`. The Express booking server starts in `backend/app.js`. Run `npm test` to check the pages and booking rules.

# UH Sugar Land Student Center

Hanif Abdulrazaq · CIS 2336 · Fall 2026  
Developer contact: habdulr2@cougarnet.uh.edu

This four-page course project lets a student explore five proposed rooms, check open times, and reserve a one-hour session. The original planning document is included as **Project Website Planning.pdf**.

## Run locally

Install Node.js 20 or newer and npm. In a terminal, open the project folder containing package.json and run:

```sh
npm ci
npm start
```

Open http://localhost:8080. The Express server serves both the HTML and the API. To choose a different port on macOS or Linux, run `PORT=8081 npm start`. Press Ctrl+C to stop the server. The campus photograph requires internet access.

## Front end

- **frontend/index.html** contains the homepage, three featured-room links, a remotely hosted campus photograph, and Developer Contact.
- **frontend/FAQ.html** uses five native details/summary controls. Each opens with a click or the keyboard.
- **frontend/roombooking.html** and **frontend/booking.js** load the directory, validate the reservation fields, and display booked slots and confirmation or decline messages. Featured-room links preselect a room.
- **frontend/reference.html** credits the plan and photograph, identifies the AI contribution, and displays the user’s implementation prompt.
- **frontend/styles.css** defines the responsive layouts. **frontend/script.js** toggles the mobile navigation, updates its accessible state, and supports Escape to close it.

## Back end

**backend/rooms.js** defines the room IDs, capacities, and amenities. **backend/app.js** uses Express to serve the frontend directory and process the following JSON requests.

| Method and route | Behavior |
| --- | --- |
| GET /api/rooms | Returns the five rooms and the current date in America/Chicago. |
| GET /api/availability?roomId=101&date=YYYY-MM-DD | Returns future one-hour slots for that room and day, including whether each is available. |
| POST /api/bookings | Accepts roomId, date, time, name, email and numeric attendees. Returns 201 with the confirmation ID and booking details, 400 for invalid data, or 409 if another request claimed that slot. |

Dates use YYYY-MM-DD. Start times use HH:00 from 08:00 through 19:00 in Sugar Land. A group must include at least one person and fit the selected room. The room names, capacities, amenities, and hours are fictional design choices.

The server stores bookings in a JavaScript object keyed by room/date and then by start time. The final availability check and insertion run synchronously in one Node process. Refreshing the browser retains reservations. Restarting the server clears them. Availability responses expose slot status only.

## Verify the integration

Run `npm test` for HTTP tests covering page delivery, the room directory, simultaneous submissions for the same slot, room and time isolation, and invalid fields. Tests start an independent server on a temporary local port.

For a browser walkthrough:

1. Follow a featured room from Home. Verify that the booking page selects it.
2. Pick a future date. In two tabs, choose the same room, date, and time. Enter a name, email, and valid group size in each tab.
3. Submit the first tab and save its confirmation number. Submit the second tab and check that it declines the reservation and refreshes the time options.
4. Choose another room for that hour and confirm the time is still available. Try a group larger than the room capacity and inspect the validation message.
5. Open each FAQ item, expand the implementation prompt on References, and try the navigation at a narrow screen width.

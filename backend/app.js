const express = require("express");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const rooms = require("./rooms");

const app = express();
const bookings = Object.create(null);
const slots = Array.from({ length: 12 }, (_, index) => String(index + 8).padStart(2, "0") + ":00");
const campusClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T12:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function roomSchedule(input, now) {
  const room = rooms.find(item => item.id === input.roomId);
  if (!room) return { error: "Choose one of the five rooms." };
  if (!validDate(input.date) || input.date < now.slice(0, 10)) {
    return { error: "Choose today or a future calendar date in Sugar Land." };
  }
  const times = slots.filter(time => input.date + " " + time > now);
  return { room, times, key: room.id + "/" + input.date };
}

app.disable("x-powered-by");
app.use("/api", (req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
app.use(express.json({ limit: "8kb" }));
app.get("/api/rooms", (req, res) => {
  res.json({ rooms, today: campusClock.format(new Date()).slice(0, 10) });
});

app.get("/api/availability", (req, res) => {
  const schedule = roomSchedule(req.query, campusClock.format(new Date()));
  if (schedule.error) return res.status(400).json({ error: schedule.error });
  const times = schedule.times.map(time => ({ time, available: !bookings[schedule.key]?.[time] }));
  res.json({ times });
});

app.post("/api/bookings", (req, res) => {
  const input = req.body || {};
  const schedule = roomSchedule(input, campusClock.format(new Date()));
  if (schedule.error) return res.status(400).json({ error: schedule.error });
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  if (!name || name.length > 80) return res.status(400).json({ error: "Enter a name of 1–80 characters." });
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }
  if (!Number.isInteger(input.attendees) || input.attendees < 1 || input.attendees > schedule.room.capacity) {
    return res.status(400).json({ error: "Group size must be between 1 and " + schedule.room.capacity + "." });
  }
  if (!schedule.times.includes(input.time)) return res.status(400).json({ error: "Choose a future one-hour slot." });

  // No await between this check and write: only the first request can claim a slot.
  const day = bookings[schedule.key] ??= Object.create(null);
  if (day[input.time]) return res.status(409).json({ error: "This time was just booked. Please choose another slot." });
  const id = randomUUID();
  day[input.time] = { id, name, email, attendees: input.attendees };
  res.status(201).json({ id, room: schedule.room.name, date: input.date, time: input.time });
});

app.use(express.static(path.join(__dirname, "../frontend")));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.status === 400 ? "Send a valid JSON request." : "Unable to process this request." });
});

if (require.main === module) {
  const port = process.env.PORT || 8080;
  app.listen(port, "127.0.0.1", () => console.log("Student Center running on http://localhost:" + port));
}
module.exports = app;

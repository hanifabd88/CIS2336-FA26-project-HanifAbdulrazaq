const form = document.querySelector("#booking");
const { roomId, date, time, attendees } = form.elements;
const fields = document.querySelector("#fields");
const reserve = document.querySelector("#reserve");
const result = document.querySelector("#result");
const statusLine = document.querySelector("#availability");
const retry = document.querySelector("#retry");
let rooms = [];
let availabilityRequest = 0;

function timeLabel(value) {
  const hour = Number(value.slice(0, 2));
  return (hour % 12 || 12) + (hour < 12 ? " a.m." : " p.m.");
}

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("This page received a web page from the server. Open the booking page served by the Student Center Express app.");
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "The server could not complete this request.");
  return data;
}

function showResult(message, success = false) {
  result.textContent = message;
  result.classList.toggle("success", success);
}

async function refreshAvailability() {
  const version = ++availabilityRequest;
  const room = rooms.find(item => item.id === roomId.value);
  attendees.max = room?.capacity || 24;
  time.replaceChildren(new Option("Select a time", ""));
  time.disabled = reserve.disabled = true;
  retry.hidden = true;
  statusLine.textContent = "";
  if (!room || !date.value || !date.validity.valid) return;
  statusLine.textContent = "Checking available times…";
  try {
    const query = new URLSearchParams({ roomId: room.id, date: date.value });
    const { times } = await request("/api/availability?" + query);
    if (version !== availabilityRequest) return;
    for (const slot of times) {
      const label = timeLabel(slot.time) + (slot.available ? "" : " · booked");
      const option = new Option(label, slot.time);
      option.disabled = !slot.available;
      time.add(option);
    }
    const count = times.filter(slot => slot.available).length;
    time.disabled = reserve.disabled = count === 0;
    statusLine.textContent = count ? count + (count === 1 ? " time available." : " times available.") : "No times remain. Choose another date or room.";
  } catch (error) {
    if (version !== availabilityRequest) return;
    statusLine.textContent = "Could not check availability. " + error.message;
    retry.hidden = false;
  }
}

async function loadRooms() {
  retry.hidden = true;
  try {
    const data = await request("/api/rooms");
    rooms = data.rooms;
    date.min = date.value = data.today;
    const directory = document.querySelector("#directory");
    for (const room of rooms) {
      roomId.add(new Option(room.id + " · " + room.name, room.id));
      const entry = document.createElement("section");
      entry.className = "directory-room";
      const meta = document.createElement("small");
      meta.textContent = "ROOM " + room.id + " · " + room.capacity + " SEATS";
      const heading = document.createElement("h3");
      heading.textContent = room.name;
      const description = document.createElement("p");
      description.textContent = room.description;
      entry.append(meta, heading, description);
      directory.append(entry);
    }
    roomId.value = new URLSearchParams(location.search).get("room") || "";
    fields.disabled = false;
    showResult("");
    await refreshAvailability();
  } catch (error) {
    showResult("Could not load the room directory. " + error.message);
    const localPreview = location.protocol === "file:" ||
      ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
    if (localPreview) {
      const link = document.createElement("a");
      link.href = "http://127.0.0.1:8080/roombooking.html" + location.search;
      link.textContent = "Open the local booking app";
      result.append(" Run npm start in the project folder, then ", link, ".");
    }
    retry.hidden = false;
  }
}

retry.addEventListener("click", () => rooms.length ? refreshAvailability() : loadRooms());
for (const input of [roomId, date]) {
  input.addEventListener("change", () => { showResult(""); refreshAvailability(); });
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (fields.disabled || time.disabled || !form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form));
  data.attendees = Number(data.attendees);
  fields.disabled = true;
  showResult("Reserving your room…");
  try {
    const booking = await request("/api/bookings", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    });
    showResult("Confirmed — " + booking.room + " on " + booking.date + " at " + timeLabel(booking.time) + " (Sugar Land time), for one hour. Reservation number: " + booking.id, true);
  } catch (error) {
    showResult(error.message);
  } finally {
    result.focus();
    await refreshAvailability();
    fields.disabled = false;
  }
});
loadRooms();

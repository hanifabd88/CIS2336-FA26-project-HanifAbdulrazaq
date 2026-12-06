const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const app = require("../backend/app");

let server, origin;
const date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
const booking = { roomId: "101", date, time: "10:00", name: "Test Student", email: "student@example.edu", attendees: 2 };
const submit = (data) => fetch(origin + "/api/bookings", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
});
const availability = async (id) => (await fetch(origin + "/api/availability?roomId=" + id + "&date=" + date)).json();

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = "http://127.0.0.1:" + server.address().port;
});
after(() => new Promise(resolve => server.close(resolve)));

test("serves the four course pages and five rooms", async () => {
  for (const path of ["/", "/FAQ.html", "/roombooking.html", "/reference.html"]) {
    assert.equal((await fetch(origin + path)).status, 200);
  }
  const { rooms } = await (await fetch(origin + "/api/rooms")).json();
  assert.equal(new Set(rooms.map(room => room.id)).size, 5);
});
test("a simultaneous claim has one winner and leaves other rooms and hours free", async () => {
  const responses = await Promise.all([submit(booking), submit(booking)]);
  assert.deepEqual(responses.map(r => r.status).sort(), [201, 409]);
  assert.ok((await responses.find(r => r.status === 201).json()).id);
  const { times } = await availability("101");
  assert.equal(times.find(t => t.time === booking.time).available, false);
  assert.equal(times.find(t => t.time === "11:00").available, true);
  assert.ok((await availability("102")).times.every(t => t.available));
});
test("server rejects invalid fields even if the client bypasses the form", async () => {
  for (const patch of [
    { roomId: "999" }, { date: "2099-02-30" }, { date: "2000-01-01" },
    { time: "13:30" }, { time: "21:00" }, { name: "   " }, { email: "bad" },
    { attendees: 0 }, { attendees: 3 }, { attendees: 1.5 }
  ]) assert.equal((await submit({ ...booking, ...patch })).status, 400, JSON.stringify(patch));
});

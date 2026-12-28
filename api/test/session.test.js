const { test } = require("node:test");
const assert = require("node:assert/strict");

process.env.MY_SECRET_KEY = "test-secret";
process.env.API_KEY = "test-key";
process.env.API_URL = "https://api.example.com";
process.env.APP_URL = "https://app.example.com";

const steamProfile = {
  provider: "steam",
  id: "123",
  displayName: "Tester",
  photos: [{ value: "s.jpg" }, { value: "m.jpg" }, { value: "l.jpg" }],
  _json: {
    steamid: "123",
    realname: "Test Person",
    profileurl: "https://steamcommunity.com/id/tester/",
    loccountrycode: "US",
    padding: "x".repeat(5000), // must not end up in the cookie
  },
};

// Loads a fresh copy of the API with its own memory, as Vercel does when it
// starts another instance. Steam itself is replaced with a fake strategy.
async function startInstance(t) {
  for (const key of Object.keys(require.cache)) delete require.cache[key];
  const app = require("../index.js");
  const passport = require("passport");
  passport.use("steam", {
    authenticate() {
      this.success({ steamId: "123", userProfile: steamProfile });
    },
  });
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  return (path, { cookie = "", ...options } = {}) =>
    fetch(`http://localhost:${server.address().port}${path}`, {
      redirect: "manual",
      headers: { cookie, "x-forwarded-proto": "https" },
      ...options,
    });
}

const cookiesFrom = (res) =>
  res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

test("a login on one instance is recognised by another", async (t) => {
  const first = await startInstance(t);
  const login = await first("/auth/steam/return");
  assert.equal(login.status, 302);
  assert.equal(login.headers.get("location"), "https://app.example.com");

  const second = await startInstance(t);
  const res = await second("/profile", { cookie: cookiesFrom(login) });
  const body = await res.json();
  assert.equal(body.code, 200);
  const profile = JSON.parse(body.user.profile);
  assert.equal(profile.id, "123");
  assert.equal(profile.displayName, "Tester");
  assert.equal(profile.photos[2].value, "l.jpg");
  assert.equal(profile._json.realname, "Test Person");
  assert.equal(profile._json.profileurl, steamProfile._json.profileurl);
  assert.equal(profile._json.loccountrycode, "US");
});

test("login cookies are protected and fit in a browser", async (t) => {
  const request = await startInstance(t);
  const cookies = (await request("/auth/steam/return")).headers.getSetCookie();
  assert.ok(cookies.length > 0);
  for (const cookie of cookies) {
    assert.match(cookie, /httponly/i);
    assert.match(cookie, /secure/i);
    assert.match(cookie, /samesite=lax/i);
    assert.ok(cookie.length < 4096);
  }
});

test("an altered login cookie is rejected", async (t) => {
  const request = await startInstance(t);
  const cookie = cookiesFrom(await request("/auth/steam/return"));
  const forged = cookie.replace(/=(.)/, (_, c) => "=" + (c === "A" ? "B" : "A"));
  const body = await (await request("/profile", { cookie: forged })).json();
  assert.equal(body.code, 401);
});

test("logging out clears the login", async (t) => {
  const request = await startInstance(t);
  const cookie = cookiesFrom(await request("/auth/steam/return"));
  const logout = await request("/logout", { method: "POST", cookie });
  assert.equal((await logout.json()).status, 200);
  const res = await request("/profile", { cookie: cookiesFrom(logout) });
  assert.equal((await res.json()).code, 401);
});

test("visitors who never log in get no cookie", async (t) => {
  const request = await startInstance(t);
  const res = await request("/profile");
  assert.equal((await res.json()).code, 401);
  assert.deepEqual(res.headers.getSetCookie(), []);
});

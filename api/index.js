const express = require("express");
var passport = require("passport");
const SteamStrategy = require("passport-steam").Strategy;
const cookieSession = require("cookie-session");
const path = require("path");

const app = express();
require("dotenv").config();
const secretKey = process.env.MY_SECRET_KEY;
const apiKey = process.env.API_KEY;
const apiUrl = process.env.API_URL;
const appUrl = process.env.APP_URL;
// Vercel terminates HTTPS in front of the app; trust its forwarded protocol
app.set("trust proxy", 1);

// Keep the login in a signed cookie. Vercel runs several short-lived copies of
// this API, so a login stored in one copy's memory is lost to the others.
app.use(
  cookieSession({
    name: "session",
    keys: [secretKey],
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(apiUrl && apiUrl.startsWith("https://")),
  })
);

// Passport calls these express-session methods, which cookie-session lacks
app.use((req, res, next) => {
  if (req.session && !req.session.regenerate) {
    // Not enumerable, so an empty session still counts as empty
    Object.defineProperties(req.session, {
      regenerate: { value: (done) => done() },
      save: { value: (done) => done() },
    });
  }
  next();
});

const cors = require("cors");
app.use(
  cors({
    origin: appUrl,
    credentials: true,
  })
);
// Set up Steam authentication strategy
passport.use(
  new SteamStrategy(
    {
      returnURL: apiUrl + "/auth/steam/return",
      realm: apiUrl,
      apiKey: apiKey,
    },
    (identifier, profile, done) => {
      const user = { steamId: identifier, userProfile: profile };
      return done(null, user);
    }
  )
);

passport.serializeUser((user, done) => {
  // Browsers limit cookies to 4 KB, so keep only what the website displays
  const { id, displayName, photos, _json = {} } = user.userProfile;
  const { realname, profileurl, loccountrycode } = _json;
  done(null, {
    steamId: user.steamId,
    userProfile: {
      id,
      displayName,
      photos,
      _json: { realname, profileurl, loccountrycode },
    },
  });
});

passport.deserializeUser((user, done) => {
  done(null, {
    steamId: user.steamId,
    profile: JSON.stringify(user.userProfile),
  });
});

app.use(passport.initialize());
app.use(passport.session());

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.send("Nothing to see here!");
});

app.get("/profile", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ message: "Authenticated", user: req.user, code: 200 });
  } else {
    res.json({ message: "Not authenticated", code: 401 });
  }
});

app.get("/auth/steam", passport.authenticate("steam"));

app.get(
  "/auth/steam/return",
  passport.authenticate("steam", {
    failureRedirect: appUrl,
  }),
  (req, res) => {
    // Redirect to the SvelteKit application with user data as a query parameter
    res.redirect(appUrl);
  }
);
app.post("/logout", function (req, res, next) {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    res.json({ result: "User Logged out", status: 200 });
  });
});

// Vercel imports the app; only listen when run directly with "node index.js".
if (require.main === module) {
  const port = 3000;
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

module.exports = app;

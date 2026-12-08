const passport = require("passport");
const { Strategy: GoogleStrategy } = require("passport-google-oauth20");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    (_accessToken, _refreshToken, profile, done) => {
      const email = profile.emails?.[0]?.value;

      if (!email) {
        return done(new Error("Google no devolvió un correo electrónico."));
      }

      return done(null, {
        id: profile.id,
        email,
        name: profile.displayName,
        picture: profile.photos?.[0]?.value ?? null,
      });
    },
  ),
);
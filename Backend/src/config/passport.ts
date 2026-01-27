import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { User, type IUser } from "../Models/user.model.js";

// Configure Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: "/api/v1/gharbanau/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        console.log("Google OAuth Profile:", profile);

        // Check if user already exists with this Google ID
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
          // User exists, return the user
          return done(null, user);
        }

        // Check if user exists with the same email
        const email = profile.emails?.[0]?.value;
        if (!email) {
          return done(new Error("No email found in Google profile"), false);
        }

        user = await User.findOne({ email: email });

        if (user) {
          // User exists with same email, link Google account
          user.googleId = profile.id;
          user.image = profile.photos?.[0]?.value || user.image;
          await user.save();
          return done(null, user);
        }

        // Create new user
        const newUser = new User({
          googleId: profile.id,
          username: email.split("@")[0], // Use email prefix as username
          email: email,
          image: profile.photos?.[0]?.value || "https://via.placeholder.com/150",
          phoneNumber: "0000000000", // Default phone number - user will need to update
          password: Math.random().toString(36).substring(2, 15), // Random password for Google users
        });

        await newUser.save();
        return done(null, newUser);
      } catch (error) {
        console.error("Google OAuth Error:", error);
        return done(error, false);
      }
    }
  )
);

// Serialize user for session
passport.serializeUser((user: any, done) => {
  done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id).select("-password -refreshToken");
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

export default passport;
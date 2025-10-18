import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';

export const configurePassport = (passport) => {
  // Google OAuth Strategy
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          console.log('🔐 Google OAuth Profile:', {
            id: profile.id,
            email: profile.emails[0].value,
            name: profile.displayName,
          });

          // Check if user already exists
          let user = await User.findOne({ googleId: profile.id });

          if (user) {
            // User exists, update last login
            user.lastLogin = new Date();
            user.picture = profile.photos[0]?.value || user.picture;
            await user.save();
            console.log('✅ Existing Google user logged in:', user.email);
            return done(null, user);
          }

          // Check if user exists with same email (local auth)
          user = await User.findOne({ email: profile.emails[0].value });

          if (user) {
            // Link Google account to existing user
            user.googleId = profile.id;
            user.authProvider = 'google';
            user.picture = profile.photos[0]?.value;
            user.lastLogin = new Date();
            await user.save();
            console.log('✅ Linked Google account to existing user:', user.email);
            return done(null, user);
          }

          // Create new user
          user = await User.create({
            name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            authProvider: 'google',
            picture: profile.photos[0]?.value,
            avatar: profile.photos[0]?.value,
            lastLogin: new Date(),
          });

          console.log('✅ New Google user created:', user.email);
          return done(null, user);
        } catch (error) {
          console.error('❌ Google OAuth Error:', error);
          return done(error, null);
        }
      }
    )
  );

  // Serialize user for session
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
};

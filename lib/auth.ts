import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        await dbConnect();

        const user = await User.findOne({ email: credentials?.email });

      if (!user) {
  throw new Error("User not found");
}

// Google-only account
if (!user.password) {
  throw new Error(
    "Please continue with Google login"
  );
}

const ok = await bcrypt.compare(
  credentials!.password,
  user.password
);

        if (!ok) throw new Error("Invalid password");

        return {
          id: user._id.toString(),
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

callbacks: {

  async signIn({ user }) {
    await dbConnect();

    const existingUser = await User.findOne({
      email: user.email,
    });

    if (!existingUser) {
   const newUser = await User.create({
  email: user.email,
  password: "",
  provider: "google",
  role: "user",
});

      (user as any).id = newUser._id.toString();
    } else {
      (user as any).id = existingUser._id.toString();
    }

    return true;
  },

  async jwt({ token, user }) {
    if (user) {
      token.id = (user as any).id;
      token.role = (user as any).role;
      token.email = user.email;
    }

    // 🔥 LOAD FULL USER FROM DB
    if (token.email) {
      await dbConnect();

      const dbUser = await User.findOne({ email: token.email });

   if (dbUser) {
  token.firstName = dbUser.firstName;
  token.lastName = dbUser.lastName;
  token.mobileNumber = dbUser.mobileNumber;

  // ADD THIS
token.hasPassword = !!dbUser.password;
}
    }

    return token;
  },

  async session({ session, token }) {
    (session.user as any).id = token.id;
    (session.user as any).role = token.role;

    // 🔥 ADD PROFILE FIELDS
    (session.user as any).firstName = token.firstName;
    (session.user as any).lastName = token.lastName;
    (session.user as any).mobileNumber = token.mobileNumber;
(session.user as any).hasPassword =
  token.hasPassword;

    return session;
  },
},
};
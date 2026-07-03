import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

// NextAuth needs to respond to both GET (e.g. fetching session, CSRF token)
// and POST (e.g. submitting sign-in form) on the same dynamic route.
export { handler as GET, handler as POST };
import "server-only"

import { setupConvexAuthServer } from "@convex-dev/auth/ssr"

import { api } from "@/convex/_generated/api"

/**
 * Route handlers for sign-in, refresh and sign-out, mounted under app/auth/.
 * The refresh token lives in an httpOnly cookie and never reaches the browser.
 */
export const auth = setupConvexAuthServer({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  // Only functions that create a session belong here.
  signIn: [api.auth.signInWithEmailMagicLink],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
})

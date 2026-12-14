import { convexAuthNextjsProxy, nextjsProxyRedirect } from "@/lib/auth/nextjs"

/**
 * Runs only on the admin and sign-in pages and the admin import API (see
 * matcher), so the public
 * site never waits on auth. It refreshes the session and sends signed-out
 * visitors to /sign-in. This is a convenience redirect: the admin layout
 * and every Convex admin function check the admin role themselves.
 */
export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const path = request.nextUrl.pathname
  const signedIn = await isAuthenticated()

  if (path.startsWith("/admin") && !signedIn) {
    return nextjsProxyRedirect(request, "/sign-in")
  }
  if (path === "/sign-in" && signedIn) {
    return nextjsProxyRedirect(request, "/admin")
  }
})

export const config = {
  matcher: ["/admin/:path*", "/sign-in/:path*", "/api/article-meta"],
}

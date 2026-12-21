import { setupConvexAuth } from "@convex-dev/auth/server"
import {
  setupEmailMagicLink,
  type EmailSenderOptions,
} from "@convex-dev/auth/methods/email-magic-link/server"

import { components, internal } from "./_generated/api"
import { env } from "./_generated/server"

// Where the emailed sign-in link lands. Set SITE_URL on each Convex
// deployment: http://localhost:3000 in dev, https://www.vrvector.com in prod.
const SITE_URL = env.SITE_URL ?? "http://localhost:3000"

const auth = setupConvexAuth({ component: components.auth })
export const { signOut, refreshSession, isAuthenticated } = auth

const sendSignInLink: EmailSenderOptions["sendEmail"] =
  internal.adminEmail.sendSignInLink

export const { sendEmailMagicLink, signInWithEmailMagicLink } =
  setupEmailMagicLink(auth, {
    component: components.authEmail,
    emailSender: {
      kind: "resend",
      sendEmail: sendSignInLink,
      apiKey: env.RESEND_API_KEY ?? "",
      from: env.EMAIL_FROM ?? "VR Vector <hello@vrvector.com>",
    },
    url: `${SITE_URL}/sign-in/link`,
  }).attachUserCallbacks({
    createUser: internal.users.createUser,
    onSignIn: internal.users.onSignIn,
  })

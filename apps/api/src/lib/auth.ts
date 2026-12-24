import { env } from '@/config/env.config';
import { db } from '@/db';
import { account, session, user, verification } from '@/db/auth.schema';
import { sendWelcomeEmail } from '@/lib/mailer';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError } from 'better-auth/api';
import { eq } from 'drizzle-orm';

const isSuperadminEmail = (email: string) =>
  env.SUPERADMIN_EMAIL?.toLowerCase() === email.toLowerCase();

export const auth = betterAuth({
  appName: 'NextGen Cinema',
  baseURL: env.API_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: env.FRONTEND_URLS,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: { user, session, account, verification }
  }),
  emailAndPassword: { enabled: true, minPasswordLength: 8, autoSignIn: true },
  socialProviders:
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
            redirectURI: `${env.API_URL}/api/auth/callback/google`
          }
        }
      : {},
  user: {
    additionalFields: {
      role: { type: 'string', defaultValue: 'user', input: false },
      phone: { type: 'string', defaultValue: '', input: false },
      cinemaId: { type: 'string', required: false, input: false },
      loyaltyPoints: { type: 'number', defaultValue: 0, input: false },
      banned: { type: 'boolean', defaultValue: false, input: false }
    }
  },
  session: { expiresIn: 60 * 60 * 24 * 30 },
  databaseHooks: {
    session: {
      create: {
        before: async (created) => {
          const [owner] = await db
            .select({ banned: user.banned })
            .from(user)
            .where(eq(user.id, created.userId))
            .limit(1);
          if (owner?.banned) {
            throw new APIError('FORBIDDEN', {
              message: 'This account is suspended. Contact the cinema for help'
            });
          }
        }
      }
    },
    user: {
      create: {
        after: async (created) => {
          if (isSuperadminEmail(created.email)) return;
          await sendWelcomeEmail({ to: created.email, name: created.name });
        }
      }
    },
    account: {
      create: {
        // The super admin address may belong to someone else's Google account, so it is password only.
        before: async (created) => {
          if (created.providerId === 'credential') return;
          const [owner] = await db
            .select({ email: user.email, role: user.role })
            .from(user)
            .where(eq(user.id, created.userId))
            .limit(1);
          if (owner && (owner.role === 'superadmin' || isSuperadminEmail(owner.email))) {
            throw new APIError('FORBIDDEN', {
              message: 'Sign in to this account with its password'
            });
          }
        }
      }
    }
  },
  advanced: env.isProduction
    ? { defaultCookieAttributes: { sameSite: 'none', secure: true, partitioned: true } }
    : {}
});

export type AuthUser = typeof auth.$Infer.Session.user;
export type AuthSession = typeof auth.$Infer.Session.session;

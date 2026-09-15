import type { NextAuthConfig } from 'next-auth'

// Auth config shared with middleware — no Prisma imports here (Edge Runtime)
export const authConfig = {
  session: { strategy: 'jwt' as const },
  pages: { signIn: '/login' },
  callbacks: {
    authorized({ auth, request }: { auth: any; request: any }) {
      const isLoggedIn = !!auth?.user
      const isAuthPage = request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup'
      if (isAuthPage) return true
      return isLoggedIn
    },
    jwt({ token, user, trigger, session }: { token: any; user: any; trigger?: string; session?: any }) {
      if (user) {
        token.id = user.id
        token.name = user.name
      }
      // Triggered by the client calling useSession().update({ name }) after a settings save —
      // the JWT is otherwise stateless and would keep showing the old name until re-login.
      if (trigger === 'update' && session?.name !== undefined) {
        token.name = session.name
      }
      return token
    },
    session({ session, token }: { session: any; token: any }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.name = token.name as string | null
      }
      return session
    },
  },
  providers: [], // providers added in auth.ts (server-only)
} satisfies NextAuthConfig

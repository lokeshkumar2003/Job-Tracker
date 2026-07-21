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
    jwt({ token, user }: { token: any; user: any }) {
      if (user) token.id = user.id
      return token
    },
    session({ session, token }: { session: any; token: any }) {
      if (session.user) session.user.id = token.id as string
      return session
    },
  },
  providers: [], // providers added in auth.ts (server-only)
} satisfies NextAuthConfig

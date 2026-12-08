import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// Barrera rápida: sin sesión válida, /admin/* manda al login.
// (Cada página y acción vuelve a verificar la sesión por su cuenta.)
export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/login') return NextResponse.next();

  const token = req.cookies.get('snack_session')?.value;
  const s = process.env.AUTH_SECRET;
  if (token && s) {
    try {
      await jwtVerify(token, new TextEncoder().encode(s));
      return NextResponse.next();
    } catch {}
  }
  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/admin/:path*'] };

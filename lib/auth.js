import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const COOKIE_NAME = 'snack_session';
const DURACION = 60 * 60 * 12; // 12 horas

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error('Falta AUTH_SECRET (mínimo 16 caracteres)');
  return new TextEncoder().encode(s);
}

// `store` = resultado de `await cookies()` obtenido al inicio de la acción,
// antes de operaciones asíncronas pesadas (bcrypt/firma), para no perder el contexto de la petición.
export async function createSession(user, store) {
  const jar = store || (await cookies());
  const token = await new SignJWT({ uid: user.id, nombre: user.nombre, rol: user.rol })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${DURACION}s`)
    .sign(secret());
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DURACION,
  });
}

export async function getSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload;
  } catch {
    return null;
  }
}

// Úsalo al inicio de cada página y acción del admin (defensa en profundidad).
export async function requireUser() {
  const s = await getSession();
  if (!s) redirect('/admin/login');
  return s;
}

export async function destroySession() {
  (await cookies()).delete(COOKIE_NAME);
}

import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { login } from '@/app/admin/actions';

export default async function LoginPage({ searchParams }) {
  if (await getSession()) redirect('/admin/dashboard');
  const sp = await searchParams;
  const msg = sp.error === 'db'
    ? 'No se pudo conectar con la base de datos. Intenta de nuevo.'
    : sp.error ? 'Usuario o contraseña incorrectos.' : '';

  return (
    <div className="login-wrap">
      <form className="login-box" action={login}>
        <img src="/images/logo.png" alt="logo" />
        <h1>Panel Administrativo</h1>
        {msg ? <div className="error-msg">{msg}</div> : null}
        <input type="text" name="usuario" placeholder="Usuario" required autoFocus autoComplete="username" />
        <input type="password" name="password" placeholder="Contraseña" required autoComplete="current-password" />
        <button type="submit">Entrar</button>
      </form>
    </div>
  );
}

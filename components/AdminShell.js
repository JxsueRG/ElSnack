import NavLinks from '@/components/NavLinks';
import { requireUser } from '@/lib/auth';
import { logout } from '@/app/admin/actions';

// Marco común del panel: verifica sesión, muestra menú lateral y título.
export default async function AdminShell({ title, right, children }) {
  const user = await requireUser();
  return (
    <div className="app">
      <div className="sidebar">
        <div className="brand">
          <img src="/images/logo.png" alt="logo" />
          <span>El Snack<br />de Doña Chuy</span>
        </div>
        <NavLinks />
        <div className="logout">
          <form action={logout}>
            <button className="btn rojo small" style={{ width: '100%' }} type="submit">Cerrar sesión</button>
          </form>
        </div>
      </div>
      <div className="main">
        <div className="topbar">
          <h1>{title}</h1>
          {right ?? <span className="pill">Hola, {user.nombre}</span>}
        </div>
        {children}
      </div>
    </div>
  );
}

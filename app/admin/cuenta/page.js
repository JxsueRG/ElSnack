import AdminShell from '@/components/AdminShell';
import { cambiarPassword } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

const ERRORES = {
  corta: 'La nueva contraseña debe tener al menos 8 caracteres.',
  nocoincide: 'La confirmación no coincide con la nueva contraseña.',
  actual: 'La contraseña actual es incorrecta.',
};

export default async function CuentaPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <AdminShell title="Mi cuenta">
      {sp.ok ? <div className="alert">✅ Contraseña actualizada.</div> : null}
      {sp.error && ERRORES[sp.error] ? <div className="alert err">{ERRORES[sp.error]}</div> : null}
      <form action={cambiarPassword} className="form-box">
        <h3 style={{ marginTop: 0, color: 'var(--verde-oscuro)' }}>Cambiar contraseña</h3>
        <label>Contraseña actual</label>
        <input type="password" name="actual" required autoComplete="current-password" />
        <label>Nueva contraseña (mínimo 8 caracteres)</label>
        <input type="password" name="nueva" required minLength={8} autoComplete="new-password" />
        <label>Confirmar nueva contraseña</label>
        <input type="password" name="confirmar" required minLength={8} autoComplete="new-password" />
        <button className="btn" style={{ marginTop: 18 }} type="submit">Actualizar contraseña</button>
      </form>
    </AdminShell>
  );
}

import AdminShell from '@/components/AdminShell';
import { sql } from '@/lib/db';
import { guardarInfo } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function InfoPage({ searchParams }) {
  const sp = await searchParams;
  const [i] = await sql`SELECT * FROM info_restaurante WHERE id = 1`;
  const v = (k) => i?.[k] ?? '';

  return (
    <AdminShell title="Datos del negocio">
      {sp.ok ? <div className="alert">✅ Datos actualizados. La página pública ya los muestra.</div> : null}
      <form action={guardarInfo} className="form-box" style={{ maxWidth: 600 }}>
        <label>Nombre del restaurante</label>
        <input type="text" name="nombre" defaultValue={v('nombre')} required />
        <label>Teléfono</label>
        <input type="text" name="telefono" defaultValue={v('telefono')} />
        <label>Dirección</label>
        <input type="text" name="direccion" defaultValue={v('direccion')} />
        <label>Horario entre semana</label>
        <input type="text" name="horario_semana" defaultValue={v('horario_semana')} />
        <label>Horario fin de semana</label>
        <input type="text" name="horario_finde" defaultValue={v('horario_finde')} />
        <label>Facebook (URL, opcional)</label>
        <input type="text" name="facebook" defaultValue={v('facebook')} />
        <label>Instagram (URL, opcional)</label>
        <input type="text" name="instagram" defaultValue={v('instagram')} />
        <label>Mensaje de bienvenida</label>
        <textarea name="mensaje_bienvenida" rows={3} defaultValue={v('mensaje_bienvenida')} />
        <button className="btn" style={{ marginTop: 18 }} type="submit">Guardar cambios</button>
      </form>
    </AdminShell>
  );
}

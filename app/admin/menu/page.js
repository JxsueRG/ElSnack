import Link from 'next/link';
import AdminShell from '@/components/AdminShell';
import { sql } from '@/lib/db';
import { money } from '@/lib/format';
import { crearProducto, editarProducto, toggleProducto } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function MenuAdminPage({ searchParams }) {
  const sp = await searchParams;
  const editId = parseInt(sp.editar, 10) || 0;

  const [categorias, productos] = await Promise.all([
    sql`SELECT id, nombre, seccion FROM categorias
        ORDER BY CASE seccion WHEN 'Desayunos' THEN 1 WHEN 'Comidas' THEN 2 WHEN 'Bebidas' THEN 3 ELSE 4 END, orden`,
    sql`SELECT p.id, p.categoria_id, p.nombre, p.descripcion, p.precio, p.activo, c.nombre AS categoria
        FROM productos p JOIN categorias c ON c.id = p.categoria_id
        ORDER BY CASE c.seccion WHEN 'Desayunos' THEN 1 WHEN 'Comidas' THEN 2 WHEN 'Bebidas' THEN 3 ELSE 4 END, c.orden, p.nombre`,
  ]);
  const editando = editId ? productos.find((p) => p.id === editId) : null;

  return (
    <AdminShell title="Administrar menú">
      {sp.error ? <div className="alert err">Revisa los datos: categoría, nombre y precio son obligatorios.</div> : null}

      <details className="nuevo" open={!!editando} key={editando ? editando.id : 'nuevo'}>
        <summary className="btn">{editando ? '✏️ Editando producto' : '+ Nuevo producto'}</summary>
        <form action={editando ? editarProducto : crearProducto} className="form-box">
          {editando ? <input type="hidden" name="id" value={editando.id} /> : null}
          <label>Categoría</label>
          <select name="categoria_id" required defaultValue={editando?.categoria_id}>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.seccion} — {c.nombre}</option>)}
          </select>
          <label>Nombre del producto</label>
          <input type="text" name="nombre" required maxLength={150} defaultValue={editando?.nombre} />
          <label>Descripción (opcional)</label>
          <textarea name="descripcion" rows={2} maxLength={255} defaultValue={editando?.descripcion || ''} />
          <label>Precio (MXN)</label>
          <input type="number" step="0.01" min="0" name="precio" required defaultValue={editando?.precio} />
          <button className="btn" style={{ marginTop: 16 }} type="submit">{editando ? 'Guardar cambios' : 'Crear producto'}</button>
          {editando ? <Link className="btn outline" style={{ marginTop: 16, marginLeft: 8 }} href="/admin/menu">Cancelar</Link> : null}
        </form>
      </details>

      <table>
        <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          {productos.map((p) => (
            <tr key={p.id} style={{ opacity: p.activo ? 1 : 0.5 }}>
              <td>{p.nombre}</td>
              <td>{p.categoria}</td>
              <td>{money(p.precio)}</td>
              <td>{p.activo ? <span className="badge pagado">Activo</span> : <span className="badge cancelado">Oculto</span>}</td>
              <td style={{ display: 'flex', gap: 6 }}>
                <Link className="btn small outline" href={`/admin/menu?editar=${p.id}`}>Editar</Link>
                <form action={toggleProducto}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className={`btn small ${p.activo ? 'rojo' : ''}`} type="submit">{p.activo ? 'Ocultar' : 'Activar'}</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </AdminShell>
  );
}

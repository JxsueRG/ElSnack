'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { createSession, destroySession, requireUser } from '@/lib/auth';

const int = (v) => parseInt(String(v ?? ''), 10) || 0;
const txt = (v, max = 255) => String(v ?? '').trim().slice(0, max);
const DUMMY_HASH = '$2b$12$u342dSQqWTOlKoYdBfWmv.x3rIx1HmJ/owsLW3XnCLAX0oI2OaRHW';

/* ============ Sesión ============ */
export async function login(formData) {
  const jar = await cookies(); // antes de cualquier await pesado
  const usuario = txt(formData.get('usuario'), 50);
  const password = String(formData.get('password') ?? '');
  let user = null;
  try {
    const rows = await sql`
      SELECT id, nombre, rol, password FROM usuarios
      WHERE usuario = ${usuario} AND activo = true LIMIT 1`;
    user = rows[0] || null;
  } catch (e) {
    console.error('login:', e.message);
    redirect('/admin/login?error=db');
  }
  const ok = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);
  if (!user || !ok) redirect('/admin/login?error=1');
  await createSession(user, jar);
  redirect('/admin/dashboard');
}

export async function logout() {
  await destroySession();
  redirect('/admin/login');
}

export async function cambiarPassword(formData) {
  const s = await requireUser();
  const actual = String(formData.get('actual') ?? '');
  const nueva = String(formData.get('nueva') ?? '');
  const confirmar = String(formData.get('confirmar') ?? '');
  if (nueva.length < 8) redirect('/admin/cuenta?error=corta');
  if (nueva !== confirmar) redirect('/admin/cuenta?error=nocoincide');
  const [u] = await sql`SELECT password FROM usuarios WHERE id = ${s.uid}`;
  if (!u || !(await bcrypt.compare(actual, u.password))) redirect('/admin/cuenta?error=actual');
  const hash = await bcrypt.hash(nueva, 12);
  await sql`UPDATE usuarios SET password = ${hash} WHERE id = ${s.uid}`;
  redirect('/admin/cuenta?ok=1');
}

/* ============ Mesas ============ */
export async function crearMesa(formData) {
  await requireUser();
  const numero = txt(formData.get('numero'), 20);
  const capacidad = Math.max(1, int(formData.get('capacidad')) || 4);
  if (!numero) return;
  await sql`INSERT INTO mesas (numero, capacidad) VALUES (${numero}, ${capacidad})`;
  revalidatePath('/admin/mesas');
}

/* ============ Punto de venta ============ */
async function recalcular(tx, pedidoId) {
  await tx`
    UPDATE pedidos
    SET total = (SELECT COALESCE(SUM(subtotal), 0) FROM pedido_items WHERE pedido_id = ${pedidoId})
    WHERE id = ${pedidoId}`;
}

export async function agregarItem(formData) {
  const user = await requireUser();
  const mesaId = int(formData.get('mesaId'));
  const productoId = int(formData.get('productoId'));
  if (!mesaId || !productoId) return;

  await sql.begin(async (tx) => {
    const [prod] = await tx`SELECT id, precio FROM productos WHERE id = ${productoId} AND activo = true`;
    if (!prod) return;
    await tx`
      INSERT INTO pedidos (mesa_id, usuario_id, estado)
      VALUES (${mesaId}, ${user.uid}, 'abierto')
      ON CONFLICT (mesa_id) WHERE estado = 'abierto' DO NOTHING`;
    const [ped] = await tx`SELECT id FROM pedidos WHERE mesa_id = ${mesaId} AND estado = 'abierto'`;
    await tx`UPDATE mesas SET estado = 'ocupada' WHERE id = ${mesaId}`;
    await tx`
      INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
      VALUES (${ped.id}, ${prod.id}, 1, ${prod.precio}, ${prod.precio})
      ON CONFLICT (pedido_id, producto_id) DO UPDATE
        SET cantidad = pedido_items.cantidad + 1,
            subtotal = (pedido_items.cantidad + 1) * pedido_items.precio_unitario`;
    await recalcular(tx, ped.id);
  });
  revalidatePath('/admin/pos');
}

export async function cambiarCantidad(formData) {
  await requireUser();
  const itemId = int(formData.get('itemId'));
  const delta = int(formData.get('delta')) < 0 ? -1 : 1;
  if (!itemId) return;

  await sql.begin(async (tx) => {
    // Solo se pueden editar productos de cuentas abiertas
    const [it] = await tx`
      SELECT pi.id, pi.pedido_id, pi.cantidad, pi.precio_unitario
      FROM pedido_items pi JOIN pedidos p ON p.id = pi.pedido_id
      WHERE pi.id = ${itemId} AND p.estado = 'abierto'`;
    if (!it) return;
    const nueva = it.cantidad + delta;
    if (nueva <= 0) {
      await tx`DELETE FROM pedido_items WHERE id = ${itemId}`;
    } else {
      await tx`
        UPDATE pedido_items
        SET cantidad = ${nueva}, subtotal = ${nueva} * precio_unitario
        WHERE id = ${itemId}`;
    }
    await recalcular(tx, it.pedido_id);
  });
  revalidatePath('/admin/pos');
}

export async function cobrar(formData) {
  await requireUser();
  const mesaId = int(formData.get('mesaId'));
  const m = txt(formData.get('metodo'), 20);
  const metodo = ['efectivo', 'tarjeta', 'transferencia'].includes(m) ? m : 'efectivo';
  if (!mesaId) redirect('/admin/pos');

  let pedidoId = null;
  await sql.begin(async (tx) => {
    const [p] = await tx`
      UPDATE pedidos SET estado = 'pagado', metodo_pago = ${metodo}, cerrado_en = now()
      WHERE mesa_id = ${mesaId} AND estado = 'abierto'
        AND EXISTS (SELECT 1 FROM pedido_items WHERE pedido_id = pedidos.id)
      RETURNING id`;
    if (p) {
      pedidoId = p.id;
      await tx`UPDATE mesas SET estado = 'libre' WHERE id = ${mesaId}`;
    }
  });
  if (pedidoId) redirect(`/admin/ticket/${pedidoId}`);
  redirect(`/admin/pos?mesa=${mesaId}`);
}

export async function cancelarPedido(formData) {
  await requireUser();
  const mesaId = int(formData.get('mesaId'));
  if (!mesaId) redirect('/admin/mesas');
  await sql.begin(async (tx) => {
    await tx`
      UPDATE pedidos SET estado = 'cancelado', cerrado_en = now()
      WHERE mesa_id = ${mesaId} AND estado = 'abierto'`;
    await tx`UPDATE mesas SET estado = 'libre' WHERE id = ${mesaId}`;
  });
  redirect('/admin/mesas');
}

/* ============ Menú ============ */
function leerProducto(formData) {
  const precio = Number(String(formData.get('precio') ?? '').replace(',', '.'));
  return {
    categoriaId: int(formData.get('categoria_id')),
    nombre: txt(formData.get('nombre'), 150),
    descripcion: txt(formData.get('descripcion'), 255) || null,
    precio: Number.isFinite(precio) && precio >= 0 ? precio : null,
  };
}

export async function crearProducto(formData) {
  await requireUser();
  const p = leerProducto(formData);
  if (!p.categoriaId || !p.nombre || p.precio === null) redirect('/admin/menu?error=1');
  await sql`
    INSERT INTO productos (categoria_id, nombre, descripcion, precio)
    VALUES (${p.categoriaId}, ${p.nombre}, ${p.descripcion}, ${p.precio})`;
  revalidatePath('/');
  revalidatePath('/admin/menu');
  redirect('/admin/menu');
}

export async function editarProducto(formData) {
  await requireUser();
  const id = int(formData.get('id'));
  const p = leerProducto(formData);
  if (!id || !p.categoriaId || !p.nombre || p.precio === null) redirect('/admin/menu?error=1');
  await sql`
    UPDATE productos
    SET categoria_id = ${p.categoriaId}, nombre = ${p.nombre}, descripcion = ${p.descripcion}, precio = ${p.precio}
    WHERE id = ${id}`;
  revalidatePath('/');
  revalidatePath('/admin/menu');
  redirect('/admin/menu');
}

export async function toggleProducto(formData) {
  await requireUser();
  const id = int(formData.get('id'));
  if (!id) return;
  await sql`UPDATE productos SET activo = NOT activo WHERE id = ${id}`;
  revalidatePath('/');
  revalidatePath('/admin/menu');
}

/* ============ Datos del negocio ============ */
export async function guardarInfo(formData) {
  await requireUser();
  const nombre = txt(formData.get('nombre'), 150);
  if (!nombre) redirect('/admin/info');
  await sql`
    UPDATE info_restaurante SET
      nombre = ${nombre},
      telefono = ${txt(formData.get('telefono'), 30)},
      direccion = ${txt(formData.get('direccion'))},
      horario_semana = ${txt(formData.get('horario_semana'), 100)},
      horario_finde = ${txt(formData.get('horario_finde'), 100)},
      facebook = ${txt(formData.get('facebook'))},
      instagram = ${txt(formData.get('instagram'))},
      mensaje_bienvenida = ${txt(formData.get('mensaje_bienvenida'), 600)}
    WHERE id = 1`;
  revalidatePath('/');
  redirect('/admin/info?ok=1');
}

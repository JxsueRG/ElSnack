import { sql } from '@/lib/db';

export const INFO_DEFAULT = {
  nombre: 'El Snack de Doña Chuy',
  telefono: '452-480-44-69',
  direccion: 'Uruapan, Michoacán',
  horario_semana: 'Mar-Vier 9:00am - 8:00pm',
  horario_finde: 'Sáb y Dom - 9:00am - Indefinido',
  facebook: '',
  instagram: '',
  mensaje_bienvenida: 'Sabor casero, buen ambiente y los mejores desayunos y snacks de Uruapan.',
};

export async function getPublicData() {
  try {
    const [row] = await sql`
      SELECT nombre, telefono, direccion, horario_semana, horario_finde, facebook, instagram, mensaje_bienvenida
      FROM info_restaurante WHERE id = 1`;
    const info = { ...INFO_DEFAULT };
    for (const [k, v] of Object.entries(row || {})) if (v) info[k] = v;

    const cats = await sql`
      SELECT id, nombre, seccion FROM categorias
      ORDER BY CASE seccion WHEN 'Desayunos' THEN 1 WHEN 'Comidas' THEN 2 WHEN 'Bebidas' THEN 3 ELSE 4 END, orden`;
    const prods = await sql`
      SELECT categoria_id, nombre, descripcion, precio FROM productos WHERE activo = true ORDER BY id`;

    const porCat = {};
    for (const p of prods) {
      (porCat[p.categoria_id] ||= []).push({
        nombre: p.nombre,
        descripcion: p.descripcion,
        precio: Number(p.precio),
      });
    }
    const secciones = [];
    for (const c of cats) {
      if (!porCat[c.id]) continue;
      let sec = secciones.find((s) => s.seccion === c.seccion);
      if (!sec) secciones.push((sec = { seccion: c.seccion, categorias: [] }));
      sec.categorias.push({ nombre: c.nombre, productos: porCat[c.id] });
    }
    return { info, secciones, error: false };
  } catch (e) {
    console.error('getPublicData:', e.message);
    return { info: INFO_DEFAULT, secciones: [], error: true };
  }
}

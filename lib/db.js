import postgres from 'postgres';

// Conexión perezosa: no revienta el build si aún no hay DATABASE_URL.
function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Falta la variable de entorno DATABASE_URL');
  const local = /localhost|127\.0\.0\.1/.test(url);
  return postgres(url, {
    prepare: false,          // compatible con pgbouncer / pooler de Neon y Supabase
    max: 1,                  // serverless: una conexión por instancia
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: local ? false : 'require',
  });
}

function getSql() {
  if (!globalThis.__snackSql) globalThis.__snackSql = connect();
  return globalThis.__snackSql;
}

// `sql` se usa como plantilla etiquetada: sql`SELECT ...` y también sql.begin(...)
export const sql = new Proxy(function () {}, {
  apply: (_t, _this, args) => getSql()(...args),
  get: (_t, prop) => getSql()[prop],
});

'use client';

export default function AdminError({ error, reset }) {
  return (
    <div style={{ maxWidth: 520, margin: '80px auto', padding: 24, textAlign: 'center', fontFamily: 'Poppins, sans-serif' }}>
      <h2 style={{ color: '#3F6B4A' }}>Algo salió mal</h2>
      <p>No se pudo completar la operación. Revisa la conexión a la base de datos e inténtalo de nuevo.</p>
      <button onClick={() => reset()} className="btn">Reintentar</button>
      <p style={{ marginTop: 16 }}><a href="/admin/login">Volver al inicio de sesión</a></p>
    </div>
  );
}

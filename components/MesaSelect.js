'use client';
import { useRouter } from 'next/navigation';

export default function MesaSelect({ mesas, actual }) {
  const router = useRouter();
  return (
    <select
      value={actual || ''}
      onChange={(e) => router.push(e.target.value ? `/admin/pos?mesa=${e.target.value}` : '/admin/pos')}
      style={{ padding: 8, borderRadius: 8, border: '1px solid var(--sage-claro)' }}
    >
      <option value="">Selecciona una mesa...</option>
      {mesas.map((m) => (
        <option key={m.id} value={m.id}>
          Mesa {m.numero} {m.estado === 'ocupada' ? '(ocupada)' : ''}
        </option>
      ))}
    </select>
  );
}

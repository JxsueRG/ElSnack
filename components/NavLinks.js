'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  ['/admin/dashboard', '📊 Panel'],
  ['/admin/mesas', '🍽️ Mesas'],
  ['/admin/pos', '🧾 Punto de Venta'],
  ['/admin/pedidos', '📋 Pedidos'],
  ['/admin/menu', '🥪 Menú'],
  ['/admin/info', '⚙️ Datos del negocio'],
  ['/admin/cuenta', '🔑 Mi cuenta'],
];

export default function NavLinks() {
  const path = usePathname();
  return (
    <nav>
      {LINKS.map(([href, label]) => (
        <Link key={href} href={href} className={path.startsWith(href) ? 'active' : ''}>{label}</Link>
      ))}
    </nav>
  );
}

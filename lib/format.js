const TZ = 'America/Mexico_City';

export function money(n, decimals = 0) {
  return '$' + Number(n || 0).toLocaleString('es-MX', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function fechaHora(d) {
  if (!d) return '-';
  return new Date(d).toLocaleString('es-MX', {
    timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false,
  });
}

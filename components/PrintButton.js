'use client';

export default function PrintButton() {
  return <button onClick={() => window.print()} className="btn small" type="button">🖨️ Imprimir ticket</button>;
}

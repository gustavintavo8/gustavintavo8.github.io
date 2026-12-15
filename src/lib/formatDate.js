const formatter = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })

// "2026-10-12" -> "12 de octubre de 2026". Se construye con componentes locales
// para que la zona horaria no desplace el día.
export function formatDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!y || !m || !d) return String(iso)
  return formatter.format(new Date(y, m - 1, d))
}

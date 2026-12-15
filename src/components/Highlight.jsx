import { createElement } from 'react'

// Rotulador: marca texto en línea. El fondo ácido NO vive aquí: lo pinta About con barras planas
// (una por línea) que mide en JS, para que el recorrido siga el ajuste de línea. Sin JS el
// texto queda sin marcar pero legible; con movimiento reducido las barras salen ya pintadas.
export default function Highlight({ as = 'mark', children, className = '', ...rest }) {
  return createElement(as, { className: `hl ${className}`.trim(), 'data-hl': '', ...rest }, children)
}

import { Component } from 'react'

// Captura fallos al cargar el chunk de una ruta. Se reinicia cuando cambia resetKey (la ruta).
// La clave se guarda en el estado y se compara antes de renderizar: si la navegación nueva
// falla, su propia clave ya está guardada y el fallo se queda (no se reintenta en bucle).
export default class RouteErrorBoundary extends Component {
  state = { failed: false, key: this.props.resetKey }

  static getDerivedStateFromProps(props, state) {
    if (props.resetKey !== state.key) return { failed: false, key: props.resetKey }
    return null
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    console.error('No se ha podido cargar la ruta', error, info?.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="route-error">
        <div role="alert">
          <h1 className="route-error__title">No se ha podido cargar esta página.</h1>
        </div>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          Recargar
        </button>
      </main>
    )
  }
}

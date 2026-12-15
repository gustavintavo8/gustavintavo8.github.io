import { Component } from 'react'

// Captura fallos al cargar el chunk de una ruta. Se reinicia cuando cambia resetKey (la ruta).
export default class RouteErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(prev) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) {
      this.setState({ failed: false })
    }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="route-error" role="alert">
        <h1 className="route-error__title">No se ha podido cargar esta página.</h1>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          Recargar
        </button>
      </main>
    )
  }
}

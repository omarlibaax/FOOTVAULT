import { Component } from 'react'
import { Message } from './States.jsx'

/** Shows a way out instead of a blank page if part of the app fails. */
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <Message title="This page stopped working" text="Reload it to continue. Your cart and orders are safe.">
        <button className="btn-lime" onClick={() => window.location.reload()}>Reload page</button>
        <a className="btn-line" href={import.meta.env.BASE_URL}>Go to the homepage</a>
      </Message>
    )
  }
}

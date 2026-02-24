import { Component } from 'react'

export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('App error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F9FAFB]">
          <h1 className="text-xl font-bold text-[#111827] mb-2">Something went wrong</h1>
          <pre className="text-sm text-[#EF4444] bg-white p-4 rounded-lg border max-w-2xl overflow-auto mb-4">
            {this.state.error?.message || String(this.state.error)}
          </pre>
          <p className="text-sm text-[#6B7280] mb-4 text-center max-w-md">
            If you haven't set up Firebase yet, create <code className="bg-[#E5E7EB] px-1 rounded">.env.local</code> from{' '}
            <code className="bg-[#E5E7EB] px-1 rounded">.env.example</code> and add your Firebase config.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[#1A56DB] text-white rounded-lg hover:bg-[#1447B5]"
          >
            Reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

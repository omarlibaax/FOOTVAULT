import HelpLink from './HelpLink.jsx'

export function Loading({ label = 'Loading' }) {
  return (
    <div role="status" className="flex min-h-[40vh] items-center justify-center">
      <span className="h-7 w-7 animate-spin rounded-full border-2 border-line border-t-lime" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function Message({ title, text, children }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {text && <p className="mt-2 max-w-md text-mute">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}

export function LoadError({ error, retry }) {
  return (
    <Message title="This did not load" text={error.message}>
      {retry && <button className="btn-line" onClick={retry}>Try again</button>}
      <HelpLink error={error} />
    </Message>
  )
}

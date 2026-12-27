import { useTitle } from '../hooks/useTitle.js'

/** Narrow centred form page. */
export default function AuthCard({ title, text, children }) {
  useTitle(title)
  return (
    <div className="mx-auto w-full max-w-[460px] px-4 py-12 md:py-20">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {text && <p className="mb-8 mt-2 text-mute">{text}</p>}
      {children}
    </div>
  )
}

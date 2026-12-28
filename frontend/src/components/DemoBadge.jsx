/** Marks everything that is simulated, so it is never mistaken for a real payment. */
export default function DemoBadge() {
  return <span className="inline-block rounded-sm border border-warn px-1.5 py-0.5 align-middle text-[11px] font-bold leading-none tracking-wide text-warn">DEMO</span>
}

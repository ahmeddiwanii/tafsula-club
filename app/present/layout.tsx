/** Isolated presentation shell — navbar suppressed via full-bleed in root layout. */
export default function PresentLayout({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 z-[100] overflow-hidden bg-[#0c0a08]">{children}</div>
}

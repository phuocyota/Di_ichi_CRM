import { ArrowRight } from 'lucide-react'

function PanelHeader({ eyebrow, title, actionTab, actionLabel, onTabChange }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">{eyebrow}</p>
        <h2 className="mt-1 text-lg font-bold text-ink-900">{title}</h2>
      </div>
      {actionTab ? (
        <button
          type="button"
          onClick={() => onTabChange(actionTab)}
          className="inline-flex items-center gap-2 self-start rounded-md border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-100 hover:text-brand-700"
        >
          {actionLabel}
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}

export default PanelHeader

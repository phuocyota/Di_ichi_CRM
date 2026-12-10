import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/common/PageHeader.jsx'
import { guideSections } from '../../datas/guide.js'

export default function GuidePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Hướng dẫn sử dụng"
        description="Tra cứu các thao tác thường dùng trong Cổng quản trị Di-Ichi."
      />
      <div className="grid gap-6 xl:grid-cols-[16rem_minmax(0,1fr)] xl:items-start">
        <nav
          aria-labelledby="guide-contents"
          className="ui-card xl:sticky xl:top-24 xl:max-h-[calc(100dvh-7.5rem)] xl:overflow-y-auto"
        >
          <h2 id="guide-contents" className="ui-section-title">Mục lục</h2>
          <ul className="mt-3 grid gap-1 sm:grid-cols-2 xl:grid-cols-1">
            {guideSections.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-slate-50 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-4">
          {guideSections.map(({ id, title, path, description, steps }) => (
            <section key={id} aria-labelledby={id} className="ui-card space-y-3">
              <h2 id={id} tabIndex={-1} className="ui-section-title scroll-mt-24">{title}</h2>
              <p className="text-sm leading-6 text-ink-700">{description}</p>
              {steps && (
                <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-ink-700">
                  {steps.map((step) => <li key={step}>{step}</li>)}
                </ol>
              )}
              {path && (
                <Link to={path} className="ui-button mt-1">
                  Mở {title}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

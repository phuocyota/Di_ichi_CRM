import { Outlet } from 'react-router-dom'
import BrandLogo from '../components/common/BrandLogo.jsx'

function AuthLayout() {
  return (
    <main className="min-h-screen bg-muted">
      <div className="mx-auto grid min-h-screen w-full max-w-6xl grid-cols-1 lg:grid-cols-[1fr_440px]">
        <section className="hidden flex-col justify-center px-10 py-12 lg:flex">
          <div className="max-w-xl">
            <div className="mb-4">
              <BrandLogo />
              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
                Cổng quản trị trung tâm Anh ngữ
              </p>
            </div>
            <div>
              <h1 className="text-balance text-[40px] font-bold leading-tight tracking-tight text-ink-900">
                Quản lý tuyển sinh, lớp học, tài chính và dịch vụ học viên trên hệ thống.
              </h1>
              <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
                Theo dõi vận hành Di-Ichi rõ ràng, nhanh chóng và nhất quán trên mọi thiết bị.
              </p>
            </div>
          </div>
          <p className="mt-8 text-xs text-ink-500">
            Không gian quản trị v1.0
          </p>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10">
          <Outlet />
        </section>
      </div>
    </main>
  )
}

export default AuthLayout

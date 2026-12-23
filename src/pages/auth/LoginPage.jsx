import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import BrandLogo from '../../components/common/BrandLogo.jsx'
import { signIn } from '../../services/authService.js'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (values) => {
    try {
      await signIn(values)
      toast.success('Đăng nhập thành công')
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-enterprise sm:p-8">
      <div className="mb-8">
        <BrandLogo compact />
        <h1 className="mt-5 text-3xl font-bold text-ink-900">Đăng nhập</h1>
        <p className="mt-2 text-sm text-slate-600">Truy cập không gian quản trị Di-Ichi.</p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <label className="block">
          <span className="text-sm font-semibold text-slate-800">Email</span>
          <span className="mt-2 flex h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 transition focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-600/45">
            <Mail size={18} className="text-slate-500" aria-hidden="true" />
            <input
              className="w-full font-medium text-slate-900 outline-none"
              type="email"
              autoComplete="email"
              {...register('email', { required: 'Vui lòng nhập email' })}
            />
          </span>
          {errors.email ? <span className="mt-1 block text-sm text-red-600">{errors.email.message}</span> : null}
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-800">Mật khẩu</span>
          <span className="mt-2 flex h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 transition focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-600/45">
            <LockKeyhole size={18} className="text-slate-500" aria-hidden="true" />
            <input
              className="w-full font-medium text-slate-900 outline-none"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              {...register('password', { required: 'Vui lòng nhập mật khẩu' })}
            />
            <button
              type="button"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-slate-500 transition hover:bg-brand-50 hover:text-brand-700"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          </span>
          {errors.password ? (
            <span className="mt-1 block text-sm text-red-600">{errors.password.message}</span>
          ) : null}
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-xl bg-brand-500 text-sm font-semibold text-ink-900 transition hover:bg-brand-600 disabled:cursor-wait disabled:opacity-70"
        >
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  )
}

export default LoginPage

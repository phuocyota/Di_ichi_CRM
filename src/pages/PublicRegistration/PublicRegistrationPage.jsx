import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  ArrowDown, Atom, Bot, CircleCheck, Globe, HeartHandshake, Languages, Monitor, Send,
} from 'lucide-react'
import dayjs from 'dayjs'
import BrandLogo from '../../components/common/BrandLogo.jsx'
import background from '../../assets/images/backgroud_login.png'
import {
  getRegistrationBranches, normalizePhone, submitRegistration,
} from '../../services/publicRegistrationApi.js'

const programs = [
  { name: 'Kỹ năng sống', levels: 'TH - THCS', icon: HeartHandshake, color: 'bg-rose-50 text-rose-600' },
  { name: 'STEM', levels: 'TH - THCS', icon: Atom, color: 'bg-blue-50 text-blue-700' },
  { name: 'Công dân số', icon: Globe, color: 'bg-teal-50 text-teal-700' },
  { name: 'AI', levels: 'TH - THCS', icon: Bot, color: 'bg-violet-50 text-violet-700' },
  { name: 'Tiếng Anh', levels: 'TH - THCS', icon: Languages, color: 'bg-orange-50 text-orange-700' },
  { name: 'Tin học ICDL', icon: Monitor, color: 'bg-sky-50 text-sky-700' },
]
const grades = [...Array.from({ length: 9 }, (_, index) => `Lớp ${index + 1}`), 'Khác']
const button = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 font-bold text-white shadow-md shadow-blue-100 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60'
const control = 'mt-1.5 block min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 aria-invalid:border-red-500'
const maxLength = (value) => ({ value, message: `Vui lòng nhập tối đa ${value} ký tự.` })
const trim = (value) => value.trim()

function Field({ label, error, required, children, wide }) {
  return (
    <label className={`block min-w-0 text-sm font-semibold text-slate-800 ${wide ? 'sm:col-span-2' : ''}`}>
      {label}{required && <span className="text-red-600"> *</span>}
      {children}
      {error && <span role="alert" className="mt-1 block font-medium text-red-700">{error}</span>}
    </label>
  )
}

function RegistrationForm() {
  const [branches, setBranches] = useState([])
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [received, setReceived] = useState(false)
  const website = useRef(null)
  const submitting = useRef(false)
  const section = useRef(null)
  const { register, handleSubmit, reset, setValue, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { programs: [], branchId: '' },
  })

  useEffect(() => {
    const controller = new AbortController()
    getRegistrationBranches(controller.signal).then((items) => {
      if (controller.signal.aborted) return
      if (!items.length) {
        setLoadError('Hiện chưa có cơ sở nhận đăng ký.')
        return
      }
      setBranches(items)
    }).catch((error) => {
      if (!controller.signal.aborted) setLoadError(error.message)
    })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    if (branches.length === 1) setValue('branchId', branches[0].id)
  }, [branches, setValue])

  async function submit(values) {
    if (submitting.current || !branches.length) return
    submitting.current = true
    try {
      await submitRegistration({ ...values, website: website.current.value })
      setReceived(true)
      section.current?.scrollIntoView?.({ block: 'start' })
    } catch (error) {
      setError('root.server', { message: error.message })
    } finally {
      submitting.current = false
    }
  }

  function field(name, label, rules = {}, props = {}, wide = false) {
    const { children, as: Tag = 'input', ...attributes } = props
    return (
      <Field label={label} required={rules.required} error={errors[name]?.message} wide={wide}>
        <Tag
          className={Tag === 'select' ? `${control} !flex items-center` : control}
          aria-invalid={!!errors[name]}
          required={!!rules.required}
          {...attributes}
          {...register(name, rules)}
        >{children}</Tag>
      </Field>
    )
  }

  const today = dayjs().format('YYYY-MM-DD')
  return (
    <section id="phieu-dang-ky" ref={section} className="mx-auto max-w-3xl scroll-mt-5 rounded-3xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-950/5 sm:p-10">
      {received ? (
        <div role="status" className="space-y-5 py-8 text-center">
          <CircleCheck className="mx-auto text-emerald-600" size={52} />
          <p className="text-lg"><strong className="block text-2xl">Đăng ký thành công!</strong> DI-ICHI sẽ liên hệ phụ huynh sớm nhất.</p>
          <button className={button} onClick={() => {
            reset({ branchId: branches.length === 1 ? branches[0].id : '', programs: [] })
            setReceived(false)
          }}>Đăng ký thêm học viên</button>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit(submit)}>
          <h2 className="text-2xl font-extrabold sm:text-3xl">Phiếu đăng ký học</h2>
          <p className="mt-2 text-sm text-slate-600">Các mục có dấu <span className="text-red-600">*</span> là bắt buộc.</p>
          <input type="text" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" ref={website} />
          <fieldset disabled={isSubmitting} className="mt-6 grid min-w-0 gap-5 sm:grid-cols-2">
            {field('branchId', 'Cơ sở', {
              required: 'Vui lòng chọn cơ sở.',
              validate: (id) => branches.some((item) => item.id === id) &&
                /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id) || 'Cơ sở không hợp lệ.',
            }, {
              as: 'select', disabled: !branches.length,
              children: <>
                <option value="">{branches.length || loadError ? 'Chọn cơ sở' : 'Đang tải cơ sở...'}</option>
                {branches.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </>,
            }, true)}
            {loadError && (
              <div role="alert" className="text-sm text-red-700 sm:col-span-2">
                {loadError} <button type="button" className="font-bold underline" onClick={() => {
                  setLoadError('')
                  setAttempt(attempt + 1)
                }}>Thử lại</button>
              </div>
            )}
            {field('studentName', 'Họ tên học viên', {
              required: 'Vui lòng nhập họ tên học viên.', maxLength: maxLength(150), setValueAs: trim,
            }, { autoComplete: 'section-student name' }, true)}
            {field('birthDate', 'Ngày sinh', {
              validate: (value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && value <= today) || 'Ngày sinh không hợp lệ hoặc ở tương lai.',
            }, { type: 'date', max: today })}
            {field('grade', 'Lớp hiện tại', { maxLength: maxLength(50) }, {
              as: 'select',
              children: <>
                <option value="">Chọn lớp</option>
                {grades.map((grade) => <option key={grade}>{grade}</option>)}
              </>,
            })}
            {field('school', 'Trường đang học', { maxLength: maxLength(255), setValueAs: trim }, {}, true)}
            {field('parentName', 'Họ tên phụ huynh', {
              required: 'Vui lòng nhập họ tên phụ huynh.', maxLength: maxLength(150), setValueAs: trim,
            }, { autoComplete: 'section-parent name' }, true)}
            {field('phone', 'Số điện thoại', {
              required: 'Vui lòng nhập số điện thoại.', setValueAs: normalizePhone,
              pattern: { value: /^(\+84|0)[0-9]{9,10}$/, message: 'Nhập 0 hoặc +84, theo sau là 9 hoặc 10 chữ số.' },
            }, { type: 'tel', autoComplete: 'tel' })}
            {field('email', 'Email', {
              setValueAs: trim,
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Vui lòng nhập email hợp lệ.' },
            }, { type: 'email', autoComplete: 'email' })}
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-semibold">Chương trình quan tâm</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {programs.map(({ name }) => (
                  <label key={name} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm has-checked:border-blue-500 has-checked:bg-blue-50">
                    <input type="checkbox" value={name} className="size-4 accent-blue-700" {...register('programs')} />
                    {name}
                  </label>
                ))}
              </div>
            </fieldset>
            {field('message', 'Lời nhắn', { maxLength: maxLength(1000), setValueAs: trim }, { as: 'textarea', rows: 4 }, true)}
            {errors.root?.server && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{errors.root.server.message}</p>}
            <button type="submit" disabled={!branches.length || isSubmitting} className={`${button} sm:col-span-2`}>
              <Send size={18} /> {isSubmitting ? 'Đang gửi...' : 'Gửi phiếu đăng ký'}
            </button>
          </fieldset>
        </form>
      )}
    </section>
  )
}

export default function PublicRegistrationPage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Đăng ký học | DI-ICHI'
    return () => { document.title = previous }
  }, [])

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-sky-100 via-white to-blue-50">
        <img src={background} alt="" className="absolute inset-y-0 left-0 -z-10 hidden h-full w-1/2 object-cover object-left [mask-image:linear-gradient(to_right,black_70%,transparent)] lg:block" />
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-10 lg:py-16">
          <div className="mx-auto max-w-xl lg:mr-0 lg:w-1/2">
            <BrandLogo compact />
            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
              Đăng ký học cùng <span className="whitespace-nowrap text-blue-700">DI-ICHI</span>
            </h1>
            <p className="my-5 max-w-md leading-7 text-slate-600">
              Phụ huynh chọn cơ sở và chương trình quan tâm để DI-ICHI tư vấn lớp học phù hợp với con.
            </p>
            <a href="#phieu-dang-ky" className={button}>Đăng ký ngay <ArrowDown size={18} /></a>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <section className="py-9 sm:py-12">
          <h2 className="mb-5 text-center text-2xl font-extrabold">Chương trình đào tạo</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {programs.map(({ name, levels, icon: Icon, color }) => (
              <li key={name} className="rounded-2xl border border-slate-200 bg-white px-2 py-5 text-center shadow-sm">
                <Icon className={`mx-auto mb-3 rounded-xl p-2.5 ${color}`} size={48} />
                <h3 className="font-bold">{name}</h3>
                {levels && <p className="mt-1 text-xs font-medium text-slate-600">{levels}</p>}
              </li>
            ))}
          </ul>
        </section>
        <RegistrationForm />
      </div>
      <footer className="py-8 text-center text-sm font-semibold text-blue-700">
        <a className="hover:underline" href="https://di-ichi.edu.vn">di-ichi.edu.vn</a>
      </footer>
    </main>
  )
}

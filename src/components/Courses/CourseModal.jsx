import React, { useEffect, useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import dayjs from 'dayjs'
import {parseSchedulePattern,generatePatternUntil} from '../../services/schedulePattern.js'

const inputClass = 'mt-2 h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-sm font-bold text-slate-700 outline-none focus:border-brand-600'

function formatCurrencyInput(value) {
  return String(value || '').replace(/[^\d]/g, '')
}

function buildCourseInitial(item) {
  return {
    code: item?.code || '',
    name: item?.name || '',
    level: item?.level || '',
    tuition: item?.tuition ?? '',
    status: item?.status || 'recruiting',
  }
}

function buildClassInitial(item, courseId, isCreate = false) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date())
  const datePart = (type) => parts.find((part) => part.type === type).value
  const today = `${datePart('year')}-${datePart('month')}-${datePart('day')}`
  return {
    code: item?.code || '',
    name: item?.name || '',
    courseId: item?.courseId || courseId || '',
    teacherId: item?.teacherId || item?.teacherIds?.[0] || '',
    startDate: item?.startDate || (isCreate ? today : ''),
    endDate: item?.endDate || (isCreate ? dayjs(today).add(4, 'month').format('YYYY-MM-DD') : ''),
    schedule: item?.schedule || '',
    ...(isCreate ? {schedulePattern: '', repeatUntilEnd: false} : {}),
    currentStudents: item?.currentStudents || 0,
    maxStudents: item?.maxStudents || 20,
    status: item?.status || 'upcoming',
  }
}

function CourseModal({
  modal,
  saving = false,
  errorMessage = '',
  courseStatuses,
  classStatuses,
  courses,
  teachers,
  courseMap,
  teacherMap,
  onClose,
  onSubmit,
  onConvert,
  onAddStudents,
  onCreateTeacher,
  onAssignTeacher,
  inactive=false,
}) {
  const [values, setValues] = useState({})
  const [validationError,setValidationError]=useState('')
  const formRef = useRef(null)

  useEffect(() => {
    if (!modal) return
    setValidationError('')
    setValues(modal.entity === 'course' ? buildCourseInitial(modal.item) : buildClassInitial(modal.item, modal.courseId, modal.mode === 'create'))
    formRef.current?.querySelector('input:not(:disabled), select:not(:disabled)')?.focus()
  }, [modal])

  if (!modal) return null

  const isCourse = modal.entity === 'course'
  const isClass = modal.entity === 'class'
  const isReadonly = modal.mode === 'view'
  const isDelete = modal.mode === 'delete'

  const titleMap = {
    create: isCourse ? 'Thêm khóa học' : 'Thêm lớp học',
    view: isCourse ? 'Chi tiết khóa học' : 'Chi tiết lớp học',
    edit: isCourse ? 'Sửa khóa học' : 'Sửa lớp học',
    delete: isCourse ? 'Xóa khóa học' : 'Xóa lớp học',
  }

  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (saving) return
    setValidationError('')
    if (isReadonly) {
      onClose()
      return
    }
    if (isClass && modal.mode === 'create') {
      // "Tạo lịch thực tế" tạo ngay các buổi dạy; "Tạo lịch dự kiến" chỉ lưu kế hoạch.
      const scheduleMode=event.nativeEvent?.submitter?.value==='actual'?'actual':'planned'
      try {
        if(scheduleMode==='actual'&&!values.teacherId){
          setValidationError('Chọn giáo viên để tạo lịch học thực tế.')
          event.currentTarget.querySelector('#class-teacher')?.focus()
          return
        }
        if(scheduleMode==='actual'&&!values.schedulePattern?.trim())throw new Error('Nhập lịch học hằng tuần để tạo lịch học thực tế.')
        const weeklySchedule=values.schedulePattern?.trim()?parseSchedulePattern(values.schedulePattern):[]
        if(weeklySchedule.length>21)throw new Error('Mỗi lớp hỗ trợ tối đa 21 khung giờ học mỗi tuần.')
        if(values.repeatUntilEnd||scheduleMode==='actual')generatePatternUntil(values.schedulePattern,values.startDate,values.endDate)
        onSubmit(modal,{...values,weeklySchedule,scheduleMode})
      } catch(error) {
        setValidationError(error.message)
        event.currentTarget.querySelector('[name="schedulePattern"]')?.focus()
        return
      }
      return
    }
    onSubmit(modal, values)
  }

  const courseName = courseMap[values.courseId || modal.courseId]?.name
  let weeklyPreview=[],coursePreview=[],patternError=''
  if(isClass && modal.mode==='create' && values.schedulePattern?.trim()) {
    try{
      weeklyPreview=parseSchedulePattern(values.schedulePattern)
      if(values.repeatUntilEnd)coursePreview=generatePatternUntil(values.schedulePattern,values.startDate,values.endDate)
    }catch(error){patternError=error.message}
  }

  return (
    <div inert={inactive} aria-hidden={inactive?true:undefined} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <form ref={formRef} role="dialog" aria-modal="true" aria-label={titleMap[modal.mode]} className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl" onSubmit={handleSubmit}>
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-brand-700">Quản lý khóa học</p>
            <h3 className="mt-2 text-xl font-black text-ink-900">{titleMap[modal.mode]}</h3>
          </div>
          <button type="button" className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          {validationError || errorMessage ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{validationError || errorMessage}</p> : null}
          {isDelete ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-bold text-red-700">
                Bạn có chắc muốn xóa {isCourse ? 'khóa học' : 'lớp học'} <span className="font-black">{modal.item?.name}</span>?
              </p>
              {isCourse ? (
                <p className="mt-2 text-sm font-semibold text-red-600">Xóa khóa học sẽ xóa các lớp và dữ liệu liên quan thuộc khóa học này.</p>
              ) : null}
            </div>
          ) : null}

          {isCourse && !isDelete ? (
            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Mã khóa học</span>
                <input className={inputClass} value={values.code || ''} disabled={isReadonly} onChange={(event) => updateValue('code', event.target.value)} required />
              </label>
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Tên khóa học</span>
                <input className={inputClass} value={values.name || ''} disabled={isReadonly} onChange={(event) => updateValue('name', event.target.value)} required />
              </label>
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Cấp độ</span>
                <input className={inputClass} value={values.level || ''} disabled={isReadonly} onChange={(event) => updateValue('level', event.target.value)} />
              </label>

              <label>
                <span className="text-xs font-black uppercase text-slate-500">Học phí</span>
                <input className={inputClass} value={values.tuition ?? ''} disabled={isReadonly} onChange={(event) => updateValue('tuition', formatCurrencyInput(event.target.value))} required />
              </label>
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Trạng thái</span>
                <select className={inputClass} value={values.status || ''} disabled={isReadonly} onChange={(event) => updateValue('status', event.target.value)}>
                  {courseStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>

            </div>
          ) : null}

          {isClass && !isDelete ? (
            <div className="grid gap-4 md:grid-cols-2">
              <p className="md:col-span-2 text-sm text-slate-500">{modal.mode === 'create' ? 'Có thể chọn giáo viên chính và lịch học hằng tuần ngay khi tạo lớp. Sĩ số được tính từ ghi danh.' : 'Giáo viên được cập nhật từ phân công lớp; sĩ số được tính từ ghi danh.'}</p>
              {courseName ? (
                <div className="md:col-span-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700">
                  Lớp này thuộc khóa học: {courseName}
                </div>
              ) : null}
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Mã lớp</span>
                <input className={inputClass} value={values.code || ''} disabled={isReadonly} onChange={(event) => updateValue('code', event.target.value)} required />
              </label>
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Tên lớp</span>
                <input className={inputClass} value={values.name || ''} disabled={isReadonly} onChange={(event) => updateValue('name', event.target.value)} required />
              </label>
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Khóa học</span>
                <select className={inputClass} required value={values.courseId || ''} disabled={isReadonly || Boolean(modal.courseId)} onChange={(event) => updateValue('courseId', event.target.value)}>
                  <option value="">Chọn khóa học</option>
                  {courses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
              <div>
                <label htmlFor="class-teacher" className="text-xs font-black uppercase text-slate-500">Giáo viên</label>
                <div className="flex items-center gap-2"><select id="class-teacher" className={inputClass} value={values.teacherId || ''} disabled={saving || (modal.mode !== 'create' && (!isReadonly || !onAssignTeacher))} onChange={(event) => { updateValue('teacherId', event.target.value); setValidationError('') }}>
                  <option value="">Chưa phân công</option>
                  {teachers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>{isReadonly&&modal.item?.id&&onCreateTeacher?<button type="button" disabled={saving} aria-label="Tạo giáo viên cho lớp" title="Tạo giáo viên mới" className="ui-button ui-icon-button mt-2 h-11 w-11 shrink-0" onClick={()=>onCreateTeacher(modal.item)}><Plus size={19}/></button>:null}</div>
                {isReadonly && onAssignTeacher ? <button type="button" className="ui-button ui-button-primary mt-2" disabled={saving || !values.teacherId || values.teacherId === (modal.item.teacherId || modal.item.teacherIds?.[0]) || modal.item.teacherIds?.includes(values.teacherId)} onClick={() => onAssignTeacher(modal.item, values.teacherId)}>{saving ? 'Đang lưu...' : modal.item.teacherIds?.length ? 'Cập nhật giáo viên' : 'Phân công giáo viên'}</button> : null}
              </div>
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Ngày khai giảng</span>
                <input className={inputClass} type="date" value={values.startDate || ''} disabled={isReadonly} onChange={(event) => updateValue('startDate', event.target.value)} required />
              </label>
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Ngày kết thúc</span>
                <input className={inputClass} type="date" value={values.endDate || ''} disabled={isReadonly} onChange={(event) => updateValue('endDate', event.target.value)} required />
              </label>
              {modal.mode === 'create' ? <section className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <label className="block"><span className="text-xs font-black uppercase text-slate-500">Lịch học hằng tuần</span><input name="schedulePattern" className={inputClass} placeholder="T2-T4 14:00-16:00" value={values.schedulePattern || ''} disabled={saving} aria-invalid={Boolean(patternError)} onChange={event=>{updateValue('schedulePattern',event.target.value);setValidationError('')}}/></label>
                <p className="mt-2 text-xs text-slate-500">T2-T4 là thứ Hai và thứ Tư. Thêm khung giờ bằng dấu chấm phẩy, ví dụ: T6 09:00-11:00. Có thể để trống và bổ sung sau.</p>
                <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3"><input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-brand-500" checked={Boolean(values.repeatUntilEnd)} disabled={saving} onChange={event=>{updateValue('repeatUntilEnd',event.target.checked);setValidationError('')}}/><span><span className="block text-sm font-semibold text-slate-700">Lặp lại toàn khóa</span><span className="mt-1 block text-xs text-slate-500">Lặp đúng thứ và giờ đã nhập từ ngày khai giảng đến hết ngày kết thúc. Số buổi được tính tự động.</span></span></label>
                {patternError ? <p className="mt-2 text-xs text-red-600" role="status">{patternError}</p> : weeklyPreview.length>0 ? <div className="mt-3 flex flex-wrap gap-2" aria-label="Xem trước lịch tuần">{weeklyPreview.map(slot=><span key={`${slot.weekday}-${slot.startTime}`} className="rounded-lg border border-brand-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">{slot.weekday===0?'Chủ nhật':`Thứ ${slot.weekday+1}`} · {slot.startTime}–{slot.endTime}</span>)}</div> : null}
                {values.repeatUntilEnd && coursePreview.length>0 ? <section className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3" aria-label="Lịch toàn khóa"><h4 className="text-sm font-semibold text-emerald-900">Dự kiến {coursePreview.length} buổi học</h4><p className="mt-1 text-xs text-emerald-800">Buổi đầu {dayjs(coursePreview[0].date).format('DD/MM/YYYY')} · Buổi cuối {dayjs(coursePreview.at(-1).date).format('DD/MM/YYYY')}</p><ol className="mt-2 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">{coursePreview.slice(0,6).map((session,index)=><li key={session.startAt}>{index+1}. {session.weekday===0?'CN':`T${session.weekday+1}`} · {dayjs(session.date).format('DD/MM/YYYY')} · {session.startTime}–{session.endTime}</li>)}</ol>{coursePreview.length>6?<p className="mt-2 text-xs text-emerald-800">Và {coursePreview.length-6} buổi tiếp theo, không vượt ngày kết thúc.</p>:null}<p className="mt-2 text-xs text-slate-500">“Tạo lịch dự kiến” chỉ lưu kế hoạch cùng lớp, có thể chuyển sang lịch thực tế sau. “Tạo lịch thực tế” tạo ngay các buổi dạy chính thức với giáo viên đã chọn.</p></section> : null}
              </section> : <label>
                <span className="text-xs font-black uppercase text-slate-500">Lịch học</span>
                <input
                  className={inputClass}
                  value={values.schedule || ''}
                  disabled
                  placeholder="VD: T2-T4 18:00 - 20:00"
                  onChange={(event) => updateValue('schedule', event.target.value)}
                  required
                />
              </label>}
              {modal.mode !== 'create' ? <label>
                <span className="text-xs font-black uppercase text-slate-500">Sĩ số hiện tại</span>
                <input className={inputClass} type="number" min="0" value={values.currentStudents || 0} disabled />
              </label> : null}
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Sĩ số tối đa</span>
                <input className={inputClass} type="number" min="1" value={values.maxStudents || ''} disabled={isReadonly} onChange={(event) => updateValue('maxStudents', event.target.value)} required />
              </label>
              <label>
                <span className="text-xs font-black uppercase text-slate-500">Trạng thái</span>
                <select className={inputClass} value={values.status || ''} disabled={isReadonly} onChange={(event) => updateValue('status', event.target.value)}>
                  {classStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
            </div>
          ) : null}

          {isReadonly && isCourse ? (
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-700 md:grid-cols-2">
              <p>Học phí: {new Intl.NumberFormat('vi-VN').format(modal.item.tuition)}</p>

            </div>
          ) : null}

          {isReadonly && isClass ? (
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-700 md:grid-cols-2">
              <p>Giáo viên: {modal.item.teacherIds?.map((id) => teacherMap[id]?.name || id).join(', ') || '—'}</p>
            </div>
          ) : null}
          {isReadonly && isClass && modal.item?.plannedSchedule?.sessions?.length>0 ? <section className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4" aria-label="Lịch dự kiến đã lưu"><h4 className="text-sm font-semibold text-emerald-900">Lịch dự kiến đã lưu · {modal.item.plannedSchedule.sessions.length} buổi</h4><p className="mt-1 text-xs text-slate-500">Chưa phải lịch dạy chính thức. Có thể phân công giáo viên sau.</p><ol className="mt-3 max-h-64 space-y-2 overflow-auto">{modal.item.plannedSchedule.sessions.map((session,index)=><li key={session.startAt} className="rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm text-slate-700">{index+1}. {new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Bangkok',weekday:'short',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(session.startAt))}–{new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit'}).format(new Date(session.endAt))}</li>)}</ol></section>:null}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          {isReadonly && isClass ? <div className="mr-auto flex flex-wrap gap-2">
            {onAddStudents ? <button type="button" className="ui-button ui-button-primary" disabled={saving} onClick={() => onAddStudents(modal.item)}><Plus size={16} /> Thêm học viên</button> : null}
            {modal.item?.plannedSchedule?.sessions?.length>0&&onConvert?<button type="button" className="ui-button" onClick={()=>onConvert(modal.item)}>Chuyển sang lịch học thực tế</button>:null}
          </div> : null}
          <button type="button" className="h-10 rounded-xl border border-brand-200 bg-brand-50 px-4 text-sm font-black text-brand-700 enabled:hover:bg-brand-100" onClick={onClose}>
            {isReadonly ? 'Đóng' : 'Hủy'}
          </button>
          {isClass && modal.mode === 'create' ? <>
            <button disabled={saving} type="submit" name="scheduleMode" value="planned" className="h-10 rounded-xl border border-brand-200 bg-brand-50 px-4 text-sm font-black text-brand-700 hover:bg-brand-100">
              {saving ? 'Đang lưu...' : 'Tạo lịch dự kiến'}
            </button>
            <button disabled={saving} type="submit" name="scheduleMode" value="actual" className="h-10 rounded-xl bg-brand-500 px-4 text-sm font-black text-ink-900 hover:bg-brand-600">
              {saving ? 'Đang lưu...' : 'Tạo lịch thực tế'}
            </button>
          </> : !isReadonly ? (
            <button disabled={saving} type="submit" className={`h-10 rounded-xl px-4 text-sm font-black ${isDelete ? 'text-white bg-red-600 hover:bg-red-700' : 'text-ink-900 bg-brand-500 hover:bg-brand-600'}`}>
              {saving ? 'Đang lưu...' : isDelete ? 'Xóa' : 'Lưu'}
            </button>
          ) : null}
        </div>
      </form>
    </div>
  )
}

export default CourseModal

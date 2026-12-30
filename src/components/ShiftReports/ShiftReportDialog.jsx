import { useEffect, useRef } from 'react'
import dayjs from 'dayjs'
import { LoadingSkeleton } from '../common/ui.jsx'
import { handoverLabels, kpiLabels, reviewLabels, taskLabels } from '../../services/shiftReportContract.js'

function Fields({ values }) {
  const entries = Object.entries(values).filter(([, value]) => value?.trim())
  if (!entries.length) return <p className="ui-caption">Không có</p>
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {entries.map(([label, value]) => (
        <div key={label}>
          <dt className="ui-caption">{label}</dt>
          <dd className="whitespace-pre-wrap">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Section({ title, children }) {
  return (
    <section className="space-y-3 border-t border-slate-200 pt-4">
      <h3 className="ui-section-title">{title}</h3>
      {children || <p className="ui-caption">Không có</p>}
    </section>
  )
}

function ReportContent({ report }) {
  const { staff, branch, department, content, kpiGroup } = report
  const { tasks, kpis, followUps, handover, selfReview } = content
  return (
    <div className="space-y-5 p-5 text-sm text-ink-800 [overflow-wrap:anywhere]">
      <div>
        <h3 className="ui-section-title">{staff.name} · {dayjs(report.workDate).format('DD/MM/YYYY')}</h3>
        <p className="my-2">{branch.name} · {department.name} · {report.shiftName} ({report.start} – {report.end})</p>
        <Fields values={{
          'Mã nhân viên': staff.code, 'Điện thoại': staff.phone, 'Chức vụ': staff.position,
          'Gửi lúc': dayjs(report.submittedAt).format('HH:mm DD/MM/YYYY'),
        }} />
      </div>
      <Section title={`Công việc · Hoàn thành ${report.doneCount}/${report.taskCount}`}>
        {tasks.map((task, index) => (
          <article className="space-y-2 rounded-lg bg-slate-50 p-3" key={index}>
            <h4 className="font-semibold whitespace-pre-wrap">{index + 1}. {task.content}</h4>
            <Fields values={{
              'Trạng thái': taskLabels[task.status], 'Kết quả': task.result, 'Địa điểm': task.place,
              'Thời gian': task.time, 'Người phối hợp': task.collaborator, 'Ghi chú': task.note,
            }} />
          </article>
        ))}
      </Section>
      <Section title={`KPI ${kpiGroup === 'sale' ? 'Sale' : 'CSKH'}`}>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {Object.entries(kpiLabels[kpiGroup]).map(([key, label]) => (
            <div className="flex justify-between gap-3" key={key}>
              <dt>{label}</dt>
              <dd className="font-semibold tabular-nums">{kpis[key]?.toLocaleString('vi-VN') ?? '—'}</dd>
            </div>
          ))}
        </dl>
        {kpiGroup === 'cskh' && content.highlightFeedback && <Fields values={{ 'Phản hồi nổi bật': content.highlightFeedback }} />}
      </Section>
      <Section title="Theo dõi tiếp">
        {followUps.length > 0 && followUps.map((item, index) => (
          <article className="space-y-2 rounded-lg bg-slate-50 p-3" key={index}>
            <h4 className="font-semibold">{index + 1}. {item.name}</h4>
            <Fields values={{
              'Nội dung': item.content, 'Trạng thái': item.status, 'Bước tiếp theo': item.nextAction,
              'Hạn xử lý': item.deadline && dayjs(item.deadline).format('DD/MM/YYYY'), 'Người phụ trách': item.assignee,
            }} />
          </article>
        ))}
      </Section>
      <Section title="Bàn giao">
        <Fields values={Object.fromEntries(Object.entries(handoverLabels).map(([key, label]) => [label, handover[key]]))} />
      </Section>
      <Section title="Kế hoạch ca tiếp theo"><p className="whitespace-pre-wrap">{content.nextPlan || 'Không có'}</p></Section>
      <Section title="Đề xuất"><p className="whitespace-pre-wrap">{content.suggestions || 'Không có'}</p></Section>
      <Section title="Tự đánh giá">
        <Fields values={{
          'Mức độ hoàn thành': reviewLabels[selfReview.level],
          'Khó khăn': selfReview.difficulties, 'Hỗ trợ cần thiết': selfReview.supportNeeded,
        }} />
      </Section>
    </div>
  )
}

export default function ShiftReportDialog({ report, error, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} onCancel={onClose} aria-labelledby="report-title"
      className="m-auto max-h-[90dvh] w-[min(48rem,94vw)] overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-xl backdrop:bg-slate-900/40">
      <header className="sticky top-0 flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-5 py-3">
        <h2 id="report-title" className="ui-section-title">Báo cáo cuối ca</h2>
        <button type="button" className="ui-button" onClick={onClose}>Đóng</button>
      </header>
      {error ? <p role="alert" className="ui-error">{error}</p> : report ? <ReportContent report={report} /> : <LoadingSkeleton />}
    </dialog>
  )
}

import { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import PageHeader from '../../components/common/PageHeader.jsx'
import { DateRangePicker, EmptyState, LoadingSkeleton, Pagination, SearchInput } from '../../components/common/ui.jsx'
import ShiftReportDialog from '../../components/ShiftReports/ShiftReportDialog.jsx'
import { getShiftReport, getShiftReports } from '../../services/shiftReportApi.js'
import { listAllResource } from '../../services/crmApi.js'
import { useResourceUpdates } from '../../services/realtime.js'

function initialQuery() {
  const today = dayjs()
  return {
    from: today.subtract(6, 'day').format('YYYY-MM-DD'), to: today.format('YYYY-MM-DD'),
    branchId: '', search: '', page: 1, size: 20,
  }
}

function useRead(load, key, revision = 0) {
  const [state, setState] = useState(null)
  useEffect(() => {
    if (!key) {
      setState(null)
      return
    }
    const controller = new AbortController()
    const { signal } = controller
    load(key, signal).then(data => {
      if (!signal.aborted) setState({ key, data })
    }).catch(error => {
      if (!signal.aborted) setState({ key, error: error.message })
    })
    return () => controller.abort()
  }, [load, key, revision])
  return state?.key === key ? state : {}
}

function ReportTable({ items, onOpen }) {
  if (!items.length) return <EmptyState title="Không có báo cáo phù hợp" description="Thử đổi khoảng ngày, chi nhánh hoặc từ khóa." />
  return (
    <>
      <div className="ui-table-wrap hidden sm:block">
        <table className="w-full text-left" aria-label="Báo cáo đã gửi">
          <thead><tr>
            {['Ngày', 'Nhân viên', 'Chi nhánh', 'Bộ phận', 'Ca làm', 'Hoàn thành', 'Giờ gửi'].map(label => <th key={label}>{label}</th>)}
          </tr></thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} className="cursor-pointer" onClick={() => onOpen(item.id)}>
                <td>{dayjs(item.workDate).format('DD/MM/YYYY')}</td>
                <td>
                  <button type="button" className="text-left font-semibold text-brand-700">{item.staff.name}</button>
                  <p className="ui-caption">{item.staff.code}</p>
                </td>
                <td>{item.branch.name}</td>
                <td>{item.department.name}</td>
                <td>{item.shiftName}<p className="ui-caption whitespace-nowrap">{item.start} – {item.end}</p></td>
                <td>{item.doneCount}/{item.taskCount}</td>
                <td>{dayjs(item.submittedAt).format('HH:mm')}<p className="ui-caption">{dayjs(item.submittedAt).format('DD/MM/YYYY')}</p></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-3 sm:hidden">
        {items.map(item => (
          <button key={item.id} type="button" onClick={() => onOpen(item.id)} className="ui-card grid gap-1 text-left text-sm [overflow-wrap:anywhere]">
            <strong>{item.staff.name} · {item.staff.code}</strong>
            <span>{item.branch.name} · {item.department.name}</span>
            <span>{dayjs(item.workDate).format('DD/MM/YYYY')} · {item.shiftName} ({item.start} – {item.end})</span>
            <span>Hoàn thành {item.doneCount}/{item.taskCount} công việc</span>
            <span className="ui-caption">Gửi lúc {dayjs(item.submittedAt).format('HH:mm DD/MM/YYYY')}</span>
          </button>
        ))}
      </div>
    </>
  )
}

export default function ShiftReportsPage() {
  const [query, setQuery] = useState(initialQuery)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [revision, setRevision] = useState(0)
  const invalidRange = query.from && query.to && query.from > query.to
  const branches = useRead(listAllResource, 'branch')
  const { data, error } = useRead(getShiftReports, invalidRange ? null : query, revision)
  const detail = useRead(getShiftReport, selectedId, revision)
  const refresh = () => setRevision(value => value + 1)
  useResourceUpdates(refresh, ['shift-reports'])

  function filter(changes) {
    setQuery(current => ({ ...current, ...changes, page: 1 }))
  }

  useEffect(() => {
    if (search.trim() === query.search) return
    const timer = setTimeout(() => filter({ search: search.trim() }), 350)
    return () => clearTimeout(timer)
  }, [search, query.search])

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader title="Báo cáo cuối ca" description="Chọn một báo cáo đã gửi để xem chi tiết công việc và bàn giao." />
      <section className="ui-filterbar max-sm:[&_.ui-date-range>span]:hidden max-sm:[&_.ui-date-range>label]:flex-1" aria-label="Bộ lọc">
        <DateRangePicker from={query.from} to={query.to} onFromChange={from => filter({ from })} onToChange={to => filter({ to })} />
        <label className="grid min-w-0 flex-1 gap-1 text-sm text-slate-600 max-sm:basis-full">
          Chi nhánh
          <select className="ui-input" value={query.branchId} disabled={!branches.data} onChange={event => filter({ branchId: event.target.value })}>
            <option value="">Tất cả chi nhánh</option>
            {branches.data?.map(branch => <option value={branch.id} key={branch.id}>{branch.name}</option>)}
          </select>
        </label>
        <SearchInput className="xl:self-end xl:flex-1" label="Tìm nhân viên" placeholder="Tên hoặc mã nhân viên" value={search} onChange={setSearch} />
      </section>
      {branches.error && <p role="alert" className="ui-error">Không tải được chi nhánh. {branches.error}</p>}
      {invalidRange ? <p role="alert" className="ui-error">Từ ngày phải trước hoặc trùng với đến ngày.</p>
        : error ? <div role="alert" className="ui-error flex items-center justify-between gap-2">
          {error}<button type="button" className="ui-button" onClick={refresh}>Thử lại</button>
        </div>
        : !data ? <LoadingSkeleton label="Đang tải báo cáo…" /> : (
          <div>
            <ReportTable items={data.items} onOpen={setSelectedId} />
            {(data.total > 0 || data.page > 1) && (
              <Pagination page={data.page} pages={Math.ceil(data.total / data.size)} total={data.total} size={data.size}
                label="báo cáo" onPageChange={page => setQuery(current => ({ ...current, page }))}
                onSizeChange={size => filter({ size })} />
            )}
          </div>
        )}
      {selectedId && <ShiftReportDialog report={detail.data} error={detail.error} onClose={() => setSelectedId(null)} />}
    </div>
  )
}

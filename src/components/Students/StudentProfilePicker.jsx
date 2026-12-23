import { useMemo, useState } from 'react'
import { SearchInput, StatusBadge } from '../common/ui.jsx'

const resultLimit = 50

function normalizeSearch(value) {
  return value.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd')
}

export default function StudentProfilePicker({ students, selectedStudent, onSelect }) {
  const [keyword, setKeyword] = useState('')
  const [branch, setBranch] = useState('')
  const { branches, rows } = useMemo(() => {
    const names = new Set()
    const rows = students.map((student) => {
      const { name, code, phone, parentPhone, branch } = student
      if (branch && branch !== '—') names.add(branch)
      return { student, text: normalizeSearch([name, code, phone, parentPhone].join('\n')) }
    })
    return { branches: [...names].sort((a, b) => a.localeCompare(b, 'vi')), rows }
  }, [students])

  const query = normalizeSearch(keyword)
  const matches = rows.filter(({ student, text }) =>
    (!branch || student.branch === branch) && text.includes(query)
  )

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4" aria-label="Chọn học viên">
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
        onSubmit={(event) => {
          event.preventDefault()
          if (matches.length) onSelect(matches[0].student)
        }}
      >
        <SearchInput
          label="Tìm học viên"
          placeholder="Tìm học viên theo tên, mã, số điện thoại…"
          value={keyword}
          onChange={setKeyword}
        />
        {branches.length >= 2 && (
          <label className="flex items-center gap-2 whitespace-nowrap text-sm font-medium">
            Cơ sở
            <select className="ui-input" value={branch} onChange={(event) => setBranch(event.target.value)}>
              <option value="">Tất cả cơ sở</option>
              {branches.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
        )}
      </form>
      <div className="mt-3 max-h-48 divide-y divide-slate-100 overflow-y-auto">
        {matches.slice(0, resultLimit).map(({ student }) => {
          const selected = student.id === selectedStudent?.id
          return (
            <button
              key={student.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(student)}
              className={`grid w-full grid-cols-2 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm sm:grid-cols-[2fr_1fr_1.5fr_9rem] ${
                selected ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="font-semibold">{student.name}</span>
              <span>{student.code || '—'}</span>
              <span>{student.branch}</span>
              <span><StatusBadge value={student.statusValue} context="student" /></span>
            </button>
          )
        })}
        {!matches.length && (
          <p role="status" className="py-3 text-center text-sm text-slate-500">Không tìm thấy học viên phù hợp</p>
        )}
      </div>
      {matches.length > resultLimit && (
        <p className="mt-2 text-xs text-slate-500">Hiển thị {resultLimit} trong số {matches.length} học viên. Nhập thêm từ khóa để thu hẹp kết quả.</p>
      )}
    </section>
  )
}

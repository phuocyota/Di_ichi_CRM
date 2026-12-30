import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeShiftReport, normalizeShiftReports } from './shiftReportContract.js'

const summary = {
  id: 'r1', workDate: '2026-12-30', shiftName: 'Ca sáng', shiftCode: 'MORNING',
  start: '07:30', end: '14:30', status: 'submitted', version: 2, submittedAt: '2026-12-30T08:00:00Z',
  staff: { id: 's1', name: 'Nguyễn An', code: 'NV01' },
  branch: { id: 'b1', name: 'Chi nhánh 1' }, department: { id: 'd1', name: 'Kinh doanh' },
  kpiGroup: 'sale', taskCount: 1, doneCount: 1,
}

function detail() {
  return {
    ...summary, staff: { ...summary.staff, phone: '', position: '' },
    content: {
      kpiGroup: 'sale', kpis: { calls: 0 }, highlightFeedback: '',
      tasks: [{ content: 'Tư vấn', status: 'done', place: '', time: '', result: '', collaborator: '', note: '' }],
      followUps: [], handover: { sale: '', cskh: '', unfinished: '', needReceiver: '', deadline: '', issues: '' },
      nextPlan: '', suggestions: '', selfReview: { level: '', difficulties: '', supportNeeded: '' },
    },
  }
}

test('giữ phân trang server và chấp nhận danh sách trống', () => {
  const page = { items: [summary], total: 21, page: 2, size: 20 }
  assert.deepEqual(normalizeShiftReports(page), page)
  assert.deepEqual(normalizeShiftReports({ ...page, items: [], total: 0, page: 1 }).items, [])
  for (const change of [{ items: null }, { total: '1' }, { size: 0 }, { page: -1 }]) {
    assert.throws(() => normalizeShiftReports({ ...page, ...change }), /không đúng định dạng/)
  }
})

test('từ chối bản nháp và dữ liệu tóm tắt sai', () => {
  for (const change of [{ status: 'draft' }, { submittedAt: null }, { workDate: '2026-02-30' },
    { start: '25:00' }, { doneCount: 2 }, { staff: {} }, { department: null }, { kpiGroup: 'other' }]) {
    const items = [{ ...summary, ...change }]
    assert.throws(() => normalizeShiftReports({ items, total: 1, page: 1, size: 20 }), /không đúng định dạng/)
  }
})

test('giữ số 0 đã nhập và không tạo KPI thiếu cho cả hai nhóm', () => {
  const data = detail()
  assert.deepEqual(normalizeShiftReport(data, 'r1').content.kpis, { calls: 0 })
  data.kpiGroup = data.content.kpiGroup = 'cskh'
  data.content.kpis = { complaints: 0, caredCustomers: 3 }
  assert.deepEqual(normalizeShiftReport(data, 'r1').content.kpis, { complaints: 0, caredCustomers: 3 })
})

test('từ chối sai ID, sai nhóm, KPI hoặc cấu trúc chi tiết không hợp lệ', () => {
  const data = detail()
  assert.throws(() => normalizeShiftReport(data, 'r2'), /không đúng định dạng/)
  for (const change of [{ kpiGroup: 'cskh' }, { kpis: { complaints: 1 } }, { kpis: { calls: -1 } },
    { kpis: { calls: 1.5 } }, { tasks: [] }, { tasks: [{ ...data.content.tasks[0], status: 'bad' }] },
    { followUps: [null] }, { handover: {} }, { selfReview: { ...data.content.selfReview, level: 'bad' } }]) {
    assert.throws(() => normalizeShiftReport({ ...data, content: { ...data.content, ...change } }, 'r1'), /không đúng định dạng/)
  }
})

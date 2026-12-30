export const kpiLabels = {
  sale: {
    newLeads: 'Lead mới nhận', contactedLeads: 'Lead đã liên hệ', uncontactedLeads: 'Lead chưa liên hệ',
    calls: 'Cuộc gọi', messages: 'Tin nhắn đã gửi', responses: 'Khách phản hồi',
    interested: 'Khách quan tâm', appointments: 'Khách hẹn tư vấn/test', visits: 'Khách đến trung tâm',
    registrations: 'Khách đăng ký', newStudents: 'Học viên mới', revenue: 'Doanh thu trong ca (VND)',
    followUpLeads: 'Lead cần follow-up',
  },
  cskh: {
    caredCustomers: 'Phụ huynh/học viên đã chăm sóc', calls: 'Cuộc gọi', messages: 'Tin nhắn',
    responses: 'Phụ huynh phản hồi', noResponses: 'Phụ huynh chưa phản hồi',
    followUps: 'Trường hợp cần follow-up', complaints: 'Phản ánh/khiếu nại',
    resolvedIssues: 'Vấn đề đã xử lý', unresolvedIssues: 'Vấn đề chưa xử lý',
    absentStudents: 'Học viên nghỉ/báo nghỉ', studentsNeedSupport: 'Học viên cần hỗ trợ',
  },
}

export const taskLabels = {
  todo: 'Chưa thực hiện', doing: 'Đang thực hiện', done: 'Hoàn thành', transferred: 'Chuyển ca',
}
export const reviewLabels = {
  excellent: 'Hoàn thành tốt', done: 'Hoàn thành', partial: 'Hoàn thành một phần', not_done: 'Chưa hoàn thành',
}
export const handoverLabels = {
  sale: 'Khách hàng cần Sale tiếp tục chăm sóc',
  cskh: 'Phụ huynh, học viên cần CSKH tiếp tục xử lý',
  unfinished: 'Công việc chưa hoàn thành',
  needReceiver: 'Công việc cần người khác tiếp nhận',
  deadline: 'Deadline cần xử lý',
  issues: 'Vấn đề phát sinh trong ca',
}

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = value => typeof value === 'string' && value.trim() !== ''
const count = value => Number.isInteger(value) && value >= 0
const named = value => text(value?.id) && text(value.name)
const strings = (value, keys) => record(value) && keys.every(key => typeof value[key] === 'string')
const date = value => text(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
const time = value => text(value) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)

function summary(item) {
  return text(item?.id) && date(item.workDate) && ['MORNING', 'AFTERNOON', 'OFFICE'].includes(item.shiftCode) &&
    text(item.shiftName) && time(item.start) && time(item.end) && item.status === 'submitted' &&
    count(item.version) && text(item.submittedAt) && Number.isFinite(Date.parse(item.submittedAt)) &&
    named(item.staff) && typeof item.staff.code === 'string' && named(item.branch) && named(item.department) &&
    ['sale', 'cskh'].includes(item.kpiGroup) && count(item.taskCount) && count(item.doneCount) &&
    item.doneCount <= item.taskCount
}

export function normalizeShiftReports(data) {
  if (!Array.isArray(data?.items) || !count(data.total) || !count(data.page) || !data.page ||
    !count(data.size) || !data.size || data.items.length > Math.min(data.size, data.total) ||
    !data.items.every(summary)) {
    throw new Error('Danh sách báo cáo cuối ca không đúng định dạng')
  }
  return data
}

function validTask(task) {
  return text(task?.content) && strings(task, ['place', 'time', 'status', 'result', 'collaborator', 'note']) &&
    Object.hasOwn(taskLabels, task.status)
}

function validFollowUp(item) {
  return text(item?.name) && strings(item, ['content', 'status', 'nextAction', 'deadline', 'assignee']) &&
    (!item.deadline || date(item.deadline))
}

export function normalizeShiftReport(data, id) {
  const content = data?.content
  if (!summary(data) || data.id !== id || !strings(data.staff, ['phone', 'position']) ||
    !strings(content, ['highlightFeedback', 'nextPlan', 'suggestions']) || content.kpiGroup !== data.kpiGroup ||
    !Array.isArray(content.tasks) || !content.tasks.length || content.tasks.length > 30 ||
    !content.tasks.every(validTask) || !record(content.kpis) ||
    !Object.entries(content.kpis).every(([key, value]) => Object.hasOwn(kpiLabels[data.kpiGroup], key) && count(value)) ||
    !Array.isArray(content.followUps) || content.followUps.length > 20 || !content.followUps.every(validFollowUp) ||
    !strings(content.handover, Object.keys(handoverLabels)) ||
    !strings(content.selfReview, ['level', 'difficulties', 'supportNeeded']) ||
    (content.selfReview.level && !Object.hasOwn(reviewLabels, content.selfReview.level))) {
    throw new Error('Chi tiết báo cáo cuối ca không đúng định dạng')
  }
  return data
}

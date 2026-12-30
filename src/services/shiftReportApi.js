import apiClient from './apiClient.js'
import { normalizeShiftReport, normalizeShiftReports } from './shiftReportContract.js'

export async function getShiftReports({ from, to, branchId, departmentId, search, page = 1, size = 20 }, signal) {
  const params = {
    from: from || undefined, to: to || undefined, branchId: branchId || undefined,
    departmentId: departmentId || undefined, search: search?.trim() || undefined, page, size,
  }
  return normalizeShiftReports(await apiClient.get('/shift-reports', { params, signal }))
}

export async function getShiftReport(id, signal) {
  return normalizeShiftReport(await apiClient.get(`/shift-reports/${encodeURIComponent(id)}`, { signal }), id)
}

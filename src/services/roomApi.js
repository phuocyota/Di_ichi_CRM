export const ROOM_DESCRIPTION_LIMIT = 2000
export const ROOM_STATUSES = ['active', 'inactive']

const isText = value => typeof value === 'string' && Boolean(value.trim())
const isCapacity = value => Number.isSafeInteger(value) && value >= 0

export function validateRoomDirectory(rooms, branches) {
  if (!Array.isArray(rooms) || !rooms.every(room =>
    isText(room?.id) && isText(room.branchId) && isText(room.code) && isText(room.name)
    && isCapacity(room.capacity) && isText(room.status)
    && (room.description == null || typeof room.description === 'string'),
  )) {
    throw new Error('Dữ liệu phòng học không đúng định dạng')
  }
  if (!Array.isArray(branches) || !branches.every(branch =>
    isText(branch?.id) && isText(branch.code) && isText(branch.name) && isText(branch.status),
  )) {
    throw new Error('Dữ liệu chi nhánh không đúng định dạng')
  }
  return { rooms, branches }
}

export function buildRoomPayload(form, branches) {
  const branchId = form.branchId.trim()
  const code = form.code.trim()
  const name = form.name.trim()
  const capacityText = String(form.capacity).trim()
  const capacity = Number(capacityText)
  const status = form.status.trim()
  const description = form.description?.trim() || null

  if (!branches.some(branch => branch.id === branchId)) throw new Error('Vui lòng chọn chi nhánh')
  if (!code) throw new Error('Vui lòng nhập mã phòng')
  if (!name) throw new Error('Vui lòng nhập tên phòng')
  if (!capacityText || !isCapacity(capacity)) throw new Error('Sức chứa phải là số nguyên không âm')
  if (!ROOM_STATUSES.includes(status)) throw new Error('Vui lòng chọn trạng thái hợp lệ')
  if (description?.length > ROOM_DESCRIPTION_LIMIT) throw new Error('Mô tả tối đa 2000 ký tự')

  return { branchId, code, name, capacity, status, description }
}

export function defaultRoomBranch(branches, userBranchId, filteredBranchId) {
  return branches.some(branch => branch.id === userBranchId) ? userBranchId : filteredBranchId
}

const normalizeSearch = value => value.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd')

export function filterRooms(rooms, branchId, keyword) {
  const query = normalizeSearch(keyword)
  return rooms.filter(room =>
    (!branchId || room.branchId === branchId)
    && (!query || [room.code, room.name, room.description].some(value =>
      value != null && normalizeSearch(value).includes(query),
    )),
  )
}

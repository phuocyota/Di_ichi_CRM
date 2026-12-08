import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildRoomPayload, defaultRoomBranch, filterRooms, validateRoomDirectory } from './roomApi.js'

const branch = { id: '01891ebe-603d-47f8-bcec-a059e6d639a0', code: 'CN1', name: 'Chi nhánh 1', status: 'active' }
const secondBranch = { ...branch, id: '01891ebe-603d-47f8-bcec-a059e6d639a1', code: 'CN2', name: 'Chi nhánh 2' }
const room = { id: 'room-1', branchId: branch.id, code: 'P.01', name: 'Phòng Ánh Dương', capacity: 0, status: 'active', description: 'Tầng 2, hướng Đông' }

test('room payload trims text, preserves zero capacity and excludes equipment', () => {
  const { id: _id, ...expected } = room
  assert.deepEqual(buildRoomPayload({
    ...room,
    branchId: ` ${branch.id} `,
    code: ' P.01 ',
    name: ' Phòng Ánh Dương ',
    status: ' active ',
    capacity: '0',
    description: ' Tầng 2, hướng Đông ',
    equipment: { projector: true },
  }, [branch]), expected)
  assert.equal(buildRoomPayload({ ...room, description: '  ' }, [branch]).description, null)
  assert.equal(buildRoomPayload({ ...room, capacity: '24.0' }, [branch]).capacity, 24)
  assert.equal(buildRoomPayload({ ...room, description: null, status: 'inactive' }, [branch]).status, 'inactive')
  assert.equal(buildRoomPayload({ ...room, description: 'a'.repeat(2000) }, [branch]).description.length, 2000)
})

test('room payload rejects invalid branch, required fields, capacity, status and description', () => {
  const cases = [
    [{ branchId: 'missing' }, /chọn chi nhánh/],
    [{ code: '   ' }, /nhập mã phòng/],
    [{ name: '' }, /nhập tên phòng/],
    [{ status: 'paused' }, /trạng thái hợp lệ/],
    [{ description: 'a'.repeat(2001) }, /2000 ký tự/],
    ...['', '  ', '-1', '1.5', 'NaN', 'Infinity', '9007199254740992'].map(capacity =>
      [{ capacity }, /số nguyên không âm/],
    ),
  ]
  for (const [changes, message] of cases) {
    assert.throws(() => buildRoomPayload({ ...room, ...changes }, [branch]), message)
  }
})

test('room directory checks API shape and accepts optional description', () => {
  const { description: _description, ...legacyRoom } = room
  const rooms = [room, { ...legacyRoom, id: 'room-2' }, { ...room, id: 'room-3', description: null }]
  assert.deepEqual(validateRoomDirectory(rooms, [branch]), { rooms, branches: [branch] })
  assert.deepEqual(validateRoomDirectory([], []), { rooms: [], branches: [] })
  for (const rooms of [{}, [null], [{ ...room, branchId: undefined }], [{ ...room, capacity: '10' }], [{ ...room, description: true }]]) {
    assert.throws(() => validateRoomDirectory(rooms, [branch]), /phòng học không đúng định dạng/)
  }
  for (const branches of [null, [null], [{ ...branch, code: undefined }], [{ ...branch, status: null }]]) {
    assert.throws(() => validateRoomDirectory([room], branches), /chi nhánh không đúng định dạng/)
  }
})

test('room search matches code, name and description without accents and combines branch filters', () => {
  const other = { ...room, id: 'room-2', branchId: secondBranch.id, code: 'P.02', description: null }
  const rooms = [room, other]
  assert.deepEqual(filterRooms(rooms, '', ' P.01 '), [room])
  assert.deepEqual(filterRooms(rooms, '', 'anh duong'), rooms)
  assert.deepEqual(filterRooms(rooms, '', 'HUONG DONG'), [room])
  assert.deepEqual(filterRooms(rooms, secondBranch.id, 'anh duong'), [other])
  assert.deepEqual(filterRooms(rooms, secondBranch.id, 'tang 2'), [])
  assert.deepEqual(filterRooms(rooms, '', ''), rooms)
})

test('new room prefers an available user branch, then the branch filter', () => {
  const branches = [branch, secondBranch]
  assert.equal(defaultRoomBranch(branches, branch.id, secondBranch.id), branch.id)
  assert.equal(defaultRoomBranch(branches, 'missing', secondBranch.id), secondBranch.id)
  assert.equal(defaultRoomBranch(branches, null, ''), '')
})

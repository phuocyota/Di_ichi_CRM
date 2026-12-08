import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { USER_KEY } from '../../services/apiClient.js'
import { createResource, deleteResource, listAllResource, updateResource } from '../../services/crmApi.js'
import { useResourceUpdates } from '../../services/realtime.js'
import { buildRoomPayload, filterRooms, validateRoomDirectory } from '../../services/roomApi.js'
import { ConfirmDialog, EmptyState, LoadingSkeleton, StatusBadge } from '../common/ui.jsx'
import RoomModal from './RoomModal.jsx'

export default function RoomsPanel({ keyword = '' }) {
  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY))
    } catch {
      return null
    }
  })
  const canManage = ['ADMIN', 'SUPER_ADMIN'].includes(currentUser?.role)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [branchFilter, setBranchFilter] = useState('')
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving, setSaving] = useState(false)
  const requestId = useRef(0)
  const mutationLock = useRef(false)

  const reload = useCallback(async ({ silent = false } = {}) => {
    const id = ++requestId.current
    if (!silent) setLoading(true)
    setError('')
    try {
      const [rooms, branches] = await Promise.all([listAllResource('room'), listAllResource('branch')])
      const next = validateRoomDirectory(rooms, branches)
      if (id === requestId.current) setData(next)
    } catch (cause) {
      if (id === requestId.current) setError(cause.message)
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
    return () => { requestId.current += 1 }
  }, [reload])
  useResourceUpdates(() => reload({ silent: true }), ['room', 'branch'], !modal && !deleteTarget && !saving)

  const branches = data?.branches ?? []
  const branchesById = new Map(branches.map(branch => [branch.id, branch.name]))
  const selectedBranch = branchesById.has(branchFilter) ? branchFilter : ''
  const rows = data ? filterRooms(data.rooms, selectedBranch, keyword) : []

  async function mutate(action, successMessage, close) {
    if (!canManage || mutationLock.current) return
    mutationLock.current = true
    setSaving(true)
    try {
      await action()
      toast.success(successMessage)
      await reload({ silent: true })
      close()
    } finally {
      mutationLock.current = false
      setSaving(false)
    }
  }

  function save(form) {
    return mutate(() => {
      const payload = buildRoomPayload(form, branches)
      return modal.room
        ? updateResource('room', modal.room.id, payload)
        : createResource('room', payload)
    }, modal.room ? 'Đã cập nhật phòng học' : 'Đã thêm phòng học', () => setModal(null))
  }

  return (
    <section aria-label="Danh sách phòng học" className="space-y-4">
      <div className="ui-filterbar justify-between">
        <label className="grid w-full gap-1 text-sm font-medium sm:w-64">
          Chi nhánh
          <select className="ui-input" value={selectedBranch} onChange={event => setBranchFilter(event.target.value)} disabled={!data}>
            <option value="">Tất cả chi nhánh</option>
            {branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
          </select>
        </label>
        {canManage && (
          <button type="button" className="ui-button ui-button-primary" disabled={loading || !branches.length} onClick={() => setModal({ room: null })}>
            <Plus size={16} aria-hidden="true" />
            Thêm phòng học
          </button>
        )}
      </div>
      {error && (
        <div role="alert" className="ui-error flex flex-wrap items-center justify-between gap-2">
          <p>{error} {data && 'Đang hiển thị dữ liệu từ lần tải thành công gần nhất.'}</p>
          <button type="button" className="ui-button" onClick={() => reload()}>Thử lại</button>
        </div>
      )}
      {loading && <LoadingSkeleton label="Đang tải danh sách phòng học…" />}
      {!loading && data && (rows.length ? (
        <div className="ui-table-wrap">
          <table className="w-full text-left" aria-label="Phòng học">
            <thead>
              <tr>
                <th scope="col">Mã phòng</th>
                <th scope="col">Tên phòng</th>
                <th scope="col">Chi nhánh</th>
                <th scope="col" className="text-right">Sức chứa</th>
                <th scope="col">Trạng thái</th>
                <th scope="col">Mô tả</th>
                {canManage && <th scope="col" className="text-right">Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(room => (
                <tr key={room.id}>
                  <td>{room.code}</td>
                  <td>{room.name}</td>
                  <td>{branchesById.get(room.branchId) ?? '—'}</td>
                  <td className="text-right tabular-nums">{room.capacity}</td>
                  <td className="whitespace-nowrap"><StatusBadge value={room.status} context="room" /></td>
                  <td><p className="max-w-64 truncate" title={room.description || undefined}>{room.description || '—'}</p></td>
                  {canManage && (
                    <td>
                      <div className="flex justify-end gap-2">
                        <button type="button" className="ui-button" aria-label={`Sửa phòng ${room.name}`} onClick={() => setModal({ room })}>Sửa</button>
                        <button type="button" className="ui-button ui-button-danger" aria-label={`Xóa phòng ${room.name}`} onClick={() => setDeleteTarget(room)}>Xóa</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title={data.rooms.length ? 'Không có phòng học phù hợp' : 'Chưa có phòng học'} description={null} />
      ))}
      {modal && (
        <RoomModal
          room={modal.room}
          branches={branches}
          userBranchId={currentUser?.branchId}
          filteredBranchId={selectedBranch}
          saving={saving}
          onSave={save}
          onClose={() => setModal(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa phòng học"
        description={deleteTarget && `Bạn có muốn xóa phòng “${deleteTarget.name}” (${deleteTarget.code})?`}
        confirmLabel="Xóa phòng học"
        danger
        busy={saving}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => mutate(() => deleteResource('room', deleteTarget.id), 'Đã xóa phòng học', () => setDeleteTarget(null))}
      />
    </section>
  )
}

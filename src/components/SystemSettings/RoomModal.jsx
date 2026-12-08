import React, { useEffect, useId, useRef, useState } from 'react'
import { defaultRoomBranch, ROOM_DESCRIPTION_LIMIT, ROOM_STATUSES } from '../../services/roomApi.js'
import { statusInfo } from '../common/presentation.js'

export default function RoomModal({ room, branches, userBranchId, filteredBranchId, saving, onSave, onClose }) {
  const dialog = useRef(null)
  const titleId = useId()
  const descriptionCountId = useId()
  const status = room?.status ?? 'active'
  const [form, setForm] = useState(() => ({
    branchId: room?.branchId ?? defaultRoomBranch(branches, userBranchId, filteredBranchId),
    code: room?.code ?? '',
    name: room?.name ?? '',
    capacity: room?.capacity ?? '',
    status: ROOM_STATUSES.includes(status) ? status : '',
    description: room?.description ?? '',
  }))
  const [error, setError] = useState('')
  const title = room ? 'Sửa phòng học' : 'Thêm phòng học'

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  function change(event) {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setError('')
    try {
      await onSave(form)
    } catch (cause) {
      setError(cause.message)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="ui-confirm-dialog m-auto w-[calc(100%-2rem)]! max-w-xl! backdrop:bg-slate-900/40 not-open:hidden"
      onCancel={event => {
        event.preventDefault()
        if (!saving) onClose()
      }}
    >
      <h2 id={titleId} className="ui-section-title">{title}</h2>
      <form noValidate onSubmit={submit} className="space-y-4">
        <fieldset disabled={saving} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium sm:col-span-2">
            Chi nhánh *
            <select className="ui-input" name="branchId" value={form.branchId} onChange={change} required>
              <option value="">Chọn chi nhánh</option>
              {branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Mã phòng *
            <input className="ui-input" name="code" value={form.code} onChange={change} required />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Tên phòng *
            <input className="ui-input" name="name" value={form.name} onChange={change} required />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Sức chứa *
            <input className="ui-input" type="number" min={0} step={1} name="capacity" value={form.capacity} onChange={change} required />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Trạng thái
            <select className="ui-input" name="status" value={form.status} onChange={change}>
              {!form.status && <option value="">Chọn trạng thái</option>}
              {ROOM_STATUSES.map(status => <option key={status} value={status}>{statusInfo(status, 'room')[0]}</option>)}
            </select>
          </label>
          <div className="sm:col-span-2">
            <label className="grid gap-1 text-sm font-medium">
              Mô tả
              <textarea
                className="ui-input resize-y"
                name="description"
                rows={4}
                value={form.description}
                onChange={change}
                maxLength={ROOM_DESCRIPTION_LIMIT}
                aria-describedby={descriptionCountId}
                placeholder="Vị trí, tầng, hướng, đặc điểm phòng… (dùng cho mô hình 3D văn phòng)"
              />
            </label>
            <p id={descriptionCountId} className="ui-caption mt-1 text-right">{`${form.description.length}/${ROOM_DESCRIPTION_LIMIT} ký tự`}</p>
          </div>
        </fieldset>
        {error && <p role="alert" className="ui-error">{error}</p>}
        <footer className="ui-dialog-actions">
          <button type="button" className="ui-button" onClick={onClose} disabled={saving}>Hủy</button>
          <button type="submit" className="ui-button ui-button-primary" disabled={saving}>
            {saving ? 'Đang lưu…' : 'Lưu phòng học'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}

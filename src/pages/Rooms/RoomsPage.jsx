import React, { useState } from 'react'
import PageHeader from '../../components/common/PageHeader.jsx'
import { SearchInput } from '../../components/common/ui.jsx'
import RoomsPanel from '../../components/SystemSettings/RoomsPanel.jsx'

export default function RoomsPage() {
  const [keyword, setKeyword] = useState('')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Phòng học"
        description="Quản lý phòng học theo chi nhánh; mô tả vị trí phòng phục vụ mô hình 3D văn phòng."
        actions={(
          <SearchInput
            value={keyword}
            onChange={setKeyword}
            placeholder="Tìm mã, tên phòng, mô tả"
          />
        )}
      />
      <RoomsPanel keyword={keyword} />
    </div>
  )
}

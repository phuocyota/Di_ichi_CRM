import React from 'react'
import PageHeader from '../common/PageHeader.jsx'
import { SearchInput } from '../common/ui.jsx'

const searchPlaceholders = {
  employees: 'Tìm tên, mã, email nhân viên',
  permissions: 'Tìm vai trò, mã quyền',
  rooms: 'Tìm mã, tên phòng, mô tả',
}

export default function SystemSettingsHeader({
  employeesOnly = false,
  activeTab,
  tabs,
  keyword,
  onKeywordChange,
  onTabChange
}) {
  return (
    <PageHeader
      title={employeesOnly ? 'Quản lý nhân viên' : 'Cài đặt hệ thống'}
      description={employeesOnly ? 'Quản lý hồ sơ nhân viên, tài khoản đăng nhập và vai trò tại trung tâm.' : 'Quản lý nhân viên, tài khoản đăng nhập và quyền truy cập của trung tâm.'}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={onTabChange}
      actions={
        <SearchInput
          value={keyword}
          onChange={onKeywordChange}
          placeholder={searchPlaceholders[activeTab]}
        />
      }
    />
  )
}

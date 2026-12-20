import axios from 'axios'

// Keep public requests independent of CRM credentials and session interceptors.
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 20000,
})

function errorMessage(body, fallback) {
  const message = body?.message
  return (Array.isArray(message) ? message.join(' ') : message) || fallback
}

async function request(config, fallback) {
  let body
  try {
    const response = await client.request(config)
    body = response.data
  } catch (error) {
    throw new Error(errorMessage(error.response?.data, fallback), { cause: error })
  }
  if (!body?.success) throw new Error(errorMessage(body, fallback))
  return body.data
}

export async function getRegistrationBranches(signal) {
  const fallback = 'Không tải được danh sách cơ sở.'
  const data = await request({ url: '/public/registrations/options', signal }, fallback)
  if (!Array.isArray(data?.branches)) throw new Error(fallback)
  return data.branches
}

export function normalizePhone(value) {
  return value.replace(/[\s.]/g, '')
}

export async function submitRegistration(values) {
  const fallback = 'Không gửi được phiếu đăng ký, vui lòng thử lại.'
  const data = {
    branchId: values.branchId,
    studentName: values.studentName.trim(),
    parentName: values.parentName.trim(),
    phone: normalizePhone(values.phone),
    programs: values.programs,
    website: values.website,
  }
  for (const field of ['birthDate', 'grade', 'school', 'email', 'message']) {
    const value = values[field]?.trim()
    if (value) data[field] = value
  }
  const result = await request({ method: 'post', url: '/public/registrations', data }, fallback)
  if (result?.received !== true) throw new Error(fallback)
}

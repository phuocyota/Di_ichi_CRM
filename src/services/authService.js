import apiClient, {
  USER_KEY,
  removeStoredSession,
  setAccessToken,
} from './apiClient.js'

export async function signIn({ email, password }) {
  removeStoredSession()
  const result = await apiClient.post('/auth/login', { email, password })
  return saveLoginSession(result, email)
}

export function saveLoginSession(result, email) {
  setAccessToken(result?.accessToken)

  const user = {
    id: result.userId,
    email,
    name: email.split('@')[0],
    role: result.userType,
    position: result.userType === 'ADMIN' ? 'Quản trị chi nhánh' : result.userType === 'SUPER_ADMIN' ? 'Quản trị toàn hệ thống' : result.userType,
    branchId: result.branchId || null,
    adminScope: result.adminScope || null,
    deviceId: result.deviceId,
  }

  localStorage.setItem(USER_KEY, JSON.stringify(user))
  return user
}

export function clearSession() {
  removeStoredSession()
}

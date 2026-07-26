import { createSlice } from '@reduxjs/toolkit'

const stored = (() => {
  try {
    return {
      user:  JSON.parse(localStorage.getItem('ss_user') || 'null'),
      token: localStorage.getItem('ss_token') || null,
      refreshToken: localStorage.getItem('ss_refresh') || null,
    }
  } catch { return { user: null, token: null, refreshToken: null } }
})()

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: stored.user,
    token: stored.token,
    refreshToken: stored.refreshToken,
    isAuthenticated: !!stored.token,
  },
  reducers: {
    setCredentials(state, { payload }) {
      state.user           = payload.user
      state.token          = payload.accessToken
      state.refreshToken   = payload.refreshToken
      state.isAuthenticated = true
      localStorage.setItem('ss_user',    JSON.stringify(payload.user))
      localStorage.setItem('ss_token',   payload.accessToken)
      localStorage.setItem('ss_refresh', payload.refreshToken)
    },
    updateUser(state, { payload }) {
      state.user = { ...state.user, ...payload }
      localStorage.setItem('ss_user', JSON.stringify(state.user))
    },
    logout(state) {
      state.user = null; state.token = null
      state.refreshToken = null; state.isAuthenticated = false
      localStorage.removeItem('ss_user')
      localStorage.removeItem('ss_token')
      localStorage.removeItem('ss_refresh')
    },
  },
})

export const { setCredentials, updateUser, logout } = authSlice.actions
export default authSlice.reducer

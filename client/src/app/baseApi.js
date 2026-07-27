import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    prepareHeaders: (headers, { getState }) => {
  const token = getState().auth.token

  console.log("Redux Token:", token)

  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  return headers
}
  }),
  tagTypes: ['User', 'Skills', 'Sessions', 'Reviews', 'Notifications', 'Leaderboard'],
  endpoints: () => ({}),
})

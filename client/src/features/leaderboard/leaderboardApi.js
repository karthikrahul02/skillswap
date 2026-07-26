import { baseApi } from '../../app/baseApi'

export const leaderboardApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getLeaderboard: b.query({ query: (p = {}) => ({ url: '/leaderboard', params: p }), providesTags: ['Leaderboard'] }),
  }),
})

export const { useGetLeaderboardQuery } = leaderboardApi

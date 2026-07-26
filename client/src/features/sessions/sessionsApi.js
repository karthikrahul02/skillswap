import { baseApi } from '../../app/baseApi'

export const sessionsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    requestSession:    b.mutation({ query: (body) => ({ url: '/sessions', method: 'POST', body }), invalidatesTags: ['Sessions'] }),
    getMySessions:     b.query({ query: (p = {}) => ({ url: '/sessions/my', params: p }), providesTags: ['Sessions'] }),
    getSession:        b.query({ query: (id) => `/sessions/${id}`, providesTags: (_, __, id) => [{ type: 'Sessions', id }] }),
    acceptSession:     b.mutation({ query: (id) => ({ url: `/sessions/${id}/accept`, method: 'PUT' }), invalidatesTags: ['Sessions', 'Notifications'] }),
    declineSession:    b.mutation({ query: (id) => ({ url: `/sessions/${id}/decline`, method: 'PUT' }), invalidatesTags: ['Sessions', 'Notifications'] }),
    completeSession:   b.mutation({ query: (id) => ({ url: `/sessions/${id}/complete`, method: 'PUT' }), invalidatesTags: ['Sessions', 'Notifications'] }),
    cancelSession:     b.mutation({ query: (id) => ({ url: `/sessions/${id}/cancel`, method: 'PUT' }), invalidatesTags: ['Sessions', 'Notifications'] }),
    updateMeetingLink: b.mutation({
      query: ({ id, meetingLink }) => ({ url: `/sessions/${id}/meeting-link`, method: 'PUT', body: { meetingLink } }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Sessions', id }],
    }),
  }),
})

export const {
  useRequestSessionMutation, useGetMySessionsQuery, useGetSessionQuery,
  useAcceptSessionMutation, useDeclineSessionMutation, useCompleteSessionMutation,
  useCancelSessionMutation, useUpdateMeetingLinkMutation,
} = sessionsApi

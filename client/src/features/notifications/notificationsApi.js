import { baseApi } from '../../app/baseApi'

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getNotifications: b.query({ query: () => '/notifications', providesTags: ['Notifications'] }),
    markRead:         b.mutation({ query: (id) => ({ url: `/notifications/${id}/read`, method: 'PUT' }), invalidatesTags: ['Notifications'] }),
    markAllRead:      b.mutation({ query: () => ({ url: '/notifications/read-all', method: 'PUT' }), invalidatesTags: ['Notifications'] }),
  }),
})

export const { useGetNotificationsQuery, useMarkReadMutation, useMarkAllReadMutation } = notificationsApi

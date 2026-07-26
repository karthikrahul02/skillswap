import { baseApi } from '../../app/baseApi'

export const usersApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getMe:         b.query({ query: () => '/users/me', providesTags: ['User'] }),
    getProfile:    b.query({ query: (id) => `/users/${id}`, providesTags: (_, __, id) => [{ type: 'User', id }] }),
    updateProfile: b.mutation({
      query: ({ id, ...body }) => ({ url: `/users/${id}`, method: 'PUT', body }),
      invalidatesTags: ['User'],
    }),
  }),
})

export const { useGetMeQuery, useGetProfileQuery, useUpdateProfileMutation } = usersApi

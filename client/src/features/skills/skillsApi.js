import { baseApi } from '../../app/baseApi'

export const skillsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getTeachListings:   b.query({ query: (p = {}) => ({ url: '/skills/teach', params: p }), providesTags: ['Skills'] }),
    createTeachListing: b.mutation({ query: (body) => ({ url: '/skills/teach', method: 'POST', body }), invalidatesTags: ['Skills', 'User'] }),
    updateTeachListing: b.mutation({ query: ({ id, ...body }) => ({ url: `/skills/teach/${id}`, method: 'PUT', body }), invalidatesTags: ['Skills', 'User'] }),
    deleteTeachListing: b.mutation({ query: (id) => ({ url: `/skills/teach/${id}`, method: 'DELETE' }), invalidatesTags: ['Skills', 'User'] }),
    getLearnListings:   b.query({ query: () => '/skills/learn', providesTags: ['Skills'] }),
    createLearnListing: b.mutation({ query: (body) => ({ url: '/skills/learn', method: 'POST', body }), invalidatesTags: ['Skills', 'User'] }),
    deleteLearnListing: b.mutation({ query: (id) => ({ url: `/skills/learn/${id}`, method: 'DELETE' }), invalidatesTags: ['Skills', 'User'] }),
    getRecommendations: b.query({ query: () => '/skills/recommendations' }),
  }),
})

export const {
  useGetTeachListingsQuery, useCreateTeachListingMutation, useUpdateTeachListingMutation, useDeleteTeachListingMutation,
  useGetLearnListingsQuery, useCreateLearnListingMutation, useDeleteLearnListingMutation,
  useGetRecommendationsQuery,
} = skillsApi

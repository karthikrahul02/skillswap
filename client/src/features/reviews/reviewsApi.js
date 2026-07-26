import { baseApi } from '../../app/baseApi'

export const reviewsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    createReview:   b.mutation({ query: (body) => ({ url: '/reviews', method: 'POST', body }), invalidatesTags: ['Sessions', 'User'] }),
    getUserReviews: b.query({ query: (id) => `/reviews/user/${id}`, providesTags: (_, __, id) => [{ type: 'Reviews', id }] }),
  }),
})

export const { useCreateReviewMutation, useGetUserReviewsQuery } = reviewsApi

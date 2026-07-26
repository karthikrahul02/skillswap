import { baseApi } from '../../app/baseApi'

export const authApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    register:  b.mutation({ query: (body) => ({ url: '/auth/register',             method: 'POST', body }) }),
    verifyOtp: b.mutation({ query: (body) => ({ url: '/auth/verify',               method: 'POST', body }) }),
    login:     b.mutation({ query: (body) => ({ url: '/auth/login',                method: 'POST', body }) }),
    resendOtp: b.mutation({ query: (body) => ({ url: '/auth/resend-otp',           method: 'POST', body }) }),
    forgotPassword: b.mutation({ query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }) }),
    resetPassword: b.mutation({ query: (body) => ({  url: "/auth/reset-password",  method: "POST", body,}) }),
  }),
})

export const { useRegisterMutation, useVerifyOtpMutation, useLoginMutation, useResendOtpMutation, useForgotPasswordMutation, useResetPasswordMutation } = authApi

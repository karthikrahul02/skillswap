import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import { baseApi } from './baseApi'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (gDM) => gDM().concat(baseApi.middleware),
})

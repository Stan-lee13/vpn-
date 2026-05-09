import { configureStore } from '@reduxjs/toolkit';
import { vpnSlice } from './slices/vpnSlice';
import { securitySlice } from './slices/securitySlice';
import { personaSlice } from './slices/personaSlice';
import { statisticsSlice } from './slices/statisticsSlice';

export const store = configureStore({
  reducer: {
    vpn: vpnSlice.reducer,
    security: securitySlice.reducer,
    persona: personaSlice.reducer,
    statistics: statisticsSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['vpn/setSession'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

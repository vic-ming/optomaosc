import { api, GET, POST } from './base';

// T3 Two-Factor Authentication endpoints live under /web/users/me/two-factor/*

// Response types can be refined as backend contracts evolve
interface BaseResponse<T = any> {
  data?: T;
  message?: string;
  code?: string;
  statusCode?: number;
}

export interface GenerateTwoFactorResponse {
  qrCodeImage?: string;
  secret?: string;
}

export interface Verify2FARequest {
  twoFactorTemporaryToken: string;
  code?: string | null;
  recoveryCode?: string | null;
  rememberDevice?: boolean;
}

export interface Verify2FAResponse {
  accessToken?: string;
  refreshToken?: string;
  // other fields from backend on successful verification
}

export const twoFactorAuthApi = api
  .enhanceEndpoints({
    addTagTypes: ['TwoFactorAuth'],
  })
  .injectEndpoints({
  endpoints: (builder: any) => ({
    // Generate QR and secret for enabling 2FA
    t3GenerateTwoFactor: builder.mutation({
      query: () => ({
        url: '/web/users/me/two-factor/generate',
        method: POST,
      }),
    }),

    // Enable 2FA (if backend requires a confirm step beyond verify)
    t3EnableTwoFactor: builder.mutation({
      query: () => ({
        url: '/web/users/me/two-factor/enable',
        method: POST,
      }),
    }),

    // Disable 2FA
    t3DisableTwoFactor: builder.mutation({
      query: () => ({
        url: '/web/users/me/two-factor/disable',
        method: POST,
      }),
    }),

    // Verify a 2FA code or recovery code using a temporary token
    t3Verify2FA: builder.mutation({
      query: (body: Verify2FARequest) => ({
        url: '/web/users/me/two-factor/verify',
        method: POST,
        body,
      }),
    }),

    // Retrieve recovery codes
    t3GetRecoveryCodes: builder.query({
      query: () => ({
        url: '/web/users/me/two-factor/recovery-codes',
        method: POST,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useT3GenerateTwoFactorMutation,
  useT3EnableTwoFactorMutation,
  useT3DisableTwoFactorMutation,
  useT3Verify2FAMutation,
  useT3GetRecoveryCodesQuery,
} = twoFactorAuthApi;

import jwtDecode from 'jwt-decode';
import {
  api_am_confirm_age,
  api_initial_profile_am_apple_email,
  api_auth_sso_sign_in,
  api_oam_auth_login,
  api_oam_auth_logout,
  api_oam_auth_passport_qrcode,
  api_oam_auth_qrcode_login,
  api_oam_auth_redirect,
  api_oam_exchange_code,
  api_oam_exchange_token,
  api_user_sign_up,
  api_oam_auth_t1_sign_up,
} from '../../utils/apis';
import type { IAccountRegisterInfo, IAuth, ISignInModel } from '../../utils/types';
import { DecodeToken } from '../../utils/types';
import { clearAuthInfo, setAuthInfo } from '../actions';
import { GET, POST, api } from './base';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { ReduxState } from '../../store';

interface LoginResponse {
  data: IAuth;
}

export interface LoginRequest {
  email: string;
  password: string;
}

interface QRCodeLoginResponse {
  data: {
    accessToken: string;
  };
}

interface QRCodeLoginRequest {
  email: string;
  password: string;
  qrcode: string;
}

interface PassportQRCodeRequest {
  qrcode: string;
}

export interface TwoFactorGenerateResponse {
  version: string;
  statusCode: number;
  message: string;
  data: {
    otpauthUrl: string;
    qrCodeImage: string;
    secret: string;
  };
}

export interface TwoFactorEnablePayload {
  code: string;
}

export interface SignUpResponse {
  data: {
    message: string;
    statusCode: number;
  };
}

export interface SignUpRequest {
  name: string;
  password: string;
  regionCode: string;
  locationCode: string;
  token: string;
}

export interface ExchangeTokenRequest {
  code: string;
}

export interface ExchangeCodeResponse {
  data: {
    code: string;
  };
}

export interface ConfirmEmailRequest {
  email: string;
  orgCountryCode: string;
  timezone: string;
}

export interface ConfirmEmailResponse {
  data: {
    message?: string;
  };
  version: string;
}

export interface ConfirmAgeRequest {
  isChild: boolean;
  guardianEmail: string;
  type: string;
  state: string;
}

export interface ConfirmAgeResponse {
  data: {
    redirectTo: string;
  };
  version: string;
}

interface TwoFactorAuthResponse {
  success: boolean;
  message: string;
  accessToken?: string;
  refreshToken?: string;
  userRole?: string;
}

interface ResendCodeResponse {
  success: boolean;
  message: string;
}

export interface Verify2FARequest {
  code?: string |null;
  recoveryCode?: string|null;
  twoFactorTemporaryToken: string;
  rememberDevice?: boolean;
}

export interface Verify2FAResponse {
  data: {
    accessToken: string;
    refreshToken: string;
    userRole: string;
    message?: string;
    deviceToken?: string;
  };
  version: string;
}

export interface TwoFactorEnableResponse {
  version: string;
  message: string;
}

export interface TwoFactorEnableError {
  data: {
    code(code: any): unknown;
    code: any;
    message: string;
  };
}

export interface TwoFactorDisableResponse {
  version: string;
  message: string;
}

export const authService = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as ReduxState).auth.accessToken;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Auth'],
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (body) => {
        const deviceToken = localStorage.getItem('deviceToken');
        const deviceTokenExpiry = localStorage.getItem('deviceTokenExpiry');
        const headers: Record<string, string> = {};

        if (deviceToken && deviceTokenExpiry) {
          const expiryDate = new Date(deviceTokenExpiry);
          if (expiryDate > new Date()) {
            headers['X-Device-Token'] = deviceToken;
          } else {
            localStorage.removeItem('deviceToken');
            localStorage.removeItem('deviceTokenExpiry');
          }
        }

        return {
          url: '/osc/auth/login',
          method: POST,
          body,
          headers
        };
      },
    }),
    qrcodeLogin: builder.mutation<QRCodeLoginResponse, QRCodeLoginRequest>({
      query: (body) => ({
        url: api_oam_auth_qrcode_login,
        method: POST,
        body,
      }),
      // https://github.com/reduxjs/redux-toolkit/issues/1509
      async onQueryStarted(body, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const { oamRole } = jwtDecode(data.data.accessToken) as DecodeToken;
          dispatch(
            setAuthInfo({
              userRole: oamRole,
              accessToken: data.data.accessToken,
              refreshToken: data.data.refreshToken,
            }),
          );
        } catch (err) {
          console.log(err);
          dispatch(clearAuthInfo());
        }
      },
    }),
    passportQRCode: builder.mutation<void, PassportQRCodeRequest>({
      query: (body) => ({
        url: api_oam_auth_passport_qrcode,
        method: POST,
        body,
        responseHandler(response) {
          return new Promise((resolve, reject) => {
            if (response.status === 204) {
              resolve(response.status);
            } else {
              reject(response.status);
            }
          });
        },
      }),
    }),
    redirect: builder.query<{ data: { redirectTo: string } }, { type: string; state: string }>({
      query: (params) => ({
        url: api_oam_auth_redirect,
        method: GET,
        params,
      }),
    }),
    logout: builder.mutation<unknown, void>({
      query: () => ({
        url: api_oam_auth_logout,
        method: POST,
      }),
      async onQueryStarted(body, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(clearAuthInfo());
        } catch (err) {
          // redirect to login page if logout failed
          dispatch(clearAuthInfo());
        }
      },
    }),
    signUp: builder.mutation<SignUpResponse, SignUpRequest>({
      query: (body) => ({
        url: api_oam_auth_t1_sign_up,
        method: POST,
        body,
      }),
    }),
    SSOSignIn: builder.mutation<LoginResponse, ISignInModel>({
      query: (body) => ({
        url: api_auth_sso_sign_in,
        method: POST,
        body,
      }),
      async onQueryStarted(body, { dispatch, queryFulfilled }) {
        try {
          const {
            data: { data },
          } = await queryFulfilled;
          const { accessToken, userRole, refreshToken } = data;
          dispatch(setAuthInfo({
            accessToken,
            userRole,
            refreshToken,
          }));
        } catch (err) {
          dispatch(clearAuthInfo());
        }
      },
    }),
    transCode: builder.mutation<LoginResponse, ExchangeTokenRequest>({
      query: (body) => ({
        url: api_oam_exchange_token,
        method: POST,
        body,
      }),
      async onQueryStarted(body, { dispatch, queryFulfilled }) {
        try {
         console.log(
            '%c auth+transCode',
            'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
            'body',
            body
          );
          await queryFulfilled;
        } catch (err) {
          console.log(err);
        }
      },
    }),
    transToken: builder.mutation<ExchangeCodeResponse, void>({
      query: () => ({
        url: api_oam_exchange_code,
        method: POST,
      }),
    }),
    initialProfileAMAppleEmail: builder.mutation<ConfirmEmailResponse, ConfirmEmailRequest>({
      query: (body) => ({
        url: api_initial_profile_am_apple_email,
        method: POST,
        body,
        responseHandler: (response: { text: () => any }) => response.text(),
      }),
    }),
    confirmAge: builder.mutation<ConfirmAgeResponse, ConfirmAgeRequest>({
      query: (body) => ({
        url: api_am_confirm_age,
        method: POST,
        body,
        // responseHandler: (response: { text: () => any }) => response.text(),
      }),
    }),
    verify2FA: builder.mutation<Verify2FAResponse, Verify2FARequest>({
      query: (data) => ({
        url: '/osc-t2/auth/two-factor/verify',
        method: POST,
        body: data,
      }),
    }),
    generateTwoFactor: builder.mutation<TwoFactorGenerateResponse, void>({
      query: () => ({
        url: '/osc-t2/users/me/two-factor/generate',
        method: POST,
      }),
    }),
    enableTwoFactor: builder.mutation<TwoFactorEnableResponse, TwoFactorEnablePayload>({
      query: (body) => ({
        url: '/osc-t2/users/me/two-factor/enable',
        method: POST,
        body,
      }),
    }),
    disableTwoFactor: builder.mutation<TwoFactorDisableResponse, void>({
      query: () => ({
        url: '/osc-t2/users/me/two-factor/disable',
        method: POST,
      }),
    }),
    getRecoveryCodes: builder.query<any, void>({
      query: () => ({
        url: '/osc-t2/users/me/two-factor/recovery-codes',
        method: POST,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useQrcodeLoginMutation,
  usePassportQRCodeMutation,
  useLazyRedirectQuery,
  useTransCodeMutation,
  useTransTokenMutation,
  useLogoutMutation,
  useSignUpMutation,
  useSSOSignInMutation,
  useInitialProfileAMAppleEmailMutation,
  useConfirmAgeMutation,
  useVerify2FAMutation,
  useGenerateTwoFactorMutation,
  useEnableTwoFactorMutation,
  useDisableTwoFactorMutation,
  useGetRecoveryCodesQuery,
} = authService;

export const { reducer: authApiReducer, middleware: authApiMiddleware } = authService;

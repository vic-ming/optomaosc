import jwtDecode from 'jwt-decode';
import range from 'lodash/range';
import {
  api_oam_auth_t1_sign_up,
  api_oam_auth_t2_sign_up,
  api_oam_auth_t1_setup_email_token_verify,
  api_oam_auth_t2_setup_email_token_verify,
  api_oam_auth_reset_password_email_token_verify,
  api_user_forgot_password,
  api_user_password_forget_confirm,
  api_user_register_confirm,
  api_user_register_send_confirm,
  getT1T2basePath,
} from '../../utils/apis';
import type {
  DecodeToken,
  EmailExistsResponse,
  IAccount,
  IAuth,
  ICreateOrganizationUser,
  IOrganization,
  IOrganizationUserId,
  IOrganizationUserRole,
  IUpdateOrganizationUser,
  MessageResponse,
  SearchUsers,
  guardianConfirmStatusResponse,
  guardianSendEmailResponse,
} from '../../utils/types';
import { IUsers } from '../../utils/types';
import {
  clearAuthInfo,
  setAuthInfo,
  setDeleteUser,
  setOrganization,
  setUserInfo,
} from '../actions';
import { DELETE, GET, PATCH, POST, api } from './base';

interface SignUpResponse {
  data: IAuth;
}

interface SignUpRequest {
  name: string;
  email: string;
  password: string;
  region: string;
  location: string;
  token: string;
}

type AcitvateResquest = {
  orgCountryCode: string;
  timezone: string;
};
type AcitvateResponse = {
  data: IAuth;
};

type EmailPayload = {
  email: string;
};

type TokenPayload = {
  token: string;
};

export type PasswordPayload = {
  password: string;
  token: string;
};

export interface EmailTokenResponse {
  data: {
    email: string;
    isExpired: boolean;
  };
}
export interface ResendResponse extends MessageResponse {}

export interface ConfirmResponse {
  data: {
    solution: string; // 'AM';
    type: string;
    state: string;
    hasBackToLogin: boolean;
  };
  version: string;
}

export type UserResponse = {
  data: IAccount & { organization: IOrganization };
};

export type UserPayload = {
  name: string;
  avatar: string;
  language: string;
  timezone: string;
  formatDate: string;
  isAutoLogout?: boolean;
  deviceGoogleAccount?: string;
};

export type OrganizationPayload = {
  updateTarget: number;

  organization?: string;
  type?: string;
  othersName?: string;

  country?: string;
  city?: string;
  state?: string;
  address?: string;
};

export type SearchUsersResponse = {
  data: {
    count: number;
    data: IUsers[];
    omsUsersCount?: number;
    ossUsersCount?: number;
  };
};

export type OrganizationUserInfoResponse = {
  data: IUsers;
};

export type OrganizationUserResponse = {
  data: {
    failed: {
      isDuplicated: boolean;
      requiredMissing: boolean;
      hasUnknownError: boolean;
      nfcFormatError: boolean;
    };
  };
};

type OrganizationLatestInfo = {
  hasAgreedToTerms: boolean;
};

export type OrganizationResponse = {
  data: {
    name: string;
    organizationType: string;
    country: string;
    city: string;
    state: string;
    address: string;
    phone: string;
    guid: string;
    latestInfoDto: OrganizationLatestInfo;
  };
  version: string;
};

export type DeleteUserPayload = {
  emails?: string[];
  transferredEmails?: string[];
  transferToId?: string;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

const USER_BATCH_SIZE = 40;

const ownerFirstSort = (a: IUsers, b: IUsers) => {
  if (a.oamRole === 'owner') {
    return -1;
  }
  if (b.oamRole === 'owner') {
    return 1;
  }
  return a.email.localeCompare(b.email);
};

const transformPayload = (payload: Record<string, any>, keyMap: Record<string, string>) =>
  Object.keys(payload).reduce((acc, key) => {
    acc[keyMap[key] ?? key] = payload[key];
    return acc;
  }, {} as Record<string, any>);

const rolePayloadKeyMap = { transferToId: 'targetOAMAccountId' };

export type UpdateOrgLatestInfoPayload = {
  //true if agree (only works when true)
  hasAgreedToTerms?: boolean;
};

export const userApi = api
  .enhanceEndpoints({
    // Used for caching and invalidating data
    addTagTypes: ['Account', 'Organization', 'User'],
  })
  .injectEndpoints({
    endpoints: (builder) => ({

      // 以下為新api
      signUpAccount: builder.mutation<SignUpResponse, SignUpRequest>({
        query: (body) => ({
          url: api_oam_auth_t1_sign_up,
          method: POST,
          body,
        }),
      }),

      signT2UpAccount: builder.mutation<SignUpResponse, SignUpRequest>({
        query: (body) => ({
          url: api_oam_auth_t2_sign_up,
          method: POST,
          body,
        }),
      }),

      verifyT1SetupEmailToken: builder.mutation<void, TokenPayload>({
        query: (body) => ({
          url: api_oam_auth_t1_setup_email_token_verify,
          method: POST,
          body,
        }),
      }),

      verifyT2SetupEmailToken: builder.mutation<void, TokenPayload>({
        query: (body) => ({
          url: api_oam_auth_t2_setup_email_token_verify,
          method: POST,
          body,
        }),
      }),

      verifyResetPasswordEmailToken: builder.mutation<void, TokenPayload>({
        query: (body) => ({
          url: api_oam_auth_reset_password_email_token_verify,
          method: POST,
          body,
        }),
      }),

      // 以下為舊有api
      resendRegister: builder.mutation<ResendResponse, EmailPayload>({
        query: (body) => ({
          url: api_user_register_send_confirm,
          method: POST,
          body,
        }),
      }),

      confirmRegister: builder.mutation<ConfirmResponse, TokenPayload>({
        query: (params) => ({
          url: api_user_register_confirm,
          method: POST,
          params,
        }),
      }),

      forgetPassword: builder.mutation<void, EmailPayload>({
        query: (body) => ({
          url: api_user_forgot_password,
          method: POST,
          body,
          responseHandler: (response: { text: () => any }) => response.text(),
        }),
      }),

      resetPassword: builder.mutation<void, PasswordPayload>({
        query: (body) => ({
          url: api_user_password_forget_confirm,
          method: POST,
          body,
          responseHandler: (response: { text: () => any }) => response.text(),
        }),
      }),

      getUserInfo: builder.query<UserResponse, { userRole: string }>({
        query: ({ userRole } = { userRole: '' }) => {
          console.log(
            '%c user+getUserInfo',
            'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
            'userRole',
            userRole,
          );
          return {
            url: `${getT1T2basePath(userRole)}/users/me`,

          };
        },
        providesTags: (result, error, arg) =>
          result ? [{ type: 'Account' }, { type: 'Organization' }] : [],
        async onQueryStarted(_body, { dispatch, queryFulfilled }) {
          try {
            const {
              data: {
                data: { organization, ...account },
              },
            } = await queryFulfilled;
            console.log(
              '%c user+getUser',
              'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
              'account',
              account,
              'organization',
              organization,
            );
            dispatch(setUserInfo(account));
            dispatch(setOrganization(organization));
          } catch (err) {
            console.log(
              '%c user+getUser+err',
              'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
              'err',
              err,
            );
          }
        },
      }),

      getT2Region: builder.query<any, void>({
        query: () => ({
          url: `${getT1T2basePath('T2')}/channel-partners/me`,
          method: 'GET',
        }),
      }),
      getLocations: builder.query<any, { userRole: string, region: string }>({
        query: ({ userRole, region }) => ({
          url: `/osc/commondata/regions/${region}/locations`,
          method: 'GET',
        }),
      }),

      updateUserInfo: builder.mutation<any, { userRole: string, body: any }>({
        query: ({ userRole, body }) => ({
          url: `${getT1T2basePath(userRole)}/users/me`,
          method: PATCH,
          body,
        }),
      }),

      changePassword: builder.mutation<void, { userRole: string, body: ChangePasswordPayload }>({
        query: ({ userRole, body }) => ({
          url: `${getT1T2basePath(userRole)}/users/me/change-password`,
          method: POST,
          body,
        }),
      }),

      deleteUserInfo: builder.mutation<{ status: number }, void>({
        query: () => ({
          url: `${getT1T2basePath('T2')}/users/me`,
          method: DELETE,
        }),
        transformResponse: (response: any, meta: any) => {
          return { status: meta?.response?.status };
        },
      }),
    }),
    overrideExisting: false,
  });

export const {
  useSignUpAccountMutation,
  useSignT2UpAccountMutation,
  useVerifyT1SetupEmailTokenMutation,
  useVerifyT2SetupEmailTokenMutation,
  useVerifyResetPasswordEmailTokenMutation,
  //user
  useResendRegisterMutation,
  useForgetPasswordMutation,
  useResetPasswordMutation,
  useLazyGetUserInfoQuery,
  useConfirmRegisterMutation,
  useLazyGetT2RegionQuery,
  useLazyGetLocationsQuery,
  useUpdateUserInfoMutation,
  useDeleteUserInfoMutation,
  useChangePasswordMutation,
} = userApi;

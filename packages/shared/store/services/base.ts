import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  createApi,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';
import type { ReduxState } from '../index';
import { refreshToken, setAccessToken, clearAuthInfo } from '../actions';
import { api_oam_auth_exchange_token } from '../../utils/apis';
import { ExchangeTokenResponse } from '../../utils/types';
import { API_UNAUTHORIZED_EVENT, dispatchErrorEvent } from '../../utils/events';

enum method {
  GET = 'GET',
  POST = 'POST',
  PATCH = 'PATCH',
  PUT = 'PUT',
  DELETE = 'DELETE',
}

export const { GET, POST, PATCH, PUT, DELETE } = method;

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  prepareHeaders: (headers, { getState }) => {
    // By default, if we have a token in the store, let's use that for authenticated requests
    const { auth: { accessToken } = { accessToken: '' } } = getState() as ReduxState;

    console.log({ accessToken, headers });
    if (accessToken) {
      headers.set('authorization', `Bearer ${accessToken}`);
    }
    return headers;
  },
});
const baseQueryWithAuthError: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> =
  async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);
    
    if (result.data && typeof result.data === 'object' && 'code' in result.data) {
      const responseData = result.data as any;
      
      if (responseData.code === 'USER_DELETED') {
        await api.dispatch(clearAuthInfo());
        localStorage.removeItem('persist:oam');
        localStorage.removeItem('access_token');
        window.location.href = '/auth/signIn';
      
        return {
          error: {
            status: 403,
            statusText: 'Forbidden',
            data: 'User deleted',
          } as FetchBaseQueryError,
        };
      }
    }
    
    // const token = useSelector(selectAccessToken);
    // if (result.error && result.error.status === 404) {
    //   return { data: result.error };
    // }
    console.log(result.error);
    if (result.error && result.error.status === 401) {
      // if (refreshResult) result = await baseQuery(args, api, extraOptions)
      dispatchErrorEvent(result.error, API_UNAUTHORIZED_EVENT);

      const url = `${process.env.NEXT_PUBLIC_API_URL}/osc/auth/refresh-token`;

      const state = api.getState() as ReduxState;
      const { auth: { refreshToken } } = state;
      const refreshResult = await baseQuery(
        {
          url,
          method: POST,
          body: {
            refreshToken,
          },
        },
        api,
        extraOptions,
      );
      if (refreshResult.data) {
        // store the new token in the store or wherever you keep it
        // await api.dispatch(refreshToken(refreshResult.data as ExchangeTokenResponse));

        await api.dispatch(setAccessToken((refreshResult.data as any).data.accessToken));
        result = await baseQuery(
          (args as FetchArgs).body
            ? {
                ...(args as FetchArgs),
                body: {
                  ...(args as FetchArgs).body,
                  csrfToken: (refreshResult.data as ExchangeTokenResponse).data.data.token,
                },
              }
            : args,
          api,
          {
            extraOptions,
          },
        );
      } else {
        localStorage.removeItem('persist:oam');
        localStorage.removeItem('access_token');
        // 你可以根據實際登入頁路徑調整
        window.location.href = '/auth/signIn';
      }

    }
    return result;
  };

// initialize an empty api service that we'll inject endpoints into later as needed
export const api = createApi({
  baseQuery: baseQueryWithAuthError,
  endpoints: () => ({}),
});

import { api, GET } from './base';
import { getT1T2basePath } from '../../utils/apis';

export const uiSettingApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getUiPreferences: builder.query<any, { userRole: string }>({
      query: ({ userRole }) => ({
        url: `${getT1T2basePath(userRole)}/ui-preferences/me`,
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log(
            '%c uiSettingApi+getCurrencies+onQueryStarted : ',
            'color:#090;font-family:system-ui;font-size:1rem;font-weight:bold',
            'data',
            data
          );
        } catch (err) {
          console.error('getCurrencies error:', err);
        }
      },
    }),
    getDashboardOrderPreferences: builder.query<any, { userRole: string }>({
      query: ({ userRole }) => ({
        url: `${getT1T2basePath(userRole)}/ui-preference/components/me/order`,
        method: 'GET',
      }),
      refetchOnMountOrArgChange: 1,
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getOrderPreferences error:', err);
        }
      },
    }),
    putDashboardOrderPreferences: builder.mutation<any, { userRole: string, body: any }>({
      query: ({ userRole, body }) => ({
        url: `${getT1T2basePath(userRole)}/ui-preference/components/me/order`,
        method: 'PUT',
        body,
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('updateDashboardOrderPreferences error:', err);
        }
      },
    }),
  }),
});

export const {
  useGetUiPreferencesQuery,
  useGetDashboardOrderPreferencesQuery,
  usePutDashboardOrderPreferencesMutation,
} = uiSettingApi;

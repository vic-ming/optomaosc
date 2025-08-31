import { api, GET } from './base';
import { getT1T2basePath } from '../../utils/apis';

export const SettingServices = api
  .enhanceEndpoints({
    addTagTypes: ['Setting'],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getSettingInfo: builder.query({
        query: () => ({
          url: `${getT1T2basePath('T2')}/channel-partners/me`,
          method: 'GET',
        }),
        providesTags: ['Setting'],
        async onQueryStarted(_, { queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;
            return data;
          } catch (err) {
            console.error('getEUOOverview error:', err);
          }
        },
      }),

      updateSetting: builder.mutation<any, { body: any }>({
        query: ({ body }) => ({
          url: `${getT1T2basePath('T2')}/channel-partners/me`,
          method: 'PATCH',
          body,
        }),
        invalidatesTags: ['Setting'],
      }),

    }),
  });

export const {
  useGetSettingInfoQuery,
  useUpdateSettingMutation,
} = SettingServices;

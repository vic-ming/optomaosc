import { api, GET } from './base';
import { getT1T2basePath } from '../../utils/apis';

export const ChannelPartnersServices = api.injectEndpoints({
  endpoints: (builder) => ({
    getChannelPartnersOverview: builder.query<any, { userRole: string }>({
      query: ({ userRole }) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/overall`,
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('getChannelPartnersOverview data:', data);
        } catch (err) {
          console.error('getChannelPartnersOverview error:', err);
        }
      },
    }),
    getChannelPartners: builder.query<any, { userRole: string }>({
      query: ({ userRole }) => ({
          url: `${getT1T2basePath(userRole)}/channel-partners/with-sub`,
          method: 'GET',
        }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          //console.log('getChannelPartners', data);
        } catch (err) {
          console.error('getChannelPartners error:', err);
        }
      },
    }),
    getChannelPartnersErpList: builder.query<any, {userRole: string, keyword?: string}>({
      query: ({userRole, keyword }) => {
        const params = new URLSearchParams();
        if (keyword) {
          params.append('keyword', keyword);
        }
        return {
          url: `${getT1T2basePath(userRole)}/channel-partners/erp?${params.toString()}`,
          method: 'GET',
        };
      },
    }),
    getChannelPartnersErpInfo: builder.mutation<any, {userRole:string, id: string }>({
      query: ({userRole, id }) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/erp/${id}`,
        method: 'GET',
      }),
    }),
    getChannelPartnersSalesList: builder.query<any, {userRole: string, keyword?: string}>({
      query: ({userRole, keyword }) => {
        const params = new URLSearchParams();
        if (keyword) {
          params.append('keyword', keyword);
        }
        return {
          url: `${getT1T2basePath(userRole)}/channel-partners/salers?${params.toString()}`,
          method: 'GET',
        };
      },
    }),
    addChannelPartner: builder.mutation<any, {userRole:string, body: any }>({
      query: ({userRole,body}) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners`,
        method: 'POST',
        body,
      }),
    }),
    getEUOOverview: builder.query<any, {userRole:string, channelPartnerId: string; }>({
      query: ({userRole, channelPartnerId }) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/${channelPartnerId}/end-user-orgs/overall`,
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getEUOOverview error:', err);
        }
      },
    }),
    getEndUserOrgsWithSub: builder.query<any, {
      userRole:string,
      channelPartnerId: string;
      keyword?: string;
    }>({
      query: ({userRole, channelPartnerId, keyword }) => {
        const params = new URLSearchParams();
        if (keyword) {
          params.append('keyword', keyword);
        }
        return {
          url: `${getT1T2basePath(userRole)}/channel-partners/${channelPartnerId}/end-user-orgs/with-sub?${params.toString()}`,
          method: 'GET',
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // console.log('getEndUserOrgsWithSub', data);
        } catch (err) {
          console.error('getEndUserOrgsWithSub error:', err);
        }
      },
    }),
    getChannelPartnersProfile: builder.query<any, { userRole:string, channelPartnerId: string; }>({
      query: ({ userRole, channelPartnerId }) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/${channelPartnerId}`,
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getChannelPartnersProfile error:', err);
        }
      },
    }),
    updateChannelPartnersProfile: builder.mutation<any, {userRole:string,channelPartnerId: string; body: any }>({
      query: ({userRole, channelPartnerId, body }) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/${channelPartnerId}`,
        method: 'PATCH',
        body,
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // console.log('updateChannelPartnersProfile success:', data);
        } catch (err) {
          console.error('updateChannelPartnersProfile error:', err);
        }
      },
    }),
    updateCurrentChannelPartner: builder.mutation<any, {userRole: string, body: {
      type?: string;
      otherType?: string;
      locationCode?: string;
      state?: string;
      city?: string;
      address?: string;
      phone?: string;
      email?: string;
      website?: string;
    }}>({
      query: ({userRole, body}) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/me`,
        method: 'PATCH',
        body,
      }),
    }),
    changeChannelPartnerAdmin: builder.mutation<any, {
      userRole: string;
      channelPartnerId: string;
      body: {
        name: string;
        email: string;
        comment?: string;
      };
    }>({
      query: ({ userRole, channelPartnerId, body }) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/${channelPartnerId}/admin/change`,
        method: 'POST',
        body,
      }),
    }),
    getChannelPartnersAdmin: builder.query<any, { userRole: string, channelPartnerId: string }>({
      query: ({ userRole, channelPartnerId }) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/${channelPartnerId}/admin`,
        method: 'GET',
      }),
    }),
  }),
});

export const {
  useGetChannelPartnersQuery,
  useGetChannelPartnersOverviewQuery,
  useGetChannelPartnersErpListQuery,
  useGetChannelPartnersSalesListQuery,
  useGetChannelPartnersErpInfoMutation,
  useAddChannelPartnerMutation,
  useGetEndUserOrgsWithSubQuery,
  useGetEUOOverviewQuery,
  useGetChannelPartnersProfileQuery,
  useUpdateChannelPartnersProfileMutation,
  useUpdateCurrentChannelPartnerMutation,
  useChangeChannelPartnerAdminMutation,
  useGetChannelPartnersAdminQuery,
} = ChannelPartnersServices;

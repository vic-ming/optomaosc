import { api, GET } from './base';
import { getT1T2basePath } from '../../utils/apis';

export const UserLevelServices = api.injectEndpoints({
  endpoints: (builder) => ({
    getUserList: builder.query({
      query: () => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/users`,
        method: 'GET',
        params: {
          page: 1,
          pageSize: 10,
          keyword: '',
        },
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getUserList error:', err);
        }
      },
    }),

    postAddUser: builder.mutation<any, { body: any }>({
      query: ({ body }) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/users`,
        method: 'POST',
        body,
      }),
    }),

    updateAddUser: builder.mutation<any, { body: any, id: any }>({
      query: ({ body, id }) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/users/${id}`,
        method: 'PATCH',
        body,
      }),
    }),

    deleteUser: builder.mutation<any, { ids: any }>({
      query: ({ ids }) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/users/batch`,
        method: 'DELETE',
        body: {
          ids,
        },
      }),
    }),

    postSetAdminUser: builder.mutation<any, { id: any }>({
      query: ({ id }) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/admin/${id}/change`,
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useGetUserListQuery,
  usePostAddUserMutation,
  useUpdateAddUserMutation,
  useDeleteUserMutation,
  usePostSetAdminUserMutation,
} = UserLevelServices;

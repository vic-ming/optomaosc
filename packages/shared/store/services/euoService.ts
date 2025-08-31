import { api, GET } from './base';
import { getT1T2basePath } from '../../utils/apis';

export const EuoServices = api.injectEndpoints({
  endpoints: (builder) => ({
    getMyEUOOverview: builder.query<any, { userRole: string }>({
      query: ({ userRole }) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/me/end-user-orgs/overall`,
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

    getMyEndUserOrgsWithSub: builder.query<any, { userRole: string }>({
      query: ({ userRole }) => ({
        url: `${getT1T2basePath(userRole)}/channel-partners/me/end-user-orgs/with-sub`,
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getEndUserOrgsWithSub error:', err);
        }
      },
    }),

    postCreateEndUserOrg: builder.mutation<any, { body: any }>({
      query: ({ body }) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/end-user-orgs`,
        method: 'POST',
        body,
      }),
    }),

    postCreateOrder: builder.mutation<any, { euoId: string; body: any }>({
      query: ({ euoId, body }) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/end-user-orgs/${euoId}/orders`,
        method: 'POST',
        body,
      }),
    }),

    getOrderById: builder.query<any, { orderId: string }>({
      query: ({ orderId }) => ({
        url: `${getT1T2basePath('T2')}/orders/${orderId}`,
        method: 'GET',
      }),
    }),

    getEuoProducts: builder.query<any, { euoId: string }>({
      query: ({ euoId }) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/end-user-orgs/${euoId}/products`,
        method: 'GET',
      }),
    }),

    getEuoProductInvoicesAll: builder.query<any, string>({
      query: (orderId) => ({
        url: `${getT1T2basePath('T2')}/orders/${orderId}/invoices-all`,
        method: 'GET',
      }),
    }),

    getMyEndUserOrgsIdWithSub: builder.query({
      query: (id) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/end-user-orgs/${id}/with-sub`,
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getEndUserOrgsWithSub error:', err);
        }
      },
    }),
    patchUpdateEndUserOrgId: builder.mutation<any, { id: any; body: any }>({
      query: ({ id, body }) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/end-user-orgs/${id}`,
        method: 'PATCH',
        body,
      }),
    }),

    getEndUserOrgsIdOmsInvoices: builder.query({
      query: (id) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/end-user-orgs/${id}/invoices-oms`,
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getEndUserOrgsWithSub error:', err);
        }
      },
    }),

    getEndUserOrgsIdOssInvoices: builder.query({
      query: (id) => ({
        url: `${getT1T2basePath('T2')}/channel-partners/me/end-user-orgs/${id}/invoices-oss`,
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getEndUserOrgsWithSub error:', err);
        }
      },
    }),

    postSendOssInvoiceEmail: builder.mutation<any, { invoiceId: string }>({
      query: ({ invoiceId }) => ({
        url: `${getT1T2basePath('T2')}/invoices-oss/${invoiceId}/send-email`,
        method: 'POST',
        body: {},
      }),
    }),

    postSendOmsInvoiceEmail: builder.mutation<any, { invoiceId: string }>({
      query: ({ invoiceId }) => ({
        url: `${getT1T2basePath('T2')}/invoices-oms/${invoiceId}/send-email`,
        method: 'POST',
        body: {},
      }),
    }),

  }),
});

export const {
  useGetMyEndUserOrgsWithSubQuery,
  useGetMyEUOOverviewQuery,
  usePostCreateEndUserOrgMutation,
  usePostCreateOrderMutation,
  useLazyGetOrderByIdQuery,
  useLazyGetEuoProductsQuery,
  useGetEuoProductInvoicesAllQuery,
  useGetMyEndUserOrgsIdWithSubQuery,
  usePatchUpdateEndUserOrgIdMutation,
  useGetEndUserOrgsIdOmsInvoicesQuery,
  useGetEndUserOrgsIdOssInvoicesQuery,
  usePostSendOssInvoiceEmailMutation,
  usePostSendOmsInvoiceEmailMutation,
} = EuoServices;



// 使用上傳的檔案 URL 調用 Dashboard PDF API (T1)
export async function callDashboardPdfT1(fileUrl: string) {
  const raw = localStorage.getItem('persist:oam');
  let accessToken = localStorage.getItem('access_token');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const auth = JSON.parse(parsed.auth);
      accessToken = auth.accessToken;
    } catch (e) {
      console.error('Failed to parse access token from persist:oam', e);
    }
  }
  
  const url = `${process.env.NEXT_PUBLIC_API_URL}/osc-t1/dashboard/pdf`;
  const bearerToken = `Bearer ${accessToken}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': bearerToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fileUrl,
    }),
  });
  
  if (response.status === 401) {
    localStorage.removeItem('persist:oam');
    localStorage.removeItem('access_token');
    window.location.href = '/auth/signIn';
    return null;
  }
  
  if (!response.ok) {
    console.error('Failed to call dashboard PDF T1:', response.status, response.statusText);
    return null;
  }
  
  return await response.json();
}

// 使用上傳的檔案 URL 調用 Dashboard PDF API (T2)
export async function callDashboardPdfT2(fileUrl: string) {
  const raw = localStorage.getItem('persist:oam');
  let accessToken = localStorage.getItem('access_token');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const auth = JSON.parse(parsed.auth);
      accessToken = auth.accessToken;
    } catch (e) {
      console.error('Failed to parse access token from persist:oam', e);
    }
  }
  
  const url = `${process.env.NEXT_PUBLIC_API_URL}/osc-t2/dashboard/pdf`;
  const bearerToken = `Bearer ${accessToken}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': bearerToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fileUrl,
    }),
  });
  
  if (response.status === 401) {
    localStorage.removeItem('persist:oam');
    localStorage.removeItem('access_token');
    window.location.href = '/auth/signIn';
    return null;
  }
  
  if (!response.ok) {
    console.error('Failed to call dashboard PDF T2:', response.status, response.statusText);
    return null;
  }
  
  return await response.json();
}

// 使用上傳的檔案 URL 調用 End User Org Orders API
export async function callEndUserOrgOrders(id: string, fileUrl: string) {
  const raw = localStorage.getItem('persist:oam');
  let accessToken = localStorage.getItem('access_token');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const auth = JSON.parse(parsed.auth);
      accessToken = auth.accessToken;
    } catch (e) {
      console.error('Failed to parse access token from persist:oam', e);
    }
  }
  
  const url = `${process.env.NEXT_PUBLIC_API_URL}/osc-t2/channel-partners/me/end-user-orgs/${id}/orders`;
  const bearerToken = `Bearer ${accessToken}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': bearerToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fileUrl,
    }),
  });
  
  if (response.status === 401) {
    localStorage.removeItem('persist:oam');
    localStorage.removeItem('access_token');
    window.location.href = '/auth/signIn';
    return null;
  }
  
  if (!response.ok) {
    console.error('Failed to call end user org orders:', response.status, response.statusText);
    return null;
  }
  
  return await response.json();
}
export async function getFilesUrl({
  id,
  userRole,
  accessToken,
}: { id: string; userRole: string; accessToken: string }) {
  const url = `${getT1T2basePath(userRole)}/files/${id}/download`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      console.error(
        'Failed to fetch OSS Invoice PDF:',
        response.status,
        response.statusText
      );
      return null;
    }

    const result = await response.json();
    return result?.data?.url || 'BE Error';
  } catch (error) {
    console.error('Error fetching file URL:', error);
    return null;
  }
}






// 取得 OSS Invoice PDF 檢視 URL
export async function getOssInvoicePdfUrl({ id, userRole }: { id: string; userRole: string }) {
  const url = `${getT1T2basePath(userRole)}/invoices-oss/${id}/pdf`;
  const raw = localStorage.getItem('persist:oam');
  let accessToken = localStorage.getItem('access_token');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const auth = JSON.parse(parsed.auth);
      accessToken = auth.accessToken;
    } catch (e) {
      console.error('Failed to parse access token from persist:oam', e);
    }
  }
  const bearerToken = `Bearer ${accessToken}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: bearerToken,
      'Content-Type': 'application/json',
    },
  });
  if (response.status === 401) {
    localStorage.removeItem('persist:oam');
    localStorage.removeItem('access_token');
    window.location.href = '/auth/signIn';
    return null;
  }
  if (!response.ok) {
    console.error('Failed to fetch OSS Invoice PDF:', response.status, response.statusText);
    return null;
  }
  const result = await response.json();
  return result?.data?.url || "BE Error";
}

// 取得 OMS Invoice PDF 檢視 URL
export async function getOmsInvoicePdfUrl({ id, userRole }: { id: string; userRole: string }) {
  const url = `${getT1T2basePath(userRole)}/invoices-oms/${id}/pdf`;
  const raw = localStorage.getItem('persist:oam');
  let accessToken = localStorage.getItem('access_token');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const auth = JSON.parse(parsed.auth);
      accessToken = auth.accessToken;
    } catch (e) {
      console.error('Failed to parse access token from persist:oam', e);
    }
  }
  const bearerToken = `Bearer ${accessToken}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: bearerToken,
      'Content-Type': 'application/json',
    },
  });
  if (response.status === 401) {
    localStorage.removeItem('persist:oam');
    localStorage.removeItem('access_token');
    window.location.href = '/auth/signIn';
    return null;
  }
  if (!response.ok) {
    console.error('Failed to fetch OMS Invoice PDF:', response.status, response.statusText);
    return null;
  }
  const result = await response.json();
  return result?.data?.url || "BE Error";
}

// 取得 ALL Invoices PDF 檢視 URL
export async function getOrderAllInvoicesPdfUrl({ id, userRole }: { id: string; userRole: string }) {
  const url = `${getT1T2basePath(userRole)}/orders/${id}/invoices-all/pdf`;
  const raw = localStorage.getItem('persist:oam');
  let accessToken = localStorage.getItem('access_token');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const auth = JSON.parse(parsed.auth);
      accessToken = auth.accessToken;
    } catch (e) {
      console.error('Failed to parse access token from persist:oam', e);
    }
  }
  const bearerToken = `Bearer ${accessToken}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: bearerToken,
      'Content-Type': 'application/json',
    },
  });
  if (response.status === 401) {
    localStorage.removeItem('persist:oam');
    localStorage.removeItem('access_token');
    window.location.href = '/auth/signIn';
    return null;
  }
  if (!response.ok) {
    console.error('Failed to fetch ALL Invoices PDF:', response.status, response.statusText);
    return null;
  }
  const result = await response.json();
  return result?.data?.url || "BE Error";
}

import { api, GET } from './base';
const domain = process.env.NEXT_PUBLIC_API_URL; // ✅ 替代 getT1T2basePath

export const OamPurchaseService = api.injectEndpoints({
  endpoints: (builder:any) => ({
    getOamProducts: builder.query({
      query: () => ({
        url: `${domain}/web/organization/me/products`,
        method: 'GET',
      }),
    }),
    getOrderById: builder.query({
      query: ({ orderId }: { orderId: string }) => ({
        url: `${domain}/web/organization/me/orders/${orderId}`,
        method: 'GET',
      }),
    }),

    postCreateOrder: builder.mutation({
      query: (body: any) => ({
        url: `${domain}/web/organization/me/orders`,
        method: 'POST',
        body: body,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    postOrderIdCancel: builder.query({
      query: ({ orderId }: { orderId: string }) => ({
        url: `${domain}/web/organization/me/${orderId}/orders`,
        method: 'GET',
      }),
    }),
    //Invoices
    getOrderIdInvoicesAll: builder.query({
      query: (id: string) => ({
        url: `${domain}/web/organization/me/order/${id}/invoices-all`,
        method: 'GET',
      }),
      async onQueryStarted(_: any, { queryFulfilled }: { queryFulfilled: any }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getEndUserOrgsWithSub error:', err);
        }
      },
    }),

    getMyOmsInvoices: builder.query({
      query: () => ({
        url: `${domain}/web/organization/me/invoices-oms`,
        method: 'GET',
      }),
      async onQueryStarted(_: any, { queryFulfilled }: { queryFulfilled: any }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getMyOmsInvoices error:', err);
        }
      },
    }),

    getMyOssInvoices: builder.query({
      query: () => ({
        url: `${domain}/web/organization/me/invoices-oss`,
        method: 'GET',
      }),
      async onQueryStarted(_: any, { queryFulfilled }: { queryFulfilled: any }) {
        try {
          const { data } = await queryFulfilled;
        } catch (err) {
          console.error('getMyOssInvoices error:', err);
        }
      },
    }),
  }),
});

export const {
  usePostCreateOrderMutation,
  useLazyGetOrderByIdQuery,
  useLazyGetOamProductsQuery,
  useGetMyOmsInvoicesQuery,
  useGetMyOssInvoicesQuery,
  useGetOrderIdInvoicesAllQuery,
} = OamPurchaseService;

export async function getOssInvoicePdfUrl({ id }: { id: string }) {
  const url = `${domain}/web/invoices-oss`;
  const token = extractAccessToken();
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handlePdfResponse(response, 'OSS Invoice');
}

export async function getOmsInvoicePdfUrl({ id }: { id: string }) {
  const url = `${domain}/web/invoices-oms`;
  const token = extractAccessToken();
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handlePdfResponse(response, 'OMS Invoice');
}

export async function getOrderAllInvoicesPdfUrl({ id }: { id: string }) {
  const url = `${domain}/web/orders/${id}/invoices-all`;
  const token = extractAccessToken();
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handlePdfResponse(response, 'All Invoices');
}

// Helper: 擷取 token
function extractAccessToken() {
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
  return accessToken || '';
}

// Helper: 處理 PDF 回傳
async function handlePdfResponse(response: Response, label: string) {
  if (response.status === 401) {
    localStorage.removeItem('persist:oam');
    localStorage.removeItem('access_token');
    window.location.href = '/auth/signIn';
    return;
  }
  if (!response.ok) {
    console.error(`Failed to fetch ${label} PDF:`, response.status, response.statusText);
    return;
  }
  const blob = await response.blob();
  return window.URL.createObjectURL(blob);
}

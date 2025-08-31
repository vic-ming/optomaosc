import { api, GET } from './base';
import { getT1T2basePath } from '../../utils/apis';

export const dashboardApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardData: builder.query<any, {
      userRole: string,
      dateStart: string,
      dateEnd: string
    }>({
      query: ({ userRole, dateStart, dateEnd }) => ({
        url: `${getT1T2basePath(userRole)}/dashboard?dateStart=${dateStart}&dateEnd=${dateEnd}`,
        method: GET,
      }),
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          return data;
        } catch (err) {
          console.error('getDashboardData error:', err);
        }
      },
    }),
  }),
});
interface DownloadDashboardPdfParams {
  userRole: string;
  title: string;
  dateRange: string;
  region: string;
  copyRight: string;
  presignedKey: string;
}

export async function downloadDashboardPdf({
  userRole,
  title = 'Optoma Solutions Center Dashboard Report',
  dateRange,
  region,
  copyRight = '© Copyright 2021-2025 Optoma',
  presignedKey,
}: DownloadDashboardPdfParams): Promise<void> {
  const baseUrl = `${getT1T2basePath(userRole)}/dashboard/pdf`;

  // 取得 access token
  const raw = localStorage.getItem('persist:oam');
  let accessToken = localStorage.getItem('access_token'); // fallback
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
  const requestBody = { title, dateRange, region, copyRight, presignedKey };

  try {
    // 取得 PDF 預簽名 URL
    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': bearerToken,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('Failed to get PDF download URL:', error);
      throw new Error(error.message || 'Failed to get PDF download URL');
    }

    const result = await response.json();
    const pdfUrl = result.data?.url;
    if (!pdfUrl) throw new Error('No download URL found in the response');

    // 下載檔案
    const fileResponse = await fetch(pdfUrl);
    if (!fileResponse.ok) throw new Error('Failed to download PDF');

    const blob = await fileResponse.blob();
    const blobUrl = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `${title}.pdf`; // 自訂檔名
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(blobUrl);

  } catch (error) {
    console.error('Error downloading PDF:', error);
    throw error;
  }
}


export async function downloadDashboardCsv({
  userRole,
  dateStart,
  dateEnd,
}: {
  userRole: string;
  dateStart: string; // e.g., "2025-01-01T00:00:00Z"
  dateEnd: string; // e.g., "2025-03-31T23:59:59Z"
}) {
  const url = `${getT1T2basePath(userRole)}/dashboard/csv`;

  const raw = localStorage.getItem('persist:oam');
  let accessToken = localStorage.getItem('access_token'); // fallback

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

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': bearerToken,
      },
      body: JSON.stringify({
        dateStart,
        dateEnd,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('Failed to get CSV download URL:', error);
      throw new Error(error.message || 'Failed to get CSV download URL');
    }

    const result = await response.json();
    
    if (result.data?.url) {
      // Create a temporary link to trigger the download
      const link = document.createElement('a');
      link.href = result.data.url;
      link.download = `dashboard-${dateStart.slice(0, 10)}-to-${dateEnd.slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      throw new Error('No download URL found in the response');
    }
  } catch (error) {
    console.error('Error downloading CSV:', error);
    throw error;
  }
}

export const {
  useGetDashboardDataQuery,
} = dashboardApi;

import { api, GET } from './base';
import { api_common_regions, api_common_locations, api_common_currencies, api_common_timezones, api_common_languages } from '../../utils/apis';
import { getT1T2basePath } from '../../utils/apis';

interface RegionsResponse {
  data: {
    code: string;
    name: string;
  }[];
}

interface LocationsResponse {
  data: {
    code: string;
    name: string;
  }[];
}

interface LanguageItem {
  code: string;
  name: string;
}

interface LanguagesResponse {
  data: LanguageItem[];
}

interface TransformedLanguagesResponse {
  data: {
    label: string;
    value: string;
  }[];
}

export const commonApi = api
  .enhanceEndpoints({
    addTagTypes: ['Common'],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      regions: builder.query<RegionsResponse, void>({
        query: () => ({
          url: '/osc/commondata/regions',
          method: GET,
        }),
        providesTags: ['Common'],
      }),
      locations: builder.mutation<LocationsResponse, { regionCode: string }>({
        query: (body) => ({
          url: `/osc/commondata/locations?regionCode=${body.regionCode}`,
          method: GET,
        }),
        invalidatesTags: ['Common'],
      }),
      currencies: builder.query<any, void>({
        query: () => ({
          url: '/osc/commondata/currencies',
          method: 'GET',
        }),
        async onQueryStarted(_, { queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;
          } catch (err) {
            console.error('getCurrencies error:', err);
          }
        },
      }),
      timezones: builder.query<any, void>({
        query: () => ({
          url: '/osc/commondata/timezones',
          method: 'GET',
        }),
        async onQueryStarted(_, { queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;
          } catch (err) {
            console.error('getCurrencies error:', err);
          }
        },
      }),
      languages: builder.query<TransformedLanguagesResponse, void>({
        query: () => ({
          url: '/osc/commondata/languages',
          method: GET,
        }),
        transformResponse: (response: LanguagesResponse): TransformedLanguagesResponse => ({
          data: response.data.map(lang => ({
            label: lang.name,
            value: lang.code
          }))
        }),
        providesTags: ['Common'],
      }),
    }),
  });

interface GeneratePresignedUrlParams {
  fileName: string;
  fileType: string;
  fileSize?: number;
  customMeta?: any;
  fileFolder: "order-attachment" | "temp";
  userRole: string;
}
// 生成預簽名 URL 用於檔案上傳
export async function generatePresignedUrl(params: GeneratePresignedUrlParams) {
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
  
  const url = `${getT1T2basePath(params.userRole)}/files/generate-presigned-url`;
  const bearerToken = `Bearer ${accessToken}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': bearerToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fileFolder: params.fileFolder,
      contentType: params.fileType,
      originalName: params.fileName,
      fileSize: params.fileSize || 0,
      customMeta: params.customMeta || {}
    }),
  });
  
  if (response.status === 401) {
    localStorage.removeItem('persist:oam');
    localStorage.removeItem('access_token');
    window.location.href = '/auth/signIn';
    return null;
  }
  
  if (!response.ok) {
    console.error('Failed to generate presigned URL:', response.status, response.statusText);
    return null;
  }
  
  return await response.json();
}

// 使用 files/upload API 上傳檔案
export async function uploadFileWithPresignedUrl(presignedUrl: string, file: File) {
  try {
    console.log(
      '%c uploadFileWithPresignedUrl',
      'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
      'presignedUrl',
      presignedUrl,
      "file",
      file
    );
    const response = await fetch(presignedUrl, {
      method: 'PUT',
      body: file,
    });
    
    if (response.ok) {
      return true;
    }
    return false;
  } catch (error) {
    console.error('Failed to upload file with presigned URL:', error);
    return false;
  }
}

// 完整的檔案上傳流程
export async function generatePresignedKeyAndUploadFile(params: GeneratePresignedUrlParams, file: File) {
  try {
    // 1. 生成預簽名 URL
    const presignedData = await generatePresignedUrl(params);
    if (!presignedData) {
      alert('Failed to generate presigned URL');
    }
    console.log(
      '%c generatePresignedKeyAndUploadFile',
      'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
      'presignedData',
      presignedData,
    );
    // 2. 上傳檔案
    const uploadSuccess = await uploadFileWithPresignedUrl(presignedData?.data?.presignedUrl, file);
    if (!uploadSuccess) {
      alert('Failed to upload file');
    }
    
    // 3. 返回完整 presignedData 物件
    return presignedData?.data;
  } catch (error) {
    console.error('Upload file flow error:', error);
    return null;
  }
}

export const {
  useRegionsQuery,
  useLocationsMutation,
  useCurrenciesQuery,
  useTimezonesQuery,
  useLanguagesQuery,
} = commonApi;

import {
  api_notification_flag,
  api_notification_flag_for_OMS_trial_extension,
  api_notification_flag_for_OSS_trial_extension,
  api_OMS_license_notification,
  api_OSS_license_notification,
} from '../../utils/apis';
import type { NotificationState } from '../slices/notification';
import { api, GET, POST } from './base';

interface BaseResponse {
  version: string;
  error?: string;
}

interface NotificationFlagResponse extends BaseResponse {
  data: NotificationState['notificationFlag'];
}

interface OMSTrialExtensionNotificationFlagResponse extends BaseResponse {
  data: NotificationState['omsTrialExtensionNotification'];
}

interface OSSTrialExtensionNotificationFlagResponse extends BaseResponse {
  data: NotificationState['ossTrialExtensionNotification'];
}

interface OMSLicenseNotificationResponse extends BaseResponse {
  data: NotificationState['omsLicenseNotification'];
}

interface OSSLicenseNotificationResponse extends BaseResponse {
  data: NotificationState['ossLicenseNotification'];
}

interface UpdateNotificationFlagResponse extends BaseResponse {
  data: string;
}

interface UpsertNotificationFlagRequest {
  key: string;
}

interface UpdateTrialExtensionRequest {
  isAgreed: boolean;
}

enum NotificationTags {
  Notification = 'Notification',
  OMSTrialExtension = 'OMS-Trial-Extension-Notification',
  OSSTrialExtension = 'OSS-Trial-Extension-Notification',
  OMSLicenseNotification = 'OMS-License-Notification',
  OSSLicenseNotification = 'OSS-License-Notification',
}

export const notificationApi = api
  .enhanceEndpoints({
    addTagTypes: Object.values(NotificationTags),
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getNotificationFlag: builder.query<NotificationFlagResponse, void>({
        query: () => ({
          url: api_notification_flag,
          method: GET,
        }),
        providesTags: [NotificationTags.Notification],
      }),
      upsertNotificationFlag: builder.mutation<
        UpdateNotificationFlagResponse,
        UpsertNotificationFlagRequest
      >({
        query: (body) => ({
          url: api_notification_flag,
          method: POST,
          body,
        }),
        invalidatesTags: [NotificationTags.Notification],
      }),
      getOMSTrialExtensionNotificationFlag: builder.query<
        OMSTrialExtensionNotificationFlagResponse,
        void
      >({
        query: () => ({
          url: api_notification_flag_for_OMS_trial_extension,
          method: GET,
        }),
        providesTags: [NotificationTags.OMSTrialExtension],
      }),
      updateOMSTrialExtensionNotificationFlag: builder.mutation<
        UpdateNotificationFlagResponse,
        UpdateTrialExtensionRequest
      >({
        query: (body) => ({
          url: api_notification_flag_for_OMS_trial_extension,
          method: POST,
          body,
        }),
        invalidatesTags: [NotificationTags.OMSTrialExtension],
      }),
      getOSSTrialExtensionNotificationFlag: builder.query<
        OSSTrialExtensionNotificationFlagResponse,
        void
      >({
        query: () => ({
          url: api_notification_flag_for_OSS_trial_extension,
          method: GET,
        }),
        providesTags: [NotificationTags.OSSTrialExtension],
      }),
      updateOSSTrialExtensionNotificationFlag: builder.mutation<
        UpdateNotificationFlagResponse,
        UpdateTrialExtensionRequest
      >({
        query: (body) => ({
          url: api_notification_flag_for_OSS_trial_extension,
          method: POST,
          body,
        }),
        invalidatesTags: [NotificationTags.OSSTrialExtension],
      }),
      getOMSlicenseNotification: builder.query<OMSLicenseNotificationResponse, void>({
        query: () => ({
          url: api_OMS_license_notification,
          method: GET,
        }),
        providesTags: [NotificationTags.OMSLicenseNotification],
      }),
      getOSSlicenseNotification: builder.query<OSSLicenseNotificationResponse, void>({
        query: () => ({
          url: api_OSS_license_notification,
          method: GET,
        }),
        providesTags: [NotificationTags.OSSLicenseNotification],
      }),
    }),
  });

export const {
  useLazyGetNotificationFlagQuery,
  useUpsertNotificationFlagMutation,
  useLazyGetOMSTrialExtensionNotificationFlagQuery,
  useUpdateOMSTrialExtensionNotificationFlagMutation,
  useLazyGetOSSTrialExtensionNotificationFlagQuery,
  useUpdateOSSTrialExtensionNotificationFlagMutation,
  useLazyGetOMSlicenseNotificationQuery,
  useLazyGetOSSlicenseNotificationQuery,
} = notificationApi;

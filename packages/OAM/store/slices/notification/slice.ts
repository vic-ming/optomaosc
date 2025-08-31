import { createSlice } from '@reduxjs/toolkit';
import { notificationApi } from '../../services';

export interface NotificationState {
  notificationFlag: {
    isOAMExpired: boolean;
    isOSSExpired: boolean; //show at WB or OAM once
    isOSSWillExpire: boolean; //show at WB
    isOSSWillExpireInOAM: boolean; //show at OAM dashboard
    oamExpireNotifyCloseTime: Date | null; //show at OAM dashboard
    omsExpireNotifyCloseTime: Date | null; //show at OMS dashboard
    isOAMUserExpried: boolean;
    isOAMUserUpgrade: boolean;
    isOAMDeviceExpried: boolean;
    isOAMDeviceUpgrade: boolean;
  };
  omsTrialExtensionNotification: {
    showOmsTrialExtensionDialog: boolean;
    descText: string;
    agreeOptionText: string;
    disagreeOptionText: string;
  };
  ossTrialExtensionNotification: {
    isShowDialog: boolean;
    oldEndDate: string | null;
    newEndDate: string | null;
    filesDeleteDate: string | null;
    firstDialogContent: {
      titleText: string;
      firstDesc: string;
      secondDesc: string;
      agreeOptionText: string;
      disagreeOptionText: string;
    };
    secondDialogContent: {
      titleText: string;
      firstDesc: string;
      secondDesc: string;
      agreeOptionText: string;
      disagreeOptionText: string;
    };
  };
  omsLicenseNotification: {
    willExpireTitleText: string;
    willExpireDescText: string;
  };
  ossLicenseNotification: {
    willExpireTitleText: string;
    willExpireDescText: string;
    expiredTitle: string;
    firstExpiredDesc: string;
    secondExpiredDesc: string;
    thirdExpiredDesc: string;
    agreeOptionText: string;
    expiryDate: string;
    filesDeleteDate: string;
  };
}

const initialState: NotificationState = {
  notificationFlag: {
    isOAMExpired: false,
    isOSSExpired: true, // default value is true, not show
    isOSSWillExpire: true, // default value is true, not show
    isOSSWillExpireInOAM: true, // default value is true, not show
    oamExpireNotifyCloseTime: null,
    omsExpireNotifyCloseTime: null,
    isOAMUserExpried: false,
    isOAMUserUpgrade: false,
    isOAMDeviceExpried: false,
    isOAMDeviceUpgrade: false,
  },
  omsTrialExtensionNotification: {
    showOmsTrialExtensionDialog: false,
    descText: '',
    agreeOptionText: '',
    disagreeOptionText: '',
  },
  ossTrialExtensionNotification: {
    isShowDialog: false,
    oldEndDate: null,
    newEndDate: null,
    filesDeleteDate: null,
    firstDialogContent: {
      titleText: '',
      firstDesc: '',
      secondDesc: '',
      agreeOptionText: '',
      disagreeOptionText: '',
    },
    secondDialogContent: {
      titleText: '',
      firstDesc: '',
      secondDesc: '',
      agreeOptionText: '',
      disagreeOptionText: '',
    },
  },
  omsLicenseNotification: {
    willExpireTitleText: '',
    willExpireDescText: '',
  },
  ossLicenseNotification: {
    willExpireTitleText: '',
    willExpireDescText: '',
    expiredTitle: '',
    firstExpiredDesc: '',
    secondExpiredDesc: '',
    thirdExpiredDesc: '',
    agreeOptionText: '',
    expiryDate: '',
    filesDeleteDate: '',
  },
};

export const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addMatcher(notificationApi.endpoints.getNotificationFlag.matchFulfilled, (state, action) => {
        state.notificationFlag = action.payload.data;
      })
      .addMatcher(
        notificationApi.endpoints.getOMSTrialExtensionNotificationFlag.matchFulfilled,
        (state, action) => {
          state.omsTrialExtensionNotification = action.payload.data;
        },
      )
      .addMatcher(
        notificationApi.endpoints.getOMSlicenseNotification.matchFulfilled,
        (state, action) => {
          state.omsLicenseNotification = action.payload.data;
        },
      )
      .addMatcher(
        notificationApi.endpoints.getOSSTrialExtensionNotificationFlag.matchFulfilled,
        (state, action) => {
          state.ossTrialExtensionNotification = action.payload.data;
        },
      )
      .addMatcher(
        notificationApi.endpoints.getOSSlicenseNotification.matchFulfilled,
        (state, action) => {
          state.ossLicenseNotification = action.payload.data;
        },
      );
  },
});

export default notificationSlice.reducer;

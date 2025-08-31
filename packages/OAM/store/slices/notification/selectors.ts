import { createSelector } from '@reduxjs/toolkit';
import type { ReduxState } from '../../index';
import { NotificationState } from './slice';

export const selectLicenseNotification = createSelector(
  (state: ReduxState): NotificationState => state.notification,
  (notification) => notification.notificationFlag,
);

export const selecOMSTrialExtensionNotification = createSelector(
  (state: ReduxState): NotificationState => state.notification,
  (notification) => notification.omsTrialExtensionNotification,
);

export const selecOSSTrialExtensionNotification = createSelector(
  (state: ReduxState): NotificationState => state.notification,
  (notification) => notification.ossTrialExtensionNotification,
);

export const selectOMSLicenseNotification = createSelector(
  (state: ReduxState): NotificationState => state.notification,
  (notification) => notification.omsLicenseNotification,
);

export const selectOSSLicenseNotification = createSelector(
  (state: ReduxState): NotificationState => state.notification,
  (notification) => notification.ossLicenseNotification,
);

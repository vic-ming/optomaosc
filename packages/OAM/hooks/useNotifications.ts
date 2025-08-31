import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  useLazyGetNotificationFlagQuery,
  useLazyGetOMSTrialExtensionNotificationFlagQuery,
  useLazyGetOMSlicenseNotificationQuery,
  useLazyGetOSSTrialExtensionNotificationFlagQuery,
  useLazyGetOSSlicenseNotificationQuery,
} from '../store/services/notification';
import { NotificationState } from '../store/slices/notification/slice';
import { ReduxState } from '../store';

export const useNotifications = () => {
  const [getNotificationFlag] = useLazyGetNotificationFlagQuery();
  const [getOMSTrialExtensionNotification] = useLazyGetOMSTrialExtensionNotificationFlagQuery();
  const [getOMSlicenseNotification] = useLazyGetOMSlicenseNotificationQuery();
  const [getOSSTrialExtensionNotification] = useLazyGetOSSTrialExtensionNotificationFlagQuery();
  const [getOSSlicenseNotification] = useLazyGetOSSlicenseNotificationQuery();
  const token = useSelector((state: ReduxState) => state.auth.token);

  useEffect(() => {
    if (!token) {
      return;
    }

    const fetchAllNotifications = async () => {
      try {
        await Promise.allSettled([
          getNotificationFlag(),
          getOMSTrialExtensionNotification(),
          // getOMSlicenseNotification(),
          getOSSTrialExtensionNotification(),
          getOSSlicenseNotification(),
        ]);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    };

    fetchAllNotifications();
  }, []);

  return useSelector((state: ReduxState) => state.notification) as NotificationState;
};

import { AppShell, LoadingOverlay, em, useMantineTheme, getBreakpointValue } from '@mantine/core';
import { QueryStatus } from '@reduxjs/toolkit/query';
import { useRouter } from 'next/router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '@mantine/hooks';
import { useTranslation } from 'react-i18next';
import { useEventListener } from 'usehooks-ts';
import defer from 'lodash/defer';
import dayjs from 'dayjs';
import { useDispatch, useSelector } from '../store';
import useCheckAuth from '../hooks/useCheckAuth';
import { useJWTContext } from '../providers/jwtProvider';
import { setAuthInfo, clearAuthInfo } from '../store/actions';
import { useLanguageContext } from '../providers/languageProvider';
import {
  useLazyGetUserInfoQuery,
  useLazyRedirectQuery,
  // useLazySessionQuery,
  // useLazyOmsInfoQuery,
  // useLazyGetNotificationFlagQuery,
  // useUpsertNotificationFlagMutation,
  // useLazyGetOMSTrialExtensionNotificationFlagQuery,
  useUpdateOMSTrialExtensionNotificationFlagMutation,
} from '../store/services';
import {
  selectAccountId,
  selectHasRedirect,
  selectLicense,
  // selectLicenseNotification,
  selecOMSTrialExtensionNotification,
  selectUserRole,
  selectRefreshToken,
} from '../store/slices';
import { Role } from '../utils/role';
import GuardianBanner from './GuardianBanner';
import { PremiumCard } from './base/PremiumCard';
import HeaderBar, { IconTheme } from './headerBar';
import NotificationsMenu from './headerBar/notifications';
import ServiceMenu from './headerBar/service';
import LanguageMenu from './headerBar/language';
import Account from './headerBar/account';
import NavigationBar from './navbar';
import NavigationFooter from './navFooter';
import { API_UNAUTHORIZED_EVENT } from '../utils/events';
import { usePopup } from '../providers/popupProvider';
import { CustomLoader } from './customLoader';
import { formatToDate } from '../utils/date';

type QueryResult = {
  status: QueryStatus;
  isSuccess: boolean;
  isError: boolean;
};

const isQueryResultSuccess = (query: QueryResult) =>
  query.status === QueryStatus.fulfilled && query.isSuccess;
const isQueryResultError = (query: QueryResult) =>
  query.status === QueryStatus.rejected && query.isError;
const wholePageRouteList = ['/account'];
const showUnloginHeaderList = ['/newAgreement'];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const theme = useMantineTheme();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { query, pathname } = router;
  const { token, exchangeTokenStatus } = useCheckAuth();
  const [redirect, redirectStatus] = useLazyRedirectQuery();
  const userRole = useSelector(selectUserRole);
  const refreshToken = useSelector(selectRefreshToken);
  const { changeLanguage } = useLanguageContext();

  // const [session, sessionStatus] = useLazySessionQuery();
  const [getUserInfoQuery, getUserStatus] = useLazyGetUserInfoQuery();
  const { oamRole, isInitialProfile } = useJWTContext();
  const accountId = useSelector(selectAccountId);
  const hasRedirect = useSelector(selectHasRedirect);
  // const [getOmsInfo, getOmsInfoStatus] = useLazyOmsInfoQuery();
  // const [getNotificationFlag, getNotificationFlagStatus] = useLazyGetNotificationFlagQuery();
  // const [upsertNotificationFlag] = useUpsertNotificationFlagMutation();
  // const [getOMSTrialExtensionNotificationFlag, getOMSTrialExtensionNotificationFlagStatus] =
  //   useLazyGetOMSTrialExtensionNotificationFlagQuery();
  const [updateOMSTrialExtensionNotificationFlag] =
    useUpdateOMSTrialExtensionNotificationFlagMutation();
  const { oms } = useSelector(selectLicense);
  // const { isOAMExpired } = useSelector(selectLicenseNotification);
  // const { showOmsTrialExtensionDialog, descText, agreeOptionText, disagreeOptionText } =
  //   useSelector(selecOMSTrialExtensionNotification);
  const isMobile = useMediaQuery(`(max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)}`);
  const [isWholePage, setIsWholePage] = useState(false);
  const [isShowUnloginHeader, setIsShowUnloginHeader] = useState(false);
  const { message } = usePopup();
  const dateFormat = useSelector((state) => state.account.formatDate) as string;
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);

  // 轮询相关状态
  const [currentApiRole, setCurrentApiRole] = useState<string>('');
  const [roleChanged, setRoleChanged] = useState(false);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPollingActiveRef = useRef(false);

  // 轮询检查用户角色变化
  const checkUserRoleChanges = useCallback(async () => {
    if (!token || !userRole || isPollingActiveRef.current) {
      return;
    }

    isPollingActiveRef.current = true;
    
    try {
      const response = await getUserInfoQuery({ userRole }).unwrap();
      if (response?.data) {
        const apiRole = (response.data as any).role;
        
        if (currentApiRole && currentApiRole !== apiRole) {
          setRoleChanged(true);
          return;
        }

        if (!currentApiRole) {
          setCurrentApiRole(apiRole);
        }
      }
    } catch (error) {
      console.error('Error checking user role changes:', error);
    } finally {
      isPollingActiveRef.current = false;
    }
  }, [token, userRole, currentApiRole, getUserInfoQuery, changeLanguage]);

  // 启动轮询
  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    // 立即执行一次检查
    checkUserRoleChanges();

    // 设置10秒间隔的轮询
    pollingIntervalRef.current = setInterval(() => {
      checkUserRoleChanges();
    }, 10000);
  }, [checkUserRoleChanges]);

  // 停止轮询
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    isPollingActiveRef.current = false;
  }, []);

  // 初始化轮询
  useEffect(() => {
    if (token && userRole) {
      startPolling();
    } else {
      stopPolling();
    }

    return () => {
      stopPolling();
    };
  }, [token, userRole, startPolling, stopPolling]);

  // 组件卸载时清理轮询
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  useEffect(() => {
    console.log(
      '%c AuthGuard+useEffect+router',
      'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
      'pathname',
      pathname,
    );
    if (wholePageRouteList.includes(pathname)) {
      setIsWholePage(true);
    } else {
      setIsWholePage(false);
    }

    if (showUnloginHeaderList.includes(pathname)) {
      setIsShowUnloginHeader(true);
    } else {
      setIsShowUnloginHeader(false);
    }
  }, [router]);

  const popupControl = usePopup();
  const [keepsUI, setKeepsUI] = useState(false);
  const docRef = useRef(document);

  // 处理角色变化时的弹窗显示
  useEffect(() => {
    if (roleChanged && popupControl) {
      Object.values(popupControl).forEach((popup) => popup.close());
      popupControl.message.open({
        tit: t('Access_expired'),
        msg: t('Access_expired_content'),
        rightBtn: t('Reload'),
        rightBtnClick: () => {
          window.location.reload();
        },
      });
      setRoleChanged(false);
    }
  }, [roleChanged, popupControl, t]);

  useEffect(() => {
    console.log(
      '%c AuthGuard+useEffect+token',
      'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
      'token',
      token,
      'query',
      query,
    );
    if (token) {
      if (query.type) {
        redirect({
          type: query.type as string,
          state: query.state as string,
        }).unwrap();
      } else {
        getUserInfoQuery({ userRole }).unwrap().then((response) => {
          if (response?.data?.languageCode) {
            console.log('Updating language to:', response.data.languageCode);
            changeLanguage(response.data.languageCode);
          }
        });
      }
    }
  }, [token]);

  useEffect(() => {
    // Only handle role-based access control
    if (oamRole === Role.OAM_ROLE_USER) {
      router.replace({ pathname: '/account', query: router.query });
    }
  }, [oamRole]);

  const handleUpdateOMSTrialExtensionNotificationFlag = async (userResponse: boolean) => {
    await updateOMSTrialExtensionNotificationFlag({ isAgreed: userResponse });
  };

  // Show OMS license expired dialog when:
  // - License expired (Compare current date with license expiry date)
  // - user hasn't been notified
  // - Not in URL redirect flow
  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    const expiryDate = dayjs.utc(oms.expiryDate).format('YYYY-MM-DD HH:mm:ss');
    const dateNow = dayjs().format('YYYY-MM-DD HH:mm:ss');
    const isAdmin = oamRole === Role.OAM_ROLE_OWNER || oamRole === Role.OAM_ROLE_ADMIN;

    const msgContent = t(isAdmin ? 'Oms_license_expired_content' : 'Oms_license_expired_content2', {
      plan: oms.planDesc,
      expiredDate: formatToDate(oms.expiryDate, dateFormat),
    });

    if (dayjs(expiryDate).isBefore(dayjs(dateNow)) &&!query?.type) {
      message.open({
        tit: t('Oms_license_expired_title', { plan: oms.planDesc }),
        msg: msgContent,
        rightBtn: t('Ok'),
        rightBtnClick: async () => {
          // await handleUpsertNotificationFlag('isOAMExpired');
        },
      });
    }
  }, [router.isReady]);

  // Formats a message by making the dates within curly braces bold.
  const formatMessage = (message: string) => {
    const parts = message.split(/(\{.*?\})/g);
    return parts.map((part, index) => {
      if (part.match(/\{.*?\}/)) {
        const date = part.slice(1, -1); // remove curly braces
        return <strong key={index}>{date}</strong>;
      }
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
  };

  // Show OMS trial extension dialog when:
  // - User hasn't responded the dialog yet
  // - Not in URL redirect flow
  // useEffect(() => {
  //   if (!router.isReady) {
  //     return;
  //   }

  //   if (showOmsTrialExtensionDialog && !query?.type) {
  //     const formatDescText = formatMessage(descText);

  //     message.open({
  //       msg: <>{formatDescText}</>,
  //       leftBtn: disagreeOptionText,
  //       rightBtn: agreeOptionText,
  //       leftBtnClick: async () => {
  //         await handleUpdateOMSTrialExtensionNotificationFlag(false);
  //       },
  //       rightBtnClick: async () => {
  //         await handleUpdateOMSTrialExtensionNotificationFlag(true);
  //         // getOmsInfo();
  //       },
  //     });
  //   }
  // }, [
  //   router.isReady,
  //   // showOmsTrialExtensionDialog,
  // ]);

  const onAPIUnauthorized = useCallback(() => {
    if (query.type) {
      dispatch(clearAuthInfo());
      return;
    }
    setKeepsUI(true);
    // defer to make sure the popup is last shown
    defer(() => {
      Object.values(popupControl).forEach((popup) => popup.close());
      popupControl.message.open({
        tit: t('Access_expired'),
        msg: t('Access_expired_content'),
        rightBtn: t('Reload'),
        rightBtnClick: () => {
          window.location.reload();
        },
      });
    });
  }, [popupControl, t]);

  useEventListener(API_UNAUTHORIZED_EVENT, onAPIUnauthorized, docRef);
  if (
    keepsUI ||
    (token &&
      getUserStatus.isSuccess &&
      redirectStatus.isUninitialized)
  ) {
    console.log(
      '%c AuthGuard',
      'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
      'isWholePage',
      isWholePage,
      'isShowUnloginHeader',
      isShowUnloginHeader,
      'children',
      children,
      'hasRedirect',
      hasRedirect
    );

    if (hasRedirect) {
      dispatch(setAuthInfo({
        accessToken: token,
        refreshToken,
        userRole,
      }));
    }

    return (
      <AppShell
        padding={0}
        styles={{
          root: {
            backgroundColor: pathname.includes('/endUserOrg') || pathname.includes('/channelPartners') || pathname.includes('/userLevel') || pathname.includes('/settings') ? '#fff' : '#f2f2f2',
          },
        }}
        header={
          isShowUnloginHeader ? (
            <HeaderBar backgroundColor="#FFFFFF" isShowGoback={isWholePage} titleColor="#01256B">
              <LanguageMenu theme={IconTheme.LIGHT} />
            </HeaderBar>
          ) : (
            <HeaderBar backgroundColor="#01256B" isShowGoback={isWholePage} titleColor="#FFFFFF">
              <NotificationsMenu />
              <LanguageMenu
                openByDefault={false}
                isOpened={isLanguageMenuOpen}
                onLanguageMenuStateChange={setIsLanguageMenuOpen}
              />
              <Account onLanguageMenuStateChange={setIsLanguageMenuOpen} />
            </HeaderBar>
          )
        }
        navbar={isMobile ? <></> : <NavigationBar isShow={!isWholePage && !isShowUnloginHeader} />}
        footer={
          isMobile ? <NavigationFooter isShow={!isWholePage && !isShowUnloginHeader} /> : <></>
        }
      >
        {children}
        <PremiumCard title={"You're Advanced trial now"} />
        <GuardianBanner />
      </AppShell>
    );
  }

  return (
    <LoadingOverlay
      overlayBlur={2}
      zIndex={1}
      loader={CustomLoader({ loadingText: t('Loading') })}
      visible
    />
  );
}

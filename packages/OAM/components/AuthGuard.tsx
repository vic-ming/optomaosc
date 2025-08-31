import {
  AppShell,
  LoadingOverlay,
  em,
  useMantineTheme,
  getBreakpointValue,
  Text,
  createStyles,
  rem,
} from '@mantine/core';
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
import {
  useLazyGetUserQuery,
  useLazyRedirectQuery,
  useLazySessionQuery,
  useLazyOmsInfoQuery,
  useUpsertNotificationFlagMutation,
  useUpdateOMSTrialExtensionNotificationFlagMutation,
  useUpdateOSSTrialExtensionNotificationFlagMutation,
  useLazyOssInfoQuery,
} from '../store/services';
import {
  selectAccountId,
  selectHasRedirect,
  selectLicense,
  selectOSSLicenseNotification,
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
import { useNotifications } from '../hooks/useNotifications';
import { OAMButtonType } from './base/Button';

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

const useStyles = createStyles(() => ({
  message: {
    marginBottom: rem(20),
    color: 'var(--gray-666666, #666)',
    fontSize: rem(14),
    fontWeight: 400,
  },
}));

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { classes } = useStyles();
  const router = useRouter();
  const theme = useMantineTheme();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { query, pathname } = router;
  const { token, exchangeTokenStatus } = useCheckAuth();
  const [redirect, redirectStatus] = useLazyRedirectQuery();
  const [session, sessionStatus] = useLazySessionQuery();
  const [getUser, getUserStatus] = useLazyGetUserQuery();
  const { oamRole, isInitialProfile } = useJWTContext();
  const accountId = useSelector(selectAccountId);
  const hasRedirect = useSelector(selectHasRedirect);
  const [getOmsInfo, getOmsInfoStatus] = useLazyOmsInfoQuery();
  const [getOssInfo, getOssInfoStatus] = useLazyOssInfoQuery();
  const [upsertNotificationFlag] = useUpsertNotificationFlagMutation();
  const [updateOMSTrialExtensionNotificationFlag] =
    useUpdateOMSTrialExtensionNotificationFlagMutation();
  const [updateOSSTrialExtensionNotificationFlag] =
    useUpdateOSSTrialExtensionNotificationFlagMutation();
  const { oms, oss } = useSelector(selectLicense);
  const notifications = useNotifications();
  const isMobile = useMediaQuery(`(max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)}`);
  const [isWholePage, setIsWholePage] = useState(false);
  const [isShowUnloginHeader, setIsShowUnloginHeader] = useState(false);
  const popupControl = usePopup();
  const dateFormat = useSelector((state) => state.account.formatDate) as string;
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const {
    expiredTitle,
    firstExpiredDesc,
    secondExpiredDesc,
    thirdExpiredDesc,
    expiryDate,
    filesDeleteDate,
  } = useSelector(selectOSSLicenseNotification);

  useEffect(() => {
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

  const [keepsUI, setKeepsUI] = useState(false);
  const docRef = useRef(document);

  useEffect(() => {
    if (token) {
      if (query.type) {
        redirect({
          type: query.type as string,
          state: query.state as string,
        }).unwrap();
        session();
      } else {
        getUser();
        getOmsInfo();
        getOssInfo();
      }
    }
  }, [token]);

  useEffect(() => {
    if (oamRole && isInitialProfile === false && router.pathname !== '/auth/signIn') {
      let meta: any = {};
      if (query.qrcode) {
        meta = {
          qrcode: query.qrcode,
        };
      }
      router.push({
        pathname: '/auth/signUpThirdParty',
        query: { meta: JSON.stringify(meta) },
      });
      return;
    }
    if (oamRole === Role.OAM_ROLE_USER) {
      router.replace({ pathname: '/account', query: router.query });
    }
  }, [oamRole, isInitialProfile]);

  useEffect(() => {
    if (isQueryResultError(redirectStatus)) {
      const { type, ...param } = query;
      router.push({ pathname: '/', query: param });
    }

    if (isQueryResultSuccess(redirectStatus) && isQueryResultSuccess(sessionStatus)) {
      try {
        const whitelistString = process.env.NEXT_PUBLIC_NEW_AGREEMENT_WHITELIST;
        const url = new URL(redirectStatus.data!.data.redirectTo);

        if (!whitelistString) {
          router.push(url.href);
        }

        const whitelistArray = whitelistString?.split(',');
        const isRedirectToNewAgreement =
          oamRole === Role.OAM_ROLE_OWNER &&
          sessionStatus.data!.data.organization.latestInfoDto?.hasAgreedToTerms !== true &&
          router.query.isnineentrance !== 'true'; //Mantis#20095 trigger by nine entrance

        if (
          whitelistArray?.some(
            (x) => x.toLowerCase() === redirectStatus.originalArgs?.type.toLowerCase(),
          ) &&
          isRedirectToNewAgreement
        ) {
          // Remark for new agreement by Howard
          router.push(
            {
              pathname: '/newAgreement',
              query: { redirectTo: redirectStatus.data!.data.redirectTo },
            },
            '/newAgreement',
          );
        } else {
          //Solution redirect after login, remark by Howard
          router.push(url.href);
        }
      } catch (err) {
        router.push({ pathname: '/' });
      }
    }
  }, [redirectStatus, sessionStatus]);

  const handleUpsertNotificationFlag = useCallback(
    async (flagKey: string) => {
      await upsertNotificationFlag({ key: flagKey });
    },
    [upsertNotificationFlag],
  );

  const handleUpdateOMSTrialExtensionNotificationFlag = useCallback(
    async (userResponse: boolean) => {
      await updateOMSTrialExtensionNotificationFlag({ isAgreed: userResponse });
    },
    [updateOMSTrialExtensionNotificationFlag],
  );

  const handleUpdateOSSTrialExtensionNotificationFlag = useCallback(
    async (userResponse: boolean) => {
      await updateOSSTrialExtensionNotificationFlag({ isAgreed: userResponse });
    },
    [updateOSSTrialExtensionNotificationFlag],
  );

  const replaceDateWithBold = (text: string, date: string | null) => {
    if (!text || !date) return text;

    const placeholders = ['{date}', '{newEndDate}', '{oldEndDate}', '{filesDeleteDate}'];
    const placeholder = placeholders.find((placeholder) => text.includes(placeholder));
    const parts = text.split(new RegExp(`(${placeholder})`));
    return (
      <>
        {parts.map((part) => {
          if (part === placeholder) {
            return <strong key={`text-${part.trim() || 'empty'}`}>{date}</strong>;
          }
          return <React.Fragment key={`text-${part.trim() || 'empty'}`}>{part}</React.Fragment>;
        })}
      </>
    );
  };

  // Show OMS license expired dialog when:
  // - License expired (Compare current date with license expiry date)
  // - user hasn't been notified
  // - Not in URL redirect flow
  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    const expiryMoment = dayjs.utc(oms.expiryDate);
    const nowMoment = dayjs();
    const isAdmin = oamRole === Role.OAM_ROLE_OWNER || oamRole === Role.OAM_ROLE_ADMIN;

    const msgContent = t(isAdmin ? 'Oms_license_expired_content' : 'Oms_license_expired_content2', {
      plan: oms.planDesc,
      expiredDate: formatToDate(oms.expiryDate, dateFormat),
    });
    const isOAMExpired = notifications.notificationFlag.isOAMExpired;

    if (dayjs(expiryMoment).isBefore(nowMoment) && !isOAMExpired && !query?.type) {
      popupControl.message.open({
        tit: t('Oms_license_expired_title', { plan: oms.planDesc }),
        msg: msgContent,
        rightBtn: t('Ok'),
        rightBtnClick: async () => {
          await handleUpsertNotificationFlag('isOAMExpired');
        },
      });
    }
  }, [getOmsInfoStatus, router.isReady, notifications.notificationFlag]);

  // Show OSS license expired dialog when:
  // - isOSSExpired is false
  // - Not in URL redirect flow
  // - OAM Role is not user
  useEffect(() => {
    if (
      !router.isReady ||
      !getOssInfoStatus.isSuccess ||
      notifications.notificationFlag.isOSSExpired ||
      query?.type ||
      oamRole === Role.OAM_ROLE_USER
    ) {
      return;
    }

    popupControl.message.open({
      tit: expiredTitle,
      msg: (
        <div className={classes.message}>
          <Text>{replaceDateWithBold(firstExpiredDesc, expiryDate)}</Text>
          <Text>{secondExpiredDesc}</Text>
          <Text>{replaceDateWithBold(thirdExpiredDesc, filesDeleteDate)}</Text>
        </div>
      ),
      rightBtn: t('Ok'),
      rightBtnClick: async () => {
        await handleUpsertNotificationFlag('isOSSExpired');
      },
    });
  }, [
    getOssInfoStatus.isSuccess,
    router.isReady,
    notifications.notificationFlag.isOSSExpired,
    query?.type,
    t,
  ]);

  // Formats a message by making the dates within curly braces bold.
  const formatMessage = (message: string) => {
    const parts = message.split(/(\{.*?\})/g);
    return parts.map((part) => {
      if (part.match(/\{.*?\}/)) {
        const date = part.slice(1, -1); // remove curly braces
        return <strong key={`date-${date}`}>{date}</strong>;
      }
      return <React.Fragment key={`text-${part.trim() || 'empty'}`}>{part}</React.Fragment>;
    });
  };

  // Show OMS trial extension dialog when:
  // - User hasn't responded the dialog yet
  // - Not in URL redirect flow
  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const omsTrialExtensionNotification = notifications.omsTrialExtensionNotification;

    if (omsTrialExtensionNotification.showOmsTrialExtensionDialog && !query?.type) {
      const formatDescText = formatMessage(omsTrialExtensionNotification.descText);
      popupControl.message.open({
        msg: <>{formatDescText}</>,
        leftBtn: omsTrialExtensionNotification.disagreeOptionText,
        rightBtn: omsTrialExtensionNotification.agreeOptionText,
        leftBtnClick: async () => {
          await handleUpdateOMSTrialExtensionNotificationFlag(false);
        },
        rightBtnClick: async () => {
          await handleUpdateOMSTrialExtensionNotificationFlag(true);
          getOmsInfo();
        },
      });
    }
  }, [
    notifications.omsTrialExtensionNotification,
    router.isReady,
    handleUpdateOMSTrialExtensionNotificationFlag,
    getOmsInfo,
  ]);

  // Show OSS trial extension dialog when:
  // - User hasn't responded the dialog yet
  // - Not in URL redirect flow
  useEffect(() => {
    const ossTrialExtensionNotification = notifications.ossTrialExtensionNotification;
    if (
      !router.isReady ||
      !ossTrialExtensionNotification.isShowDialog ||
      query?.type ||
      oamRole === Role.OAM_ROLE_USER
    ) {
      return;
    }

    popupControl.message.open({
      tit: <strong>{ossTrialExtensionNotification.firstDialogContent.titleText}</strong>,
      msg: (
        <div className={classes.message}>
          <Text>
            {replaceDateWithBold(
              ossTrialExtensionNotification.firstDialogContent.firstDesc,
              ossTrialExtensionNotification.newEndDate || ossTrialExtensionNotification.oldEndDate,
            )}
          </Text>
          <Text>
            {replaceDateWithBold(
              ossTrialExtensionNotification.firstDialogContent.secondDesc,
              ossTrialExtensionNotification.filesDeleteDate ||
                ossTrialExtensionNotification.oldEndDate,
            )}
          </Text>
        </div>
      ),
      leftBtn: ossTrialExtensionNotification.firstDialogContent.disagreeOptionText,
      rightBtn: ossTrialExtensionNotification.firstDialogContent.agreeOptionText,
      leftBtnClick: () => {
        popupControl.message.close();
        // Use setTimeout to ensure first dialog completely closes allowing correct styling on second dialog
        setTimeout(() => {
          popupControl.message.open({
            tit: <strong>{ossTrialExtensionNotification.secondDialogContent.titleText}</strong>,
            msg: (
              <div className={classes.message}>
                <Text>
                  {replaceDateWithBold(
                    ossTrialExtensionNotification.secondDialogContent.firstDesc,
                    ossTrialExtensionNotification.oldEndDate,
                  )}
                </Text>
                <Text>{ossTrialExtensionNotification.secondDialogContent.secondDesc}</Text>
              </div>
            ),
            leftBtn: ossTrialExtensionNotification.secondDialogContent.agreeOptionText,
            rightBtn: ossTrialExtensionNotification.secondDialogContent.disagreeOptionText,
            leftBtnClick: async () => {
              await handleUpdateOSSTrialExtensionNotificationFlag(true);
              getOssInfo();
            },
            rightBtnClick: async () => {
              await handleUpdateOSSTrialExtensionNotificationFlag(false);
            },
            leftBtnType: OAMButtonType.DARK,
            rightBtnType: OAMButtonType.LIGHT_OUTLINE,
          });
        }, 400);
      },
      rightBtnClick: async () => {
        // SMA10-393:
        // If notice is for expired(ossTrialExtensionNotification.newEndDate will be null)
        // click "OK" button to close the dialog but not extend the trial
        if (ossTrialExtensionNotification.newEndDate === null) {
          await handleUpdateOSSTrialExtensionNotificationFlag(false);
        } else {
          await handleUpdateOSSTrialExtensionNotificationFlag(true);
          getOssInfo();
        }
      },
    });
  }, [
    notifications.ossTrialExtensionNotification,
    router.isReady,
    query?.type,
    oamRole,
    handleUpdateOSSTrialExtensionNotificationFlag,
    getOssInfo,
  ]);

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
        rightBtn: t('Ok'),
        rightBtnClick: () => {
          setKeepsUI(false);
          dispatch(clearAuthInfo());
        },
      });
    });
  }, [popupControl, t]);

  useEventListener(API_UNAUTHORIZED_EVENT, onAPIUnauthorized, docRef);
  if (
    keepsUI ||
    (token &&
      getUserStatus.isSuccess &&
      redirectStatus.isUninitialized &&
      getOmsInfoStatus.isSuccess,
    getOssInfoStatus.isSuccess)
  ) {
    if (hasRedirect) {
      dispatch(setAuthInfo({ accountId, token }));
    }

    return (
      <AppShell
        padding={0}
        header={
          isShowUnloginHeader ? (
            <HeaderBar backgroundColor="#FFFFFF" isShowGoback={isWholePage} titleColor="#01256B">
              <LanguageMenu theme={IconTheme.LIGHT} />
            </HeaderBar>
          ) : (
            <HeaderBar backgroundColor="#01256B" isShowGoback={isWholePage} titleColor="#FFFFFF">
              <NotificationsMenu />
              <ServiceMenu />
              <LanguageMenu
                openByDefault={false}
                isOpened={isLanguageMenuOpen}
                onLanguageMenuStateChange={setIsLanguageMenuOpen}
              />
              <Account
                isOpened={isAccountMenuOpen}
                onLanguageMenuStateChange={setIsLanguageMenuOpen}
                onAccountMenuStateChange={setIsAccountMenuOpen}
              />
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

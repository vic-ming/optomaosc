import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { useDisclosure } from '@mantine/hooks';
import {
  Text,
  createStyles,
  Divider,
  rem,
  Avatar,
  Switch,
  Modal,
  Button,
  Group,
  PasswordInput,
  Paper,
  Flex,
  Anchor,
  Box,
  Dialog,
  TextInput,
} from '@mantine/core';
import { useRouter } from 'next/router';
import { isEmail, isNotEmpty, useForm, UseFormReturnType, matchesField } from '@mantine/form';
import { useTranslation } from 'react-i18next';
import { IconChevronDown, IconCheck } from '@tabler/icons-react';
import OAMAnchor, { OAMAnchorType } from '@optoma/shared/components/base/Anchor';
import OAMDialog, { OAMDialogType } from '@optoma/shared/components/dialog';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import { useSelector, useDispatch } from '@optoma/shared/store';
import { SUPPORTED_LANGUAGES, detectLanguage } from '@optoma/shared/i18n/i81nTypes';
import { timeFormatOptions } from '@optoma/shared/utils/date';
import OAMSelect, { OAMSelectType } from '@optoma/shared/components/base/Select';
import LocationFromBackend from '@optoma/shared/components/input/LocationFromBackend';
import OAMTextInput from '@optoma/shared/components/base/TextInput';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { selectAccount, selectOrganization, selectUserRole } from '@optoma/shared/store/slices';
import { oamNotifications } from '@optoma/shared/components/base/Notifications';
import { REGION_DATA, TYPE_DATA, T1_CHANNEL_PARTNER_TYPE } from '@optoma/shared/utils/constant';
import {
  useUpdateUserInfoMutation,
  useDeleteUserInfoMutation,
  useCurrenciesQuery,
  useTimezonesQuery,
  useGetSettingInfoQuery,
  TwoFactorEnableError,
  useUpdateCurrentChannelPartnerMutation,
  useLazyGetUserInfoQuery,
} from '@optoma/shared/store/services';
import { OrganizationType, PairType } from '@optoma/shared/utils/types';
import useValidator from '@optoma/shared/hooks/useValidator';
import { clearAuthInfo } from '@optoma/shared/store/actions';
import { useLanguageContext } from '@optoma/shared/providers/languageProvider';
import { FullPagePrompt, SimpleMessagePagePrompt } from '@optoma/shared/components/FullPagePrompt';
import { useRegionsQuery, useLanguagesQuery } from '@optoma/shared/store/services/commonServices';
import {
  useGenerateTwoFactorMutation,
  useDisableTwoFactorMutation,
  useEnableTwoFactorMutation,
  useGetRecoveryCodesQuery,
} from '@optoma/shared/store/services/authService';

const useStyles = createStyles((theme) => ({
  main: {
    display: 'flex',
    justifyContent: 'center',
    background: '#F2F2F2',
    padding: '50px 16px 16px 16px',
    [theme.fn.smallerThan('768')]: {
      padding: 0,
      width: '100%',
    },
  },
  container: {
    display: 'flex',
    alignItems: 'flex-start',
    background: 'white',
    padding: '3.75% 0px',
    paddingLeft: '3.75%',
    width: '71.3%',
    borderRadius: '6px',
    border: '1px solid #CCCCCC',
    [theme.fn.smallerThan('1365')]: {
      width: '87%',
    },
    [theme.fn.smallerThan('768')]: {
      width: 'inherit',
      padding: 20,
      flexDirection: 'column',
    },
    '.mantine-Select-input': {
      ':disabled': {
        opacity: 1,
        color: '#999 !important',
        backgroundColor: '#F2F2F2 !important',
        borderColor: '#CCC !important',
      },
    },
  },
  form: {
    margin: '0 50px',
    flex: 1,
    [theme.fn.smallerThan('768')]: {
      width: 'inherit',
      alignItems: 'center',
      margin: 0,
    },
  },

  div: {
    [theme.fn.smallerThan('768')]: {
      width: 'inherit',
      display: 'flex',
      flexWrap: 'wrap',
      flexDirection: 'column',
    },
  },

  title: {
    marginTop: 0,
    marginBottom: rem(20),
    fontSize: '14px',
    color: '#444444',
    fontWeight: 500,
  },

  inline: {
    display: 'flex',
    flexWrap: 'wrap',
    '& > *': {
      flexBasis: 'calc(50% - 15px)',
      marginBottom: '12px',
      maxWidth: 'calc(50% - 15px)',
    },
    '& > *:nth-of-type(odd)': {
      marginRight: '30px',
    },
    [theme.fn.smallerThan('768')]: {
      flexDirection: 'column',
      '& > *': {
        flexBasis: '100%',
        maxWidth: '100%',
        marginRight: 0,
        width: '100%',
      },
      '& > *:nth-of-type(odd)': {
        marginRight: 0,
      },
    },
  },
  input: {
    position: 'relative',
    marginBottom: theme.spacing.sm,
    flexBasis: '50%',
  },

  dialogSelect: {
    marginBottom: theme.spacing.sm,
    flexBasis: '50%',
  },

  inputNoBorder: {
    position: 'relative',
    padding: 0,
    color: 'black',
    marginBottom: theme.spacing.sm,
    flexBasis: '50%',
    input: {
      borderStyle: 'none',
      padding: 0,
      color: '#444444',
    },
    '& :not([data-disabled]):hover': {
      border: 0,
    },
    '& :focus': {
      border: 0,
    },
  },
  inputInline: {
    flex: 1,
    marginBottom: 0,
    '.mantine-TextInput-wrapper': {
      marginBottom: 0,
    },
    '.mantine-TextInput-root': {
      marginRight: 0,
    },
  },
  linkButton: {
    color: 'dimmed',
    fontSize: '14px',
    position: 'absolute',
    right: '8px',
    top: '48%',
    transform: 'center',
    borderStyle: 'none',
  },

  //should exist for layout
  NOdisplay: {
    flexBasis: '50%',
  },

  delButton: {
    fontSize: '14px',
    fontWeight: 400,
    color: '#E4002B',
    // right: '8px',
    // top: '55%',
    // transform: 'center',
    // textAlign: 'start',
  },

  row: {
    justifyContent: 'space-between',
    display: 'flex',
    alignItems: 'center',
    marginBottom: rem(30),
  },
  label: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#415284',
  },
  text: {
    fontSize: '14px',
    fontWeight: 400,
  },
  stepIconStyle: {
    width: 30,
    height: 30,
    borderRadius: '50%',
    background: '#415284',
    marginRight: 16,
    flexShrink: 0, // 👈 防止被壓縮
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconTextStyle: {
    color: '#FFF',
    fontWeight: 500,
    fontSize: 16,
  },
  anchor: {
    color: '#465EE3',
    [theme.fn.smallerThan('768')]: {},
    [theme.fn.smallerThan('660')]: {},
  },
  unstyleText: {
    fontSize: '14px',
    color: '#465EE3',
    textDecoration: 'underline',
    '&:hover': {
      color: '#415284',
    },
  },
}));

interface TwoFactorAuthPopupProps {
  qrCodeImage: string;
  secret: string;
  onSuccess?: () => void;
}

interface RecoveryCodesDisplayProps {
  recoveryCodesData: any;
  t: (key: string) => string;
}

const RecoveryCodesDisplay: React.FC<RecoveryCodesDisplayProps> = ({ recoveryCodesData, t }) => {
  const handleCopy = useCallback(() => {
    if (recoveryCodesData?.data) {
      navigator.clipboard.writeText(recoveryCodesData.data.join('\n'));
      oamNotifications.show({
        title: t('Success'),
        message: t('Recovery codes copied to clipboard'),
        color: 'green',
        autoClose: 3000,
      });
    }
  }, [recoveryCodesData, t]);

  const handleDownload = useCallback(() => {
    if (recoveryCodesData?.data) {
      const blob = new Blob([recoveryCodesData.data.join('\n')], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'recovery-codes.txt';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
  }, [recoveryCodesData]);

  return (
    <>
      <Text fw={600} fz={16} mb={14} style={{ textAlign: 'left' }}>
        {t('Recovery_codes')}
      </Text>
      <Text fz={13} color="#444" mb={14} style={{ textAlign: 'left' }}>
        {t('Recovery_codes_content')}
      </Text>
      <Flex gap={8} mb={12} align="center" style={{ textAlign: 'left' }}>
        <Anchor href="#" size="xs" onClick={handleCopy}>
          {t('Copy')}
        </Anchor>
        <Text size="xs" color="#444" style={{}}>
          {t('or')}
        </Text>
        <Anchor href="#" size="xs" onClick={handleDownload}>
          {t('Download')}
        </Anchor>
      </Flex>
      <Flex
        wrap="wrap"
        gap={12}
        mb={28}
        style={{
          width: '100%',
          justifyContent: 'flex-start',
        }}
      >
        {recoveryCodesData?.data?.map((item: string, idx: number) => (
          <Paper
            key={idx}
            p={0}
            withBorder
            style={{
              flex: '1 0 90px',
              maxWidth: 99.5,
              height: 42,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#415284',
              background: '#0000',
              fontSize: 18,
              fontWeight: 600,
              borderRadius: 6,
              wordBreak: 'break-all',
              borderWidth: '1px',
              borderColor: '#ccc',
            }}
          >
            {item}
          </Paper>
        ))}
      </Flex>
    </>
  );
};

export const useTwoFactorAuthenticationPopup = () => {
  const { t } = useTranslation();
  const userRole = useSelector(selectUserRole);
  const [opened2FaPopup, { open: open2FaPopup, close: close2FaPopup }] = useDisclosure(false);
  const [qrCode, setQrCode] = useState<string>('');
  const [twoFactorSecretPopup, setTwoFactorSecretPopup] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [enableTwoFactor] = useEnableTwoFactorMutation();
  const { data: recoveryCodesData, refetch: refetchRecoveryCodes } = useGetRecoveryCodesQuery(
    undefined,
    {
      skip: userRole.includes('T1'),
    },
  );
  const onSuccessRef = useRef<(() => void) | undefined>();
  const [successPopupOpened, setSuccessPopupOpened] = useState(false);
  const { loadingPopup } = usePopup();

  const form = useForm({
    initialValues: {
      code: '',
    },
    validate: {
      code: (value) =>
        value
          ? null
          : t('Authentication_code_required')?.toString() || 'Authentication code required',
    },
  });

  const open = useCallback(
    ({ qrCodeImage, onSuccess, secret }: TwoFactorAuthPopupProps) => {
      setError('');
      setQrCode(qrCodeImage);
      setTwoFactorSecretPopup(secret);
      onSuccessRef.current = onSuccess;
      open2FaPopup();
    },
    [open2FaPopup],
  );

  const handleSubmit = useCallback(async () => {
    if (!form.validate().hasErrors) {
      try {
        loadingPopup.open();
        const response = await enableTwoFactor({ code: form.values.code }).unwrap();
        close2FaPopup();
        await refetchRecoveryCodes();
        setSuccessPopupOpened(true);
      } catch (err) {
        setError(t('WrongCode')|| 'Invalid authentication code');
      } finally {
        loadingPopup.close();
      }
    }
  }, [form, enableTwoFactor, close2FaPopup, refetchRecoveryCodes, t, loadingPopup]);

  const handleClose = useCallback(() => {
    form.reset();
    setError('');
    setQrCode('');
    close2FaPopup();
    setSuccessPopupOpened(false);
  }, [form, close2FaPopup]);

  const handleSuccessOk = useCallback(() => {
    setSuccessPopupOpened(false);
    onSuccessRef.current?.();
  }, []);

  const use2FaStyles = createStyles((theme) => ({
    checkbox: {
      [theme.fn.smallerThan('768')]: {
        justifyContent: 'center',
      },
    },
    stepIconStyle: {
      width: 30,
      height: 30,
      borderRadius: '50%',
      background: '#415284',
      marginRight: 16,
      flexShrink: 0, // 👈 防止被壓縮
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepIconTextStyle: {
      color: '#FFF',
      fontWeight: 500,
      fontSize: 16,
    },
    anchor: {
      color: '#465EE3',
      [theme.fn.smallerThan('768')]: {},
      [theme.fn.smallerThan('660')]: {},
    },
  }));
  const { classes: twoFaClasses } = use2FaStyles();

  const body = useMemo(
    () => (
      <>
        {/* Main 2FA Setup Modal (Scan QR/Enter Code) */}
        <Modal
          opened={opened2FaPopup}
          onClose={handleClose}
          title={t('Two factor authentication')}
          centered
          radius="md"
          size="auto"
          withCloseButton={false}
        >
          <Flex align="flex-start" mb={20}>
            {/* 左側 icon 區塊 */}
            <Flex className={twoFaClasses.stepIconStyle} mr={10}>
              <Text className={twoFaClasses.stepIconTextStyle}>1</Text>
            </Flex>
            <Box>
              {/* 右側標題文字 */}
              <Flex align="center" bg="#0000" h={30} mb={10}>
                <Text fw={400} fz={14}>
                  {t('Install a two factor authentication app on your mobile.')}
                </Text>
              </Flex>

              {/* 右側說明文字清單 */}
              <Flex direction="column" gap={6}>
                <Text fz={14}>
                  1. {t('Google_Authenticator')} (
                  <Anchor 
                    href="https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2" 
                    target="_blank"
                    rel="noopener noreferrer"
                    size="xs" 
                    fz={14} 
                    className={twoFaClasses.anchor}
                  >
                    Android
                  </Anchor>{' '}
                  /
                  <Anchor 
                    href="https://apps.apple.com/app/google-authenticator/id388497605" 
                    target="_blank"
                    rel="noopener noreferrer"
                    size="xs" 
                    fz={14} 
                    className={twoFaClasses.anchor}
                  >
                    iOS
                  </Anchor>
                  )
                </Text>
                <Text fz={14}>
                  2. {t('Duo_Mobile')} (
                  <Anchor 
                    href="https://play.google.com/store/apps/details?id=com.duosecurity.duomobile" 
                    target="_blank"
                    rel="noopener noreferrer"
                    size="xs" 
                    fz={14} 
                    className={twoFaClasses.anchor}
                  >
                    Android
                  </Anchor>{' '}
                  /
                  <Anchor 
                    href="https://apps.apple.com/app/duo-mobile/id422663827" 
                    target="_blank"
                    rel="noopener noreferrer"
                    size="xs" 
                    fz={14} 
                    className={twoFaClasses.anchor}
                  >
                    iOS
                  </Anchor>
                  )
                </Text>
                <Text fz={14}>
                  3. {t('Microsoft_Authenticator')} (
                  <Anchor 
                    href="https://play.google.com/store/apps/details?id=com.azure.authenticator" 
                    target="_blank"
                    rel="noopener noreferrer"
                    size="xs" 
                    fz={14} 
                    className={twoFaClasses.anchor}
                  >
                    Android
                  </Anchor>
                  /
                  <Anchor 
                    href="https://apps.apple.com/app/microsoft-authenticator/id983156458" 
                    target="_blank"
                    rel="noopener noreferrer"
                    size="xs" 
                    fz={14} 
                    className={twoFaClasses.anchor}
                  >
                    iOS
                  </Anchor>
                  )
                </Text>
              </Flex>
            </Box>
          </Flex>
          <Flex align="flex-start" mb={20}>
            {/* 左側 icon 區塊 */}
            <Flex className={twoFaClasses.stepIconStyle} mr={10}>
              <Text className={twoFaClasses.stepIconTextStyle}>2</Text>
            </Flex>
            <Paper style={{ backgroundColor: '#0000' }}>
              {/* 右側標題文字 */}
              <Flex align="center" bg="#0000" h={30} mb={10}>
                <Text fw={400} fz={14}>
                  {t('Open app and scan QR code or enter code below.')}
                </Text>
              </Flex>
              {qrCode && <img src={qrCode} alt="QR Code" style={{ width: '47%', height: '47%' }} />}
              <Text fw={400} fz={16} mt={10} c="#444">
                {twoFactorSecretPopup}
              </Text>
            </Paper>
          </Flex>
          <Flex align="flex-start" mb={20}>
            {/* 左側 icon 區塊 */}
            <Flex className={twoFaClasses.stepIconStyle} mr={10}>
              <Text className={twoFaClasses.stepIconTextStyle}>3</Text>
            </Flex>
            <Flex direction="column" w="100%" gap={6}>
              {/* 右側標題文字 */}
              <Flex align="center" bg="#0000" h={30}>
                <Text fw={500} fz={14}>
                  {t('Enter_the_generated_code_below')}
                </Text>
              </Flex>
              <OAMTextInput
                placeholder={t('Authentication_code').toString()}
                {...form.getInputProps('code')}
                error={error}
              />
            </Flex>
          </Flex>
          <Group position="right" mt="md">
            <OAMButton
              customType={OAMButtonType.LIGHT_OUTLINE}
              radius="xl"
              onClick={handleClose}
            >
              {t('Cancel')}
            </OAMButton>
            <OAMButton
              customType={OAMButtonType.DARK}
              onClick={handleSubmit}
              px="xl"
              radius="xl"
              disabled={form.values.code.length !== 6}
            >
              {t('Next')}
            </OAMButton>
          </Group>
        </Modal>

        {/* 2FA Enabled Success Modal (with Recovery Codes) */}
        <Modal
          opened={successPopupOpened}
          onClose={handleSuccessOk}
          title={null}
          centered
          radius="md"
          withCloseButton={false}
          size="auto"
          styles={{
            content: {
              padding: 0,
              borderRadius: 16,
            },
            body: {
              padding: 0,
            },
          }}
        >
          <Flex
            direction="column"
            p={24}
            style={{
              width: '100%',
              maxWidth: 500,
              boxSizing: 'border-box',
            }}
          >
            <Text fw={500} fz={16} mb={8} style={{ textAlign: 'left' }}>
              {t('Two_factor_authentication')}
            </Text>
            <Flex align="center" justify="center" mb={20} mt={8}>
              <Flex
                align="center"
                justify="center"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: '#00C7B1',
                  marginRight: 16,
                  flexShrink: 0,
                }}
              >
                <IconCheck style={{ color: '#fff', width: '50%', height: '50%' }} />
              </Flex>
              <Flex direction="column">
                <Text fz={15} fw={500} mb={14} style={{ color: '#444' }}>
                  {t('You_have_enabled_two_factor_authentication')}
                </Text>
                <Text fz={13} color="#444">
                  {t(
                    'To_access_your_account_use_your_normal_credentials_and_the_generated_code_from_the_mobile_authentication_apps',
                  )}
                </Text>
              </Flex>
            </Flex>

            <RecoveryCodesDisplay recoveryCodesData={recoveryCodesData} t={t} />

            <Flex justify="flex-end">
              <Button
                onClick={handleSuccessOk}
                radius="xl"
                size="md"
                style={{
                  minWidth: 100,
                  background: '#2D3A66',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: 16,
                  boxShadow: '0 2px 8px #e0e0e0',
                }}
              >
                OK
              </Button>
            </Flex>
          </Flex>
        </Modal>
      </>
    ),
    [
      opened2FaPopup,
      qrCode,
      error,
      form,
      successPopupOpened,
      recoveryCodesData,
      twoFaClasses,
      t,
      enableTwoFactor,
      refetchRecoveryCodes,
      handleSuccessOk,
      handleSubmit,
      handleClose,
      form.values,
      form.validate,
    ],
  );

  return { body, open };
};

function UserAccount() {
  const router = useRouter();
  const [statusOpened, { open: openStatus, close: closeStatus }] = useDisclosure(false);
  const { validateUsername } = useValidator();
  const { t } = useTranslation();
  const { classes, cx } = useStyles();
  const {
    changePassword: changePasswordPopup,
    changeLocation: changeLocationPopup,
    loadingPopup,
    message,
  } = usePopup();

  const account =
    useSelector<{
      name: string;
      email: string;
      language: string;
      timezone: string;
      formatDate: string;
      regionCode: string;
      locationCode: string;
      isAdmin: boolean;
      twoFAEnabled: boolean;
      sso: string;
      isAutoLogout: boolean;
      deviceGoogleAccount: string;
    }>(selectAccount);
  const userRole = useSelector(selectUserRole);
  const {
    data: OrganizationInfo,
    isSuccess: isOrganizationInfoSuccess,
    isLoading,
  } = useGetSettingInfoQuery(undefined, {
    skip: userRole.includes('T1'),
    refetchOnMountOrArgChange: true,
  });
  const dispatch = useDispatch();
  const { language: currentLanguage, changeLanguage } = useLanguageContext();
  const { data: regions } = useRegionsQuery();
  const { data: currencies } = useCurrenciesQuery();
  const { data: timezones } = useTimezonesQuery();
  const { data: languages } = useLanguagesQuery();
  const [generateTwoFactor] = useGenerateTwoFactorMutation();
  const [disableTwoFactor] = useDisableTwoFactorMutation();
  const [updateUserInfo] = useUpdateUserInfoMutation();
  const [deleteUserInfo] = useDeleteUserInfoMutation();
  const [getUserInfoQuery, getUserStatus] = useLazyGetUserInfoQuery();
  const [twoFactorChecked, setTwoFactorChecked] = useState(false);
  const [turnOffTwoFactorModalOpened, setTurnOffTwoFactorModalHandler] = useDisclosure(false);
  const [
    recoveryCodesModalOpened,
    { open: openRecoveryCodesModal, close: closeRecoveryCodesModal },
  ] = useDisclosure(false);
  const { data: recoveryCodesData } = useGetRecoveryCodesQuery(undefined, {
    skip: userRole.includes('T1'),
  });
  const { body: twoFactorAuthenticationPopupBody, open: openTwoFactorAuthenticationPopup } =
    useTwoFactorAuthenticationPopup();
  const [updateCurrentChannelPartner] = useUpdateCurrentChannelPartnerMutation();
  const [
    deleteAccountModalOpened,
    { open: openDeleteAccountModal, close: closeDeleteAccountModal },
  ] = useDisclosure(false);

  const ErrorMessageMap = {
    GOOGLE_ACCOUNT_CONFLICT: t('Google_account_conflict'),
    PERMISSION_DENIED: t('Permission_denied'),
  };

  const [errorTitle, setErrorTitle] = useState('');

  useEffect(() => {
    if (router.query?.deleteAccount) router.replace('/account#deleteAccount');
  }, [router]);

  useEffect(() => {
    //?status=failed&message=GOOGLE_ACCOUNT_CONFLICT
    if (router.isReady && router.query?.status === 'failed') {
      setErrorTitle(ErrorMessageMap?.[router.query.message as keyof typeof ErrorMessageMap]);
      openStatus();
    }
  }, [router.query]);

  function getFormValues(...props:any) {
    const browserLanguage = typeof window !== 'undefined' ? window.navigator.language : 'en';
    const browserTimezone = typeof window !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC';
    const data = {
      currentLanguage,
      name: props[0].name || '',
      email: props[0].email || '',
      languageCode: props[0].languageCode || browserLanguage || 'en',
      timezone: props[0].timezone || browserTimezone || 'UTC',
      formatDate: props[0].formatDate || props[0].dateFormat || 'DD/MM/YYYY',
      regionCode: OrganizationInfo?.data?.regionCode || props[0].regionCode || '',
      locationCode: OrganizationInfo?.data?.locationCode || props[0].locationCode || '',
      city: OrganizationInfo?.data?.city || '',
      state: OrganizationInfo?.data?.state || '',
      organizationName: OrganizationInfo?.data?.name || '',
      organizationCurrency: OrganizationInfo?.data?.currency || '',
      organizationTypes: OrganizationInfo?.data?.type || '',
      organizationOthersType: OrganizationInfo?.data?.otherType || '',
      organizationLocation: OrganizationInfo?.data?.locationCode || '',
      organizationCity: OrganizationInfo?.data?.city || '',
      organizationState: OrganizationInfo?.data?.state || '',
      address: OrganizationInfo?.data?.address || '',
      isAutoLogout: props[0].isAutoLogout || false,
      deviceGoogleAccount: props[0].deviceGoogleAccount || '',
    };
    console.log(
      '%c getFormValues',
      'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
      'OrganizationInfo',
      OrganizationInfo,
      'data',
      data,
      'props',
      props,
    );
    return data;
  }

  const handelOwnerDeletePopup = async () => {
    // openDeleteAccountModal(); // Open the delete account confirmation modal
    message.open({
      tit: t('Are you sure to delete account?'),
      msg: `${t("Please note that there's no option to restore the account and its data once deleted.")}`,
      leftBtn: t('Cancel'),
      leftBtnClick: () => {
        message.close();
      },
      rightBtn: t('Delete'),
      rightBtnClick: async () => {
        try {
          const { status } = await deleteUserInfo().unwrap();
          if (status === 200) {
            dispatch(clearAuthInfo()); // 登出
          } else {
            oamNotifications.show({
              title: t('Error'),
              message: t('Failed_to_delete_account'),
              color: 'red',
              autoClose: 3000,
            });
          }
        } catch (error) {
          console.error('Failed to delete account:', error);
          oamNotifications.show({
            title: t('Error'),
            message: t('Failed_to_delete_account'),
            color: 'red',
            autoClose: 3000,
          });
        } finally {
          message.close();
        }
      },
    });
  };

  const handelChangePasswordPopup = () => {
    changePasswordPopup.open({
      result: () => dispatch(clearAuthInfo()),
    });
  };

  const validateOthersName = useCallback(
    (value: string, values: Record<string, string>) => {
      if (values.type === OrganizationType.Others) {
        return validateUsername(value);
      }
      return null;
    },
    [validateUsername],
  );

  const form = useForm<Record<string, any>>({
    initialValues: getFormValues(account),
    validate: {
      name: validateUsername,
      deviceGoogleAccount: (value) => {
        if (value.trim() === '') {
          return null; // pass validation when empty string
        }
        return isEmail(t('Invalid_email'))(value);
      },
    },
  });

  const organizationForm = useForm<Record<string, any>>({
    initialValues: getFormValues(account),
    validate: {
      //organization: validateUsername,
      //othersName: validateUsername,
    },
  });

  const handleUpdateUserInfo = async () => {
    if (!form.validate().hasErrors) {
      const updateData: any = {};

      if (form.values.name?.trim()) {
        updateData.name = form.values.name;
      }
      if (form.values.languageCode?.trim()) {
        updateData.languageCode = form.values.languageCode;
      }
      if (form.values.formatDate?.trim()) {
        updateData.dateFormat = form.values.formatDate;
      }
      if (form.values.timezone?.trim()) {
        updateData.timezone = form.values.timezone;
      }
      if (userRole.includes('T1') && form.values.locationCode?.trim()) {
        updateData.locationCode = form.values.locationCode;
      }

      try {
        await updateUserInfo({
          userRole,
          body: updateData,
        }).unwrap();
        console.log('Profile updated!');

        getUserInfoQuery({ userRole }).unwrap().then((response) => {
          // Update language when user info is received
          // if (response?.data?.languageCode) {
          //   console.log('Updating language to:', response.data.languageCode);
          //   changeLanguage(response.data.languageCode);
          // }
        });
      } catch (err) {
        console.error('Failed to update profile:', err);
      }
    } else {
      // console.log(
      //   '%c handleUpdateUserInfo error',
      //   'color:#f00;font-family:system-ui;font-size:1rem;font-weight:bold',
      //   'form.validate()',
      //   form.validate(),
      // );
    }
  };

  // Modify useEffect to exclude language changes
  useEffect(() => {
    handleUpdateUserInfo();
  }, [
    form.values.timezone,
    form.values.formatDate,
    form.values.language,
    form.values.locationCode,
    form.values.languageCode,
  ]);

  useEffect(() => {
    if (!organizationForm.validate().hasErrors) {
      const updateData: any = {};

      if (organizationForm.isDirty('organizationTypes')) {
        updateData.type = organizationForm.values.organizationTypes;
        if (organizationForm.values.organizationTypes === 'Others') {
          updateData.otherType = organizationForm.values.organizationOthersType;
        }
      }

      if (Object.keys(updateData).length > 0) {
        updateCurrentChannelPartner({
          userRole,
          body: updateData,
        })
          .unwrap()
          .then(() => {
            // oamNotifications.show({
            //   title: t('Success'),
            //   message: t('Organization information updated successfully'),
            //   color: 'green',
            //   autoClose: 3000,
            // });
          })
          .catch((err) => {
            console.error('Failed to update organization information:', err);
            oamNotifications.show({
              title: t('Error'),
              message: t('Failed_to_update_organization_information'),
              color: 'red',
              autoClose: 3000,
            });
          });
      }
    }
  }, [organizationForm.values.organizationTypes, organizationForm.values.organizationOthersType]);

  const organizationLocation = {
    regionCode: form.values.regionCode,
    country: form.values.country,
    state: form.values.state,
    city: form.values.city,
    address: form.values.address,
  };
  const handelChangeLocationPopup = () => {
    changeLocationPopup.open({
      form: form.values,
      result: async (callBackData: any) => {
        try {
          console.log('callBackData', callBackData);
          organizationForm.setFieldValue('organizationLocation', callBackData.country);
          organizationForm.setFieldValue('organizationState', callBackData.state);
          organizationForm.setFieldValue('organizationCity', callBackData.city);
          organizationForm.setFieldValue('address', callBackData.address);

          await updateCurrentChannelPartner({
            userRole,
            body: {
              locationCode: callBackData.country,
              state: callBackData.state,
              city: callBackData.city,
              address: callBackData.address,
            },
          }).unwrap();
        } catch (err) {
          console.error('Failed to update location:', err);
          oamNotifications.show({
            title: t('Error'),
            message: t('Failed_to_update_location'),
            color: 'red',
            autoClose: 3000,
          });
        }
      },
    });
  };

  useEffect(() => {
    const data = getFormValues(account);
    console.log(
      '%c useEffect+ [account, currentLanguage, isOrganizationInfoSuccess]',
      'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
      'account',
      account,
      'data',
      data,
    );
    
    // Preserve user's current formatDate selection if it exists and is valid
    const currentFormatDate = form.values?.formatDate;
    if (currentFormatDate && timeFormatOptions.some(option => option.value === currentFormatDate)) {
      data.formatDate = currentFormatDate;
    }
    
    form.setValues(data);
    organizationForm.setValues(data);
  }, [account, isOrganizationInfoSuccess]);

  const avatarText = (account.name as string).toUpperCase().slice(0, 1);
  const readonlyDeviceGoogleAccount = account.deviceGoogleAccount;
  const [relatedGoogleAccountModalOpened, relatedGoogleAccountModalHandler] = useDisclosure(false);
  const [deleteGoogleAccountModalOpened, deleteGoogleAccountModalHandler] = useDisclosure(false);

  const handleOrganizationTypeOnchange = async (value: any) => {
    if (value === null) return;

    try {
      await updateCurrentChannelPartner({
        userRole,
        body: {
          type: value,
          ...(value === 'Others'
            ? { otherType: organizationForm.values.organizationOthersType }
            : {}),
        },
      }).unwrap();
    } catch (err) {
      console.error('Failed to update organization type:', err);
      oamNotifications.show({
        title: t('Error'),
        message: t('Failed_to_update_organization_type'),
        color: 'red',
        autoClose: 3000,
      });
    }
  };
  const handleTwoFactorSwitch = async (checked: boolean) => {
    console.log('handleTwoFactorSwitch called', checked);
    if (checked) {
      // Logic for enabling 2FA: Generate QR code and open the first 2FA modal
      try {
        loadingPopup.open();
        const response = await generateTwoFactor().unwrap();

        if (response?.data?.qrCodeImage) {
          openTwoFactorAuthenticationPopup({
            qrCodeImage: response.data.qrCodeImage,
            onSuccess: () => setTwoFactorChecked(true),
            secret: response.data.secret || '',
          });
        } else if (response?.statusCode === 401) {
          localStorage.removeItem('access_token');
          window.location.href = '/auth/signIn';
        } else {
          console.error('No QR code image in response');
          oamNotifications.show({
            title: t('Error'),
            message: t('Failed_to_generate_QR_code'),
            color: 'red',
            autoClose: 3000,
          });
        }
      } catch (error) {
        console.error('Failed to generate QR code:', error);
        oamNotifications.show({
          title: t('Error'),
          message: t('Failed_to_generate_QR_code'),
          color: 'red',
          autoClose: 3000,
        });
      } finally {
        loadingPopup.close();
      }
    } else {
      // Logic for disabling 2FA (triggered from the "Turn off 2FA" modal)
      try {
        loadingPopup.open();
        await disableTwoFactor().unwrap();
        setTwoFactorChecked(false);
        oamNotifications.show({
          title: t('Success'),
          message: t('Two_factor_authentication_has_been_disabled'),
          color: 'green',
          autoClose: 3000,
        });
      } catch (error) {
        console.error('Failed to disable 2FA:', error);
        oamNotifications.show({
          title: t('Error'),
          message: t('Failed_to_disable_two_factor_authentication'),
          color: 'red',
          autoClose: 3000,
        });
        // Revert the switch state since the operation failed
        setTwoFactorChecked(true); // Keep the switch checked on failure
      } finally {
        loadingPopup.close();
      }
    }
  };

  useEffect(() => {
    setTwoFactorChecked(!!account?.twoFAEnabled);
  }, [account?.twoFAEnabled]);

  const typeData = useMemo(
    () =>
      TYPE_DATA.map((item) => ({
        label: t(item.namespace),
        value: item.key,
      })),
    [TYPE_DATA, t],
  );

  return (
    <div className={classes.main}>
      {/* whole card */}
      <div className={classes.container}>
        <Avatar
          alt={avatarText}
          styles={(theme) => ({
            placeholder: {
              textAlign: 'center',
              fontSize: '64px',
              borderRadius: '50%',
              fontWeight: 500,
              background: '#465EE3',
              color: '#FFF',
              [theme.fn.smallerThan('768')]: {
                borderRadius: '50%',
              },
            },
            root: {
              width: rem(120),
              height: rem(120),
              [theme.fn.smallerThan('768')]: {
                margin: `${rem(30)} 0`,
                width: rem(100),
                height: rem(100),
              },
            },
          })}
        >
          {avatarText}
        </Avatar>
        {/* Inputs */}
        <form className={classes.form} onSubmit={form.onSubmit(() => {})}>
          <div className={classes.div}>
            <Text className={classes.title}>{t('General')}</Text>
            <div className={classes.inline}>
              <OAMTextInput
                key="UserName"
                label={t('Username')}
                className={classes.input}
                placeholder={t('Only_alphabets_allowed') as string}
                {...form.getInputProps('name')}
                onBlur={() => {
                  handleUpdateUserInfo();
                }}
              />

              <OAMTextInput
                key="Email"
                label={t('Email')}
                className={classes.input}
                disabled
                type="email"
                {...form.getInputProps('email')}
              />
            </div>

            <div className={classes.inline}>
              <OAMSelect
                className={classes.input}
                data={SUPPORTED_LANGUAGES.map(lang => ({
                  label: lang.localizedName,
                  value: lang.code,
                }))}
                id="Language"
                label={t('Language')}
                value={form.values.languageCode}
                onChange={(value:any) => {
                  console.log('Language select changed to:', value);
                  console.log('Current form values:', form.values);
                  if (value) {
                    form.setFieldValue('languageCode', value);
                    console.log('Calling changeLanguage with:', value);
                    changeLanguage(value);
                  }
                }}
              />
              <OAMSelect
                searchable
                className={classes.input}
                data={
                  timezones?.data ? timezones.data.map((timezone: any) => timezone.timezone) : []
                }
                id="Timezone"
                label={t('Timezone')}
                {...form.getInputProps('timezone')}
              />
            </div>
            <div className={classes.inline}>
              <OAMSelect
                className={classes.input}
                data={timeFormatOptions}
                id="FormatDate"
                label={t('Date_format')}
                {...form.getInputProps('formatDate')}
              />
            </div>

            <div key="Password" className={classes.row}>
              <Text className={classes.label}>{t('Password')}</Text>

              <OAMAnchor
                component="button"
                type="button"
                className={classes.text}
                onClick={handelChangePasswordPopup}
              >
                <Text className={classes.unstyleText}>{t('Change')}</Text>
              </OAMAnchor>
            </div>

            {userRole.includes('T2') && (
              <div className={classes.row} style={{ marginBottom: rem(10) }}>
                <div>
                  <Text className={classes.label}>{t('Two_factor_authentication')}</Text>
                  <Text c="#444444" fz="sm" fw={400} mb="md">
                    {t(
                      'When_setup_Two_factor_authentication_you_will_be_asked_for_additional_login_code_when_sign_in',
                    )}
                  </Text>
                </div>
                <Switch
                  size="sm"
                  color="lime.7"
                  checked={twoFactorChecked}
                  styles={{
                    body: {
                      width: '34px',
                      height: '21px',
                    },
                    track: {
                      width: '34px',
                      height: '21px',
                      minWidth: '21px',
                      backgroundColor: '#999',
                      borderColor: '#999',
                    },
                    thumb: {
                      width: '17.18px',
                      height: '17.18px',
                      backgroundColor: '#fff',
                      borderColor: '#fff',
                      left: twoFactorChecked ? 'calc(100% - 19px) !important' : '1.5px',
                    },
                  }}
                  onChange={(event) => {
                    console.log('Switch clicked', event.currentTarget.checked);
                    const checked = event.currentTarget.checked;
                    if (checked) {
                      handleTwoFactorSwitch(true);
                    } else if (twoFactorChecked) {
                      setTurnOffTwoFactorModalHandler.open();
                    } else {
                      console.log(
                        '2FA is already off or in an unexpected state, not opening turn off modal.',
                      );
                    }
                  }}
                />
              </div>
            )}
            {twoFactorChecked && (
              <Anchor
                href="#"
                size="xs"
                style={{
                  fontFamily: 'Helvetica Neue',
                  fontWeight: 400,
                  fontSize: 14,
                  lineHeight: '100%',
                  letterSpacing: '0%',
                  textDecoration: 'underline',
                  color: '#465EE3',
                }}
                onClick={(e) => {
                  e.preventDefault();
                  openRecoveryCodesModal();
                }}
              >
                {t('Recovery_codes')}
              </Anchor>
            )}
          </div>
          {/* divider 1 */}
          <Divider my="sm" />
          <div>
            <div className={classes.inline}>
              <Text className={classes.title} mt={18}>
                {t('Organization')}
              </Text>
            </div>
            {userRole.includes('T1') && (
              <div className={classes.inline}>
                <OAMSelect
                  key="OrganizationType"
                  required
                  customType={OAMSelectType.BORDER}
                  radius="md"
                  label={t('srs_form_country')}
                  rightSection={<IconChevronDown size="1rem" />}
                  dropdownPosition="bottom"
                  data={REGION_DATA}
                  disabled
                  {...form.getInputProps('regionCode')}
                  onChange={(value) => handleOrganizationTypeOnchange(value)}
                />
                {form.values.regionCode && (
                  <LocationFromBackend
                    hasLabel
                    label={t('Region_location')}
                    id="Location"
                    regionCode={form.values.regionCode as string}
                    {...form.getInputProps('locationCode')}
                    withinPortal
                  />
                )}
              </div>
            )}
            {userRole.includes('T2') && (
              <>
                <div className={classes.inline}>
                  <OAMTextInput
                    label={t('Organization_name')}
                    required
                    disabled
                    onBlurCapture={() => organizationForm.validate()}
                    {...organizationForm.getInputProps('organizationName')}
                  />

                  <OAMSelect
                    required
                    disabled
                    label={t('Organization_currency')}
                    rightSection={<IconChevronDown size="1rem" />}
                    styles={{ rightSection: { pointerEvents: 'none' } }}
                    data={
                      currencies?.data
                        ? currencies.data.map((currency: any) => currency.code)
                        : ['- -']
                    }
                    {...organizationForm.getInputProps('organizationCurrency')}
                  />
                </div>
                <div className={classes.inline}>
                  <OAMSelect
                    required
                    label={t('Organization_types')}
                    disabled={!account.isAdmin}
                    rightSection={<IconChevronDown size="1rem" />}
                    styles={{ rightSection: { pointerEvents: 'none' } }}
                    data={T1_CHANNEL_PARTNER_TYPE}
                    {...organizationForm.getInputProps('organizationTypes')}
                  />
                  {organizationForm.values.organizationTypes === 'Others' && (
                    <OAMTextInput
                      required
                      key="Others"
                      label={t('Others')}
                      disabled={!account.isAdmin}
                      className={classes.input}
                      {...organizationForm.getInputProps('organizationOthersType')}
                    />
                  )}
                </div>
                <div className={classes.row}>
                  <OAMTextInput
                    key="OrganizationLocation"
                    label={t('Organization_location')}
                    className={cx(classes.inputNoBorder, classes.inputInline)}
                    readOnly
                    value={
                      `${organizationForm.values?.organizationLocation ? organizationForm.values?.organizationLocation : '-'}, ${organizationForm.values?.organizationState ? organizationForm.values?.organizationState : '-'}, ${organizationForm.values?.organizationCity ? organizationForm.values?.organizationCity : '-'}, ${organizationForm.values?.address ? organizationForm.values?.address : '-'}`
                    }
                  />

                  {account.isAdmin && (
                    <OAMAnchor
                      component="button"
                      type="button"
                      className={classes.text}
                      onClick={handelChangeLocationPopup}
                    >
                      <Text className={classes.unstyleText}>{t('Change')}</Text>
                    </OAMAnchor>
                  )}
                </div>
              </>
            )}
          </div>

          {/* divider 2 */}
          {userRole.includes('T2') && !account.isAdmin && (
            <>
              <Divider my="sm" />
              <div id="deleteAccount">
                <OAMAnchor
                  customType={OAMAnchorType.RED}
                  mt={20}
                  mb={20}
                  component="button"
                  type="button"
                  className={classes.delButton}
                  onClick={handelOwnerDeletePopup}
                >
                  {t('Delete_account')}
                </OAMAnchor>
              </div>
            </>
          )}
        </form>
        <OAMDialog
          customType={OAMDialogType.MESSAGE}
          opened={statusOpened}
          onClose={closeStatus}
          title={errorTitle}
          rightButton={t('Ok')}
          onRightClick={() => {
            closeStatus();
            const { status, message, ...query } = router.query;
            router.replace({ pathname: '/account', query });
          }}
        />

        <OAMDialog
          customType={OAMDialogType.FORM}
          opened={relatedGoogleAccountModalOpened}
          onClose={relatedGoogleAccountModalHandler.close}
          title={t('Related_google_account')}
          leftButton={t('Cancel')}
          rightButton={t('Ok')}
          onLeftClick={() => {
            relatedGoogleAccountModalHandler.close();
            form.setFieldValue('deviceGoogleAccount', readonlyDeviceGoogleAccount);
            form.clearErrors();
          }}
          formSubmit={form.onSubmit(() => {
            form.getInputProps('deviceGoogleAccount').onChange(readonlyDeviceGoogleAccount);
            relatedGoogleAccountModalHandler.close();
          })}
        >
          <OAMTextInput
            key="OrganizationName"
            className={classes.input}
            {...form.getInputProps('deviceGoogleAccount')}
          />
        </OAMDialog>

        <OAMDialog
          customType={OAMDialogType.MESSAGE}
          opened={deleteGoogleAccountModalOpened}
          onClose={deleteGoogleAccountModalHandler.close}
          title={t('Delete_google_account')}
          leftButton={t('Cancel')}
          rightButton={t('Delete')}
          onLeftClick={deleteGoogleAccountModalHandler.close}
          onRightClick={() => {
            form.setFieldValue('deviceGoogleAccount', '');
            deleteGoogleAccountModalHandler.close();
          }}
        />

        {/* Turn off 2FA Modal */}
        <Modal
          opened={turnOffTwoFactorModalOpened}
          onClose={setTurnOffTwoFactorModalHandler.close}
          //title={t('Turn_off_2FA')}
          centered
          withCloseButton={false}
          size={340}
        >
          <Box py="md">
            <Text c="#444444" fz="sm" fw={400} mb="md">
              {t(
                'Turning_off_2FA_will_disable_your_current_setup_and_you_will_need_to_reconfigure_it_when_you_turn_it_back_on',
              )}
            </Text>
          </Box>
          <Group position="center" mt="md">
            <Button
              variant="outline"
              onClick={setTurnOffTwoFactorModalHandler.close}
              styles={{
                root: {
                  minWidth: 80,
                  borderRadius: 18,
                  padding: '8.5px 20px',
                  fontWeight: 'normal',
                  borderColor: 'rgba(65, 82, 132, 1)',
                  color: 'rgba(65, 82, 132, 1)',
                  '&:active': {
                    backgroundColor: 'rgba(234, 240, 247, 1) !important',
                  },
                },
              }}
            >
              {t('Cancel')}
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                // This button now triggers the actual disable logic
                setTurnOffTwoFactorModalHandler.close();
                handleTwoFactorSwitch(false);
              }}
              styles={{
                root: {
                  minWidth: 80,
                  borderRadius: 18,
                  padding: '8.5px 20px',
                  backgroundColor: 'rgba(65, 82, 132, 1)',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 'normal',
                  '&:hover': {
                    backgroundColor: 'rgba(1, 37, 107, 1) !important',
                  },
                  '&:active': {
                    backgroundColor: 'rgba(68, 68, 68, 1) !important',
                    transform: 'translateY(1px)',
                  },
                  '&:disabled': {
                    backgroundColor: 'rgba(65, 82, 132, 1) !important',
                    color: '#fff !important',
                    cursor: 'not-allowed',
                    opacity: 0.6,
                  },
                },
              }}
            >
              {t('Turn_off')}
            </Button>
          </Group>
        </Modal>

        {/* Recovery Codes Modal */}
        <Modal
          opened={recoveryCodesModalOpened}
          onClose={closeRecoveryCodesModal}
          title={null}
          withCloseButton={false}
          centered
          size="auto"
          styles={{
            content: {
              padding: 0,
              borderRadius: 16,
            },
            body: {
              padding: 0,
            },
          }}
        >
          <Flex
            direction="column"
            p={24}
            style={{
              width: '100%',
              maxWidth: 500,
              boxSizing: 'border-box',
            }}
          >
            <RecoveryCodesDisplay recoveryCodesData={recoveryCodesData} t={t} />
            <Flex justify="flex-end">
              <Button
                onClick={closeRecoveryCodesModal}
                radius="xl"
                size="md"
                style={{
                  minWidth: 100,
                  background: '#2D3A66',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: 16,
                  boxShadow: '0 2px 8px #e0e0e0',
                }}
              >
                {t('Ok')}
              </Button>
            </Flex>
          </Flex>
        </Modal>

        {/* Recovery Codes Modal (This is now part of the moved success modal) */}
        {twoFactorAuthenticationPopupBody}
      </div>

      {/* Delete Account Modal */}
      <Modal
        opened={deleteAccountModalOpened}
        onClose={closeDeleteAccountModal}
        title={t('Delete_account')}
        centered
        size="auto"
        styles={{
          title: {
            fontWeight: 600,
            fontSize: 16,
          },
        }}
      >
        <Box py="md">
          <Text c="#444444" fz="sm" fw={400} mb="md">
            {t('Are_you_sure_to_delete_account')}
            <br />
            {t('Please_note_that_there_s_no_option_to_restore_the_account_and_its_data_once_deleted')}
          </Text>
        </Box>
        <Group position="right" mt="md">
          <Button variant="outline" onClick={closeDeleteAccountModal}>
            {t('Cancel')}
          </Button>
          <Button
            color="red"
            onClick={async () => {
              try {
                const { status } = await deleteUserInfo().unwrap();
                if (status === 200) {
                  dispatch(clearAuthInfo()); // 登出
                } else {
                  oamNotifications.show({
                    title: t('Error'),
                    message: t('Failed_to_delete_account'),
                    color: 'red',
                    autoClose: 3000,
                  });
                }
              } catch (error) {
                console.error('Failed to delete account:', error);
                oamNotifications.show({
                  title: t('Error'),
                  message: t('Failed_to_delete_account'),
                  color: 'red',
                  autoClose: 3000,
                });
              } finally {
                closeDeleteAccountModal();
              }
            }}
          >
            {t('Delete')}
          </Button>
        </Group>
      </Modal>
    </div>
  );
}

export default UserAccount;

UserAccount.requireAuth = true;

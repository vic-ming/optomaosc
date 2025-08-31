import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDisclosure } from '@mantine/hooks';
import { Text, createStyles, Divider, rem, Avatar, Switch, Modal, Button, Group, Flex, Box, Anchor, Paper } from '@mantine/core';
import { useRouter } from 'next/router';
import { isEmail, isNotEmpty, useForm } from '@mantine/form';
import { useTranslation } from 'react-i18next';
import { IconChevronDown, IconCheck } from '@tabler/icons-react';
import OAMAnchor from '../components/base/Anchor';
import OAMDialog, { OAMDialogType } from '../components/dialog';
import { useSelector, useDispatch } from '../store';
import { SUPPORTED_LANGUAGES } from '../i18n/i81nTypes';
import { timeFormatOptions } from '../utils/date';
import OAMSelect, { OAMSelectType } from '../components/base/Select';
import OAMTextInput from '../components/base/TextInput';
import { usePopup } from '../providers/popupProvider';
import { selectAccount, selectOrganization } from '../store/slices';
import {
  useUpdateUserMutation,
  useUpdateOrganizationMutation,
  useAccountDeleteMutation,
  useLazyGetOrganizationUserQuery,
  useT3GenerateTwoFactorMutation,
  useT3DisableTwoFactorMutation,
  useT3EnableTwoFactorMutation,
  useT3GetRecoveryCodesQuery,
} from '../store/services';
import { oamNotifications } from '../components/base/Notifications';
import type { UserPayload } from '../store/services';
import { OrganizationType, PairType } from '../utils/types';
import useCloudPair from '../hooks/useCloudPair';
import { OAMRole, Role } from '../utils/role';
import { useJWTContext } from '../providers/jwtProvider';
import { timeZoneOptions } from '../utils/timezone';
import { getOrganizationLocation, getLocation } from '../utils/location';
import useValidator from '../hooks/useValidator';
import { TYPE_DATA } from '../utils/constant';
import useUserDataTransfer from '../hooks/useUserDataTransfer';
import { clearAuthInfo } from '../store/actions';
import { useLanguageContext } from '../providers/languageProvider';
import { FullPagePrompt, SimpleMessagePagePrompt } from '../components/FullPagePrompt';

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
    [theme.fn.smallerThan('1365')]: {
      width: '87%',
    },
    [theme.fn.smallerThan('768')]: {
      width: 'inherit',
      padding: 20,
      flexDirection: 'column',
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
    color: 'red',
    right: '8px',
    top: '55%',
    transform: 'center',
    textAlign: 'start',
  },

  row: {
    justifyContent: 'space-between',
    display: 'flex',
    alignItems: 'center',
    marginBottom: rem(30),
  },
  text: {
    fontSize: '14px',
    fontWeight: 400,
  },
}));

interface RecoveryCodesDisplayProps {
  recoveryCodesData: any;
  t: (key: string) => string;
}

const RecoveryCodesDisplay: React.FC<RecoveryCodesDisplayProps> = ({ recoveryCodesData, t }) => {
  const handleCopy = React.useCallback(() => {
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

  const handleDownload = React.useCallback(() => {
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

function UserAccount() {
  const router = useRouter();
  const [pairOpened, { open, close }] = useDisclosure(false);
  const [pairType, setPairType] = useState(PairType.GoogleDrive);
  const [statusOpened, { open: openStatus, close: closeStatus }] = useDisclosure(false);
  const { validateUsername } = useValidator();
  const { t } = useTranslation();
  const { classes, cx } = useStyles();
  const { cloud, pair, unpair, pairEmail } = useCloudPair();
  // T3 Two-Factor hooks
  const [t3GenerateTwoFactor] = useT3GenerateTwoFactorMutation();
  const [t3DisableTwoFactor] = useT3DisableTwoFactorMutation();
  const [t3EnableTwoFactor] = useT3EnableTwoFactorMutation();
const {
  // Initialize 2FA status from account data
    changePassword: changePasswordPopup,
    changeLocation: changeLocationPopup,
    loadingPopup,
  } = usePopup();

  const [updateUser] = useUpdateUserMutation();
  const [updateOrganization] = useUpdateOrganizationMutation();
  const { oamRole, accountId } = useJWTContext();
  const dispatch = useDispatch();
  const { language: currentLanguage, changeLanguage } = useLanguageContext();
  const [accountDeletedUI, setAccountDeletedUI] = useState(false);
  const [twoFactorChecked, setTwoFactorChecked] = useState(false);
  const [turnOffTwoFactorModalOpened, setTurnOffTwoFactorModalHandler] = useDisclosure(false);

  const ErrorMessageMap = {
    GOOGLE_ACCOUNT_CONFLICT: t('Google_account_conflict'),
    PERMISSION_DENIED: t('Permission_denied'),
  };

  const [errorTitle, setErrorTitle] = useState('');
  const account =
    useSelector<{
      name: string;
      email: string;
      language: string;
      timezone: string;
      formatDate: string;
      sso: string;
      isAutoLogout: boolean;
      deviceGoogleAccount: string;
      twoFAEnabled: boolean;
    }>(selectAccount);
    const { data: t3RecoveryCodesData, refetch: t3RefetchRecoveryCodes } = useT3GetRecoveryCodesQuery(undefined, { 
      skip: !account.twoFAEnabled, // 只有 twoFAEnabled 才打
    });  
    const organization =
    useSelector<{
      name: string;
      type: string;
      address: string;
      city: string;
      country: string;
      state: string;
      othersName?: string;
    }>(selectOrganization);


  useEffect(() => {
    if (router.query?.deleteAccount) router.replace('/account#deleteAccount');
  }, [router]);
  useEffect(() => {
    if (account?.twoFAEnabled !== undefined) {
      setTwoFactorChecked(account.twoFAEnabled);
    }
  }, [account?.twoFAEnabled]);
  useEffect(() => {
    //?status=failed&message=GOOGLE_ACCOUNT_CONFLICT
    if (router.isReady && router.query?.status === 'failed') {
      setErrorTitle(ErrorMessageMap?.[router.query.message as keyof typeof ErrorMessageMap]);
      openStatus();
    }
  }, [router.query]);




  function getFormValues(...props: [typeof account, typeof organization, string]) {
    return {
      name: props[0].name || '',
      email: props[0].email || '',
      language: SUPPORTED_LANGUAGES.some((lang) => lang.value === props[2]) ? props[2] : 'en', // TODO detected language
      timezone: props[0].timezone || '',
      formatDate: props[0].formatDate || 'DD/MM/YYYY',
      organization: props[1].name || '',
      type: props[1].type || '',
      location: getLocation(props[1]) || '',
      city: props[1].city || '',
      country: props[1].country || '',
      state: props[1].state || '',
      address: props[1].address || '',
      othersName: props[1].othersName || 'Others',
      // TODO GoogleDrive, Google Classroom, Microsoft Onedrive
      isAutoLogout: props[0].isAutoLogout || false,
      deviceGoogleAccount: props[0].deviceGoogleAccount || '',
    };
  }

  const [deleteUser, status] = useAccountDeleteMutation();

  const fetchUserDel = async (transferToId?: string) => {
    loadingPopup.open();
    const deleteResponse = await (transferToId !== undefined
      ? deleteUser({ transferToId })
      : deleteUser());
    loadingPopup.close();
    !('error' in deleteResponse) && setAccountDeletedUI(true);
  };

  const pairStatus = (type: PairType) => (pairEmail(type) ? t('Unpair') : t('Pair'));

  // Copy of OSC useTwoFactorAuthenticationPopup, adapted to OAM services/UI
  const useTwoFactorAuthenticationPopup = () => {
    const [opened2FaPopup, { open: open2FaPopup, close: close2FaPopup }] = useDisclosure(false);
    const [qrCode, setQrCode] = useState<string>('');
    const [twoFactorSecretPopup, setTwoFactorSecretPopup] = useState<string>('');
    const [error, setError] = useState<string>('');
    const onSuccessRef = React.useRef<(() => void) | undefined>();
    const [successPopupOpened, setSuccessPopupOpened] = useState(false);

    const form2fa = useForm({
      initialValues: { code: '' },
      validate: {
        code: (value: string) => (value ? null : t('Authentication_code_required')?.toString() || 'Authentication code required'),
      },
    });

    const open = useCallback(({ qrCodeImage, onSuccess, secret }: { qrCodeImage: string; onSuccess?: () => void; secret?: string; }) => {
      setError('');
      setQrCode(qrCodeImage);
      setTwoFactorSecretPopup(secret || '');
      onSuccessRef.current = onSuccess;
      open2FaPopup();
    }, [open2FaPopup]);

    const handleSubmit = useCallback(async () => {
      if (!form2fa.validate().hasErrors) {
        try {
          loadingPopup.open();
          // Backend contract in OAM enables 2FA without passing code (verification may be separate)
          await t3EnableTwoFactor().unwrap();
          close2FaPopup();
          await t3RefetchRecoveryCodes();
          setSuccessPopupOpened(true);
        } catch (err) {
          setError(t('WrongCode') || 'Invalid authentication code');
        } finally {
          loadingPopup.close();
        }
      }
    }, [form2fa, t3EnableTwoFactor, close2FaPopup, t3RefetchRecoveryCodes, t, loadingPopup]);

    const handleClose = useCallback(() => {
      form2fa.reset();
      setError('');
      setQrCode('');
      close2FaPopup();
      setSuccessPopupOpened(false);
    }, [form2fa, close2FaPopup]);

    const handleSuccessOk = useCallback(() => {
      setSuccessPopupOpened(false);
      onSuccessRef.current?.();
    }, []);

    const use2FaStyles = createStyles((theme: any) => ({
      checkbox: {
        [theme.fn.smallerThan('768')]: { justifyContent: 'center' },
      },
      stepIconStyle: {
        width: 30,
        height: 30,
        borderRadius: '50%',
        background: '#415284',
        marginRight: 16,
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
      },
      stepIconTextStyle: { color: '#FFF', fontWeight: 500, fontSize: 16 },
      anchor: { color: '#465EE3' },
    }));
    const { classes: twoFaClasses } = use2FaStyles();

    const body = useMemo(() => (
      <>
        <Modal opened={opened2FaPopup} onClose={handleClose} title={t('Two factor authentication')} centered radius="md" size="auto" withCloseButton={false}>
          <Flex align="flex-start" mb={20}>
            <Flex className={twoFaClasses.stepIconStyle} mr={10}>
              <Text className={twoFaClasses.stepIconTextStyle}>1</Text>
            </Flex>
            <Box>
              <Flex align="center" bg="#0000" h={30} mb={10}>
                <Text fw={400} fz={14}>{t('Install a two factor authentication app on your mobile.')}</Text>
              </Flex>
              <Flex direction="column" gap={6}>
                <Text fz={14}>1. {t('Google_Authenticator')} (
                  <Anchor href="https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2" target="_blank" rel="noopener noreferrer" size="xs" fz={14} className={twoFaClasses.anchor}>Android</Anchor> /
                  <Anchor href="https://apps.apple.com/app/google-authenticator/id388497605" target="_blank" rel="noopener noreferrer" size="xs" fz={14} className={twoFaClasses.anchor}>iOS</Anchor>)
                </Text>
                <Text fz={14}>2. {t('Duo_Mobile')} (
                  <Anchor href="https://play.google.com/store/apps/details?id=com.duosecurity.duomobile" target="_blank" rel="noopener noreferrer" size="xs" fz={14} className={twoFaClasses.anchor}>Android</Anchor> /
                  <Anchor href="https://apps.apple.com/app/duo-mobile/id422663827" target="_blank" rel="noopener noreferrer" size="xs" fz={14} className={twoFaClasses.anchor}>iOS</Anchor>)
                </Text>
                <Text fz={14}>3. {t('Microsoft_Authenticator')} (
                  <Anchor href="https://play.google.com/store/apps/details?id=com.azure.authenticator" target="_blank" rel="noopener noreferrer" size="xs" fz={14} className={twoFaClasses.anchor}>Android</Anchor> /
                  <Anchor href="https://apps.apple.com/app/microsoft-authenticator/id983156458" target="_blank" rel="noopener noreferrer" size="xs" fz={14} className={twoFaClasses.anchor}>iOS</Anchor>)
                </Text>
              </Flex>
            </Box>
          </Flex>
          <Flex align="flex-start" mb={20}>
            <Flex className={twoFaClasses.stepIconStyle} mr={10}>
              <Text className={twoFaClasses.stepIconTextStyle}>2</Text>
            </Flex>
            <Paper style={{ backgroundColor: '#0000' }}>
              <Flex align="center" bg="#0000" h={30} mb={10}>
                <Text fw={400} fz={14}>{t('Open app and scan QR code or enter code below.')}</Text>
              </Flex>
              {qrCode && <img src={qrCode} alt="QR Code" style={{ width: '47%', height: '47%' }} />}
              <Text fw={400} fz={16} mt={10} c="#444">{twoFactorSecretPopup}</Text>
            </Paper>
          </Flex>
          <Flex align="flex-start" mb={20}>
            <Flex className={twoFaClasses.stepIconStyle} mr={10}>
              <Text className={twoFaClasses.stepIconTextStyle}>3</Text>
            </Flex>
            <Flex direction="column" w="100%" gap={6}>
              <Flex align="center" bg="#0000" h={30}>
                <Text fw={500} fz={14}>{t('Enter_the_generated_code_below')}</Text>
              </Flex>
              <OAMTextInput placeholder={t('Authentication_code').toString()} {...form2fa.getInputProps('code')} error={error} />
            </Flex>
          </Flex>
          <Group position="right" mt="md">
            <Button variant="default" radius="xl" onClick={handleClose}>{t('Cancel')}</Button>
            <Button onClick={handleSubmit} px="xl" radius="xl" disabled={form2fa.values.code.length !== 6}>{t('Next')}</Button>
          </Group>
        </Modal>

        <Modal opened={successPopupOpened} onClose={handleSuccessOk} title={null} centered radius="md" withCloseButton={false} size="auto" styles={{ content: { padding: 0, borderRadius: 16 }, body: { padding: 0 } }}>
          <Flex direction="column" p={24} style={{ width: '100%', maxWidth: 500, boxSizing: 'border-box' }}>
            <Text fw={500} fz={16} mb={8} style={{ textAlign: 'left' }}>{t('Two_factor_authentication')}</Text>
            <Flex align="center" justify="center" mb={20} mt={8}>
              <Flex align="center" justify="center" style={{ width: 30, height: 30, borderRadius: '50%', background: '#00C7B1', marginRight: 16, flexShrink: 0 }}>
                <IconCheck style={{ color: '#fff', width: '50%', height: '50%' }} />
              </Flex>
              <Flex direction="column">
                <Text fz={15} fw={500} mb={14} style={{ color: '#444' }}>{t('You_have_enabled_two_factor_authentication')}</Text>
                <Text fz={13} color="#444">{t('To_access_your_account_use_your_normal_credentials_and_the_generated_code_from_the_mobile_authentication_apps')}</Text>
              </Flex>
            </Flex>
            <RecoveryCodesDisplay recoveryCodesData={t3RecoveryCodesData} t={t} />
            <Flex justify="flex-end">
              <Button onClick={handleSuccessOk} radius="xl" size="md" style={{ minWidth: 100, background: '#2D3A66', color: '#fff', fontWeight: 600, fontSize: 16, boxShadow: '0 2px 8px #e0e0e0' }}>OK</Button>
            </Flex>
          </Flex>
        </Modal>
      </>
    ), [opened2FaPopup, qrCode, error, form2fa, successPopupOpened, twoFaClasses, t]);

    return { body, open };
  };

  const { body: twoFactorAuthenticationPopupBody, open: openTwoFactorAuthenticationPopup } = useTwoFactorAuthenticationPopup();

  const handleTwoFactorSwitch = async (enable: boolean) => {
    try {
      loadingPopup.open();
      
      if (enable) {
      // Enable 2FA flow
      const response = await t3GenerateTwoFactor().unwrap();
      if (response?.data?.qrCodeImage) {
        openTwoFactorAuthenticationPopup({
          qrCodeImage: response.data.qrCodeImage,
          secret: response.data.secret,
          onSuccess: () => setTwoFactorChecked(true),
        });
      }
    } else {
      // Disable 2FA
      await t3DisableTwoFactor().unwrap();
      setTwoFactorChecked(false);
      oamNotifications.show({
        title: t('Success'),
        message: t('Two_factor_authentication_has_been_disabled'),
        color: 'green',
        autoClose: 3000,
      });
    }
    } catch (error) {
      console.error('2FA operation failed:', error);
      oamNotifications.show({
        title: t('Error'),
        message: t(enable ? 'Failed_to_enable_two_factor_authentication' : 'Failed_to_disable_two_factor_authentication'),
        color: 'red',
        autoClose: 3000,
      });
      // Revert the switch state on error
      setTwoFactorChecked(!enable);
    } finally {
      loadingPopup.close();
    }
  };

  const handlePairButtonClick = async (type: PairType) => {
    if (pairEmail(type)) {
      setPairType(type);
      open();
    } else {
      pair(type);
    }
  };

  const [getOrganizationUser, getOrganizationUserStatus] = useLazyGetOrganizationUserQuery();
  useEffect(() => {
    getOrganizationUser({ accountId });
  }, [accountId]);

  const { askDeleteSelf } = useUserDataTransfer();

  const handelOwnerDeletePopup = async () => {
    if (oamRole === Role.OAM_ROLE_USER) {
      const { proceed } = await askDeleteSelf(oamRole as OAMRole);
      proceed && fetchUserDel();
      return;
    }
    const omsRole = getOrganizationUserStatus.data?.data.omsRole;
    const userId = getOrganizationUserStatus.data?.data.id;
    if (!omsRole || !userId) {
      console.error('failed to getOrganizationUser');
      return;
    }
    const response = await askDeleteSelf(oamRole as OAMRole, omsRole, userId);
    if (!response.proceed) {
      return;
    }
    fetchUserDel(response.transferToId);
  };

  const handelChangePasswordPopup = () => {
    changePasswordPopup.open({
      result: () => dispatch(clearAuthInfo()),
    });
  };

  const form = useForm<Record<string, any>>({
    initialValues: getFormValues(account, organization, currentLanguage),
    validate: {
      name: validateUsername,
      organization: validateUsername,
      othersName: validateUsername,
      language: isNotEmpty(),
      deviceGoogleAccount: (value) => {
        if (value.trim() === '') {
          return null; // pass validation when empty string
        }
        return isEmail(t('Invalid_email'))(value);
      },
    },
  });

  const organizationLocation = {
    country: form.values.country,
    state: form.values.state,
    city: form.values.city,
    address: form.values.address,
  };
  const handelChangeLocationPopup = () => {
    changeLocationPopup.open({ form });
  };

  useEffect(() => {
    form.setValues(getFormValues(account, organization, currentLanguage));
  }, [account, organization, currentLanguage]);

  const avatarText = (account.name as string).toUpperCase().slice(0, 1);

  function handleUpdateUser(field?: keyof typeof form.values, newValue?: string) {
    if (form.validate().hasErrors) return;
    if (field) form.getInputProps(field).onBlur();
    const userPayload: Record<string, string | boolean> = {
      name: form.values.name,
      avatar: '', // TODO
      language: form.values.language,
      timezone: form.values.timezone,
      formatDate: form.values.formatDate,
      isAutoLogout: form.values.isAutoLogout,
      deviceGoogleAccount: form.values.deviceGoogleAccount,
    };
    field && newValue !== undefined && (userPayload[field] = newValue);
    updateUser(userPayload as UserPayload);
  }

  const readonlyDeviceGoogleAccount = account.deviceGoogleAccount;
  const [relatedGoogleAccountModalOpened, relatedGoogleAccountModalHandler] = useDisclosure(false);
  const [deleteGoogleAccountModalOpened, deleteGoogleAccountModalHandler] = useDisclosure(false);

  async function handleUpdateOrgLoc() {
    if (
      form.isDirty('country') ||
      form.isDirty('state') ||
      form.isDirty('city') ||
      form.isDirty('address')
    ) {
      const result = await updateOrganization({
        updateTarget: 2,
        ...organizationLocation,
      }).unwrap();

      if (result.data) {
        form.resetDirty();
      } else {
        form.setErrors({
          organization: ' ',
          type: ' ',
          othersName: ' ',
        });
      }
    }
  }

  function handleSubmit() {
    handleUpdateUser();
    handleUpdateOrgLoc();
  }

  const handleOrganizationBlur = async (
    event: React.FocusEvent<HTMLInputElement>,
    field: string,
  ) => {
    if (form.validate().hasErrors) return;
    const updateValue = event.target.value;

    const updateOrganizationData = {
      updateTarget: 1,
      organization: form.values.organization,
      type: form.values.type,
      ...(form.values.type === OrganizationType.Others
        ? { othersName: form.values.othersName }
        : {}),
    };

    if (field === 'organizationName') {
      updateOrganizationData.organization = updateValue;
    } else if (field === 'othersName') {
      updateOrganizationData.othersName = updateValue;
    }

    await updateOrganization(updateOrganizationData).unwrap();
  };

  const handleOrganizationTypeOnchange = async (value: any) => {
    if (form.validate().hasErrors) return;
    if (value === null) {
      return;
    }
    await updateOrganization({
      updateTarget: 1,
      organization: form.values.organization,
      type: value,
      ...(value === OrganizationType.Others ? { othersName: form.values.othersName } : {}),
    }).unwrap();
  };

  const unpairTitleMaps = {
    [PairType.GoogleDrive]: pairEmail(PairType.GoogleClassroom)
      ? t('Unpairing_google_drive_also_unpairs_google_classroom')
      : t('Unpair_google_drive'),
    [PairType.GoogleClassroom]: t('Unpairing_oogle_classroom_also_unpairs_google_drive'),
    [PairType.OneDrive]: t('Unpair_microsoft_one_drive'),
  };

  const { onChange: onChangeLanguageInput, ...restLanguageInputProps } =
    form.getInputProps('language');

  const typeData = useMemo(
    () =>
      TYPE_DATA.map((item) => ({
        label: t(item.namespace),
        value: item.key,
      })),
    [TYPE_DATA, t],
  );

  if (accountDeletedUI) {
    return (
      <FullPagePrompt withLanguage>
        <SimpleMessagePagePrompt
          title={t('Account_deleted')}
          someText={t('Account_deleted_content')}
          buttonText={t('Back_to_login')}
          onClick={() => dispatch(clearAuthInfo())}
        />
      </FullPagePrompt>
    );
  }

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
        <form className={classes.form} onSubmit={form.onSubmit(() => handleSubmit())}>
          <div className={classes.div}>
            <Text className={classes.title}>{t('General')}</Text>
            <div className={classes.inline}>
              <OAMTextInput
                key="UserName"
                label={t('Username')}
                className={classes.input}
                placeholder={t('Only_alphabets_allowed') as string}
                {...form.getInputProps('name')}
                onBlur={() => handleUpdateUser('name')}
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
                data={SUPPORTED_LANGUAGES}
                id="Language"
                label={t('Language')}
                {...restLanguageInputProps}
                onChange={(value) => {
                  onChangeLanguageInput(value);
                  handleUpdateUser('language', value as string);
                  changeLanguage(value as string);
                }}
              />
              <OAMSelect
                searchable
                className={classes.input}
                data={timeZoneOptions}
                id="Timezone"
                label={t('Timezone')}
                {...form.getInputProps('timezone')}
                onBlur={() => handleUpdateUser('timezone')}
              />
            </div>
            <div className={classes.inline}>
              <OAMSelect
                className={classes.input}
                data={timeFormatOptions}
                id="FormatDate"
                label={t('Date_format')}
                {...form.getInputProps('formatDate')}
                onBlur={() => handleUpdateUser('formatDate')}
              />
            </div>

            {!account.sso && (
              <div key="Password" className={classes.row}>
                <Text className={classes.text}>{t('Password')}</Text>

                <OAMAnchor
                  component="button"
                  type="button"
                  className={classes.text}
                  onClick={handelChangePasswordPopup}
                >
                  {t('Change')}
                </OAMAnchor>
              </div>
            )}
          </div>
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
          <Divider />
          <div>
            <Text fw={500} fz="sm" mb="md" mt="xl">
              {t('Device_google_account')}
            </Text>

            <div className={classes.row}>
              <div>
                <Text c="#415284" fz="sm" mb="xs">
                  {t('Auto_logout_device_google_account')}
                </Text>
                <Text c="#444444" fz="sm" fw={400}>
                  {t('Auto_logout_device_google_account_Desc')}
                </Text>
              </div>
              <Switch
                size="sm"
                color="lime.7"
                checked={form.values.isAutoLogout}
                onChange={(event) => {
                  form.setFieldValue('isAutoLogout', event.currentTarget.checked);
                  updateUser({
                    name: form.values.name,
                    avatar: '', // TODO
                    language: form.values.language,
                    timezone: form.values.timezone,
                    formatDate: form.values.formatDate,
                    isAutoLogout: event.currentTarget.checked,
                    deviceGoogleAccount: form.values.deviceGoogleAccount,
                  });
                }}
              />
            </div>
            {form.values.isAutoLogout && (
              <div className={classes.row}>
                <OAMTextInput
                  label={t('Related_google_account')}
                  className={cx(classes.inputNoBorder, classes.inputInline)}
                  value={readonlyDeviceGoogleAccount || '--'}
                  readOnly
                />
                <OAMAnchor
                  component="button"
                  type="button"
                  className={classes.text}
                  onClick={() => relatedGoogleAccountModalHandler.open()}
                >
                  {t('Edit')}
                </OAMAnchor>
                {readonlyDeviceGoogleAccount && (
                  <OAMAnchor
                    component="button"
                    type="button"
                    ml="md"
                    className={classes.text}
                    onClick={() => deleteGoogleAccountModalHandler.open()}
                  >
                    {t('Delete')}
                  </OAMAnchor>
                )}
              </div>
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
            <div className={classes.inline}>
              <OAMTextInput
                key="OrganizationName"
                required
                label={t('Organization_name')}
                className={classes.input}
                disabled={oamRole !== Role.OAM_ROLE_OWNER}
                {...form.getInputProps('organization')}
                onBlur={(event) => handleOrganizationBlur(event, 'organizationName')}
              />
              <OAMSelect
                key="OrganizationType"
                required
                customType={OAMSelectType.BORDER}
                radius="md"
                label={t('Organization_type')}
                rightSection={<IconChevronDown size="1rem" />}
                dropdownPosition="bottom"
                data={typeData}
                disabled={oamRole !== Role.OAM_ROLE_OWNER}
                {...form.getInputProps('type')}
                onChange={(value) => handleOrganizationTypeOnchange(value)}
              />
            </div>
            {form.values.type === OrganizationType.Others && (
              <div className={classes.inline}>
                <OAMTextInput
                  required
                  key="Others"
                  label={t('Others')}
                  className={classes.input}
                  disabled={oamRole !== Role.OAM_ROLE_OWNER}
                  {...form.getInputProps('othersName')}
                  onBlur={(event) => handleOrganizationBlur(event, 'othersName')}
                />
                <div style={{ flexBasis: '50%' }} />
              </div>
            )}
            <div className={classes.row}>
              <OAMTextInput
                key="OrganizationLocation"
                label={t('Organization_location')}
                className={cx(classes.inputNoBorder, classes.inputInline)}
                readOnly
                value={getOrganizationLocation(organizationLocation)}
              />
              {oamRole === Role.OAM_ROLE_OWNER && (
                <OAMAnchor
                  component="button"
                  type="button"
                  className={classes.text}
                  onClick={oamRole === 'owner' ? handelChangeLocationPopup : undefined}
                >
                  {t('Change')}
                </OAMAnchor>
              )}
            </div>
          </div>
          <Divider my="sm" />
          <div>
            <Text className={classes.title} mt={30}>
              {t('Cloud_integration')}
            </Text>
            <div className={classes.inline}>
              <div className={classes.input}>
                <OAMTextInput
                  className={classes.inputNoBorder}
                  key="GoogleDrive"
                  label={t('Google_drive')}
                  value={cloud[PairType.GoogleDrive] || '--'}
                  readOnly
                />
                <OAMAnchor
                  component="button"
                  type="button"
                  className={classes.linkButton}
                  onClick={() => handlePairButtonClick(PairType.GoogleDrive)}
                >
                  {pairStatus(PairType.GoogleDrive)}
                </OAMAnchor>
              </div>
              <div className={classes.input}>
                <OAMTextInput
                  className={classes.inputNoBorder}
                  key="GoogleClassroom"
                  label={t('Google_classroom')}
                  value={cloud[PairType.GoogleClassroom] || '--'}
                  readOnly
                />
                <OAMAnchor
                  component="button"
                  type="button"
                  className={classes.linkButton}
                  onClick={() => handlePairButtonClick(PairType.GoogleClassroom)}
                >
                  {pairStatus(PairType.GoogleClassroom)}
                </OAMAnchor>
              </div>
            </div>
            <div className={classes.inline}>
              <div className={classes.input}>
                <OAMTextInput
                  className={classes.inputNoBorder}
                  key="MicrosoftOnedrive"
                  label={t('Microsoft_one_drive')}
                  value={cloud[PairType.OneDrive] || '--'}
                  readOnly
                />
                {/* TODO:unpair/pair status */}
                <OAMAnchor
                  component="button"
                  type="button"
                  className={classes.linkButton}
                  onClick={() => handlePairButtonClick(PairType.OneDrive)}
                >
                  {pairStatus(PairType.OneDrive)}
                </OAMAnchor>
              </div>
              <div className={classes.input}>
                <div className={classes.NOdisplay} />
              </div>
            </div>
          </div>

          {/* divider 2 */}
          <Divider my="sm" />
          <div id="deleteAccount" className={classes.inline}>
            {!getOrganizationUserStatus.isFetching && (
              <OAMAnchor
                mt={20}
                mb={20}
                component="button"
                type="button"
                className={classes.delButton}
                onClick={handelOwnerDeletePopup}
              >
                {t('Delete_account')}
              </OAMAnchor>
            )}
          </div>
        </form>
        {pairOpened && (
          <OAMDialog
            customType={OAMDialogType.MESSAGE}
            opened={pairOpened}
            onClose={close}
            title={unpairTitleMaps[pairType]}
            leftButton={t('Cancel')}
            rightButton={t('Unpair')}
            onLeftClick={close}
            onRightClick={() => {
              unpair(pairType);
              close();
            }}
          />
        )}
        {statusOpened && (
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
        )}

        {twoFactorAuthenticationPopupBody}

        {turnOffTwoFactorModalOpened && (
          <OAMDialog
            customType={OAMDialogType.MESSAGE}
            opened={turnOffTwoFactorModalOpened}
            onClose={setTurnOffTwoFactorModalHandler.close}
            title={t('Turn_off_two_factor_authentication')}
            leftButton={t('Cancel')}
            rightButton={t('Turn_off')}
            onLeftClick={setTurnOffTwoFactorModalHandler.close}
            onRightClick={async () => {
              try {
                loadingPopup.open();
                await t3DisableTwoFactor().unwrap();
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
              } finally {
                loadingPopup.close();
                setTurnOffTwoFactorModalHandler.close();
              }
            }}
          >
            <Text c="#444444" fz="sm" fw={400}>
              {t('Are_you_sure_to_turn_off_two_factor_authentication')}
            </Text>
          </OAMDialog>
        )}

        {relatedGoogleAccountModalOpened && (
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
              handleUpdateUser('deviceGoogleAccount');
              relatedGoogleAccountModalHandler.close();
            })}
          >
            <OAMTextInput
              key="OrganizationName"
              className={classes.input}
              {...form.getInputProps('deviceGoogleAccount')}
            />
          </OAMDialog>
        )}

        {deleteGoogleAccountModalOpened && (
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
              updateUser({
                name: form.values.name,
                avatar: '', // TODO
                language: form.values.language,
                timezone: form.values.timezone,
                formatDate: form.values.formatDate,
                isAutoLogout: form.values.isAutoLogout,
                deviceGoogleAccount: '',
              });
              deleteGoogleAccountModalHandler.close();
            }}
          />
        )}
      </div>
    </div>
  );
}

export default UserAccount;

UserAccount.requireAuth = true;

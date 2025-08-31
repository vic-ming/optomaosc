import { useState } from 'react';
import {
  Container,
  Text,
  TextInput,
  rem,
  createStyles,
  Box,
  Checkbox,
  Anchor,
  PinInput,
  Group,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import { useT3Verify2FAMutation } from '../../store/services/twoFactorAuthService';
import { setAuthInfo, clearAuthInfo } from '@optoma/shared/store/actions';

const useStyles = createStyles((theme) => ({
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FB',
    padding: rem(20),
  },
  form: {
    width: '100%',
    maxWidth: rem(480),
    padding: rem(40),
    backgroundColor: 'white',
    borderRadius: rem(16),
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.08)',
    [theme.fn.smallerThan('sm')]: {
      padding: rem(16),
      maxWidth: '100%',
      borderRadius: rem(8),
    },
  },
  title: {
    fontSize: rem(18),
    fontWeight: 500,
    color: '#415284',
    marginBottom: rem(16),
    textAlign: 'left',
    fontFamily: 'Helvetica Neue',
    lineHeight: '100%',
    letterSpacing: '0%',
  },
  description: {
    color: '#444444',
    marginBottom: rem(20),
    textAlign: 'left',
    fontSize: rem(14),
    fontWeight: 400,
    fontFamily: 'Helvetica Neue',
    lineHeight: '100%',
    letterSpacing: '0%',
  },
  codeInput: {
    display: 'flex',
    justifyContent: 'center',
    gap: rem(8),
    marginBottom: rem(8),
    flexWrap: 'nowrap',
    width: '100%',
    maxWidth: '100%',
    [theme.fn.smallerThan('xs')]: {
      justifyContent: 'center',
      gap: rem(4),
      marginBottom: rem(4),
    },
    [theme.fn.largerThan('xs')]: {
      justifyContent: 'flex-start',
    },
    [theme.fn.largerThan('sm')]: {
      justifyContent: 'center',
    },
    '& .mantine-PinInput-input': {
      textAlign: 'center',
      fontSize: rem(28),
      height: '60px',
      width: '14vw',
      minWidth: '60px',
      maxWidth: '60px',
      borderRadius: rem(10),
      backgroundColor: '#0000',
      border: `1px solid #E5E7EB`,
      boxSizing: 'border-box',
      transition: 'all 0.2s',
      '&:focus': {
        borderColor: '#01256B',
        boxShadow: '0 0 0 2px rgba(1, 37, 107, 0.1)',
      },
      [theme.fn.smallerThan('sm')]: {
        fontSize: rem(18),
        height: '60px',
        minWidth: '40px',
        maxWidth: '40px',
        borderRadius: rem(6),
      },
    },
  },
  checkbox: {
    marginTop: rem(24),
    marginBottom: rem(32),
    '& .mantine-Checkbox-label': {
      color: '#666666',
      fontSize: rem(14),
    },
    [theme.fn.smallerThan('sm')]: {
      marginTop: rem(12),
      marginBottom: rem(16),
      '& .mantine-Checkbox-label': {
        fontSize: rem(12),
      },
    },
  },
  buttonWrapper: {
    marginTop: rem(32),
    [theme.fn.smallerThan('sm')]: {
      marginTop: rem(16),
    },
  },
  recoveryCode: {
    fontFamily: 'Helvetica Neue',
    fontWeight: 400,
    fontSize: rem(14),
    lineHeight: '100%',
    letterSpacing: '0%',
    textAlign: 'right',
    textDecoration: 'underline',
    textDecorationStyle: 'solid',
    textDecorationOffset: '0%',
    textDecorationThickness: '0%',
    color: '#465EE3',
    display: 'block',
    marginTop: rem(16),
    [theme.fn.smallerThan('sm')]: {
      fontSize: rem(12),
      marginTop: rem(8),
    },
  },
}));

export default function TwoFactorAuth() {
  const { classes } = useStyles();
  const { t } = useTranslation();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRecoveryCode, setShowRecoveryCode] = useState(true);
  const dispatch = useDispatch();
  const [verify2FA] = useT3Verify2FAMutation();

  const form = useForm({
    initialValues: {
      code: '',
      rememberDevice: false,
    },
    validate: {
      code: (value) => (value.length === 6 ? null : t('Invalid_code')),
    },
  });

  /**
   * Handle two-factor authentication code submission
   * @param {object} values - Form values
   * @param {string} values.code - 2FA code
   * @param {boolean} values.rememberDevice - Whether to remember this device
   */
  const handleSubmit = async (values: { code: string; rememberDevice: boolean }) => {
    setIsSubmitting(true);
    try {
      const twoFactorTemporaryToken = localStorage.getItem('twoFactorTempToken');
      if (!twoFactorTemporaryToken) {
        router.push('/auth/signIn');
        return;
      }

      const response = await verify2FA({
        twoFactorTemporaryToken,
        code: showRecoveryCode?values.code:null,
        recoveryCode: !showRecoveryCode?values.code:null,
        rememberDevice: values.rememberDevice,
      }).unwrap();

      if (response.data) {
        const loginData_userRole = localStorage.getItem('loginData_userRole') || '';
        localStorage.removeItem('loginData_userRole');
        localStorage.removeItem('twoFactorTempToken');

        if (values.rememberDevice && response.data.deviceToken) {
          const expiryDate = new Date();
          expiryDate.setDate(expiryDate.getDate() + 30);
          localStorage.setItem('deviceToken', response.data.deviceToken);
          localStorage.setItem('deviceTokenExpiry', expiryDate.toISOString());
        }

        dispatch(
          setAuthInfo({
            accessToken: response.data.accessToken,
            refreshToken: response.data.refreshToken,
            userRole: loginData_userRole,
          })
        );
        router.push('/dashboard');
      } else {
        form.setFieldError('code', t('Invalid_verification_code'));
      }
    } catch (error: any) {
      // Check if error response contains INVALID_TOKEN code
      if (error?.data?.code === 'INVALID_TOKEN') {
        // Clear authentication information and redirect to home page
        localStorage.removeItem('loginData_userRole');
        localStorage.removeItem('twoFactorTempToken');
        localStorage.removeItem('deviceToken');
        localStorage.removeItem('deviceTokenExpiry');
        dispatch(clearAuthInfo());
        router.push('/');
      } else {
        form.setFieldError('code', t('Invalid_verification_code'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={classes.container}>
      <Box className={classes.form}>
        <Text className={classes.title}>{t('Two-Factor Authentication')}</Text>
        
        <Text className={classes.description}>

          {showRecoveryCode?t('Enter 6 digit code from your mobile authentication app.')
          :t('Enter recovery code')}
        </Text>

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <PinInput
            className={classes.codeInput}
            size="lg"
            length={6}
            placeholder=""
            type="number"
            oneTimeCode
            autoFocus
            {...form.getInputProps('code')}
          />

          {showRecoveryCode && (
            <Anchor
              component="button"
              type="button"
              className={classes.recoveryCode}
              onClick={() => {
                setShowRecoveryCode(false);
              }}
            >
              {t('Use recovery code')}
            </Anchor>
          )}

          <Checkbox
            className={classes.checkbox}
            label={t('Trust this device for 30 days')}
            {...form.getInputProps('rememberDevice', { type: 'checkbox' })}
          />

          <div className={classes.buttonWrapper}>
            <Group position="apart" grow>
              {showRecoveryCode ? (
                <OAMButton
                  customType={OAMButtonType.LIGHT_OUTLINE}
                  onClick={() => router.push('/auth/signIn')}
                >
                  {t('Cancel')}
                </OAMButton>
              ) : (
                <OAMButton
                  customType={OAMButtonType.LIGHT_OUTLINE}
                  onClick={() => setShowRecoveryCode(true)}
                >
                  {t('Back')}
                </OAMButton>
              )}
              <OAMButton
                customType={OAMButtonType.DARK}
                type="submit"
                loading={isSubmitting}
              >
                {t('Verify')}
              </OAMButton>
            </Group>
          </div>
        </form>
      </Box>
    </div>
  );
} 
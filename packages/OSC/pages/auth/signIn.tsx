import {
  AppShell,
  Button,
  Divider,
  Flex,
  Image,
  Text,
  UnstyledButton,
  createStyles,
  rem,
} from '@mantine/core';
import type { FlexProps } from '@mantine/core';
import { isEmail, isNotEmpty, useForm } from '@mantine/form';
import { useRouter } from 'next/router';
import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useAdminCredentials } from '@optoma/shared/hooks/useAdminCredentials';
import { useSelector } from '@optoma/shared/store';
import AuthGuard from '@optoma/shared/components/AuthGuard';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import TextInput from '@optoma/shared/components/base/TextInput';
import HeaderBar, { IconTheme } from '@optoma/shared/components/headerBar';
import LanguageMenu from '@optoma/shared/components/headerBar/language';
import Welcome from '@optoma/shared/components/welcome';
import useEmailQuery from '@optoma/shared/hooks/useEmailQuery';
import { useJWTContext } from '@optoma/shared/providers/jwtProvider';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import {
  useLoginMutation,
  useLazyRedirectQuery,
  useResendRegisterMutation,
} from '@optoma/shared/store/services';
import { selectAccessToken } from '@optoma/shared/store/slices';
import { appleIconBase64, googleIconBase64, microsoftIconBase64 } from '@optoma/shared/utils/base64Image';
import toI18nKey from '@optoma/shared/i18n/extraI18nKeys';
import useCriticalLoadingAction from '@optoma/shared/hooks/useCriticalLoadingAction';
import Anchor, { darkBlueColor } from '@optoma/shared/components/base/Anchor';
import ContactUs from '@optoma/shared/components/ContactUs';
import { setAuthInfo } from '@optoma/shared/store/actions';

const useStyles = createStyles((theme) => ({
  paper: {
    width: '44%',
    [theme.fn.smallerThan('1024')]: {
      width: '100%',
    },
    [theme.fn.smallerThan('768')]: {
      width: '100%',
      padding: rem(0),
      background: 'white',
      height: '100%',
    },
  },
  form: {
    width: `max(55%, ${rem(400)})`,
    background: '#FFFFFF',
    borderRadius: '10px',
    padding: `${rem(34)} ${rem(40)}`,
    margin: 'auto',
    [theme.fn.smallerThan('1024')]: {
      width: `${rem(400)}`,
    },
    [theme.fn.smallerThan('768')]: {
      width: '100%',
      height: 'inherit',
      padding: '20px',
      borderRadius: '0',
      margin: `0 0 ${rem(30)} 0`,
      position: 'relative',
    },
    '& .mantine-Divider-root': {
      marginTop: 0,
    },
  },
  carouselGroup: {
    backgroundColor: '#415284',
    width: '56%',
    height: '100%',
    position: 'relative',
    [theme.fn.smallerThan('1024')]: {
      display: 'none',
    },
  },
  group: {
    height: '100%',
    padding: `${rem(80)} ${rem(60)} ${rem(80)} ${rem(60)}`,
  },
  flex: {
    background: '#F2F2F2',
    [theme.fn.smallerThan('1024')]: {
      background: '#415284',
    },
    [theme.fn.smallerThan('768')]: {
      backgroundColor: 'white',
    },
  },
  unstyleText: {
    fontSize: '14px',
    color: '#465EE3',
    textDecoration: 'underline',
    '&:hover': {
      color: '#415284',
    },
  },
  signInHint: {
    color: 'black',
    fontSize: '14px',
  },
}));

function SignInPage() {
  const router = useRouter();
  const { '3rd': third, email, type, state } = router.query;
  const { classes } = useStyles();
  const { t } = useTranslation();
  const { accountId } = useJWTContext();
  const { message } = usePopup();
  const [login] = useLoginMutation();
  const [redirect] = useLazyRedirectQuery();
  const [resendRegister] = useResendRegisterMutation();
  const token = useSelector(selectAccessToken);
  const { enterLoading, leaveLoading } = useCriticalLoadingAction();
  const dispatch = useDispatch();
  const { setupKeyboardShortcuts } = useAdminCredentials();

  const isInvalidEmail = isEmail(t('Invalid_email'));

  const form = useForm({
    initialValues: {
      email: '',
      password: '',
    },
    validate: {
      email: isInvalidEmail,
      password: isNotEmpty(t('Password_do_not_empty')),
    },
    validateInputOnBlur: ['email', 'password'],
  });

  useEffect(() => {
    return setupKeyboardShortcuts(form);
  }, [form, setupKeyboardShortcuts]);

  const onSignIn = async () => {
    if (!form.values) return;

    const formData = {
      email: form.values.email,
      password: form.values.password,
    };
    console.log(
      "%c signIn",
      "color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold",
      "formData",
      formData,
      "router",
      router
    );
    try {
      enterLoading();
      const { data: loginData } = await login(formData).unwrap();

      // Check if 2FA is required and user is not T1
      if (loginData.requiresTwoFactor && loginData.twoFactorTemporaryToken && loginData.userRole.includes('T2')) {
        console.log(
          "%c signIn+requiresTwoFactor",
          "color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold",
          "loginData",
          loginData,
        );
        localStorage.setItem('twoFactorTempToken', loginData.twoFactorTemporaryToken);
        localStorage.setItem('loginData_userRole', loginData.userRole);

        router.push('/auth/twoFactorAuth');
        leaveLoading();
        return;
      }

      // Set auth info after successful login
      dispatch(
        setAuthInfo({
          accessToken: loginData.accessToken,
          refreshToken: loginData.refreshToken,
          userRole: loginData.userRole,
        })
      );

      // Immediate redirect to dashboard for normal login
      if (!router.query.type) {
        router.push('/dashboard');
        leaveLoading();
        return;
      }

      // Handle special redirects
      if (router.query?.deleteAccount) {
        router.replace({ pathname: '/account', query: router.query });
      } else {
        try {
          const redirectResponse = await redirect({
            type: router.query.type as string,
            state: router.query.state as string,
          }).unwrap();

          if (redirectResponse?.data?.redirectTo) {
            window.location.href = redirectResponse.data.redirectTo;
          } else {
            router.push('/dashboard');
          }
        } catch (redirectError) {
          console.error('Redirect error:', redirectError);
          router.push('/dashboard');
        }
      }

      leaveLoading();
    } catch (err) {
      const { status } = err as { status: number };
      if (status === 403) {
        router.push({ pathname: '/auth/accountNotVerified', query: { email: form.values?.email } });
      } else {
        // ex: 400 500
        console.log(err);
        const errorMessage = (err as { status: number; data?: { code?: string } })?.data
          ?.code;
        message.open({
          tit: errorMessage === 'USER_NOT_ACTIVE' ? t('USER_NOT_VERIFIED') : t('Error'),
          msg: t(toI18nKey(errorMessage) || 'Unknown_error'),
          rightBtn: t('Ok'),
        });
      }

      leaveLoading();
    }
  };

  const onForgotPassword = useCallback(() => {
    router.push({ pathname: '/auth/forgotPassword', query: router.query });
  }, []);

  useEmailQuery(form);

  const renderForm = ({ third, email }: { third?: string; email?: string }) => {
    const loginInputs = (
      <>
        <Text
          color="#415284"
          mb={rem(!isInvalidEmail(email) ? 14 : 24)}
          align="left"
          w="100%"
          fz={18}
          fw={500}
        >
          {t('Sign_in')}
        </Text>
        {!isInvalidEmail(email) && (
          <Text mb={rem(24)} align="left" w="100%" className={classes.signInHint}>
            {t('Sign_in_with_invited_email')}
          </Text>
        )}
        <TextInput
          mb={rem(4)}
          w="100%"
          required
          placeholder={t('Email').toString()}
          radius="md"
          type="email"
          autoComplete="username"
          // onBlurCapture={() => form.validate()}
          {...form.getInputProps('email')}
          disabled={!isInvalidEmail(email)}
        />
        <TextInput
          mb={rem(4)}
          w="100%"
          required
          type="password"
          placeholder={t('Password').toString()}
          radius="md"
          autoComplete="current-password"
          // onBlurCapture={() => form.validate()}
          {...form.getInputProps('password')}
        />
        <OAMButton
          customType={OAMButtonType.DARK}
          disabled={!form.isValid()}
          mb={rem(22)}
          type="submit"
          w="100%"
          radius="lg"
          onClick={onSignIn}
        >
          {t('Sign_in')}
        </OAMButton>
        <UnstyledButton onClick={onForgotPassword} mb={rem(20)}>
          <Text className={classes.unstyleText}>{t('Forgot_password')}</Text>
        </UnstyledButton>
      </>
    );

    return (
      <div className={classes.form}>
        <form onSubmit={form.onSubmit(() => {})}>
          <Flex h="100%" align="center" direction="column">
            {loginInputs}
          </Flex>
        </form>
      </div>
    );
  };

  const layout = (
    <AppShell
      padding={0}
      header={
        <HeaderBar backgroundColor="#FFFFFF" titleColor="#01256B">
          <LanguageMenu theme={IconTheme.LIGHT} />
        </HeaderBar>
      }
    >
      <Flex
        className={classes.flex}
        w="100vw"
        h="100%"
        justify="center"
        align="center"
        wrap="nowrap"
      >
        <div className={classes.paper}>
          {renderForm({ third: third as string, email: email as string })}
        </div>
        <div className={classes.carouselGroup}>
          <div className={classes.group}>
            <Welcome />
          </div>
        </div>
      </Flex>
      <ContactUs />
    </AppShell>
  );

  return token && type ? <AuthGuard>{layout}</AuthGuard> : layout;
}

export default SignInPage;

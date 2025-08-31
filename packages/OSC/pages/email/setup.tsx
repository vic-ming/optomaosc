import { AppShell, Text, createStyles, Container, Card, rem, Loader, Group } from '@mantine/core';
import { isEmail, isNotEmpty, useForm, matchesField } from '@mantine/form';
import { useRouter } from 'next/router';
import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReCAPTCHA from 'react-google-recaptcha';
import { useChainValidator } from '@optoma/shared/components/popup';
import useValidator from '@optoma/shared/hooks/useValidator';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import OAMSelect from '@optoma/shared/components/base/Select';
import OAMTextInput, { OAMTextInputType } from '@optoma/shared/components/base/TextInput';
import LocationFromBackend from '@optoma/shared/components/input/LocationFromBackend';
import HeaderBar, { IconTheme } from '@optoma/shared/components/headerBar';
import LanguageMenu from '@optoma/shared/components/headerBar/language';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { REGION_DATA } from '@optoma/shared/utils/constant';
import {
  useSignUpAccountMutation,
  useRegionsQuery,
  useLocationsMutation,
  useVerifyT1SetupEmailTokenMutation,
} from '@optoma/shared/store/services';

const useStyles = createStyles((theme) => ({
  viewContainer: {
    backgroundColor: '#f2f2f2',
    [theme.fn.smallerThan('767')]: {
      backgroundColor: '#fff',
    },
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    height: '100%',
    margin: '0 auto',
    width: '610px',
    justifyContent: 'center',
    [theme.fn.smallerThan('767')]: {
      padding: rem(20),
      width: '100%',
      justifyContent: 'flex-start',
    },
    backgroundColor: 'f2f2f2',
  },
  containerData: {
    alignItems: 'flex-start',
    width: '100%',
    padding: rem(30),
    borderRadius: rem(6),
    backgroundColor: '#fff',
    [theme.fn.smallerThan('1024')]: {
      width: 'inherit',
    },
    [theme.fn.smallerThan('767')]: {
      position: 'static',
      width: 'inherit',
      left: 0,
      padding: rem(0),
      backgroundColor: 'transparent',
    },
    marginBottom: theme.spacing.xl,
  },
  reCaptcha: {
    [theme.fn.smallerThan('768')]: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: rem(20),
    },
  },
  title: {
    fontSize: theme.fontSizes.lg,
    marginBottom: theme.spacing.lg,
    textAlign: 'left',
    color: '#415284',
  },
  text: {
    fontSize: theme.fontSizes.xs,
    marginBottom: theme.spacing.xl,
  },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gridColumnGap: rem(20),
    [theme.fn.smallerThan('767')]: {
      display: 'flex',
      flexDirection: 'column',
      width: 'inherit',
    },
  },
  btnBottom: {
    display: 'flex',
    justifyContent: 'flex-end',
    margin: `${rem(20)} 0`,
  },
  setupBtn: {
    [theme.fn.smallerThan('450')]: {
      width: '100%',
    },
  },
}));
const SetUpProfile = () => {
  const [isCompleted, setIsCompleted] = useState(false);
  const { classes } = useStyles();
  const router = useRouter();
  const { t } = useTranslation();
  const { token, email, regionCode, name } = router.query;
  console.log('token', token);
  console.log('email', email);
  console.log('regionCode', regionCode);
  console.log('name', name);
  const [
    verifyT1SetupEmailToken,
    { isError, isSuccess, data, error },
  ] = useVerifyT1SetupEmailTokenMutation();
  const { passwordValidator } = useChainValidator();
  const [signUpAccount, { isLoading: signUpAccountLoading }] = useSignUpAccountMutation();
  const [locationData, setLocationData] = useState([{ code: '', name: '' }]);
  const { data: regions } = useRegionsQuery();
  const { validateUsername, validateNFC } = useValidator();
  const reCaptchaRef = useRef<ReCAPTCHA>(null);
  const form = useForm({
    initialValues: {
      name: name as string,
      email,
      password: '',
      confirmPassword: '',
      regionCode,
      location: '',
      token,
      recaptcha: null,
    },

    validate: {
      name: validateUsername,
      email: isEmail(t('Invalid_email')),
      password: passwordValidator,
      confirmPassword: matchesField('password', t('Passwords_do_not_match')),
      regionCode: isNotEmpty(),
      location: isNotEmpty(),
      recaptcha: isNotEmpty(),
    },
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    if (form.validate().hasErrors || !form.values.recaptcha) {
      return;
    }
    event.preventDefault();
    console.log('handleSubmit');
    const formData: any = {
      name: form.values.name,
      password: form.values.password,
      locationCode: form.values.location,
      token: form.values.token as string,
    };
    const response = await signUpAccount(formData);
    if (response?.data?.statusCode === 200) {
      router.push({ pathname: '/email/verified', query: { status: 'verified' } });
    }

    reCaptchaRef.current!.reset();
    form.setFieldValue('recaptcha', null);
  };
  useEffect(() => {
    if (!token || !email || !regionCode) {
      router.replace({ pathname: '/auth/signIn' });
    } else {
      verifyT1SetupEmailToken({ token: token as string });
    }
  }, [router.isReady]);

  useEffect(() => {
    if (isError) {
      router.push({ pathname: '/email/verified', query: { status: 'expired' } });
    }
  }, [isError]);

  useEffect(() => {
    if (form.values.password) {
      form.validateField('password');
    }
    if (form.values.confirmPassword) {
      form.validateField('confirmPassword');
    }
  }, [form.values.password, form.values.confirmPassword]);

  useEffect(() => {
    const isComplete = Boolean(
      form.values.name &&
      form.values.email &&
      form.values.password &&
      form.values.confirmPassword &&
      form.values.location &&
      form.values.recaptcha,
    );
    setIsCompleted(isComplete);
  }, [form.values]);

  const expiredMessage = (
    <>
      <Container fluid h="100%" px={0} className={classes.viewContainer}>
        <div className={classes.container}>
          <Card.Section className={classes.title}>
            <Text>{t('Profile')}</Text>
          </Card.Section>
          <form style={{ width: '100%' }} onSubmit={handleSubmit}>
            <div>
              <div className={classes.containerData}>
                <Text color="#444444" size="sm" weight={500} pb="lg">General</Text>
                <div className={classes.gridContainer}>
                  <OAMTextInput
                    customType={OAMTextInputType.BORDER}
                    type="text"
                    withAsterisk
                    required
                    label={t('Username')}
                    placeholder=""
                    radius="md"
                    {...form.getInputProps('name')}
                  />
                  <OAMTextInput
                    type="email"
                    withAsterisk
                    required
                    label={t('Email')}
                    placeholder=""
                    radius="md"
                    disabled
                    {...form.getInputProps('email')}
                  />
                  <OAMTextInput
                    type="password"
                    withAsterisk
                    required
                    label={t('Password')}
                    placeholder=""
                    radius="md"
                    {...form.getInputProps('password')}
                  />
                  <OAMTextInput
                    type="password"
                    withAsterisk
                    required
                    label={t('Confirm_password')}
                    placeholder=""
                    radius="md"
                    {...form.getInputProps('confirmPassword')}
                  />
                </div>
              </div>
              <div className={classes.containerData}>
                <Text color="#444444" size="sm" weight={500} pb="lg">Organization</Text>
                <div className={classes.gridContainer}>
                  <OAMSelect
                    required
                    disabled
                    data={REGION_DATA}
                    label={t('Region')}
                    {...form.getInputProps('regionCode')}
                    mb={0}
                  />
                  {regionCode && (
                    <LocationFromBackend
                      hasLabel
                      id="Location"
                      regionCode={regionCode as string}
                      {...form.getInputProps('location')}
                      withinPortal
                    />
                  )}
                </div>
              </div>
              <Group className={classes.reCaptcha} position="left">
                <ReCAPTCHA
                  sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY as string}
                  {...form.getInputProps('recaptcha')}
                  ref={reCaptchaRef}
                />
              </Group>
            </div>
            <div className={classes.btnBottom}>
              <OAMButton
                customType={OAMButtonType.DARK}
                type="submit"
                px="xl"
                radius="xl"
                disabled={!isCompleted}
                className={classes.setupBtn}
              >
                {signUpAccountLoading ? (
                  <Loader size="sm" color="gray" />
                ) : (
                  <>{t('Setup')}</>
                )}
              </OAMButton>
            </div>
          </form>
        </div>
      </Container>
    </>
  );
  return (
    <AppShell
      padding={0}
      header={
        <HeaderBar backgroundColor="#FFFFFF" titleColor="#01256B">
          <LanguageMenu theme={IconTheme.LIGHT} />
        </HeaderBar>
      }
    >
      {expiredMessage}
    </AppShell>
  );
};

export default SetUpProfile;

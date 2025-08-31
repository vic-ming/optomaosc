import { AppShell, Box, Flex, Text, createStyles, rem, Container } from '@mantine/core';
import { isEmail, useForm, matchesField } from '@mantine/form';
import { useRouter } from 'next/router';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useChainValidator } from '@optoma/shared/components/popup';
// import { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import OAMTextInput, { OAMTextInputType } from '@optoma/shared/components/base/TextInput';
import HeaderBar, { IconTheme } from '@optoma/shared/components/headerBar';
import LanguageMenu from '@optoma/shared/components/headerBar/language';
import { usePopup } from '@optoma/shared/providers/popupProvider';
// import { CODE_VERIFY_CODE_ERROR } from '@optoma/shared/utils/constant';
import { useSignT2UpAccountMutation, useVerifyT2SetupEmailTokenMutation } from '@optoma/shared/store/services';

const useStyles = createStyles((theme) => ({
  viewContainer: {
    backgroundColor: '#f2f2f2',
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    height: '100%',
    margin: '0 auto',
    width: '340px',
    justifyContent: 'center',
    backgroundColor: 'f2f2f2',
  },
  containerData: {
    alignItems: 'flex-start',
    width: '100%',
    padding: rem(20),
    borderRadius: rem(6),
    border: '1px solid #DDDDDD',
    backgroundColor: '#fff',
    boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.16)',
  },
  title: {
    fontSize: theme.fontSizes.lg,
    marginBottom: theme.spacing.lg,
    textAlign: 'left',
    color: '#000',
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
    textAlign: 'center',
  },
  setupBtn: {
    [theme.fn.smallerThan('450')]: {
      width: '100%',
    },
  },
}));

const Invitation = () => {
  const { classes } = useStyles();
  const router = useRouter();
  const { t } = useTranslation();
  const { token, email } = router.query;
  const [
    verifyT2SetupEmailToken,
    { isError, isSuccess, data, error },
  ] = useVerifyT2SetupEmailTokenMutation();
  const [isCompleted, setIsCompleted] = useState(false);

  const { passwordValidator } = useChainValidator();
  const [signT2UpAccount, signT2UpAccountStatus] = useSignT2UpAccountMutation();

  const form = useForm({
    initialValues: {
      email,
      password: '',
      confirmPassword: '',
      token,
    },
    validateInputOnBlur: true,
    validate: {
      password: passwordValidator,
      confirmPassword: matchesField('password', t('Passwords_do_not_match')),
    },
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    console.log('handleSubmit');
    const formData: any = {
      password: form.values.password,
      token: form.values.token as string,
    };
    const response = await signT2UpAccount(formData);
    if (response?.data?.statusCode === 200) {
      router.push({ pathname: '/email/verified', query: { status: 'verified' } });
    }
  };
  useEffect(() => {
    if (!token || !email) {
      router.replace({ pathname: '/auth/signIn' });
    } else {
      verifyT2SetupEmailToken({ token: token as string });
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
      form.values.password &&
      form.values.confirmPassword &&
      form.values.email
    );
    setIsCompleted(isComplete);
  }, [form.values]);

  const expiredMessage = (
    <>
      <Container fluid h="100%" px={0} className={classes.viewContainer}>
        <div className={classes.container}>
          <div className={classes.containerData}>
            <Text color="#000" weight={500} pb="lg">{t('Setup_password')}</Text>
            <form style={{ width: '100%' }} onSubmit={handleSubmit}>
              <OAMTextInput
                type="email"
                withAsterisk
                required
                placeholder=""
                radius="md"
                disabled
                mb="sm"
                {...form.getInputProps('email')}
              />
              <OAMTextInput
                type="password"
                withAsterisk
                required
                placeholder={t('Password') || 'Password'}
                radius="md"
                mb="sm"
                {...form.getInputProps('password')}
              />
              <OAMTextInput
                type="password"
                withAsterisk
                required
                placeholder={t('Confirm_password') || 'Confirm password'}
                radius="md"
                mb="sm"
                {...form.getInputProps('confirmPassword')}
              />
              <div className={classes.btnBottom}>
                <OAMButton
                  customType={OAMButtonType.LIGHT_OUTLINE}
                  type="submit"
                  px="xl"
                  radius="xl"
                  disabled={!isCompleted}
                  className={classes.setupBtn}
                >
                  {/* {updateStatus.isLoading || updateMultiRoleStatus.isLoading ? (
                    <Loader size="sm" color="gray" />
                  ) : ( */}
                    {t('Setup')}
                  {/* )} */}
                </OAMButton>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </>
  );

  return (
    <AppShell
      styles={{
        root: {
          backgroundColor: '#f2f2f2',
        },
      }}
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

export default Invitation;

import { AppShell, Box, Flex, Text, createStyles, rem, Container } from '@mantine/core';
import { isEmail, useForm, matchesField } from '@mantine/form';
import { useRouter } from 'next/router';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useChainValidator, useMessagePopup } from '@optoma/shared/components/popup';
// import { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import OAMTextInput, { OAMTextInputType } from '@optoma/shared/components/base/TextInput';
import HeaderBar, { IconTheme } from '@optoma/shared/components/headerBar';
import LanguageMenu from '@optoma/shared/components/headerBar/language';
import { usePopup } from '@optoma/shared/providers/popupProvider';
// import { CODE_VERIFY_CODE_ERROR } from '@optoma/shared/utils/constant';
import {
  useResetPasswordMutation,
  useVerifyResetPasswordEmailTokenMutation,
} from '@optoma/shared/store/services';
import { clearAuthInfo } from '@optoma/shared/store/actions';
import { useDispatch } from 'react-redux';
import Dialog, { OAMDialogType } from '@optoma/shared/components/dialog';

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
    display: 'flex',
    gap: rem(16),
    textAlign: 'center',
    justifyContent: 'center',
  },
}));

const Invitation = () => {
  const { classes } = useStyles();
  const router = useRouter();
  const { t } = useTranslation();
  const { token } = router.query;
  const { body: messageBody, open: messageOpen, close: messageClose } = useMessagePopup();
  const [
    verifyResetPasswordEmailToken,
    { isError, isSuccess, data, error },
  ] = useVerifyResetPasswordEmailTokenMutation();
  const [isCompleted, setIsCompleted] = useState(false);
  const [resetPassword, resetPasswordStatus] = useResetPasswordMutation();

  const { passwordValidator } = useChainValidator();

  const form = useForm({
    initialValues: {
      password: '',
      confirmPassword: '',
      token: token as string,
    },
    validateInputOnBlur: true,
    validate: {
      password: passwordValidator,
      confirmPassword: matchesField('password', t('Passwords_do_not_match')),
    },
  });
  const dispatch = useDispatch();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData: any = {
      newPassword: form.values.password,
      token: form.values.token as string,
    };
    try {
      await resetPassword(formData).unwrap();
      setIsDialogOpen(true);
    } catch (error: any) {
      let errorMessage = t('Password_reset_failed');
      try {
        if (error?.data) {
          const parsedData = JSON.parse(error.data);
          errorMessage = parsedData.message || errorMessage;
        }
      } catch (e) {
        // 如果解析失败，使用默认错误信息
      }
      messageOpen({
        tit: t('Error'),
        msg: errorMessage,
        rightBtn: t('Ok'),
        rightBtnClick: () => messageClose()
      });
    }
  };

  useEffect(() => {
    if (!token) {
      router.replace({ pathname: '/auth/signIn' });
    } else {
      verifyResetPasswordEmailToken({ token: token as string });
    }
  }, [router.isReady]);

  useEffect(() => {
    if (form.values.password) {
      form.validateField('password');
    }
    if (form.values.confirmPassword) {
      form.validateField('confirmPassword');
    }
  }, [form.values.password, form.values.confirmPassword]);

  useEffect(() => {
    if (isError) {
      router.push({ pathname: '/email/verified', query: { status: 'expired' } });
    }
  }, [isError]);

  useEffect(() => {
    const isComplete = Boolean(
      form.values.password &&
      form.values.confirmPassword
    );
    setIsCompleted(isComplete);
  }, [form.values]);

  const expiredMessage =

    (
      <>
        <Container fluid h="100%" px={0} className={classes.viewContainer}>
          <div className={classes.container}>
            <div className={classes.containerData}>
              <Text color="#000" weight={500} pb="md">{t('Change_password')}</Text>
              <Text color="#666666" size="sm" pb="lg">{t('Please_fill_in_your_new_password_twice')}</Text>
              <form style={{ width: '100%' }} onSubmit={handleSubmit}>
                <OAMTextInput
                  type="password"
                  withAsterisk
                  required
                  placeholder="Password"
                  radius="md"
                  mb="sm"
                  {...form.getInputProps('password')}
                />
                <OAMTextInput
                  type="password"
                  withAsterisk
                  required
                  placeholder="Confirm password"
                  radius="md"
                  mb="lg"
                  {...form.getInputProps('confirmPassword')}
                />
                <div className={classes.btnBottom}>
                  <OAMButton
                    customType={OAMButtonType.LIGHT_OUTLINE}
                    onClick={() => router.push({ pathname: '/auth/signIn' })}
                    px="xl"
                    radius="xl"
                  >
                      {t('Cancel')}
                  </OAMButton>
                  <OAMButton
                    customType={OAMButtonType.DARK}
                    type="submit"
                    px="xl"
                    radius="xl"
                    disabled={!isCompleted}
                  >
                      {t('Change')}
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
      <Dialog
        customType={OAMDialogType.NONE}
        opened={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title={t('Password_changed')}
        message={t('You_can_login_with_new_password_now')}
        leftButton={t('Back_to_login')}
        onLeftClick={() => {
          dispatch(clearAuthInfo());
          router.push({ pathname: '/' });
        }}
        customStyles={{
          border: '1px solid #DDD',
        }}
        overlayProps={{
          color: '#fff',
          opacity: 1,
          blur: 0,
        }}
      />
      {messageBody}
    </AppShell>
  );
};

export default Invitation;

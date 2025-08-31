import { AppShell, Box, Flex, Text, Loader, createStyles, Container, Card, rem } from '@mantine/core';
import { useRouter } from 'next/router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import HeaderBar, { IconTheme } from '@optoma/shared/components/headerBar';
import LanguageMenu from '@optoma/shared/components/headerBar/language';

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
    marginBottom: theme.spacing.xl,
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
}));

const SetUpProfile = () => {
  const { classes } = useStyles();
  const { t } = useTranslation();

  const router = useRouter();
  const { status } = router.query;

  const onBackToLogin = () => {
    router.replace({ pathname: '/auth/signIn' });
  };

  // TODO: 需增加判斷是否過期 data?.data.isExpired
  const expiredMessage =
    // (error as FetchBaseQueryError)?.status === 404 ? (
    //   <>
    //      <Box />
    //     <Flex
    //       mih="100%"
    //       justify="center"
    //       align="center"
    //       direction="column"
    //       wrap="wrap"
    //       className={classes.container}
    //     >
    //       <Text className={classes.title}>{t('Activation_link_expired')}</Text>
    //       <Text mb={3} maw={500}>
    //         {t('Activation_link_expired_content')}
    //       </Text>
    //     </Flex>
    //   </>
    // ) :
    (
      <>
        <Container fluid h="100%" px={0} className={classes.viewContainer}>
          <div className={classes.container}>
            {status === 'verified' && (
              <div className={classes.containerData}>
                <Text color="#000" weight={500} pb="md">{t('Account_verified')}</Text>
                <Text color="#666666" size="sm" weight={400} pb="lg">{t('Please_login_again')}</Text>
                <div className={classes.btnBottom}>
                  <OAMButton
                    customType={OAMButtonType.LIGHT_OUTLINE}
                    type="submit"
                    px="xl"
                    radius="xl"
                    onClick={onBackToLogin}
                  >
                    {t('Back_to_login')}
                  </OAMButton>
                </div>
              </div>
            )}
            {/* {status === 'expired' && (
              <div className={classes.containerData}>
                <Text color="#000" weight={500} pb="md">{t('Activation_link_expired')}</Text>
                <Text color="#666666" size="sm" weight={400} pb="lg">Looks like the activation link you received has expired. Resend to (xxx@email.com)?</Text>
                <div className={classes.btnBottom}>
                  <OAMButton
                    customType={OAMButtonType.LIGHT_OUTLINE}
                    type="submit"
                    px="xl"
                    radius="xl"
                    onClick={onBackToLogin}
                  >
                    {t('Resend')}
                  </OAMButton>
                </div>
              </div>
            )} */}
            {status === 'expired' && (
              <div className={classes.containerData}>
                <Text color="#000" weight={500} pb="md">{t('Activation_link_expired')}</Text>
                <Text color="#666666" size="sm" weight={400}>{t('Looks_like_the_activation_link_you_received_has_expired')}</Text>
              </div>
            )}
          </div>
        </Container>
      </>
    );

  return (
    <AppShell
      padding={0}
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

export default SetUpProfile;

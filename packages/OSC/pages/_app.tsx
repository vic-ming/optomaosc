import { ColorScheme, MantineProvider } from '@mantine/core';
import { NextPage } from 'next';
import NextApp, { AppContext, AppProps } from 'next/app';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { OAMNotifications } from '@optoma/shared/components/base/Notifications';
import AuthGuard from '@optoma/shared/components/AuthGuard';
import APIProvider from '@optoma/shared/providers/apiProvider';
import LanguageProvider from '@optoma/shared/providers/languageProvider';
import PopupProvider from '@optoma/shared/providers/popupProvider';
import { persistor, wrapper } from '@optoma/shared/store';
import { JWTProvider } from '@optoma/shared/providers/jwtProvider';
import '@szhsin/react-menu/dist/index.css';
import { GlobalErrorModalProvider } from '@optoma/shared/components/GlobalErrorModal';

export type NextApplicationPage<P = any, IP = P> = NextPage<P, IP> & {
  requireAuth?: boolean;
};

export default function App(
  props: AppProps & { colorScheme: ColorScheme; Component: NextApplicationPage },
) {
  const { Component, ...rest } = props;
  const { store, props: storeProps } = wrapper.useWrappedStore(rest);
  const { pageProps } = storeProps;
  const colorScheme = 'light';
  const breakpoints = {
    xs: '30em', // 480px
    sm: '48em', // 768px
    md: '64em', // 1024px
    lg: '74em', // 1184px
    xl: '90em', // 1440px
  };
  const globalStyles = () => ({
    fontStyle: 'normal',
  });
  const router = useRouter();
  const { query, asPath } = router;
  const forbiddenPage = [] as string[]; // ['/devices', '/devices/devicesAdd', '/license', '/license/oms'];

  useEffect(() => {
    if (forbiddenPage.includes(asPath as string)) {
      router.replace({ pathname: '/dashboard' });
    }
  }, [asPath]);

  useEffect(() => {
    if (asPath !== '/account' && query?.editAccount === 'true') {
      router.replace({ pathname: '/account', query });
    }
  }, [query?.editAccount]);

  useEffect(() => {
    if (asPath !== '/users/addUser' && query?.addUser === 'true') {
      router.replace({ pathname: '/users/addUser', query });
    }
  }, [query?.addUser]);

  return (
    <Provider store={store}>
      <LanguageProvider>
        <PersistGate loading={null} persistor={persistor}>
          <Head>
            <title>Optoma Account Management</title>
            <meta name="viewport" content="minimum-scale=1, initial-scale=1, width=device-width" />
            <link rel="shortcut icon" href="/favicon.png" />
          </Head>
          <MantineProvider
            theme={{
              colorScheme,
              breakpoints,
              fontFamily: 'Helvetica Neue, Arial, Sans serif',
              lineHeight: 'normal',
              globalStyles,
            }}
            withGlobalStyles
            withNormalizeCSS
          >
            <OAMNotifications />
            <APIProvider>
              <PopupProvider>
                <JWTProvider>
                  <GlobalErrorModalProvider>
                    {Component?.requireAuth ? (
                      <AuthGuard>
                        <Component {...pageProps} />
                      </AuthGuard>
                    ) : (
                      <Component {...pageProps} />
                    )}
                  </GlobalErrorModalProvider>
                </JWTProvider>
              </PopupProvider>
            </APIProvider>
          </MantineProvider>
        </PersistGate>
      </LanguageProvider>
    </Provider>
  );
}

App.getInitialProps = async (appContext: AppContext) => {
  // eslint-disable-next-line global-require
  require('dotenv').config({ path: `.env.${process.env.NODE_ENV}` });
  const appProps = await NextApp.getInitialProps(appContext);
  return {
    ...appProps,
    // colorScheme: getCookie('mantine-color-scheme', appContext.ctx) ?? 'dark',
  };
};

import React, { useEffect } from 'react';
import { AppShell, Box } from '@mantine/core';
import { useRouter } from 'next/router';
import HeaderBar, { IconTheme } from '@optoma/shared/components/headerBar';
import LanguageMenu from '@optoma/shared/components/headerBar/language';
import { useSelector } from '@optoma/shared/store';
import { selectAccessToken } from '@optoma/shared/store/slices';

export default function HomePage() {
  const router = useRouter();
  const token = useSelector(selectAccessToken);

  useEffect(() => {
    console.log(
      "%c index+HomePage+useEffect+token",
      "color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold",
      "router",
      router,
    );
    if (token) {
      router.replace({ pathname: '/dashboard', query: router.query });
    } else {
      router
        .replace({ pathname: '/auth/signIn', query: router.query })
        .catch((err) => console.log(err));
    }
  }, [token]);

  return (
    <AppShell
      header={
        <HeaderBar backgroundColor="#FFFFFF" titleColor="#01256B">
          <LanguageMenu theme={IconTheme.LIGHT} />
        </HeaderBar>
      }
    >
      <Box />
    </AppShell>
  );
}

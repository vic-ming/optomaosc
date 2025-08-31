import React, { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, createStyles, Flex, Menu, rem, Text, useMantineTheme } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { HeaderIcon, IconTheme, OptionsMenu } from './index';
import { notificationsIcon as NotificationsIcon } from '../base/icon';

const useStyles = createStyles((theme) => ({
  button: {
    padding: '0',
    color: '#465EE3',
    textDecoration: 'underline',
    fontSize: theme.fontSizes.md,
  },
  label: {
    padding: `${rem(12)} ${rem(16)}`,
  },
  title: {
    backgroundColor: '0',
    marginBottom: rem(6),
    color: '#444444',
    lineHeight: theme.lineHeight,
    fontSize: theme.fontSizes.md,
  },
  text: {
    color: '#7B7B7B',
    lineHeight: theme.lineHeight,
    fontSize: theme.fontSizes.sm,
  },
  item: {
    backgroundColor: theme.white,
    borderTopWidth: rem(1),
    borderTopColor: '#CCCCCC',
    borderTopStyle: 'solid',
    borderRadius: '0 !important',
  },
  info: {
    width: rem(315),
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
  },
  menuBg: {
    position: 'fixed',
    top: '60px',
    left: 0,
    width: '100%',
    height: 'calc(100% - 60px)',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
}));

const Notifications = () => {
  const { t } = useTranslation();
  const { classes, cx } = useStyles();
  const mantineTheme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${mantineTheme.breakpoints.sm})`);
  const menuWidth = isMobile ? '100%' : 280;

  const [fakeData, setFakeData] = useState<{ title: string; read: boolean; time: number }[]>([]);

  const [opened, setOpened] = useState(false);

  const makeAllRead = useCallback(() => {
    fakeData.forEach((d) => (d.read = true));
    setFakeData(fakeData);
  }, [fakeData]);

  //產生假資料
  useEffect(() => {
    setFakeData([
      // { title: 'Notification content (unread).', read: false, time: new Date(Date.now()).getTime() }, //現在
      { title: 'Notification content (unread).', read: false, time: new Date(Date.now() - 1000).getTime() }, //一秒前
      // { title: 'Notification content (unread).', read: false, time: new Date(Date.now() - 1000 * 60).getTime() }, //1分鐘前
      {
        title: 'Notification content (unread).',
        read: false,
        time: new Date(Date.now() - 1000 * 60 * 60).getTime(),
      }, //1小時前
      {
        title: 'Notification content (unread).',
        read: false,
        time: new Date(Date.now() - 1000 * 60 * 60 * 24).getTime(),
      }, //1天前
      {
        title: 'Notification content (unread).',
        read: false,
        time: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).getTime(),
      }, //6天前
      {
        title: 'Notification content (unread).',
        read: false,
        time: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).getTime(),
      }, //30天前
    ]);
  }, []);

  const calculateDate = (time: number): string => {
    const interval = (Date.now() - time) / 1000;
    if (interval < 60) {
      return t('SecondsAgo', { seconds: Math.trunc(interval) });
    }
    if (interval < 60 * 60) {
      return t('MinutesAgo', { minutes: Math.trunc(interval / 60) });
    }
    if (interval < 60 * 60 * 24) {
      return t('HoursAgo', { hours: Math.trunc(interval / (60 * 60)) });
    }
    if (interval < 60 * 60 * 24 * 7) {
      return t('DaysAgo', { days: Math.trunc(interval / (60 * 60 * 24)) });
    }
    return new Date(time).toLocaleDateString();
  };

  const items = fakeData.map((item) => (
    <Menu.Item px={rem(16)} py={rem(12)} key={item.time} className={classes.item}>
      <Flex justify="flex-start" direction="column" wrap="nowrap" className={classes.info}>
        <Text className={classes.title}>{item.title}</Text>
        <Text className={classes.text}>{calculateDate(item.time)}</Text>
      </Flex>
    </Menu.Item>
  ));

  return (
    <>
      <Menu
        width={menuWidth}
        key="Notifications"
        trigger="click"
        position="bottom-start"
        withinPortal
        opened={opened}
        onChange={setOpened}
      >
        <HeaderIcon theme={IconTheme.DARK} dark={<NotificationsIcon />} />
        {isMobile && opened && <div className={classes.menuBg} />}
        <OptionsMenu>
          <Menu.Label p={rem(0)} key="mark" bg="#fff" className={classes.title}>
            <Flex justify="space-between" align="center" className={classes.label}>
              <Text>{t('Notifications')}</Text>
              <Button
                variant="unstyled"
                bg="none"
                className={cx(classes.text, classes.button)}
                onClick={makeAllRead}
                fz="14px"
                fw={400}
              >
                {t('Mark_all_as_read')}
              </Button>
            </Flex>
            {items}
          </Menu.Label>
        </OptionsMenu>
      </Menu>
    </>
  );
};

export default memo(Notifications);

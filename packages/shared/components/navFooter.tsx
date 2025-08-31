import React, { useState, useEffect, useRef } from 'react';
import { createStyles, Footer, Box, getStylesRef, rem } from '@mantine/core';
import { useRouter } from 'next/router';
import i18n from '../i18n';
import {
  CompanyIcon,
  AuthorizationIcon,
  SettingsIcon,
  FooterDashBoardIcon,
  FooterDashBoardActiveIcon,
  FooterCompanyIcon,
  FooterCompanyActiveIcon,
  FooterAuthorizationIcon,
  FooterAuthorizationActiveIcon,
  FooterSettingsIcon,
  FooterSettingsActiveIcon,
} from './base/icon';
import { limitedRouteRoles, allRoles } from '../utils/role';
import { useJWTContext } from '../providers/jwtProvider';
import { generatePathParts } from '../utils/router';
import { selectUserRole } from '../store/slices';
import { useSelector } from '../store';

const useStyles = createStyles((theme) => ({
  link: {
    ...theme.fn.focusStyles(),
    display: 'flex',
    padding: '8px 5px 5px 5px',
    flexDirection: 'column',
    alignItems: 'center',
    width: 'fit-content',
    textDecoration: 'none',
    fontSize: theme.fontSizes.sm,
    color: '#FFFFFF',
    fontWeight: 500,
    flex: '1',
    gap: '2px',
    '&:hover': {
      backgroundColor: '#2D4070 !important',
    },
  },

  linkActive: {
    backgroundColor: 'transparent !important',
    svg: {
      // margin: '3px',
    },
  },

  container: {
    display: 'flex',
    height: rem(56),
    justifyContent: 'space-around',
    background: 'var(--b-2-b-primary-primary-415284, #415284)',
  },

  label: {

    [theme.fn.smallerThan('1200')]: {
      display: 'none',
    },
  },
  name: {
    position: 'relative',
    bottom: '13px',
    fontSize: rem(12),
    fontWeight: 400,
  },
}));

const NavItems = [
  {
    path: '/dashboard',
    label: i18n.t('Dashboard'),
    icon: FooterDashBoardIcon,
    activeIcon: FooterDashBoardActiveIcon,
    name: 'Dashboard',
    roles: 'all',
  },
  {
    path: '/channelPartners',
    label: i18n.t('Channel_partners'),
    icon: FooterCompanyIcon,
    activeIcon: FooterCompanyActiveIcon,
    name: 'Channel Partners',
    roles: 'T1',
  },
  {
    path: '/endUserOrg',
    label: i18n.t('End_user_org'),
    icon: FooterCompanyIcon,
    activeIcon: FooterCompanyActiveIcon,
    name: 'End user org.',
    roles: 'T2',
  },
  {
    path: '/userLevel',
    label: i18n.t('User_level'),
    icon: FooterAuthorizationIcon,
    activeIcon: FooterAuthorizationActiveIcon,
    name: 'User Level',
    roles: 'T2',
  },
  {
    path: '/settings',
    label: i18n.t('Settings'),
    icon: FooterSettingsIcon,
    activeIcon: FooterSettingsActiveIcon,
    name: 'Settings',
    roles: 'T2',
  },
];

// TODO Update Icon and add Text
function NavigationFooter(props: { active?: string; isShow?: boolean }) {
  const { classes, cx } = useStyles();
  const router = useRouter();
  const [active, setActive] = useState(props.active);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [pageName] = generatePathParts(router.pathname);
  const userRole = useSelector(selectUserRole);
  const links = NavItems.filter(({ roles }) => userRole.includes(roles) || roles === 'all').map((item) => (
    <a
      key={item.path}
      href={item.path}
      className={cx(classes.link, pageName === item.path.split('/')[1] && classes.linkActive)}
      onClick={(event) => {
        event.preventDefault();
        setActive(item.label);
        router.push(item.path);
      }}
    >
      {pageName === item.path.split('/')[1] ? <item.activeIcon width={26} height={26} stroke="1.5" /> : <item.icon width={26} height={26} stroke="1.5" />}
      <span className={classes.label}>{item.label}</span>
      <p className={classes.name}>{item.name}</p>
    </a>
  ));

  useEffect(() => {
    // Scroll to top when change page
    if (contentRef.current) {
      contentRef.current.scrollTo(0, 0);
    }
  }, [active]);

  return props.isShow ? (
    <Footer height={56}>
      <Box className={classes.container}>{links}</Box>
    </Footer>
  ) : null;
}

export default NavigationFooter;

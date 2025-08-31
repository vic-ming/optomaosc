import React, { useState, useEffect, useRef } from 'react';
import { createStyles, Footer, Box, getStylesRef, rem } from '@mantine/core';
import { useRouter } from 'next/router';
import i18n from '../i18n';
import {
  footerUserIcon,
  footerUserActiveIcon,
  footerDeviceIcon,
  footerDeviceActiveIcon,
  footerLicenseIcon,
  footerLicenseActiveIcon,
} from './base/icon';
import {
  FooterDashBoardIcon,
  FooterDashBoardActiveIcon,
} from '@optoma/shared/components/base/icon';
import { limitedRouteRoles, allRoles } from '../utils/role';
import { useJWTContext } from '../providers/jwtProvider';
import { generatePathParts } from '../utils/router';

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
    roles: allRoles,
  },
  {
    path: '/users',
    label: i18n.t('Users'),
    icon: footerUserIcon,
    activeIcon: footerUserActiveIcon,
    name: 'Users',
    roles: limitedRouteRoles,
  },
  {
    path: '/devices',
    label: i18n.t('Devices'),
    icon: footerDeviceIcon,
    activeIcon: footerDeviceActiveIcon,
    name: 'Devices',
    roles: limitedRouteRoles,
  },
  {
    path: '/license',
    label: i18n.t('License'),
    icon: footerLicenseIcon,
    activeIcon: footerLicenseActiveIcon,
    name: 'License',
    roles: allRoles,
  },
];

// TODO Update Icon and add Text
function NavigationFooter(props: { active?: string; isShow?: boolean }) {
  const { classes, cx } = useStyles();
  const router = useRouter();
  const [active, setActive] = useState(props.active);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const { oamRole } = useJWTContext();
  const [pageName] = generatePathParts(router.pathname);
  const links = NavItems.filter(({ roles }) => roles.indexOf(oamRole) >= 0).map((item) => (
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

import React, { FormEvent, useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createStyles,
  Textarea,
  Text,
  rem,
  Container,
  useMantineTheme,
  em,
  getBreakpointValue,
  Loader,
  Card,
  Flex,
} from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';
import { useForm } from '@mantine/form';
import { useMediaQuery } from '@mantine/hooks';
import { useRouter } from 'next/router';
import OAMAnchor from '@optoma/shared/components/base/Anchor';
// import { IUsers } from '@optoma/shared/utils/types';
// import { OssRole, OAMRole } from '@optoma/shared/utils/role';
import { oamNotifications } from '@optoma/shared/components/base/Notifications';
// import { detectLanguage } from '@optoma/shared/i18n/i81nTypes';
import { useSelector } from '@optoma/shared/store';
import OAMSelect from '@optoma/shared/components/base/Select';
import OAMTextInput from '@optoma/shared/components/base/TextInput';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { selectOrganization, selectUsers, selectLicense, selectUserRole } from '@optoma/shared/store/slices';
import { usePatchUpdateEndUserOrgIdMutation } from '@optoma/shared/store/services';
import { useJWTContext } from '@optoma/shared/providers/jwtProvider';
import { T1_CHANNEL_PARTNER_TYPE } from '@optoma/shared/utils/constant';
// import { set } from 'lodash';

const useStyles = createStyles((theme) => ({
  container: {
    display: 'table',
    alignItems: 'flex-start',
    margin: '0 auto',
    width: '100%',
    justifyContent: 'center',
    [theme.fn.smallerThan('1024')]: {
      flexDirection: 'column',
      justifyContent: 'start',
      display: 'flex',
    },
  },
  containerData: {
    alignItems: 'flex-start',
    // width: '65%',
    maxWidth: '400px',
    justifyContent: 'left',
    [theme.fn.smallerThan('1024')]: {
      // width: 'inherit',
      margin: 0,
      borderRight: 0,
      width: '100%',
      // borderBottom: '1px solid #CCCCCC',
    },
    [theme.fn.smallerThan('768')]: {
      position: 'static',
      width: 'inherit',
      left: 0,
      // padding: rem(20),
    },
  },

  title: {
    marginBottom: rem(20),
    color: 'var(--b-2-b-primary-primary-415284, #415284)',
    fontFeatureSettings: 'clig off, liga off',
    fontSize: rem(18),
    fontWeight: 500,
    [theme.fn.smallerThan('1024')]: {
      marginLeft: 0,
    },
  },

  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gridColumnGap: rem(20),
    [theme.fn.smallerThan('768')]: {
      display: 'flex',
      flexDirection: 'column',
      width: 'inherit',
    },
  },
  label: {
    color: '#415284',
    fontSize: rem(14),
    fontWeight: 400,
    marginBottom: rem(8),
  },
  text: {
    color: '#444444',
    fontSize: rem(14),
    fontWeight: 400,
  },
}));

const Profile = ({ info }:any) => {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { classes } = useStyles();
  const form = useForm({
    initialValues: {
      locationCode: '',
      state: '',
      city: '',
      address: '',
    },
  });
  console.log('info', info);
  const [updateEuoProfileData, setUpdateEuoProfileData] = useState<any>();
  const [updateEuoProfile] = usePatchUpdateEndUserOrgIdMutation();

  const updateEuoProfileMutation = async () => {
    try {
        await updateEuoProfile({
        id: info?.id,
        body: {
          locationCode: updateEuoProfileData.locationCode,
          state: updateEuoProfileData.state,
          city: updateEuoProfileData.city,
          address: updateEuoProfileData.address,
        },
      }).unwrap();
      console.log('Profile updated!');
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };
  const { changeLocation: changeLocationPopup } = usePopup();

  const handelChangeLocationPopup = () => {
    changeLocationPopup.open({
      form: form.values,
      result: (callBackData: any) => {
        setUpdateEuoProfileData({
          city: callBackData?.city || '',
          address: callBackData?.address || '',
          state: callBackData?.state || '',
          locationCode: callBackData?.country || '',
        },);
        form.setFieldValue('city', callBackData?.city || '');
        form.setFieldValue('address', callBackData?.address || '');
        form.setFieldValue('locationCode', callBackData?.country || '');
        form.setFieldValue('state', callBackData?.state || '');
      },
    });
  };

  useEffect(() => {
    if (info) {
      console.log(
        '%c profile+useEffect',
        'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
        '\n userInfo',
        info,
      );
      const data = info;

      form.setFieldValue('locationCode', data?.locationCode || '');
      form.setFieldValue('state', data?.state || '');
      form.setFieldValue('city', data?.city || '');
      form.setFieldValue('address', data?.address || '');
    }
  }, [info]);

  useEffect(() => {
    updateEuoProfileMutation();
  }, [updateEuoProfileData]);

  const layout = (
    <form>
      <div className={classes.container}>
        <div className={classes.containerData}>
          <div style={{ marginBottom: rem(29) }}>
            <Text className={classes.label}>{t('Organization_name')}</Text>
            <Text className={classes.text}>{info?.name}</Text>
          </div>
          <div style={{ marginBottom: rem(29) }}>
            <Text className={classes.label}>{t('Organization_types')}</Text>
            <Text className={classes.text}>{info?.type}</Text>
          </div>
          <Flex justify="space-between" key="Password">
            <div>
              <Text className={classes.label}>{t('Channel_partner_location')}</Text>
              <Text className={classes.text}>
                {`${form.values?.locationCode ? form.values?.locationCode : '-'}, ${form.values?.state ? form.values?.state : '-'}, ${form.values?.city ? form.values?.city : '-'}, ${form.values?.address ? form.values?.address : '-'}`}
              </Text>
            </div>
            <OAMAnchor component="button" type="button" onClick={handelChangeLocationPopup}>
              {t('Change')}
            </OAMAnchor>
          </Flex>
        </div>
      </div>
    </form>
  );

  return (
    <Container fluid px={0} pb={60} pt={20}>
      {layout}
    </Container>
  );
};

export default Profile;

Profile.requireAuth = true;

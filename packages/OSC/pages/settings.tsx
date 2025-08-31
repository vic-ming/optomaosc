import React, { FormEvent, useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createStyles,
  Text,
  rem,
  Container,
  useMantineTheme,
  Flex,
} from '@mantine/core';
import { useRouter } from 'next/router';
import OAMAnchor from '@optoma/shared/components/base/Anchor';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { useGetSettingInfoQuery, useUpdateSettingMutation } from '@optoma/shared/store/services';

const useStyles = createStyles((theme) => ({
  container: {
    margin: '0',
    maxWidth: rem(400),
    [theme.fn.smallerThan('1024')]: {
      flexDirection: 'column',
      justifyContent: 'start',
      display: 'flex',
      width: '100%',
      // margin: '0 auto',
    },
    [theme.fn.smallerThan('768')]: {
      maxWidth: '100%',
    },
  },
  containerData: {
    alignItems: 'flex-start',
    justifyContent: 'left',
    [theme.fn.smallerThan('1024')]: {
      margin: 0,
      borderRight: 0,
      width: '100%',
      maxWidth: '100%',
    },
    [theme.fn.smallerThan('768')]: {
      position: 'static',
      width: 'inherit',
      left: 0,
    },
  },

  title: {
    marginBottom: rem(20),
    color: 'var(--b-2-b-primary-primary-415284, #415284)',
    fontFeatureSettings: 'clig off, liga off',
    fontSize: rem(18),
    fontWeight: 500,
    marginTop: rem(16),
    [theme.fn.smallerThan('1024')]: {
      marginLeft: 0,
    },
  },
  subTitle: {
    marginBottom: rem(19),
    color: '#444',
    fontSize: rem(14),
    fontWeight: 500,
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
  btnBottom: {
    width: '100%',
    backgroundColor: '#fff',
    padding: rem(20),
    position: 'absolute',
    bottom: 0,
    right: 0,
    display: 'flex',
    gap: rem(1),
    textAlign: 'center',
    justifyContent: 'flex-end',
  },
}));

const Settings = () => {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { classes } = useStyles();


  const {
    data: settingInfo,
    isSuccess: isSettingInfoSuccess,
    isLoading,
  } = useGetSettingInfoQuery({
    refetchOnMountOrArgChange: true,
  });
  
  const [updateSettingData, setUpdateSettingData] = useState<any>({
    phone: undefined,
    email: undefined,
    website: undefined,
  });

  useEffect(() => {
    if (settingInfo?.data) {
      const data = settingInfo?.data;
      setUpdateSettingData({
        phone: data?.phone || undefined,
        email: data?.email || undefined,
        website: data?.website || undefined,
      });
    }
  }, [settingInfo]);

  const [updateSetting] = useUpdateSettingMutation();
  const updateSettingMutation = async () => {
    try {
        await updateSetting({
        body: {
          phone: updateSettingData.phone,
          email: updateSettingData.email,
          website: updateSettingData.website,
        },
      }).unwrap();
      console.log('Profile updated!');
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };
  const {
    changeSettingsEmail: changeSettingsEmailPopup,
    changeSettingsPhone: changeSettingsPhonePopup,
    changeSettingsWebLink: changeSettingsWebLinkPopup,
  } = usePopup();
  const theme = useMantineTheme();

  const handelChangeSettingsEmailPopup = () => {
    changeSettingsEmailPopup.open({
      email: updateSettingData.email,
      result: (callBackData: any) => {
        setUpdateSettingData({
          ...updateSettingData,
          email: callBackData || undefined,
        });
      },
    });
  };
  const handelChangeSettingsPhonePopup = () => {
    changeSettingsPhonePopup.open({
      phone: updateSettingData.phone,
      result: (callBackData: any) => {
        setUpdateSettingData({
          ...updateSettingData,
          phone: callBackData || undefined,
        });
      },
    });
  };
  const handelChangeSettingsWebLinkPopup = () => {
    changeSettingsWebLinkPopup.open({
      website: updateSettingData.website,
      result: (callBackData: any) => {
        setUpdateSettingData({
          ...updateSettingData,
          website: callBackData || undefined,
        });
      },
    });
  };
  useEffect(() => {
    if (updateSettingData.email || updateSettingData.phone || updateSettingData.website) {
      updateSettingMutation();
    }
  }, [updateSettingData]);

  const layout = (
    <form>
      <div className={classes.container}>
        <div className={classes.containerData}>
          <Text className={classes.subTitle}>{t('Customer_service_contact')}</Text>
          <Flex justify="space-between" key="email" mb={28}>
            <div>
              <Text className={classes.label}>{t('Email')}</Text>
              <Text className={classes.text}>
                {updateSettingData.email ? updateSettingData.email : '- -'}
              </Text>
            </div>
            <OAMAnchor component="button" type="button" onClick={handelChangeSettingsEmailPopup}>
              {t('Change')}
            </OAMAnchor>
          </Flex>
          <Flex justify="space-between" key="phone" mb={28}>
            <div>
              <Text className={classes.label}>{t('Phone_number')}</Text>
              <Text className={classes.text}>
                {updateSettingData.phone ? updateSettingData.phone : '- -'}
              </Text>
            </div>
            <OAMAnchor component="button" type="button" onClick={handelChangeSettingsPhonePopup}>
              {t('Change')}
            </OAMAnchor>
          </Flex>
          <Flex justify="space-between" key="weblink" mb={28}>
            <div>
              <Text className={classes.label}>{t('Web_link')}</Text>
              <Text className={classes.text}>
                {updateSettingData.website ? updateSettingData.website : '- -'}
              </Text>
            </div>
            <OAMAnchor component="button" type="button" onClick={handelChangeSettingsWebLinkPopup}>
              {t('Change')}
            </OAMAnchor>
          </Flex>
        </div>
      </div>
    </form>
  );

  return (
    <Container fluid px="lg" pb={60}>
      <Text className={classes.title}>
        {t('Settings')}
      </Text>
      {layout}
    </Container>
  );
};

export default Settings;

Settings.requireAuth = true;

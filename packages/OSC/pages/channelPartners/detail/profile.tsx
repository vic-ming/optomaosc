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
import { useSelector } from '@optoma/shared/store';
import OAMSelect from '@optoma/shared/components/base/Select';
import OAMTextInput from '@optoma/shared/components/base/TextInput';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { selectOrganization, selectUsers, selectLicense, selectUserRole } from '@optoma/shared/store/slices';
import { useUpdateChannelPartnersProfileMutation, useGetChannelPartnersAdminQuery } from '@optoma/shared/store/services/channelPartnersServices';
import { useJWTContext } from '@optoma/shared/providers/jwtProvider';
import { T1_CHANNEL_PARTNER_TYPE } from '@optoma/shared/utils/constant';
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
    maxWidth: '764px',
    justifyContent: 'left',
    [theme.fn.smallerThan('1024')]: {
      // width: 'inherit',
      margin: 0,
      borderRight: 0,
      width: '100%',
      maxWidth: '100%',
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

  btnBottom: {
    display: 'flex',
    justifyContent: 'flex-end',
    margin: `${rem(20)} 0`,
  },

  tableContainer: {
    height: rem(68),
  },

  roleRWD: {
    [theme.fn.smallerThan('768')]: {
      width: 'inherit',
    },
  },

  textArea: {
    '.mantine-Input-input': {
      height: '72px',
      ':focus': {
        borderColor: 'var(--b-2-b-primary-variant-93-a-9-c-9, #93A9C9)',
      },
    },
    label: {
      marginBottom: rem(8),
      color: '#415284',
    },
  },
}));

const Profile = ({ userInfo, channelPartnerId }:any) => {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { classes } = useStyles();
  const form:any = useForm({
    initialValues: {
      channelPartnerId: channelPartnerId || '',
      type: '',
      otherType: '',
      channelPartnerName: '',
      channelPartnerCurrency: '',
      adminName: '',
      adminEmail: '',
      locationCode: '',
      state: '',
      city: '',
      address: '',
    },
  });
  const [updateChannelPartnersProfileData, setUpdateChannelPartnersProfileData] = useState<any>();
  const userRole = useSelector(selectUserRole);

  const [updateProfile] = useUpdateChannelPartnersProfileMutation();
  const { data: adminData } = useGetChannelPartnersAdminQuery({ userRole, channelPartnerId });

  const updateChannelPartnersProfileMutation = async () => {
    try {
        await updateProfile({
        userRole,
        channelPartnerId,
        body: {
          type: updateChannelPartnersProfileData.type,
          otherType: updateChannelPartnersProfileData.otherType,
          locationCode: updateChannelPartnersProfileData.locationCode,
          state: updateChannelPartnersProfileData.state,
          city: updateChannelPartnersProfileData.city,
          address: updateChannelPartnersProfileData.address,
        },
      }).unwrap();
      console.log('Profile updated!');
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };
  const {
    changeLocation: changeLocationPopup,
    changeChannelPartnerAdmin: changeChannelPartnerAdminPopup,
  } = usePopup();
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)}`);

  const handelChangeLocationPopup = () => {
    changeLocationPopup.open({
      form: form.values,
      result: (callBackData: any) => {
        console.log('callBackData', callBackData);
        setUpdateChannelPartnersProfileData({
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

  const handelChangeChannelPartnerAdminPopup = () => {
    if (!form.values.channelPartnerId) {
      return;
    }
    changeChannelPartnerAdminPopup.open({
      form: form.values,
      result: (callBackData: any) => {
        console.log('callBackData', callBackData);
        setUpdateChannelPartnersProfileData(
          {
            adminName: callBackData?.adminName || '',
            adminEmail: callBackData?.adminEmail || '',
          },
        );
        form.setFieldValue('adminName', callBackData?.adminName || '');
        form.setFieldValue('adminEmail', callBackData?.adminEmail || '');
      },
    });
  };

  useEffect(() => {
    if (userInfo?.data) {
      console.log(
        '%c profile+useEffect',
        'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
        '\n userInfo',
        userInfo,
      );
      const data = userInfo?.data;

      const typeValues = T1_CHANNEL_PARTNER_TYPE.map((item) => item.value);

      const selectedType = typeValues.includes(data?.type) ? data?.type : 'Others';
      form.setFieldValue('type', selectedType);
      if (selectedType == 'Others') {
        form.setFieldValue('otherType', data?.otherType || '');
      }
      form.setFieldValue('channelPartnerName', data?.name || '');
      form.setFieldValue('channelPartnerCurrency', data?.currency || '');
      form.setFieldValue('locationCode', data?.locationCode || '');
      form.setFieldValue('state', data?.state || '');
      form.setFieldValue('city', data?.city || '');
      form.setFieldValue('address', data?.address || '');
    }
  }, [userInfo]);

  useEffect(() => {
    if (adminData) {
      form.setFieldValue('adminName', adminData?.data?.name || '');
      form.setFieldValue('adminEmail', adminData?.data?.email || '');
    }
  }, [adminData]);

  useEffect(() => {
    updateChannelPartnersProfileMutation();
  }, [updateChannelPartnersProfileData]);

  const layout = (
    <form onSubmit={()=>{}}>
      <div className={classes.container}>
        <div className={classes.containerData}>
          <div>
            <Text color="#444444" fw={500} fz="16px" pb="lg">
              {t('Channel_partner_organization')}
            </Text>
          </div>
          <div className={classes.gridContainer}>
            <div style={{ marginBottom: rem(29) }}>
              <Text className={classes.label}>{t('Channel_partner_name')}</Text>
              <Text className={classes.text}>{form.values.channelPartnerName}</Text>
            </div>

            <div style={{ marginBottom: rem(29) }}>
              <Text className={classes.label}>{t('Channel_partner_currency')}</Text>
              <Text className={classes.text}>{form.values.channelPartnerCurrency}</Text>
            </div>

            <OAMSelect
              mb={10}
              required
              label={t('Channel_partner_type')}
              rightSection={<IconChevronDown size="1rem" />}
              styles={{ rightSection: { pointerEvents: 'none' } }}
              data={T1_CHANNEL_PARTNER_TYPE}
              {...form.getInputProps('type')}
              onChange={(value: any) => {
                form.getInputProps('type').onChange(value);
                if (value == 'Others') {
                  setUpdateChannelPartnersProfileData({
                    otherType: form.values.otherType,
                    type: value,
                  });
                } else {
                  setUpdateChannelPartnersProfileData({ type: value });
                }
              }}
            />
            {form.values.type === 'Others' && (
              <OAMTextInput
                label={t('Others')}
                {...form.getInputProps('otherType')}
                onChange={(data: any) => {
                  console.log('onChange', data);
                  form.getInputProps('otherType').onChange(data);
                  setUpdateChannelPartnersProfileData({
                    //...form.values,
                    otherType: data?.target?.value,
                    type: form.values.type,
                  });
                }}
              />
            )}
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
          <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #CCCCCC' }}>
            <Flex justify="space-between">
              <Text color="#444444" fw={500} fz="14px" pb="lg">
                {t('Channel_partner_admin')}
              </Text>
              <OAMAnchor
                component="button"
                type="button"
                onClick={handelChangeChannelPartnerAdminPopup}
              >
                {t('Change')}
              </OAMAnchor>
            </Flex>
            <div className={classes.gridContainer} style={{ gridRowGap: rem(28) }}>
              <div>
                <Text className={classes.label}>{t('Admin_name')}</Text>
                <Text className={classes.text}>{form.values.adminName}</Text>
              </div>
              <div>
                <Text className={classes.label}>{t('Admin_Email')}</Text>
                <Text className={classes.text}>{form.values.adminEmail}</Text>
              </div>
            </div>
          </div>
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

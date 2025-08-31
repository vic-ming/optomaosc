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
  Divider,
} from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';
import { isEmail, useForm } from '@mantine/form';
import { useMediaQuery } from '@mantine/hooks';
import { useRouter } from 'next/router';
import { IUsers } from '@optoma/shared/utils/types';
import { OssRole, OAMRole, AccessControlModel } from '@optoma/shared/utils/role';
import { oamNotifications } from '@optoma/shared/components/base/Notifications';
import { useSelector } from '@optoma/shared/store';
import OAMSelect from '@optoma/shared/components/base/Select';
import OAMTextInput from '@optoma/shared/components/base/TextInput';
import LocationFromBackend from '@optoma/shared/components/input/LocationFromBackend';
import { StateInput } from '@optoma/shared/components/input/State';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import { selectOrganization, selectUsers, selectAccount, selectUserRole } from '@optoma/shared/store/slices';
import {
  // useCreateOrganizationUserMutation,
  // useLazyGetOrganizationUserCountQuery,
  useCurrenciesQuery,
  useGetChannelPartnersErpListQuery,
  useGetChannelPartnersErpInfoMutation,
  useGetChannelPartnersSalesListQuery,
  useAddChannelPartnerMutation,
} from '@optoma/shared/store/services';
import useValidator from '@optoma/shared/hooks/useValidator';
import { useJWTContext } from '@optoma/shared/providers/jwtProvider';
import useRoleOptionsTranslation from '@optoma/shared/hooks/useRoleOptionsTranslation';
import { T1_CHANNEL_PARTNER_TYPE } from '@optoma/shared/utils/constant';
import { usePopup } from '@optoma/shared/providers/popupProvider';

const useStyles = createStyles((theme) => ({
  container: {
    display: 'table',
    alignItems: 'flex-start',
    margin: '0 auto',
    width: '100%',
    justifyContent: 'center',
    borderRadius: rem(6),
    border: '1px solid #CCCCCC',
    [theme.fn.smallerThan('1024')]: {
      flexDirection: 'column',
      justifyContent: 'start',
      display: 'flex',
    },
    [theme.fn.smallerThan('520')]: {
      border: 'none',
    },

    '.mantine-Select-input': {
      ':disabled': {
        opacity: 1,
        color: '#999 !important',
        backgroundColor: '#F2F2F2 !important',
        borderColor: '#CCC !important',
      },
    },
  },
  containerData: {
    alignItems: 'flex-start',
    width: '65%',
    padding: rem(30),
    display: 'table-cell',
    justifyContent: 'left',
    borderRight: '1px solid #CCCCCC',
    [theme.fn.smallerThan('1024')]: {
      width: 'inherit',
      margin: 0,
      borderRight: 0,
      borderBottom: '1px solid #CCCCCC',
    },
    [theme.fn.smallerThan('768')]: {
      position: 'static',
      width: 'inherit',
      left: 0,
      padding: rem(20),
    },
    [theme.fn.smallerThan('520')]: {
      paddingLeft: rem(0),
      paddingRight: rem(0),
      paddingTop: rem(0),
      paddingBottom: rem(4),
    },
  },
  containerDataRight: {
    alignItems: 'flex-start',
    width: '35%',
    justifyContent: 'left',
    display: 'table-cell',
    backgroundColor: 'var(--gray-f-2-f-2-f-2, #F2F2F2)',
    padding: rem(30),
    height: '-moz-available -webkit-fill-available',
    borderRadius: `0 ${rem(6)} ${rem(6)} 0`,
    [theme.fn.smallerThan('1024')]: {
      width: 'inherit',
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gridColumnGap: rem(30),
      borderRadius: `0 0 ${rem(6)} ${rem(6)}`,
      alignItems: 'end',
    },
    [theme.fn.smallerThan('520')]: {
      display: 'flex',
      flexDirection: 'column',
      marginTop: 0,
      width: 'inherit',
      paddingTop: rem(20),
      paddingLeft: rem(0),
      paddingRight: rem(0),
      backgroundColor: '#fff',
    },
  },
  sellerName: {
    width: '100%',
    [theme.fn.smallerThan('1024')]: {
      width: 'calc(50% - 15px)',
    },
    [theme.fn.smallerThan('520')]: {
      width: '100%',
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

  btnBottom: {
    width: '100%',
    backgroundColor: '#fff',
    padding: rem(20),
    position: 'sticky',
    bottom: 0,
    right: 0,
    display: 'flex',
    gap: rem(17),
    textAlign: 'center',
    justifyContent: 'flex-end',
  },

  tableContainer: {
    height: rem(68),
  },

  roleRWD: {
    [theme.fn.smallerThan('768')]: {
      width: 'inherit',
    },
  },

}));

function AddUser() {
  const { t, i18n } = useTranslation();
  const roleOptionsTranslator = useRoleOptionsTranslation(t);
  const { classes } = useStyles();
  const router = useRouter();
  const [isCompleted, setIsCompleted] = useState(false);
  const { data: currencies } = useCurrenciesQuery();
  const userRole = useSelector(selectUserRole);

  const { data: channelPartnersErpList } = useGetChannelPartnersErpListQuery({
    userRole,
  }, {
    refetchOnMountOrArgChange: true,
  });

  const { data: channelPartnersSalesList } = useGetChannelPartnersSalesListQuery({
    userRole,
  }, {
    refetchOnMountOrArgChange: true,
  });

  // const [createOrganizationUser, createStatus] = useCreateOrganizationUserMutation();
  // const [getOrganizationUserCount, getOrganizationUserCountStatus] =
  //   useLazyGetOrganizationUserCountQuery();
  // const { oms, oss } = useSelector(selectLicense);
  const [getErpInfo, erpInfoStatus] = useGetChannelPartnersErpInfoMutation();
  const [addChannelPartner, addChannelPartnerStatus] = useAddChannelPartnerMutation();
  const { regionCode } = useSelector(selectAccount);
  // const [userInfo, setUsersInfo] = useState<IUsers>();
  const { oamRole, email: signedEmail } = useJWTContext();
  // const organization = useSelector(selectOrganization);
  const { omsUsersCount, count: userCount } = useSelector(selectUsers);
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)}`);


  const { message } = usePopup();
  const { validateUsername, validateNFC } = useValidator();
  const form = useForm({
    initialValues: {
      erpId: '',
      locationCode: '',
      type: '',
      otherType: '',
      currency: '',
      state: '',
      city: '',
      address: '',
      name: '',
      email: '',
      erpSalerId: '',
    },
    validate: {
      name: validateUsername,
      email: isEmail(t('Invalid_email')),
    },
  });

  const handleSubmit = async (event: any) => {
    event.preventDefault();
    try {
      if (form.validate().hasErrors) {
        return;
      }
      const formData = {
        erpId: form.values.erpId,
        type: form.values.type,
        otherType: form.values.otherType,
        admin: {
          name: form.values.name,
          email: form.values.email,
          comment: null,
        },
        saler: {
          id: form.values.erpSalerId,
        },
      };
      const response = await addChannelPartner({ userRole, body: formData }).unwrap();
      console.log('response', response);
      if (response?.statusCode === 200 || response?.statusCode === 201) {
        router.push({ pathname: '/channelPartners' });
        oamNotifications.show({
          title: t('Channel_Partner_added'),
        });
      }
    } catch (error: any) {
      if ((error as any).status === 409) {
        if(error.data.code === 'USER_ALREADY_EXISTS_IN_OTHER_GROUP'){
          form.setFieldError('email', t('Email_is_exists'));
          message.open({
            tit: t("Email_is_exists"),
            msg: '',
            leftBtn: '',
            leftBtnClick: () => {
            
            },
            rightBtn: t('Ok'),
            rightBtnClick: async () => {  message.close();},
          });
        }
        
      } else {
        oamNotifications.show({
          title: `Error: ${error.data.message}`,
        });
      }
    }
  };

  const onChangeErp = async (value: any) => {
    form.setFieldValue('erpId', value);
    const { data } = await getErpInfo({ userRole, id: value }).unwrap();
    console.log('erpInfo', data);
    if (data) {
      form.setFieldValue('location', data.locationCode);
      form.setFieldValue('currency', data.currency);
      form.setFieldValue('state', data.state);
      form.setFieldValue('city', data.city);
      form.setFieldValue('address', data.address);
    }
  };

  useEffect(() => {
    const isComplete = Boolean(
      form.values.name &&
      form.values.email
    );
    setIsCompleted(isComplete);
  }, [form.values]);

  const mobileLayout = (
    <form onSubmit={handleSubmit}>
      {/* left table */}
      <div className={classes.container}>
        <div className={classes.containerData}>
          <div style={{ marginBottom: rem(20) }}>
            <Text color="#415284" pb="xs">
              {t('Region')}
            </Text>
            <div>
              <div>{regionCode}</div>
            </div>
          </div>
          <div className={classes.gridContainer}>
            <div>
              <OAMSelect
                required
                searchable
                data={
                  channelPartnersErpList?.data.length > 0 ?
                  channelPartnersErpList?.data.map((erp: any) => (
                    { label: erp.name, value: erp.id }
                  )) : []
                }
                label="Channel partner name"
                {...form.getInputProps('erpId')}
                onChange={(value) => {
                  onChangeErp(value);
                }}
              />

              <OAMSelect
                required
                label={t('Channel_partner_currency')}
                rightSection={<IconChevronDown size="1rem" />}
                styles={{ rightSection: { pointerEvents: 'none' } }}
                disabled
                // data={[
                //   { label: '- -', value: '-' },
                // ]}
                data={currencies?.data ? currencies.data.map((currency: any) => currency.code) : ['- -']}
                {...form.getInputProps('currency')}
              />

              <OAMSelect
                required
                label={t('Channel partner type')}
                rightSection={<IconChevronDown size="1rem" />}
                styles={{ rightSection: { pointerEvents: 'none' } }}
                data={T1_CHANNEL_PARTNER_TYPE}
                {...form.getInputProps('type')}
              />

              {form.values.type === 'Others' && (
                <OAMTextInput
                  label={t('Others')}
                  {...form.getInputProps('otherType')}
                />
              )}

              
              <OAMTextInput
                label={t('Location')}
                disabled
                // required
                {...form.getInputProps('location')}
              />
               <OAMTextInput
                label={t('State')}
                disabled
                // required
                {...form.getInputProps('state')}
              />
          
              <OAMTextInput
                label={t('City')}
                disabled
                // required
                {...form.getInputProps('city')}
              />

              <OAMTextInput
                label={t('Address')}
                disabled
                {...form.getInputProps('address')}
              />
            </div>
          </div>
        </div>

        {/* right table with grey background */}
        <div className={classes.containerDataRight}>
          <div className={classes.roleRWD} style={{ gridColumn: '1 / -1' }}>
            <Text color="#444" fw={500} fz="16px" pb="lg">
              {t('Optoma_sales')}
            </Text>
            <OAMSelect
              required
              searchable
              data={
                channelPartnersSalesList?.data.length > 0 ?
                channelPartnersSalesList?.data.map((seller: any) => (
                  { label: seller.name, value: seller.id }
                )) : []
              }
              label="Name"
              {...form.getInputProps('erpSalerId')}
              className={classes.sellerName}
            />
            <Divider mb="lg" w="100%" />
          </div>
          <div className={classes.roleRWD}>
            <Text color="#444" fw={500} fz="16px" pb="lg">
              {t('Channel partner admin')}
            </Text>
            <Text color="#415284" pb="xs" fz="14px">
              {t('Admin name')}*
            </Text>
            <OAMTextInput
              required
              {...form.getInputProps('name')}
            />
          </div>
          <div className={classes.roleRWD}>
            <Text color="#415284" pb="xs" fz="14px">
              {t('Admin Email')}*
            </Text>
            <OAMTextInput
              required
              {...form.getInputProps('email')}
            />
          </div>
        </div>
      </div>
    </form>
  );

  const layout = (
    <form onSubmit={handleSubmit}>
      <div className={classes.container}>
        <div className={classes.containerData}>
          <div>
            <Text color="#444" fw={500} fz="16px" pb="lg">
              {t('Channel_partner_organization')}
            </Text>
          </div>
          <div className={classes.tableContainer}>
            <Text color="#415284" fz="14px" pb="xs">
              {t('Region')}
            </Text>
            <div>
              <div>{regionCode}</div>
            </div>
          </div>
          <div className={classes.gridContainer}>

            <OAMSelect
              required
              searchable
              data={
                channelPartnersErpList?.data.length > 0 ?
                channelPartnersErpList?.data.map((erp: any) => (
                  { label: erp.name, value: erp.id }
                )) : []
              }
              label="Channel partner name"
              {...form.getInputProps('erpId')}
              onChange={(value) => {
                onChangeErp(value);
              }}
            />

            <OAMSelect
              required
              label={t('Channel_partner_currency')}
              rightSection={<IconChevronDown size="1rem" />}
              styles={{ rightSection: { pointerEvents: 'none' } }}
              disabled
              data={currencies?.data ? currencies.data.map((currency: any) => currency.code) : ['- -']}
              {...form.getInputProps('currency')}
            />

            <OAMSelect
              required
              label={t('Channel_partner_type')}
              rightSection={<IconChevronDown size="1rem" />}
              styles={{ rightSection: { pointerEvents: 'none' } }}
              data={T1_CHANNEL_PARTNER_TYPE}
              {...form.getInputProps('type')}
            />

            {form.values.type === 'Others' && (
              <OAMTextInput
                label={t('Others')}
                {...form.getInputProps('otherType')}
              />
            )}
          </div>
          <div className={classes.gridContainer}>
            <OAMTextInput
              label={t('Location')}
              disabled
              // required
              {...form.getInputProps('location')}
            />
              <OAMTextInput
              label={t('State')}
              disabled
              // required
              {...form.getInputProps('state')}
            />

            <OAMTextInput
              label={t('City')}
              disabled
              {...form.getInputProps('city')}
            />

          </div>
          <OAMTextInput
            label={t('Address')}
            {...form.getInputProps('address')}
            disabled
          />
        </div>

        {/* right table with grey background */}
        <div className={classes.containerDataRight}>
          <div style={{ gridColumn: '1 / -1' }}>
            <Text color="#444" fw={500} fz="16px" pb="lg">
              {t('Optoma_sales')}
            </Text>
            <OAMSelect
              required
              searchable
              data={
                channelPartnersSalesList?.data.length > 0 ?
                channelPartnersSalesList?.data.map((seller: any) => (
                  { label: seller.name, value: seller.id }
                )) : []
              }
              label="Name"
              {...form.getInputProps('erpSalerId')}
              className={classes.sellerName}
            />
            <Divider my="lg" />
          </div>
          <div>
            <Text color="#444" fw={500} fz="16px" pb="lg">
              {t('Channel_partner_admin')}
            </Text>
            <Text color="#415284" pb="xs" fz="14px">
              {t('Admin_name')}*
            </Text>
            <OAMTextInput
              required
              {...form.getInputProps('name')}
            />
          </div>
          <div>
            <Text color="#415284" pb="xs" fz="14px">
              {t('Admin_email')}*
            </Text>
            <OAMTextInput
              required
              {...form.getInputProps('email')}
            />
          </div>
        </div>
      </div>
    </form>
  );

  return (
    <Container fluid px="lg">
      <Text className={classes.title} fz="16px" style={{ marginTop: 16 }}>
        <a href="/channelPartners" style={{ color: '#444444', fontWeight: 400 }}>{t('Channel_partners')}</a> / Add
      </Text>
      <Card.Section className={classes.title}>
        <Text>{t('Add channel partner')}</Text>
      </Card.Section>
      {isMobile ? mobileLayout : layout}
      <div className={classes.btnBottom}>
        <OAMButton
          customType={OAMButtonType.LIGHT_OUTLINE}
          radius="xl"
          onClick={() => router.push('/channelPartners')}
        >
          {t('Cancel')}
        </OAMButton>
        <OAMButton
          customType={OAMButtonType.DARK}
          onClick={handleSubmit}
          px="xl"
          radius="xl"
          disabled={!isCompleted}
        >
          {/* {createStatus.isLoading ? <Loader size="sm" color="gray" /> : <>{t('Add')}</>} */}
          {t('Add')}
        </OAMButton>
      </div>
    </Container>
  );
}

export default AddUser;

AddUser.requireAuth = true;

import React, { FormEvent, useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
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
  Stepper,
  Flex,
  LoadingOverlay,
  Box,
} from '@mantine/core';
import dayjs from 'dayjs';
import { DatePickerInput } from '@mantine/dates';
import { IconChevronDown } from '@tabler/icons-react';
import { isEmail, isNotEmpty, useForm } from '@mantine/form';
import { useMediaQuery } from '@mantine/hooks';
import { useRouter } from 'next/router';
import { IUsers } from '@optoma/shared/utils/types';
import { OssRole, OAMRole, AccessControlModel } from '@optoma/shared/utils/role';
import { oamNotifications } from '@optoma/shared/components/base/Notifications';
import { detectLanguage } from '@optoma/shared/i18n/i81nTypes';
import { useSelector } from '@optoma/shared/store';
import OAMSelect from '@optoma/shared/components/base/Select';
import OAMTextInput from '@optoma/shared/components/base/TextInput';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import OAMAnchor, { OAMAnchorType } from '@optoma/shared/components/base/Anchor';
import { selectOrganization, selectUsers, selectLicense } from '@optoma/shared/store/slices';
import {
  usePostCreateEndUserOrgMutation,
  usePostCreateOrderMutation,
} from '@optoma/shared/store/services';
import { CustomLoader } from '@optoma/shared/components/customLoader';
import Checkbox from '@optoma/shared/components/base/Checkbox';
import { isJSON } from '@optoma/shared/utils/common';
import { CalendarIcon } from '@optoma/shared/components/base/icon';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { T2_CHANNEL_PARTNER_TYPE } from '@optoma/shared/utils/constant';
import { StateInput } from '@optoma/shared/components/input/State';
import LocationFromBackend from '@optoma/shared/components/input/LocationFromBackend';
import addEUOStyles from './addEUOStyles';
import FileReaderWithProgress from '@optoma/shared/components/FileReaderWithProgress';
import { useDateHelper } from '@optoma/shared/hooks/useDateHelper';
import { useEuoProducts } from '@optoma/shared/hooks/useEuoProducts';
import OrderSummaryPanel from '@optoma/shared/components/OrderSummaryPanel';

function AddUser() {
  const { t, i18n } = useTranslation();
  const { classes } = addEUOStyles();
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [euoOrderId, setEuoOrderId] = useState('0');
  const [userInfo, setUsersInfo] = useState<IUsers>();
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)}`);
  const { package: packagePopup } = usePopup();
  const formStep1 = useForm({
    initialValues: {
      organizationName: '',
      organizationType: '',
      otherType: '',
      locationCode: '',
      state: '',
      city: '',
      address: '',
      adminName: '',
      adminEmail: '',
      comment: '',
    },
    validate: {
      organizationName: isNotEmpty(),
      organizationType: isNotEmpty(),
      otherType: (value, values) => {
        if (values.organizationType === 'Others' && !value) {
          return t('Required');
        }
        return null;
      },
      locationCode: isNotEmpty(),
      state: (value, values) => {
        if (values.locationCode && value === 'state') {
          return t('Required');
        }
        return null;
      },
      city: (value) => {
        if (value && value.length > 32) {
          return t('limited to 32 characters');
        }
        return null;
      },
      address: (value) => {
        if (value && value.length > 64) {
          return t('limited to 64 characters');
        }
        return null;
      },
      adminName: (value) => {
        if (!value) {
          return t('Required');
        }
        if (value.length < 3) {
          return t('at least 3 characters');
        }
        if (value.length > 70) {
          return t('limited to 70 characters');
        }
        // 檢查是否包含特殊字符
        const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;
        if (specialCharRegex.test(value)) {
          return t('no special characters');
        }
        return null;
      },
      adminEmail: isEmail(t('Invalid_email')),
    },
  });

  const {
    _euoProducts,
    formStep2,
    isLoading,
    isLoadingGetEuoProducts,
    omsActive,
    ossActive,
    dateOms,
    dateOss,
    isOmsChecked,
    isOssChecked,
    isOssCreditChecked,
    selectedOmsType,
    selectedOssType,
    getOmsAvailableYears,
    getOssAvailableYears,
    createEuoOrder,
    getSelectedOssDuration,
    getSelectedOmsDuration,
    getEuoProducts,
    getEndDate,
    getOmsPrice,
    getOssPrice,
    getPricePerPoint,
    getOssCreditSettlementPrice,
    getOssCreditSettlementPoint,
    calculateTotal,
    getTaxRate,
    setOmsActive,
    setOssActive,
    setDateOms,
    setDateOss,
    setIsOmsChecked,
    setIsOssChecked,
    setIsOssCreditChecked,
    setSelectedOmsType,
    setSelectedOssType,
    setSelectedOmsDurationIndex,
    setSelectedOssDurationIndex,
    setFileBase64Oss,
    setFileBase64Oms,
    setFileBase64OssCredit,
  } = useEuoProducts();

  const { getUserLocaleDate, getAddMonthsDate } = useDateHelper();

  const [postCreateEndUserOrg, { isLoading: isLoadingCreateEndUser }] =
    usePostCreateEndUserOrgMutation();
  const [postCreateOrder, { isLoading: isCreatingOrder }] = usePostCreateOrderMutation();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  useEffect(() => {
    const { userInfo } = router.query;
    if (typeof userInfo === 'string' && isJSON(userInfo)) {
      const uInfo = JSON.parse(userInfo) as IUsers;
      setUsersInfo(uInfo);
      //form initial user value
      formStep1.setFieldValue('name', uInfo.name);
    } else {
      try {
        formStep1.setFieldValue('language', detectLanguage());
      } catch (e) {
        console.log('Setting system language failed:', e);
      }
    }
  }, [router.query]);

  const StepLayout = () => (
    isMobile ? (
      <div className={classes.stepContainer}>
        <Flex align="center" gap="10px">
          <Text className={classes.stepNumberActive}>{activeStep + 1}</Text>
          <Text color="#465EE3" fz="14px" fw={500}>
            {activeStep === 0 ? t('Details') : t('Subscriptions')}
          </Text>
        </Flex>
      </div>
    ) : (
      <div className={classes.stepContainer}>
        <Flex justify="center" align="center" gap="100px">
          <Flex w="150px" direction="column" align="center" gap="6px">
            <Text className={classes.stepNumberActive}>1</Text>
            <Text color={activeStep === 0 ? '#465EE3' : '#7B7B7B'} fz="14px" fw={activeStep === 0 ? 500 : 400}>
              {t('Details')}
            </Text>
          </Flex>
          <Flex w="150px" direction="column" align="center" gap="6px">
            <Text className={activeStep === 0 ? classes.stepNumber : classes.stepNumberActive}>
              2
            </Text>
            <Text color={activeStep === 0 ? '#7B7B7B' : '#465EE3'} fz="14px" fw={activeStep === 0 ? 400 : 500}>
              {t('Subscriptions')}
            </Text>
          </Flex>
          <div className={classes.stepLine} />
        </Flex>
      </div>
    )
  );

  const layoutStep2 = (
    <form onSubmit={handleSubmit}>
      <div className={classes.containerStep2}>
        <div className={classes.containerStep2Data}>
          <div className={classes.containerStep2Top}>
            <Text color="#444" fz="18px" fw={500} mb="xs">
              {t('Service_details')}
            </Text>
            <Text color="#444" fz="14px" fw={400}>
              <Text span mr="5px">{t('View_subscription_details_or_explore_customized_packages_by_clicking')}</Text>
              <OAMAnchor
                component="button"
                type="button"
                customType={OAMAnchorType.BLACK}
                onClick={() => {
                  packagePopup.open();
                }}
              >
                {t('here')}
              </OAMAnchor>
            </Text>
          </div>
          <Flex direction="column" gap="20px" align="flex-start">
            <div className={classes.serviceGroup}>
              <div className={classes.serviceCheckbox}>
                <Checkbox
                  label="OMS"
                  checked={isOmsChecked}
                  onChange={(e) => {
                    setIsOmsChecked(e.currentTarget.checked);
                  }}
                />
              </div>
              <div
                style={{
                  opacity: isOmsChecked ? 1 : 0.5,
                  pointerEvents: isOmsChecked ? 'auto' : 'none',
                }}
              >
                <Flex w="100%" gap="16px" wrap="wrap">
                  <button
                    type="button"
                    onClick={() => setOmsActive(0)}
                    className={classes.subItem}
                    style={{ border: omsActive === 0 ? '2px solid #465EE3' : '' }}
                  >
                    <Text color="#415284" fz="14px" fw={500}>
                      {t('OMS')}
                    </Text>
                    <Text color="#415284" fz="14px" fw={500} mb="10px">
                      {t('Advanced trial')}
                    </Text>
                    <Text color="#444" fz="20px" fw={500}>
                      {t('Free')} (90{t('days')})
                    </Text>
                  </button>
                  {_euoProducts?.oms?.map((product: any, index: any) => (
                    <button
                      key={product.type}
                      type="button"
                      onClick={() => {
                        setOmsActive(index + 1);
                        setSelectedOmsType(product.type);
                      }}
                      className={classes.subItem}
                      style={{
                        border: omsActive === index + 1 ? '2px solid #465EE3' : '',
                      }}
                    >
                      <Text color="#415284" fz="14px" fw={500}>
                        {t('OMS')}
                      </Text>
                      <Text color="#415284" fz="14px" fw={500} mb="10px">
                        {t(product.type.split(' ')[1])}
                      </Text>
                      <Text color="#444" fz="20px" fw={500}>
                        ${getOmsPrice(product.type, 0)}
                        <span
                          style={{
                            fontSize: '14px',
                            fontWeight: 400,
                            marginLeft: '8px',
                          }}
                        >
                          {t('Org./Year')}
                        </span>
                      </Text>
                    </button>
                  ))}
                </Flex>
                <div className={classes.gridContainer} style={{ marginTop: rem(16) }}>
                  <div style={{ marginBottom: rem(16) }}>
                    <Text color="#415284" fz="14px" fw={500} mb="7px">
                      {t('Start_date')}
                    </Text>
                    <DatePickerInput
                      value={dateOms}
                      onChange={(value) => {
                        console.log('Date range changed:', value); // 添加日誌以檢查是否觸發
                        setDateOms(value);
                      }}
                      mx="auto"
                      valueFormat="YYYY/MM/DD"
                      icon={<CalendarIcon />}
                      minDate={new Date()}
                    />
                  </div>
                  {omsActive !== 0 && (
                    <OAMSelect
                      defaultValue={'1 year'}
                      label={t('Subscriptions period')}
                      rightSection={<IconChevronDown size="1rem" />}
                      styles={{ rightSection: { pointerEvents: 'none' } }}
                      data={getOmsAvailableYears}
                      disabled={!selectedOmsType}
                      onChange={(value: any) => {
                        const index = getOmsAvailableYears.indexOf(value);
                        setSelectedOmsDurationIndex(index);
                      }}
                    />
                  )}
                </div>
                <Divider my="0" />
                <FileReaderWithProgress
                  onFileUpload={(file, base64Data) => {
                    setFileBase64Oms({
                      name: file?.name ?? null,
                      data: base64Data
                    });
                    console.log('檔案名稱:', file?.name);
                    console.log('Base64 數據:', base64Data);
                  }}
                  showError={isOmsChecked}
                />
              </div>
            </div>

            <div className={classes.serviceGroup}>
              <div className={classes.serviceCheckbox}>
                <Checkbox
                  label="OSS"
                  checked={isOssChecked}
                  onChange={(e) => {
                    setIsOssChecked(e.currentTarget.checked);
                  }}
                />
              </div>
              <div
                style={{
                  opacity: isOssChecked ? 1 : 0.5,
                  pointerEvents: isOssChecked ? 'auto' : 'none',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOssActive(0);
                    setSelectedOssType(_euoProducts?.oss[0]?.type);
                  }}
                  className={classes.subItem}
                  style={{ width: '165px', border: ossActive == 0 ? '2px solid #465EE3' : '' }}
                >
                  <Text color="#415284" fz="14px" fw={500} mb="10px">
                    {selectedOssType}
                  </Text>
                  <Text color="#444" fz="20px" fw={500}>
                    ${getOssPrice(undefined, 0)}

                    <span style={{ fontSize: '14px', fontWeight: 400, marginLeft: '8px' }}>
                      {t('License/Year')}
                    </span>
                  </Text>
                </button>
                <Text color="#444" fz="14px" mt={20} mb={20} fw={400}>
                  {t('All_users_get_a_30-day_OSS_Advanced_trial_starting_from_account_activation_After_30_days_accounts_without_a_subscription_will_switch_to_OSS_Standard')}
                </Text>
                <div className={classes.gridContainer}>
                  <Box>
                    <OAMTextInput
                      label={t('Quantity')}
                      onBlurCapture={() => formStep2.validate()}
                      error={formStep2.errors.ossQuantity}
                      mb="lg"
                      {...formStep2.getInputProps('ossQuantity')}
                    />
                  </Box>
                </div>
                <div className={classes.gridContainer} style={{ marginTop: rem(16) }}>
                  <div style={{ marginBottom: rem(16) }}>
                    <Text color="#415284" fz="14px" fw={500} mb={'7px'}>
                      {t('Start_date')}
                    </Text>
                    <DatePickerInput
                      value={dateOss}
                      onChange={(value) => {
                        console.log('Date range changed:', value); // 添加日誌以檢查是否觸發
                        setDateOss(value);
                      }}
                      mx="auto"
                      valueFormat="YYYY/MM/DD"
                      icon={<CalendarIcon />}
                      minDate={new Date()}
                    />
                  </div>
                  <OAMSelect
                    defaultValue={'1 year'}
                    label={t('Subscriptions_period')}
                    rightSection={<IconChevronDown size="1rem" />}
                    styles={{ rightSection: { pointerEvents: 'none' } }}
                    data={getOssAvailableYears}
                    disabled={!selectedOssType}
                    onChange={(value: any) => {
                      const index = getOssAvailableYears.indexOf(value);
                      setSelectedOssDurationIndex(index);
                    }}
                  />
                </div>
                <Divider my="0" />
                <FileReaderWithProgress
                  onFileUpload={(file, base64Data) => {
                    setFileBase64Oss({
                      name: file?.name ?? null,
                      data: base64Data
                    });
                    console.log('檔案名稱:', file?.name);
                    console.log('Base64 數據:', base64Data);
                  }}
                  showError={isOssChecked}
                />
              </div>
            </div>

            <div className={classes.serviceGroup}>
              <div className={classes.serviceCheckbox}>
                <Checkbox
                  label="OSS credit"
                  checked={isOssCreditChecked}
                  onChange={(e) => setIsOssCreditChecked(e.currentTarget.checked)}
                />
              </div>
              <div
                style={{
                  opacity: isOssCreditChecked ? 1 : 0.5,
                  pointerEvents: isOssCreditChecked ? 'auto' : 'none',
                }}
              >
                <Flex justify="space-between" align="center" mb="10px">
                  <Text color="#444" fz="20px" fw={500}>
                    ${getPricePerPoint()}
                    <span style={{ fontSize: '14px', fontWeight: 400, marginLeft: '8px' }}>
                      /{t('credit')}
                    </span>
                  </Text>
                  <Text color="#444" fz="20px" fw={500}>
                  ${getOssCreditSettlementPrice().toLocaleString()}
                  </Text>
                </Flex>
                <Flex align="center" gap="10px">
                  <OAMTextInput w="100px" {...formStep2.getInputProps('ossCredit')} />
                  <Text color="#444" fz="14px" fw={400}>
                    0000 {t('credit')}
                  </Text>
                </Flex>
                <Divider my={rem(20)} />
                <FileReaderWithProgress
                  onFileUpload={(file, base64Data) => {
                    setFileBase64OssCredit({
                      name: file?.name ?? null,
                      data: base64Data,
                    });
                    console.log('檔案名稱:', file?.name);
                    console.log('Base64 數據:', base64Data);
                  }}
                  showError={isOssCreditChecked}
                />
              </div>
            </div>
          </Flex>
        </div>

        <div className={classes.containerStep2Right}>
          <OrderSummaryPanel
            title={t('Order_details')}
            baseTotal={`$${calculateTotal()}`}
            taxRate={getTaxRate()}
            items={[
              ...(isOmsChecked && omsActive == 0 ? [{
                label: (
                  <div>
                    <Text color="#415284" fz="14px" fw={500} mb="4px">
                      {`${t('OMS Advanced')} `}
                      <span
                        style={{
                          background: '#465EE3',
                          color: '#fff',
                          borderRadius: '6px',
                          padding: '2px 8px',
                          fontSize: '13px',
                          fontWeight: 500,
                          marginLeft: '4px',
                          verticalAlign: 'middle',
                          display: 'inline-block',
                          lineHeight: 1.2,
                        }}
                      >
                        {t('Trial')}
                      </span>
                    </Text>
                    <Text color="#444" fz="14px" fw={400}>
                      {dateOms
                        ? `${getUserLocaleDate(dateOms)} ~ ${getAddMonthsDate(dateOms, 3)}`
                        : t('Select_date')}
                    </Text>
                  </div>
                ),
                value: '$0'
              }] : []),
              ...(isOmsChecked && selectedOmsType && omsActive !== 0 ? [{
                label: (
                  <div>
                    <Text color="#415284" fz="14px" fw={500} mb="4px">
                      {t(selectedOmsType)}
                    </Text>
                    <Text color="#444" fz="14px" fw={400}>
                      {dateOms
                        ? `${getUserLocaleDate(dateOms)} ~ ${getEndDate(
                            dateOms,
                            getSelectedOmsDuration(),
                          )}`
                        : t('Select_date')}
                    </Text>
                  </div>
                ),
                value: `$${getOmsPrice()}`
              }] : []),
              ...(isOssChecked && selectedOssType ? [{
                label: (
                  <div>
                    <Text color="#415284" fz="14px" fw={500} mb="4px">
                      {selectedOssType+"  "} 
                      {getOssPrice()} * {formStep2.values.ossQuantity}
                    </Text>
                    <Text color="#444" fz="14px" fw={400}>
                      {dateOss
                        ? `${getUserLocaleDate(dateOss)} ~ ${getEndDate(
                            dateOss,
                            getSelectedOssDuration(),
                          )}`
                        : t('Select_date')}
                    </Text>
                  </div>
                ),
                value: `$${getOssPrice() * formStep2.values.ossQuantity}`
              }] : []),
              ...(isOssCreditChecked ? [{
                label: (
                  <div>
                    <Text color="#415284" fz="14px" fw={500} mb="4px">
                      {t('OSS_credit')}
                    </Text>
                    <Text color="#444" fz="14px" fw={400}>
                    {getOssCreditSettlementPoint().toLocaleString()}
                    </Text>
                  </div>
                ),
                value: `$${getOssCreditSettlementPrice().toLocaleString()}`
              }] : [])
            ]}
          />
        </div>
      </div>
      <div className={classes.btnBottom}>
        <OAMButton
          customType={OAMButtonType.LIGHT_OUTLINE}
          mr="md"
          radius="xl"
          onClick={() => {
            router.push('/endUserOrg');
            oamNotifications.show({
              title: t('End User Org. add'),
            });
          }}
        >
          {t('Skip')}
        </OAMButton>
        <OAMButton
          customType={OAMButtonType.DARK}
          px="xl"
          radius="xl"
          onClick={async () => {
            try {
              await createEuoOrder({
                euoOrderId,
                router,
              });
            } catch (error) {
              console.error('Order error:', error);
            }
          }}
          disabled={isCreatingOrder || (!isOmsChecked && !isOssChecked && !isOssCreditChecked)}
        >
          {isCreatingOrder ? <Loader size="sm" color="gray" /> : t('Purchase')}
        </OAMButton>
      </div>
    </form>
  );

  const layoutStep1 = (
    <form onSubmit={handleSubmit}>
      <div className={classes.container}>
        <div className={classes.containerData}>
          <div className={classes.gridContainer}>
            <OAMTextInput
              label={t('Organization_name')}
              {...formStep1.getInputProps('organizationName')}
              required
            />

            <OAMSelect
              required
              label={t('Organization_type')}
              rightSection={<IconChevronDown size="1rem" />}
              styles={{ rightSection: { pointerEvents: 'none' } }}
              data={T2_CHANNEL_PARTNER_TYPE}
              {...formStep1.getInputProps('organizationType')}
              mb="0px"
              showErrorMessage={false}
            />
          </div>
          <div className={classes.gridContainer}>
            {formStep1.values.organizationType === 'Others' && (
              <OAMTextInput
                label={t('Others')}
                {...formStep1.getInputProps('otherType')}
              />
            )}
            <></>
          </div>
          <div className={classes.gridContainer}>
            <LocationFromBackend
              hasLabel
              id="Location"
              {...formStep1.getInputProps('locationCode')}
              withinPortal
              mb="8px"
              showErrorMessage={false}
            />
            <StateInput
              hasLabel
              location={formStep1.values.locationCode}
              required={false}
              placeholder="none"
              id="State"
              {...formStep1.getInputProps('state')}
              disabled={!formStep1.values.locationCode}
              mb="8px"
              showErrorMessage={false}
            />
          </div>
          <div className={classes.gridContainer}>
            <OAMTextInput label={t('City')} {...formStep1.getInputProps('city')} />
          </div>
          <OAMTextInput label={t('Address')} {...formStep1.getInputProps('address')} />

          <Divider my="30px" />

          <div className={classes.gridContainer}>
            <OAMTextInput
              label={t('Admin_name')}
              required
              onBlurCapture={() => formStep1.validate()}
              {...formStep1.getInputProps('adminName')}
            />

            <OAMTextInput
              label={t('Admin_email')}
              required
              onBlurCapture={() => formStep1.validate()}
              {...formStep1.getInputProps('adminEmail')}
            />
          </div>
          <Textarea
            styles={{
              label: {
                color: 'var(--b-2-b-primary-primary-415284, #415284)',
                marginBottom: rem(7),
              },
            }}
            label={t('Note')}
            placeholder=""
            {...formStep1.getInputProps('comment')}
          />
        </div>
      </div>
      <div className={classes.btnBottom}>
        <OAMButton
          customType={OAMButtonType.LIGHT_OUTLINE}
          mr="md"
          radius="xl"
          onClick={() => router.push('/endUserOrg')}
        >
          {t('Cancel')}
        </OAMButton>
        <OAMButton
          customType={OAMButtonType.DARK}
          onClick={async () => {
            // Validate all fields
            const validationResults = formStep1.validate();

            // Force validation on required fields
            if (!formStep1.values.organizationType) {
              formStep1.setFieldError('organizationType', t('Required'));
            }
            if (formStep1.values.organizationType === 'Others' && !formStep1.values.otherType) {
              formStep1.setFieldError('otherType', t('Required'));
            }
            if (!formStep1.values.locationCode) {
              formStep1.setFieldError('locationCode', t('Required'));
            }
            if (formStep1.values.locationCode && formStep1.values.state === 'state') {
              formStep1.setFieldError('state', t('Required'));
            }
            if (!formStep1.values.adminName) {
              formStep1.setFieldError('adminName', t('Required'));
            }

            // Check if there are any errors
            if (validationResults.hasErrors || 
                !formStep1.values.organizationType || 
                (formStep1.values.organizationType === 'Others' && !formStep1.values.otherType) ||
                !formStep1.values.locationCode || 
                (formStep1.values.locationCode && formStep1.values.state === 'state') ||
                !formStep1.values.adminName) {
              return;
            }

            try {
              const body = {
                name: formStep1.values.adminName,
                type: formStep1.values.organizationType,
                otherType: formStep1.values.otherType,
                locationCode: formStep1.values.locationCode,
                state: formStep1.values.state,
                city: formStep1.values.city,
                address: formStep1.values.address,
                admin: {
                  name: formStep1.values.adminName,
                  email: formStep1.values.adminEmail,
                  comment: formStep1.values.comment,
                },
              };

              const response = await postCreateEndUserOrg({ body }).unwrap();
              setActiveStep((current) => (current < 1 ? current + 1 : current));
              if (response?.data?.id) {
                await getEuoProducts(response?.data?.id);
                setEuoOrderId(response?.data?.id);
              }
              console.log('Create success:', response);
            } catch (err) {
              console.error('Create failed:', err);
            }
          }}
          px="xl"
          radius="xl"
        >
          {t('Save')}
        </OAMButton>
      </div>
    </form>
  );
  console.log(
    '%c addEUO return',
    'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
  );
  return (
    <Container fluid className={classes.containerBox} px="lg" pb={60}>
      <Text className={classes.title} fz="16px" style={{ marginTop: 16 }}>
        <a href="/endUserOrg" style={{ color: '#444444', fontWeight: 400 }}>
          {t('End user org.')}
        </a>{' '}
        / {t('Add')}
      </Text>
      <Card.Section className={classes.title}>
        <Text>{t('Add_end_user_org.')}</Text>
      </Card.Section>
      {isLoadingCreateEndUser || isLoading || isLoadingGetEuoProducts ? (
        <LoadingOverlay
          overlayBlur={2}
          zIndex={1}
          loader={CustomLoader({ loadingText: t('Loading') })}
          visible
        />
      ) : (
        <>
          <StepLayout />
          <Stepper
            active={activeStep}
            // onStepClick={setActiveStep}
            breakpoint="sm"
            mb="md"
            styles={{
              steps: {
                display: 'none',
              },
            }}
          >
            <Stepper.Step label="Details">
              {layoutStep1}
            </Stepper.Step>
            <Stepper.Step label="Subscriptions">
              {layoutStep2}
            </Stepper.Step>
          </Stepper>
        </>
      )}
    </Container>
  );
}

export default AddUser;

AddUser.requireAuth = true;

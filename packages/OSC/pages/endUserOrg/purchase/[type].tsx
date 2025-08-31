import {
  AppShell,
  Box,
  Flex,
  Text,
  createStyles,
  rem,
  Container,
  Divider,
  FileInput,
  LoadingOverlay,
} from '@mantine/core';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DatePickerInput } from '@mantine/dates';
import { IconChevronDown } from '@tabler/icons-react';
import { isNotEmpty, useForm } from '@mantine/form';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import OAMSelect from '@optoma/shared/components/base/Select';
import OAMTextInput from '@optoma/shared/components/base/TextInput';
import HeaderBar from '@optoma/shared/components/headerBar';
import LanguageMenu from '@optoma/shared/components/headerBar/language';
import NotificationsMenu from '@optoma/shared/components/headerBar/notifications';
import Account from '@optoma/shared/components/headerBar/account';
import { CalendarIcon } from '@optoma/shared/components/base/icon';
import { usePostCreateOrderMutation } from '@optoma/shared/store/services';
import FileReaderWithProgress from '@optoma/shared/components/FileReaderWithProgress';
import { useDateHelper } from '@optoma/shared/hooks/useDateHelper';
import { useEuoProducts } from '@optoma/shared/hooks/useEuoProducts';
import { CustomLoader } from '@optoma/shared/components/customLoader';
import OrderSummaryPanel from '@optoma/shared/components/OrderSummaryPanel';

const useStyles = createStyles((theme) => ({
  viewContainer: {
    maxWidth: '900px',
    marginTop: '44px',
  },
  detailTitle: {
    fontSize: theme.fontSizes.lg,
    marginBottom: rem(20),
    textAlign: 'left',
    fontWeight: 500,
    color: '#415284',
  },
  container: {
    // height: '100%',
    width: '100%',
    margin: '0 auto',
    backgroundColor: 'f2f2f2',
    border: '1px solid #ccc',
    padding: rem(20),
    borderRadius: rem(10),
  },
  viewInvoice: {
    color: '#465EE3',
    textDecoration: 'underline',
    cursor: 'pointer',
  },
  containerStep2: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: rem(20),
    width: 'calc(100%)',
    [theme.fn.smallerThan('1025')]: {
      margin: '0',
      width: '100%',
    },
    [theme.fn.smallerThan('768')]: {
      flexDirection: 'column',
    },
  },
  containerStep2Data: {
    borderRadius: rem(6),
    border: '1px solid #CCCCCC',
    flex: 1,
    padding: rem(20),
    [theme.fn.smallerThan('1025')]: {
      margin: '0',
      width: '100%',
    },
    [theme.fn.smallerThan('768')]: {
      flexDirection: 'column',
    },
  },
  containerStep2Right: {
    padding: rem(20),
    borderRadius: rem(6),
    border: '1px solid #CCCCCC',
    width: '323px',
    minWidth: '230px',
    [theme.fn.smallerThan('1025')]: {
      width: '230px',
    },
    [theme.fn.smallerThan('768')]: {
      width: '100%',
    },
  },
  containerStep2Top: {
    marginBottom: rem(20),
  },
  containerStep2Title: {
    fontSize: rem(18),
    fontWeight: 500,
    color: '#444',
  },
  btnBottom: {
    width: '100%',
    backgroundColor: '#fff',
    padding: rem(20),
    position: 'sticky',
    bottom: 0,
    right: 0,
    display: 'flex',
    gap: rem(16),
    textAlign: 'center',
    justifyContent: 'flex-end',
  },
  serviceGroup: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
    '.mantine-Input-wrapper': {
      marginBottom: rem(0),
    },
  },
  serviceCheckbox: {
    padding: rem(9.5),
    backgroundColor: 'var(--b-2-b-primary-variant-f-f-f-f, #F2F2F2)',
    width: '100%',
    textAlign: 'left',
    borderRadius: rem(6),
    '.mantine-Checkbox-root': {
      justifyContent: 'flex-start !important',
    },
  },
  subItem: {
    border: '1px solid #CCCCCC',
    borderRadius: rem(6),
    padding: rem(16),
    minWidth: '148px',
    maxWidth: '228px',
    textAlign: 'left',
    backgroundColor: 'white',
    flex: 1,
    cursor: 'pointer',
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
}));

const Purchase = () => {
  const { classes } = useStyles();
  const { t } = useTranslation();
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const router = useRouter();
  const { type: queryType, euoOrderId } = router.query;
  const isOms = /oms/i.test(queryType as any);
  const isCredit = /credit/i.test(queryType as any);
  const isOss = !isCredit && /oss/i.test(queryType as any);
  const isTrial = /trial/i.test(queryType as any);

  const {
    _euoProducts,
    formStep2,
    isLoading,
    isLoadingGetEuoProducts,
    omsActive,
    ossActive,
    dateOms,
    dateOss,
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
    getOssCreditSettlementPrice,
    getOssCreditSettlementPoint,
    getPricePerPoint,
    calculateTotal,
    setOmsActive,
    setOssActive,
    setDateOms,
    setDateOss,
    setIsOmsChecked,
    setIsOssChecked,
    setIsOssCreditChecked,
    setIsTrialChecked,
    setSelectedOmsType,
    setSelectedOssType,
    setSelectedOmsDurationIndex,
    setSelectedOssDurationIndex,
    setFileBase64Oss,
    setFileBase64Oms,
    setFileBase64OssCredit,
    setFileBase64Trial,
    getSelectedOmsTypeIndex,
    getSelectedOssTypeIndex,
    getTaxRate
  } = useEuoProducts();

  useEffect(() => {
    const fetchData = async () => {
      if (euoOrderId) {
        await getEuoProducts(euoOrderId);
        if (isOms) {
          setSelectedOmsType(queryType as string);
          setIsOmsChecked(true);
          setIsOssChecked(false);
          setIsOssCreditChecked(false);
          setIsTrialChecked(false);
          setOmsActive(1);
        }
        if (isOss) {
          setSelectedOssType(queryType as string);
          setIsOmsChecked(false);
          setIsOssChecked(true);
          setIsOssCreditChecked(false);
          setIsTrialChecked(false);
        }
        if (isCredit) {
          setIsOmsChecked(false);
          setIsOssChecked(false);
          setIsOssCreditChecked(true);
          setIsTrialChecked(false);
        }

        if (isTrial) {
          setIsOmsChecked(false);
          setIsOssChecked(false);
          setIsOssCreditChecked(false);
          setIsTrialChecked(true);
        }
      }
    };
    fetchData();
  }, [euoOrderId]);

  console.log(
    '%c purchase',
    'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
    'router',
    router
  );
  const { getUserLocaleDate } = useDateHelper();
  const Detail = (
    <>
      <Container fluid h="100%" px={0} className={classes.viewContainer}>
        <Text className={classes.detailTitle}>{t('Purchase_details')}</Text>
        {isOms && (
          <div className={classes.containerStep2}>
            <div className={classes.containerStep2Data}>
              <Flex direction="column" gap="20px" align="flex-start">
                <div className={classes.serviceGroup}>
                  <Text color="#444" fz="18px" fw={500}>
                    {t('Service details')}
                  </Text>
                  <div className={classes.serviceCheckbox}>
                    <Text color="#444" fz="14px" fw={500}>
                      OMS
                    </Text>
                  </div>
                  <button
                    type="button"
                    className={classes.subItem}
                    style={{
                      width: '165px',
                      border: omsActive === 1 ? '2px solid #465EE3' : '',
                    }}
                  >
                    <Text color="#415284" fz="14px" fw={500} mb="10px">
                      {t(_euoProducts?.oms[getSelectedOmsTypeIndex()]?.type)}
                    </Text>
                    <Text color="#444" fz="20px" fw={500}>
                      {getOmsPrice(queryType as string, 0)}
                      <span style={{ fontSize: '14px', fontWeight: 400, marginLeft: '8px' }}>
                        {t('Org./Year')}
                      </span>
                    </Text>
                  </button>
                  <div className={classes.gridContainer}>
                    <div>
                      <Text color="#415284" fz="14px" fw={500} mb="7px">
                        {t('Start_date')}
                      </Text>
                      <DatePickerInput
                        value={dateOms}
                        onChange={setDateOms}
                        mx="auto"
                        miw={240}
                        valueFormat="YYYY/MM/DD"
                        icon={<CalendarIcon />}
                        minDate={new Date()}
                        styles={{
                          icon: {
                            zIndex: 0, // 取消 z-index: 1
                          },
                        }}
                      />
                    </div>
                    <OAMSelect
                      label={t('Subscriptions_period')}
                      defaultValue={'1 year'}
                      rightSection={<IconChevronDown size="1rem" />}
                      styles={{ rightSection: { pointerEvents: 'none' } }}
                      data={getOmsAvailableYears}
                      disabled={!selectedOmsType}
                      onChange={(value: any) => {
                        const index = getOmsAvailableYears.indexOf(value);
                        setSelectedOmsDurationIndex(index);
                      }}
                    />
                  </div>
                  <Divider my="0" />
                  <FileReaderWithProgress
                    onFileUpload={(file, base64Data) => {
                      setFileBase64Oms({
                        name: file?.name ?? null,
                        data: base64Data,
                      });
                    }}
                    showError={true}
                  />
                </div>
              </Flex>
            </div>
            <div className={classes.containerStep2Right}>
              <OrderSummaryPanel
                title={t('Order_details')}
                items={[
                  {
                    label: (
                      <>
                        <Text color="#415284" fz="14px" fw={500} mb="4px">
                          {selectedOmsType}
                        </Text>
                        <Text color="#444" fz="14px" fw={400}>
                          {dateOms
                            ? `${getUserLocaleDate(dateOms)} ~ ${getEndDate(
                              dateOms,
                              getSelectedOmsDuration(),
                            )}`
                            : t('Select_date')}
                        </Text>
                      </>
                    ),
                    value: `$${getOmsPrice()}`,
                  },
                ]}
                baseTotal={`$${calculateTotal()}`}
                taxRate={getTaxRate()}
              />
            </div>
          </div>
        )}
        {isOss && (
          <div className={classes.containerStep2}>
            <div className={classes.containerStep2Data}>
              <Flex direction="column" gap="20px" align="flex-start">
                <div className={classes.serviceGroup}>
                  <Text color="#444" fz="18px" fw={500}>
                    {t('Service_details')}
                  </Text>
                  <div className={classes.serviceCheckbox}>
                    <Text color="#444" fz="14px" fw={500}>
                      OSS
                    </Text>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOssActive(0)}
                    className={classes.subItem}
                    style={{
                      width: '165px',
                      border: ossActive === 0 ? '2px solid #465EE3' : '',
                    }}
                  >
                    <Text color="#415284" fz="14px" fw={500} mb="10px">
                      {selectedOssType}
                    </Text>
                    <Text color="#444" fz="20px" fw={500}>
                      ${getOssPrice(queryType as string, 0)}
                      <span style={{ fontSize: '14px', fontWeight: 400, marginLeft: '8px' }}>
                        {t('License/Year')}
                      </span>
                    </Text>
                  </button>
                  <div className={classes.gridContainer}>
                    <div>
                      <Text color="#415284" fz="14px" fw={500} mb="7px">
                        {t('Quantity')}
                      </Text>
                      <OAMTextInput
                        {...formStep2.getInputProps('ossQuantity')}
                        required
                        onBlurCapture={() => formStep2.validate()}
                      />
                    </div>
                  </div>
                  <div className={classes.gridContainer}>
                    <div style={{zIndex:0}}>
                      <Text color="#415284" fz="14px" fw={500} mb="7px">
                        {t('Start_date')}
                      </Text>
                      <DatePickerInput
                        value={dateOss}
                        onChange={(value) => {
                          console.log('Date range changed:', value); // 添加日誌以檢查是否觸發
                          setDateOss(value);
                        }}
                        mx="auto"
                        miw={240}
                        valueFormat="YYYY/MM/DD"
                        icon={<CalendarIcon />}
                        minDate={new Date()}
                        styles={{
                          icon: {
                            zIndex: 0, // 取消 z-index: 1
                          },
                        }}
                      />
                    </div>
                    <OAMSelect
                      label={t('Subscriptions_period')}
                      defaultValue={'1 year'}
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
                  <Text color="#444" fz="14px" fw={400}>
                    {t('The_OSS_license_start_date_may_overlap_with_the_trial_period._Please_monitor_your_license_status_carefully.')}
                  </Text>
                  <Divider my="0" />
                  <FileReaderWithProgress
                    onFileUpload={(file, base64Data) => {
                      setFileBase64Oss({
                        name: file?.name ?? null,
                        data: base64Data,
                      });
                    }}
                    showError={true}
                  />
                </div>
              </Flex>
            </div>
            <div className={classes.containerStep2Right}>
              <OrderSummaryPanel
                title={t('Order_details')}
                items={[
                  {
                    label: (
                      <>
                        <Text color="#415284" fz="14px" fw={500} mb="4px">
                          {`${selectedOssType}  `} {getOssPrice()} * {formStep2.values.ossQuantity}
                        </Text>
                        <Text color="#444" fz="14px" fw={400}>
                          {dateOss
                            ? `${getUserLocaleDate(dateOss)} ~ ${getEndDate(
                              dateOss,
                              getSelectedOssDuration(),
                            )}`
                            : t('Select_date')}
                        </Text>
                      </>
                    ),
                    value: `$${getOssPrice() * formStep2.values.ossQuantity}`,
                  },
                ]}
                baseTotal={`$${calculateTotal()}`}
                taxRate={getTaxRate()}
              />
            </div>
          </div>
        )}
        {isCredit && (
          <div className={classes.containerStep2}>
            <div className={classes.containerStep2Data}>
              <Flex direction="column" gap="20px" align="flex-start">
                <div className={classes.serviceGroup}>
                  <Text color="#444" fz="18px" fw={500}>
                    {t('Service_details')}
                  </Text>
                  <div className={classes.serviceCheckbox}>
                    <Text color="#444" fz="14px" fw={500}>
                      OSS {t('credit')}
                    </Text>
                  </div>
                  <div>
                    <Flex justify="space-between" align="center" mb="10px">
                      <Text color="#444" fz="20px" fw={500}>
                        ${getPricePerPoint()}
                        <span style={{ fontSize: '14px', fontWeight: 400, marginLeft: '8px' }}>
                          /{t('credit')}
                        </span>
                      </Text>
                      <Text color="#444" fz="20px" fw={500}>
                        ${getOssCreditSettlementPrice()}
                      </Text>
                    </Flex>
                    <Flex align="flex-start" gap="10px">
                      <Box>
                        <OAMTextInput
                          w="100px"
                          {...formStep2.getInputProps('ossCredit')}
                          required
                          onBlurCapture={() => formStep2.validate()}
                          error={formStep2.errors.ossCredit}
                        />
                      </Box>
                      <Text color="#444" fz="14px" fw={400} style={{ marginTop: rem(12) }}>
                        0000 {t('credits')}
                      </Text>
                    </Flex>
                  </div>
                  <Text color="#444" fz="14px" fw={400}>
                    {t('The_OSS_license_start_date_may_overlap_with_the_trial_period._Please_monitor_your_license_status_carefully.')}
                  </Text>
                  <Divider my="0" />
                  <FileReaderWithProgress
                    onFileUpload={(file, base64Data) => {
                      setFileBase64OssCredit({
                        name: file?.name ?? null,
                        data: base64Data,
                      });
                    }}
                    showError={true}
                  />
                </div>
              </Flex>
            </div>
            <div className={classes.containerStep2Right}>
              <OrderSummaryPanel
                title={t('Order_details')}
                items={[
                  {
                    label: (
                      <>
                        <Text color="#415284" fz="14px" fw={500} mb="4px">
                          OSS {t('credit')}
                        </Text>
                        <Text color="#444" fz="14px" fw={400}>
                          ${getOssCreditSettlementPrice()}
                        </Text>
                      </>
                    ),
                    value: `$${getOssCreditSettlementPoint()}`,
                  },
                ]}
                baseTotal={`$${calculateTotal()}`}
                taxRate={getTaxRate()}
              />
            </div>
          </div>
        )}
        {isTrial && (
          <div className={classes.containerStep2}>
            <div className={classes.containerStep2Data}>
              <Flex direction="column" gap="20px" align="flex-start">
                <div className={classes.serviceGroup}>
                  <Text color="#444" fz="18px" fw={500}>
                    {t('Service_details')}
                  </Text>
                  <div className={classes.serviceCheckbox}>
                    <Text color="#444" fz="14px" fw={500}>
                      OMS
                    </Text>
                  </div>
                  <button
                    type="button"
                    className={classes.subItem}
                    style={{
                      width: '172px',
                      border: omsActive === 1 ? '2px solid #465EE3' : '',
                    }}
                  >
                    <Text color="#415284" fz="14px" fw={500} mb="10px">
                      {t('OSS_Advanced_Trial')}
                    </Text>
                    <Text color="#444" fz="20px" fw={500}>
                      {t('Free')}
                    </Text>
                  </button>

                  <div className={classes.gridContainer}>
                    <div>
                      <Text color="#415284" fz="14px" fw={500} mb="7px">
                        {t('Start_date')}
                      </Text>
                      <DatePickerInput
                        value={dateOms}
                        onChange={setDateOms}
                        mx="auto"
                        miw={240}
                        valueFormat="YYYY/MM/DD"
                        icon={<CalendarIcon />}
                        minDate={new Date()}
                        styles={{
                          icon: {
                            zIndex: 0, // 取消 z-index: 1
                          },
                        }}
                      />
                    </div>
                  </div>
                </div>
              </Flex>
            </div>
            <div className={classes.containerStep2Right}>
              <OrderSummaryPanel
                title={t('Order_details')}
                items={[
                  {
                    label: (
                      <>
                        <Text color="#415284" fz="14px" fw={500} mb="4px">
                          OMS {t('Advanced')}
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
                            ? `${getUserLocaleDate(dateOms)} ~ ${getEndDate(dateOms, 90 / 365)}`
                            : t('Select_date')}
                        </Text>
                      </>
                    ),
                    value: '$0',
                  },
                ]}
                baseTotal="$0"
                taxRate={getTaxRate()}
              />
            </div>
          </div>
        )}
      </Container>
    </>
  );
  return (
    <div>
      <AppShell
        header={
          <HeaderBar backgroundColor="#01256B" titleColor="#FFFFFF">
            <NotificationsMenu />
            {/* <ServiceMenu /> */}
            <LanguageMenu
              openByDefault={false}
              isOpened={isLanguageMenuOpen}
              onLanguageMenuStateChange={setIsLanguageMenuOpen}
            />
            <Account onLanguageMenuStateChange={setIsLanguageMenuOpen} />
          </HeaderBar>
        }
      >
        {Detail}
        <div className={classes.btnBottom}>
          <OAMButton
            customType={OAMButtonType.LIGHT_OUTLINE}
            // type="submit"
            px="sm"
            radius="xl"
            w="84px"
            onClick={() => {
              router.push('/endUserOrg/detail/1');
            }}
          >
            {t('Cancel')}
          </OAMButton>
          <OAMButton
            customType={OAMButtonType.DARK}
            px="sm"
            radius="xl"
            w="99px"
            onClick={async () => {
              try {
                await createEuoOrder({
                  euoOrderId: euoOrderId as string,
                  router,
                });
              } catch (error) {
                console.error('Order error:', error);
              }
            }}
            disabled={isLoadingGetEuoProducts || isLoading}
          >
            {isLoadingGetEuoProducts ? 'Loading...' : t('Purchase')}
          </OAMButton>
        </div>
      </AppShell>
      {(isLoading || isLoadingGetEuoProducts) && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}>
          <LoadingOverlay
            overlayBlur={2}
            zIndex={1}
            loader={CustomLoader({ loadingText: t('Loading') })}
            visible
          />
        </div>
      )}
    </div>
  );
};

export default Purchase;

import {
  Container,
  Card,
  FileInput,
  Flex,
  Grid,
  Group,
  MediaQuery,
  Menu,
  Notification,
  Text,
  Tooltip,
  createStyles,
  em,
  getBreakpointValue,
  rem,
  useMantineTheme,
  LoadingOverlay,
  Tabs,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useRouter } from 'next/router';
import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Anchor from '@optoma/shared/components/base/Anchor';
import Breadcrumbs from '@optoma/shared/components/base/Breadcrumbs';
import Checkbox from '@optoma/shared/components/base/Checkbox';
import Select, { OAMSelectType } from '@optoma/shared/components/base/Select';
import FileAttachment from '@optoma/shared/components/base/FileAttachment';
import OmsPackageTable from './table/omsPackageTable';
import OmsInvoicesTable from './table/omsInvoicesTable';
import OssPackageTable from './table/ossPackageTable';
import OssCreditTable from './table/ossCreditTable';
import OssInvoicesTable from './table/ossInvoicesTable';
import {
  PurchaseIcon,
} from '@optoma/shared/components/base/icon';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { useSelector } from '@optoma/shared/store';
import type { DeleteUserPayload } from '@optoma/shared/store/services';
import {
  IOrganizationUserRole,
  IUsers,
  SearchUsers,
  Sort,
  userSettingType,
  PackageStatus,
  PackageStatusCheckResult,
} from '@optoma/shared/utils/types';
import { useJWTContext } from '@optoma/shared/providers/jwtProvider';
import Dialog, { OAMDialogType } from '@optoma/shared/components/dialog';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import { oamNotifications, oamNotificationsShowUntil } from '@optoma/shared/components/base/Notifications';
import { useGetMyEndUserOrgsIdWithSubQuery, useGetEndUserOrgsIdOmsInvoicesQuery, useGetEndUserOrgsIdOssInvoicesQuery, usePostSendOssInvoiceEmailMutation, usePostSendOmsInvoiceEmailMutation } from '@optoma/shared/store/services';
import Profile from './profile';
import { formatToDate } from '@optoma/shared/utils/date';
import { getFilesUrl, getOmsInvoicePdfUrl, getOssInvoicePdfUrl } from '@optoma/shared/store/services/euoService';
import { selectUserRole } from '@optoma/shared/store/slices/auth/selectors';
import { useEuoProducts } from '@optoma/shared/hooks/useEuoProducts';
import { CustomLoader } from '@optoma/shared/components/customLoader';
import { selectAccessToken } from '@optoma/shared/store/slices';

const useStyles = createStyles((theme) => ({
  title: {
    padding: `${rem(17)} ${rem(0)}`,
    color: '#415284',
    fontWeight: 500,
    fontSize: rem(16),
    fontFeatureSettings: 'clig off, liga off',
  },
  icon: {
    ':hover': {
      'path:first-of-type': {
        fill: '#01256B',
      },
    },
  },
  purchaseBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: `${rem(7)}`,
    paddingLeft: `${rem(7)} !important`,
    paddingRight: `${rem(16)} !important`,
    [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)})`]: {
      paddingRight: `${rem(7)} !important`,
    },
  },
  purchaseBtnText: {
    [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)})`]: {
      display: 'none',
    },
  },
  switch: {
    display: 'flex',
    alignItems: 'center',
    gap: `${rem(0)}`,
    border: '1px solid #CCCCCC',
    borderRadius: `${rem(19)}`,
    padding: `${rem(5)}`,
  },
  switchButton: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: '#415284',
    borderRadius: `${rem(18)}`,
    width: `${rem(95)}`,
    height: `${rem(28)}`,
    fontSize: `${rem(16)}`,
    fontWeight: 700,
  },
  switchButtonActive: {
    backgroundColor: '#415284',
    color: '#FFFFFF',
  },
  trialBadge: {
    backgroundColor: '#465EE3',
    color: '#FFFFFF',
    padding: `${rem(1)} ${rem(3)}`,
    borderRadius: `${rem(2)}`,
    fontSize: `${rem(12)}`,
  },
}));

function EUOList() {
  const limit = 10;
  const router = useRouter();
  const { id } = router.query;
  const [isOms, setIsOms] = useState(true);
  const { t } = useTranslation();
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);
  const [activeTab, setActiveTab] = useState<string | null>('subscriptions');
  const { t12PurchasePopup } = usePopup();
  const { classes, cx } = useStyles();
  const [page, setPage] = useState(1);
  const [sortDirection, setSortDirection] = useState<Sort | undefined>(Sort.ASC);

  const { _euoProducts, getEuoProducts, isLoadingGetEuoProducts } = useEuoProducts();
  const accessToken = useSelector(selectAccessToken);

  const dateFormat = useSelector((state) => state.account.dateFormat);
  const [isError, setIsError] = useState('');
  const [currentDataCount, setCurrentDataCount] = useState(0);
  const [omsPackageTableBody, setOmsPackageTableBody] = useState<JSX.Element[]>([]);
  const [omsInvoicesTableBody, setOmsInvoicesTableBody] = useState<JSX.Element[]>([]);
  const [ossPackageTableBody, setOssPackageTableBody] = useState<JSX.Element[]>([]);
  const [ossCreditTableBody, setOssCreditTableBody] = useState<JSX.Element[]>([]);
  const [ossInvoicesTableBody, setOssInvoicesTableBody] = useState<JSX.Element[]>([]);

  const [omsPackageDisplayTableData, setOmsPackageDisplayTableData] = useState<any[]>([]);
  const [ossPackageDisplayTableData, setOssPackageDisplayTableData] = useState<any[]>([]);
  const [ossCreditDisplayTableData, setOssCreditDisplayTableData] = useState<any[]>([]);
  const [omsInvoicesDisplayTableData, setOmsInvoicesDisplayTableData] = useState<any[]>([]);
  const [ossInvoicesDisplayTableData, setOssInvoicesDisplayTableData] = useState<any[]>([]);
  useEffect(() => {
    if (id) {
      getEuoProducts(id);
    }
  }, [id]);
  
  const {
    data: purchasePackageData,
    isSuccess: isEuoDataSuccess,
  } = useGetMyEndUserOrgsIdWithSubQuery(id as string);

  const {
    data: omsInvoicesData,
    isSuccess: isOmsInvoicesDataSuccess,
  } = useGetEndUserOrgsIdOmsInvoicesQuery(id as string);

  const {
    data: ossInvoicesData,
    isSuccess: isOssInvoicesDataSuccess,
  } = useGetEndUserOrgsIdOssInvoicesQuery(id as string);

  const [sendOssInvoiceEmail] = usePostSendOssInvoiceEmailMutation();
  const [sendOmsInvoiceEmail] = usePostSendOmsInvoiceEmailMutation();

  const userRole = useSelector(selectUserRole);

  useEffect(() => {
    if (!isEuoDataSuccess || !purchasePackageData?.data) return;
    setOmsPackageDisplayTableData(purchasePackageData?.data.subscription.oms);
    setOssPackageDisplayTableData(purchasePackageData?.data.subscription.oss);
    setOssCreditDisplayTableData([{
      Balance: purchasePackageData?.data.subscription.ossCreditBalance,
    }]);
    console.log('euoData', purchasePackageData);
  }, [purchasePackageData, isEuoDataSuccess]);

  useEffect(() => {
    if (!isOmsInvoicesDataSuccess || !omsInvoicesData?.data) return;
    setOmsInvoicesDisplayTableData(omsInvoicesData?.data);
  }, [omsInvoicesData, isOmsInvoicesDataSuccess]);

  useEffect(() => {
    if (!isOssInvoicesDataSuccess || !ossInvoicesData?.data) return;
    setOssInvoicesDisplayTableData(ossInvoicesData?.data);
  }, [ossInvoicesData, isOssInvoicesDataSuccess]);

  useEffect(() => {
    if (omsPackageDisplayTableData.length) {
      const newTableBody = omsPackageDisplayTableData.map((item: any) => (
        <div key={item.key}>
          <div>
            <Flex gap={6} align="center" mb={6}>
              <Text fz="sm">{item.licence}</Text>
              {item.isTrial && <span className={classes.trialBadge}>{t('Trial')}</span>}
            </Flex>
            {item.dateStart && <Text fz="sm">{formatToDate(item.dateStart, dateFormat)}~{formatToDate(item.dateEnd, dateFormat)}</Text>}
          </div>
          <Text fz="sm">${item.totalAmount.toLocaleString()}</Text>
        </div>
      ));
      setOmsPackageTableBody(newTableBody);
    } else {
      const newTableBody = omsPackageDisplayTableData.map((item: any) => (
        <div key={item.key}>
          <Text fz="sm">{t('Not_subscribed')}</Text>
          <Text fz="sm">- -</Text>
        </div>
      ));
      setOmsPackageTableBody(newTableBody);
    }
  }, [omsPackageDisplayTableData]);

  useEffect(() => {
    if (ossPackageDisplayTableData.length) {
      const newTableBody = ossPackageDisplayTableData.map((item: any) => (
        <div key={item.key}>
          <div>
            <Flex gap={6} align="center" mb={6}>
              <Text fz="sm">{item.licence}</Text>
              {item.isTrial && <span className={classes.trialBadge}>Trial</span>}
            </Flex>
            {item.dateStart && <Text fz="sm">{formatToDate(item.dateStart, dateFormat)}~{formatToDate(item.dateEnd, dateFormat)}</Text>}
          </div>
          <Text fz="sm">{item.quantity.toLocaleString()}</Text>
          <Text fz="sm">${item.totalAmount.toLocaleString()}</Text>
        </div>
      ));
      setOssPackageTableBody(newTableBody);
    } else {
      const newTableBody = ossPackageDisplayTableData.map((item: any) => (
        <div key={item.key}>
          <Text fz="sm">{t('Not_subscribed')}</Text>
          <Text fz="sm">- -</Text>
          <Text fz="sm">- -</Text>
        </div>
      ));
      setOssPackageTableBody(newTableBody);
    }
  }, [ossPackageDisplayTableData]);

  useEffect(() => {
    const newTableBody = ossCreditDisplayTableData.map((item: any) => (
      <div key={item.key}>
        <Text fz="sm">{item.Balance.toLocaleString()}</Text>
        <></>
      </div>
    )
    );
    setOssCreditTableBody(newTableBody);
  }, [ossCreditDisplayTableData]);

  useEffect(() => {
    console.log('omsInvoicesDisplayTableData', omsInvoicesDisplayTableData);
    const newTableBody = omsInvoicesDisplayTableData.map((item: any) => (
        <div key={item.key}>
          <Text fz="sm">{formatToDate(item.createdAt, dateFormat)}</Text>
          <div>
            <Text fz="sm" mb={6}>{item.type}</Text>
            <Text fz="12px" mb={0}>{formatToDate(item.startAt, dateFormat)} ~ {formatToDate(item.endAt, dateFormat)}</Text>
          </div>
          <Text fz="sm">${item.totalAmount.toLocaleString()}</Text>
          <FileAttachment file={item?.file?.[0]} onFileClick={async () => {
              const url = await getFilesUrl({ id:item?.file?.[0].id, userRole,accessToken });
              if (url) {
                window.open(url);
              }
            }} />
          <Flex gap={8} direction="column">
            <Text fz="sm">{item?.status}</Text>
            <Anchor
              component="button"
              style={{ textAlign: 'left' }}
              type="button"
              fz={12}
              onClick={async () => {
                const url = await getOmsInvoicePdfUrl({ id:item.id, userRole });
                if (url) {
                  window.open(url);
                }
              }}
            >
              {t('View_invoice')}
            </Anchor>
          </Flex>
        </div>
      )
    );
    setOmsInvoicesTableBody(newTableBody);
  }, [omsInvoicesDisplayTableData]);

  useEffect(() => {
    const newTableBody = ossInvoicesDisplayTableData.map((item: any) => (
      <div key={item.key}>
        <Text fz="sm">{formatToDate(item.createdAt, dateFormat)}</Text>
        <div>
          <Text fz="sm" mb={6}>
            {item.type}
          </Text>
          {item.type !== 'OSS credits' && (
            <Text fz="12px" mb={0}>
              {formatToDate(item.startAt, dateFormat)} ~ {formatToDate(item.endAt, dateFormat)}
            </Text>
          )}
        </div>
        <Text fz="sm">${item.totalAmount.toLocaleString()}</Text>
        <FileAttachment file={item?.file?.[0]} onFileClick={async () => {
              const url = await getFilesUrl({ id:item?.file?.[0].id, userRole,accessToken });
              if (url) {
                window.open(url);
              }
            }} />
        <Flex gap={8} direction="column">
          <Text fz="sm">{item?.status}</Text>
          <Anchor
            component="button"
            style={{ textAlign: 'left' }}
            type="button"
            fz={12}
            onClick={async () => {
              const url = await getOssInvoicePdfUrl({ id:item?.id, userRole });
              if (url) {
                window.open(url);
              }
            }}
          >
            {t('View_invoice')}
          </Anchor>
        </Flex>
      </div>
    ));
    setOssInvoicesTableBody(newTableBody);
  }, [ossInvoicesDisplayTableData]);

  useEffect(() => {
    if (currentDataCount > 0) {
      setPage(1);
    }
  }, [currentDataCount]);

  useEffect(() => {
    if (isError) {
      oamNotifications.show({
        title: `Error: ${isError}`,
      });
    }
    setIsError('');
  }, [isError]);

  return (
    <>
      <Container fluid px="lg" pb={60} style={{ position: 'relative' }}>
        <LoadingOverlay
          overlayBlur={2}
          zIndex={1}
          loader={<CustomLoader loadingText={t('Loading')} />}
          visible={isLoadingGetEuoProducts}
        />
        <Text className={classes.title}>
          <a href="/endUserOrg" style={{ color: '#444444', fontWeight: 400 }}>{t('End User Org.')}</a> / {purchasePackageData?.data?.name}
        </Text>
        <Tabs
          value={activeTab}
          onTabChange={setActiveTab}
          styles={() => ({
            tab: {
              '&[data-active="true"]': {
                borderColor: '#415284 !important',
              },
              '&:hover': {
                borderColor: '#415284 !important',
              },
            },
          })}
        >
          <Tabs.List grow={isMobile}>
            <Tabs.Tab value="subscriptions">
              <Text fz="16px" fw={activeTab === 'subscriptions' ? 500 : 400} color="#415284">Subscriptions</Text>
            </Tabs.Tab>
            <Tabs.Tab value="profile">
              <Text fz="16px" fw={activeTab === 'profile' ? 500 : 400} color="#415284">Profile</Text>
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="subscriptions">
            <div style={{ marginTop: '20px' }}>
              <Flex align="center" justify="space-between" mb={14}>
                {/* oms/oss switch */}
                <div className={classes.switch}>
                  <button
                    type="button"
                    className={classes.switchButton + (isOms ? ` ${classes.switchButtonActive}` : '')}
                    onClick={() => setIsOms(true)}
                  >OMS
                  </button>
                  <button
                    type="button"
                    className={classes.switchButton + (!isOms ? ` ${classes.switchButtonActive}` : '')}
                    onClick={() => setIsOms(false)}
                  >OSS
                  </button>
                </div>
                { _euoProducts &&(
                    <OAMButton
                    customType={OAMButtonType.DARK}
                    type="submit"
                    px="xl"
                    radius="xl"
                    onClick={() => {
                      t12PurchasePopup.open({ isOms, passedPurchaseProducts:_euoProducts });
                    }}
                    className={classes.purchaseBtn}
                  >
                    <PurchaseIcon />
                    <Text ml={4} fz={14} className={classes.purchaseBtnText}>{t('Purchase')}</Text>
                  </OAMButton>
                  )
                }
              </Flex>
              {isOms && (
                <>
                  <OmsPackageTable
                    isLoading={false}
                    isAllChecked={false}
                    indeterminate={false}
                    checkAllDisabled={false}
                    onAllChecked={() => { }}
                    reverseSortDirection={sortDirection !== Sort.ASC}
                    page={page}
                    total={Math.ceil(currentDataCount / limit)}
                    onChangePage={(page: number) => {
                      const offset = (page - 1) * limit;
                      const updateSearchParams = {
                        offset,
                      };
                      setPage(page);
                    }}
                    tableHead={[
                      t('OMS_Package'),
                      t('Subtotal'),
                    ]}
                    tableBody={omsPackageTableBody}
                    sorted={false}
                    onSort={function (): void {
                      throw new Error('Function not implemented.');
                    }}
                  />
                  {omsInvoicesTableBody.length > 0 &&
                    <>
                      <Text fz="16" fw={500} mt={20} mb={14}>{t('Invoices')}</Text>
                      <OmsInvoicesTable
                        isLoading={false}
                        isAllChecked={false}
                        indeterminate={false}
                        checkAllDisabled={false}
                        onAllChecked={() => { }}
                        reverseSortDirection={sortDirection !== Sort.ASC}
                        page={page}
                        total={Math.ceil(currentDataCount / limit)}
                        onChangePage={(page: number) => {
                          const offset = (page - 1) * limit;
                          const updateSearchParams = {
                            offset,
                          };
                          setPage(page);
                        }}
                        tableHead={[
                          t('Date'),
                          t('Package'),
                          t('Total'),
                          t('Attachment'),
                          t('Status'),
                        ]}
                        tableBody={omsInvoicesTableBody}
                        sorted={false}
                        onSort={function (): void {
                          throw new Error('Function not implemented.');
                        }}
                      />
                    </>
                  }
                </>
              )}
              {!isOms && (
                <>
                  <OssPackageTable
                    isLoading={false}
                    isAllChecked={false}
                    indeterminate={false}
                    checkAllDisabled={false}
                    onAllChecked={() => { }}
                    reverseSortDirection={sortDirection !== Sort.ASC}
                    page={page}
                    total={Math.ceil(currentDataCount / limit)}
                    onChangePage={(page: number) => {
                      const offset = (page - 1) * limit;
                      const updateSearchParams = {
                        offset,
                      };
                      setPage(page);
                    }}
                    tableHead={[
                      t('OSS_Package'),
                      t('Quantity'),
                      t('Subtotal'),
                    ]}
                    tableBody={ossPackageTableBody}
                    sorted={false}
                    onSort={function (): void {
                      throw new Error('Function not implemented.');
                    }}
                  />
                  {ossCreditTableBody.length > 0 &&
                    <div style={{ marginTop: '14px' }}>
                      <OssCreditTable
                        isLoading={false}
                        isAllChecked={false}
                        indeterminate={false}
                        checkAllDisabled={false}
                        onAllChecked={() => { }}
                        reverseSortDirection={sortDirection !== Sort.ASC}
                        page={page}
                        total={Math.ceil(currentDataCount / limit)}
                        onChangePage={(page: number) => {
                          const offset = (page - 1) * limit;
                          const updateSearchParams = {
                            offset,
                          };
                          setPage(page);
                        }}
                        tableHead={[
                          t('OSS_credit_balance'),
                        ]}
                        tableBody={ossCreditTableBody}
                        sorted={false}
                        onSort={function (): void {
                          throw new Error('Function not implemented.');
                        }}
                      />
                    </div>
                  }
                  {ossInvoicesTableBody.length > 0 &&
                    <>
                      <Text fz="16" fw={500} mt={20} mb={14}>Invoices</Text>
                      <OssInvoicesTable
                        isLoading={false}
                        isAllChecked={false}
                        indeterminate={false}
                        checkAllDisabled={false}
                        onAllChecked={() => { }}
                        reverseSortDirection={sortDirection !== Sort.ASC}
                        page={page}
                        total={Math.ceil(currentDataCount / limit)}
                        onChangePage={(page: number) => {
                          const offset = (page - 1) * limit;
                          const updateSearchParams = {
                            offset,
                          };
                          setPage(page);
                        }}
                        tableHead={[
                          t('Date'),
                          t('Package'),
                          t('Total'),
                          t('Attachment'),
                          t('Status'),
                        ]}
                        tableBody={ossInvoicesTableBody}
                        sorted={false}
                        onSort={function (): void {
                          throw new Error('Function not implemented.');
                        }}
                      />
                    </>
                  }
                </>
              )}
            </div>
          </Tabs.Panel>

          <Tabs.Panel value="profile">
            <Profile info={purchasePackageData?.data} />
          </Tabs.Panel>
        </Tabs>
      </Container>
    </>
  );
}

export default EUOList;

EUOList.requireAuth = true;

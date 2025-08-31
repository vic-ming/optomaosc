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
import { useRouter } from 'next/router';
import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useEffectOnce, useMap } from 'usehooks-ts';
// import groupBy from 'lodash/groupBy';
import { useMediaQuery } from '@mantine/hooks';
import ActionBar from '@optoma/shared/components/actionBar';
import ActionsMenu from '@optoma/shared/components/base/ActionsMenu';
import Anchor from '@optoma/shared/components/base/Anchor';
import Breadcrumbs from '@optoma/shared/components/base/Breadcrumbs';
import Checkbox from '@optoma/shared/components/base/Checkbox';
import Select, { OAMSelectType } from '@optoma/shared/components/base/Select';
import DetailTable, { UserData } from './detailTable';
import Profile from './profile';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { useSelector } from '@optoma/shared/store';
import type { DeleteUserPayload } from '@optoma/shared/store/services';
import { selectUserRole } from '@optoma/shared/store/slices';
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
import { oamNotifications, oamNotificationsShowUntil } from '@optoma/shared/components/base/Notifications';
import { formatNumberWithCommas } from '@optoma/shared/utils/text';
import { useGetEndUserOrgsWithSubQuery, useGetEUOOverviewQuery, useGetChannelPartnersProfileQuery } from '@optoma/shared/store/services';
import { formatToDate } from '@optoma/shared/utils/date';

interface RowData {
  name: string;
  org: string;
  oms_trial: string;
  oms: string;
  oss: string;
  oss_credit_balance: string;
}

type FilterRole = {
  oamRole: string[];
  omsRole: string[];
  ossRole: string[];
};

const useStyles = createStyles((theme) => ({
  title: {
    padding: `${rem(17)} ${rem(0)}`,
    color: '#415284',
    fontWeight: 500,
    fontSize: rem(16),
    fontFeatureSettings: 'clig off, liga off',
  },
  flexBox: {
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    marginBottom: rem(30),
    width: '100%',
    [`@media (max-width: ${em(1025)})`]: {
      flexWrap: 'wrap',
    },
  },
  card: {
    width: '100%',
    height: '100%',
    textAlign: 'left',
    padding: `${rem(18)} ${rem(16)}`,
    backgroundColor: '#fff',
  },
  flexPart: {
    minWidth: '440px',
    flex: 1,
    [`@media (max-width: ${em(520)})`]: {
      flexWrap: 'wrap',
      minWidth: '100%',
    },
  },
  flexItem_1: {
    width: '140px',
    minWidth: '140px',
    [`@media (max-width: ${em(1025)})`]: {
      width: 'auto',
      minWidth: '220px',
      maxWidth: '300px',
    },
    [`@media (max-width: ${em(768)})`]: {
      width: 'auto',
      minWidth: '140px',
    },
    [`@media (max-width: ${em(520)})`]: {
      width: '100%',
      maxWidth: '100%',
      border: '1px solid #CCCCCC',
      borderRadius: rem(6),
    },
  },
  card_1: {
    minWidth: '130px',
    [`@media (max-width: ${em(520)})`]: {
      border: '1px solid #CCCCCC',
      borderRadius: rem(6),
    },
  },
  card_2: {
    minWidth: '160px',
    [`@media (max-width: ${em(520)})`]: {
      border: '1px solid #CCCCCC',
      borderRadius: rem(6),
    },
  },
  card_3: {
    minWidth: '140px',
    [`@media (max-width: ${em(520)})`]: {
      border: '1px solid #CCCCCC',
      borderRadius: rem(6),
    },
  },
  flexItem_2: {
    flex: 1,
    [`@media (max-width: ${em(520)})`]: {
      flex: 'none',
      width: '100%',
      flexDirection: 'column',
      gap: rem(18),
    },
  },
  flexItem_3: {
    flex: 1,
    minWidth: '440px',
    [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.md) - 1)})`]: {
      width: '100%',
      flex: 'none',
    },
    [`@media (max-width: ${em(520)})`]: {
      flex: 'none',
      width: '100%',
      flexDirection: 'column',
      gap: rem(18),
      minWidth: '100%',
    },
  },
  flexItem: {
    alignItems: 'stretch',
    border: '1px solid #CCCCCC',
    borderRadius: rem(6),
    overflow: 'hidden',
    position: 'relative',
    [`@media (max-width: ${em(520)})`]: {
      border: 'none',
    },
  },
  flexHr: {
    minWidth: '1px',
    backgroundColor: '#CCCCCC',
    [`@media (max-width: ${em(520)})`]: {
      display: 'none',
    },
  },
  icon: {
    ':hover': {
      'path:first-of-type': {
        fill: '#01256B',
      },
    },
  },
  root: {
    '.mantine-Tabs-tab': {
      [`@media (max-width: ${em(520)})`]: {
        width: '50%',
      },
    },
  },
}));

function CPList() {
  const limit = 10;
  const [searchParams, setSearchParams] = useState<SearchUsers>({ limit, searchWord: '' });
  const router = useRouter();
  const { id } = router.query;
  const userRole = useSelector(selectUserRole);
  const dateFormat = useSelector((state) => state.account.dateFormat);
  const {
    data: channelPartnersProfile,
  } = useGetChannelPartnersProfileQuery({
    userRole,
    channelPartnerId: router.query.id as string,
  }, {
    refetchOnMountOrArgChange: true,
  });
  const {
    data: endUserOrgsWithSub,
    isSuccess: isEndUserOrgsWithSubSuccess,
  } = useGetEndUserOrgsWithSubQuery({
    userRole,
    channelPartnerId: router.query.id as string,
    keyword: searchParams?.searchWord,
  }, {
    refetchOnMountOrArgChange: true,
  });

  // API queries
  const {
    data: euoOverview,
    isSuccess: isEuoOverviewSuccess,
  } = useGetEUOOverviewQuery({
    userRole,
    channelPartnerId: router.query.id as string,
  });

  console.log(
    '%c channelPartners+[id]+endUserOrgsWithSub',
    'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
    '\n endUserOrgsWithSub',
    endUserOrgsWithSub,
    'id',
    id
  );

  const { t } = useTranslation();
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);

  const { message, loadingPopup } = usePopup();
  const { classes, cx } = useStyles();
  const ref = useRef<HTMLButtonElement>(null);

  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<keyof RowData | undefined>();
  const [sortDirection, setSortDirection] = useState<Sort | undefined>(Sort.ASC);
  const { oamRole, email: signedEmail } = useJWTContext();
  const filterMenu = [
    { label: t('OMS Standard'), value: 1, checked: false },
    { label: t('OMS Advanced'), value: 2, checked: false },
    { label: t('OMS Professional'), value: 3, checked: false },
    { label: t('OMS Custom'), value: 4, checked: false },
    { label: t('OSS Standard'), value: 5, checked: false },
    { label: t('OSS Advanced'), value: 6, checked: false },
    { label: t('OSS Custom'), value: 7, checked: false },
  ];
  const [checkboxState, setCheckboxState] = useState(filterMenu);
  const [filterRole, setFilterRole] = useState<FilterRole>({
    oamRole: [],
    ossRole: [],
    omsRole: [],
  });
  const [isError, setIsError] = useState('');
  const [allTableData, setAllTableData] = useState<UserData[]>([]);

  const [currentDataCount, setCurrentDataCount] = useState(0);
  const [tableBody, setTableBody] = useState<JSX.Element[]>([]);

  const [activeTab, setActiveTab] = useState<string | null>('overview');

  const handleCheckboxChange = (value: number) => {
    setCheckboxState(prevState => 
      prevState.map(item => 
        item.value === value ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const filterDataBySelectedLabels = (data: any[]) => {
    if (!data) return [];
    const selectedLabels = checkboxState
      .filter(item => item.checked)
      .map(item => item.label);

    if (selectedLabels.length === 0) return data;

    return data.filter(item => {
      // Check OMS subscriptions
      const hasOmsMatch = item.subscription?.oms?.some((oms: any) => {
        return selectedLabels.includes(oms.licence);
      });
      // Check OSS subscriptions
      const hasOssMatch = item.subscription?.oss?.some((oss: any) => {
        return selectedLabels.includes(oss.licence);
      });

      // If any label is selected but no matches found, filter out this item
      return selectedLabels.length > 0 ? (hasOmsMatch || hasOssMatch) : true;
    });
  };

  const handleSearchChange = (value: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams((prevState) => ({
      ...prevState,
      searchWord: value.target.value,
    }));
  };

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

  useEffect(() => {
    if (endUserOrgsWithSub == undefined) return;
    const newTableBody = endUserOrgsWithSub?.data?.map((item: any) => (
      <div key={item.key}>
        <Text fz="sm">{item?.name}</Text>
        <Flex direction="column" gap={6}>
          {item.subscription?.oms?.length ? (
            item.subscription.oms.map((oms_item: any, index: number) => (
              <>
                <Text fz="sm">{oms_item.licence} ({oms_item.currentCount}/{oms_item.maxCount})</Text>
                <Text fz="sm">{formatToDate(oms_item.dateStart, dateFormat)}~{formatToDate(oms_item.dateEnd, dateFormat)}</Text>
              </>
            ))
          ) : (
            <Text fz="sm">Not subscribed</Text>
          )}
        </Flex>
        <Flex direction="column" gap="sm">
          {item?.subscription?.oss?.length ? (
            item.subscription.oss.map((oss_item: any, index: number) => (
              <Flex key={index} direction="column" gap={6}>
                <Text fz="sm">{`${oss_item.licence} (${oss_item?.quantity})`}</Text>
                <Text fz="sm">{`${formatToDate(oss_item.dateStart, dateFormat)} - ${formatToDate(oss_item.dateEnd, dateFormat)}`}</Text>
              </Flex>
            ))
          ) : (
            <Text fz="sm" c="dimmed">
              No expiration
            </Text>
          )}
        </Flex>

        <Text fz="sm">{formatNumberWithCommas(item?.subscription?.ossCreditBalance)}</Text>
      </div>
    ));
    setTableBody(newTableBody);
  }, [endUserOrgsWithSub]);

  const filterItem = filterMenu.map((item, index) => (
    <Menu.Item
      closeMenuOnClick={false}
      key={item.label}
      style={{
        border: isMobile ? '1px solid #CCCCCC' : undefined,
        marginBottom: isMobile ? '16px' : undefined,
        width: isMobile ? '258px' : undefined,
        height: '36px',
        position: 'relative',
      }}
    >
      <Checkbox
        label={item.label}
        checked={checkboxState[index].checked}
        onChange={() => handleCheckboxChange(item.value)}
        style={{
          justifyContent: 'start',
        }}
        type={isMobile ? 'blueWeight' : ''}
      />
    </Menu.Item>
  ));

  return (
    <>
      <Container fluid px="lg" pb={60}>
        {/* <Breadcrumbs start={1} end={3} /> */}
        <Text className={classes.title}>
          <a href="/channelPartners" style={{ color: '#444444', fontWeight: 400 }}>{t('Channel_partners')}</a> / {channelPartnersProfile?.data?.name}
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
            <Tabs.Tab value="overview">
              <Text fz="16px" fw={activeTab === 'overview' ? 500 : 400} color="#415284">{t('Overview')}</Text>
            </Tabs.Tab>
            <Tabs.Tab value="profile">
              <Text fz="16px" fw={activeTab === 'profile' ? 500 : 400} color="#415284">{t('Profile')}</Text>
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="overview">
            <div style={{ marginTop: '20px' }}>
              <MediaQuery
                query={`(max-width: ${em(
                  getBreakpointValue(theme.breakpoints.sm) - 1,
                )}) and (min-width: 20em)`}
                styles={{
                  display: 'flex',
                }}
              >
                <Flex gap={18} className={classes.flexBox}>
                  <Flex gap={18} className={cx(classes.flexPart)}>
                    {/* Channel Partner Card */}
                    <Flex gap={0} className={cx(classes.flexItem, classes.flexItem_1)}>
                      <div className={classes.card}>
                        <Text color="#444444" fz="14px" pb="md">{t('End_user_org')}</Text>
                        <Text color="#231F20" fw={500} fz="24px">
                          {isEuoOverviewSuccess ?
                          euoOverview.data.endUserOrg : 0}
                        </Text>
                      </div>
                    </Flex>

                    {/* OMS Cards */}
                    <Flex gap={0} className={cx(classes.flexItem, classes.flexItem_2)}>
                      <div className={cx(classes.card, classes.card_1)}>
                        <Text color="#444444" fz="14px" pb="md">{t('OMS_Trial')}</Text>
                        <Text color="#231F20" fw={500} fz="24px">
                          {isEuoOverviewSuccess ? euoOverview.data.omsTrial : 0}
                        </Text>
                      </div>
                      <div className={classes.flexHr} />
                      <div className={cx(classes.card, classes.card_2)}>
                        <Text color="#444444" fz="14px" pb="md">{t('OMS_Subscriptions')}</Text>
                        <Text color="#231F20" fw={500} fz="24px">
                          { isEuoOverviewSuccess ?
                          euoOverview.data.omsSubscriptions : 0}
                        </Text>
                      </div>
                    </Flex>
                  </Flex>

                  {/* OSS Cards */}
                  <Flex gap={0} className={cx(classes.flexItem, classes.flexItem_3)}>
                    <div className={cx(classes.card, classes.card_3)}>
                      <Text color="#444444" fz="14px" pb="md">{t('OSS_Standard')}</Text>
                      <Text color="#231F20" fw={500} fz="24px">
                        {isEuoOverviewSuccess ? euoOverview.data.ossStandard : 0}
                      </Text>
                    </div>
                    <div className={classes.flexHr} />
                    <div className={cx(classes.card, classes.card_3)}>
                      <Text color="#444444" fz="14px" pb="md">{t('OSS_Advanced')}</Text>
                      <Text color="#231F20" fw={500} fz="24px">
                        {isEuoOverviewSuccess ? euoOverview.data.ossAdvanced : 0}
                      </Text>
                    </div>
                    <div className={classes.flexHr} />
                    <div className={cx(classes.card, classes.card_2)}>
                      <Text color="#444444" fz="14px" pb="md">{t('OSS_credit_balance')}</Text>
                      <Text color="#231F20" fw={500} fz="24px">
                        {isEuoOverviewSuccess ?
                        euoOverview.data.ossCreditBalance.toLocaleString() : 0}
                      </Text>
                    </div>
                  </Flex>
                </Flex>
              </MediaQuery>
              <ActionBar
                searchValue={searchParams.searchWord || ''}
                onChangeSearch={handleSearchChange}
                onClearSearch={() =>
                  setSearchParams((prevState) => ({
                    ...prevState,
                    searchWord: '',
                  }))
                }
                filterItem={filterItem}
                onFilter={() => {
                  if (endUserOrgsWithSub?.data) {
                    setSearchParams((prevState) => ({
                      ...prevState,
                      searchWord:'',
                    }));
                    const filteredData = filterDataBySelectedLabels(endUserOrgsWithSub.data);
                    const newTableBody = filteredData.map((item: any) => (
                      <div key={item.key}>
                        <Text fz="sm">{item?.name}</Text>
                        <Flex direction="column" gap={6}>
                          {item.subscription?.oms?.length ? (
                            item.subscription.oms.map((oms_item: any, index: number) => (
                              <>
                                <Text fz="sm">{oms_item.licence} ({oms_item.currentCount}/{oms_item.maxCount})</Text>
                                <Text fz="sm">{formatToDate(oms_item.dateStart, dateFormat)}~{formatToDate(oms_item.dateEnd, dateFormat)}</Text>
                              </>
                            ))
                          ) : (
                            <Text fz="sm">Not subscribed</Text>
                          )}
                        </Flex>
                        <Flex direction="column" gap="sm">
                          {item?.subscription?.oss?.length ? (
                            item.subscription.oss.map((oss_item: any, index: number) => (
                              <Flex key={index} direction="column" gap={6}>
                                <Text fz="sm">{`${oss_item.licence} (${oss_item?.quantity})`}</Text>
                                <Text fz="sm">{`${formatToDate(oss_item.dateStart, dateFormat)} - ${formatToDate(oss_item.dateEnd, dateFormat)}`}</Text>
                              </Flex>
                            ))
                          ) : (
                            <Text fz="sm" c="dimmed">
                              {t('No_expiration')}
                            </Text>
                          )}
                        </Flex>
                        <Text fz="sm">{item?.subscription?.ossCreditBalance.toLocaleString()}</Text>
                      </div>
                    ));
                    setTableBody(newTableBody);
                  }
                }}
                actions={[]}
                haveButton
              />
              <DetailTable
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
                    ...searchParams,
                    offset,
                  };
                  setPage(page);
                  setSearchParams(updateSearchParams);
                }}
                tableHead={[
                  t('OMS (User/Device)'),
                  t('OSS (License)'),
                  t('OSS credit balance'),
                ]}
                tableBody={tableBody}
                sorted={false}
                onSort={function (): void {
                  throw new Error('Function not implemented.');
                }}
              />
            </div>
          </Tabs.Panel>

          <Tabs.Panel value="profile">
            <Profile userInfo={channelPartnersProfile} channelPartnerId={id}/>
          </Tabs.Panel>
        </Tabs>
      </Container>
    </>
  );
}

export default CPList;

CPList.requireAuth = true;

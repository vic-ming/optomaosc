import React, { use, useEffect, useState } from 'react';
import { useListState, useMediaQuery } from '@mantine/hooks';
import { DatePickerInput } from '@mantine/dates';
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import { VictoryPie, VictoryTheme, VictoryLegend } from 'victory';
import {
  createStyles,
  Text,
  Card,
  Grid,
  Stack,
  MediaQuery,
  useMantineTheme,
  getBreakpointValue,
  rem,
  em,
  LoadingOverlay,
  Container,
  Notification,
  Flex,
  Progress,
  Popover,
} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import html2canvas from 'html2canvas';
import OAMSelect from '@optoma/shared/components/base/Select';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import { useSelector } from '@optoma/shared/store';
import { CustomLoader } from '@optoma/shared/components/customLoader';
import { amountWithCommas } from '@optoma/shared/utils/text';
import { DownloadIcon, CalendarIcon, DonutEmptyIcon } from '@optoma/shared/components/base/icon';
import { useDownloadPopup } from '@optoma/shared/components/popup';
import {
  useGetDashboardDataQuery,
  useCurrenciesQuery,
  useGetDashboardOrderPreferencesQuery,
  usePutDashboardOrderPreferencesMutation,
  useGetUiPreferencesQuery,
  useLazyGetT2RegionQuery,
} from '@optoma/shared/store/services';
import useCheckAuth from '@optoma/shared/hooks/useCheckAuth';
import { selectUserRole, selectAccount } from '@optoma/shared/store/slices';

const useDashboardStyles = createStyles((theme: any) => ({
  title: {
    padding: `${rem(16)} ${rem(0)}`,
    color: '#415284',
    fontWeight: 500,
    fontSize: rem(16),
    fontFeatureSettings: 'clig off, liga off',
  },
  desktopDownloadBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: `${rem(3)}`,
    paddingLeft: `${rem(7)} !important`,
    paddingRight: `${rem(16)} !important`,
    [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)})`]: {
      display: 'none',
    },
  },
  mobileDownloadBtn: {
    display: 'none',
    [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)})`]: {
      display: 'flex',
      alignItems: 'center',
      borderRadius: '50%',
      width: '34px',
      height: '34px',
      paddingLeft: '0 !important',
      paddingRight: '0 !important',
      paddingBottom: '3px !important',
      justifyContent: 'center',
    },
  },
  gridBox: {
    alignItems: 'stretch',
  },
  grid: {
    flexBasis: '16.666666666666668%',
    [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.md))})`]: {
      flexBasis: '33%',
    },
    [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)})`]: {
      flexBasis: '100%',
    },
  },
  card: {
    width: '100%',
    height: '100%',
    textAlign: 'left',
    padding: `${rem(18)} ${rem(16)}`,
    borderRadius: rem(6),
    border: '1px solid #CCCCCC',
    backgroundColor: '#fff',
  },
  chartCard: {
    width: 'calc((100% - 36px)/ 3)',
    flexGrow: 1,
    textAlign: 'left',
    padding: `${rem(20)} ${rem(20)} ${rem(30)}`,
    borderRadius: rem(6),
    border: '1px solid #CCCCCC',
    backgroundColor: '#fff',
    [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.md))})`]: {
      width: 'calc((100% - 18px)/ 2)',
    },
    [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)})`]: {
      width: '100%',
    },
  },
  hr: {
    borderTop: '1px solid #aaa',
    margin: `${rem(30)} 0`,
  },
}));

dayjs.extend(utc);
export function Dashboard() {
  const dashboardRef = React.useRef<HTMLDivElement>(null);

  const account =
  useSelector<{
    name: string;
    email: string;
    language: string;
    timezone: string;
    formatDate: string;
    regionCode: string;
    locationCode: string;
    isAdmin: boolean;
    twoFAEnabled: boolean;
    sso: string;
    isAutoLogout: boolean;
    deviceGoogleAccount: string;
  }>(selectAccount);
  const dateFormat = useSelector((state) => state.account.dateFormat);
  const { t } = useTranslation();
  const theme = useMantineTheme();
  const { classes } = useDashboardStyles();
  const userRole = useSelector(selectUserRole);
  const isMobile = useMediaQuery(`(max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)}`);

  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
    dayjs().toDate(),
    dayjs().add(7, 'day').toDate(),
  ]);
  const [isReordering, setIsReordering] = useState(false);
  const [Oss_final_state, Oss_handlers] = useListState<any>([]);
  const [Oms_final_state, Oms_handlers] = useListState<any>([]);
  const [localOrderConfig, setLocalOrderConfig] = useState<any[]>([]);
  console.log(
    '%c dashboard+init',
    'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
    'account',
    account,
  );
  // eslint-disable-next-line max-len
  const { data: dashboardOrderPreferences, refetch: refetchDashboardOrderPreferences } = useGetDashboardOrderPreferencesQuery({ userRole });
  const { token } = useCheckAuth();
  const [getT2Region] = useLazyGetT2RegionQuery();

  const handleDownloadDashboard = async () => {
    if (!dashboardRef.current) return;
    
    // Take screenshot of the dashboard
    const canvas = await html2canvas(dashboardRef.current, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: true,
    });
    const imageData = canvas.toDataURL('image/png');

    try {
      let params:any={
        userRole,
        dateStart: dayjs(dateRange[0]).toISOString(),
        dateEnd: dayjs(dateRange[1]).toISOString(),
        title: t('Dashboard'),
        copyRight: t('Copyright_2022_Very_Jin_Inc_All_rights_reserved'),
        screenshot: imageData,
      }
      if(userRole.includes('T2')){
        const regionResponse = await getT2Region().unwrap();
        const regionCode = regionResponse?.data?.regionCode || account.regionCode;
        params.region = regionCode
      }
      else{
        params.region = account.regionCode
      }

      console.log(
        '%c dashboard+handleDownloadDashboard',
        'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
        'params.region',
        params.region,
      );
      openDownloadPopup(params);
    } catch (error) {
      console.error('Failed to fetch region:', error);
    }
  };
  const {
    data: dashboardData,
    error,
    isLoading,
  } = useGetDashboardDataQuery({
    userRole,
    dateStart: dayjs(dateRange[0]).format('YYYY-MM-DD'),
    dateEnd: dayjs(dateRange[1]).format('YYYY-MM-DD'),
  });

  const [updateOrderPreferences, { isSuccess }] = usePutDashboardOrderPreferencesMutation();

  useEffect(() => {
    if (!dashboardData) return;
    console.log(
      '%c dashboard+dashboardData+useEffect',
      'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
      'dashboardData',
      dashboardData,
    );
    const resOmsData = dashboardData?.data?.oms;
    const apiOmsData: any = [
      {
        symbol: t('Active_subscription'),
        code: 'Active Subscription',
        type: 'pie',
        data: [
          {
            x: t('Paid_subscription'),
            y: resOmsData?.activeSubscription?.paidSubscription,
            name: t('Paid_subscription'),
            value: resOmsData?.activeSubscription?.paidSubscription,
            symbol: { fill: '#465EE3' },
          },
          {
            x: t('Trial_subscription'),
            y: resOmsData?.activeSubscription?.trialSubscription,
            name: t('Trial_subscription'),
            value: resOmsData?.activeSubscription?.trialSubscription,
            symbol: { fill: '#B7A2CC' },
          },
        ],
        colorScale: ['#465EE3', '#B7A2CC'],
      },
      {
        symbol: t('Subscription_status'),
        code: 'Subscription Status',
        type: 'bar',
        data: [
          { name: t('Active'), value: resOmsData?.subscriptionStatus?.active, color: '#465EE3' },
          {
            name: t('Expiring_soon_30_days_left'),
            value: resOmsData?.subscriptionStatus?.expiringSoon,
            color: '#F2A900',
          },
          {
            name: t('Expired_last_60_days'),
            value: resOmsData?.subscriptionStatus?.expired,
            color: '#000',
          },
        ],
      },
      {
        symbol: t('Subscriptions_package'),
        code: 'Subscriptions Package',
        type: 'pie',
        colorScale: ['#465EE3', '#203462', '#B7A2CC', '#D5CDB4'],
        data: resOmsData?.subscriptionPackage?.map((item: any) => ({
          x: item.type,
          y: item?.count || 0,
          name: item.type,
          value: item?.count || 0,
          symbol: {
            fill: item.type === 'Standard' ? '#465EE3' :
                  item.type === 'Advanced' ? '#203462' :
                  item.type === 'Professional' ? '#B7A2CC' : '#D5CDB4',
          },
        })) || [],
      },
    ];
    const resOssData = dashboardData?.data?.oss;
    const apiOssData = [
      {
        symbol: t('Subscription_status'),
        code: 'Subscription Status',
        type: 'bar',
        data: [
          { name: t('Active'), value: resOssData?.subscriptionStatus?.active, color: '#00C7B1' },
          {
            name: t('Expiring_soon_30_days_left'),
            value: resOssData?.subscriptionStatus?.expiringSoon,
            color: '#F2A900',
          },
          {
            name: t('Expired_last_60_days'),
            value: resOssData?.subscriptionStatus?.expired,
            color: '#000',
          },
        ],
      },
      {
        symbol: t('Subscriptions_package'),
        code: 'Subscriptions Package',
        type: 'pie',
        data: resOssData?.subscriptionPackage?.map((item: any) => ({
          x: item.type,
          y: item.count || 0,
          name: item.type,
          value: item.count || 0,
          symbol: {
            fill: item.type === 'Standard' ? '#00C7B1' : item.type === 'Advanced' ? '#108780' : '#58714A',
          },
        })) || [],
        colorScale: ['#00C7B1', '#108780', '#58714A', '#58714A'],
      },
    ];

    const orderConfig =
      localOrderConfig.length > 0 ?
      localOrderConfig : (dashboardOrderPreferences?.data?.componentOrders ?? []);

    let sortedOms = [];
    let sortedOss = [];
    if (orderConfig.length > 0) {
      // Create a map of symbol to order for faster lookup
      const OmsOrderMap = new Map(
        orderConfig
          .filter((item: any) => item.type === 'Oms')
          .map((item: any) => [item.code, item.order])
      );
      const OssOrderMap = new Map(
        orderConfig
          .filter((item: any) => item.type === 'Oss')
          .map((item: any) => [item.code, item.order])
      );

      // Sort OMS items
      sortedOms = [...apiOmsData].sort((a, b) => {
        const orderA = OmsOrderMap.get(a.code) ?? 999;
        const orderB = OmsOrderMap.get(b.code) ?? 999;
        return Number(orderA) - Number(orderB);
      });

      // Sort OSS items
      sortedOss = [...apiOssData].sort((a, b) => {
        const orderA = OssOrderMap.get(a.code) ?? 999;
        const orderB = OssOrderMap.get(b.code) ?? 999;
        return Number(orderA) - Number(orderB);
      });
    } else {
      sortedOms = apiOmsData;
      sortedOss = apiOssData;
    }

    Oss_handlers.setState(sortedOss);
    Oms_handlers.setState(sortedOms);

    console.log(
      '%c dashboardData+effect',
      'color:#F00;font-family:system-ui;font-size:1rem;font-weight:bold',
      'orderConfig',
      orderConfig,
      '\n apiOssData',
      apiOssData,
      '\n apiOmsData',
      apiOmsData,
      '\n dashboardOrderPreferences',
      dashboardOrderPreferences,
      '\n sortedOms',
      sortedOms,
      '\n sortedOss',
      sortedOss,
    );
  }, [dashboardData, dashboardOrderPreferences, localOrderConfig]);

  useEffect(() => {
    refetchDashboardOrderPreferences();
  }, []);

  const OmsItems = Oms_final_state.map((item: any, index: any) => (
    <Draggable key={item.symbol} index={index} draggableId={item.symbol}>
      {(provided: any, snapshot: any) => (
        <div
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          ref={provided.innerRef}
          className={classes.chartCard}
          style={{
            ...provided.draggableProps.style,
            opacity: snapshot.isDragging ? 0.6 : 1,
          }}
        >
          <Text color="#231F20" fw={700} fz="20px" style={{ marginBottom: '30px' }}>
            {item.symbol}
          </Text>
          {item.type === 'pie' && (
            <Flex align="center" justify="center" gap="20px">
              {item.data.every((data: any) => data.value === 0) ? (
                <DonutEmptyIcon width={120} height={120} />
              ) : (
                <svg style={{ width: '120px', height: '120px' }} viewBox="60 60 300 300">
                  <VictoryPie
                    innerRadius={90}
                    labels={[]}
                    data={item.data}
                    theme={VictoryTheme.clean}
                    width={420}
                    height={420}
                    standalone={false}
                    colorScale={item.colorScale}
                  />
                </svg>
              )}
              <Flex direction="column" gap="12px">
                {item.data.map((data: any, index: any) => (
                  <Flex key={index} align="center" justify="space-between" w="160px">
                    <Flex align="center" gap="6px">
                      <span
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: data.symbol.fill,
                        }}
                      />
                      <Text c="#444444" fw={500} fz="14px">
                        {data.name}
                      </Text>
                    </Flex>
                    <Text c="#444444" fw={500} fz="14px">
                      {data.value}
                    </Text>
                  </Flex>
                ))}
              </Flex>
            </Flex>
          )}
          {item.type === 'bar' && (
            <Flex direction="column" gap="12px">
              {item.data.map((data: any, index: any) => (
                <div key={index}>
                  <Flex align="center" justify="space-between" mb="10px">
                    <Text c="#444444" fw={500} fz="14px">
                      {data.name}
                    </Text>
                    <Text c="#444444" fw={500} fz="14px">
                      {data.value}
                    </Text>
                  </Flex>
                  <Progress value={data.value * 4} color={data.color} />
                </div>
              ))}
            </Flex>
          )}
        </div>
      )}
    </Draggable>
  ));
  const OssItems = Oss_final_state.map((item: any, index: any) => (
    <Draggable key={item.symbol} index={index} draggableId={item.symbol}>
      {(provided: any, snapshot: any) => (
        <div
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          ref={provided.innerRef}
          className={classes.chartCard}
          style={{
            ...provided.draggableProps.style,
            opacity: snapshot.isDragging ? 0.6 : 1,
          }}
        >
          <Text color="#231F20" fw={700} fz="20px" style={{ marginBottom: '30px' }}>
            {item.symbol}
          </Text>
          {item.type === 'pie' && (
            <Flex align="center" justify="center" gap="20px">
              {item.data.every((data: any) => data.value === 0) ? (
                <DonutEmptyIcon width={120} height={120} />
              ) : (
                <svg style={{ width: '120px', height: '120px' }} viewBox="60 60 300 300">
                  <VictoryPie
                    innerRadius={90}
                    labels={[]}
                    data={item.data}
                    theme={VictoryTheme.clean}
                    width={420}
                    height={420}
                    standalone={false}
                    colorScale={item.colorScale}
                  />
                </svg>
              )}
              <Flex direction="column" gap="12px">
                {item.data.map((data: any, index: any) => (
                  <Flex key={index} align="center" justify="space-between" w="160px">
                    <Flex align="center" gap="6px">
                      <span
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: data.symbol.fill,
                        }}
                      />
                      <Text c="#444444" fw={500} fz="14px">
                        {data.name}
                      </Text>
                    </Flex>
                    <Text c="#444444" fw={500} fz="14px">
                      {data.value}
                    </Text>
                  </Flex>
                ))}
              </Flex>
            </Flex>
          )}
          {item.type === 'bar' && (
            <Flex direction="column" gap="12px">
              {item.data.map((data: any, index: any) => (
                <div key={index}>
                  <Flex align="center" justify="space-between" mb="10px">
                    <Text c="#444444" fw={500} fz="14px">
                      {data.name}
                    </Text>
                    <Text c="#444444" fw={500} fz="14px">
                      {data.value}
                    </Text>
                  </Flex>
                  <Progress value={data.value * 2} color={data.color} />
                </div>
              ))}
            </Flex>
          )}
        </div>
      )}
    </Draggable>
  ));
  const updateComponentOrder = () => {
    const componentOrders = [
      {
        code: 'Active Subscription',
        type: 'Oms',
        order: 0,
      },
      {
        code: 'Subscription Status',
        type: 'Oms',
        order: 1,
      },
      {
        code: 'Subscriptions Package',
        type: 'Oms',
        order: 2,
      },
      {
        code: 'Subscription Status',
        type: 'Oss',
        order: 0,
      },
      {
        code: 'Subscriptions Package',
        type: 'Oss',
        order: 1,
      },
    ];

    const createOrderMap = (list: any[]) =>
      new Map(list.map((item, index) => [item.code, index]));

    console.log('Oms_final_state', Oms_final_state);

    const typeToStateMap: Record<any, Map<any, number>> = {
      Oss: createOrderMap(Oss_final_state),
      Oms: createOrderMap(Oms_final_state),
    };
    console.log('typeToStateMap', typeToStateMap);

    console.log('componentOrders', componentOrders);

    componentOrders.forEach((item: any) => {
      const orderMap = typeToStateMap[item.type];
      if (orderMap.has(item.code)) {
        item.order = orderMap.get(item.code);
      }
    });

    setLocalOrderConfig(componentOrders);

    console.log(
      '%c DragDropContext+onDragEnd',
      'color:#F00;font-family:system-ui;font-size:1rem;font-weight:bold',
      '\n componentOrders',
      componentOrders,
    );

    updateOrderPreferences({
      userRole,
      body: { componentOrders },
    });
  };

  useEffect(() => {
    if (isReordering) {
      updateComponentOrder();
      setIsReordering(false);
    }
  }, [Oss_final_state, Oms_final_state]);
  const { body: downloadPopup, open: openDownloadPopup } = useDownloadPopup();

  return (
    <Container fluid px="lg" pb={60} bg="#f2f2f2">
      {downloadPopup}
      <Flex justify="space-between" align="center">
        <Text className={classes.title}>{t('Dashboard')}</Text>
        <OAMButton
          customType={OAMButtonType.DARK}
          type="submit"
          px="xl"
          radius="xl"
          onClick={async () => {
            await handleDownloadDashboard();
          }}
          className={classes.mobileDownloadBtn}
        >
          <DownloadIcon width={28} height={28} />
        </OAMButton>
      </Flex>
      {isLoading ? (
        <LoadingOverlay
          overlayBlur={2}
          zIndex={1}
          loader={CustomLoader({ loadingText: t('Loading') })}
          visible
        />
      ) : (
        <>
          <Flex h="100%" justify="space-between" gap="18px">
            <Flex w="100%" justify="space-between" gap="10px">
              <DatePickerInput
                style={{ position: 'absolute' }}
                type="range"
                value={dateRange}
                onChange={setDateRange}
                mx="auto"
                miw={240}
                w={isMobile ? 'calc(100% - 41px)' : 'auto'}
                mt={isMobile ? '3px' : '0'}
                valueFormat={dateFormat ? dateFormat : 'YYYY/MM/DD'}                
                rightSection={<CalendarIcon />}
                onClick={(e) => e.preventDefault()}
                readOnly
                clearable={false}
                dropdownType="modal"
                modalProps={{
                  opened: false,
                  onClose: () => {},
                }}
              />
              <OAMSelect
                data={[
                  { value: '3', label: 'Last 3 months' },
                  { value: '6', label: 'Last 6 months' },
                  { value: '9', label: 'Last 9 months' },
                  { value: '12', label: 'Last 12 months' },
                ]}
                style={{ opacity: 0 }}
                value=""
                onChange={(value:any) => {
                  if (value) {
                    const months = parseInt(value, 10);
                    const endDate = dayjs().toDate();
                    const startDate = dayjs().subtract(months, 'month').toDate();
                    setDateRange([startDate, endDate]);
                  }
                }}
                withinPortal
                searchable={false}
                clearable={false}
                miw={240}
                mb={0}
                w={isMobile ? '100%' : '240px'}
              />
            </Flex>
            <OAMButton
              customType={OAMButtonType.DARK}
              type="submit"
              px="xl"
              radius="xl"
              onClick={async () => {
                await handleDownloadDashboard();
              }}
              className={classes.desktopDownloadBtn}
            >
              <DownloadIcon width={20} height={20} />
              {t('Download')}
            </OAMButton>
          </Flex>
          <div id="dashboardArea" ref={dashboardRef}>
            <Grid gutter={18} grow align="center" className={classes.gridBox}>
              <Grid.Col className={classes.grid}>
                <div className={classes.card}>
                  <Text color="#444444" fz="14px" pb="md">
                    {t('Total_channel_partners')}
                  </Text>
                  <Text color="#231F20" fw={700} fz="28px">
                    {dashboardData?.data?.totalChannelPartners}
                  </Text>
                </div>
              </Grid.Col>
              <Grid.Col className={classes.grid}>
                <div className={classes.card}>
                  <Text color="#444444" fz="14px" pb="md">
                    {t('Total_active_subscriptions')}
                  </Text>
                  <Text color="#231F20" fw={700} fz="28px">
                    {dashboardData?.data?.totalActiveSubscriptions}
                  </Text>
                </div>
              </Grid.Col>
              <Grid.Col className={classes.grid}>
                <div className={classes.card}>
                  <Text color="#444444" fz="14px" pb="md">
                    {t('Total_arr')}
                  </Text>
                  <Text color="#231F20" fw={700} fz="28px">
                    {dashboardData?.data?.currency}
                    {dashboardData?.data?.totalARR ? amountWithCommas(dashboardData?.data?.totalARR) : ' 0'}
                  </Text>
                </div>
              </Grid.Col>
              <Grid.Col className={classes.grid}>
                <div className={classes.card}>
                  <Text color="#444444" fz="14px" pb="md">
                    {t('ARR_churn')} (%)
                  </Text>
                  <Text color="#231F20" fw={700} fz="28px">
                    {dashboardData?.data?.arrChurn}%
                  </Text>
                </div>
              </Grid.Col>
              <Grid.Col className={classes.grid}>
                <div className={classes.card}>
                  <Text color="#444444" fz="14px" pb="md">
                    {t('ARR_growth')} (%)
                  </Text>
                  <Text color="#231F20" fw={700} fz="28px">
                    {dashboardData?.data?.arrGrowth}%
                  </Text>
                </div>
              </Grid.Col>
            </Grid>
            <div className={classes.hr} />
            <Stack mb="20px">
              <Text color="#231F20" fw={700} fz="22px">
                OMS
              </Text>
              <DragDropContext
                onDragEnd={({ destination, source }: any) => {
                  Oms_handlers.reorder({ from: source.index, to: destination?.index || 0 });
                  setIsReordering(true);
                }}
              >
                <Droppable droppableId="dnd-list" direction={isMobile ? 'vertical' : 'horizontal'}>
                  {(provided: any) => (
                    <div {...provided.droppableProps} ref={provided.innerRef}>
                      <Flex h="100%" justify="center" gap="18px" style={{ flexWrap: 'wrap' }}>
                        {OmsItems}
                        {provided.placeholder}
                      </Flex>
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </Stack>
            <Stack>
              <Text color="#231F20" fw={700} fz="22px">
                OSS
              </Text>
              <DragDropContext
                onDragEnd={({ destination, source }: any) => {
                  Oss_handlers.reorder({ from: source.index, to: destination?.index || 0 });
                  setIsReordering(true);
                }}
              >
                <Droppable droppableId="dnd-list" direction={isMobile ? 'vertical' : 'horizontal'}>
                  {(provided: any) => (
                    <div {...provided.droppableProps} ref={provided.innerRef}>
                      <Flex h="100%" justify="center" gap="18px" style={{ flexWrap: 'wrap' }}>
                        {OssItems}
                        {provided.placeholder}
                      </Flex>
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </Stack>
          </div>
        </>
      )}
    </Container>
  );
}

export default Dashboard;

Dashboard.requireAuth = true;

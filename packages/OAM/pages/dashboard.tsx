import React, { use, useEffect, useState } from 'react';
import { useListState } from '@mantine/hooks';
import { VictoryPie, VictoryTheme } from 'victory';
import {
  createStyles,
  Text,
  Stack,
  useMantineTheme,
  getBreakpointValue,
  rem,
  em,
  LoadingOverlay,
  Container,
  Notification,
  Flex,
  Progress,
  Divider,
} from '@mantine/core';
import Anchor, { OAMAnchorType } from '@optoma/shared/components/base/Anchor';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import html2canvas from 'html2canvas';
import OAMSelect from '@optoma/shared/components/base/Select';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import { useSelector } from '@optoma/shared/store';
import { CustomLoader } from '@optoma/shared/components/customLoader';
import { amountWithCommas, formatNumberWithCommas } from '@optoma/shared/utils/text';
import { DonutEmptyIcon } from '@optoma/shared/components/base/icon';
import { useT3DashboardDataQuery } from '../store/services';
import useCheckAuth from '@optoma/shared/hooks/useCheckAuth';
import { selectUserRole, selectAccount } from '@optoma/shared/store/slices';
import DashboardTable from '@optoma/shared/components/dashboardList/dashboardTable';
import { formatToDate } from '../utils/date';

const useDashboardStyles = createStyles((theme) => ({
  title: {
    padding: `${rem(16)} ${rem(0)}`,
    color: '#415284',
    fontWeight: 500,
    fontSize: rem(16),
    fontFeatureSettings: 'clig off, liga off',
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
    width: 'calc((100% - 18px) / 2)',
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
    sso: string;
    isAutoLogout: boolean;
    deviceGoogleAccount: string;
  }>(selectAccount);

  const { t } = useTranslation();
  const { classes } = useDashboardStyles();
  const [oss_final, set_oss_final] = useState<any>({
    data: [],
    colorScale: ['#00C7B1', '#108780', '#58714A', '#58714A'],
    symbol: '',
    code: '',
    type: 'pie'
  });
  const [dashboardTableData, setDashboardTableData] = useState<any[]>([]);

  const {
    data: dashboardData,
    error,
    isLoading,
  } = useT3DashboardDataQuery();

  // dashboard table
  const [page, setPage] = useState(1);
  const _pageSize = 5;
  const totalPages = (() => {
    if (!dashboardTableData?.length) return 0;
    return Math.ceil(dashboardTableData.length / _pageSize);
  })();
  const handlePageChange = (newPage: number) => {
    const offset = (newPage - 1) * _pageSize;
    setPage(newPage);
  };


  // Memoized table body to avoid unnecessary re-renders
  const tableBody = (() => {
    return dashboardTableData.map((item: any) => (
      <div key={item.key}>
        <Text fz="16px" fw={500} color="#444444">{item?.type}</Text>
        <Text fz="16px" fw={500} color="#444444">{item?.period ? formatToDate(item?.period?.startAt) + '~' + formatToDate(item?.period?.endAt) : 'No expiration'}</Text>
        <Text fz="16px" fw={500} color="#444444">{item?.user?.used}/{item?.user?.max}</Text>
        <Text fz="16px" fw={500} color="#444444">{item?.storagePerUser?.size}{item?.storagePerUser?.unit}</Text>
        <Text fz="16px" fw={500} color="#444444">{formatNumberWithCommas(item?.creditPerUserPerYear)}</Text>
      </div>
    ));
  })();
  
  useEffect(() => {
    if (!dashboardData) {
      return;
    }
    
    const resOssData = dashboardData?.data?.oss;
    
    if (!resOssData || !resOssData.overall) {
      // 設置默認數據
      const defaultOssData = {
        symbol: t('Subscriptions_package'),
        code: 'Subscriptions Package',
        type: 'pie',
        data: [],
        colorScale: ['#00C7B1', '#108780', '#58714A', '#58714A'],
      };
      set_oss_final(defaultOssData);
      return;
    }
    
    const apiOssData = {
      symbol: t('Subscriptions_package'),
      code: 'Subscriptions Package',
      type: 'pie',
      data: resOssData.overall.map((item: any) => ({
        x: item.type,
        y: item.count || 0,
        name: item.type,
        value: item.count || 0,
        symbol: {
          fill: item.type === 'Standard' ? '#00C7B1' : item.type === 'Advanced' ? '#108780' : '#58714A',
        },
      })),
      colorScale: ['#00C7B1', '#108780', '#58714A', '#58714A'],
    };
    
    set_oss_final(apiOssData);
    setDashboardTableData(dashboardData?.data?.oss?.subscriptionPackage);
  }, [dashboardData, t]);


  return (
    <Container fluid px="lg" pb={60} bg="#f2f2f2">
      <Flex justify="space-between" align="center">
        <Text className={classes.title}>{t('Dashboard')}</Text>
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
          <div id="dashboardArea" ref={dashboardRef}>
            <Stack mb="20px">
              <Text color="#231F20" fw={700} fz="22px">OMS</Text>
              <div className={classes.chartCard} style={{ width: '100%' }}>
                <Text color="#231F20" fw={700} fz="24px" mb="10px">OMS Advanced</Text>
                <Text color="#444444" fw={500} fz="20px">{formatToDate(dashboardData?.data?.oms?.subscriptionPackage[0].startAt)}~{formatToDate(dashboardData?.data?.oms?.subscriptionPackage[0].endAt)}</Text>
                <Divider my="20px" />
                <Flex justify="space-between" align="flex-start" gap="30px">
                  <Flex direction="column" gap="10px" w="33%">
                    <Text color="#444444" fw={500} fz="20px">Users</Text>
                    <Text color="#444444" fw={700} fz="32px">{dashboardData?.data?.oms?.subscriptionPackage[0].user.used}/{dashboardData?.data?.oms?.subscriptionPackage[0].user.max}</Text>
                    <Progress value={50} color="#465EE3" />
                  </Flex>
                  <Flex direction="column" gap="10px" w="33%">
                    <Text color="#444444" fw={500} fz="20px">Devices</Text>
                    <Text color="#444444" fw={700} fz="32px">{dashboardData?.data?.oms?.subscriptionPackage[0].device.used}/{dashboardData?.data?.oms?.subscriptionPackage[0].device.max}</Text>
                    <Progress value={50} color="#465EE3" />
                  </Flex>
                  <Flex direction="column" gap="10px" w="33%">
                    <Text color="#444444" fw={500} fz="20px">Storage/Organization</Text>
                    <Text color="#444444" fw={700} fz="32px">{dashboardData?.data?.oms?.subscriptionPackage[0].storagePerOrganization.size}{dashboardData?.data?.oms?.subscriptionPackage[0].storagePerOrganization.unit}</Text>
                  </Flex>
                </Flex>
              </div>
            </Stack>
            <Stack>
              <Text color="#231F20" fw={700} fz="22px">
                OSS
              </Text>
              <Flex h="100%" justify="center" gap="18px" style={{ flexWrap: 'wrap' }}>
                <div className={classes.chartCard}>
                  <Text color="#231F20" fw={700} fz="20px" style={{ marginBottom: '30px' }}>Subscriptions package</Text>
                  <Flex align="center" justify="center" gap="20px">
                    {oss_final.data.every((data: any) => data.value === 0) ? (
                      <DonutEmptyIcon width={120} height={120} />
                    ) : (
                      <svg style={{ width: '120px', height: '120px' }} viewBox="60 60 300 300">
                        <VictoryPie
                          innerRadius={90}
                          labels={[]}
                          data={oss_final.data}
                          theme={VictoryTheme.clean}
                          width={420}
                          height={420}
                          standalone={false}
                          colorScale={oss_final.colorScale}
                        />
                      </svg>
                    )}
                    <Flex direction="column" gap="12px">
                      {oss_final.data.map((data: any, index: any) => (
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
                </div>
                <div className={classes.chartCard}>
                  <Flex direction="column" gap="38.5px">
                    <Text color="#231F20" fw={700} fz="20px">OSS credit balance</Text>
                    <Text color="#444444" fw={700} fz="40px">{ dashboardData?.data?.ossCredit.balance.toLocaleString() || 0}</Text>
                    <Anchor href="#" target="_blank" customType={OAMAnchorType.BLUE}>
                      <Text fw={400} fz="20px">Usage history</Text>
                    </Anchor>
                  </Flex>
                </div>
              </Flex>
              <DashboardTable
                isLoading={false}
                isAllChecked={false}
                indeterminate={false}
                checkAllDisabled={false}
                onAllChecked={() => {}}
                reverseSortDirection={false}
                page={page}
                total={totalPages}
                onChangePage={handlePageChange}
                tableHead={[
                  t('Package'),
                  t('Period'),
                  t('Users'),
                  t('Storage/User'),
                  t('Credit/User per year'),
                ]}
                tableBody={tableBody}
                sorted={false}
                onSort={() => {}}
              />
            </Stack>
          </div>
        </>
      )}
    </Container>
  );
}

export default Dashboard;

Dashboard.requireAuth = true;

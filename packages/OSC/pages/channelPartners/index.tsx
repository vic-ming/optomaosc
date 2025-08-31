import {
  Container,
  Flex,
  LoadingOverlay,
  MediaQuery,
  Text,
  createStyles,
  em,
  getBreakpointValue,
  rem,
  useMantineTheme,
} from '@mantine/core';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ActionBar from '@optoma/shared/components/actionBar';
import CPTable, { UserData } from '@optoma/shared/components/cpList/CPTable';
import { PlusDarkIcon } from '@optoma/shared/components/base/icon';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { useJWTContext } from '@optoma/shared/providers/jwtProvider';
import OAMAnchor, { OAMAnchorType } from '@optoma/shared/components/base/Anchor';
import {
  useGetChannelPartnersOverviewQuery,
  useGetChannelPartnersQuery,
} from '@optoma/shared/store/services/channelPartnersServices';
import { CustomLoader } from '@optoma/shared/components/customLoader';
import { formatNumberWithCommas } from '@optoma/shared/utils/text';
import { selectUserRole } from '@optoma/shared/store/slices';
import { useSelector } from '@optoma/shared/store';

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
}));

const _pageSize = 5;

function CPList() {
  const { t } = useTranslation();
  const theme = useMantineTheme();
  const router = useRouter();
  const { classes, cx } = useStyles();
  const { message } = usePopup();
  const { oamRole } = useJWTContext();

  const [searchParams, setSearchParams] = useState('');
  const [page, setPage] = useState(1);
  const userRole = useSelector(selectUserRole);

  // API queries
  const {
    data: channelPartnersOverview,
    isSuccess: isChannelPartnersOverviewSuccess,
  } = useGetChannelPartnersOverviewQuery({ userRole });

  const {
    data: channelPartners,
    isSuccess: isChannelPartnersSuccess,
    isLoading,
  } = useGetChannelPartnersQuery({
    userRole,
  }, {
    refetchOnMountOrArgChange: true,
  });

  // Memoized table body to avoid unnecessary re-renders
  const tableBody = useMemo(() => {
    if (!isChannelPartnersSuccess || !channelPartners?.data) return [];

    const filteredData = searchParams
      ? channelPartners.data.filter((item: any) =>
          item.name.toLowerCase().includes(searchParams.toLowerCase())
        )
      : channelPartners.data;

    return filteredData.map((item: any) => (
      <div key={item.key}>
        <OAMAnchor
          component="button"
          type="button"
          onClick={() => router.push(`/channelPartners/detail/${item.id}`)}
          customType={OAMAnchorType.BLACK}
        >
          {item?.name}
        </OAMAnchor>
        <Text fz="sm">{item?.endUserOrg.count}</Text>
        <Text fz="sm">{item?.subscription.omsTrial}</Text>
        <Flex direction="column" gap={6}>
          {item?.subscription.oms.length > 0 && item.subscription.oms.map((type: any) => (
            <Text key={type.licensePlan} fz="sm">{t('OMS')} {type.licensePlan} ({type?.Count})</Text>
          ))}
        </Flex>
        <Flex direction="column" gap={6}>
          {item?.subscription.oss.length > 0 && item.subscription.oss.map((type: any) => (
            <Text key={type.licensePlan} fz="sm">{t('OSS')} {type.licensePlan} ({type?.Count})</Text>
          ))}
        </Flex>
        <Text fz="sm">{formatNumberWithCommas(item?.subscription.ossCreditBalance)}</Text>
      </div>
    ));
  }, [isChannelPartnersSuccess, channelPartners, searchParams]);

  // Calculate total pages
  const totalPages = useMemo(() => {
    if (!channelPartners?.data?.data?.length) return 0;
    return Math.ceil(channelPartners.data.data.length / _pageSize);
  }, [channelPartners]);

  const handleSearchChange = (value: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams(value.target.value);
  };

  const handlePageChange = (newPage: number) => {
    const offset = (newPage - 1) * _pageSize;
    setPage(newPage);
  };

  const actions = useMemo(() => [{
    icon: <PlusDarkIcon />,
    text: t('Add'),
    action: () => router.push('/channelPartners/addCP'),
  }], [t, router]);

  if (isLoading) {
    return (
      <LoadingOverlay
        overlayBlur={2}
        zIndex={1}
        loader={CustomLoader({ loadingText: t('Loading') })}
        visible
      />
    );
  }

  return (
    <Container fluid px="lg" pb={60}>
      <Text className={classes.title}>{t('Channel Partners')}</Text>
      <MediaQuery
        query={`(max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)}) and (min-width: 20em)`}
        styles={{ display: 'flex' }}
      >
        <Flex gap={18} className={classes.flexBox}>
          <Flex gap={18} className={cx(classes.flexPart)}>
            {/* Channel Partner Card */}
            <Flex gap={0} className={cx(classes.flexItem, classes.flexItem_1)}>
              <div className={classes.card}>
                <Text color="#444444" fz="14px" pb="md">{t('Channel_partner')}</Text>
                <Text color="#231F20" fw={500} fz="24px">
                  {isChannelPartnersOverviewSuccess ?
                  channelPartnersOverview.data.channelPartner : 0}
                </Text>
              </div>
            </Flex>

            {/* OMS Cards */}
            <Flex gap={0} className={cx(classes.flexItem, classes.flexItem_2)}>
              <div className={cx(classes.card, classes.card_1)}>
                <Text color="#444444" fz="14px" pb="md">{t('OMS_Trial')}</Text>
                <Text color="#231F20" fw={500} fz="24px">
                  {isChannelPartnersOverviewSuccess ? channelPartnersOverview.data.omsTrial : 0}
                </Text>
              </div>
              <div className={classes.flexHr} />
              <div className={cx(classes.card, classes.card_2)}>
                <Text color="#444444" fz="14px" pb="md">{t('OMS_Subscriptions')}</Text>
                <Text color="#231F20" fw={500} fz="24px">
                  { isChannelPartnersOverviewSuccess ?
                  channelPartnersOverview.data.omsSubscriptions : 0}
                </Text>
              </div>
            </Flex>
          </Flex>

          {/* OSS Cards */}
          <Flex gap={0} className={cx(classes.flexItem, classes.flexItem_3)}>
            <div className={cx(classes.card, classes.card_3)}>
              <Text color="#444444" fz="14px" pb="md">{t('OSS_Standard')}</Text>
              <Text color="#231F20" fw={500} fz="24px">
                {isChannelPartnersOverviewSuccess ? channelPartnersOverview.data.ossStandard : 0}
              </Text>
            </div>
            <div className={classes.flexHr} />
            <div className={cx(classes.card, classes.card_3)}>
              <Text color="#444444" fz="14px" pb="md">{t('OSS_Advanced')}</Text>
              <Text color="#231F20" fw={500} fz="24px">
                {isChannelPartnersOverviewSuccess ? channelPartnersOverview.data.ossAdvanced : 0}
              </Text>
            </div>
            <div className={classes.flexHr} />
            <div className={cx(classes.card, classes.card_2)}>
              <Text color="#444444" fz="14px" pb="md">{t('OSS_credit_balance')}</Text>
              <Text color="#231F20" fw={500} fz="24px">
                {isChannelPartnersOverviewSuccess ?
                channelPartnersOverview.data.ossCreditBalance.toLocaleString() : 0}
              </Text>
            </div>
          </Flex>
        </Flex>
      </MediaQuery>

      <ActionBar
        searchValue={searchParams}
        onChangeSearch={handleSearchChange}
        onClearSearch={() => {
          console.log(
              '%c channelPartners+onClearSearchs',
              'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
              '\n searchParams',
              searchParams,
            );
          setSearchParams('');
        }}
        actions={actions}
        haveButton
      />

      <CPTable
        isLoading={isLoading}
        isAllChecked={false}
        indeterminate={false}
        checkAllDisabled={false}
        onAllChecked={() => {}}
        reverseSortDirection={false}
        page={page}
        total={totalPages}
        onChangePage={handlePageChange}
        tableHead={[
          t('End_user_org'),
          t('OMS_Trial'),
          t('OMS'),
          t('OSS'),
          t('OSS_credit_balance'),
        ]}
        tableBody={tableBody}
        sorted={false}
        onSort={() => {}}
      />
    </Container>
  );
}

CPList.requireAuth = true;
export default CPList;

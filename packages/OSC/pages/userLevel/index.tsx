import {
  Container,
  Flex,
  Group,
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
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEffectOnce, useMap } from 'usehooks-ts';
import { useSelector } from 'react-redux';
import ActionBar from '@optoma/shared/components/actionBar';
import ActionsMenu from '@optoma/shared/components/base/ActionsMenu';
import UsersTable, { UserData } from '@optoma/shared/components/userLevel/userLevelTable';
import Checkbox from '@optoma/shared/components/base/Checkbox';
import { PlusDarkIcon, UserDeleteIcon, InfoIcon } from '@optoma/shared/components/base/icon';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import {
  IUsers,
  Sort,
  userSettingType,
} from '@optoma/shared/utils/types';
import { useJWTContext } from '@optoma/shared/providers/jwtProvider';
import {
  useGetUserListQuery,
  useDeleteUserMutation,
  usePostSetAdminUserMutation,
} from '@optoma/shared/store/services/userLevelService';
import { CustomLoader } from '@optoma/shared/components/customLoader';
import { selectUserRole, selectAccount } from '@optoma/shared/store/slices';
import { oamNotifications } from '@optoma/shared/components/base/Notifications';
import { clearAuthInfo } from '@optoma/shared/store/actions';
import { useDispatch } from '@optoma/shared/store';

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
    width: '180px',
    minWidth: '180px',
    [`@media (max-width: ${em(1025)})`]: {
      width: 'auto',
      minWidth: '220px',
      maxWidth: '300px',
    },
    [`@media (max-width: ${em(768)})`]: {
      width: 'auto',
      minWidth: '180px',
    },
    [`@media (max-width: ${em(520)})`]: {
      width: '100%',
      maxWidth: '100%',
      border: '1px solid #CCCCCC',
      borderRadius: rem(6),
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
}));

const _pageSize = 10;

function UserLevelList() {
  const dispatch = useDispatch();

  const { t } = useTranslation();
  const theme = useMantineTheme();
  const router = useRouter();
  const { classes, cx } = useStyles();
  const { message } = usePopup();
  const { oamRole } = useJWTContext();

  const [searchParams, setSearchParams] = useState('');

  const limit = 10;
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<keyof any | undefined>();
  const [sortDirection, setSortDirection] = useState<Sort | undefined>(Sort.ASC);
  const account = useSelector(selectAccount);
  const isAdmin = account.isAdmin;

  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [isAllChecked, setIsAllChecked] = useState(false);

  const [deleteUser] = useDeleteUserMutation();
  const [setAdminUser] = usePostSetAdminUserMutation();

  const {
    data: userList,
    isSuccess: isUserListSuccess,
    isLoading: isUserListLoading,
    refetch: refetchUserList,
  } = useGetUserListQuery({
    refetchOnMountOrArgChange: true,
  });
  useEffectOnce(() => {
    refetchUserList();
  });

  useEffect(() => {
    if (!isUserListSuccess || !userList?.data) return;
    const items = userList.data.map((item: any) => ({
      ...item,
      isChecked: false,
    }));
    setAllTableData(items);
  }, [userList, isUserListSuccess]);

  useEffect(() => {
    if (!userList?.data) return;
    const copyData = userList?.data;
    if (sortDirection === Sort.ASC || sortDirection === Sort.DESC) {
      // eslint-disable-next-line max-len
      const sortedData = [...copyData].sort((a: any, b: any) => sortDirection === Sort.ASC ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));
      setAllTableData(sortedData);
    } else {
      setAllTableData(copyData);
    }
  }, [sortBy, sortDirection]);

  useEffect(() => {
    // eslint-disable-next-line max-len
    setIsAllChecked(allTableData.every((item) => item.isChecked || (item.isAdmin && !item.isChecked)));
  }, [allTableData]);

  // Memoized table body to avoid unnecessary re-renders
  const tableBody = useMemo(() => {
    if (!isUserListSuccess || !userList?.data) return [];
    return allTableData?.map((item: any) => (
      isAdmin ? (
        <div key={item.key}>
          {isAdmin && (
            <Checkbox
              checked={item.isChecked}
              disabled={item?.id === account?.id}
              onChange={() => {
                setAllTableData(allTableData.map((checkItem) => ({
                  ...checkItem,
                  isChecked: checkItem.id === item.id ? !checkItem.isChecked : checkItem.isChecked,
                })));
              }}
            />
          )}
          <div>
            <Text fz="sm" mb={6}>{item?.name}{item?.id === account?.id ? ' (you)' : ''}{item?.isActive ? '' : ' (Inactive)'}</Text>
            <Text fz="sm" mb={0}>{item?.email}</Text>
          </div>
          <Text fz="sm" mb={0}>{item?.isAdmin ? 'Channel Admin' : 'Channel Power User'}</Text>
          {isAdmin && (item?.id !== account?.id)&& (
            <Group spacing={0} position="right">
              <ActionsMenu actions={getUserSettingMenu(item)} />
            </Group>
          )}
        </div>
      ) : (
        <div key={item.key}>
          <div>
            <Text fz="sm" mb={6}>{item?.name}{item?.id === account?.id ? ' (you)' : ''}{item?.isActive ? '' : ' (Inactive)'}</Text>
            <Text fz="sm" mb={0}>{item?.email}</Text>
          </div>
          <Text fz="sm">{item?.isAdmin ? 'Channel Admin' : 'Channel Power User'}</Text>
        </div>
      )
    ));
  }, [userList, isUserListSuccess, allTableData]);

  const handleSearchChange = (value: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams(value.target.value);
  };

  const onAllChecked = (e: any) => {
    const items = allTableData.map((item: any) => ({
      ...item,
      isChecked: item?.isAdmin ? false : e.target.checked,
    }));
    setAllTableData(items);
    setIsAllChecked(e.target.checked);
  };

  const handleDelete = async (users: any[]) => {
    await deleteUser({
      ids: users.map(({ id }) => id),
    });
    oamNotifications.show({
      title: t('User_deleted'),
    });
    refetchUserList();
  };

  function getUserSettingMenu(user: any) {
    const userSettingMenu = [
      {
        label: t('Edit'),
        value: userSettingType.edit.toString(),
        disabled: false,
        onClick: () => {
          router.push(`/userLevel/User/${user.id}`);
        },
      },
      {
        label: t('Delete'),
        value: userSettingType.delete.toString(),
        disabled: false,
        onClick: () => {
          message.open({
            tit: t('Delete_user'),
            msg: t('Are_you_sure_to_delete_user'),
            leftBtn: t('Cancel'),
            leftBtnClick: () => {
              message.close();
            },
            rightBtn: t('Delete'),
            rightBtnClick: async () => {
              handleDelete([user]);
            },
          });
        },
      },
      {
        label: t('Set_as_admin'),
        value: userSettingType.resend_verification.toString(),
        disabled: !user.isActive,
        onClick: () => {
          message.open({
            tit: t('Set_as_admin'),
            msg: t('There_s_only_one_channel_partner_admin_in_one_company_the_new_admin_will_have_full_rights_Transfer_channel_partner_admin_ownership'),
            leftBtn: t('Cancel'),
            leftBtnClick: () => {
              message.close();
            },
            rightBtn: t('Transfer'),
            rightBtnClick: async () => {
              try {
                await setAdminUser({ id: user.id }).unwrap();
                oamNotifications.show({
                  title: t('Success'),
                  message: t('Admin_role_transferred_successfully'),
                });
                dispatch(clearAuthInfo());
              } catch (error) {
                oamNotifications.show({
                  title: t('Error'),
                  message: t('Failed_to_transfer_admin_role'),
                });
              }
              message.close();
            },
          });
        },
      },
    ];
    return userSettingMenu.filter(({ disabled }) => !disabled);
  }

  const actions = useMemo(() => isAdmin ? [
    {
      icon: <PlusDarkIcon />,
      text: t('Add_user'),
      action: () => router.push('/userLevel/User/add'),
    },
    {
      icon: <UserDeleteIcon />,
      action: () => {
        const users = Array.from(allTableData.values()).filter((item) => item.isChecked);
        message.open({
          tit: t('Delete_user'),
          msg: t('Are_you_sure_to_delete'),
          leftBtn: t('Cancel'),
          leftBtnClick: () => {
            message.close();
          },
          rightBtn: t('Delete'),
          rightBtnClick: async () => {
            handleDelete(users);
          },
        });
      },
      text: t('Delete'),
      disabled: allTableData.filter((item) => item.isChecked).length === 0,
    },
  ] : [], [t, router, allTableData]);

  if (isUserListLoading) {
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
      <Text className={classes.title}>{t('User_level')}</Text>
      <MediaQuery
        query={`(max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)}) and (min-width: 20em)`}
        styles={{ display: 'flex' }}
      >
        <Flex gap={18} className={classes.flexBox}>
          <Flex gap={18} className={cx(classes.flexPart)}>
            {/* Channel Partner Card */}
            <Flex gap={0} className={cx(classes.flexItem, classes.flexItem_1)}>
              <div className={classes.card}>
                <Text color="#444444" fz="14px" pb="md">{t('Total_users')}</Text>
                <Text color="#231F20" fw={500} fz="24px">{userList?.data.length || 0}</Text>
              </div>
            </Flex>
          </Flex>
        </Flex>
      </MediaQuery>

      <ActionBar
        searchValue={searchParams}
        onChangeSearch={handleSearchChange}
        isAllChecked={isAllChecked}
        onClearSearch={() => {
          setSearchParams('');
        }}
        actions={actions}
        haveButton
      />

      <UsersTable
        isAdmin={isAdmin}
        isLoading={isUserListLoading}
        onAllChecked={(e: any) => {
          onAllChecked(e);
        }}
        isAllChecked={isAllChecked}
        sorted={sortDirection !== Sort.NONE}
        reverseSortDirection={sortDirection !== Sort.ASC}
        onSort={() => {
          setSortBy('name');
          // eslint-disable-next-line max-len
          setSortDirection(sortDirection === Sort.ASC ? Sort.DESC : sortDirection === Sort.DESC ? Sort.NONE : Sort.ASC);
        }}
        page={page}
        total={10}
        onChangePage={(page: number) => {
          // const offset = (page - 1) * limit;
          // const updateSearchParams = {
          //   ...searchParams,
          //   offset,
          // };
          // setPage(page);
          // setSearchParams(updateSearchParams);
        }}
        placeholder="No Data"
        tableHead={[
          t('Role'),
        ]}
        tableBody={tableBody}
      />
    </Container>
  );
}

UserLevelList.requireAuth = true;
export default UserLevelList;

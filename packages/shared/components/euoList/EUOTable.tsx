import React from 'react';
import {
  UnstyledButton,
  Group,
  Text,
  Table,
  Center,
  Card,
  Grid,
  Pagination,
  TableProps,
  createStyles,
  useMantineTheme,
  rem,
  em,
  getBreakpointValue,
} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useMediaQuery, usePagination } from '@mantine/hooks';
import { IconSelector } from '@tabler/icons-react';
import { useRouter } from 'next/router';
import { ListAscendingIcon, ListDescendingIcon } from '../base/icon';
import { IUsers } from '../../utils/types';
import { selectAccount } from '../../store/slices';
import { useSelector } from '../../store';

interface ThProps {
  children: React.ReactNode;
  reversed: boolean;
  sorted: boolean;
  onSort(): void;
}

type Users = IUsers;

export type UserData = Users & {
  key: string;
  checked: boolean;
  onChange: () => void;
};

interface EUOTable extends Omit<TableProps, 'placeholder'> {
  isAllChecked: boolean;
  indeterminate: boolean;
  checkAllDisabled: boolean;
  onAllChecked: () => void;
  sorted: boolean;
  reverseSortDirection: boolean;
  onSort: () => void;
  tableHead: React.ReactNode;
  tableBody: JSX.Element[];
  placeholder?: React.ReactNode;
  page: number;
  total: number;
  onChangePage: (page: number) => void;
  isLoading: boolean;
}

const background = 'var(--gray-f-2-f-2-f-2, #f2f2f2)';

const ITEMS_PER_PAGE = 10; // 每頁顯示的項目數量

const useStyles = createStyles((theme) => ({
  table: {
    'thead tr th': {
      padding: `${rem(5)} ${rem(16)}`,
      fontWeight: 'normal',
      color: 'rgba(68, 68, 68, 1) !important',
    },
    'thead tr th *': {
      color: 'rgba(68, 68, 68, 1) !important',
      fontWeight: 'normal',
    },
    'tbody tr td': {
      display: 'table-cell',
      padding: `${rem(10)} ${rem(16)}`,
      fontWeight: 'normal',
      color: 'rgba(68, 68, 68, 1) !important',
    },
    'tbody tr td *': {
      color: 'rgba(68, 68, 68, 1) !important',
      fontWeight: 'normal',
    },
  },
  tableHead: {
    position: 'sticky',
    top: 0,
    height: rem(48),
    background,
    '&::after': {
      content: '""',
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      borderBottom: `${rem(1)} solid ${
        theme.colorScheme === 'dark' ? theme.colors.dark[3] : theme.colors.gray[2]
      }`,
    },
  },
  tbody: {
    background: '#fff',
  },
  placeholder: {
    padding: `${rem(50)} 0`,
    textAlign: 'center',
    color: '#444',
  },
  addEUOLink: {
    color: '#465EE3',
    textDecoration: 'underline',
    cursor: 'pointer',
    paddingLeft: rem(3),
    '&:hover': {
      color: '#415284',
    },
  },
  section: {
    padding: `${rem(10)} ${rem(16)}`,
  },
  icon: {
    width: rem(36),
    height: rem(36),
  },
  tableRow: {
    background: '#fff',
    '&:hover': {
      backgroundColor: 'rgba(234, 240, 247, 0.4)',
    },
    '&:active': {
      backgroundColor: 'rgba(234, 240, 247, 1)',
    },
  },
}));

export function SortTh({ children, reversed, sorted, onSort }: ThProps) {
  const { classes } = useStyles();
  const icon = sorted ? (
    reversed ? (
      <ListAscendingIcon />
    ) : (
      <ListDescendingIcon />
    )
  ) : (
    <IconSelector size="0.9rem" stroke={1.5} />
  );
  return (
    <th>
      <UnstyledButton onClick={onSort}>
        <Group position="apart" spacing={0}>
          <Text fw={500} fz="sm">
            {children}
          </Text>
          <Center className={classes.icon}>{icon}</Center>
        </Group>
      </UnstyledButton>
    </th>
  );
}

const EUOTable = ({
  className,
  isAllChecked,
  indeterminate,
  checkAllDisabled,
  onAllChecked,
  sorted,
  reverseSortDirection,
  onSort,
  tableHead,
  tableBody,
  placeholder,
  page,
  total,
  onChangePage,
  isLoading,
}: EUOTable) => {
  const { t } = useTranslation();
  const { classes } = useStyles();
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)}`);
  const currentPageData = tableBody.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const pagination = usePagination({
    initialPage: 1,
    page,
    total: Math.ceil(tableBody.length / ITEMS_PER_PAGE),
    siblings: 1,
    boundaries: 1,
    onChange: onChangePage,
  });

  const account = useSelector(selectAccount);
  const router = useRouter();

  const desktopTable = (
    <div
      style={{
        padding: rem(1),
        border: `${rem(1)} solid var(--gray-cccccc, #CCC)`,
        borderRadius: rem(6),
      }}
    >
      <Table horizontalSpacing="md" verticalSpacing="xs" miw={700} className={classes.table}>
        <thead>
          <tr className={classes.tableHead}>
            <SortTh sorted={sorted} reversed={reverseSortDirection} onSort={onSort}>
              <span style={{ marginLeft: '7px' }}>{t('Name')}</span>
            </SortTh>
            {(tableHead as React.ReactNode[]).map((head, index) => (
              <th key={`head-${index + 1}`}>{head}</th>
            ))}
          </tr>
        </thead>
        <tbody className={classes.tbody}>
          {!currentPageData.length && (
            <tr>
              <td colSpan={(tableHead as React.ReactNode[])!.length + 2}>
                <div className={classes.placeholder}>
                  {t('No_data_found')}
                  <a
                    key="add-cp"
                    onClick={() => router.push('/endUserOrg/addEUO')}
                    onKeyDown={(e) => e.key === 'Enter' && router.push('/endUserOrg/addEUO')}
                    role="button"
                    tabIndex={0}
                    className={classes.addEUOLink}
                  >
                    {t('Add_end_user_org')}
                  </a>
                </div>
              </td>
            </tr>
          )}
          {!isLoading &&
            currentPageData.length > 0 &&
            currentPageData.map((item, index) => (
              <tr key={`tr-${index + 1}`} className={classes.tableRow}>
                {(currentPageData as { props: { children: React.ReactNode[] } }[])[
                  index
                ].props.children!.map((body, bodyIndex) => (
                  <td key={`body-${bodyIndex + 1}`}>{body}</td>
                ))}
              </tr>
            ))}
          {isLoading && (
            <tr>
              <td style={{ padding: 0, border: 0, height: rem(140) }} />
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );

  const mobileTable = (
    <>
      {!tableBody.length && (
        <Card withBorder shadow="sm" radius="md">
          <Card.Section withBorder inheritPadding py="xs">
            <Center h={100}>
              <Text size="sm" color="dimmed">
                <div className={classes.placeholder}>
                {t('No_data_found')}
                  <br />
                  <a
                    key="add-cp"
                    onClick={() => router.push('/endUserOrg/addEUO')}
                    onKeyDown={(e) => e.key === 'Enter' && router.push('/endUserOrg/addEUO')}
                    role="button"
                    tabIndex={0}
                    className={classes.addEUOLink}
                  >
                    {t('Add_end_user_org')}
                  </a>
                </div>
              </Text>
            </Center>
          </Card.Section>
        </Card>
      )}
      {!isLoading &&
        tableBody.length > 0 &&
        tableBody.map((item: any, index) => (
          <Card withBorder shadow="sm" radius="md" key={`card-${index + 1}`} mb={20}>
            {(tableBody as { props: { children: React.ReactNode[] } }[]).length > 0 &&
              (tableBody as { props: { children: React.ReactNode[] } }[])![index].props.children
                .map((content, contentIndex) => (
                  <Card.Section className={classes.section} key={`section-${contentIndex + 1}`}>
                    <Grid gutter={0} grow align="center">
                      <Grid.Col
                        span={5}
                        style={{ height: rem(36), display: 'flex', alignItems: 'center' }}
                      >
                        <Text fz="sm" fw={400} color="#415284">
                          {contentIndex === 0
                            ? (t('Name') as string)
                            : (tableHead as React.ReactNode[])[contentIndex - 1]}
                        </Text>
                      </Grid.Col>
                      <Grid.Col span={6}> {content}</Grid.Col>
                    </Grid>
                  </Card.Section>
                ))}
          </Card>
        ))}
      {isLoading && (
        <Card withBorder shadow="sm" radius="md">
          <Card.Section withBorder inheritPadding py="xs">
            <Grid gutter={0} grow align="center">
              <Grid.Col
                style={{
                  height: rem(140),
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  whiteSpace: 'pre-wrap',
                }}
              />
            </Grid>
          </Card.Section>
        </Card>
      )}
    </>
  );

  return (
    <>
      <div className={className}>{isMobile ? mobileTable : desktopTable}</div>
      {tableBody.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <Pagination
            total={Math.ceil(tableBody.length / ITEMS_PER_PAGE)}
            value={page}
            onChange={onChangePage}
            size="sm"
            radius="md"
            withEdges
            styles={(theme) => ({
              control: {
                '&[data-active]': {
                  background: 'var(--b-2-b-primary-primary-415284, #415284)',
                  ':not([data-disabled]):hover': {
                    background: 'var(--b-2-b-primary-variant-01256-b, #01256B)',
                  },
                },
              },
            })}
          />
        </div>
      )}
    </>
  );
};

export default EUOTable;

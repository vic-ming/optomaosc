import { AppShell, Box, Flex, Text, createStyles, rem, Container, Divider } from '@mantine/core';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useChainValidator } from '@optoma/shared/components/popup';
import { oamNotifications } from '@optoma/shared/components/base/Notifications';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import OAMAnchor, { OAMAnchorType } from '@optoma/shared/components/base/Anchor';
import OAMTextInput, { OAMTextInputType } from '@optoma/shared/components/base/TextInput';
import HeaderBar, { IconTheme } from '@optoma/shared/components/headerBar';
import LanguageMenu from '@optoma/shared/components/headerBar/language';
import NotificationsMenu from '@optoma/shared/components/headerBar/notifications';
import Account from '@optoma/shared/components/headerBar/account';
import { useDateHelper } from '@optoma/shared/hooks/useDateHelper';
import { getOrderAllInvoicesPdfUrl } from '@optoma/shared/store/services/euoService';
import { useSelector } from '@optoma/shared/store';
import { selectUserRole } from '@optoma/shared/store/slices/auth/selectors';
import { useGetOrderIdInvoicesAllQuery } from '../../store/services/oamPurchaseService';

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
  detailItem: {
    flex: 1,
  },
  detailItemTop: {
    display: 'flex',
    justifyContent: 'space-between',
    backgroundColor: '#f2f2f2',
    padding: rem(10),
    borderRadius: rem(6),
    marginBottom: rem(10),
  },
  detailItemBottom: {
    display: 'flex',
    flexDirection: 'column',
    gap: rem(20),
    paddingLeft: rem(10),
    paddingRight: rem(10),
  },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gridColumnGap: rem(20),
    [theme.fn.smallerThan('767')]: {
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
    gap: rem(16),
    textAlign: 'center',
    justifyContent: 'flex-end',
  },
}));

const { getUserLocaleDate } = useDateHelper();
const Invitation = () => {
  const { classes } = useStyles();
  const router = useRouter();
  const { t } = useTranslation();
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const { orderId } = router.query;
  const userRole = useSelector(selectUserRole);

  // Fetch product data
  const { data: invoicesData } = useGetOrderIdInvoicesAllQuery(orderId as string || '1');

  if (!invoicesData?.data) return null;

  const {
    oms,
    oss, ossCredit, orderSubtotal, orderTaxRate, orderTaxAmount, orderTotalAmount, orderCreatedAt,
  } = invoicesData.data;

  const renderProductSection = (products: any[], type: string) => {
    if (!products || products.length === 0) return null;

    return products.map((product) => (
      <div key={product.id} className={classes.detailItem}>
        <div className={classes.detailItemTop}>
          <Text color="#444" weight={700} fz="14px">
            {type.toUpperCase()}
          </Text>
          <Text color="#444" weight={700} fz="14px">
            ${product.totalAmount}
          </Text>
        </div>
        <div className={classes.detailItemBottom}>
          <div>
            <Text color="#415284" weight={500} mb="4px" fz="14px">
              {t('Plan')}
            </Text>
            <Text color="#444" weight={400} fz="14px">
              {product.type}
            </Text>
          </div>
          <div>
            <Text color="#415284" weight={500} mb="4px" fz="14px">
              {t('Price')}
            </Text>
            <Text color="#444" weight={400} fz="14px">
              ${product.unitPrice}{' '}
              {type === 'ossCredit' ? 'per credit' : type === 'oms' ? 'Org./Year' : 'User/Year'}
            </Text>
          </div>
          {type !== 'ossCredit' && (
            <>
            <div>
              <Text color="#415284" weight={500} mb="4px" fz="14px">
                {t('Duration')}
              </Text>
              <Text color="#444" weight={400} fz="14px">
                {getUserLocaleDate(product.startAt)} ~ {getUserLocaleDate(product.endAt)}
              </Text>
            </div>
            <div>
              <Text color="#415284" weight={500} mb="4px" fz="14px">
                {t('Quantity')}
              </Text>
              <Text color="#444" weight={400} fz="14px">
                {product.quantity}
              </Text>
            </div>
            <div>
              <Text color="#415284" weight={500} mb="4px" fz="14px">
                {t('Credits')}
              </Text>
              <Text color="#444" weight={400} fz="14px">
                {product.quantity}
              </Text>
            </div>
            </>
          )}
        </div>
      </div>
    ));
  };

  const Detail = (
    <Container fluid h="100%" px={0} className={classes.viewContainer}>
      <Text className={classes.detailTitle}>{t('Subscription details')}</Text>
      <div className={classes.container}>
        <Flex gap="16px" justify="space-between" direction={{ base: 'column', sm: 'row' }}>
          {renderProductSection(oms, 'oms')}
          {renderProductSection(oss, 'oss')}
          {renderProductSection(ossCredit, 'ossCredit')}
        </Flex>
        <Divider my="20px" />
        <Flex pb="10px" justify="space-between" align="center">
          <Text color="#444" weight={700} fz="14px">
            {t('Subtotal')}
          </Text>
          <Text color="#444" weight={700} fz="14px">
            ${orderSubtotal}
          </Text>
        </Flex>
        <Flex pb="10px" justify="space-between" align="center">
          <Text color="#444" weight={700} fz="14px">
            {t('Estimated_Tax', { tax: orderTaxRate * 100 })}
            <div style={{ fontSize: '12px', color: '#444', fontWeight: 400, marginTop: '4px' }}>
              {t('Tax_will_be_calculated_based_on_your_billing_location')}
            </div>
          </Text>
          <Text color="#444" weight={700} fz="14px">
            ${orderTaxAmount}
          </Text>
        </Flex>
        <Divider my="20px" />
        <Flex pb="10px" justify="space-between" align="center">
          <Text color="#444" weight={700} fz="14px">
            {t('Total')}
          </Text>
          <Text color="#444" weight={700} fz="14px">
            ${orderTotalAmount}
          </Text>
        </Flex>
        <Flex justify="space-between" align="center">
          <Text color="#444" weight={400} fz="14px">
            {t('Issuance')} (
            {getUserLocaleDate(orderCreatedAt)})
          </Text>
          <Text color="#465EE3" weight={400} fz="14px" underline>
            <OAMAnchor
              component="button"
              type="button"
              onClick={async () => {
                const url = await getOrderAllInvoicesPdfUrl({ id: orderId as string, userRole });
                if (url) {
                  window.open(url);
                }
              }}
            >
              {t('View_invoice')}
            </OAMAnchor>
          </Text>
        </Flex>
      </div>
    </Container>
  );

  return (
    <AppShell
      header={
        <HeaderBar backgroundColor="#01256B" titleColor="#FFFFFF">
          <NotificationsMenu />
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
          customType={OAMButtonType.DARK}
          px="xl"
          radius="xl"
          w="80px"
          onClick={() => {
            router.push('/license');
          }}
        >
          {t('Ok')}
        </OAMButton>
      </div>
    </AppShell>
  );
};

export default Invitation;

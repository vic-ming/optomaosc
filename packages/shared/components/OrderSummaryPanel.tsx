import React from 'react';
import { Text, Divider, Flex } from '@mantine/core';
import { useTranslation } from 'react-i18next';

interface OrderSummaryItem {
  label: React.ReactNode;
  value: React.ReactNode;
}

interface OrderSummaryPanelProps {
  title: React.ReactNode;
  items: OrderSummaryItem[];
  baseTotal: React.ReactNode;
  taxRate: number;
  children?: React.ReactNode;
  mb?: string | number;
}

const OrderSummaryPanel: React.FC<OrderSummaryPanelProps> = ({
  title,
  items,
  baseTotal,
  taxRate,
  children,
  mb = '20px',
}) => {
  const { t } = useTranslation();
  
 
  // Calculate tax amount if subtotal and taxRate are provided
  let taxAmount: any = null;
  let calculatedTotal: string | null = null;
  if (baseTotal !== undefined && taxRate !== undefined) {
    const subtotalValue = typeof baseTotal === 'string' ? parseFloat(baseTotal.replace(/[^0-9.-]+/g, '')) : Number(baseTotal);
    if (!isNaN(subtotalValue)) {
      taxAmount = ((subtotalValue * taxRate) / 100).toFixed(2);
      calculatedTotal = (subtotalValue + parseFloat(taxAmount)).toFixed(2);
    }
  }
  console.log(
    '%c OrderSummaryPanel',
    'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
    'baseTotal',
    baseTotal,
    'taxRate',
    taxRate,
    'taxAmount',
    taxAmount,
    'calculatedTotal',
    calculatedTotal,
  );
  return (
    <div>
      <div style={{ marginBottom: mb }}>
        <Text color="#444" fz="18px" fw={500}>
          {title}
        </Text>
      </div>
      <div>
        {items.map((item, index) => (
          <Flex key={index} justify="space-between" align="center" mb={8}>
            <Text fw={500} fz={14} color="#444">
              {item.label}
            </Text>
            <Text fw={500} fz={14} color="#444">
              {item.value}
            </Text>
          </Flex>
        ))}
      </div>
      {taxRate !== undefined && taxAmount !== null && (
        <>
              <Divider my={16} />
               <Flex justify="space-between" align="center" mt={8} mb={2}>
          <Text fw={500} fz={14} color="#444">
            Subtotal
          </Text>
          <Text fw={500} fz={14} color="#444">
            {baseTotal}
          </Text>
        </Flex>
          <Flex justify="space-between" align="center" mt={8} mb={2}>
            <Text fw={500} fz={14} color="#444">
              Estimated Tax({taxRate}%)
            </Text>
            <Text fw={500} fz={14} color="#444">
              ${taxAmount}
            </Text>
          </Flex>
          <Text color="#444" fz={12} mt={4}>
            {t('Tax_will_be_calculated_based_on_your_billing_location')}
          </Text>
        </>
      )}
      {children}
      <Divider my={16} />
      <Flex justify="space-between" align="center">
        <Text fw={500} fz={14} color="#444">
          {t('Total')}
        </Text>
        <Text fw={500} fz={14} color="#444">
          ${calculatedTotal || '0.00'}
        </Text>
      </Flex>
    </div>
  );
};

export default OrderSummaryPanel; 
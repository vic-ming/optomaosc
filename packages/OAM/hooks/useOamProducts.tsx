import { useState, useMemo, useEffect } from 'react';
import { useForm } from '@mantine/form';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  useLazyGetOamProductsQuery,
  usePostCreateOrderMutation,
  useLazyGetOrderByIdQuery,
} from '../store/services';
import { useDateHelper } from '@optoma/shared/hooks/useDateHelper';

import { useGlobalErrorModal } from '../components/GlobalErrorModal';
import { showGlobalOverlay, hideGlobalOverlay } from '../components/GlobalOverlay';

interface OamProductsState {
  omsActive: number;
  ossActive: number;
  dateOms: Date | null;
  dateOss: Date | null;
  isOmsChecked: boolean;
  isOssChecked: boolean;
  isOssCreditChecked: boolean;
  isTrialChecked: boolean;
  selectedOmsType: string | null;
  selectedOssType: string | null;
  selectedOmsDurationIndex: number;
  selectedOssDurationIndex: number;
  fileBase64Oss: { name: string | null; data: string | null };
  fileBase64Oms: { name: string | null; data: string | null };
  fileBase64OssCredit: { name: string | null; data: string | null };
  fileBase64Trial: { name: string | null; data: string | null };
}

interface UseOamProductsOptions {
  initialOmsActive?: number;
  initialOssActive?: number;
  initialIsOmsChecked?: boolean;
  initialIsOssChecked?: boolean;
  initialIsOssCreditChecked?: boolean;
  initialIsTrialChecked?: boolean;
}

interface CreateEuoOrderParams {
  router: any;
  autoRenew: boolean;
}

interface UseOamProductsReturn extends OamProductsState {
  oamProductsData: any;
  isLoading: boolean;
  isLoadingGetOamProducts: boolean;
  createEuoOrder: (params: CreateEuoOrderParams) => Promise<void>;
  selectedOmsDurationIndex: number;
  selectedOssDurationIndex: number;
  getOamProducts: () => void;
  setIsLoading: (value: boolean) => void;
  getOmsAvailableYears: any[];
  getOssAvailableYears: any[];
  getEndDate: (startDate: Date, years: number) => string;
  getOmsPrice: (selectedOmsType?: string | null, assignIndex?: number | null) => number;
  getOssPrice: (selectedOssType?: string | null, assignIndex?: number | null) => number;
  getPricePerPoint: () => number;
  getOssCreditSettlementPrice: () => number;
  getOssCreditSettlementPoint: () => number;
  getSelectedOmsDuration: () => number;
  getSelectedOssDuration: () => number;
  getSelectedOmsTypeIndex: () => number;
  getSelectedOssTypeIndex: () => number;
  calculateTotal: () => number;
  setOmsActive: (value: number) => void;
  setOssActive: (value: number) => void;
  setDateOms: (value: Date | null) => void;
  setDateOss: (value: Date | null) => void;
  setIsOmsChecked: (value: boolean) => void;
  setIsOssChecked: (value: boolean) => void;
  setIsOssCreditChecked: (value: boolean) => void;
  setIsTrialChecked: (value: boolean) => void;
  setSelectedOmsType: (value: string | null) => void;
  setSelectedOssType: (value: string | null) => void;
  setSelectedOmsDurationIndex: (value: number) => void;
  setSelectedOssDurationIndex: (value: number) => void;
  setFileBase64Oss: (value: { name: string | null; data: string | null }) => void;
  setFileBase64Oms: (value: { name: string | null; data: string | null }) => void;
  setFileBase64OssCredit: (value: { name: string | null; data: string | null }) => void;
  setFileBase64Trial: (value: { name: string | null; data: string | null }) => void;
  formStep2: any;
  getTaxRate: () => number;
  getDescriptionHtml: () => string;
}

export const useOamProducts = (options: UseOamProductsOptions = {}): UseOamProductsReturn => {
  const { t } = useTranslation();
  const {
    initialOmsActive = 0,
    initialOssActive = 0,
    initialIsOmsChecked = true,
    initialIsOssChecked = true,
    initialIsOssCreditChecked = true,
    initialIsTrialChecked = false,
  } = options;

  const [isLoading, setIsLoading] = useState(false);

  const [state, setState] = useState<OamProductsState>({
    omsActive: initialOmsActive,
    ossActive: initialOssActive,
    dateOms: new Date(),
    dateOss: new Date(),
    isOmsChecked: initialIsOmsChecked,
    isOssChecked: initialIsOssChecked,
    isOssCreditChecked: initialIsOssCreditChecked,
    isTrialChecked: initialIsTrialChecked,
    selectedOmsType: null,
    selectedOssType: null,
    selectedOmsDurationIndex: 0,
    selectedOssDurationIndex: 0,
    fileBase64Oss: { name: null, data: null },
    fileBase64Oms: { name: null, data: null },
    fileBase64OssCredit: { name: null, data: null },
    fileBase64Trial: { name: null, data: null },
  });

  const [getOamProducts, oamProductApiDatas] = useLazyGetOamProductsQuery();
  const { getUserLocaleDate } = useDateHelper();

  const [postCreateOrder] = usePostCreateOrderMutation();
  const [getOrderByIdQuery] = useLazyGetOrderByIdQuery();
  console.log(
    '%c useOamProducts',
    'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
    'getOamProducts',
    getOamProducts,
    'oamProductApiDatas',
    oamProductApiDatas,
  );
  const productsData = oamProductApiDatas?.data?.data;
  const getSelectedOmsDuration = () => {
    const product = productsData?.oms.find((p: any) => p.type === state.selectedOmsType);
    console.log(
      '%c getSelectedOmsDuration',
      'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
      'state',
      state,
      'product',
      product,
    );
    return product?.prices[state.selectedOmsDurationIndex]?.durationYear || 0;
  };

  const getSelectedOssDuration = () => {
    if (!state.selectedOssType) return 0;
    const product = productsData?.oss.find((p: any) => p.type === state.selectedOssType);
    return product?.prices[state.selectedOssDurationIndex]?.durationYear || 0;
  };
  const getCurrentProductAndSelectedIndex = () => {
    let product = '';
    let index = 0;
    if (state.isOmsChecked) {
      product = 'oms';
      index = state.omsActive;
    }
    if (state.isOssChecked) {
      product = 'oss';
      index = state.ossActive;
    }
    // if (state.isOssCreditChecked) {
    //   product = 'ossCredit';
    //   index = state.ossCreditActive;
    // }
    // if (state.isTrialChecked) {
    //   product = 'trial';
    //   index = state.trialActive;
    // }
    return {
      product,
      index,
    };
  };


  useEffect(() => {
    if (productsData?.oms?.length > 0 && !state.selectedOmsType) {
      setState((prev) => ({
        ...prev,
        selectedOmsType: productsData.oms[0].type,
        omsActive: 1,
      }));
    }
    if (productsData?.oss?.length > 0 && !state.selectedOssType) {
      setState((prev) => ({
        ...prev,
        selectedOssType: productsData.oss[0].type,
        ossActive: 0, // Or whatever default index you want for OSS
      }));
    }
  }, [productsData]);

  const { showErrorModal } = useGlobalErrorModal();
  const orderUuid=crypto.randomUUID()
  const createEuoOrder = async ({ router, autoRenew }: { router: any; autoRenew: boolean }) => {
    const validationResults = formStep2.validate();
    console.log(
      '%c createEuoOrder',
      'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
      'validationResults',
      validationResults,
      'state',
      state,
      'orderUuid',
      orderUuid
    );
    if (validationResults.hasErrors) return;
 
    try {

      const createOrder: any = {
        allOrders: {},
        idempotencyKey: orderUuid,
      };

      if (state.isOmsChecked && state.selectedOmsType) {        
        createOrder.allOrders.oms = {
          orders: [
            {
              year: getSelectedOmsDuration(),
              type: state.selectedOmsType,
              startAt: state.dateOms ? state.dateOms.toISOString() : new Date().toISOString(),
            },
          ],
          autoRenew: autoRenew,
          actionType: "Create"
        };
      }
      if (state.isOssChecked && state.selectedOssType) {     
        createOrder.allOrders.oss = {
          orders: [
            {
              quantity: formStep2.values.ossQuantity,
              type: state.selectedOssType,
              year: getSelectedOssDuration(),
              startAt: state.dateOss ? state.dateOss.toISOString() : new Date().toISOString(),
            },
          ],
          autoRenew: autoRenew
        };
      }
      if (state.isOssCreditChecked) {    
        createOrder.allOrders.ossCredit = {
          orders: [
            {
              quantity: formStep2.values.ossCredit,
            },
          ]
        };
      }
      if (state.isTrialChecked) {        
        createOrder.allOrders.trial = {
          orders: [
            {
              type: 'OMS Advanced trial',
              startAt: new Date().toISOString(),
              endAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
            },
          ]
        };
      }
      console.log(
        '%c createEuoOrder-validation-try-api',
        'color:#f00;font-family:system-ui;font-size:1rem;font-weight:bold',
        'state',
        state,
        'orderUuid',
        orderUuid
      );
      setIsLoading(true);
      const createResponse = await postCreateOrder(createOrder).unwrap();
      const orderId = createResponse?.data?.id;
      if (orderId == null) throw new Error('No order ID received');
      const checkoutUrl = createResponse?.data?.checkoutUrl;
      
      // Open checkout URL in a new tab if it exists
      if (checkoutUrl) {
        const newWindow = window.open(checkoutUrl, '_blank', 'noopener,noreferrer');
        if (!newWindow) {
          console.warn('Popup was blocked. Please allow popups for this website.');
        }
      }
      
      // Show loading overlay while processing
      // const overlayContent = (
      //   <div style={{ 
      //     padding: '40px', 
      //     textAlign: 'center',
      //     backgroundColor: 'white',
      //     borderRadius: '8px',
      //     maxWidth: '500px',
      //     margin: '0 auto',
      //     boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      //   }}>
      //     <div style={{ marginBottom: '24px' }}>
      //       {/* {checkoutUrl && (
      //         <div style={{ marginBottom: '16px', color: '#666' }}>
      //           {t('Please complete the checkout in the new tab.')}
      //         </div>
      //       )} */}
      //       <div className="loader" style={{
      //         border: '5px solid #f3f3f3',
      //         borderTop: '5px solid #3498db',
      //         borderRadius: '50%',
      //         width: '50px',
      //         height: '50px',
      //         animation: 'spin 2s linear infinite',
      //         margin: '0 auto',
      //       }}></div>
      //     </div>
      //     <style jsx>{`
      //       @keyframes spin {
      //         0% { transform: rotate(0deg); }
      //         100% { transform: rotate(360deg); }
      //       }
      //     `}</style>
      //   </div>
      // );
      
      // showGlobalOverlay(overlayContent, { closeOnClickOutside: false });
      
      let status = 'Pending';
      while (status === 'Pending' || status === 'Processing') {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const statusResponse = await getOrderByIdQuery({ orderId }).unwrap();
        status = statusResponse.data?.status || 'pending';

        // Handle error statuses
        if (['Failed', 'Cancelled', 'Expired', 'Refunded'].includes(status)) {
          // if (statusResponse.data?.error?.[0]?.code === 'OverCreditLimit') {
          //   showErrorModal({
          //     message: t('Credit_insufficient_generic'),
          //     showTitle: false,
          //   });
          // } else {
            showErrorModal({
              message: t('Purchase_failed_generic'),
              showTitle: true,
            });
          //}
          break;
        }
        // Handle successful payment
        if (status === 'Paid') {
          break;
        }   
      }
      setIsLoading(false);

      // Hide overlay when done
      hideGlobalOverlay();
      
      if (status === 'Paid') {
        // Successful payment
        router.push({
          pathname: '/license/subDetail',
          query: { orderId },
        });
      } else if (['Failed', 'Cancelled', 'Expired', 'Refunded'].includes(status)) {
        // Error status already handled in the loop
        return;
      }
    } catch (error) {
      console.error('Order creation error:', error);
      setIsLoading(false);
    }
  };

  const formStep2 = useForm({
    initialValues: {
      ossQuantity: 1,
      ossCredit: 1,
    },
    validate: {
      ossCredit: (value:any) => {
        if (!state.isOssCreditChecked) return null;
        const numValue = Number(value);
        if (isNaN(numValue) || !Number.isInteger(numValue)) {
          return t('Please_enter_a_valid_integer_for_credits');
        }
        if (numValue < 1) {
          return t('Credit_amount_must_be_at_least_1');
        }
        return null;
      },
      ossQuantity: (value:any) => {
        if (!state.isOssChecked) return null;
        const numValue = Number(value);
        if (isNaN(numValue) || !Number.isInteger(numValue) || numValue <= 0)
          return t('Please_enter_a_valid_integer');
        return null;
      },
    },
  });

  return {
    // State
    ...state,
    oamProductsData: productsData,
    isLoading,
    isLoadingGetOamProducts: oamProductApiDatas.isLoading,
    createEuoOrder,
    selectedOmsDurationIndex: state.selectedOmsDurationIndex,
    selectedOssDurationIndex: state.selectedOssDurationIndex,
    getOamProducts: () => {
        getOamProducts();
    },
    setIsLoading: (value: boolean) => setIsLoading(value),

    // Getters
    getOmsAvailableYears: useMemo(() => {
      if (!state.selectedOmsType || !productsData?.oms) return [];
      const product = productsData?.oms.find((p: any) => p.type === state.selectedOmsType);
      return product?.prices.map((price: any) => `${price.durationYear} year`) || [];
    }, [state.selectedOmsType, productsData]),

    getDescriptionHtml: () => {
      const currentProduct = getCurrentProductAndSelectedIndex();
      console.log(
        '%c getDescriptionHtml',
        'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
        'productsData',
        productsData,
        'state',
        state,
        'currentProduct',
        currentProduct,
      );
      const descriptionHtml = productsData?.[currentProduct?.product]?.[currentProduct?.index]?.descriptionHtml;
      return descriptionHtml || '';
    },
    getOssAvailableYears: useMemo(() => {
      if (!state.selectedOssType || !productsData?.oss) return [];
      const product = productsData?.oss.find((p: any) => p.type === state.selectedOssType);
      return product?.prices.map((price: any) => `${price.durationYear} year`) || [];
    }, [state.selectedOssType, productsData]),

    getEndDate: (startDate: Date, years: number) => {
      const endDate = new Date(startDate);
      endDate.setFullYear(endDate.getFullYear() + years);
      return getUserLocaleDate(endDate);
    },
    getOmsPrice: (
      selectedOmsType = state.selectedOmsType,
      assignIndex = state.selectedOmsDurationIndex,
    ) => {
      const product = productsData?.oms.find((p: any) => p.type === selectedOmsType);
      return product?.prices[assignIndex || 0]?.unitPrice || 0;
    },
    getOssPrice: (
      selectedOssType = state.selectedOssType,
      assignIndex = state.selectedOssDurationIndex,
    ) => {
      const product = productsData?.oss.find((p: any) => p.type === selectedOssType);
      return product?.prices[assignIndex || 0]?.unitPrice || 0;
    },
    getPricePerPoint: () => {
      return productsData?.ossCredit?.price || 0;
    },
    getOssCreditSettlementPrice: () => {
      const ossCreditPrice =
        formStep2.values.ossCredit * (productsData?.ossCredit?.price || 0) * 10000;
      return ossCreditPrice || 0;
    },
    getOssCreditSettlementPoint: () => {
      const ossCreditPoint = formStep2.values.ossCredit * 10000;
      return ossCreditPoint || 0;
    },
    getSelectedOmsDuration,
    getSelectedOssDuration,
    getSelectedOmsTypeIndex: () => {
      if (!state.selectedOmsType || !productsData?.oms) return 0;
      return productsData.oms.findIndex((p: any) => p.type === state.selectedOmsType);
    },
    getSelectedOssTypeIndex: () => {
      if (!state.selectedOssType || !productsData?.oss) return 0;
      return productsData.oss.findIndex((p: any) => p.type === state.selectedOssType);
    },
    calculateTotal: () => {
      let total = 0;
      if (state.isOmsChecked && state.selectedOmsType && state.omsActive !== 0) {
        const product = productsData?.oms.find((p: any) => p.type === state.selectedOmsType);
        total += product?.prices[state.selectedOmsDurationIndex]?.unitPrice || 0;
      }
      if (state.isOssChecked && state.selectedOssType) {
        const product = productsData?.oss.find((p: any) => p.type === state.selectedOssType);
        total +=
          (product?.prices[state.selectedOssDurationIndex]?.unitPrice || 0) *
          formStep2.values.ossQuantity;
      }
      if (state.isOssCreditChecked) {
        total += formStep2.values.ossCredit * (productsData?.ossCredit?.price || 0) * 10000;
      }
      return total;
    },
    getTaxRate: () => productsData?.taxRate ?? 0,

    // Setters
    setOmsActive: (value: number) => setState((prev) => ({ ...prev, omsActive: value })),
    setOssActive: (value: number) => setState((prev) => ({ ...prev, ossActive: value })),
    setDateOms: (value: Date | null) => setState((prev) => ({ ...prev, dateOms: value })),
    setDateOss: (value: Date | null) => setState((prev) => ({ ...prev, dateOss: value })),
    setIsOmsChecked: (value: boolean) => setState((prev) => ({ ...prev, isOmsChecked: value })),
    setIsOssChecked: (value: boolean) => setState((prev) => ({ ...prev, isOssChecked: value })),
    setIsOssCreditChecked: (value: boolean) =>
      setState((prev) => ({ ...prev, isOssCreditChecked: value })),
    setIsTrialChecked: (value: boolean) => setState((prev) => ({ ...prev, isTrialChecked: value })),
    setSelectedOmsType: (value: string | null) =>
      setState((prev) => ({ ...prev, selectedOmsType: value })),
    setSelectedOssType: (value: string | null) =>
      setState((prev) => ({ ...prev, selectedOssType: value })),
    setSelectedOmsDurationIndex: (value: number) =>
      setState((prev) => ({ ...prev, selectedOmsDurationIndex: value })),
    setSelectedOssDurationIndex: (value: number) =>
      setState((prev) => ({ ...prev, selectedOssDurationIndex: value })),
    setFileBase64Oss: (value: { name: string | null; data: string | null }) =>
      setState((prev) => ({ ...prev, fileBase64Oss: { name: value.name, data: value.data } })),
    setFileBase64Oms: (value: { name: string | null; data: string | null }) =>
      setState((prev) => ({ ...prev, fileBase64Oms: { name: value.name, data: value.data } })),
    setFileBase64OssCredit: (value: { name: string | null; data: string | null }) =>
      setState((prev) => ({
        ...prev,
        fileBase64OssCredit: { name: value.name, data: value.data },
      })),
    setFileBase64Trial: (value: { name: string | null; data: string | null }) =>
      setState((prev) => ({ ...prev, fileBase64Trial: { name: value.name, data: value.data } })),
    // Form
    formStep2,
  };
};

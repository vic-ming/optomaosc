import { useState, useMemo, useEffect } from 'react';
import { useForm } from '@mantine/form';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { selectUserRole } from '../store/slices';
import { generatePresignedKeyAndUploadFile } from '../store/services/commonServices';
import {
  useLazyGetEuoProductsQuery,
  usePostCreateOrderMutation,
  useLazyGetOrderByIdQuery,
  generatePresignedUrl,
} from '../store/services';
import { useDateHelper } from './useDateHelper';
import { useGlobalErrorModal } from '../components/GlobalErrorModal';

interface EuoProductsState {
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

interface UseEuoProductsOptions {
  initialOmsActive?: number;
  initialOssActive?: number;
  initialIsOmsChecked?: boolean;
  initialIsOssChecked?: boolean;
  initialIsOssCreditChecked?: boolean;
  initialIsTrialChecked?: boolean;
}

interface CreateEuoOrderParams {
  euoOrderId: string;
  router: any;
}

interface UseEuoProductsReturn extends EuoProductsState {
  euoProducts: any;
  _euoProducts: any;
  isLoading: boolean;
  isLoadingGetEuoProducts: boolean;
  createEuoOrder: (params: CreateEuoOrderParams) => Promise<void>;
  selectedOmsDurationIndex: number;
  selectedOssDurationIndex: number;
  getEuoProducts: (euoId: any) => void;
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
}

export const useEuoProducts = (options: UseEuoProductsOptions = {}): UseEuoProductsReturn => {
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
  const userRole = useSelector(selectUserRole);

  const [state, setState] = useState<EuoProductsState>({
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

  const [getEuoProducts, euoProducts] = useLazyGetEuoProductsQuery();
  const { getUserLocaleDate } = useDateHelper();

  const [postCreateOrder] = usePostCreateOrderMutation();
  const [getOrderByIdQuery] = useLazyGetOrderByIdQuery();

  const _euoProducts = euoProducts?.data?.data;
  const getSelectedOmsDuration = () => {
    const product = _euoProducts?.oms.find((p: any) => p.type === state.selectedOmsType);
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
    const product = _euoProducts?.oss.find((p: any) => p.type === state.selectedOssType);
    return product?.prices[state.selectedOssDurationIndex]?.durationYear || 0;
  };

  useEffect(() => {
    console.log(
      '%c useEffect__euoProducts',
      'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
      '_euoProducts',
      _euoProducts,
    );
    if (_euoProducts?.oms?.length > 0 && !state.selectedOmsType) {
      setState((prev) => ({
        ...prev,
        selectedOmsType: _euoProducts.oms[0].type,
        omsActive: 1,
      }));
    }
    if (_euoProducts?.oss?.length > 0 && !state.selectedOssType) {
      setState((prev) => ({
        ...prev,
        selectedOssType: _euoProducts.oss[0].type,
        ossActive: 0, // Or whatever default index you want for OSS
      }));
    }
  }, [_euoProducts]);

  const { showErrorModal } = useGlobalErrorModal();

  const createEuoOrder = async ({ euoOrderId, router }: { euoOrderId: string; router: any }) => {
    const validationResults = formStep2.validate();
    console.log(
      '%c createEuoOrder',
      'color:#00f;font-family:system-ui;font-size:1rem;font-weight:bold',
      'validationResults',
      validationResults,
      'state',
      state,
    );
    if (validationResults.hasErrors) return;
    try {
      const createOrder: any = {
        allOrders: {},
        idempotencyKey: crypto.randomUUID(),
      };

      // Helper function to calculate file size from base64 string
      const getFileSizeFromBase64 = (base64String: string): number => {
        if (!base64String) return 0;
        // Remove the data URL part if present
        const base64Data = base64String.split(',')[1] || base64String;
        // Calculate the size in bytes
        return Math.ceil((base64Data.length * 3) / 4);
      };

      // Helper function to handle file upload using the common service
      const handleFileUpload = async (fileName: string, fileData: string | null, fileType: string = 'image/*') => {
        if (!fileData || !fileName) return null;
        
        try {
          // Convert base64 to Blob
          const byteCharacters = atob(fileData.split(',')[1]);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const file = new File([byteArray], fileName, { type: fileType });
          
          // Generate presigned URL and upload file
          const presignedData = await generatePresignedKeyAndUploadFile(
            {
              fileName,
              fileType,
              fileSize: file.size,
              customMeta: {
                userId: userRole,
                orderId: euoOrderId,
              },
              fileFolder: 'order-attachment',
              userRole,
            },
            file
          );
          
          return presignedData?.presignedKey || null;
        } catch (error) {
          console.error(`Failed to upload file ${fileName}:`, error);
          return null;
        }
      };

      // OMS Section
      if (state.isOmsChecked && state.selectedOmsType) {
        if (state.fileBase64Oms.data == null) return;
        
        let presignedKey = null;
        if (state.fileBase64Oms.data && state.fileBase64Oms.name) {
          presignedKey = await handleFileUpload(state.fileBase64Oms.name, state.fileBase64Oms.data);
        }
        
        createOrder.allOrders.oms = {
          orders: [
            {
              year: getSelectedOmsDuration(),
              type: state.selectedOmsType,
              startAt: state.dateOms ? state.dateOms.toISOString() : new Date().toISOString(),
            },
          ],
          presignedKey: presignedKey
        };
        
        if (presignedKey) {
          createOrder.allOrders.oms.actionType = "Create";
        }
      }

      // OSS Section
      if (state.isOssChecked && state.selectedOssType) {
        if (state.fileBase64Oss.data == null) return;
        
        let presignedKey = null;
        if (state.fileBase64Oss.data && state.fileBase64Oss.name) {
          presignedKey = await handleFileUpload(state.fileBase64Oss.name, state.fileBase64Oss.data);
        }
        
        createOrder.allOrders.oss = {
          orders: [
            {
              year: getSelectedOssDuration(),
              type: state.selectedOssType,
              quantity: formStep2.values.ossQuantity,
              startAt: state.dateOss ? state.dateOss.toISOString() : new Date().toISOString(),
            },
          ],
          presignedKey: presignedKey
        };
        
        if (presignedKey) {
          createOrder.allOrders.oss.actionType = "Create";
        }
      }

      // OSS Credit Section
      if (state.isOssCreditChecked) {
        if (state.fileBase64OssCredit.data == null) return;
        
        let presignedKey = null;
        if (state.fileBase64OssCredit.data && state.fileBase64OssCredit.name) {
          presignedKey = await handleFileUpload(state.fileBase64OssCredit.name, state.fileBase64OssCredit.data);
        }
        
        createOrder.allOrders.ossCredit = {
          orders: [
            {
              quantity: formStep2.values.ossCredit,
            },
          ],
          presignedKey: presignedKey
        };
        
        if (presignedKey) {
          createOrder.allOrders.ossCredit.actionType = "Create";
        }
      }

      // Trial Section
      if (state.isTrialChecked) {
        if (state.fileBase64Trial.data == null) return;
        
        let presignedKey = null;
        if (state.fileBase64Trial.data && state.fileBase64Trial.name) {
          presignedKey = await handleFileUpload(state.fileBase64Trial.name, state.fileBase64Trial.data);
        }
        
        createOrder.allOrders.trial = {
          orders: [
            {
              type: 'OMS Advanced trial',
              startAt: new Date().toISOString(),
              endAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
            },
          ],
          presignedKey: presignedKey
        };
        
        if (presignedKey) {
          createOrder.allOrders.trial.actionType = "Create";
        }
      }
      setIsLoading(true);
      const createResponse = await postCreateOrder({
        euoId: euoOrderId,
        body: createOrder,
      }).unwrap();
      const orderId = createResponse?.data?.id;
      if (orderId == null) throw new Error('No order ID received');
      let status = 'Pending';
      while (status === 'Pending' || status === 'Processing') {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const statusResponse = await getOrderByIdQuery({ orderId }).unwrap();
        status = statusResponse.data?.status || 'pending';
        //status = 'test';
        if (status === 'OverCreditLimit') {
          showErrorModal({
            message: t('Credit_insufficient_generic'),
            showTitle: false,
          });
        }
    
        if (status === 'Failed') {
            showErrorModal({
              message: t('Purchase_failed_generic'),
              showTitle: true,
            });
        }

        if (status === 'PartialSuccess') {
          const errorMessages = statusResponse.data?.error.find((err: { code: string }) => err.code === 'ErpNotCompleted')?.type || "???";
            
          showErrorModal({
            message: t('Purchase_failed_part', { packageName: errorMessages }),
            showTitle: true,
            title: 'Error',
            onOk: () => {
              router.push({
                pathname: '/endUserOrg/subDetail',
                query: { orderId },
              });
            },
          });
        } 
        if (status === 'Success') {
          router.push({
            pathname: '/endUserOrg/subDetail',
            query: { orderId },
          });
        } 
      }
      setIsLoading(false);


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
      ossCredit: (value) => {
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
      ossQuantity: (value) => {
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
    // API related
    euoProducts,
    _euoProducts,
    isLoading,
    isLoadingGetEuoProducts: euoProducts.isLoading,
    createEuoOrder,
    selectedOmsDurationIndex: state.selectedOmsDurationIndex,
    selectedOssDurationIndex: state.selectedOssDurationIndex,
    getEuoProducts: (euoId: any) => {
      if (userRole.includes('T2')) {
        getEuoProducts({ euoId });
      }
    },
    setIsLoading: (value: boolean) => setIsLoading(value),

    // Getters
    getOmsAvailableYears: useMemo(() => {
      if (!state.selectedOmsType || !_euoProducts?.oms) return [];
      const product = _euoProducts?.oms.find((p: any) => p.type === state.selectedOmsType);
      return product?.prices.map((price: any) => `${price.durationYear} year`) || [];
    }, [state.selectedOmsType, _euoProducts]),

    getOssAvailableYears: useMemo(() => {
      if (!state.selectedOssType || !_euoProducts?.oss) return [];
      const product = _euoProducts?.oss.find((p: any) => p.type === state.selectedOssType);
      return product?.prices.map((price: any) => `${price.durationYear} year`) || [];
    }, [state.selectedOssType, _euoProducts]),

    getEndDate: (startDate: Date, years: number) => {
      const endDate = new Date(startDate);
      endDate.setFullYear(endDate.getFullYear() + years);
      return getUserLocaleDate(endDate);
    },
    getOmsPrice: (
      selectedOmsType = state.selectedOmsType,
      assignIndex = state.selectedOmsDurationIndex,
    ) => {
      const product = _euoProducts?.oms.find((p: any) => p.type === selectedOmsType);
      return product?.prices[assignIndex || 0]?.unitPrice || 0;
    },
    getOssPrice: (
      selectedOssType = state.selectedOssType,
      assignIndex = state.selectedOssDurationIndex,
    ) => {
      const product = _euoProducts?.oss.find((p: any) => p.type === selectedOssType);
      return product?.prices[assignIndex || 0]?.unitPrice || 0;
    },
    getPricePerPoint: () => {
      return _euoProducts?.ossCredit?.price || 0;
    },
    getOssCreditSettlementPrice: () => {
      const ossCreditPrice =
        formStep2.values.ossCredit * (_euoProducts?.ossCredit?.price || 0) * 10000;
      return ossCreditPrice || 0;
    },
    getOssCreditSettlementPoint: () => {
      const ossCreditPoint = formStep2.values.ossCredit * 10000;
      return ossCreditPoint || 0;
    },
    getSelectedOmsDuration,
    getSelectedOssDuration,
    getSelectedOmsTypeIndex: () => {
      if (!state.selectedOmsType || !_euoProducts?.oms) return 0;
      return _euoProducts.oms.findIndex((p: any) => p.type === state.selectedOmsType);
    },
    getSelectedOssTypeIndex: () => {
      if (!state.selectedOssType || !_euoProducts?.oss) return 0;
      return _euoProducts.oss.findIndex((p: any) => p.type === state.selectedOssType);
    },
    calculateTotal: () => {
      let total = 0;
      if (state.isOmsChecked && state.selectedOmsType && state.omsActive !== 0) {
        const product = _euoProducts?.oms.find((p: any) => p.type === state.selectedOmsType);
        total += product?.prices[state.selectedOmsDurationIndex]?.unitPrice || 0;
      }
      if (state.isOssChecked && state.selectedOssType) {
        const product = _euoProducts?.oss.find((p: any) => p.type === state.selectedOssType);
        total +=
          (product?.prices[state.selectedOssDurationIndex]?.unitPrice || 0) *
          formStep2.values.ossQuantity;
      }
      if (state.isOssCreditChecked) {
        total += formStep2.values.ossCredit * (_euoProducts?.ossCredit?.price || 0) * 10000;
      }
      return total;
    },
    getTaxRate: () => _euoProducts?.taxRate ?? 0,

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

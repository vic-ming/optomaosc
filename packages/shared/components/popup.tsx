import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { generatePresignedKeyAndUploadFile } from '../store/services/commonServices';
import {
  Modal,
  PasswordInput,
  rem,
  Text,
  LoadingOverlay,
  Paper,
  Checkbox,
  Flex,
  Anchor,
  createStyles,
  SelectItem,
  Select,
  Button,
  Box,
  em,
} from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';

import { DefaultTFuncReturn } from 'i18next';
import { useTranslation } from 'react-i18next';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import {
  isNotEmpty,
  isEmail,
  hasLength,
  matches,
  matchesField,
  useForm,
  UseFormReturnType,
} from '@mantine/form';
import { PASSWORD_REGEX } from '../utils/constant';
import TextInput from './base/TextInput';
import OAMSelect, { OAMSelectType } from './base/Select';
import OAMAnchor, { OAMAnchorType } from './base/Anchor';
import Dialog, { OAMDialogType } from './dialog';
import {
  OrganizationPayload,
  useChangePasswordMutation,
  useChangeChannelPartnerAdminMutation,
} from '../store/services';
import { useDispatch, useSelector } from '../store';
import useValidator from '../hooks/useValidator';
import { selectAccount, selectUserRole } from '../store/slices';
import { Validator, chainValidator } from '../utils/validator';
import LocationFromBackend from './input/LocationFromBackend';
import { StateInput } from './input/State';
import { PasswordHideIcon as Hide, PasswordShowIcon as Show, DialogCloseIcon } from './base/icon';
import { oamNotifications, oamNotificationsShowUntil } from './base/Notifications';
import { CustomLoader, LOADING_TEXT_WIDTH } from './customLoader';
import OAMButton, { OAMButtonType } from './base/Button';
import { useEuoProducts } from '../hooks/useEuoProducts';
import { downloadDashboardCsv,
  downloadDashboardPdf,
} from '../store/services/dashboardServices';
import { clearAuthInfo } from '../store/actions';

export interface Open {
  tit?: DefaultTFuncReturn;
  msg?: DefaultTFuncReturn | JSX.Element;
  input?: typeof React.Component;
  form?: UseFormReturnType<Record<string, any>>;
  submit?: () => void;
  email?: string;
  rightBtnDisable?: boolean;
  rightBtn?: DefaultTFuncReturn;
  rightBtnClick?: (x?: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
  leftBtn?: DefaultTFuncReturn;
  leftBtnClick?: () => void;
  result?: (password: string) => void;
  cancel?: () => void;
  okClick?: (...args: any[]) => void;
  candidateBlacklist?: Set<string>;
  phone?: string;
  webLink?: string;
}

export function useChainValidator() {
  const { t } = useTranslation();
  const checkLength = hasLength(
    { min: 10, max: 128 },
    t('Password_must_be_10_128_characters_long'),
  );
  const checkUppercase = matches(
    /(?=.*[A-Z])/,
    t('Password_must_have_at_least_one_uppercase_letter'),
  );
  const checkLowercase = matches(
    /(?=.*[a-z])/,
    t('Password_must_have_at_least_one_lowercase_letter'),
  );
  const checkNumber = matches(/(?=.*\d)/, t('Password_must_have_at_least_one_number'));
  const checkSpecial = matches(
    // eslint-disable-next-line no-useless-escape
    /(?=.*[\!\@\#\$\%\^\&\*\(\)\-\=\¡\£\_\+\`\~\.\,\<\>\/\?\;\:\'\"\\\|\[\]\{\}])/,
    t('Password_must_have_at_least_one_special_character'),
  );
  const passwordValidator = chainValidator(
    isNotEmpty(t('Password_do_not_empty')),
    chainValidator(
      checkLength,
      chainValidator(
        checkUppercase,
        chainValidator(checkLowercase, chainValidator(checkNumber, checkSpecial)),
      ),
    ),
  );
  const newPasswordValidator = chainValidator(
    ((value: string, values: { oldPassword: string }) =>
      value === values.oldPassword
        ? t('New_password_is_the_same_as_old_password')
        : null) as Validator,
    chainValidator(
      isNotEmpty(t('Password_do_not_empty')),
      chainValidator(
        checkLength,
        chainValidator(
          checkUppercase,
          chainValidator(checkLowercase, chainValidator(checkNumber, checkSpecial)),
        ),
      ),
    ),
  );
  return {
    passwordValidator,
    newPasswordValidator,
  };
}

const useStyles = createStyles((theme) => ({
  checkbox: {
    [theme.fn.smallerThan('768')]: {
      justifyContent: 'center',
    },
  },
  anchor: {
    [theme.fn.smallerThan('768')]: {
      display: 'flex',
      justifyContent: 'center',
      position: 'relative',
      bottom: '100px',
      flexWrap: 'wrap',
    },
    [theme.fn.smallerThan('660')]: {
      position: 'relative',
      left: '3%',
      width: ' 95%',
    },
  },
}));

const LOADER_PADDING_X = 20;

export const useLoadingPopup = () => {
  const [openedPopup, { open, close }] = useDisclosure(false);
  const { t } = useTranslation();

  const onOpen = () => {
    close();
    open();
  };

  const body = useMemo(
    () => (
      <Modal
        opened={openedPopup}
        onClose={close}
        centered
        zIndex={9999}
        closeOnEscape={false}
        closeOnClickOutside={false}
        withCloseButton={false}
        styles={{ body: { padding: `${rem(32)} ${rem(LOADER_PADDING_X)}` } }}
        size={rem(LOADER_PADDING_X * 2 + LOADING_TEXT_WIDTH)}
      >
        <CustomLoader loadingText={t('Loading')} />
      </Modal>
    ),
    [openedPopup, t],
  );
  return {
    body,
    open: onOpen,
    close,
  };
};

export const ReEnterEmailPopup = ({
  opened,
  onCancel,
  onSubmit,
}: {
  opened: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}) => {
  const { t } = useTranslation();
  const account = useSelector(selectAccount);

  const form = useForm({
    initialValues: {
      email: '',
    },
    validate: {
      email: (value: string) =>
        value.toLocaleLowerCase() !== account.email.toLocaleLowerCase() ? t('Invalid_email') : null,
    },
  });

  useEffect(() => {
    form.clearErrors();
    form.reset();
  }, [opened]);

  return (
    <>
      <Dialog
        customType={OAMDialogType.FORM}
        opened={opened}
        onClose={onCancel}
        title={t('Reenter_your_email_to_delete')}
        leftButton={t('Cancel')}
        rightButton={t('Delete_account')}
        onLeftClick={onCancel}
        onRightClick={() => {
          const isValid = form.isValid();
          if (isValid) {
            onSubmit();
          }
        }}
        formSubmit={form.onSubmit(() => {})}
      >
        <TextInput placeholder={`${t('Email')}`} type="email" {...form.getInputProps('email')} />
      </Dialog>
    </>
  );
};

export const useMessagePopup = () => {
  const [openedPopup, { open, close }] = useDisclosure(false);
  const [message, setMessage] = React.useState<DefaultTFuncReturn | JSX.Element>();
  const [title, setTitle] = React.useState('');
  const [rightButton, setRightButton] = React.useState<DefaultTFuncReturn>('');
  const [leftButton, setLeftButton] = React.useState<DefaultTFuncReturn>();
  const rightButtonFun = useRef<() => void>();
  const leftButtonFun = useRef<() => void>();
  const onRightClick = () => {
    close();
    if (rightButtonFun.current) {
      rightButtonFun.current();
    }
  };

  const onLeftClick = () => {
    close();
    if (leftButtonFun.current) {
      leftButtonFun.current();
    }
  };

  const onOpen = ({
    tit = '',
    msg = '',
    rightBtn = 'rightBtn',
    rightBtnClick,
    leftBtn,
    leftBtnClick,
    showRightBtn = true,
  }: Open) => {
    close();
    setRightButton(rightBtn);
    rightButtonFun.current = rightBtnClick;
    setLeftButton(leftBtn);
    leftButtonFun.current = leftBtnClick;
    setTitle(tit!);
    setMessage(msg);
    open();
  };

  const body = useMemo(
    () => (
      <Dialog
        customType={OAMDialogType.MESSAGE}
        opened={openedPopup}
        onClose={close}
        title={title}
        message={message}
        leftButton={leftButton}
        rightButton={rightButton}
        onLeftClick={onLeftClick}
        onRightClick={onRightClick}
      />
    ),
    [openedPopup, message],
  );
  return {
    body,
    open: onOpen,
    close,
  };
};

export const useChangeLocationPopup = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [openedPopup, { open, close }] = useDisclosure(false);
  const { regionCode } = useSelector(selectAccount);
  const resultFun = useRef<(data: {
    country?: string;
    state?: string;
    city?: string;
    address?: string;
  }) => void>();
  console.log('resultFun', resultFun);
  const cancelFun = useRef<() => void>();
  const form = useForm({
    initialValues: {
      country: '',
      state: '',
      city: '',
      address: '',
    },
    validate: {
      country: isNotEmpty(),
    },
    validateInputOnBlur: true,
  });

  const onOpen = ({
    form: formValues,
    result = (data:any) => console.log(data), // 預設回調改為接收物件
    cancel = () => {},
  }: any) => {
    close();
    console.log('formValues', formValues);
    resultFun.current = result;
    cancelFun.current = cancel;
    if (formValues) {
      form.setFieldValue('country', formValues?.locationCode || '');
      form.setFieldValue('city', formValues?.city || '');
      form.setFieldValue('address', formValues?.address || '');
      form.setFieldValue('state', formValues?.state || '');
    }
    open();
  };

  const onCancel = () => {
    close();
    if (cancelFun.current) {
      cancelFun.current();
    }
  };

  const handleRightClick = async () => {
    try {
      if (form.validate().hasErrors) return;
      const { country, city, state, address } =
        form.values as OrganizationPayload;
      const result = { success: true };
      if (result) {
        close();
        if (resultFun.current) {
          resultFun.current({ country, state, city, address });
        }
      }
    } catch (error: any) {
      if (error.status === 400 && error.data.message) {
        form!.setFieldError('error', 'Your inputs is incorrect.');
      }
    }
  };

  const body = useMemo(
    () => (
      <>
        <Dialog
          customType={OAMDialogType.FORM}
          opened={openedPopup}
          onClose={close}
          title={t('Change_location')}
          leftButton={t('Cancel')}
          rightButton={t('Ok')}
          onLeftClick={onCancel}
          onRightClick={handleRightClick}
          formSubmit={form.onSubmit(() => handleRightClick())}
        >
          <LocationFromBackend
            // hasLabel
            id="Location"
            regionCode={regionCode}
            {...form.getInputProps('country')}
            withinPortal
          />
          <StateInput
            // hasLabel
            location={form.values.country}
            required={false}
            id="State"
            {...form.getInputProps('state')}
            disabled={!form.values.country}
          />
          <TextInput
            placeholder={t('City').toString()}
            radius="md"
            mb={rem(10)}
            w="100%"
            {...form.getInputProps('city')}
          />
          <TextInput
            placeholder={t('Address').toString()}
            radius="md"
            mb={rem(10)}
            w="100%"
            {...form.getInputProps('address')}
          />
        </Dialog>
      </>
    ),
    [openedPopup, form],
  );

  return {
    body,
    open: onOpen,
    close,
  };
};

export const useChangePasswordPopup = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [messageOpened, { open: messageOpen, close: messageClose }] = useDisclosure(false);
  const [openedPopup, { open, close }] = useDisclosure(false);
  const resultFun = useRef<(password: string) => void>();
  const cancelFun = useRef<() => void>();
  const [changePassword, changePassWordStatus] = useChangePasswordMutation();
  const { newPasswordValidator } = useChainValidator();
  const userRole = useSelector(selectUserRole);
  const form = useForm({
    initialValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validateInputOnBlur: true,
    validate: {
      newPassword: newPasswordValidator,
      confirmPassword: matchesField('newPassword', t('Passwords_do_not_match')),
    },
  });

  const onOpen = ({ result = () => {}, cancel = () => {} }: Open) => {
    close();
    resultFun.current = result;
    cancelFun.current = cancel;
    open();
  };

  const onCancel = () => {
    close();
    form.reset();
    if (cancelFun.current) {
      cancelFun.current();
    }
  };
  const dispatch = useDispatch();
  const handleBacktoLogin = () => {
    messageClose();
    resultFun.current && resultFun.current(form.values.newPassword);
    form.reset();
    dispatch(clearAuthInfo());
  };

  const handleRightClick = async () => {
    try {
      // 表單驗證（有錯誤就中止）
      const validationResult = form.validate();
      if (validationResult.hasErrors) return;

      const { oldPassword, newPassword } = form.values;

      // 呼叫 API
      const result = await changePassword({
        userRole,
        body: {
          currentPassword: oldPassword,
          newPassword,
        },
      }).unwrap();

      // 成功通知
      oamNotifications.show({
        title: t('Password_changed_successfully'),
        color: 'green',
      });
      close();
      messageOpen();
    } catch (error: any) {
      // 根據 API 回傳結構顯示錯誤訊息
      const errorMessage =
        error?.data?.code || error?.code || t('An_unexpected_error_occurred');

      // 顯示錯誤通知
      oamNotifications.show({
        title: t('Change_password_failed'),
        message: errorMessage,
        color: 'red',
      });

      // 特別處理 400 錯誤（例如密碼錯誤）
      if (error.status === 400 && error.data?.code) {
        form.setFieldError('oldPassword', t('Your_current_password_is_incorrect'));
      }
    }
  };

  const body = useMemo(
    () => (
      <>
        <Dialog
          customType={OAMDialogType.FORM}
          opened={openedPopup}
          onClose={close}
          title={t('Change_password')}
          leftButton={t('Cancel')}
          rightButton={t('Change')}
          onLeftClick={onCancel}
          onRightClick={handleRightClick}
          formSubmit={form.onSubmit(() => {})}
          customStyles={{
            border: '1px solid #DDD',
          }}
          // overlayProps={{
          //   color: '#fff',
          //   opacity: 1,
          //   blur: 0,
          // }}
        >
          <PasswordInput
            styles={() => ({
              input: {
                '&:focus-within': {
                  borderColor: '#93A9C9',
                },
              },
            })}
            required
            data-autofocus
            placeholder={t('Current_password').toString()}
            radius="md"
            mb={rem(10)}
            w="100%"
            {...form.getInputProps('oldPassword')}
            visibilityToggleIcon={({ reveal, size }: { reveal: boolean; size: number | string }) =>
              reveal ? <Hide /> : <Show />
            }
          />
          <PasswordInput
            styles={() => ({
              input: {
                '&:focus-within': {
                  borderColor: '#93A9C9',
                },
              },
            })}
            required
            data-autofocus
            placeholder={t('New_password').toString()}
            radius="md"
            mb={rem(10)}
            w="100%"
            {...form.getInputProps('newPassword')}
            visibilityToggleIcon={({ reveal, size }: { reveal: boolean; size: number | string }) =>
              reveal ? <Hide /> : <Show />
            }
          />
          <PasswordInput
            styles={() => ({
              input: {
                '&:focus-within': {
                  borderColor: '#93A9C9',
                },
              },
            })}
            required
            placeholder={t('Confirm_new_password').toString()}
            radius="md"
            mb={rem(5)}
            w="100%"
            {...form.getInputProps('confirmPassword')}
            visibilityToggleIcon={({ reveal, size }: { reveal: boolean; size: number | string }) =>
              reveal ? <Hide /> : <Show />
            }
          />
        </Dialog>
        <Dialog
          customType={OAMDialogType.FORM}
          opened={messageOpened}
          onClose={messageClose}
          title={t('Password_changed')}
          message={t('You_can_login_with_new_password_now')}
          leftButton={t('Back_to_login')}
          onLeftClick={handleBacktoLogin}
          customStyles={{
            border: '1px solid #DDD', 
          }}
          overlayProps={{
            color: '#fff', 
            opacity: 1,    
            blur: 0,           
          }}
        />
      </>
    ),
    [openedPopup, form],
  );
  return {
    body,
    open: onOpen,
    close,
  };
};

export const useResetPasswordPopup = () => {
  const { t } = useTranslation();
  const [openedPopup, { open, close }] = useDisclosure(false);
  const resultFun = useRef<(password: string) => void>();
  const cancelFun = useRef<() => void>();
  const { passwordValidator } = useChainValidator();
  const form = useForm({
    initialValues: {
      password: '',
      confirmPassword: '',
    },
    validateInputOnBlur: true,
    validate: {
      password: passwordValidator,
      confirmPassword: matchesField('password', t('Passwords_do_not_match')),
    },
  });
  useEffect(() => {
    if (form.values.password) {
      form.validateField('password');
    }
    if (form.values.confirmPassword) {
      form.validateField('confirmPassword');
    }
  }, [form.values.password, form.values.confirmPassword]);

  const onOpen = ({
    result = (password: string) => console.log(password),
    cancel = () => {},
  }: Open) => {
    close();
    resultFun.current = result;
    cancelFun.current = cancel;
    open();
  };

  const onChange = () => {
    close();
    if (resultFun.current) {
      resultFun.current(form.values.password);
    }
  };

  const onCancel = () => {
    close();
    form.reset();
    if (cancelFun.current) {
      cancelFun.current();
    }
  };

  const body = useMemo(
    () => (
      <Dialog
        customType={OAMDialogType.FORM}
        opened={openedPopup}
        onClose={close}
        title={t('Change_password')}
        message={t('Please_fill_in_your_new_password_twice')}
        leftButton={t('Cancel')}
        rightButton={t('Change')}
        onLeftClick={onCancel}
        onRightClick={onChange}
        formSubmit={form.onSubmit(() => {})}
        isValid={form.isValid()}
      >
        <PasswordInput
          required
          data-autofocus
          placeholder={t('Password').toString()}
          radius="md"
          mb={rem(10)}
          w="100%"
          h={rem(56)}
          {...form.getInputProps('password')}
          visibilityToggleIcon={({ reveal, size }: { reveal: boolean; size: number | string }) =>
            reveal ? <Hide /> : <Show />
          }
        />
        <PasswordInput
          required
          placeholder={t('Confirm_password').toString()}
          radius="md"
          mb={rem(5)}
          w="100%"
          h={rem(56)}
          {...form.getInputProps('confirmPassword')}
          visibilityToggleIcon={({ reveal, size }: { reveal: boolean; size: number | string }) =>
            reveal ? <Hide /> : <Show />
          }
        />
      </Dialog>
    ),
    [openedPopup, form],
  );
  return {
    body,
    open: onOpen,
    close,
  };
};

export const useInvitationPasswordPopup = () => {
  const { t } = useTranslation();
  const { classes } = useStyles();
  const [_email, _setEmail] = useState<string>('');
  const [openedPopup, { open, close }] = useDisclosure(false);
  const callback = useRef<(password: string) => void>();
  const { passwordValidator } = useChainValidator();
  const form = useForm({
    initialValues: {
      password: '',
      confirmPassword: '',
    },
    validateInputOnBlur: true,
    validate: {
      password: passwordValidator,
      confirmPassword: matchesField('password', t('Passwords_do_not_match')),
    },
  });
  useEffect(() => {
    if (form.values.password) {
      form.validateField('password');
    }
    if (form.values.confirmPassword) {
      form.validateField('confirmPassword');
    }
  }, [form.values.password, form.values.confirmPassword]);

  const onOpen = ({ email = 'email', result = (password) => console.log(password) }: Open) => {
    close();
    _setEmail(email);
    callback.current = result;
    open();
  };

  const onSetup = () => {
    close();
    if (callback.current) {
      callback.current(form.values.password);
    }
  };

  const body = useMemo(
    () => (
      <Dialog
        customType={OAMDialogType.FORM}
        opened={openedPopup}
        onClose={close}
        rightButton={t('Setup')}
        onRightClick={onSetup}
        formSubmit={form.onSubmit(() => {})}
        isValid={form.isValid()}
      >
        <Text fw={500} mb={rem(20)}>
          {t('Setup_password')}
        </Text>
        <TextInput required disabled radius="md" mb={rem(20)} w="100%" value={_email} />
        <PasswordInput
          required
          data-autofocus
          placeholder={t('Password').toString()}
          radius="md"
          mb={rem(20)}
          w="100%"
          styles={() => ({
            root: {
              height: rem(36),
            },
            wrapper: {
              marginBottom: 0,
            },
          })}
          {...form.getInputProps('password')}
          visibilityToggleIcon={({ reveal, size }: { reveal: boolean; size: number | string }) =>
            reveal ? <Hide /> : <Show />
          }
        />
        <PasswordInput
          required
          placeholder={t('Confirm_password').toString()}
          radius="md"
          mb={rem(20)}
          w="100%"
          styles={() => ({
            root: {
              height: rem(36),
            },
            wrapper: {
              marginBottom: 0,
            },
          })}
          {...form.getInputProps('confirmPassword')}
          visibilityToggleIcon={({ reveal, size }: { reveal: boolean; size: number | string }) =>
            reveal ? <Hide /> : <Show />
          }
        />
      </Dialog>
    ),
    [openedPopup, form, _email],
  );

  return {
    body,
    open: onOpen,
    close,
  };
};

export const useMessageWithClosePopup = () => {
  const [openedPopup, { open, close }] = useDisclosure(false);
  const [message, setMessage] = React.useState<DefaultTFuncReturn | JSX.Element>();
  const [title, setTitle] = React.useState<DefaultTFuncReturn>('');

  const onOpen = ({ tit = '', msg = '' }: Open) => {
    close();
    setTitle(tit);
    setMessage(msg);
    open();
  };

  const body = useMemo(
    () => (
      <Modal
        opened={openedPopup}
        onClose={close}
        centered
        closeOnEscape
        closeOnClickOutside={false}
        title={title}
        size={1000}
      >
        {typeof message === 'string' ? (
          <Text size="lg" fw={400} color="gray">
            {message}
          </Text>
        ) : (
          message
        )}
      </Modal>
    ),
    [openedPopup, message],
  );
  return {
    body,
    open: onOpen,
    close,
  };
};

export const useUserDeletePopup = () => {
  const { t } = useTranslation();
  const [_email, _setEmail] = useState<string>('');
  const [openedPopup, { open, close }] = useDisclosure(false);
  const [emailPopupOpened, emailPopupActions] = useDisclosure(false);
  const cancelFun = useRef<() => void>();
  const callback = useRef<(...args: any[]) => void>();
  const form = useForm({
    initialValues: {
      email: '',
    },
    validateInputOnBlur: true,
    validate: {
      email: isEmail(t('Invalid_email')),
    },
  });

  const onOpen = ({ email = 'email', okClick, cancel }: Open) => {
    close();
    _setEmail(email);
    callback.current = okClick;
    cancelFun.current = cancel;
    open();
  };

  const closeAll = () => {
    close();
    emailPopupActions.close();
  };

  const onCancel = () => {
    closeAll();
    form.reset();
    if (cancelFun.current) {
      cancelFun.current();
    }
  };

  const onSubmitEmail = () => {
    emailPopupActions.close();
    callback.current && callback.current();
  };

  const body = useMemo(
    () => (
      <>
        <Dialog
          customType={OAMDialogType.MESSAGE}
          opened={openedPopup}
          onClose={close}
          title={t('Delete_account')}
          leftButton={t('Cancel')}
          rightButton={t('Delete')}
          onLeftClick={onCancel}
          onRightClick={() => {
            emailPopupActions.open();
            close();
          }}
          formSubmit={form.onSubmit(() => {})}
          message={`${t('Delete_account_content_other')}`}
        />
        <ReEnterEmailPopup opened={emailPopupOpened} onCancel={onCancel} onSubmit={onSubmitEmail} />
      </>
    ),
    [openedPopup, form, emailPopupOpened],
  );
  return {
    body,
    open: onOpen,
    close: closeAll,
  };
};

export const useOwnerUserDeletePopup = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [openedPopup, { open, close }] = useDisclosure(false);
  const [emailPopupOpened, emailPopupActions] = useDisclosure(false);
  const resultFun = useRef<(...args: any[]) => void>();
  const cancelFun = useRef<() => void>();

  const onOpen = ({ okClick, cancel }: Open) => {
    close();
    resultFun.current = okClick;
    cancelFun.current = cancel;
    open();
  };

  const closeAll = () => {
    close();
    emailPopupActions.close();
  };

  const onCancel = () => {
    closeAll();
    if (cancelFun.current) {
      cancelFun.current();
    }
  };

  const onSubmitEmail = () => {
    emailPopupActions.close();
    resultFun.current && resultFun.current();
  };

  const onTransfer = () => {
    close();
    router.push('users');
    resultFun.current && resultFun.current(true);
  };

  const messages = [
    t('Delete_account_content_owner'),
    t('Do_you_want_to_transfer_ownership_first'),
  ];

  const body = useMemo(
    () => (
      <>
        <Dialog
          customType={OAMDialogType.MESSAGE}
          opened={openedPopup}
          onClose={close}
          title={t('Delete_account')}
          leftButton={t('Cancel')}
          extraRightButton={t('Transfer')}
          rightButton={t('Delete directly')}
          onLeftClick={onCancel}
          onRightClick={() => {
            emailPopupActions.open();
            close();
          }}
          extraRightClick={onTransfer}
          message={
            <>
              {messages.map((str, index) => (
                <div key={index} style={{ marginBottom: rem(16) }}>
                  {str}
                </div>
              ))}
            </>
          }
        />
        <ReEnterEmailPopup opened={emailPopupOpened} onCancel={onCancel} onSubmit={onSubmitEmail} />
      </>
    ),
    [openedPopup, emailPopupOpened],
  );
  return {
    body,
    open: onOpen,
    close: closeAll,
  };
};

const useUsableTransferrableUsers = (candidateBlacklist: Set<string>) => {
  const [candidates, setCandidates] = useState<SelectItem[]>([]);

  return {
  };
};

export const usePowerUserDeletePopup = () => {
  const { t } = useTranslation();
  const [openedPopup, { open, close }] = useDisclosure(false);
  const [emailPopupOpened, emailPopupActions] = useDisclosure(false);
  const [transferPopupOpened, transferPopupActions] = useDisclosure(false);
  const resultFun = useRef<(...args: any[]) => void>();
  const cancelFun = useRef<() => void>();

  const [userBlacklist, setUserBlacklist] = useState<Set<string>>(new Set<string>());
  const [userValue, setUserValue] = useState<string | null>(null);

  const [message, setMessage] = useState('');

  const onOpen = ({ okClick, cancel, candidateBlacklist, msg }: Open) => {
    close();
    resultFun.current = okClick;
    cancelFun.current = cancel;
    setUserBlacklist(candidateBlacklist || new Set<string>());
    setMessage(msg as string);
    open();
  };

  const closeAll = () => {
    close();
    emailPopupActions.close();
    transferPopupActions.close();
  };

  const onCancel = () => {
    closeAll();
    cancelFun.current && cancelFun.current();
  };

  const powerUserDelete = (close: () => void) => {
    emailPopupActions.open();
    close();
  };

  const onSubmitEmail = () => {
    emailPopupActions.close();
    resultFun.current && resultFun.current();
  };

  const onBeforeTransfer = async () => {
    transferPopupActions.open();
    close();

    setUserValue(null);
  };

  const onTransfer = () => {
    transferPopupActions.close();
    resultFun.current && resultFun.current(userValue);
  };

  const body = useMemo(
    () => (
      <>
        <Dialog
          customType={OAMDialogType.MESSAGE}
          opened={openedPopup}
          onClose={close}
          title={t('Delete_account')}
          leftButton={t('Cancel')}
          extraRightButton={t('Transfer')}
          rightButton={t('Delete_directly')}
          onLeftClick={onCancel}
          onRightClick={() => powerUserDelete(close)}
          extraRightClick={onBeforeTransfer}
          message={message}
        />
        <Dialog
          customType={OAMDialogType.FORM}
          opened={transferPopupOpened}
          onClose={transferPopupActions.close}
          title={t('Transfer_oms_data')}
          leftButton={t('Cancel')}
          onLeftClick={onCancel}
          onRightClick={onTransfer}
          formSubmit={(event) => event.preventDefault()}
        >
          <Text>{t('OMS_data_can_only_be_transferred')}</Text>
          <br />
          <OAMSelect
            customType={OAMSelectType.BORDER}
            label={t('Transfer_to')}
            placeholder={'Pick value' as string}
            value={userValue || ''}
            data={[]}
            dropdownPosition="bottom"
            required
            onChange={(value) => {
              setUserValue(value as string);
            }}
            withinPortal
            autoMaxItems
          />
        </Dialog>
        <ReEnterEmailPopup opened={emailPopupOpened} onCancel={onCancel} onSubmit={onSubmitEmail} />
      </>
    ),
    [openedPopup, emailPopupOpened, transferPopupOpened, userValue, message],
  );
  return {
    body,
    open: onOpen,
    close: closeAll,
  };
};

export const useUserDataTransferPopup = () => {
  const { t } = useTranslation();
  const [openedPopup, { open, close }] = useDisclosure(false);
  const [transferPopupOpened, transferPopupActions] = useDisclosure(false);
  const [downloadFormat, setDownloadFormat] = useState<string>('');
  const okFun = useRef<(...args: any[]) => void>();
  const cancelFun = useRef<() => void>();

  const [userBlacklist, setUserBlacklist] = useState<Set<string>>(new Set<string>());
  const [userValue, setUserValue] = useState<string | null>(null);

  const [message, setMessage] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [rightButton, setRightButton] = React.useState('');

  const onOpen = ({ okClick, candidateBlacklist, tit, msg, rightBtn, cancel = () => {} }: Open) => {
    close();
    okFun.current = okClick;
    cancelFun.current = cancel;
    setUserBlacklist(candidateBlacklist || new Set<string>());
    setTitle(tit as string);
    setMessage(msg as string);
    setRightButton(rightBtn as string);
    open();
  };

  const closeAll = () => {
    close();
    transferPopupActions.close();
  };

  const onCancel = () => {
    closeAll();
    if (cancelFun.current) {
      cancelFun.current();
    }
  };

  const onNoTransfer = () => {
    close();
    okFun.current && okFun.current();
  };

  const onBeforeTransfer = async () => {
    transferPopupActions.open();
    close();
    setUserValue(null);
  };

  const onTransfer = () => {
    transferPopupActions.close();
    okFun.current && okFun.current(userValue);
    oamNotifications.show({
      title: t('Role_changed'),
    });
  };

  const handleFormatChange = useCallback((value: string | null | React.ChangeEvent<HTMLInputElement>) => {
    if (typeof value === 'string') {
      setDownloadFormat(value);
    }
  }, []);

  const body = useMemo(
    () => (
      <>
        <Dialog
          customType={OAMDialogType.MESSAGE}
          opened={openedPopup}
          onClose={close}
          title={title}
          leftButton={t('Cancel')}
          rightButton={rightButton}
          extraRightButton={t('Transfer')}
          onLeftClick={onCancel}
          onRightClick={onNoTransfer}
          extraRightClick={onBeforeTransfer}
          message={message}
        />
        <Dialog
          customType={OAMDialogType.FORM}
          opened={transferPopupOpened}
          onClose={transferPopupActions.close}
          title={t('Transfer_oms_data')}
          leftButton={t('Cancel')}
          onLeftClick={onCancel}
          onRightClick={onTransfer}
          formSubmit={(event) => event.preventDefault()}
        >
          <Text>{t('OMS_data_can_only_be_transferred')}</Text>
          <br />
          <OAMSelect
            customType={OAMSelectType.BORDER}
            placeholder={t('Select_download_format').toString()}
            data={[ 
              { value: 'csv', label: 'CSV' },
              { value: 'pdf', label: 'PDF' },
            ]}
            value={downloadFormat}
            onChange={handleFormatChange}
            styles={{
              root: {
                marginBottom: '24px',
              },
            }}
          />
        </Dialog>
      </>
    ),
    [openedPopup, transferPopupOpened, userValue, message, title, rightButton, downloadFormat, handleFormatChange],
  );

  return {
    body,
    open: onOpen,
    close: closeAll,
  };
};

export const useChangeChannelPartnerAdminPopup = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [openedPopup, { open, close }] = useDisclosure(false);
  const resultFun = useRef<(data: { adminName: string; adminEmail: string }) => void>();
  const cancelFun = useRef<() => void>();
  const [changeAdmin] = useChangeChannelPartnerAdminMutation();
  const { body: messageBody, open: messageOpen, close: messageClose } = useMessagePopup();
  const { validateUsername } = useValidator();

  const originalValues = useRef({
    adminName: '',
    adminEmail: '',
  });

  const form = useForm({
    initialValues: {
      adminName: '',
      adminEmail: '',
      comment: '', // 保留 comment 欄位
      channelPartnerId: '', // 新增 channelPartnerId 欄位
    },
    validateInputOnBlur: true,
    validate: {
      adminEmail: (value) => {
        if (!value) return t('Email_is_required');
        if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) {
          return t('Invalid_email_format');
        }
        return null;
      },
      adminName: validateUsername,
    },
  });

  const onOpen = ({
    result = (data: { adminName: string; adminEmail: string }) => console.log(data),
    cancel = () => {},
    form: formValues,
  }: any) => {
    close();
    resultFun.current = result;
    cancelFun.current = cancel;
    console.log(
      '%c useChangeChannelPartnerAdminPopup',
      'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
      'formValues',
      formValues,
      'form',
      form,
    );
    if (formValues) {
      originalValues.current = {
        adminName: formValues?.adminName || '',
        adminEmail: formValues?.adminEmail || '',
      };
      form.setFieldValue('adminName', formValues?.adminName || '');
      form.setFieldValue('adminEmail', formValues?.adminEmail || '');
      form.setFieldValue('comment', formValues?.comment || '');
      form.setFieldValue('channelPartnerId', formValues?.channelPartnerId || '');
    }
    open();
  };

  const onCancel = () => {
    close();
    if (cancelFun.current) {
      cancelFun.current();
    }
  };
  const userRole = useSelector(selectUserRole);

  const handleRightClick = async () => {
    try {
      if (form.validate().hasErrors) {
        const errors:any = form.errors;
        if (errors.adminEmail) {
          oamNotifications.show({
            title: t('Validation_error'),
            message: errors.adminEmail,
            color: 'red',
          });
        }
        if (errors.adminName) {
          oamNotifications.show({
            title: t('Validation_error'),
            message: errors.adminName,
            color: 'red',
          });
        }
        return;
      }

      const { adminName, adminEmail, comment, channelPartnerId } = form.values;
      close();

      if (
        adminName !== originalValues.current.adminName &&
        adminEmail === originalValues.current.adminEmail
      ) {
        try {
          await changeAdmin({
            userRole,
            channelPartnerId,
            body: {
              name: adminName,
              email: adminEmail,
              comment,
            },
          }).unwrap();

          oamNotifications.show({
            title: t('Success'),
            message: t('Admin_role_transferred_successfully'),
          });

          if (resultFun.current) {
            resultFun.current({ adminName, adminEmail });
          }
        } catch (error: any) {
          const errorMessage =
          error?.data?.code ||
          error?.code ||
          t('The_selected_user_is_already_an_admin_of_another_organization_and_cannot_be_assigned_as_the_admin_here_Please_choose_a_different_user_to_proceed');

          messageOpen({
            tit: t('Admin_change_failed'),
            msg: errorMessage,
            rightBtn: t('Ok'),
            rightBtnClick: () => {
              messageClose();
            },
          });
        }
      } else if (
        adminEmail !== originalValues.current.adminEmail
      ) {
        messageOpen({
          tit: t('Confirm_admin_transfer'),
          msg: t('Admin_rights_will_be_fully_transferred_to_the_new_user_and_this_account_will_be_removed_Are_you_sure_you_want_to_continue'),
          leftBtn: t('Cancel'),
          leftBtnClick: () => {
            messageClose();
          },
          rightBtn: t('Confirm'),
          rightBtnClick: async () => {
            try {
              await changeAdmin({
                userRole,
                channelPartnerId,
                body: {
                  name: adminName,
                  email: adminEmail,
                  comment,
                },
              }).unwrap();

              oamNotifications.show({
                title: t('Success'),
                message: t('Admin_role_transferred_successfully'),
              });

              if (resultFun.current) {
                resultFun.current({ adminName, adminEmail });
              }
            } catch (error: any) {
              const errorMessage =
              error?.data?.code ||
              error?.code ||
              t('The_selected_user_is_already_an_admin_of_another_organization_and_cannot_be_assigned_as_the_admin_here_Please_choose_a_different_user_to_proceed');

              messageOpen({
                tit: t('Admin change failed'),
                msg: errorMessage,
                rightBtn: t('Ok'),
                rightBtnClick: () => {
                  messageClose();
                },
              });
            }
          },
        });
      }
    } catch (error: any) {
      if (error.status === 400 && error.data.message) {
        form!.setFieldError('error', 'Your inputs is incorrect.');
      }
    }
  };

  const body = useMemo(
    () => (
      <>
        <Dialog
          customType={OAMDialogType.FORM}
          opened={openedPopup}
          onClose={close}
          title={t('Channel_partners_admin')}
          leftButton={t('Cancel')}
          rightButton={t('Save')}
          isValid={
            form.values.adminName !== originalValues.current.adminName ||
            form.values.adminEmail !== originalValues.current.adminEmail
          }
          onLeftClick={onCancel}
          // onRightClick={handleRightClick}
          formSubmit={form.onSubmit(() => handleRightClick())}
        >
          <TextInput
            label={t('Admin_name')}
            radius="md"
            mb={rem(10)}
            w="100%"
            {...form.getInputProps('adminName')}
          />
          <TextInput
            label={t('Admin_email')}
            radius="md"
            mb={rem(10)}
            w="100%"
            {...form.getInputProps('adminEmail')}
          />
        </Dialog>
        {messageBody}
      </>
    ),
    [openedPopup, form, messageBody],
  );
  return {
    body,
    open: onOpen,
    close,
  };
};

export const usePackagePopup = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const euoOrderId = 1;
  const isSmallerDesktop = useMediaQuery(`(max-width: ${em(1150)}`);
  const isSmallerMobile = useMediaQuery(`(max-width: ${em(750)}`);
  const { purchasePopupProducts, getEuoProducts } = useEuoProducts();
  useEffect(() => {
    if (euoOrderId) {
      getEuoProducts(euoOrderId);
    }
  }, [euoOrderId]);
  const [openedPopup, { open, close }] = useDisclosure(false);
  const [isOms, setIsOms] = useState<boolean>(false);
  const [activeTabIndex, setActiveTabIndex] = useState<number>(0);
  const form = useForm({
    initialValues: {
      adminName: '',
      adminEmail: '',
    },
    validateInputOnBlur: true,
  });

  const onOpen = () => {
    close();
    open();
  };

  const handleRightClick = async () => {
  };

  const body = useMemo(
    () => (
      <>
        <Dialog
          customType={OAMDialogType.FORM}
          opened={openedPopup}
          onClose={close}
          onRightClick={handleRightClick}
          formSubmit={form.onSubmit(() => handleRightClick())}
          backgroundColor="#F2F2F2"
        >
          <button
            type="button"
            style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '20px',
              color: '#444',
              zIndex: 1000,
            }}
            onClick={close}
          >
            <DialogCloseIcon />
          </button>
          <div
            style={{
              padding: '10px',
              position: 'relative',
              margin: '0 auto',
              minWidth: !isSmallerDesktop ? '1024px' : 'auto',
              minHeight: !isSmallerDesktop ? '560px' : 'auto',
            }}
          >
            <Text fw={700} fz={24} color="#444444" mb={rem(20)}>
              {t('Choose_the_plan_that_works_for_you')}
            </Text>
            {isOms ? (
              null
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0px', border: '1px solid #CCCCCC', borderRadius: '19px', padding: '5px', width: 'fit-content', marginBottom: '20px', background: '#fff' }}>
                  <button
                    type="button"
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#415284',
                      borderRadius: '18px',
                      width: '95px',
                      height: '28px',
                      fontSize: '16px',
                      fontWeight: 700,
                      ...(activeTabIndex === 0 && { backgroundColor: '#415284', color: '#fff' }),
                    }}
                    onClick={() => {
                      console.log('Setting tab to 0');
                      setActiveTabIndex(0);
                    }}
                  >OMS
                  </button>
                  <button
                    type="button"
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#415284',
                      borderRadius: '18px',
                      width: '95px',
                      height: '28px',
                      fontSize: '16px',
                      fontWeight: 700,
                      ...(activeTabIndex === 1 && { backgroundColor: '#415284', color: '#fff' }),
                    }}
                    onClick={() => {
                      console.log('Setting tab to 1');
                      setActiveTabIndex(1);
                    }}
                  >OSS
                  </button>
                  <button
                    type="button"
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#415284',
                      borderRadius: '18px',
                      width: '95px',
                      height: '28px',
                      fontSize: '16px',
                      fontWeight: 700,
                      ...(activeTabIndex === 2 && { backgroundColor: '#415284', color: '#fff' }),
                    }}
                    onClick={() => {
                      console.log('Setting tab to 2');
                      setActiveTabIndex(2);
                    }}
                  >Credit
                  </button>
                </div>
                {activeTabIndex === 0 && (
                  <div style={{ display: 'flex', gap: rem(10), alignItems: 'stretch', flexDirection: isSmallerDesktop ? 'column' : 'row', minHeight: !isSmallerDesktop ? '394px' : 'auto' }}>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: isSmallerDesktop ? (isSmallerMobile ? 'column' : 'row') : 'column',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '233px',
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                      }}
                    >
                      <Flex direction="column" gap={rem(16)} style={{ padding: '20px', minWidth: isSmallerDesktop ? '260px' : 'auto', height: isSmallerDesktop ? 'auto' : '110px' }}>
                        <Text fw={500} fz={16} color="#415284">{purchasePopupProducts?.oms?.[0]?.type}</Text>
                        <Flex align="flex-end" gap={rem(6)}>
                          <Text fw={500} fz={28} color="#444">
                            ${purchasePopupProducts?.oms?.[0]?.prices?.[0]?.unitPrice || 90}
                          </Text>
                          <Text fw={400} fz={14} mb={rem(3)} color="#444">Org./Year</Text>
                        </Flex>
                      </Flex>
                      <div
                        style={{
                          borderTop: isSmallerDesktop ? (isSmallerMobile ? '1px solid #ddd' : 'none') : '1px solid #ddd',
                          borderLeft: isSmallerDesktop ? (isSmallerMobile ? 'none' : '1px solid #ddd') : 'none',
                          padding: '20px 16px',
                          height: isSmallerDesktop ? 'auto' : '262px',
                        }}
                      >
                        <Text fw={400} fz={14} color="#444">{t('Whats_included')}</Text>
                        <ul style={{ paddingLeft: '20px' }}>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('Up_to_devices', { devices: 5 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('storage_per_organization', { storage: 1 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('days_of_data_reporting', { days: 30 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('on_screen_alert_notifications', { on_screen: 24 })}</Text>
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: isSmallerDesktop ? (isSmallerMobile ? 'column' : 'row') : 'column',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '233px',
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                      }}
                    >
                      <Flex direction="column" gap={rem(16)} style={{ padding: '20px', minWidth: isSmallerDesktop ? '260px' : 'auto', height: isSmallerDesktop ? 'auto' : '110px' }}>
                        <Text fw={500} fz={16} color="#415284">{purchasePopupProducts?.oms?.[1]?.type}</Text>
                        <Flex align="flex-end" gap={rem(6)}>
                          <Text fw={500} fz={28} color="#444">
                            ${purchasePopupProducts?.oms?.[1]?.prices?.[0]?.unitPrice || "???"}
                          </Text>
                          <Text fw={400} fz={14} mb={rem(3)} color="#444">{t('Org_year')}</Text>
                        </Flex>
                      </Flex>
                      <div
                        style={{
                          borderTop: isSmallerDesktop ? (isSmallerMobile ? '1px solid #ddd' : 'none') : '1px solid #ddd',
                          borderLeft: isSmallerDesktop ? (isSmallerMobile ? 'none' : '1px solid #ddd') : 'none',
                          padding: '20px 16px',
                          height: isSmallerDesktop ? 'auto' : '262px',
                        }}
                      >
                        <Text fw={400} fz={14} color="#444">{t('All_Standard_features_plus')}</Text>
                        <ul style={{ paddingLeft: '20px' }}>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('Up_to_devices', { devices: 20 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('user_accounts', { accounts: 20 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('storage_per_organization', { storage: 15 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('days_of_data_reporting', { days: 30 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('alert_notifications_by_email', { email: 24 })}</Text>
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: isSmallerDesktop ? (isSmallerMobile ? 'column' : 'row') : 'column',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '233px',
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                      }}
                    >
                      <Flex direction="column" gap={rem(16)} style={{ padding: '20px', minWidth: isSmallerDesktop ? '260px' : 'auto', height: isSmallerDesktop ? 'auto' : '110px' }}>
                        <Text fw={500} fz={16} color="#415284">{purchasePopupProducts?.oms?.[2]?.type}
                        </Text>
                        <Flex align="flex-end" gap={rem(6)}>
                          <Text fw={500} fz={28} color="#444">
                            ${purchasePopupProducts?.oms?.[2]?.prices?.[0]?.unitPrice || 890}
                          </Text>
                          <Text fw={400} fz={14} mb={rem(3)} color="#444">Org./Year</Text>
                        </Flex>

                      </Flex>
                      <div
                        style={{
                          borderTop: isSmallerDesktop ? (isSmallerMobile ? '1px solid #ddd' : 'none') : '1px solid #ddd',
                          borderLeft: isSmallerDesktop ? (isSmallerMobile ? 'none' : '1px solid #ddd') : 'none',
                          padding: '20px 16px',
                          height: isSmallerDesktop ? 'auto' : '262px',
                        }}
                      >
                        <Text fw={400} fz={14} color="#444">{t('All_Advanced_features_plus')}</Text>
                        <ul style={{ paddingLeft: '20px' }}>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('Up_to_devices', { devices: 50 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('user_accounts', { accounts: 50 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('storage_per_organization', { storage: 50 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('year_of_data_reporting', { year: 1 })}</Text>
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        gap: '16px',
                        flexDirection: 'column',
                        minWidth: isSmallerDesktop ? '10%' : '233px',
                        backgroundColor: '#fff',
                        padding: '20px',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                        height: 'initial',
                      }}
                    >
                      <Text fw={500} fz={16} color="#415284">{t('OMS_Custom')}</Text>
                      <Text fw={500} fz={28} color="#444">{t('Custom')}</Text>
                      <div>
                        <Text fw={400} fz={14} color="#444">{t('To_explore_more_customized_packages_please_contact_us')}</Text>
                        <ul style={{ paddingLeft: '20px' }}>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('Designed_for_devices', { devices: 50 })}</Text>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
                {activeTabIndex === 1 && (
                  <div style={{ display: 'flex', gap: rem(10), alignItems: 'stretch', flexDirection: isSmallerDesktop ? 'column' : 'row', minHeight: !isSmallerDesktop ? '394px' : 'auto'  }}>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: isSmallerDesktop ? (isSmallerMobile ? 'column' : 'row') : 'column',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '365px',
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                        flex: '1',
                      }}
                    >
                      <Flex direction="column" gap={rem(16)} style={{ padding: '20px', minWidth: isSmallerDesktop ? '260px' : 'auto', height: isSmallerDesktop ? 'auto' : '110px' }}>
                        <Text fw={500} fz={16} color="#415284">{t('OSS_Standard')}</Text>
                        <Flex align="flex-end" gap={rem(6)}>
                          <Text fw={500} fz={28} color="#444">
                            Free
                          </Text>
                        </Flex>
                      </Flex>
                      <div
                        style={{
                          borderTop: isSmallerDesktop ? (isSmallerMobile ? '1px solid #ddd' : 'none') : '1px solid #ddd',
                          borderLeft: isSmallerDesktop ? (isSmallerMobile ? 'none' : '1px solid #ddd') : 'none',
                          padding: '20px 16px',
                          height: isSmallerDesktop ? 'auto' : '262px',
                        }}
                      >
                        <Text fw={400} fz={14} color="#444">{t('Whats_included')}</Text>
                        <ul style={{ paddingLeft: '20px' }}>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('cloud_storage_for_Whiteboard_creation', { storage: 100 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('participants_for_Whiteboard_collaboration', { participants: 3 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('wireless_display_casting', { split: 4 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('ai_features_trial_version')}</Text>
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: isSmallerDesktop ? (isSmallerMobile ? 'column' : 'row') : 'column',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '365px',
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                        flex: '1',
                      }}
                    >
                      <Flex direction="column" gap={rem(16)} style={{ padding: '20px', minWidth: isSmallerDesktop ? '260px' : 'auto', height: isSmallerDesktop ? 'auto' : '110px' }}>
                        <Text fw={500} fz={16} color="#415284">{t('OSS_Advanced')}</Text>
                        <Flex align="flex-end" gap={rem(6)}>
                          <Text fw={500} fz={28} color="#444">
                            ${purchasePopupProducts?.oss?.[0]?.prices?.[0]?.unitPrice}
                          </Text>
                          <Text fw={400} fz={14} mb={rem(3)} color="#444">{t('License_Year')}</Text>
                        </Flex>
                      </Flex>
                      <div
                        style={{
                          borderTop: isSmallerDesktop ? (isSmallerMobile ? '1px solid #ddd' : 'none') : '1px solid #ddd',
                          borderLeft: isSmallerDesktop ? (isSmallerMobile ? 'none' : '1px solid #ddd') : 'none',
                          padding: '20px 16px',
                          height: isSmallerDesktop ? 'auto' : '262px',
                        }}
                      >
                        <Text fw={400} fz={14} color="#444">{t('All_Standard_features_plus')}</Text>
                        <ul style={{ paddingLeft: '20px' }}>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('cloud_storage_for_Whiteboard_creation', { storage: 50 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('participants_for_Whiteboard_collaboration', { participants: 30 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('wireless_display_casting', { split: 16 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('ai_features_trial_version')}</Text>
                          </li>
                        </ul>
                      </div>
                    </div>
                    <Flex
                      direction="column"
                      gap={rem(16)}
                      style={{
                        flex: 1,
                        backgroundColor: '#fff',
                        padding: '20px',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                        height: 'initial',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '365px',
                      }}
                    >
                      <Text fw={500} fz={16} color="#415284">{t('OMS_Custom')}</Text>
                      <Text fw={500} fz={28} color="#444">{t('Custom')}</Text>
                      <div>
                        <Text fw={400} fz={14} color="#444">{t('To_explore_more_customized_packages_please_contact_us')}</Text>
                      </div>
                    </Flex>
                  </div>
                )}
                {activeTabIndex === 2 && (
                  <Flex gap={rem(10)} align="stretch">
                    <Flex
                      direction={isSmallerMobile ? 'column' : 'row'}
                      style={{
                        flex: 1,
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '740px',
                        minHeight: isSmallerDesktop ? (isSmallerMobile ? 'auto' : '307px') : '394px',
                      }}
                    >
                      <Flex direction="column" gap={rem(16)} style={{ padding: '20px', width: '100%', maxWidth: '260px' }}>
                        <Text fw={500} fz={16} color="#415284">OSS credit</Text>
                        <Flex align="flex-end" gap={rem(6)}>
                          <Text fw={500} fz={28} color="#444">
                            ${purchasePopupProducts?.ossCredit?.price || 'xxx'}
                          </Text>
                          <Text fw={400} fz={14} mb={rem(3)} color="#444">/{t('Credit')}</Text>
                        </Flex>
                      </Flex>
                      <div style={{
                        borderLeft: isSmallerMobile ? 'none' : '1px solid #ddd',
                        borderTop: isSmallerMobile ? '1px solid #ddd' : 'none',
                        padding: '20px 16px',
                        height: isSmallerDesktop ? 'auto' : '100%',
                      }}
                      >
                        <ul style={{ paddingLeft: '20px', marginTop: '0px' }}>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('Whiteboard_AI_Sticky_Notes_Creation')}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('AI_Companion_Quizzes_Creation')}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('AI_Companion_Summary_Creation')}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('AI_Companion_Chatting_and_more')}</Text>
                          </li>
                        </ul>
                      </div>
                    </Flex>
                  </Flex>
                )}
              </>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
              <OAMAnchor
                component="button"
                type="button"
                // onClick={}
                customType={OAMAnchorType.BLUE}
              >Detail features
              </OAMAnchor>
            </div>
          </div>
        </Dialog>
      </>
    ),
    [openedPopup, form, purchasePopupProducts],
  );
  return {
    body,
    open: onOpen,
    close,
  };
};

export const useT12PurchasePopup = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const euoOrderId = router?.query?.id;
  const isSmallerDesktop = useMediaQuery(`(max-width: ${em(1150)}`);
  const isSmallerMobile = useMediaQuery(`(max-width: ${em(750)}`);

  const [openedPopup, { open, close }] = useDisclosure(false);
  const [isOms, setIsOms] = useState<boolean>(false);
  const [isPackage, setIsPackage] = useState<boolean>(true);
  const [purchasePopupProducts, setPurchasePopupProducts] = useState<any>(false);

  const form = useForm({
    initialValues: {
      adminName: '',
      adminEmail: '',
    },
    validateInputOnBlur: true,
  });

  const onOpen = ({
    isOms,
    passedPurchaseProducts,
  }: {
    isOms: boolean;
    passedPurchaseProducts?: any;
  }) => {
    console.log(
      '%c popup+useT12PurchasePopup',
      'color:#BB3D00;font-family:system-ui;font-size:1rem;font-weight:bold',
      'euoid',
      euoOrderId,
      'passedPurchaseProducts',
      passedPurchaseProducts,
    );
    setIsOms(isOms);
    setPurchasePopupProducts(passedPurchaseProducts);
    close();
    open();
  };

  const handleRightClick = async () => {
  };

  const body = useMemo(
    () => (
      <>
        <Dialog
          customType={OAMDialogType.FORM}
          opened={openedPopup}
          onClose={close}
          onRightClick={handleRightClick}
          formSubmit={form.onSubmit(() => handleRightClick())}
          backgroundColor="#F2F2F2"
        >
          <button
            type="button"
            style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '20px',
              color: '#444',
              zIndex: 1000,
            }}
            onClick={close}
          >
            <DialogCloseIcon />
          </button>
          <div
            style={{
              padding: '10px',
              position: 'relative',
              margin: '0 auto',
            }}
          >
            <Text fw={700} fz={24} color="#444444" mb={rem(20)}>
              {t('Choose the plan that works for you')}
            </Text>
            {isOms ? (
              <div style={{ display: 'flex', gap: rem(10), alignItems: 'stretch', flexDirection: isSmallerDesktop ? 'column' : 'row' }}>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: isSmallerDesktop ? (isSmallerMobile ? 'column' : 'row') : 'column',
                    minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '233px',
                    backgroundColor: '#fff',
                    border: '1px solid #ddd',
                    borderRadius: '10px',
                  }}
                >
                  <Flex direction="column" gap={rem(16)} style={{ padding: '20px', minWidth: isSmallerDesktop ? '260px' : 'auto', height: isSmallerDesktop ? 'auto' : '190px' }}>
                    <Text fw={500} fz={16} color="#415284">{purchasePopupProducts?.oms?.[0]?.type}</Text>
                    <Flex align="flex-end" gap={rem(6)}>
                      <Text fw={500} fz={28} color="#444">
                        ${purchasePopupProducts?.oms?.[0]?.prices?.[0]?.unitPrice || 90}
                      </Text>
                      <Text fw={400} fz={14} mb={rem(3)} color="#444">{t('Org_year')}</Text>
                    </Flex>
                    <OAMButton
                      customType={OAMButtonType.DARK}
                      px="xl"
                      radius="xl"
                      style={{ width: '100%' }}
                      onClick={() => {
                        router.push(`/endUserOrg/purchase/${purchasePopupProducts?.oms?.[0]?.type}?euoOrderId=${euoOrderId}`);
                        close();
                      }}
                    >
                      <Text ml={4} fz={14}>{t('Buy')}</Text>
                    </OAMButton>
                  </Flex>
                  <div
                    style={{
                      borderTop: isSmallerDesktop ? (isSmallerMobile ? '1px solid #ddd' : 'none') : '1px solid #ddd',
                      borderLeft: isSmallerDesktop ? (isSmallerMobile ? 'none' : '1px solid #ddd') : 'none',
                      padding: '20px 16px',
                      height: isSmallerDesktop ? 'auto' : '262px',
                    }}
                  >
                    <Text fw={400} fz={14} color="#444">{t('Whats_included')}</Text>
                    <ul style={{ paddingLeft: '20px' }}>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('Up_to_devices', { devices: 5 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('storage_per_organization', { storage: 1 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('days_of_data_reporting', { days: 30 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('on_screen_alert_notifications', { on_screen: 24 })}</Text>
                      </li>
                    </ul>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: isSmallerDesktop ? (isSmallerMobile ? 'column' : 'row') : 'column',
                    minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '233px',
                    backgroundColor: '#fff',
                    border: '1px solid #ddd',
                    borderRadius: '10px',
                  }}
                >
                  <Flex direction="column" gap={rem(16)} style={{ padding: '20px', minWidth: isSmallerDesktop ? '260px' : 'auto', height: isSmallerDesktop ? 'auto' : '190px' }}>
                    <Text fw={500} fz={16} color="#415284">{purchasePopupProducts?.oms?.[1]?.type}</Text>
                    <Flex align="flex-end" gap={rem(6)}>
                      <Text fw={500} fz={28} color="#444">
                        ${purchasePopupProducts?.oms?.[1]?.prices?.[0]?.unitPrice || "???"}
                      </Text>
                      <Text fw={400} fz={14} mb={rem(3)} color="#444">{t('Org_year')}</Text>
                    </Flex>
                    <OAMButton
                      customType={OAMButtonType.DARK}
                      px="xl"
                      radius="xl"
                      style={{ width: '100%' }}
                      onClick={() => {
                        router.push(`/endUserOrg/purchase/${purchasePopupProducts?.oms?.[1]?.type}?euoOrderId=${euoOrderId}`);
                        close();
                      }}
                    >
                      <Text ml={4} fz={14}>{t('Buy')}</Text>
                    </OAMButton>
                    <OAMAnchor
                      component="button"
                      type="button"
                      fz={12}
                      onClick={(e) => {
                        e.preventDefault();
                        router.push(`/endUserOrg/purchase/trial?euoOrderId=${euoOrderId}`);
                        close();
                      }}
                    >
                      Try it free (90 days)
                    </OAMAnchor>
                  </Flex>
                  <div
                    style={{
                      borderTop: isSmallerDesktop ? (isSmallerMobile ? '1px solid #ddd' : 'none') : '1px solid #ddd',
                      borderLeft: isSmallerDesktop ? (isSmallerMobile ? 'none' : '1px solid #ddd') : 'none',
                      padding: '20px 16px',
                      height: isSmallerDesktop ? 'auto' : '262px',
                    }}
                  >
                    <Text fw={400} fz={14} color="#444">{t('All_Standard_features_plus')}</Text>
                    <ul style={{ paddingLeft: '20px' }}>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('Up_to_devices', { devices: 20 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('user_accounts', { accounts: 20 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('storage_per_organization', { storage: 15 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('days_of_data_reporting', { days: 30 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('alert_notifications_by_email', { email: 24 })}</Text>
                      </li>
                    </ul>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: isSmallerDesktop ? (isSmallerMobile ? 'column' : 'row') : 'column',
                    minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '233px',
                    backgroundColor: '#fff',
                    border: '1px solid #ddd',
                    borderRadius: '10px',
                  }}
                >
                  <Flex direction="column" gap={rem(16)} style={{ padding: '20px', minWidth: isSmallerDesktop ? '260px' : 'auto', height: isSmallerDesktop ? 'auto' : '190px' }}>
                    <Text fw={500} fz={16} color="#415284">{purchasePopupProducts?.oms?.[2]?.type}
                    </Text>
                    <Flex align="flex-end" gap={rem(6)}>
                      <Text fw={500} fz={28} color="#444">
                        ${purchasePopupProducts?.oms?.[2]?.prices?.[0]?.unitPrice || 890}
                      </Text>
                      <Text fw={400} fz={14} mb={rem(3)} color="#444">{t('Org_year')}</Text>
                    </Flex>
                    <OAMButton
                      customType={OAMButtonType.DARK}
                      px="xl"
                      radius="xl"
                      style={{ width: '100%' }}
                      onClick={() => {
                        router.push(`/endUserOrg/purchase/${purchasePopupProducts?.oms?.[2]?.type}?euoOrderId=${euoOrderId}`);
                        close();
                      }}
                    >
                      <Text ml={4} fz={14}>{t('Buy')}</Text>
                    </OAMButton>
                  </Flex>
                  <div
                    style={{
                      borderTop: isSmallerDesktop ? (isSmallerMobile ? '1px solid #ddd' : 'none') : '1px solid #ddd',
                      borderLeft: isSmallerDesktop ? (isSmallerMobile ? 'none' : '1px solid #ddd') : 'none',
                      padding: '20px 16px',
                      height: isSmallerDesktop ? 'auto' : '262px',
                    }}
                  >
                    <Text fw={400} fz={14} color="#444">{t('All_Advanced_features_plus')}</Text>
                    <ul style={{ paddingLeft: '20px' }}>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('Up_to_devices', { devices: 50 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('user_accounts', { accounts: 50 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('storage_per_organization', { storage: 50 })}</Text>
                      </li>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('year_of_data_reporting', { year: 1 })}</Text>
                      </li>
                    </ul>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: '16px',
                    flexDirection: 'column',
                    minWidth: isSmallerDesktop ? '10%' : '233px',
                    backgroundColor: '#fff',
                    padding: '20px',
                    border: '1px solid #ddd',
                    borderRadius: '10px',
                    height: 'initial',
                  }}
                >
                  <Text fw={500} fz={16} color="#415284">{t('OMS_Custom')}</Text>
                  <Text fw={500} fz={28} color="#444">{t('Custom')}</Text>
                  <div>
                    <Text fw={400} fz={14} color="#444">{t('To_explore_more_customized_packages_please_contact_us')}</Text>
                    <ul style={{ paddingLeft: '20px' }}>
                      <li>
                        <Text fw={400} fz={14} color="#444">{t('Designed_for_devices', { devices: 50 })}</Text>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0px', border: '1px solid #CCCCCC', borderRadius: '19px', padding: '5px', width: 'fit-content', marginBottom: '20px' }}>
                  <button
                    type="button"
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#415284',
                      borderRadius: '18px',
                      width: '95px',
                      height: '28px',
                      fontSize: '16px',
                      fontWeight: 700,
                      ...(isPackage && { backgroundColor: '#415284', color: '#fff' }),
                    }}
                    onClick={() => setIsPackage(true)}
                  >Package
                  </button>
                  <button
                    type="button"
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#415284',
                      borderRadius: '18px',
                      width: '95px',
                      height: '28px',
                      fontSize: '16px',
                      fontWeight: 700,
                      ...(!isPackage && { backgroundColor: '#415284', color: '#fff' }),
                    }}
                    onClick={() => setIsPackage(false)}
                  >Credit
                  </button>
                </div>
                {isPackage ? (
                  <div style={{ display: 'flex', gap: rem(10), alignItems: 'stretch', flexDirection: isSmallerDesktop ? 'column' : 'row' }}>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: isSmallerDesktop ? (isSmallerMobile ? 'column' : 'row') : 'column',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '365px',
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                      }}
                    >
                      <Flex direction="column" gap={rem(16)} style={{ padding: '20px', minWidth: isSmallerDesktop ? '260px' : 'auto', height: isSmallerDesktop ? 'auto' : '190px' }}>
                        <Text fw={500} fz={16} color="#415284">OSS Advanced</Text>
                        <Flex align="flex-end" gap={rem(6)}>
                          <Text fw={500} fz={28} color="#444">
                            ${purchasePopupProducts?.oss?.[0]?.prices?.[0]?.unitPrice}
                          </Text>
                          <Text fw={400} fz={14} mb={rem(3)} color="#444">{t('License_Year')}</Text>
                        </Flex>
                        <OAMButton
                          customType={OAMButtonType.DARK}
                          px="xl"
                          radius="xl"
                          style={{ width: '100%' }}
                          onClick={() => {
                            router.push(`/endUserOrg/purchase/${purchasePopupProducts?.oss?.[0]?.type}?euoOrderId=${euoOrderId}`);
                            close();
                          }}
                        >
                          <Text ml={4} fz={14}>{t('Buy')}</Text>
                        </OAMButton>
                      </Flex>
                      <div
                        style={{
                          borderTop: isSmallerDesktop ? (isSmallerMobile ? '1px solid #ddd' : 'none') : '1px solid #ddd',
                          borderLeft: isSmallerDesktop ? (isSmallerMobile ? 'none' : '1px solid #ddd') : 'none',
                          padding: '20px 16px',
                          height: isSmallerDesktop ? 'auto' : '262px',
                        }}
                      >
                        <Text fw={400} fz={14} color="#444">{t('Whats_included')}</Text>
                        <ul style={{ paddingLeft: '20px' }}>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('cloud_storage_for_Whiteboard_creation', { storage: 50 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('participants_for_Whiteboard_collaboration', { participants: 30 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('wireless_display_casting', { split: 16 })}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('ai_features_trial_version')}</Text>
                          </li>
                        </ul>
                      </div>
                    </div>
                    <Flex
                      direction="column"
                      gap={rem(16)}
                      style={{
                        flex: 1,
                        backgroundColor: '#fff',
                        padding: '20px',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                        height: 'initial',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '365px',
                      }}
                    >
                      <Text fw={500} fz={16} color="#415284">{t('OMS_Custom')}</Text>
                      <Text fw={500} fz={28} color="#444">{t('Custom')}</Text>
                      <div>
                        <Text fw={400} fz={14} color="#444">{t('To_explore_more_customized_packages_please_contact_us')}</Text>
                      </div>
                    </Flex>
                  </div>
                ) : (
                  <Flex gap={rem(10)} align="stretch">
                    <Flex
                      direction={isSmallerMobile ? 'column' : 'row'}
                      style={{
                        flex: 1,
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '10px',
                        minWidth: isSmallerDesktop ? (isSmallerMobile ? '230px' : '648px') : '740px',
                        minHeight: isSmallerDesktop ? (isSmallerMobile ? 'auto' : '307px') : '394px',
                      }}
                    >
                      <Flex direction="column" gap={rem(16)} style={{ padding: '20px', width: isSmallerMobile ? '100%' : '260px' }}>
                        <Text fw={500} fz={16} color="#415284">{t('OSS_credit')}</Text>
                        <Flex align="flex-end" gap={rem(6)}>
                          <Text fw={500} fz={28} color="#444">
                            ${purchasePopupProducts?.ossCredit?.price || 'xxx'}
                          </Text>
                          <Text fw={400} fz={14} mb={rem(3)} color="#444">/{t('Credit')}</Text>
                        </Flex>
                        <OAMButton
                          customType={OAMButtonType.DARK}
                          px="xl"
                          radius="xl"
                          style={{ width: '100%' }}
                          onClick={() => {
                            router.push(`/endUserOrg/purchase/credit?euoOrderId=${euoOrderId}`);
                            close();
                          }}
                        >
                          <Text ml={4} fz={14}>{t('Buy')}</Text>
                        </OAMButton>
                      </Flex>
                      <div style={{
                        borderLeft: isSmallerMobile ? 'none' : '1px solid #ddd',
                        borderTop: isSmallerMobile ? '1px solid #ddd' : 'none',
                        padding: '20px 16px',
                        height: isSmallerDesktop ? 'auto' : '100%',
                      }}
                      >
                        <ul style={{ paddingLeft: '20px', marginTop: '0px' }}>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('Whiteboard_AI_Sticky_Notes_Creation')}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('AI_Companion_Quizzes_Creation')}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('AI_Companion_Summary_Creation')}</Text>
                          </li>
                          <li>
                            <Text fw={400} fz={14} color="#444">{t('AI_Companion_Chatting_and_more')}</Text>
                          </li>
                        </ul>
                      </div>
                    </Flex>
                  </Flex>
                )}
              </>
            )}
            {/* <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
              <OAMAnchor
                component="button"
                type="button"
                // onClick={}
                customType={OAMAnchorType.BLACK}
              >{t('Detail_features')}
              </OAMAnchor>
            </div> */}
          </div>
        </Dialog>
      </>
    ),
    [openedPopup, form, purchasePopupProducts],
  );
  return {
    body,
    open: onOpen,
    close,
  };
};

export const useChangeSettingsEmailPopup = () => {
  const { t } = useTranslation();
  const { classes } = useStyles();
  const [_email, _setEmail] = useState<string>('');
  const [openedPopup, { open, close }] = useDisclosure(false);
  const callback = useRef<(password: string) => void>();
  const form = useForm({
    initialValues: {
      email: '',
    },
    validate: {
      email: isEmail(t('Invalid_email')),
    },
    validateInputOnBlur: true,
  });
  useEffect(() => {
    if (form.values.email) {
      form.validateField('email');
    }
  }, [form.values.email]);

  const onOpen = ({ email = '', result = (email) => console.log(email) }: Open) => {
    close();
    _setEmail(email);
    form.setFieldValue('email', email);
    callback.current = result;
    open();
  };

  const onSetup = () => {
    if (form.values.email && form.isValid()) {
      close();
      if (callback.current) {
        callback.current(form.values.email);
      }
    }
  };

  const body = useMemo(
    () => (
      <Dialog
        customType={OAMDialogType.FORM}
        opened={openedPopup}
        onClose={close}
        leftButton={t('Cancel')}
        rightButton={t('Save')}
        title={t('Email')}
        onLeftClick={close}
        onRightClick={onSetup}
        formSubmit={form.onSubmit(() => {})}
        isValid={form.isValid()}
      >
        <TextInput placeholder={`${t('Email')}`} required radius="md" mb={rem(20)} w="100%" type="email" {...form.getInputProps('email')} />
      </Dialog>
    ),
    [openedPopup, form, _email],
  );

  return {
    body,
    open: onOpen,
    close,
  };
};

export const useChangeSettingsPhonePopup = () => {
  const { t } = useTranslation();
  const { classes } = useStyles();
  const [_phone, _setPhone] = useState<string>('');
  const [openedPopup, { open, close }] = useDisclosure(false);
  const callback = useRef<(phone: string) => void>();
  const form = useForm({
    initialValues: {
      phone: '',
    },
    validate: {
      // eslint-disable-next-line consistent-return
      phone: (value) => {
        if (!value) {
          return `* ${t('Invalid')}`;
        }
        if (!/^[\d+\-()\s]+$/.test(value)) {
          return `* ${t('Invalid')}`;
        }
      },
    },
    validateInputOnBlur: ['phone'],
  });

  const onOpen = ({ phone = '', result = (phone) => console.log(phone) }: Open) => {
    close();
    _setPhone(phone);
    form.setFieldValue('phone', phone);
    callback.current = result;
    open();
  };

  const onSetup = () => {
    if (form.values.phone && form.isValid()) {
      close();
      if (callback.current) {
        callback.current(form.values.phone);
      }
    }
  };

  const body = useMemo(
    () => (
      <Dialog
        customType={OAMDialogType.FORM}
        opened={openedPopup}
        onClose={close}
        leftButton={t('Cancel')}
        rightButton={t('Save')}
        title={t('Phone_number')}
        onLeftClick={close}
        onRightClick={onSetup}
        formSubmit={form.onSubmit(() => {})}
        isValid={form.isValid()}
      >
        <TextInput placeholder="+886 2 8911 8600" required radius="md" mb={rem(20)} w="100%" {...form.getInputProps('phone')} />
      </Dialog>
    ),
    [openedPopup, form, _phone],
  );

  return {
    body,
    open: onOpen,
    close,
  };
};

export const useChangeSettingsWebLinkPopup = () => {
  const { t } = useTranslation();
  const { classes } = useStyles();
  const [_webLink, _setWebLink] = useState<string>('');
  const [openedPopup, { open, close }] = useDisclosure(false);
  const callback = useRef<(webLink: string) => void>();
  const form = useForm({
    initialValues: {
      website: '',
    },
    validate: {
      // eslint-disable-next-line consistent-return
      website: (value) => {
        if (!value) {
          return `* ${t('Invalid')}`;
        }
        if (!/^(https?:\/\/)?(?!.*[\s\u4e00-\u9fa5])(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\.[a-zA-Z]{2,})?$/.test(value)) {
          return `* ${t('Invalid')}`;
        }
      },
    },
    validateInputOnBlur: true,
  });
  useEffect(() => {
    if (form.values.website) {
      form.validateField('website');
    }
  }, [form.values.website]);

  const onOpen = ({ webLink = '', result = (webLink) => console.log(webLink) }: Open) => {
    close();
    _setWebLink(webLink);
    form.setFieldValue('website', webLink);
    callback.current = result;
    open();
  };

  const onSetup = () => {
    if (form.values.website && form.isValid()) {
      close();
      if (callback.current) {
        callback.current(form.values.website);
      }
    }
  };

  const body = useMemo(
    () => (
      <Dialog
        customType={OAMDialogType.FORM}
        opened={openedPopup}
        onClose={close}
        title={t('Web_link')}
        leftButton={t('Cancel')}
        rightButton={t('Save')}
        onLeftClick={close}
        onRightClick={onSetup}
        formSubmit={form.onSubmit(() => {})}
        isValid={form.isValid()}
      >
        <TextInput placeholder="https://" required radius="md" mb={rem(20)} w="100%" {...form.getInputProps('website')} />
      </Dialog>
    ),
    [openedPopup, form, _webLink],
  );

  return {
    body,
    open: onOpen,
    close,
  };
};

interface DownloadPopupParams {
  userRole: string;
  dateStart: string;
  dateEnd: string;
  title?: string;
  region?: string;
  copyRight?: string;
  screenshot?: string;
  presignedKey?: string;
}

interface DownloadPopupState {
  userRole: string;
  dateStart: string;
  dateEnd: string;
  title: string;
  region: string;
  copyRight: string;
  screenshot: string;
}

export const useDownloadPopup = () => {
  const { t } = useTranslation();
  const [openedPopup, { open, close }] = useDisclosure(false);
  const [downloadFormat, setDownloadFormat] = useState<string>('');
  const [params, setParams] = useState<DownloadPopupState>({
    userRole: '',
    dateStart: '',
    dateEnd: '',
    title: '',
    region: '',
    copyRight: '',
    screenshot: '',
  });

  const onOpen = ({
    userRole,
    dateStart,
    dateEnd,
    title = '',
    region = '',
    copyRight = '',
    screenshot = '',
  }: DownloadPopupParams) => {
    setParams({
      userRole,
      dateStart,
      dateEnd,
      title,
      region,
      copyRight,
      screenshot,
    });
    setDownloadFormat('');
    open();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}/${month}/${day}`;
  };

  const handleDownload = async () => {
    try {
      const downloadPromise = downloadFormat === 'pdf'
        ? (async () => {
          if (!params.screenshot) {
            throw new Error('No screenshot data available');
          }
          
          // Extract base64 data from data URL
          const base64Data = params.screenshot.split(',')[1] || params.screenshot;
          const binaryString = atob(base64Data);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          
          const fileName = `dashboard-report-${Date.now()}.png`;
          const fileType = 'image/png';
          const fileSize = bytes.length;
          const raw = localStorage.getItem('persist:oam');
          let accessToken = localStorage.getItem('access_token'); // fallback
        
          if (raw) {
            try {
              const parsed = JSON.parse(raw);
              const auth = JSON.parse(parsed.auth);
              accessToken = auth.accessToken;
            } catch (e) {
              console.error('Failed to parse access token from persist:oam', e);
            }
          }
          const customMeta = { 
            userId: accessToken,
          };
          
          // Create a blob from the screenshot data
          const blob = new Blob([bytes], { type: fileType });
          const file = new File([blob], fileName, { type: fileType });
          
          try {
            // Upload the file and get presigned URL
            const presignedRes = await generatePresignedKeyAndUploadFile({
              fileName,
              fileType,
              fileSize,
              customMeta,
              fileFolder: 'temp',
              userRole: params.userRole,
            }, file);
            
            if (!presignedRes) {
              throw new Error('Failed to upload screenshot');
            }
            
            return downloadDashboardPdf({
              userRole: params.userRole,
              title: params.title || 'Dashboard Report',
              dateRange: params.dateStart && params.dateEnd 
                ? `${formatDate(params.dateStart)} - ${formatDate(params.dateEnd)}` 
                : '',
              region: params.region || '',
              copyRight: params.copyRight || '',
              presignedKey: presignedRes?.presignedKey,
              
            });
          } catch (error) {
            console.error('Error uploading file:', error);
          }
          })()
        : downloadDashboardCsv({
            userRole: params.userRole,
            dateStart: params.dateStart,
            dateEnd: params.dateEnd,
          });

      // Handle download in background
      downloadPromise
        .then(() => {
          oamNotifications.show({
            title: t('Download_success'),
            message: t('File_has_been_downloaded'),
            autoClose: 2000,
          });
        })
        .catch((error) => {
          console.error('Download error:', error);
          oamNotifications.show({
            title: t('Download_failed'),
            message: t('Please_try_again_later'),
            color: 'red',
            autoClose: 3000,
          });
        });

    } catch (error) {
      console.error('Download initialization error:', error);
      oamNotifications.show({
        title: t('Download_failed'),
        message: t('Please_try_again_later'),
        color: 'red',
        autoClose: 3000,
      });
    }
  };

  const handleFormatChange =
    useCallback((value: string | null | React.ChangeEvent<HTMLInputElement>) => {
    if (typeof value === 'string') {
      setDownloadFormat(value);
    }
  }, []);

  const handleClose = (e?: React.MouseEvent) => {
    e?.preventDefault();
    close();
  };

  const body = useMemo(
    () => (
      <Modal
        opened={openedPopup}
        onClose={handleClose}
        title={t('Download')}
        centered
        size="340px"
        radius="8px"
        withCloseButton={false}
      >
        <div style={{ width: '100%' }}>
          <Text fw={400} fz={14} mb={8} c="#415284">
            {t('File_type')}
          </Text>
          <OAMSelect
            customType={OAMSelectType.BORDER}
            placeholder={t('Select_download_format').toString()}
            data={[
              { value: 'csv', label: 'CSV' },
              { value: 'pdf', label: 'PDF' },
            ]}
            value={downloadFormat}
            onChange={handleFormatChange}
            styles={{
              root: {
                marginBottom: '24px',
              },
            }}
            withinPortal
          />
          <Flex justify="center" gap={rem(16)}>
            <OAMButton
              customType={OAMButtonType.LIGHT_OUTLINE}
              onClick={handleClose}
              styles={{
                root: {
                  maxWidth: rem(150),
                  paddingLeft: rem(20),
                  paddingRight: rem(20),
                },
              }}
            >
              {t('Cancel')}
            </OAMButton>
            <OAMButton
              customType={OAMButtonType.DARK}
              onClick={handleDownload}
              disabled={!downloadFormat}
              styles={{
                root: {
                  maxWidth: rem(150),
                  paddingLeft: rem(20),
                  paddingRight: rem(20),
                },
              }}
            >
              {t('Download')}
            </OAMButton>
          </Flex>
        </div>
      </Modal>
    ),
    [openedPopup, downloadFormat, handleFormatChange],
  );

  return {
    body,
    open: onOpen,
    close,
  };
};


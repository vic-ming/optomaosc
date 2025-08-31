import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Modal, PasswordInput, rem, Text, createStyles, SelectItem,  Flex,  em,  Box, } from '@mantine/core';
import { DefaultTFuncReturn } from 'i18next';
import { useTranslation } from 'react-i18next';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import { DialogCloseIcon } from './base/icon';

import {
  isNotEmpty,
  isEmail,
  hasLength,
  matches,
  matchesField,
  useForm,
  UseFormReturnType,
} from '@mantine/form';
import TextInput from './base/TextInput';
import Select from './base/Select';
import Dialog, { OAMDialogType } from './dialog';
import {
  OrganizationPayload,
  useUpdateOrganizationMutation,
  useChangePasswordMutation,
  useLazyGetTransferrableOrganizationUsersQuery,
} from '../store/services';
import { useSelector } from '../store';
import { selectAccount } from '../store/slices';
import { Validator, chainValidator } from '../utils/validator';
import { LocationInput } from './input/Location';
import { StateInput } from './input/State';
import { PasswordHideIcon as Hide, PasswordShowIcon as Show } from './base/icon';
import { oamNotifications, oamNotificationsShowUntil } from './base/Notifications';
import { CustomLoader, LOADING_TEXT_WIDTH } from './customLoader';
import { OAMButtonType } from './base/Button';
import OAMAnchor, { OAMAnchorType } from '@optoma/shared/components/base/Anchor';
import OAMButton from '@optoma/shared/components/base/Button';

export interface Open {
  tit?: DefaultTFuncReturn | JSX.Element;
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
  leftBtnType?: OAMButtonType;
  rightBtnType?: OAMButtonType;
}

function useChainValidator() {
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
  const [title, setTitle] = React.useState<DefaultTFuncReturn | JSX.Element>('');
  const [rightButton, setRightButton] = React.useState<DefaultTFuncReturn>('');
  const [rightBtnType, setRightBtnType] = React.useState<OAMButtonType>(OAMButtonType.DARK);
  const [leftButton, setLeftButton] = React.useState<DefaultTFuncReturn>();
  const [leftBtnType, setLeftBtnType] = React.useState<OAMButtonType>(OAMButtonType.LIGHT_OUTLINE);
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
    rightBtnType = OAMButtonType.DARK,
    leftBtn,
    leftBtnClick,
    leftBtnType = OAMButtonType.LIGHT_OUTLINE,
  }: Open) => {
    close();
    setRightButton(rightBtn);
    rightButtonFun.current = rightBtnClick;
    setLeftButton(leftBtn);
    leftButtonFun.current = leftBtnClick;
    setTitle(tit);
    setMessage(msg);
    setLeftBtnType(leftBtnType);
    setRightBtnType(rightBtnType);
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
        leftButtonType={leftBtnType}
        rightButton={rightButton}
        rightButtonType={rightBtnType}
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
  const [openedPopup, { open, close }] = useDisclosure(false);
  const resultFun = useRef<(password: string) => void>();
  const cancelFun = useRef<() => void>();
  const [updateOrganization, changeLocationStatus] = useUpdateOrganizationMutation();
  const [initialCountry, setInitialCountry] = useState(''); //save initial country
  const form = useForm({
    initialValues: {
      type: '',
      othersName: '',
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
    result = (password: string) => console.log(password),
    cancel = () => {},
    form: formValues,
  }: Open) => {
    close();
    resultFun.current = result;
    cancelFun.current = cancel;
    if (formValues) {
      form.setValues(formValues.values);
      setInitialCountry(formValues.values.country || '');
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

      const { country, city, state, address } = form.values as OrganizationPayload;

      const result = await updateOrganization({
        updateTarget: 2,
        country,
        city,
        state,
        address,
      }).unwrap();

      if (result) {
        close();
        if (country !== initialCountry) {
          window.location.reload();
        }
      }
    } catch (error: any) {
      if (error.status === 400 && error.data.message) {
        // TODO i18n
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
          <LocationInput
            required
            data-autofocus
            radius="md"
            mb={rem(10)}
            w="100%"
            {...form.getInputProps('country')}
            onChange={(v) => {
              form.setFieldValue('state', '');
              form.getInputProps('country').onChange(v);
            }}
          />
          <StateInput
            // required
            location={form.values.country}
            data-autofocus
            radius="md"
            mb={rem(10)}
            w="100%"
            {...form.getInputProps('state')}
          />
          <TextInput
            // required
            placeholder={t('City').toString()}
            radius="md"
            mb={rem(10)}
            w="100%"
            {...form.getInputProps('city')}
          />
          <TextInput
            // required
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
  const [messageOpened, { open: messageOpen, close: messageClose }] = useDisclosure(false);
  const [openedPopup, { open, close }] = useDisclosure(false);
  const resultFun = useRef<(password: string) => void>();
  const cancelFun = useRef<() => void>();
  const [changePassword, changePassWordStatus] = useChangePasswordMutation();
  const { newPasswordValidator } = useChainValidator();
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
  const handleBacktoLogin = () => {
    messageClose();
    resultFun.current && resultFun.current(form.values.newPassword);
    form.reset();
  };

  const handleRightClick = async () => {
    try {
      if (form.validate().hasErrors) return;

      const { oldPassword, newPassword } = form.values;
      const result = await changePassword({ oldPassword, newPassword }).unwrap();

      if (result) {
        close();
        messageOpen();
      }
    } catch (error: any) {
      if (error.status === 400 && error.data.message) {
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
        >
          <PasswordInput
            required
            data-autofocus
            placeholder={t('Current_password').toString()}
            radius="md"
            mb={rem(10)}
            w="100%"
            h={rem(56)}
            {...form.getInputProps('oldPassword')}
            visibilityToggleIcon={({ reveal, size }: { reveal: boolean; size: number | string }) =>
              reveal ? <Hide /> : <Show />
            }
          />
          <PasswordInput
            required
            data-autofocus
            placeholder={t('New_password').toString()}
            radius="md"
            mb={rem(10)}
            w="100%"
            h={rem(56)}
            {...form.getInputProps('newPassword')}
            visibilityToggleIcon={({ reveal, size }: { reveal: boolean; size: number | string }) =>
              reveal ? <Hide /> : <Show />
            }
          />
          <PasswordInput
            required
            placeholder={t('Confirm_new_password').toString()}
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
        <Dialog
          customType={OAMDialogType.FORM}
          opened={messageOpened}
          onClose={messageClose}
          title={t('Password_changed')}
          message={t('You_can_login_with_new_password_now')}
          leftButton={t('Back_to_login')}
          onLeftClick={handleBacktoLogin}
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
  const [title, setTitle] = React.useState<DefaultTFuncReturn | JSX.Element>('');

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
        // ?? withCloseButton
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

  const [getTransferrableUsers] = useLazyGetTransferrableOrganizationUsersQuery();

  const getUsableTransferrableUsers = useCallback(async () => {
    setCandidates([]);
    const response = await getTransferrableUsers({ omsRole: ['admin'] }, true);
    if ('error' in response) {
      return [];
    }
    const options = response
      .data!.data.data.filter((user) => !candidateBlacklist.has(user.id) && !!user.emailConfirm)
      .map((user) => ({
        value: user.accountId, //fix #Mantis-20915 modify solution_accountId to transfer
        label: user.name,
      }));
    setCandidates(options);
    return options;
  }, [getTransferrableUsers, candidateBlacklist]);

  return {
    transferrableUsers: candidates,
    getUsableTransferrableUsers,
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
  const { transferrableUsers, getUsableTransferrableUsers } =
    useUsableTransferrableUsers(userBlacklist);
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
    const options = await getUsableTransferrableUsers();
    if (!options || options.length < 1) {
      return;
    }
    setUserValue(options[0].value);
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
          rightButton={transferrableUsers.length > 0 ? t('Transfer') : undefined}
          onLeftClick={onCancel}
          onRightClick={onTransfer}
          formSubmit={(event) => event.preventDefault()}
        >
          <Text>{t('OMS_data_can_only_be_transferred')}</Text>
          <br />
          <Select
            label={t('Transfer_to')}
            placeholder={'Pick value' as string}
            value={userValue || ''}
            data={transferrableUsers}
            disabled={!userValue || transferrableUsers.length < 1}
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
    [openedPopup, emailPopupOpened, transferPopupOpened, userValue, transferrableUsers, message],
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
  const okFun = useRef<(...args: any[]) => void>();
  const cancelFun = useRef<() => void>();

  const [userBlacklist, setUserBlacklist] = useState<Set<string>>(new Set<string>());
  const { transferrableUsers, getUsableTransferrableUsers } =
    useUsableTransferrableUsers(userBlacklist);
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
    const options = await getUsableTransferrableUsers();
    if (!options || options.length < 1) {
      return;
    }
    setUserValue(options[0].value);
  };

  const onTransfer = () => {
    transferPopupActions.close();
    okFun.current && okFun.current(userValue);
    oamNotifications.show({
      title: t('Role_changed'),
    });
  };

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
          rightButton={transferrableUsers.length > 0 ? t('Transfer') : undefined}
          onLeftClick={onCancel}
          onRightClick={onTransfer}
          formSubmit={(event) => event.preventDefault()}
        >
          <Text>{t('OMS_data_can_only_be_transferred')}</Text>
          <br />
          <Select
            label={t('Transfer_to')}
            placeholder={'Pick value' as string}
            data={transferrableUsers}
            dropdownPosition="bottom"
            disabled={!userValue || transferrableUsers.length < 1}
            value={userValue || ''}
            onChange={(value) => {
              setUserValue(value as string);
            }}
            withinPortal
            autoMaxItems
          />
        </Dialog>
      </>
    ),
    [openedPopup, transferPopupOpened, userValue, transferrableUsers],
  );
  return {
    body,
    open: onOpen,
    close: closeAll,
  };
};

export const useT3PurchasePopup = () => {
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
      '%c popup+useT3PurchasePopup',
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
                        router.push(`/license/purchase/${purchasePopupProducts?.oms?.[0]?.type}`);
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
                        router.push(`/license/purchase/${purchasePopupProducts?.oms?.[1]?.type}`);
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
                        router.push(`/license/purchase/trial`);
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
                        router.push(`/license/purchase/${purchasePopupProducts?.oms?.[2]?.type}`);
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
                            router.push(`/license/purchase/${purchasePopupProducts?.oss?.[0]?.type}`);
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
                      <Flex direction="column" gap={rem(16)} style={{ padding: '20px', width: '100%' }}>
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
                            router.push(`/license/purchase/credit`);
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
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
              <OAMAnchor
                component="button"
                type="button"
                // onClick={}
                customType={OAMAnchorType.BLACK}
              >{t('Detail_features')}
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
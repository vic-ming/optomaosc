import React, { FormEvent, useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createStyles,
  Textarea,
  Text,
  rem,
  Container,
  useMantineTheme,
  em,
  getBreakpointValue,
  Loader,
  Card,
  Flex,
} from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';
import { useForm, isEmail } from '@mantine/form';
import { useMediaQuery } from '@mantine/hooks';
import { useRouter } from 'next/router';
import useValidator from '@optoma/shared/hooks/useValidator';
import OAMAnchor from '@optoma/shared/components/base/Anchor';
import { oamNotifications } from '@optoma/shared/components/base/Notifications';
import { useSelector } from '@optoma/shared/store';
import OAMTextInput from '@optoma/shared/components/base/TextInput';
import OAMButton, { OAMButtonType } from '@optoma/shared/components/base/Button';
import {
  useGetUserListQuery,
  usePostAddUserMutation,
  useUpdateAddUserMutation,
} from '@optoma/shared/store/services/userLevelService';
import { usePopup } from '@optoma/shared/providers/popupProvider';
import { selectUserRole } from '@optoma/shared/store/slices';

const useStyles = createStyles((theme) => ({
  container: {
    margin: '0',
    maxWidth: rem(718),
    borderRadius: rem(6),
    padding: rem(30),
    border: '1px solid #CCCCCC',
    [theme.fn.smallerThan('1024')]: {
      flexDirection: 'column',
      justifyContent: 'start',
      display: 'flex',
      width: '100%',
      margin: '0 auto',
    },
    [theme.fn.smallerThan('768')]: {
      border: 'none',
      padding: '0',
    },
  },
  containerData: {
    alignItems: 'flex-start',
    justifyContent: 'left',
    [theme.fn.smallerThan('1024')]: {
      margin: 0,
      borderRight: 0,
      width: '100%',
      maxWidth: '100%',
    },
    [theme.fn.smallerThan('768')]: {
      position: 'static',
      width: 'inherit',
      left: 0,
    },
  },

  title: {
    marginBottom: rem(20),
    color: 'var(--b-2-b-primary-primary-415284, #415284)',
    fontFeatureSettings: 'clig off, liga off',
    fontSize: rem(18),
    fontWeight: 500,
    marginTop: rem(16),
    [theme.fn.smallerThan('1024')]: {
      marginLeft: 0,
    },
  },

  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gridColumnGap: rem(20),
    [theme.fn.smallerThan('768')]: {
      display: 'flex',
      flexDirection: 'column',
      width: 'inherit',
    },
  },
  label: {
    color: '#415284',
    fontSize: rem(14),
    fontWeight: 400,
    marginBottom: rem(8),
  },
  text: {
    color: '#444444',
    fontSize: rem(14),
    fontWeight: 400,
  },
  btnBottom: {
    width: '100%',
    backgroundColor: '#fff',
    padding: rem(20),
    position: 'absolute',
    bottom: 0,
    right: 0,
    display: 'flex',
    gap: rem(1),
    textAlign: 'center',
    justifyContent: 'flex-end',
  },
}));

const EditUser = ({ userInfo, channelPartnerId }:any) => {
  const router = useRouter();
  const { id } = router.query;
  const { t, i18n } = useTranslation();
  const { classes } = useStyles();
  const { validateUsername } = useValidator();
  const form = useForm({
    initialValues: {
      name: '',
      email: '',
      comment: '',
    },
    validate: {
      name: validateUsername,
      email: isEmail(t('Invalid_email')),
    },
  });

  const {
    data: userList,
    isSuccess: isUserListSuccess,
    isLoading: isUserListLoading,
  } = useGetUserListQuery({
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    console.log('userList?.data', userList?.data);
    if (id === 'add') return;
    if (!isUserListSuccess || !userList?.data) return;
    const user = userList?.data.filter((item: any) => item.id === Number(id))[0];
    console.log('user', user);
    form.setFieldValue('name', user?.name || '');
    form.setFieldValue('email', user?.email || '');
    form.setFieldValue('comment', user?.comment || '');
  }, [userList, isUserListSuccess]);

  const userRole = useSelector(selectUserRole);

  const [updateUser] = useUpdateAddUserMutation();
  const [addUser] = usePostAddUserMutation();
  const userAddMutation = async () => {
    if (id === 'add') {
      try {
        const response = await addUser({
          body: {
            name: form.values.name,
            email: form.values.email,
            comment: form.values.comment,
          },
        }).unwrap();

        if (response?.statusCode === 200 || response?.statusCode === 201) {
          router.push({ pathname: '/userLevel' });
          oamNotifications.show({
            title: t('User added'),
          });
        }
      } catch (err) {
        console.error('Failed to add user:', err);
      }
    } else {
      try {
        const response = await updateUser({
          id,
          body: {
            name: form.values.name,
            email: form.values.email,
            comment: form.values.comment,
          },
        }).unwrap();

        if (response?.statusCode === 200 || response?.statusCode === 201) {
          router.push({ pathname: '/userLevel' });
          oamNotifications.show({
            title: t('User updated'),
          });
        }
      } catch (err) {
        console.error('Failed to update profile:', err);
      }
    }
  };

  const handleSubmit = async () => {
    try {
      if (form.validate().hasErrors) {
        return;
      }
      userAddMutation();
    } catch (error: any) {
      if ((error as any).status === 409) {
        form.setFieldError('email', error.data.message);
      }
    }
  };

  const layout = (
    <form>
      <div className={classes.container}>
        <div className={classes.containerData}>
          <div className={classes.gridContainer}>
            <OAMTextInput
              label={t('Username')}
              required
              onBlurCapture={() => form.validate()}
              {...form.getInputProps('name')}
            />
            <OAMTextInput
              label={t('Email')}
              disabled={id !== 'add'}
              required
              onBlurCapture={() => form.validate()}
              {...form.getInputProps('email')}
            />
          </div>
          <Textarea
            styles={{
              label: {
                color: 'var(--b-2-b-primary-primary-415284, #415284)',
                marginBottom: rem(7),
                fontWeight: 400,
              },
            }}
            label={t('Comment')}
            placeholder=""
            {...form.getInputProps('comment')}
          />
        </div>
      </div>
    </form>
  );

  return (
    <Container fluid px="lg" pb={60}>
      <Text className={classes.title}>
        <a href="/userLevel" style={{ color: '#444444', fontWeight: 400 }}>{t('User Level')}</a> / {id === 'add' ? t('Add User') : t(' Edit User')}
      </Text>
      <Card.Section className={classes.title}>
        <Text> {id === 'add' ? t('Add_user') : t('Edit_user')}</Text>
      </Card.Section>
      {layout}
      <div className={classes.btnBottom}>
        <OAMButton
          customType={OAMButtonType.LIGHT_OUTLINE}
          mr="md"
          radius="xl"
          onClick={() => router.push('/userLevel')}
        >
          {t('Cancel')}
        </OAMButton>
        <OAMButton
          customType={OAMButtonType.DARK}
          // type="submit"
          onClick={handleSubmit}
          px="xl"
          radius="xl"
          // disabled={!isCompleted || !form.values.terms}
        >
          {/* {createStatus.isLoading ? <Loader size="sm" color="gray" /> : <>{t('Save')}</>} */}
          {t('Save')}
        </OAMButton>
      </div>
    </Container>
  );
};

export default EditUser;

EditUser.requireAuth = true;

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/router';
import jwtDecode from 'jwt-decode';
import { useDispatch, useSelector } from '../store';
import {
  selectAccessToken,
  selectAccount,
  selectHasRedirect,
  selectRedirectUrl,
  selectUserRole,
} from '../store/slices';
import { DecodeToken } from '../utils/types';
import { OAMRole, Role } from '../utils/role';
import { useLazyGetUserInfoQuery, usePassportQRCodeMutation } from '../store/services';
import { clearAuthInfo } from '../store/actions';

// Define the type for your JWT context value
type JWTContextType = Omit<
  DecodeToken,
  'exp' | 'iat' | 'jti' | 'name' | 'owner' | 'service' | 'uuid'
>;

const defaultValue = {
  accountId: '',
  email: '',
  oamRole: Role.OAM_ROLE_OWNER as OAMRole,
  isInitialProfile: true,
  meta: {},
};

const JWTContext = createContext<JWTContextType>(defaultValue);

export const JWTProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { pathname, query } = router;
  const [jwtInfo, setJwtInfo] = useState<JWTContextType>(defaultValue);
  const token = useSelector(selectAccessToken);
  const hasRedirect = useSelector(selectHasRedirect);
  const account = useSelector(selectAccount);
  const [passportQRCode] = usePassportQRCodeMutation();
  const userRole = useSelector(selectUserRole);
  const [getUserInfoQuery, getUserStatus] = useLazyGetUserInfoQuery();
  const handlePassportQRCode = async (qrcode: string) => {
    await passportQRCode({
      qrcode,
    }).unwrap();
  };

  useEffect(() => {
    if (
      !Array.isArray(query.pathname) &&
      query.pathname !== 'account' &&
      query?.status !== 'success' && // if sso login success, status=success
      query?.deleteAccount === 'true'
    ) {
      dispatch(clearAuthInfo());
      router.replace({ pathname: '/auth/signIn', query });
    }
  }, [query?.deleteAccount]);

  useEffect(() => {
    if (token) {
      const { isInitialProfile }: DecodeToken = jwtDecode(token);
      if (
        typeof query?.qrcode === 'string' &&
        pathname === '/auth/signIn' &&
        query?.qrcode &&
        isInitialProfile
      ) {
        try {
          handlePassportQRCode(`${query?.qrcode}`);
          delete query?.qrcode;
          const pathname = '/dashboard';
          router.replace({ pathname, query });
        } catch (err) {
          router.replace({ pathname: '/auth/signIn' });
        }
      }
    }
  }, [query?.qrcode]);

  useEffect(() => {
    if (token) {
      const { accountId, email, isInitialProfile, meta }: DecodeToken = jwtDecode(token);
      // If we're already on signUpThirdParty page or dashboard, don't redirect
      if (['/auth/signUpThirdParty', '/dashboard'].includes(pathname)) {
        return;
      }

      // If we're on signIn page and have a token, handle special redirects
      if (!Array.isArray(pathname) && !query?.deleteAccount && token && account.id) {
        if (!hasRedirect) {
          if (isInitialProfile) {
          
            getUserInfoQuery({ userRole })
              .unwrap()
              .then((res) => {
                const pathname = '/dashboard';
                delete query?.qrcode;

                const isRedirectToNewAgreement =
                  res.data &&
                  res.data.organization.latestInfoDto?.hasAgreedToTerms !== true &&
                  router.query.isnineentrance !== 'true';

                if (isRedirectToNewAgreement) {
                  router.replace(
                    { pathname: '/newAgreement', query: { redirectTo: pathname } },
                    '/newAgreement',
                  );
                } else {
                  router.replace({ pathname, query });
                }
              })
              .catch((err) => {
                console.error('Error fetching user info:', err);
                // On error, stay on current page
              });
          }
        }
      }
    }
  }, [token, account]);

  return <JWTContext.Provider value={jwtInfo}>{children}</JWTContext.Provider>;
};

export const useJWTContext = () => {
  const context = useContext(JWTContext);
  if (context === undefined) {
    return {
      accountId: '',
      email: '',
      oamRole: Role.OAM_ROLE_USER,
      isInitialProfile: null,
      meta: { isPrivateEmail: false },
    };
  }
  return context;
};

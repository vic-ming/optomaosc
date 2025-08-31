export interface LoginResponse {
  version: string;
  statusCode: number;
  message: string;
  data: {
    userRole: string;
    requiresTwoFactor: boolean;
    twoFactorTemporaryToken: string | null;
    accessToken: string;
    refreshToken: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Verify2FARequest {
  twoFactorTemporaryToken: string;
  code: string;
  rememberDevice: boolean;
}

export interface Verify2FAResponse {
  version: string;
  statusCode: number;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    userRole: string;
  };
} 
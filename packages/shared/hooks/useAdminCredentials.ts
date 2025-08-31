import { useCallback } from 'react';

type AdminCredentials = {
  email: string;
  password: string;
};

export function useAdminCredentials() {
  const getAdminCredentials = useCallback((type: 'T1' | 'T2'): AdminCredentials | null => {
    if (type === 'T1') {
      const t1Accounts: AdminCredentials[] = [
        { email: 'adminT1OPAM@example.com', password: 'adminT1!' },
        { email: 'adminT1EMEA@example.com', password: 'adminT1!' },
        { email: 'adminT1OPC@example.com', password: 'adminT1!' },
        { email: 'adminT1AP@example.com', password: 'adminT1!' }
      ];
      const randomIndex = Math.floor(Math.random() * t1Accounts.length);
      return t1Accounts[randomIndex];
    }

    if (type === 'T2') {
      const t2Accounts: AdminCredentials[] = [
        { email: 'adminT2admin@example.com', password: 'adminT2!' },
        { email: 'adminT2PowerUser@example.com', password: 'adminT2!' },
      ];
      const randomIndex = Math.floor(Math.random() * t2Accounts.length);
      return t2Accounts[randomIndex];
    }
    if (type === 'T3') {
        const t3Accounts: AdminCredentials[] = [
          { email: 'adminT3_1@example.com', password: 'adminT3!' },
          { email: 'adminT3_2@example.com', password: 'adminT3!' },
        ];
        const randomIndex = Math.floor(Math.random() * t3Accounts.length);
        return t3Accounts[randomIndex];
      }

    return null;
  }, []);

  const setupKeyboardShortcuts = useCallback((form: any) => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && e.code === 'Digit1') {
        const creds = getAdminCredentials('T1');
        if (creds) {
          form.setValues(creds);
        }
      }

      if (e.ctrlKey && e.altKey && e.code === 'Digit2') {
        const creds = getAdminCredentials('T2');
        if (creds) {
          form.setValues(creds);
        }
      }
      if (e.ctrlKey && e.altKey && e.code === 'Digit3') {
        const creds = getAdminCredentials('T3');
        if (creds) {
          form.setValues(creds);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [getAdminCredentials]);

  return {
    getAdminCredentials,
    setupKeyboardShortcuts
  };
}

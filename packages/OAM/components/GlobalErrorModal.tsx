import React, { createContext, useContext, useState } from 'react';

interface GlobalErrorModalContextType {
  showErrorModal: (options: {
    showTitle?: boolean;
    title?: string;
    message: string;
    onOk?: () => void;
  }) => void;
  hide: () => void;
}

const GlobalErrorModalContext = createContext<GlobalErrorModalContextType>({
  showErrorModal: () => {},
  hide: () => {},
});

export function useGlobalErrorModal() {
  return useContext(GlobalErrorModalContext);
}

export function GlobalErrorModalProvider({ children }: { children: React.ReactNode }) {
  const [modal, setModal] = useState<{
    open: boolean;
    message: string;
    showTitle: boolean;
    title: string;
    onOk?:() => void;
  } | null>(null);

  const showErrorModal = (
    options: { showTitle?: boolean; title?: string; message: string; onOk?: () => void },
  ) => {
    setModal({
      open: true,
      message: options.message,
      showTitle: options.showTitle ? options.showTitle : false,
      title: options.title || 'Error',
      onOk: options.onOk,
    });
  };
  const hide = () => setModal({ open: false, message: '', showTitle: false, title: 'Error' });

  const handleOk = () => {
    if (modal?.onOk) {
      modal.onOk();
    }
    hide();
  };

  return (
    <GlobalErrorModalContext.Provider value={{ showErrorModal, hide }}>
      {children}
      {modal?.open && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 12,
            padding: 32,
            minWidth: 320,
            boxShadow: '0 2px 16px #0002',
            maxWidth: 400,
          }}>
            {modal.showTitle && (
              <div style={{ fontWeight: 600, fontSize: 20, marginBottom: 16 }}>{modal.title}</div>
            )}
            <div style={{ marginBottom: 24 }}>{modal.message}</div>
            <div style={{ textAlign: 'right' }}>
              <button
                style={{
                  border: '1px solid #bbb',
                  borderRadius: 6,
                  padding: '6px 24px',
                  background: '#fff',
                  cursor: 'pointer',
                }}
                onClick={handleOk}
                type="button"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </GlobalErrorModalContext.Provider>
  );
}
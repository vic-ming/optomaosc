import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { createStyles } from '@mantine/core';
import type { MantineTheme } from '@mantine/core';

const useStyles = createStyles((theme: MantineTheme) => ({
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  content: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.md,
    maxWidth: '90%',
    maxHeight: '90%',
    overflow: 'auto',
    padding: theme.spacing.lg,
  },
}));

type OverlayContextType = {
  showOverlay: (content: ReactNode, options?: { closeOnClickOutside?: boolean }) => void;
  hideOverlay: () => void;
};

type GlobalOverlayProviderProps = {
  children: ReactNode;
  onInit?: (overlay: OverlayContextType) => void;
};

const GlobalOverlayContext = createContext<OverlayContextType>({
  showOverlay: () => {},
  hideOverlay: () => {},
});

export function GlobalOverlayProvider({ children, onInit }: GlobalOverlayProviderProps) {
  const { classes } = useStyles();
  const [isVisible, setIsVisible] = useState(false);
  const [content, setContent] = useState<ReactNode>(null);
  const [closeOnClickOutside, setCloseOnClickOutside] = useState(true);

  const showOverlay = useCallback((newContent: ReactNode, options: { closeOnClickOutside?: boolean } = { closeOnClickOutside: true }) => {
    setContent(newContent);
    setCloseOnClickOutside(options.closeOnClickOutside ?? true);
    setIsVisible(true);
    document.body.style.overflow = 'hidden';
  }, []);

  const hideOverlay = useCallback(() => {
    setIsVisible(false);
    setContent(null);
    document.body.style.overflow = '';
  }, []);

  // Initialize global overlay reference
  useEffect(() => {
    const overlay = { showOverlay, hideOverlay };
    setGlobalOverlay(overlay);
    if (onInit) {
      onInit(overlay);
    }
  }, [showOverlay, hideOverlay, onInit]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (closeOnClickOutside && e.target === e.currentTarget) {
      hideOverlay();
    }
  };

  return (
    <GlobalOverlayContext.Provider value={{ showOverlay, hideOverlay }}>
      {children}
      {isVisible && (
        <div className={classes.overlay} onClick={handleOverlayClick}>
          <div className={classes.content} onClick={(e) => e.stopPropagation()}>
            {content}
          </div>
        </div>
      )}
    </GlobalOverlayContext.Provider>
  );
}

export function useGlobalOverlay() {
  return useContext(GlobalOverlayContext);
}

// Global function to show overlay from anywhere
let globalOverlay: OverlayContextType | null = null;

export function setGlobalOverlay(overlay: OverlayContextType) {
  globalOverlay = overlay;
}

export function showGlobalOverlay(content: ReactNode, options?: { closeOnClickOutside?: boolean }) {
  if (globalOverlay) {
    globalOverlay.showOverlay(content, options);
  } else {
    console.warn('GlobalOverlay not initialized');
  }
}

export function hideGlobalOverlay() {
  if (globalOverlay) {
    globalOverlay.hideOverlay();
  } else {
    console.warn('GlobalOverlay not initialized');
  }
}

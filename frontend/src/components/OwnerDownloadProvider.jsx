import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { downloadResumeForOwner } from '../resumeApi.js';
import OwnerPasswordDialog from './OwnerPasswordDialog.jsx';

const OwnerDownloadContext = createContext(null);

/**
 * Single, app-wide owner-password prompt for the résumé download.
 * Any descendant can call `openOwnerDownload(triggerElement)`; the element
 * (usually the clicked button) receives focus again when the prompt closes.
 */
export function useOwnerDownload() {
  const context = useContext(OwnerDownloadContext);
  if (!context) throw new Error('useOwnerDownload must be used inside <OwnerDownloadProvider>.');
  return context;
}

export default function OwnerDownloadProvider({ children }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);

  const openOwnerDownload = useCallback((trigger = null) => {
    triggerRef.current = trigger?.isConnected ? trigger : null;
    setOpen(true);
  }, []);

  const closeOwnerDownload = useCallback(() => setOpen(false), []);

  const handleSubmit = useCallback(
    (password) => downloadResumeForOwner(password),
    [],
  );

  return (
    <OwnerDownloadContext.Provider value={openOwnerDownload}>
      {children}
      <OwnerPasswordDialog
        open={open}
        onClose={closeOwnerDownload}
        onSubmit={handleSubmit}
        triggerRef={triggerRef}
      />
    </OwnerDownloadContext.Provider>
  );
}

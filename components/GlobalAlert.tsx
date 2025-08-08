import React from 'react';
import { useGlobalAlert } from '../hooks/useAlert';
import { CustomAlert, ToastAlert } from './CustomAlert';

export function GlobalAlert() {
  const {
    alertVisible,
    alertConfig,
    toastVisible,
    toastConfig,
    hideAlert,
    hideToast,
  } = useGlobalAlert();

  return (
    <>
      {/* Global Alert Modal */}
      {alertConfig && (
        <CustomAlert
          visible={alertVisible}
          title={alertConfig.title}
          message={alertConfig.message}
          type={alertConfig.type}
          severity={alertConfig.severity}
          errorType={alertConfig.errorType}
          buttons={alertConfig.buttons}
          onDismiss={hideAlert}
          autoDismiss={alertConfig.autoDismiss}
          autoDismissDelay={alertConfig.autoDismissDelay}
          showIcon={alertConfig.showIcon}
          showCloseButton={alertConfig.showCloseButton}
        />
      )}

      {/* Global Toast */}
      {toastConfig && (
        <ToastAlert
          visible={toastVisible}
          message={toastConfig.message}
          type={toastConfig.type}
          autoDismiss={toastConfig.autoDismiss}
          autoDismissDelay={toastConfig.autoDismissDelay}
          onDismiss={hideToast}
        />
      )}
    </>
  );
} 
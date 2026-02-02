import { useState, useEffect, useCallback } from 'react';

export interface NotificationPermissionState {
  permission: NotificationPermission;
  isSupported: boolean;
  isLoading: boolean;
}

export interface UseNotificationsReturn {
  permission: NotificationPermission;
  isSupported: boolean;
  isLoading: boolean;
  requestPermission: () => Promise<NotificationPermission>;
  sendNotification: (title: string, options?: NotificationOptions) => void;
}

export function useNotifications(): UseNotificationsReturn {
  const [state, setState] = useState<NotificationPermissionState>({
    permission: 'default',
    isSupported: false,
    isLoading: true,
  });

  useEffect(() => {
    // Check if Notification API is supported
    const isSupported = 'Notification' in window;
    
    setState({
      permission: isSupported ? Notification.permission : 'denied',
      isSupported,
      isLoading: false,
    });
  }, []);

  const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
    if (!state.isSupported) {
      console.warn('Notifications are not supported in this browser');
      return 'denied';
    }

    try {
      const permission = await Notification.requestPermission();
      setState(prev => ({ ...prev, permission }));
      return permission;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return 'denied';
    }
  }, [state.isSupported]);

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (!state.isSupported) {
      console.warn('Notifications are not supported in this browser');
      return;
    }

    if (state.permission !== 'granted') {
      console.warn('Notification permission not granted');
      return;
    }

    try {
      const notification = new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options,
      });

      // Auto close after 5 seconds
      setTimeout(() => notification.close(), 5000);

      // Handle click
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }, [state.isSupported, state.permission]);

  return {
    permission: state.permission,
    isSupported: state.isSupported,
    isLoading: state.isLoading,
    requestPermission,
    sendNotification,
  };
}

export default useNotifications;

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useNotifications } from '@/hooks/use-notifications';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface TargetDeadlineInfo {
  id: number;
  name: string;
  deadline: string;
  daysLeft: number;
}

interface NotificationContextType {
  permission: NotificationPermission;
  isSupported: boolean;
  isEnabled: boolean;
  requestPermission: () => Promise<void>;
  sendBrowserNotification: (title: string, body?: string, options?: NotificationOptions) => void;
  notifyIncomeAdded: (source: string, amount: number) => void;
  notifyExpenseAdded: (description: string, amount: number) => void;
  notifyTargetProgress: (name: string, percentage: number) => void;
  notifyTargetAchieved: (name: string) => void;
  notifyDeadlineApproaching: (name: string, daysLeft: number) => void;
  checkDeadlines: (targets: TargetDeadlineInfo[]) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { permission, isSupported, requestPermission: requestBrowserPermission, sendNotification } = useNotifications();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isEnabled, setIsEnabled] = useState(false);

  // Load notification preference from localStorage
  useEffect(() => {
    const enabled = localStorage.getItem('notifications_enabled') === 'true';
    setIsEnabled(enabled && permission === 'granted');
  }, [permission]);

  // Save notification preference to localStorage
  const setNotificationEnabled = useCallback((enabled: boolean) => {
    localStorage.setItem('notifications_enabled', enabled.toString());
    setIsEnabled(enabled);
  }, []);

  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      toast({
        title: "Notifikasi tidak didukung",
        description: "Browser Anda tidak mendukung notifikasi push",
        variant: "destructive",
      });
      return;
    }

    const result = await requestBrowserPermission();
    
    if (result === 'granted') {
      setNotificationEnabled(true);
      toast({
        title: "Notifikasi diaktifkan",
        description: "Anda akan menerima notifikasi untuk aktivitas penting",
      });
      
      // Send a test notification
      sendNotification('Notifikasi Aktif! 🎉', {
        body: 'Anda akan menerima notifikasi dari FinanceApp',
        tag: 'welcome',
      });
    } else if (result === 'denied') {
      setNotificationEnabled(false);
      toast({
        title: "Notifikasi diblokir",
        description: "Anda telah memblokir notifikasi. Untuk mengaktifkan, ubah pengaturan browser Anda.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Permission ditunda",
        description: "Anda dapat mengaktifkan notifikasi nanti di pengaturan",
      });
    }
  }, [isSupported, requestBrowserPermission, sendNotification, setNotificationEnabled, toast]);

  const sendBrowserNotification = useCallback((title: string, body?: string, options?: NotificationOptions) => {
    if (!isEnabled || !isAuthenticated) return;
    
    sendNotification(title, {
      body,
      ...options,
    });
  }, [isEnabled, isAuthenticated, sendNotification]);

  // Notification helper functions
  const notifyIncomeAdded = useCallback((source: string, amount: number) => {
    sendBrowserNotification(
      '💰 Pemasukan Baru!',
      `${source}: ${formatCurrency(amount)}`,
      { tag: 'income-added' }
    );
  }, [sendBrowserNotification]);

  const notifyExpenseAdded = useCallback((description: string, amount: number) => {
    sendBrowserNotification(
      '💸 Pengeluaran Tercatat',
      `${description}: ${formatCurrency(amount)}`,
      { tag: 'expense-added' }
    );
  }, [sendBrowserNotification]);

  const notifyTargetProgress = useCallback((name: string, percentage: number) => {
    if (percentage >= 75 && percentage < 100) {
      sendBrowserNotification(
        '🎯 Target Hampir Tercapai!',
        `${name}: ${percentage.toFixed(0)}% tercapai`,
        { tag: `target-progress-${name}` }
      );
    }
  }, [sendBrowserNotification]);

  const notifyTargetAchieved = useCallback((name: string) => {
    sendBrowserNotification(
      '🎉 Target Tercapai!',
      `Selamat! Target "${name}" telah tercapai!`,
      { tag: `target-achieved-${name}` }
    );
  }, [sendBrowserNotification]);

  const notifyDeadlineApproaching = useCallback((name: string, daysLeft: number) => {
    let emoji = '📅';
    let urgency = '';
    
    if (daysLeft <= 0) {
      emoji = '🚨';
      urgency = 'HARI INI!';
    } else if (daysLeft === 1) {
      emoji = '⚠️';
      urgency = 'BESOK!';
    } else if (daysLeft <= 3) {
      emoji = '⏰';
      urgency = `${daysLeft} hari lagi!`;
    } else if (daysLeft <= 7) {
      emoji = '📅';
      urgency = `${daysLeft} hari lagi`;
    }

    sendBrowserNotification(
      `${emoji} Deadline Target`,
      `"${name}" deadline ${urgency}`,
      { tag: `deadline-${name}-${daysLeft}` }
    );
  }, [sendBrowserNotification]);

  const checkDeadlines = useCallback((targets: TargetDeadlineInfo[]) => {
    if (!isEnabled || !isAuthenticated) return;

    // Get today's date without time
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get notified deadlines from localStorage to avoid duplicate notifications
    const notifiedKey = 'notified_deadlines';
    const notifiedStr = localStorage.getItem(notifiedKey) || '{}';
    const notified = JSON.parse(notifiedStr) as Record<string, string>;

    // Clean old notifications (older than 7 days)
    const cleanedNotified: Record<string, string> = {};
    Object.entries(notified).forEach(([key, dateStr]) => {
      const notifyDate = new Date(dateStr);
      const daysDiff = Math.floor((today.getTime() - notifyDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff < 7) {
        cleanedNotified[key] = dateStr;
      }
    });

    let hasNewNotification = false;

    targets.forEach((target) => {
      const deadline = new Date(target.deadline);
      deadline.setHours(0, 0, 0, 0);
      const daysLeft = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      // Only notify for deadlines within 7 days
      if (daysLeft <= 7 && daysLeft >= 0) {
        const notifyKey = `${target.id}-${daysLeft <= 0 ? 'today' : daysLeft <= 1 ? '1day' : daysLeft <= 3 ? '3days' : '7days'}`;
        
        if (!cleanedNotified[notifyKey]) {
          // Send notification
          notifyDeadlineApproaching(target.name, daysLeft);
          cleanedNotified[notifyKey] = today.toISOString();
          hasNewNotification = true;
        }
      }
    });

    if (hasNewNotification) {
      localStorage.setItem(notifiedKey, JSON.stringify(cleanedNotified));
    }
  }, [isEnabled, isAuthenticated, notifyDeadlineApproaching]);

  return (
    <NotificationContext.Provider value={{
      permission,
      isSupported,
      isEnabled,
      requestPermission,
      sendBrowserNotification,
      notifyIncomeAdded,
      notifyExpenseAdded,
      notifyTargetProgress,
      notifyTargetAchieved,
      notifyDeadlineApproaching,
      checkDeadlines,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
}

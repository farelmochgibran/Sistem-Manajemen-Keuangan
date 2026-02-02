import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ReactNode, useEffect, useRef } from "react";
import { useNotificationContext } from "@/contexts/NotificationContext";
import { useAuth } from "@/contexts/AuthContext";
import { targetApi } from "@/lib/api";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { checkDeadlines, isEnabled } = useNotificationContext();
  const { isAuthenticated } = useAuth();
  const hasCheckedDeadlines = useRef(false);

  // Check deadlines on app load (once per session)
  useEffect(() => {
    const checkTargetDeadlines = async () => {
      if (!isAuthenticated || !isEnabled || hasCheckedDeadlines.current) return;
      
      try {
        const response = await targetApi.getAll();
        const targets = response.targets || [];
        
        // Transform targets to deadline info format
        const deadlineInfos = targets
          .filter((t: any) => t.notification_enabled && (Number(t.current_amount) || 0) < (Number(t.target_amount) || 1))
          .map((t: any) => ({
            id: t.id,
            name: t.name,
            deadline: t.deadline,
            daysLeft: Math.ceil((new Date(t.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)),
          }));
        
        if (deadlineInfos.length > 0) {
          checkDeadlines(deadlineInfos);
        }
        hasCheckedDeadlines.current = true;
      } catch (error) {
        console.error("Error checking deadlines:", error);
      }
    };

    checkTargetDeadlines();
  }, [isAuthenticated, isEnabled, checkDeadlines]);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-card px-4 shadow-sm lg:h-16 lg:px-6">
            <SidebarTrigger className="-ml-1" />
            <div className="flex-1">
              <h1 className="text-lg font-semibold text-foreground lg:text-xl">
                Manajemen Keuangan
              </h1>
            </div>
          </header>
          
          <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}


import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { SidebarProvider, useSidebar } from "@/contexts/SidebarContext";
import { DashboardLayoutProps } from "@/types/components";
import { DemoModeBanner } from "./DemoModeBanner";

const DashboardContent = ({ children }: DashboardLayoutProps) => {
  const { sidebarCollapsed, toggleSidebar } = useSidebar();
  const [sidebarOpen, setSidebarOpen] = useState(!sidebarCollapsed);

  useEffect(() => {
    setSidebarOpen(!sidebarCollapsed);
  }, [sidebarCollapsed]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar open={sidebarOpen} toggleSidebar={toggleSidebar} />
      <div className={`transition-all duration-300 ${
        sidebarCollapsed ? 'ml-16' : 'ml-64'
      }`}>
        <TopBar toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
        <main className="p-6">
          <DemoModeBanner />
          {children}
        </main>
      </div>
    </div>
  );
};

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-screen flex justify-center items-center">Loading...</div>;
  }

  return (
    <SidebarProvider>
      <DashboardContent>{children}</DashboardContent>
    </SidebarProvider>
  );
};

export default DashboardLayout;

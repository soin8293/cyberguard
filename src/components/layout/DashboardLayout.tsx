import { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { useSidebar } from "@/contexts/SidebarContext";
import { DashboardLayoutProps } from "@/types/components";
import { DemoModeBanner } from "./DemoModeBanner";

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { sidebarCollapsed } = useSidebar();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-screen flex justify-center items-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className={`transition-all duration-300 ${
        sidebarCollapsed ? 'ml-16' : 'ml-64'
      }`}>
        <TopBar />
        <main className="p-6">
          <DemoModeBanner />
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

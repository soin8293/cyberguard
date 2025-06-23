
import { ReactNode } from 'react';

export interface DashboardLayoutProps {
  children: ReactNode;
}

export interface SidebarProps {
  open: boolean;
  toggleSidebar: () => void;
}

export interface TopBarProps {
  toggleSidebar: () => void;
  sidebarOpen: boolean;
}

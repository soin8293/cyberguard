
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { 
  BarChart3, 
  Shield, 
  AlertTriangle, 
  Layers, 
  BookOpen, 
  Settings, 
  Menu, 
  X, 
  LogOut,
  Home,
  MessageCircle
} from "lucide-react";
import { motion } from "framer-motion";
import Logo from "../ui/Logo";

interface SidebarProps {
  open: boolean;
  toggleSidebar: () => void;
}

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const Sidebar = ({ open, toggleSidebar }: SidebarProps) => {
  const location = useLocation();
  
  const navItems: NavItem[] = [
    { name: "Dashboard", path: "/dashboard", icon: <Home size={20} /> },
    { name: "Threat Detection", path: "/threats", icon: <Shield size={20} /> },
    { name: "Incident Response", path: "/incidents", icon: <AlertTriangle size={20} /> },
    { name: "Vulnerability", path: "/vulnerabilities", icon: <Layers size={20} /> },
    { name: "Awareness", path: "/awareness", icon: <BookOpen size={20} /> },
    { name: "Chat Assistant", path: "/chat", icon: <MessageCircle size={20} /> },
    { name: "Settings", path: "/settings", icon: <Settings size={20} /> },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div 
          className="fixed inset-0 z-10 bg-black/50 md:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      <motion.aside
        className="fixed top-0 left-0 z-20 h-full bg-sidebar shadow-lg md:relative md:shadow-none border-r border-border"
        initial={{ width: 0, x: -280 }}
        animate={{ 
          width: open ? 280 : 0,
          x: open ? 0 : -280,
        }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center">
              <Logo className="h-8 w-auto" />
              <span className="ml-2 text-lg font-medium text-sidebar-foreground">AmirahCo</span>
            </div>
            <button 
              onClick={toggleSidebar}
              className="p-1 rounded-full hover:bg-sidebar-accent md:hidden"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pt-5 px-3 scrollbar-hide">
            <nav className="space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center px-3 py-3 mb-1 rounded-lg text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground' 
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'}
                  `}
                >
                  <span className="mr-3">{item.icon}</span>
                  <span>{item.name}</span>
                  {item.path === location.pathname && (
                    <motion.div
                      layoutId="sidebar-indicator"
                      className="absolute right-3 w-1.5 h-1.5 rounded-full bg-white"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
          
          <div className="p-4 border-t border-border">
            <button className="flex items-center w-full px-3 py-2 text-sm font-medium text-red-500 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
              <LogOut size={18} className="mr-2" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </motion.aside>
      
      {/* Mobile trigger */}
      <button
        className="fixed bottom-4 right-4 z-10 p-3 rounded-full bg-primary text-white shadow-lg md:hidden"
        onClick={toggleSidebar}
      >
        <Menu size={24} />
      </button>
    </>
  );
};

export default Sidebar;

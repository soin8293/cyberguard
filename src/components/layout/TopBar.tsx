
import { Search, Menu } from "lucide-react";
import { NotificationDropdown } from "../notifications/NotificationDropdown";
import { TestModeToggle } from "./TestModeToggle";
import { UserDropdown } from "./UserDropdown";

interface TopBarProps {
  toggleSidebar: () => void;
  sidebarOpen: boolean;
}

const TopBar = ({ toggleSidebar, sidebarOpen }: TopBarProps) => {
  return (
    <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b border-border">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center">
          <button
            onClick={toggleSidebar}
            className="mr-4 p-2 rounded-md hover:bg-secondary transition-colors hidden md:flex"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>
          
          <h1 className="text-xl font-semibold hidden md:block">CyberSec Dashboard</h1>
        </div>
        
        <div className="hidden md:flex items-center bg-muted rounded-full px-3 py-1.5 w-full max-w-sm mx-4 transition-all">
          <Search size={18} className="text-muted-foreground mr-2" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent border-none outline-none w-full text-sm"
          />
        </div>
        
        <div className="flex items-center space-x-3">
          <TestModeToggle />
          <NotificationDropdown />
          <UserDropdown />
        </div>
      </div>
    </header>
  );
};

export default TopBar;

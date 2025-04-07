
import { useState } from "react";
import { Bell, Search, Menu, User, ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Switch } from "../ui/switch";
import { useTestMode } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";

interface TopBarProps {
  toggleSidebar: () => void;
  sidebarOpen: boolean;
}

const TopBar = ({ toggleSidebar, sidebarOpen }: TopBarProps) => {
  const navigate = useNavigate();
  const { testMode, setTestMode, simulatedThreats, simulatedIncidents } = useTestMode();
  const { toast } = useToast();
  
  const handleTestModeToggle = (checked: boolean) => {
    setTestMode(checked);
    
    if (checked) {
      // If turning on, trigger immediate simulation
      setTimeout(() => {
        document.dispatchEvent(new CustomEvent('simulate-attack'));
      }, 1000);
    }
    
    toast({
      title: checked ? "Test Mode Activated" : "Test Mode Deactivated",
      description: checked 
        ? "Simulated attacks and automated responses are now enabled." 
        : "Returning to normal operation mode.",
      duration: 3000,
    });
  };
  
  // Calculate notification count (real + simulated)
  const notificationCount = 3 + (testMode ? simulatedThreats.length + simulatedIncidents.length : 0);
  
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
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className={testMode ? "text-primary animate-pulse" : "text-primary"} />
            <span className="text-sm font-medium mr-2">Test Mode</span>
            <Switch 
              checked={testMode} 
              onCheckedChange={handleTestModeToggle} 
              className="data-[state=checked]:bg-primary"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell size={20} />
                <Badge className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs">
                  {notificationCount}
                </Badge>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[300px]">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-[300px] overflow-y-auto">
                {testMode && simulatedThreats.length > 0 && (
                  <NotificationItem 
                    title={simulatedThreats[0].name} 
                    desc={simulatedThreats[0].description} 
                    time="Just now" 
                    type="threat"
                  />
                )}
                {testMode && simulatedIncidents.length > 0 && (
                  <NotificationItem 
                    title={`Incident: ${simulatedIncidents[0].title}`} 
                    desc={simulatedIncidents[0].description} 
                    time="Just now" 
                    type="threat"
                  />
                )}
                <NotificationItem 
                  title="New threat detected" 
                  desc="Suspicious login attempt from unknown device" 
                  time="Just now" 
                  type="threat"
                />
                <NotificationItem 
                  title="System update" 
                  desc="Security patches available for deployment" 
                  time="2 hours ago" 
                  type="system"
                />
                <NotificationItem 
                  title="Incident resolved" 
                  desc="DDoS attempt blocked and mitigated" 
                  time="Yesterday" 
                  type="success"
                />
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer justify-center text-center text-sm text-muted-foreground">
                View all notifications
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full" size="icon">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="" alt="User Avatar" />
                  <AvatarFallback className="bg-primary text-primary-foreground">SO</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer">Profile</DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-red-500 cursor-pointer"
                onClick={() => navigate("/")}
              >
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

interface NotificationItemProps {
  title: string;
  desc: string;
  time: string;
  type: "threat" | "system" | "success";
}

const NotificationItem = ({ title, desc, time, type }: NotificationItemProps) => {
  const getTypeStyles = () => {
    switch (type) {
      case "threat":
        return "bg-danger-subtle text-danger border-danger-muted";
      case "system":
        return "bg-info-subtle text-info border-info-muted";
      case "success":
        return "bg-success-subtle text-success border-success-muted";
      default:
        return "bg-muted text-muted-foreground";
    }
  };
  
  return (
    <div className="px-2 py-2 hover:bg-muted/50 transition-colors cursor-default">
      <div className="flex items-start space-x-3">
        <div className={`mt-0.5 h-2.5 w-2.5 rounded-full ${type === "threat" ? "bg-danger" : type === "system" ? "bg-info" : "bg-success"}`} />
        <div className="flex-1">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-muted-foreground line-clamp-2">{desc}</p>
          <p className="text-xs text-muted-foreground mt-1">{time}</p>
        </div>
      </div>
    </div>
  );
};

export default TopBar;

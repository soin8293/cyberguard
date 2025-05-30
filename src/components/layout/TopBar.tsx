
import { useState, useEffect } from "react";
import { Bell, Search, Menu, User, ShieldAlert, Check, X, Filter, MoreHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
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

interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "threat" | "system" | "success";
  isRead: boolean;
  priority: "high" | "medium" | "low";
}

const TopBar = ({ toggleSidebar, sidebarOpen }: TopBarProps) => {
  const navigate = useNavigate();
  const { testMode, setTestMode, simulatedThreats, simulatedIncidents } = useTestMode();
  const { toast } = useToast();
  
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      title: "New threat detected",
      description: "Suspicious login attempt from unknown device",
      time: "Just now",
      type: "threat",
      isRead: false,
      priority: "high"
    },
    {
      id: "2",
      title: "System update",
      description: "Security patches available for deployment",
      time: "2 hours ago",
      type: "system",
      isRead: false,
      priority: "medium"
    },
    {
      id: "3",
      title: "Incident resolved",
      description: "DDoS attempt blocked and mitigated",
      time: "Yesterday",
      type: "success",
      isRead: true,
      priority: "low"
    }
  ]);

  const [filterType, setFilterType] = useState<"all" | "unread" | "threat" | "system" | "success">("all");
  
  // Listen for new threats and incidents and create notifications
  useEffect(() => {
    const threatNotifications: Notification[] = simulatedThreats.map(threat => ({
      id: `threat-${threat.id}`,
      title: `New ${threat.severity} threat detected`,
      description: threat.name,
      time: "Just now",
      type: "threat" as const,
      isRead: false,
      priority: threat.severity === "critical" ? "high" : threat.severity as "high" | "medium" | "low"
    }));

    const incidentNotifications: Notification[] = simulatedIncidents.map(incident => ({
      id: `incident-${incident.id}`,
      title: `Security incident: ${incident.status}`,
      description: incident.title,
      time: "Just now",
      type: "threat" as const,
      isRead: false,
      priority: incident.severity === "critical" ? "high" : incident.severity as "high" | "medium" | "low"
    }));

    // Add new notifications for threats and incidents that don't already exist
    const existingThreatIds = new Set(notifications.filter(n => n.id.startsWith('threat-')).map(n => n.id));
    const existingIncidentIds = new Set(notifications.filter(n => n.id.startsWith('incident-')).map(n => n.id));
    
    const newThreatNotifications = threatNotifications.filter(n => !existingThreatIds.has(n.id));
    const newIncidentNotifications = incidentNotifications.filter(n => !existingIncidentIds.has(n.id));
    
    if (newThreatNotifications.length > 0 || newIncidentNotifications.length > 0) {
      setNotifications(prev => [
        ...newThreatNotifications,
        ...newIncidentNotifications,
        ...prev
      ]);
    }
  }, [simulatedThreats, simulatedIncidents]);
  
  const handleTestModeToggle = (checked: boolean) => {
    setTestMode(checked);
    
    if (checked) {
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

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, isRead: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
    toast({
      title: "All notifications marked as read",
      duration: 2000,
    });
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
    toast({
      title: "Notification deleted",
      duration: 2000,
    });
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    toast({
      title: "All notifications cleared",
      duration: 2000,
    });
  };

  const filteredNotifications = notifications.filter(notif => {
    switch (filterType) {
      case "unread":
        return !notif.isRead;
      case "threat":
      case "system":
      case "success":
        return notif.type === filterType;
      default:
        return true;
    }
  });

  const unreadCount = notifications.filter(notif => !notif.isRead).length;
  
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
                {unreadCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs animate-pulse">
                    {unreadCount}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[380px]">
              <div className="flex items-center justify-between p-2">
                <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
                <div className="flex items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-6 px-2">
                        <Filter size={14} />
                        <span className="ml-1 text-xs capitalize">{filterType}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setFilterType("all")}>
                        All
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFilterType("unread")}>
                        Unread
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setFilterType("threat")}>
                        Threats
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFilterType("system")}>
                        System
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFilterType("success")}>
                        Success
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-6 px-2">
                        <MoreHorizontal size={14} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={markAllAsRead}>
                        <Check size={14} className="mr-2" />
                        Mark all as read
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={clearAllNotifications} className="text-destructive">
                        <X size={14} className="mr-2" />
                        Clear all
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              
              <DropdownMenuSeparator />
              
              <div className="max-h-[400px] overflow-y-auto">
                {filteredNotifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    {filterType === "all" ? "No notifications" : `No ${filterType} notifications`}
                  </div>
                ) : (
                  filteredNotifications.map((notification) => (
                    <NotificationItem 
                      key={notification.id}
                      notification={notification}
                      onMarkAsRead={markAsRead}
                      onDelete={deleteNotification}
                    />
                  ))
                )}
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
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}

const NotificationItem = ({ notification, onMarkAsRead, onDelete }: NotificationItemProps) => {
  const getTypeStyles = () => {
    switch (notification.type) {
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

  const getPriorityColor = () => {
    switch (notification.priority) {
      case "high":
        return "bg-red-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };
  
  return (
    <div className={`px-3 py-3 hover:bg-muted/50 transition-colors border-l-2 ${
      notification.isRead ? 'border-l-transparent' : 'border-l-primary'
    } ${notification.isRead ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between space-x-3">
        <div className="flex items-start space-x-3 flex-1">
          <div className="flex flex-col items-center gap-1">
            <div className={`mt-0.5 h-2.5 w-2.5 rounded-full ${
              notification.type === "threat" ? "bg-danger" : 
              notification.type === "system" ? "bg-info" : "bg-success"
            }`} />
            <div className={`h-1.5 w-1.5 rounded-full ${getPriorityColor()}`} title={`${notification.priority} priority`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className={`text-sm font-medium truncate ${notification.isRead ? '' : 'font-semibold'}`}>
                {notification.title}
              </p>
              {!notification.isRead && (
                <div className="h-2 w-2 bg-primary rounded-full flex-shrink-0" />
              )}
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
              {notification.description}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {notification.time}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          {!notification.isRead && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                onMarkAsRead(notification.id);
              }}
              title="Mark as read"
            >
              <Check size={12} />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(notification.id);
            }}
            title="Delete notification"
          >
            <X size={12} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TopBar;

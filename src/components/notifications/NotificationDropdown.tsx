
import { Bell, Check, X, Filter, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { useNotifications } from "./hooks/useNotifications";
import { NotificationItem } from "./NotificationItem";

export const NotificationDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const {
    filteredNotifications,
    unreadCount,
    filterType,
    setFilterType,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications
  } = useNotifications();

  const handleMarkAsRead = (id: string) => {
    markAsRead(id);
    // Close dropdown after marking as read and navigating
    setTimeout(() => setIsOpen(false), 100);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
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
                <DropdownMenuItem onClick={() => {
                  markAllAsRead();
                  setTimeout(() => setIsOpen(false), 100);
                }}>
                  <Check size={14} className="mr-2" />
                  Mark all as read
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => {
                  clearAllNotifications();
                  setTimeout(() => setIsOpen(false), 100);
                }} className="text-destructive">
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
                onMarkAsRead={handleMarkAsRead}
                onDelete={(id) => {
                  deleteNotification(id);
                }}
              />
            ))
          )}
        </div>
        
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          className="cursor-pointer justify-center text-center text-sm text-muted-foreground"
          onClick={() => setIsOpen(false)}
        >
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};


import { Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { Notification } from "./types";

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}

export const NotificationItem = ({ notification, onMarkAsRead, onDelete }: NotificationItemProps) => {
  const navigate = useNavigate();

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

  const handleNotificationClick = () => {
    // Always mark as read when clicked
    onMarkAsRead(notification.id);

    // Enhanced navigation logic based on notification source and content
    if (notification.id.startsWith('threat-')) {
      // Specific threat notifications go to threats page
      navigate('/threats');
    } else if (notification.id.startsWith('incident-')) {
      // Specific incident notifications go to incidents page
      navigate('/incidents');
    } else if (notification.id.startsWith('vuln-') || notification.id.startsWith('patch-')) {
      // Vulnerability-related notifications go to vulnerabilities page
      navigate('/vulnerabilities');
    } else if (notification.type === 'threat') {
      // Generic threat notifications
      if (notification.title.toLowerCase().includes('incident') || 
          notification.title.toLowerCase().includes('response') ||
          notification.description.toLowerCase().includes('incident')) {
        navigate('/incidents');
      } else {
        navigate('/threats');
      }
    } else if (notification.type === 'system') {
      // System notifications - route based on content
      const content = (notification.title + ' ' + notification.description).toLowerCase();
      
      if (content.includes('vulnerability') || content.includes('patch') || content.includes('cve')) {
        navigate('/vulnerabilities');
      } else if (content.includes('threat') || content.includes('malware') || content.includes('attack')) {
        navigate('/threats');
      } else if (content.includes('incident') || content.includes('response')) {
        navigate('/incidents');
      } else if (content.includes('update') || content.includes('system') || content.includes('security')) {
        navigate('/dashboard');
      } else {
        navigate('/dashboard');
      }
    } else if (notification.type === 'success') {
      // Success notifications - route based on what was resolved
      const content = (notification.title + ' ' + notification.description).toLowerCase();
      
      if (content.includes('vulnerability') || content.includes('patch')) {
        navigate('/vulnerabilities');
      } else if (content.includes('incident') || content.includes('resolved') || content.includes('mitigated')) {
        navigate('/incidents');
      } else if (content.includes('threat') || content.includes('blocked')) {
        navigate('/threats');
      } else {
        navigate('/dashboard');
      }
    } else {
      // Default fallback
      navigate('/dashboard');
    }
  };
  
  return (
    <div 
      className={`px-3 py-3 hover:bg-muted/50 transition-colors border-l-2 cursor-pointer ${
        notification.isRead ? 'border-l-transparent' : 'border-l-primary'
      } ${notification.isRead ? 'opacity-60' : ''}`}
      onClick={handleNotificationClick}
    >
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

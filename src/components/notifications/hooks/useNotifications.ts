
import { useState, useEffect } from "react";
import { useTestMode } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";
import { Notification, FilterType } from "../types";

export const useNotifications = () => {
  const { simulatedThreats, simulatedIncidents, testMode } = useTestMode();
  const { toast } = useToast();
  
  // Only show default notifications in test mode
  const defaultNotifications: Notification[] = testMode ? [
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
      title: "System update available",
      description: "Security patches available for deployment",
      time: "2 hours ago",
      type: "system",
      isRead: false,
      priority: "medium"
    },
    {
      id: "3",
      title: "Incident resolved",
      description: "DDoS attempt blocked and mitigated successfully",
      time: "Yesterday",
      type: "success",
      isRead: true,
      priority: "low"
    }
  ] : [];

  const [notifications, setNotifications] = useState<Notification[]>(defaultNotifications);
  const [filterType, setFilterType] = useState<FilterType>("all");

  // Update notifications when test mode changes
  useEffect(() => {
    if (testMode) {
      setNotifications(defaultNotifications);
    } else {
      // Remove default notifications when test mode is disabled
      setNotifications(prev => 
        prev.filter(notif => !["1", "2", "3"].includes(notif.id))
      );
    }
  }, [testMode]);
  
  // Listen for vulnerability notifications
  useEffect(() => {
    const handleVulnerabilityNotification = (event: CustomEvent) => {
      const notification = event.detail as Notification;
      setNotifications(prev => [notification, ...prev]);
      
      // Show toast for high/critical vulnerabilities
      if (notification.priority === "high") {
        toast({
          title: notification.title,
          description: notification.description,
          duration: 5000,
        });
      }
    };

    document.addEventListener('new-vulnerability-notification', handleVulnerabilityNotification as EventListener);
    return () => document.removeEventListener('new-vulnerability-notification', handleVulnerabilityNotification as EventListener);
  }, [toast]);
  
  // Listen for new threats and incidents and create detailed notifications
  useEffect(() => {
    const threatNotifications: Notification[] = simulatedThreats.map(threat => ({
      id: `threat-${threat.id}`,
      title: `${threat.severity.charAt(0).toUpperCase() + threat.severity.slice(1)} threat: ${threat.type}`,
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
      type: incident.status === "resolved" ? "success" : "threat",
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

  // Listen for threat status changes and create success notifications
  useEffect(() => {
    const handleThreatResolved = (event: CustomEvent) => {
      const threat = event.detail;
      const successNotification: Notification = {
        id: `resolved-${threat.id}`,
        title: "Threat resolved",
        description: `${threat.name} has been successfully mitigated`,
        time: "Just now",
        type: "success",
        isRead: false,
        priority: "medium"
      };
      
      setNotifications(prev => [successNotification, ...prev]);
    };

    document.addEventListener('threat-resolved', handleThreatResolved as EventListener);
    return () => document.removeEventListener('threat-resolved', handleThreatResolved as EventListener);
  }, []);

  // Listen for incident status changes and create appropriate notifications
  useEffect(() => {
    const handleIncidentStatusChange = (event: CustomEvent) => {
      const { incident, newStatus } = event.detail;
      
      let notification: Notification;
      
      if (newStatus === "resolved") {
        notification = {
          id: `incident-resolved-${incident.id}`,
          title: "Incident resolved",
          description: `${incident.title} has been successfully resolved`,
          time: "Just now",
          type: "success",
          isRead: false,
          priority: "medium"
        };
      } else if (newStatus === "investigating") {
        notification = {
          id: `incident-investigating-${incident.id}`,
          title: "Incident under investigation",
          description: `Security team is investigating: ${incident.title}`,
          time: "Just now",
          type: "system",
          isRead: false,
          priority: incident.severity === "critical" ? "high" : "medium"
        };
      } else {
        return; // Don't create notifications for other status changes
      }
      
      setNotifications(prev => [notification, ...prev]);
    };

    document.addEventListener('incident-status-changed', handleIncidentStatusChange as EventListener);
    return () => document.removeEventListener('incident-status-changed', handleIncidentStatusChange as EventListener);
  }, []);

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

  return {
    notifications,
    filteredNotifications,
    unreadCount,
    filterType,
    setFilterType,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications
  };
};

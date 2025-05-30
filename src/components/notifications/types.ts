
export interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "threat" | "system" | "success";
  isRead: boolean;
  priority: "high" | "medium" | "low";
}

export type FilterType = "all" | "unread" | "threat" | "system" | "success";

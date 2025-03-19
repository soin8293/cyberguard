
import { MouseEvent } from "react";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardFooter } from "../ui/card";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export interface Threat {
  id: string;
  name: string;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  timestamp: string;
  description: string;
  status: "active" | "investigating" | "resolved" | "false-positive";
}

interface ThreatCardProps {
  threat: Threat;
  onClick: (threat: Threat) => void;
}

const ThreatCard = ({ threat, onClick }: ThreatCardProps) => {
  const handleClick = (e: MouseEvent) => {
    e.preventDefault();
    onClick(threat);
  };
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "bg-success-subtle text-success border-success hover:bg-success hover:text-white";
      case "medium":
        return "bg-warning-subtle text-warning border-warning hover:bg-warning hover:text-white";
      case "high":
        return "bg-danger-subtle text-danger border-danger hover:bg-danger hover:text-white";
      case "critical":
        return "bg-danger text-white border-danger";
      default:
        return "bg-muted text-muted-foreground";
    }
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-danger-subtle text-danger border-danger";
      case "investigating":
        return "bg-warning-subtle text-warning border-warning";
      case "resolved":
        return "bg-success-subtle text-success border-success";
      case "false-positive":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      whileTap={{ y: 0 }}
    >
      <Card className="glass-card overflow-hidden h-full cursor-pointer" onClick={handleClick}>
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-medium text-lg mb-1 line-clamp-1">{threat.name}</h3>
              <p className="text-sm text-muted-foreground mb-3">{threat.type}</p>
            </div>
            <Badge variant="outline" className={cn("ml-2", getSeverityColor(threat.severity))}>
              {threat.severity.charAt(0).toUpperCase() + threat.severity.slice(1)}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{threat.description}</p>
          
          <div className="flex items-center justify-between">
            <Badge variant="outline" className={cn(getStatusColor(threat.status))}>
              {threat.status === "active" ? "Active" : 
                threat.status === "investigating" ? "Investigating" : 
                threat.status === "resolved" ? "Resolved" : "False Positive"}
            </Badge>
            <p className="text-xs text-muted-foreground">{threat.timestamp}</p>
          </div>
        </CardContent>
        <CardFooter className="px-6 py-4 bg-muted/20 border-t border-border">
          <Button className="w-full" onClick={handleClick}>View Details</Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default ThreatCard;


import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Shield, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Threat } from "./ThreatCard";

interface ThreatDetailCardProps {
  threat: Threat | null;
  open: boolean;
  onClose: () => void;
}

const ThreatDetailCard = ({ threat, open, onClose }: ThreatDetailCardProps) => {
  if (!threat) return null;
  
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "low":
        return <CheckCircle className="h-5 w-5 text-success" />;
      case "medium":
        return <AlertTriangle className="h-5 w-5 text-warning" />;
      case "high":
      case "critical":
        return <XCircle className="h-5 w-5 text-danger" />;
      default:
        return <Shield className="h-5 w-5" />;
    }
  };
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "bg-success-subtle text-success border-success";
      case "medium":
        return "bg-warning-subtle text-warning border-warning";
      case "high":
        return "bg-danger-subtle text-danger border-danger";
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
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            {getSeverityIcon(threat.severity)}
            <span className="ml-2">{threat.name}</span>
          </DialogTitle>
          <div className="flex items-center space-x-2 mt-2">
            <Badge className={cn(getSeverityColor(threat.severity))}>
              {threat.severity.charAt(0).toUpperCase() + threat.severity.slice(1)} Severity
            </Badge>
            <Badge className={cn(getStatusColor(threat.status))}>
              {threat.status === "active" ? "Active" : 
                threat.status === "investigating" ? "Investigating" : 
                threat.status === "resolved" ? "Resolved" : "False Positive"}
            </Badge>
          </div>
          <DialogDescription className="text-xs text-muted-foreground mt-2">
            Detected on {threat.timestamp}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium mb-1">Threat Type</h4>
            <p className="text-sm">{threat.type}</p>
          </div>
          
          <div>
            <h4 className="text-sm font-medium mb-1">Description</h4>
            <p className="text-sm">{threat.description}</p>
          </div>
          
          <div>
            <h4 className="text-sm font-medium mb-1">Recommended Actions</h4>
            <ul className="text-sm space-y-2 list-disc pl-5">
              <li>Isolate affected systems</li>
              <li>Run full system scan</li>
              <li>Update security patches</li>
              <li>Review access logs for suspicious activity</li>
            </ul>
          </div>
        </div>
        
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button variant="destructive" disabled={threat.status === "resolved"}>
            {threat.status === "active" ? "Respond to Threat" : 
              threat.status === "investigating" ? "Continue Investigation" : 
              threat.status === "resolved" ? "Resolved" : "Mark as Resolved"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ThreatDetailCard;

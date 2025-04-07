import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Shield, AlertTriangle, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Threat } from "./ThreatCard";
import { Progress } from "../ui/progress";
import { useTestMode } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";

interface ThreatDetailCardProps {
  threat: Threat | null;
  open: boolean;
  onClose: () => void;
  onResolveThreat?: (threatId: string) => void;
}

const ThreatDetailCard = ({ threat, open, onClose, onResolveThreat }: ThreatDetailCardProps) => {
  const [isResponding, setIsResponding] = useState(false);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();
  const { convertThreatToIncident } = useTestMode();
  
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

  const handleRespondToThreat = () => {
    if (!threat || isResponding) return;
    
    setIsResponding(true);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 20;
        
        if (prev < 20 && newProgress >= 20) {
          toast({
            title: "Analysis Started",
            description: `Analyzing ${threat.type} threat pattern...`,
            duration: 3000,
          });
        } else if (prev < 40 && newProgress >= 40) {
          toast({
            title: "Mitigation In Progress",
            description: `Applying security measures for ${threat.name}`,
            duration: 3000,
          });
        } else if (prev < 80 && newProgress >= 80) {
          toast({
            title: "Final Verification",
            description: "Confirming threat has been neutralized",
            duration: 3000,
          });
        }
        
        if (newProgress >= 100) {
          clearInterval(interval);
          
          convertThreatToIncident(threat);
          
          setTimeout(() => {
            toast({
              title: "Threat Resolved",
              description: `${threat.name} has been successfully handled`,
              duration: 3000,
            });
            
            if (onResolveThreat) {
              onResolveThreat(threat.id);
            }
            
            setIsResponding(false);
            onClose();
          }, 500);
        }
        
        return newProgress;
      });
    }, 700);
    
    return () => clearInterval(interval);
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
          
          {isResponding && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Response Progress</h4>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {progress < 30 ? "Analyzing threat pattern..." : 
                 progress < 60 ? "Applying security measures..." : 
                 progress < 90 ? "Finalizing threat response..." : 
                 "Completing security verification..."}
              </p>
            </div>
          )}
          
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
          <Button variant="outline" onClick={onClose} disabled={isResponding}>Close</Button>
          <Button 
            variant="destructive" 
            disabled={threat.status === "resolved" || isResponding}
            onClick={handleRespondToThreat}
          >
            {isResponding ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Responding to Threat...
              </>
            ) : (
              threat.status === "active" ? "Respond to Threat" : 
              threat.status === "investigating" ? "Continue Investigation" : 
              threat.status === "resolved" ? "Resolved" : "Mark as Resolved"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ThreatDetailCard;

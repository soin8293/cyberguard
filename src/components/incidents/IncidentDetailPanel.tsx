
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Incident } from "./IncidentTimeline";
import { cn } from "@/lib/utils";
import { 
  AlertTriangle, 
  Shield, 
  Clock, 
  Zap, 
  CheckCircle, 
  Loader2, 
  User, 
  MessageSquare, 
  Download, 
  Share,
  Flag,
  Timer,
  FileText
} from "lucide-react";
import { Progress } from "../ui/progress";

interface IncidentDetailPanelProps {
  incident: Incident | null;
  open: boolean;
  onClose: () => void;
  onUpdateIncident?: (incidentId: string, status: Incident['status']) => void;
  onAssignIncident?: (incidentId: string, assignee: string) => void;
  onAddComment?: (incidentId: string, comment: string) => void;
}

const IncidentDetailPanel = ({ 
  incident, 
  open, 
  onClose, 
  onUpdateIncident,
  onAssignIncident,
  onAddComment 
}: IncidentDetailPanelProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [comment, setComment] = useState("");
  
  if (!incident) return null;

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "low":
        return <Shield className="h-5 w-5 text-success" />;
      case "medium":
        return <Clock className="h-5 w-5 text-warning" />;
      case "high":
      case "critical":
        return <AlertTriangle className="h-5 w-5 text-danger" />;
      default:
        return <Shield className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "detected":
        return "bg-info-subtle text-info border-info";
      case "investigating":
        return "bg-warning-subtle text-warning border-warning";
      case "mitigating":
        return "bg-info-subtle text-info border-info";
      case "resolved":
        return "bg-success-subtle text-success border-success";
      default:
        return "bg-muted text-muted-foreground";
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

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case "low":
        return "bg-slate-100 text-slate-700 border-slate-300";
      case "medium":
        return "bg-blue-100 text-blue-700 border-blue-300";
      case "high":
        return "bg-orange-100 text-orange-700 border-orange-300";
      case "urgent":
        return "bg-red-100 text-red-700 border-red-300";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const handleMitigation = () => {
    if (!onUpdateIncident) return;
    
    setIsLoading(true);
    setProgress(0);
    
    // Simulate progress with intervals
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 20;
        if (newProgress >= 100) {
          clearInterval(interval);
          
          // Determine next status based on current status
          let nextStatus: Incident['status'] = "resolved";
          
          if (incident.status === "detected") {
            nextStatus = "investigating";
          } else if (incident.status === "investigating") {
            nextStatus = "mitigating";
          } else if (incident.status === "mitigating") {
            nextStatus = "resolved";
          }
          
          // Update incident status after progress completes
          setTimeout(() => {
            onUpdateIncident(incident.id, nextStatus);
            setIsLoading(false);
          }, 500);
        }
        return newProgress;
      });
    }, 300);
  };

  const handleAssign = () => {
    const analysts = ["John Doe", "Jane Smith", "Mike Johnson", "Sarah Wilson"];
    const randomAnalyst = analysts[Math.floor(Math.random() * analysts.length)];
    onAssignIncident?.(incident.id, randomAnalyst);
  };

  const handleAddComment = () => {
    if (comment.trim() && onAddComment) {
      onAddComment(incident.id, comment.trim());
      setComment("");
      setShowCommentInput(false);
    }
  };

  const handleExportReport = () => {
    // Simulate report generation
    console.log(`Generating report for incident ${incident.id}`);
  };

  const getActionButtonText = () => {
    if (isLoading) return "Processing...";
    
    switch(incident.status) {
      case "detected": 
        return "Begin Investigation";
      case "investigating": 
        return "Start Mitigation";
      case "mitigating": 
        return "Resolve Incident";
      case "resolved": 
        return "Incident Resolved";
      default: 
        return "Process Incident";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            {getSeverityIcon(incident.severity)}
            <span className="ml-2">{incident.title}</span>
          </DialogTitle>
          <div className="flex items-center space-x-2 mt-2 flex-wrap gap-1">
            <Badge className={cn(getSeverityColor(incident.severity))}>
              {incident.severity.charAt(0).toUpperCase() + incident.severity.slice(1)} Severity
            </Badge>
            <Badge className={cn(getStatusColor(incident.status))}>
              {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
            </Badge>
            {incident.priority && (
              <Badge className={cn(getPriorityColor(incident.priority))}>
                <Flag className="h-3 w-3 mr-1" />
                {incident.priority.charAt(0).toUpperCase() + incident.priority.slice(1)} Priority
              </Badge>
            )}
          </div>
          <DialogDescription className="text-xs text-muted-foreground mt-2">
            Detected on {incident.timestamp}
            {incident.assignee && (
              <span className="ml-4">
                Assigned to: <strong>{incident.assignee}</strong>
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Timing information */}
          <div className="grid grid-cols-2 gap-4 p-3 bg-muted/20 rounded-lg">
            {incident.responseTime && (
              <div className="flex items-center">
                <Timer className="h-4 w-4 text-primary mr-2" />
                <div>
                  <p className="text-xs text-muted-foreground">Response Time</p>
                  <p className="text-sm font-medium">{incident.responseTime}</p>
                </div>
              </div>
            )}
            {incident.estimatedResolutionTime && incident.status !== "resolved" && (
              <div className="flex items-center">
                <Clock className="h-4 w-4 text-primary mr-2" />
                <div>
                  <p className="text-xs text-muted-foreground">Estimated Resolution</p>
                  <p className="text-sm font-medium">{incident.estimatedResolutionTime}</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <h4 className="text-sm font-medium mb-1">Description</h4>
            <p className="text-sm">{incident.description}</p>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-1">Automated Response</h4>
            <div className="bg-muted/30 p-3 rounded-lg border border-border">
              <div className="flex items-center mb-2">
                <Zap className="h-4 w-4 text-primary mr-2" />
                <p className="text-sm font-medium">Action Taken</p>
              </div>
              <p className="text-sm text-muted-foreground">{incident.response}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-1">Recommended Next Steps</h4>
            <ul className="text-sm space-y-2 list-disc pl-5">
              <li>Review security logs for similar patterns</li>
              <li>Implement additional security measures</li>
              <li>Update affected systems with security patches</li>
              <li>Document incident details for future reference</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-1">Affected Systems</h4>
            <div className="flex flex-wrap gap-2 mt-1">
              {incident.affectedSystems?.map((system, index) => (
                <Badge key={index} variant="outline">{system}</Badge>
              )) || (
                <>
                  <Badge variant="outline">Network Gateway</Badge>
                  <Badge variant="outline">Authentication Server</Badge>
                  <Badge variant="outline">User Database</Badge>
                </>
              )}
            </div>
          </div>
          
          {isLoading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Processing mitigation steps</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Comments section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium">Comments & Notes</h4>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowCommentInput(!showCommentInput)}
              >
                <MessageSquare className="h-3 w-3 mr-1" />
                Add Comment
              </Button>
            </div>
            
            {showCommentInput && (
              <div className="space-y-2 mb-3">
                <textarea
                  className="w-full p-2 text-sm border rounded-lg resize-none"
                  rows={3}
                  placeholder="Add your comment or notes..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <div className="flex space-x-2">
                  <Button size="sm" onClick={handleAddComment}>
                    Add Comment
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setShowCommentInput(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
            
            <div className="text-sm text-muted-foreground italic">
              No comments yet. Add the first comment to document investigation notes.
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportReport}
            >
              <FileText className="mr-2 h-4 w-4" />
              Export Report
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => console.log('Share incident')}
            >
              <Share className="mr-2 h-4 w-4" />
              Share
            </Button>
            {!incident.assignee && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleAssign}
              >
                <User className="mr-2 h-4 w-4" />
                Assign
              </Button>
            )}
          </div>
          
          <div className="flex space-x-2">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              Close
            </Button>
            <Button 
              onClick={handleMitigation} 
              disabled={incident.status === "resolved" || isLoading}
              className={isLoading ? "opacity-80" : ""}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {getActionButtonText()}
                </>
              ) : (
                <>
                  {incident.status === "resolved" ? (
                    <CheckCircle className="mr-2 h-4 w-4" />
                  ) : null}
                  {getActionButtonText()}
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default IncidentDetailPanel;

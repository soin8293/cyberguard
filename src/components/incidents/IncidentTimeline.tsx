
import { useState } from "react";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  ArrowRight,
  Zap,
  Lock,
  ServerCrash,
  MoveRight,
  User,
  Timer,
  Flag
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface Incident {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: "detected" | "investigating" | "mitigating" | "resolved";
  severity: "low" | "medium" | "high" | "critical";
  response: string;
  assignee?: string;
  priority?: "low" | "medium" | "high" | "urgent";
  estimatedResolutionTime?: string;
  affectedSystems?: string[];
  responseTime?: string;
}

interface IncidentTimelineProps {
  incidents: Incident[];
  onSelectIncident: (incident: Incident) => void;
  onAssignIncident?: (incidentId: string, assignee: string) => void;
  onEscalateIncident?: (incidentId: string) => void;
}

const IncidentTimeline = ({ 
  incidents, 
  onSelectIncident, 
  onAssignIncident,
  onEscalateIncident 
}: IncidentTimelineProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const getIncidentIcon = (incident: Incident) => {
    switch (incident.severity) {
      case "low":
        return <Shield className="h-5 w-5 text-success" />;
      case "medium":
        return <Clock className="h-5 w-5 text-warning" />;
      case "high":
        return <AlertTriangle className="h-5 w-5 text-danger" />;
      case "critical":
        return <ServerCrash className="h-5 w-5 text-danger" />;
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

  const handleSelectIncident = (incident: Incident) => {
    setSelectedId(incident.id);
    onSelectIncident(incident);
  };

  const handleAssignIncident = (incidentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // For demo purposes, assign to a random analyst
    const analysts = ["John Doe", "Jane Smith", "Mike Johnson", "Sarah Wilson"];
    const randomAnalyst = analysts[Math.floor(Math.random() * analysts.length)];
    onAssignIncident?.(incidentId, randomAnalyst);
  };

  const handleEscalateIncident = (incidentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onEscalateIncident?.(incidentId);
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-xl">Incident Timeline</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pr-2 max-h-[500px] overflow-y-auto scrollbar-hide">
        {incidents.map((incident, index) => (
          <motion.div
            key={incident.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className={cn(
              "flex relative cursor-pointer group pl-10",
              index !== incidents.length - 1 && "pb-8"
            )}
            onClick={() => handleSelectIncident(incident)}
          >
            {/* Timeline connector */}
            {index !== incidents.length - 1 && (
              <div className="absolute left-5 top-10 bottom-0 w-px bg-border group-hover:bg-primary transition-colors duration-300"></div>
            )}

            {/* Timeline dot */}
            <div 
              className={cn(
                "absolute left-[14px] top-1.5 w-8 h-8 rounded-full flex items-center justify-center z-10 transition-all duration-300",
                selectedId === incident.id ? "bg-primary text-primary-foreground" : "bg-muted",
                "group-hover:bg-primary group-hover:text-white"
              )}
            >
              {getIncidentIcon(incident)}
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-2">
                <div>
                  <h3 className="font-medium text-base">{incident.title}</h3>
                  <p className="text-xs text-muted-foreground">{incident.timestamp}</p>
                </div>

                <div className="flex items-center mt-2 sm:mt-0 space-x-2 flex-wrap gap-1">
                  <Badge variant="outline" className={getStatusColor(incident.status)}>
                    {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                  </Badge>
                  <Badge variant="outline" className={getSeverityColor(incident.severity)}>
                    {incident.severity.charAt(0).toUpperCase() + incident.severity.slice(1)}
                  </Badge>
                  {incident.priority && (
                    <Badge variant="outline" className={getPriorityColor(incident.priority)}>
                      <Flag className="h-3 w-3 mr-1" />
                      {incident.priority.charAt(0).toUpperCase() + incident.priority.slice(1)}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Assignee and timing info */}
              <div className="flex items-center space-x-4 mb-2 text-xs text-muted-foreground">
                {incident.assignee && (
                  <div className="flex items-center">
                    <User className="h-3 w-3 mr-1" />
                    {incident.assignee}
                  </div>
                )}
                {incident.responseTime && (
                  <div className="flex items-center">
                    <Timer className="h-3 w-3 mr-1" />
                    Response: {incident.responseTime}
                  </div>
                )}
                {incident.estimatedResolutionTime && incident.status !== "resolved" && (
                  <div className="flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    ETA: {incident.estimatedResolutionTime}
                  </div>
                )}
              </div>

              <p className="text-sm text-muted-foreground mb-4">{incident.description}</p>

              <div className="bg-muted/30 p-3 rounded-lg border border-border mb-4">
                <div className="flex items-center mb-2">
                  <Zap className="h-4 w-4 text-primary mr-2" />
                  <p className="text-sm font-medium">Automated Response</p>
                </div>
                <p className="text-sm text-muted-foreground">{incident.response}</p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between">
                <div className="flex space-x-2">
                  {!incident.assignee && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => handleAssignIncident(incident.id, e)}
                      className="text-xs"
                    >
                      <User className="h-3 w-3 mr-1" />
                      Assign
                    </Button>
                  )}
                  {incident.status !== "resolved" && incident.severity !== "critical" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => handleEscalateIncident(incident.id, e)}
                      className="text-xs text-orange-600 border-orange-200 hover:bg-orange-50"
                    >
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Escalate
                    </Button>
                  )}
                </div>

                <motion.button
                  whileHover={{ x: 5 }}
                  className="text-sm text-primary flex items-center"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectIncident(incident);
                  }}
                >
                  View details
                  <MoveRight className="ml-1 h-4 w-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
};

export default IncidentTimeline;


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
  MoveRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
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
}

interface IncidentTimelineProps {
  incidents: Incident[];
  onSelectIncident: (incident: Incident) => void;
}

const IncidentTimeline = ({ incidents, onSelectIncident }: IncidentTimelineProps) => {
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

  const handleSelectIncident = (incident: Incident) => {
    setSelectedId(incident.id);
    onSelectIncident(incident);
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

                <div className="flex items-center mt-2 sm:mt-0 space-x-2">
                  <Badge variant="outline" className={getStatusColor(incident.status)}>
                    {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                  </Badge>
                  <Badge variant="outline" className={getSeverityColor(incident.severity)}>
                    {incident.severity.charAt(0).toUpperCase() + incident.severity.slice(1)}
                  </Badge>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-4">{incident.description}</p>

              <div className="bg-muted/30 p-3 rounded-lg border border-border">
                <div className="flex items-center mb-2">
                  <Zap className="h-4 w-4 text-primary mr-2" />
                  <p className="text-sm font-medium">Automated Response</p>
                </div>
                <p className="text-sm text-muted-foreground">{incident.response}</p>
              </div>

              <div className="mt-4 flex justify-end">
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

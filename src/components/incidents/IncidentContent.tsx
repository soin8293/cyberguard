
import { useState } from "react";
import { motion } from "framer-motion";
import { Incident } from "./IncidentTimeline";
import IncidentTimeline from "./IncidentTimeline";
import IncidentDetailPanel from "./IncidentDetailPanel";
import { SimulatedIncident } from "@/contexts/TestModeContext";

interface IncidentContentProps {
  allIncidents: (Incident | SimulatedIncident)[];
  handleUpdateIncident: (incidentId: string, status: Incident['status']) => void;
  handleAssignIncident?: (incidentId: string, assignee: string) => void;
  handleEscalateIncident?: (incidentId: string) => void;
  handleAddComment?: (incidentId: string, comment: string) => void;
}

const IncidentContent = ({ 
  allIncidents, 
  handleUpdateIncident,
  handleAssignIncident,
  handleEscalateIncident,
  handleAddComment 
}: IncidentContentProps) => {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSelectIncident = (incident: Incident | SimulatedIncident) => {
    // Find the most up-to-date version of the incident
    const updatedIncident = allIncidents.find(i => i.id === incident.id) || incident;
    setSelectedIncident(updatedIncident as Incident);
    setIsDialogOpen(true);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <div className="grid grid-cols-1 gap-6">
          <IncidentTimeline 
            incidents={allIncidents as Incident[]} 
            onSelectIncident={handleSelectIncident}
            onAssignIncident={handleAssignIncident}
            onEscalateIncident={handleEscalateIncident}
          />
        </div>
      </motion.div>
      
      <IncidentDetailPanel
        incident={selectedIncident}
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onUpdateIncident={handleUpdateIncident}
        onAssignIncident={handleAssignIncident}
        onAddComment={handleAddComment}
      />
    </>
  );
};

export default IncidentContent;

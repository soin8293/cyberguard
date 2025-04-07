
import { useEffect } from "react";
import { useTestMode } from "@/contexts/TestModeContext";

interface SimulationHandlerProps {
  testMode: boolean;
  simulateAttack: () => void;
}

const SimulationHandler = ({ testMode, simulateAttack }: SimulationHandlerProps) => {
  // Listen for simulation events
  useEffect(() => {
    const handleSimulateAttack = () => {
      simulateAttack();
    };
    
    document.addEventListener('simulate-attack', handleSimulateAttack);
    return () => document.removeEventListener('simulate-attack', handleSimulateAttack);
  }, [simulateAttack]);
  
  // Set up automatic attack simulation in test mode
  useEffect(() => {
    if (testMode) {
      // Initial simulation when test mode is turned on
      setTimeout(() => {
        document.dispatchEvent(new CustomEvent('simulate-attack'));
      }, 3000);
      
      const interval = setInterval(() => {
        document.dispatchEvent(new CustomEvent('simulate-attack'));
      }, 20000); // Simulate a new attack every 20 seconds
      
      return () => clearInterval(interval);
    }
  }, [testMode]);
  
  return null; // This is a logic-only component, no UI
};

export default SimulationHandler;


import { createContext, useContext, useState, ReactNode } from "react";
import { useToast } from "@/hooks/use-toast";

interface TestModeContextType {
  testMode: boolean;
  setTestMode: (value: boolean) => void;
  simulateAttack: () => void;
}

const TestModeContext = createContext<TestModeContextType | undefined>(undefined);

export function TestModeProvider({ children }: { children: ReactNode }) {
  const [testMode, setTestMode] = useState(false);
  const { toast } = useToast();

  const simulateAttack = () => {
    if (!testMode) return;
    
    // We'll implement this later when connected to the incidents page
    toast({
      title: "Attack Simulation",
      description: "Test mode is active. Simulating attacks...",
      duration: 3000,
    });
  };

  return (
    <TestModeContext.Provider value={{ testMode, setTestMode, simulateAttack }}>
      {children}
    </TestModeContext.Provider>
  );
}

export function useTestMode() {
  const context = useContext(TestModeContext);
  if (context === undefined) {
    throw new Error("useTestMode must be used within a TestModeProvider");
  }
  return context;
}

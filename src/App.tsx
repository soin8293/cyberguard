
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { TestModeProvider, useTestMode } from "@/contexts/TestModeContext";
import { useEffect } from "react";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Threats from "./pages/Threats";
import Incidents from "./pages/Incidents";
import Vulnerabilities from "./pages/Vulnerabilities";
import Awareness from "./pages/Awareness";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Chat from "./pages/Chat";

const queryClient = new QueryClient();

// Wrapper component to use the context inside routes
const AppContent = () => {
  const { simulateAttack } = useTestMode();
  
  useEffect(() => {
    const handleSimulateAttack = () => {
      simulateAttack();
    };
    
    document.addEventListener('simulate-attack', handleSimulateAttack);
    return () => document.removeEventListener('simulate-attack', handleSimulateAttack);
  }, [simulateAttack]);
  
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/threats" element={<Threats />} />
        <Route path="/incidents" element={<Incidents />} />
        <Route path="/vulnerabilities" element={<Vulnerabilities />} />
        <Route path="/awareness" element={<Awareness />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <TestModeProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </TestModeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

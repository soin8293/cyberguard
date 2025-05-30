
import { ShieldAlert } from "lucide-react";
import { Switch } from "../ui/switch";
import { useTestMode } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";

export const TestModeToggle = () => {
  const { testMode, setTestMode } = useTestMode();
  const { toast } = useToast();

  const handleTestModeToggle = (checked: boolean) => {
    setTestMode(checked);
    
    if (checked) {
      setTimeout(() => {
        document.dispatchEvent(new CustomEvent('simulate-attack'));
      }, 1000);
    }
    
    toast({
      title: checked ? "Test Mode Activated" : "Test Mode Deactivated",
      description: checked 
        ? "Simulated attacks and automated responses are now enabled." 
        : "Returning to normal operation mode.",
      duration: 3000,
    });
  };

  return (
    <div className="flex items-center gap-2">
      <ShieldAlert size={18} className={testMode ? "text-primary animate-pulse" : "text-primary"} />
      <span className="text-sm font-medium mr-2">Test Mode</span>
      <Switch 
        checked={testMode} 
        onCheckedChange={handleTestModeToggle} 
        className="data-[state=checked]:bg-primary"
      />
    </div>
  );
};

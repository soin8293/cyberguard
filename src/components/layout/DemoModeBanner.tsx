
import { AlertTriangle, Settings, Database } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { IS_DEMO_MODE, DEMO_MODE_MESSAGE } from "@/config/environment";
import { firebaseService } from "@/services/firebase";

export const DemoModeBanner = () => {
  if (!IS_DEMO_MODE) return null;

  const handleConfigureFirebase = () => {
    window.open('https://console.firebase.google.com/', '_blank');
  };

  return (
    <Alert className="mb-4 border-orange-200 bg-orange-50">
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4" />
          <span>{DEMO_MODE_MESSAGE}</span>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          onClick={handleConfigureFirebase}
          className="ml-4"
        >
          <Settings className="h-4 w-4 mr-2" />
          Configure Firebase
        </Button>
      </AlertDescription>
    </Alert>
  );
};

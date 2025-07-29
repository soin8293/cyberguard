import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertCircle, ExternalLink, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { KibanaDashboard } from '@/services/kibana/kibanaService';

interface KibanaEmbeddedProps {
  dashboardId?: string;
  dashboard?: KibanaDashboard;
  height?: string;
  autoRefresh?: boolean;
  refreshInterval?: number; // in seconds
  className?: string;
}

const KibanaEmbedded: React.FC<KibanaEmbeddedProps> = ({
  dashboardId,
  dashboard,
  height = '600px',
  autoRefresh = false,
  refreshInterval = 30,
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentDashboard, setCurrentDashboard] = useState<KibanaDashboard | null>(dashboard || null);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    if (dashboard) {
      setCurrentDashboard(dashboard);
      setIsLoading(false);
    } else if (dashboardId) {
      // In a real implementation, fetch dashboard data here
      setIsLoading(false);
      setError('Dashboard loading not implemented yet');
    }
  }, [dashboardId, dashboard]);

  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(() => {
        handleRefresh();
      }, refreshInterval * 1000);

      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval]);

  const handleRefresh = () => {
    setLastRefresh(new Date());
    // In a real implementation, this would refresh the iframe or fetch new data
  };

  const handleOpenInKibana = () => {
    if (currentDashboard?.embedUrl) {
      const fullUrl = currentDashboard.embedUrl.replace('?embed=true', '');
      window.open(fullUrl, '_blank');
    }
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <CardTitle>Loading Dashboard...</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center" style={{ height }}>
            <div className="text-center">
              <div className="animate-pulse bg-muted rounded-lg w-full h-32 mb-4"></div>
              <p className="text-muted-foreground">Loading Kibana dashboard...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <span>Dashboard Error</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <div className="mt-4">
            <Button variant="outline" onClick={() => setError(null)}>
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentDashboard) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>No Dashboard Available</CardTitle>
          <CardDescription>
            Unable to load the requested dashboard. Please check your Kibana configuration.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Make sure Kibana is running and accessible at the configured URL.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <span>{currentDashboard.title}</span>
              <Badge variant="secondary">Kibana</Badge>
            </CardTitle>
            {currentDashboard.description && (
              <CardDescription>{currentDashboard.description}</CardDescription>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {autoRefresh && (
              <Badge variant="outline" className="text-xs">
                Auto-refresh: {refreshInterval}s
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw className="h-3 w-3 mr-1" />
              Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={handleOpenInKibana}>
              <ExternalLink className="h-3 w-3 mr-1" />
              Open in Kibana
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden" style={{ height }}>
          {currentDashboard.embedUrl && currentDashboard.embedUrl !== '#' ? (
            <iframe
              src={currentDashboard.embedUrl}
              width="100%"
              height="100%"
              frameBorder="0"
              title={currentDashboard.title}
              className="w-full h-full"
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-muted/30">
              <div className="text-center">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Demo Mode</h3>
                <p className="text-muted-foreground mb-4">
                  Kibana dashboard would be embedded here in production
                </p>
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  {currentDashboard.visualizations.map((viz, index) => (
                    <div key={viz.id} className="bg-background border rounded-lg p-3">
                      <h4 className="text-sm font-medium mb-1">{viz.title}</h4>
                      <Badge variant="outline" className="text-xs">
                        {viz.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
          <span>Last updated: {lastRefresh.toLocaleTimeString()}</span>
          <span>{currentDashboard.visualizations.length} visualizations</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default KibanaEmbedded;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, ExternalLink, RefreshCw, Settings } from 'lucide-react';
import { KibanaVisualization as KibanaVisualizationType } from '@/services/kibana/kibanaService';

interface KibanaVisualizationProps {
  visualization: KibanaVisualizationType;
  timeRange?: {
    from: string;
    to: string;
  };
  height?: string;
  showControls?: boolean;
  className?: string;
}

const KibanaVisualization: React.FC<KibanaVisualizationProps> = ({
  visualization,
  timeRange = { from: 'now-24h', to: 'now' },
  height = '400px',
  showControls = true,
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [currentTimeRange, setCurrentTimeRange] = useState(timeRange);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleTimeRangeChange = (newRange: string) => {
    const ranges = {
      '15m': { from: 'now-15m', to: 'now' },
      '1h': { from: 'now-1h', to: 'now' },
      '24h': { from: 'now-24h', to: 'now' },
      '7d': { from: 'now-7d', to: 'now' },
      '30d': { from: 'now-30d', to: 'now' }
    };
    
    setCurrentTimeRange(ranges[newRange as keyof typeof ranges] || timeRange);
    setLastRefresh(new Date());
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setLastRefresh(new Date());
    setTimeout(() => setIsLoading(false), 500);
  };

  const handleOpenInKibana = () => {
    if (visualization.embedUrl && visualization.embedUrl !== '#') {
      window.open(visualization.embedUrl, '_blank');
    }
  };

  const getVisualizationIcon = () => {
    switch (visualization.type) {
      case 'line':
        return '📈';
      case 'bar':
        return '📊';
      case 'pie':
        return '🥧';
      case 'metric':
        return '🎯';
      case 'table':
        return '📋';
      case 'heatmap':
        return '🗺️';
      default:
        return '📊';
    }
  };

  const getMockVisualizationContent = () => {
    switch (visualization.type) {
      case 'metric':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">87.3%</div>
              <div className="text-sm text-muted-foreground">System Health</div>
              <Badge variant={87.3 > 90 ? 'default' : 'secondary'} className="mt-2">
                {87.3 > 90 ? 'Excellent' : 'Good'}
              </Badge>
            </div>
          </div>
        );
      case 'line':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-64 h-32 bg-gradient-to-r from-primary/20 to-primary/40 rounded-lg mb-4 flex items-end justify-center">
                <div className="flex space-x-1 items-end pb-4">
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="w-3 bg-primary rounded-t"
                      style={{ height: `${Math.random() * 60 + 20}px` }}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Time series data</p>
            </div>
          </div>
        );
      case 'pie':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-32 h-32 rounded-full bg-gradient-conic from-primary via-secondary to-accent mx-auto mb-4"></div>
              <p className="text-sm text-muted-foreground">Distribution chart</p>
            </div>
          </div>
        );
      case 'table':
        return (
          <div className="p-4">
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm">Item {i + 1}</span>
                  <Badge variant="outline">{Math.floor(Math.random() * 100)}</Badge>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-64 h-32 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg mb-4 flex items-center justify-center">
                <span className="text-4xl">{getVisualizationIcon()}</span>
              </div>
              <p className="text-sm text-muted-foreground">{visualization.type} visualization</p>
            </div>
          </div>
        );
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <span>{getVisualizationIcon()}</span>
              <span>{visualization.title}</span>
              <Badge variant="outline" className="ml-2">
                {visualization.type}
              </Badge>
            </CardTitle>
            <CardDescription>
              Last updated: {lastRefresh.toLocaleTimeString()}
            </CardDescription>
          </div>
          {showControls && (
            <div className="flex items-center space-x-2">
              <Select onValueChange={handleTimeRangeChange} defaultValue="24h">
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15m">15m</SelectItem>
                  <SelectItem value="1h">1h</SelectItem>
                  <SelectItem value="24h">24h</SelectItem>
                  <SelectItem value="7d">7d</SelectItem>
                  <SelectItem value="30d">30d</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
              <Button variant="outline" size="sm" onClick={handleOpenInKibana}>
                <ExternalLink className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden" style={{ height }}>
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">Loading visualization...</p>
              </div>
            </div>
          ) : visualization.embedUrl && visualization.embedUrl !== '#' ? (
            <iframe
              src={visualization.embedUrl}
              width="100%"
              height="100%"
              frameBorder="0"
              title={visualization.title}
              className="w-full h-full"
            />
          ) : (
            <div className="h-full bg-muted/30">
              {getMockVisualizationContent()}
            </div>
          )}
        </div>
        <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
          <span>Range: {currentTimeRange.from} to {currentTimeRange.to}</span>
          <span>ID: {visualization.savedObjectId}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default KibanaVisualization;
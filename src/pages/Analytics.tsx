import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import KibanaEmbedded from '@/components/kibana/KibanaEmbedded';
import KibanaVisualization from '@/components/kibana/KibanaVisualization';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Activity, BarChart3, Eye, Settings } from 'lucide-react';
import { useKibanaDashboards, useKibanaHealth } from '@/hooks/useKibanaData';
import { motion } from 'framer-motion';

const Analytics = () => {
  const [selectedDashboard, setSelectedDashboard] = useState<string>('security-overview');
  const { dashboards, isLoading: dashboardsLoading } = useKibanaDashboards({ autoRefresh: true, refreshInterval: 60 });
  const { health } = useKibanaHealth();

  const mockVisualizations = [
    {
      id: 'threat-trends',
      title: 'Threat Detection Trends',
      type: 'line' as const,
      savedObjectId: 'threat-trends-viz',
      embedUrl: '#'
    },
    {
      id: 'incident-status',
      title: 'Incident Status Distribution',
      type: 'pie' as const,
      savedObjectId: 'incident-dist-viz',
      embedUrl: '#'
    },
    {
      id: 'system-health',
      title: 'System Health Score',
      type: 'metric' as const,
      savedObjectId: 'health-metric-viz',
      embedUrl: '#'
    },
    {
      id: 'vulnerability-table',
      title: 'Top Vulnerabilities',
      type: 'table' as const,
      savedObjectId: 'vuln-table-viz',
      embedUrl: '#'
    }
  ];

  const selectedDashboardData = dashboards.find(d => d.id === selectedDashboard) || {
    id: 'security-overview',
    title: 'Security Overview Dashboard',
    description: 'Comprehensive security monitoring and analytics',
    embedUrl: '#',
    visualizations: mockVisualizations
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Analytics & Monitoring</h1>
              <p className="text-muted-foreground">
                Real-time security analytics powered by Kibana and Elasticsearch
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {health && (
                <Badge 
                  variant={health.overall === 'healthy' ? 'default' : 'destructive'}
                  className="flex items-center space-x-1"
                >
                  <Activity className="h-3 w-3" />
                  <span>{health.overall}</span>
                </Badge>
              )}
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Configure
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Dashboard Selection */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Dashboard Selection</span>
                  </CardTitle>
                  <CardDescription>Choose from available Kibana dashboards</CardDescription>
                </div>
                <Select value={selectedDashboard} onValueChange={setSelectedDashboard}>
                  <SelectTrigger className="w-64">
                    <SelectValue placeholder="Select dashboard" />
                  </SelectTrigger>
                  <SelectContent>
                    {dashboardsLoading ? (
                      <SelectItem value="loading" disabled>Loading dashboards...</SelectItem>
                    ) : (
                      dashboards.map((dashboard) => (
                        <SelectItem key={dashboard.id} value={dashboard.id}>
                          {dashboard.title}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
          </Card>
        </motion.div>

        {/* Main Content */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="dashboard" className="flex items-center space-x-2">
              <Eye className="h-4 w-4" />
              <span>Dashboard View</span>
            </TabsTrigger>
            <TabsTrigger value="visualizations" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Visualizations</span>
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span>Live Logs</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <KibanaEmbedded
                dashboard={selectedDashboardData}
                height="700px"
                autoRefresh={true}
                refreshInterval={30}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="visualizations" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {mockVisualizations.map((viz, index) => (
                <motion.div
                  key={viz.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 + index * 0.1 }}
                >
                  <KibanaVisualization
                    visualization={viz}
                    height="350px"
                    showControls={true}
                  />
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="logs" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Live Security Logs</CardTitle>
                  <CardDescription>
                    Real-time log streaming from Elasticsearch
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg p-4 h-96 overflow-y-auto bg-muted/30">
                    <div className="font-mono text-sm space-y-1">
                      {[...Array(20)].map((_, i) => (
                        <div key={i} className="flex items-center space-x-2 text-xs">
                          <span className="text-muted-foreground">
                            {new Date(Date.now() - i * 1000).toISOString()}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {['INFO', 'WARN', 'ERROR'][Math.floor(Math.random() * 3)]}
                          </Badge>
                          <span>Security event #{1000 - i}: Sample log entry for demonstration</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 text-sm text-muted-foreground">
                    Live stream from indices: security-threats-*, security-incidents-*, security-vulnerabilities-*
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>

        {/* System Status */}
        {health && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">ELK Stack Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${health.elasticsearch ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="text-sm">Elasticsearch</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${health.kibana ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="text-sm">Kibana</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${health.logstash ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="text-sm">Logstash</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
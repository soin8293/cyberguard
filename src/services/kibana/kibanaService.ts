import { CONFIG } from '@/config/environment';
import { APIResponse } from '@/types/backend';

export interface KibanaVisualization {
  id: string;
  title: string;
  type: 'line' | 'bar' | 'pie' | 'metric' | 'table' | 'heatmap';
  savedObjectId: string;
  embedUrl: string;
}

export interface KibanaDashboard {
  id: string;
  title: string;
  description?: string;
  embedUrl: string;
  visualizations: KibanaVisualization[];
}

export interface LogQuery {
  index: string;
  query: string;
  timeRange: {
    from: string;
    to: string;
  };
  filters?: Record<string, any>[];
  aggregations?: Record<string, any>;
}

export interface LogSearchResult {
  hits: {
    total: number;
    hits: Array<{
      _id: string;
      _source: Record<string, any>;
      _score: number;
    }>;
  };
  aggregations?: Record<string, any>;
}

class KibanaService {
  private kibanaUrl: string;
  private elasticsearchUrl: string;

  constructor() {
    this.kibanaUrl = CONFIG.KIBANA_URL || 'http://localhost:5601';
    this.elasticsearchUrl = CONFIG.ELASTICSEARCH_URL || 'http://localhost:9200';
  }

  // Dashboard management
  async getDashboards(): Promise<KibanaDashboard[]> {
    try {
      const response = await fetch(`${this.kibanaUrl}/api/saved_objects/_find?type=dashboard&per_page=100`, {
        headers: {
          'Content-Type': 'application/json',
          'kbn-xsrf': 'true'
        }
      });
      
      const data = await response.json();
      return data.saved_objects.map((dashboard: any) => ({
        id: dashboard.id,
        title: dashboard.attributes.title,
        description: dashboard.attributes.description,
        embedUrl: `${this.kibanaUrl}/app/dashboards#/view/${dashboard.id}?embed=true&_g=(filters:!(),refreshInterval:(pause:!t,value:0),time:(from:now-24h,to:now))`,
        visualizations: []
      }));
    } catch (error) {
      console.error('Error fetching Kibana dashboards:', error);
      return this.getMockDashboards();
    }
  }

  async getDashboard(dashboardId: string): Promise<KibanaDashboard | null> {
    try {
      const response = await fetch(`${this.kibanaUrl}/api/saved_objects/dashboard/${dashboardId}`, {
        headers: {
          'Content-Type': 'application/json',
          'kbn-xsrf': 'true'
        }
      });
      
      const dashboard = await response.json();
      
      return {
        id: dashboard.id,
        title: dashboard.attributes.title,
        description: dashboard.attributes.description,
        embedUrl: `${this.kibanaUrl}/app/dashboards#/view/${dashboard.id}?embed=true&_g=(filters:!(),refreshInterval:(pause:!t,value:0),time:(from:now-24h,to:now))`,
        visualizations: await this.getDashboardVisualizations(dashboard.attributes.panelsJSON)
      };
    } catch (error) {
      console.error('Error fetching Kibana dashboard:', error);
      return null;
    }
  }

  private async getDashboardVisualizations(panelsJSON: string): Promise<KibanaVisualization[]> {
    try {
      const panels = JSON.parse(panelsJSON);
      const visualizations: KibanaVisualization[] = [];
      
      for (const panel of panels) {
        if (panel.type === 'visualization') {
          const viz = await this.getVisualization(panel.id);
          if (viz) visualizations.push(viz);
        }
      }
      
      return visualizations;
    } catch (error) {
      console.error('Error parsing dashboard panels:', error);
      return [];
    }
  }

  async getVisualization(vizId: string): Promise<KibanaVisualization | null> {
    try {
      const response = await fetch(`${this.kibanaUrl}/api/saved_objects/visualization/${vizId}`, {
        headers: {
          'Content-Type': 'application/json',
          'kbn-xsrf': 'true'
        }
      });
      
      const viz = await response.json();
      
      return {
        id: viz.id,
        title: viz.attributes.title,
        type: this.mapVisualizationType(viz.attributes.visState),
        savedObjectId: viz.id,
        embedUrl: `${this.kibanaUrl}/app/visualize#/edit/${viz.id}?embed=true&_g=(filters:!(),refreshInterval:(pause:!t,value:0),time:(from:now-24h,to:now))`
      };
    } catch (error) {
      console.error('Error fetching visualization:', error);
      return null;
    }
  }

  private mapVisualizationType(visState: string): 'line' | 'bar' | 'pie' | 'metric' | 'table' | 'heatmap' {
    try {
      const state = JSON.parse(visState);
      const type = state.type;
      
      switch (type) {
        case 'line': return 'line';
        case 'histogram': return 'bar';
        case 'pie': return 'pie';
        case 'metric': return 'metric';
        case 'table': return 'table';
        case 'heatmap': return 'heatmap';
        default: return 'bar';
      }
    } catch {
      return 'bar';
    }
  }

  // Log search and analytics
  async searchLogs(query: LogQuery): Promise<LogSearchResult> {
    try {
      const searchBody = {
        query: {
          bool: {
            must: [
              {
                query_string: {
                  query: query.query || '*'
                }
              },
              {
                range: {
                  '@timestamp': {
                    gte: query.timeRange.from,
                    lte: query.timeRange.to
                  }
                }
              }
            ],
            filter: query.filters || []
          }
        },
        sort: [{ '@timestamp': { order: 'desc' } }],
        aggs: query.aggregations || {}
      };

      const response = await fetch(`${this.elasticsearchUrl}/${query.index}/_search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(searchBody)
      });
      
      return await response.json();
    } catch (error) {
      console.error('Error searching logs:', error);
      return {
        hits: { total: 0, hits: [] },
        aggregations: {}
      };
    }
  }

  async getSecurityMetrics(timeRange: { from: string; to: string }) {
    const queries = [
      {
        index: 'security-threats-*',
        query: '*',
        timeRange,
        aggregations: {
          threat_types: {
            terms: { field: 'threat_type.keyword' }
          },
          severity_distribution: {
            terms: { field: 'severity_level.keyword' }
          }
        }
      },
      {
        index: 'security-incidents-*',
        query: '*',
        timeRange,
        aggregations: {
          incident_status: {
            terms: { field: 'status.keyword' }
          },
          incidents_over_time: {
            date_histogram: {
              field: '@timestamp',
              interval: '1h'
            }
          }
        }
      }
    ];

    const results = await Promise.all(queries.map(q => this.searchLogs(q)));
    
    return {
      threats: results[0],
      incidents: results[1]
    };
  }

  // Mock data for development/demo mode
  private getMockDashboards(): KibanaDashboard[] {
    return [
      {
        id: 'security-overview',
        title: 'Security Overview',
        description: 'Main security monitoring dashboard',
        embedUrl: '#',
        visualizations: [
          {
            id: 'threat-trends',
            title: 'Threat Trends',
            type: 'line',
            savedObjectId: 'threat-trends-viz',
            embedUrl: '#'
          },
          {
            id: 'incident-distribution',
            title: 'Incident Distribution',
            type: 'pie',
            savedObjectId: 'incident-dist-viz',
            embedUrl: '#'
          }
        ]
      },
      {
        id: 'performance-monitoring',
        title: 'Performance Monitoring',
        description: 'Application performance and resource utilization',
        embedUrl: '#',
        visualizations: [
          {
            id: 'response-times',
            title: 'API Response Times',
            type: 'line',
            savedObjectId: 'response-times-viz',
            embedUrl: '#'
          },
          {
            id: 'error-rates',
            title: 'Error Rates',
            type: 'metric',
            savedObjectId: 'error-rates-viz',
            embedUrl: '#'
          }
        ]
      }
    ];
  }

  // Data ingestion helpers
  async ingestSecurityEvent(eventType: 'threat' | 'incident' | 'vulnerability', data: any): Promise<boolean> {
    try {
      const logstashUrl = CONFIG.LOGSTASH_URL || 'http://localhost:5000';
      
      const enrichedData = {
        ...data,
        event_type: eventType,
        timestamp: new Date().toISOString(),
        source_system: 'security_monitor'
      };

      const response = await fetch(logstashUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(enrichedData)
      });

      return response.ok;
    } catch (error) {
      console.error('Error ingesting security event:', error);
      return false;
    }
  }
}

export const kibanaService = new KibanaService();
export default kibanaService;
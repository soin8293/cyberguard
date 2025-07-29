# ELK Stack Integration for Security Monitor

This document provides a comprehensive guide for setting up and using the ELK Stack (Elasticsearch, Logstash, Kibana) integration with the Security Monitor application.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React App     │    │    Logstash     │    │ Elasticsearch   │
│                 │───▶│                 │───▶│                 │
│ Security Events │    │ Data Pipeline   │    │   Data Storage  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │              ┌─────────────────┐             │
         └─────────────▶│     Kibana      │◀────────────┘
                        │                 │
                        │   Dashboards    │
                        │ & Visualizations│
                        └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose installed
- At least 4GB RAM available
- Ports 5601, 9200, 5000, 5044 available

### Setup
1. Run the setup script:
   ```bash
   chmod +x setup-elk.sh
   ./setup-elk.sh
   ```

2. Wait for all services to start (usually 2-3 minutes)

3. Access Kibana at `http://localhost:5601`

## 📁 Directory Structure

```
├── docker-compose.elk.yml          # ELK Stack configuration
├── setup-elk.sh                    # Automated setup script
├── config/
│   ├── elasticsearch/
│   │   └── elasticsearch.yml       # Elasticsearch configuration
│   ├── logstash/
│   │   ├── logstash.yml           # Logstash main config
│   │   ├── pipeline/
│   │   │   └── security-events.conf # Data processing pipeline
│   │   └── templates/             # Index templates
│   ├── kibana/
│   │   └── kibana.yml             # Kibana configuration
│   └── filebeat/
│       └── filebeat.yml           # Log shipping configuration
├── data/
│   └── elasticsearch/             # Elasticsearch data directory
└── logs/
    └── elk/                       # Service logs
```

## 🔧 Configuration

### Resource Allocation (Small Scale)
- **Elasticsearch**: 1GB heap size, single node
- **Logstash**: 512MB heap size, 2 pipeline workers
- **Kibana**: Standard configuration
- **Total RAM**: ~2-3GB

### Index Patterns
- `security-threats-*` - Threat detection events
- `security-incidents-*` - Security incidents
- `security-vulnerabilities-*` - Vulnerability data
- `security-metrics-*` - Application performance metrics

### Data Retention
- **Development**: 7 days
- **Production**: 30-90 days (configurable)
- **Archive**: Optional long-term storage

## 📊 Data Ingestion

### Frontend Integration
The React application automatically sends security events to Logstash:

```typescript
// Example: Sending threat data
await kibanaService.ingestSecurityEvent('threat', {
  threat_type: 'malware',
  severity_level: 'high',
  confidence_score: 0.85,
  source_ip: '192.168.1.100',
  affected_systems: ['web-server-01']
});
```

### API Endpoints
- **HTTP Input**: `http://localhost:5000` - Direct JSON ingestion
- **Beats Input**: `localhost:5044` - Filebeat log shipping
- **Application Integration**: Via React service layer

### Data Format
All events follow this structure:
```json
{
  "event_type": "threat|incident|vulnerability|metrics",
  "timestamp": "2024-01-20T12:00:00.000Z",
  "source_system": "security_monitor",
  // ... event-specific fields
}
```

## 📈 Dashboards & Visualizations

### Pre-built Dashboards
1. **Security Overview** - Main monitoring dashboard
2. **Threat Analysis** - Threat detection and trends
3. **Incident Management** - Incident tracking and response
4. **Performance Monitoring** - Application health metrics

### Custom Visualizations
- **Threat Distribution** (Pie Chart)
- **Incident Timeline** (Line Chart)
- **Geographic Threat Map** (Coordinate Map)
- **System Health Metrics** (Gauge/Metric)

### Creating Dashboards
1. Access Kibana at `http://localhost:5601`
2. Go to "Dashboard" → "Create new dashboard"
3. Add visualizations from the library
4. Configure time ranges and filters
5. Save and share

## 🔍 Monitoring & Alerting

### Health Monitoring
```bash
# Check Elasticsearch health
curl http://localhost:9200/_cluster/health

# Check Kibana status
curl http://localhost:5601/api/status

# View container logs
docker-compose -f docker-compose.elk.yml logs -f
```

### Performance Metrics
- **Indexing Rate**: Events per second
- **Search Latency**: Query response time
- **Storage Usage**: Index size and growth
- **Memory Usage**: JVM heap utilization

### Alerting (Kibana Watcher)
Configure alerts for:
- High-severity threats
- System health degradation
- Unusual activity patterns
- Data ingestion failures

## 🛠️ Troubleshooting

### Common Issues

#### Elasticsearch fails to start
```bash
# Check available memory
free -h

# Increase virtual memory
sudo sysctl -w vm.max_map_count=262144

# Check disk space
df -h
```

#### Logstash pipeline errors
```bash
# View Logstash logs
docker logs logstash

# Test pipeline configuration
docker exec logstash bin/logstash --config.test_and_exit
```

#### Kibana connection issues
```bash
# Verify Elasticsearch is accessible
curl http://localhost:9200

# Check Kibana logs
docker logs kibana
```

### Performance Optimization

#### Small Scale (< 1M events/day)
- Single Elasticsearch node
- 1 Logstash worker
- 7-day retention

#### Medium Scale (1M-10M events/day)
- 3-node Elasticsearch cluster
- 2-4 Logstash workers
- 30-day retention

#### Large Scale (> 10M events/day)
- Multi-node cluster
- Dedicated ingest nodes
- Hot/warm architecture

## 🔐 Security Configuration

### Basic Security
- Change default passwords
- Enable HTTPS/TLS
- Configure firewall rules
- Regular security updates

### Production Hardening
- X-Pack Security (if using Elastic license)
- Role-based access control
- Audit logging
- Network segmentation

## 📚 Integration with React App

### Service Integration
The `kibanaService` provides seamless integration:

```typescript
// Get dashboards
const dashboards = await kibanaService.getDashboards();

// Search logs
const results = await kibanaService.searchLogs({
  index: 'security-threats-*',
  query: 'severity_level:high',
  timeRange: { from: 'now-24h', to: 'now' }
});

// Get metrics
const metrics = await kibanaService.getSecurityMetrics({
  from: 'now-7d',
  to: 'now'
});
```

### Component Usage
```tsx
// Embed full dashboard
<KibanaEmbedded 
  dashboardId="security-overview"
  height="600px"
  autoRefresh={true}
/>

// Individual visualization
<KibanaVisualization 
  visualization={threatTrendsViz}
  timeRange={{ from: 'now-24h', to: 'now' }}
/>
```

## 🚀 Deployment

### Development
```bash
# Start ELK stack
docker-compose -f docker-compose.elk.yml up -d

# Start React app
npm run dev
```

### Production
```bash
# Use production compose file
docker-compose -f docker-compose.elk.prod.yml up -d

# Enable proper security
# Configure SSL certificates
# Set up monitoring alerts
```

### Scaling
1. **Horizontal Scaling**: Add more Elasticsearch nodes
2. **Vertical Scaling**: Increase memory allocation
3. **Storage Scaling**: Add more disk space
4. **Network Optimization**: Use dedicated network

## 📞 Support

### Resources
- [Elasticsearch Documentation](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)
- [Logstash Documentation](https://www.elastic.co/guide/en/logstash/current/index.html)
- [Kibana Documentation](https://www.elastic.co/guide/en/kibana/current/index.html)

### Common Commands
```bash
# Start services
docker-compose -f docker-compose.elk.yml up -d

# Stop services
docker-compose -f docker-compose.elk.yml down

# View logs
docker-compose -f docker-compose.elk.yml logs -f [service_name]

# Reset data
docker-compose -f docker-compose.elk.yml down -v
```

---

For additional help or custom configuration, refer to the individual service documentation or contact the development team.
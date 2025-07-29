#!/bin/bash

# ELK Stack Setup Script for Security Monitor
# This script sets up Elasticsearch, Logstash, Kibana, and Filebeat for small-scale deployment

set -e

echo "🚀 Setting up ELK Stack for Security Monitor..."

# Check if Docker and Docker Compose are installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating configuration directories..."
mkdir -p config/elasticsearch
mkdir -p config/logstash/pipeline
mkdir -p config/logstash/templates
mkdir -p config/kibana
mkdir -p config/filebeat
mkdir -p data/elasticsearch
mkdir -p logs/elk

# Set proper permissions for Elasticsearch data directory
echo "🔐 Setting permissions..."
sudo chown -R 1000:1000 data/elasticsearch
sudo chmod 755 data/elasticsearch

# Create Elasticsearch index templates
echo "📋 Creating Elasticsearch index templates..."

# Threats index template
cat > config/logstash/templates/security-threats.json << 'EOF'
{
  "index_patterns": ["security-threats-*"],
  "settings": {
    "number_of_shards": 1,
    "number_of_replicas": 0,
    "index.lifecycle.name": "security-policy",
    "index.lifecycle.rollover_alias": "security-threats"
  },
  "mappings": {
    "properties": {
      "@timestamp": { "type": "date" },
      "threat_type": { "type": "keyword" },
      "severity_level": { "type": "keyword" },
      "confidence_score": { "type": "float" },
      "affected_systems": { "type": "keyword" },
      "source_ip": { "type": "ip" },
      "dest_ip": { "type": "ip" },
      "source_geo": {
        "properties": {
          "location": { "type": "geo_point" },
          "country_name": { "type": "keyword" },
          "city_name": { "type": "keyword" }
        }
      }
    }
  }
}
EOF

# Incidents index template
cat > config/logstash/templates/security-incidents.json << 'EOF'
{
  "index_patterns": ["security-incidents-*"],
  "settings": {
    "number_of_shards": 1,
    "number_of_replicas": 0
  },
  "mappings": {
    "properties": {
      "@timestamp": { "type": "date" },
      "incident_id": { "type": "keyword" },
      "title": { "type": "text" },
      "severity": { "type": "keyword" },
      "status": { "type": "keyword" },
      "affected_systems": { "type": "keyword" },
      "assigned_to": { "type": "keyword" },
      "response_actions": { "type": "text" }
    }
  }
}
EOF

# Vulnerabilities index template
cat > config/logstash/templates/security-vulnerabilities.json << 'EOF'
{
  "index_patterns": ["security-vulnerabilities-*"],
  "settings": {
    "number_of_shards": 1,
    "number_of_replicas": 0
  },
  "mappings": {
    "properties": {
      "@timestamp": { "type": "date" },
      "cve_id": { "type": "keyword" },
      "severity": { "type": "keyword" },
      "cvss_score": { "type": "float" },
      "affected_systems": { "type": "keyword" },
      "patched": { "type": "boolean" },
      "patch_available": { "type": "boolean" }
    }
  }
}
EOF

# Metrics index template
cat > config/logstash/templates/security-metrics.json << 'EOF'
{
  "index_patterns": ["security-metrics-*"],
  "settings": {
    "number_of_shards": 1,
    "number_of_replicas": 0
  },
  "mappings": {
    "properties": {
      "@timestamp": { "type": "date" },
      "metric_name": { "type": "keyword" },
      "metric_value": { "type": "float" },
      "metric_unit": { "type": "keyword" },
      "service": { "type": "keyword" },
      "environment": { "type": "keyword" }
    }
  }
}
EOF

# Start ELK Stack
echo "🐳 Starting ELK Stack containers..."
docker-compose -f docker-compose.elk.yml up -d

# Wait for Elasticsearch to be ready
echo "⏳ Waiting for Elasticsearch to be ready..."
until curl -s http://localhost:9200/_cluster/health | grep -q '"status":"green\|yellow"'; do
    echo "Waiting for Elasticsearch..."
    sleep 10
done

echo "✅ Elasticsearch is ready!"

# Wait for Kibana to be ready
echo "⏳ Waiting for Kibana to be ready..."
until curl -s http://localhost:5601/api/status | grep -q '"state":"green"'; do
    echo "Waiting for Kibana..."
    sleep 10
done

echo "✅ Kibana is ready!"

# Create Kibana index patterns
echo "📊 Creating Kibana index patterns..."

# Security Threats index pattern
curl -X POST "localhost:5601/api/saved_objects/index-pattern/security-threats-*" \
  -H "Content-Type: application/json" \
  -H "kbn-xsrf: true" \
  -d '{
    "attributes": {
      "title": "security-threats-*",
      "timeFieldName": "@timestamp"
    }
  }' || echo "Index pattern may already exist"

# Security Incidents index pattern
curl -X POST "localhost:5601/api/saved_objects/index-pattern/security-incidents-*" \
  -H "Content-Type: application/json" \
  -H "kbn-xsrf: true" \
  -d '{
    "attributes": {
      "title": "security-incidents-*",
      "timeFieldName": "@timestamp"
    }
  }' || echo "Index pattern may already exist"

# Create sample data
echo "📝 Ingesting sample security data..."

# Sample threat data
curl -X POST "localhost:5000" \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "threat",
    "threat_type": "malware",
    "severity_level": "high",
    "confidence_score": 0.85,
    "source_ip": "192.168.1.100",
    "affected_systems": ["web-server-01", "db-server-01"],
    "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)'"
  }' || echo "Logstash may not be ready yet"

# Sample incident data
curl -X POST "localhost:5000" \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "incident",
    "incident_id": "INC-001",
    "title": "Suspicious Network Activity",
    "severity": "medium",
    "status": "investigating",
    "affected_systems": ["firewall-01"],
    "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)'"
  }' || echo "Logstash may not be ready yet"

echo ""
echo "🎉 ELK Stack setup complete!"
echo ""
echo "📋 Access Information:"
echo "   Elasticsearch: http://localhost:9200"
echo "   Kibana:        http://localhost:5601"
echo "   Logstash:      http://localhost:5000 (HTTP input)"
echo ""
echo "🔧 Next Steps:"
echo "   1. Access Kibana at http://localhost:5601"
echo "   2. Create dashboards for your security data"
echo "   3. Configure alerts and watchers"
echo "   4. Update your application to send data to Logstash"
echo ""
echo "📊 Index Patterns Created:"
echo "   - security-threats-*"
echo "   - security-incidents-*"
echo "   - security-vulnerabilities-*"
echo "   - security-metrics-*"
echo ""
echo "🛠️  To stop the stack: docker-compose -f docker-compose.elk.yml down"
echo "🗑️  To remove data: docker-compose -f docker-compose.elk.yml down -v"
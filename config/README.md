# config — ELK stack configuration

Backend observability stack used for log/metric analysis, APM and the operational-intelligence
dashboards embedded in the app. Tuned for small-scale, resource-efficient deployment.

| File | Purpose |
| --- | --- |
| `elasticsearch/elasticsearch.yml` | Single-node cluster, memory limits, index settings for security events |
| `logstash/logstash.yml` | Logstash node settings and pipeline workers |
| `logstash/pipeline/security-events.conf` | Ingest pipeline: parses/enriches security events (Zeek, ModSecurity, app logs) and writes them to Elasticsearch |
| `kibana/kibana.yml` | Kibana server config, Elasticsearch host, embedding/iframe settings |
| `filebeat/filebeat.yml` | Log shipping inputs and output to Logstash |

Related files at the repository root: `docker-compose.elk.yml`, `setup-elk.sh`, `README.elk.md`.

## How the frontend consumes this

```
Filebeat → Logstash (security-events.conf) → Elasticsearch → Kibana
                                                   │
                    src/services/kibana/kibanaService.ts + services/api/kibanaEndpoints.ts
                                                   │
                            src/hooks/useKibanaData.ts → src/components/kibana/*
                                                   │
                                          src/pages/Analytics.tsx
```

## Rules

- Keep resource limits conservative (heap sizes, workers) — this targets small deployments.
- Any new index or field must be reflected in `security-events.conf` **and** in the query paths in
  `src/services/api/kibanaEndpoints.ts`.
- Kibana must allow embedding for `components/kibana/KibanaEmbedded` to work; check
  `server.publicBaseUrl` and CSP frame-ancestors in `kibana.yml`.
- No credentials in these files — use environment variables from the compose file.

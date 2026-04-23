export const sampleData = {
  "nodes": [
    {
      "id": "dataset1",
      "type": "Dataset",
      "label": "RAW_TRANSACTIONS",
      "description": "Raw transaction data from payment systems",
      "lastRunTime": "2024-01-15T10:30:00Z",
      "tableMetadata": {
        "totalFields": 12,
        "observations": "2.5M rows",
        "lineNumber": "1-2500000",
        "dataQuality": "98.5%",
        "lastUpdated": "2 hours ago",
        "libraryName": "PAYMENT_LIB",
        "macroName": "TXN_INGEST_M",
        "status": "note",
        "fields": [
          { "name": "transaction_id", "type": "VARCHAR", "isPrimary": true, "lineage": [] },
          { "name": "amount", "type": "DECIMAL", "lineage": [] },
          { "name": "currency", "type": "VARCHAR", "lineage": [] },
          { "name": "timestamp", "type": "TIMESTAMP", "lineage": [] },
          { "name": "merchant_id", "type": "VARCHAR", "lineage": [] },
          { "name": "customer_id", "type": "VARCHAR", "lineage": [] },
          { "name": "payment_method", "type": "VARCHAR", "lineage": [] },
          { "name": "status", "type": "VARCHAR", "lineage": [] },
          { "name": "country_code", "type": "CHAR", "lineage": [] },
          { "name": "created_at", "type": "TIMESTAMP", "lineage": [] },
          { "name": "updated_at", "type": "TIMESTAMP", "lineage": [] },
          { "name": "metadata", "type": "JSON", "lineage": [] }
        ]
      }
    },
    {
      "id": "job1",
      "type": "Job",
      "label": "CLEAN_TRANSACTIONS_ETL",
      "description": "Data cleaning job for transaction validation",
      "lastRunTime": "2024-01-15T11:00:00Z",
      "tableMetadata": {
        "totalFields": 8,
        "observations": "Processing pipeline",
        "lineNumber": "—",
        "dataQuality": "96.1%",
        "lastUpdated": "1 hour ago",
        "libraryName": "ETL_LIB",
        "macroName": "CLEAN_MACRO",
        "status": "warning",
        "fields": [
          { "name": "clean_status", "type": "VARCHAR" },
          { "name": "validation_errors", "type": "ARRAY" },
          { "name": "processed_amount", "type": "DECIMAL" },
          { "name": "normalized_currency", "type": "VARCHAR" },
          { "name": "merchant_category", "type": "VARCHAR" },
          { "name": "risk_score", "type": "DECIMAL" },
          { "name": "processing_timestamp", "type": "TIMESTAMP" },
          { "name": "data_quality_score", "type": "DECIMAL" }
        ]
      }
    },
    {
      "id": "dataset2",
      "type": "Dataset",
      "label": "CUSTOMER_PROFILES",
      "description": "Customer profile and demographic data",
      "lastRunTime": "2024-01-15T09:45:00Z",
      "tableMetadata": {
        "totalFields": 15,
        "observations": "500K rows",
        "lineNumber": "1-500000",
        "dataQuality": "99.8%",
        "lastUpdated": "5 hours ago",
        "libraryName": "CUSTOMER_LIB",
        "macroName": "CUST_PROC_M",
        "status": "error",
        "fields": [
          { "name": "customer_id", "type": "VARCHAR", "isPrimary": true },
          { "name": "first_name", "type": "VARCHAR" },
          { "name": "last_name", "type": "VARCHAR" },
          { "name": "email", "type": "VARCHAR" },
          { "name": "phone", "type": "VARCHAR" },
          { "name": "date_of_birth", "type": "DATE" },
          { "name": "address_line_1", "type": "VARCHAR" },
          { "name": "address_line_2", "type": "VARCHAR" },
          { "name": "city", "type": "VARCHAR" },
          { "name": "state", "type": "VARCHAR" },
          { "name": "postal_code", "type": "VARCHAR" },
          { "name": "country", "type": "VARCHAR" },
          { "name": "customer_segment", "type": "VARCHAR" },
          { "name": "registration_date", "type": "TIMESTAMP" },
          { "name": "last_login", "type": "TIMESTAMP" }
        ]
      }
    },
    {
      "id": "job2",
      "type": "Job",
      "label": "CUSTOMER_TRANSACTION_MERGE",
      "description": "Join customer data with transaction data",
      "lastRunTime": "2024-01-15T12:15:00Z",
      "tableMetadata": {
        "totalFields": 6,
        "observations": "Data pipeline",
        "lineNumber": "—",
        "dataQuality": "97.4%",
        "lastUpdated": "45 min ago",
        "libraryName": "MERGE_LIB",
        "macroName": "JOIN_MACRO",
        "status": "note",
        "fields": [
          { "name": "merge_key", "type": "VARCHAR" },
          { "name": "join_timestamp", "type": "TIMESTAMP" },
          { "name": "match_quality", "type": "DECIMAL" },
          { "name": "customer_enrichment", "type": "JSON" },
          { "name": "transaction_context", "type": "JSON" },
          { "name": "processing_notes", "type": "TEXT" }
        ]
      }
    },
    {
      "id": "dataset3",
      "type": "Dataset",
      "label": "ENRICHED_TRANSACTIONS",
      "description": "Transaction data enriched with customer information",
      "lastRunTime": "2024-01-15T12:30:00Z",
      "tableMetadata": {
        "totalFields": 20,
        "observations": "2.3M rows",
        "lineNumber": "1-2300000",
        "dataQuality": "99.2%",
        "lastUpdated": "30 min ago",
        "libraryName": "PAYMENT_LIB",
        "macroName": "ENRICH_M",
        "status": "warning",
        "fields": [
          { "name": "enriched_transaction_id", "type": "VARCHAR", "isPrimary": true, "lineage": [] },
          { "name": "transaction_id", "type": "VARCHAR", "lineage": [{"nodeId": "dataset1", "columnName": "transaction_id"}] },
          { "name": "customer_id", "type": "VARCHAR", "lineage": [{"nodeId": "dataset1", "columnName": "customer_id"}, {"nodeId": "dataset2", "columnName": "customer_id"}] },
          { "name": "customer_name", "type": "VARCHAR", "lineage": [{"nodeId": "dataset2", "columnName": "first_name"}, {"nodeId": "dataset2", "columnName": "last_name"}] },
          { "name": "customer_segment", "type": "VARCHAR", "lineage": [{"nodeId": "dataset2", "columnName": "customer_segment"}] },
          { "name": "amount", "type": "DECIMAL", "lineage": [{"nodeId": "dataset1", "columnName": "amount"}] },
          { "name": "currency", "type": "VARCHAR", "lineage": [{"nodeId": "dataset1", "columnName": "currency"}] },
          { "name": "merchant_id", "type": "VARCHAR", "lineage": [{"nodeId": "dataset1", "columnName": "merchant_id"}] },
          { "name": "timestamp", "type": "TIMESTAMP", "lineage": [{"nodeId": "dataset1", "columnName": "timestamp"}] },
          { "name": "risk_indicators", "type": "JSON", "lineage": [] }
        ]
      }
    },
    {
      "id": "job3",
      "type": "Job",
      "label": "REPORT_GENERATOR",
      "description": "Generate daily and monthly transaction reports",
      "lastRunTime": "2024-01-15T13:00:00Z",
      "tableMetadata": {
        "totalFields": 10,
        "observations": "Report engine",
        "lineNumber": "—",
        "dataQuality": "100%",
        "lastUpdated": "15 min ago",
        "libraryName": "REPORT_LIB",
        "macroName": "RPT_MACRO",
        "status": "note",
        "fields": [
          { "name": "report_id", "type": "VARCHAR" },
          { "name": "report_type", "type": "VARCHAR" },
          { "name": "aggregation_level", "type": "VARCHAR" },
          { "name": "time_period", "type": "VARCHAR" },
          { "name": "metrics", "type": "JSON" },
          { "name": "filters_applied", "type": "JSON" },
          { "name": "generated_at", "type": "TIMESTAMP" },
          { "name": "format", "type": "VARCHAR" },
          { "name": "output_location", "type": "VARCHAR" },
          { "name": "status", "type": "VARCHAR" }
        ]
      }
    },
    {
      "id": "dataset4",
      "type": "Dataset",
      "label": "DAILY_REPORTS",
      "description": "Daily transaction summary reports",
      "lastRunTime": "2024-01-15T13:15:00Z",
      "tableMetadata": {
        "totalFields": 8,
        "observations": "365 reports",
        "lineNumber": "1-365",
        "dataQuality": "100%",
        "lastUpdated": "10 min ago",
        "libraryName": "REPORT_LIB",
        "macroName": "DAILY_M",
        "status": "error",
        "fields": [
          { "name": "report_date", "type": "DATE", "isPrimary": true },
          { "name": "total_transactions", "type": "INTEGER" },
          { "name": "total_amount", "type": "DECIMAL" },
          { "name": "avg_transaction_value", "type": "DECIMAL" },
          { "name": "unique_customers", "type": "INTEGER" },
          { "name": "top_merchants", "type": "JSON" },
          { "name": "currency_breakdown", "type": "JSON" },
          { "name": "generated_timestamp", "type": "TIMESTAMP" }
        ]
      }
    }
  ],
  "edges": [
    {
      "source": "dataset1",
      "target": "job1",
      "label": "Data Validation",
      "description": "Clean and validate transaction data"
    },
    {
      "source": "dataset2",
      "target": "job2",
      "label": "Customer Lookup",
      "description": "Merge customer profile data"
    },
    {
      "source": "job1",
      "target": "job2",
      "label": "Join Process",
      "description": "Combine cleaned transactions with customer data"
    },
    {
      "source": "job2",
      "target": "dataset3",
      "label": "Data Enrichment",
      "description": "Output enriched transaction dataset"
    },
    {
      "source": "dataset3",
      "target": "job3",
      "label": "Report Generation",
      "description": "Generate analytics and reports"
    },
    {
      "source": "job3",
      "target": "dataset4",
      "label": "Daily Output",
      "description": "Store daily report data"
    }
  ]
};

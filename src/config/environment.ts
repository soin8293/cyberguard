
// Environment configuration with API key placeholders
export const CONFIG = {
  // API Configuration
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  WS_URL: import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws',
  
  // ELK Stack Configuration
  ELASTICSEARCH_URL: import.meta.env.VITE_ELASTICSEARCH_URL || 'http://localhost:9200',
  KIBANA_URL: import.meta.env.VITE_KIBANA_URL || 'http://localhost:5601',
  LOGSTASH_URL: import.meta.env.VITE_LOGSTASH_URL || 'http://localhost:5000',
  
  // Firebase Configuration (Placeholders)
  FIREBASE: {
    API_KEY: import.meta.env.VITE_FIREBASE_API_KEY || 'your-firebase-api-key-here',
    AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'your-project.firebaseapp.com',
    PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'your-project-id',
    STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'your-project.appspot.com',
    MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '123456789',
    APP_ID: import.meta.env.VITE_FIREBASE_APP_ID || '1:123456789:web:abcdef123456'
  },
  
  // Security Service API Keys (Placeholders)
  SECURITY_APIS: {
    ZEEK_API_KEY: import.meta.env.VITE_ZEEK_API_KEY || 'zeek-api-key-placeholder',
    ML_MODEL_API_KEY: import.meta.env.VITE_ML_MODEL_API_KEY || 'ml-model-api-key-placeholder',
    ELK_API_KEY: import.meta.env.VITE_ELK_API_KEY || 'elk-api-key-placeholder',
    MODSECURITY_API_KEY: import.meta.env.VITE_MODSECURITY_API_KEY || 'modsecurity-api-key-placeholder'
  }
};

// Check if we're in demo mode (when Firebase is not properly configured)
export const IS_DEMO_MODE = CONFIG.FIREBASE.API_KEY === 'your-firebase-api-key-here' || 
                           !CONFIG.FIREBASE.API_KEY.startsWith('AIza');

export const DEMO_MODE_MESSAGE = 'Running in demo mode. Connect Firebase to enable real data storage.';

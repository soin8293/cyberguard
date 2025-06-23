
import { IS_DEMO_MODE } from './environment';

// Feature flags configuration
export const FEATURES = {
  // Core Features
  REAL_TIME_THREATS: !IS_DEMO_MODE,
  REAL_TIME_INCIDENTS: !IS_DEMO_MODE,
  REAL_TIME_VULNERABILITIES: !IS_DEMO_MODE,
  
  // Advanced Features
  ML_PREDICTIONS: !IS_DEMO_MODE,
  AUTO_RESPONSE: !IS_DEMO_MODE,
  AI_CHAT: true, // Always available
  
  // Firebase Features
  USER_AUTHENTICATION: !IS_DEMO_MODE,
  DATA_PERSISTENCE: !IS_DEMO_MODE,
  REAL_TIME_SYNC: !IS_DEMO_MODE,
  
  // Demo Mode Features
  DEMO_MODE: IS_DEMO_MODE,
  SIMULATED_DATA: IS_DEMO_MODE
};

// Feature descriptions for admin panel
export const FEATURE_DESCRIPTIONS = {
  REAL_TIME_THREATS: 'Live threat detection from security sensors',
  ML_PREDICTIONS: 'AI-powered threat prediction and analysis',
  AUTO_RESPONSE: 'Automated incident response and mitigation',
  AI_CHAT: 'Conversational security assistant',
  DEMO_MODE: 'Demonstration mode with simulated data'
};

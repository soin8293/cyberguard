
import { enhancedApiClient } from '@/services/enhancedApi';
import { CONFIG, IS_DEMO_MODE } from '@/config/environment';

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant' | 'system';
  timestamp: Date;
  context?: {
    threatLevel?: string;
    incidentCount?: number;
    activeThreats?: any[];
  };
}

export interface SecurityAnalysis {
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendations: string[];
  actionItems: string[];
  affectedSystems: string[];
}

class AIChatService {
  private chatHistory: ChatMessage[] = [];

  async sendMessage(content: string, context?: any): Promise<ChatMessage> {
    if (IS_DEMO_MODE) {
      return this.handleDemoMessage(content, context);
    }

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${CONFIG.SECURITY_APIS.ML_MODEL_API_KEY}`
        },
        body: JSON.stringify({
          message: content,
          context,
          history: this.chatHistory.slice(-5) // Last 5 messages for context
        })
      });

      const data = await response.json();
      
      const assistantMessage: ChatMessage = {
        id: `msg_${Date.now()}`,
        content: data.response,
        role: 'assistant',
        timestamp: new Date(),
        context
      };

      this.chatHistory.push(assistantMessage);
      return assistantMessage;
    } catch (error) {
      console.error('AI Chat error:', error);
      return this.handleDemoMessage(content, context);
    }
  }

  private handleDemoMessage(content: string, context?: any): ChatMessage {
    const demoResponses = {
      'security status': 'Based on current data, your security posture is stable. I detected 3 active threats and 2 ongoing incidents. Recommend reviewing the critical severity items first.',
      'threat analysis': 'Recent threat patterns suggest potential credential stuffing attacks. Consider implementing additional MFA requirements and monitoring for unusual login patterns.',
      'incident summary': 'Current incidents include 1 unauthorized access attempt and 1 potential data exfiltration. Both are being actively mitigated with automated responses.',
      'recommendations': 'Top recommendations: 1) Patch 5 critical vulnerabilities, 2) Update firewall rules, 3) Review user access permissions, 4) Implement additional monitoring for database access.',
      'default': 'I\'m analyzing your security environment. How can I help you improve your security posture today?'
    };

    const responseKey = Object.keys(demoResponses).find(key => 
      content.toLowerCase().includes(key)
    ) || 'default';

    return {
      id: `demo_msg_${Date.now()}`,
      content: demoResponses[responseKey as keyof typeof demoResponses],
      role: 'assistant',
      timestamp: new Date(),
      context
    };
  }

  async analyzeSecurityData(threats: any[], incidents: any[], vulnerabilities: any[]): Promise<SecurityAnalysis> {
    if (IS_DEMO_MODE) {
      return this.generateDemoAnalysis(threats, incidents, vulnerabilities);
    }

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/ai/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${CONFIG.SECURITY_APIS.ML_MODEL_API_KEY}`
        },
        body: JSON.stringify({ threats, incidents, vulnerabilities })
      });

      return await response.json();
    } catch (error) {
      console.error('Security analysis error:', error);
      return this.generateDemoAnalysis(threats, incidents, vulnerabilities);
    }
  }

  private generateDemoAnalysis(threats: any[], incidents: any[], vulnerabilities: any[]): SecurityAnalysis {
    const criticalCount = threats.filter(t => t.severity === 'critical').length + 
                         incidents.filter(i => i.severity === 'critical').length;
    
    let riskLevel: SecurityAnalysis['riskLevel'] = 'low';
    if (criticalCount > 3) riskLevel = 'critical';
    else if (criticalCount > 1) riskLevel = 'high';
    else if (criticalCount > 0) riskLevel = 'medium';

    return {
      riskLevel,
      recommendations: [
        'Prioritize resolution of critical severity items',
        'Implement automated response playbooks',
        'Review and update security policies',
        'Conduct security awareness training'
      ],
      actionItems: [
        'Patch critical vulnerabilities within 24 hours',
        'Review access logs for suspicious activity',
        'Update incident response procedures',
        'Schedule security assessment'
      ],
      affectedSystems: ['Network Gateway', 'User Database', 'Authentication Server']
    };
  }

  getChatHistory(): ChatMessage[] {
    return this.chatHistory;
  }

  clearHistory(): void {
    this.chatHistory = [];
  }
}

export const aiChatService = new AIChatService();

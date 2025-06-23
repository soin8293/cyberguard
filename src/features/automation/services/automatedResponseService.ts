
import { enhancedApiClient } from '@/services/enhancedApi';
import { IS_DEMO_MODE } from '@/config/environment';
import { BackendIncident } from '@/types/backend';

export interface ResponsePlaybook {
  id: string;
  name: string;
  triggerConditions: {
    threatType?: string;
    severity?: string;
    keywords?: string[];
  };
  actions: ResponseAction[];
  estimatedTime: string;
}

export interface ResponseAction {
  type: 'isolate' | 'block' | 'alert' | 'patch' | 'monitor' | 'notify';
  target: string;
  description: string;
  automated: boolean;
}

export interface AutomationResult {
  playbookId: string;
  actionsExecuted: ResponseAction[];
  status: 'success' | 'partial' | 'failed';
  details: string;
  timestamp: Date;
}

const DEFAULT_PLAYBOOKS: ResponsePlaybook[] = [
  {
    id: 'unauthorized-access',
    name: 'Unauthorized Access Response',
    triggerConditions: {
      threatType: 'unauthorized_access',
      severity: 'high'
    },
    actions: [
      { type: 'block', target: 'source_ip', description: 'Block suspicious IP address', automated: true },
      { type: 'alert', target: 'security_team', description: 'Alert security team', automated: true },
      { type: 'monitor', target: 'user_activity', description: 'Enhanced monitoring of user activity', automated: true }
    ],
    estimatedTime: '< 2 minutes'
  },
  {
    id: 'malware-detection',
    name: 'Malware Containment',
    triggerConditions: {
      threatType: 'malware',
      keywords: ['virus', 'trojan', 'ransomware']
    },
    actions: [
      { type: 'isolate', target: 'infected_system', description: 'Isolate infected system from network', automated: true },
      { type: 'alert', target: 'security_team', description: 'Immediate security team notification', automated: true },
      { type: 'monitor', target: 'network_traffic', description: 'Monitor for lateral movement', automated: true }
    ],
    estimatedTime: '< 1 minute'
  },
  {
    id: 'data-exfiltration',
    name: 'Data Exfiltration Prevention',
    triggerConditions: {
      threatType: 'data_exfiltration',
      severity: 'critical'
    },
    actions: [
      { type: 'block', target: 'data_transfer', description: 'Block suspicious data transfers', automated: true },
      { type: 'isolate', target: 'compromised_account', description: 'Suspend compromised user account', automated: true },
      { type: 'notify', target: 'compliance_team', description: 'Notify compliance team for potential breach', automated: false }
    ],
    estimatedTime: '< 30 seconds'
  }
];

class AutomatedResponseService {
  private playbooks: ResponsePlaybook[] = DEFAULT_PLAYBOOKS;

  async executeAutomatedResponse(incident: any): Promise<AutomationResult> {
    console.log('Executing automated response for incident:', incident.id);
    
    const matchingPlaybook = this.findMatchingPlaybook(incident);
    
    if (!matchingPlaybook) {
      return {
        playbookId: 'none',
        actionsExecuted: [],
        status: 'failed',
        details: 'No matching playbook found',
        timestamp: new Date()
      };
    }

    const automatedActions = matchingPlaybook.actions.filter(action => action.automated);
    const executedActions: ResponseAction[] = [];

    for (const action of automatedActions) {
      try {
        await this.executeAction(action, incident);
        executedActions.push(action);
      } catch (error) {
        console.error(`Failed to execute action ${action.type}:`, error);
      }
    }

    const result: AutomationResult = {
      playbookId: matchingPlaybook.id,
      actionsExecuted: executedActions,
      status: executedActions.length === automatedActions.length ? 'success' : 'partial',
      details: `Executed ${executedActions.length}/${automatedActions.length} automated actions`,
      timestamp: new Date()
    };

    // Update incident with automation details
    if (!IS_DEMO_MODE) {
      await enhancedApiClient.updateIncident(incident.id, {
        response_actions: executedActions.map(a => a.description),
        automation_result: result
      });
    }

    return result;
  }

  private findMatchingPlaybook(incident: any): ResponsePlaybook | null {
    return this.playbooks.find(playbook => {
      const conditions = playbook.triggerConditions;
      
      // Check threat type match
      if (conditions.threatType && incident.type !== conditions.threatType) {
        return false;
      }
      
      // Check severity match
      if (conditions.severity && incident.severity !== conditions.severity) {
        return false;
      }
      
      // Check keyword match
      if (conditions.keywords) {
        const incidentText = `${incident.title} ${incident.description}`.toLowerCase();
        const hasKeyword = conditions.keywords.some(keyword => 
          incidentText.includes(keyword.toLowerCase())
        );
        if (!hasKeyword) {
          return false;
        }
      }
      
      return true;
    });
  }

  private async executeAction(action: ResponseAction, incident: any): Promise<void> {
    console.log(`Executing action: ${action.type} on ${action.target}`);
    
    // Simulate action execution time
    await new Promise(resolve => setTimeout(resolve, 500));
    
    switch (action.type) {
      case 'block':
        await this.blockTarget(action.target, incident);
        break;
      case 'isolate':
        await this.isolateTarget(action.target, incident);
        break;
      case 'alert':
        await this.sendAlert(action.target, incident);
        break;
      case 'monitor':
        await this.enhanceMonitoring(action.target, incident);
        break;
      case 'notify':
        await this.notifyTeam(action.target, incident);
        break;
      default:
        console.warn(`Unknown action type: ${action.type}`);
    }
  }

  private async blockTarget(target: string, incident: any): Promise<void> {
    console.log(`Blocking ${target} for incident ${incident.id}`);
    // Implementation would integrate with firewall/security tools
  }

  private async isolateTarget(target: string, incident: any): Promise<void> {
    console.log(`Isolating ${target} for incident ${incident.id}`);
    // Implementation would integrate with network management tools
  }

  private async sendAlert(target: string, incident: any): Promise<void> {
    console.log(`Sending alert to ${target} for incident ${incident.id}`);
    // Implementation would integrate with notification systems
  }

  private async enhanceMonitoring(target: string, incident: any): Promise<void> {
    console.log(`Enhancing monitoring of ${target} for incident ${incident.id}`);
    // Implementation would integrate with monitoring tools
  }

  private async notifyTeam(target: string, incident: any): Promise<void> {
    console.log(`Notifying ${target} about incident ${incident.id}`);
    // Implementation would integrate with communication tools
  }

  getPlaybooks(): ResponsePlaybook[] {
    return this.playbooks;
  }

  addPlaybook(playbook: ResponsePlaybook): void {
    this.playbooks.push(playbook);
  }

  updatePlaybook(id: string, updates: Partial<ResponsePlaybook>): void {
    const index = this.playbooks.findIndex(p => p.id === id);
    if (index !== -1) {
      this.playbooks[index] = { ...this.playbooks[index], ...updates };
    }
  }
}

export const automatedResponseService = new AutomatedResponseService();

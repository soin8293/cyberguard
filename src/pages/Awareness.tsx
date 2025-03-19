
import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AwarenessCard from "@/components/awareness/AwarenessCard";
import TipCarousel from "@/components/awareness/TipCarousel";
import NewsletterSignup from "@/components/awareness/NewsletterSignup";
import { 
  BookOpen, 
  Webhook, 
  Mail, 
  Users, 
  Shield,
  LockKeyhole
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface AwarenessContent {
  id: string;
  title: string;
  description: string;
  content: string;
  icon: React.ReactNode;
  color: string;
}

const awarenessData: AwarenessContent[] = [
  {
    id: "1",
    title: "Phishing Awareness",
    description: "Learn how to identify and avoid phishing attacks that target your personal and company information.",
    icon: <Mail className="h-5 w-5 text-info" />,
    color: "border-l-4 border-l-info",
    content: `
      <h2>Recognizing Phishing Attempts</h2>
      <p>Phishing attacks are fraudulent attempts to obtain sensitive information by disguising as a trustworthy entity. Here's how to protect yourself:</p>
      
      <h3>Common Warning Signs</h3>
      <ul>
        <li>Suspicious sender email addresses that mimic legitimate domains</li>
        <li>Poor grammar and spelling errors</li>
        <li>Urgent requests or threats</li>
        <li>Requests for sensitive information</li>
        <li>Suspicious attachments or links</li>
      </ul>
      
      <h3>Best Practices</h3>
      <ul>
        <li>Hover over links before clicking to see the actual URL</li>
        <li>Never provide sensitive information in response to an email request</li>
        <li>Use multi-factor authentication whenever possible</li>
        <li>Report suspicious emails to your IT department immediately</li>
        <li>When in doubt, contact the supposed sender through official channels</li>
      </ul>
    `
  },
  {
    id: "2",
    title: "Password Security",
    description: "Discover techniques to create and manage strong, unique passwords to protect your accounts.",
    icon: <LockKeyhole className="h-5 w-5 text-success" />,
    color: "border-l-4 border-l-success",
    content: `
      <h2>Creating and Managing Secure Passwords</h2>
      <p>Strong passwords are your first line of defense against unauthorized access to your accounts.</p>
      
      <h3>Password Best Practices</h3>
      <ul>
        <li>Use a minimum of 12 characters</li>
        <li>Include a mix of uppercase and lowercase letters, numbers, and special characters</li>
        <li>Avoid using personal information or common words</li>
        <li>Create a unique password for each account</li>
        <li>Change passwords periodically, especially for critical accounts</li>
      </ul>
      
      <h3>Password Management</h3>
      <ul>
        <li>Consider using a reputable password manager</li>
        <li>Enable two-factor authentication whenever available</li>
        <li>Never share your passwords with others</li>
        <li>Don't store passwords in plain text on your devices</li>
      </ul>
    `
  },
  {
    id: "3",
    title: "Social Engineering",
    description: "Understand the psychological tactics used by attackers to manipulate individuals into revealing information.",
    icon: <Users className="h-5 w-5 text-warning" />,
    color: "border-l-4 border-l-warning",
    content: `
      <h2>Understanding Social Engineering Attacks</h2>
      <p>Social engineering manipulates people into giving up confidential information or performing actions that compromise security.</p>
      
      <h3>Common Social Engineering Techniques</h3>
      <ul>
        <li>Pretexting: Creating a fabricated scenario to extract information</li>
        <li>Baiting: Offering something enticing to exchange for information</li>
        <li>Quid pro quo: Providing a service in exchange for information</li>
        <li>Tailgating: Following someone into a secure area</li>
        <li>Vishing: Voice phishing over phone calls</li>
      </ul>
      
      <h3>Protection Strategies</h3>
      <ul>
        <li>Verify the identity of anyone requesting sensitive information</li>
        <li>Be suspicious of unsolicited contacts</li>
        <li>Don't provide personal information unless you initiated the contact</li>
        <li>Limit the amount of personal information you share online</li>
        <li>Follow all security procedures without exception</li>
      </ul>
    `
  },
  {
    id: "4",
    title: "Data Protection",
    description: "Learn best practices for safeguarding sensitive data both in the workplace and during remote work.",
    icon: <Shield className="h-5 w-5 text-primary" />,
    color: "border-l-4 border-l-primary",
    content: `
      <h2>Protecting Sensitive Data</h2>
      <p>Proper data protection ensures that confidential information remains secure regardless of where you're working.</p>
      
      <h3>In the Office</h3>
      <ul>
        <li>Lock your computer when away from your desk</li>
        <li>Use privacy screens for your monitor</li>
        <li>Properly dispose of physical documents containing sensitive information</li>
        <li>Follow the clean desk policy</li>
        <li>Only access information necessary for your role</li>
      </ul>
      
      <h3>When Working Remotely</h3>
      <ul>
        <li>Use a secure, private internet connection</li>
        <li>Keep work and personal activities separate</li>
        <li>Encrypt sensitive files</li>
        <li>Be aware of your surroundings when accessing confidential information</li>
        <li>Ensure family members cannot access work information</li>
      </ul>
    `
  },
  {
    id: "5",
    title: "Mobile Device Security",
    description: "Discover how to secure your smartphones and tablets against common threats and vulnerabilities.",
    icon: <Webhook className="h-5 w-5 text-danger" />,
    color: "border-l-4 border-l-danger",
    content: `
      <h2>Securing Mobile Devices</h2>
      <p>Mobile devices present unique security challenges as they often contain both personal and work information.</p>
      
      <h3>Mobile Security Best Practices</h3>
      <ul>
        <li>Use strong passcodes or biometric authentication</li>
        <li>Keep your operating system and apps updated</li>
        <li>Only download apps from official app stores</li>
        <li>Be cautious when connecting to public Wi-Fi networks</li>
        <li>Enable remote wipe capabilities</li>
      </ul>
      
      <h3>Company Mobile Device Guidelines</h3>
      <ul>
        <li>Follow all company policies regarding mobile device use</li>
        <li>Use company-approved applications for work activities</li>
        <li>Separate work and personal data when possible</li>
        <li>Report lost or stolen devices immediately</li>
        <li>Avoid jailbreaking or rooting company devices</li>
      </ul>
    `
  },
  {
    id: "6",
    title: "Security Incident Reporting",
    description: "Learn when and how to report security incidents to help protect your organization from threats.",
    icon: <BookOpen className="h-5 w-5 text-muted-foreground" />,
    color: "border-l-4 border-l-muted-foreground",
    content: `
      <h2>Reporting Security Incidents</h2>
      <p>Prompt reporting of security incidents is crucial for minimizing damage and preventing future attacks.</p>
      
      <h3>What to Report</h3>
      <ul>
        <li>Suspicious emails, especially those with unusual attachments or links</li>
        <li>Lost or stolen devices that may contain company information</li>
        <li>Unauthorized access to systems or facilities</li>
        <li>Unusual system behavior or performance issues</li>
        <li>Accidental disclosure of sensitive information</li>
      </ul>
      
      <h3>How to Report</h3>
      <ul>
        <li>Contact your organization's IT security team or helpdesk immediately</li>
        <li>Document all relevant details about the incident</li>
        <li>Be honest and thorough in your reporting</li>
        <li>Follow any instructions provided by the security team</li>
        <li>Don't attempt to investigate or remediate the incident yourself</li>
      </ul>
    `
  }
];

const Awareness = () => {
  const [selectedContent, setSelectedContent] = useState<AwarenessContent | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const handleSelectContent = (content: AwarenessContent) => {
    setSelectedContent(content);
    setIsDialogOpen(true);
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col">
          <motion.h1 
            className="text-3xl font-bold mb-2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            Cybersecurity Awareness
          </motion.h1>
          <motion.p 
            className="text-muted-foreground mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            Educational resources to help you stay informed about security threats and best practices
          </motion.p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            className="md:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {awarenessData.map((content, index) => (
                <motion.div
                  key={content.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 + (index * 0.05) }}
                >
                  <AwarenessCard
                    title={content.title}
                    description={content.description}
                    icon={content.icon}
                    color={content.color}
                    onClick={() => handleSelectContent(content)}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
          
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <TipCarousel />
            <NewsletterSignup />
          </motion.div>
        </div>
      </div>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              {selectedContent?.icon}
              <span className="ml-2">{selectedContent?.title}</span>
            </DialogTitle>
            <DialogDescription>
              {selectedContent?.description}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div 
              className="prose prose-sm dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: selectedContent?.content || "" }}
            />
          </div>
          
          <DialogFooter>
            <Button onClick={() => setIsDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Awareness;

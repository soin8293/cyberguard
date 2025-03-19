
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Lightbulb } from "lucide-react";
import { motion } from "framer-motion";

const tips = [
  "Use two-factor authentication to protect your accounts.",
  "Regularly update your software to patch security vulnerabilities.",
  "Create strong, unique passwords for each of your accounts.",
  "Be cautious of suspicious emails and don't click on unknown links.",
  "Regularly back up your critical data to prevent loss from ransomware.",
  "Use a VPN when connecting to public Wi-Fi networks.",
  "Implement the principle of least privilege for system access.",
  "Monitor your network for unusual activity or unauthorized devices.",
  "Enable encryption on all devices that store sensitive information.",
  "Train your team on social engineering tactics used by attackers.",
];

const SecurityTip = () => {
  // Select a random tip
  const randomTip = tips[Math.floor(Math.random() * tips.length)];
  
  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center">
          <Lightbulb className="mr-2 h-5 w-5 text-warning" />
          <CardTitle className="text-base">Security Tip of the Day</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <motion.p 
          className="text-sm text-muted-foreground"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {randomTip}
        </motion.p>
      </CardContent>
    </Card>
  );
};

export default SecurityTip;


import { useState } from "react";
import { AlertTriangle, BarChart3, Layers, Shield } from "lucide-react";
import StatCard from "@/components/ui/dashboard/StatCard";
import ThreatTrendsChart from "@/components/charts/ThreatTrendsChart";
import ThreatDistributionChart from "@/components/charts/ThreatDistributionChart";
import SecurityTip from "@/components/dashboard/SecurityTip";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { motion } from "framer-motion";
import { useThreatStatistics } from "@/hooks/useThreatStatistics";

const Dashboard = () => {
  const { threatCounts, incidentCounts } = useThreatStatistics();
  
  // Calculate vulnerability count (placeholder - could be connected to real vulnerability data)
  const vulnerabilityCount = threatCounts.critical + threatCounts.high;
  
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
            Welcome, Sorbarikor!
          </motion.h1>
          <motion.p 
            className="text-muted-foreground mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            Here's an overview of your security status today
          </motion.p>
        </div>
        
        <section>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <StatCard
                title="Threat Alerts"
                value={threatCounts.total.toString()}
                description="Active threats requiring attention"
                icon={<Shield className="h-5 w-5" />}
                trend={threatCounts.total > 3 ? "up" : threatCounts.total > 0 ? "neutral" : "down"}
                trendValue={threatCounts.total > 3 ? "High" : threatCounts.total > 0 ? "Moderate" : "Low"}
                className="border-l-4 border-l-info"
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <StatCard
                title="Active Incidents"
                value={incidentCounts.total.toString()}
                description="Incidents requiring response"
                icon={<AlertTriangle className="h-5 w-5" />}
                trend={incidentCounts.total > 1 ? "up" : incidentCounts.total > 0 ? "neutral" : "down"}
                trendValue={incidentCounts.total > 1 ? "Multiple" : incidentCounts.total > 0 ? "Single" : "None"}
                className="border-l-4 border-l-danger"
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
            >
              <StatCard
                title="Vulnerabilities"
                value={vulnerabilityCount.toString()}
                description="Critical and high vulnerabilities"
                icon={<Layers className="h-5 w-5" />}
                trend={vulnerabilityCount > 2 ? "up" : vulnerabilityCount > 0 ? "neutral" : "down"}
                trendValue={vulnerabilityCount > 2 ? "High Risk" : vulnerabilityCount > 0 ? "Moderate" : "Low Risk"}
                className="border-l-4 border-l-warning"
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.4 }}
            >
              <SecurityTip />
            </motion.div>
          </div>
        </section>
        
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 }}
          >
            <ThreatTrendsChart />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.6 }}
          >
            <ThreatDistributionChart />
          </motion.div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;

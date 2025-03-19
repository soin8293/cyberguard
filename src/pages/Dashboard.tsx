
import { useState } from "react";
import { AlertTriangle, BarChart3, Layers, Shield } from "lucide-react";
import StatCard from "@/components/ui/dashboard/StatCard";
import ThreatTrendsChart from "@/components/charts/ThreatTrendsChart";
import ThreatDistributionChart from "@/components/charts/ThreatDistributionChart";
import SecurityTip from "@/components/dashboard/SecurityTip";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { motion } from "framer-motion";

const Dashboard = () => {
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
                value="5"
                description="New alerts in the last 24 hours"
                icon={<Shield className="h-5 w-5" />}
                trend="up"
                trendValue="20%"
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
                value="2"
                description="Incidents requiring attention"
                icon={<AlertTriangle className="h-5 w-5" />}
                trend="down"
                trendValue="10%"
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
                value="3"
                description="Critical and high vulnerabilities"
                icon={<Layers className="h-5 w-5" />}
                trend="neutral"
                trendValue="No change"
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

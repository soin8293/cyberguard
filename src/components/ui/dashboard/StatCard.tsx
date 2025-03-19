
import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: ReactNode;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  className?: string;
  onClick?: () => void;
}

const StatCard = ({
  title,
  value,
  description,
  icon,
  trend,
  trendValue,
  className,
  onClick,
}: StatCardProps) => {
  return (
    <motion.div
      className={cn(
        "glass-card p-6 rounded-xl relative overflow-hidden cursor-pointer",
        className
      )}
      whileHover={{ y: -4 }}
      whileTap={{ y: 0 }}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-col">
          <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
      
      {description && (
        <p className="text-sm text-muted-foreground mb-2">{description}</p>
      )}
      
      {trend && trendValue && (
        <div className="flex items-center mt-2">
          <div 
            className={cn(
              "flex items-center text-xs font-medium px-2 py-1 rounded-full",
              trend === "up" ? "bg-success-subtle text-success" : 
              trend === "down" ? "bg-danger-subtle text-danger" : 
              "bg-muted text-muted-foreground"
            )}
          >
            {trend === "up" && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-1">
                <path d="M17 7L7 17M17 7H8M17 7V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
            {trend === "down" && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-1">
                <path d="M7 17L17 7M7 17H16M7 17V8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
            {trendValue}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default StatCard;

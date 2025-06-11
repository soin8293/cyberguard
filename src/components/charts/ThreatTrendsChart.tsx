import { useState, useMemo } from "react";
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis,
  CartesianGrid
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { useThreatStatistics } from "@/hooks/useThreatStatistics";

const ThreatTrendsChart = () => {
  const [hoveredData, setHoveredData] = useState<any>(null);
  const { threatCounts, incidentCounts, allThreats } = useThreatStatistics();
  
  const currentMonth = new Date().getMonth();
  
  // Generate trend data based on current threat and incident counts
  const data = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    return months.map((month, index) => {
      // For current month, use actual data
      if (index === currentMonth) {
        return {
          name: month,
          threats: threatCounts.total,
          incidents: incidentCounts.total
        };
      }
      
      // For past months, simulate decreasing trend toward current values
      // For future months, use lower values
      const monthsFromCurrent = index - currentMonth;
      const isCurrentOrPast = monthsFromCurrent <= 0;
      
      let baseThreats = threatCounts.total;
      let baseIncidents = incidentCounts.total;
      
      if (isCurrentOrPast) {
        // Past months - show a trend leading to current values
        const factor = 1 + (Math.abs(monthsFromCurrent) * 0.2) + (Math.random() * 0.3);
        baseThreats = Math.max(0, Math.floor(baseThreats * factor));
        baseIncidents = Math.max(0, Math.floor(baseIncidents * factor));
      } else {
        // Future months - show projected lower values
        const factor = 0.5 + (Math.random() * 0.3);
        baseThreats = Math.max(0, Math.floor(baseThreats * factor));
        baseIncidents = Math.max(0, Math.floor(baseIncidents * factor));
      }
      
      return {
        name: month,
        threats: baseThreats,
        incidents: baseIncidents
      };
    });
  }, [threatCounts.total, incidentCounts.total, currentMonth]);
  
  const handleMouseMove = (data: any) => {
    if (data && data.activePayload) {
      setHoveredData(data.activePayload[0].payload);
    }
  };
  
  const handleMouseLeave = () => {
    setHoveredData(null);
  };
  
  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl">Threat Trends</CardTitle>
            <CardDescription>Security events over time (current: {threatCounts.total} threats, {incidentCounts.total} incidents)</CardDescription>
          </div>
          {hoveredData && (
            <div className="text-right">
              <p className="text-sm text-muted-foreground">{hoveredData.name}</p>
              <p className="text-2xl font-bold">{hoveredData.threats}</p>
              <p className="text-sm text-danger">
                {hoveredData.incidents} Incidents
              </p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <defs>
                <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0A84FF" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#0A84FF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="incidentGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF3B30" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#FF3B30" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted/30" />
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
                className="text-muted-foreground text-xs"
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
                className="text-muted-foreground text-xs"
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="bg-background shadow-lg rounded-lg p-3 border border-border">
                      <p className="font-medium mb-1">{data.name}</p>
                      <div className="flex items-center mb-1">
                        <div className="w-3 h-3 rounded-full bg-info mr-2" />
                        <p className="text-sm">{data.threats} Threats</p>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-danger mr-2" />
                        <p className="text-sm">{data.incidents} Incidents</p>
                      </div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="threats"
                fill="url(#threatGradient)"
                stroke="#0A84FF"
                strokeWidth={2}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
              <Area
                type="monotone"
                dataKey="incidents"
                fill="url(#incidentGradient)"
                stroke="#FF3B30"
                strokeWidth={2}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default ThreatTrendsChart;

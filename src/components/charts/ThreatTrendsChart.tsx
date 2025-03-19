
import { useState } from "react";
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

const data = [
  { name: "Jan", threats: 65, incidents: 28 },
  { name: "Feb", threats: 59, incidents: 25 },
  { name: "Mar", threats: 80, incidents: 43 },
  { name: "Apr", threats: 81, incidents: 39 },
  { name: "May", threats: 56, incidents: 24 },
  { name: "Jun", threats: 55, incidents: 27 },
  { name: "Jul", threats: 40, incidents: 20 },
  { name: "Aug", threats: 45, incidents: 25 },
  { name: "Sep", threats: 60, incidents: 31 },
  { name: "Oct", threats: 70, incidents: 38 },
  { name: "Nov", threats: 75, incidents: 40 },
  { name: "Dec", threats: 79, incidents: 45 },
];

const ThreatTrendsChart = () => {
  const [hoveredData, setHoveredData] = useState<any>(null);
  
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
            <CardDescription>Total security events over time</CardDescription>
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

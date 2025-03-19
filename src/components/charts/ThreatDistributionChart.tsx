
import { useState } from "react";
import { 
  Cell, 
  Pie, 
  PieChart, 
  ResponsiveContainer, 
  Tooltip,
  Legend
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";

const data = [
  { name: "Malware", value: 35, color: "#0A84FF" },
  { name: "Phishing", value: 25, color: "#FF9500" },
  { name: "DDoS", value: 15, color: "#FF3B30" },
  { name: "Unauthorized Access", value: 20, color: "#5856D6" },
  { name: "Other", value: 5, color: "#64748B" }
];

const ThreatDistributionChart = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  
  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };
  
  const onPieLeave = () => {
    setActiveIndex(null);
  };
  
  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl">Threat Distribution</CardTitle>
        <CardDescription>Types of security threats detected</CardDescription>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={2}
                dataKey="value"
                onMouseEnter={onPieEnter}
                onMouseLeave={onPieLeave}
                blendStroke
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color} 
                    stroke={entry.color}
                    strokeWidth={activeIndex === index ? 2 : 1}
                    opacity={activeIndex === null || activeIndex === index ? 1 : 0.6}
                  />
                ))}
              </Pie>
              <Tooltip 
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="bg-background shadow-lg rounded-lg p-3 border border-border">
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: data.color }}
                        />
                        <p className="font-medium">{data.name}</p>
                      </div>
                      <p className="mt-1">
                        <span className="text-lg font-bold">{data.value}%</span>
                      </p>
                    </div>
                  );
                }}
              />
              <Legend 
                layout="horizontal" 
                verticalAlign="bottom" 
                align="center"
                wrapperStyle={{ paddingTop: "20px" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default ThreatDistributionChart;

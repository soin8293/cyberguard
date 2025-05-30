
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
import { useThreatStatistics } from "@/hooks/useThreatStatistics";

const ThreatDistributionChart = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { threatDistribution, threatCounts } = useThreatStatistics();
  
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
        <CardDescription>
          Active security threats by type ({threatCounts.total} total)
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={threatDistribution}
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
                {threatDistribution.map((entry, index) => (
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
                        <span className="text-lg font-bold">{data.value}</span>
                        <span className="text-sm text-muted-foreground ml-1">
                          threat{data.value !== 1 ? 's' : ''}
                        </span>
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

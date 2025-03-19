
import { ReactNode } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AwarenessCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  color: string;
  onClick: () => void;
}

const AwarenessCard = ({ title, description, icon, color, onClick }: AwarenessCardProps) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={cn("glass-card overflow-hidden h-full cursor-pointer", color)} onClick={onClick}>
        <CardHeader className="pb-2">
          <div className="flex items-center">
            {icon}
            <CardTitle className="ml-2 text-lg">{title}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-3">{description}</p>
        </CardContent>
        <CardFooter className="pt-2">
          <Button variant="link" className="p-0 h-auto text-primary" onClick={onClick}>
            Learn More
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default AwarenessCard;

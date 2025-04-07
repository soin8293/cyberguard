
import { motion } from "framer-motion";

const IncidentHeader = () => {
  return (
    <div className="flex flex-col">
      <motion.h1 
        className="text-3xl font-bold mb-2"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        Incident Response
      </motion.h1>
      <motion.p 
        className="text-muted-foreground mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        Track and manage security incidents throughout their lifecycle
      </motion.p>
    </div>
  );
};

export default IncidentHeader;

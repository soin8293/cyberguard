
import DashboardLayout from "@/components/layout/DashboardLayout";
import ChatInterface from "@/components/chat/ChatInterface";
import { motion } from "framer-motion";

const Chat = () => {
  return (
    <DashboardLayout>
      <div className="h-full flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-4"
        >
          <h1 className="text-2xl font-bold">Security Assistant</h1>
          <p className="text-muted-foreground">
            Ask questions about cybersecurity, and our AI will explain concepts in simple terms.
          </p>
        </motion.div>
        
        <ChatInterface />
      </div>
    </DashboardLayout>
  );
};

export default Chat;

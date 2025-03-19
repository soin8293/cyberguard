
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { SendIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ChatMessage from "./ChatMessage";

// Message types
type MessageRole = "user" | "assistant";

interface Message {
  id: string;
  content: string;
  role: MessageRole;
  timestamp: Date;
}

// Sample responses for demonstration
const sampleResponses = [
  "A firewall acts like a security guard for your computer. It checks all data coming in and out, and blocks anything suspicious, just like a guard would stop someone without proper ID from entering a building.",
  "Phishing is like someone pretending to be your bank calling you for information. They might look legitimate at first glance, but they're actually trying to trick you into giving them your personal details.",
  "Encryption is like putting your message in a locked box before sending it. Only the person with the right key can open it and read what's inside, while anyone else just sees the locked box.",
  "A VPN (Virtual Private Network) is like a secret tunnel that hides your internet activity. It's as if you're sending messages through an underground passage that nobody can see into.",
  "Malware is basically a computer virus - it's software designed to damage your system, similar to how biological viruses make humans sick. It can sneak in through downloads or links and cause all sorts of problems.",
  "Two-factor authentication is like having both a key and a passcode for your house. Even if someone steals your key (password), they still can't get in without knowing the passcode (the second factor).",
];

const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      content: "Hello! I'm your Security Assistant. How can I help explain cybersecurity concepts today?",
      role: "assistant",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      role: "user",
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);
    
    // Simulate AI response
    setTimeout(() => {
      // Pick a random sample response
      const responseIndex = Math.floor(Math.random() * sampleResponses.length);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: sampleResponses[responseIndex],
        role: "assistant",
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
    }, 1500); // Simulate thinking time
  };

  return (
    <div className="flex flex-col h-full glass-card p-4 rounded-lg border border-border">
      <div className="flex-1 overflow-y-auto mb-4 pr-2 scrollbar-thin">
        <div className="space-y-4">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          {isLoading && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <motion.div
                className="h-2 w-2 rounded-full bg-primary"
                animate={{ scale: [0.8, 1.2, 0.8] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              />
              <motion.div
                className="h-2 w-2 rounded-full bg-primary"
                animate={{ scale: [0.8, 1.2, 0.8] }}
                transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}
              />
              <motion.div
                className="h-2 w-2 rounded-full bg-primary"
                animate={{ scale: [0.8, 1.2, 0.8] }}
                transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }}
              />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <Input
          type="text"
          placeholder="Ask about cybersecurity in simple terms..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="flex-1"
          disabled={isLoading}
        />
        <Button type="submit" size="icon" disabled={isLoading || !inputValue.trim()}>
          <SendIcon className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
};

export default ChatInterface;

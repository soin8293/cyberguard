
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { ChevronLeft, ChevronRight, Award } from "lucide-react";
import { Button } from "../ui/button";
import { motion, AnimatePresence } from "framer-motion";

const securityTips = [
  {
    id: 1,
    title: "Create Strong Passwords",
    content: "Use a mix of letters, numbers, and special characters. Aim for at least 12 characters and avoid using the same password across multiple sites."
  },
  {
    id: 2,
    title: "Enable Two-Factor Authentication",
    content: "Add an extra layer of security by enabling 2FA on all your accounts. This ensures that even if your password is compromised, attackers still can't access your account."
  },
  {
    id: 3,
    title: "Be Cautious of Phishing Emails",
    content: "Watch for suspicious emails that ask for personal information. Check sender emails carefully and hover over links before clicking to see where they really lead."
  },
  {
    id: 4,
    title: "Update Your Software Regularly",
    content: "Keep your operating system, browsers, and applications updated to protect against known vulnerabilities. Enable automatic updates when possible."
  },
  {
    id: 5,
    title: "Use a VPN on Public Wi-Fi",
    content: "When connecting to public Wi-Fi networks, use a VPN to encrypt your connection and protect your data from potential eavesdroppers."
  }
];

const TipCarousel = () => {
  const [currentTip, setCurrentTip] = useState(0);
  const [direction, setDirection] = useState<"left" | "right">("right");

  const nextTip = () => {
    setDirection("right");
    setCurrentTip((prev) => (prev + 1) % securityTips.length);
  };

  const prevTip = () => {
    setDirection("left");
    setCurrentTip((prev) => (prev - 1 + securityTips.length) % securityTips.length);
  };

  // Auto-advance the carousel
  useEffect(() => {
    const interval = setInterval(() => {
      nextTip();
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const variants = {
    enter: (direction: "left" | "right") => ({
      x: direction === "right" ? 200 : -200,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: "left" | "right") => ({
      x: direction === "right" ? -200 : 200,
      opacity: 0
    })
  };

  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center">
          <Award className="mr-2 h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Security Tips</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="relative">
        <div className="h-[160px] relative overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentTip}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="absolute inset-0"
            >
              <h3 className="font-medium text-lg mb-2">{securityTips[currentTip].title}</h3>
              <p className="text-sm text-muted-foreground">{securityTips[currentTip].content}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center">
            {securityTips.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full mx-1 ${index === currentTip ? "bg-primary" : "bg-muted"}`}
                onClick={() => {
                  setDirection(index > currentTip ? "right" : "left");
                  setCurrentTip(index);
                }}
              />
            ))}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button size="icon" variant="outline" onClick={prevTip}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="outline" onClick={nextTip}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TipCarousel;

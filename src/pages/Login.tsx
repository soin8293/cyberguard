
import { motion } from "framer-motion";
import LoginForm from "@/components/login/LoginForm";

const Login = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted flex flex-col justify-center">
      <div className="container px-4 md:px-6 py-8">
        <div className="relative mx-auto">
          {/* Background decorator */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.05, scale: 1 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0 -z-10 overflow-hidden"
          >
            <div className="absolute -top-[500px] -left-[500px] w-[1000px] h-[1000px] rounded-full bg-primary opacity-20 blur-3xl" />
            <div className="absolute -bottom-[300px] -right-[300px] w-[800px] h-[800px] rounded-full bg-secondary opacity-20 blur-3xl" />
          </motion.div>
          
          <div className="glass-card backdrop-blur-sm rounded-xl p-6 md:p-10 shadow-xl">
            <LoginForm />
          </div>
        </div>
      </div>
      
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 text-center text-sm text-muted-foreground"
      >
        <p>&copy; {new Date().getFullYear()} AmirahCo. All rights reserved.</p>
      </motion.footer>
    </div>
  );
};

export default Login;

"use client";

import {
  LogIn,
  Eye,
  EyeOff,
  Sparkles,
  Mail,
  Lock,
  ArrowRight,
} from "lucide-react";
import { z } from "zod";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { authAPI } from "@/app/services/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { zodResolver } from "@hookform/resolvers/zod";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
    },
  },
};

const logoVariants = {
  hidden: { scale: 0, rotate: -180 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: {
      type: "spring" as const,
      stiffness: 200,
      damping: 15,
      duration: 0.6,
    },
  },
};

const pulseAnimation = {
  scale: [1, 1.05, 1],
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: "easeInOut" as const,
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    clearErrors();

    try {
      const response = await authAPI.login(data.email, data.password);

      if (response.access_token) {
        localStorage.setItem("access_token", response.access_token);
        localStorage.setItem("user", JSON.stringify(response.user));
        localStorage.setItem("user_type", response.user_type);

        const clientId =
          response.user?.client_id ||
          response.user?.id ||
          response.client_id ||
          null;
        if (clientId) {
          localStorage.setItem("client_id", clientId);
        }

        toast.success(`Welcome back, ${response.user?.full_name || "Admin"}!`, {
          description: "Redirecting to dashboard...",
          duration: 3000,
        });

        setTimeout(() => {
          router.push("/election/dashboard");
        }, 500);
      } else {
        toast.error("Login failed", {
          description: "Please try again.",
        });
      }
    } catch (err: any) {
      let errorMessage = "Something went wrong. Please try again.";

      if (err.response?.data?.detail) {
        if (typeof err.response.data.detail === "string") {
          errorMessage = err.response.data.detail;
        } else if (Array.isArray(err.response.data.detail)) {
          errorMessage = err.response.data.detail[0]?.msg || "Validation error";
        }
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message === "Network Error") {
        errorMessage = "Cannot connect to server. Please check your network.";
      }

      toast.error("Login Failed", {
        description: errorMessage,
        duration: 4000,
      });

      const lowerMsg = errorMessage.toLowerCase();

      if (
        (lowerMsg.includes("email") || lowerMsg.includes("user")) &&
        !lowerMsg.includes("password")
      ) {
        setError("email", { message: errorMessage });
      } else if (
        (lowerMsg.includes("password") || lowerMsg.includes("incorrect")) &&
        !lowerMsg.includes("email")
      ) {
        setError("password", { message: errorMessage });
      } else if (lowerMsg.includes("email") && lowerMsg.includes("password")) {
        setError("email", { message: errorMessage });
        setError("password", { message: errorMessage });
      } else {
        setError("email", { message: errorMessage });
        setError("password", { message: errorMessage });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      whileHover={{
        scale: 1.02,
        rotateX: 3,
        rotateY: 3,
        boxShadow: "0 30px 60px -15px rgba(220, 38, 38, 0.3)",
        transition: { duration: 0.3 },
      }}
      style={{ perspective: "1000px" }}
      className="cursor-default"
    >
      <Card className="shadow-2xl border-0 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden">
        {/* Animated Red Top Bar */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8 }}
          className="h-1.5 w-full bg-gradient-to-r from-red-600 via-red-500 to-red-600 origin-left"
        />

        <CardHeader className="space-y-2 text-center pt-6 pb-4">
          {/* Animated Logo */}
          <motion.div
            variants={logoVariants}
            className="flex justify-center mb-1"
          >
            <motion.div
              animate={pulseAnimation}
              whileHover={{
                scale: 1.1,
                rotate: 5,
                transition: { duration: 0.3 },
              }}
              className="h-14 w-14 rounded-2xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg shadow-red-500/30 cursor-pointer"
            >
              <LogIn className="h-7 w-7 text-white" />
            </motion.div>
          </motion.div>

          {/* Animated Title */}
          <motion.div variants={itemVariants}>
            <CardTitle className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
              <span className="bg-gradient-to-r from-red-600 to-red-700 bg-clip-text text-transparent">
                Welcome Back
              </span>
            </CardTitle>
          </motion.div>

          {/* Animated Description */}
          <motion.div variants={itemVariants}>
            <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
              Sign in to manage your elections and surveys
            </CardDescription>
          </motion.div>
        </CardHeader>

        <CardContent className="px-6 pb-6 pt-1">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Field */}
            <motion.div variants={itemVariants} className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5 text-red-500" />
                Email Address
              </Label>
              <div className="relative">
                <motion.div
                  whileFocus={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@gmail.com"
                    disabled={isLoading}
                    className={`h-10 text-sm rounded-xl pl-4 border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all duration-200 ${
                      errors.email
                        ? "border-red-500 focus:ring-red-500/20 focus:border-red-500"
                        : ""
                    }`}
                    {...register("email")}
                  />
                </motion.div>
                <AnimatePresence>
                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -5, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="text-red-500 text-[10px] font-medium mt-1"
                    >
                      {errors.email.message}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Password Field */}
            <motion.div variants={itemVariants} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="password"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5 text-red-500" />
                  Password
                </Label>
                <motion.button
                  whileHover={{ scale: 1.05, color: "#dc2626" }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  className="text-[10px] font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors cursor-pointer"
                >
                  Forgot Password?
                </motion.button>
              </div>
              <div className="relative">
                <motion.div
                  whileFocus={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    disabled={isLoading}
                    className={`h-10 text-sm rounded-xl pl-4 pr-12 border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all duration-200 ${
                      errors.password
                        ? "border-red-500 focus:ring-red-500/20 focus:border-red-500"
                        : ""
                    }`}
                    {...register("password")}
                  />
                </motion.div>
                <motion.button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors cursor-pointer"
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </motion.button>
                <AnimatePresence>
                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -5, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="text-red-500 text-[10px] font-medium mt-1"
                    >
                      {errors.password.message}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Submit Button */}
            <motion.div variants={itemVariants} className="pt-1">
              <motion.button
                whileHover={{
                  scale: 1.01,
                  boxShadow: "0 15px 30px -5px rgba(220, 38, 38, 0.4)",
                }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full h-10 text-sm font-semibold rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/30 transition-all duration-300 text-white disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden group"
              >
                {/* Shine Effect */}
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12"
                />

                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <motion.div
                      animate={{ x: [0, 4, 0] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </motion.div>
                  </>
                )}
              </motion.button>
            </motion.div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}

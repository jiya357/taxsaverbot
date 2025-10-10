"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Wallet, MinusCircle, Lightbulb, Copy, User, Sparkles, MessageSquare } from "lucide-react";
import { toast } from "sonner";


const panelVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3, ease: "easeIn" } },
};

const EmptyStateIllustration = () => (
  <div className="relative w-48 h-48">
    <motion.div
      className="absolute inset-0 bg-indigo-100 dark:bg-indigo-900/30 rounded-full"
      animate={{ scale: [1, 1.05, 1] }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
    />
    <Sparkles className="absolute w-16 h-16 text-indigo-400 top-0 right-0" style={{ filter: 'blur(2px)' }} />
    <Lightbulb className="absolute w-24 h-24 text-indigo-500 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
  </div>
);


const EmptyState = () => (
  <motion.div
    key="empty"
    variants={panelVariants}
    initial="hidden"
    animate="visible"
    exit="exit"
    className="flex flex-col items-center justify-center h-full text-center"
  >
    <EmptyStateIllustration />
    <h2 className="mt-6 text-2xl font-bold text-slate-800 dark:text-slate-100">
      Ready to Unlock Tax Savings?
    </h2>
    <p className="mt-2 max-w-sm text-slate-500 dark:text-slate-400">
      Fill in your financial details, and our AI will generate personalized tips to help you reduce your tax liability.
    </p>
  </motion.div>
);

const LoadingState = () => (
  <motion.div
    key="loading"
    variants={panelVariants}
    initial="hidden"
    animate="visible"
    exit="exit"
    className="flex flex-col items-center justify-center h-full text-center"
  >
    <Spinner size="large" />
    <p className="mt-4 text-lg font-medium text-slate-600 dark:text-slate-300">
      Crafting your personalized plan...
    </p>
    <p className="text-sm text-slate-500 dark:text-slate-400">
      Our AI is analyzing the best strategies for you.
    </p>
  </motion.div>
);

const ResultState = ({ suggestion, onCopy, onChat }) => (
  <motion.div
    key="result"
    variants={panelVariants}
    initial="hidden"
    animate="visible"
    exit="exit"
    className="relative flex flex-col h-full"
  >
    <div className="flex items-center gap-3 mb-4">
      <div className="flex-shrink-0 p-2 bg-green-100 rounded-full dark:bg-green-900/50">
        <Lightbulb className="w-6 h-6 text-green-600 dark:text-green-400" />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Your AI-Powered Suggestions
        </h2>
        <p className="text-sm text-slate-500">Here's how you can save on taxes:</p>
      </div>
    </div>
    <div className="flex-1 p-4 my-4 overflow-y-auto prose prose-slate dark:prose-invert max-w-none bg-slate-50 rounded-lg dark:bg-slate-800/50">
      <p className="whitespace-pre-line">{suggestion}</p>
    </div>
    <div className="flex items-center justify-between mt-auto">
      <Button variant="ghost" onClick={onCopy} className="text-slate-500">
        <Copy className="w-4 h-4 mr-2" />
        Copy
      </Button>
      <Button
        onClick={onChat}
        className="cursor-pointer font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105"
      >
        <MessageSquare className="w-4 h-4 mr-2" />
        Discuss with AI
      </Button>
    </div>
  </motion.div>
);


export default function TaxSaverBot({ setShowChatBot, setInitialChat }) {
  const [formData, setFormData] = useState({
    age: "", income: "", investment80C: "", homeLoanInterest: "", medicalInsurance: "", otherDeductions: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [panelState, setPanelState] = useState("empty");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setPanelState("loading");
    setSuggestion("");

    try {
      const res = await fetch("/api/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("API request failed");
      const data = await res.json();
      setSuggestion(data.suggestion || "No specific suggestions could be generated. Please check your inputs.");
      setPanelState("result");
    } catch (error) {
      console.error(error);
      toast.error("Error", { description: "Something went wrong while fetching suggestions." });
      setPanelState("empty");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!suggestion) return;
    navigator.clipboard.writeText(suggestion);
    toast.success("Suggestions copied to clipboard!");
  };

  const handleStartChat = () => {
    setInitialChat([
      { role: 'summary', content: { ...formData } },
      { role: 'assistant', content: suggestion }
    ]);
    setShowChatBot(true);
  };

  return (
    <main className="w-full min-h-screen bg-slate-50 dark:bg-slate-900 bg-grid-pattern dark:bg-slate-900/[0.97] dark:bg-grid-pattern overflow-hidden">
      <div className="container grid max-w-7xl grid-cols-1 gap-12 px-4 py-8 mx-auto md:grid-cols-2 md:py-16 items-center">
        {/* Left Panel: Form */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col"
        >
          <div className="mb-8">
            <h1 className="flex items-center gap-3 text-4xl font-bold text-slate-900 dark:text-slate-50">
              <div className="p-2 bg-blue-100 rounded-lg dark:bg-blue-900/50">
                <Wallet className="w-8 h-8 text-blue-600" />
              </div>
              Tax Saver Bot 💸
            </h1>
            <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">
              Enter your details to get smart, AI-powered tax-saving strategies instantly.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><Input id="age" name="age" type="number" placeholder="e.g., 30" value={formData.age} onChange={handleInputChange} className="pl-10" required /></div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="income">Annual Income (₹)</Label>
                <div className="relative"><Wallet className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><Input id="income" name="income" type="number" placeholder="e.g., 1200000" value={formData.income} onChange={handleInputChange} className="pl-10" required /></div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="investment80C">Investment under 80C (₹)</Label>
              <div className="relative"><MinusCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><Input id="investment80C" name="investment80C" type="number" placeholder="PPF, ELSS, etc." value={formData.investment80C} onChange={handleInputChange} className="pl-10" /></div>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="homeLoanInterest">Home Loan Interest (₹)</Label>
                <div className="relative"><MinusCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><Input id="homeLoanInterest" name="homeLoanInterest" type="number" placeholder="Interest paid" value={formData.homeLoanInterest} onChange={handleInputChange} className="pl-10" /></div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="medicalInsurance">Medical Insurance (₹)</Label>
                <div className="relative"><MinusCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><Input id="medicalInsurance" name="medicalInsurance" type="number" placeholder="Premium paid" value={formData.medicalInsurance} onChange={handleInputChange} className="pl-10" /></div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="otherDeductions">Other Deductions (₹)</Label>
              <div className="relative"><MinusCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><Input id="otherDeductions" name="otherDeductions" type="number" placeholder="NPS, Donations, etc." value={formData.otherDeductions} onChange={handleInputChange} className="pl-10" /></div>
            </div>
            <Button type="submit" className="w-full py-3 text-base font-semibold text-white bg-blue-600 transition-all duration-300 transform hover:bg-blue-700 hover:scale-[1.02] shadow-lg shadow-blue-500/20" disabled={isLoading}>
              {isLoading ? (<><Spinner className="w-4 h-4 mr-2" />Generating...</>) : (<><Lightbulb className="w-4 h-4 mr-2" />Get Suggestions</>)}
            </Button>
          </form>
        </motion.div>

        {/* Right Panel: Output */}
        <div className="w-full p-8 h-[600px] bg-white/70 backdrop-blur-lg border border-slate-200 rounded-2xl dark:bg-slate-800/50 dark:border-slate-700 shadow-2xl shadow-slate-500/10">
          <AnimatePresence mode="wait">
            {panelState === "empty" && <EmptyState />}
            {panelState === "loading" && <LoadingState />}
            {panelState === "result" && <ResultState suggestion={suggestion} onCopy={copyToClipboard} onChat={handleStartChat} />}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
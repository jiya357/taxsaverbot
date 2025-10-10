"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { motion, AnimatePresence } from "framer-motion";
import { Send, User, Bot, IndianRupee, MinusCircle, ShieldCheck, FileText, Copy, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const formatCurrency = (value) => {
  const num = Number(value);
  if (isNaN(num) || !num) return "₹0";
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(num);
};

const BotLogo = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <motion.path
      d="M16 30C23.732 30 30 23.732 30 16C30 8.26801 23.732 2 16 2C8.26801 2 2 8.26801 2 16C2 23.732 8.26801 30 16 30Z"
      stroke="url(#paint0_linear_1_2)" strokeWidth="3"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
    />
    <motion.path
      d="M21 13H11" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round"
      initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.5, delay: 0.8 }}
    />
    <motion.path
      d="M21 19H11" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round"
      initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.5, delay: 0.9 }}
    />
    <defs>
      <linearGradient id="paint0_linear_1_2" x1="16" y1="2" x2="16" y2="30" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6366F1"/>
        <stop offset="1" stopColor="#A855F7"/>
      </linearGradient>
    </defs>
  </svg>
);

const TypingIndicator = () => (
  <div className="flex items-end justify-start gap-3">
    <Avatar className="w-8 h-8"><AvatarFallback className="bg-slate-200 dark:bg-slate-700"><Bot className="w-5 h-5" /></AvatarFallback></Avatar>
    <div className="flex items-center justify-center p-3 space-x-1.5 bg-white border rounded-2xl dark:bg-slate-800 dark:border-slate-700 rounded-bl-none">
      <motion.span className="w-2 h-2 bg-slate-400 rounded-full" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0 }} />
      <motion.span className="w-2 h-2 bg-slate-400 rounded-full" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0.2 }} />
      <motion.span className="w-2 h-2 bg-slate-400 rounded-full" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0.4 }} />
    </div>
  </div>
);

const FinancialSummary = ({ data }) => {
  const summaryItems = [
    { icon: User, label: "Age", value: data.age },
    { icon: IndianRupee, label: "Annual Income", value: formatCurrency(data.income) },
    { icon: FileText, label: "80C Investments", value: formatCurrency(data.investment80C) },
    { icon: MinusCircle, label: "Home Loan Interest", value: formatCurrency(data.homeLoanInterest) },
    { icon: ShieldCheck, label: "Medical Insurance", value: formatCurrency(data.medicalInsurance) },
    { icon: MinusCircle, label: "Other Deductions", value: formatCurrency(data.otherDeductions) },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="p-5 my-4 relative overflow-hidden bg-white border rounded-xl shadow-sm dark:bg-slate-800 dark:border-slate-700"
    >
      <div className="absolute top-0 right-0 -mr-12 -mt-12 h-48 w-48 opacity-10 dark:opacity-20">
        <Bot className="w-full h-full text-indigo-500" />
      </div>
      <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">
        Your Financial Snapshot
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {summaryItems.map((item, index) => (
          <div key={index} className="flex items-start gap-3">
            <item.icon className="w-5 h-5 mt-1 text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default function TaxChatbot({ initialChat = [] }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);
  const [initialData, setInitialData] = useState(initialChat);

  useEffect(() => {
    setMessages(initialChat);
    setInitialData(initialChat);
  }, [initialChat]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleCopy = (content) => {
    navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard!");
  };

  const handleReset = () => {
    setMessages(initialData);
    setInput("");
    toast.info("Chat has been reset.");
  }

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user", content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const apiHistory = newMessages.filter(m => m.role !== 'summary').map(m => ({ role: m.role, content: m.content }));
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: apiHistory }) });

      if (!res.ok) throw new Error("API request failed");
      
      const data = await res.json();
      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages([...newMessages, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-100 dark:bg-slate-900 bg-grid-pattern dark:bg-slate-900/[0.97] dark:bg-grid-pattern">

      <header className="relative flex items-center justify-between p-4 border-b bg-white/70 backdrop-blur-lg dark:bg-slate-900/70 dark:border-slate-700/50 z-10">
        <div className="flex items-center gap-3">
          <BotLogo />
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Tax Saver Bot</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={handleReset} aria-label="New Chat">
          <RotateCcw className="w-5 h-5 text-slate-500" />
        </Button>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="max-w-screen mx-auto space-y-6">
            <AnimatePresence>
              {messages.map((msg, idx) => {
                if (msg.role === 'summary') {
                  return <FinancialSummary key={idx} data={msg.content} />;
                }
                const isAssistant = msg.role === 'assistant';
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className={cn("flex items-end gap-3 group", isAssistant ? "justify-start" : "justify-end")}
                  >
                    {isAssistant && <Avatar className="w-8 h-8"><AvatarFallback className="bg-slate-200 dark:bg-slate-700"><Bot className="w-5 h-5" /></AvatarFallback></Avatar>}
                    <div className={cn("max-w-[85%] p-3.5 rounded-2xl", isAssistant ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none border dark:border-slate-200 dark:border-slate-700" : "bg-indigo-600 text-white rounded-br-none")}>
                      <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-line">{typeof msg.content === 'string' ? msg.content : ''}</div>
                    </div>
                    {isAssistant && <Button variant="ghost" size="icon" className="invisible w-8 h-8 group-hover:visible" onClick={() => handleCopy(msg.content)}><Copy className="w-4 h-4 text-slate-400" /></Button>}
                    {!isAssistant && <Avatar className="w-8 h-8"><AvatarFallback className="bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300"><User className="w-5 h-5" /></AvatarFallback></Avatar>}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {isLoading && <TypingIndicator />}
            <div ref={chatEndRef} />
          </div>
        </div>
      </main>

      <footer className="relative p-4 bg-white/70 backdrop-blur-lg border-t dark:bg-slate-900/70 dark:border-slate-700/50 z-10">
        <form onSubmit={sendMessage} className="flex items-center max-w-3xl gap-3 mx-auto">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a follow-up question..."
            disabled={isLoading}
            className="flex-1 py-6 text-base bg-white border-slate-300 dark:bg-slate-800 focus-visible:ring-indigo-500 dark:border-slate-600"
            autoComplete="off"
          />
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button type="submit" disabled={isLoading || !input.trim()} size="icon" className="w-12 h-12 rounded-full bg-indigo-600 hover:bg-indigo-700 transition-all duration-300 disabled:scale-90">
              <Send className="w-5 h-5" />
            </Button>
          </motion.div>
        </form>
      </footer>
    </div>
  );
}
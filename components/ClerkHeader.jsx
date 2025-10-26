"use client";

import { SignedOut, SignedIn, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs';
import { useState, memo } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import dynamic from "next/dynamic";
import Link from "next/link";
import { MessageSquare } from "lucide-react";

// Lazy load ATS Checker for better performance
const ATSChecker = dynamic(() => import("@/components/ATSChecker/ATSChecker"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700"></div>
      <span className="ml-2 text-blue-700">Loading ATS Checker...</span>
    </div>
  ),
});

const ClerkHeader = () => {
  const [atsOpen, setAtsOpen] = useState(false);
  
  return (
    <header className="flex justify-between items-center p-4 gap-4 h-16">
      {/* Professional Logo */}
      <Link href="/" className="flex items-center">
        <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(108,71,255,0.5)] select-none" style={{letterSpacing:'0.04em'}}>
          Arise
        </span>
      </Link>
      <div className="flex items-center gap-2">
        {/* AI Chat Link */}
        <SignedIn>
          <Link href="/chat">
            <Button
              variant="ghost"
              size="sm"
              className="text-white/80 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">AI Chat</span>
            </Button>
          </Link>
        </SignedIn>
       
        <Dialog open={atsOpen} onOpenChange={setAtsOpen}>
          <DialogContent className="max-w-2xl w-full p-0 bg-[#0a192f] border-[#64ffda] z-[9999]">
            <DialogHeader>
              <DialogTitle className="text-[#64ffda] text-2xl">ATS Resume Score Checker</DialogTitle>
              <DialogDescription className="text-[#e6f1ff]">Upload your resume to get an instant ATS compatibility score and actionable feedback.</DialogDescription>
            </DialogHeader>
            <div className="p-4">
              <ATSChecker />
            </div>
          </DialogContent>
        </Dialog>
        <SignedOut>
          <SignInButton />
          <SignUpButton>
            <button className="bg-[#6c47ff] text-white rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 cursor-pointer hover:bg-[#5a3dd9] transition-colors">
              Sign Up
            </button>
          </SignUpButton>
        </SignedOut>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </div>
    </header>
  );
};

export default memo(ClerkHeader);

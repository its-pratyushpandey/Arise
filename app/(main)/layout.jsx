"use client";

import dynamic from "next/dynamic";

// Dynamically import ClerkHeader with no SSR for better performance
const ClerkHeader = dynamic(() => import("@/components/ClerkHeader"), { 
  ssr: false,
  loading: () => (
    <header className="flex justify-between items-center p-4 gap-4 h-16">
      <div className="flex items-center">
        <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
          Arise
        </span>
      </div>
    </header>
  ),
});

const MainLayout = ({ children }) => {
  return (
    <>
      <ClerkHeader />
      <div className="container mx-auto mt-24 mb-20">{children}</div>
    </>
  );
};

export default MainLayout;

import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../navbar/Navbar";

export const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      
      <Navbar />

      
      <main className="flex-1 container mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
import * as React from "react";
import { Menu, Plus, Settings, User, History, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/src/components/ui/dropdown-menu";
import { Button } from "@/src/components/ui/button";

export function TopNav() {
  return (
    <nav className="fixed top-0 left-0 right-0 h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md z-50 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
          <Menu className="w-6 h-6" />
        </div>
        <div className="font-bold text-xl tracking-tight text-slate-800">
          NexusAI
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 border border-slate-200 gap-2">
              <Menu className="w-4 h-4" />
              <span className="hidden sm:inline font-medium">Menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 bg-white border border-slate-200 rounded-2xl shadow-xl p-2">
            <DropdownMenuItem className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 rounded-lg p-2 text-slate-700">
              <Plus className="w-4 h-4 text-indigo-500" />
              <span>New Chat</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 rounded-lg p-2 text-slate-700">
              <History className="w-4 h-4 text-slate-400" />
              <span>History</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-100" />
            <DropdownMenuItem className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 rounded-lg p-2 text-slate-700">
              <User className="w-4 h-4 text-slate-400" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 rounded-lg p-2 text-slate-700">
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Settings</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}

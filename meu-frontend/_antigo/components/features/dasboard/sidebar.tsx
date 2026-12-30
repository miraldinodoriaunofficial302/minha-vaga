import { Link } from "@tanstack/react-router";
import { BoxIcon, FileIcon, LayoutDashboard, MessageCircleIcon, Settings } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="w-64 bg-blue-700 text-white border-r p-4 space-y-4">
      <h1 className="font-bold text-xl">Find My Job</h1>

      <nav className="flex flex-col">
        <Link
          to="/"
          className="hover:bg-blue-600 p-1 transition-colors duration-300 rounded-sm flex items-center gap-2"
        >
            <LayoutDashboard />
          <span>Dashboard</span>
        </Link>
        <Link
          to="/dashboard/vagas"
          className="hover:bg-blue-600 p-1 transition-colors duration-300 rounded-sm flex items-center gap-2"
        >
          <BoxIcon />
          <span>Vagas</span>
        </Link>
        <Link
          to="/"
          className="hover:bg-blue-600 p-1 transition-colors duration-300 rounded-sm flex items-center gap-2"
        >
          <FileIcon />
          <span>Currículos</span>
        </Link>
        <Link
          to="/"
          className="hover:bg-blue-600 p-1 transition-colors duration-300 rounded-sm flex items-center gap-2"
        >
            <MessageCircleIcon />
          <span>Mensagens</span>
        </Link>
        <Link
          to="/"
          className="hover:bg-blue-600 p-1 transition-colors duration-300 rounded-sm flex items-center gap-2"
        >
            <Settings />
          <span>Configurações</span>
        </Link>
      </nav>
    </aside>
  );
}

import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { 
  MessageSquare, 
  LayoutDashboard, 
  Settings, 
  Plus, 
  History, 
  Compass, 
  Library,
  ChevronRight,
  Search
} from "lucide-react";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "RAG Expert",
  description: "Zaawansowany system RAG.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl">
      <body className={`${inter.variable} ${outfit.variable} font-sans bg-[#F9F9F9] dark:bg-[#0A0A0A] text-gray-900 dark:text-gray-100 antialiased`}>
        <div className="flex h-screen w-full overflow-hidden">
          {/* Sidebar */}
          <aside className="w-[68px] lg:w-64 flex-shrink-0 bg-white dark:bg-[#121212] border-r border-gray-200 dark:border-gray-800 flex flex-col transition-all duration-300">
            {/* Logo */}
            <div className="h-16 flex items-center px-4 mb-2">
              <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center text-white font-bold shrink-0">
                R
              </div>
              <span className="ml-3 font-outfit font-bold text-xl tracking-tight hidden lg:block text-gray-800 dark:text-gray-100">
                RAG
              </span>
            </div>

            {/* Actions */}
            <div className="px-3 mb-6">
              <button className="w-full flex items-center justify-center lg:justify-start gap-3 h-10 px-3 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-gray-700 rounded-full text-sm font-medium hover:bg-gray-50 dark:hover:bg-[#222222] transition-colors shadow-sm">
                <Plus size={18} className="text-blue-600" />
                <span className="hidden lg:block text-gray-700 dark:text-gray-300">Nowy czat</span>
              </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 space-y-1">
              <NavItem href="/" icon={<Compass size={20} />} label="Odkrywaj" active />
              <NavItem href="/leads" icon={<Search size={20} />} label="RWDZ Hunter" />
              <NavItem href="/dashboard" icon={<LayoutDashboard size={20} />} label="Dashboard" />
              <NavItem href="/library" icon={<Library size={20} />} label="Moja Biblioteka" />
              <NavItem href="/history" icon={<History size={20} />} label="Historia" />
            </nav>

            {/* Footer */}
            <div className="p-3 border-t border-gray-100 dark:border-gray-800">
              <NavItem href="/admin/ingest" icon={<Settings size={20} />} label="Ustawienia" />
              <div className="mt-4 px-3 py-2 bg-gray-50 dark:bg-[#1A1A1A] rounded-xl hidden lg:flex items-center gap-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#222222] transition-all">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">Przemysław</p>
                  <p className="text-[10px] text-gray-500 truncate">Senior Architect</p>
                </div>
                <ChevronRight size={14} className="text-gray-400" />
              </div>
            </div>
          </aside>
          
          {/* Main Content */}
          <main className="flex-1 relative flex flex-col overflow-hidden">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}

function NavItem({ href, icon, label, active = false }: { href: string, icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <Link 
      href={href} 
      className={`flex items-center justify-center lg:justify-start gap-4 h-11 px-3 rounded-xl transition-all ${
        active 
          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-semibold' 
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1A1A1A] hover:text-gray-900 dark:hover:text-gray-200'
      }`}
    >
      <span className="shrink-0">{icon}</span>
      <span className="hidden lg:block text-sm tracking-wide">{label}</span>
    </Link>
  );
}

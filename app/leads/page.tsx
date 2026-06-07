"use client";

import React, { useState, useEffect } from "react";
import { 
  Search, 
  Filter, 
  RefreshCw, 
  MapPin, 
  Calendar, 
  Building2, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Users,
  CheckCircle,
  Clock,
  Zap,
  Stethoscope
} from "lucide-react";

interface Lead {
  id: string;
  numer_decyzji: string;
  organ_administracji: string;
  data_decyzji: string;
  zamierzenie_budowlane: string;
  miejscowosc: string;
  service: string;
  potential: string;
  context: string;
  processed_at: string;
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/leads");
      const data = await res.json();
      if (Array.isArray(data)) {
        setLeads(data);
      }
    } catch (error) {
      console.error("Failed to fetch leads", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchLeads();
  };

  const runScraper = async () => {
    alert("Uruchamianie scrapera w tle... Wyniki pojawią się w bazie za kilka minut.");
    // Docelowo: fetch("/api/rwdz/run")
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F9F9F9] dark:bg-[#0A0A0A] p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Control Panel */}
        <div className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                 <span className="px-2 py-0.5 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 text-[10px] font-bold uppercase rounded">BimOS Hunter</span>
              </div>
              <h1 className="text-3xl font-bold font-outfit tracking-tight text-gray-900 dark:text-white">
                RWDZ Hunter Dashboard
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                Skonfiguruj zapytanie i pozyskaj nowe zlecenia z rejestru GUNB.
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2">
                <MapPin size={16} className="text-gray-400" />
                <input 
                  type="text" 
                  id="city-input"
                  placeholder="Miejscowość..." 
                  className="bg-transparent border-none outline-none text-sm w-32 dark:text-white"
                />
              </div>
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2">
                <Calendar size={16} className="text-gray-400" />
                <input 
                  type="text" 
                  id="year-input"
                  placeholder="Rok (np. 2024)" 
                  className="bg-transparent border-none outline-none text-sm w-24 dark:text-white"
                />
              </div>
              <button 
                onClick={async () => {
                  const city = (document.getElementById('city-input') as HTMLInputElement).value;
                  const year = (document.getElementById('year-input') as HTMLInputElement).value;
                  setIsRefreshing(true);
                  const res = await fetch("/api/rwdz/run", {
                    method: "POST",
                    body: JSON.stringify({ wojewodztwo: "13", powiat: "p.50", miejscowosc: city, rok: year })
                  });
                  if (res.ok) alert("Scraper wystartował! Odśwież listę za chwilę.");
                  setIsRefreshing(false);
                }}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
              >
                <Search size={16} />
                Pozyskaj dane
              </button>
              <button 
                onClick={handleRefresh}
                className="p-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-100 transition-all"
              >
                <RefreshCw size={18} className={isRefreshing ? "animate-spin" : ""} />
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Leady w bazie" value={leads.length.toString()} icon={<Building2 size={20} />} color="text-blue-500" />
          <StatCard title="Wysoki potencjał" value={leads.filter(l => l.potential === 'High').length.toString()} icon={<Zap size={20} />} color="text-yellow-500" />
          <StatCard title="Ostatnia sesja" value="Dzisiaj" icon={<Clock size={20} />} color="text-purple-500" />
          <StatCard title="Skuteczność AI" value="98%" icon={<TrendingUp size={20} />} color="text-green-500" />
        </div>

        {/* Leads Table */}
        <div className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="p-20 flex flex-col items-center justify-center space-y-4">
               <RefreshCw size={40} className="animate-spin text-blue-500" />
               <p className="text-gray-500 animate-pulse font-medium">Ładowanie danych z Pinecone...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 dark:bg-white/5 border-b border-gray-100 dark:border-gray-800">
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Inwestycja</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Potencjał</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Sugerowana Usługa</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Organ / Data</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 text-right">Akcja</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 transition-colors">{lead.zamierzenie_budowlane}</span>
                          <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                            <MapPin size={12} />
                            {lead.miejscowosc}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                            {[1,2,3].map(i => (
                               <Zap key={i} size={12} className={i <= (lead.potential === 'High' ? 3 : lead.potential === 'Medium' ? 2 : 1) ? "text-yellow-500 fill-yellow-500" : "text-gray-200 dark:text-gray-800"} />
                            ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                           <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                             <Stethoscope size={16} className="text-blue-500" />
                             {lead.service}
                           </div>
                           <span className="text-[10px] text-gray-500 mt-0.5">{lead.context}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col text-sm">
                          <span className="text-gray-700 dark:text-gray-300 truncate max-w-[150px]">{lead.organ_administracji}</span>
                          <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                            <Calendar size={12} />
                            {lead.data_decyzji}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all">
                          Ofertuj
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 flex items-center justify-between shadow-sm">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
        <h3 className="text-2xl font-bold mt-1 font-outfit text-gray-900 dark:text-white">{value}</h3>
      </div>
      <div className={`p-3 bg-gray-50 dark:bg-[#1A1A1A] rounded-xl ${color}`}>
        {icon}
      </div>
    </div>
  );
}

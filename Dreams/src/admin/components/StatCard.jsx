import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, change, isPositive, icon, color }) {
  return (
    <div className="bg-white p-6 rounded-[16px] shadow-sm hover:shadow-md border border-gray-100 flex flex-col justify-between h-full transition-all duration-300 hover:scale-[1.02]">
      <div className="flex justify-between items-start mb-6">
        <div className={`w-12 h-12 flex items-center justify-center rounded-[12px] shadow-sm ${color}`}>
          {icon}
        </div>
        {change && (
          <div className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${isPositive ? 'bg-[#4CAF50]/10 text-[#4CAF50]' : 'bg-[#E74C3C]/10 text-[#E74C3C]'}`}>
            {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {change}
          </div>
        )}
      </div>
      <div>
        <p className="text-3xl font-serif font-bold text-[#2B2B2B] mb-1">{value}</p>
        <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
        <p className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest">Live Stats</p>
      </div>
    </div>
  );
}

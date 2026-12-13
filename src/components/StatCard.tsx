// app/components/StatCard.tsx
import { ArrowUpRight, ChevronRight } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  trend?: number;
  link?: string;
}

const StatCard = ({ title, value, trend, link }: StatCardProps) => (
  <div className="p-6 bg-white rounded-xl border border-gray-100 hover:shadow-lg transition-shadow group">
    <div className="flex justify-between items-start">
      <div>
        <h3 className="text-gray-500 text-sm font-medium mb-2">{title}</h3>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
      {trend && (
        <span className={`px-2 py-1 rounded-full text-xs ${trend > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    {link && (
      <div className="mt-4 flex items-center text-[#841423] hover:text-[#6a101a] transition-colors">
        <a href={link} className="text-sm font-medium">View details</a>
        <ChevronRight className="w-4 h-4 ml-1" />
      </div>
    )}
  </div>
);

export default StatCard;
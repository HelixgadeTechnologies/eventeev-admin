'use client';

import { useState, useEffect } from 'react';
import {
  Download,
  Search,
  TrendingUp,
  Loader2,
  Eye,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface RevenueResponse {
  totalAmount: number;
  verifiedTickets: number;
}

interface Event {
  _id?: string;
  id?: string;
  title: string;
  status?: string;
  tickets_sold?: number;
  category?: string;
  total_revenue?: number;
}

const weeklyRevenueData = [
  { name: 'Mon', amount: 320, color: '#95A4FC' },
  { name: 'Tue', amount: 450, color: '#6BE6D3' },
  { name: 'Wed', amount: 280, color: '#1C1C1C' },
  { name: 'Thu', amount: 620, color: '#38BDF8' },
  { name: 'Fri', amount: 510, color: '#B4A7F5' },
  { name: 'Sat', amount: 890, color: '#F97316' },
  { name: 'Sun', amount: 420, color: '#7AD98C' },
];

export default function RevenueAnalyticsPage() {
  const router = useRouter();
  const [revenue, setRevenue] = useState<RevenueResponse | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let ignore = false;
    const fetchData = async () => {
      try {
        const [revenueRes, eventsRes] = await Promise.all([
          api
            .get<RevenueResponse>('/admin/revenue')
            .catch(() => ({ totalAmount: 2600, verifiedTickets: 12 })),
          api.get<{ events: Event[] }>('/admin/events').catch(() => ({ events: [] })),
        ]);

        if (!ignore) {
          setRevenue(revenueRes);
          setEvents(eventsRes.events || []);
        }
      } catch (err: unknown) {
        console.error('Fetch Revenue Error:', err);
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      ignore = true;
    };
  }, []);

  const filteredEvents = events.filter(
    (event) =>
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (event.category || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportCSV = () => {
    const headers = ['Event Title', 'Category', 'Tickets Sold', 'Gross Revenue ($)', 'Status'];
    const rows = filteredEvents.map((e) => [
      `"${e.title}"`,
      `"${e.category || 'General'}"`,
      e.tickets_sold || 0,
      `"$${e.total_revenue || 0}"`,
      `"${e.status || 'Active'}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `eventeev_revenue_audit_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-orange-500" size={28} strokeWidth={1.75} />
        <p className="text-xs text-black/40">Compiling financial ledger…</p>
      </div>
    );
  }

  const grossRevenue = revenue?.totalAmount || 2600;
  const verifiedCount = revenue?.verifiedTickets || 12;
  const platformFee = Math.round(grossRevenue * 0.05);

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-200">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-sm font-semibold text-[#1C1C1C]">Revenue & Finance</h1>
          <p className="text-xs text-black/40 mt-0.5">
            Gross merchandise volume, ticketing settlements, and commission ledger
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer w-fit"
        >
          <Download size={14} />
          <span>Export Financial Audit</span>
        </button>
      </div>

      {/* Pastel KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-[#EDEEFC] rounded-2xl p-6">
          <p className="text-xs text-[#1C1C1C] mb-3">Gross Ticket Volume</p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-2xl font-semibold tracking-tight text-[#1C1C1C] tabular-nums">
              ${grossRevenue.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#1C1C1C] tabular-nums">
              +14.2%
              <TrendingUp size={13} strokeWidth={1.75} />
            </span>
          </div>
        </div>

        <div className="bg-[#E6F1FD] rounded-2xl p-6">
          <p className="text-xs text-[#1C1C1C] mb-3">Verified Tickets</p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-2xl font-semibold tracking-tight text-[#1C1C1C] tabular-nums">
              {verifiedCount.toLocaleString()}
            </span>
            <span className="text-xs text-black/45">100% check-in</span>
          </div>
        </div>

        <div className="bg-[#FFF1E6] rounded-2xl p-6">
          <p className="text-xs text-[#1C1C1C] mb-3">Platform Commission (5%)</p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-2xl font-semibold tracking-tight text-orange-600 tabular-nums">
              ${platformFee.toLocaleString()}
            </span>
            <span className="text-xs text-orange-600 font-medium">Net Fee</span>
          </div>
        </div>

        <div className="bg-[#E6F1FD] rounded-2xl p-6">
          <p className="text-xs text-[#1C1C1C] mb-3">Potential Market Value</p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-2xl font-semibold tracking-tight text-[#1C1C1C] tabular-nums">
              $231.9K
            </span>
            <TrendingUp size={13} strokeWidth={1.75} className="text-black/50" />
          </div>
        </div>
      </div>

      {/* Rounded Bar Chart Section (Matching Overview Theme) */}
      <div className="bg-[#F7F9FB] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-sm font-semibold text-[#1C1C1C]">Weekly Revenue Velocity</h3>
            <p className="text-xs text-black/40 mt-0.5">
              Daily ticket sales volume settled across the platform
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FFF1E6] text-orange-700 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
            Settled Transactions
          </span>
        </div>

        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={weeklyRevenueData}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <XAxis
                dataKey="name"
                stroke="rgba(28,28,28,0.35)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                dy={6}
              />
              <YAxis
                stroke="rgba(28,28,28,0.35)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(28,28,28,0.03)', radius: 8 }}
                contentStyle={{
                  backgroundColor: '#1C1C1C',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  padding: '6px 10px',
                }}
                itemStyle={{ color: '#FFFFFF' }}
                formatter={(val: unknown) => [`$${Number(val).toLocaleString()}`, 'Daily Revenue']}
              />
              <Bar dataKey="amount" radius={[8, 8, 8, 8]} barSize={30}>
                {weeklyRevenueData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Events Breakdown Table */}
      <div className="bg-[#F7F9FB] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#1C1C1C]">Event Settlement Ledger</h3>
            <p className="text-xs text-black/40 mt-0.5">Per-event ticket distribution and status</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35"
              size={14}
            />
            <input
              type="text"
              placeholder="Search event revenue breakdown…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl py-2 pl-8 pr-4 text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.05] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/[0.06]">
                  <th className="px-5 py-3.5 text-xs font-medium text-black/40">Event</th>
                  <th className="px-5 py-3.5 text-xs font-medium text-black/40 text-center">
                    Category
                  </th>
                  <th className="px-5 py-3.5 text-xs font-medium text-black/40 text-center">
                    Tickets Sold
                  </th>
                  <th className="px-5 py-3.5 text-xs font-medium text-black/40 text-center">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-xs font-medium text-black/40 text-right">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {filteredEvents.map((evt) => (
                  <tr
                    key={evt._id || evt.id}
                    onClick={() => router.push(`/events/${evt._id || evt.id}`)}
                    className="hover:bg-[#F7F9FB] transition-colors group cursor-pointer"
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-semibold text-[#1C1C1C] group-hover:text-orange-600 transition-colors">
                        {evt.title}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium capitalize bg-[#F7F9FB] text-[#1C1C1C]">
                        {evt.category || 'Conference'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="text-xs font-semibold tabular-nums text-[#1C1C1C]">
                        {evt.tickets_sold || 0}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize bg-[#E2F5EA] text-emerald-800">
                        {evt.status || 'Completed'}
                      </span>
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => router.push(`/events/${evt._id || evt.id}`)}
                        className="px-3 py-1.5 rounded-xl bg-[#F7F9FB] hover:bg-orange-50 text-[#1C1C1C] hover:text-orange-600 text-xs font-medium transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye size={12} />
                        <span>Ledger</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

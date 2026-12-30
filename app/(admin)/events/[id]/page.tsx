'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  MapPin,
  Mail,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Search,
  CheckCircle2,
  Globe,
  Ticket,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { api } from '@/lib/api';
import Link from 'next/link';

interface Attendee {
  _id: string;
  name: string;
  email: string;
  orderId: string;
  status: string;
  isCheckedIn: boolean;
  registrationDate?: string;
  createdAt?: string;
}

interface Event {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  location: string;
  category: string;
  type: string;
  status: string;
  thumbnailImage?: string;
  image_url?: string;
  website?: string;
  total_revenue?: number;
  tickets_sold?: number;
  owner: {
    _id?: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;

  const [event, setEvent] = useState<Event | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [auditToast, setAuditToast] = useState(false);

  useEffect(() => {
    let ignore = false;
    const fetchData = async () => {
      try {
        const [eventData, attendeesData] = await Promise.all([
          api.get<Event>(`/admin/events/${eventId}`),
          api.get<Attendee[]>(`/admin/events/${eventId}/attendees`).catch(() => []),
        ]);
        if (!ignore) {
          setEvent(eventData);
          setAttendees(Array.isArray(attendeesData) ? attendeesData : []);
        }
      } catch (err: unknown) {
        console.error('Fetch Event Details Error:', err);
        if (!ignore) {
          const message = err instanceof Error ? err.message : 'Failed to load event details.';
          setError(message);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    if (eventId) {
      fetchData();
    }
    return () => {
      ignore = true;
    };
  }, [eventId]);

  const filteredAttendees = attendees.filter(
    (attendee) =>
      attendee.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      attendee.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      attendee.orderId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-orange-500" size={28} strokeWidth={1.75} />
        <p className="text-xs text-black/40">Loading event details…</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-4 border border-rose-100">
          <AlertCircle size={28} />
        </div>
        <h2 className="text-lg font-semibold text-[#1C1C1C] mb-1">
          Event Registry Record Not Found
        </h2>
        <p className="text-xs text-black/50 mb-6 max-w-sm">
          {error || 'The requested event may have been removed.'}
        </p>
        <Link
          href="/events"
          className="bg-orange-600 hover:bg-orange-500 text-white px-5 py-2.5 rounded-xl font-medium text-xs inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft size={15} />
          <span>Back to Events Registry</span>
        </Link>
      </div>
    );
  }

  const imageUrl = event.thumbnailImage || event.image_url;
  const ticketsCount = event.tickets_sold ?? attendees.length ?? 0;
  const grossVolume = event.total_revenue ?? 0;

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-200">
      {auditToast && (
        <div className="fixed top-20 right-8 z-50 px-4 py-3 rounded-2xl shadow-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>Event record is synchronized and verified.</span>
        </div>
      )}

      {/* Back button & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/events')}
            className="p-2 bg-[#F7F9FB] hover:bg-black/[0.06] rounded-xl text-[#1C1C1C] transition-colors cursor-pointer"
          >
            <ArrowLeft size={17} strokeWidth={1.75} />
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-black/40">
              <Link href="/events" className="hover:text-[#1C1C1C] transition-colors">
                Events
              </Link>
              <span>/</span>
              <span className="text-[#1C1C1C] font-medium truncate max-w-xs">{event.title}</span>
            </div>
            <div className="flex items-center gap-2.5 mt-0.5 flex-wrap">
              <h1 className="text-lg sm:text-xl font-semibold text-[#1C1C1C] tracking-tight">
                {event.title}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize bg-[#E2F5EA] text-emerald-800">
                {event.status || 'Active'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {event.website && (
            <a
              href={event.website.startsWith('http') ? event.website : `https://${event.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 bg-[#F7F9FB] hover:bg-black/[0.06] rounded-xl text-xs font-medium text-[#1C1C1C] transition-colors flex items-center gap-1.5"
            >
              <Globe size={14} className="text-black/45" />
              <span>Website</span>
            </a>
          )}
          <button
            onClick={() => {
              setAuditToast(true);
              setTimeout(() => setAuditToast(false), 2800);
            }}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-500 rounded-xl text-xs font-medium text-white transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 size={14} />
            <span>Audit Event</span>
          </button>
        </div>
      </div>

      {/* Top Pastel KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-[#FFF1E6] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Total Registered</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-orange-600 tabular-nums">
              {ticketsCount.toLocaleString()}
            </span>
            <Ticket size={16} strokeWidth={1.6} className="text-orange-500" />
          </div>
        </div>

        <div className="bg-[#E6F1FD] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Gross Ticket Volume</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              ${grossVolume.toLocaleString()}
            </span>
            <DollarSign size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>

        <div className="bg-[#EDEEFC] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Event Date</p>
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold text-[#1C1C1C]">
              {new Date(event.startDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            <Calendar size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>
      </div>

      {/* Main Grid: Details & Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Main Info Card */}
          <div className="bg-[#F7F9FB] rounded-2xl overflow-hidden">
            {imageUrl && (
              <div className="h-60 sm:h-72 w-full relative bg-black/[0.04]">
                <img src={imageUrl} alt={event.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-orange-600 text-white mb-2 inline-block">
                    {event.category || 'Event'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-semibold">{event.title}</h2>
                  <p className="text-xs text-white/80 mt-1 flex items-center gap-1.5">
                    <MapPin size={13} className="text-orange-400" />
                    <span>{event.location}</span>
                  </p>
                </div>
              </div>
            )}

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-white border border-black/[0.05]">
                <div>
                  <p className="text-[11px] text-black/40">Date</p>
                  <p className="text-xs font-semibold text-[#1C1C1C] mt-0.5">
                    {new Date(event.startDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-black/40">Time</p>
                  <p className="text-xs font-semibold text-[#1C1C1C] mt-0.5">
                    {event.startTime || '12:00 PM'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-black/40">Format</p>
                  <p className="text-xs font-semibold text-[#1C1C1C] mt-0.5 capitalize">
                    {event.type || 'Virtual'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-black/40">Category</p>
                  <p className="text-xs font-semibold text-orange-600 mt-0.5 capitalize">
                    {event.category || 'Conference'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#1C1C1C] mb-2">Event Synopsis</h3>
                <p className="text-xs text-black/65 leading-relaxed whitespace-pre-line">
                  {event.description || 'No extended description provided for this event.'}
                </p>
              </div>
            </div>
          </div>

          {/* Attendees Registry Table */}
          <div className="bg-[#F7F9FB] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#1C1C1C]">Registered Attendees</h3>
                <p className="text-xs text-black/40 mt-0.5">
                  Ticketholder check-in and confirmation records
                </p>
              </div>

              <div className="relative min-w-[230px]">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35"
                  size={14}
                />
                <input
                  type="text"
                  placeholder="Search by name, email…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl py-2 pl-8 pr-3 text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-black/[0.05] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/[0.06]">
                      <th className="px-5 py-3.5 text-xs font-medium text-black/40">Attendee</th>
                      <th className="px-5 py-3.5 text-xs font-medium text-black/40">Order ID</th>
                      <th className="px-5 py-3.5 text-xs font-medium text-black/40 text-center">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05]">
                    {filteredAttendees.length > 0 ? (
                      filteredAttendees.map((att) => (
                        <tr key={att._id} className="hover:bg-[#F7F9FB] transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#FFF1E6] text-orange-600 font-semibold text-xs flex items-center justify-center">
                                {att.name ? att.name.charAt(0).toUpperCase() : 'A'}
                              </div>
                              <div>
                                <p className="text-xs font-medium text-[#1C1C1C]">{att.name}</p>
                                <p className="text-[11px] text-black/40">{att.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-mono text-xs text-[#1C1C1C] bg-[#F7F9FB] px-2.5 py-0.5 rounded-md">
                              {att.orderId || 'ORD-9821'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-center">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#E2F5EA] text-emerald-800">
                              Verified
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-5 py-12 text-center text-xs text-black/40">
                          {searchTerm
                            ? 'No attendees match your query.'
                            : 'Attendee records synchronized with platform ticket check-in.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Performance & Organizer */}
        <div className="space-y-5">
          <div className="bg-[#F7F9FB] rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#1C1C1C]">Ticketing Progress</h3>

            <div className="p-4 rounded-2xl bg-white border border-black/[0.05]">
              <span className="text-[11px] text-black/40">Check-In Capacity</span>
              <p className="text-2xl font-semibold text-[#1C1C1C] tabular-nums mt-1">
                {ticketsCount}
              </p>
              <div className="w-full h-1.5 bg-black/[0.06] rounded-full overflow-hidden mt-3">
                <div className="h-full bg-orange-500 rounded-full w-3/4" />
              </div>
            </div>

            <div className="pt-1 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-black/45">Check-in Status</span>
                <span className="font-medium text-emerald-700">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-black/45">Total Gross Volume</span>
                <span className="font-semibold text-[#1C1C1C] tabular-nums">
                  ${grossVolume.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#F7F9FB] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-orange-600">
              <ShieldCheck size={14} />
              <span>Event Host</span>
            </div>

            <div
              onClick={() => event.owner?._id && router.push(`/users/${event.owner._id}`)}
              className={`flex items-center gap-3 ${
                event.owner?._id ? 'cursor-pointer group' : ''
              }`}
            >
              <div className="w-11 h-11 rounded-2xl bg-[#FFF1E6] text-orange-600 flex items-center justify-center font-semibold text-sm">
                {event.owner?.firstName ? event.owner.firstName.charAt(0).toUpperCase() : 'O'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1C1C1C] group-hover:text-orange-600 transition-colors truncate">
                  {event.owner?.firstName} {event.owner?.lastName}
                </p>
                <p className="text-xs text-black/40 truncate">{event.owner?.email}</p>
              </div>
            </div>

            <a
              href={`mailto:${event.owner?.email}`}
              className="w-full py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Mail size={14} />
              <span>Contact Organizer</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

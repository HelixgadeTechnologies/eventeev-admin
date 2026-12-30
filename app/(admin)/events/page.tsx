'use client';

import { useState, useEffect } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  Trash2,
  Calendar as CalendarIcon,
  MapPin,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  ChevronDown,
  Eye,
  TrendingUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface Event {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  category?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  thumbnailImage?: string;
  image_url?: string;
  status?: string;
  tickets_sold?: number;
  total_revenue?: number;
  owner?:
    | {
        _id?: string;
        firstName?: string;
        lastName?: string;
        email?: string;
      }
    | string;
}

export default function EventManagementPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedTab, setSelectedTab] = useState<'All' | 'Active' | 'Completed' | 'Draft'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [eventsPerPage] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let ignore = false;
    const fetchEvents = async () => {
      try {
        const data = await api.get<{ events: Event[] }>('/admin/events');
        if (!ignore) {
          setEvents(data.events || []);
        }
      } catch (err: unknown) {
        console.error('Fetch Events Error:', err);
        if (!ignore) {
          const message = err instanceof Error ? err.message : 'Failed to load events.';
          setError(message);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    fetchEvents();
    return () => {
      ignore = true;
    };
  }, []);

  const handleDeleteEvent = async (id: string) => {
    if (
      !confirm(
        'Are you sure you want to delete this event? This action will remove all ticket associations.'
      )
    )
      return;

    try {
      setActionLoading(id);
      await api.delete(`/admin/events/${id}`);
      setSuccess('Event successfully removed from the registry.');
      setEvents((prev) => prev.filter((e) => (e._id || e.id) !== id));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete event.';
      setError(message);
      setTimeout(() => setError(null), 3000);
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString?: string, timeString?: string) => {
    if (!dateString) return 'TBA';
    try {
      const d = new Date(dateString);
      const formattedDate = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return timeString ? `${formattedDate} • ${timeString}` : formattedDate;
    } catch {
      return timeString ? `${dateString} • ${timeString}` : dateString;
    }
  };

  const getCategoryStyles = (category?: string) => {
    const cat = (category || 'conference').toLowerCase();
    if (cat.includes('tech') || cat.includes('software')) {
      return 'bg-[#E6F1FD] text-[#1C1C1C]';
    } else if (cat.includes('conference')) {
      return 'bg-[#FFF1E6] text-orange-700';
    } else if (cat.includes('watch') || cat.includes('food')) {
      return 'bg-[#EDEEFC] text-[#1C1C1C]';
    }
    return 'bg-[#E2F5EA] text-[#1C1C1C]';
  };

  const categories = [
    'All Categories',
    ...Array.from(new Set(events.map((e) => e.category).filter(Boolean) as string[])),
  ];

  const allCount = events.length;
  const activeCount = events.filter((e) =>
    ['published', 'ongoing', 'active'].includes((e.status || '').toLowerCase())
  ).length;
  const completedCount = events.filter((e) =>
    ['completed', 'past'].includes((e.status || '').toLowerCase())
  ).length;
  const draftCount = events.filter((e) => (e.status || '').toLowerCase() === 'draft').length;

  const filteredEvents = events.filter((event) => {
    const title = event.title || '';
    const location = event.location || '';
    let ownerName = '';
    if (typeof event.owner === 'object' && event.owner !== null) {
      ownerName = `${event.owner.firstName || ''} ${event.owner.lastName || ''}`;
    }
    const matchesSearch =
      title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ownerName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All Categories' || event.category === selectedCategory;

    const status = (event.status || '').toLowerCase();
    let matchesTab = true;
    if (selectedTab === 'Active') {
      matchesTab = ['published', 'ongoing', 'active'].includes(status);
    } else if (selectedTab === 'Completed') {
      matchesTab = ['completed', 'past'].includes(status);
    } else if (selectedTab === 'Draft') {
      matchesTab = status === 'draft';
    }

    return matchesSearch && matchesCategory && matchesTab;
  });

  const totalFilteredCount = filteredEvents.length;
  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = filteredEvents.slice(indexOfFirstEvent, indexOfLastEvent);
  const totalPages = Math.ceil(totalFilteredCount / eventsPerPage) || 1;

  return (
    <div className="space-y-6 pb-14 animate-in fade-in duration-200">
      {/* Toast Alert */}
      <AnimatePresence>
        {(error || success) && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-20 right-8 z-50 px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 font-semibold text-xs border ${
              error
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {error ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{error || success}</span>
            <button
              onClick={() => {
                setError(null);
                setSuccess(null);
              }}
              className="ml-2 hover:opacity-70 cursor-pointer"
            >
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-sm font-semibold text-[#1C1C1C]">Events</h1>
          <p className="text-xs text-black/40 mt-0.5">
            Review, moderate, and inspect organizer productions across Eventeev
          </p>
        </div>
      </div>

      {/* Pastel KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          onClick={() => {
            setSelectedTab('All');
            setCurrentPage(1);
          }}
          className="bg-[#EDEEFC] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">All Events</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">{allCount}</span>
            <TrendingUp size={14} strokeWidth={1.75} className="text-black/50" />
          </div>
        </div>

        <div
          onClick={() => {
            setSelectedTab('Active');
            setCurrentPage(1);
          }}
          className="bg-[#FFF1E6] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Live Now</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-orange-600 tabular-nums">
              {activeCount}
            </span>
            <span className="text-xs text-orange-600 font-medium">Active</span>
          </div>
        </div>

        <div
          onClick={() => {
            setSelectedTab('Completed');
            setCurrentPage(1);
          }}
          className="bg-[#E6F1FD] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Completed</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {completedCount}
            </span>
            <span className="text-xs text-black/40">Archived</span>
          </div>
        </div>

        <div
          onClick={() => {
            setSelectedTab('Draft');
            setCurrentPage(1);
          }}
          className="bg-[#EDEEFC] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Drafts</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">{draftCount}</span>
            <span className="text-xs text-black/40">Pending</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Tabs, Search, Category Filter, and View Mode */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#F7F9FB] p-4 rounded-2xl">
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: 'All', label: 'All Events', count: allCount },
            { id: 'Active', label: 'Live Now', count: activeCount },
            { id: 'Completed', label: 'Completed', count: completedCount },
            { id: 'Draft', label: 'Drafts', count: draftCount },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setSelectedTab(tab.id as 'All' | 'Active' | 'Completed' | 'Draft');
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedTab === tab.id
                  ? 'bg-orange-600 text-white font-medium'
                  : 'text-black/60 hover:text-[#1C1C1C] hover:bg-black/[0.04]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                  selectedTab === tab.id
                    ? 'bg-white/20 text-white'
                    : 'bg-black/[0.06] text-black/60'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[210px] max-w-xs flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35"
              size={14}
            />
            <input
              type="text"
              placeholder="Search event title, venue…"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl py-2 pl-8 pr-3 text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
            />
          </div>

          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="appearance-none bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl py-2 pl-3.5 pr-8 text-xs font-medium text-[#1C1C1C] outline-none cursor-pointer transition-colors"
            >
              {categories.map((cat, idx) => (
                <option key={idx} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <ChevronDown
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
              size={13}
            />
          </div>

          <div className="flex items-center bg-white border border-black/[0.06] p-1 rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-orange-50 text-orange-600'
                  : 'text-black/40 hover:text-[#1C1C1C]'
              }`}
              title="Grid view"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-orange-50 text-orange-600'
                  : 'text-black/40 hover:text-[#1C1C1C]'
              }`}
              title="List view"
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Events Grid or List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-[#F7F9FB] rounded-2xl gap-3">
          <Loader2 className="animate-spin text-orange-500" size={28} strokeWidth={1.75} />
          <p className="text-xs text-black/40">Loading event registry…</p>
        </div>
      ) : currentEvents.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {currentEvents.map((event) => {
              const eventId = event._id || event.id || '';
              const ownerName =
                typeof event.owner === 'object' && event.owner !== null
                  ? `${event.owner.firstName || ''} ${event.owner.lastName || ''}`.trim()
                  : 'Eventeev Organizer';
              const imageUrl = event.thumbnailImage || event.image_url;

              return (
                <div
                  key={eventId}
                  className="bg-[#F7F9FB] rounded-2xl border border-transparent hover:border-orange-500/30 transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                >
                  {/* Thumbnail Banner */}
                  <div
                    onClick={() => router.push(`/events/${eventId}`)}
                    className="relative h-44 w-full bg-black/[0.04] cursor-pointer overflow-hidden"
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#1C1C1C] flex items-center justify-center p-6">
                        <img
                          src="/logo-light.png"
                          alt="Eventeev"
                          className="h-7 w-auto object-contain opacity-90"
                        />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span
                        className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${getCategoryStyles(
                          event.category
                        )}`}
                      >
                        {event.category || 'Conference'}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full capitalize bg-[#1C1C1C]/75 text-white backdrop-blur-xs">
                        {event.status || 'Active'}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 text-white text-[11px] font-medium flex items-center gap-1.5">
                      <CalendarIcon size={12} />
                      <span>{formatDate(event.startDate, event.startTime)}</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3
                        onClick={() => router.push(`/events/${eventId}`)}
                        className="text-sm font-semibold text-[#1C1C1C] group-hover:text-orange-600 transition-colors line-clamp-1 cursor-pointer"
                      >
                        {event.title}
                      </h3>
                      <p className="text-xs text-black/50 line-clamp-2 mt-1 leading-relaxed">
                        {event.description ||
                          'Official gathering and community event organized on the Eventeev platform.'}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-black/[0.06] space-y-2">
                      <div className="flex items-center gap-2 text-xs text-black/60">
                        <MapPin size={13} className="text-orange-500 shrink-0" />
                        <span className="truncate">{event.location || 'Online / Virtual'}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-black/40">
                        <span className="truncate pr-2">
                          By <strong className="text-[#1C1C1C] font-medium">{ownerName}</strong>
                        </span>
                        <span className="font-medium text-orange-600 capitalize shrink-0">
                          {event.type || 'Virtual'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="px-5 pb-5 flex items-center justify-between gap-2.5">
                    <button
                      onClick={() => router.push(`/events/${eventId}`)}
                      className="flex-1 py-2 px-3 rounded-xl bg-white hover:bg-orange-50 border border-black/[0.06] hover:border-orange-200 text-xs font-medium text-[#1C1C1C] hover:text-orange-700 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Eye size={13} />
                      <span>Event Details</span>
                    </button>
                    <button
                      onClick={() => handleDeleteEvent(eventId)}
                      disabled={actionLoading === eventId}
                      className="p-2 rounded-xl bg-white hover:bg-rose-50 text-black/40 hover:text-rose-600 border border-black/[0.06] hover:border-rose-200 transition-colors cursor-pointer"
                      title="Delete event"
                    >
                      {actionLoading === eventId ? (
                        <Loader2 size={14} className="animate-spin text-rose-500" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#F7F9FB] rounded-2xl p-4 space-y-2.5">
            {currentEvents.map((event) => {
              const eventId = event._id || event.id || '';
              const ownerName =
                typeof event.owner === 'object' && event.owner !== null
                  ? `${event.owner.firstName || ''} ${event.owner.lastName || ''}`.trim()
                  : 'Eventeev Organizer';
              const imageUrl = event.thumbnailImage || event.image_url;

              return (
                <div
                  key={eventId}
                  className="bg-white p-4 rounded-2xl border border-black/[0.06] hover:border-orange-500/35 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div
                      onClick={() => router.push(`/events/${eventId}`)}
                      className="w-16 h-16 rounded-xl bg-[#F7F9FB] overflow-hidden shrink-0 cursor-pointer relative"
                    >
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={event.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full bg-white border border-black/[0.06] flex items-center justify-center p-2.5">
                          <img
                            src="/logo-mark.png"
                            alt="Eventeev"
                            className="w-7 h-7 object-contain"
                          />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-md capitalize ${getCategoryStyles(
                            event.category
                          )}`}
                        >
                          {event.category || 'Conference'}
                        </span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-md capitalize bg-black/[0.04] text-black/60">
                          {event.status || 'Active'}
                        </span>
                      </div>
                      <h3
                        onClick={() => router.push(`/events/${eventId}`)}
                        className="text-xs font-semibold text-[#1C1C1C] group-hover:text-orange-600 transition-colors truncate cursor-pointer"
                      >
                        {event.title}
                      </h3>
                      <div className="flex items-center gap-2.5 text-[11px] text-black/40 mt-1 flex-wrap">
                        <span>{formatDate(event.startDate)}</span>
                        <span>•</span>
                        <span className="truncate max-w-xs">{event.location || 'Virtual'}</span>
                        <span>•</span>
                        <span>By {ownerName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      onClick={() => router.push(`/events/${eventId}`)}
                      className="px-3.5 py-2 rounded-xl bg-[#F7F9FB] hover:bg-orange-50 text-xs font-medium text-[#1C1C1C] hover:text-orange-600 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Eye size={13} />
                      <span>Details</span>
                    </button>
                    <button
                      onClick={() => handleDeleteEvent(eventId)}
                      disabled={actionLoading === eventId}
                      className="p-2 rounded-xl text-black/40 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      {actionLoading === eventId ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="py-20 text-center bg-[#F7F9FB] rounded-2xl flex flex-col items-center justify-center p-6">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF1E6] text-orange-600 flex items-center justify-center mb-3">
            <CalendarIcon size={22} strokeWidth={1.6} />
          </div>
          <h4 className="text-sm font-semibold text-[#1C1C1C]">
            No events found matching your filter
          </h4>
          <p className="text-xs text-black/40 mt-1">
            Try switching to &ldquo;All Events&rdquo; or clearing your search term.
          </p>
          <button
            onClick={() => {
              setSelectedTab('All');
              setSearchTerm('');
              setSelectedCategory('All Categories');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-medium hover:bg-orange-500 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Pagination Controls */}
      {!isLoading && filteredEvents.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-black/[0.06]">
          <p className="text-xs text-black/40">
            Showing <strong className="text-[#1C1C1C] font-medium">{indexOfFirstEvent + 1}</strong>{' '}
            to{' '}
            <strong className="text-[#1C1C1C] font-medium">
              {Math.min(indexOfLastEvent, totalFilteredCount)}
            </strong>{' '}
            of <strong className="text-[#1C1C1C] font-medium">{totalFilteredCount}</strong> events
          </p>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-xl bg-[#F7F9FB] hover:bg-black/[0.06] text-xs font-medium text-[#1C1C1C] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded-xl text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                  page === currentPage
                    ? 'bg-orange-600 text-white'
                    : 'bg-[#F7F9FB] text-black/60 hover:text-[#1C1C1C] hover:bg-black/[0.06]'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-xl bg-[#F7F9FB] hover:bg-black/[0.06] text-xs font-medium text-[#1C1C1C] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

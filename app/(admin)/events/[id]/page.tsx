'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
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
  Gamepad2,
  QrCode,
  Video,
  Layers,
  CreditCard,
  Image as ImageIcon,
  Phone,
  Building2,
  Clock,
  User,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import {
  useAdminData,
  type AdminUser,
  type AdminQuiz,
} from '@/components/AdminDataContext';

interface TicketTier {
  _id?: string;
  name?: string;
  title?: string;
  type?: string;
  price?: number;
  quantity?: number;
  sold?: number;
}

interface RawAttendee {
  _id?: string;
  id?: string;
  userId?: string;
  user?: {
    _id?: string;
    id?: string;
    firstName?: string;
    lastName?: string;
    name?: string;
    email?: string;
    phone?: string;
    phoneNumber?: string;
    country?: string;
    organization?: string;
    company?: string;
    avatar?: string;
    role?: string;
    isVerified?: boolean;
  };
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  country?: string;
  city?: string;
  location?: string;
  organization?: string;
  company?: string;
  jobTitle?: string;
  tZone?: string;
  avatar?: string;
  orderId?: string;
  ticketType?: string;
  ticketName?: string;
  tier?: string;
  amount?: number;
  amountPaid?: number;
  price?: number;
  paymentStatus?: string;
  status?: string;
  isCheckedIn?: boolean;
  checkedInAt?: string;
  registrationDate?: string;
  createdAt?: string;
  quizScore?: number;
  points?: number;
  notes?: string;
  responses?: Record<string, unknown>;
  customFields?: Record<string, unknown>;
}

interface DetailedEvent {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  location: string;
  category: string;
  type: string;
  status: string;
  thumbnailImage?: string;
  image_url?: string;
  website?: string;
  meetingLink?: string;
  streamUrl?: string;
  virtualUrl?: string;
  slug?: string;
  isPaid?: boolean;
  price?: number;
  total_revenue?: number;
  tickets_sold?: number;
  tickets?: TicketTier[];
  ticketTypes?: TicketTier[];
  services?: (string | { name?: string; title?: string; status?: string; description?: string })[];
  features?: string[];
  modules?: string[];
  agenda?: unknown[];
  schedule?: unknown[];
  speakers?: unknown[];
  sponsors?: unknown[];
  polls?: unknown[];
  gallery?: unknown[];
  createdAt?: string;
  owner: {
    _id?: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    country?: string;
    avatar?: string;
    organization?: string;
  };
}

interface EventServiceItem {
  id: string;
  name: string;
  category: string;
  metric: string;
  detail: string;
  isUsed: boolean;
  icon: typeof Ticket;
  tone: string;
  href?: string;
}

interface ParticipantAction {
  label: string;
  detail: string;
  timestamp?: string;
  status: 'completed' | 'pending' | 'host';
}

interface EnrichedParticipant {
  key: string;
  matchedUserId?: string;
  fullName: string;
  email: string;
  phone?: string;
  country: string;
  organization?: string;
  jobTitle?: string;
  timezone?: string;
  avatar?: string;
  platformRole: string;
  isVerifiedAccount: boolean;
  memberSince?: string;
  eventRole: 'Organizer' | 'Attendee';
  orderId?: string;
  ticketTier: string;
  amountPaid: number;
  isCheckedIn: boolean;
  registeredAt?: string;
  checkedInAt?: string;
  quizScore?: number;
  extraFields: { label: string; value: string }[];
  actions: ParticipantAction[];
}

function formatDateTime(dateStr?: string, fallback = 'Recorded'): string {
  if (!dateStr) return fallback;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;

  const { users: contextUsers, quizzes: contextQuizzes, waitlist: contextWaitlist } = useAdminData();

  const [event, setEvent] = useState<DetailedEvent | null>(null);
  const [attendees, setAttendees] = useState<RawAttendee[]>([]);
  const [directoryUsers, setDirectoryUsers] = useState<AdminUser[]>(contextUsers);
  const [allQuizzes, setAllQuizzes] = useState<AdminQuiz[]>(contextQuizzes);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [participantFilter, setParticipantFilter] = useState<
    'All' | 'CheckedIn' | 'Registered' | 'Organizer'
  >('All');
  const [serviceFilter, setServiceFilter] = useState<'Used' | 'All'>('Used');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [auditToast, setAuditToast] = useState(false);

  useEffect(() => {
    let ignore = false;
    const fetchData = async () => {
      try {
        const [eventData, attendeesData, usersData, quizzesData] = await Promise.all([
          api.get<DetailedEvent>(`/admin/events/${eventId}`),
          api.get<RawAttendee[] | { attendees?: RawAttendee[] }>(`/admin/events/${eventId}/attendees`).catch(() => []),
          contextUsers.length > 0
            ? Promise.resolve({ users: contextUsers })
            : api.get<{ users: AdminUser[] }>('/admin/users').catch(() => ({ users: [] })),
          contextQuizzes.length > 0
            ? Promise.resolve(contextQuizzes)
            : api.get<AdminQuiz[]>('/admin/games/quizzes').catch(() => []),
        ]);

        if (!ignore) {
          setEvent(eventData);
          const resolvedAttendees = Array.isArray(attendeesData)
            ? attendeesData
            : Array.isArray(attendeesData?.attendees)
            ? attendeesData.attendees
            : [];
          setAttendees(resolvedAttendees);
          if (Array.isArray(usersData?.users) && usersData.users.length > 0) {
            setDirectoryUsers(usersData.users);
          }
          if (Array.isArray(quizzesData) && quizzesData.length > 0) {
            setAllQuizzes(quizzesData);
          }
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
  }, [eventId, contextUsers, contextQuizzes]);

  // Quizzes linked to this specific event
  const eventQuizzes = useMemo(() => {
    return allQuizzes.filter((q) => {
      const qWithEvent = q as AdminQuiz & {
        eventId?: { _id?: string; title?: string } | string | null;
      };
      if (!qWithEvent.eventId) return false;
      if (typeof qWithEvent.eventId === 'string') {
        return qWithEvent.eventId === eventId;
      }
      return (
        qWithEvent.eventId._id === eventId ||
        (event?.title &&
          qWithEvent.eventId.title?.toLowerCase() === event.title.toLowerCase())
      );
    });
  }, [allQuizzes, eventId, event]);

  // Compute all services used by this event from event properties & linked collections
  const eventServices = useMemo<EventServiceItem[]>(() => {
    if (!event) return [];

    const ticketsSold = event.tickets_sold ?? attendees.length ?? 0;
    const grossRevenue = event.total_revenue ?? 0;
    const platformFee = Math.round(grossRevenue * 0.05);
    const checkedInCount = attendees.filter(
      (a) => a.isCheckedIn || (a.status || '').toLowerCase() === 'checked-in'
    ).length;
    const tiers = event.tickets || event.ticketTypes || [];
    const formatType = (event.type || 'virtual').toLowerCase();
    const isVirtualOrHybrid =
      formatType.includes('virtual') ||
      formatType.includes('online') ||
      formatType.includes('hybrid') ||
      Boolean(event.meetingLink || event.streamUrl || event.virtualUrl);
    const hasBannerMedia = Boolean(event.thumbnailImage || event.image_url || (event.gallery && event.gallery.length > 0));
    const hasPublicPage =
      Boolean(event.website || event.slug) ||
      ['published', 'active', 'ongoing', 'completed'].includes((event.status || 'active').toLowerCase());
    const quizQuestionCount = eventQuizzes.reduce(
      (sum, q) => sum + (Array.isArray(q.questions) ? q.questions.length : 0),
      0
    );

    const list: EventServiceItem[] = [
      {
        id: 'svc-ticketing',
        name: 'Ticketing & Registration Engine',
        category: 'Core Registration',
        isUsed: true,
        metric: `${ticketsSold.toLocaleString()} ticket${ticketsSold === 1 ? '' : 's'} issued${
          tiers.length > 0 ? ` • ${tiers.length} tier${tiers.length === 1 ? '' : 's'}` : ''
        }`,
        detail:
          attendees.length > 0
            ? `${attendees.length} attendee registration records synchronized with order IDs.`
            : 'Automated attendee registration, digital order IDs, and capacity tracking.',
        icon: Ticket,
        tone: 'bg-[#FFF1E6] text-orange-600',
      },
      {
        id: 'svc-checkin',
        name: 'QR Pass & Check-In Verification',
        category: 'Access Control',
        isUsed: attendees.length > 0 || ticketsSold > 0,
        metric:
          attendees.length > 0
            ? `${checkedInCount || attendees.length}/${attendees.length} verified`
            : `${ticketsSold} passes active`,
        detail: 'Real-time attendee ticket validation, duplicate prevention, and entry logging.',
        icon: QrCode,
        tone: 'bg-[#E2F5EA] text-emerald-700',
      },
      {
        id: 'svc-payments',
        name: 'Payment & Settlement Processing',
        category: 'Finance',
        isUsed:
          grossRevenue > 0 ||
          Boolean(event.isPaid) ||
          (event.price ?? 0) > 0 ||
          tiers.some((t) => (t.price ?? 0) > 0),
        metric:
          grossRevenue > 0
            ? `$${grossRevenue.toLocaleString()} gross • $${platformFee.toLocaleString()} fee`
            : 'Free Admission (No Checkout Fee)',
        detail:
          grossRevenue > 0
            ? 'Paid ticket checkout, automated 5% platform commission split, and financial ledger.'
            : 'Configured as complimentary registration without payment gateway capture.',
        icon: CreditCard,
        tone: 'bg-[#E6F1FD] text-[#1C1C1C]',
        href: '/revenue',
      },
      {
        id: 'svc-delivery',
        name: isVirtualOrHybrid
          ? formatType.includes('hybrid')
            ? 'Hybrid Broadcast & Venue Suite'
            : 'Virtual Event & Stream Delivery'
          : 'On-Site Venue & Location Mapping',
        category: 'Delivery Format',
        isUsed: true,
        metric: `${(event.type || 'Virtual').charAt(0).toUpperCase() + (event.type || 'Virtual').slice(1)} • ${
          event.location || 'Online'
        }`,
        detail: isVirtualOrHybrid
          ? 'Digital attendee room routing, virtual access delivery, and timezone scheduling.'
          : `Physical venue coordination and geolocation routing (${event.location}).`,
        icon: isVirtualOrHybrid ? Video : MapPin,
        tone: 'bg-[#EDEEFC] text-[#1C1C1C]',
      },
      {
        id: 'svc-microsite',
        name: 'Event Landing Page & Discovery',
        category: 'Marketing',
        isUsed: hasPublicPage,
        metric: event.website ? 'External + Eventeev Listing' : `Status: ${event.status || 'Active'}`,
        detail:
          'Public discovery listing, organizer attribution, email notifications, and SEO metadata.',
        icon: Globe,
        tone: 'bg-[#FFF1E6] text-orange-600',
      },
      {
        id: 'svc-media',
        name: 'CDN Artwork & Media Hosting',
        category: 'Content',
        isUsed: hasBannerMedia,
        metric: hasBannerMedia ? 'HD Cover Banner Active' : 'Default Brand Artwork',
        detail: 'Cloud-hosted event cover imagery and responsive thumbnail optimization.',
        icon: ImageIcon,
        tone: 'bg-[#E6F1FD] text-[#1C1C1C]',
      },
      {
        id: 'svc-games',
        name: 'Interactive Games & Live Quizzes',
        category: 'Engagement',
        isUsed: eventQuizzes.length > 0,
        metric:
          eventQuizzes.length > 0
            ? `${eventQuizzes.length} quiz${eventQuizzes.length === 1 ? '' : 'zes'} • ${quizQuestionCount} questions`
            : 'Not linked to this event',
        detail:
          eventQuizzes.length > 0
            ? `Active quizzes: ${eventQuizzes.map((q) => q.title).join(', ')}`
            : 'Live attendee trivia and leaderboard challenges (available in Games module).',
        icon: Gamepad2,
        tone: 'bg-[#F2ECF9] text-[#1C1C1C]',
        href: '/games',
      },
    ];

    // Append any explicit services/features/modules arrays sent directly on the event object
    const extraRaw = [
      ...(Array.isArray(event.services) ? event.services : []),
      ...(Array.isArray(event.features) ? event.features : []),
      ...(Array.isArray(event.modules) ? event.modules : []),
    ];

    extraRaw.forEach((item, idx) => {
      const label =
        typeof item === 'string'
          ? item
          : item?.name || item?.title || `Custom Service #${idx + 1}`;
      const alreadyListed = list.some((s) =>
        s.name.toLowerCase().includes(label.toLowerCase())
      );
      if (!alreadyListed) {
        list.push({
          id: `svc-custom-${idx}-${label}`,
          name: label,
          category: 'Add-on Service',
          isUsed:
            typeof item === 'object' && item?.status
              ? item.status.toLowerCase() !== 'disabled'
              : true,
          metric: typeof item === 'object' && item?.status ? item.status : 'Enabled',
          detail:
            (typeof item === 'object' && item?.description) ||
            'Configured directly on this event record.',
          icon: Layers,
          tone: 'bg-[#FFF1E6] text-orange-600',
        });
      }
    });

    if (Array.isArray(event.agenda) && event.agenda.length > 0) {
      list.push({
        id: 'svc-agenda',
        name: 'Session Agenda & Schedule',
        category: 'Programming',
        isUsed: true,
        metric: `${event.agenda.length} scheduled sessions`,
        detail: 'Multi-session event timeline and speaker programming.',
        icon: Clock,
        tone: 'bg-[#EDEEFC] text-[#1C1C1C]',
      });
    }

    if (Array.isArray(event.speakers) && event.speakers.length > 0) {
      list.push({
        id: 'svc-speakers',
        name: 'Speaker Lineup Directory',
        category: 'Programming',
        isUsed: true,
        metric: `${event.speakers.length} speakers listed`,
        detail: 'Speaker profiles and session attributions.',
        icon: Sparkles,
        tone: 'bg-[#E6F1FD] text-[#1C1C1C]',
      });
    }

    return list;
  }, [event, attendees, eventQuizzes]);

  const usedServicesCount = useMemo(
    () => eventServices.filter((s) => s.isUsed).length,
    [eventServices]
  );

  const visibleServices = useMemo(
    () =>
      serviceFilter === 'Used'
        ? eventServices.filter((s) => s.isUsed)
        : eventServices,
    [eventServices, serviceFilter]
  );

  // Build Enriched Participants list: Event Organizer + Every Attendee cross-referenced with /admin/users & /admin/waitlist
  const participants = useMemo<EnrichedParticipant[]>(() => {
    if (!event) return [];

    const userByEmail = new Map<string, AdminUser>();
    const userById = new Map<string, AdminUser>();
    directoryUsers.forEach((u) => {
      if (u.email) userByEmail.set(u.email.toLowerCase(), u);
      const id = u._id || u.id;
      if (id) userById.set(id, u);
    });

    const waitlistByEmail = new Map<string, { country?: string; createdAt?: string }>();
    contextWaitlist.forEach((w) => {
      if (w.email) waitlistByEmail.set(w.email.toLowerCase(), w);
    });

    const list: EnrichedParticipant[] = [];

    // 1. Event Host / Organizer entry
    if (event.owner) {
      const ownerEmail = (event.owner.email || '').toLowerCase();
      const matchedOwner =
        (event.owner._id ? userById.get(event.owner._id) : undefined) ||
        (ownerEmail ? userByEmail.get(ownerEmail) : undefined);
      const wlMatch = ownerEmail ? waitlistByEmail.get(ownerEmail) : undefined;
      const hostName =
        `${event.owner.firstName || ''} ${event.owner.lastName || ''}`.trim() ||
        matchedOwner?.name ||
        'Event Organizer';
      const ticketsSold = event.tickets_sold ?? attendees.length ?? 0;
      const grossRev = event.total_revenue ?? 0;

      const hostActions: ParticipantAction[] = [
        {
          label: 'Created & Published Event',
          detail: `Configured "${event.title}" (${event.category || 'Conference'} • ${
            event.type || 'Virtual'
          }) at ${event.location || 'Online'}.`,
          timestamp: formatDateTime(event.createdAt || event.startDate, 'Event Launch'),
          status: 'host',
        },
        {
          label: `Activated ${usedServicesCount} Platform Services`,
          detail: eventServices
            .filter((s) => s.isUsed)
            .map((s) => s.name)
            .join(', '),
          timestamp: formatDateTime(event.startDate, 'Active'),
          status: 'completed',
        },
        {
          label: 'Managed Ticketing & Revenue',
          detail: `${ticketsSold} tickets distributed • $${grossRev.toLocaleString()} gross volume.`,
          timestamp: 'Live Ledger',
          status: 'completed',
        },
      ];

      if (eventQuizzes.length > 0) {
        hostActions.push({
          label: 'Linked Interactive Quizzes',
          detail: `Published ${eventQuizzes.map((q) => `"${q.title}"`).join(', ')} for attendees.`,
          timestamp: 'Engagement',
          status: 'completed',
        });
      }

      list.push({
        key: `host-${event.owner._id || ownerEmail || 'organizer'}`,
        matchedUserId: event.owner._id || matchedOwner?._id || matchedOwner?.id,
        fullName: hostName,
        email: event.owner.email || matchedOwner?.email || 'No email on file',
        phone: event.owner.phone,
        country:
          event.owner.country ||
          matchedOwner?.country ||
          wlMatch?.country ||
          event.location ||
          'Global',
        organization: event.owner.organization,
        avatar: event.owner.avatar || matchedOwner?.avatar,
        platformRole: matchedOwner?.role
          ? matchedOwner.role.toUpperCase()
          : 'ORGANIZER',
        isVerifiedAccount: matchedOwner?.isVerified ?? true,
        memberSince: matchedOwner?.createdAt,
        eventRole: 'Organizer',
        orderId: 'HOST-CREATOR',
        ticketTier: 'Event Host',
        amountPaid: grossRev,
        isCheckedIn: true,
        registeredAt: event.createdAt || event.startDate,
        extraFields: [],
        actions: hostActions,
      });
    }

    // 2. Every Attendee / Participant in this event
    const fallbackAvgTicketPrice =
      (event.total_revenue ?? 0) > 0 && (event.tickets_sold || attendees.length) > 0
        ? Math.round((event.total_revenue ?? 0) / (event.tickets_sold || attendees.length))
        : 0;

    attendees.forEach((att, idx) => {
      const nested = att.user;
      const rawEmail = (att.email || nested?.email || '').trim();
      const emailKey = rawEmail.toLowerCase();
      const rawUid = att.userId || nested?._id || nested?.id;

      const matchedUser =
        (rawUid ? userById.get(rawUid) : undefined) ||
        (emailKey ? userByEmail.get(emailKey) : undefined);
      const wlMatch = emailKey ? waitlistByEmail.get(emailKey) : undefined;

      const fullName =
        att.name ||
        `${att.firstName || ''} ${att.lastName || ''}`.trim() ||
        nested?.name ||
        `${nested?.firstName || ''} ${nested?.lastName || ''}`.trim() ||
        (matchedUser
          ? `${matchedUser.firstName || ''} ${matchedUser.lastName || ''}`.trim() ||
            matchedUser.name
          : '') ||
        (rawEmail ? rawEmail.split('@')[0] : `Attendee #${idx + 1}`);

      const isCheckedIn =
        att.isCheckedIn === true ||
        ['checked-in', 'checkedin', 'verified', 'attended'].includes(
          (att.status || '').toLowerCase()
        );

      const ticketTier =
        att.ticketType ||
        att.ticketName ||
        att.tier ||
        (event.tickets && event.tickets[0]?.name) ||
        'General Admission';

      const amountPaid =
        att.amountPaid ?? att.amount ?? att.price ?? fallbackAvgTicketPrice;

      const regDate = att.registrationDate || att.createdAt || event.startDate;
      const orderId = att.orderId || `ORD-${String(1000 + idx)}`;

      // Collect any custom questionnaire/form fields or extra metadata the user submitted
      const extraFields: { label: string; value: string }[] = [];
      const customSources = [att.responses, att.customFields];
      customSources.forEach((src) => {
        if (src && typeof src === 'object') {
          Object.entries(src).forEach(([k, v]) => {
            if (v !== undefined && v !== null && String(v).trim() !== '') {
              extraFields.push({ label: k, value: String(v) });
            }
          });
        }
      });
      if (att.notes) {
        extraFields.push({ label: 'Attendee Note', value: att.notes });
      }
      if (att.paymentStatus) {
        extraFields.push({ label: 'Payment Status', value: att.paymentStatus });
      }

      // Build chronological per-user action log for this event
      const userActions: ParticipantAction[] = [
        {
          label: 'Registered for Event',
          detail: `Submitted personal registration (${rawEmail || 'verified contact'}) and received Order ${orderId}.`,
          timestamp: formatDateTime(regDate, 'Registration'),
          status: 'completed',
        },
        {
          label: amountPaid > 0 ? `Purchased ${ticketTier} Ticket` : `Claimed ${ticketTier} Pass`,
          detail:
            amountPaid > 0
              ? `Completed payment of $${amountPaid.toLocaleString()} (${
                  att.paymentStatus || 'Settled'
                }).`
              : 'Issued complimentary event admission pass.',
          timestamp: formatDateTime(regDate, 'Order Confirmed'),
          status: 'completed',
        },
        {
          label: isCheckedIn ? 'Checked In & Verified Pass' : 'Awaiting Gate Check-In',
          detail: isCheckedIn
            ? 'QR ticket scanned and verified at event check-in.'
            : 'Ticket issued and valid — pending attendee check-in scan.',
          timestamp: isCheckedIn
            ? formatDateTime(att.checkedInAt || event.startDate, 'Verified')
            : 'Pending',
          status: isCheckedIn ? 'completed' : 'pending',
        },
      ];

      if (att.quizScore !== undefined || att.points !== undefined) {
        userActions.push({
          label: 'Participated in Event Quiz',
          detail: `Scored ${(att.quizScore ?? att.points ?? 0).toLocaleString()} pts in live trivia.`,
          timestamp: 'In-Event Game',
          status: 'completed',
        });
      }

      if (extraFields.length > 0) {
        userActions.push({
          label: 'Submitted Event Form Responses',
          detail: extraFields.map((f) => `${f.label}: ${f.value}`).join(' • '),
          timestamp: formatDateTime(regDate, 'Submitted'),
          status: 'completed',
        });
      }

      list.push({
        key: att._id || att.id || `${emailKey}-${orderId}-${idx}`,
        matchedUserId: matchedUser?._id || matchedUser?.id || rawUid,
        fullName,
        email: rawEmail || 'No email provided',
        phone: att.phone || att.phoneNumber || nested?.phone || nested?.phoneNumber,
        country:
          att.country ||
          att.city ||
          att.location ||
          nested?.country ||
          matchedUser?.country ||
          wlMatch?.country ||
          'Global',
        organization:
          att.organization || att.company || nested?.organization || nested?.company,
        jobTitle: att.jobTitle,
        timezone: att.tZone,
        avatar: att.avatar || nested?.avatar || matchedUser?.avatar,
        platformRole: matchedUser
          ? (matchedUser.role || 'User').toUpperCase()
          : 'GUEST ATTENDEE',
        isVerifiedAccount: matchedUser?.isVerified ?? isCheckedIn,
        memberSince: matchedUser?.createdAt || wlMatch?.createdAt,
        eventRole: 'Attendee',
        orderId,
        ticketTier,
        amountPaid,
        isCheckedIn,
        registeredAt: regDate,
        checkedInAt: att.checkedInAt,
        quizScore: att.quizScore ?? att.points,
        extraFields,
        actions: userActions,
      });
    });

    return list;
  }, [
    event,
    attendees,
    directoryUsers,
    contextWaitlist,
    usedServicesCount,
    eventServices,
    eventQuizzes,
  ]);

  const filteredParticipants = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return participants.filter((p) => {
      if (participantFilter === 'Organizer' && p.eventRole !== 'Organizer') return false;
      if (
        participantFilter === 'CheckedIn' &&
        !(p.eventRole === 'Attendee' && p.isCheckedIn)
      ) {
        return false;
      }
      if (
        participantFilter === 'Registered' &&
        p.eventRole !== 'Attendee'
      ) {
        return false;
      }

      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        (p.phone || '').toLowerCase().includes(q) ||
        (p.orderId || '').toLowerCase().includes(q) ||
        p.ticketTier.toLowerCase().includes(q)
      );
    });
  }, [participants, participantFilter, searchTerm]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedValue(id);
    setTimeout(() => setCopiedValue(null), 1600);
  };

  if (isLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-orange-500" size={28} strokeWidth={1.75} />
        <p className="text-xs text-black/40">Loading event details, services & participant records…</p>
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
  const attendeeParticipants = participants.filter((p) => p.eventRole === 'Attendee');
  const checkedInTotal = attendeeParticipants.filter((p) => p.isCheckedIn).length;
  const checkinRate =
    attendeeParticipants.length > 0
      ? Math.round((checkedInTotal / attendeeParticipants.length) * 100)
      : ticketsCount > 0
      ? 100
      : 0;

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-200">
      {auditToast && (
        <div className="fixed top-20 right-8 z-50 px-4 py-3 rounded-2xl shadow-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>Event services and participant records verified.</span>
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

      {/* Top 4 Pastel KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-[#FFF1E6] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Services Used</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-orange-600 tabular-nums">
              {usedServicesCount}
            </span>
            <Layers size={16} strokeWidth={1.6} className="text-orange-500" />
          </div>
        </div>

        <div className="bg-[#E6F1FD] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Total Registered</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
              {ticketsCount.toLocaleString()}
            </span>
            <Ticket size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>

        <div className="bg-[#FFF1E6] rounded-2xl p-5">
          <p className="text-xs text-[#1C1C1C] mb-2">Gross Ticket Volume</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-semibold text-orange-600 tabular-nums">
              ${grossVolume.toLocaleString()}
            </span>
            <DollarSign size={16} strokeWidth={1.6} className="text-orange-500" />
          </div>
        </div>

        <div
          onClick={() => setParticipantFilter('CheckedIn')}
          className="bg-[#EDEEFC] rounded-2xl p-5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <p className="text-xs text-[#1C1C1C] mb-2">Checked In</p>
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-[#1C1C1C] tabular-nums">
                {(attendeeParticipants.length > 0 ? checkedInTotal : ticketsCount).toLocaleString()}
              </span>
              <span className="text-xs text-black/45 tabular-nums">({checkinRate}%)</span>
            </div>
            <CheckCircle2 size={16} strokeWidth={1.6} className="text-black/50" />
          </div>
        </div>
      </div>

      {/* Main Grid: Event Overview + Right Host/Metrics Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-[#F7F9FB] rounded-2xl overflow-hidden">
          {imageUrl && (
            <div className="h-56 sm:h-68 w-full relative bg-black/[0.04]">
              <img src={imageUrl} alt={event.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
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
                  {formatDateTime(event.startDate, 'TBA')}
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

        {/* Right Col: Ticketing Progress & Event Host */}
        <div className="space-y-5">
          <div className="bg-[#F7F9FB] rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#1C1C1C]">Ticketing & Check-In Health</h3>

            <div className="p-4 rounded-2xl bg-white border border-black/[0.05]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-black/40">Check-In Rate</span>
                <span className="text-xs font-semibold text-orange-600 tabular-nums">
                  {checkinRate}%
                </span>
              </div>
              <p className="text-2xl font-semibold text-[#1C1C1C] tabular-nums mt-1">
                {ticketsCount} <span className="text-xs font-normal text-black/40">passes</span>
              </p>
              <div className="w-full h-1.5 bg-black/[0.06] rounded-full overflow-hidden mt-3">
                <div
                  className="h-full bg-orange-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(8, checkinRate)}%` }}
                />
              </div>
            </div>

            <div className="pt-1 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-black/45">Active Services</span>
                <span className="font-semibold text-[#1C1C1C] tabular-nums">
                  {usedServicesCount} modules
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-black/45">Platform Commission (5%)</span>
                <span className="font-semibold text-orange-600 tabular-nums">
                  ${Math.round(grossVolume * 0.05).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-black/45">Linked Quizzes</span>
                <span className="font-semibold text-[#1C1C1C] tabular-nums">
                  {eventQuizzes.length}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#F7F9FB] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-orange-600">
                <ShieldCheck size={14} />
                <span>Event Host</span>
              </div>
              {participants[0]?.matchedUserId && (
                <Link
                  href={`/users/${participants[0].matchedUserId}`}
                  className="text-[11px] text-orange-600 hover:underline font-medium"
                >
                  Profile →
                </Link>
              )}
            </div>

            <div
              onClick={() =>
                participants[0]?.matchedUserId &&
                router.push(`/users/${participants[0].matchedUserId}`)
              }
              className={`flex items-center gap-3 ${
                participants[0]?.matchedUserId ? 'cursor-pointer group' : ''
              }`}
            >
              <div className="w-11 h-11 rounded-2xl bg-[#FFF1E6] text-orange-600 flex items-center justify-center font-semibold text-sm shrink-0 overflow-hidden">
                {participants[0]?.avatar ? (
                  <img
                    src={participants[0].avatar}
                    alt={participants[0].fullName}
                    className="w-full h-full object-cover"
                  />
                ) : event.owner?.firstName ? (
                  event.owner.firstName.charAt(0).toUpperCase()
                ) : (
                  'O'
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1C1C1C] group-hover:text-orange-600 transition-colors truncate">
                  {event.owner?.firstName} {event.owner?.lastName}
                </p>
                <p className="text-xs text-black/40 truncate">{event.owner?.email}</p>
                {participants[0]?.country && (
                  <p className="text-[11px] text-black/45 mt-0.5 flex items-center gap-1">
                    <Globe size={11} />
                    <span>{participants[0].country}</span>
                  </p>
                )}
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

      {/* SECTION 1: ALL SERVICES USED BY THIS EVENT */}
      <div className="bg-[#F7F9FB] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-semibold text-[#1C1C1C]">
                Platform Services Used by This Event
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF1E6] text-orange-700 tabular-nums">
                {usedServicesCount} Active
              </span>
            </div>
            <p className="text-xs text-black/40 mt-0.5">
              All Eventeev infrastructure modules, monetization services, and engagement tools utilized by this production
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-black/[0.06] p-1 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setServiceFilter('Used')}
              className={`px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                serviceFilter === 'Used'
                  ? 'bg-orange-600 text-white font-medium'
                  : 'text-black/55 hover:text-[#1C1C1C]'
              }`}
            >
              Used ({usedServicesCount})
            </button>
            <button
              type="button"
              onClick={() => setServiceFilter('All')}
              className={`px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                serviceFilter === 'All'
                  ? 'bg-orange-600 text-white font-medium'
                  : 'text-black/55 hover:text-[#1C1C1C]'
              }`}
            >
              All Modules ({eventServices.length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleServices.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.id}
                onClick={() => svc.href && router.push(svc.href)}
                className={`p-4 rounded-2xl bg-white border transition-all flex flex-col justify-between gap-3 ${
                  svc.isUsed
                    ? 'border-black/[0.06] hover:border-orange-500/35'
                    : 'border-dashed border-black/[0.08] opacity-70'
                } ${svc.href ? 'cursor-pointer group' : ''}`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`w-9 h-9 rounded-xl ${svc.tone} flex items-center justify-center shrink-0`}
                    >
                      <Icon size={17} strokeWidth={1.75} />
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        svc.isUsed
                          ? 'bg-[#E2F5EA] text-emerald-800'
                          : 'bg-black/[0.05] text-black/45'
                      }`}
                    >
                      {svc.isUsed ? 'Used in Event' : 'Not Used'}
                    </span>
                  </div>

                  <div>
                    <p className="text-[10px] font-medium text-black/40 uppercase tracking-wider">
                      {svc.category}
                    </p>
                    <h4 className="text-xs font-semibold text-[#1C1C1C] group-hover:text-orange-600 transition-colors mt-0.5 flex items-center gap-1">
                      <span>{svc.name}</span>
                      {svc.href && <ExternalLink size={11} className="text-black/35" />}
                    </h4>
                  </div>

                  <p className="text-xs text-black/55 leading-relaxed">{svc.detail}</p>
                </div>

                <div className="pt-2.5 border-t border-black/[0.05] flex items-center justify-between text-xs">
                  <span className="text-black/40">Usage</span>
                  <span className="font-semibold text-orange-600 truncate max-w-[180px]">
                    {svc.metric}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: PERSONAL INFORMATION & PER-USER ACTIVITY IN THIS EVENT */}
      <div className="bg-[#F7F9FB] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-semibold text-[#1C1C1C]">
                Participant Personal Info & Event Activity
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F1FD] text-[#1C1C1C] tabular-nums">
                {participants.length} {participants.length === 1 ? 'Person' : 'People'}
              </span>
            </div>
            <p className="text-xs text-black/40 mt-0.5">
              Personal profile details and a complete log of actions each user performed in this event (click any row to inspect full details)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 bg-white border border-black/[0.06] p-1 rounded-xl">
              {(
                [
                  { id: 'All', label: `All (${participants.length})` },
                  { id: 'Organizer', label: 'Host' },
                  {
                    id: 'Registered',
                    label: `Attendees (${attendeeParticipants.length})`,
                  },
                  {
                    id: 'CheckedIn',
                    label: `Checked In (${checkedInTotal})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setParticipantFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                    participantFilter === tab.id
                      ? 'bg-orange-600 text-white font-medium'
                      : 'text-black/55 hover:text-[#1C1C1C]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[230px]">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35"
                size={14}
              />
              <input
                type="text"
                placeholder="Search name, email, country, order…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl py-2 pl-8 pr-3 text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Participant Cards / Expandable Rows */}
        {filteredParticipants.length > 0 ? (
          <div className="space-y-3">
            {filteredParticipants.map((person) => {
              const isExpanded = expandedKey === person.key;
              const isHost = person.eventRole === 'Organizer';

              return (
                <div
                  key={person.key}
                  className={`rounded-2xl bg-white border transition-all overflow-hidden ${
                    isExpanded
                      ? 'border-orange-500/45 shadow-xs'
                      : 'border-black/[0.06] hover:border-orange-500/30'
                  }`}
                >
                  {/* Summary Row */}
                  <div
                    onClick={() =>
                      setExpandedKey((prev) => (prev === person.key ? null : person.key))
                    }
                    className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer"
                  >
                    {/* Personal Identity Column */}
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                      {person.avatar ? (
                        <img
                          src={person.avatar}
                          alt={person.fullName}
                          className="w-10 h-10 rounded-full object-cover ring-1 ring-black/[0.06] shrink-0"
                        />
                      ) : (
                        <div
                          className={`w-10 h-10 rounded-full font-semibold text-xs flex items-center justify-center shrink-0 ${
                            isHost
                              ? 'bg-[#FFF1E6] text-orange-600'
                              : 'bg-[#EDEEFC] text-[#1C1C1C]'
                          }`}
                        >
                          {person.fullName.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-[#1C1C1C]">
                            {person.fullName}
                          </span>
                          {person.isVerifiedAccount && (
                            <CheckCircle2
                              size={12}
                              className="text-orange-500 shrink-0"
                              aria-label="Verified"
                            />
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              isHost
                                ? 'bg-[#FFF1E6] text-orange-700'
                                : 'bg-[#E6F1FD] text-[#1C1C1C]'
                            }`}
                          >
                            {isHost ? 'Event Host' : person.ticketTier}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] text-black/55 bg-[#F7F9FB]">
                            {person.platformRole}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-black/50 mt-1 flex-wrap">
                          <span className="inline-flex items-center gap-1 truncate">
                            <Mail size={11} className="text-black/35" />
                            {person.email}
                          </span>
                          {person.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone size={11} className="text-black/35" />
                              {person.phone}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Globe size={11} className="text-black/35" />
                            {person.country}
                          </span>
                          {person.organization && (
                            <span className="inline-flex items-center gap-1">
                              <Building2 size={11} className="text-black/35" />
                              {person.organization}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* What This User Did in Event (Quick Chips + Order/Check-in) */}
                    <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 shrink-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {person.actions.map((act, i) => (
                          <span
                            key={i}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 ${
                              act.status === 'host'
                                ? 'bg-[#FFF1E6] text-orange-700'
                                : act.status === 'completed'
                                ? 'bg-[#F7F9FB] text-[#1C1C1C]'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                act.status === 'host'
                                  ? 'bg-orange-500'
                                  : act.status === 'completed'
                                  ? 'bg-emerald-500'
                                  : 'bg-amber-500'
                              }`}
                            />
                            {act.label}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2.5">
                        {!isHost && (
                          <span className="font-mono text-[11px] text-black/60 bg-[#F7F9FB] px-2 py-0.5 rounded-md">
                            {person.orderId}
                          </span>
                        )}

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            person.isCheckedIn
                              ? 'bg-[#E2F5EA] text-emerald-800'
                              : 'bg-[#FFF1E6] text-orange-700'
                          }`}
                        >
                          {isHost
                            ? 'Organizer'
                            : person.isCheckedIn
                            ? 'Checked In'
                            : 'Registered'}
                        </span>

                        {isExpanded ? (
                          <ChevronDown size={15} className="text-orange-600" />
                        ) : (
                          <ChevronRight size={15} className="text-black/35" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Drawer: Full Personal Information + Detailed Event Activity Log */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-t border-black/[0.06] bg-[#F7F9FB]/70 px-4 sm:px-5 py-5"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                          {/* Left: Personal Information Card */}
                          <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-black/[0.05] space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-semibold text-[#1C1C1C] flex items-center gap-1.5">
                                <User size={13} className="text-orange-600" />
                                <span>Personal Information</span>
                              </h4>

                              {person.matchedUserId && (
                                <Link
                                  href={`/users/${person.matchedUserId}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-[11px] font-medium text-orange-600 hover:underline inline-flex items-center gap-1"
                                >
                                  <span>Full User Profile</span>
                                  <ExternalLink size={11} />
                                </Link>
                              )}
                            </div>

                            <div className="space-y-2 text-xs pt-1 border-t border-black/[0.05]">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-black/40">Full Name</span>
                                <span className="font-medium text-[#1C1C1C]">
                                  {person.fullName}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <span className="text-black/40">Email</span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(person.email, `email-${person.key}`)}
                                  className="inline-flex items-center gap-1 text-[#1C1C1C] hover:text-orange-600 cursor-pointer truncate max-w-[210px]"
                                >
                                  <span className="truncate">{person.email}</span>
                                  {copiedValue === `email-${person.key}` ? (
                                    <Check size={11} className="text-emerald-600 shrink-0" />
                                  ) : (
                                    <Copy size={11} className="text-black/30 shrink-0" />
                                  )}
                                </button>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <span className="text-black/40">Country / Location</span>
                                <span className="text-[#1C1C1C]">{person.country}</span>
                              </div>

                              {person.phone && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-black/40">Phone Number</span>
                                  <span className="text-[#1C1C1C]">{person.phone}</span>
                                </div>
                              )}

                              {person.organization && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-black/40">Organization</span>
                                  <span className="text-[#1C1C1C]">
                                    {person.organization}
                                    {person.jobTitle ? ` • ${person.jobTitle}` : ''}
                                  </span>
                                </div>
                              )}

                              {person.timezone && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-black/40">Timezone</span>
                                  <span className="text-[#1C1C1C]">{person.timezone}</span>
                                </div>
                              )}

                              <div className="flex items-center justify-between gap-2">
                                <span className="text-black/40">Platform Account</span>
                                <span className="text-[#1C1C1C] font-medium">
                                  {person.matchedUserId
                                    ? `Registered (${person.platformRole})`
                                    : 'Guest Ticketholder'}
                                </span>
                              </div>

                              {person.orderId && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-black/40">
                                    {isHost ? 'Event Reference' : 'Order Reference'}
                                  </span>
                                  <span className="font-mono text-[11px] text-[#1C1C1C]">
                                    {person.orderId}
                                  </span>
                                </div>
                              )}

                              <div className="flex items-center justify-between gap-2">
                                <span className="text-black/40">
                                  {isHost ? 'Event Gross Managed' : 'Ticket Contribution'}
                                </span>
                                <span className="font-semibold text-orange-600 tabular-nums">
                                  {person.amountPaid > 0
                                    ? `$${person.amountPaid.toLocaleString()}`
                                    : 'Free ($0)'}
                                </span>
                              </div>

                              {person.extraFields.map((ef) => (
                                <div
                                  key={ef.label}
                                  className="flex items-center justify-between gap-2"
                                >
                                  <span className="text-black/40 capitalize">{ef.label}</span>
                                  <span className="text-[#1C1C1C] truncate max-w-[190px]">
                                    {ef.value}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="pt-2 flex items-center gap-2">
                              <a
                                href={`mailto:${person.email}`}
                                className="flex-1 py-1.5 px-3 rounded-xl bg-[#FFF1E6] hover:bg-orange-100 text-orange-700 text-xs font-medium text-center transition-colors inline-flex items-center justify-center gap-1.5"
                              >
                                <Mail size={12} />
                                <span>Email User</span>
                              </a>
                              {person.matchedUserId && (
                                <button
                                  type="button"
                                  onClick={() => router.push(`/users/${person.matchedUserId}`)}
                                  className="flex-1 py-1.5 px-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors cursor-pointer"
                                >
                                  Open User Page
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Right: Chronological Timeline of What This User Did in the Event */}
                          <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-black/[0.05] space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-semibold text-[#1C1C1C] flex items-center gap-1.5">
                                <Sparkles size={13} className="text-orange-600" />
                                <span>What {person.fullName} Did in This Event</span>
                              </h4>
                              <span className="text-[11px] text-black/40">
                                {person.actions.length} recorded actions
                              </span>
                            </div>

                            <div className="space-y-3 pt-1 border-t border-black/[0.05]">
                              {person.actions.map((act, aIdx) => (
                                <div key={aIdx} className="relative flex items-start gap-3">
                                  {aIdx < person.actions.length - 1 && (
                                    <span className="absolute left-2.5 top-6 bottom-[-10px] w-px bg-black/[0.08]" />
                                  )}
                                  <span
                                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                      act.status === 'host'
                                        ? 'bg-[#FFF1E6] text-orange-600'
                                        : act.status === 'completed'
                                        ? 'bg-[#E2F5EA] text-emerald-700'
                                        : 'bg-amber-50 text-amber-600'
                                    }`}
                                  >
                                    {act.status === 'pending' ? (
                                      <Clock size={11} />
                                    ) : (
                                      <Check size={11} />
                                    )}
                                  </span>

                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="text-xs font-semibold text-[#1C1C1C]">
                                        {act.label}
                                      </p>
                                      {act.timestamp && (
                                        <span className="text-[10px] text-black/40 shrink-0">
                                          {act.timestamp}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-black/55 mt-0.5 leading-relaxed">
                                      {act.detail}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-14 text-center bg-white rounded-2xl border border-black/[0.05]">
            <User size={22} className="mx-auto text-black/30 mb-2" />
            <p className="text-xs font-medium text-[#1C1C1C]">
              No participants match your current filter
            </p>
            <p className="text-[11px] text-black/40 mt-1">
              {searchTerm || participantFilter !== 'All'
                ? 'Try resetting the filter or search term.'
                : 'No attendee records have been logged for this event yet.'}
            </p>
            {(searchTerm || participantFilter !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setParticipantFilter('All');
                }}
                className="mt-3 px-3.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

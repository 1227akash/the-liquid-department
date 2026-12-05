'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Activity,
  Archive,
  Calendar as CalendarIcon,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageCircle,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { buildWhatsAppHref } from '@/lib/whatsapp';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import type {
  ActivityLog,
  AdminUser,
  BlockedDate,
  BookingMetrics,
  EmailLog,
  Enquiry,
  EnquiryStatus,
  EventCategory,
  EventItem,
  MediaAsset,
  Service,
  SiteSettings,
  Testimonial,
} from '@/types';

type TabId = 'overview' | 'enquiries' | 'calendar' | 'media' | 'cms' | 'settings' | 'logs';

const STATUS_OPTIONS: EnquiryStatus[] = [
  'new',
  'contacted',
  'quotation-sent',
  'negotiation',
  'confirmed',
  'completed',
  'cancelled',
];

const STATUS_BADGE: Record<EnquiryStatus, string> = {
  new: 'border-gold text-gold bg-gold/10',
  contacted: 'border-champagne/60 text-champagne bg-champagne/10',
  'quotation-sent': 'border-blue-400/50 text-blue-300 bg-blue-500/10',
  negotiation: 'border-amber-400/50 text-amber-300 bg-amber-500/10',
  confirmed: 'border-emerald-400/50 text-emerald-300 bg-emerald-500/10',
  completed: 'border-pearl/40 text-pearl bg-white/10',
  cancelled: 'border-crimson text-crimson bg-crimson/15',
};

interface AdminDashboardClientProps {
  initialData: {
    admin: AdminUser;
    metrics: BookingMetrics;
    enquiries: Enquiry[];
    services: Service[];
    events: EventItem[];
    media: MediaAsset[];
    testimonials: Testimonial[];
    blockedDates: BlockedDate[];
    settings: SiteSettings;
    emailLogs: EmailLog[];
    activityLogs: ActivityLog[];
  };
}

export function AdminDashboardClient({ initialData }: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [data, setData] = useState(initialData);
  const [refreshing, setRefreshing] = useState(false);

  // Enquiries state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('new');
  const [editQuote, setEditQuote] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');

  // Calendar state
  const [calendarView, setCalendarView] = useState<'month' | 'week'>('month');
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [blockDateInput, setBlockDateInput] = useState('');
  const [blockReasonInput, setBlockReasonInput] = useState('');

  // Media upload state
  const [uploadAlt, setUploadAlt] = useState('');
  const [uploadCategory, setUploadCategory] = useState<EventCategory>('bar-experiences');
  const [uploadIgFeatured, setUploadIgFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(initialData.settings);
  const [citiesInput, setCitiesInput] = useState(initialData.settings.serviceCities.join(', '));
  const [savingSettings, setSavingSettings] = useState(false);

  // Testimonial quick add
  const [tClient, setTClient] = useState('');
  const [tRole, setTRole] = useState('');
  const [tEventType, setTEventType] = useState('Destination Weddings');
  const [tContent, setTContent] = useState('');
  const [tRating, setTRating] = useState(5);

  const reloadOverview = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      const json = (await res.json()) as {
        success: boolean;
        data?: AdminDashboardClientProps['initialData'];
      };
      if (json.success && json.data) {
        setData(json.data);
        setSettingsForm(json.data.settings);
        setCitiesInput(json.data.settings.serviceCities.join(', '));
      }
    } catch {
      toast.error('Failed to refresh dashboard data.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const filteredEnquiries = useMemo(() => {
    return data.enquiries.filter((e) => {
      if (e.isArchived) return false;
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (typeFilter !== 'all' && e.eventType !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          e.fullName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.referenceNumber.toLowerCase().includes(q) ||
          e.eventCity.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [data.enquiries, statusFilter, typeFilter, searchQuery]);

  const openEnquiryModal = (enq: Enquiry) => {
    setSelectedEnquiry(enq);
    setEditStatus(enq.status);
    setEditQuote(enq.quotationAmount != null ? String(enq.quotationAmount) : '');
    setEditNotes(enq.internalNotes || '');
  };

  const saveEnquiryChanges = async () => {
    if (!selectedEnquiry) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${selectedEnquiry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          quotationAmount: editQuote === '' ? null : Number(editQuote),
          internalNotes: editNotes,
        }),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!json.success) {
        toast.error(json.error || 'Update failed');
        return;
      }
      toast.success('Enquiry updated.');
      setSelectedEnquiry(null);
      await reloadOverview();
    } catch {
      toast.error('Unable to update enquiry.');
    }
  };

  const archiveEnquiry = async (id: string) => {
    await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isArchived: true }),
    });
    toast.success('Enquiry archived.');
    await reloadOverview();
  };

  const deleteEnquiryRecord = async (id: string) => {
    if (!window.confirm('Permanently delete this enquiry record?')) return;
    await fetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    toast.success('Enquiry deleted.');
    setSelectedEnquiry(null);
    await reloadOverview();
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('alt', uploadAlt || file.name.replace(/\.[^.]+$/, ''));
        fd.append('category', uploadCategory);
        fd.append('isInstagramFeatured', String(uploadIgFeatured));
        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
        const json = (await res.json()) as { success: boolean; error?: string };
        if (!json.success) {
          toast.error(json.error || `Failed to upload ${file.name}`);
        } else {
          toast.success(`Uploaded ${file.name}`);
        }
      }
      setUploadAlt('');
      await reloadOverview();
    } catch {
      toast.error('Upload error.');
    } finally {
      setUploading(false);
    }
  };

  const toggleMediaFlag = async (id: string, field: 'isPublished' | 'isInstagramFeatured' | 'isFeatured', val: boolean) => {
    await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resource: 'media',
        action: 'toggle',
        id,
        payload: { [field]: val },
      }),
    });
    await reloadOverview();
  };

  const removeMedia = async (id: string) => {
    if (!window.confirm('Remove this media asset?')) return;
    await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource: 'media', action: 'delete', id }),
    });
    toast.success('Media removed.');
    await reloadOverview();
  };

  const handleAddBlockedDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockDateInput || !blockReasonInput) return;
    const res = await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resource: 'blocked_date',
        payload: { date: blockDateInput, reason: blockReasonInput, isRecurring: false },
      }),
    });
    const json = (await res.json()) as { success: boolean; error?: string };
    if (!json.success) {
      toast.error(json.error || 'Could not block date');
      return;
    }
    setBlockDateInput('');
    setBlockReasonInput('');
    toast.success('Date blocked on master calendar.');
    await reloadOverview();
  };

  const handleRemoveBlockedDate = async (id: string) => {
    await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource: 'blocked_date', action: 'delete', id }),
    });
    await reloadOverview();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const payload = {
        ...settingsForm,
        serviceCities: citiesInput
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
      };
      const res = await fetch('/api/admin/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resource: 'settings', payload }),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!json.success) {
        toast.error(json.error || 'Failed to save settings.');
        return;
      }
      toast.success('Site settings updated.');
      await reloadOverview();
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resource: 'testimonial',
        payload: {
          clientName: tClient,
          clientRole: tRole,
          eventType: tEventType,
          content: tContent,
          rating: tRating,
          isVerified: true,
          isPublished: true,
          sortOrder: 0,
        },
      }),
    });
    const json = (await res.json()) as { success: boolean; error?: string };
    if (!json.success) {
      toast.error(json.error || 'Invalid testimonial');
      return;
    }
    setTClient('');
    setTRole('');
    setTContent('');
    toast.success('Verified testimonial published.');
    await reloadOverview();
  };

  const retryEmail = async (id: string) => {
    const res = await fetch('/api/admin/emails/retry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    const json = (await res.json()) as { success: boolean; error?: string };
    if (json.success) {
      toast.success('Email resent.');
    } else {
      toast.error(json.error || 'Retry failed.');
    }
    await reloadOverview();
  };

  // Calendar grid dates
  const calendarDays = useMemo(() => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    if (calendarView === 'week') {
      const start = new Date(calendarDate);
      start.setDate(start.getDate() - start.getDay());
      return Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return d;
      });
    }
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const days: Date[] = [];
    for (let i = 0; i < first.getDay(); i++) {
      const d = new Date(year, month, 1 - (first.getDay() - i));
      days.push(d);
    }
    for (let day = 1; day <= last.getDate(); day++) {
      days.push(new Date(year, month, day));
    }
    return days;
  }, [calendarDate, calendarView]);

  const ownerChecklist = [
    { label: 'Official Brand Logo URL', done: Boolean(data.settings.logoUrl) },
    { label: 'Verified WhatsApp Business Number', done: Boolean(data.settings.whatsappNumber) },
    { label: 'Official Contact & Recipient Email', done: Boolean(data.settings.email && data.settings.enquiryRecipientEmail) },
    { label: 'Hero Event Video or Poster', done: Boolean(data.settings.heroVideoUrl || data.settings.heroPosterUrl) },
    { label: 'Gallery Photos / Event Reels', done: data.media.length > 0 },
    { label: 'Verified Client Testimonials', done: data.testimonials.some((t) => t.isVerified && t.isPublished) },
  ];

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'enquiries', label: 'Enquiries & Bookings', icon: FileText },
    { id: 'calendar', label: 'Event Calendar', icon: CalendarIcon },
    { id: 'media', label: 'Media & Gallery', icon: ImageIcon },
    { id: 'cms', label: 'Services & Reviews', icon: Sparkles },
    { id: 'settings', label: 'Site Settings', icon: Settings },
    { id: 'logs', label: 'Email & Audit Logs', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-obsidian text-pearl flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-gold/20 bg-carbon/90 p-5 flex flex-col justify-between">
        <div>
          <div className="pb-5 mb-5 border-b border-white/10">
            <p className="text-[10px] uppercase tracking-[0.22em] text-gold">Admin Console</p>
            <h1 className="font-heading text-2xl text-pearl mt-1">The Liquid Department</h1>
            <p className="text-xs text-pearl/55 mt-1 truncate">{data.admin.email}</p>
          </div>

          <nav aria-label="Admin Sections" className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    'flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] whitespace-nowrap transition-colors border text-left',
                    active
                      ? 'bg-[#D4AF37] text-[#080808] border-[#D4AF37] font-semibold'
                      : 'bg-transparent text-pearl/75 border-transparent hover:border-gold/30 hover:text-gold'
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-white/10">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 text-xs text-pearl/75 hover:text-gold border border-white/10"
          >
            <span>View Public Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3.5 py-2 text-xs text-crimson hover:bg-crimson/10 border border-crimson/30"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-white/10">
          <div>
            <h2 className="font-heading text-3xl text-pearl">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle showLabel />
            <button
              type="button"
              onClick={reloadOverview}
              disabled={refreshing}
              className="px-4 py-2 text-xs uppercase tracking-widest border border-gold/35 text-gold hover:bg-gold hover:text-obsidian transition-colors flex items-center gap-2"
            >
              <RefreshCw className={cn('w-3.5 h-3.5', refreshing && 'animate-spin')} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden px-3 py-2 text-xs border border-crimson/40 text-crimson"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
              {[
                { label: 'Total Enquiries', value: data.metrics.totalEnquiries },
                { label: 'New Enquiries', value: data.metrics.newEnquiries },
                { label: 'Pending Pipeline', value: data.metrics.pendingEnquiries },
                { label: 'Confirmed Bookings', value: data.metrics.confirmedBookings },
                { label: 'Completed Events', value: data.metrics.completedEvents },
                { label: 'Cancelled', value: data.metrics.cancelledBookings },
                { label: 'Upcoming Events', value: data.metrics.upcomingEvents },
                {
                  label: 'Pipeline Value',
                  value: formatCurrency(data.metrics.estimatedBookingValue),
                },
                {
                  label: 'Confirmed Revenue',
                  value: formatCurrency(data.metrics.confirmedBookingRevenue),
                },
                {
                  label: 'Conversion Rate',
                  value: `${data.metrics.enquiryConversionRate}%`,
                },
              ].map((kpi) => (
                <div key={kpi.label} className="p-4 border border-gold/25 bg-carbon/60">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-pearl/60 mb-1.5">
                    {kpi.label}
                  </p>
                  <p className="font-heading text-2xl sm:text-3xl text-gold">{kpi.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Trends */}
              <div className="border border-white/10 bg-carbon/50 p-6">
                <h3 className="font-heading text-2xl text-pearl mb-4">Monthly Enquiry Trends</h3>
                <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4">
                  {data.metrics.monthlyTrends.map((m) => {
                    const max = Math.max(
                      1,
                      ...data.metrics.monthlyTrends.map((t) => t.enquiries)
                    );
                    const pct = Math.round((m.enquiries / max) * 100);
                    return (
                      <div key={m.month} className="flex flex-col items-center gap-2 h-full justify-end">
                        <span className="text-xs text-gold">{m.enquiries}</span>
                        <div className="w-full bg-white/5 h-28 flex items-end">
                          <div
                            className="w-full bg-gradient-to-t from-crimson to-gold transition-all"
                            style={{ height: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-pearl/60">{m.month.slice(2)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Most Requested Services */}
              <div className="border border-white/10 bg-carbon/50 p-6">
                <h3 className="font-heading text-2xl text-pearl mb-4">Most Requested Services</h3>
                {data.metrics.mostRequestedServices.length === 0 ? (
                  <p className="text-sm text-pearl/60">
                    Real service demand metrics will populate automatically as enquiries arrive.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.metrics.mostRequestedServices.map((s) => (
                      <div key={s.serviceId}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-pearl">{s.serviceName}</span>
                          <span className="text-gold">
                            {s.count} ({s.percentage}%)
                          </span>
                        </div>
                        <div className="h-2 bg-white/5">
                          <div
                            className="h-full bg-gold"
                            style={{ width: `${s.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Owner Asset Onboarding Checklist */}
            <div className="border border-gold/30 bg-carbon/60 p-6">
              <h3 className="font-heading text-2xl text-pearl mb-2">
                Owner Brand Asset Checklist
              </h3>
              <p className="text-xs text-pearl/65 mb-4">
                Complete these items in Site Settings, Media Manager, and Reviews so your public website reflects verified @theliquiddepartment content.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {ownerChecklist.map((item) => (
                  <div
                    key={item.label}
                    className={cn(
                      'p-3 border text-xs flex items-center gap-2.5',
                      item.done
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-gold/25 bg-obsidian text-pearl/80'
                    )}
                  >
                    <CheckCircle2
                      className={cn('w-4 h-4 shrink-0', item.done ? 'text-emerald-400' : 'text-gold/50')}
                    />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ENQUIRIES TAB */}
        {activeTab === 'enquiries' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="relative min-w-[220px] flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-pearl/50 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search client, ref, city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-luxury py-2.5 pl-9 text-sm"
                  />
                </div>
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-luxury py-2.5 w-auto text-sm"
                >
                  <option value="all" className="bg-obsidian">
                    All Statuses
                  </option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s} className="bg-obsidian">
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by event type"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="input-luxury py-2.5 w-auto text-sm"
                >
                  <option value="all" className="bg-obsidian">
                    All Event Types
                  </option>
                  {data.services.map((s) => (
                    <option key={s.id} value={s.name} className="bg-obsidian">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <a
                href="/api/admin/enquiries?format=csv"
                className="btn-secondary py-2.5 px-4 text-xs flex items-center gap-2"
              >
                <Download className="w-4 h-4 text-gold" /> Export CSV
              </a>
            </div>

            <div className="border border-white/10 overflow-x-auto bg-carbon/50">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-gold bg-obsidian">
                  <tr>
                    <th className="p-4">Ref</th>
                    <th className="p-4">Client</th>
                    <th className="p-4">Event &amp; Date</th>
                    <th className="p-4">Location / Guests</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Quotation</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredEnquiries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-pearl/60">
                        No enquiries match the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredEnquiries.map((enq) => {
                      const waUrl = buildWhatsAppHref(enq.whatsappNumber || enq.mobileNumber, {
                        eventType: enq.eventType,
                        eventDate: enq.eventDate,
                        referenceNumber: enq.referenceNumber,
                      });
                      return (
                        <tr key={enq.id} className="hover:bg-white/[0.02]">
                          <td className="p-4 font-mono text-xs text-gold">{enq.referenceNumber}</td>
                          <td className="p-4">
                            <p className="font-medium text-pearl">{enq.fullName}</p>
                            <p className="text-xs text-pearl/60">{enq.email}</p>
                          </td>
                          <td className="p-4">
                            <p className="text-pearl">{enq.eventType}</p>
                            <p className="text-xs text-pearl/60">
                              {enq.eventDate} ({enq.preferredTime})
                            </p>
                          </td>
                          <td className="p-4">
                            <p className="text-pearl/85">{enq.eventCity}</p>
                            <p className="text-xs text-pearl/60">{enq.guestCount} guests</p>
                          </td>
                          <td className="p-4">
                            <span
                              className={cn(
                                'inline-block px-2.5 py-1 text-[10px] uppercase tracking-wider border',
                                STATUS_BADGE[enq.status]
                              )}
                            >
                              {enq.status}
                            </span>
                          </td>
                          <td className="p-4 text-pearl/85">
                            {enq.quotationAmount ? formatCurrency(enq.quotationAmount) : '—'}
                          </td>
                          <td className="p-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEnquiryModal(enq)}
                                className="px-3 py-1.5 text-xs border border-gold/40 text-gold hover:bg-gold hover:text-obsidian"
                              >
                                Manage
                              </button>
                              <Link
                                href={`/admin/proposal/${enq.id}`}
                                target="_blank"
                                className="px-2.5 py-1.5 text-xs border border-white/15 text-pearl/80 hover:border-gold"
                                title="Printable Proposal"
                              >
                                Proposal
                              </Link>
                              <a
                                href={`mailto:${enq.email}?subject=Re: Your Event Enquiry ${enq.referenceNumber}`}
                                className="p-1.5 border border-white/15 text-pearl/75 hover:text-gold"
                                aria-label="Email customer"
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </a>
                              {waUrl && (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 border border-white/15 text-pearl/75 hover:text-gold"
                                  aria-label="WhatsApp customer"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => archiveEnquiry(enq.id)}
                                className="p-1.5 border border-white/15 text-pearl/70 hover:text-gold"
                                aria-label="Archive"
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Detail Modal */}
            {selectedEnquiry && (
              <div
                role="dialog"
                aria-modal="true"
                className="fixed inset-0 z-50 bg-obsidian/85 backdrop-blur-md flex items-center justify-center p-4"
              >
                <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gold/35 bg-carbon p-6 sm:p-8 space-y-5">
                  <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs text-gold uppercase tracking-widest">
                        {selectedEnquiry.referenceNumber}
                      </p>
                      <h3 className="font-heading text-3xl text-pearl">
                        {selectedEnquiry.fullName}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEnquiry(null)}
                      className="text-xs uppercase tracking-widest text-pearl/60 hover:text-gold"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-pearl/80 bg-obsidian p-4 border border-white/10">
                    <p>
                      <strong>Event:</strong> {selectedEnquiry.eventType} ({selectedEnquiry.eventDuration})
                    </p>
                    <p>
                      <strong>Date:</strong> {selectedEnquiry.eventDate} at{' '}
                      {selectedEnquiry.preferredTime}
                    </p>
                    <p>
                      <strong>Venue:</strong> {selectedEnquiry.venueLocation},{' '}
                      {selectedEnquiry.eventCity}
                    </p>
                    <p>
                      <strong>Guests / Budget:</strong> {selectedEnquiry.guestCount} /{' '}
                      {selectedEnquiry.budgetRange}
                    </p>
                    <p>
                      <strong>Bar Needs:</strong> {selectedEnquiry.barServiceRequirements || '—'}
                    </p>
                    <p>
                      <strong>Catering:</strong> {selectedEnquiry.cateringRequirements || '—'}
                    </p>
                    <p>
                      <strong>Beverages:</strong> {selectedEnquiry.beveragePreferences || '—'}
                    </p>
                    <p>
                      <strong>Contact:</strong> {selectedEnquiry.mobileNumber} ({selectedEnquiry.preferredContactMethod})
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-luxury">Booking Status</label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                        className="input-luxury py-2.5"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s} className="bg-obsidian">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-luxury">Quotation Amount (INR)</label>
                      <input
                        type="number"
                        value={editQuote}
                        onChange={(e) => setEditQuote(e.target.value)}
                        className="input-luxury py-2.5"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label-luxury">Internal Notes</label>
                    <textarea
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      className="input-luxury py-2.5"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => deleteEnquiryRecord(selectedEnquiry.id)}
                      className="inline-flex items-center gap-1.5 text-xs text-crimson hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Record
                    </button>
                    <div className="flex gap-3">
                      <Link
                        href={`/admin/proposal/${selectedEnquiry.id}`}
                        target="_blank"
                        className="btn-secondary py-2.5 px-5 text-xs"
                      >
                        Generate Proposal
                      </Link>
                      <button
                        type="button"
                        onClick={saveEnquiryChanges}
                        className="btn-primary py-2.5 px-6 text-xs"
                      >
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CALENDAR TAB */}
        {activeTab === 'calendar' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setCalendarDate((d) => {
                      const n = new Date(d);
                      n.setMonth(n.getMonth() - 1);
                      return n;
                    })
                  }
                  className="px-3 py-1.5 border border-white/15 text-xs hover:border-gold"
                >
                  &larr; Prev
                </button>
                <span className="font-heading text-2xl text-pearl">
                  {calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCalendarDate((d) => {
                      const n = new Date(d);
                      n.setMonth(n.getMonth() + 1);
                      return n;
                    })
                  }
                  className="px-3 py-1.5 border border-white/15 text-xs hover:border-gold"
                >
                  Next &rarr;
                </button>
              </div>

              <div className="flex gap-2">
                {(['month', 'week'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setCalendarView(v)}
                    className={cn(
                      'px-4 py-1.5 text-xs uppercase tracking-widest border',
                      calendarView === v
                        ? 'bg-gold text-obsidian border-gold'
                        : 'border-white/15 text-pearl/75'
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="text-[11px] uppercase tracking-widest text-gold p-2">
                  {d}
                </div>
              ))}
              {calendarDays.map((day) => {
                const iso = day.toISOString().slice(0, 10);
                const dayEvents = data.enquiries.filter(
                  (e) => !e.isArchived && e.eventDate === iso && e.status !== 'cancelled'
                );
                const blocked = data.blockedDates.find((b) => b.date === iso);
                const hasConflict =
                  dayEvents.filter((e) => e.status === 'confirmed').length > 1 ||
                  (Boolean(blocked) && dayEvents.length > 0);
                return (
                  <div
                    key={iso}
                    className={cn(
                      'min-h-[96px] p-2 border bg-carbon/50 text-xs flex flex-col justify-between',
                      hasConflict
                        ? 'border-crimson bg-crimson/10'
                        : blocked
                          ? 'border-crimson/50 bg-burgundy/20'
                          : 'border-white/10'
                    )}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-pearl/80">{day.getDate()}</span>
                      {hasConflict && (
                        <span className="text-[9px] uppercase px-1 bg-crimson text-pearl">
                          Conflict
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 mt-1">
                      {blocked && (
                        <div className="px-1.5 py-0.5 bg-crimson/30 text-pearl truncate text-[10px]">
                          Blocked: {blocked.reason}
                        </div>
                      )}
                      {dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => openEnquiryModal(ev)}
                          className={cn(
                            'w-full text-left px-1.5 py-0.5 truncate text-[10px] border',
                            ev.status === 'confirmed'
                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
                              : 'bg-gold/15 border-gold/30 text-champagne'
                          )}
                        >
                          {ev.eventType} ({ev.fullName})
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Blocked Dates Manager */}
            <div className="border border-gold/25 bg-carbon/60 p-6">
              <h3 className="font-heading text-2xl text-pearl mb-4">Manage Blocked Dates</h3>
              <form onSubmit={handleAddBlockedDate} className="flex flex-wrap gap-3 mb-6">
                <input
                  type="date"
                  required
                  value={blockDateInput}
                  onChange={(e) => setBlockDateInput(e.target.value)}
                  className="input-luxury py-2.5 w-auto"
                />
                <input
                  type="text"
                  required
                  placeholder="Reason (e.g., Full crew booked / Private buyout)"
                  value={blockReasonInput}
                  onChange={(e) => setBlockReasonInput(e.target.value)}
                  className="input-luxury py-2.5 flex-1 min-w-[220px]"
                />
                <button type="submit" className="btn-primary py-2.5 px-6 text-xs">
                  <span>Block Date</span>
                </button>
              </form>

              <div className="space-y-2">
                {data.blockedDates.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between p-3 border border-white/10 bg-obsidian text-sm"
                  >
                    <div>
                      <span className="text-gold font-mono mr-3">{b.date}</span>
                      <span className="text-pearl/80">{b.reason}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveBlockedDate(b.id)}
                      className="text-xs text-crimson hover:underline"
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MEDIA MANAGER TAB */}
        {activeTab === 'media' && (
          <div className="space-y-8">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUpload(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-gold/40 bg-carbon/50 p-8 text-center"
            >
              <Upload className="w-8 h-8 text-gold mx-auto mb-3" />
              <h3 className="font-heading text-2xl text-pearl mb-2">
                Drag &amp; Drop Brand Photos or Event Reels
              </h3>
              <p className="text-xs text-pearl/65 mb-6">
                Supports JPEG, PNG, WebP, AVIF (max 10MB) and MP4/WebM videos (max 50MB).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mb-5 text-left">
                <input
                  type="text"
                  placeholder="Caption / Alt description"
                  value={uploadAlt}
                  onChange={(e) => setUploadAlt(e.target.value)}
                  className="input-luxury py-2 text-xs"
                />
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as EventCategory)}
                  className="input-luxury py-2 text-xs"
                >
                  <option value="weddings" className="bg-obsidian">
                    Weddings
                  </option>
                  <option value="corporate" className="bg-obsidian">
                    Corporate
                  </option>
                  <option value="house-parties" className="bg-obsidian">
                    House Parties
                  </option>
                  <option value="outdoor-catering" className="bg-obsidian">
                    Outdoor Catering
                  </option>
                  <option value="bar-experiences" className="bg-obsidian">
                    Bar Experiences
                  </option>
                  <option value="behind-scenes" className="bg-obsidian">
                    Behind the Scenes
                  </option>
                </select>
                <label className="flex items-center gap-2 text-xs text-pearl/80 border border-white/10 px-3 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uploadIgFeatured}
                    onChange={(e) => setUploadIgFeatured(e.target.checked)}
                    className="accent-gold"
                  />
                  Instagram Featured
                </label>
              </div>

              <label className="btn-primary cursor-pointer inline-block">
                <span>{uploading ? 'Uploading...' : 'Select Files to Upload'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files)}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.media.map((m) => (
                <div key={m.id} className="border border-white/10 bg-carbon/60 overflow-hidden">
                  <div className="aspect-[16/10] bg-obsidian">
                    {m.type === 'video' ? (
                      <video src={m.url} controls muted className="w-full h-full object-cover" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.url} alt={m.alt} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="p-4 space-y-3">
                    <p className="text-sm text-pearl truncate">{m.alt}</p>
                    <p className="text-[11px] uppercase tracking-wider text-gold">
                      {m.category} &bull; {m.url}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10 text-xs">
                      <button
                        type="button"
                        onClick={() => toggleMediaFlag(m.id, 'isPublished', !m.isPublished)}
                        className={cn(
                          'px-2.5 py-1 border',
                          m.isPublished ? 'border-emerald-500/50 text-emerald-300' : 'border-white/20 text-pearl/60'
                        )}
                      >
                        {m.isPublished ? 'Published' : 'Unpublished'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          toggleMediaFlag(m.id, 'isInstagramFeatured', !m.isInstagramFeatured)
                        }
                        className={cn(
                          'px-2.5 py-1 border',
                          m.isInstagramFeatured
                            ? 'border-gold text-gold'
                            : 'border-white/20 text-pearl/60'
                        )}
                      >
                        IG Grid
                      </button>
                      <button
                        type="button"
                        onClick={() => removeMedia(m.id)}
                        className="px-2.5 py-1 border border-crimson/40 text-crimson ml-auto"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CMS TAB (SERVICES & TESTIMONIALS) */}
        {activeTab === 'cms' && (
          <div className="space-y-10">
            <div className="border border-gold/25 bg-carbon/60 p-6">
              <h3 className="font-heading text-2xl text-pearl mb-2">
                Add Verified Client Testimonial
              </h3>
              <p className="text-xs text-pearl/65 mb-5">
                The public Testimonials section remains hidden until you publish at least one genuine, verified client review here.
              </p>
              <form onSubmit={handleAddTestimonial} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Client Name"
                  value={tClient}
                  onChange={(e) => setTClient(e.target.value)}
                  className="input-luxury py-2.5"
                />
                <input
                  type="text"
                  placeholder="Role / Company (optional)"
                  value={tRole}
                  onChange={(e) => setTRole(e.target.value)}
                  className="input-luxury py-2.5"
                />
                <input
                  type="text"
                  required
                  placeholder="Event Type"
                  value={tEventType}
                  onChange={(e) => setTEventType(e.target.value)}
                  className="input-luxury py-2.5"
                />
                <select
                  value={tRating}
                  onChange={(e) => setTRating(Number(e.target.value))}
                  className="input-luxury py-2.5"
                >
                  {[5, 4, 3].map((r) => (
                    <option key={r} value={r} className="bg-obsidian">
                      {r} Stars
                    </option>
                  ))}
                </select>
                <textarea
                  required
                  rows={3}
                  placeholder="Verified client quote..."
                  value={tContent}
                  onChange={(e) => setTContent(e.target.value)}
                  className="input-luxury py-2.5 sm:col-span-2"
                />
                <button type="submit" className="btn-primary sm:col-span-2 w-fit">
                  <span>Publish Verified Testimonial</span>
                </button>
              </form>

              {data.testimonials.length > 0 && (
                <div className="mt-6 space-y-3">
                  {data.testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 border border-white/10 bg-obsidian flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-gold">{t.clientName}</p>
                        <p className="text-xs text-pearl/75 mt-1">&ldquo;{t.content}&rdquo;</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch('/api/admin/cms', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              resource: 'testimonial',
                              action: 'delete',
                              id: t.id,
                            }),
                          });
                          await reloadOverview();
                        }}
                        className="text-xs text-crimson hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border border-white/10 bg-carbon/50 p-6">
              <h3 className="font-heading text-2xl text-pearl mb-4">Configured Services</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.services.map((s) => (
                  <div key={s.id} className="p-4 border border-white/10 bg-obsidian">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-heading text-xl text-pearl">{s.name}</h4>
                      <span className="text-[10px] uppercase tracking-widest text-gold">
                        /{s.slug}
                      </span>
                    </div>
                    <p className="text-xs text-pearl/70 mb-3">{s.shortDescription}</p>
                    <input
                      type="text"
                      defaultValue={s.image}
                      placeholder="Paste uploaded image URL (e.g., /uploads/...)"
                      onBlur={async (e) => {
                        if (e.target.value === s.image) return;
                        await fetch('/api/admin/cms', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            resource: 'service',
                            id: s.id,
                            payload: { ...s, image: e.target.value },
                          }),
                        });
                        toast.success(`Updated image for ${s.name}`);
                      }}
                      className="input-luxury py-2 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="border border-gold/25 bg-carbon/60 p-6 sm:p-8 space-y-6 max-w-4xl"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="label-luxury">Brand Name</label>
                <input
                  type="text"
                  value={settingsForm.siteName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })}
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">Tagline</label>
                <input
                  type="text"
                  value={settingsForm.siteTagline}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, siteTagline: e.target.value })
                  }
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">WhatsApp Business Number (with country code)</label>
                <input
                  type="text"
                  placeholder="e.g., +91 98XXXXXXXX"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                  }
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">Public Contact Email</label>
                <input
                  type="email"
                  value={settingsForm.email}
                  onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">Enquiry Notification Recipient Email</label>
                <input
                  type="email"
                  value={settingsForm.enquiryRecipientEmail}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, enquiryRecipientEmail: e.target.value })
                  }
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">Phone Number</label>
                <input
                  type="text"
                  value={settingsForm.phone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">Instagram URL</label>
                <input
                  type="url"
                  value={settingsForm.instagramUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                  }
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">Verified Service Cities (comma-separated)</label>
                <input
                  type="text"
                  value={citiesInput}
                  onChange={(e) => setCitiesInput(e.target.value)}
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">Brand Logo URL</label>
                <input
                  type="text"
                  placeholder="/uploads/logo.png"
                  value={settingsForm.logoUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">Hero Stage 5 Video URL</label>
                <input
                  type="text"
                  placeholder="/uploads/hero-reel.mp4"
                  value={settingsForm.heroVideoUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroVideoUrl: e.target.value })
                  }
                  className="input-luxury py-2.5"
                />
              </div>
            </div>

            <div>
              <label className="label-luxury">Brand Introduction Heading</label>
              <input
                type="text"
                value={settingsForm.introHeading}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, introHeading: e.target.value })
                }
                className="input-luxury py-2.5"
              />
            </div>

            <div>
              <label className="label-luxury">Brand Introduction Copy</label>
              <textarea
                rows={3}
                value={settingsForm.introBody}
                onChange={(e) => setSettingsForm({ ...settingsForm, introBody: e.target.value })}
                className="input-luxury py-2.5"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="label-luxury">SEO Meta Title</label>
                <input
                  type="text"
                  value={settingsForm.metaTitle}
                  onChange={(e) => setSettingsForm({ ...settingsForm, metaTitle: e.target.value })}
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="label-luxury">SEO Meta Description</label>
                <input
                  type="text"
                  value={settingsForm.metaDescription}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, metaDescription: e.target.value })
                  }
                  className="input-luxury py-2.5"
                />
              </div>
            </div>

            <button type="submit" disabled={savingSettings} className="btn-primary">
              <span>{savingSettings ? 'Saving...' : 'Save Site Settings'}</span>
            </button>
          </form>
        )}

        {/* LOGS TAB */}
        {activeTab === 'logs' && (
          <div className="space-y-8">
            <div className="border border-white/10 bg-carbon/50 p-6">
              <h3 className="font-heading text-2xl text-pearl mb-4">Transactional Email Logs</h3>
              <div className="space-y-2.5">
                {data.emailLogs.length === 0 ? (
                  <p className="text-sm text-pearl/60">No emails dispatched yet.</p>
                ) : (
                  data.emailLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 border border-white/10 bg-obsidian flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="text-pearl font-medium">{log.subject}</p>
                        <p className="text-pearl/60">
                          To: {log.toEmail} &bull; {log.template}
                        </p>
                        {log.error && <p className="text-crimson mt-1">{log.error}</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            'px-2 py-0.5 uppercase tracking-wider border',
                            log.status === 'sent'
                              ? 'border-emerald-500/40 text-emerald-300'
                              : 'border-crimson text-crimson'
                          )}
                        >
                          {log.status}
                        </span>
                        {log.status !== 'sent' && (
                          <button
                            type="button"
                            onClick={() => retryEmail(log.id)}
                            className="px-3 py-1 border border-gold/40 text-gold hover:bg-gold hover:text-obsidian"
                          >
                            Retry
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border border-white/10 bg-carbon/50 p-6">
              <h3 className="font-heading text-2xl text-pearl mb-4">Admin Activity Audit Log</h3>
              <div className="space-y-2 text-xs">
                {data.activityLogs.length === 0 ? (
                  <p className="text-pearl/60">No activity logged yet.</p>
                ) : (
                  data.activityLogs.map((a) => (
                    <div
                      key={a.id}
                      className="p-3 border border-white/10 bg-obsidian flex justify-between gap-4"
                    >
                      <span>
                        <strong className="text-gold">{a.action}</strong> on {a.entityType} (
                        {a.entityId}) by {a.adminEmail || 'admin'}
                      </span>
                      <span className="text-pearl/50">
                        {new Date(a.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

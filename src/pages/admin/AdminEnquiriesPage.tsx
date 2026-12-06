import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Inbox, 
  Search, 
  Filter, 
  Download, 
  Phone, 
  Mail, 
  MessageSquare, 
  Calendar, 
  Building2, 
  MapPin, 
  CheckCircle2, 
  X, 
  Trash2, 
  Save, 
  ChevronRight,
  ChevronLeft,
  Clock,
  RefreshCw,
  Cloud,
  Database,
  AlertCircle,
  Copy,
  Check,
  CheckSquare,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { adminStorage, FIRM_DATA_UPDATE_EVENT } from '../../services/adminStorage';
import { EnquiryRecord, EnquiryStatus } from '../../types/admin';

export type UrgencyTier = 'urgent' | 'priority' | 'routine';

export const getUrgencyTier = (urgency?: string): UrgencyTier => {
  if (!urgency) return 'routine';
  const u = urgency.toLowerCase();
  if (
    u.includes('urgent') || 
    u.includes('deadline') || 
    u.includes('demand') || 
    u.includes('notice') || 
    u.includes('statutory-deadline')
  ) {
    return 'urgent';
  }
  if (
    u.includes('priority') || 
    u.includes('48') || 
    u.includes('high')
  ) {
    return 'priority';
  }
  return 'routine';
};

export const getUrgencyBadge = (urgency?: string, size: 'sm' | 'md' = 'sm') => {
  const tier = getUrgencyTier(urgency);
  switch (tier) {
    case 'urgent':
      return (
        <span className={`inline-flex items-center gap-1 font-bold uppercase tracking-wider rounded-full bg-red-100 text-red-800 border border-red-300 shadow-[0_0_8px_rgba(239,68,68,0.25)] ${
          size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}>
          <Zap className="w-3 h-3 text-red-600 shrink-0" aria-hidden="true" />
          <span>Urgent Notice</span>
        </span>
      );
    case 'priority':
      return (
        <span className={`inline-flex items-center gap-1 font-bold uppercase tracking-wider rounded-full bg-amber-100 text-amber-800 border border-amber-300 ${
          size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}>
          <Clock className="w-3 h-3 text-amber-700 shrink-0" aria-hidden="true" />
          <span>48h Priority</span>
        </span>
      );
    case 'routine':
    default:
      return (
        <span className={`inline-flex items-center gap-1 font-medium text-gray-500 ${
          size === 'sm' ? 'text-[11px]' : 'text-xs'
        }`}>
          <span>Routine</span>
        </span>
      );
  }
};

export const AdminEnquiriesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortByUrgency, setSortByUrgency] = useState<boolean>(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Selected enquiry & drawer
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('new');
  const [editNotes, setEditNotes] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const isCloud = adminStorage.isCloudConnected();

  // Initialize filters from URL search params
  useEffect(() => {
    if (searchParams.get('urgency') === 'urgent') {
      setUrgencyFilter('urgent');
      setSortByUrgency(true);
    }
  }, [searchParams]);

  const loadEnquiries = async (fetchRemote = false) => {
    if (fetchRemote) {
      setIsLoading(true);
      setFetchError(null);
      const res = await adminStorage.fetchEnquiriesRemote();
      setIsLoading(false);
      if (res.error) {
        setFetchError(res.error);
      }
      setEnquiries(res.data);
    } else {
      setEnquiries(adminStorage.getEnquiries());
    }

    // Direct deep-link via query parameter ?id=...
    const queryId = searchParams.get('id');
    if (queryId) {
      const match = adminStorage.getEnquiries().find(e => e.id === queryId);
      if (match) {
        openEnquiryDrawer(match);
      }
    }
  };

  useEffect(() => {
    loadEnquiries(true);
    const handleFirmDataUpdate = () => loadEnquiries(false);
    window.addEventListener(FIRM_DATA_UPDATE_EVENT, handleFirmDataUpdate);
    return () => window.removeEventListener(FIRM_DATA_UPDATE_EVENT, handleFirmDataUpdate);
  }, []);

  // Modal overlay hardening: body scroll locking and Escape key dismissal for enquiry drawer
  useEffect(() => {
    if (!selectedEnquiry) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeEnquiryDrawer();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedEnquiry]);

  // Reset pagination to page 1 on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, urgencyFilter, categoryFilter]);

  const serviceCategories = Array.from(
    new Set(enquiries.map((e) => (e.serviceCategory || '').trim()).filter(Boolean))
  ).sort();

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleBulkStatusUpdate = (nextStatus: EnquiryStatus) => {
    if (selectedIds.length === 0) return;
    selectedIds.forEach((id) => {
      adminStorage.updateEnquiryStatus(id, nextStatus);
    });
    setSelectedIds([]);
    loadEnquiries(false);
  };

  const handleCopyEnquirySummary = async (enquiry: EnquiryRecord) => {
    const summary = [
      `Ref: ${enquiry.id} | Status: ${enquiry.status.toUpperCase()}`,
      `Client: ${enquiry.fullName}${enquiry.organization ? ` (${enquiry.organization})` : ''}`,
      `Phone: ${enquiry.phone}${enquiry.email ? ` | Email: ${enquiry.email}` : ''}`,
      `Service: ${enquiry.serviceCategory} | City: ${enquiry.city}`,
      `Urgency: ${enquiry.urgency || 'Routine'}`,
      `Brief: ${enquiry.message}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedId(enquiry.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      alert('Unable to copy to clipboard.');
    }
  };

  const QUICK_FOLLOWUP_TEMPLATES = [
    'Called client — awaiting statutory documents',
    'Scheduled Tirupati chambers consultation',
    'Shared scope & engagement checklist via WhatsApp',
    'Reviewed notice / filing deadline — prioritized',
  ];

  const appendFollowUpTemplate = (template: string) => {
    setEditNotes((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return template;
      if (trimmed.includes(template)) return trimmed;
      return `${trimmed}\n• ${template}`;
    });
  };

  const openEnquiryDrawer = (enquiry: EnquiryRecord) => {
    setSelectedEnquiry(enquiry);
    setEditStatus(enquiry.status === 'in-review' ? 'in-progress' : enquiry.status);
    setEditNotes(enquiry.followUpNotes || '');
    setSaveSuccess(false);
  };

  const closeEnquiryDrawer = () => {
    setSelectedEnquiry(null);
    if (searchParams.get('id')) {
      searchParams.delete('id');
      setSearchParams(searchParams);
    }
  };

  const handleSaveStatusAndNotes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;

    const ok = adminStorage.updateEnquiryStatus(selectedEnquiry.id, editStatus, editNotes);
    if (ok) {
      setSaveSuccess(true);
      setSelectedEnquiry(prev => prev ? { ...prev, status: editStatus, followUpNotes: editNotes } : null);
      setTimeout(() => setSaveSuccess(false), 2500);
      loadEnquiries(false);
    }
  };

  const handleDeleteEnquiry = (id: string) => {
    if (window.confirm(`Are you sure you want to permanently delete enquiry ${id}?`)) {
      adminStorage.deleteEnquiry(id);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      if (selectedEnquiry?.id === id) {
        closeEnquiryDrawer();
      }
      loadEnquiries(false);
    }
  };

  const handleExportCSV = () => {
    const csv = adminStorage.exportEnquiriesCSV();
    if (!csv) {
      alert('No enquiries available to export.');
      return;
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Kavitha_Associates_Enquiries_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Filter enquiries
  const filtered = enquiries.filter(item => {
    const query = searchQuery.toLowerCase().trim();
    const matchQuery = !query || 
      item.id.toLowerCase().includes(query) ||
      item.fullName.toLowerCase().includes(query) ||
      (item.organization || '').toLowerCase().includes(query) ||
      item.phone.toLowerCase().includes(query) ||
      (item.email || '').toLowerCase().includes(query) ||
      (item.serviceCategory || '').toLowerCase().includes(query) ||
      (item.city || '').toLowerCase().includes(query);

    const matchStatus = statusFilter === 'all' || 
      item.status === statusFilter || 
      (statusFilter === 'in-progress' && item.status === 'in-review');

    const tier = getUrgencyTier(item.urgency);
    const matchUrgency = urgencyFilter === 'all' || 
      (urgencyFilter === 'urgent' && (tier === 'urgent' || tier === 'priority')) ||
      (urgencyFilter === 'statutory-deadline' && (tier === 'urgent' || tier === 'priority' || item.urgency === 'Urgent / Approaching Deadline')) ||
      (urgencyFilter === 'priority' && tier === 'priority') ||
      (urgencyFilter === 'routine' && tier === 'routine') ||
      item.urgency === urgencyFilter;

    const matchCategory =
      categoryFilter === 'all' || (item.serviceCategory || '').trim() === categoryFilter;

    return matchQuery && matchStatus && matchUrgency && matchCategory;
  });

  // Urgency priority sorting & pagination
  const sorted = [...filtered].sort((a, b) => {
    if (sortByUrgency) {
      const weight: Record<UrgencyTier, number> = { urgent: 2, priority: 1, routine: 0 };
      const diff = weight[getUrgencyTier(b.urgency)] - weight[getUrgencyTier(a.urgency)];
      if (diff !== 0) return diff;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Calculate urgent count
  const urgentCount = enquiries.filter(e => {
    const tier = getUrgencyTier(e.urgency);
    return (tier === 'urgent' || tier === 'priority') && e.status !== 'closed';
  }).length;

  // Calculate pagination
  const totalPages = Math.ceil(sorted.length / pageSize) || 1;

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedEnquiries = sorted.slice(startIndex, startIndex + pageSize);

  const getStatusBadge = (status: EnquiryStatus) => {
    switch (status) {
      case 'new':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">New</span>;
      case 'contacted':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">Contacted</span>;
      case 'in-progress':
      case 'in-review':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-200">In Progress</span>;
      case 'closed':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">Closed</span>;
    }
  };

  return (
    <AdminLayout 
      title="Client Enquiries Register" 
      subtitle="Manage, track, and record follow-ups for consultation requests received from the public website."
    >
      <div className="space-y-6">

        {/* Database Status Bar */}
        <div className="flex items-center justify-between text-xs bg-white px-4 py-2.5 rounded-xl border border-gray-200/80 shadow-xs">
          <div className="flex items-center gap-2">
            {isCloud ? (
              <span className="flex items-center gap-1.5 text-emerald-800 font-bold">
                <Cloud className="w-4 h-4 text-emerald-600" />
                PostgreSQL Cloud DB Active (Supabase)
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-gray-700 font-medium">
                <Database className="w-4 h-4 text-gray-500" />
                Local Storage Mode (All enquiries persist on this device)
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => loadEnquiries(true)}
            disabled={isLoading}
            className="inline-flex items-center text-xs font-bold text-brand-darkgreen hover:text-brand-brightgold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {fetchError && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Notice: Cloud synchronization reported: {fetchError}. Serving verified local cache.</span>
          </div>
        )}

        {/* High-Urgency Regulatory Action Alert Banner */}
        {urgentCount > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-gradient-to-r from-red-50 via-amber-50 to-red-50 border border-red-300 shadow-xs text-xs">
            <div className="flex items-center gap-2.5 text-red-900 font-medium">
              <span className="flex h-3 w-3 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
              </span>
              <span>
                <strong>{urgentCount} High-Urgency Statutory Brief{urgentCount > 1 ? 's' : ''}</strong> {urgentCount > 1 ? 'require' : 'requires'} priority action under regulatory response SLA.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setUrgencyFilter(urgencyFilter === 'urgent' ? 'all' : 'urgent');
                  setSortByUrgency(true);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all min-h-[36px] ${
                  urgencyFilter === 'urgent'
                    ? 'bg-red-800 text-white shadow-xs'
                    : 'bg-red-600 hover:bg-red-700 text-white shadow-xs'
                }`}
              >
                {urgencyFilter === 'urgent' ? '✓ Showing Urgent Only' : 'Filter Urgent Only →'}
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            1. FILTER & SEARCH TOOLBAR (Botanical Ledger Theme)
            ========================================================================= */}
        <div className="bg-[#FAF7F0] p-5 rounded-2xl border border-[#D8D0BE] shadow-xs flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7E5E1E]">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client, firm, phone, ID or town..."
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-[#D8D0BE] focus:outline-none focus:ring-2 focus:ring-[#B49A64]/20 focus:border-[#B49A64] bg-white text-[#071B14] placeholder-[#525954]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filters & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5 text-xs text-[#525954]">
              <Filter className="w-3.5 h-3.5 text-[#7E5E1E] shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-h-[44px] py-2 px-3 rounded-lg border border-[#D8D0BE] text-xs font-semibold focus:outline-none focus:border-[#B49A64] bg-white text-[#071B14]"
              >
                <option value="all">All Statuses ({enquiries.length})</option>
                <option value="new">New ({enquiries.filter(e => e.status === 'new').length})</option>
                <option value="contacted">Contacted ({enquiries.filter(e => e.status === 'contacted').length})</option>
                <option value="in-progress">In Progress ({enquiries.filter(e => e.status === 'in-progress' || e.status === 'in-review').length})</option>
                <option value="closed">Closed ({enquiries.filter(e => e.status === 'closed').length})</option>
              </select>
            </div>

            {/* Service Category Filter */}
            {serviceCategories.length > 0 && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="min-h-[44px] py-2 px-3 rounded-lg border border-[#D8D0BE] text-xs font-semibold focus:outline-none focus:border-[#B49A64] bg-white text-[#071B14] max-w-[200px]"
              >
                <option value="all">All Services</option>
                {serviceCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            {/* Urgency Filter */}
            <select
              value={urgencyFilter}
              onChange={(e) => {
                setUrgencyFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="min-h-[44px] py-2 px-3 rounded-lg border border-[#D8D0BE] text-xs font-semibold focus:outline-none focus:border-[#B49A64] bg-white text-[#071B14]"
            >
              <option value="all">All Urgencies ({enquiries.length})</option>
              <option value="urgent">Urgent / Deadline ({enquiries.filter(e => getUrgencyTier(e.urgency) === 'urgent' || getUrgencyTier(e.urgency) === 'priority').length})</option>
              <option value="routine">Routine Cycle ({enquiries.filter(e => getUrgencyTier(e.urgency) === 'routine').length})</option>
            </select>

            {/* Priority Sort Toggle */}
            <button
              type="button"
              onClick={() => {
                setSortByUrgency(!sortByUrgency);
                setCurrentPage(1);
              }}
              className={`min-h-[44px] px-3.5 rounded-lg border text-xs font-bold transition-colors duration-150 inline-flex items-center gap-1.5 ${
                sortByUrgency 
                  ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-xs' 
                  : 'bg-white text-[#071B14] border-[#D8D0BE] hover:bg-[#F1EBDD]/40'
              }`}
              title="Toggle priority sorting: brings urgent notices to the top"
            >
              <Zap className="w-3.5 h-3.5 text-[#7E5E1E] shrink-0" aria-hidden="true" />
              <span>{sortByUrgency ? 'Urgent First' : 'Sort: Date'}</span>
            </button>

            {/* Reset Filters */}
            {(searchQuery || statusFilter !== 'all' || urgencyFilter !== 'all' || categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setUrgencyFilter('all');
                  setCategoryFilter('all');
                  setSortByUrgency(false);
                }}
                className="min-h-[44px] px-3 rounded-lg border border-[#D8D0BE] bg-white hover:bg-[#F1EBDD] text-[#7E5E1E] text-xs font-bold inline-flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}

            {/* CSV Export */}
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center px-4 py-2 text-xs font-bold text-[#F1EBDD] bg-[#0B241C] border border-[#B49A64]/40 hover:bg-[#183529] hover:border-[#B49A64] rounded-xl transition-all min-h-[44px] shadow-xs"
            >
              <Download className="w-3.5 h-3.5 mr-1.5 text-[#B49A64]" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Bulk Selection Bar */}
        {selectedIds.length > 0 && (
          <div className="bg-[#071B14] text-[#F1EBDD] px-4 py-3 rounded-2xl border border-[#B49A64]/40 shadow-md flex flex-wrap items-center justify-between gap-3 animate-fadeIn text-xs">
            <div className="flex items-center gap-2 font-semibold">
              <CheckSquare className="w-4 h-4 text-[#B49A64]" />
              <span>{selectedIds.length} enquiry{selectedIds.length === 1 ? '' : 's'} selected</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkStatusUpdate('contacted')}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#183529] hover:bg-[#294B39] border border-[#B49A64]/40 font-semibold transition-colors"
              >
                Mark Contacted
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatusUpdate('in-progress')}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#183529] hover:bg-[#294B39] border border-[#B49A64]/40 font-semibold transition-colors"
              >
                Mark In Progress
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatusUpdate('closed')}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 border border-emerald-500/40 font-semibold transition-colors"
              >
                Mark Closed
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-[#D8D0BE] hover:text-white transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            2. ENQUIRIES TABLE WITH PAGINATION (Botanical Ledger Theme)
            ========================================================================= */}
        <div className="bg-[#FAF7F0] rounded-2xl border border-[#D8D0BE] shadow-xs overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#F1EBDD] text-[#7E5E1E] flex items-center justify-center mx-auto mb-3">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#071B14]">No Enquiries Found</h3>
              <p className="text-xs text-[#525954] max-w-sm mx-auto mt-1">
                {enquiries.length === 0 
                  ? 'No consultation requests logged yet. Submissions from the public contact form will appear here in real time.' 
                  : 'Try adjusting your search query or status filter.'}
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Responsive Cards (< md) */}
              <div className="md:hidden divide-y divide-[#EAE5D9]">
                {paginatedEnquiries.map((enquiry) => {
                  const tier = getUrgencyTier(enquiry.urgency);
                  const isUrgent = tier === 'urgent';
                  const isPriority = tier === 'priority';
                  return (
                    <div
                      key={enquiry.id}
                      onClick={() => openEnquiryDrawer(enquiry)}
                      className={`p-4 space-y-2.5 transition-colors cursor-pointer ${
                        selectedEnquiry?.id === enquiry.id ? 'bg-[#F1EBDD]/60' : 'hover:bg-[#F1EBDD]/40'
                      } ${isUrgent ? 'border-l-4 border-l-red-500 bg-red-50/20' : isPriority ? 'border-l-4 border-l-amber-400 bg-amber-50/15' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-[#071B14]">
                            {enquiry.id}
                          </span>
                          {getUrgencyBadge(enquiry.urgency)}
                        </div>
                        {getStatusBadge(enquiry.status)}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-[#071B14]">{enquiry.fullName}</h4>
                        {enquiry.organization && (
                          <p className="text-xs text-[#525954]">{enquiry.organization}</p>
                        )}
                      </div>
                      <div className="text-xs text-[#525954] flex flex-wrap gap-x-3 gap-y-1">
                        <span>{enquiry.phone}</span>
                        <span>•</span>
                        <span>{enquiry.city}</span>
                        <span>•</span>
                        <span>{enquiry.serviceCategory}</span>
                      </div>
                      <div className="pt-2 flex items-center justify-between border-t border-[#EAE5D9] text-xs">
                        <span className="text-[11px] text-[#7E5E1E]">
                          {new Date(enquiry.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEnquiryDrawer(enquiry);
                          }}
                          className="min-h-[44px] inline-flex items-center font-bold text-[#071B14] hover:text-[#7E5E1E]"
                        >
                          Details <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table (>= md) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F1EBDD]/70 border-b border-[#D8D0BE] text-[#7E5E1E] font-bold uppercase tracking-wider font-mono">
                      <th className="py-3 px-3 w-10">
                        <input
                          type="checkbox"
                          aria-label="Select all enquiries on page"
                          checked={
                            paginatedEnquiries.length > 0 &&
                            paginatedEnquiries.every((item) => selectedIds.includes(item.id))
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedIds(
                                Array.from(new Set([...selectedIds, ...paginatedEnquiries.map((p) => p.id)]))
                              );
                            } else {
                              const pageIds = new Set(paginatedEnquiries.map((p) => p.id));
                              setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
                            }
                          }}
                          className="w-4 h-4 rounded border-[#B49A64] accent-[#071B14] cursor-pointer"
                        />
                      </th>
                      <th className="py-3 px-4">Ref ID</th>
                      <th className="py-3 px-4">Received</th>
                      <th className="py-3 px-4">Client / Entity</th>
                      <th className="py-3 px-4">Contact Info</th>
                      <th className="py-3 px-4">Service Category</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Urgency</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE5D9]">
                    {paginatedEnquiries.map((enquiry) => {
                      const tier = getUrgencyTier(enquiry.urgency);
                      const isUrgent = tier === 'urgent';
                      const isPriority = tier === 'priority';
                      return (
                        <tr 
                          key={enquiry.id} 
                          className={`hover:bg-[#F1EBDD]/30 transition-colors cursor-pointer ${
                            selectedEnquiry?.id === enquiry.id ? 'bg-[#F1EBDD]/60 font-semibold' : ''
                          } ${isUrgent ? 'border-l-4 border-l-red-500 bg-red-50/25' : isPriority ? 'border-l-4 border-l-amber-400 bg-amber-50/15' : ''}`}
                          onClick={() => openEnquiryDrawer(enquiry)}
                        >
                          <td className="py-3.5 px-3" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              aria-label={`Select enquiry ${enquiry.id}`}
                              checked={selectedIds.includes(enquiry.id)}
                              onChange={() => toggleSelectId(enquiry.id)}
                              className="w-4 h-4 rounded border-[#B49A64] accent-[#071B14] cursor-pointer"
                            />
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-[#071B14]">
                            {enquiry.id}
                          </td>
                          <td className="py-3.5 px-4 text-[#525954] whitespace-nowrap">
                            {new Date(enquiry.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                            })}{' '}
                            <span className="text-[10px] text-[#7E5E1E]">
                              {new Date(enquiry.createdAt).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-[#071B14]">{enquiry.fullName}</div>
                            {enquiry.organization && (
                              <div className="text-[11px] text-[#525954] truncate max-w-[160px]">
                                {enquiry.organization}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="text-[#071B14] font-medium">{enquiry.phone}</div>
                            {enquiry.email && (
                              <div className="text-[11px] text-[#525954] truncate max-w-[160px]">
                                {enquiry.email}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-[#071B14] font-medium max-w-[160px] truncate">
                            {enquiry.serviceCategory}
                          </td>
                          <td className="py-3.5 px-4 text-[#525954]">
                            {enquiry.city}
                          </td>
                          <td className="py-3.5 px-4">
                            {getUrgencyBadge(enquiry.urgency)}
                          </td>
                          <td className="py-3.5 px-4">
                            {getStatusBadge(enquiry.status)}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEnquiryDrawer(enquiry);
                              }}
                              className="text-[#071B14] hover:text-[#7E5E1E] font-bold inline-flex items-center min-h-[44px]"
                            >
                              Details <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <div className="p-4 border-t border-[#D8D0BE] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#525954]">
                <div>
                  Showing <span className="font-bold text-[#071B14]">{startIndex + 1}</span> to{' '}
                  <span className="font-bold text-[#071B14]">{Math.min(startIndex + pageSize, filtered.length)}</span> of{' '}
                  <span className="font-bold text-[#071B14]">{filtered.length}</span> enquiries
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    className="p-1.5 rounded-lg border border-[#D8D0BE] text-[#525954] disabled:opacity-40 hover:bg-[#F1EBDD] transition-colors"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setCurrentPage(p)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors ${
                          p === currentPage
                            ? 'bg-[#0B241C] text-[#F1EBDD] border border-[#B49A64]/40'
                            : 'border border-[#D8D0BE] text-[#525954] hover:bg-[#F1EBDD]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    className="p-1.5 rounded-lg border border-[#D8D0BE] text-[#525954] disabled:opacity-40 hover:bg-[#F1EBDD] transition-colors"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* =========================================================================
            3. ENQUIRY DETAIL MODAL / DRAWER
            ========================================================================= */}
        {selectedEnquiry && (
          <div 
            className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex justify-end animate-fadeIn"
            onClick={closeEnquiryDrawer}
          >
            <div 
              className="bg-[#FAF7F0] border-l border-[#D8D0BE] w-full max-w-xl min-h-screen p-6 sm:p-8 flex flex-col justify-between shadow-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between pb-4 border-b border-[#D8D0BE]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#071B14]">
                        {selectedEnquiry.id}
                      </span>
                      {getStatusBadge(selectedEnquiry.status)}
                    </div>
                    <div className="text-xs text-[#525954] mt-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#B49A64]" />
                      Received on {new Date(selectedEnquiry.createdAt).toLocaleString('en-IN')}
                    </div>
                    {selectedEnquiry.updatedAt && (
                      <div className="text-[11px] text-[#7E5E1E] mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#B49A64]" />
                        Last Updated: {new Date(selectedEnquiry.updatedAt).toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={closeEnquiryDrawer}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#525954] hover:text-[#071B14] hover:bg-[#F1EBDD] transition-colors"
                    aria-label="Close details"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Client Profile Card */}
                <div className="mt-6 p-4 rounded-xl bg-[#F1EBDD]/60 border border-[#D8D0BE] space-y-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7E5E1E] block">
                      Client Contact & Entity
                    </span>
                    <h3 className="text-base font-bold text-[#071B14] mt-0.5">
                      {selectedEnquiry.fullName}
                    </h3>
                    {selectedEnquiry.organization && (
                      <div className="text-xs text-[#071B14] flex items-center gap-1.5 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-[#B49A64]" />
                        <span className="font-semibold">{selectedEnquiry.organization}</span>
                        {selectedEnquiry.entityType && (
                          <span className="text-[#525954]">({selectedEnquiry.entityType})</span>
                        )}
                      </div>
                    )}
                    <div className="text-xs text-[#525954] flex items-center gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#B49A64]" />
                      <span>{selectedEnquiry.city}</span>
                    </div>
                  </div>

                  {/* Direct Contact Links */}
                  <div className="pt-2 border-t border-[#D8D0BE] flex flex-wrap gap-2 text-xs">
                    <a
                      href={`tel:${selectedEnquiry.phone.replace(/[^0-9+]/g, '')}`}
                      className="min-h-[44px] inline-flex items-center px-3.5 py-2.5 rounded-lg bg-[#0B241C] text-[#F1EBDD] font-bold border border-[#B49A64]/40 hover:bg-[#183529] transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 mr-1.5 text-[#B49A64]" />
                      Call {selectedEnquiry.phone}
                    </a>
                    {selectedEnquiry.email && (
                      <a
                        href={`mailto:${selectedEnquiry.email}?subject=Consultation%20Inquiry%20—%20Kavitha%20%26%20Associates%20[${selectedEnquiry.id}]`}
                        className="min-h-[44px] inline-flex items-center px-3.5 py-2.5 rounded-lg bg-[#F1EBDD] text-[#071B14] font-bold border border-[#D8D0BE] hover:bg-[#EAE5D9] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 mr-1.5 text-[#7E5E1E]" />
                        Email Client
                      </a>
                    )}
                    <a
                      href={`https://wa.me/${selectedEnquiry.phone.replace(/[^0-9]/g, '')}?text=Dear%20${encodeURIComponent(selectedEnquiry.fullName)},%20greetings%20from%20Kavitha%20%26%20Associates%20regarding%20your%20consultation%20request%20[${selectedEnquiry.id}].`}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] inline-flex items-center px-3.5 py-2.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                      WhatsApp Client
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyEnquirySummary(selectedEnquiry)}
                      className="min-h-[44px] inline-flex items-center px-3.5 py-2.5 rounded-lg bg-white text-[#071B14] font-bold border border-[#D8D0BE] hover:border-[#B49A64] hover:bg-[#F1EBDD] transition-colors"
                    >
                      {copiedId === selectedEnquiry.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-700" />
                          Copied Summary
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 mr-1.5 text-[#7E5E1E]" />
                          Copy Summary
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Engagement Urgency & Statutory SLA Card */}
                <div className="mt-4 p-3.5 rounded-xl bg-[#F1EBDD]/40 border border-[#D8D0BE] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7E5E1E]">
                      Statutory Urgency & SLA
                    </span>
                    {getUrgencyBadge(selectedEnquiry.urgency, 'sm')}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#525954] font-medium">
                      Declared by Assessee: <strong className="text-[#071B14]">{selectedEnquiry.urgency || 'Routine Statutory Cycle'}</strong>
                    </span>
                    {getUrgencyTier(selectedEnquiry.urgency) === 'urgent' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded border border-red-200">
                        <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>24h Action SLA</span>
                      </span>
                    ) : getUrgencyTier(selectedEnquiry.urgency) === 'priority' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded border border-amber-200">
                        <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>48h Follow-up SLA</span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#525954] font-medium">
                        Routine Turnaround
                      </span>
                    )}
                  </div>
                </div>

                {/* Inquiry Service & Message */}
                <div className="mt-6 space-y-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7E5E1E] block mb-1">
                      Requested Service Domain
                    </span>
                    <div className="text-xs font-bold text-[#071B14] bg-[#F1EBDD] p-2.5 rounded-lg border border-[#D8D0BE]">
                      {selectedEnquiry.serviceCategory}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7E5E1E] block mb-1">
                      Client Brief / Statutory Query
                    </span>
                    <div className="text-xs text-[#071B14] bg-white p-3.5 rounded-xl border border-[#D8D0BE] leading-relaxed whitespace-pre-wrap">
                      {selectedEnquiry.message}
                    </div>
                  </div>
                </div>

                {/* Update Status & Practice Follow-Up Notes */}
                <form onSubmit={handleSaveStatusAndNotes} className="mt-6 space-y-4 pt-4 border-t border-[#D8D0BE]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#071B14]">
                      Practice Follow-Up & Action Log
                    </span>
                    {saveSuccess && (
                      <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Changes saved!
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#071B14] mb-1">
                      Enquiry Stage / Status:
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#D8D0BE] focus:outline-none focus:border-[#B49A64] bg-white font-semibold text-[#071B14]"
                    >
                      <option value="new">New (Pending Action)</option>
                      <option value="contacted">Contacted (Meeting / Call Completed)</option>
                      <option value="in-progress">In Progress (Audit / Filing in Progress)</option>
                      <option value="closed">Closed (Engagement Formalized / Concluded)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#071B14] mb-1">
                      Internal Practice Notes (Private to Firm):
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {QUICK_FOLLOWUP_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl}
                          type="button"
                          onClick={() => appendFollowUpTemplate(tpl)}
                          className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#F1EBDD] hover:bg-[#EAE5D9] text-[#071B14] border border-[#D8D0BE] transition-colors"
                        >
                          + {tpl}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="e.g. Discussed with managing partner; requested audited financials for FY 25-26."
                      className="w-full text-xs p-3 rounded-xl border border-[#D8D0BE] focus:outline-none focus:ring-2 focus:ring-[#B49A64]/20 focus:border-[#B49A64] leading-relaxed text-[#071B14] bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[44px] inline-flex items-center justify-center py-3 px-4 bg-[#0B241C] hover:bg-[#183529] text-[#F1EBDD] border border-[#B49A64]/40 hover:border-[#B49A64] text-xs font-bold rounded-xl transition-colors duration-200 shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5 mr-1.5" />
                    Save Status & Practice Notes
                  </button>
                </form>
              </div>

              {/* Bottom Actions */}
              <div className="pt-6 border-t border-[#D8D0BE] mt-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                  className="min-h-[44px] px-3 py-2 text-xs text-red-600 hover:text-red-800 font-bold inline-flex items-center rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  Delete Enquiry
                </button>
                <button
                  type="button"
                  onClick={closeEnquiryDrawer}
                  className="min-h-[44px] px-5 py-2.5 text-xs font-bold text-[#525954] bg-[#F1EBDD] hover:bg-[#EAE5D9] rounded-xl transition-colors inline-flex items-center justify-center"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
};

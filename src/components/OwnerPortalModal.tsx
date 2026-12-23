import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Download, LogOut, RefreshCw, Search, ShieldCheck, Trash2, X } from 'lucide-react';
import { BUSINESS_INFO } from '../data/business';
import { ADMIN_EMAIL, auth, db, googleProvider } from '../firebase';
import type { BookingRecord, BookingStatus } from '../types/booking';
import {
  deleteBooking,
  exportBookingsCSV,
  fetchAllBookings,
  formatDisplayDate,
  STATUS_LABELS,
  updateBooking,
} from '../utils/booking';

interface OwnerPortalModalProps {
  open: boolean;
  onClose: () => void;
}

const ALL_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];

export function OwnerPortalModal({ open, onClose }: OwnerPortalModalProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [editStatus, setEditStatus] = useState<BookingStatus>('pending');
  const [editCrew, setEditCrew] = useState('');
  const [editNotes, setEditNotes] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser || !currentUser.emailVerified) {
        setIsAdmin(false);
        return;
      }

      if (currentUser.email === ADMIN_EMAIL) {
        setIsAdmin(true);
        return;
      }

      setCheckingRole(true);
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setCheckingRole(false);
      }
    });
    return unsubscribe;
  }, []);

  const loadData = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const list = await fetchAllBookings();
      setBookings(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [authReady, isAdmin, user]);

  useEffect(() => {
    if (!open) return;
    if (authReady && user && isAdmin) {
      loadData();
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authReady, isAdmin, loadData, onClose, open, user]);

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.id === selectedId) ?? null,
    [bookings, selectedId]
  );

  useEffect(() => {
    if (!selectedBooking) return;
    setEditStatus(selectedBooking.status);
    setEditCrew(selectedBooking.assignedCrew);
    setEditNotes(selectedBooking.ownerNotes);
    setConfirmDeleteId(null);
  }, [selectedBooking]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.reference.toLowerCase().includes(q) ||
        b.fullName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.primaryServiceName.toLowerCase().includes(q)
      );
    });
  }, [bookings, searchQuery, statusFilter]);

  const counts = useMemo(
    () => ({
      total: bookings.length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      completed: bookings.filter((b) => b.status === 'completed').length,
    }),
    [bookings]
  );

  const handleSignIn = async () => {
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  };

  const handleSignOut = async () => {
    setBookings([]);
    setSelectedId(null);
    await signOut(auth);
  };

  const handleSave = async () => {
    if (!selectedBooking) return;
    setSaving(true);
    setError('');
    try {
      const updated = await updateBooking(selectedBooking, {
        status: editStatus,
        assignedCrew: editCrew,
        ownerNotes: editNotes,
      });
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (booking: BookingRecord) => {
    setError('');
    try {
      await deleteBooking(booking);
      setBookings((prev) => prev.filter((b) => b.id !== booking.id));
      if (selectedId === booking.id) setSelectedId(null);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete booking.');
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-pine/70 backdrop-blur-xs flex items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Owner Booking Manager"
    >
      <div className="bg-surface w-full max-w-6xl h-full sm:h-[88vh] border border-hairline flex flex-col overflow-hidden">
        <div className="px-5 sm:px-7 py-4 border-b border-hairline flex items-center justify-between gap-4 bg-canvas">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-pine">
              Owner Booking Schedule
            </h2>
            <p className="text-xs text-ink-muted">
              {BUSINESS_INFO.brandName} · Secured Firestore appointment manager
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {user && isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => exportBookingsCSV(bookings)}
                  disabled={bookings.length === 0}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-pine bg-surface border border-hairline-strong hover:bg-surface-muted disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={loadData}
                  className="inline-flex items-center justify-center w-9 h-9 text-pine bg-surface border border-hairline-strong hover:bg-surface-muted cursor-pointer"
                  aria-label="Refresh bookings"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </>
            )}
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-ink bg-surface border border-hairline-strong hover:bg-surface-muted cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 text-pine bg-surface border border-hairline-strong hover:bg-surface-muted cursor-pointer"
              aria-label="Close owner portal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!authReady || checkingRole ? (
          <div className="flex-1 flex items-center justify-center p-10 text-sm text-ink-muted">
            Checking authorization...
          </div>
        ) : !user ? (
          <div className="flex-1 flex items-center justify-center p-8 bg-canvas/40">
            <div className="max-w-sm w-full bg-surface border border-hairline p-8 text-center space-y-4">
              <ShieldCheck className="w-8 h-8 text-kubota mx-auto" />
              <h3 className="font-display text-xl font-bold text-pine">
                Owner Sign-In Required
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Sign in with an authorized Google account to view client booking details, assign crew members, and manage appointment statuses.
              </p>
              {error && (
                <p className="text-xs text-[#8a350b] bg-[#fdf2ee] border border-[#e3b19c] p-3">
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={handleSignIn}
                className="w-full py-3 px-5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="flex-1 flex items-center justify-center p-8 bg-canvas/40">
            <div className="max-w-md w-full bg-surface border border-hairline p-8 text-center space-y-3">
              <h3 className="font-display text-xl font-bold text-pine">Access Restricted</h3>
              <p className="text-sm text-ink-muted">
                Signed in as <span className="font-mono text-pine">{user.email}</span>, which is not authorized as an owner account for Breadman Lawn and Landscape bookings.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-2 px-4 py-2 text-sm font-semibold text-pine border border-hairline-strong hover:bg-canvas cursor-pointer"
              >
                Switch Account
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-hairline divide-x divide-hairline bg-surface">
              {[
                { label: 'Total Requests', value: counts.total },
                { label: 'Pending Review', value: counts.pending },
                { label: 'Confirmed', value: counts.confirmed },
                { label: 'Completed', value: counts.completed },
              ].map((stat) => (
                <div key={stat.label} className="px-5 py-3.5">
                  <p className="font-mono text-xl font-semibold text-pine tabular-nums">{stat.value}</p>
                  <p className="text-xs text-ink-muted">{stat.label}</p>
                </div>
              ))}
            </div>

            {error && (
              <div className="px-5 py-2.5 bg-[#fdf2ee] border-b border-[#e3b19c] text-xs text-[#8a350b]">
                {error}
              </div>
            )}

            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7 flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-hairline">
                <div className="p-4 border-b border-hairline flex flex-col sm:flex-row gap-3 bg-canvas/60">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, ref, city, or phone..."
                      className="w-full pl-9 pr-3 py-2 text-sm bg-surface border border-hairline-strong focus:border-kubota focus:outline-none"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
                    className="px-3 py-2 text-sm bg-surface border border-hairline-strong focus:border-kubota focus:outline-none"
                  >
                    <option value="all">All Statuses</option>
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-hairline">
                  {loading && bookings.length === 0 ? (
                    <p className="p-8 text-sm text-ink-muted">Loading bookings from Firestore...</p>
                  ) : filteredBookings.length === 0 ? (
                    <div className="p-10 text-center">
                      <p className="font-display text-base font-semibold text-pine">
                        No appointments found
                      </p>
                      <p className="text-xs text-ink-muted mt-1">
                        {bookings.length === 0
                          ? 'New client requests submitted through the booking form will appear here.'
                          : 'Try clearing your search or status filter.'}
                      </p>
                    </div>
                  ) : (
                    filteredBookings.map((item) => {
                      const isActive = item.id === selectedId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                            isActive ? 'bg-kubota-tint' : 'hover:bg-canvas'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-pine truncate">
                                {item.fullName}
                                {item.companyName ? ` · ${item.companyName}` : ''}
                              </p>
                              <p className="text-xs text-ink-muted mt-0.5 truncate">
                                {item.primaryServiceName}
                              </p>
                            </div>
                            <span className="font-mono text-xs text-kubota font-semibold shrink-0">
                              {STATUS_LABELS[item.status]}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted font-mono tabular-nums">
                            <span>{item.reference}</span>
                            <span>·</span>
                            <span>{formatDisplayDate(item.preferredDate)}</span>
                            <span>·</span>
                            <span>{item.city}</span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 overflow-y-auto p-5 sm:p-6 bg-canvas/40">
                {!selectedBooking ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <p className="font-display text-base font-semibold text-pine">
                      Select an appointment
                    </p>
                    <p className="text-xs text-ink-muted mt-1 max-w-xs">
                      View complete property access notes, assign crew members (Bobby, Alex, Carl), and update booking status.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="pb-4 border-b border-hairline">
                      <p className="font-mono text-xs text-ink-muted">{selectedBooking.reference}</p>
                      <h3 className="font-display text-xl font-bold text-pine mt-0.5">
                        {selectedBooking.fullName}
                      </h3>
                      <p className="text-sm text-ink-muted">
                        {selectedBooking.phone} · {selectedBooking.email}
                      </p>
                    </div>

                    <dl className="grid grid-cols-1 gap-3 text-sm">
                      <div>
                        <dt className="text-xs text-ink-muted">Service &amp; Type</dt>
                        <dd className="font-medium text-ink">
                          {selectedBooking.primaryServiceName} ({selectedBooking.propertyType})
                        </dd>
                        <dd className="text-xs text-ink-muted">{selectedBooking.appointmentType}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-muted">Requested Window</dt>
                        <dd className="font-mono text-xs font-semibold text-pine">
                          {formatDisplayDate(selectedBooking.preferredDate)} · {selectedBooking.preferredSlot}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-muted">Address</dt>
                        <dd className="text-ink">
                          {selectedBooking.streetAddress}, {selectedBooking.city}, ON{' '}
                          <span className="font-mono">{selectedBooking.postalCode}</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-muted">Access &amp; Lot Size</dt>
                        <dd className="text-xs text-ink">
                          {selectedBooking.equipmentAccess}
                          {selectedBooking.propertySize ? ` · ${selectedBooking.propertySize}` : ''}
                        </dd>
                      </div>
                      {selectedBooking.addons.length > 0 && (
                        <div>
                          <dt className="text-xs text-ink-muted">Add-Ons</dt>
                          <dd className="text-xs text-ink">{selectedBooking.addons.join(' · ')}</dd>
                        </div>
                      )}
                      {selectedBooking.estimatedBallpark && (
                        <div>
                          <dt className="text-xs text-ink-muted">Snow Helper Ballpark</dt>
                          <dd className="font-mono text-xs text-pine">{selectedBooking.estimatedBallpark}</dd>
                        </div>
                      )}
                      {selectedBooking.gateInstructions && (
                        <div>
                          <dt className="text-xs text-ink-muted">Gate / Pet Instructions</dt>
                          <dd className="text-xs text-ink">{selectedBooking.gateInstructions}</dd>
                        </div>
                      )}
                      {selectedBooking.projectDescription && (
                        <div>
                          <dt className="text-xs text-ink-muted">Project Description</dt>
                          <dd className="text-xs text-ink leading-relaxed bg-surface border border-hairline p-3 mt-1">
                            {selectedBooking.projectDescription}
                          </dd>
                        </div>
                      )}
                    </dl>

                    <div className="pt-4 border-t border-hairline space-y-3">
                      <div>
                        <label htmlFor="owner-status" className="block text-xs font-semibold text-pine mb-1">
                          Booking Status
                        </label>
                        <select
                          id="owner-status"
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                          className="w-full px-3 py-2 text-sm bg-surface border border-hairline-strong focus:border-kubota focus:outline-none"
                        >
                          {ALL_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="owner-crew" className="block text-xs font-semibold text-pine mb-1">
                          Assigned Crew
                        </label>
                        <input
                          id="owner-crew"
                          list="crew-list"
                          type="text"
                          value={editCrew}
                          onChange={(e) => setEditCrew(e.target.value)}
                          placeholder="e.g. Bobby, Alex & Carl"
                          className="w-full px-3 py-2 text-sm bg-surface border border-hairline-strong focus:border-kubota focus:outline-none"
                        />
                        <datalist id="crew-list">
                          {BUSINESS_INFO.crewNames.map((name) => (
                            <option key={name} value={name} />
                          ))}
                          <option value="Alex & Carl" />
                          <option value="Bobby, Alex & Carl" />
                        </datalist>
                      </div>

                      <div>
                        <label htmlFor="owner-notes" className="block text-xs font-semibold text-pine mb-1">
                          Internal Notes
                        </label>
                        <textarea
                          id="owner-notes"
                          rows={3}
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Quote notes, machine needed, or follow-up reminder..."
                          className="w-full px-3 py-2 text-sm bg-surface border border-hairline-strong focus:border-kubota focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={handleSave}
                          className="px-5 py-2.5 text-sm font-semibold text-white bg-kubota hover:bg-kubota-hover transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          {saving ? 'Saving...' : 'Save Updates'}
                        </button>

                        {confirmDeleteId !== selectedBooking.id ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(selectedBooking.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-[#9a3a0e] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 text-xs border border-hairline bg-surface cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(selectedBooking)}
                              className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#9a3a0e] cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

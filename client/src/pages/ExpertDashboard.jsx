import { useState, useEffect, useCallback } from 'react';
import { getMyExpertProfile, updateMyProfile, updateSlots } from '../api/expertApi';
import { getExpertBookings, updateBookingStatus } from '../api/bookingApi';
import { Loading, ErrorState, EmptyState } from '../components/StateComponents';
import { CalendarDays, Clock, Settings, Plus, X, User, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const TIME_OPTIONS = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
    '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM'
];

const ExpertDashboard = () => {
    const [profile, setProfile] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Profile editing
    const [editMode, setEditMode] = useState(false);
    const [profileForm, setProfileForm] = useState({ category: '', experience: 0, bio: '', hourlyRate: 0, specializations: '' });

    // Slot management
    const [slotDate, setSlotDate] = useState('');
    const [selectedTimes, setSelectedTimes] = useState([]);
    const [addingSlots, setAddingSlots] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [profileRes, bookingsRes] = await Promise.all([getMyExpertProfile(), getExpertBookings()]);
            setProfile(profileRes.data);
            setBookings(bookingsRes.data);
            const p = profileRes.data;
            setProfileForm({
                category: p.category || '',
                experience: p.experience || 0,
                bio: p.bio || '',
                hourlyRate: p.hourlyRate || 0,
                specializations: (p.specializations || []).join(', ')
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleProfileSave = async () => {
        try {
            await updateMyProfile({
                ...profileForm,
                experience: Number(profileForm.experience),
                hourlyRate: Number(profileForm.hourlyRate),
                specializations: profileForm.specializations.split(',').map(s => s.trim()).filter(Boolean)
            });
            toast.success('Profile updated');
            setEditMode(false);
            fetchData();
        } catch (err) {
            toast.error(err.message || 'Failed to update');
        }
    };

    const handleAddSlots = async () => {
        if (!slotDate || selectedTimes.length === 0) {
            return toast.error('Select a date and at least one time slot');
        }
        setAddingSlots(true);
        try {
            await updateSlots({ date: slotDate, slots: selectedTimes });
            toast.success('Slots added!');
            setSlotDate('');
            setSelectedTimes([]);
            fetchData();
        } catch (err) {
            toast.error(err.message || 'Failed to add slots');
        } finally {
            setAddingSlots(false);
        }
    };

    const toggleTime = (time) => {
        setSelectedTimes(prev => prev.includes(time) ? prev.filter(t => t !== time) : [...prev, time]);
    };

    const handleStatusChange = async (bookingId, status) => {
        try {
            await updateBookingStatus(bookingId, status);
            toast.success(`Booking ${status}`);
            fetchData();
        } catch (err) {
            toast.error(err.message || 'Failed to update');
        }
    };

    if (loading) return <div className="container page-content"><Loading text="Loading dashboard..." /></div>;
    if (error) return <div className="container page-content"><ErrorState message={error} onRetry={fetchData} /></div>;

    const today = new Date().toISOString().split('T')[0];
    const upcomingBookings = bookings.filter(b => b.status !== 'cancelled' && b.status !== 'completed');
    const pastBookings = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled');

    return (
        <div className="container page-content">
            <div className="page-header">
                <h1>Expert Dashboard</h1>
                <p>Manage your profile, availability, and bookings</p>
            </div>

            <div className="dashboard-grid">
                {/* Profile Card */}
                <div className="dashboard-card">
                    <h3><Settings size={18} /> My Profile</h3>
                    {editMode ? (
                        <div>
                            <div className="form-group">
                                <label>Category</label>
                                <input className="form-input" value={profileForm.category} onChange={(e) => setProfileForm(f => ({ ...f, category: e.target.value }))} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Experience (years)</label>
                                    <input className="form-input" type="number" min="0" value={profileForm.experience} onChange={(e) => setProfileForm(f => ({ ...f, experience: e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Hourly Rate ($)</label>
                                    <input className="form-input" type="number" min="0" value={profileForm.hourlyRate} onChange={(e) => setProfileForm(f => ({ ...f, hourlyRate: e.target.value }))} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Bio</label>
                                <textarea className="form-input" value={profileForm.bio} onChange={(e) => setProfileForm(f => ({ ...f, bio: e.target.value }))} />
                            </div>
                            <div className="form-group">
                                <label>Specializations (comma separated)</label>
                                <input className="form-input" value={profileForm.specializations} onChange={(e) => setProfileForm(f => ({ ...f, specializations: e.target.value }))} />
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button className="btn btn-primary" onClick={handleProfileSave}>Save</button>
                                <button className="btn btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                                <strong>Category:</strong> {profile?.category}
                            </p>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                                <strong>Experience:</strong> {profile?.experience} years &nbsp;|&nbsp; <strong>Rate:</strong> ${profile?.hourlyRate}/hr
                            </p>
                            {profile?.bio && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8 }}>{profile.bio}</p>}
                            {profile?.specializations?.length > 0 && (
                                <div className="expert-card-specs" style={{ marginBottom: 12 }}>
                                    {profile.specializations.map(s => <span key={s} className="spec-tag">{s}</span>)}
                                </div>
                            )}
                            <button className="btn btn-secondary btn-sm" onClick={() => setEditMode(true)}>Edit Profile</button>
                        </div>
                    )}
                </div>

                {/* Slot Manager */}
                <div className="dashboard-card">
                    <h3><CalendarDays size={18} /> Add Availability</h3>
                    <div className="form-group">
                        <label>Date</label>
                        <input className="form-input" type="date" min={today} value={slotDate} onChange={(e) => setSlotDate(e.target.value)} />
                    </div>
                    {slotDate && (
                        <>
                            <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>
                                Select time slots ({selectedTimes.length} selected)
                            </label>
                            <div className="slots-grid" style={{ marginBottom: 12 }}>
                                {TIME_OPTIONS.map(time => (
                                    <button key={time} className={`slot-btn ${selectedTimes.includes(time) ? 'selected' : ''}`} onClick={() => toggleTime(time)}>
                                        {time}
                                    </button>
                                ))}
                            </div>
                            <button className="btn btn-primary btn-full" onClick={handleAddSlots} disabled={addingSlots || selectedTimes.length === 0}>
                                <Plus size={16} /> {addingSlots ? 'Adding...' : 'Add Slots'}
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Bookings */}
            <div style={{ marginTop: 28 }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: 16 }}>
                    Upcoming Bookings ({upcomingBookings.length})
                </h2>

                {upcomingBookings.length === 0 ? (
                    <EmptyState icon={CalendarDays} title="No upcoming bookings" message="Your booked sessions will appear here" />
                ) : (
                    <div className="bookings-list">
                        {upcomingBookings.map((b) => {
                            const dateLabel = new Date(b.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                            return (
                                <div key={b._id} className="booking-card">
                                    <div className="booking-card-top">
                                        <div className="booking-card-expert">
                                            <div className="booking-card-avatar"><User size={16} /></div>
                                            <div className="booking-card-expert-info">
                                                <h4>{b.customer?.name || 'Customer'}</h4>
                                                <span>{b.customer?.email}</span>
                                            </div>
                                        </div>
                                        <span className={`status-badge ${b.status}`}>{b.status}</span>
                                    </div>
                                    <div className="booking-card-details">
                                        <div className="detail-item"><CalendarDays size={14} /> {dateLabel}</div>
                                        <div className="detail-item"><Clock size={14} /> {b.timeSlot}</div>
                                        {b.customer?.phone && <div className="detail-item"><User size={14} /> {b.customer.phone}</div>}
                                    </div>
                                    {b.notes && <p style={{ marginTop: 8, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>📝 {b.notes}</p>}
                                    <div className="booking-actions">
                                        {b.status === 'pending' && (
                                            <>
                                                <button className="btn btn-primary btn-sm" onClick={() => handleStatusChange(b._id, 'confirmed')}>
                                                    <CheckCircle size={14} /> Confirm
                                                </button>
                                                <button className="btn btn-secondary btn-sm" onClick={() => handleStatusChange(b._id, 'cancelled')}>
                                                    <XCircle size={14} /> Cancel
                                                </button>
                                            </>
                                        )}
                                        {b.status === 'confirmed' && (
                                            <button className="btn btn-primary btn-sm" onClick={() => handleStatusChange(b._id, 'completed')}>
                                                <CheckCircle size={14} /> Mark Complete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {pastBookings.length > 0 && (
                    <>
                        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginTop: 28, marginBottom: 16 }}>
                            Past Bookings ({pastBookings.length})
                        </h2>
                        <div className="bookings-list">
                            {pastBookings.map((b) => {
                                const dateLabel = new Date(b.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                                return (
                                    <div key={b._id} className="booking-card">
                                        <div className="booking-card-top">
                                            <div className="booking-card-expert">
                                                <div className="booking-card-avatar"><User size={16} /></div>
                                                <div className="booking-card-expert-info">
                                                    <h4>{b.customer?.name || 'Customer'}</h4>
                                                    <span>{b.customer?.email}</span>
                                                </div>
                                            </div>
                                            <span className={`status-badge ${b.status}`}>{b.status}</span>
                                        </div>
                                        <div className="booking-card-details">
                                            <div className="detail-item"><CalendarDays size={14} /> {dateLabel}</div>
                                            <div className="detail-item"><Clock size={14} /> {b.timeSlot}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ExpertDashboard;

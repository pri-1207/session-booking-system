import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getExpertById } from '../api/expertApi';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { Loading, ErrorState } from '../components/StateComponents';
import { ArrowLeft, Star, Briefcase, DollarSign, Award } from 'lucide-react';

const ExpertDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { socket, connected } = useSocket();
    const { user } = useAuth();
    const [expert, setExpert] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedSlot, setSelectedSlot] = useState(null);

    useEffect(() => {
        const fetchExpert = async () => {
            setLoading(true);
            try {
                const res = await getExpertById(id);
                setExpert(res.data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchExpert();
    }, [id]);

    // Real-time slot updates
    useEffect(() => {
        if (!socket) return;
        const handler = ({ expertId, date, timeSlot, isBooked }) => {
            if (expertId !== id) return;
            setExpert((prev) => {
                if (!prev) return prev;
                const updated = {
                    ...prev, availability: prev.availability.map((day) => {
                        if (day.date !== date) return day;
                        return {
                            ...day, slots: day.slots.map((s) =>
                                s.time === timeSlot ? { ...s, isBooked, _justBooked: isBooked } : s
                            )
                        };
                    })
                };
                return updated;
            });
            if (selectedSlot?.date === date && selectedSlot?.time === timeSlot && isBooked) {
                setSelectedSlot(null);
            }
        };
        socket.on('slotBooked', handler);
        return () => socket.off('slotBooked', handler);
    }, [socket, id, selectedSlot]);

    const handleBookSlot = (date, time) => {
        if (user?.role !== 'customer') return;
        setSelectedSlot({ date, time });
        navigate(`/book/${id}?date=${date}&time=${encodeURIComponent(time)}`);
    };

    if (loading) return <div className="container page-content"><Loading text="Loading expert..." /></div>;
    if (error) return <div className="container page-content"><ErrorState message={error} /></div>;
    if (!expert) return null;

    const name = expert.user?.name || 'Expert';
    const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2);

    return (
        <div className="container page-content">
            <button className="back-btn" onClick={() => navigate(-1)}>
                <ArrowLeft size={16} /> Back
            </button>

            <div className="expert-detail">
                <div className="expert-profile-card">
                    <div className="expert-profile-header">
                        <div className="large-avatar">{initials}</div>
                        <h1>{name}</h1>
                        <span className="category-badge">{expert.category}</span>
                    </div>

                    <div className="expert-stats">
                        <div className="stat-box">
                            <span className="stat-value"><Star size={14} style={{ color: '#f59e0b', display: 'inline' }} /> {expert.rating}</span>
                            <span className="stat-label">Rating</span>
                        </div>
                        <div className="stat-box">
                            <span className="stat-value">{expert.experience}yr</span>
                            <span className="stat-label">Exp</span>
                        </div>
                        <div className="stat-box">
                            <span className="stat-value">{expert.totalSessions}</span>
                            <span className="stat-label">Sessions</span>
                        </div>
                    </div>

                    {expert.bio && <p className="expert-bio">{expert.bio}</p>}

                    {expert.specializations?.length > 0 && (
                        <div className="expert-specializations">
                            {expert.specializations.map((s) => <span key={s} className="spec-tag">{s}</span>)}
                        </div>
                    )}
                </div>

                <div className="slots-panel">
                    <div className="slots-panel-header">
                        <h2>Available Slots</h2>
                        <div className="live-indicator">
                            <span className="live-dot" /> {connected ? 'Live updates' : 'Connecting...'}
                        </div>
                    </div>

                    {expert.availability?.filter(day => day.slots.some(s => !s.isBooked)).length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '32px 0' }}>
                            No available slots at the moment
                        </p>
                    ) : (
                        expert.availability?.map((day) => {
                            const availableSlots = day.slots.filter(s => !s.isBooked);
                            const bookedSlots = day.slots.filter(s => s.isBooked);
                            if (availableSlots.length === 0 && bookedSlots.length === 0) return null;

                            const dateObj = new Date(day.date + 'T00:00:00');
                            const dateLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

                            return (
                                <div key={day.date} className="date-group">
                                    <div className="date-group-header">{dateLabel} — {availableSlots.length} available</div>
                                    <div className="slots-grid">
                                        {day.slots.map((slot) => (
                                            <button
                                                key={slot.time}
                                                className={`slot-btn ${slot.isBooked ? 'booked' : ''} ${slot._justBooked ? 'just-booked' : ''} ${selectedSlot?.date === day.date && selectedSlot?.time === slot.time ? 'selected' : ''}`}
                                                disabled={slot.isBooked || user?.role !== 'customer'}
                                                onClick={() => handleBookSlot(day.date, slot.time)}
                                            >
                                                {slot.time}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default ExpertDetail;

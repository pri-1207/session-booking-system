import { useState, useEffect } from 'react';
import { getMyBookings } from '../api/bookingApi';
import { Loading, ErrorState, EmptyState } from '../components/StateComponents';
import { CalendarDays, Clock } from 'lucide-react';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const res = await getMyBookings();
                setBookings(res.data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    if (loading) return <div className="container page-content"><Loading text="Loading bookings..." /></div>;
    if (error) return <div className="container page-content"><ErrorState message={error} /></div>;

    return (
        <div className="container page-content">
            <div className="page-header">
                <h1>My Bookings</h1>
                <p>{bookings.length} booking{bookings.length !== 1 ? 's' : ''}</p>
            </div>

            {bookings.length === 0 ? (
                <EmptyState icon={CalendarDays} title="No bookings yet" message="Browse experts and book your first session" />
            ) : (
                <div className="bookings-list">
                    {bookings.map((b) => {
                        const expertName = b.expert?.user?.name || 'Expert';
                        const initials = expertName.split(' ').map(w => w[0]).join('').slice(0, 2);
                        const dateLabel = new Date(b.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

                        return (
                            <div key={b._id} className="booking-card">
                                <div className="booking-card-top">
                                    <div className="booking-card-expert">
                                        <div className="booking-card-avatar">{initials}</div>
                                        <div className="booking-card-expert-info">
                                            <h4>{expertName}</h4>
                                            <span>{b.expert?.category}</span>
                                        </div>
                                    </div>
                                    <span className={`status-badge ${b.status}`}>{b.status}</span>
                                </div>
                                <div className="booking-card-details">
                                    <div className="detail-item"><CalendarDays size={14} /> {dateLabel}</div>
                                    <div className="detail-item"><Clock size={14} /> {b.timeSlot}</div>
                                </div>
                                {b.notes && <p style={{ marginTop: 10, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>📝 {b.notes}</p>}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyBookings;

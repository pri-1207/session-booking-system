import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { getExpertById } from '../api/expertApi';
import { createBooking } from '../api/bookingApi';
import { Loading } from '../components/StateComponents';
import { ArrowLeft, Calendar, Clock, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const BookingPage = () => {
    const { id } = useParams();
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const date = params.get('date');
    const timeSlot = params.get('time');

    const [expert, setExpert] = useState(null);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExpert = async () => {
            try {
                const res = await getExpertById(id);
                setExpert(res.data);
            } catch (err) {
                toast.error('Failed to load expert');
                navigate(-1);
            } finally {
                setLoading(false);
            }
        };
        fetchExpert();
    }, [id, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!date || !timeSlot) return toast.error('Missing date or time slot');

        setSubmitting(true);
        try {
            await createBooking({ expertId: id, date, timeSlot, notes });
            setSuccess(true);
        } catch (err) {
            toast.error(err.message || 'Booking failed');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="container page-content"><Loading /></div>;

    const name = expert?.user?.name || 'Expert';
    const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2);
    const dateLabel = date ? new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : '';

    return (
        <div className="container page-content">
            <div className="booking-page">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ArrowLeft size={16} /> Back
                </button>

                <div className="page-header">
                    <h1>Confirm Booking</h1>
                    <p>Review and confirm your session details</p>
                </div>

                <div className="booking-summary">
                    <div className="booking-summary-avatar">{initials}</div>
                    <div className="booking-summary-info">
                        <h3>{name}</h3>
                        <div className="booking-summary-details">
                            <span><Calendar size={13} /> {dateLabel}</span>
                            <span><Clock size={13} /> {timeSlot}</span>
                        </div>
                    </div>
                </div>

                <div className="booking-form-card">
                    <h2>Additional Notes</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Notes <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                            <textarea className="form-input" placeholder="Any topics you'd like to discuss, questions, or goals for this session..." value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} />
                        </div>
                        <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={submitting}>
                            {submitting ? 'Booking...' : `Book Session — $${expert?.hourlyRate || 0}/hr`}
                        </button>
                    </form>
                </div>
            </div>

            {success && (
                <div className="success-overlay">
                    <div className="success-modal">
                        <div className="success-check"><CheckCircle size={28} /></div>
                        <h2>Booking Confirmed!</h2>
                        <p>Your session with {name} on {dateLabel} at {timeSlot} has been booked successfully.</p>
                        <div className="success-actions">
                            <button className="btn btn-secondary" onClick={() => navigate('/my-bookings')}>View Bookings</button>
                            <button className="btn btn-primary" onClick={() => navigate('/')}>Browse Experts</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingPage;

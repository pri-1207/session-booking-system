import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register as registerApi } from '../api/authApi';
import { Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
    const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'customer' });
    const [submitting, setSubmitting] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.password) return toast.error('Please fill all required fields');
        if (form.password.length < 6) return toast.error('Password must be at least 6 characters');

        setSubmitting(true);
        try {
            const res = await registerApi(form);
            login(res.data.user, res.data.token);
            toast.success('Account created!');
            navigate(res.data.user.role === 'expert' ? '/dashboard' : '/');
        } catch (err) {
            toast.error(err.message || 'Registration failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="logo-header">
                    <div className="logo-icon"><Zap size={20} /></div>
                    <h1>Create account</h1>
                    <p>Join ExpertHub as an expert or customer</p>
                </div>

                <div className="role-selector">
                    <button className={`role-btn ${form.role === 'customer' ? 'active' : ''}`} type="button" onClick={() => update('role', 'customer')}>
                        🎯 Customer
                    </button>
                    <button className={`role-btn ${form.role === 'expert' ? 'active' : ''}`} type="button" onClick={() => update('role', 'expert')}>
                        🧑‍💼 Expert
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name <span className="required">*</span></label>
                        <input className="form-input" placeholder="John Doe" value={form.name} onChange={(e) => update('name', e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Email <span className="required">*</span></label>
                        <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => update('email', e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Password <span className="required">*</span></label>
                        <input className="form-input" type="password" placeholder="Min 6 characters" value={form.password} onChange={(e) => update('password', e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Phone</label>
                        <input className="form-input" placeholder="+1 234 567 8900" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
                    </div>
                    <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={submitting}>
                        {submitting ? 'Creating...' : 'Create Account'}
                    </button>
                </form>

                <div className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;

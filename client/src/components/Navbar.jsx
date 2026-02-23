import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Users, CalendarDays, LayoutDashboard, LogOut, Zap } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-logo">
                    <div className="logo-icon"><Zap size={18} /></div>
                    <span>ExpertHub</span>
                </Link>

                <div className="navbar-links">
                    {user.role === 'customer' && (
                        <>
                            <Link to="/" className={isActive('/')}>
                                <Users size={16} /><span className="nav-label">Experts</span>
                            </Link>
                            <Link to="/my-bookings" className={isActive('/my-bookings')}>
                                <CalendarDays size={16} /><span className="nav-label">My Bookings</span>
                            </Link>
                        </>
                    )}
                    {user.role === 'expert' && (
                        <Link to="/dashboard" className={isActive('/dashboard')}>
                            <LayoutDashboard size={16} /><span className="nav-label">Dashboard</span>
                        </Link>
                    )}

                    <div className="nav-user">
                        <div>
                            <div className="nav-user-name">{user.name}</div>
                            <div className="nav-user-role">{user.role}</div>
                        </div>
                        <button className="btn-logout" onClick={handleLogout}>
                            <LogOut size={14} />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

import { useNavigate } from 'react-router-dom';
import { Star, Briefcase } from 'lucide-react';

const ExpertCard = ({ expert }) => {
    const navigate = useNavigate();
    const name = expert.name || expert.userInfo?.name || 'Expert';
    const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2);

    return (
        <div className="expert-card" onClick={() => navigate(`/experts/${expert._id}`)}>
            <div className="expert-card-header">
                <div className="expert-avatar">{initials}</div>
                <div className="expert-card-info">
                    <h3>{name}</h3>
                    <div className="expert-card-category">{expert.category}</div>
                </div>
            </div>

            <div className="expert-card-meta">
                <span className="meta-item"><Star size={13} className="star" />{expert.rating}</span>
                <span className="meta-item"><Briefcase size={13} />{expert.experience} yrs</span>
            </div>

            {expert.specializations?.length > 0 && (
                <div className="expert-card-specs">
                    {expert.specializations.slice(0, 3).map((s) => (
                        <span key={s} className="spec-tag">{s}</span>
                    ))}
                </div>
            )}

            <div className="expert-card-footer">
                <div className="expert-rate">${expert.hourlyRate}<span>/hr</span></div>
                <button className="btn-book-card" onClick={(e) => { e.stopPropagation(); navigate(`/experts/${expert._id}`); }}>
                    View Profile
                </button>
            </div>
        </div>
    );
};

export default ExpertCard;

import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ current, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    const pages = [];
    for (let i = 1; i <= totalPages; i++) pages.push(i);

    return (
        <div className="pagination">
            <button className="pagination-btn" disabled={current === 1} onClick={() => onPageChange(current - 1)}>
                <ChevronLeft size={14} />
            </button>
            {pages.map((p) => (
                <button key={p} className={`pagination-btn ${p === current ? 'active' : ''}`} onClick={() => onPageChange(p)}>
                    {p}
                </button>
            ))}
            <button className="pagination-btn" disabled={current === totalPages} onClick={() => onPageChange(current + 1)}>
                <ChevronRight size={14} />
            </button>
        </div>
    );
};

export default Pagination;

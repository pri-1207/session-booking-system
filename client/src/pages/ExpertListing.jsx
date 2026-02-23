import { useState, useEffect, useCallback } from 'react';
import { getExperts } from '../api/expertApi';
import ExpertCard from '../components/ExpertCard';
import Pagination from '../components/Pagination';
import { Loading, ErrorState, EmptyState } from '../components/StateComponents';
import { Search, Users } from 'lucide-react';

const ExpertListing = () => {
    const [experts, setExperts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchExperts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await getExperts({ page, limit: 8, search, category });
            setExperts(res.data);
            setPagination(res.pagination);
            setCategories(res.categories || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [page, search, category]);

    useEffect(() => { fetchExperts(); }, [fetchExperts]);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => setPage(1), 0);
        return () => clearTimeout(timer);
    }, [search, category]);

    return (
        <div className="container page-content">
            <div className="page-header">
                <h1>Find an Expert</h1>
                <p>Book 1-on-1 sessions with top professionals</p>
            </div>

            <div className="filters-bar">
                <div className="search-input-wrapper">
                    <Search size={16} />
                    <input className="search-input" placeholder="Search experts by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <select className="category-filter" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            {loading ? <Loading text="Loading experts..." /> :
                error ? <ErrorState message={error} onRetry={fetchExperts} /> :
                    experts.length === 0 ? <EmptyState icon={Users} title="No experts found" message="Try adjusting your search or filter" /> :
                        (
                            <>
                                <div className="experts-grid">
                                    {experts.map((expert) => <ExpertCard key={expert._id} expert={expert} />)}
                                </div>
                                <Pagination current={pagination.current} totalPages={pagination.pages} onPageChange={setPage} />
                            </>
                        )}
        </div>
    );
};

export default ExpertListing;

import { AlertCircle, Inbox } from 'lucide-react';

export const Loading = ({ text = 'Loading...' }) => (
    <div className="loading-container">
        <div className="spinner" />
        <p className="loading-text">{text}</p>
    </div>
);

export const ErrorState = ({ message = 'Something went wrong', onRetry }) => (
    <div className="error-container">
        <div className="error-icon"><AlertCircle size={22} /></div>
        <h3>Error</h3>
        <p>{message}</p>
        {onRetry && <button className="btn btn-secondary" onClick={onRetry}>Try Again</button>}
    </div>
);

export const EmptyState = ({ icon: Icon = Inbox, title = 'Nothing here', message = '' }) => (
    <div className="empty-state">
        <div className="empty-state-icon"><Icon size={24} /></div>
        <h3>{title}</h3>
        {message && <p>{message}</p>}
    </div>
);

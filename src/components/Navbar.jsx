import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="kn-navbar" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 var(--kn-space-5)',
            height: 'var(--kn-topbar-height)',
            borderBottom: 'var(--kn-border-width) solid var(--kn-border)',
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            position: 'sticky',
            top: 0,
            zIndex: 100
        }}>
            <div className="kn-navbar-brand">
                <Link to="/" style={{ 
                    textDecoration: 'none', 
                    color: 'var(--kn-text)', 
                    fontWeight: 800, 
                    fontSize: '1.25rem',
                    letterSpacing: '-0.02em'
                }}>
                    resume.ai
                </Link>
            </div>
            <div className="kn-navbar-links" style={{ 
                display: 'flex', 
                gap: 'var(--kn-space-4)',
                backgroundColor: '#f4f4f5',
                padding: '6px 24px',
                borderRadius: '999px'
            }}>
                <Link
                    to="/builder"
                    style={{
                        textDecoration: 'none',
                        color: isActive('/builder') ? 'var(--kn-text)' : 'var(--kn-text-muted)',
                        fontWeight: isActive('/builder') ? 600 : 500,
                        fontSize: '0.95rem',
                        transition: 'color 0.2s ease'
                    }}
                >
                    Builder
                </Link>
                <Link
                    to="/preview"
                    style={{
                        textDecoration: 'none',
                        color: isActive('/preview') ? 'var(--kn-text)' : 'var(--kn-text-muted)',
                        fontWeight: isActive('/preview') ? 600 : 500,
                        fontSize: '0.95rem',
                        transition: 'color 0.2s ease'
                    }}
                >
                    Preview
                </Link>
                <Link
                    to="/proof"
                    style={{
                        textDecoration: 'none',
                        color: isActive('/proof') ? 'var(--kn-text)' : 'var(--kn-text-muted)',
                        fontWeight: isActive('/proof') ? 600 : 500,
                        fontSize: '0.95rem',
                        transition: 'color 0.2s ease'
                    }}
                >
                    Proof
                </Link>
            </div>
            <div className="kn-navbar-actions">
                <Link
                    to="/builder"
                    style={{
                        textDecoration: 'none',
                        backgroundColor: 'var(--kn-text)',
                        color: '#fff',
                        padding: '8px 16px',
                        borderRadius: '999px',
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        transition: 'opacity 0.2s ease'
                    }}
                >
                    Get Started
                </Link>
            </div>
        </nav>
    );
}

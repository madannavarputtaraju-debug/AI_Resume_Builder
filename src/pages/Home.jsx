import { Link } from 'react-router-dom';

export default function Home() {
    return (
        <div className="kn-page-content" style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            minHeight: 'calc(100vh - var(--kn-topbar-height))', 
            textAlign: 'center',
            background: 'linear-gradient(to bottom, #ffffff, #fafafa)',
            padding: 'var(--kn-space-5)'
        }}>
            <div style={{
                display: 'inline-block',
                padding: '6px 12px',
                borderRadius: '999px',
                backgroundColor: '#f4f4f5',
                color: '#52525b',
                fontSize: '0.875rem',
                fontWeight: 500,
                marginBottom: 'var(--kn-space-4)',
                border: '1px solid #e4e4e7'
            }}>
                ✨ AI Resume Builder 2.0 is here
            </div>
            
            <h1 style={{ 
                fontSize: 'var(--kn-heading-size-1)', 
                fontWeight: 800, 
                marginBottom: 'var(--kn-space-3)', 
                letterSpacing: 'var(--kn-letter-spacing-tight)',
                lineHeight: 'var(--kn-line-height-tight)',
                color: 'var(--kn-text)',
                maxWidth: '800px'
            }}>
                Build a Resume That <br/>
                <span style={{ color: '#a1a1aa' }}>Gets Read.</span>
            </h1>
            
            <p style={{ 
                fontSize: '1.25rem', 
                color: 'var(--kn-text-muted)', 
                marginBottom: 'var(--kn-space-5)', 
                maxWidth: '600px',
                lineHeight: '1.6'
            }}>
                Create a professional, ATS-friendly resume in minutes with our minimalistic, AI-powered builder.
            </p>
            
            <div style={{ display: 'flex', gap: '16px' }}>
                <Link
                    to="/builder"
                    className="kn-btn kn-btn-primary"
                    style={{
                        padding: '16px 32px',
                        fontSize: '1.1rem',
                        borderRadius: '999px',
                        textDecoration: 'none',
                        boxShadow: '0 4px 14px 0 rgba(0,0,0,0.1)',
                        transition: 'all 0.2s ease',
                        fontWeight: 600
                    }}
                >
                    Start Building
                </Link>
                <Link
                    to="/preview"
                    className="kn-btn kn-btn-secondary"
                    style={{
                        padding: '16px 32px',
                        fontSize: '1.1rem',
                        borderRadius: '999px',
                        textDecoration: 'none',
                        background: '#ffffff',
                        border: '1px solid var(--kn-border)',
                        color: 'var(--kn-text)',
                        fontWeight: 600,
                        transition: 'all 0.2s ease'
                    }}
                >
                    View Examples
                </Link>
            </div>
        </div>
    );
}

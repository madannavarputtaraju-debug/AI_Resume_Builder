import { useBuildTracker } from '../context/BuildTrackerContext';
import { CheckCircle, Lock, Copy, ExternalLink, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useState, useEffect } from 'react';

const CHECKLIST_ITEMS = [
    "All form sections save to localStorage",
    "Live preview updates in real-time",
    "Template switching preserves data",
    "Color theme persists after refresh",
    "ATS score calculates correctly",
    "Score updates live on edit",
    "Export buttons work (copy/download)",
    "Empty states handled gracefully",
    "Mobile responsive layout works",
    "No console errors on any page"
];

export default function ProofPage() {
    const { steps, completedSteps } = useBuildTracker();

    // --- State: Links & Checklist ---
    const [links, setLinks] = useState(() => {
        const saved = localStorage.getItem('rb_final_submission');
        return saved ? JSON.parse(saved) : { lovable: '', github: '', deploy: '' };
    });

    const [checklist, setChecklist] = useState(() => {
        const saved = localStorage.getItem('rb_checklist');
        return saved ? JSON.parse(saved) : [];
    });

    // --- Persistence ---
    useEffect(() => {
        localStorage.setItem('rb_final_submission', JSON.stringify(links));
    }, [links]);

    useEffect(() => {
        localStorage.setItem('rb_checklist', JSON.stringify(checklist));
    }, [checklist]);

    // --- Handlers ---
    const handleLinkChange = (e) => {
        setLinks(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const toggleChecklist = (item) => {
        setChecklist(prev =>
            prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
        );
    };

    // --- Computation ---
    const allStepsComplete = steps.every(step => completedSteps.includes(step.id));
    const allChecklistPassed = CHECKLIST_ITEMS.every(item => checklist.includes(item));
    // Simple URL validation (checking for length and protocol basics)
    const isValidUrl = (url) => url && (url.startsWith('http://') || url.startsWith('https://'));
    const allLinksProvided = isValidUrl(links.lovable) && isValidUrl(links.github) && isValidUrl(links.deploy);

    // Strict Shipped Status
    const isShipped = allStepsComplete && allChecklistPassed && allLinksProvided;

    const handleCopySubmission = () => {
        const text = `
------------------------------------------
AI Resume Builder — Final Submission

Lovable Project: ${links.lovable}
GitHub Repository: ${links.github}
Live Deployment: ${links.deploy}

Core Capabilities:
- Structured resume builder
- Deterministic ATS scoring
- Template switching
- PDF export with clean formatting
- Persistence + validation checklist
------------------------------------------
`.trim();
        navigator.clipboard.writeText(text);
        alert("Final Submission copied to clipboard!");
    };

    return (
        <div className="kn-page-content">
            <div className="kn-hero">
                <h1>Proof of Work</h1>
                <p>Review your progress and prepare your submission.</p>
            </div>

            {/* A) Step Completion Overview */}
            <div className="kn-card" style={{ marginBottom: '2rem' }}>
                <div className="kn-card-title">A) Step Completion Overview</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                    {steps.map((step, idx) => {
                        const isCompleted = completedSteps.includes(step.id);
                        return (
                            <div key={step.id} style={{
                                padding: '1rem',
                                border: '1px solid var(--kn-border)',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                backgroundColor: isCompleted ? 'var(--kn-bg-subtle)' : 'transparent',
                                opacity: isCompleted ? 1 : 0.6
                            }}>
                                {isCompleted ? <CheckCircle size={20} color="var(--kn-success)" /> : <Lock size={20} color="var(--kn-text-muted)" />}
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--kn-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Step {idx + 1}</div>
                                    <div style={{ fontWeight: 500 }}>{step.label}</div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* B) Manual Checklist */}
            <div className="kn-card" style={{ marginBottom: '2rem' }}>
                <div className="kn-card-title">B) Test Checklist (Required)</div>
                <p style={{ fontSize: '0.9rem', color: 'var(--kn-text-muted)', marginBottom: '1rem' }}>Verify each item manually before shipping.</p>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {CHECKLIST_ITEMS.map((item, idx) => (
                        <label key={idx} style={{
                            display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer',
                            padding: '8px 12px', borderRadius: '6px',
                            backgroundColor: checklist.includes(item) ? 'var(--kn-bg-subtle)' : 'transparent',
                            border: checklist.includes(item) ? '1px solid var(--kn-border)' : '1px solid transparent',
                            transition: 'all 0.2s'
                        }}>
                            <input
                                type="checkbox"
                                checked={checklist.includes(item)}
                                onChange={() => toggleChecklist(item)}
                                style={{ width: '18px', height: '18px', accentColor: 'var(--kn-success)', cursor: 'pointer' }}
                            />
                            <span style={{
                                fontSize: '0.95rem',
                                color: checklist.includes(item) ? 'var(--kn-text)' : 'var(--kn-text-muted)',
                                textDecoration: checklist.includes(item) ? 'none' : 'none'
                            }}>
                                {item}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* C) Artifact Collection */}
            <div className="kn-card" style={{ marginBottom: '2rem' }}>
                <div className="kn-card-title">C) Artifact Collection</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '600px', marginTop: '1rem' }}>
                    <div>
                        <label className="kn-label">Lovable Project Link <span style={{ color: 'red' }}>*</span></label>
                        <input
                            type="url" name="lovable" className="kn-input"
                            placeholder="https://lovable.dev/..."
                            value={links.lovable} onChange={handleLinkChange}
                            style={{ width: '100%' }}
                        />
                    </div>
                    <div>
                        <label className="kn-label">GitHub Repository Link <span style={{ color: 'red' }}>*</span></label>
                        <input
                            type="url" name="github" className="kn-input"
                            placeholder="https://github.com/..."
                            value={links.github} onChange={handleLinkChange}
                            style={{ width: '100%' }}
                        />
                    </div>
                    <div>
                        <label className="kn-label">Deployed Application URL <span style={{ color: 'red' }}>*</span></label>
                        <input
                            type="url" name="deploy" className="kn-input"
                            placeholder="https://..."
                            value={links.deploy} onChange={handleLinkChange}
                            style={{ width: '100%' }}
                        />
                    </div>
                </div>
            </div>

            {/* Final Status */}
            <div className="kn-card" style={{
                border: isShipped ? '2px solid var(--kn-success)' : '1px solid var(--kn-border)',
                backgroundColor: isShipped ? 'rgba(34, 197, 94, 0.05)' : 'var(--kn-bg)'
            }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', justifyContent: 'space-between' }}>

                    {/* Status Badge Group */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--kn-text-muted)', fontWeight: 600, marginRight: '0.5rem' }}>Project Status:</div>

                        <div style={{
                            padding: '6px 16px', borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem',
                            backgroundColor: isShipped ? 'var(--kn-success)' : 'var(--kn-bg-subtle)',
                            color: isShipped ? 'white' : 'var(--kn-text-muted)',
                            display: 'flex', alignItems: 'center', gap: '6px',
                            border: isShipped ? 'none' : '1px solid var(--kn-border)'
                        }}>
                            {isShipped ? <ShieldCheck size={16} /> : <Lock size={16} />}
                            {isShipped ? 'SHIPPED' : 'In Progress'}
                        </div>

                        {isShipped && (
                            <span style={{ color: 'var(--kn-success)', fontWeight: 600, fontSize: '1rem', letterSpacing: '-0.02em' }}>
                                Project 3 Shipped Successfully.
                            </span>
                        )}
                    </div>

                    {/* Action Button */}
                    <div style={{ opacity: isShipped ? 1 : 0.5, pointerEvents: isShipped ? 'auto' : 'none' }}>
                        <button onClick={handleCopySubmission} className="kn-btn kn-btn--primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Copy size={16} /> Copy Final Submission
                        </button>
                    </div>
                </div>

                {!isShipped && (
                    <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--kn-border)' }}>
                        <div style={{ fontSize: '0.85rem', color: 'var(--kn-text-muted)', marginBottom: '0.5rem' }}>Remaining Requirements:</div>
                        <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '0.9rem', color: 'var(--kn-text-muted)' }}>
                            <li style={{ color: allStepsComplete ? 'var(--kn-success)' : 'inherit', marginBottom: '4px' }}>
                                {allStepsComplete ? '✓' : '○'} Complete all 8 build steps
                            </li>
                            <li style={{ color: allChecklistPassed ? 'var(--kn-success)' : 'inherit', marginBottom: '4px' }}>
                                {allChecklistPassed ? '✓' : '○'} Pass all 10 checklist tests
                            </li>
                            <li style={{ color: allLinksProvided ? 'var(--kn-success)' : 'inherit' }}>
                                {allLinksProvided ? '✓' : '○'} Provide all 3 artifact links
                            </li>
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}

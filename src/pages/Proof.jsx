import { useState } from 'react';

export default function Proof() {
    const [executionLink, setExecutionLink] = useState('');

    const handleCopy = () => {
        if (!executionLink) {
            alert("Please enter an execution link first.");
            return;
        }
        navigator.clipboard.writeText(`Execution Link: ${executionLink}`);
        alert("Execution Link copied to clipboard!");
    };

    return (
        <div className="kn-page-content" style={{ padding: 'var(--kn-space-5)', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', textAlign: 'center' }}>
            <div className="kn-card" style={{ maxWidth: '500px', width: '100%', padding: 'var(--kn-space-6)' }}>
                <h1>Proof of Work</h1>
                <p style={{ color: 'var(--kn-text-muted)', marginBottom: 'var(--kn-space-4)' }}>
                    Submit your execution link here.
                </p>

                <div style={{ marginBottom: 'var(--kn-space-4)' }}>
                    <input
                        type="text"
                        placeholder="https://..."
                        className="kn-input"
                        style={{ width: '100%', marginBottom: '10px' }}
                        value={executionLink}
                        onChange={(e) => setExecutionLink(e.target.value)}
                    />
                    <button onClick={handleCopy} className="kn-btn kn-btn--primary" style={{ width: '100%' }}>
                        Copy Execution Link
                    </button>
                </div>

                <div style={{ padding: 'var(--kn-space-4)', backgroundColor: 'var(--kn-bg-subtle)', borderRadius: 'var(--kn-radius)', border: '1px dashed var(--kn-border)' }}>
                    Artifacts Placeholder
                </div>
            </div>
        </div>
    );
}

import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useBuildTracker } from '../context/BuildTrackerContext';
import { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle, Image as ImageIcon, Copy, Lock } from 'lucide-react';

export default function Layout() {
    const {
        currentStepId,
        setCurrentStepId,
        steps,
        artifacts,
        updateArtifact,
        markStepComplete,
        isStepLocked,
        completedSteps
    } = useBuildTracker();

    const location = useLocation();
    const navigate = useNavigate();

    // Sync URL with context
    useEffect(() => {
        const step = steps.find(s => s.path === location.pathname);
        if (step) {
            setCurrentStepId(step.id);
        }
    }, [location, steps, setCurrentStepId]);

    const currentStepIndex = steps.findIndex(s => s.id === currentStepId);
    const currentStep = steps[currentStepIndex];

    const [promptText, setPromptText] = useState('');

    // Load existing artifact into prompt text when step changes
    useEffect(() => {
        if (currentStep) {
            setPromptText(artifacts[currentStep.id] || '');
        }
    }, [currentStep, artifacts]);

    const handleCopy = () => {
        navigator.clipboard.writeText(promptText);
        // Optional: show toast
    };

    const handleItWorked = () => {
        if (currentStep) {
            updateArtifact(currentStep.id, promptText);
            markStepComplete(currentStep.id);

            // Navigate to next step if available
            const nextStep = steps[currentStepIndex + 1];
            if (nextStep) {
                navigate(nextStep.path);
            } else {
                navigate('/rb/proof');
            }
        }
    };

    const handleError = () => {
        // Logic for error logging or guidance could go here
        alert("Please refine your prompt in Lovable and try again.");
    };

    return (
        <div className="kn-page">
            {/* Top Bar */}
            <header className="kn-topbar">
                <div className="kn-topbar-left">AI Resume Builder</div>
                <div className="kn-topbar-center">
                    {currentStep ? `Project 3 — Step ${currentStepIndex + 1} of ${steps.length}` : 'Project 3'}
                </div>
                <div className="kn-topbar-right">
                    <span className={`kn-badge ${completedSteps.includes(currentStep?.id) ? 'kn-badge--success' : 'kn-badge--neutral'}`}>
                        {completedSteps.includes(currentStep?.id) ? 'Completed' : 'In Progress'}
                    </span>
                </div>
            </header>

            <div className="kn-layout-split">
                {/* Main Workspace (70%) */}
                <main className="kn-main kn-main--split-left">
                    {/* Step Navigation Rail for easy switching */}
                    <div className="kn-step-rail">
                        {steps.map((step, idx) => {
                            const locked = isStepLocked(step.id);
                            const active = step.id === currentStepId;
                            const completed = completedSteps.includes(step.id);

                            return (
                                <div
                                    key={step.id}
                                    className={`kn-step-item ${active ? 'active' : ''} ${locked ? 'locked' : ''} ${completed ? 'completed' : ''}`}
                                    onClick={() => !locked && navigate(step.path)}
                                    title={step.label}
                                >
                                    {locked ? <Lock size={16} /> : (idx + 1).toString().padStart(2, '0')}
                                </div>
                            );
                        })}
                    </div>

                    <div className="kn-content-wrapper">
                        <Outlet />
                    </div>
                </main>

                {/* Build Panel (30%) */}
                <aside className="kn-panel kn-panel--split-right">
                    <div className="kn-panel-header">
                        <h3>Build Instruction</h3>
                    </div>

                    <div className="kn-panel-content">
                        <label className="kn-label">Copy This Into Lovable</label>
                        <div className="kn-textarea-wrapper">
                            <textarea
                                className="kn-textarea"
                                value={promptText}
                                onChange={(e) => setPromptText(e.target.value)}
                                placeholder="Enter your prompt here..."
                            />
                            <button className="kn-btn-icon-copy" onClick={handleCopy} title="Copy to clipboard">
                                <Copy size={16} />
                            </button>
                        </div>

                        <div className="kn-actions-stack">
                            <a
                                href="https://lovable.dev"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="kn-btn kn-btn--primary kn-btn--block"
                            >
                                Build in Lovable ↗
                            </a>

                            <div className="kn-status-actions">
                                <button className="kn-btn kn-btn--success" onClick={handleItWorked}>
                                    <CheckCircle size={16} /> It Worked
                                </button>
                                <button className="kn-btn kn-btn--danger" onClick={handleError}>
                                    <AlertCircle size={16} /> Error
                                </button>
                                <button className="kn-btn kn-btn--secondary">
                                    <ImageIcon size={16} /> Add Screenshot
                                </button>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}

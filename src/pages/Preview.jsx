import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Copy, AlertTriangle, X } from 'lucide-react';
import { calculateScore } from '../utils/scoring';

export default function Preview() {
    const [formData, setFormData] = useState(null);
    const [showWarning, setShowWarning] = useState(true);
    const [ats, setAts] = useState({ score: 0, level: '', color: '', suggestions: [] });

    useEffect(() => {
        try {
            const savedData = localStorage.getItem('resumeBuilderData');
            if (savedData) {
                let parsed = JSON.parse(savedData);
                // Basic migration check for preview
                if (typeof parsed.skills === 'string') {
                    const oldSkills = parsed.skills.split(',').map(s => s.trim()).filter(Boolean);
                    parsed.skills = { technical: oldSkills, soft: [], tools: [] };
                }
                if (!parsed.themeColor) parsed.themeColor = '#008080';
                setFormData(parsed);
                setAts(calculateScore(parsed));
            }
        } catch (e) {
            console.error("Failed to parse resume data for preview", e);
        }
    }, []);

    // ... (rest of render logic)


    if (!formData) {
        return (
            <div className="kn-page-content" style={{ padding: 'var(--kn-space-5)', textAlign: 'center', marginTop: '50px' }}>
                <h2>No Resume Data Found</h2>
                <p>Go to the <Link to="/builder">Builder</Link> to create your resume.</p>
            </div>
        );
    }

    // Validation logic
    const isNameMissing = !formData.personal?.name;
    const isExperienceMissing = (formData.experience?.length || 0) === 0 && (formData.projects?.length || 0) === 0;
    const isIncomplete = isNameMissing || isExperienceMissing;

    const handlePrint = () => window.print();
    const handleCopyText = () => {
        const lines = [
            formData.personal.name,
            [formData.personal.email, formData.personal.phone, formData.personal.location].filter(Boolean).join(' | '),
            formData.links.linkedin ? `LinkedIn: ${formData.links.linkedin}` : '',
            formData.links.github ? `GitHub: ${formData.links.github}` : '',
            '',
            'SUMMARY',
            formData.summary,
            '',
            'SKILLS',
            formData.skills.technical?.length > 0 ? `Technical: ${formData.skills.technical.join(', ')}` : '',
            formData.skills.tools?.length > 0 ? `Tools: ${formData.skills.tools.join(', ')}` : '',
            formData.skills.soft?.length > 0 ? `Soft Skills: ${formData.skills.soft.join(', ')}` : '',
            '',
            'EXPERIENCE',
            ...formData.experience.map(exp => `${exp.role} at ${exp.company} (${exp.duration})\n${exp.description}\n`),
            '',
            'PROJECTS',
            ...formData.projects.map(proj => {
                const parts = [proj.title];
                if (proj.techStack?.length) parts.push(`[${proj.techStack.join(', ')}]`);
                if (proj.liveUrl) parts.push(`Live: ${proj.liveUrl}`);
                if (proj.githubUrl) parts.push(`Code: ${proj.githubUrl}`);
                return `${parts.join(' - ')}\n${proj.description}\n`;
            }),
            '',
            'EDUCATION',
            ...formData.education.map(edu => `${edu.degree}, ${edu.school} (${edu.year})`)
        ].filter(line => line !== '').join('\n');

        navigator.clipboard.writeText(lines);
        alert("Resume copied to clipboard as text!");
    };

    // --- RENDER HELPERS ---

    // Resume Rendering (Synced with Builder.jsx)
    const renderResumeContent = () => {
        const { themeColor, template } = formData;

        const Badge = ({ children, outline }) => (
            <span style={{
                display: 'inline-block', padding: '2px 8px', borderRadius: '12px',
                background: outline ? 'transparent' : '#eee', fontSize: '0.75rem',
                marginRight: '4px', marginBottom: '4px',
                border: outline ? `1px solid ${themeColor}` : '1px solid #ddd',
                color: outline ? themeColor : '#333'
            }}>{children}</span>
        );

        const ProjectCard = ({ project }) => (
            <div style={{ marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px dashed #eee' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <strong style={{ fontSize: '0.95rem', color: template === 'minimal' ? '#000' : themeColor }}>{project.title}</strong>
                    <div style={{ display: 'flex', gap: '8px', fontSize: '0.8rem' }}>
                        {project.liveUrl && <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>Live <ExternalLink size={10} /></span>}
                        {project.githubUrl && <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>Code <Github size={10} /></span>}
                    </div>
                </div>
                <div style={{ fontSize: '0.85rem', whiteSpace: 'pre-line', margin: '4px 0' }}>{project.description}</div>
                {project.techStack && project.techStack.length > 0 && (
                    <div style={{ marginTop: '4px' }}>
                        {project.techStack.map(t => <Badge key={t} outline={template === 'minimal'}>{t}</Badge>)}
                    </div>
                )}
            </div>
        );

        // --- TEMPLATE LAYOUTS ---

        if (template === 'modern') {
            // Modern: 2-Column Layout
            return (
                <div className="resume-sheet" style={{
                    display: 'flex', height: '100%', fontFamily: 'Arial, sans-serif',
                    background: 'white', overflow: 'hidden', minHeight: '297mm',
                    width: '210mm', padding: 0, boxShadow: '0 10px 15px rgba(0,0,0,0.1)'
                }}>
                    {/* Sidebar */}
                    <div style={{ width: '30%', backgroundColor: themeColor, color: 'white', padding: '20mm 15px', boxSizing: 'border-box' }}>
                        <div style={{ marginBottom: '30px' }}>
                            <h2 style={{ fontSize: '1.4rem', margin: 0, fontWeight: 700 }}>{formData.personal.name}</h2>
                            <div style={{ fontSize: '0.8rem', marginTop: '10px', opacity: 0.9 }}>
                                <div>{formData.personal.location}</div>
                                <div>{formData.personal.email}</div>
                                <div>{formData.personal.phone}</div>
                            </div>
                        </div>

                        {/* Sidebar Skills */}
                        <div style={{ marginBottom: '20px' }}>
                            <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '4px', marginBottom: '8px' }}>SKILLS</h4>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {[...formData.skills.technical, ...formData.skills.tools, ...formData.skills.soft].map((s, i) => (
                                    <span key={i} style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.2)', padding: '2px 6px', borderRadius: '4px' }}>{s}</span>
                                ))}
                            </div>
                        </div>

                        {/* Sidebar Links */}
                        {(formData.links.github || formData.links.linkedin) && (
                            <div>
                                <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '4px', marginBottom: '8px' }}>LINKS</h4>
                                {formData.links.linkedin && <div style={{ fontSize: '0.75rem', marginBottom: '4px' }}>LinkedIn</div>}
                                {formData.links.github && <div style={{ fontSize: '0.75rem' }}>GitHub</div>}
                            </div>
                        )}

                        {/* Education in sidebar for Modern */}
                        {formData.education.length > 0 && (
                            <div style={{ marginTop: '20px' }}>
                                <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '4px', marginBottom: '8px' }}>EDUCATION</h4>
                                {formData.education.map((edu, i) => (
                                    <div key={i} style={{ marginBottom: '8px', fontSize: '0.75rem' }}>
                                        <div style={{ fontWeight: 700 }}>{edu.degree}</div>
                                        <div>{edu.school}, {edu.year}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Main Content */}
                    <div style={{ width: '70%', padding: '20mm', backgroundColor: 'white', boxSizing: 'border-box' }}>
                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ textTransform: 'uppercase', color: themeColor, fontSize: '1rem', borderBottom: `2px solid ${themeColor}`, marginBottom: '8px' }}>Summary</h3>
                            <p style={{ fontSize: '0.85rem' }}>{formData.summary}</p>
                        </div>

                        {formData.experience.length > 0 && (
                            <div style={{ marginBottom: '20px' }}>
                                <h3 style={{ textTransform: 'uppercase', color: themeColor, fontSize: '1rem', borderBottom: `2px solid ${themeColor}`, marginBottom: '8px' }}>Experience</h3>
                                {formData.experience.map((exp, i) => (
                                    <div key={i} style={{ marginBottom: '12px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.9rem' }}>
                                            <span>{exp.company}</span>
                                            <span>{exp.duration}</span>
                                        </div>
                                        <div style={{ fontStyle: 'italic', marginBottom: '4px', fontSize: '0.85rem' }}>{exp.role}</div>
                                        <div style={{ fontSize: '0.85rem', whiteSpace: 'pre-line' }}>{exp.description}</div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div>
                            <h3 style={{ textTransform: 'uppercase', color: themeColor, fontSize: '1rem', borderBottom: `2px solid ${themeColor}`, marginBottom: '8px' }}>Projects</h3>
                            {formData.projects.map((p, i) => <ProjectCard key={i} project={p} />)}
                        </div>
                    </div>
                </div>
            );
        }

        // Classic & Minimal (Single Column with variations)
        const isMinimal = template === 'minimal';
        const fontFamily = isMinimal ? 'Verdana, sans-serif' : 'Georgia, serif';
        const headerStyle = isMinimal
            ? { fontSize: '1rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px', color: themeColor }
            : { fontSize: '1.1rem', fontWeight: 700, textTransform: 'uppercase', borderBottom: `1px solid ${themeColor}`, marginBottom: '10px', color: themeColor };

        return (
            <div className="resume-sheet" style={{
                padding: '20mm', background: 'white', minHeight: '297mm', width: '210mm',
                fontFamily: fontFamily, boxShadow: '0 10px 15px rgba(0,0,0,0.1)', boxSizing: 'border-box'
            }}>
                <div style={{ textAlign: isMinimal ? 'left' : 'center', marginBottom: '25px' }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: isMinimal ? 300 : 700, margin: 0, color: isMinimal ? '#000' : themeColor, textTransform: 'uppercase' }}>{formData.personal.name || 'Your Name'}</h1>
                    <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '8px' }}>
                        {[formData.personal.location, formData.personal.email, formData.personal.phone].filter(Boolean).join(' • ')}
                    </p>
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <h3 style={headerStyle}>Summary</h3>
                    <p style={{ fontSize: '0.9rem' }}>{formData.summary}</p>
                </div>

                {/* For Classic/Minimal, Skills are main column */}
                <div style={{ marginBottom: '20px' }}>
                    <h3 style={headerStyle}>Skills</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {[...formData.skills.technical, ...formData.skills.tools, ...formData.skills.soft].map((s, i) => <Badge key={i} outline={isMinimal}>{s}</Badge>)}
                    </div>
                </div>

                {formData.experience.length > 0 && (
                    <div style={{ marginBottom: '20px' }}>
                        <h3 style={headerStyle}>Experience</h3>
                        {formData.experience.map((exp, i) => (
                            <div key={i} style={{ marginBottom: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.95rem' }}>
                                    <span>{exp.company}</span>
                                    <span>{exp.duration}</span>
                                </div>
                                <div style={{ fontStyle: 'italic', marginBottom: '4px', fontSize: '0.9rem' }}>{exp.role}</div>
                                <div style={{ fontSize: '0.9rem', whiteSpace: 'pre-line' }}>{exp.description}</div>
                            </div>
                        ))}
                    </div>
                )}

                <div>
                    <h3 style={headerStyle}>Projects</h3>
                    {formData.projects.map((p, i) => <ProjectCard key={i} project={p} />)}
                </div>

                {formData.education.length > 0 && (
                    <div style={{ marginTop: '20px' }}>
                        <h3 style={headerStyle}>Education</h3>
                        {formData.education.map((edu, i) => (
                            <div key={i} style={{ marginBottom: '8px', fontSize: '0.9rem' }}>
                                <strong>{edu.school}</strong>, {edu.degree} ({edu.year})
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="kn-page-content" style={{ padding: 'var(--kn-space-5)', backgroundColor: '#f4f4f5', minHeight: 'calc(100vh - var(--kn-topbar-height))', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

            {isIncomplete && showWarning && (
                <div className="kn-validation-warning" style={{
                    position: 'fixed', top: '80px', left: '50%', transform: 'translateX(-50%)',
                    background: '#FEF2F2', color: '#991B1B', padding: '12px 24px', borderRadius: '999px', zIndex: 1000, display: 'flex', alignItems: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', border: '1px solid #F87171'
                }}>
                    <AlertTriangle size={18} style={{ display: 'inline', marginRight: '8px' }} />
                    <span style={{ fontWeight: 500, fontSize: '0.95rem' }}>Your resume is missing important fields (like Name or Experience).</span>
                    <button onClick={() => setShowWarning(false)} style={{ marginLeft: '16px', border: 'none', background: 'none', cursor: 'pointer', color: '#991B1B', display: 'flex' }}><X size={18} /></button>
                </div>
            )}

            {/* ATS Score Panel - Hidden on Print */}
            <div className="no-print" style={{ width: '100%', maxWidth: '210mm', marginBottom: '32px', background: 'white', padding: '32px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', display: 'flex', gap: '32px', alignItems: 'center', border: '1px solid var(--kn-border)' }}>
                <div style={{ position: 'relative', width: '100px', height: '100px', flexShrink: 0 }}>
                    <svg width="100" height="100" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="#f4f4f5" strokeWidth="10" />
                        <circle cx="50" cy="50" r="45" fill="none" stroke={ats.color} strokeWidth="10"
                            strokeDasharray={`${ats.score * 2.83} 283`} strokeDashoffset="0" transform="rotate(-90 50 50)" style={{ transition: 'stroke-dasharray 1s cubic-bezier(0.4, 0, 0.2, 1)' }}
                        />
                    </svg>
                    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--kn-text)', lineHeight: 1 }}>{ats.score}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--kn-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '1px', marginTop: '2px' }}>Score</span>
                    </div>
                </div>
                <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 12px 0', color: ats.color, fontSize: '1.25rem', fontWeight: 700 }}>{ats.level}</h3>
                    {ats.suggestions.length > 0 ? (
                        <div style={{ background: '#fafafa', padding: '16px', borderRadius: '12px', border: '1px solid #e4e4e7' }}>
                            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.9rem', color: '#52525b', lineHeight: '1.6' }}>
                                {ats.suggestions.slice(0, 3).map((s, i) => <li key={i} style={{ marginBottom: '6px' }}>{s}</li>)}
                                {ats.suggestions.length > 3 && <li style={{ fontWeight: 500, color: 'var(--kn-text)' }}>+ {ats.suggestions.length - 3} more tips available in builder</li>}
                            </ul>
                        </div>
                    ) : (
                        <p style={{ margin: 0, color: '#10B981', fontSize: '1rem', fontWeight: 500, background: '#ECFDF5', padding: '12px 16px', borderRadius: '8px', border: '1px solid #A7F3D0' }}>✨ Outstanding job! Your resume is highly optimized for ATS systems.</p>
                    )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignSelf: 'stretch', justifyContent: 'center', paddingLeft: '24px', borderLeft: '1px solid var(--kn-border)' }}>
                    <button onClick={handlePrint} className="kn-btn kn-btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '999px', fontSize: '0.9rem', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}><Printer size={16} /> Print PDF</button>
                    <button onClick={handleCopyText} className="kn-btn kn-btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '999px', fontSize: '0.9rem', background: 'white', border: '1px solid var(--kn-border)' }}><Copy size={16} /> Copy Raw Text</button>
                </div>
            </div>

            {renderResumeContent()}
        </div>
    );
}

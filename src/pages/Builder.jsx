import { useState, useEffect } from 'react';
import { AlertCircle, Plus, Trash2, X, Github, ExternalLink, Sparkles, ChevronDown, ChevronUp, Download, Check } from 'lucide-react';
import { calculateScore } from '../utils/scoring';

// --- Internal Components ---

const TagInput = ({ tags = [], onAdd, onRemove, placeholder, maxTags = 15 }) => {
    const [input, setInput] = useState('');

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const val = input.trim();
            if (val && !tags.includes(val) && tags.length < maxTags) {
                onAdd(val);
                setInput('');
            }
        }
    };

    return (
        <div className="kn-tag-input-container" style={{ border: '1px solid var(--kn-border)', borderRadius: 'var(--kn-radius)', padding: '8px', background: 'var(--kn-bg)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                {tags.map((tag, i) => (
                    <span key={i} style={{
                        background: 'var(--kn-bg-subtle)',
                        padding: '4px 8px',
                        borderRadius: '16px',
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        border: '1px solid var(--kn-border)'
                    }}>
                        {tag}
                        <button onClick={() => onRemove(tag)} style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer', display: 'flex' }}>
                            <X size={12} className="kn-text-muted" />
                        </button>
                    </span>
                ))}
            </div>
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={tags.length < maxTags ? placeholder : "Max tags reached"}
                disabled={tags.length >= maxTags}
                className="kn-input"
                style={{ border: 'none', padding: '4px', width: '100%', outline: 'none', boxShadow: 'none' }}
            />
            <small style={{ color: 'var(--kn-text-muted)', display: 'block', marginTop: '4px' }}>Press Enter to add</small>
        </div>
    );
};

export default function Builder() {
    // 1. Initialize & Migrate State
    const [formData, setFormData] = useState(() => {
        const defaultData = {
            template: 'classic',
            themeColor: '#008080', // Default Teal
            personal: { name: '', email: '', phone: '', location: '' },
            summary: '',
            education: [],
            experience: [],
            projects: [],
            skills: { technical: [], soft: [], tools: [] },
            links: { github: '', linkedin: '' }
        };

        try {
            const savedData = localStorage.getItem('resumeBuilderData');
            if (savedData) {
                const parsed = JSON.parse(savedData);

                // MIGRATION: Ensure themeColor exists
                if (!parsed.themeColor) parsed.themeColor = '#008080';

                // MIGRATION: Skills (string -> object)
                if (typeof parsed.skills === 'string') {
                    const oldSkills = parsed.skills.split(',').map(s => s.trim()).filter(Boolean);
                    parsed.skills = { technical: oldSkills, soft: [], tools: [] };
                }

                // MIGRATION: Projects
                if (Array.isArray(parsed?.projects)) {
                    parsed.projects = parsed.projects.map(p => ({
                        ...p,
                        techStack: Array.isArray(p.techStack) ? p.techStack : [],
                        liveUrl: p.liveUrl || '',
                        githubUrl: p.githubUrl || ''
                    }));
                }

                return { ...defaultData, ...parsed };
            }
            return defaultData;
        } catch (e) {
            console.error("Failed to parse resume data", e);
            return defaultData;
        }
    });

    const [atsResult, setAtsResult] = useState({ score: 0, level: 'Needs Work', color: '#ef4444', suggestions: [] });
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [expandedProject, setExpandedProject] = useState(null);

    // Color Options
    const colors = [
        { name: 'Teal', value: '#008080' },
        { name: 'Navy', value: '#243b55' },
        { name: 'Burgundy', value: '#800020' },
        { name: 'Forest', value: '#228B22' },
        { name: 'Charcoal', value: '#36454F' }
    ];

    // Autosave & Score
    useEffect(() => {
        localStorage.setItem('resumeBuilderData', JSON.stringify(formData));
        setAtsResult(calculateScore(formData));
    }, [formData]);

    // --- Actions ---

    const handleSimpleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    const handleNestedChange = (section, e) => setFormData(prev => ({ ...prev, [section]: { ...prev[section], [e.target.name]: e.target.value } }));

    // Arrays
    const addItem = (section, item) => setFormData(prev => ({ ...prev, [section]: [...prev[section], item] }));
    const updateItem = (section, idx, field, val) => {
        const next = [...formData[section]];
        next[idx] = { ...next[idx], [field]: val };
        setFormData(prev => ({ ...prev, [section]: next }));
    };
    const removeItem = (section, idx) => {
        const next = [...formData[section]];
        next.splice(idx, 1);
        setFormData(prev => ({ ...prev, [section]: next }));
    };

    // Skills
    const addSkill = (category, tag) => setFormData(prev => ({ ...prev, skills: { ...prev.skills, [category]: [...prev.skills[category], tag] } }));
    const removeSkill = (category, tag) => setFormData(prev => ({ ...prev, skills: { ...prev.skills, [category]: prev.skills[category].filter(t => t !== tag) } }));

    const handleSuggestSkills = () => {
        setIsSuggesting(true);
        setTimeout(() => {
            const suggestions = {
                technical: ["TypeScript", "React", "Node.js", "PostgreSQL", "GraphQL"],
                soft: ["Team Leadership", "Problem Solving"],
                tools: ["Git", "Docker", "AWS"]
            };
            setFormData(prev => {
                const newSkills = { ...prev.skills };
                Object.keys(suggestions).forEach(cat => {
                    const current = new Set(newSkills[cat] || []);
                    suggestions[cat].forEach(s => current.add(s));
                    newSkills[cat] = Array.from(current);
                });
                return { ...prev, skills: newSkills };
            });
            setIsSuggesting(false);
        }, 1000);
    };

    // Projects
    const updateProjectTag = (idx, tag) => {
        const next = [...formData.projects];
        next[idx].techStack = [...(next[idx].techStack || []), tag];
        setFormData(prev => ({ ...prev, projects: next }));
    };
    const removeProjectTag = (idx, tag) => {
        const next = [...formData.projects];
        next[idx].techStack = next[idx].techStack.filter(t => t !== tag);
        setFormData(prev => ({ ...prev, projects: next }));
    };

    const getBulletGuidance = (text) => {
        if (!text) return null;
        const feedback = [];
        const actionVerbs = /^(Built|Developed|Designed|Implemented|Led|Improved|Created|Optimized|Automated)/i;
        const numbers = /(\d+|%|k|M)/i;
        if (!actionVerbs.test(text.trim())) feedback.push("Start with action verb.");
        if (!numbers.test(text)) feedback.push("Add numbers.");

        if (feedback.length > 0) {
            return (
                <div style={{ fontSize: '0.75rem', color: 'var(--kn-text-muted)', marginTop: '4px', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={10} color="var(--kn-warning)" />
                    {feedback.join(" ")}
                </div>
            );
        }
        return null;
    };

    const handleDownloadMock = () => {
        alert("PDF export ready! Check your downloads.");
    };

    // --- Renderers ---

    const renderPreviewContent = (data) => {
        const { themeColor, template } = data;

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
                <div style={{ display: 'flex', height: '100%', fontFamily: 'Arial, sans-serif' }}>
                    {/* Sidebar */}
                    <div style={{ width: '30%', backgroundColor: themeColor, color: 'white', padding: '20px', boxSizing: 'border-box' }}>
                        <div style={{ marginBottom: '30px' }}>
                            <h2 style={{ fontSize: '1.2rem', margin: 0, fontWeight: 700 }}>{data.personal.name}</h2>
                            <div style={{ fontSize: '0.8rem', marginTop: '10px', opacity: 0.9 }}>
                                <div>{data.personal.location}</div>
                                <div>{data.personal.email}</div>
                                <div>{data.personal.phone}</div>
                            </div>
                        </div>

                        {/* Sidebar Skills */}
                        <div style={{ marginBottom: '20px' }}>
                            <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '4px', marginBottom: '8px' }}>SKILLS</h4>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {[...data.skills.technical, ...data.skills.tools, ...data.skills.soft].map((s, i) => (
                                    <span key={i} style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.2)', padding: '2px 6px', borderRadius: '4px' }}>{s}</span>
                                ))}
                            </div>
                        </div>

                        {/* Sidebar Links */}
                        {(data.links.github || data.links.linkedin) && (
                            <div>
                                <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '4px', marginBottom: '8px' }}>LINKS</h4>
                                {data.links.linkedin && <div style={{ fontSize: '0.75rem', marginBottom: '4px' }}>LinkedIn</div>}
                                {data.links.github && <div style={{ fontSize: '0.75rem' }}>GitHub</div>}
                            </div>
                        )}
                    </div>

                    {/* Main Content */}
                    <div style={{ width: '70%', padding: '20px', backgroundColor: 'white' }}>
                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ textTransform: 'uppercase', color: themeColor, fontSize: '1rem', borderBottom: `2px solid ${themeColor}`, marginBottom: '8px' }}>Summary</h3>
                            <p style={{ fontSize: '0.85rem' }}>{data.summary}</p>
                        </div>

                        {data.experience.length > 0 && (
                            <div style={{ marginBottom: '20px' }}>
                                <h3 style={{ textTransform: 'uppercase', color: themeColor, fontSize: '1rem', borderBottom: `2px solid ${themeColor}`, marginBottom: '8px' }}>Experience</h3>
                                {data.experience.map((exp, i) => (
                                    <div key={i} style={{ marginBottom: '10px' }}>
                                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{exp.company}</div>
                                        <div style={{ fontStyle: 'italic', fontSize: '0.8rem' }}>{exp.role} ({exp.duration})</div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div>
                            <h3 style={{ textTransform: 'uppercase', color: themeColor, fontSize: '1rem', borderBottom: `2px solid ${themeColor}`, marginBottom: '8px' }}>Projects</h3>
                            {data.projects.map((p, i) => <ProjectCard key={i} project={p} />)}
                        </div>
                    </div>
                </div>
            );
        }

        // Classic & Minimal (Single Column)
        const isMinimal = template === 'minimal';
        const fontFamily = isMinimal ? 'Verdana, sans-serif' : 'Georgia, serif';
        const headerStyle = isMinimal
            ? { fontSize: '1rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px', color: themeColor }
            : { fontSize: '1.1rem', fontWeight: 700, textTransform: 'uppercase', borderBottom: `1px solid ${themeColor}`, marginBottom: '10px', color: themeColor };

        return (
            <div style={{ padding: '25px', background: 'white', minHeight: '100%', fontFamily: fontFamily }}>
                <div style={{ textAlign: isMinimal ? 'left' : 'center', marginBottom: '25px' }}>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: isMinimal ? 300 : 700, margin: 0, color: isMinimal ? '#000' : themeColor, textTransform: 'uppercase' }}>{data.personal.name || 'Your Name'}</h1>
                    <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '8px' }}>
                        {[data.personal.location, data.personal.email, data.personal.phone].filter(Boolean).join(' • ')}
                    </p>
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <h3 style={headerStyle}>Summary</h3>
                    <p style={{ fontSize: '0.9rem' }}>{data.summary}</p>
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <h3 style={headerStyle}>Skills</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {[...data.skills.technical, ...data.skills.tools, ...data.skills.soft].map((s, i) => <Badge key={i} outline={isMinimal}>{s}</Badge>)}
                    </div>
                </div>

                <div>
                    <h3 style={headerStyle}>Projects</h3>
                    {data.projects.map((p, i) => <ProjectCard key={i} project={p} />)}
                </div>
            </div>
        );
    };


    return (
        <div className="kn-page-content" style={{ display: 'flex', height: 'calc(100vh - var(--kn-topbar-height))', overflow: 'hidden', backgroundColor: '#f4f4f5' }}>

            {/* --- BUILDER COLUMN --- */}
            <div className="kn-builder-form" style={{ flex: '0 0 450px', padding: '32px', overflowY: 'auto', borderRight: '1px solid var(--kn-border)', backgroundColor: '#ffffff', zIndex: 10, boxShadow: '1px 0 10px rgba(0,0,0,0.03)' }}>
                {/* Score */}
                <div className="kn-card" style={{ padding: '20px', marginBottom: '32px', background: '#fafafa', borderRadius: '16px', border: '1px solid var(--kn-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <span style={{ fontWeight: 600, display: 'block', fontSize: '0.85rem', color: 'var(--kn-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ATS Score</span>
                            <span style={{ fontSize: '1.25rem', color: atsResult.color, fontWeight: 700, marginTop: '4px', display: 'block' }}>{atsResult.level}</span>
                        </div>
                        <div style={{ position: 'relative', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', border: `4px solid ${atsResult.color}`, background: 'white' }}>
                            <span style={{ fontWeight: 800, color: atsResult.color, fontSize: '1.2rem' }}>{atsResult.score}</span>
                        </div>
                    </div>
                    {atsResult.suggestions[0] && <div style={{ fontSize: '0.85rem', marginTop: '16px', color: '#52525b', borderTop: '1px solid #e4e4e7', paddingTop: '12px', lineHeight: '1.5' }}>💡 {atsResult.suggestions[0]}</div>}
                </div>

                <h2 style={{ marginBottom: '24px', fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--kn-text)' }}>Resume Editor</h2>

                {/* Personal */}
                <div className="kn-form-section" style={{ marginBottom: '32px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px', color: 'var(--kn-text)' }}>Personal Info</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <input type="text" name="name" value={formData.personal.name} onChange={(e) => handleNestedChange('personal', e)} placeholder="Full Name" className="kn-input" style={{ borderRadius: '8px', padding: '10px 12px' }} />
                        <input type="email" name="email" value={formData.personal.email} onChange={(e) => handleNestedChange('personal', e)} placeholder="Email Address" className="kn-input" style={{ borderRadius: '8px', padding: '10px 12px' }} />
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <input type="text" name="phone" value={formData.personal.phone} onChange={(e) => handleNestedChange('personal', e)} placeholder="Phone Number" className="kn-input" style={{ borderRadius: '8px', padding: '10px 12px' }} />
                            <input type="text" name="location" value={formData.personal.location} onChange={(e) => handleNestedChange('personal', e)} placeholder="City, Country" className="kn-input" style={{ borderRadius: '8px', padding: '10px 12px' }} />
                        </div>
                    </div>
                </div>

                {/* Summary */}
                <div className="kn-form-section" style={{ marginBottom: '32px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px', color: 'var(--kn-text)' }}>Professional Summary</h3>
                    <textarea name="summary" value={formData.summary} onChange={handleSimpleChange} placeholder="Write a brief professional summary..." className="kn-textarea" style={{ width: '100%', height: '120px', borderRadius: '8px', padding: '12px' }} />
                </div>

                {/* Projects */}
                <div className="kn-form-section" style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--kn-text)', margin: 0 }}>Projects</h3>
                        <button onClick={() => addItem('projects', { title: 'New Project', description: '', techStack: [], liveUrl: '', githubUrl: '' })} className="kn-btn kn-btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem', borderRadius: '999px', background: 'white' }}>
                            <Plus size={14} /> Add Project
                        </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {formData.projects.map((proj, idx) => (
                            <div key={idx} style={{ border: '1px solid var(--kn-border)', borderRadius: '12px', padding: '16px', background: '#fafafa', transition: 'all 0.2s ease' }}>
                                <div style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={() => setExpandedProject(expandedProject === idx ? null : idx)}>
                                    <span style={{ fontWeight: 600, color: 'var(--kn-text)' }}>{proj.title || 'Untitled Project'}</span>
                                    {expandedProject === idx ? <ChevronUp size={16} color="var(--kn-text-muted)" /> : <ChevronDown size={16} color="var(--kn-text-muted)" />}
                                </div>
                                {expandedProject === idx && (
                                    <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        <input type="text" value={proj.title} onChange={(e) => updateItem('projects', idx, 'title', e.target.value)} placeholder="Project Title" className="kn-input" style={{ borderRadius: '8px' }} />
                                        <textarea value={proj.description} onChange={(e) => updateItem('projects', idx, 'description', e.target.value)} placeholder="Detailed description of what you built and the impact it had..." className="kn-textarea" style={{ height: '100px', borderRadius: '8px' }} />
                                        {getBulletGuidance(proj.description)}
                                        <div><label className="kn-label" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Tech Stack</label><TagInput tags={proj.techStack || []} onAdd={(t) => updateProjectTag(idx, t)} onRemove={(t) => removeProjectTag(idx, t)} placeholder="e.g. React, Node.js" /></div>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <input type="text" value={proj.liveUrl} onChange={(e) => updateItem('projects', idx, 'liveUrl', e.target.value)} placeholder="Live URL (optional)" className="kn-input" style={{ borderRadius: '8px', fontSize: '0.85rem' }} />
                                            <input type="text" value={proj.githubUrl} onChange={(e) => updateItem('projects', idx, 'githubUrl', e.target.value)} placeholder="GitHub URL (optional)" className="kn-input" style={{ borderRadius: '8px', fontSize: '0.85rem' }} />
                                        </div>
                                        <button onClick={(e) => { e.stopPropagation(); removeItem('projects', idx); }} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', alignSelf: 'flex-start', marginTop: '8px', fontWeight: 500 }}><Trash2 size={14} /> Remove Project</button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Experience */}
                <div className="kn-form-section" style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--kn-text)', margin: 0 }}>Experience</h3>
                        <button onClick={() => addItem('experience', { company: '', role: '', duration: '', description: '' })} className="kn-btn kn-btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem', borderRadius: '999px', background: 'white' }}>
                            <Plus size={14} /> Add Role
                        </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {formData.experience.map((exp, idx) => (
                            <div key={idx} style={{ border: '1px solid var(--kn-border)', borderRadius: '12px', padding: '16px', background: '#fafafa' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <input value={exp.company} onChange={(e) => updateItem('experience', idx, 'company', e.target.value)} placeholder="Company" className="kn-input" style={{ borderRadius: '8px', flex: 1 }} />
                                        <input value={exp.role} onChange={(e) => updateItem('experience', idx, 'role', e.target.value)} placeholder="Job Title" className="kn-input" style={{ borderRadius: '8px', flex: 1 }} />
                                    </div>
                                    <input value={exp.duration} onChange={(e) => updateItem('experience', idx, 'duration', e.target.value)} placeholder="e.g. Jan 2022 - Present" className="kn-input" style={{ borderRadius: '8px' }} />
                                    <textarea value={exp.description} onChange={(e) => updateItem('experience', idx, 'description', e.target.value)} placeholder="Describe your achievements..." className="kn-textarea" style={{ height: '80px', borderRadius: '8px' }} />
                                    <button onClick={() => removeItem('experience', idx)} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', alignSelf: 'flex-start', fontWeight: 500 }}><Trash2 size={14} /> Remove Role</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Skills */}
                <div className="kn-form-section" style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--kn-text)', margin: 0 }}>Skills</h3>
                        <button onClick={handleSuggestSkills} disabled={isSuggesting} className="kn-btn kn-btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem', borderRadius: '999px', background: 'white', display: 'flex', gap: '4px', alignItems: 'center' }}>
                            <Sparkles size={14} color="#F59E0B" /> {isSuggesting ? 'Suggesting...' : 'Auto-Suggest'}
                        </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div><label className="kn-label" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Technical Skills</label><TagInput tags={formData.skills.technical} onAdd={(t) => addSkill('technical', t)} onRemove={(t) => removeSkill('technical', t)} placeholder="e.g. React, Python" /></div>
                        <div><label className="kn-label" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Tools</label><TagInput tags={formData.skills.tools} onAdd={(t) => addSkill('tools', t)} onRemove={(t) => removeSkill('tools', t)} placeholder="e.g. Git, Docker" /></div>
                        <div><label className="kn-label" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Soft Skills</label><TagInput tags={formData.skills.soft} onAdd={(t) => addSkill('soft', t)} onRemove={(t) => removeSkill('soft', t)} placeholder="e.g. Leadership, Communication" /></div>
                    </div>
                </div>

                {/* Education */}
                <div className="kn-form-section" style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--kn-text)', margin: 0 }}>Education</h3>
                        <button onClick={() => addItem('education', { school: '', degree: '', year: '' })} className="kn-btn kn-btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem', borderRadius: '999px', background: 'white' }}>
                            <Plus size={14} /> Add School
                        </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {formData.education.map((edu, idx) => (
                            <div key={idx} style={{ border: '1px solid var(--kn-border)', borderRadius: '12px', padding: '16px', background: '#fafafa' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <input value={edu.school} onChange={(e) => updateItem('education', idx, 'school', e.target.value)} placeholder="School / University" className="kn-input" style={{ borderRadius: '8px' }} />
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <input value={edu.degree} onChange={(e) => updateItem('education', idx, 'degree', e.target.value)} placeholder="Degree (e.g. BS Computer Science)" className="kn-input" style={{ borderRadius: '8px', flex: 2 }} />
                                        <input value={edu.year} onChange={(e) => updateItem('education', idx, 'year', e.target.value)} placeholder="Year (e.g. 2024)" className="kn-input" style={{ borderRadius: '8px', flex: 1 }} />
                                    </div>
                                    <button onClick={() => removeItem('education', idx)} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', alignSelf: 'flex-start', fontWeight: 500 }}><Trash2 size={14} /> Remove Education</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Links */}
                <div className="kn-form-section" style={{ marginBottom: '40px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px', color: 'var(--kn-text)' }}>Links</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <input type="text" name="linkedin" value={formData.links.linkedin} onChange={(e) => handleNestedChange('links', e)} placeholder="LinkedIn Profile URL" className="kn-input" style={{ borderRadius: '8px' }} />
                        <input type="text" name="github" value={formData.links.github} onChange={(e) => handleNestedChange('links', e)} placeholder="GitHub Profile URL" className="kn-input" style={{ borderRadius: '8px' }} />
                    </div>
                </div>
            </div>

            {/* --- PREVIEW COLUMN --- */}
            <div className="kn-builder-preview" style={{ flex: 1, padding: '40px', background: '#f4f4f5', overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

                {/* Visual Picker */}
                <div style={{ width: '100%', maxWidth: '210mm', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '12px', background: 'white', padding: '8px', borderRadius: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', border: '1px solid var(--kn-border)' }}>
                        {['classic', 'modern', 'minimal'].map(t => (
                            <button
                                key={t}
                                onClick={() => setFormData(p => ({ ...p, template: t }))}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    border: 'none',
                                    background: formData.template === t ? 'var(--kn-text)' : 'transparent',
                                    color: formData.template === t ? 'white' : 'var(--kn-text-muted)',
                                    fontWeight: formData.template === t ? 600 : 500,
                                    textTransform: 'capitalize',
                                    fontSize: '0.85rem',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {t}
                            </button>
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', background: 'white', padding: '10px', borderRadius: '999px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', border: '1px solid var(--kn-border)' }}>
                        {colors.map(c => (
                            <button
                                key={c.name}
                                onClick={() => setFormData(p => ({ ...p, themeColor: c.value }))}
                                title={c.name}
                                style={{
                                    width: '24px', height: '24px', borderRadius: '50%', background: c.value, border: 'none', cursor: 'pointer',
                                    boxShadow: formData.themeColor === c.value ? '0 0 0 2px white, 0 0 0 3px var(--kn-text)' : 'none',
                                    transition: 'all 0.2s'
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* PDF Wrapper */}
                <div style={{ width: '100%', maxWidth: '210mm', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '-15px', right: '0', transform: 'translateY(-100%)' }}>
                        <button onClick={handleDownloadMock} className="kn-btn kn-btn-primary" style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '10px 20px', borderRadius: '999px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                            <Download size={16} /> Export PDF
                        </button>
                    </div>

                    <div style={{ width: '100%', minHeight: '297mm', background: 'white', boxShadow: '0 12px 32px rgba(0,0,0,0.08)', borderRadius: '4px', overflow: 'hidden', border: '1px solid #e4e4e7' }}>
                        {renderPreviewContent(formData)}
                    </div>
                </div>

            </div>
        </div>
    );
}


export const calculateScore = (data) => {
    let score = 0;
    let suggestions = [];

    if (!data) return { score: 0, level: 'Needs Work', color: '#ef4444', suggestions: [] };

    // 1. Personal Info
    if (data.personal?.name) score += 10;
    else suggestions.push("Add your name (+10)");

    if (data.personal?.email) score += 10;
    else suggestions.push("Add email address (+10)");

    if (data.personal?.phone) score += 5;
    else suggestions.push("Add phone number (+5)");

    if (data.links?.linkedin) score += 5;
    else suggestions.push("Add LinkedIn profile (+5)");

    if (data.links?.github) score += 5;
    else suggestions.push("Add GitHub profile (+5)");

    // 2. Summary
    const summary = data.summary || '';
    if (summary.length > 50) score += 10;
    else suggestions.push("Expand summary to > 50 chars (+10)");

    const actionVerbs = ['built', 'led', 'designed', 'improved', 'developed', 'created', 'managed', 'organized', 'planned', 'executed', 'implemented', 'optimized'];
    const hasActionVerb = actionVerbs.some(verb => summary.toLowerCase().includes(verb));
    if (hasActionVerb) score += 10;
    else suggestions.push("Use action verbs in summary (e.g. Built, Led) (+10)");

    // 3. Experience
    if (data.experience?.length >= 1) score += 15;
    else suggestions.push("Add at least 1 work experience (+15)");

    // 4. Education
    if (data.education?.length >= 1) score += 10;
    else suggestions.push("Add education details (+10)");

    // 5. Skills
    const skillCount = (data.skills?.technical?.length || 0) + (data.skills?.soft?.length || 0) + (data.skills?.tools?.length || 0);
    if (skillCount >= 5) score += 10;
    else suggestions.push("Add at least 5 skills (+10)");

    // 6. Projects
    if (data.projects?.length >= 1) score += 10;
    else suggestions.push("Add at least 1 project (+10)");

    // Cap at 100
    score = Math.min(score, 100);

    // Level Determination
    let level = "Needs Work";
    let color = "#ef4444"; // Red

    if (score > 70) {
        level = "Strong Resume";
        color = "#22c55e"; // Green
    } else if (score > 40) {
        level = "Getting There";
        color = "#f59e0b"; // Amber
    }

    return { score, level, color, suggestions };
};

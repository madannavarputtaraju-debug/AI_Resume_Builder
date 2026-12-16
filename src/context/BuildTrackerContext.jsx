import { createContext, useContext, useState, useEffect } from 'react';

const BuildTrackerContext = createContext();

export const BUILD_STEPS = [
  { id: '01-problem', label: 'Problem', path: '/rb/01-problem' },
  { id: '02-market', label: 'Market', path: '/rb/02-market' },
  { id: '03-architecture', label: 'Architecture', path: '/rb/03-architecture' },
  { id: '04-hld', label: 'HLD', path: '/rb/04-hld' },
  { id: '05-lld', label: 'LLD', path: '/rb/05-lld' },
  { id: '06-build', label: 'Build', path: '/rb/06-build' },
  { id: '07-test', label: 'Test', path: '/rb/07-test' },
  { id: '08-ship', label: 'Ship', path: '/rb/08-ship' },
];

export function BuildTrackerProvider({ children }) {
  const [currentStepId, setCurrentStepId] = useState('01-problem');
  
  // Initialize artifacts from localStorage or empty
  const [artifacts, setArtifacts] = useState(() => {
    const saved = {};
    BUILD_STEPS.forEach(step => {
      const stored = localStorage.getItem(`rb_step_${step.id}_artifact`);
      if (stored) saved[step.id] = stored;
    });
    return saved;
  });

  const [completedSteps, setCompletedSteps] = useState(() => {
    const saved = localStorage.getItem('rb_completed_steps');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist completed steps
  useEffect(() => {
    localStorage.setItem('rb_completed_steps', JSON.stringify(completedSteps));
  }, [completedSteps]);

  const updateArtifact = (stepId, content) => {
    setArtifacts(prev => ({ ...prev, [stepId]: content }));
    localStorage.setItem(`rb_step_${stepId}_artifact`, content);
  };

  const markStepComplete = (stepId) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps(prev => [...prev, stepId]);
    }
  };

  const isStepLocked = (stepId) => {
    const stepIndex = BUILD_STEPS.findIndex(s => s.id === stepId);
    if (stepIndex === 0) return false;
    
    const previousStepId = BUILD_STEPS[stepIndex - 1].id;
    return !completedSteps.includes(previousStepId);
  };

  return (
    <BuildTrackerContext.Provider value={{
      currentStepId,
      setCurrentStepId,
      artifacts,
      updateArtifact,
      completedSteps,
      markStepComplete,
      isStepLocked,
      steps: BUILD_STEPS
    }}>
      {children}
    </BuildTrackerContext.Provider>
  );
}

export const useBuildTracker = () => {
  const context = useContext(BuildTrackerContext);
  if (!context) {
    throw new Error('useBuildTracker must be used within a BuildTrackerProvider');
  }
  return context;
};

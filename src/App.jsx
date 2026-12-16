import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Builder from './pages/Builder';
import Preview from './pages/Preview';
import Proof from './pages/Proof';

// Legacy imports to keep file references valid if needed, 
// but we are replacing the main flow.
import Layout from './components/Layout';
import StepPage from './components/StepPage';
import ProofPage from './components/ProofPage';
import { BUILD_STEPS } from './context/BuildTrackerContext';

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* Main Resume Builder Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/builder" element={<Builder />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="/proof" element={<Proof />} />

        {/* Legacy / Guided Build Routes (kept for reference or access if needed manually) */}
        <Route element={<Layout />}>
          {BUILD_STEPS.map((step) => (
            <Route
              key={step.id}
              path={step.path}
              element={
                <StepPage
                  title={`${step.label} Phase`}
                  description={`Step ${step.id.split('-')[0]} of 8: Define the ${step.label.toLowerCase()} requirements.`}
                  content={
                    <div>
                      <h3>Current Objective</h3>
                      <p>Use the Build Panel on the right to generate the code for this step using Lovable.</p>
                      <p>Once you have successfully built and verified this step, click "It Worked" to proceed to the next step.</p>
                    </div>
                  }
                />
              }
            />
          ))}
          <Route path="/rb/proof" element={<ProofPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;

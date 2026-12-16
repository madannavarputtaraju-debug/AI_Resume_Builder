import { useParams } from 'react-router-dom';
import { useBuildTracker } from '../context/BuildTrackerContext';

export default function StepPage({ title, description, content }) {
    return (
        <div className="kn-page-content">
            <div className="kn-hero">
                <h1>{title}</h1>
                <p>{description}</p>
            </div>

            <div className="kn-card">
                <div className="kn-card-title">Objective</div>
                <div className="kn-text-body">
                    {content}
                </div>
            </div>
        </div>
    );
}

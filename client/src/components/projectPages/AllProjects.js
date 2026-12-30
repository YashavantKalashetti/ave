import { useEffect, useState } from "react";
import { ProjectExplorer } from './ProjectExplorer';

const AllProjects = () => {
    const [projects, setProjects] = useState([]);
    const [errorMessage, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const getProjects = async () => {
            setLoading(true);
            try {
                const response = await fetch('/api/data/');
                if (!response.ok) {
                    const { error } = await response.json();
                    setError(error);
                } else {
                    const { projects } = await response.json();
                    // Sort by creation date newest first (backend already does this,
                    // but ensure it on client too)
                    const sorted = [...projects].sort(
                        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                    );
                    setProjects(sorted);
                }
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };
        getProjects();
    }, []);

    return <ProjectExplorer projects={projects} loading={loading} error={errorMessage}/>;
};

export default AllProjects;

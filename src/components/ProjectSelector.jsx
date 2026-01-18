import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useClickUp } from '../hooks/useClickUp';
import { Search, Loader } from 'lucide-react';

const ProjectSelector = () => {
    const { setSelectedProject, selectedProject, setProjectDetails } = useApp();
    const { fetchProjects, fetchProjectDetails, loading, error } = useClickUp();
    const [query, setQuery] = useState('');
    const [projects, setProjects] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [fetchingDetails, setFetchingDetails] = useState(false);

    // Debounce search/fetch
    useEffect(() => {
        const loadProjects = async () => {
            const results = await fetchProjects();
            if (results && results.length > 0) {
                setProjects(results);
            }
        };
        loadProjects();
    }, [fetchProjects]);

    const filteredProjects = query === ''
        ? projects
        : projects.filter((project) =>
            project.name.toLowerCase().includes(query.toLowerCase())
        );

    const handleSelect = async (project) => {
        setSelectedProject(project);
        setQuery(project.name);
        setIsOpen(false);

        // Fetch details
        setFetchingDetails(true);
        try {
            const details = await fetchProjectDetails(project.id);
            console.log("Details set in Context:", details);
            setProjectDetails(details);
        } catch (e) {
            console.error("Error fetching details on select:", e);
        } finally {
            setFetchingDetails(false);
        }
    };

    return (
        <div className="relative w-full">
            <label className="mb-2 block text-sm font-medium text-secondary">Proyecto</label>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                        if (!selectedProject && e.target.value === '') {
                            setSelectedProject(null);
                        }
                    }}
                    onFocus={() => setIsOpen(true)}
                    className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 text-white placeholder-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Buscar proyecto..."
                />
                {(loading || fetchingDetails) && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader className="h-4 w-4 animate-spin text-secondary" />
                    </div>
                )}
            </div>

            {isOpen && filteredProjects.length > 0 && (
                <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-border bg-surface shadow-lg">
                    {filteredProjects.map((project) => (
                        <li
                            key={project.id}
                            onClick={() => handleSelect(project)}
                            className="cursor-pointer px-4 py-2 hover:bg-white/5 text-sm"
                        >
                            {project.name}
                        </li>
                    ))}
                </ul>
            )}

            {error && <p className="mt-2 text-xs text-error">{error}</p>}
        </div>
    );
};

export default ProjectSelector;

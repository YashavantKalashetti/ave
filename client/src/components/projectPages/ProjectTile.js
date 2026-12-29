import { Link } from "react-router-dom";

export default function ProjectTile({project, preview}) {
    return (
        <div className="grid-item">
        <Link to={`/projects/${project._id}${preview ? '?design=preview' : ''}`} style={{ textDecoration: 'none' }}>
            <div className="project-card">
                <div className="image-box">
                    <img src={project.mainPicture} alt={project.name} />
                    {/* Status badge */}
                    <span style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        background: project.status === 'completed' ? '#16a34a' : '#d97706',
                        color: '#fff',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: '20px',
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                    }}>
                        {project.status === 'completed' ? '✓ Completed' : '⏳ In Progress'}
                    </span>
                </div>
                <div className="content dflex-jac" style={{ flexDirection: 'column' }}>
                    <h2 style={{ color: '#ffffff', margin: '0 0 6px' }}>{project.name}</h2>
                    <p style={{ color: '#f5f5f7', margin: '0 0 10px' }}>{project.location}</p>
                    <h5 style={{ color: '#c8a96e', margin: 0, fontWeight: 700, letterSpacing: '0.04em' }}>Click to view Project</h5>
                </div>
            </div>
        </Link>
    </div>
    );
}

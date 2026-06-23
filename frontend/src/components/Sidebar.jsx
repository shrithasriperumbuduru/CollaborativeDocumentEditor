import { useNavigate } from "react-router-dom";

const Sidebar = ({ docs, activeId, onNewDoc, onDelete }) => {
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-label">Documents</span>
        <button className="btn-new" onClick={onNewDoc} title="New document">
          +
        </button>
      </div>
      <ul className="sidebar-list">
        {docs.length === 0 && (
          <li className="sidebar-empty">No documents yet. Create one →</li>
        )}
        {docs.map((doc) => (
          <li
            key={doc._id}
            className={`sidebar-item ${doc._id === activeId ? "active" : ""}`}
            onClick={() => navigate(`/document/${doc._id}`)}
          >
            <span className="sidebar-doc-title">{doc.title || "Untitled"}</span>
            <button
              className="sidebar-delete"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(doc._id);
              }}
              title="Delete"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default Sidebar;
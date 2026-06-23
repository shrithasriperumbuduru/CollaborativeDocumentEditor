import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { fetchDocuments, createDocument, deleteDocument } from "../services/api";

const Dashboard = () => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadDocs = async () => {
    try {
      const res = await fetchDocuments();
      setDocs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const handleNewDoc = async () => {
    try {
      const res = await createDocument({ title: "Untitled Document" });
      navigate(`/document/${res.data._id}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this document?")) return;
    try {
      await deleteDocument(id);
      setDocs((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="app-layout">
      <Navbar />
      <div className="main-layout">
        <Sidebar docs={docs} onNewDoc={handleNewDoc} onDelete={handleDelete} />
        <main className="dashboard-main">
          {loading ? (
            <div className="loading-state">Loading documents…</div>
          ) : docs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✦</div>
              <h2>No documents yet</h2>
              <p>Create your first document and start collaborating.</p>
              <button className="btn-primary" onClick={handleNewDoc}>
                New document
              </button>
            </div>
          ) : (
            <div className="doc-grid">
              {docs.map((doc) => (
                <div
                  key={doc._id}
                  className="doc-card"
                  onClick={() => navigate(`/document/${doc._id}`)}
                >
                  <div className="doc-card-icon">📄</div>
                  <div className="doc-card-title">{doc.title || "Untitled"}</div>
                  <div className="doc-card-meta">
                    {new Date(doc.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
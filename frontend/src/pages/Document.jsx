import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Collaboration from "@tiptap/extension-collaboration";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import Navbar from "../components/Navbar";
import { fetchDocument, updateDocument } from "../services/api";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:5000";

const MenuBar = ({ editor }) => {
  if (!editor) return null;
  const btn = (action, label, active) => (
    <button
      className={`menu-btn ${active ? "is-active" : ""}`}
      onClick={action}
      type="button"
    >
      {label}
    </button>
  );

  return (
    <div className="editor-menu">
      {btn(() => editor.chain().focus().toggleBold().run(), "B", editor.isActive("bold"))}
      {btn(() => editor.chain().focus().toggleItalic().run(), "I", editor.isActive("italic"))}
      {btn(() => editor.chain().focus().toggleStrike().run(), "S̶", editor.isActive("strike"))}
      <div className="menu-divider" />
      {btn(() => editor.chain().focus().toggleHeading({ level: 1 }).run(), "H1", editor.isActive("heading", { level: 1 }))}
      {btn(() => editor.chain().focus().toggleHeading({ level: 2 }).run(), "H2", editor.isActive("heading", { level: 2 }))}
      <div className="menu-divider" />
      {btn(() => editor.chain().focus().toggleBulletList().run(), "• List", editor.isActive("bulletList"))}
      {btn(() => editor.chain().focus().toggleOrderedList().run(), "1. List", editor.isActive("orderedList"))}
      {btn(() => editor.chain().focus().toggleCodeBlock().run(), "</>", editor.isActive("codeBlock"))}
    </div>
  );
};

const DocumentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [docLoaded, setDocLoaded] = useState(false);

  // Stable ydoc and provider — created once per document ID
  const [ydoc] = useState(() => new Y.Doc());
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    const ws = new WebsocketProvider(WS_URL, `document-${id}`, ydoc);
    setProvider(ws);
    return () => ws.destroy();
  }, [id, ydoc]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ history: false }),
      Collaboration.configure({ document: ydoc }),
    ],
  });

  // Load title from DB
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchDocument(id);
        setTitle(res.data.title);
        setDocLoaded(true);
      } catch {
        navigate("/");
      }
    };
    load();
  }, [id, navigate]);

  // Auto-save every 3 seconds
  const save = useCallback(async () => {
    if (!editor || !docLoaded) return;
    setSaving(true);
    try {
      await updateDocument(id, {
        title,
        content: JSON.stringify(editor.getJSON()),
      });
    } catch (err) {
      console.error("Auto-save failed", err);
    } finally {
      setSaving(false);
    }
  }, [editor, docLoaded, id, title]);

  useEffect(() => {
    const interval = setInterval(save, 3000);
    return () => clearInterval(interval);
  }, [save]);

  return (
    <div className="app-layout">
      <Navbar />
      <div className="editor-layout">
        <div className="editor-topbar">
          <input
            className="title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled Document"
          />
          <span className="save-status">{saving ? "Saving…" : "Saved"}</span>
        </div>

        <MenuBar editor={editor} />

        <div className="editor-body">
          <EditorContent editor={editor} className="editor-content" />
        </div>
      </div>
    </div>
  );
};

export default DocumentPage;
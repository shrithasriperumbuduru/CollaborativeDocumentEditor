import Document from "../models/Document.js";

// GET /api/documents — all docs the user owns or collaborates on
export const getDocuments = async (req, res) => {
  try {
    const docs = await Document.find({
      $or: [{ owner: req.user._id }, { collaborators: req.user._id }],
    })
      .populate("owner", "name email")
      .sort({ updatedAt: -1 });
    res.json(docs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/documents
export const createDocument = async (req, res) => {
  try {
    const doc = await Document.create({
      title: req.body.title || "Untitled Document",
      owner: req.user._id,
    });
    res.status(201).json(doc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/documents/:id
export const getDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id).populate("owner", "name email");
    if (!doc) return res.status(404).json({ message: "Document not found" });

    const hasAccess =
      doc.owner._id.toString() === req.user._id.toString() ||
      doc.collaborators.includes(req.user._id) ||
      doc.isPublic;

    if (!hasAccess) return res.status(403).json({ message: "Access denied" });

    res.json(doc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/documents/:id
export const updateDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found" });

    if (doc.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    doc.title = req.body.title ?? doc.title;
    doc.content = req.body.content ?? doc.content;
    doc.isPublic = req.body.isPublic ?? doc.isPublic;

    const updated = await doc.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/documents/:id
export const deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found" });

    if (doc.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await doc.deleteOne();
    res.json({ message: "Document deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
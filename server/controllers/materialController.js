const fs = require('fs');
const path = require('path');
const Material = require('../models/Material');

exports.uploadMaterial = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'PDF file is required (field name: file)' });
  }

  const { title, subject, description } = req.body;
  if (!title || !subject) {
    // Clean up orphan file if validation fails
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: 'Title and subject are required' });
  }

  const material = await Material.create({
    title,
    subject,
    description,
    fileName: req.file.filename,
    originalName: req.file.originalname,
    fileSize: req.file.size,
    mimeType: req.file.mimetype || 'application/pdf',
    uploadedBy: req.user._id,
  });

  res.status(201).json({ material });
};

exports.getMaterials = async (req, res) => {
  const { subject, search } = req.query;
  const filter = {};
  if (subject) filter.subject = subject;
  if (search) filter.title = { $regex: search, $options: 'i' };

  const materials = await Material.find(filter)
    .populate('uploadedBy', 'name email role')
    .sort({ createdAt: -1 });

  res.status(200).json({ count: materials.length, materials });
};

exports.getMaterialById = async (req, res) => {
  const material = await Material.findById(req.params.id).populate(
    'uploadedBy',
    'name email role'
  );
  if (!material) return res.status(404).json({ error: 'Material not found' });
  res.status(200).json({ material });
};

exports.downloadMaterial = async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) return res.status(404).json({ error: 'Material not found' });

  const filePath = path.join(__dirname, '..', 'uploads', material.fileName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File missing on server' });
  }

  res.download(filePath, material.originalName);
};

exports.deleteMaterial = async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) return res.status(404).json({ error: 'Material not found' });

  if (material.uploadedBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Only the uploading teacher can delete this material' });
  }

  const filePath = path.join(__dirname, '..', 'uploads', material.fileName);
  fs.unlink(filePath, () => {}); // ignore ENOENT

  await material.deleteOne();
  res.status(200).json({ message: 'Material deleted' });
};
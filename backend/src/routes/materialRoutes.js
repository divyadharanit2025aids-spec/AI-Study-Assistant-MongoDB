
const express = require("express");
const mongoose = require("mongoose");
const Material = require("../models/Material");

const router = express.Router();

// POST - Create material
router.post("/", async (req, res) => {
  try {
    const { title, content, fileName } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required"
      });
    }

    const material = await Material.create({
      title,
      content,
      fileName
    });

    res.status(201).json({
      message: "Material saved successfully",
      data: material
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET - Get all materials
router.get("/", async (req, res) => {
  try {
    const materials = await Material.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: materials.length,
      data: materials
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET - Get material by ID
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid material ID" });
    }

    const material = await Material.findById(req.params.id);

    if (!material) {
      return res.status(404).json({ message: "Material not found" });
    }

    res.json({ data: material });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT - Update material
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid material ID" });
    }

    const material = await Material.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!material) {
      return res.status(404).json({ message: "Material not found" });
    }

    res.json({
      message: "Material updated successfully",
      data: material
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE - Delete material
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid material ID" });
    }

    const material = await Material.findByIdAndDelete(req.params.id);

    if (!material) {
      return res.status(404).json({ message: "Material not found" });
    }

    res.json({ message: "Material deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

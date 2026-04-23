const express = require("express");
const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// 🟢 CREATE ITEM (Protected)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { itemName, description, type, location, date, contactInfo } = req.body;

    // ✅ Basic validation
    if (!itemName || !type) {
      return res.status(400).json({ message: "Item name and type are required" });
    }

    const item = new Item({
      itemName,
      description,
      type,
      location,
      date,
      contactInfo,
      user: req.user.id, // from JWT
    });

    await item.save();

    res.status(201).json({
      message: "Item created successfully",
      item,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 🟢 GET ALL ITEMS
router.get("/", async (req, res) => {
  try {
    const items = await Item.find().populate("user", "name email");

    res.status(200).json(items);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 🟢 SEARCH ITEMS
router.get("/search", async (req, res) => {
  try {
    const { name } = req.query;

    const query = name
      ? {
          $or: [
            { itemName: { $regex: name, $options: "i" } },
            { type: { $regex: name, $options: "i" } },
          ],
        }
      : {};

    const items = await Item.find(query).populate("user", "name email");

    res.status(200).json(items);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 🟢 GET SINGLE ITEM
router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("user", "name email");

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json(item);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 🟢 UPDATE ITEM (Protected)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // ✅ Ownership check
    if (item.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const updatedItem = await Item.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: "Item updated successfully",
      updatedItem,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 🟢 DELETE ITEM (Protected)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // ✅ Ownership check
    if (item.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await Item.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Item deleted successfully",
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 🔚 EXPORT
module.exports = router;
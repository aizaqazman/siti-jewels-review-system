const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM branches
      ORDER BY name ASC
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to load branches" });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { name } = req.body;

    const result = await pool.query(
      `
      INSERT INTO branches (name)
      VALUES ($1)
      RETURNING *
      `,
      [name]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Failed to create branch" });
  }
});

router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { id } = req.params;
    const { status } = req.body;

    const result = await pool.query(
      `
      UPDATE branches
      SET status = $1
      WHERE id = $2
      RETURNING *
      `,
      [status, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Failed to update branch status" });
  }
});

module.exports = router;
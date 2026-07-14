const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { name, email, branch } = req.body;

    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const temporaryPassword = `SJ-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`;

    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

    const result = await pool.query(
      `
      INSERT INTO users
      (
        name,
        email,
        password,
        role,
        branch,
        status,
        must_change_password,
        temporary_password
      )
      VALUES
      ($1,$2,$3,'staff',$4,'active',true,$5)
      RETURNING id, name, email, role, branch, status, temporary_password
      `,
      [name, email, hashedPassword, branch, temporaryPassword]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create staff" });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        name,
        email,
        role,
        branch,
        status
      FROM users
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load staff",
    });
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
      UPDATE users
      SET status = $1
      WHERE id = $2
      RETURNING id, name, email, role, branch, status
      `,
      [status, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update status" });
  }
});

router.patch("/:id/branch", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { id } = req.params;
    const { branch } = req.body;

    const result = await pool.query(
      `
      UPDATE users
      SET branch = $1
      WHERE id = $2
      RETURNING id, name, email, role, branch, status
      `,
      [branch, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update branch" });
  }
});

router.patch("/:id/reset-password", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { id } = req.params;
    const { password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `
      UPDATE users
      SET password = $1
      WHERE id = $2
      `,
      [hashedPassword, id]
    );

    res.json({ message: "Password reset successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to reset password" });
  }
});

router.get("/audit-logs", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin only",
      });
    }

    const result = await pool.query(`
      SELECT
        audit_logs.*,
        users.name AS user_name
      FROM audit_logs
      LEFT JOIN users
      ON users.id = audit_logs.user_id
      ORDER BY audit_logs.created_at DESC
      LIMIT 500
    `);

    res.json(result.rows);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load audit logs",
    });
  }
});

module.exports = router;
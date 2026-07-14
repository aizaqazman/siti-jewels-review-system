const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/generate", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { month, year } = req.body;

    const staffResult = await pool.query(
      `
      SELECT 
        users.name,
        users.branch,
        COUNT(reviews.id)::int AS approved_reviews,
        LEAST(COUNT(reviews.id) * 3, 150)::numeric AS incentive
      FROM users
      JOIN reviews ON users.id = reviews.staff_id
      WHERE reviews.status = 'approved'
      AND EXTRACT(MONTH FROM reviews.created_at) = $1
      AND EXTRACT(YEAR FROM reviews.created_at) = $2
      GROUP BY users.id, users.name, users.branch
      ORDER BY approved_reviews DESC
      LIMIT 1
      `,
      [month, year]
    );

    const branchResult = await pool.query(
      `
      SELECT 
        branch,
        COUNT(*)::int AS approved_reviews
      FROM reviews
      WHERE status = 'approved'
      AND EXTRACT(MONTH FROM created_at) = $1
      AND EXTRACT(YEAR FROM created_at) = $2
      GROUP BY branch
      ORDER BY approved_reviews DESC
      LIMIT 1
      `,
      [month, year]
    );

    const staff = staffResult.rows[0];
    const branch = branchResult.rows[0];

    if (!staff && !branch) {
      return res.status(400).json({ message: "No approved reviews found" });
    }

    const result = await pool.query(
      `
      INSERT INTO hall_of_fame
      (
        month,
        year,
        staff_name,
        staff_branch,
        staff_approved_reviews,
        staff_incentive,
        branch_name,
        branch_approved_reviews
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      ON CONFLICT (month, year)
      DO UPDATE SET
        staff_name = EXCLUDED.staff_name,
        staff_branch = EXCLUDED.staff_branch,
        staff_approved_reviews = EXCLUDED.staff_approved_reviews,
        staff_incentive = EXCLUDED.staff_incentive,
        branch_name = EXCLUDED.branch_name,
        branch_approved_reviews = EXCLUDED.branch_approved_reviews
      RETURNING *
      `,
      [
        month,
        year,
        staff?.name || null,
        staff?.branch || null,
        staff?.approved_reviews || 0,
        staff?.incentive || 0,
        branch?.branch || null,
        branch?.approved_reviews || 0,
      ]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate Hall of Fame" });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM hall_of_fame
      ORDER BY year DESC, month DESC
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to load Hall of Fame" });
  }
});

module.exports = router;
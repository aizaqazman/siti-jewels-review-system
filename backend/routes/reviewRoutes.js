const express = require("express");
const multer = require("multer");
const pool = require("../config/db");

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },

  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

const authMiddleware = require("../middleware/authMiddleware");

const ExcelJS = require("exceljs");

const createAuditLog = require("../utils/auditLog");

router.post(
  "/upload",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        platform,
        review_date,
        customer_name,
        rating,
        review_link,
        remark,
      } = req.body;

      const staff_id = req.user.id;
      const branch = req.user.branch;
      const image_url = req.file.filename;

      const existingReview = await pool.query(
        `
        SELECT *
        FROM reviews
        WHERE
          customer_name = $1
          AND platform = $2
          AND review_date = $3
        `,
        [
          customer_name,
          platform,
          review_date
        ]
      );

      if (existingReview.rows.length > 0) {
        return res.status(400).json({
          message: "Review already submitted"
        });
      }

      const result = await pool.query(
        `
        INSERT INTO reviews
        (
          staff_id,
          branch,
          platform,
          review_date,
          customer_name,
          rating,
          review_link,
          image_url,
          remark,
          status
        )
        VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending')
        RETURNING *
        `,
        [
          staff_id,
          branch,
          platform,
          review_date,
          customer_name,
          rating,
          review_link,
          image_url,
          remark,
        ]
      );

      res.json(result.rows[0]);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Upload failed" });
    }
  }
);

router.get("/my-reviews", authMiddleware, async (req, res) => {
  try {
    const staff_id = req.user.id;

    const result = await pool.query(
      `
      SELECT *
      FROM reviews
      WHERE staff_id = $1
      ORDER BY created_at DESC
      `,
      [staff_id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load reviews",
    });
  }
});

router.get("/all", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const result = await pool.query(`
      SELECT 
        reviews.*,
        users.name AS staff_name,
        users.email AS staff_email
      FROM reviews
      LEFT JOIN users ON reviews.staff_id = users.id
      ORDER BY reviews.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load reviews" });
  }
});

router.patch("/:id/approve", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { id } = req.params;

    const result = await pool.query(
      `
      UPDATE reviews
      SET status = 'approved',
          approved_by = $1,
          approved_at = CURRENT_TIMESTAMP,
          reject_reason = NULL
      WHERE id = $2
      RETURNING *
      `,
      [req.user.id, id]
    );

    await createAuditLog(
      req.user.id,
      "APPROVE_REVIEW",
      `Approved review ID ${id}`
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Approve failed" });
  }
});

router.patch("/:id/reject", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { id } = req.params;
    const { reject_reason } = req.body;

    const result = await pool.query(
      `
      UPDATE reviews
      SET status = 'rejected',
          approved_by = $1,
          approved_at = CURRENT_TIMESTAMP,
          reject_reason = $2
      WHERE id = $3
      RETURNING *
      `,
      [req.user.id, reject_reason || "No reason provided", id]
    );

    await createAuditLog(
      req.user.id,
      "REJECT_REVIEW",
      `Rejected review ID ${id}. Reason: ${reject_reason || "No reason"}`
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Reject failed" });
  }
});

router.get("/stats", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let query;

    if (role === "admin") {
      query = `
        SELECT
          COUNT(*) as total_reviews,
          COUNT(*) FILTER (WHERE status = 'pending') as pending_reviews,
          COUNT(*) FILTER (WHERE status = 'approved') as approved_reviews,
          COUNT(*) FILTER (WHERE status = 'rejected') as rejected_reviews
        FROM reviews
      `;
    } else {
      query = `
        SELECT
          COUNT(*) as total_reviews,
          COUNT(*) FILTER (WHERE status = 'pending') as pending_reviews,
          COUNT(*) FILTER (WHERE status = 'approved') as approved_reviews,
          COUNT(*) FILTER (WHERE status = 'rejected') as rejected_reviews
        FROM reviews
        WHERE staff_id = ${userId}
      `;
    }

    const result = await pool.query(query);

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load stats",
    });
  }
});

router.get("/incentive", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let query;
    let params = [];

    if (role === "admin") {
      query = `
        SELECT
          users.id,
          users.name,
          users.branch,
          COUNT(reviews.id) AS approved_reviews,
          LEAST(COUNT(reviews.id) * 3, 150) AS incentive_amount
        FROM users
        LEFT JOIN reviews 
          ON users.id = reviews.staff_id
          AND reviews.status = 'approved'
          AND DATE_TRUNC('month', reviews.created_at) = DATE_TRUNC('month', CURRENT_DATE)
        WHERE users.role = 'staff'
        GROUP BY users.id, users.name, users.branch
        ORDER BY incentive_amount DESC
      `;
    } else {
      query = `
        SELECT
          users.id,
          users.name,
          users.branch,
          COUNT(reviews.id) AS approved_reviews,
          LEAST(COUNT(reviews.id) * 3, 150) AS incentive_amount
        FROM users
        LEFT JOIN reviews 
          ON users.id = reviews.staff_id
          AND reviews.status = 'approved'
          AND DATE_TRUNC('month', reviews.created_at) = DATE_TRUNC('month', CURRENT_DATE)
        WHERE users.id = $1
        GROUP BY users.id, users.name, users.branch
      `;

      params = [userId];
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load incentive" });
  }
});

router.get("/leaderboard", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const staffResult = await pool.query(`
      SELECT 
        users.id,
        users.name,
        users.branch,
        COUNT(reviews.id) AS approved_reviews
      FROM users
      LEFT JOIN reviews 
        ON users.id = reviews.staff_id
        AND reviews.status = 'approved'
        AND DATE_TRUNC('month', reviews.created_at) = DATE_TRUNC('month', CURRENT_DATE)
      WHERE users.role = 'staff'
      GROUP BY users.id, users.name, users.branch
      ORDER BY approved_reviews DESC
      LIMIT 10
    `);

    const branchResult = await pool.query(`
      SELECT 
        branch,
        COUNT(*) AS approved_reviews
      FROM reviews
      WHERE status = 'approved'
      AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
      GROUP BY branch
      ORDER BY approved_reviews DESC
      LIMIT 10
    `);

    res.json({
      staff: staffResult.rows,
      branches: branchResult.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load leaderboard" });
  }
});

router.get("/export/incentive", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const result = await pool.query(`
      SELECT
        users.name AS staff_name,
        users.branch,
        COUNT(reviews.id) AS approved_reviews,
        LEAST(COUNT(reviews.id) * 3, 150) AS incentive_amount
      FROM users
      LEFT JOIN reviews
        ON users.id = reviews.staff_id
        AND reviews.status = 'approved'
        AND DATE_TRUNC('month', reviews.created_at) = DATE_TRUNC('month', CURRENT_DATE)
      WHERE users.role = 'staff'
      GROUP BY users.id, users.name, users.branch
      ORDER BY incentive_amount DESC
    `);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Incentive Report");

    worksheet.columns = [
      { header: "Staff Name", key: "staff_name", width: 25 },
      { header: "Branch", key: "branch", width: 20 },
      { header: "Approved Reviews", key: "approved_reviews", width: 20 },
      { header: "Incentive Amount (RM)", key: "incentive_amount", width: 22 },
    ];

    result.rows.forEach((row) => {
      worksheet.addRow(row);
    });

    worksheet.getRow(1).font = { bold: true };

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=siti-jewels-incentive-report.xlsx"
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Export failed" });
  }
});

router.get("/dashboard-analytics", authMiddleware, async (req, res) => {
  try {
    const statusStats = await pool.query(`
      SELECT status, COUNT(*)::int AS count
      FROM reviews
      GROUP BY status
      ORDER BY status
    `);

    const branchStats = await pool.query(`
      SELECT branch, COUNT(*)::int AS count
      FROM reviews
      WHERE status = 'approved'
      GROUP BY branch
      ORDER BY count DESC
      LIMIT 10
    `);

    const monthlyStats = await pool.query(`
      SELECT 
        TO_CHAR(created_at, 'Mon') AS month,
        COUNT(*)::int AS count
      FROM reviews
      WHERE created_at >= CURRENT_DATE - INTERVAL '6 months'
      GROUP BY TO_CHAR(created_at, 'Mon'), DATE_TRUNC('month', created_at)
      ORDER BY DATE_TRUNC('month', created_at)
    `);

    res.json({
      statusStats: statusStats.rows,
      branchStats: branchStats.rows,
      monthlyStats: monthlyStats.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load analytics" });
  }
});

router.get("/champions", authMiddleware, async (req, res) => {
  try {
    const staffChampion = await pool.query(`
      SELECT 
        users.name,
        users.branch,
        COUNT(reviews.id)::int AS approved_reviews
      FROM users
      JOIN reviews ON users.id = reviews.staff_id
      WHERE reviews.status = 'approved'
      AND DATE_TRUNC('month', reviews.created_at) = DATE_TRUNC('month', CURRENT_DATE)
      GROUP BY users.id, users.name, users.branch
      ORDER BY approved_reviews DESC
      LIMIT 1
    `);

    const branchChampion = await pool.query(`
      SELECT 
        branch,
        COUNT(*)::int AS approved_reviews
      FROM reviews
      WHERE status = 'approved'
      AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
      GROUP BY branch
      ORDER BY approved_reviews DESC
      LIMIT 1
    `);

    res.json({
      staffChampion: staffChampion.rows[0] || null,
      branchChampion: branchChampion.rows[0] || null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load champions" });
  }
});

module.exports = router;
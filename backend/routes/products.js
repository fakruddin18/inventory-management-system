
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET - Display all products
router.get("/", (req, res) => {
    db.query("SELECT * FROM products", (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

// POST - Add product
router.post("/", (req, res) => {
    const { product_id, product_name, category, unit_price, quantity } = req.body;

    const sql = `INSERT INTO products
    (product_id, product_name, category, unit_price, quantity)
    VALUES (?, ?, ?, ?, ?)`;

    db.query(sql, [product_id, product_name, category, unit_price, quantity],
        (err, result) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "Product added successfully" });
        });
});

// PUT - Update product

router.put("/:id", (req, res) => {
    const { product_name, category, unit_price, quantity } = req.body;

    const sql = `
        UPDATE products
        SET product_name = ?,
            category = ?,
            unit_price = ?,
            quantity = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [product_name, category, unit_price, quantity, req.params.id],
        (err, result) => {
            if (err) {
                console.log(err);
                return res.status(500).json({ message: "Update failed" });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Product not found" });
            }

            res.json({ message: "Product updated successfully" });
        }
    );
});


// DELETE - Delete product
router.delete("/:id", (req, res) => {
    db.query("DELETE FROM products WHERE id=?",
        [req.params.id], (err, result) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "Product deleted successfully" });
        });
});

module.exports = router;

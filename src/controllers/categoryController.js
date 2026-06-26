const db = require('../config/db');


// CREATE CATEGORY
exports.createCategory = (req, res) => {

  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({
      message: 'Nama category wajib diisi'
    });
  }

  const sql = `
    INSERT INTO categories (name, description)
    VALUES (?, ?)
  `;

  db.query(
    sql,
    [name, description],
    (err) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.status(201).json({
        message: 'Category berhasil dibuat'
      });
    }
  );
};


// GET ALL CATEGORY
exports.getCategories = (req, res) => {

  db.query(
    'SELECT * FROM categories',
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(result);
    }
  );
};

// GET CATEGORY BY ID
exports.getCategoryById = (req, res) => {

  const { id } = req.params;

  db.query(
    'SELECT * FROM categories WHERE id=?',
    [id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (result.length === 0) {
        return res.status(404).json({
          message: 'Category tidak ditemukan'
        });
      }

      res.json(result[0]);
    }
  );
};

// UPDATE CATEGORY
exports.updateCategory = (req, res) => {

  const { id } = req.params;

  const {
    name,
    description
  } = req.body;

  if (!name) {
    return res.status(400).json({
      message: 'Nama category wajib diisi'
    });
  }

  const sql = `
    UPDATE categories
    SET
      name=?,
      description=?
    WHERE id=?
  `;

  db.query(
    sql,
    [name, description, id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: 'Category tidak ditemukan'
        });
      }

      res.json({
        message: 'Category berhasil diupdate'
      });
    }
  );
};

// DELETE CATEGORY
exports.deleteCategory = (req, res) => {

  const { id } = req.params;

  db.query(
    'DELETE FROM categories WHERE id=?',
    [id], 
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: 'Category tidak ditemukan'
        });
      }

      res.json({
        message: 'Category berhasil dihapus'
      });
    }
  );
};


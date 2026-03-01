const pool = require('../db');

// GET /api/items — Ambil semua items
const getAllItems = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM items ORDER BY created_at ASC');
    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data items',
      error: error.message,
    });
  }
};

// GET /api/items/:id — Ambil item berdasarkan ID
const getItemById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM items WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Item dengan ID ${id} tidak ditemukan`,
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error('Error fetching item:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data item',
      error: error.message,
    });
  }
};

// POST /api/items — Tambah item baru
const createItem = async (req, res) => {
  try {
    const { name, description, price } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Field "name" wajib diisi',
      });
    }

    const [result] = await pool.query(
      'INSERT INTO items (name, description, price) VALUES (?, ?, ?)',
      [name, description || null, price || null]
    );

    const [newItem] = await pool.query('SELECT * FROM items WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Item berhasil ditambahkan',
      data: newItem[0],
    });
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal menambahkan item',
      error: error.message,
    });
  }
};

// PUT /api/items/:id — Update item
const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price } = req.body;

    // Cek apakah item ada
    const [existing] = await pool.query('SELECT * FROM items WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Item dengan ID ${id} tidak ditemukan`,
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Field "name" wajib diisi',
      });
    }

    await pool.query(
      'UPDATE items SET name = ?, description = ?, price = ? WHERE id = ?',
      [name, description || null, price || null, id]
    );

    const [updatedItem] = await pool.query('SELECT * FROM items WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: 'Item berhasil diupdate',
      data: updatedItem[0],
    });
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengupdate item',
      error: error.message,
    });
  }
};

// DELETE /api/items/:id — Hapus item
const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT * FROM items WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Item dengan ID ${id} tidak ditemukan`,
      });
    }

    await pool.query('DELETE FROM items WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: 'Item berhasil dihapus',
    });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus item',
      error: error.message,
    });
  }
};

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
};

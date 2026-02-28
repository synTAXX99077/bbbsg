const express = require('express');
const Book = require('../models/Book');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Get all books
router.get('/', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add a new book with image upload (auth required)
router.post(
  '/',
  auth,
  upload.single('image'),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('author').notEmpty().withMessage('Author is required'),
    body('condition').notEmpty().withMessage('Condition is required'),
    body('price').isFloat({ gt: 0 }).withMessage('Price must be greater than 0'),
    body('sellerName').notEmpty().withMessage('Seller name is required'),
    body('sellerPhone').notEmpty().withMessage('Seller phone is required'),
    body('sellerEmail').isEmail().withMessage('Valid seller email is required'),
    body('sellerLocation').notEmpty().withMessage('Seller location is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array().map(e => e.msg).join(', ') });
    }
    try {
      const bookData = req.body;
      if (req.file) {
        bookData.imageUrl = `/uploads/${req.file.filename}`;
      }
      const book = new Book(bookData);
      await book.save();
      res.status(201).json(book);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// Update a book (auth required)
router.put(
  '/:id',
  auth,
  [
    body('title').optional().notEmpty().withMessage('Title is required'),
    body('author').optional().notEmpty().withMessage('Author is required'),
    body('condition').optional().notEmpty().withMessage('Condition is required'),
    body('price').optional().isFloat({ gt: 0 }).withMessage('Price must be greater than 0'),
    body('sellerName').optional().notEmpty().withMessage('Seller name is required'),
    body('sellerPhone').optional().notEmpty().withMessage('Seller phone is required'),
    body('sellerEmail').optional().isEmail().withMessage('Valid seller email is required'),
    body('sellerLocation').optional().notEmpty().withMessage('Seller location is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array().map(e => e.msg).join(', ') });
    }
    try {
      const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!book) return res.status(404).json({ error: 'Book not found' });
      res.json(book);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// Delete a book (auth required)
router.delete('/:id', auth, async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
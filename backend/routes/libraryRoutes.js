const express = require("express");
const Book = require("../models/Book");
const Favorite = require("../models/Favorite");
const Reservation = require("../models/Reservation");
const Borrowing = require("../models/Borrowing");
const User = require("../models/User");
const { protect, librarianOnly } = require("../middleware/auth");
const router = express.Router();

router.use(protect);
router.post("/books", librarianOnly, async (req, res) => {
  try {
    const { title, author, category, description = "", imageUrl = "" } = req.body;
    if (!title || !author || !category)
      return res
        .status(400)
        .json({ message: "Title, author and category are required." });
    if (imageUrl && !/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(imageUrl) && !/^https?:\/\//i.test(imageUrl))
      return res.status(400).json({ message: "Please provide a valid image URL or image file." });
    if (imageUrl.length > 8 * 1024 * 1024) return res.status(413).json({ message: "Image is too large. Please choose a smaller image." });
    const book = await Book.create({ title, author, category, description, imageUrl, createdBy: req.user._id });
    res.status(201).json({ message: "Book added.", book: book.toJSON() });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Could not add book.", error: error.message });
  }
});
router.put("/books/:id", librarianOnly, async (req, res) => {
  try {
    const allowed = {};
    ["title", "author", "category", "description", "available", "imageUrl"].forEach(
      (key) => {
        if (req.body[key] !== undefined) allowed[key] = req.body[key];
      },
    );
    if (allowed.imageUrl && !/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(allowed.imageUrl) && !/^https?:\/\//i.test(allowed.imageUrl))
      return res.status(400).json({ message: "Please provide a valid image URL or image file." });
    if (allowed.imageUrl && allowed.imageUrl.length > 8 * 1024 * 1024) return res.status(413).json({ message: "Image is too large. Please choose a smaller image." });
    const book = await Book.findOneAndUpdate({ _id: req.params.id, createdBy: req.user._id }, allowed, {
      new: true,
      runValidators: true,
    });
    if (!book) return res.status(404).json({ message: "Book not found." });
    res.json({ message: "Book updated.", book: book.toJSON() });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Could not update book.", error: error.message });
  }
});
router.delete("/books/:id", librarianOnly, async (req, res) => {
  try {
    const book = await Book.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!book) return res.status(404).json({ message: "Book not found." });
    const [reserved, borrowed] = await Promise.all([
      Reservation.exists({ book: book._id, status: "Pending" }),
      Borrowing.exists({ book: book._id, status: "Borrowed" }),
    ]);
    if (reserved || borrowed)
      return res
        .status(409)
        .json({
          message:
            "Cannot delete a book with a pending reservation or active borrowing.",
        });
    await Promise.all([
      Favorite.deleteMany({ book: book._id }),
      Reservation.deleteMany({ book: book._id }),
      Borrowing.deleteMany({ book: book._id }),
      book.deleteOne(),
    ]);
    res.json({ message: "Book deleted." });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Could not delete book.", error: error.message });
  }
});

router.get("/data", async (req, res) => {
  try {
    const [books, favorites, reservations, borrowings, borrowingCounts] = await Promise.all([
      Book.find().sort({ title: 1 }),
      Favorite.find({ user: req.user._id }),
      Reservation.find(
        req.user.role === "librarian" ? {} : { user: req.user._id },
      )
        .populate("book", "title author")
        .populate("user", "name email")
        .sort({ createdAt: -1 }),
      Borrowing.find(
        req.user.role === "librarian" ? {} : { user: req.user._id },
      )
        .populate("book", "title author")
        .populate("user", "name email")
        .sort({ createdAt: -1 }),
      Borrowing.aggregate([
        {
          $group: {
            _id: "$book",
            count: { $sum: 1 }
          }
        }
      ]),
    ]);

    const myBooks = req.user.role === "librarian" ? await Book.find({ createdBy: req.user._id }).sort({ createdAt: -1 }) : [];

    const borrowedCounts = new Map(
      borrowingCounts.map(item => [item._id.toString(), item.count])
    );

    const addBorrowedTimes = book => ({
      ...book.toJSON(),
      borrowedTimes: borrowedCounts.get(book._id.toString()) || 0
    });

    res.json({
      books: books.map(addBorrowedTimes),
      myBooks: myBooks.map(addBorrowedTimes),
      favorites: favorites.map((x) => x.toJSON()),
      reservations: reservations.map((x) => x.toJSON()),
      borrowings: borrowings.map((x) => x.toJSON()),
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Could not load library data.", error: error.message });
  }
});
router.post("/favorites/:bookId", async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book) return res.status(404).json({ message: "Book not found." });
    const old = await Favorite.findOne({ user: req.user._id, book: book._id });
    if (old) {
      await old.deleteOne();
      return res.json({ message: "Removed from favorites." });
    }
    const favorite = await Favorite.create({
      user: req.user._id,
      book: book._id,
    });
    res
      .status(201)
      .json({ message: "Added to favorites.", favorite: favorite.toJSON() });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Could not update favorites.", error: error.message });
  }
});
router.post("/reservations/:bookId", async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book) return res.status(404).json({ message: "Book not found." });
    const [pending, active] = await Promise.all([
      Reservation.findOne({
        user: req.user._id,
        book: book._id,
        status: "Pending",
      }),
      Borrowing.findOne({
        user: req.user._id,
        book: book._id,
        status: "Borrowed",
      }),
    ]);
    if (pending || active)
      return res
        .status(409)
        .json({ message: "You already have this book reserved or borrowed." });
    const item = await Reservation.create({
      user: req.user._id,
      book: book._id,
    });
    await item.populate("book", "title author");
    await item.populate("user", "name email");
    res
      .status(201)
      .json({
        message: "Book reserved successfully!",
        reservation: item.toJSON(),
      });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Could not reserve book.", error: error.message });
  }
});
router.delete("/reservations/:id", async (req, res) => {
  try {
    const filter = { _id: req.params.id, status: "Pending" };
    if (req.user.role !== "librarian") filter.user = req.user._id;
    const item = await Reservation.findOneAndDelete(filter);
    if (!item)
      return res
        .status(404)
        .json({ message: "Pending reservation not found." });
    res.json({ message: "Reservation cancelled." });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Could not cancel reservation.", error: error.message });
  }
});
router.post("/reservations/:id/approve", librarianOnly, async (req, res) => {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.id,
      status: "Pending",
    });
    if (!reservation)
      return res
        .status(404)
        .json({ message: "Pending reservation not found." });
    const active = await Borrowing.findOne({
      book: reservation.book,
      status: "Borrowed",
    });
    if (active)
      return res
        .status(409)
        .json({ message: "This book is already borrowed." });
const [book, user] = await Promise.all([
  Book.findById(reservation.book),
  User.findById(reservation.user)
]);

const borrowing = await Borrowing.create({
  book: reservation.book,
  user: reservation.user,
  bookTitle: book.title,
  userName: user.name
});
    reservation.status = "Approved";
    await reservation.save();
    await borrowing.populate("book", "title author");
    await borrowing.populate("user", "name email");
    res.json({ message: "Borrowing approved.", borrowing: borrowing.toJSON() });
  } catch (error) {
    res
      .status(400)
      .json({
        message: "Could not approve reservation.",
        error: error.message,
      });
  }
});
router.patch("/borrowings/:id/return", librarianOnly, async (req, res) => {
  try {
    const item = await Borrowing.findOne({
      _id: req.params.id,
      status: "Borrowed",
    });
    if (!item)
      return res.status(404).json({ message: "Active borrowing not found." });
    item.status = "Returned";
    item.returnDate = new Date().toLocaleDateString();
    await item.save();
    await item.populate("book", "title author");
    await item.populate("user", "name email");
    res.json({ message: "Book marked as returned.", borrowing: item.toJSON() });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Could not return book.", error: error.message });
  }
});
// Students can review a book only after it has been returned to them.
router.post("/borrowings/:id/review", async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can submit book reviews." });
    }
    const rating = Number(req.body.rating);
    const comment = typeof req.body.comment === "string" ? req.body.comment.trim() : "";
    if (![1, 2, 3, 4, 5].includes(rating)) {
      return res.status(400).json({ message: "Rating must be 1, 2, 3, 4, or 5." });
    }
    if (!comment || comment.length > 1000) {
      return res.status(400).json({ message: "Please write a comment up to 1000 characters." });
    }
    const item = await Borrowing.findOne({ _id: req.params.id, user: req.user._id });
    if (!item) return res.status(404).json({ message: "Borrowed book not found." });
    if (item.status !== "Returned") {
      return res.status(400).json({ message: "You can review a book after it has been returned." });
    }
    if (item.review?.rating) {
      return res.status(409).json({ message: "You have already reviewed this book." });
    }
    item.review = { rating, comment };
    await item.save();
    await item.populate("book", "title author");
    res.status(201).json({ message: "Review submitted successfully.", borrowing: item.toJSON() });
  } catch (error) {
    res.status(400).json({ message: "Could not submit review.", error: error.message });
  }
});

module.exports = router;
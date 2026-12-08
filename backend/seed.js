require("dotenv").config();
const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const mongoose = require("mongoose");
const Book = require("./models/Book");
const Reservation = require("./models/Reservation");
const Borrowing = require("./models/Borrowing");

const STARTER_TITLES_TO_REMOVE = [
  "Clean Code",
  "Atomic Habits",
  "The Psychology of Money",
  "Introduction to Computer Science",
  "Artificial Intelligence",
  "A Brief History of Time"
];

const books = [];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const deletedBooks = await Book.deleteMany({ title: { $in: STARTER_TITLES_TO_REMOVE } });
    console.log(`Removed ${deletedBooks.deletedCount} starter books.`);

    const existingBookIds = await Book.distinct("_id");

    const deletedReservations = await Reservation.deleteMany({
      book: { $nin: existingBookIds }
    });
    console.log(`Removed ${deletedReservations.deletedCount} orphaned reservations.`);

    const deletedBorrowings = await Borrowing.deleteMany({
      book: { $nin: existingBookIds }
    });
    console.log(`Removed ${deletedBorrowings.deletedCount} orphaned borrowings.`);

    for (const book of books) {
      await Book.updateOne({ title: book.title }, { $setOnInsert: book }, { upsert: true });
    }

    console.log("Seed script finished.");
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
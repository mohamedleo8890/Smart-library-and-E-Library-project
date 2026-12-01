require("dotenv").config();
const mongoose = require("mongoose");
const Book = require("./models/Book");
const books = [
  { title: "Clean Code", author: "Robert C. Martin", category: "Programming", description: "A handbook of agile software craftsmanship." },
  { title: "Atomic Habits", author: "James Clear", category: "Self Development", description: "An easy and proven way to build good habits." },
  { title: "The Psychology of Money", author: "Morgan Housel", category: "Business", description: "Timeless lessons on wealth and happiness." },
  { title: "Introduction to Computer Science", author: "John Smith", category: "Programming", description: "An introduction to computer science." },
  { title: "Artificial Intelligence", author: "Stuart Russell", category: "Science", description: "A modern introduction to artificial intelligence." },
  { title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", description: "An exploration of space and time." }
];
(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    for (const book of books) await Book.updateOne({ title: book.title }, { $setOnInsert: book }, { upsert: true });
    console.log("Books seeded successfully.");
  } catch (error) { console.error(error); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();

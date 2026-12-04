require("dotenv").config();
const mongoose = require("mongoose");
const Book = require("./models/Book");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    for (const book of books) await Book.updateOne({ title: book.title }, { $setOnInsert: book }, { upsert: true });
    console.log("Books seeded successfully.");
  } catch (error) { console.error(error); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();

const express = require("express");

const app = express();

app.get("/", (req, res) => {
    res.send("Hello from Express!");
});

app.get("/api/hello", (req, res) => {
    res.json({ message: "Hello from the API" });
});

app.listen(4000, () => {
    console.log("Server running on http://localhost:4000");
});
const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
}

const authenticatedUser = (username,password)=>{ //returns boolean
//write code to check if username and password match the one we have in records.
}

// Only registered users can login
regd_users.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  const validUser = users.find(
    (user) => user.username === username && user.password === password
  );

  if (!validUser) {
    return res.status(401).json({ message: "Invalid login. Check username and password." });
  }

  const accessToken = jwt.sign({ username }, "your_secret_key", { expiresIn: "1h" });

  req.session.authorization = {
    accessToken,
    username
  };

  return res.status(200).json({ message: "Customer successfully logged in", token: accessToken });
});

// Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const reviewText = req.query.review;
  const username = req.session.authorization?.username;

  if (!username) {
    return res.status(401).json({ message: "User not authenticated." });
  }

  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }

  if (!reviewText) {
    return res.status(400).json({ message: "Review query parameter is required." });
  }

  if (!books[isbn].reviews) {
    books[isbn].reviews = {};
  }

  // Adds a new entry for this username or overwrites if this user already reviewed this ISBN
  books[isbn].reviews[username] = reviewText;

  return res.status(200).json({
    message: `Review for book ISBN ${isbn} added/updated by ${username}.`,
    reviews: books[isbn].reviews
  });
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization?.username;

  if (!username) {
    return res.status(401).json({ message: "User not authenticated." });
  }

  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }

  if (!book.reviews || !book.reviews[username]) {
    return res.status(404).json({ message: `No review found for user ${username} on ISBN ${isbn}.` });
  }

  delete book.reviews[username];

  return res.status(200).json({
    message: `Review by ${username} for ISBN ${isbn} deleted.`,
    reviews: book.reviews
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;

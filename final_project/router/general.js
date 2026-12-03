const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const axios = require('axios');
const BASE_URL = 'http://localhost:5000';


// Register a new user
public_users.post('/register', function (req, res) {
    const { username, password } = req.body;
  
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required." });
    }
  
    const userExists = users.some((user) => user.username === username);
    if (userExists) {
      return res.status(409).json({ message: "Username already exists." });
    }
  
    users.push({ username, password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Async helper to retrieve all books
const fetchAllBooks = () => {
    return new Promise((resolve, reject) => {
      if (books) {
        resolve({ data: books });
      } else {
        reject(new Error("Unable to fetch books"));
      }
    });
  };
  
  // Task 10: Get the book list available in the shop using async-await
  public_users.get('/', async function (req, res) {
    try {
      const response = await fetchAllBooks();
      return res.status(200).send(JSON.stringify(response.data, null, 4));
    } catch (error) {
      return res.status(500).json({ message: "Error retrieving books", error: error.message });
    }
  });

// Get book details based on ISBN
// Get the book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    const book = books[isbn];
  
    if (!book) {
      return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    }
  
    return res.status(200).send(JSON.stringify(book, null, 4));
});
  
// Get book details based on author
// Get book details based on author
public_users.get('/author/:author', function (req, res) {
    const authorParam = req.params.author;
    const keys = Object.keys(books);
    const matchingBooks = [];
  
    for (const key of keys) {
      if (books[key].author === authorParam) {
        matchingBooks.push(books[key]);
      }
    }
  
    if (matchingBooks.length === 0) {
      return res.status(404).json({ message: `No books found for author: ${authorParam}` });
    }
  
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  });


// Get all books based on title
public_users.get('/title/:title', function (req, res) {
    const titleParam = req.params.title;
    const keys = Object.keys(books);
    const matchingBooks = [];
  
    for (const key of keys) {
      if (books[key].title === titleParam) {
        matchingBooks.push(books[key]);
      }
    }
  
    if (matchingBooks.length === 0) {
      return res.status(404).json({ message: `No books found with title: ${titleParam}` });
    }
  
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  });

// Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    const book = books[isbn];
  
    if (!book) {
      return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    }
  
    return res.status(200).send(JSON.stringify(book.reviews, null, 4));
});

module.exports.general = public_users;

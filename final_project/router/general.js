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

// ---------- Promise helpers ----------

// Retrieve all books
const fetchAllBooks = () => {
  return new Promise((resolve, reject) => {
    if (books) {
      resolve({ data: books });
    } else {
      reject(new Error("Unable to fetch books"));
    }
  });
};

// Retrieve a book by ISBN
const fetchBookByISBN = (isbn) => {
  return new Promise((resolve, reject) => {
    const book = books[isbn];
    if (book) {
      resolve({ data: book });
    } else {
      reject(new Error(`Book with ISBN ${isbn} not found`));
    }
  });
};

// Retrieve books by author
const fetchBooksByAuthor = (author) => {
  return new Promise((resolve, reject) => {
    const matchingBooks = Object.values(books).filter(
      (book) => book.author === author
    );
    if (matchingBooks.length > 0) {
      resolve({ data: matchingBooks });
    } else {
      reject(new Error(`No books found for author: ${author}`));
    }
  });
};

// Retrieve books by title
const fetchBooksByTitle = (title) => {
  return new Promise((resolve, reject) => {
    const matchingBooks = Object.values(books).filter(
      (book) => book.title === title
    );
    if (matchingBooks.length > 0) {
      resolve({ data: matchingBooks });
    } else {
      reject(new Error(`No books found with title: ${title}`));
    }
  });
};

// ---------- Routes (async/await) ----------

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
  try {
    const response = await fetchAllBooks();
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books", error: error.message });
  }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
  try {
    const response = await fetchBookByISBN(req.params.isbn);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  try {
    const response = await fetchBooksByAuthor(req.params.author);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

// Get book details based on title
public_users.get('/title/:title', async function (req, res) {
  try {
    const response = await fetchBooksByTitle(req.params.title);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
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

// ---------- Axios client functions (async/await) ----------

const getAllBooksAxios = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return response.data;
  } catch (error) {
    console.error("Error fetching all books:", error.message);
  }
};

const getBookByISBNAxios = async (isbn) => {
  try {
    const response = await axios.get(`${BASE_URL}/isbn/${isbn}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching book by ISBN:", error.message);
  }
};

const getBooksByAuthorAxios = async (author) => {
  try {
    const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching books by author:", error.message);
  }
};

const getBooksByTitleAxios = async (title) => {
  try {
    const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching books by title:", error.message);
  }
};

module.exports.general = public_users;
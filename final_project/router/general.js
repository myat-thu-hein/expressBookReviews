const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Unable to register user. Username and password are required" });
    }
    if (isValid(username)) {
        return res.status(409).json({ message: "User already exists!" });
    }

    users.push({ username, password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Task 1: Get all books
public_users.get('/', function (req, res) {
    return res.status(200).send(JSON.stringify(books, null, 4));
});

// Task 2: Get book details by ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).send(JSON.stringify(books[isbn], null, 4));
    }
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// Task 3: Get book details by author
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author.toLowerCase();
    const result = [];

    Object.keys(books).forEach((key) => {
        if (books[key].author.toLowerCase() === author) {
            result.push({ isbn: key, title: books[key].title, reviews: books[key].reviews });
        }
    });

    if (result.length > 0) {
        return res.status(200).send(JSON.stringify({ booksbyauthor: result }, null, 4));
    }
    return res.status(404).json({ message: "No books found for this author" });
});

// Task 4: Get book details by title
public_users.get('/title/:title', function (req, res) {
    const title = req.params.title.toLowerCase();
    const result = [];

    Object.keys(books).forEach((key) => {
        if (books[key].title.toLowerCase() === title) {
            result.push({ isbn: key, author: books[key].author, reviews: books[key].reviews });
        }
    });

    if (result.length > 0) {
        return res.status(200).send(JSON.stringify({ booksbytitle: result }, null, 4));
    }
    return res.status(404).json({ message: "No books found with this title" });
});

// Task 5: Get book reviews by ISBN
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
    }
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});


// ============================================================
// Tasks 10-13: Same features using async/await with Axios
// ============================================================

// Helper: forward Axios errors with the right status code
const handleAxiosError = (error, res, fallbackMsg) => {
    if (error.response) {
        return res.status(error.response.status).json(error.response.data);
    }
    return res.status(500).json({ message: fallbackMsg, error: error.message });
};

// Task 10: Get all books using async/await with Axios
public_users.get('/async/books', async (req, res) => {
    try {
        const response = await axios.get(`${BASE_URL}/`);
        return res.status(200).json(response.data);
    } catch (error) {
        return handleAxiosError(error, res, "Error fetching book list");
    }
});

// Task 11: Get book details by ISBN using async/await with Axios
public_users.get('/async/isbn/:isbn', async (req, res) => {
    try {
        const response = await axios.get(`${BASE_URL}/isbn/${req.params.isbn}`);
        return res.status(200).json(response.data);
    } catch (error) {
        return handleAxiosError(error, res, "Error fetching book by ISBN");
    }
});

// Task 12: Get book details by author using async/await with Axios
public_users.get('/async/author/:author', async (req, res) => {
    try {
        const author = encodeURIComponent(req.params.author);
        const response = await axios.get(`${BASE_URL}/author/${author}`);
        return res.status(200).json(response.data);
    } catch (error) {
        return handleAxiosError(error, res, "Error fetching books by author");
    }
});

// Task 13: Get book details by title using async/await with Axios
public_users.get('/async/title/:title', async (req, res) => {
    try {
        const title = encodeURIComponent(req.params.title);
        const response = await axios.get(`${BASE_URL}/title/${title}`);
        return res.status(200).json(response.data);
    } catch (error) {
        return handleAxiosError(error, res, "Error fetching books by title");
    }
});

module.exports.general = public_users;
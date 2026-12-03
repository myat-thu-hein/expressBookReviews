const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

// Returns true if the username already exists
const isValid = (username) => {
    return users.some((user) => user.username === username);
}

// Returns true if username AND password match a registered user
const authenticatedUser = (username, password) => {
    return users.some((user) => user.username === username && user.password === password);
}

// Task 7: Login
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    if (!authenticatedUser(username, password)) {
        return res.status(401).json({ message: "Invalid login. Check username and password" });
    }

    // Create JWT and save it in the session
    const accessToken = jwt.sign({ data: username }, "access", { expiresIn: 60 * 60 });
    req.session.authorization = { accessToken, username };

    return res.status(200).json({ message: "User successfully logged in" });
});

// Task 8: Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review;
    const username = req.session.authorization.username;

    if (!books[isbn]) {
        return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    }
    if (!review) {
        return res.status(400).json({ message: "Review text is required as a query parameter (?review=...)" });
    }

    const alreadyReviewed = books[isbn].reviews.hasOwnProperty(username);
    books[isbn].reviews[username] = review; // same user -> overwrite, new user -> add

    return res.status(200).json({
        message: alreadyReviewed
            ? `Review for ISBN ${isbn} updated by ${username}`
            : `Review for ISBN ${isbn} added by ${username}`,
        reviews: books[isbn].reviews
    });
});

// Task 9: Delete a book review (only the logged-in user's own review)
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.session.authorization.username;

    if (!books[isbn]) {
        return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    }
    if (!books[isbn].reviews.hasOwnProperty(username)) {
        return res.status(404).json({ message: `No review by ${username} found for ISBN ${isbn}` });
    }

    delete books[isbn].reviews[username];

    return res.status(200).json({
        message: `Review for ISBN ${isbn} by ${username} deleted`,
        reviews: books[isbn].reviews
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
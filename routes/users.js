const express = require("express");
const store = require("../db/store");

const router = express.Router();

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

// Deliberately simple: something@something.tld with no spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value) {
  return isNonEmptyString(value) && EMAIL_PATTERN.test(value.trim());
}

// GET /users — list every user
router.get("/", (req, res) => {
  res.json(store.getAllUsers());
});

// GET /users/:id — fetch a single user, or 404 if it doesn't exist
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const user = store.getUserById(id);

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json(user);
});

// POST /users — create a user; name and email are required
router.post("/", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }

  const user = store.createUser({ name, email });
  res.status(201).json(user);
});

// PUT /users/:id — update name and email; 400 if invalid, 404 if unknown id
router.put("/:id", (req, res) => {
  const { name, email } = req.body;

  if (!isNonEmptyString(name) || !isNonEmptyString(email)) {
    return res
      .status(400)
      .json({ error: "name and email are required and must be non-empty strings" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "email must be a valid email address" });
  }

  const id = Number(req.params.id);

  if (!store.getUserById(id)) {
    return res.status(404).json({ error: "User not found" });
  }

  // The same user may keep their own email; only another user's email conflicts.
  const userWithSameEmail = store.getUserByEmail(email);
  if (userWithSameEmail && userWithSameEmail.id !== id) {
    return res.status(409).json({ error: "email is already in use" });
  }

  const user = store.updateUser(id, { name: name.trim(), email: email.trim() });
  res.json(user);
});

module.exports = router;

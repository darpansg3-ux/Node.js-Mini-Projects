
const express = require("express");
const app = express();
const port = process.env.PORT || 8080;
const path = require("path");
const crypto = require("crypto");
const methodOverride = require("method-override");

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

let posts = [
    {
        id: "1a",
        username: "apnaCollage",
        content: "Ilove coding"
    },
    {
        id: "2b",
        username: "Darpan",
        content: "Ilove coding"
    },
    {
        id: "3c",
        username: "door",
        content: "protecting is my work"
    }
];

function validatePostInput({ username, content }, { requireUsername = true } = {}) {
    const trimmedUsername = typeof username === "string" ? username.trim() : "";
    const trimmedContent = typeof content === "string" ? content.trim() : "";

    if (requireUsername && !trimmedUsername) {
        return {
            isValid: false,
            error: "Username cannot be empty.",
            username: trimmedUsername,
            content: trimmedContent
        };
    }

    if (!trimmedContent) {
        return {
            isValid: false,
            error: "Post content cannot be empty.",
            username: trimmedUsername,
            content: trimmedContent
        };
    }

    return {
        isValid: true,
        error: null,
        username: trimmedUsername,
        content: trimmedContent
    };
}

// Display all posts
app.get("/posts", (req, res) => {
    res.render("index.ejs", { posts });
});

// Show create post form
app.get("/posts/new", (req, res) => {
    res.render("new.ejs", { error: null, username: "", content: "" });
});

// Create a new post
app.post("/posts", (req, res) => {
    const validation = validatePostInput(req.body, { requireUsername: true });

    if (!validation.isValid) {
        return res.status(400).render("new.ejs", {
            error: validation.error,
            username: validation.username,
            content: validation.content
        });
    }

    let id = crypto.randomUUID();

    posts.push({
        id,
        username: validation.username,
        content: validation.content
    });

    res.redirect("/posts");
});

// Show edit form
app.get("/posts/:id/edit", (req, res) => {
    let { id } = req.params;

    let post = posts.find((p) => p.id === id);

    if (!post) {
        return res.status(404).send("Post not found");
    }

    res.render("edit.ejs", { post, error: null });
});

// Update post
app.post("/posts/:id", (req, res) => {
    let { id } = req.params;

    let post = posts.find((p) => p.id === id);

    if (!post) {
        return res.status(404).send("Post not found");
    }

    const validation = validatePostInput(
        { content: req.body.content },
        { requireUsername: false }
    );

    if (!validation.isValid) {
        return res.status(400).render("edit.ejs", {
            post: { ...post, content: validation.content },
            error: validation.error
        });
    }

    post.content = validation.content;

    res.redirect("/posts");
});

// Show individual post
app.get("/posts/:id", (req, res) => {
    let { id } = req.params;

    let post = posts.find((p) => p.id === id);

    if (!post) {
        return res.status(404).send("Post not found");
    }

    res.render("show.ejs", { post });
});
app.delete("/posts/:id", (req, res) => {

    let { id } = req.params;

    let post = posts.find((p) => p.id === id);

    if (!post) {
        return res.status(404).send("Post not found");
    }

    posts = posts.filter((p) => p.id !== id);

    res.redirect("/posts");

});
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

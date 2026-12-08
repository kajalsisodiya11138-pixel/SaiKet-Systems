
"use strict";

/* =========================================
   BLOGSPACE - BLOG MANAGEMENT APPLICATION
   Storage: Browser Local Storage
========================================= */

const STORAGE_KEY = "blogspace_posts_v1";

const elements = {
    form: document.getElementById("post-form"),
    title: document.getElementById("post-title"),
    subtitle: document.getElementById("post-subtitle"),
    content: document.getElementById("post-content"),

    coverInput: document.getElementById("cover-image"),
    coverPreview: document.getElementById("cover-preview"),
    coverPreviewImage: document.getElementById("cover-preview-image"),
    removeCover: document.getElementById("remove-cover"),

    articleImageInput: document.getElementById("article-image"),
    insertImageButton: document.getElementById("insert-image-btn"),
    articleImagesPreview: document.getElementById("article-images-preview"),

    search: document.getElementById("search-posts"),
    postsContainer: document.getElementById("posts-container"),
    totalPosts: document.getElementById("total-posts"),

    editorSection: document.getElementById("editor-section"),
    editorHeading: document.getElementById("editor-heading"),
    writeButton: document.getElementById("write-btn"),
    startWritingButton: document.getElementById("start-writing-btn"),
    closeEditor: document.getElementById("close-editor"),
    cancelEdit: document.getElementById("cancel-edit"),

    publishButton: document.getElementById("publish-btn"),
    formMessage: document.getElementById("form-message"),

    contentCount: document.getElementById("content-count"),
    readingTime: document.getElementById("reading-time"),

    hero: document.querySelector(".hero-section"),
    storiesSection: document.getElementById("stories"),
    articleView: document.getElementById("article-view"),
    articleDetail: document.getElementById("article-detail"),
    backToStories: document.getElementById("back-to-stories")
};

let posts = loadPosts();
let editingPostId = null;
let selectedCoverImage = "";
let articleImages = [];


/* =========================================
   STORAGE
========================================= */

function loadPosts() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return [];
        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            return [];
        }

        return parsedData.filter(post => {
            return (
                post &&
                typeof post.id === "string" &&
                typeof post.title === "string" &&
                typeof post.content === "string"
            );
        }).map(post => ({
            id: post.id,
            title: post.title,
            subtitle: typeof post.subtitle === "string" ? post.subtitle : "",
            content: post.content,
            coverImage: typeof post.coverImage === "string" ? post.coverImage : "",
            articleImages: Array.isArray(post.articleImages) ? post.articleImages : [],
            createdAt: post.createdAt || new Date().toISOString(),
            updatedAt: post.updatedAt || post.createdAt || new Date().toISOString()
        }));

    } catch (error) {
        console.error("Unable to load saved posts:", error);
        return [];
    }
}

function savePosts() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
        return true;
    } catch (error) {
        console.error("Unable to save posts:", error);
        return false;
    }
}


/* =========================================
   UTILITIES
========================================= */

function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatDate(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Recently";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function getReadingTime(content) {
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
}

function showMessage(message, isError = true) {
    elements.formMessage.textContent = message;
    elements.formMessage.style.color = isError ? "#c0392b" : "#1a8917";
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


/* =========================================
   IMAGE PROCESSING
========================================= */

// Compress images to reduce Local Storage usage.
function compressImage(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith("image/")) {
            reject(new Error("Please select a valid image."));
            return;
        }

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            reject(new Error("Only JPG, PNG and WebP images are supported."));
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            reject(new Error("Image size must be less than 2 MB."));
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            const image = new Image();

            image.onload = () => {
                const maxDimension = 1200;
                const scale = Math.min(
                    1,
                    maxDimension / Math.max(image.width, image.height)
                );

                const canvas = document.createElement("canvas");

                canvas.width = Math.max(1, Math.round(image.width * scale));
                canvas.height = Math.max(1, Math.round(image.height * scale));

                const context = canvas.getContext("2d");

                if (!context) {
                    reject(new Error("Image processing is not supported."));
                    return;
                }

                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);

                const compressed = canvas.toDataURL("image/jpeg", 0.78);

                resolve(compressed);
            };

            image.onerror = () => {
                reject(new Error("Unable to read this image."));
            };

            image.src = reader.result;
        };

        reader.onerror = () => {
            reject(new Error("Unable to load the selected file."));
        };

        reader.readAsDataURL(file);
    });
}


/* =========================================
   EDITOR
========================================= */

function openEditor() {
    elements.articleView.hidden = true;
    elements.hero.hidden = false;
    elements.storiesSection.hidden = false;

    elements.editorSection.hidden = false;
    elements.editorSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    elements.title.focus();
}

function resetForm() {
    elements.form.reset();

    editingPostId = null;
    selectedCoverImage = "";
    articleImages = [];

    elements.coverPreview.hidden = true;
    elements.coverPreviewImage.src = "";
    elements.coverInput.value = "";
    elements.articleImageInput.value = "";

    elements.articleImagesPreview.replaceChildren();

    elements.editorHeading.textContent = "Create a story";
    elements.publishButton.textContent = "Publish story ↗";

    elements.contentCount.textContent = "0";
    elements.readingTime.textContent = "1 min";

    showMessage("", false);
}

function closeEditorPanel() {
    elements.editorSection.hidden = true;
    resetForm();
}

function updateEditorStats() {
    const content = elements.content.value;

    elements.contentCount.textContent = content.length;
    elements.readingTime.textContent = `${getReadingTime(content)} min`;
}

function renderImagePreviews() {
    elements.articleImagesPreview.replaceChildren();

    articleImages.forEach(image => {
        const thumbnail = document.createElement("img");

        thumbnail.src = image.data;
        thumbnail.alt = "Article image preview";

        elements.articleImagesPreview.appendChild(thumbnail);
    });
}


/* =========================================
   COVER IMAGE
========================================= */

elements.coverInput.addEventListener("change", async () => {
    const file = elements.coverInput.files[0];

    if (!file) {
        return;
    }

    try {
        const imageData = await compressImage(file);

        selectedCoverImage = imageData;

        elements.coverPreviewImage.src = imageData;
        elements.coverPreview.hidden = false;

    } catch (error) {
        showMessage(error.message);
        elements.coverInput.value = "";
    }
});

elements.removeCover.addEventListener("click", () => {
    selectedCoverImage = "";
    elements.coverInput.value = "";
    elements.coverPreviewImage.src = "";
    elements.coverPreview.hidden = true;
});


/* =========================================
   ARTICLE IMAGE INSERTION
========================================= */

elements.insertImageButton.addEventListener("click", () => {
    elements.articleImageInput.click();
});

elements.articleImageInput.addEventListener("change", async () => {
    const file = elements.articleImageInput.files[0];

    if (!file) {
        return;
    }

    try {
        const imageData = await compressImage(file);
        const imageId = createId();

        articleImages.push({
            id: imageId,
            data: imageData
        });

        const marker = `\n[Image: ${imageId}]\n`;

        const textarea = elements.content;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;

        textarea.setRangeText(marker, start, end, "end");

        textarea.focus();

        renderImagePreviews();
        updateEditorStats();
        showMessage("Image added to your article.", false);

    } catch (error) {
        showMessage(error.message);
    }

    elements.articleImageInput.value = "";
});


/* =========================================
   POST RENDERING
========================================= */

function createPostCard(post) {
    const card = createElement("article", "post-card");

    if (post.coverImage) {
        const image = document.createElement("img");

        image.className = "post-card-image";
        image.src = post.coverImage;
        image.alt = post.title;
        image.loading = "lazy";

        card.appendChild(image);
    }

    const meta = createElement(
        "div",
        "post-meta",
        `Kajal Sisodiya · ${formatDate(post.createdAt)}`
    );

    const title = createElement("h3", "", post.title);

    const subtitle = createElement("p", "post-subtitle", post.subtitle);

    const excerpt = createElement(
        "p",
        "post-excerpt",
        post.content.replace(/\[Image: [^\]]+\]/g, " ").trim().slice(0, 180)
    );

    const footer = createElement("div", "post-card-footer");

    const reading = createElement(
        "span",
        "reading-time",
        `${getReadingTime(post.content)} min read`
    );

    const actions = createElement("div", "post-actions");

    const readButton = createElement("button", "", "Read story");
    readButton.type = "button";
    readButton.addEventListener("click", () => openArticle(post.id));

    const editButton = createElement("button", "", "Edit");
    editButton.type = "button";
    editButton.addEventListener("click", () => editPost(post.id));

    const deleteButton = createElement("button", "", "Delete");
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => deletePost(post.id));

    actions.append(readButton, editButton, deleteButton);
    footer.append(reading, actions);

    card.append(meta, title);

    if (post.subtitle) {
        card.appendChild(subtitle);
    }

    card.append(excerpt, footer);

    return card;
}

function renderPosts() {
    const searchTerm = elements.search.value.trim().toLowerCase();

    const filteredPosts = posts
        .filter(post => {
            return (
                post.title.toLowerCase().includes(searchTerm) ||
                post.subtitle.toLowerCase().includes(searchTerm) ||
                post.content.toLowerCase().includes(searchTerm)
            );
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    elements.postsContainer.replaceChildren();

    elements.totalPosts.textContent = posts.length;

    if (filteredPosts.length === 0) {
        const empty = createElement("div", "empty-state");

        const symbol = createElement("div", "empty-symbol", "✎");

        const heading = createElement(
            "h3",
            "",
            searchTerm ? "No matching stories found." : "Your reading journey starts here."
        );

        const description = createElement(
            "p",
            "",
            searchTerm
                ? "Try another search keyword."
                : "Be the first to publish a story on BlogSpace."
        );

        empty.append(symbol, heading, description);
        elements.postsContainer.appendChild(empty);

        return;
    }

    filteredPosts.forEach(post => {
        elements.postsContainer.appendChild(createPostCard(post));
    });
}


/* =========================================
   PUBLISH / UPDATE
========================================= */

elements.form.addEventListener("submit", event => {
    event.preventDefault();

    const title = elements.title.value.trim();
    const subtitle = elements.subtitle.value.trim();
    const content = elements.content.value.trim();

    if (title.length < 3) {
        showMessage("Title must contain at least 3 characters.");
        elements.title.focus();
        return;
    }

    if (content.length < 20) {
        showMessage("Your story must contain at least 20 characters.");
        elements.content.focus();
        return;
    }

    const existingPost = editingPostId
        ? posts.find(post => post.id === editingPostId)
        : null;

    const post = {
        id: editingPostId || createId(),
        title,
        subtitle,
        content,
        coverImage: selectedCoverImage,
        articleImages: [...articleImages],
        createdAt: existingPost ? existingPost.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    const previousPosts = [...posts];

    if (editingPostId) {
        posts = posts.map(item => item.id === editingPostId ? post : item);
    } else {
        posts.push(post);
    }

    if (!savePosts()) {
        posts = previousPosts;

        showMessage(
            "Storage is full. Remove some images or delete old stories and try again."
        );

        return;
    }

    closeEditorPanel();
    renderPosts();

    elements.storiesSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});


/* =========================================
   EDIT POST
========================================= */

function editPost(postId) {
    const post = posts.find(item => item.id === postId);

    if (!post) {
        return;
    }

    resetForm();

    editingPostId = post.id;

    elements.title.value = post.title;
    elements.subtitle.value = post.subtitle;
    elements.content.value = post.content;

    selectedCoverImage = post.coverImage || "";
    articleImages = Array.isArray(post.articleImages)
        ? [...post.articleImages]
        : [];

    if (selectedCoverImage) {
        elements.coverPreviewImage.src = selectedCoverImage;
        elements.coverPreview.hidden = false;
    }

    renderImagePreviews();
    updateEditorStats();

    elements.editorHeading.textContent = "Edit your story";
    elements.publishButton.textContent = "Save changes ↗";

    showMessage("You are editing an existing story.", false);

    openEditor();
}


/* =========================================
   DELETE POST
========================================= */

function deletePost(postId) {
    const confirmed = window.confirm(
        "Are you sure you want to delete this story?"
    );

    if (!confirmed) {
        return;
    }

    const previousPosts = [...posts];

    posts = posts.filter(post => post.id !== postId);

    if (!savePosts()) {
        posts = previousPosts;

        window.alert("Unable to delete the story. Please try again.");
        return;
    }

    renderPosts();
}


/* =========================================
   ARTICLE VIEW
========================================= */

function renderArticleContent(post) {
    const container = createElement("div", "article-body");

    const imageMap = new Map(
        (post.articleImages || []).map(image => [image.id, image.data])
    );

    const parts = post.content.split(/(\[Image: [^\]]+\])/g);

    parts.forEach(part => {
        const match = part.match(/^\[Image: ([^\]]+)\]$/);

        if (match) {
            const imageData = imageMap.get(match[1]);

            if (imageData) {
                const image = document.createElement("img");

                image.src = imageData;
                image.alt = "Article illustration";
                image.style.width = "100%";
                image.style.height = "auto";
                image.style.borderRadius = "6px";
                image.style.margin = "20px 0";

                container.appendChild(image);
            }

            return;
        }

        if (part.trim()) {
            const paragraph = createElement("p", "", part.trim());
            paragraph.style.marginBottom = "20px";

            container.appendChild(paragraph);
        }
    });

    return container;
}

function openArticle(postId) {
    const post = posts.find(item => item.id === postId);

    if (!post) {
        return;
    }

    elements.editorSection.hidden = true;
    elements.hero.hidden = true;
    elements.storiesSection.hidden = true;
    elements.articleView.hidden = false;

    elements.articleDetail.replaceChildren();

    const title = createElement("h1", "", post.title);
    const subtitle = createElement("p", "article-subtitle", post.subtitle);

    const meta = createElement(
        "div",
        "article-meta",
        `By Kajal Sisodiya · ${formatDate(post.createdAt)} · ${getReadingTime(post.content)} min read`
    );

    elements.articleDetail.append(title);

    if (post.subtitle) {
        elements.articleDetail.appendChild(subtitle);
    }

    elements.articleDetail.appendChild(meta);

    if (post.coverImage) {
        const cover = document.createElement("img");

        cover.className = "article-cover";
        cover.src = post.coverImage;
        cover.alt = post.title;

        elements.articleDetail.appendChild(cover);
    }

    elements.articleDetail.appendChild(renderArticleContent(post));

    elements.articleView.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function backToStories() {
    elements.articleView.hidden = true;
    elements.hero.hidden = false;
    elements.storiesSection.hidden = false;

    elements.storiesSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


/* =========================================
   EVENT LISTENERS
========================================= */

elements.writeButton.addEventListener("click", () => {
    resetForm();
    openEditor();
});

elements.startWritingButton.addEventListener("click", () => {
    resetForm();
    openEditor();
});

elements.closeEditor.addEventListener("click", closeEditorPanel);
elements.cancelEdit.addEventListener("click", closeEditorPanel);

elements.search.addEventListener("input", renderPosts);

elements.content.addEventListener("input", updateEditorStats);

elements.backToStories.addEventListener("click", backToStories);


/* =========================================
   INITIALIZE APPLICATION
========================================= */

renderPosts();
updateEditorStats();

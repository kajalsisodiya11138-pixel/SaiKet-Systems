
"use strict";

// DOM elements
const contactForm = document.getElementById("contactForm");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const searchInput = document.getElementById("searchInput");
const contactList = document.getElementById("contactList");
const totalContacts = document.getElementById("totalContacts");
const formMessage = document.getElementById("formMessage");

// Load saved contacts safely
function loadContacts() {
    try {
        const savedContacts = localStorage.getItem("contactly_contacts");
        const contacts = savedContacts ? JSON.parse(savedContacts) : [];

        return Array.isArray(contacts) ? contacts : [];
    } catch (error) {
        console.error("Unable to load contacts:", error);
        return [];
    }
}

let contacts = loadContacts();

// Save contacts in browser storage
function saveContacts() {
    try {
        localStorage.setItem("contactly_contacts", JSON.stringify(contacts));
        return true;
    } catch (error) {
        console.error("Unable to save contacts:", error);
        showFormMessage("Unable to save contacts. Check browser storage.", "error");
        return false;
    }
}

// Show form feedback
function showFormMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = `form-message ${type}`;
}

// Display contacts safely
function displayContacts(list = contacts) {
    totalContacts.textContent = contacts.length;
    contactList.replaceChildren();

    if (list.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";

        const icon = document.createElement("div");
        icon.textContent = searchInput.value.trim() ? "🔍" : "📭";

        const heading = document.createElement("h4");
        heading.textContent = searchInput.value.trim()
            ? "No matching contacts"
            : "No contacts yet";

        const description = document.createElement("p");
        description.textContent = searchInput.value.trim()
            ? "Try searching with another name."
            : "Add your first contact to get started.";

        emptyState.append(icon, heading, description);
        contactList.appendChild(emptyState);
        return;
    }

    list.forEach((contact) => {
        const card = document.createElement("article");
        card.className = "contact-card";

        const avatar = document.createElement("div");
        avatar.className = "avatar";
        avatar.textContent = contact.name.charAt(0).toUpperCase();

        const info = document.createElement("div");
        info.className = "contact-info";

        const name = document.createElement("h4");
        name.textContent = contact.name;

        const phone = document.createElement("p");
        phone.textContent = `☎ ${contact.phone}`;

        const email = document.createElement("p");
        email.textContent = `✉ ${contact.email}`;

        info.append(name, phone, email);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete ${contact.name}`);
        deleteButton.addEventListener("click", () => {
            deleteContact(contact.id);
        });

        card.append(avatar, info, deleteButton);
        contactList.appendChild(card);
    });
}

// Add a new contact
contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim().replace(/\s+/g, " ");
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();

    const phonePattern = /^\+?[0-9\s()-]{7,15}$/;

    if (!name || !phone || !email) {
        showFormMessage("Please fill in all fields.", "error");
        return;
    }

    if (!phonePattern.test(phone)) {
        showFormMessage("Please enter a valid phone number.", "error");
        return;
    }

    if (!emailInput.validity.valid) {
        showFormMessage("Please enter a valid email address.", "error");
        return;
    }

    const duplicate = contacts.some(
        (contact) => contact.phone.replace(/\D/g, "") === phone.replace(/\D/g, "")
    );

    if (duplicate) {
        showFormMessage("This phone number already exists.", "error");
        return;
    }

    const newContact = {
        id: crypto.randomUUID(),
        name,
        phone,
        email
    };

    contacts.unshift(newContact);

    if (!saveContacts()) {
        contacts.shift();
        return;
    }

    contactForm.reset();
    showFormMessage("Contact added successfully!", "success");
    displayContacts();
});

// Search contacts by name
searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();

    const filteredContacts = contacts.filter((contact) =>
        contact.name.toLowerCase().includes(query)
    );

    displayContacts(filteredContacts);
});

// Delete a contact
function deleteContact(id) {
    const contactIndex = contacts.findIndex((contact) => contact.id === id);

    if (contactIndex === -1) return;

    const deletedContact = contacts.splice(contactIndex, 1)[0];

    if (!saveContacts()) {
        contacts.splice(contactIndex, 0, deletedContact);
        return;
    }

    showFormMessage("Contact deleted successfully.", "success");

    const query = searchInput.value.trim().toLowerCase();
    const filteredContacts = contacts.filter((contact) =>
        contact.name.toLowerCase().includes(query)
    );

    displayContacts(filteredContacts);
});

// Initial display
displayContacts();

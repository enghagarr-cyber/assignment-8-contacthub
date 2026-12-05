// Get HTML Elements
const modal = document.getElementById("addContactModal");

const photoInput = document.getElementById("photoInput");
const photoPreview = document.getElementById("contactPhotoPreview");
const saveBtn = document.getElementById("saveContactBtn");

const nameInput = document.getElementById("contactName");
const phoneInput = document.getElementById("contactPhone");
const emailInput = document.getElementById("contactEmail");
const addressInput = document.getElementById("contactAddress");
const groupInput = document.getElementById("contactGroup");
const notesInput = document.getElementById("contactNotes");

const favoriteInput = document.getElementById("favorite");
const emergencyInput = document.getElementById("emergency");

const searchInput = document.getElementById("searchInput");

const emptyMessage = document.getElementById("emptyMessage");
const contactsList = document.getElementById("contactsList");

let selectedPhoto = "";

let contacts = [];

try {
    contacts = JSON.parse(localStorage.getItem("contacts")) || [];
} catch (error) {
    contacts = [];
}


// Save Contacts
function saveContacts() {
    try {
        localStorage.setItem("contacts", JSON.stringify(contacts));
        return true;
    } catch (error) {
        alert("Storage is full. Please choose a smaller photo.");
        return false;
    }
}


// Preview Photo
photoInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please choose an image file.");
        this.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Please choose an image smaller than 2 MB.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        selectedPhoto = event.target.result;

        // Use the existing circle in HTML
        photoPreview.innerHTML = "";

        const img = document.createElement("img");

        img.src = selectedPhoto;
        img.alt = "Contact Photo";

        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";

        photoPreview.appendChild(img);
    };

    reader.readAsDataURL(file);
});


// Update Statistics
function updateStats() {

    document.getElementById("totalCount").textContent =
        contacts.length;

    document.getElementById("favoriteCount").textContent =
        contacts.filter(contact => contact.favorite).length;

    document.getElementById("emergencyCount").textContent =
        contacts.filter(contact => contact.emergency).length;

    document.getElementById("contactsDescription").textContent =
        `Manage and organize your ${contacts.length} contacts`;
}


// Display Contacts
function displayContacts() {

    contactsList.innerHTML = "";

    const searchValue = searchInput.value.toLowerCase().trim();

    const filteredContacts = contacts.filter(contact =>

        contact.name.toLowerCase().includes(searchValue) ||
        contact.phone.toLowerCase().includes(searchValue) ||
        contact.email.toLowerCase().includes(searchValue)

    );

    emptyMessage.style.display =
        filteredContacts.length === 0 ? "block" : "none";


    filteredContacts.forEach(contact => {

        const column = document.createElement("div");
        column.className = "col-md-6 col-xl-4";

        const card = document.createElement("div");
        card.className = "card shadow-sm border-0 rounded-4 h-100";

        const body = document.createElement("div");
        body.className = "card-body p-3";


        // Contact Photo
        const top = document.createElement("div");
        top.className = "d-flex align-items-center gap-3 mb-3";

        if (contact.photo) {

            const img = document.createElement("img");

            img.src = contact.photo;
            img.alt = contact.name;
            img.className = "rounded-circle";

            img.style.width = "65px";
            img.style.height = "65px";
            img.style.objectFit = "cover";

            top.appendChild(img);

        } else {

            const icon = document.createElement("div");

            icon.className =
                "bg-primary text-white rounded-circle d-flex align-items-center justify-content-center";

            icon.style.width = "65px";
            icon.style.height = "65px";

            icon.innerHTML = '<i class="bi bi-person-fill fs-2"></i>';

            top.appendChild(icon);
        }


        // Contact Name and Group
        const details = document.createElement("div");

        const title = document.createElement("h6");
        title.className = "fw-bold mb-1";
        title.textContent = contact.name;

        const group = document.createElement("small");
        group.className = "text-muted";
        group.textContent = contact.group || "No group";

        details.append(title, group);
        top.appendChild(details);


        // Phone
        const phone = document.createElement("p");
        phone.className = "mb-2";
        phone.textContent = "☎ " + contact.phone;


        body.append(top, phone);


        // Email
        if (contact.email) {
            const email = document.createElement("p");
            email.className = "text-muted small mb-2";
            email.textContent = contact.email;
            body.appendChild(email);
        }


        // Address
        if (contact.address) {
            const address = document.createElement("p");
            address.className = "text-muted small mb-2";
            address.textContent = contact.address;
            body.appendChild(address);
        }


        // Notes
        if (contact.notes) {
            const notes = document.createElement("p");
            notes.className = "text-muted small mb-2";
            notes.textContent = contact.notes;
            body.appendChild(notes);
        }


        // Buttons
        const actions = document.createElement("div");
        actions.className =
            "d-flex justify-content-between align-items-center mt-3";

        const badges = document.createElement("div");


        // Favorite Button
        const favoriteBtn = document.createElement("button");
        favoriteBtn.className = "btn btn-light me-2";
        favoriteBtn.innerHTML = contact.favorite ? "⭐" : "☆";

        favoriteBtn.addEventListener("click", function () {
            toggleFavorite(contact.id);
        });


        // Emergency Button
        const emergencyBtn = document.createElement("button");
        emergencyBtn.className = "btn btn-light me-2";
        emergencyBtn.innerHTML = contact.emergency ? "💗" : "♡";

        emergencyBtn.addEventListener("click", function () {
            toggleEmergency(contact.id);
        });


        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "btn btn-sm btn-outline-danger";
        deleteBtn.innerHTML = '<i class="bi bi-trash"></i>';

        deleteBtn.addEventListener("click", function () {
            deleteContact(contact.id);
        });


        badges.append(favoriteBtn, emergencyBtn);

        actions.append(badges, deleteBtn);

        body.appendChild(actions);

        card.appendChild(body);
        column.appendChild(card);

        contactsList.appendChild(column);

    });

    updateStats();
    displaySidebar();
}


// Display Sidebar
function displaySidebar() {

    const favoritesList = document.getElementById("favoritesList");
    const emergencyList = document.getElementById("emergencyList");

    const favorites = contacts.filter(contact => contact.favorite);
    const emergencies = contacts.filter(contact => contact.emergency);

    favoritesList.innerHTML = "";
    emergencyList.innerHTML = "";

    if (favorites.length === 0) {

        favoritesList.innerHTML =
            '<p class="text-center text-muted py-4 mb-0">No favorites yet</p>';

    } else {

        favorites.forEach(contact => {

            const item = document.createElement("p");
            item.className = "mb-2";
            item.textContent = "⭐ " + contact.name;

            favoritesList.appendChild(item);

        });
    }


    if (emergencies.length === 0) {

        emergencyList.innerHTML =
            '<p class="text-center text-muted py-4 mb-0">No emergency contacts</p>';

    } else {

        emergencies.forEach(contact => {

            const item = document.createElement("p");
            item.className = "mb-2";
            item.textContent = "💗 " + contact.name;

            emergencyList.appendChild(item);

        });
    }
}


// Add Contact
saveBtn.addEventListener("click", function () {

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!name || !phone) {
        alert("Please enter name and phone number.");
        return;
    }

    const contact = {

        id: Date.now(),

        name: name,
        phone: phone,
        email: emailInput.value.trim(),
        address: addressInput.value.trim(),

        group: groupInput.value,
        notes: notesInput.value.trim(),

        favorite: favoriteInput.checked,
        emergency: emergencyInput.checked,

        photo: selectedPhoto

    };

    contacts.push(contact);

    if (!saveContacts()) {
        contacts.pop();
        return;
    }

    displayContacts();

    bootstrap.Modal.getOrCreateInstance(modal).hide();

    resetForm();

});


// Reset Form
function resetForm() {

    nameInput.value = "";
    phoneInput.value = "";
    emailInput.value = "";
    addressInput.value = "";

    groupInput.selectedIndex = 0;
    notesInput.value = "";

    favoriteInput.checked = false;
    emergencyInput.checked = false;

    photoInput.value = "";
    selectedPhoto = "";

    photoPreview.innerHTML =
        '<i class="bi bi-person-fill"></i>';
}


// Search Contacts
searchInput.addEventListener("input", displayContacts);


// Toggle Favorite
function toggleFavorite(id) {

    contacts = contacts.map(contact =>

        contact.id === id
            ? { ...contact, favorite: !contact.favorite }
            : contact

    );

    saveContacts();
    displayContacts();
}


// Toggle Emergency
function toggleEmergency(id) {

    contacts = contacts.map(contact =>

        contact.id === id
            ? { ...contact, emergency: !contact.emergency }
            : contact

    );

    saveContacts();
    displayContacts();
}


// Delete Contact
function deleteContact(id) {

    if (confirm("Are you sure you want to delete this contact?")) {

        contacts = contacts.filter(contact => contact.id !== id);

        saveContacts();
        displayContacts();
    }
}


// Reset Photo When Modal Closes
modal.addEventListener("hidden.bs.modal", resetForm);


// Load Saved Contacts
displayContacts();

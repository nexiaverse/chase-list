const addButton = document.getElementById("add-card");
const dialog = document.getElementById("card-dialog");
const form = document.getElementById("card-form");
const cancelButton = document.getElementById("cancel-card");

const imageInput = document.getElementById("card-image");
const imageUrl = document.getElementById("image-url");
const preview = document.getElementById("image-preview");

// Open dialog
addButton.addEventListener("click", () => {
    dialog.showModal();
});

// Close dialog
cancelButton.addEventListener("click", () => {
    dialog.close();
});

// Preview uploaded image
imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        preview.src = reader.result;
        preview.hidden = false;
        imageUrl.value = "";
    };

    reader.readAsDataURL(file);
});

// Preview image from URL
imageUrl.addEventListener("input", () => {
    const url = imageUrl.value.trim();

    imageInput.value = "";

    if (url.startsWith("https://")) {
        preview.src = url;
        preview.hidden = false;
    } else {
        preview.removeAttribute("src");
        preview.hidden = true;
    }
});

// Hide invalid image preview
preview.addEventListener("error", () => {
    preview.hidden = true;
});

// Prevent form from reloading the page
form.addEventListener("submit", (event) => {
    event.preventDefault();
});

// Reset form after closing
dialog.addEventListener("close", () => {
    form.reset();
    preview.removeAttribute("src");
    preview.hidden = true;
});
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
const cardGrid = document.getElementById("card-grid");

let cards = JSON.parse(
    localStorage.getItem("chaseCards") || "[]"
);

function saveCards() {
    try {
        localStorage.setItem(
            "chaseCards",
            JSON.stringify(cards)
        );
        return true;
    } catch (error) {
        alert("Unable to save. Storage may be full or unavailable.");
        return false;
    }
}

function renderCards() {
    cardGrid.innerHTML = "";

    cards.forEach((card, index) => {
        const tile = document.createElement("article");
        tile.className = "chase-card";

        if (card.purchased) {
            tile.classList.add("purchased");
        }

        tile.innerHTML = `
            <button class="delete-card"
                aria-label="Delete card">×</button>
            <img class="card-art" alt="">
            <h3 class="card-name"></h3>
            <p class="card-set"></p>
            <p class="card-price"></p>
            <label class="purchase-status">
                <input type="checkbox">
                Purchased
            </label>
        `;

        tile.querySelector(".card-art").src = card.image;
        tile.querySelector(".card-art").alt = card.name;
        tile.querySelector(".card-name").textContent = card.name;
        tile.querySelector(".card-set").textContent = card.set;
        tile.querySelector(".card-price").textContent =
            "€ " + Number(card.price).toFixed(2);

        const checkbox = tile.querySelector(
            'input[type="checkbox"]'
        );

        checkbox.checked = card.purchased;

        checkbox.addEventListener("change", () => {
            const previous = card.purchased;
            card.purchased = checkbox.checked;

            if (!saveCards()) {
                card.purchased = previous;
            }

            renderCards();
        });

        tile.querySelector(".delete-card")
            .addEventListener("click", () => {
                if (confirm("Remove this card?")) {
                    const removed = cards.splice(index, 1);

                    if (!saveCards()) {
                        cards.splice(index, 0, removed[0]);
                    }

                    renderCards();
                }
            });

        cardGrid.appendChild(tile);
    });
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fields = form.querySelectorAll(
        'input:not([type="file"])'
    );

    const name = fields[1].value.trim();
    const set = fields[2].value.trim();
    const price = fields[3].value;

    const image = preview.getAttribute("src");

    if (!name || !image || preview.hidden ||
        !preview.complete || !preview.naturalWidth ||
        price === "" || !Number.isFinite(Number(price)) ||
        Number(price) < 0) {
        alert("Please enter a name, valid image and price.");
        return;
    }

    cards.push({
        name: name,
        set: set,
        price: price,
        image: image,
        purchased: false
    });

    if (!saveCards()) {
        cards.pop();
        return;
    }

    renderCards();
    dialog.close();
});

renderCards();
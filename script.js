
const searchInput = document.querySelector(".search-box input");
const searchButton = document.querySelector(".search-box button");

// Search Deals
searchButton.addEventListener("click", function () {

    const searchValue = searchInput.value.trim();

    if (searchValue === "") {
        alert("Please enter a brand or product name.");
        return;
    }

    searchButton.disabled = true;
    searchButton.innerText = "Searching...";

    fetch("https://velora-bot.app.n8n.cloud/webhook/velora-search", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            search: searchValue
        })
    })
    .then(response => {
    console.log("Status:", response.status);
    console.log("Response OK:", response.ok);
    return response.text();
})
    .then(data => {

        console.log("Velora response:", data);

        const results = document.getElementById("search-results");
        const latestDeals = document.getElementById("latest-deals");

        // Clear previous latest deals
        if (searchValue.toLowerCase() === "all deals") {
            latestDeals.innerHTML = "";
        }

        // Patterns to read AI response
        const dealPattern = /^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*\$?([\d,.]+)\s*\|\s*\$?([\d,.]+)\s*\|\s*([\d.]+%?)\s*\|\s*([^|]+?)\s*\|$/gm;

        const simpleDealPattern = /\*\*Product:\*\*\s*(.*?)\s*\n\*\*Original Price:\*\*\s*\$?([\d,.]+)\s*\n\*\*Sale Price:\*\*\s*\$?([\d,.]+)\s*\n\*\*Discount:\*\*\s*([\d.]+%?)\s*\n\*\*Country:\*\*\s*(.*)/g;

        const cleanData = data.replace(/\\n/g, "\n").replace(/\r/g, "");
        let deals = [...cleanData.matchAll(dealPattern)];

        if (deals.length === 0) {
            deals = [...cleanData.matchAll(simpleDealPattern)];
        }

        results.innerHTML = "";

        if (deals.length > 0) {

            deals.forEach(deal => {

                const card = document.createElement("div");
                card.className = "deal-card";

                const isTable = deal[6] !== undefined;

                const brand = document.createElement("h3");
                brand.textContent = isTable ? deal[1].trim() : searchValue;

                const product = document.createElement("h4");
                product.textContent = isTable ? deal[2].trim() : deal[1].trim();

                const original = document.createElement("p");
                original.textContent = "Original Price: $" + (isTable ? deal[3] : deal[2]);

                const sale = document.createElement("p");
                sale.textContent = "Sale Price: $" + (isTable ? deal[4] : deal[3]);

                const discount = document.createElement("span");
                discount.textContent = (isTable ? deal[5] : deal[4]) + " OFF";

                const country = document.createElement("p");
                country.textContent = "Country: " + (isTable ? deal[6].trim() : deal[5].trim());

                card.append(brand, product, original, sale, discount, country);
                results.appendChild(card);

                // Also show all deals in Explore Latest Deals
                if (searchValue.toLowerCase() === "all deals") {
                    latestDeals.appendChild(card.cloneNode(true));
                }

            });

        } else {
            results.innerText = data;
        }

    })
    .catch(error => {

        console.log("Error:", error);

        document.getElementById("search-results").innerText =
            "Something went wrong. Please try again.";

    })
    .finally(() => {

        searchButton.disabled = false;
        searchButton.innerText = "Search";

    });

});


// Automatically Load Latest Deals
window.addEventListener("load", function () {

    searchInput.value = "all deals";
    searchButton.click();

});


// Favourite Brands + View Deals

const followButtons = document.querySelectorAll(".brand-card button");
const favouriteList = document.getElementById("favourite-list");

function showFavouriteBrands() {

    let savedBrands = JSON.parse(localStorage.getItem("veloraBrands")) || [];

    favouriteList.innerHTML = "";

    if (savedBrands.length === 0) {
        favouriteList.innerHTML = "<p>You have not followed any brands yet.</p>";

    } else {

        savedBrands.forEach(brand => {

            const item = document.createElement("div");
            item.className = "favourite-item";

            const heading = document.createElement("h3");
            heading.textContent = brand;

            const viewButton = document.createElement("button");
            viewButton.textContent = "View Deals";

            viewButton.addEventListener("click", function () {

                searchInput.value = brand;
                searchButton.click();

                document.getElementById("search-results")
                    .scrollIntoView({ behavior: "smooth" });

            });

            item.append(heading, viewButton);
            favouriteList.appendChild(item);

        });

    }

    // Update Follow button labels
    followButtons.forEach(button => {

        const brand = button.parentElement.querySelector("h3").textContent;

        button.textContent = savedBrands.includes(brand) ? "Following" : "Follow";

    });

}


// Follow / Unfollow Brands
followButtons.forEach(button => {

    button.addEventListener("click", function () {

        const brand = button.parentElement.querySelector("h3").textContent;

        let savedBrands = JSON.parse(localStorage.getItem("veloraBrands")) || [];

        if (savedBrands.includes(brand)) {

            savedBrands = savedBrands.filter(item => item !== brand);

        } else {

            savedBrands.push(brand);

        }

        localStorage.setItem("veloraBrands", JSON.stringify(savedBrands));

        showFavouriteBrands();

    });

});


// Display saved favourite brands
showFavouriteBrands();

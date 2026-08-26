document.addEventListener("DOMContentLoaded", () => {

    // Initialize Lucide icons
    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

    // =========================
    // LIKE BUTTONS
    // =========================

    const likeButtons = document.querySelectorAll(".action-like");

    likeButtons.forEach(button => {
        button.addEventListener("click", () => {

            const countSpan = button.querySelector(".count");
            let currentCount = parseFloat(countSpan.textContent);

            if (button.classList.contains("liked")) {
                button.classList.remove("liked");

                currentCount -= 0.1;
                countSpan.textContent = currentCount.toFixed(1) + "k";

                const icon = button.querySelector("svg");
                if (icon) {
                    icon.setAttribute("fill", "none");
                }

            } else {
                button.classList.add("liked");

                currentCount += 0.1;
                countSpan.textContent = currentCount.toFixed(1) + "k";

                const icon = button.querySelector("svg");
                if (icon) {
                    icon.setAttribute("fill", "currentColor");
                }
            }
        });
    });


    // =========================
    // MESSAGE SEARCH
    // =========================

    const searchInput = document.getElementById("sidebarSearch");

    if (searchInput) {

        searchInput.addEventListener("input", (event) => {

            const query = event.target.value.toLowerCase();

            const messages =
                document.querySelectorAll(".message-item");

            messages.forEach(message => {

                const name =
                    message.querySelector("h5")?.textContent.toLowerCase() || "";

                const text =
                    message.querySelector("p")?.textContent.toLowerCase() || "";

                if (
                    name.includes(query) ||
                    text.includes(query)
                ) {
                    message.style.display = "flex";
                } else {
                    message.style.display = "none";
                }

            });

        });

    }


    // =========================
    // SIDEBAR NAVIGATION
    // =========================

    const navItems = document.querySelectorAll(".nav-item");

    navItems.forEach(item => {

        item.addEventListener("click", (event) => {

            event.preventDefault();

            // Remove active state
            navItems.forEach(nav => {
                nav.classList.remove("active");
            });

            // Add active state
            item.classList.add("active");

            // Get section name
            const section = item.dataset.section;

            console.log("Selected:", section);

            // Show prototype message
            showSection(section);

        });

    });


    // =========================
    // SECTION SWITCHER
    // =========================

    function showSection(section) {

        const feed = document.querySelector(".feed-container");

        if (!feed) return;

        if (section === "home") {

            feed.innerHTML = `
                <h1 class="section-title">Home</h1>
                <p class="section-description">
                    Your personalized LidShare feed.
                </p>
            `;

        }

        else if (section === "shares") {

            feed.innerHTML = `
                <h1 class="section-title">Shares</h1>
                <p class="section-description">
                    Temporary posts and videos shared by users.
                </p>

                <div class="empty-section">
                    📤
                    <h2>Shares</h2>
                    <p>Temporary content will appear here.</p>
                </div>
            `;

        }

        else if (section === "lids") {

            feed.innerHTML = `
                <h1 class="section-title">Lids</h1>
                <p class="section-description">
                    Discover short-form content from the LidShare community.
                </p>

                <div class="empty-section">
                    🎬
                    <h2>Lids</h2>
                    <p>Short-form posts and videos will appear here.</p>
                </div>
            `;

        }

        else if (section === "messages") {

            feed.innerHTML = `
                <h1 class="section-title">Messages</h1>
                <p class="section-description">
                    Chat with other LidShare users.
                </p>

                <div class="empty-section">
                    💬
                    <h2>Your Messages</h2>
                    <p>Your conversations will appear here.</p>
                </div>
            `;

        }

        else if (section === "long-lids") {

            feed.innerHTML = `
                <h1 class="section-title">Long Lids</h1>
                <p class="section-description">
                    Long-form video content.
                </p>

                <div class="empty-section">
                    🕒
                    <h2>Coming Later</h2>
                    <p>Long Lids will be introduced in a future version.</p>
                </div>
            `;

        }

        else if (section === "profile") {

            feed.innerHTML = `
                <h1 class="section-title">Profile</h1>
                <p class="section-description">
                    Your LidShare account.
                </p>

                <div class="empty-section">
                    👤
                    <h2>Your Profile</h2>
                    <p>Your posts, Lids, Shares and account information.</p>
                </div>
            `;

        }

        // Re-render icons
        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }
    }


    // =========================
    // TABS
    // =========================

    const tabButtons = document.querySelectorAll(".tab-btn");

    tabButtons.forEach(tab => {

        tab.addEventListener("click", () => {

            tabButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            tab.classList.add("active");

            console.log(
                "Switched to:",
                tab.dataset.tab
            );

        });

    });

});
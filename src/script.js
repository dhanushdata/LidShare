document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       LIDSHARE DASHBOARD
       Main JavaScript
    ===================================================== */


    // =====================================================
    // LUCIDE ICONS
    // =====================================================

    function refreshIcons() {

        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }

    }

    refreshIcons();


    // =====================================================
    // SAVE THE ORIGINAL HOME FEED
    // =====================================================

    const feed = document.querySelector(".feed-container");

    if (!feed) {
        console.error("LidShare feed container was not found.");
        return;
    }

    /*
        IMPORTANT:

        We save the original feed when the page loads.

        This prevents the Home button from permanently
        destroying the original posts.
    */

    const originalHomeFeed = feed.innerHTML;


    // =====================================================
    // LIKE BUTTONS
    // =====================================================

    function initializeLikeButtons() {

        const likeButtons =
            document.querySelectorAll(".action-like");


        likeButtons.forEach(button => {

            /*
                Prevent adding the same event listener
                multiple times.
            */

            if (button.dataset.likeInitialized === "true") {
                return;
            }

            button.dataset.likeInitialized = "true";


            button.addEventListener("click", () => {

                const countSpan =
                    button.querySelector(".count");

                if (!countSpan) {
                    return;
                }


                let currentCount =
                    parseFloat(
                        countSpan.textContent
                    );


                if (Number.isNaN(currentCount)) {
                    return;
                }


                const icon =
                    button.querySelector("svg");


                // =========================
                // UNLIKE
                // =========================

                if (button.classList.contains("liked")) {

                    button.classList.remove("liked");

                    currentCount -= 0.1;


                    /*
                        Prevent the count from
                        becoming negative.
                    */

                    currentCount =
                        Math.max(currentCount, 0);


                    countSpan.textContent =
                        currentCount.toFixed(1) + "k";


                    if (icon) {

                        icon.setAttribute(
                            "fill",
                            "none"
                        );

                    }

                }


                // =========================
                // LIKE
                // =========================

                else {

                    button.classList.add("liked");

                    currentCount += 0.1;


                    countSpan.textContent =
                        currentCount.toFixed(1) + "k";


                    if (icon) {

                        icon.setAttribute(
                            "fill",
                            "currentColor"
                        );

                    }

                }

            });

        });

    }


    initializeLikeButtons();


    // =====================================================
    // MESSAGE SEARCH
    // =====================================================

    const searchInput =
        document.getElementById("sidebarSearch");


    if (searchInput) {

        searchInput.addEventListener(
            "input",
            event => {

                const query =
                    event.target.value
                        .trim()
                        .toLowerCase();


                const messages =
                    document.querySelectorAll(
                        ".message-item"
                    );


                messages.forEach(message => {

                    const name =
                        message
                            .querySelector("h5")
                            ?.textContent
                            .toLowerCase() || "";


                    const text =
                        message
                            .querySelector("p")
                            ?.textContent
                            .toLowerCase() || "";


                    const matches =
                        name.includes(query) ||
                        text.includes(query);


                    message.style.display =
                        matches ? "flex" : "none";

                });

            }
        );

    }


    // =====================================================
    // ALL NAVIGATION ITEMS
    // =====================================================

    const desktopNavItems =
        document.querySelectorAll(
            ".nav-item"
        );


    const mobileNavItems =
        document.querySelectorAll(
            ".mobile-nav-item"
        );


    /*
        Combine desktop and mobile navigation
        into one NodeList.

        This means both navigation systems
        use the same logic.
    */

    const allNavItems = [
        ...desktopNavItems,
        ...mobileNavItems
    ];


    // =====================================================
    // UPDATE ACTIVE NAVIGATION
    // =====================================================

    function updateActiveNavigation(section) {

        allNavItems.forEach(item => {

            const isActive =
                item.dataset.section === section;


            item.classList.toggle(
                "active",
                isActive
            );


            if (isActive) {

                item.setAttribute(
                    "aria-current",
                    "page"
                );

            } else {

                item.removeAttribute(
                    "aria-current"
                );

            }

        });

    }


    // =====================================================
    // NAVIGATION CLICK EVENTS
    // =====================================================

    allNavItems.forEach(item => {

        item.addEventListener(
            "click",
            event => {

                event.preventDefault();


                const section =
                    item.dataset.section;


                if (!section) {
                    return;
                }


                updateActiveNavigation(
                    section
                );


                showSection(section);

            }
        );

    });


    // =====================================================
    // SECTION SWITCHER
    // =====================================================

    function showSection(section) {


        // =================================================
        // HOME
        // =================================================

        if (section === "home") {

            /*
                RESTORE THE ORIGINAL FEED.

                This is the major fix.
            */

            feed.innerHTML =
                originalHomeFeed;


            /*
                Reinitialize buttons because the
                original HTML was inserted again.
            */

            initializeLikeButtons();


            refreshIcons();


            /*
                Return the feed to the top.
            */

            feed.scrollTo({
                top: 0,
                behavior: "smooth"
            });


            return;

        }


        // =================================================
        // SHARES
        // =================================================

        if (section === "shares") {

            feed.innerHTML = `

                <section class="section-view">

                    <h1 class="section-title">
                        Shares
                    </h1>

                    <p class="section-description">
                        Temporary posts that disappear
                        after 24 hours.
                    </p>


                    <div class="empty-section">

                        <div class="section-icon">
                            📤
                        </div>

                        <h2>
                            Shares
                        </h2>

                        <p>
                            Share moments with your
                            community. Shares remain
                            available for 24 hours.
                        </p>

                    </div>

                </section>

            `;


            refreshIcons();

            return;

        }


        // =================================================
        // LIDS
        // =================================================

        if (section === "lids") {

            feed.innerHTML = `

                <section class="section-view">

                    <h1 class="section-title">
                        Lids
                    </h1>

                    <p class="section-description">
                        Short-form videos made for
                        quick discovery.
                    </p>


                    <div class="empty-section">

                        <div class="section-icon">
                            🎬
                        </div>

                        <h2>
                            Lids
                        </h2>

                        <p>
                            Discover short-form videos
                            from the LidShare community.
                        </p>

                    </div>

                </section>

            `;


            refreshIcons();

            return;

        }


        // =================================================
        // MESSAGES
        // =================================================

        if (section === "messages") {

            feed.innerHTML = `

                <section class="section-view">

                    <h1 class="section-title">
                        Messages
                    </h1>

                    <p class="section-description">
                        Connect and chat with other
                        LidShare users.
                    </p>


                    <div class="empty-section">

                        <div class="section-icon">
                            💬
                        </div>

                        <h2>
                            Your Messages
                        </h2>

                        <p>
                            Your conversations will
                            appear here.
                        </p>

                    </div>

                </section>

            `;


            refreshIcons();

            return;

        }


        // =================================================
        // LONG LIDS
        // =================================================

        if (section === "long-lids") {

            feed.innerHTML = `

                <section class="section-view">

                    <h1 class="section-title">
                        Long Lids
                    </h1>

                    <p class="section-description">
                        Long-form videos and deeper
                        stories.
                    </p>


                    <div class="empty-section">

                        <div class="section-icon">
                            🕒
                        </div>

                        <h2>
                            Coming Later
                        </h2>

                        <p>
                            Long Lids will be introduced
                            in a future version of LidShare.
                        </p>

                    </div>

                </section>

            `;


            refreshIcons();

            return;

        }


        // =================================================
        // PROFILE
        // =================================================

        if (section === "profile") {

            feed.innerHTML = `

                <section class="section-view">

                    <h1 class="section-title">
                        Profile
                    </h1>

                    <p class="section-description">
                        Manage your LidShare profile
                        and content.
                    </p>


                    <div class="empty-section">

                        <div class="section-icon">
                            👤
                        </div>

                        <h2>
                            Your Profile
                        </h2>

                        <p>
                            Your posts, Lids, Shares,
                            followers and account
                            information will appear here.
                        </p>

                    </div>

                </section>

            `;


            refreshIcons();

            return;

        }

    }


    // =====================================================
    // FEED FILTER TABS
    // =====================================================

    const tabButtons =
        document.querySelectorAll(
            ".tab-btn"
        );


    tabButtons.forEach(tab => {

        tab.addEventListener(
            "click",
            () => {

                tabButtons.forEach(
                    button => {

                        button.classList.remove(
                            "active"
                        );

                    }
                );


                tab.classList.add(
                    "active"
                );


                console.log(
                    "LidShare feed:",
                    tab.dataset.tab
                );

            }
        );

    });


    // =====================================================
    // MESSAGE COMPOSE BUTTON
    // =====================================================

    const editButton =
        document.querySelector(
            ".edit-icon"
        );


    if (editButton) {

        editButton.addEventListener(
            "click",
            () => {

                console.log(
                    "Compose message clicked."
                );

                /*
                    Messaging UI can be connected
                    here later.
                */

            }
        );

    }


    // =====================================================
    // INITIAL STATE
    // =====================================================

    updateActiveNavigation("home");


    console.log(
        "LidShare dashboard initialized successfully."
    );

});
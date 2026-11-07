document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    /* =========================================================
       LIDSHARE DASHBOARD
       Production-oriented frontend prototype
       ========================================================= */


    /* =========================================================
       DOM HELPERS
       ========================================================= */

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        Array.from(parent.querySelectorAll(selector));

    const CONFIG = Object.freeze({
        allowedMediaProtocols: Object.freeze(["http:", "https:"]),
        countFormatting: Object.freeze({
            millionThreshold: 1000000,
            thousandThreshold: 1000,
            decimalPlaces: 1
        }),
        time: Object.freeze({
            millisecondsPerMinute: 60000,
            millisecondsPerHour: 3600000,
            millisecondsPerDay: 86400000,
            minutesPerHour: 60,
            hoursPerDay: 24,
            daysPerWeek: 7,
            shareLifetimeHours: 24,
            updateIntervalMs: 60000
        }),
        previewLengths: Object.freeze({
            comment: 40,
            share: 50
        })
    });


    /* =========================================================
       DOM REFERENCES
       ========================================================= */

    const sidebar = $(".left-sidebar");
    const toggleBtn = $("#sidebar-toggle");
    const dashboardContainer = $(".dashboard-container");
    const feed = $(".feed-container");
    const feedContent = $("#feed-content");
    const feedHeader = $(".feed-header");
    const sortDropdown = $("#sortBy");
    const searchInput = $("#sidebarSearch");

    if (!dashboardContainer || !feed || !feedContent) {
        console.error("LidShare: required dashboard elements were not found.");
        return;
    }


    /* =========================================================
       APPLICATION STATE
       ========================================================= */

    const state = {
        activeSection: "home",
        activeTab: "for-you",
        sortBy: sortDropdown?.value || "default",
        sidebarMinimized: false
    };


    /* =========================================================
       LUCIDE ICONS
       ========================================================= */

    function refreshIcons() {
        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }
    }


    /* =========================================================
       SECURITY / HTML ESCAPING
       =========================================================

       Never insert untrusted backend/user content directly
       into innerHTML.

       When Django is connected, values such as usernames,
       post text, filenames, etc. must be treated as untrusted.
    */

    function escapeHTML(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }


    /* =========================================================
       MEDIA URL VALIDATION
       =========================================================

       This is only a frontend safety layer.

       Django must still validate uploaded files and media URLs
       on the server.
    */

    function safeMediaURL(url) {
        if (!url) {
            return "";
        }

        try {
            const parsedURL = new URL(url, window.location.origin);

            if (!CONFIG.allowedMediaProtocols.includes(parsedURL.protocol)) {
                return "";
            }

            return parsedURL.href;
        } catch {
            return "";
        }
    }


    /* =========================================================
       NUMBER FORMATTING
       ========================================================= */

    function formatCount(value) {
        const number = Number(value);

        if (!Number.isFinite(number)) {
            return "0";
        }

        if (number >= CONFIG.countFormatting.millionThreshold) {
            return `${(
                number / CONFIG.countFormatting.millionThreshold
            ).toFixed(CONFIG.countFormatting.decimalPlaces)}M`;
        }

        if (number >= CONFIG.countFormatting.thousandThreshold) {
            return `${(
                number / CONFIG.countFormatting.thousandThreshold
            ).toFixed(CONFIG.countFormatting.decimalPlaces)}k`;
        }

        return Math.round(number).toString();
    }

    function formatOptionalCount(value) {
        if (value === null || typeof value === "undefined" || value === "") {
            return "—";
        }

        const number = Number(value);
        return Number.isFinite(number)
            ? formatCount(number)
            : "—";
    }


    /* =========================================================
       DATE / TIME HELPERS
       ========================================================= */

    function formatTime(date) {
        const timestamp = date instanceof Date
            ? date.getTime()
            : new Date(date).getTime();

        if (!Number.isFinite(timestamp)) {
            return "Unknown time";
        }

        const now = Date.now();
        const diffMs = Math.max(0, now - timestamp);

        const diffMins = Math.floor(
            diffMs / CONFIG.time.millisecondsPerMinute
        );
        const diffHours = Math.floor(
            diffMs / CONFIG.time.millisecondsPerHour
        );
        const diffDays = Math.floor(
            diffMs / CONFIG.time.millisecondsPerDay
        );

        if (diffMins < 1) {
            return "just now";
        }

        if (diffMins < CONFIG.time.minutesPerHour) {
            return `${diffMins}m ago`;
        }

        if (diffHours < CONFIG.time.hoursPerDay) {
            return `${diffHours}h ago`;
        }

        if (diffDays < CONFIG.time.daysPerWeek) {
            return `${diffDays}d ago`;
        }

        return new Date(timestamp).toLocaleDateString();
    }


    function getShareExpiry(timestamp) {
        const date = timestamp instanceof Date
            ? timestamp
            : new Date(timestamp);

        if (Number.isNaN(date.getTime())) {
            return "Unknown";
        }

        const expiryTime =
            date.getTime() +
            CONFIG.time.shareLifetimeHours *
                CONFIG.time.millisecondsPerHour;

        const diffMs = expiryTime - Date.now();

        if (diffMs <= 0) {
            return "Expired";
        }

        const diffMins = Math.floor(
            diffMs / CONFIG.time.millisecondsPerMinute
        );
        const diffHours = Math.floor(
            diffMs / CONFIG.time.millisecondsPerHour
        );

        if (diffMins < 1) {
            return "Expires now";
        }

        if (diffMins < CONFIG.time.minutesPerHour) {
            return `Expires in ${diffMins}m`;
        }

        if (diffHours < CONFIG.time.hoursPerDay) {
            return `Expires in ${diffHours}h`;
        }

        return "Expires in 1d";
    }


    /* =========================================================
       DEMO FEED DATA
       =========================================================

       IMPORTANT:

       This is temporary prototype data.

       In the real LidShare application, this should eventually
       come from Django API endpoints.
    */

    const postsData = [
        {
            id: 1,
            author: "Sarah Jenkins",
            username: "@sarah_codes",
            avatar: "https://i.pravatar.cc/100?img=47",
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            type: "share",
            text: "Just built a completely stateless React render pipeline in 24 hours. The constraints make it feel like 80s arcade programming, absolute bliss!",
            image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80",
            likes: 2400,
            comments: 184,
            shares: 45,
            views: 12500,
            liked: false
        },
        {
            id: 2,
            author: "Devon Cooper",
            username: "@devon_films",
            avatar: "https://i.pravatar.cc/100?img=11",
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
            type: "lid",
            text: "Spent a week chasing the perfect dawn light in the Alps. Here is a compilation of our first-look drone shots. Let me know what you think!",
            image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80",
            likes: 1800,
            comments: 92,
            shares: 12,
            views: 8900,
            liked: false
        },
        {
            id: 3,
            author: "Alex Chen",
            username: "@alexchen",
            avatar: "https://i.pravatar.cc/100?img=23",
            timestamp: new Date(Date.now() - 15 * 60 * 1000),
            type: "share",
            text: "Coffee tastes better when you brew it while watching the sun rise. That's science.",
            image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1000&q=80",
            likes: 890,
            comments: 45,
            shares: 28,
            views: 5200,
            liked: false
        },
        {
            id: 4,
            author: "Maya Patel",
            username: "@mayap",
            avatar: "https://i.pravatar.cc/100?img=32",
            timestamp: new Date(Date.now() - 30 * 60 * 1000),
            type: "long-lid",
            text: "Full documentary about sustainable fashion practices in developing countries - 45 min deep dive",
            image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1000&q=80",
            likes: 3200,
            comments: 156,
            shares: 89,
            views: 18900,
            liked: false
        },
        {
            id: 5,
            author: "Jordan Bell",
            username: "@jbell",
            avatar: "https://i.pravatar.cc/100?img=15",
            timestamp: new Date(Date.now() - 45 * 60 * 1000),
            type: "share",
            text: "Finally deployed that feature we've been working on for 3 months. Feels good!",
            image: null,
            likes: 567,
            comments: 23,
            shares: 8,
            views: 3400,
            liked: false
        },
        {
            id: 6,
            author: "Lisa Wong",
            username: "@lisawong",
            avatar: "https://i.pravatar.cc/100?img=44",
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
            type: "lid",
            text: "Quick tutorial: How to master the 3-point photography lighting setup",
            image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80",
            likes: 1200,
            comments: 67,
            shares: 34,
            views: 6800,
            liked: false
        }
    ];


    /* =========================================================
       POST HELPERS
       ========================================================= */

    function getPostById(postId) {
        return postsData.find(
            post => String(post.id) === String(postId)
        );
    }


    function getPostTypeLabel(type) {
        const labels = {
            share: "Share",
            lid: "Lid",
            "long-lid": "Long Lid"
        };

        return labels[type] || "Post";
    }

    function normalizePost(post) {
        const author = post.author && typeof post.author === "object"
            ? post.author
            : {};
        const stats = post.stats && typeof post.stats === "object"
            ? post.stats
            : {};
        const mediaURL = post.media_url || post.image || "";
        const mediaType =
            post.media_type ||
            post.mediaType ||
            (post.media_url && post.type !== "share" ? "video" : "image");
        const username = author.username || post.username || "";

        return {
            ...post,
            id: post.id,
            type: post.type || "share",
            author: author.display_name || author.name ||
                (typeof post.author === "string" ? post.author : "Author unavailable"),
            username: username
                ? (String(username).startsWith("@") ? username : `@${username}`)
                : "",
            avatar: post.avatar || author.avatar || "",
            timestamp: post.created_at || post.timestamp,
            text: post.caption ?? post.text ?? "",
            image: post.image || post.thumbnail_url || post.thumbnail ||
                (mediaType === "image" ? mediaURL : ""),
            media_url: mediaURL,
            media_type: mediaType,
            thumbnail_url: post.thumbnail_url || post.thumbnail || post.image || "",
            likes: stats.likes ?? post.likes ?? null,
            comments: stats.comments ?? post.comments ?? null,
            shares: stats.shares ?? post.shares ?? null,
            views: stats.views ?? post.views ?? null,
            liked: post.liked ?? post.is_liked ?? false
        };
    }


    /* =========================================================
       POST CARD TEMPLATE
       ========================================================= */

    function createPostHTML(post, context = "feed") {
        post = normalizePost(post);
        const isHomePost = context === "home";
        const avatarURL =
            safeMediaURL(post.avatar) ||
            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect width='100' height='100' fill='%23202020'/%3E%3C/svg%3E";

        const mediaURL = safeMediaURL(post.media_url || post.image);
        const isVideo = post.media_type === "video";
        const posterURL = safeMediaURL(post.thumbnail_url || post.image);

        const escapedAuthor = escapeHTML(post.author);
        const escapedUsername = escapeHTML(post.username);
        const escapedText = escapeHTML(post.text);
        const escapedType = escapeHTML(getPostTypeLabel(post.type));
        const homePostClass = isHomePost
            ? `home-post home-post--${escapeHTML(post.type)}`
            : "";

        const shareBadge =
            post.type === "share"
                ? `
                    ${isHomePost ? '<div class="home-post-status"><span class="home-post-type">Share</span>' : ""}
                    <div
                        class="post-type-badge expiry-badge"
                        title="This share expires in ${CONFIG.time.shareLifetimeHours} hours"
                        data-expiry-post-id="${post.id}"
                    >
                        <i data-lucide="clock-3" aria-hidden="true"></i>
                        ${escapeHTML(getShareExpiry(post.timestamp))}
                    </div>
                    ${isHomePost ? "</div>" : ""}
                `
                : `
                    <div class="post-type-badge${isHomePost ? " home-post-type" : ""}">
                        ${escapedType}
                    </div>
                `;

        const mediaNote = isHomePost && !isVideo && ["lid", "long-lid"].includes(post.type)
            ? '<span class="home-media-note">Still image preview</span>'
            : "";
        const mediaHTML = mediaURL
            ? `
                <div class="media-box${isHomePost ? ` home-media home-media--${escapeHTML(post.type)}` : ""}" ${isVideo ? 'aria-busy="true"' : ""}>
                    ${mediaNote}
                    <span class="media-loading-skeleton skeleton-shape skeleton-media" aria-hidden="true"></span>
                    ${isVideo
                        ? `<video src="${escapeHTML(mediaURL)}" class="post-video" controls playsinline preload="metadata" aria-label="${escapeHTML(`${getPostTypeLabel(post.type)} video`)}" ${posterURL ? `poster="${escapeHTML(posterURL)}"` : ""}>Your browser does not support embedded video.</video>`
                        : `<img src="${escapeHTML(mediaURL)}" alt="Post media" class="post-img" loading="lazy" decoding="async">`}
                </div>
            `
            : "";

        return `
            <article
                class="feed-card ${post.type === "share" ? "share-card" : ""} ${homePostClass}"
                data-post-id="${escapeHTML(post.id)}"
                data-post-type="${escapeHTML(post.type)}"
            >

                <div class="card-header">

                    <img
                        src="${escapeHTML(avatarURL)}"
                        alt="${escapedAuthor}"
                        class="avatar"
                        loading="lazy"
                        decoding="async"
                    >

                    <div class="meta-info">

                        <h4>
                            ${escapedAuthor}
                            <span class="username">
                                ${escapedUsername}
                            </span>
                        </h4>

                        <p class="timestamp">
                            ${escapeHTML(formatTime(post.timestamp))}
                        </p>

                    </div>

                    ${shareBadge}

                </div>


                <p class="post-text${isHomePost ? ` home-post-copy${post.type === "long-lid" ? " home-post-copy--title" : ""}` : ""}">
                    ${escapedText}
                </p>


                ${mediaHTML}


                <div class="card-actions${isHomePost ? " home-post-actions" : ""}">

                    <button
                        type="button"
                        class="action-btn action-like ${post.liked ? "liked" : ""}"
                        aria-label="${post.liked ? "Unlike" : "Like"} post"
                        aria-pressed="${post.liked}"
                        data-action="like"
                        data-post-id="${escapeHTML(post.id)}"
                    >
                        <i
                            data-lucide="heart"
                            ${post.liked ? 'fill="currentColor"' : ""}
                        ></i>

                        <span class="count">
                            ${escapeHTML(formatOptionalCount(post.likes))}
                        </span>
                    </button>


                    <button
                        type="button"
                        class="action-btn action-comment"
                        aria-label="Comment on post"
                        data-action="comment"
                        data-post-id="${escapeHTML(post.id)}"
                    >
                        <i data-lucide="message-square"></i>
                        <span>${escapeHTML(formatOptionalCount(post.comments))}</span>
                    </button>


                    <button
                        type="button"
                        class="action-btn action-share"
                        aria-label="Share post"
                        data-action="share"
                        data-post-id="${escapeHTML(post.id)}"
                    >
                        <i data-lucide="share-2"></i>
                        <span>${escapeHTML(formatOptionalCount(post.shares))}</span>
                    </button>


                    <button
                        type="button"
                        class="action-btn action-views"
                        aria-label="Views"
                        title="Views"
                    >
                        <i data-lucide="eye"></i>
                        <span>${escapeHTML(formatOptionalCount(post.views))}</span>
                    </button>

                </div>

            </article>
        `;
    }


    /* =========================================================
       FEED SORTING
       ========================================================= */

    function sortPosts(posts, sortBy) {
        const sorted = [...posts];

        switch (sortBy) {
            case "trending":
                sorted.sort((a, b) => b.likes - a.likes);
                break;

            case "most-viewed":
                sorted.sort((a, b) => b.views - a.views);
                break;

            case "newest":
                sorted.sort(
                    (a, b) =>
                        new Date(b.timestamp) -
                        new Date(a.timestamp)
                );
                break;

            case "default":
            default:
                break;
        }

        return sorted;
    }

    function renderHomeFeed() {
        if (sortDropdown) {
            const sortingAvailable = state.activeTab === "for-you";
            sortDropdown.disabled = !sortingAvailable;
            if (sortingAvailable) {
                sortDropdown.removeAttribute("title");
            } else {
                sortDropdown.title = "Sorting is unavailable for this feed mode.";
            }
        }

        const modes = [
            ["for-you", "For You", "Show all six sample feed posts"],
            ["following", "Following", "Show posts from followed creators"],
            ["trending", "Trending", "Show demo posts ranked by likes"]
        ];
        const modeNavigation = `
            <nav class="bottom-tabs home-feed-modes" aria-label="Home feed modes">
                ${modes.map(([mode, label, accessibleLabel]) => `
                    <button
                        type="button"
                        class="tab-btn${state.activeTab === mode ? " active" : ""}"
                        data-feed-mode="${mode}"
                        aria-label="${accessibleLabel}"
                        aria-pressed="${state.activeTab === mode}"
                    >${label}</button>
                `).join("")}
            </nav>
        `;

        if (state.activeTab === "following") {
            feedContent.innerHTML = `${modeNavigation}
                <section class="section-view following-empty" aria-labelledby="following-empty-heading" aria-live="polite">
                    <div class="empty-section">
                        <h2 id="following-empty-heading">Following feed unavailable</h2>
                        <p>
                            Posts from followed creators will appear here when the
                            follow system is connected. No followed creators are
                            assumed in this demo.
                        </p>
                        <button type="button" class="secondary-button" data-feed-mode="for-you">
                            Return to For You
                        </button>
                    </div>
                </section>
            `;
        } else {
            const isTrending = state.activeTab === "trending";
            const sortBy = isTrending ? "trending" : state.sortBy;
            const sortedPosts = sortPosts(postsData, sortBy);
            const trendingNote = isTrending
                ? `<p class="feed-mode-note" role="note">Demo trending · ranked by likes in the six sample posts.</p>`
                : "";
            feedContent.innerHTML = `${modeNavigation}${trendingNote}
                <div class="home-post-list">
                    ${sortedPosts.map(post => createPostHTML(post, "home")).join("")}
                </div>
            `;
        }

        document.dispatchEvent(
            new CustomEvent("lidshare:feed-rendered", {
                detail: { posts: postsData }
            })
        );
        refreshIcons();
    }


    /* =========================================================
       FEED RENDERING
       ========================================================= */

    function renderFeed(posts = postsData, sortBy = state.sortBy) {
        state.sortBy = sortBy;

        const sortedPosts =
            sortPosts(posts, sortBy);

        if (sortedPosts.length === 0) {
            feedContent.innerHTML = `
                <section class="section-view">
                    <div class="empty-section">
                        <div class="section-icon">
                            <i data-lucide="inbox" aria-hidden="true"></i>
                        </div>
                        <h2>No posts found</h2>
                        <p>
                            There are no posts available
                            for this section yet.
                        </p>
                    </div>
                </section>
            `;

            document.dispatchEvent(
                new CustomEvent("lidshare:feed-rendered", {
                    detail: { posts: postsData }
                })
            );
            refreshIcons();
            return;
        }

        feedContent.innerHTML =
            sortedPosts
                .map(createPostHTML)
                .join("");

        document.dispatchEvent(
            new CustomEvent("lidshare:feed-rendered", {
                detail: { posts: postsData }
            })
        );
        refreshIcons();
    }


    /* =========================================================
       FEED FILTERING
       ========================================================= */

    function filterFeed(type = "all") {
        const filteredPosts =
            type === "all"
                ? postsData
                : postsData.filter(
                    post => post.type === type
                );

        const selectedSort = sortDropdown?.value || "newest";
        renderFeed(
            filteredPosts,
            selectedSort === "default" ? "newest" : selectedSort
        );
        state.sortBy = selectedSort;
    }


    /* =========================================================
       SIDEBAR
       ========================================================= */

    function updateGridLayout() {
        if (!sidebar || !dashboardContainer) {
            return;
        }

        const isMinimized = sidebar.classList.contains("minimized");

        dashboardContainer.classList.toggle(
            "sidebar-minimized",
            isMinimized
        );

        if (toggleBtn) {
            toggleBtn.setAttribute("aria-expanded", String(!isMinimized));
            toggleBtn.setAttribute(
                "aria-label",
                isMinimized ? "Expand sidebar" : "Collapse sidebar"
            );
            toggleBtn.title = isMinimized
                ? "Expand sidebar"
                : "Collapse sidebar";
        }
    }


    function initializeSidebar() {
        if (!sidebar) {
            return;
        }

        let savedState = null;

        try {
            savedState = localStorage.getItem("sidebar-minimized");
        } catch (error) {
            console.warn("LidShare: sidebar preference could not be read.", error);
        }

        state.sidebarMinimized =
            savedState === "true";

        sidebar.classList.toggle(
            "minimized",
            state.sidebarMinimized
        );

        updateGridLayout();
    }


    if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
            if (!sidebar) {
                return;
            }

            const isMinimized =
                sidebar.classList.toggle("minimized");

            state.sidebarMinimized = isMinimized;

            updateGridLayout();

            try {
                localStorage.setItem(
                    "sidebar-minimized",
                    String(isMinimized)
                );
            } catch (error) {
                console.warn("LidShare: sidebar preference could not be saved.", error);
            }
        });
    }


    /* =========================================================
       LIKE HANDLER
       =========================================================

       Current behavior:
       - Updates local prototype state.

       Future Django behavior:
       - Send authenticated request to backend.
       - Backend decides whether the user can like/unlike.
       - Backend returns authoritative count/state.
    */

    function handleLike(button) {
        const post =
            getPostById(button.dataset.postId);

        if (!post) {
            return;
        }

        post.liked = !post.liked;

        post.likes = Math.max(
            0,
            post.likes + (post.liked ? 1 : -1)
        );

        button.classList.toggle(
            "liked",
            post.liked
        );

        button.setAttribute(
            "aria-pressed",
            String(post.liked)
        );

        button.setAttribute(
            "aria-label",
            post.liked
                ? "Unlike post"
                : "Like post"
        );

        const count =
            $(".count", button);

        if (count) {
            count.textContent =
                formatCount(post.likes);
        }

        const icon =
            $("svg", button);

        if (icon) {
            icon.setAttribute(
                "fill",
                post.liked
                    ? "currentColor"
                    : "none"
            );
        }

        if (state.activeSection === "home" && state.activeTab === "trending") {
            const postId = String(post.id);
            renderHomeFeed();
            feedContent.querySelectorAll('[data-action="like"]').forEach(nextButton => {
                if (nextButton.dataset.postId === postId) {
                    nextButton.focus({ preventScroll: true });
                }
            });
        }
    }


    /* =========================================================
       COMMENT HANDLER
       ========================================================= */

    function handleComment(button) {
        const post =
            getPostById(button.dataset.postId);

        if (!post) {
            return;
        }
        document.dispatchEvent(
            new CustomEvent("lidshare:comments", {
                detail: { postId: post.id }
            })
        );
    }


    /* =========================================================
       SHARE HANDLER
       ========================================================= */

    async function handleShare(button) {
        const post =
            getPostById(button.dataset.postId);

        if (!post) {
            return;
        }

        const preview =
            post.text.length > CONFIG.previewLengths.share
                ? `${post.text.substring(0, CONFIG.previewLengths.share)}...`
                : post.text;

        const shareText =
            `Check out this post from ${post.author}: "${preview}"`;

        if (
            typeof navigator.share === "function"
        ) {
            try {
                await navigator.share({
                    title: "LidShare",
                    text: shareText,
                    url: window.location.href
                });
            } catch (error) {
                /*
                    AbortError normally means the user
                    cancelled the native share dialog.
                */

                if (error?.name !== "AbortError") {
                    console.warn(
                        "LidShare share failed:",
                        error
                    );
                }
            }

            return;
        }

        alert(`Share: ${shareText}`);
    }


    /* =========================================================
       FEED ACTION DELEGATION
       =========================================================

       Instead of adding individual event listeners to every
       button after every feed render, one listener handles
       actions for the entire feed.
    */

    feed.addEventListener("click", event => {
        const button =
            event.target.closest("[data-action]");

        if (!button || !feed.contains(button)) {
            return;
        }

        const action =
            button.dataset.action;

        switch (action) {
            case "like":
                handleLike(button);
                break;

            case "comment":
                handleComment(button);
                break;

            case "share":
                handleShare(button);
                break;

            default:
                break;
        }
    });


    /* =========================================================
       SORT DROPDOWN
       ========================================================= */

    if (sortDropdown) {
        sortDropdown.addEventListener(
            "change",
            event => {
                const sortValue =
                    event.target.value;

                state.sortBy = sortValue;

                if (state.activeSection === "home") {
                    renderHomeFeed();
                } else {
                    filterFeed(
                        getSectionPostType(
                            state.activeSection
                        )
                    );
                }
            }
        );
    }


    /* =========================================================
       SECTION → POST TYPE
       ========================================================= */

    function getSectionPostType(section) {
        const sectionMap = {
            shares: "share",
            lids: "lid",
            "long-lids": "long-lid"
        };

        return sectionMap[section] || "all";
    }


    /* =========================================================
       NAVIGATION
       ========================================================= */

    const allNavItems =
        $$("[data-section]");
    const mobileShortcuts =
        $("#mobileSectionShortcuts");


    function updateActiveNavigation(section) {
        state.activeSection = section;

        $$('[data-shortcuts-section]').forEach(group => {
            group.hidden =
                group.dataset.shortcutsSection !== section;
        });

        if (mobileShortcuts) {
            mobileShortcuts.hidden =
                !["shares", "lids", "long-lids"].includes(section);
        }

        if (feedHeader) {
            feedHeader.hidden = false;

            const titles = {
                home: "Home Feed",
                shares: "Shares",
                lids: "Lids",
                "long-lids": "Long Lids",
                profile: "Profile",
                saved: "Saved",
                messages: "Messages",
                notifications: "Notifications",
                search: "Search"
            };

            const heading = $("h1", feedHeader);
            if (heading) {
                heading.textContent = titles[section] || "Home Feed";
            }

            const sortControl = $(".sort-select", feedHeader);
            if (sortControl) {
                sortControl.hidden = !["home", "shares", "lids", "long-lids"].includes(section);
                sortControl.disabled = section === "home" && state.activeTab !== "for-you";
                const defaultSortOption = $('option[value="default"]', sortControl);
                if (defaultSortOption && section === "home") {
                    defaultSortOption.textContent = "Default Order";
                } else if (defaultSortOption && section === "shares") {
                    defaultSortOption.textContent = "Newest First";
                }
                if (!sortControl.disabled) {
                    sortControl.removeAttribute("title");
                } else {
                    sortControl.title = "Sorting is unavailable for this feed mode.";
                }
            }
        }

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


    /* =========================================================
       SECTION PLACEHOLDER
       ========================================================= */

    function renderEmptySection({
        title,
        description,
        icon,
        heading,
        message
    }) {
        feedContent.innerHTML = `
            <section class="section-view">

                <h1 class="section-title">
                    ${escapeHTML(title)}
                </h1>

                <p class="section-description">
                    ${escapeHTML(description)}
                </p>

                <div class="empty-section">

                    <div class="section-icon">
                        <i data-lucide="${escapeHTML(icon)}" aria-hidden="true"></i>
                    </div>

                    <h2>
                        ${escapeHTML(heading)}
                    </h2>

                    <p>
                        ${escapeHTML(message)}
                    </p>

                </div>

            </section>
        `;

        refreshIcons();
    }


    /* =========================================================
       SECTION SWITCHER
       ========================================================= */

    function showSection(section) {
        switch (section) {

            case "home":
            case "shares":
            case "lids":
            case "long-lids":
                document.dispatchEvent(
                    new CustomEvent("lidshare:section", {
                        detail: { section }
                    })
                );
                return;

            case "messages":
            case "profile":
            case "saved":
            case "notifications":
            case "search":
                document.dispatchEvent(
                    new CustomEvent("lidshare:section", {
                        detail: { section }
                    })
                );
                return;

            default:
                renderFeed(postsData);
                break;
        }
    }

    document.addEventListener("lidshare:feed-ready", event => {
        const section = event.detail?.section;
        if (section === "home") {
            renderHomeFeed();
            feed.scrollTo({ top: 0, behavior: "smooth" });
        } else if (["shares", "lids", "long-lids"].includes(section)) {
            filterFeed({
                shares: "share",
                lids: "lid",
                "long-lids": "long-lid"
            }[section]);
        }
    });


    /* =========================================================
       NAVIGATION EVENTS
       ========================================================= */

    allNavItems.forEach(item => {
        item.addEventListener("click", event => {
            event.preventDefault();

            const section =
                item.dataset.section;

            if (!section) {
                return;
            }

            updateActiveNavigation(section);
            showSection(section);
        });
    });


    /* =========================================================
       FEED TABS
       ========================================================= */

    feedContent.addEventListener("click", event => {
        const button = event.target.closest("[data-feed-mode]");
        if (!button || !feedContent.contains(button)) {
            return;
        }

        const mode = button.dataset.feedMode;
        if (!["for-you", "following", "trending"].includes(mode)) {
            return;
        }

        state.activeTab = mode;
        renderHomeFeed();
        feedContent.querySelector(`[data-feed-mode="${mode}"]`)?.focus({
            preventScroll: true
        });
    });


    /* =========================================================
       MESSAGE COMPOSE BUTTON
       ========================================================= */

    const editButton =
        $(".edit-icon");

    if (editButton) {
        editButton.addEventListener(
            "click",
            () => {
                console.log(
                    "Compose message clicked."
                );

                /*
                    Future implementation:

                    1. Open compose UI.
                    2. Select recipient.
                    3. Validate message.
                    4. Send through Django API.
                */
            }
        );
    }


    /* =========================================================
       TIMESTAMP UPDATES
       ========================================================= */

    function updateDynamicTimestamps() {
        $$(".timestamp").forEach(timestampElement => {

            const card =
                timestampElement.closest(".feed-card");

            if (!card) {
                return;
            }

            const post =
                getPostById(card.dataset.postId);

            if (!post) {
                return;
            }

            timestampElement.textContent =
                formatTime(post.timestamp);
        });
    }


    function updateExpiryBadges() {
        $$("[data-expiry-post-id]").forEach(
            badge => {

                const post =
                    getPostById(
                        badge.dataset.expiryPostId
                    );

                if (!post || post.type !== "share") {
                    return;
                }

                badge.innerHTML = `
                    <i data-lucide="clock-3" aria-hidden="true"></i>
                    ${escapeHTML(getShareExpiry(post.timestamp))}
                `;
            }
        );

        refreshIcons();
    }


    setInterval(() => {
        updateDynamicTimestamps();
        updateExpiryBadges();
    }, CONFIG.time.updateIntervalMs);


    /* =========================================================
       INITIALIZATION
       ========================================================= */

    initializeSidebar();

    updateActiveNavigation("home");

    document.dispatchEvent(
        new CustomEvent("lidshare:feed-rendered", {
            detail: { posts: postsData }
        })
    );

    renderHomeFeed();

    refreshIcons();

    console.log(
        "LidShare dashboard initialized successfully."
    );

});

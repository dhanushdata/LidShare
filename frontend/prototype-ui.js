document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const feedContent = document.querySelector("#feed-content");
    const dialogRoot = document.querySelector("#dialog-root");
    const sidebarSearch = document.querySelector("#sidebarSearch");
    const feedHeader = document.querySelector(".feed-header h1");

    if (!feedContent || !dialogRoot) {
        console.error("LidShare: required prototype UI elements were not found.");
        return;
    }

    document.querySelectorAll('.nav-item[data-section="saved"], .mobile-nav-item[data-section="saved"]')
        .forEach(item => item.remove());

    const state = {
        activeSection: "home",
        profileTab: "shares",
        searchType: "all",
        notificationsFilter: "all",
        posts: [],
        followedLids: new Set(),
        expandedLidCaptions: new Set(),
        selectedLongLidId: null,
        expandedLongLidDescriptions: new Set(),
        savedLongLids: new Set(),
        followedLongLidCreators: new Set(),
        longLidLikes: new Map(),
        activeLongLidMenu: false,
        selectedFile: null,
        selectedFileUrl: null,
        pendingDraft: null,
        returnFocus: null
    };
    let longLidFullscreenTransition = false;

    const currentUser = {
        displayName: "Your Name",
        username: "@username",
        bio: "Your bio will appear here..."
    };

    const escapeHTML = value =>
        String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    function safeMediaURL(value) {
        if (!value) {
            return "";
        }
        try {
            const url = new URL(value, window.location.href);
            return ["http:", "https:", "blob:"].includes(url.protocol) ? url.href : "";
        } catch {
            return "";
        }
    }

    const icon = name =>
        `<i data-lucide="${escapeHTML(name)}" aria-hidden="true"></i>`;

    function refreshIcons(root = document) {
        if (typeof lucide !== "undefined") {
            lucide.createIcons({ root });
        }
    }

    function renderEmpty(title, message, className = "") {
        return `<section class="section-view ${escapeHTML(className)}">
            <div class="empty-section" role="status">
                <div class="section-icon">${icon("inbox")}</div>
                <h2>${escapeHTML(title)}</h2>
                <p>${escapeHTML(message)}</p>
            </div>
        </section>`;
    }

    function renderError(title, message, action = "retry-state") {
        const actionLabel = action === "close-dialog" ? "Close" : "Try again";
        return `<section class="section-view">
            <div class="empty-section state-error" role="alert">
                <div class="section-icon">${icon("circle-alert")}</div>
                <h2>${escapeHTML(title)}</h2>
                <p>${escapeHTML(message)}</p>
                <button class="secondary-button" type="button" data-action="${escapeHTML(action)}">
                    ${icon(actionLabel === "Close" ? "x" : "rotate-cw")}${actionLabel}
                </button>
            </div>
        </section>`;
    }

    function renderSkeleton(kind = "feed") {
        const line = (modifier = "") =>
            `<span class="skeleton-shape skeleton-line${modifier ? ` ${modifier}` : ""}"></span>`;
        const avatar = (modifier = "") =>
            `<span class="skeleton-shape skeleton-avatar${modifier ? ` ${modifier}` : ""}"></span>`;
        const media = (modifier = "") =>
            `<span class="skeleton-shape skeleton-media${modifier ? ` ${modifier}` : ""}"></span>`;
        const region = (label, content) =>
            `<div class="skeleton-region" role="status" aria-label="${label}" aria-busy="true">
                <div class="skeleton-content" aria-hidden="true">${content}</div>
            </div>`;
        const feedPost = type =>
            `<article class="skeleton-feed-post skeleton-feed-post--${type}">
                <div class="skeleton-feed-header">
                    ${avatar()}
                    <div class="skeleton-copy">${line()}${line("skeleton-line--short")}</div>
                    ${line("skeleton-line--badge")}
                </div>
                <div class="skeleton-copy skeleton-feed-copy">${line()}${line("skeleton-line--medium")}</div>
                ${media(`skeleton-media--${type === "lid" ? "portrait" : type === "share" ? "share" : "landscape"}`)}
                <div class="skeleton-actions">${line("skeleton-line--action")}${line("skeleton-line--action")}${line("skeleton-line--action")}</div>
            </article>`;

        switch (kind) {
            case "lids":
                return region("Loading Lids", `<div class="skeleton-lids-viewer">
                    ${media("skeleton-media--portrait")}
                    <div class="skeleton-lids-overlay">${avatar()}<div class="skeleton-copy">${line()}${line("skeleton-line--medium")}</div></div>
                </div>`);
            case "long-lids":
                return region("Loading Long Lids", `<div class="skeleton-long-lids-grid">
                    ${Array.from({ length: 6 }, () => `<article class="skeleton-long-lid-card">
                        ${media("skeleton-media--landscape")}
                        <div class="skeleton-long-lid-details">${avatar("skeleton-avatar--small")}<div class="skeleton-copy">${line()}${line("skeleton-line--short")}</div></div>
                    </article>`).join("")}
                </div>`);
            case "profile":
                return region("Loading profile", `<div class="skeleton-profile">
                    <section class="skeleton-profile-identity">${avatar("skeleton-avatar--profile")}<div class="skeleton-copy">${line("skeleton-line--title")}${line("skeleton-line--medium")}${line()}${line("skeleton-line--short")}</div></section>
                    <div class="skeleton-profile-stats">${Array.from({ length: 3 }, () => `<span>${line("skeleton-line--medium")}${line("skeleton-line--short")}</span>`).join("")}</div>
                    <div class="skeleton-profile-tabs">${line("skeleton-line--tab")}${line("skeleton-line--tab")}${line("skeleton-line--tab")}</div>
                    <div class="skeleton-profile-tiles">${Array.from({ length: 6 }, () => media("skeleton-media--square")).join("")}</div>
                </div>`);
            case "notifications":
                return region("Loading notifications", `<div class="skeleton-notification-list">
                    ${Array.from({ length: 4 }, () => `<div class="skeleton-notification-row">${avatar()}<div class="skeleton-copy">${line()}${line("skeleton-line--medium")}</div></div>`).join("")}
                </div>`);
            case "messages":
                return region("Loading messages", `<div class="skeleton-messages">
                    <div class="skeleton-conversations">${Array.from({ length: 4 }, () => `<div class="skeleton-conversation-row">${avatar()}<div class="skeleton-copy">${line()}${line("skeleton-line--medium")}</div></div>`).join("")}</div>
                    <div class="skeleton-thread">${line("skeleton-line--title")}${Array.from({ length: 4 }, () => `<div class="skeleton-message-bubble">${line()}${line("skeleton-line--medium")}</div>`).join("")}</div>
                </div>`);
            case "search":
                return region("Loading search results", `<div class="skeleton-search-list">
                    ${Array.from({ length: 4 }, () => `<div class="skeleton-search-row">${media("skeleton-media--thumbnail")}<div class="skeleton-copy">${line("skeleton-line--short")}${line()}${line("skeleton-line--medium")}</div></div>`).join("")}
                </div>`);
            case "media-preview":
                return region("Loading media preview", media("skeleton-media--landscape"));
            case "feed":
            case "shares": {
                const feedTypes = kind === "shares"
                    ? ["share", "share", "share"]
                    : ["share", "lid", "long-lid"];
                return region(kind === "shares" ? "Loading Shares" : "Loading Home Feed",
                    `<div class="skeleton-feed-list">${feedTypes.map(feedPost).join("")}</div>`);
            }
            default:
                return "";
        }
    }

    function setHeading(section) {
        const headings = {
            home: "Home Feed",
            shares: "Shares",
            lids: "Lids",
            "long-lids": "Long Lids",
            profile: "Profile",
            messages: "Messages",
            notifications: "Notifications",
            search: "Search"
        };
        if (feedHeader && headings[section]) {
            feedHeader.textContent = headings[section];
        }
    }

    function renderProfile() {
        const contentLabels = {
            shares: "Shares",
            lids: "Lids",
            "long-lids": "Long Lids"
        };
        const isSavedView = state.profileTab === "saved";
        const tabLabel = contentLabels[state.profileTab] || contentLabels.shares;
        const emptyTitle = isSavedView
            ? "Saved content is unavailable"
            : `${tabLabel} are unavailable`;
        const emptyMessage = isSavedView
            ? "Saved items are not collected on this profile in the current demo."
            : `${tabLabel} from this profile will appear here when profile content is connected.`;
        const profileTabs = Object.entries(contentLabels);
        const selectedTab = isSavedView ? "shares" : state.profileTab;

        feedContent.innerHTML = `<section class="profile-page" aria-label="Your creator profile, demo">
            <section class="profile-identity-card panel" aria-labelledby="profile-display-name">
                <div class="profile-identity-row">
                    <div class="profile-avatar-shell" role="img" aria-label="Profile image unavailable in demo">
                        <span class="profile-avatar avatar-fallback">${icon("user-round")}</span>
                    </div>
                    <div class="profile-details">
                        <p class="profile-eyebrow"><span aria-hidden="true"></span>Your profile · Demo</p>
                        <h2 id="profile-display-name">${escapeHTML(currentUser.displayName)}</h2>
                        <p class="profile-username">${escapeHTML(currentUser.username)}</p>
                        <p class="profile-bio">${escapeHTML(currentUser.bio)}</p>
                    </div>
                </div>
                <div class="profile-actions" aria-label="Profile actions">
                    <button class="primary-button" type="button" data-action="edit-profile">Edit Profile</button>
                    <button class="secondary-button" type="button" disabled aria-describedby="profile-share-note">Share Profile</button>
                </div>
                <p class="profile-action-note" id="profile-share-note">Profile edits are preview-only and are not saved. Profile links are unavailable in this demo.</p>
            </section>

            <section class="profile-content-section" aria-labelledby="profile-collection-heading">
                <div class="profile-content-heading">
                    <p class="profile-eyebrow">Creator collection</p>
                    <h3 id="profile-collection-heading">Content from this profile</h3>
                    <p>Explore Shares, Lids, and Long Lids from this creator.</p>
                </div>
                <div class="profile-navigation-row">
                    <div class="profile-tabs" role="tablist" aria-label="Public profile content">
                        ${profileTabs.map(([key, label]) => `<button type="button" role="tab"
                            id="profile-tab-${key}" class="profile-tab ${selectedTab === key ? "active" : ""}"
                            aria-selected="${selectedTab === key}" aria-controls="profile-content-panel"
                            data-action="profile-tab" data-tab="${key}">${label}</button>`).join("")}
                    </div>
                    <button type="button" class="profile-saved-button ${isSavedView ? "active" : ""}"
                        id="profile-saved-button" aria-pressed="${isSavedView}" aria-controls="profile-content-panel"
                        data-action="profile-tab" data-tab="saved">${icon("bookmark")}<span>Saved</span></button>
                </div>
                <div class="profile-content-panel" id="profile-content-panel" role="region"
                    aria-labelledby="${isSavedView ? "profile-saved-button" : `profile-tab-${selectedTab}`}">
                    ${renderEmpty(emptyTitle, emptyMessage, "profile-content-empty")}
                </div>
            </section>

            <section class="profile-stats-section" aria-labelledby="profile-stats-heading">
                <div class="profile-stats-heading">
                    <h3 id="profile-stats-heading">Community</h3>
                    <p>Counts and lists are unavailable in this demo.</p>
                </div>
                <div class="profile-stats" aria-label="Profile statistics unavailable in demo">
                    <div class="profile-stat"><strong aria-label="Unavailable">—</strong><span>Posts</span></div>
                    <button class="profile-stat" type="button" data-action="open-connections" data-list="followers"
                        aria-label="Followers list unavailable in demo">
                        <strong aria-label="Unavailable">—</strong><span>Followers</span>
                    </button>
                    <button class="profile-stat" type="button" data-action="open-connections" data-list="following"
                        aria-label="Following list unavailable in demo">
                        <strong aria-label="Unavailable">—</strong><span>Following</span>
                    </button>
                </div>
            </section>
        </section>`;
        refreshIcons(feedContent);
    }

    function renderMessages() {
        feedContent.innerHTML = `<section class="messages-page">
            <div class="messages-layout">
                <aside class="conversation-panel" aria-label="Inbox">
                    <div class="conversation-panel-heading">
                        <div>
                            <p class="messages-eyebrow">YOUR SPACE</p>
                            <h2>Inbox</h2>
                        </div>
                        <button type="button" class="messages-new-button" data-action="compose-message" aria-label="Start a new message" title="Start a new message">${icon("square-pen")}</button>
                    </div>
                    <p class="messages-intro">A place for your conversations with the LidShare community.</p>
                    <label class="messages-search">
                        <span class="visually-hidden">Search conversations</span>
                        ${icon("search")}<input type="search" data-search-conversations placeholder="Search conversations" autocomplete="off">
                    </label>
                    <div class="inbox-empty" role="status">
                        <div class="inbox-empty-icon">${icon("message-circle")}</div>
                        <h3 data-inbox-empty-title>No conversations yet</h3>
                        <p data-inbox-empty-description>When you start a conversation, it will show up here.</p>
                    </div>
                </aside>
                <div class="thread-panel">
                    <section class="conversation-thread" aria-label="Message center">
                        <div class="messages-welcome">
                            <div class="messages-welcome-icon">${icon("message-circle")}</div>
                            <p class="messages-eyebrow">YOUR INBOX</p>
                            <h2>Good conversations start with hello.</h2>
                            <p class="messages-welcome-copy">Say hi to someone in the community. Once messaging is available, your conversations will be right here.</p>
                            <button type="button" class="primary-button messages-start-button" data-action="compose-message">
                                ${icon("square-pen")}<span>Start a message</span>
                            </button>
                            <p class="messages-preview-note">${icon("info")}<span>Messaging is still in preview. Messages won't be delivered yet.</span></p>
                        </div>
                    </section>
                </div>
            </div>
        </section>`;
        refreshIcons(feedContent);
    }

    function renderNotifications() {
        const filterButtons = [["all", "All"], ["unread", "Unread"]];
        feedContent.innerHTML = `<section class="notifications-page">
            <div class="section-toolbar" aria-label="Notification filters">
                <div class="search-filters" role="group" aria-label="Filter notifications">
                    ${filterButtons.map(([key, label]) => `<button type="button" class="${state.notificationsFilter === key ? "active" : ""}"
                        aria-pressed="${state.notificationsFilter === key}" data-action="notification-filter" data-filter="${key}">${label}</button>`).join("")}
                </div>
            </div>
            ${renderEmpty(
                state.notificationsFilter === "unread" ? "No unread notifications to display" : "No notifications to display",
                "Notifications will appear here when notification data is connected."
            )}
        </section>`;
        refreshIcons(feedContent);
    }

    function getPostText(post) {
        return String(post.text || post.caption || "");
    }

    function getPostAuthor(post) {
        const author = post.author && typeof post.author === "object"
            ? post.author.display_name || post.author.name || post.author.username
            : post.author;
        return String(author || post.username || "Author unavailable");
    }

    function getPostType(post) {
        return post.type === "long-lid" || post.type === "long_lid"
            ? "long-lid"
            : (post.type || "share");
    }

    const longLidDemoPreviews = [
        {
            id: "long-lid-demo-1",
            type: "long-lid",
            title: "A Quiet Morning in the Mountains",
            description: "A sample Long Lid preview. Video details and the complete description will be available when creator content is connected.",
            author: "Alex Wong",
            username: "@alexwong",
            avatar: "https://i.pravatar.cc/100?img=12",
            thumbnail_url: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80",
            duration: "28:16",
            views: 6400,
            likes: 482,
            comments: 37,
            shares: 18,
            created_at: new Date(Date.now() - 86400000 * 3),
            demoPreview: true
        },
        {
            id: "long-lid-demo-2",
            type: "long-lid",
            title: "Inside a Small Ceramic Studio",
            description: "A sample Long Lid preview. Video details and the complete description will be available when creator content is connected.",
            author: "Maya Patel",
            username: "@mayap",
            avatar: "https://i.pravatar.cc/100?img=32",
            thumbnail_url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
            duration: "36:42",
            views: 12800,
            likes: 936,
            comments: 82,
            shares: 24,
            created_at: new Date(Date.now() - 86400000 * 6),
            demoPreview: true
        }
    ];

    function toLongLidRecord(post) {
        const author = post.author && typeof post.author === "object"
            ? post.author
            : {};
        const mediaType = post.media_type || post.mediaType;
        const title = String(post.title || post.text || post.caption || "Untitled Long Lid");
        const createdAt = post.created_at || post.timestamp;
        const views = post.stats?.views ?? post.views ?? null;
        const videoURL = safeMediaURL(post.video_url ||
            (mediaType === "video" ? post.media_url : ""));
        return {
            ...post,
            id: post.id,
            type: "long-lid",
            title,
            description: String(post.description || post.summary ||
                "This Long Lid is a prototype preview. A full description will be available when creator details are connected."),
            video_url: videoURL,
            thumbnail_url: safeMediaURL(post.thumbnail_url || post.thumbnail || post.image),
            author: {
                name: String(author.display_name || author.name ||
                    (typeof post.author === "string" ? post.author : "Creator unavailable")),
                username: String(author.username || post.username || "").replace(/^@/, "")
            },
            avatar: safeMediaURL(post.avatar || author.avatar),
            duration: formatLongLidDuration(post.duration),
            views,
            likes: post.stats?.likes ?? post.likes ?? null,
            comments: post.stats?.comments ?? post.comments ?? null,
            shares: post.stats?.shares ?? post.shares ?? null,
            created_at: createdAt,
            demoPreview: Boolean(post.demoPreview || !videoURL)
        };
    }

    function getLongLids() {
        const feedLids = state.posts
            .filter(post => getPostType(post) === "long-lid")
            .map(toLongLidRecord);
        const feedIds = new Set(feedLids.map(lid => String(lid.id)));
        return [
            ...feedLids,
            ...longLidDemoPreviews
                .filter(lid => !feedIds.has(String(lid.id)))
                .map(toLongLidRecord)
        ];
    }

    function formatLongLidViews(value) {
        const count = value === null || typeof value === "undefined" || value === ""
            ? NaN
            : Number(value);
        if (!Number.isFinite(count)) {
            return "Views unavailable";
        }
        if (count >= 1000000) {
            return `${(count / 1000000).toFixed(1).replace(/\.0$/, "")}M views`;
        }
        if (count >= 1000) {
            return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}K views`;
        }
        return `${Math.round(count)} views`;
    }

    function formatLongLidCount(value) {
        const count = value === null || typeof value === "undefined" || value === ""
            ? NaN
            : Number(value);
        if (!Number.isFinite(count)) {
            return "—";
        }
        if (count >= 1000000) {
            return `${(count / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
        }
        if (count >= 1000) {
            return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}K`;
        }
        return String(Math.round(count));
    }

    function formatLongLidDuration(value) {
        const numericDuration = typeof value === "number"
            ? value
            : (typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN);
        if (Number.isFinite(numericDuration) && numericDuration >= 0) {
            const seconds = Math.floor(numericDuration);
            return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
        }
        return String(value || "45:12");
    }

    function formatLongLidDate(value) {
        if (value === null || typeof value === "undefined" || value === "") {
            return "Date unavailable";
        }
        const date = new Date(value);
        return Number.isNaN(date.getTime())
            ? "Date unavailable"
            : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    }

    function renderLongLidCard(lid, related = false) {
        const thumbnail = lid.thumbnail_url
            ? `<img class="long-lid-thumbnail-image" src="${escapeHTML(lid.thumbnail_url)}" alt="" loading="lazy" onerror="this.hidden=true">`
            : "";
        return `<button type="button" class="long-lid-card${related ? " related-long-lid-card" : ""}"
            data-action="open-long-lid" data-long-lid-id="${escapeHTML(lid.id)}">
            <span class="long-lid-thumbnail">
                ${thumbnail}
                <span class="long-lid-thumbnail-shade"></span>
                <span class="long-lid-play-mark">${icon("play")}</span>
                <span class="long-lid-duration">${escapeHTML(lid.duration)}</span>
                <span class="long-lid-preview-tag">${lid.demoPreview ? "Preview only" : "Video"}</span>
            </span>
            <span class="long-lid-card-details">
                <img class="long-lid-avatar" src="${escapeHTML(lid.avatar || "")}" alt="" loading="lazy" onerror="this.hidden=true">
                <span class="long-lid-card-copy">
                    <strong class="long-lid-card-title">${escapeHTML(lid.title)}</strong>
                    <span class="long-lid-card-creator">${escapeHTML(lid.author.name)}</span>
                    <span class="long-lid-card-meta">${escapeHTML(formatLongLidViews(lid.views))} · ${escapeHTML(formatLongLidDate(lid.created_at))}</span>
                </span>
                <span class="long-lid-card-menu" aria-hidden="true">${icon("more-vertical")}</span>
            </span>
        </button>`;
    }

    function renderLongLidPlayer(lid) {
        if (lid.video_url) {
            return `<video class="long-lid-video" src="${escapeHTML(lid.video_url)}"
                ${lid.thumbnail_url ? `poster="${escapeHTML(lid.thumbnail_url)}"` : ""}
                controls playsinline preload="metadata"
                aria-label="${escapeHTML(lid.title)}"></video>`;
        }
        return `<div class="long-lid-player-placeholder">
            ${lid.thumbnail_url ? `<img class="long-lid-player-image" src="${escapeHTML(lid.thumbnail_url)}" alt="" loading="lazy" onerror="this.hidden=true">` : ""}
            <span class="long-lid-player-shade"></span>
            <span class="long-lid-player-badge">${icon("clapperboard")} Prototype player · no video attached</span>
            <button type="button" class="long-lid-big-play" data-action="long-lid-play"
                aria-label="Play video preview">${icon("play")}</button>
            <span class="long-lid-placeholder-copy">Video preview</span>
            <div class="long-lid-player-controls">
                <button type="button" data-action="long-lid-play" aria-label="Play video preview">${icon("play")}</button>
                <span class="long-lid-scrubber"><span></span></span>
                <span class="long-lid-player-time">00:00 / ${escapeHTML(lid.duration)}</span>
                <button type="button" data-action="long-lid-volume" aria-label="Mute">${icon("volume-2")}</button>
                <button type="button" data-action="long-lid-fullscreen" aria-label="Enter fullscreen">${icon("maximize")}</button>
                <button type="button" data-action="long-lid-player-menu" aria-label="Player options">${icon("more-horizontal")}</button>
            </div>
            <div class="long-lid-player-options" hidden>
                <span>Playback speed · Preview only</span>
                <span>Quality · Not connected</span>
            </div>
            <span class="long-lid-rotate-hint" hidden>Rotate your phone for fullscreen</span>
        </div>`;
    }

    function renderLongLidWatchPage(lid) {
        const id = String(lid.id);
        const descriptionExpanded = state.expandedLongLidDescriptions.has(id);
        const creatorId = lid.author.username || lid.author.name;
        return `<section class="long-lid-watch-page" aria-label="Long Lid watch page">
            <button type="button" class="long-lid-back" data-action="back-to-long-lids">
                ${icon("arrow-left")}<span>Back to Long Lids</span>
            </button>
            <div class="long-lid-watch-layout">
                <div class="long-lid-watch-main">
                    <div class="long-lid-player" data-long-lid-player>
                        ${renderLongLidPlayer(lid)}
                    </div>
                    <div class="long-lid-watch-info">
                        <div class="long-lid-watch-creator">
                            <img class="long-lid-avatar" src="${escapeHTML(lid.avatar || "")}" alt="" onerror="this.hidden=true">
                            <span class="long-lid-watch-author">
                                <strong>${escapeHTML(lid.author.name)}</strong>
                                <span>${escapeHTML(lid.author.username ? `@${lid.author.username}` : "LidShare creator")}</span>
                            </span>
                            <button type="button" class="long-lid-follow"
                                data-action="long-lid-follow" data-creator-id="${escapeHTML(creatorId)}"
                                aria-pressed="${state.followedLongLidCreators.has(String(creatorId))}">
                                ${state.followedLongLidCreators.has(String(creatorId)) ? "Following" : "Follow"}
                            </button>
                        </div>
                        <p class="long-lid-watch-meta">${escapeHTML(formatLongLidViews(lid.views))} <span>·</span> ${escapeHTML(formatLongLidDate(lid.created_at))}</p>
                        <h2 class="long-lid-watch-title">${escapeHTML(lid.title)}</h2>
                        <div class="long-lid-description-box">
                            <p class="long-lid-description${descriptionExpanded ? " is-expanded" : ""}"
                                data-long-lid-description>${escapeHTML(lid.description)}</p>
                            <button type="button" class="long-lid-description-toggle"
                                data-action="toggle-long-lid-description" data-long-lid-id="${escapeHTML(id)}"
                                aria-expanded="${descriptionExpanded}" hidden>
                                ${descriptionExpanded ? "Show less" : "Show more"}
                            </button>
                        </div>
                        <div class="long-lid-action-row" aria-label="Long Lid actions">
                            <button type="button" class="long-lid-action${(state.longLidLikes.get(id)?.liked ?? lid.liked) ? " is-liked" : ""}"
                                data-action="long-lid-like" data-long-lid-id="${escapeHTML(id)}"
                                aria-pressed="${Boolean(state.longLidLikes.get(id)?.liked ?? lid.liked)}">
                                ${icon("heart")}<span>${escapeHTML(formatLongLidCount(state.longLidLikes.get(id)?.count ?? lid.likes))}</span>
                            </button>
                            <button type="button" class="long-lid-action" data-action="long-lid-comment"
                                data-long-lid-id="${escapeHTML(id)}">${icon("message-circle")}<span>Comment</span></button>
                            <button type="button" class="long-lid-action" data-action="long-lid-share"
                                data-long-lid-id="${escapeHTML(id)}">${icon("share-2")}<span>Share</span></button>
                            <button type="button" class="long-lid-action${state.savedLongLids.has(id) ? " is-saved" : ""}"
                                data-action="long-lid-save" data-long-lid-id="${escapeHTML(id)}"
                                aria-pressed="${state.savedLongLids.has(id)}">${icon("bookmark")}<span>${state.savedLongLids.has(id) ? "Saved" : "Save"}</span></button>
                            <button type="button" class="long-lid-action" data-action="long-lid-menu"
                                aria-expanded="${state.activeLongLidMenu}">${icon("more-horizontal")}<span>More</span></button>
                            <div class="long-lid-action-menu"${state.activeLongLidMenu ? "" : " hidden"}>
                                <button type="button" data-action="long-lid-report">${icon("flag")}Report Long Lid</button>
                            </div>
                        </div>
                        ${lid.demoPreview ? `<p class="long-lid-prototype-note">Long Lid preview only. No video is playing or uploaded.</p>` : ""}
                    </div>
                </div>
                <aside class="long-lid-related" aria-label="Related Long Lids">
                    <h2>Related Long Lids</h2>
                    <div class="long-lid-related-list"></div>
                </aside>
            </div>
        </section>`;
    }

    function updateLongLidDescriptionControl() {
        const description = feedContent.querySelector("[data-long-lid-description]");
        const control = feedContent.querySelector(".long-lid-description-toggle");
        if (description && control && !description.classList.contains("is-expanded")) {
            control.hidden = description.scrollHeight <= description.clientHeight + 1;
        }
    }

    function renderLongLids() {
        if (state.activeSection !== "long-lids") {
            return;
        }
        const lids = getLongLids();
        const selected = lids.find(lid => String(lid.id) === String(state.selectedLongLidId));
        document.body.classList.toggle("is-long-lid-watching", Boolean(selected));
        if (selected) {
            const id = String(selected.id);
            if (!state.longLidLikes.has(id)) {
                state.longLidLikes.set(id, {
                    count: Number(selected.likes) || 0,
                    liked: Boolean(selected.liked)
                });
            }
            feedContent.innerHTML = renderLongLidWatchPage(selected);
            const related = feedContent.querySelector(".long-lid-related-list");
            if (related) {
                const relatedLids = lids.filter(lid => String(lid.id) !== String(selected.id));
                related.innerHTML = relatedLids.length
                    ? relatedLids.map(lid => renderLongLidCard(lid, true)).join("")
                    : `<p class="long-lid-related-empty">More Long Lids will appear here.</p>`;
            }
            window.requestAnimationFrame(updateLongLidDescriptionControl);
            const player = feedContent.querySelector(".long-lid-player");
            if (player) {
                const resetControls = () => {
                    player.classList.remove("controls-idle");
                    window.clearTimeout(player.controlsIdleTimeout);
                    if (document.fullscreenElement === player && !player.querySelector("video")) {
                        player.controlsIdleTimeout = window.setTimeout(() => {
                            player.classList.add("controls-idle");
                        }, 2600);
                    }
                };
                player.addEventListener("pointermove", resetControls);
                player.addEventListener("click", resetControls);
            }
            refreshIcons(feedContent);
            return;
        }
        document.body.classList.remove("is-long-lid-watching");
        state.selectedLongLidId = null;
        state.activeLongLidMenu = false;
        feedContent.innerHTML = `<section class="long-lid-discovery" aria-label="Long Lid discovery">
            <div class="long-lid-discovery-heading">
                <div>
                    <span class="long-lid-eyebrow">${icon("clapperboard")} Long-form video</span>
                    <h2>Settle in and watch</h2>
                    <p>Discover stories and videos made for the longer view.</p>
                </div>
            </div>
            <div class="long-lid-grid">${lids.map(lid => renderLongLidCard(lid)).join("")}</div>
        </section>`;
        refreshIcons(feedContent);
    }

    function toLidRecord(post) {
        const author = post.author && typeof post.author === "object"
            ? post.author
            : {};
        const mediaType = post.media_type || post.mediaType;
        const videoUrl = safeMediaURL(
            post.video_url || (mediaType === "video" ? post.media_url : "")
        );
        return {
            id: post.id,
            type: "lid",
            author: {
                display_name: author.display_name || author.name ||
                    (typeof post.author === "string" ? post.author : "Creator unavailable"),
                username: String(author.username || post.username || "").replace(/^@/, "")
            },
            avatar: safeMediaURL(post.avatar || author.avatar),
            video_url: videoUrl,
            preview_url: safeMediaURL(post.thumbnail_url || post.thumbnail || post.image),
            caption: String(post.caption ?? post.text ?? ""),
            likes: post.stats?.likes ?? post.likes ?? null,
            comments: post.stats?.comments ?? post.comments ?? null,
            shares: post.stats?.shares ?? post.shares ?? null,
            liked: Boolean(post.liked ?? post.is_liked),
            created_at: post.created_at || post.timestamp
        };
    }

    function renderLid(lid, index) {
        const captionExpanded = state.expandedLidCaptions.has(String(lid.id));
        const username = lid.author.username
            ? (lid.author.username.startsWith("@") ? lid.author.username : `@${lid.author.username}`)
            : "@creator";
        const videoMarkup = lid.video_url
            ? `<video class="lid-video" src="${escapeHTML(lid.video_url)}"
                ${lid.preview_url ? `poster="${escapeHTML(lid.preview_url)}"` : ""}
                playsinline muted autoplay loop preload="metadata"
                aria-label="Lid video by ${escapeHTML(username)}"></video>
                <span class="lid-media-message" role="status" hidden></span>`
            : `<div class="lid-preview${lid.preview_url ? " has-preview" : ""}">
                ${lid.preview_url ? `<img class="lid-preview-image" src="${escapeHTML(lid.preview_url)}" alt="" loading="lazy">` : ""}
                <div class="lid-preview-copy">
                    ${icon("film")}
                    <strong>Prototype video preview</strong>
                    <span>${lid.preview_url ? "Still image only — video media is not connected." : "No video media is connected for this Lid."}</span>
                </div>
            </div>`;

        return `<article class="lid-slide feed-card" data-post-id="${escapeHTML(lid.id)}"
                data-lid-index="${index}" aria-label="Lid ${index + 1}">
            <div class="lid-media" data-action="toggle-lid-play" role="group" tabindex="0"
                aria-label="${lid.video_url ? "Video content" : "Prototype video preview"}">
                ${videoMarkup}
                <div class="lid-video-shade" aria-hidden="true"></div>
                <div class="lid-topline">
                    <span class="lid-feed-label"><span></span>Lids</span>
                    <div class="lid-topline-actions">
                        <span class="lid-feed-mode">For you</span>
                        <button type="button" class="lid-create-button" data-action="create-content"
                            data-content-type="lid" aria-label="Create a Lid">
                            ${icon("plus")}
                        </button>
                    </div>
                </div>
                ${lid.video_url ? `<div class="lid-progress-track" aria-hidden="true"><span class="lid-progress"></span></div>` : ""}
                <div class="lid-copy">
                    <div class="lid-creator">
                        <img class="lid-avatar" src="${escapeHTML(lid.avatar || "")}"
                            alt="" loading="lazy" onerror="this.hidden=true">
                        <strong>${escapeHTML(username)}</strong>
                        <button type="button" class="lid-follow-button"
                            data-action="lid-follow" data-post-id="${escapeHTML(lid.id)}"
                            aria-pressed="${state.followedLids.has(String(lid.id))}">
                            ${state.followedLids.has(String(lid.id)) ? "Following" : "Follow"}
                        </button>
                    </div>
                    <div class="lid-caption-wrap${captionExpanded ? "" : " is-collapsed"}">
                        <p class="lid-caption${captionExpanded ? "" : " collapsed"}"
                            data-lid-caption="${escapeHTML(lid.id)}">${escapeHTML(lid.caption)}</p>
                        <button type="button" class="lid-caption-toggle" data-action="toggle-lid-caption"
                            data-post-id="${escapeHTML(lid.id)}" aria-expanded="${captionExpanded}" hidden>
                            ${captionExpanded ? "Less" : "More"}
                        </button>
                    </div>
                </div>
                <div class="lid-actions" aria-label="Lid actions">
                    <button type="button" class="lid-action action-like ${lid.liked ? "liked" : ""}"
                        data-action="like" data-post-id="${escapeHTML(lid.id)}"
                        aria-label="${lid.liked ? "Unlike" : "Like"} Lid" aria-pressed="${lid.liked}">
                        ${icon("heart")}<span class="count">${escapeHTML(formatLidCount(lid.likes))}</span>
                    </button>
                    <button type="button" class="lid-action" data-action="comment"
                        data-post-id="${escapeHTML(lid.id)}" aria-label="Comment on Lid">
                        ${icon("message-circle")}<span>${escapeHTML(formatLidCount(lid.comments))}</span>
                    </button>
                    <button type="button" class="lid-action" data-action="share"
                        data-post-id="${escapeHTML(lid.id)}" aria-label="Share Lid">
                        ${icon("share-2")}<span>${escapeHTML(formatLidCount(lid.shares))}</span>
                    </button>
                    ${lid.video_url ? `<button type="button" class="lid-action lid-mute"
                        data-action="toggle-lid-mute" data-post-id="${escapeHTML(lid.id)}"
                        aria-label="Unmute video" aria-pressed="false">${icon("volume-x")}</button>` : ""}
                    <button type="button" class="lid-action" data-action="lid-more"
                        data-post-id="${escapeHTML(lid.id)}" aria-label="More Lid options"
                        aria-expanded="false">${icon("more-horizontal")}</button>
                    <div class="lid-more-menu" data-lid-menu="${escapeHTML(lid.id)}" hidden>
                        <button type="button" data-action="lid-not-interested" data-post-id="${escapeHTML(lid.id)}">Not interested</button>
                        <button type="button" data-action="lid-report" data-post-id="${escapeHTML(lid.id)}">Report Lid</button>
                    </div>
                </div>
            </div>
        </article>`;
    }

    function formatLidCount(value) {
        const count = Number(value);
        if (!Number.isFinite(count)) {
            return "—";
        }
        if (count >= 1000000) {
            return `${(count / 1000000).toFixed(1).replace(/\.0$/, "")}m`;
        }
        if (count >= 1000) {
            return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
        }
        return String(Math.round(count));
    }

    function renderLids() {
        if (state.activeSection !== "lids") {
            return;
        }
        const lids = state.posts.filter(post => getPostType(post) === "lid").map(toLidRecord);
        feedContent.innerHTML = lids.length
            ? `<section class="lids-viewer" aria-label="Lids short-video feed">
                ${lids.map(renderLid).join("")}
            </section>`
            : renderEmpty("No Lids to display", "Short videos will appear here when Lid data is available.");
        refreshIcons(feedContent);
        feedContent.querySelector(".lids-viewer")?.scrollTo({ top: 0 });
        window.requestAnimationFrame(updateLidCaptionControls);
        observeLidVideos();
        feedContent.querySelectorAll(".lid-video").forEach(video => {
            video.addEventListener("timeupdate", () => {
                const progress = video.closest(".lid-media")?.querySelector(".lid-progress");
                if (progress && video.duration) {
                    progress.style.width = `${(video.currentTime / video.duration) * 100}%`;
                }
            });
            video.addEventListener("error", () => {
                const message = video.closest(".lid-media")?.querySelector(".lid-media-message");
                if (message) {
                    message.textContent = "Video unavailable. Try another Lid.";
                    message.hidden = false;
                }
            });
        });
    }

    function updateLidCaptionControls() {
        feedContent.querySelectorAll(".lid-caption").forEach(caption => {
            const toggle = caption.parentElement?.querySelector(".lid-caption-toggle");
            if (!(toggle instanceof HTMLButtonElement)) {
                return;
            }
            const wasCollapsed = caption.classList.contains("collapsed");
            if (!wasCollapsed) {
                caption.classList.add("collapsed");
            }
            const hasMore = caption.scrollHeight > caption.clientHeight + 1;
            if (!wasCollapsed) {
                caption.classList.remove("collapsed");
            }
            toggle.hidden = !hasMore;
        });
    }

    window.addEventListener("resize", () => {
        if (state.activeSection === "lids") {
            updateLidCaptionControls();
        }
    });

    let lidVideoObserver;

    function observeLidVideos() {
        lidVideoObserver?.disconnect();
        const videos = feedContent.querySelectorAll(".lid-video");
        if (!videos.length) {
            return;
        }
        if (!("IntersectionObserver" in window)) {
            videos.forEach(video => video.play().catch(() => {
                showToast("Tap a Lid to start its video.");
            }));
            return;
        }
        lidVideoObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const video = entry.target;
                if (state.activeSection === "lids" && entry.isIntersecting) {
                    video.play().catch(() => {
                        const message = video.closest(".lid-media")?.querySelector(".lid-media-message");
                        if (message) {
                            message.textContent = "Tap to play this video.";
                            message.hidden = false;
                        }
                    });
                } else {
                    video.pause();
                }
            });
        }, { threshold: 0.65 });
        videos.forEach(video => lidVideoObserver.observe(video));
    }

    function renderSearchResults(query) {
        const results = feedContent.querySelector(".search-results");
        if (!results) {
            return;
        }
        const normalized = query.trim().toLocaleLowerCase();
        if (!normalized) {
            results.innerHTML = `<div class="empty-section" role="status">
                <div class="section-icon">${icon("search")}</div>
                <h2>Search LidShare</h2>
                <p>Search the currently available demo content. People and server search are not connected.</p>
            </div>`;
            refreshIcons(results);
            return;
        }
        const matchingPosts = state.posts.filter(post => {
            const type = getPostType(post);
            const matchesType = state.searchType === "all" || state.searchType === type;
            const searchable = `${getPostAuthor(post)} ${post.username || ""} ${getPostText(post)}`.toLocaleLowerCase();
            return matchesType && searchable.includes(normalized);
        });

        if (!matchingPosts.length) {
            results.innerHTML = `<div class="empty-section" role="status">
                <div class="section-icon">${icon("search-x")}</div>
                <h2>No matches in the available demo feed</h2>
                <p>Try a different search or content type. Search does not contact a server.</p>
            </div>`;
            refreshIcons(results);
            return;
        }

        results.innerHTML = `<div class="search-results-list" aria-label="Matching demo posts">
            ${matchingPosts.map(post => {
                const media = safeMediaURL(post.media_url || post.image || post.thumbnail_url || post.thumbnail);
                const type = getPostType(post);
                const labels = { share: "Share", lid: "Lid", "long-lid": "Long Lid" };
                const postId = escapeHTML(post.id);
                return `<button type="button" class="search-post-result" data-action="open-post" data-post-id="${postId}">
                    ${media ? `<img src="${escapeHTML(media)}" alt="" loading="lazy" decoding="async">` : `<span class="search-post-icon">${icon("file-text")}</span>`}
                    <div><small class="post-type-label">${labels[type] || "Post"}</small>
                        <strong>${escapeHTML(getPostAuthor(post))}</strong>
                        <p class="search-result-caption">${escapeHTML(getPostText(post))}</p>
                    </div>
                </button>`;
            }).join("")}
        </div>`;
        refreshIcons(results);
    }

    function renderSearch(query = "") {
        feedContent.innerHTML = `<section class="search-page" aria-label="Search">
            <label class="search-page-field">
                ${icon("search")}<span class="visually-hidden">Search available demo content</span>
                <input type="search" data-search-query value="${escapeHTML(query)}" placeholder="Search Shares, Lids, and Long Lids..." autocomplete="off">
            </label>
            <div class="search-filters" role="group" aria-label="Filter by content type">
                ${[["all", "All"], ["share", "Shares"], ["lid", "Lids"], ["long-lid", "Long Lids"]].map(([key, label]) =>
                    `<button type="button" class="${state.searchType === key ? "active" : ""}" aria-pressed="${state.searchType === key}"
                        data-action="search-filter" data-filter="${key}">${label}</button>`
                ).join("")}
            </div>
            <div class="search-results" aria-live="polite"></div>
        </section>`;
        renderSearchResults(query);
        refreshIcons(feedContent);
    }

    function renderSection(section) {
        if (section === "saved") {
            state.profileTab = "saved";
            section = "profile";
        }
        state.activeSection = section;
        setHeading(section);
        switch (section) {
            case "home":
            case "shares":
            case "lids":
            case "long-lids":
                document.dispatchEvent(new CustomEvent("lidshare:feed-ready", { detail: { section } }));
                break;
            case "profile":
                renderProfile();
                break;
            case "messages":
                renderMessages();
                break;
            case "notifications":
                renderNotifications();
                break;
            case "search":
                renderSearch(sidebarSearch?.value || "");
                feedContent.querySelector("[data-search-query]")?.focus();
                break;
            default:
                break;
        }
    }

    function releaseSelectedMedia() {
        if (state.selectedFileUrl) {
            URL.revokeObjectURL(state.selectedFileUrl);
        }
        state.selectedFile = null;
        state.selectedFileUrl = null;
    }

    function closeDialog(restoreFocus = true, preserveMedia = false) {
        const dialog = dialogRoot.querySelector("dialog");
        if (dialog?.open) {
            dialog.close();
        }
        dialogRoot.replaceChildren();
        if (!preserveMedia) {
            releaseSelectedMedia();
        }
        const focusTarget = state.returnFocus;
        state.returnFocus = null;
        if (restoreFocus && focusTarget instanceof HTMLElement && focusTarget.isConnected) {
            focusTarget.focus();
        }
    }

    function openDialog(title, body, options = {}) {
        const currentDialog = dialogRoot.querySelector("dialog");
        const returnFocus = currentDialog ? state.returnFocus : document.activeElement;
        closeDialog(false, Boolean(options.preserveMedia));
        state.returnFocus = returnFocus;
        dialogRoot.innerHTML = `<dialog class="app-dialog ${options.wide ? "wide" : ""}" aria-labelledby="dialog-title">
            <div class="dialog-header">
                <h2 id="dialog-title">${escapeHTML(title)}</h2>
                <button type="button" class="icon-button" data-action="close-dialog" aria-label="Close dialog">${icon("x")}</button>
            </div>
            <div class="dialog-body">${body}</div>
        </dialog>`;
        const dialog = dialogRoot.querySelector("dialog");
        if (options.cancelAction) {
            dialog.dataset.cancelAction = options.cancelAction;
        }
        dialog.addEventListener("click", event => {
            if (event.target === dialog) {
                cancelDialog(dialog);
            }
        });
        dialog.addEventListener("cancel", event => {
            event.preventDefault();
            cancelDialog(dialog);
        });
        dialog.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                event.preventDefault();
                cancelDialog(dialog);
            }
        });
        refreshIcons(dialog);
        dialog.showModal();
        dialog.querySelector("button, input, textarea, select")?.focus();
    }

    function getCreateDraft() {
        const form = dialogRoot.querySelector('[data-form="create-content"]');
        if (!form) {
            return null;
        }
        return {
            type: form.dataset.contentType || "share",
            caption: form.elements.caption.value,
            visibility: form.elements.visibility.value,
            file: state.selectedFile,
            previewUrl: state.selectedFileUrl
        };
    }

    function createDialog(type = "share", draft = null) {
        const labels = { share: "Share", lid: "Lid", "long-lid": "Long Lid" };
        const label = labels[type] || labels.share;
        const allowedMedia = type === "share" ? "image/*" : "image/*,video/*";
        const mediaHint = type === "share" ? "Choose an image for your Share." : "Choose an image or video.";
        openDialog(`Create ${label}`, `<form class="create-form" data-form="create-content" data-content-type="${escapeHTML(type)}">
            <label for="create-caption">Caption</label>
            <textarea id="create-caption" name="caption" rows="4" maxlength="500" placeholder="Write a caption..." required>${escapeHTML(draft?.caption || "")}</textarea>
            <div class="character-count"><span data-caption-count>${String(draft?.caption || "").length}</span>/500</div>
            <label class="media-picker" for="create-media">${icon("image-plus")}<strong>Select media</strong><span>${mediaHint}</span>
                <input id="create-media" name="media" type="file" accept="${allowedMedia}">
            </label>
            <div class="media-preview" data-media-preview ${draft?.previewUrl ? "" : "hidden"}></div>
            <label for="create-visibility">Visibility (preview only)</label>
            <select id="create-visibility" name="visibility">
                <option value="everyone" ${draft?.visibility === "everyone" || !draft ? "selected" : ""}>Everyone</option>
                <option value="following" ${draft?.visibility === "following" ? "selected" : ""}>People you follow</option>
                <option value="private" ${draft?.visibility === "private" ? "selected" : ""}>Only me</option>
            </select>
            <p class="prototype-note">This form does not upload or publish content.</p>
            <div class="dialog-actions">
                <button type="button" class="secondary-button" data-action="discard-create">Cancel</button>
                <button type="submit" class="primary-button">Publish ${label}</button>
            </div>
            <p class="form-feedback" role="status" aria-live="polite"></p>
        </form>`, { wide: true, cancelAction: "confirm-discard", preserveMedia: Boolean(draft?.previewUrl) });

        if (draft?.previewUrl) {
            state.selectedFileUrl = draft.previewUrl;
            state.selectedFile = draft.file || null;
            const preview = dialogRoot.querySelector("[data-media-preview]");
            showMediaPreview(preview, draft.file, draft.previewUrl);
        }
    }

    function showMediaPreview(preview, file, url) {
        if (!preview) {
            return;
        }
        preview.hidden = false;
        const safeUrl = safeMediaURL(url);
        if (!safeUrl) {
            preview.removeAttribute("aria-busy");
            preview.innerHTML = renderError("Media unavailable", "This selected media cannot be previewed.", "close-dialog");
            return;
        }
        preview.setAttribute("aria-busy", "true");
        preview.setAttribute("role", "status");
        preview.setAttribute("aria-label", "Loading media preview");
        preview.innerHTML = file?.type.startsWith("video/")
            ? `<span class="media-loading-skeleton skeleton-shape skeleton-media" aria-hidden="true"></span><video src="${escapeHTML(safeUrl)}" controls playsinline aria-label="Selected video preview"></video>`
            : `<span class="media-loading-skeleton skeleton-shape skeleton-media" aria-hidden="true"></span><img src="${escapeHTML(safeUrl)}" alt="Selected media preview">`;
    }

    function requestDiscard() {
        const draft = getCreateDraft();
        if (!draft) {
            closeDialog();
            return;
        }
        if (!draft.caption.trim() && !draft.file) {
            closeDialog();
            return;
        }
        state.pendingDraft = draft;
        openDialog("Discard this draft?", `<p class="discard-copy">The caption and selected media will be cleared. Nothing has been uploaded.</p>
            <div class="dialog-actions">
                <button type="button" class="secondary-button" data-action="continue-editing">Keep editing</button>
                <button type="button" class="primary-button" data-action="confirm-discard">Discard</button>
            </div>`, { cancelAction: "restore-create", preserveMedia: Boolean(draft.previewUrl) });
    }

    function cancelDialog(dialog) {
        if (dialog.dataset.cancelAction === "confirm-discard") {
            requestDiscard();
        } else if (dialog.dataset.cancelAction === "restore-create" && state.pendingDraft) {
            const draft = state.pendingDraft;
            state.pendingDraft = null;
            createDialog(draft.type, draft);
        } else {
            closeDialog();
        }
    }

    function openComments(postId, postOverride = null) {
        const post = postOverride || state.posts.find(item => String(item.id) === String(postId));
        if (!post) {
            openDialog("Comments", renderError("Content unavailable", "This post is not available in the current feed.", "close-dialog"));
            return;
        }
        openDialog("Comments", `<section class="comment-context-card" aria-label="Post you're commenting on">
                <span class="comment-context-marker" aria-hidden="true"></span>
                <div>
                    <p class="comment-context-label">ON THIS POST</p>
                    <p class="comment-context">${escapeHTML(getPostText(post))}</p>
                </div>
            </section>
            <div class="comment-list" role="status" aria-live="polite">
                <div class="comment-empty-state">
                    <div class="comment-empty-icon">${icon("message-circle")}</div>
                    <h3>Start the conversation</h3>
                    <p>Be the first to share a thoughtful comment.</p>
                </div>
            </div>
            <form class="comment-composer" data-form="comment">
                <span class="comment-composer-avatar" aria-hidden="true">Y</span>
                <div class="comment-composer-content">
                    <label class="visually-hidden" for="comment-input">Write a comment</label>
                    <textarea id="comment-input" name="comment" maxlength="500" rows="2" placeholder="Add to the conversation..." required></textarea>
                    <div class="comment-composer-footer">
                        <p class="form-feedback" role="status" aria-live="polite"></p>
                        <button type="submit" class="primary-button">${icon("send")}<span>Post comment</span></button>
                    </div>
                </div>
            </form>
            <p class="comment-preview-note">${icon("info")}<span>Comments are in preview. Your comment won't be posted.</span></p>`, { wide: true });
        const dialog = dialogRoot.querySelector("dialog");
        dialog.classList.add("comment-dialog");
        dialog.dataset.postId = String(postId);
        refreshIcons(dialog);
    }

    function showToast(message, type = "info") {
        let toast = document.querySelector(".prototype-toast");
        if (!toast) {
            toast = document.createElement("div");
            toast.className = "prototype-toast";
            toast.setAttribute("role", "status");
            toast.setAttribute("aria-live", "polite");
            document.body.append(toast);
        }
        toast.dataset.type = type;
        toast.textContent = message;
        toast.hidden = false;
        window.clearTimeout(showToast.timeout);
        showToast.timeout = window.setTimeout(() => {
            toast.hidden = true;
        }, 4000);
    }

    function showMediaFallback(container, message, source, isVideo = false) {
        if (!container) {
            return;
        }
        container.removeAttribute("aria-busy");
        container.removeAttribute("aria-label");
        if (container.getAttribute("role") === "status") {
            container.removeAttribute("role");
        }
        container.innerHTML = `<div class="media-fallback" role="status">
            ${icon("image-off")}<span>${escapeHTML(message)}</span>
            ${source ? `<button type="button" class="text-button" data-action="retry-media" data-media-kind="${isVideo ? "video" : "image"}" data-media-url="${escapeHTML(source)}">Try again</button>` : ""}
        </div>`;
        refreshIcons(container);
    }

    function getOriginalMediaURL(image) {
        return image.dataset.originalSrc || image.getAttribute("src") || "";
    }

    document.addEventListener("lidshare:section", event => {
        const section = event.detail?.section;
        if (["home", "shares", "lids", "long-lids", "profile", "messages", "notifications", "search", "saved"].includes(section)) {
            const dashboard = document.querySelector(".dashboard-container");
            const createButton = document.querySelector(".feed-header .create-content-button");
            dashboard?.classList.toggle("is-lids-view", section === "lids");
            dashboard?.classList.toggle("is-long-lid-view", section === "long-lids");
            dashboard?.classList.toggle("is-profile-view", section === "profile");
            dashboard?.classList.toggle("is-messages-view", section === "messages");
            if (createButton) {
                if (section === "long-lids") {
                    createButton.dataset.contentType = "long-lid";
                } else if (createButton.dataset.contentType === "long-lid") {
                    delete createButton.dataset.contentType;
                }
            }
            document.body.classList.toggle("is-lids-view", section === "lids");
            document.body.classList.toggle("is-long-lid-view", section === "long-lids");
            document.body.classList.toggle("is-messages-view", section === "messages");
            if (section !== "long-lids") {
                state.selectedLongLidId = null;
                state.activeLongLidMenu = false;
                document.body.classList.remove("is-long-lid-watching", "is-long-lid-fullscreen");
            }
            if (section !== "lids") {
                lidVideoObserver?.disconnect();
            }
            renderSection(section);
        }
    });

    document.addEventListener("keydown", event => {
        const media = event.target instanceof Element ? event.target.closest(".lid-media") : null;
        if (!media || !["Enter", " "].includes(event.key) || event.target.closest("button")) {
            return;
        }
        event.preventDefault();
        media.click();
    });

    function syncLongLidFullscreenUI() {
        const fullscreenElement = document.fullscreenElement;
        const activePlayer = fullscreenElement instanceof HTMLElement
            && fullscreenElement.classList.contains("long-lid-player")
            ? fullscreenElement
            : null;
        document.body.classList.toggle("is-long-lid-fullscreen", Boolean(activePlayer));
        const hint = feedContent.querySelector(".long-lid-rotate-hint");
        if (hint) {
            hint.hidden = !activePlayer || !window.matchMedia("(orientation: portrait)").matches;
        }
        const player = activePlayer || feedContent.querySelector(".long-lid-player");
        if (player) {
            const fullscreenButton = player.querySelector('[data-action="long-lid-fullscreen"]');
            if (fullscreenButton) {
                const label = activePlayer ? "Exit fullscreen" : "Enter fullscreen";
                fullscreenButton.setAttribute("aria-label", label);
                fullscreenButton.innerHTML = icon(activePlayer ? "minimize" : "maximize");
                refreshIcons(fullscreenButton);
            }
            window.clearTimeout(player.controlsIdleTimeout);
            player.classList.remove("controls-idle");
        }
        if (activePlayer) {
            activePlayer.controlsIdleTimeout = window.setTimeout(() => {
                if (document.fullscreenElement === activePlayer) {
                    activePlayer.classList.add("controls-idle");
                }
            }, 2600);
        }
    }

    document.addEventListener("fullscreenchange", syncLongLidFullscreenUI);

    async function toggleLongLidFullscreen(player) {
        if (longLidFullscreenTransition) {
                return;
        }

        const isPlayerFullscreen = document.fullscreenElement === player;
        if (isPlayerFullscreen && typeof document.exitFullscreen !== "function") {
                showToast("Fullscreen is not available in this browser.");
                return;
        }
        if (!isPlayerFullscreen && typeof player.requestFullscreen !== "function") {
                showToast("Fullscreen is not available in this browser.");
                return;
        }

        longLidFullscreenTransition = true;
        try {
                if (isPlayerFullscreen) {
                    await document.exitFullscreen();
                } else {
                    await player.requestFullscreen();
                }
        } catch {
                showToast("Fullscreen is not available in this browser.");
        } finally {
                longLidFullscreenTransition = false;
                syncLongLidFullscreenUI();
        }
    }

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") {
            return;
        }
        const fullscreenElement = document.fullscreenElement;
        if (!(fullscreenElement instanceof HTMLElement)
                || !fullscreenElement.classList.contains("long-lid-player")) {
                return;
        }
        event.preventDefault();
        toggleLongLidFullscreen(fullscreenElement);
    });

    window.addEventListener("orientationchange", () => {
        if (!document.fullscreenElement?.classList.contains("long-lid-player")) {
                return;
        }
        const hint = feedContent.querySelector(".long-lid-rotate-hint");
        if (hint) {
            hint.hidden = !window.matchMedia("(orientation: portrait)").matches;
        }
    });

    document.addEventListener("lidshare:feed-rendered", event => {
        if (Array.isArray(event.detail?.posts)) {
            state.posts = event.detail.posts;
            if (state.activeSection === "lids") {
                renderLids();
            }
            if (state.activeSection === "long-lids") {
                renderLongLids();
            }
            if (state.activeSection === "search") {
                const query = feedContent.querySelector("[data-search-query]")?.value || sidebarSearch?.value || "";
                renderSearchResults(query);
            }
        }
        refreshMediaLoadingStates();
    });

    document.addEventListener("lidshare:comments", event => {
        openComments(event.detail?.postId);
    });

    document.addEventListener("lidshare:error", event => {
        const failedSection = event.detail?.section;
        if (failedSection && failedSection !== state.activeSection) {
            return;
        }
        const area = event.detail?.area;
        const errors = {
            feed: ["Feed unavailable", "The feed could not be loaded right now."],
            content: ["Content unavailable", "This content could not be loaded right now."],
            profile: ["Profile unavailable", "Profile information could not be loaded right now."],
            messages: ["Messages unavailable", "Messages could not be loaded right now."],
            notifications: ["Notifications unavailable", "Notifications could not be loaded right now."],
            search: ["Search unavailable", "Search could not be completed right now."],
            comments: ["Comments unavailable", "Comments could not be loaded right now."],
            media: ["Media unavailable", "This media could not be loaded right now."],
            saved: ["Saved content unavailable", "Saved content could not be loaded right now."],
            network: ["Connection unavailable", "Check your connection and try again."],
            general: ["Something went wrong", "This section could not be displayed right now."]
        };
        const copy = Object.prototype.hasOwnProperty.call(errors, area) ? errors[area] : errors.general;
        if (area === "comments") {
            const list = dialogRoot.querySelector(".comment-list");
            if (list) {
                list.dataset.error = "true";
                list.innerHTML = renderError(copy[0], copy[1], "retry-comments");
                refreshIcons(list);
                return;
            }
        }
        feedContent.innerHTML = renderError(copy[0], copy[1]);
        refreshIcons(feedContent);
    });

    if (sidebarSearch) {
        sidebarSearch.addEventListener("focus", () => {
            if (state.activeSection !== "search") {
                document.querySelector('.header-search-button[data-section="search"]')?.click();
            }
        });
        sidebarSearch.addEventListener("input", () => {
            if (state.activeSection !== "search") {
                document.querySelector('.header-search-button[data-section="search"]')?.click();
            } else {
                const pageSearch = feedContent.querySelector("[data-search-query]");
                if (pageSearch) {
                    pageSearch.value = sidebarSearch.value;
                }
                renderSearchResults(sidebarSearch.value);
            }
        });
    }

    document.addEventListener("input", event => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) {
            return;
        }
        if (target.matches("[data-search-query]")) {
            if (sidebarSearch) {
                sidebarSearch.value = target.value;
            }
            renderSearchResults(target.value);
        } else if (target.matches("#create-caption")) {
            const counter = dialogRoot.querySelector("[data-caption-count]");
            if (counter) {
                counter.textContent = String(target.value.length);
            }
        } else if (target.matches("#comment-input, [data-form='message-compose'] input, [data-form='message-compose'] textarea, [data-form='edit-profile'] input, [data-form='edit-profile'] textarea")) {
            const feedback = dialogRoot.querySelector(".form-feedback");
            if (feedback) {
                feedback.textContent = "";
            }
        } else if (target.matches("[data-search-conversations]")) {
            const heading = feedContent.querySelector("[data-inbox-empty-title]");
            const message = feedContent.querySelector("[data-inbox-empty-description]");
            if (heading && message) {
                heading.textContent = target.value.trim() ? "No matches found" : "No conversations yet";
                message.textContent = target.value.trim()
                    ? "Try a different name or start a new message."
                    : "When you start a conversation, it will show up here.";
            }
        }
    });

    document.addEventListener("change", event => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement)) {
            return;
        }
        if (target.matches("#create-media")) {
            const file = target.files?.[0];
            if (!file) {
                return;
            }
            const form = target.closest("form");
            const contentType = form?.dataset.contentType || "share";
            const isVideo = file.type.startsWith("video/");
            if ((contentType === "share" && isVideo) || (!file.type.startsWith("image/") && !isVideo)) {
                const feedback = dialogRoot.querySelector(".form-feedback");
                if (feedback) {
                    feedback.textContent = contentType === "share"
                        ? "Choose an image for a Share."
                        : "Choose a supported image or video file.";
                }
                target.value = "";
                return;
            }
            releaseSelectedMedia();
            state.selectedFile = file;
            state.selectedFileUrl = URL.createObjectURL(file);
            showMediaPreview(dialogRoot.querySelector("[data-media-preview]"), file, state.selectedFileUrl);
        } else if (target.matches("#message-attachment")) {
            const file = target.files?.[0];
            const feedback = dialogRoot.querySelector(".form-feedback");
            if (file && feedback) {
                feedback.textContent = `${file.name} is selected on this device only; it has not been sent.`;
            }
        }
    });

    document.addEventListener("click", event => {
        const target = event.target;
        const button = target instanceof Element ? target.closest("[data-action]") : null;
        if (!button) {
            return;
        }
        if (button.matches(".lid-media") && target instanceof Element && target.closest(".lid-actions, .lid-copy")) {
            return;
        }
        const action = button.dataset.action;
        if (button.matches("a")) {
            event.preventDefault();
        }

        switch (action) {
            case "create-content":
                createDialog(button.dataset.contentType || "share");
                break;
            case "close-dialog":
                closeDialog();
                break;
            case "discard-create":
                requestDiscard();
                break;
            case "continue-editing": {
                const draft = state.pendingDraft;
                state.pendingDraft = null;
                if (draft) {
                    createDialog(draft.type, draft);
                }
                break;
            }
            case "confirm-discard":
                state.pendingDraft = null;
                closeDialog();
                break;
            case "edit-profile":
                openDialog("Edit Profile", `<form class="create-form" data-form="edit-profile">
                    <p class="prototype-note">Profile data is not connected. Changes will not be saved.</p>
                    <label for="edit-display-name">Display name</label><input id="edit-display-name" name="displayName" maxlength="80" autocomplete="name" value="${escapeHTML(currentUser.displayName)}">
                    <label for="edit-username">Username</label><input id="edit-username" name="username" maxlength="30" autocomplete="username" value="${escapeHTML(currentUser.username)}">
                    <label for="edit-bio">Bio</label><textarea id="edit-bio" name="bio" rows="3" maxlength="160">${escapeHTML(currentUser.bio)}</textarea>
                    <p class="form-feedback" role="status" aria-live="polite"></p>
                    <div class="dialog-actions"><button type="button" class="secondary-button" data-action="close-dialog">Cancel</button><button type="submit" class="primary-button">Save changes</button></div>
                </form>`);
                break;
            case "profile-tab":
                state.profileTab = button.dataset.tab || "shares";
                renderProfile();
                break;
            case "open-connections": {
                const list = button.dataset.list === "following" ? "following" : "followers";
                const title = list === "following" ? "Following" : "Followers";
                openDialog(title, renderEmpty(`No ${title.toLowerCase()} to display`, `${title} will appear here when profile data is connected.`));
                break;
            }
            case "compose-message":
                openDialog("Start a conversation", `<form class="create-form" data-form="message-compose">
                    <p class="prototype-note">This is a preview. Messaging isn't connected, so your message won't be delivered.</p>
                    <label for="message-recipient">Who would you like to message?</label><input id="message-recipient" name="recipient" autocomplete="off" placeholder="@username" required>
                    <label for="new-message-text">Your message</label><textarea id="new-message-text" name="message" rows="4" maxlength="500" placeholder="Write a friendly hello..." required></textarea>
                    <label class="media-picker" for="message-attachment">${icon("paperclip")}<strong>Attach media</strong><span>Selection stays on this device</span><input id="message-attachment" type="file" accept="image/*,video/*"></label>
                    <p class="form-feedback" role="status" aria-live="polite"></p>
                    <div class="dialog-actions"><button type="button" class="secondary-button" data-action="close-dialog">Close</button><button type="submit" class="primary-button">Preview message</button></div>
                </form>`, { wide: true });
                break;
            case "attach-message":
                dialogRoot.querySelector("#message-attachment")?.click();
                break;
            case "search-filter":
                state.searchType = button.dataset.filter || "all";
                renderSearch(feedContent.querySelector("[data-search-query]")?.value || "");
                feedContent.querySelector("[data-search-query]")?.focus();
                break;
            case "notification-filter":
                state.notificationsFilter = button.dataset.filter || "all";
                renderNotifications();
                break;
            case "retry-state":
                renderSection(state.activeSection);
                break;
            case "toggle-lid-play": {
                const video = button.querySelector(".lid-video");
                if (video) {
                    if (video.paused) {
                        button.setAttribute("aria-label", "Pause video");
                        video.play().then(() => {
                            const message = button.querySelector(".lid-media-message");
                            if (message) {
                                message.hidden = true;
                            }
                        }).catch(() => showToast("This video could not be played."));
                    } else {
                        video.pause();
                        button.setAttribute("aria-label", "Play video");
                    }
                }
                break;
            }
            case "open-long-lid": {
                state.selectedLongLidId = button.dataset.longLidId;
                state.activeLongLidMenu = false;
                renderLongLids();
                feedContent.querySelector(".long-lid-back")?.focus();
                break;
            }
            case "back-to-long-lids":
                state.selectedLongLidId = null;
                state.activeLongLidMenu = false;
                renderLongLids();
                feedContent.querySelector(".long-lid-grid .long-lid-card")?.focus();
                break;
            case "toggle-long-lid-description": {
                const description = feedContent.querySelector("[data-long-lid-description]");
                if (!description) {
                    break;
                }
                const expanded = !description.classList.contains("is-expanded");
                description.classList.toggle("is-expanded", expanded);
                button.textContent = expanded ? "Show less" : "Show more";
                button.setAttribute("aria-expanded", String(expanded));
                button.hidden = false;
                if (!expanded) {
                    window.requestAnimationFrame(updateLongLidDescriptionControl);
                }
                break;
            }
            case "long-lid-play": {
                const player = button.closest(".long-lid-player");
                const video = player?.querySelector(".long-lid-video");
                if (video) {
                    if (video.paused) {
                        video.play().catch(() => showToast("This video could not be played."));
                    } else {
                        video.pause();
                    }
                    break;
                }
                showToast("This is a video-player preview. No video is attached.");
                break;
            }
            case "long-lid-volume": {
                const player = button.closest(".long-lid-player");
                const video = player?.querySelector(".long-lid-video");
                if (!video) {
                    const muted = button.getAttribute("aria-label") === "Mute";
                    button.setAttribute("aria-label", muted ? "Unmute" : "Mute");
                    button.innerHTML = icon(muted ? "volume-x" : "volume-2");
                    refreshIcons(button);
                    showToast("Volume controls are a player preview.");
                    break;
                }
                video.muted = !video.muted;
                button.setAttribute("aria-label", video.muted ? "Unmute" : "Mute");
                button.innerHTML = icon(video.muted ? "volume-x" : "volume-2");
                refreshIcons(button);
                break;
            }
            case "long-lid-fullscreen": {
                const player = button.closest(".long-lid-player");
                if (player) {
                    toggleLongLidFullscreen(player);
                }
                break;
            }
            case "long-lid-player-menu": {
                const menu = button.closest(".long-lid-player")?.querySelector(".long-lid-player-options");
                if (menu) {
                    menu.hidden = !menu.hidden;
                    button.setAttribute("aria-expanded", String(!menu.hidden));
                }
                break;
            }
            case "long-lid-like": {
                const id = String(button.dataset.longLidId);
                const current = state.longLidLikes.get(id) || { count: 0, liked: false };
                const liked = !current.liked;
                const count = Math.max(0, current.count + (liked ? 1 : -1));
                state.longLidLikes.set(id, { count, liked });
                button.classList.toggle("is-liked", liked);
                button.setAttribute("aria-pressed", String(liked));
                button.querySelector("span").textContent = formatLongLidCount(count);
                break;
            }
            case "long-lid-comment": {
                const lid = getLongLids().find(item => String(item.id) === String(button.dataset.longLidId));
                if (lid) {
                    openComments(lid.id, { ...lid, text: lid.title });
                }
                break;
            }
            case "long-lid-share": {
                const lid = getLongLids().find(item => String(item.id) === String(button.dataset.longLidId));
                if (lid && typeof navigator.share === "function") {
                    navigator.share({
                        title: lid.title,
                        text: `Watch this Long Lid on LidShare: ${lid.title}`,
                        url: window.location.href
                    }).catch(error => {
                        if (error?.name !== "AbortError") {
                            console.warn("LidShare Long Lid share failed:", error);
                            showToast("This Long Lid could not be shared.");
                        }
                    });
                } else {
                    showToast("Sharing is a prototype interaction. No link was sent.");
                }
                break;
            }
            case "long-lid-save": {
                const id = String(button.dataset.longLidId);
                const saved = !state.savedLongLids.has(id);
                if (saved) {
                    state.savedLongLids.add(id);
                } else {
                    state.savedLongLids.delete(id);
                }
                button.classList.toggle("is-saved", saved);
                button.setAttribute("aria-pressed", String(saved));
                button.querySelector("span").textContent = saved ? "Saved" : "Save";
                break;
            }
            case "long-lid-follow": {
                const id = String(button.dataset.creatorId);
                const following = !state.followedLongLidCreators.has(id);
                if (following) {
                    state.followedLongLidCreators.add(id);
                } else {
                    state.followedLongLidCreators.delete(id);
                }
                button.textContent = following ? "Following" : "Follow";
                button.setAttribute("aria-pressed", String(following));
                break;
            }
            case "long-lid-menu": {
                const menu = feedContent.querySelector(".long-lid-action-menu");
                if (menu) {
                    menu.hidden = !menu.hidden;
                    state.activeLongLidMenu = !menu.hidden;
                    button.setAttribute("aria-expanded", String(!menu.hidden));
                }
                break;
            }
            case "long-lid-report":
                openDialog("Report Long Lid", `<p class="prototype-note">Reporting is not connected. No report will be sent.</p>`);
                break;
            case "toggle-lid-caption": {
                const wrapper = button.closest(".lid-caption-wrap");
                const caption = wrapper?.querySelector(".lid-caption");
                if (!(caption instanceof HTMLElement) || !wrapper) {
                    break;
                }
                const id = String(button.dataset.postId);
                const expanded = !state.expandedLidCaptions.has(id);
                if (expanded) {
                    state.expandedLidCaptions.add(id);
                    caption.classList.remove("collapsed");
                    wrapper.classList.remove("is-collapsed");
                } else {
                    state.expandedLidCaptions.delete(id);
                    caption.classList.add("collapsed");
                    wrapper.classList.add("is-collapsed");
                }
                button.textContent = expanded ? "Less" : "More";
                button.setAttribute("aria-expanded", String(expanded));
                break;
            }
            case "toggle-lid-mute": {
                const video = button.closest(".lid-slide")?.querySelector(".lid-video");
                if (video) {
                    video.muted = !video.muted;
                    button.setAttribute("aria-pressed", String(!video.muted));
                    button.setAttribute("aria-label", video.muted ? "Unmute video" : "Mute video");
                    button.innerHTML = icon(video.muted ? "volume-x" : "volume-2");
                    refreshIcons(button);
                }
                break;
            }
            case "lid-follow": {
                const id = String(button.dataset.postId);
                const following = !state.followedLids.has(id);
                if (following) {
                    state.followedLids.add(id);
                } else {
                    state.followedLids.delete(id);
                }
                button.textContent = following ? "Following" : "Follow";
                button.setAttribute("aria-pressed", String(following));
                break;
            }
            case "lid-more": {
                const menu = button.closest(".lid-slide")?.querySelector(".lid-more-menu");
                const opening = menu?.hidden;
                feedContent.querySelectorAll(".lid-more-menu").forEach(item => { item.hidden = true; });
                feedContent.querySelectorAll('[data-action="lid-more"]').forEach(item => item.setAttribute("aria-expanded", "false"));
                if (menu && opening) {
                    menu.hidden = false;
                    button.setAttribute("aria-expanded", "true");
                }
                break;
            }
            case "lid-not-interested":
                button.closest(".lid-more-menu").hidden = true;
                showToast("This preference is only a local prototype interaction.");
                break;
            case "lid-report":
                button.closest(".lid-more-menu").hidden = true;
                openDialog("Report Lid", `<p class="prototype-note">Reporting is not connected. No report will be sent.</p>`);
                break;
            case "retry-comments": {
                const postId = dialogRoot.querySelector("dialog")?.dataset.postId;
                openComments(postId);
                break;
            }
            case "retry-media": {
                const url = safeMediaURL(button.dataset.mediaUrl);
                if (url) {
                    let media;
                    if (button.dataset.mediaKind === "video") {
                        media = document.createElement("video");
                        media.className = "post-video";
                        media.controls = true;
                        media.playsInline = true;
                        media.preload = "metadata";
                    } else {
                        media = document.createElement("img");
                        media.className = "post-img";
                        media.alt = "Post media";
                        media.loading = "lazy";
                        media.decoding = "async";
                        media.dataset.originalSrc = url;
                    }
                    media.src = url;
                    button.closest(".media-fallback")?.replaceWith(media);
                }
                break;
            }
            case "open-post": {
                const post = state.posts.find(item => String(item.id) === String(button.dataset.postId));
                const media = post && safeMediaURL(post.media_url || post.image || post.thumbnail_url || post.thumbnail);
                if (media) {
                    openMedia(media, getPostText(post), post.media_type || post.mediaType);
                }
                break;
            }
            case "fullscreen-media": {
                const media = dialogRoot.querySelector(".media-viewer img, .media-viewer video");
                if (media?.requestFullscreen) {
                    media.requestFullscreen().catch(() => showToast("Fullscreen is not available in this browser."));
                }
                break;
            }
            default:
                break;
        }
    });

    function openMedia(url, caption = "", mediaType = "image") {
        const safeUrl = safeMediaURL(url);
        if (!safeUrl) {
            openDialog("Media unavailable", renderError("This media cannot be opened", "The media is unavailable or its link is invalid.", "close-dialog"));
            return;
        }
        const media = mediaType === "video"
            ? `<video src="${escapeHTML(safeUrl)}" controls playsinline preload="metadata" aria-label="${escapeHTML(caption || "Expanded post video")}"></video>`
            : `<img src="${escapeHTML(safeUrl)}" alt="${escapeHTML(caption || "Expanded post media")}">`;
        openDialog("Media", `<figure class="media-viewer">
            <div class="media-viewer-media" role="status" aria-label="Loading media" aria-busy="true">
                <span class="media-loading-skeleton skeleton-shape skeleton-media" aria-hidden="true"></span>
                ${media}
            </div>
            ${caption ? `<figcaption>${escapeHTML(caption)}</figcaption>` : ""}
            <button type="button" class="secondary-button" data-action="fullscreen-media">${icon("maximize")}View fullscreen</button>
        </figure>`, { wide: true });
        const viewer = dialogRoot.querySelector(".media-viewer-media");
        const viewerMedia = viewer?.querySelector("img, video");
        if (viewer && viewerMedia instanceof HTMLImageElement && viewerMedia.complete) {
            clearMediaLoading({ target: viewerMedia });
        } else if (viewer && viewerMedia instanceof HTMLVideoElement &&
            viewerMedia.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
            clearMediaLoading({ target: viewerMedia });
        }
    }

    const mediaLoadingObserver = typeof IntersectionObserver === "function"
        ? new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const media = entry.target;
                const wrapper = media.closest(".media-box");
                if (!wrapper || !feedContent.contains(wrapper)) {
                    mediaLoadingObserver.unobserve(media);
                    return;
                }
                if (media.complete) {
                    wrapper.removeAttribute("aria-busy");
                } else {
                    wrapper.setAttribute("aria-busy", "true");
                }
                mediaLoadingObserver.unobserve(media);
            });
        }, { rootMargin: "300px 0px" })
        : null;

    function refreshMediaLoadingStates() {
        mediaLoadingObserver?.disconnect();
        feedContent.querySelectorAll(".media-box").forEach(wrapper => {
            const image = wrapper.querySelector("img.post-img");
            if (image) {
                wrapper.removeAttribute("aria-busy");
                if (!image.complete) {
                    mediaLoadingObserver?.observe(image);
                }
                return;
            }

            const video = wrapper.querySelector("video.post-video");
            if (video) {
                if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
                    wrapper.removeAttribute("aria-busy");
                } else {
                    wrapper.setAttribute("aria-busy", "true");
                }
            }
        });
    }

    document.addEventListener("click", event => {
        const image = event.target instanceof Element ? event.target.closest(".post-img") : null;
        if (image && !image.closest(".media-fallback")) {
            openMedia(image.currentSrc || image.src, image.closest(".feed-card")?.querySelector(".post-text")?.textContent || "");
        }
    });

    function clearMediaLoading(event) {
        const media = event.target;
        if (media instanceof HTMLImageElement || media instanceof HTMLVideoElement) {
            mediaLoadingObserver?.unobserve(media);
            const wrapper = media.closest(".media-box, .media-preview, .media-viewer-media");
            wrapper?.removeAttribute("aria-busy");
            if (wrapper?.classList.contains("media-preview") || wrapper?.classList.contains("media-viewer-media")) {
                wrapper.removeAttribute("aria-label");
                wrapper.removeAttribute("role");
            }
        }
    }

    document.addEventListener("load", clearMediaLoading, true);
    document.addEventListener("loadeddata", clearMediaLoading, true);

    document.addEventListener("error", event => {
        const media = event.target;
        if (media instanceof HTMLImageElement || media instanceof HTMLVideoElement) {
            mediaLoadingObserver?.unobserve(media);
        }
        if (media instanceof HTMLVideoElement) {
            const wrapper = media.closest(".media-box, .media-preview, .media-viewer");
            showMediaFallback(wrapper, "Video unavailable.", media.currentSrc || media.src, true);
            return;
        }
        if (!(media instanceof HTMLImageElement)) {
            return;
        }
        if (media.matches(".post-img")) {
            const box = media.closest(".media-box");
            showMediaFallback(box, "Media unavailable.", getOriginalMediaURL(media));
        } else if (media.closest(".media-preview")) {
            showMediaFallback(media.closest(".media-preview"), "Selected media preview is unavailable.", media.currentSrc || media.src);
        } else if (media.closest(".media-viewer")) {
            showMediaFallback(media.closest(".media-viewer"), "Media unavailable.", media.currentSrc || media.src);
        }
    }, true);

    document.addEventListener("submit", event => {
        const form = event.target;
        if (!(form instanceof HTMLFormElement)) {
            return;
        }
        const feedback = form.querySelector(".form-feedback");
        if (form.matches('[data-form="create-content"]')) {
            event.preventDefault();
            const type = form.dataset.contentType || "share";
            if (type !== "share" && !state.selectedFile) {
                if (feedback) {
                    feedback.textContent = `${type === "lid" ? "A Lid" : "A Long Lid"} needs media selected for this preview.`;
                }
                return;
            }
            if (feedback) {
                feedback.textContent = "Publishing is not connected. Nothing was uploaded or published.";
            }
        } else if (form.matches('[data-form="comment"]')) {
            event.preventDefault();
            if (feedback) {
                feedback.textContent = "Comments are not connected. Nothing was submitted.";
            }
        } else if (form.matches('[data-form="message-compose"]')) {
            event.preventDefault();
            if (feedback) {
                feedback.textContent = "This was only a preview. Messaging isn't connected yet, so nothing was sent.";
            }
        } else if (form.matches('[data-form="edit-profile"]')) {
            event.preventDefault();
            if (feedback) {
                feedback.textContent = "Profile editing is not connected. Nothing was changed.";
            }
        } else if (form.matches('[data-form="message"]')) {
            event.preventDefault();
        }
    });

    window.addEventListener("offline", () => {
        showToast("You appear to be offline. Content may be unavailable.", "error");
    });
    window.addEventListener("online", () => {
        showToast("Connection restored.", "info");
    });
});

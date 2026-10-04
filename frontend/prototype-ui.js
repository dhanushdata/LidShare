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
        selectedFile: null,
        selectedFileUrl: null,
        pendingDraft: null,
        returnFocus: null
    };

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

    function renderCommentSkeleton() {
        return `<div class="comment-loading" role="status" aria-label="Loading comments">
            ${Array.from({ length: 3 }, () => `<div class="comment-loading-row" aria-hidden="true">
                <span class="skeleton-line skeleton-avatar"></span>
                <span class="comment-loading-copy"><span class="skeleton-line"></span><span class="skeleton-line short"></span></span>
            </div>`).join("")}
        </div>`;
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
        if (kind === "messages") {
            return `<div class="messages-layout is-loading" role="status" aria-label="Loading messages">
                ${Array.from({ length: 4 }, () => `<div class="conversation-skeleton" aria-hidden="true">
                    <span></span><div><span></span><span></span></div>
                </div>`).join("")}
            </div>`;
        }
        if (kind === "profile") {
            return `<div class="profile-card panel profile-skeleton" role="status" aria-label="Loading profile">
                <span class="skeleton-line profile-skeleton-avatar" aria-hidden="true"></span>
                <div class="profile-skeleton-copy" aria-hidden="true">
                    <span class="skeleton-line"></span><span class="skeleton-line short"></span>
                    <span class="skeleton-line"></span><span class="skeleton-line short"></span>
                </div>
            </div>`;
        }
        if (kind === "notifications") {
            return `<div class="notifications-list" role="status" aria-label="Loading notifications">
                ${Array.from({ length: 3 }, () => `<div class="notification-row" aria-hidden="true">
                    <span class="skeleton-line skeleton-avatar"></span>
                    <span class="skeleton-line notification-skeleton-copy"></span>
                </div>`).join("")}
            </div>`;
        }
        return `<div class="skeleton-list" role="status" aria-label="Loading ${escapeHTML(kind)}">
            ${Array.from({ length: 3 }, () => `<article class="feed-card skeleton-card" aria-hidden="true">
                <span class="skeleton-line skeleton-avatar"></span>
                <div class="skeleton-copy"><span class="skeleton-line"></span><span class="skeleton-line short"></span></div>
                <span class="skeleton-line skeleton-text"></span>
                <span class="skeleton-line skeleton-media"></span>
            </article>`).join("")}
        </div>`;
    }

    function showLoadingThen(section, render) {
        state.activeSection = section;
        feedContent.innerHTML = renderSkeleton(section === "messages" ? "messages" : section);
        refreshIcons(feedContent);
        window.setTimeout(() => {
            if (state.activeSection === section) {
                render();
            }
        }, 180);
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
        const labels = {
            shares: "Shares",
            lids: "Lids",
            "long-lids": "Long Lids",
            saved: "Saved"
        };
        const tabLabel = labels[state.profileTab] || labels.shares;
        const emptyTitle = state.profileTab === "saved" ? "No saved content to display" : `No ${tabLabel} to display`;
        const emptyMessage = state.profileTab === "saved"
            ? "Your saved Shares, Lids, and Long Lids will appear here when saved-content data is connected."
            : `Your ${tabLabel} will appear here when profile and content data are connected.`;
        feedContent.innerHTML = `<section class="profile-page" aria-label="Profile">
            <div class="profile-card panel">
                <span class="profile-avatar avatar-fallback" aria-hidden="true">${icon("user-round")}</span>
                <div class="profile-details">
                    <h2>${escapeHTML(currentUser.displayName)}</h2>
                    <p class="profile-username">${escapeHTML(currentUser.username)}</p>
                    <p class="profile-bio">${escapeHTML(currentUser.bio)}</p>
                    <div class="profile-stats" aria-label="Profile statistics">
                        <span><strong aria-label="Not available">—</strong> Shares, Lids, and Long Lids</span>
                        <button type="button" data-action="open-connections" data-list="followers"><strong aria-label="Not available">—</strong> followers</button>
                        <button type="button" data-action="open-connections" data-list="following"><strong aria-label="Not available">—</strong> following</button>
                    </div>
                    <div class="profile-actions">
                        <button class="primary-button" type="button" data-action="edit-profile">Edit Profile</button>
                    </div>
                </div>
            </div>
            <div class="profile-tabs" role="tablist" aria-label="Profile content type">
                ${Object.entries(labels).map(([key, label]) => `<button type="button" role="tab"
                    class="profile-tab ${state.profileTab === key ? "active" : ""}"
                    aria-selected="${state.profileTab === key}" data-action="profile-tab" data-tab="${key}">${label}</button>`).join("")}
            </div>
            ${renderEmpty(emptyTitle, emptyMessage, "profile-content-empty")}
        </section>`;
        refreshIcons(feedContent);
    }

    function renderMessages() {
        feedContent.innerHTML = `<section class="messages-page">
            <div class="messages-layout">
                <aside class="conversation-panel" aria-label="Conversation list">
                    <div class="conversation-panel-heading">
                        <h2>Messages</h2>
                        <button type="button" class="icon-button" data-action="compose-message" aria-label="New message">${icon("square-pen")}</button>
                    </div>
                    <label class="messages-search">
                        <span class="visually-hidden">Search conversations</span>
                        ${icon("search")}<input type="search" data-search-conversations placeholder="Search messages" autocomplete="off">
                    </label>
                    ${renderEmpty("No conversations to show", "Your conversations will appear here when message data is connected.")}
                </aside>
                <div class="thread-panel">
                    <section class="conversation-thread" aria-label="Conversation">
                        <header class="thread-header"><h2>Conversation</h2></header>
                        <div class="thread-messages" role="status">
                            <p class="empty-thread-message">Choose a conversation to view messages. No conversation data is available yet.</p>
                        </div>
                        <form class="message-composer" data-form="message">
                            <button class="attachment-button" type="button" data-action="attach-message" aria-label="Attach media" disabled>${icon("paperclip")}</button>
                            <label class="visually-hidden" for="message-text">Write a message</label>
                            <input id="message-text" name="message" maxlength="500" placeholder="Write a message..." autocomplete="off" disabled>
                            <button class="primary-button" type="submit" aria-label="Send message" disabled>${icon("send")}</button>
                        </form>
                        <p class="prototype-note">Sending messages is not connected.</p>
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
        return post.type === "long-lid" ? "long-lid" : (post.type || "share");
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
                feedContent.innerHTML = renderSkeleton(section);
                refreshIcons(feedContent);
                window.setTimeout(() => {
                    if (state.activeSection === section) {
                        document.dispatchEvent(new CustomEvent("lidshare:feed-ready", { detail: { section } }));
                    }
                }, 180);
                break;
            case "profile":
                showLoadingThen(section, renderProfile);
                break;
            case "messages":
                showLoadingThen(section, renderMessages);
                break;
            case "notifications":
                showLoadingThen(section, renderNotifications);
                break;
            case "search":
                showLoadingThen(section, () => {
                    renderSearch(sidebarSearch?.value || "");
                    feedContent.querySelector("[data-search-query]")?.focus();
                });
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
        preview.setAttribute("aria-busy", "true");
        const safeUrl = safeMediaURL(url);
        if (!safeUrl) {
            preview.innerHTML = renderError("Media unavailable", "This selected media cannot be previewed.", "close-dialog");
            return;
        }
        preview.innerHTML = file?.type.startsWith("video/")
            ? `<video src="${escapeHTML(safeUrl)}" controls playsinline aria-label="Selected video preview"></video>`
            : `<img src="${escapeHTML(safeUrl)}" alt="Selected media preview">`;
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

    function openComments(postId) {
        const post = state.posts.find(item => String(item.id) === String(postId));
        if (!post) {
            openDialog("Comments", renderError("Content unavailable", "This post is not available in the current feed.", "close-dialog"));
            return;
        }
        openDialog("Comments", `<p class="comment-context">${escapeHTML(getPostText(post))}</p>
            <div class="comment-list">${renderCommentSkeleton()}</div>
            <form class="comment-composer" data-form="comment">
                <label class="visually-hidden" for="comment-input">Write a comment</label>
                <input id="comment-input" name="comment" maxlength="500" placeholder="Write a comment..." autocomplete="off" required>
                <button type="submit" class="primary-button">Post</button>
                <p class="form-feedback" role="status" aria-live="polite"></p>
            </form>
            <p class="prototype-note">Submitting comments is not connected. Nothing will be posted.</p>`, { wide: true });
        const dialog = dialogRoot.querySelector("dialog");
        dialog.dataset.postId = String(postId);
        window.setTimeout(() => {
            const list = dialog.isConnected ? dialog.querySelector(".comment-list") : null;
            if (list && list.dataset.error !== "true") {
                list.innerHTML = renderEmpty("No comments to display", "Comments and replies will appear here when comment data is connected.");
                refreshIcons(list);
            }
        }, 180);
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
            renderSection(section);
        }
    });

    document.addEventListener("lidshare:feed-rendered", event => {
        if (Array.isArray(event.detail?.posts)) {
            state.posts = event.detail.posts;
            if (state.activeSection === "search") {
                const query = feedContent.querySelector("[data-search-query]")?.value || sidebarSearch?.value || "";
                renderSearchResults(query);
            }
        }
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
            const heading = feedContent.querySelector(".conversation-panel .empty-section h2");
            const message = feedContent.querySelector(".conversation-panel .empty-section p");
            if (heading && message) {
                heading.textContent = target.value.trim() ? "No conversations match this search" : "No conversations to show";
                message.textContent = target.value.trim()
                    ? "There are no conversation results available to match."
                    : "Your conversations will appear here when message data is connected.";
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
                openDialog("New message", `<form class="create-form" data-form="message-compose">
                    <p class="prototype-note">Messaging is not connected. No message will be sent.</p>
                    <label for="message-recipient">Recipient</label><input id="message-recipient" name="recipient" autocomplete="off" placeholder="Enter a username" required>
                    <label for="new-message-text">Message</label><textarea id="new-message-text" name="message" rows="4" maxlength="500" required></textarea>
                    <label class="media-picker" for="message-attachment">${icon("paperclip")}<strong>Attach media</strong><span>Selection stays on this device</span><input id="message-attachment" type="file" accept="image/*,video/*"></label>
                    <p class="form-feedback" role="status" aria-live="polite"></p>
                    <div class="dialog-actions"><button type="button" class="secondary-button" data-action="close-dialog">Cancel</button><button type="submit" class="primary-button">Send</button></div>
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
            ${media}
            ${caption ? `<figcaption>${escapeHTML(caption)}</figcaption>` : ""}
            <button type="button" class="secondary-button" data-action="fullscreen-media">${icon("maximize")}View fullscreen</button>
        </figure>`, { wide: true });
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
            media.closest(".media-box, .media-preview")?.removeAttribute("aria-busy");
        }
    }

    document.addEventListener("load", clearMediaLoading, true);
    document.addEventListener("loadeddata", clearMediaLoading, true);

    document.addEventListener("error", event => {
        const media = event.target;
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
                feedback.textContent = "Messaging is not connected. Nothing was sent.";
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

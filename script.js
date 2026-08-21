/**
 * SafeRoam - Universal Controller (Auth, Profile Overlay, Videos, Uploads & Interactivity)
 * 
 * Modular features:
 * - Interactive circular "S" avatar toggling User Profile overlay on all pages
 * - Dynamic modal injection ensuring Profile and Upload modals exist site-wide
 * - Vertical short-form video playback (hover & IntersectionObserver viewport play)
 * - Interactive Like & Comment system with local persistence
 * - Fullscreen vertical snap-scroll video viewer
 * - Device gallery video picker with URL.createObjectURL previews
 * - Dual dynamic DOM injection into Profile & Discover masonry grid
 * - Instagram Embed initialization and rendering
 */

import "./js/auth-modal.js";

/* ==========================================================================
   Global State & Video Catalog Data
   ========================================================================== */
const discoverVideosState = [
  {
    id: "paranthe-gali",
    title: "Heritage Paranthe Wali Gali",
    category: "Food",
    safetyScore: "🛡️ 98% Safe",
    location: "Chandni Chowk, Delhi",
    caption: "Verified legacy ghee paranthas in Old Delhi. Cooked fresh in pure brass kadhais with heritage pumpkin mash and mint chutney since 1872.",
    scamAlert: "Zero tourist markup guarantee. Pay standard printed menu prices (₹70–₹120).",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-chef-cooking-vegetables-in-a-pan-43093-large.mp4",
    poster: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80",
    likes: 248,
    isLiked: false,
    comments: [
      { author: "Maya Patel", badge: "Explorer", time: "2 hours ago", text: "Visited this exact alley yesterday! The pumpkin mash is incredible and the owner gave us exact local menu rates." },
      { author: "Alex Chen", badge: "Verified Sentinel", time: "5 hours ago", text: "No pushy touts anywhere near the brass cauldron area. Super clean and 100% authentic experience." }
    ]
  },
  {
    id: "reel-miss-bhatiaaa",
    title: "Explore with Vaani Bhatia (@miss.bhatiaaa)",
    category: "Places",
    safetyScore: "🛡️ 98% Safe",
    location: "Old Delhi Heritage Trail",
    caption: "Verified local architectural reels & sunset vistas across Old Delhi heritage havelis. Live community safety tips.",
    scamAlert: "Book rooftop visits directly online or with certified local escorts.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-traditional-old-architecture-facade-43187-large.mp4",
    poster: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=500&q=80",
    likes: 412,
    isLiked: false,
    comments: [
      { author: "Elena Rostova", badge: "Solo Traveler", time: "1 day ago", text: "Felt 100% safe as a solo female traveler following Vaani's verified heritage route!" }
    ]
  },
  {
    id: "lodhi-yoga",
    title: "Morning Lodhi Garden Yoga",
    category: "Activities",
    safetyScore: "🛡️ 99% Safe",
    location: "Lodhi Estate",
    caption: "Community sunrise hatha yoga amidst 15th-century Sayyid & Lodi architectural domes.",
    scamAlert: "Completely free open public park. Beware of unauthorized yoga 'fee collectors'.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-woman-doing-yoga-in-a-garden-42686-large.mp4",
    poster: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=500&q=80",
    likes: 189,
    isLiked: false,
    comments: []
  },
  {
    id: "chache-di-hatti",
    title: "Chache Di Hatti Chole Bhature",
    category: "Food",
    safetyScore: "🛡️ 97% Safe",
    location: "Kamla Nagar, Delhi",
    caption: "Universally celebrated crispy stuffed bhature served with signature raw onion pickled chilies.",
    scamAlert: "Arrive before 1:00 PM before stocks run out. Strict fixed token billing.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-frying-pastry-balls-in-a-pot-42998-large.mp4",
    poster: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=500&q=80",
    likes: 334,
    isLiked: false,
    comments: []
  },
  {
    id: "agrasen-baoli",
    title: "Agrasen Ki Baoli Stepwell",
    category: "Places",
    safetyScore: "🛡️ 95% Safe",
    location: "Connaught Place",
    caption: "108-step historic stone water reservoir built in the 14th century tucked behind modern skyscrapers.",
    scamAlert: "Official entry is FREE. No entry tickets required at security gate.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-stone-ancient-steps-and-ruins-43189-large.mp4",
    poster: "https://images.unsplash.com/photo-1608958435020-e8a7109ba809?auto=format&fit=crop&w=500&q=80",
    likes: 276,
    isLiked: false,
    comments: []
  },
  {
    id: "khari-baoli",
    title: "Khari Baoli Secret Spice Trail & Chai",
    category: "Food",
    safetyScore: "🛡️ 99% Safe",
    location: "Khari Baoli, Old Delhi",
    caption: "Asia's largest spice market expedition. Explore hidden rooftop vantage points, taste hand-ground Kashmiri saffron kahwa, and meet 4th-generation spice blenders.",
    scamAlert: "Always check weight scales. Verified shops provide digital print receipts.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-pouring-hot-tea-into-a-glass-42867-large.mp4",
    poster: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=500&q=80",
    likes: 650,
    isLiked: false,
    comments: []
  },
  {
    id: "sunder-nursery",
    title: "Sunder Nursery Bird Walk",
    category: "Activities",
    safetyScore: "🛡️ 97% Safe",
    location: "Nizamuddin Heritage Zone",
    caption: "Guided weekend biodiversity walks across 90-acre UNESCO recognized ecological park.",
    scamAlert: "Buy official entry tickets (₹50) only at the automated RFID turnstiles.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-fresh-green-garden-and-trees-42687-large.mp4",
    poster: "https://images.unsplash.com/photo-1588714477688-cf28a50e94f7?auto=format&fit=crop&w=500&q=80",
    likes: 215,
    isLiked: false,
    comments: []
  },
  {
    id: "crafts-museum",
    title: "National Crafts Museum",
    category: "Places",
    safetyScore: "🛡️ 98% Safe",
    location: "Pragati Maidan",
    caption: "Open-air rural craft courtyards with master terracotta potters and tribal textile weavers.",
    scamAlert: "Direct artisan purchases have fixed government-mandated fair trade tags.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-potter-shaping-clay-on-a-pottery-wheel-42861-large.mp4",
    poster: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=500&q=80",
    likes: 198,
    isLiked: false,
    comments: []
  },
  {
    id: "shahpur-jat",
    title: "Shahpur Jat Artisan Pottery & Studio Walk",
    category: "Activities",
    safetyScore: "🛡️ 99% Safe",
    location: "Shahpur Jat Creative Village",
    caption: "Immerse yourself in Delhi's indie artisan urban village. Learn hand-thrown clay ceramics with studio potters, visit bespoke embroidery ateliers, and relax at verified female-friendly rooftop tea bars.",
    scamAlert: "Artisan village is free of pushy tout corridors. Fixed studio hourly rates.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-artisan-sculpting-clay-pot-42862-large.mp4",
    poster: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=500&q=80",
    likes: 580,
    isLiked: false,
    comments: []
  },
  {
    id: "lodhi-art-district",
    title: "10 Free Places In Delhi You Can't Miss",
    category: "Places",
    safetyScore: "🛡️ 97% Safe",
    location: "Delhi, India",
    caption: "India's first open-air public art district with over 50 colossal murals painted by global and Indian street artists.",
    scamAlert: "Well-lit 24/7 pedestrian zone. Free self-guided audio walk available via QR codes.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-urban-street-art-wall-mural-43190-large.mp4",
    poster: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=500&q=80",
    likes: 489,
    isLiked: false,
    comments: []
  },
  {
    id: "kuremal-kulfi",
    title: "Kuremal Mohan Lal Kulfi",
    category: "Food",
    safetyScore: "🛡️ 98% Safe",
    location: "Kucha Pati Ram, Sitaram Bazar",
    caption: "Celebrated fruit-stuffed natural kulfi frozen inside real scooped pomegranates, mangoes, and oranges since 1906.",
    scamAlert: "Beware of lookalike stalls nearby with similar names. Look for the 1906 heritage plaque.",
    videoSrc: "https://assets.mixkit.co/videos/preview/mixkit-cutting-and-preparing-fresh-fruits-42999-large.mp4",
    poster: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=500&q=80",
    likes: 512,
    isLiked: false,
    comments: []
  }
];

let activeViewerVideoIndex = 0;
let activeCommentCardId = null;
let selectedVideoFile = null;
let currentPreviewObjectUrl = null;

/* ==========================================================================
   DOM Ready Entrypoint
   ========================================================================== */
function initApp() {
  initVideoUploadModal();
  initCategoryFilters();
  initVideoPlaybackAndInteractions();
  initFullscreenVideoViewer();
  initCommentDrawer();

  // Process Instagram Embeds if script is loaded
  if (window.instgrm && window.instgrm.Embeds) {
    window.instgrm.Embeds.process();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

/* ==========================================================================
   1. Global Modal & Escape Key Listeners
   ========================================================================== */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const commentDrawer = document.getElementById("commentDrawer");
    const videoViewerModal = document.getElementById("videoViewerModal");
    const uploadModal = document.getElementById("uploadModal");

    if (commentDrawer && commentDrawer.classList.contains("active")) {
      closeCommentDrawer();
    } else if (videoViewerModal && videoViewerModal.classList.contains("active")) {
      closeVideoViewer();
    } else if (uploadModal && uploadModal.classList.contains("active")) {
      closeUploadModal();
    }
  }
});

/* ==========================================================================
   2. Video Playback & Interactive Actions (Like, Comment, Sound)
   ========================================================================== */
function initVideoPlaybackAndInteractions() {
  const cards = document.querySelectorAll(".discover-card");
  if (cards.length === 0) return;

  // IntersectionObserver for auto-playing videos in view
  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target.querySelector("video");
        if (!video) return;
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.45 }
  );

  cards.forEach((card) => {
    videoObserver.observe(card);
    initSingleCardInteractions(card);
  });
}

function initSingleCardInteractions(card) {
  const video = card.querySelector("video");
  const cardId = card.getAttribute("data-card-id");

  // Hover Play / Pause
  card.addEventListener("mouseenter", () => {
    if (video) video.play().catch(() => {});
  });

  card.addEventListener("mouseleave", () => {
    if (video) video.pause();
  });

  // Like Button
  const btnLike = card.querySelector('.btn-video-action[data-action="like"]');
  if (btnLike) {
    btnLike.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      toggleCardLike(cardId, btnLike);
    });
  }

  // Comment Button
  const btnComment = card.querySelector('.btn-video-action[data-action="comment"]');
  if (btnComment) {
    btnComment.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      openCommentDrawer(cardId);
    });
  }

  // Sound Button
  const btnSound = card.querySelector('.btn-video-action[data-action="sound"]');
  if (btnSound && video) {
    btnSound.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      video.muted = !video.muted;
      const soundIcon = btnSound.querySelector(".sound-icon");
      if (soundIcon) soundIcon.textContent = video.muted ? "🔇" : "🔊";
    });
  }

  // Fullscreen Viewer Trigger (Click arrow or play indicator or video wrap)
  const actionDot = card.querySelector(".card-action-dot");
  const playIndicator = card.querySelector(".card-video-play-indicator");
  const videoWrap = card.querySelector(".card-video-wrap");

  [actionDot, playIndicator, videoWrap].forEach((el) => {
    if (el) {
      el.addEventListener("click", (e) => {
        if (e.target.closest(".card-video-actions") || el.tagName === "A") return;
        e.preventDefault();
        openVideoViewer(cardId);
      });
    }
  });
}

function toggleCardLike(cardId, buttonEl) {
  const item = discoverVideosState.find((v) => v.id === cardId);
  if (!item) return;

  item.isLiked = !item.isLiked;
  item.likes += item.isLiked ? 1 : -1;

  // Update card button UI
  if (buttonEl) {
    buttonEl.classList.toggle("liked", item.isLiked);
    const countEl = buttonEl.querySelector(".action-count");
    if (countEl) countEl.textContent = item.likes;
  }

  // Sync with fullscreen viewer if open
  const viewerLikeBtn = document.getElementById("btnViewerLike");
  const viewerLikeCount = document.getElementById("viewerLikeCount");
  if (viewerLikeBtn && viewerLikeCount) {
    viewerLikeBtn.classList.toggle("liked", item.isLiked);
    viewerLikeCount.textContent = item.likes;
  }
}

/* ==========================================================================
   3. Fullscreen Vertical Short-Form Video Viewer Modal
   ========================================================================== */
function initFullscreenVideoViewer() {
  const modal = document.getElementById("videoViewerModal");
  const btnClose = document.getElementById("btnCloseVideoViewer");
  const btnPrev = document.getElementById("btnViewerPrev");
  const btnNext = document.getElementById("btnViewerNext");
  const btnLike = document.getElementById("btnViewerLike");
  const btnComment = document.getElementById("btnViewerComment");
  const btnShare = document.getElementById("btnViewerShare");
  const btnSound = document.getElementById("btnViewerSoundToggle");
  const viewerVideo = document.getElementById("viewerVideoPlayer");

  if (!modal) return;

  if (btnClose) {
    btnClose.addEventListener("click", () => closeVideoViewer());
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeVideoViewer();
  });

  if (btnPrev) {
    btnPrev.addEventListener("click", () => navigateViewerVideo(-1));
  }
  if (btnNext) {
    btnNext.addEventListener("click", () => navigateViewerVideo(1));
  }

  if (btnLike) {
    btnLike.addEventListener("click", () => {
      const currentItem = discoverVideosState[activeViewerVideoIndex];
      if (!currentItem) return;
      toggleCardLike(currentItem.id, null);
      btnLike.classList.toggle("liked", currentItem.isLiked);
      const countEl = document.getElementById("viewerLikeCount");
      if (countEl) countEl.textContent = currentItem.likes;

      // Sync corresponding card in grid
      const card = document.querySelector(`.discover-card[data-card-id="${currentItem.id}"]`);
      if (card) {
        const cardLikeBtn = card.querySelector('.btn-video-action[data-action="like"]');
        if (cardLikeBtn) {
          cardLikeBtn.classList.toggle("liked", currentItem.isLiked);
          const cardCount = cardLikeBtn.querySelector(".action-count");
          if (cardCount) cardCount.textContent = currentItem.likes;
        }
      }
    });
  }

  if (btnComment) {
    btnComment.addEventListener("click", () => {
      const currentItem = discoverVideosState[activeViewerVideoIndex];
      if (currentItem) openCommentDrawer(currentItem.id);
    });
  }

  if (btnShare) {
    btnShare.addEventListener("click", () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href);
        showToast("🔗 Video link copied to clipboard!");
      } else {
        showToast("✨ Ready to share verified local spot!");
      }
    });
  }

  if (btnSound && viewerVideo) {
    btnSound.addEventListener("click", () => {
      viewerVideo.muted = !viewerVideo.muted;
      btnSound.textContent = viewerVideo.muted ? "🔇" : "🔊";
    });
  }

  // Keyboard navigation for viewer
  document.addEventListener("keydown", (e) => {
    if (modal.classList.contains("active")) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        navigateViewerVideo(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        navigateViewerVideo(-1);
      }
    }
  });
}

function openVideoViewer(cardId) {
  const modal = document.getElementById("videoViewerModal");
  if (!modal) return;

  const idx = discoverVideosState.findIndex((v) => v.id === cardId);
  activeViewerVideoIndex = idx !== -1 ? idx : 0;

  renderViewerVideo(activeViewerVideoIndex);
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeVideoViewer() {
  const modal = document.getElementById("videoViewerModal");
  const viewerVideo = document.getElementById("viewerVideoPlayer");
  if (!modal) return;

  if (viewerVideo) viewerVideo.pause();
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function navigateViewerVideo(direction) {
  const total = discoverVideosState.length;
  if (total === 0) return;
  activeViewerVideoIndex = (activeViewerVideoIndex + direction + total) % total;
  renderViewerVideo(activeViewerVideoIndex);
}

function renderViewerVideo(index) {
  const item = discoverVideosState[index];
  if (!item) return;

  const viewerVideo = document.getElementById("viewerVideoPlayer");
  const categoryBadge = document.getElementById("viewerCategoryBadge");
  const safetyBadge = document.getElementById("viewerSafetyBadge");
  const videoTitle = document.getElementById("viewerVideoTitle");
  const videoCaption = document.getElementById("viewerVideoCaption");
  const locationPill = document.getElementById("viewerLocationPill");
  const scamPill = document.getElementById("viewerScamPill");
  const likeCount = document.getElementById("viewerLikeCount");
  const commentCount = document.getElementById("viewerCommentCount");
  const btnViewerLike = document.getElementById("btnViewerLike");

  if (viewerVideo) {
    viewerVideo.src = item.videoSrc;
    viewerVideo.load();
    viewerVideo.play().catch(() => {});
  }

  if (categoryBadge) categoryBadge.textContent = item.category;
  if (safetyBadge) safetyBadge.textContent = item.safetyScore;
  if (videoTitle) videoTitle.textContent = item.title;
  if (videoCaption) videoCaption.textContent = item.caption;
  if (locationPill) locationPill.textContent = `📍 ${item.location}`;
  
  if (scamPill) {
    if (item.scamAlert) {
      scamPill.textContent = `⚠️ Advisory: ${item.scamAlert}`;
      scamPill.style.display = "inline-block";
    } else {
      scamPill.style.display = "none";
    }
  }

  if (likeCount) likeCount.textContent = item.likes;
  if (commentCount) commentCount.textContent = item.comments ? item.comments.length : 0;

  if (btnViewerLike) {
    btnViewerLike.classList.toggle("liked", !!item.isLiked);
  }
}

/* ==========================================================================
   4. Interactive Comment Drawer Modal
   ========================================================================== */
function initCommentDrawer() {
  const drawer = document.getElementById("commentDrawer");
  const btnClose = document.getElementById("btnCloseCommentDrawer");
  const commentForm = document.getElementById("commentForm");
  const commentInput = document.getElementById("commentTextInput");

  if (!drawer) return;

  if (btnClose) {
    btnClose.addEventListener("click", () => closeCommentDrawer());
  }

  drawer.addEventListener("click", (e) => {
    if (e.target === drawer) closeCommentDrawer();
  });

  if (commentForm && commentInput) {
    commentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = commentInput.value.trim();
      if (!text || !activeCommentCardId) return;

      const item = discoverVideosState.find((v) => v.id === activeCommentCardId);
      if (item) {
        if (!item.comments) item.comments = [];
        const newComment = {
          author: "Sarah Jenkins",
          badge: "Sentinel",
          time: "Just now",
          text: text
        };
        item.comments.unshift(newComment);

        renderCommentsList(item);
        commentInput.value = "";

        // Update comment count on card & viewer
        const card = document.querySelector(`.discover-card[data-card-id="${item.id}"]`);
        if (card) {
          const countEl = card.querySelector('.btn-video-action[data-action="comment"] .action-count');
          if (countEl) countEl.textContent = item.comments.length;
        }

        const viewerCommentCount = document.getElementById("viewerCommentCount");
        if (viewerCommentCount) viewerCommentCount.textContent = item.comments.length;

        showToast("💬 Comment posted successfully!");
      }
    });
  }
}

function openCommentDrawer(cardId) {
  const drawer = document.getElementById("commentDrawer");
  if (!drawer) return;

  activeCommentCardId = cardId;
  const item = discoverVideosState.find((v) => v.id === cardId);
  if (!item) return;

  const spotTitle = document.getElementById("commentSpotTitle");
  if (spotTitle) spotTitle.textContent = item.title;

  renderCommentsList(item);

  drawer.classList.add("active");
  drawer.setAttribute("aria-hidden", "false");
}

function closeCommentDrawer() {
  const drawer = document.getElementById("commentDrawer");
  if (!drawer) return;
  drawer.classList.remove("active");
  drawer.setAttribute("aria-hidden", "true");
}

function renderCommentsList(item) {
  const listContainer = document.getElementById("commentListContainer");
  const countBadge = document.getElementById("commentDrawerCount");
  if (!listContainer) return;

  const comments = item.comments || [];
  if (countBadge) countBadge.textContent = comments.length;

  if (comments.length === 0) {
    listContainer.innerHTML = `
      <div style="text-align: center; color: #9CA3AF; padding: 40px 0; font-size: 13.5px;">
        💬 No verified tips yet. Be the first to share your experience!
      </div>
    `;
    return;
  }

  listContainer.innerHTML = comments
    .map(
      (c) => `
      <div class="comment-item">
        <div class="comment-avatar">${escapeHtml(c.author.charAt(0))}</div>
        <div class="comment-body">
          <div class="comment-meta">
            <span class="comment-author">${escapeHtml(c.author)}</span>
            <span class="comment-badge">${escapeHtml(c.badge || "Explorer")}</span>
            <span class="comment-time">${escapeHtml(c.time || "Recently")}</span>
          </div>
          <p class="comment-text">${escapeHtml(c.text)}</p>
        </div>
        <button type="button" class="btn-comment-like" aria-label="Like comment">🤍 0</button>
      </div>
    `
    )
    .join("");
}

/* ==========================================================================
   5. Gallery Video Upload Modal & URL.createObjectURL Logic
   ========================================================================== */
export function ensureUploadModalDom() {
  if (document.getElementById("uploadModal")) return;

  const modalWrapper = document.createElement("div");
  modalWrapper.id = "uploadModal";
  modalWrapper.className = "upload-modal-overlay";
  modalWrapper.setAttribute("aria-hidden", "true");
  modalWrapper.setAttribute("role", "dialog");
  modalWrapper.setAttribute("aria-modal", "true");
  modalWrapper.setAttribute("aria-labelledby", "uploadModalTitle");

  modalWrapper.innerHTML = `
    <div class="upload-modal-card" id="uploadModalCard">
      <div class="upload-modal-header">
        <div class="upload-header-left">
          <div class="upload-header-icon" aria-hidden="true">📹</div>
          <div>
            <h2 class="upload-modal-title" id="uploadModalTitle">Upload Video to SafeRoam</h2>
            <p class="upload-modal-subtitle">Pick short videos from your device gallery to share verified local spots and safety tips</p>
          </div>
        </div>
        <button type="button" class="upload-modal-close-btn" id="btnCloseUploadModal" aria-label="Close Upload Modal">&times;</button>
      </div>

      <form id="videoUploadForm" class="upload-form-body">
        <div class="upload-field-group">
          <label class="upload-field-label">
            Video Media File <span class="required-star">*</span>
          </label>
          
          <div class="video-dropzone" id="videoDropzone">
            <input type="file" id="videoFileInput" name="videoFile" accept="video/*" class="sr-only-input" required />
            <div class="dropzone-prompt" id="dropzonePrompt">
              <div class="dropzone-icon-circle">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#E8624F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
              </div>
              <p class="dropzone-title">Click or Tap to Select Video from Gallery</p>
              <p class="dropzone-sub">Supports MP4, WebM, MOV vertical clips (Max 100MB)</p>
              <button type="button" class="btn-choose-video" id="btnChooseVideo">Browse Device Gallery</button>
            </div>

            <div class="dropzone-preview-container" id="dropzonePreviewContainer" style="display: none;">
              <video id="videoLocalPreview" class="video-local-preview-player" autoplay loop muted playsinline></video>
              <div class="preview-overlay-bar">
                <span class="preview-file-name" id="previewFileName">video_clip.mp4</span>
                <button type="button" class="btn-change-video" id="btnChangeVideo">Change Video</button>
              </div>
            </div>
          </div>
        </div>

        <div class="upload-form-row">
          <div class="upload-field-group flex-1">
            <label for="videoTitleInput" class="upload-field-label">
              Video Title <span class="required-star">*</span>
            </label>
            <input type="text" id="videoTitleInput" class="upload-text-input" placeholder="e.g. Secret Rooftop Sunset &amp; Kathak at Haveli" required />
          </div>
          <div class="upload-field-group flex-1">
            <label for="videoCategorySelect" class="upload-field-label">
              Category Tag <span class="required-star">*</span>
            </label>
            <select id="videoCategorySelect" class="upload-select-input" required>
              <option value="Food">🍲 Food &amp; Street Bites</option>
              <option value="Activities" selected>🏺 Activities &amp; Workshops</option>
              <option value="Places">🏰 Places &amp; Monuments</option>
            </select>
          </div>
        </div>

        <div class="upload-form-row">
          <div class="upload-field-group flex-1">
            <label for="videoLocationInput" class="upload-field-label">
              Location / Zone Tag <span class="required-star">*</span>
            </label>
            <input type="text" id="videoLocationInput" class="upload-text-input" placeholder="e.g. Chandni Chowk, Old Delhi" required />
          </div>
          <div class="upload-field-group flex-1">
            <label for="videoSafetyScore" class="upload-field-label">
              Safety Rating <span class="required-star">*</span>
            </label>
            <select id="videoSafetyScore" class="upload-select-input" required>
              <option value="99% Safe">🛡️ 99% Safe (Highly Recommended)</option>
              <option value="98% Safe" selected>🛡️ 98% Safe (Verified Safe Corridor)</option>
              <option value="96% Safe">🛡️ 96% Safe (Standard Precautions)</option>
              <option value="94% Safe">🛡️ 94% Safe (Daylight Recommended)</option>
            </select>
          </div>
        </div>

        <div class="upload-field-group">
          <label for="videoCaptionInput" class="upload-field-label">
            Video Caption &amp; Context <span class="required-star">*</span>
          </label>
          <textarea id="videoCaptionInput" class="upload-textarea" rows="2" placeholder="Provide authentic tips: pricing, best hours to visit, atmosphere, or directions..." required></textarea>
        </div>

        <div class="upload-field-group">
          <label for="videoScamAlertInput" class="upload-field-label">
            Scam Alert &amp; Local Advisory Details (Optional)
          </label>
          <input type="text" id="videoScamAlertInput" class="upload-text-input" placeholder="e.g. Avoid unmetered rickshaws at metro gate 3; fixed fare is ₹40" />
        </div>

        <div class="upload-modal-actions">
          <button type="button" class="btn-cancel-upload" id="btnCancelUpload">Cancel</button>
          <button type="submit" class="btn-coral-pill btn-submit-upload" id="btnSubmitUpload">
            <span>Publish to Discover</span>
            <span class="btn-arrow">→</span>
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalWrapper);
}

function initVideoUploadModal() {
  ensureUploadModalDom();

  const btnOpen = document.getElementById("btnOpenUploadModal");
  const modal = document.getElementById("uploadModal");
  const btnClose = document.getElementById("btnCloseUploadModal");
  const btnCancel = document.getElementById("btnCancelUpload");
  const fileInput = document.getElementById("videoFileInput");
  const btnChoose = document.getElementById("btnChooseVideo");
  const btnChange = document.getElementById("btnChangeVideo");
  const dropzone = document.getElementById("videoDropzone");
  const form = document.getElementById("videoUploadForm");

  if (!modal) return;

  if (btnOpen && !btnOpen._uploadBound) {
    btnOpen._uploadBound = true;
    btnOpen.addEventListener("click", (e) => {
      e.preventDefault();
      openUploadModal();
    });
  }

  if (btnClose && !btnClose._uploadBound) {
    btnClose._uploadBound = true;
    btnClose.addEventListener("click", (e) => {
      e.preventDefault();
      closeUploadModal();
    });
  }

  if (btnCancel && !btnCancel._uploadBound) {
    btnCancel._uploadBound = true;
    btnCancel.addEventListener("click", (e) => {
      e.preventDefault();
      closeUploadModal();
    });
  }

  if (!modal._uploadBackdropBound) {
    modal._uploadBackdropBound = true;
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeUploadModal();
    });
  }

  if (btnChoose && fileInput && !btnChoose._uploadBound) {
    btnChoose._uploadBound = true;
    btnChoose.addEventListener("click", (e) => {
      e.preventDefault();
      fileInput.click();
    });
  }
  if (btnChange && fileInput && !btnChange._uploadBound) {
    btnChange._uploadBound = true;
    btnChange.addEventListener("click", (e) => {
      e.preventDefault();
      fileInput.click();
    });
  }
  if (dropzone && fileInput && !dropzone._uploadClickBound) {
    dropzone._uploadClickBound = true;
    dropzone.addEventListener("click", (e) => {
      if (e.target !== btnChange && e.target !== btnChoose) {
        fileInput.click();
      }
    });
  }

  if (dropzone && !dropzone._uploadDragBound) {
    dropzone._uploadDragBound = true;
    ["dragenter", "dragover"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add("dragover");
      });
    });

    ["dragleave", "drop"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove("dragover");
      });
    });

    dropzone.addEventListener("drop", (e) => {
      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.type.startsWith("video/")) {
          handleVideoFileSelected(file);
        } else {
          showToast("⚠️ Please select a valid vertical video file.");
        }
      }
    });
  }

  if (fileInput && !fileInput._uploadChangeBound) {
    fileInput._uploadChangeBound = true;
    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleVideoFileSelected(e.target.files[0]);
      }
    });
  }

  if (form && !form._uploadSubmitBound) {
    form._uploadSubmitBound = true;
    form.addEventListener("submit", handleVideoFormSubmit);
  }
}

function handleVideoFileSelected(file) {
  selectedVideoFile = file;

  if (currentPreviewObjectUrl) {
    try {
      URL.revokeObjectURL(currentPreviewObjectUrl);
    } catch (err) {}
  }

  currentPreviewObjectUrl = URL.createObjectURL(file);

  const dropzonePrompt = document.getElementById("dropzonePrompt");
  const dropzonePreviewContainer = document.getElementById("dropzonePreviewContainer");
  const videoLocalPreview = document.getElementById("videoLocalPreview");
  const previewFileName = document.getElementById("previewFileName");

  if (dropzonePrompt) dropzonePrompt.style.display = "none";
  if (dropzonePreviewContainer) dropzonePreviewContainer.style.display = "flex";
  if (previewFileName) previewFileName.textContent = `${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`;

  if (videoLocalPreview) {
    videoLocalPreview.src = currentPreviewObjectUrl;
    videoLocalPreview.load();
    videoLocalPreview.play().catch(() => {});
  }
}

function openUploadModal() {
  ensureUploadModalDom();
  initVideoUploadModal();
  const modal = document.getElementById("uploadModal");
  if (!modal) return;
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}

function closeUploadModal() {
  const modal = document.getElementById("uploadModal");
  if (!modal) return;
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  resetUploadForm();
}

window.openSafeRoamUploadModal = openUploadModal;
window.closeSafeRoamUploadModal = closeUploadModal;

function resetUploadForm() {
  const form = document.getElementById("videoUploadForm");
  const dropzonePrompt = document.getElementById("dropzonePrompt");
  const dropzonePreviewContainer = document.getElementById("dropzonePreviewContainer");
  const videoLocalPreview = document.getElementById("videoLocalPreview");
  const fileInput = document.getElementById("videoFileInput");

  if (form) form.reset();
  if (fileInput) fileInput.value = "";
  if (dropzonePrompt) dropzonePrompt.style.display = "flex";
  if (dropzonePreviewContainer) dropzonePreviewContainer.style.display = "none";
  if (videoLocalPreview) {
    videoLocalPreview.pause();
    videoLocalPreview.removeAttribute("src");
    videoLocalPreview.load();
  }

  selectedVideoFile = null;
}

/* ==========================================================================
   6. Dual Dynamic DOM Injection on Upload Form Submission
   ========================================================================== */
function handleVideoFormSubmit(e) {
  e.preventDefault();

  if (!selectedVideoFile && !currentPreviewObjectUrl) {
    showToast("⚠️ Please pick a video from your gallery first.");
    return;
  }

  const title = document.getElementById("videoTitleInput").value.trim();
  const category = document.getElementById("videoCategorySelect").value;
  const location = document.getElementById("videoLocationInput").value.trim();
  const safetyScore = document.getElementById("videoSafetyScore").value;
  const caption = document.getElementById("videoCaptionInput").value.trim();
  const scamAlert = document.getElementById("videoScamAlertInput") ? document.getElementById("videoScamAlertInput").value.trim() : "";

  const uniqueId = `video-${Date.now()}`;
  const videoUrl = currentPreviewObjectUrl || URL.createObjectURL(selectedVideoFile);

  let cardPastelClass = "card-lavender";
  if (category === "Food") cardPastelClass = "card-lavender";
  else if (category === "Places") cardPastelClass = "card-peach";
  else cardPastelClass = "card-cyan";

  // 1. Add to in-memory state
  const newVideoItem = {
    id: uniqueId,
    title: title,
    category: category,
    safetyScore: safetyScore,
    location: location,
    caption: caption,
    scamAlert: scamAlert,
    videoSrc: videoUrl,
    likes: 1,
    isLiked: true,
    comments: []
  };
  discoverVideosState.unshift(newVideoItem);

  // 2. Dynamic injection into main DISCOVER masonry grid (Column 1)
  const discoverGrid = document.getElementById("discoverMasonryGrid");
  if (discoverGrid) {
    const firstCol = discoverGrid.querySelector(".masonry-col");
    if (firstCol) {
      const discoverCard = document.createElement("article");
      discoverCard.className = `discover-card ${cardPastelClass} card-tall`;
      discoverCard.setAttribute("data-card-id", uniqueId);
      discoverCard.setAttribute("data-category", category.toLowerCase());
      discoverCard.setAttribute("tabindex", "0");

      const scamPillHtml = scamAlert
        ? `
        <div class="card-visual-pill">
          <span class="pill-icon">⚠️</span>
          <div class="pill-text-wrap">
            <span class="pill-title">Verified Scam Advisory</span>
            <span class="pill-sub">${escapeHtml(scamAlert)}</span>
          </div>
        </div>`
        : "";

      discoverCard.innerHTML = `
        <div class="card-top-row">
          <span class="card-category-tag">${escapeHtml(category)}</span>
          <span class="card-safety-badge">${escapeHtml(safetyScore)}</span>
        </div>
        <div class="card-video-wrap">
          <video class="card-video-player" loop muted playsinline>
            <source src="${videoUrl}" type="${selectedVideoFile ? selectedVideoFile.type : 'video/mp4'}" />
          </video>
          <div class="card-video-play-indicator">
            <span class="play-icon">▶</span>
            <span class="play-text">WATCH NEW</span>
          </div>
          <div class="card-video-actions">
            <button type="button" class="btn-video-action btn-like liked" data-action="like" aria-label="Like video">
              <span class="action-icon">❤️</span>
              <span class="action-count">1</span>
            </button>
            <button type="button" class="btn-video-action btn-comment" data-action="comment" aria-label="View comments">
              <span class="action-icon">💬</span>
              <span class="action-count">0</span>
            </button>
            <button type="button" class="btn-video-action btn-sound" data-action="sound">
              <span class="action-icon sound-icon">🔇</span>
            </button>
          </div>
        </div>
        <div class="card-info-content">
          <h2 class="card-title">${escapeHtml(title)}</h2>
          <div class="card-visual-pill">
            <span class="pill-icon">✨</span>
            <div class="pill-text-wrap">
              <span class="pill-title">Verified Community Spot</span>
              <span class="pill-sub">Geo-Tagged Explorer Video</span>
            </div>
          </div>
          ${scamPillHtml}
        </div>
        <div class="card-footer-row">
          <span class="card-location">📍 ${escapeHtml(location)}</span>
          <button type="button" class="card-action-dot" aria-label="Open Fullscreen Viewer">→</button>
        </div>
      `;

      firstCol.prepend(discoverCard);
      initSingleCardInteractions(discoverCard);
    }
  }

  // 3. Dynamic injection into User Profile modal Video Grid (if present)
  const profileGrid = document.getElementById("profileVideoGrid");
  if (profileGrid) {
    const profileCard = document.createElement("div");
    profileCard.className = "profile-video-card";
    profileCard.innerHTML = `
      <div class="video-preview-wrap">
        <video class="profile-video-player" loop muted playsinline>
          <source src="${videoUrl}" type="${selectedVideoFile ? selectedVideoFile.type : 'video/mp4'}" />
        </video>
        <div class="video-play-indicator">▶</div>
        <span class="video-duration-tag">NEW</span>
      </div>
      <h4 class="profile-card-title">${escapeHtml(title)}</h4>
      <span class="profile-card-loc">📍 ${escapeHtml(location)}</span>
    `;
    profileGrid.prepend(profileCard);

    const badge = document.querySelector(".profile-video-badge");
    if (badge) {
      const currentCount = profileGrid.querySelectorAll(".profile-video-card").length;
      badge.textContent = `${currentCount} Published`;
    }
    const spotsStat = document.getElementById("profileStatSpots");
    if (spotsStat) {
      spotsStat.textContent = parseInt(spotsStat.textContent || "12", 10) + 1;
    }
  }

  closeUploadModal();
  showToast(`🎉 "${title}" published to Discover feed!`);

  // Process Instagram Embeds if needed
  if (window.instgrm && window.instgrm.Embeds) {
    window.instgrm.Embeds.process();
  }
}

/* ==========================================================================
   7. Category Filter Chips Logic
   ========================================================================== */
function initCategoryFilters() {
  const chips = document.querySelectorAll(".discover-chip");
  if (chips.length === 0) return;

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const isCurrentlyActive = chip.classList.contains("active");
      const selectedCategory = (chip.getAttribute("data-category") || "all").toLowerCase();

      chips.forEach((c) => {
        c.classList.remove("active");
        c.setAttribute("aria-selected", "false");
      });

      if (!isCurrentlyActive || selectedCategory === "all") {
        chip.classList.add("active");
        chip.setAttribute("aria-selected", "true");
      } else {
        // Toggle back to All Spots
        const allChip = document.getElementById("chip-all");
        if (allChip) {
          allChip.classList.add("active");
          allChip.setAttribute("aria-selected", "true");
        }
      }

      const activeChip = document.querySelector(".discover-chip.active");
      const activeCat = activeChip ? activeChip.getAttribute("data-category").toLowerCase() : "all";

      document.querySelectorAll(".discover-card").forEach((card) => {
        const cardCategory = (card.getAttribute("data-category") || "").toLowerCase();
        if (activeCat === "all" || cardCategory === activeCat) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

/* ==========================================================================
   8. Toast Notification Utility & HTML Sanitizer
   ========================================================================== */
function showToast(message) {
  let toast = document.getElementById("safeRoamToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "safeRoamToast";
    toast.className = "saferoam-toast";
    toast.innerHTML = `<span class="toast-icon">✨</span><span class="toast-message" id="toastMessage"></span>`;
    document.body.appendChild(toast);
  }

  const toastMessage = document.getElementById("toastMessage");
  if (toastMessage) toastMessage.textContent = message;

  toast.classList.add("active");

  setTimeout(() => {
    toast.classList.remove("active");
  }, 4000);
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

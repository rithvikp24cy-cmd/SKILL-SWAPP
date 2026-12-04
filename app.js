// --- DEFAULT SEED DATABASE ---
const defaultSwaps = [
    {
        id: "swap-1",
        user: "Alex Rivera",
        title: "Senior Full Stack Dev",
        offer: "Advanced React & Next.js",
        want: "Figma UI/UX & Prototyping",
        category: "tech",
        avatarBg: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
        email: "alex@example.com"
    },
    {
        id: "swap-2",
        user: "Elena Rostova",
        title: "Polyglot Educator",
        offer: "Conversational Spanish & Russian",
        want: "Python Fundamentals",
        category: "languages",
        avatarBg: "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)",
        email: "elena@example.com"
    },
    {
        id: "swap-3",
        user: "Marcus Chen",
        title: "Product Designer",
        offer: "Mobile App Wireframing",
        want: "SEO & Digital Copywriting",
        category: "design",
        avatarBg: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
        email: "marcus@example.com"
    },
    {
        id: "swap-4",
        user: "Sophia Martinez",
        title: "Data Analyst",
        offer: "Data Visualization in Tableau",
        want: "Basic French Speaking",
        category: "tech",
        avatarBg: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
        email: "sophia@example.com"
    }
];

// Initialize LocalStorage with seeds if empty
if (!localStorage.getItem("skillSwaps")) {
    localStorage.setItem("skillSwaps", JSON.stringify(defaultSwaps));
}
if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify([]));
}

// --- STATE MANAGEMENT ---
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let currentTab = "feed";
let activeChatSession = null;

// --- DOM ELEMENTS ---
const viewVisitor = document.getElementById("viewVisitor");
const viewAuth = document.getElementById("viewAuth");
const viewDashboard = document.getElementById("viewDashboard");

const appHeader = document.getElementById("appHeader");
const visitorNav = document.getElementById("visitorNav");
const guestControls = document.getElementById("guestControls");
const memberControls = document.getElementById("memberControls");
const headerGreeting = document.getElementById("headerGreeting");
const headerAvatar = document.getElementById("headerAvatar");

const formLogin = document.getElementById("formLogin");
const formSignup = document.getElementById("formSignup");
const authLoginPanel = document.getElementById("authLoginPanel");
const authSignupPanel = document.getElementById("authSignupPanel");

const dashboardSwapsGrid = document.getElementById("dashboardSwapsGrid");
const mySwapsGrid = document.getElementById("mySwapsGrid");
const feedSearch = document.getElementById("feedSearch");
const formPostSwap = document.getElementById("formPostSwap");

const profileName = document.getElementById("profileName");
const profileBio = document.getElementById("profileBio");
const profileAvatarPreview = document.getElementById("profileAvatarPreview");
const formUpdateProfile = document.getElementById("formUpdateProfile");

const chatWidget = document.getElementById("chatWidget");
const chatBody = document.getElementById("chatBody");
const chatUserName = document.getElementById("chatUserName");
const chatUserAvatar = document.getElementById("chatUserAvatar");
const chatInputForm = document.getElementById("chatInputForm");
const chatInputText = document.getElementById("chatInputText");
const chatTypingIndicator = document.getElementById("chatTypingIndicator");

// --- NAVIGATION & ROUTER ---
function initRouter() {
    // Header navigation links
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", (e) => {
            const target = link.dataset.target;
            document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
            link.classList.add("active");

            if (target === "home") {
                navigateToVisitor();
                document.getElementById("homeSection").scrollIntoView({ behavior: "smooth" });
            } else if (target === "features") {
                navigateToVisitor();
                document.getElementById("featuresSection").scrollIntoView({ behavior: "smooth" });
            } else if (target === "explore-anchor") {
                if (currentUser) {
                    navigateToDashboard("feed");
                } else {
                    navigateToVisitor();
                    showToast("Register or Sign In to browse full swaps dashboard!", "info");
                    navigateToAuth("login");
                }
            }
        });
    });

    // Logo click resets to main view
    document.getElementById("brandLink").addEventListener("click", (e) => {
        e.preventDefault();
        if (currentUser) {
            navigateToDashboard("feed");
        } else {
            navigateToVisitor();
        }
    });

    // Auth trigger buttons
    document.getElementById("btnHeaderLogin").addEventListener("click", () => navigateToAuth("login"));
    document.getElementById("btnHeaderSignup").addEventListener("click", () => navigateToAuth("signup"));
    document.getElementById("btnHeroExplore").addEventListener("click", () => {
        if (currentUser) navigateToDashboard("feed");
        else navigateToAuth("signup");
    });
    document.getElementById("btnHeroJoin").addEventListener("click", () => navigateToAuth("signup"));

    // Dashboard sidebar navigation tabs
    document.querySelectorAll(".sidebar-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".sidebar-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            navigateToDashboard(btn.dataset.tab);
        });
    });

    // Auth toggling links
    document.getElementById("linkToSignup").addEventListener("click", (e) => {
        e.preventDefault();
        toggleAuthPanel("signup");
    });
    document.getElementById("linkToLogin").addEventListener("click", (e) => {
        e.preventDefault();
        toggleAuthPanel("login");
    });

    // Log out button
    document.getElementById("btnHeaderLogout").addEventListener("click", handleLogout);

    // Initial load check
    if (currentUser) {
        setupUserInterface();
        navigateToDashboard("feed");
    } else {
        navigateToVisitor();
    }
}

// Router state changers
function navigateToVisitor() {
    viewVisitor.style.display = "block";
    viewAuth.style.display = "none";
    viewDashboard.style.display = "none";
    
    // reset Nav bar highlights
    document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
    document.querySelector('[data-target="home"]').classList.add("active");
}

function navigateToAuth(mode) {
    viewVisitor.style.display = "none";
    viewAuth.style.display = "flex";
    viewDashboard.style.display = "none";
    
    toggleAuthPanel(mode);
    gsap.from(".auth-container", { duration: 0.5, y: 30, opacity: 0, ease: "power2.out" });
}

function toggleAuthPanel(mode) {
    if (mode === "signup") {
        authLoginPanel.style.display = "none";
        authSignupPanel.style.display = "block";
    } else {
        authLoginPanel.style.display = "block";
        authSignupPanel.style.display = "none";
    }
}

function navigateToDashboard(tabName) {
    viewVisitor.style.display = "none";
    viewAuth.style.display = "none";
    viewDashboard.style.display = "block";

    currentTab = tabName;

    // Switch tab panel display
    document.querySelectorAll(".tab-panel").forEach(panel => {
        panel.style.display = "none";
    });
    const activePanel = document.getElementById(`tab-${tabName}`);
    if (activePanel) {
        activePanel.style.display = "block";
        gsap.from(activePanel, { duration: 0.4, y: 15, opacity: 0, ease: "power1.out" });
    }

    if (tabName === "feed") {
        renderExploreFeed();
    } else if (tabName === "myswaps") {
        renderMySwaps();
    } else if (tabName === "profile") {
        populateProfileFields();
    }

    // Scroll back to top
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// --- UTILITIES: TOAST NOTIFICATIONS ---
function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast glass ${type}`;

    let icon = "info";
    if (type === "success") icon = "check-circle";
    if (type === "error") icon = "alert-circle";

    toast.innerHTML = `
        <i data-lucide="${icon}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    // Trigger visual entering
    setTimeout(() => toast.classList.add("show"), 50);

    // Fade out and delete
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}

// Password toggle helper
window.togglePasswordVisibility = function(inputId) {
    const input = document.getElementById(inputId);
    const eyeIcon = document.getElementById(`${inputId}Eye`);
    if (input.type === "password") {
        input.type = "text";
        eyeIcon.setAttribute("data-lucide", "eye-off");
    } else {
        input.type = "password";
        eyeIcon.setAttribute("data-lucide", "eye");
    }
    lucide.createIcons();
};

// --- AUTH LOGIC (LOCALSTORAGE ENGINE) ---
formSignup.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;

    if (!name || !email || !password) {
        showToast("Please fill in all signup details.", "error");
        return;
    }

    if (password.length < 8) {
        showToast("Password must be at least 8 characters long.", "error");
        return;
    }

    const users = JSON.parse(localStorage.getItem("users"));
    if (users.find(u => u.email === email)) {
        showToast("An account with this email address already exists.", "error");
        return;
    }

    // Colors gradient list for avatar
    const avatars = [
        "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
        "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)",
        "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
        "linear-gradient(135deg, #f6d365 0%, #fda085 100%)"
    ];
    const userAvatarBg = avatars[Math.floor(Math.random() * avatars.length)];

    const newUser = {
        name,
        email,
        password, // Pre-hashed simulation
        avatarBg: userAvatarBg,
        bio: "Curious learner ready to exchange skills."
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    // Sign in user directly
    setCurrentUser(newUser);

    // Confetti celebration
    if (typeof confetti === "function") {
        confetti({
            particleCount: 120,
            spread: 70,
            origin: { y: 0.6 }
        });
    }

    showToast("Account created successfully! Welcome to SkillSwap.", "success");
    navigateToDashboard("feed");
});

formLogin.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        showToast("Please supply email and password.", "error");
        return;
    }

    const users = JSON.parse(localStorage.getItem("users"));
    const matchedUser = users.find(u => u.email === email && u.password === password);

    if (!matchedUser) {
        showToast("Invalid credentials. Please verify details.", "error");
        return;
    }

    setCurrentUser(matchedUser);
    showToast(`Welcome back, ${matchedUser.name}!`, "success");
    navigateToDashboard("feed");
});

function setCurrentUser(user) {
    currentUser = user;
    localStorage.setItem("currentUser", JSON.stringify(user));
    setupUserInterface();
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem("currentUser");
    setupUserInterface();
    showToast("Signed out successfully.", "info");
    navigateToVisitor();
}

function setupUserInterface() {
    if (currentUser) {
        guestControls.style.display = "none";
        visitorNav.style.display = "none";
        memberControls.style.display = "flex";
        headerGreeting.textContent = `Hello, ${currentUser.name.split(" ")[0]}!`;
        headerAvatar.style.background = currentUser.avatarBg;
        headerAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
    } else {
        guestControls.style.display = "flex";
        visitorNav.style.display = "flex";
        memberControls.style.display = "none";
    }
}

// --- EXPLORE FEED & SEARCH ---
let currentCategory = "all";

// Category Pills interaction
document.querySelectorAll(".category-pill").forEach(pill => {
    pill.addEventListener("click", () => {
        document.querySelectorAll(".category-pill").forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        currentCategory = pill.dataset.category;
        renderExploreFeed();
    });
});

feedSearch.addEventListener("input", renderExploreFeed);

function renderExploreFeed() {
    const query = feedSearch.value.trim().toLowerCase();
    const allSwaps = JSON.parse(localStorage.getItem("skillSwaps")) || [];
    dashboardSwapsGrid.innerHTML = "";

    const filtered = allSwaps.filter(swap => {
        const matchesCategory = currentCategory === "all" || swap.category === currentCategory;
        const matchesSearch = swap.user.toLowerCase().includes(query) || 
                              swap.offer.toLowerCase().includes(query) || 
                              swap.want.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        dashboardSwapsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
                <i data-lucide="info" style="width: 48px; height: 48px; margin-bottom: 1rem; opacity: 0.6;"></i>
                <p style="font-size: 1.1rem;">No matching skill swaps found.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    filtered.forEach(swap => {
        const isOwner = currentUser && swap.email === currentUser.email;
        const card = document.createElement("div");
        card.className = "card-swap glass glass-interactive";

        card.innerHTML = `
            <div class="swap-card-header">
                <div class="swap-creator">
                    <div class="swap-avatar" style="background: ${swap.avatarBg}">${swap.user.charAt(0).toUpperCase()}</div>
                    <div class="creator-details">
                        <span class="creator-name">${swap.user}</span>
                        <span class="creator-title">${swap.title || 'Swapper'}</span>
                    </div>
                </div>
                <span class="swap-badge badge-${swap.category}">${swap.category}</span>
            </div>
            <div class="swap-skills">
                <div>
                    <div class="skill-direction">Can Teach</div>
                    <div class="skill-value">${swap.offer}</div>
                </div>
                <div>
                    <div class="skill-direction">Wants to Learn</div>
                    <div class="skill-value want">${swap.want}</div>
                </div>
            </div>
            <div class="swap-actions">
                ${isOwner 
                    ? `<button class="btn btn-danger btn-sm w-full" onclick="deleteSwapListing('${swap.id}')">
                         <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i> Delete Request
                       </button>`
                    : `<button class="btn btn-primary btn-sm w-full" onclick="openChatSession('${swap.id}')">
                         <i data-lucide="message-square" style="width: 14px; height: 14px;"></i> Connect Swap
                       </button>`
                }
            </div>
        `;

        dashboardSwapsGrid.appendChild(card);
    });

    lucide.createIcons();
}

// --- CREATE LISTING FORM ---
formPostSwap.addEventListener("submit", (e) => {
    e.preventDefault();
    const offer = document.getElementById("postOffer").value.trim();
    const want = document.getElementById("postWant").value.trim();
    const category = document.getElementById("postCategory").value;

    if (!offer || !want || !category) {
        showToast("Please enter all details of the offer.", "error");
        return;
    }

    const allSwaps = JSON.parse(localStorage.getItem("skillSwaps")) || [];
    const newSwap = {
        id: `swap-${Date.now()}`,
        user: currentUser.name,
        title: currentUser.bio ? currentUser.bio.substring(0, 30) : "Expert Swapper",
        offer,
        want,
        category,
        avatarBg: currentUser.avatarBg,
        email: currentUser.email
    };

    allSwaps.unshift(newSwap);
    localStorage.setItem("skillSwaps", JSON.stringify(allSwaps));

    formPostSwap.reset();
    showToast("Your swap offer has been posted successfully!", "success");
    navigateToDashboard("feed");
});

// --- MY LISTINGS ---
function renderMySwaps() {
    const allSwaps = JSON.parse(localStorage.getItem("skillSwaps")) || [];
    mySwapsGrid.innerHTML = "";

    const mine = allSwaps.filter(s => s.email === currentUser.email);

    if (mine.length === 0) {
        mySwapsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);" class="glass">
                <i data-lucide="plus-circle" style="width: 48px; height: 48px; margin-bottom: 1rem; opacity: 0.6; color: var(--primary);"></i>
                <p style="font-size: 1.1rem; margin-bottom: 1rem;">You haven't posted any active swaps yet.</p>
                <button class="btn btn-primary btn-sm" onclick="navigateToDashboard('post')">Offer Your First Skill</button>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    mine.forEach(swap => {
        const card = document.createElement("div");
        card.className = "card-swap glass";

        card.innerHTML = `
            <div class="swap-card-header">
                <div class="swap-creator">
                    <div class="swap-avatar" style="background: ${swap.avatarBg}">${swap.user.charAt(0).toUpperCase()}</div>
                    <div class="creator-details">
                        <span class="creator-name">${swap.user} (You)</span>
                        <span class="creator-title">Post Creator</span>
                    </div>
                </div>
                <span class="swap-badge badge-${swap.category}">${swap.category}</span>
            </div>
            <div class="swap-skills">
                <div>
                    <div class="skill-direction">Can Teach</div>
                    <div class="skill-value">${swap.offer}</div>
                </div>
                <div>
                    <div class="skill-direction">Wants to Learn</div>
                    <div class="skill-value want">${swap.want}</div>
                </div>
            </div>
            <div class="swap-actions">
                <button class="btn btn-danger btn-sm w-full" onclick="deleteSwapListing('${swap.id}')">
                    <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i> Remove Offer
                </button>
            </div>
        `;

        mySwapsGrid.appendChild(card);
    });

    lucide.createIcons();
}

window.deleteSwapListing = function(swapId) {
    let allSwaps = JSON.parse(localStorage.getItem("skillSwaps")) || [];
    allSwaps = allSwaps.filter(s => s.id !== swapId);
    localStorage.setItem("skillSwaps", JSON.stringify(allSwaps));

    showToast("Swap request successfully removed.", "success");
    if (currentTab === "feed") {
        renderExploreFeed();
    } else {
        renderMySwaps();
    }
};

// --- PROFILE SETTINGS ---
function populateProfileFields() {
    profileName.value = currentUser.name;
    profileBio.value = currentUser.bio || "";
    profileAvatarPreview.style.background = currentUser.avatarBg;
    profileAvatarPreview.textContent = currentUser.name.charAt(0).toUpperCase();

    // Mark current selected avatar color template
    document.querySelectorAll(".avatar-opt").forEach(opt => {
        if (opt.dataset.bg === currentUser.avatarBg) {
            opt.classList.add("selected");
        } else {
            opt.classList.remove("selected");
        }
    });
}

// Avatar theme picker click handlers
document.querySelectorAll(".avatar-opt").forEach(opt => {
    opt.addEventListener("click", () => {
        document.querySelectorAll(".avatar-opt").forEach(o => o.classList.remove("selected"));
        opt.classList.add("selected");
        profileAvatarPreview.style.background = opt.dataset.bg;
    });
});

formUpdateProfile.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = profileName.value.trim();
    const bio = profileBio.value.trim();
    const selectedOpt = document.querySelector(".avatar-opt.selected");
    const avatarBg = selectedOpt ? selectedOpt.dataset.bg : currentUser.avatarBg;

    if (!name) {
        showToast("Please enter a valid display name.", "error");
        return;
    }

    // Save modifications to current user structure
    currentUser.name = name;
    currentUser.bio = bio;
    currentUser.avatarBg = avatarBg;

    localStorage.setItem("currentUser", JSON.stringify(currentUser));

    // Update global users database records
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const idx = users.findIndex(u => u.email === currentUser.email);
    if (idx !== -1) {
        users[idx].name = name;
        users[idx].bio = bio;
        users[idx].avatarBg = avatarBg;
        localStorage.setItem("users", JSON.stringify(users));
    }

    // Also update any posted listings containing old user information
    let swaps = JSON.parse(localStorage.getItem("skillSwaps")) || [];
    swaps = swaps.map(s => {
        if (s.email === currentUser.email) {
            s.user = name;
            s.avatarBg = avatarBg;
            s.title = bio ? bio.substring(0, 30) : "Swapper";
        }
        return s;
    });
    localStorage.setItem("skillSwaps", JSON.stringify(swaps));

    setupUserInterface();
    showToast("Profile settings saved successfully!", "success");
});

// --- MESSAGING CHAT SIMULATOR ENGINE ---
window.openChatSession = function(swapId) {
    const allSwaps = JSON.parse(localStorage.getItem("skillSwaps")) || [];
    const swapTarget = allSwaps.find(s => s.id === swapId);

    if (!swapTarget) {
        showToast("Listing not found.", "error");
        return;
    }

    activeChatSession = swapTarget;
    
    // Set chat header details
    chatUserName.textContent = swapTarget.user;
    chatUserAvatar.style.background = swapTarget.avatarBg;
    chatUserAvatar.textContent = swapTarget.user.charAt(0).toUpperCase();

    // Populate chat body with initial greeting message
    chatBody.innerHTML = `
        <div class="chat-msg incoming">
            Hi there! I am interested in swapping skills with you. I noticed you'd like to learn <strong>${swapTarget.want}</strong>, and I can teach <strong>${swapTarget.offer}</strong>! When would be a good time to set up a chat?
        </div>
    `;

    chatWidget.classList.add("active");
    chatBody.scrollTop = chatBody.scrollHeight;
    
    // Focus keyboard
    chatInputText.focus();
};

document.getElementById("chatWidgetClose").addEventListener("click", () => {
    chatWidget.classList.remove("active");
    activeChatSession = null;
});

chatInputForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = chatInputText.value.trim();
    if (!text || !activeChatSession) return;

    // Append outgoing message
    appendChatMessage(text, "outgoing");
    chatInputText.value = "";

    // Show simulated typing status
    chatTypingIndicator.style.display = "flex";
    chatBody.scrollTop = chatBody.scrollHeight;

    // Response generator timers (simulated delay of 1.5 seconds)
    setTimeout(() => {
        chatTypingIndicator.style.display = "none";
        const matchedReplies = [
            `That sounds great! I'm usually available on Zoom or Discord during weekday evenings after 6 PM. What platform works best for you?`,
            `Awesome suggestion! Let's definitely setup a 30-minute intro call. I can demonstrate some quick ${activeChatSession.offer} concepts to get us started!`,
            `Perfect. Yes, I'd love to learn from your skill sets too. What is your current knowledge level in this area?`,
            `That fits my schedule perfectly. Let me know your time zone and I'll send over a calendar invite so we can swap concepts.`
        ];
        const reply = matchedReplies[Math.floor(Math.random() * matchedReplies.length)];
        appendChatMessage(reply, "incoming");
    }, 1500 + Math.random() * 800);
});

function appendChatMessage(text, direction) {
    const msg = document.createElement("div");
    msg.className = `chat-msg ${direction}`;
    msg.innerHTML = text;
    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
}

// --- WINDOW SCROLL FOR STICKY HEADER ---
window.addEventListener("scroll", () => {
    if (window.scrollY > 40) {
        appHeader.classList.add("scrolled");
    } else {
        appHeader.classList.remove("scrolled");
    }
});

// Initialize Router
document.addEventListener("DOMContentLoaded", () => {
    initRouter();
    lucide.createIcons();
});

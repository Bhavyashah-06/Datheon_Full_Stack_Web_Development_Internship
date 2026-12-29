// =====================================
// 1. MOBILE NAVIGATION MENU
// =====================================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("active");

        const isOpen = navLinks.classList.contains("active");
        menuToggle.setAttribute("aria-expanded", isOpen);
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}


// =====================================
// 2. LIGHT AND DARK THEME
// =====================================

const themeToggle = document.getElementById("themeToggle");

// Load previously saved theme
const savedTheme = localStorage.getItem("portfolioTheme");

if (savedTheme === "light") {
    document.body.classList.add("light-mode");
} else {
    document.body.classList.remove("light-mode");
}

if (themeToggle) {
    themeToggle.textContent =
        document.body.classList.contains("light-mode") ? "🌙" : "☀️";

    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");

        if (document.body.classList.contains("light-mode")) {
            themeToggle.textContent = "🌙";
            localStorage.setItem("portfolioTheme", "light");
        } else {
            themeToggle.textContent = "☀️";
            localStorage.setItem("portfolioTheme", "dark");
        }
    });
}


// =====================================
// 3. PROJECT DETAILS MODAL
// =====================================

const projectModal = document.getElementById("projectModal");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const closeModal = document.getElementById("closeModal");

// Project descriptions
const projectDetails = {
    "COSMORA V3": "An AI and technology project focused on exploring intelligent systems and experimenting with innovative technology solutions.",

    "OLLAMA JARVIS": "A personal AI assistant project designed to explore voice interaction, intelligent responses, and desktop automation using Python.",

    "MINDSPACE": "A web development project focused on creating a user-friendly digital platform with a clean interface and engaging user experience."
};

// Open project details
if (projectModal && modalTitle && modalDescription) {

    document.querySelectorAll(".project-details").forEach(button => {

        button.addEventListener("click", () => {

            const projectName = button.dataset.project;

            modalTitle.textContent = projectName;
            modalDescription.textContent =
                projectDetails[projectName] || "Project details coming soon.";

            projectModal.classList.add("active");
        });

    });

    // Close using the X button
    if (closeModal) {
        closeModal.addEventListener("click", () => {
            projectModal.classList.remove("active");
        });
    }

    // Close by clicking outside the popup
    projectModal.addEventListener("click", (event) => {
        if (event.target === projectModal) {
            projectModal.classList.remove("active");
        }
    });

    // Close using Escape key
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            projectModal.classList.remove("active");
        }
    });
}


/* ==========================================================================
   THE PALACIA - CLIENT SIDE INTERACTIVE CONTROLLER
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // ---------------------------------------------------------
    // 1. DOM Elements
    // ---------------------------------------------------------
    const body = document.body;
    const themeToggle = document.getElementById("theme-toggle");
    const mobileToggle = document.getElementById("mobile-toggle");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = document.querySelectorAll(".nav-link");
    
    // Menu Filter Elements
    const tabButtons = document.querySelectorAll(".tab-btn");
    const menuGrid = document.getElementById("menu-grid");
    const menuItems = document.querySelectorAll(".menu-item-card");

    // Instagram Simulator Elements
    const instaPosts = document.querySelectorAll(".insta-post-card");
    const instaModal = document.getElementById("insta-modal");
    const modalImg = document.getElementById("modal-img");
    const modalCaption = document.getElementById("modal-caption");
    const modalLikesCount = document.getElementById("modal-likes-count");
    const modalLikeBtn = document.getElementById("modal-like-btn");
    const modalLikeSvg = modalLikeBtn.querySelector(".heart-svg");
    const modalCloseBtn = document.querySelector(".modal-close-btn");
    const modalBackdrop = document.querySelector(".modal-backdrop");
    const modalImgCol = document.querySelector(".modal-img-col");
    const modalHeartOverlay = document.querySelector(".modal-heart-overlay");

    // Reservation Form Elements
    const reservationForm = document.getElementById("reservation-form");
    const bookingSuccess = document.getElementById("booking-success");
    const bookAnotherBtn = document.getElementById("book-another-btn");
    const resName = document.getElementById("res-name");
    const resCode = document.getElementById("res-code");
    const resGuests = document.getElementById("res-guests");
    const resDatetime = document.getElementById("res-datetime");

    // Particle container
    const particleContainer = document.getElementById("particle-container");

    // Active state for currently selected Instagram post in modal
    let activePostId = null;
    let postsData = {};

    // ---------------------------------------------------------
    // 2. Load Instagram Data State
    // ---------------------------------------------------------
    // Initialize standard like states and data structure
    instaPosts.forEach(post => {
        const id = post.getAttribute("data-id");
        const likes = parseInt(post.getAttribute("data-likes"), 10);
        const comments = parseInt(post.getAttribute("data-comments"), 10);
        const captionText = post.querySelector(".post-text-short") ? post.querySelector(".post-text-short").textContent : "Food is art ✏️🍴";
        const imgSrc = post.querySelector(".insta-img") ? post.querySelector(".insta-img").src : "";
        
        postsData[id] = {
            likes: likes,
            comments: comments,
            caption: captionText,
            imgSrc: imgSrc,
            liked: false
        };

        // Attach click listener for grid items
        post.addEventListener("click", () => {
            openInstaModal(id);
        });
    });

    // ---------------------------------------------------------
    // 3. Theme Toggle (Monochrome Sketch vs. Watercolor)
    // ---------------------------------------------------------
    // Retrieve theme setting from localStorage
    const savedTheme = localStorage.getItem("palacia-theme");
    if (savedTheme === "color") {
        body.classList.add("color-mode");
    }

    themeToggle.addEventListener("click", (e) => {
        body.classList.toggle("color-mode");
        const isColor = body.classList.contains("color-mode");
        localStorage.setItem("palacia-theme", isColor ? "color" : "mono");
        
        // Spawn colorful watercolor splash bubble particles
        const colorPalette = ["#ffbe0b", "#fb5607", "#ff006e", "#8338ec", "#3a86c8", "#ff9f1c", "#e76f51", "#2a9d8f"];
        const rect = themeToggle.getBoundingClientRect();
        
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const splashColor = isColor ? colorPalette[Math.floor(Math.random() * colorPalette.length)] : "#555555";
                const size = Math.random() * 20 + 8;
                const emoji = isColor ? "🎨" : "✏️";
                spawnParticle(
                    rect.left + rect.width / 2, 
                    rect.top + rect.height / 2, 
                    isColor ? emoji : "", 
                    splashColor, 
                    size
                );
            }, i * 40);
        }
    });

    // ---------------------------------------------------------
    // 4. Mobile Menu Toggle
    // ---------------------------------------------------------
    mobileToggle.addEventListener("click", () => {
        navMenu.classList.toggle("show");
        mobileToggle.classList.toggle("active");
        
        // Toggle hamburger bar states
        const bars = mobileToggle.querySelectorAll(".bar");
        if (navMenu.classList.contains("show")) {
            bars[0].style.transform = "rotate(45deg) translate(6px, 6px)";
            bars[1].style.opacity = "0";
            bars[2].style.transform = "rotate(-45deg) translate(6px, -6px)";
        } else {
            bars[0].style.transform = "none";
            bars[1].style.opacity = "1";
            bars[2].style.transform = "none";
        }
    });

    // Close menu when navigation link is clicked
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            // Update active link styling
            navLinks.forEach(l => l.classList.remove("active"));
            link.classList.add("active");
            
            if (navMenu.classList.contains("show")) {
                navMenu.classList.remove("show");
                mobileToggle.classList.remove("active");
                const bars = mobileToggle.querySelectorAll(".bar");
                bars[0].style.transform = "none";
                bars[1].style.opacity = "1";
                bars[2].style.transform = "none";
            }
        });
    });

    // Highlight menu items on scroll
    window.addEventListener("scroll", () => {
        let current = "";
        const sections = document.querySelectorAll("section");
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 150)) {
                current = section.getAttribute("id");
            }
        });

        if (current) {
            navLinks.forEach(link => {
                link.classList.remove("active");
                if (link.getAttribute("href").substring(1) === current) {
                    link.classList.add("active");
                }
            });
        }
    });

    // ---------------------------------------------------------
    // 5. Menu Filter Controller
    // ---------------------------------------------------------
    tabButtons.forEach(button => {
        button.addEventListener("click", () => {
            // Remove active class from buttons
            tabButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

            const filterValue = button.getAttribute("data-filter");
            
            // Fade-out menu items first
            menuGrid.style.opacity = "0.2";
            
            setTimeout(() => {
                menuItems.forEach(item => {
                    const category = item.getAttribute("data-category");
                    if (filterValue === "all" || category === filterValue) {
                        item.classList.remove("hide");
                    } else {
                        item.classList.add("hide");
                    }
                });
                
                // Fade-in items
                menuGrid.style.opacity = "1";
            }, 200);
        });
    });

    // "Add To Order" Button Micro-Interactivity
    const addOrderBtns = document.querySelectorAll(".add-to-order-btn");
    addOrderBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            const dishName = btn.getAttribute("data-name");
            
            // Ripple +1 floating indicator
            const rect = btn.getBoundingClientRect();
            spawnPlusOne(rect.left + rect.width / 2, rect.top, "+1 added");
            
            // Quick scribble flash
            btn.style.transform = "scale(0.95)";
            setTimeout(() => {
                btn.style.transform = "none";
            }, 100);
            
            // If color mode, spawn matching sparkles
            if (body.classList.contains("color-mode")) {
                for(let i=0; i<6; i++) {
                    spawnParticle(rect.left + rect.width / 2, rect.top, "✨", "#f7d070", 12);
                }
            }
        });
    });

    // ---------------------------------------------------------
    // 6. Instagram Simulator Modal
    // ---------------------------------------------------------
    function openInstaModal(postId) {
        activePostId = postId;
        const post = postsData[postId];
        
        modalImg.src = post.imgSrc;
        modalCaption.textContent = post.caption;
        modalLikesCount.textContent = formatNumber(post.likes);
        
        // Update heart icon active status
        if (post.liked) {
            modalLikeSvg.classList.add("liked");
        } else {
            modalLikeSvg.classList.remove("liked");
        }

        // Show modal
        instaModal.classList.remove("hide");
        instaModal.setAttribute("aria-hidden", "false");
        body.style.overflow = "hidden"; // disable scroll
    }

    function closeInstaModal() {
        instaModal.classList.add("hide");
        instaModal.setAttribute("aria-hidden", "true");
        body.style.overflow = ""; // restore scroll
        activePostId = null;
    }

    modalCloseBtn.addEventListener("click", closeInstaModal);
    modalBackdrop.addEventListener("click", closeInstaModal);

    // Escape Key to close modal
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !instaModal.classList.contains("hide")) {
            closeInstaModal();
        }
    });

    // Trigger Like from modal button click
    modalLikeBtn.addEventListener("click", () => {
        toggleLikeActivePost();
    });

    // Double click image to like
    modalImgCol.addEventListener("dblclick", (e) => {
        if (!postsData[activePostId].liked) {
            toggleLikeActivePost();
        }
        
        // Show double-tap big heart animation
        modalHeartOverlay.classList.add("animate");
        setTimeout(() => {
            modalHeartOverlay.classList.remove("animate");
        }, 800);
    });

    function toggleLikeActivePost() {
        if (!activePostId) return;
        
        const post = postsData[activePostId];
        post.liked = !post.liked;
        
        if (post.liked) {
            post.likes += 1;
            modalLikeSvg.classList.add("liked");
            
            // Spawn floating hearts
            const rect = modalLikeBtn.getBoundingClientRect();
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    spawnParticle(rect.left + rect.width / 2, rect.top, "❤️", "", 24);
                }, i * 60);
            }
        } else {
            post.likes -= 1;
            modalLikeSvg.classList.remove("liked");
        }

        // Update counts in DOM modal and list grid
        modalLikesCount.textContent = formatNumber(post.likes);
        
        const gridPost = document.querySelector(`.insta-post-card[data-id="${activePostId}"]`);
        if (gridPost) {
            const likeCounter = gridPost.querySelector(".like-count");
            if (likeCounter) {
                likeCounter.textContent = formatNumber(post.likes);
            }
        }
    }

    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    // ---------------------------------------------------------
    // 7. Table Reservation Form Validator
    // ---------------------------------------------------------
    reservationForm.addEventListener("submit", (e) => {
        e.preventDefault();

        // Get details
        const nameVal = document.getElementById("name").value;
        const guestsVal = document.getElementById("guests").value;
        const dateVal = document.getElementById("date").value;
        const timeVal = document.getElementById("time").value;

        // Form confirmation details
        resName.textContent = nameVal;
        resGuests.textContent = guestsVal + " Persons";
        resDatetime.textContent = `${formatDate(dateVal)} at ${timeVal}`;
        resCode.textContent = `PAL-${Math.floor(Math.random() * 9000 + 1000)}`;

        // Spawn confetti celebration if color mode
        if (body.classList.contains("color-mode")) {
            for (let i = 0; i < 30; i++) {
                setTimeout(() => {
                    const confettiColors = ["#ffbe0b", "#fb5607", "#ff006e", "#8338ec", "#3a86c8"];
                    const randomColor = confettiColors[Math.floor(Math.random() * confettiColors.length)];
                    spawnParticle(window.innerWidth / 2 + (Math.random() * 200 - 100), window.innerHeight / 2, "🎉", randomColor, 20);
                }, i * 30);
            }
        }

        // Show Success Slip overlay
        bookingSuccess.classList.remove("hide");
        reservationForm.classList.add("hide");
    });

    bookAnotherBtn.addEventListener("click", () => {
        // Clear inputs
        reservationForm.reset();
        
        // Restore visibility
        bookingSuccess.classList.add("hide");
        reservationForm.classList.remove("hide");
    });

    // Set min date to today's date
    const today = new Date().toISOString().split("T")[0];
    document.getElementById("date").setAttribute("min", today);

    function formatDate(dateString) {
        const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", options);
    }

    // ---------------------------------------------------------
    // 8. Custom Particle Mechanics
    // ---------------------------------------------------------
    function spawnParticle(x, y, char, color, size) {
        const particle = document.createElement("div");
        particle.classList.add("heart-particle");
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        
        if (char) {
            particle.textContent = char;
        } else {
            particle.textContent = "❤️";
        }

        if (color) {
            particle.style.color = color;
            particle.style.textShadow = `0px 0px 4px ${color}`;
        }
        
        particle.style.fontSize = `${size || 24}px`;
        
        // Random offset trajectory
        const velocityX = (Math.random() - 0.5) * 80;
        const velocityY = -50 - Math.random() * 50;
        
        particle.style.setProperty("--v-x", `${velocityX}px`);
        particle.style.setProperty("--v-y", `${velocityY}px`);
        
        particleContainer.appendChild(particle);

        // Custom animation trajectory using Javascript keyframes
        const anim = particle.animate([
            { transform: 'translate(0, 0) scale(0.6) rotate(0deg)', opacity: 1 },
            { transform: `translate(${velocityX}px, ${velocityY}px) scale(1.1) rotate(${(Math.random() - 0.5) * 60}deg)`, opacity: 0 }
        ], {
            duration: 800 + Math.random() * 400,
            easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)',
            fill: 'forwards'
        });

        anim.onfinish = () => {
            particle.remove();
        };
    }

    function spawnPlusOne(x, y, text) {
        const el = document.createElement("div");
        el.textContent = text;
        el.style.position = "fixed";
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.color = "var(--stroke-color)";
        el.style.fontFamily = "var(--font-sketch)";
        el.style.fontWeight = "900";
        el.style.fontSize = "1.2rem";
        el.style.zIndex = "110";
        el.style.pointerEvents = "none";
        
        particleContainer.appendChild(el);

        const anim = el.animate([
            { transform: 'translate(-50%, -10px)', opacity: 1 },
            { transform: 'translate(-50%, -60px)', opacity: 0 }
        ], {
            duration: 700,
            easing: 'ease-out',
            fill: 'forwards'
        });

        anim.onfinish = () => {
            el.remove();
        };
    }

    // ---------------------------------------------------------
    // 9. Hero Background Slideshow
    // ---------------------------------------------------------
    const heroSlideshow = document.getElementById("hero-slideshow");
    if (heroSlideshow) {
        const slides = heroSlideshow.querySelectorAll(".slide");
        let currentSlide = 0;
        const slideInterval = 5000; // 5 seconds per slide

        function nextSlide() {
            // Remove active from current
            slides[currentSlide].classList.remove("active");
            
            // Move to next slide
            currentSlide = (currentSlide + 1) % slides.length;
            
            // Add active to next
            slides[currentSlide].classList.add("active");
        }

        // Auto-cycle slides
        setInterval(nextSlide, slideInterval);
    }

    // ---------------------------------------------------------
    // 10. Scroll Reveal - Intersection Observer
    // ---------------------------------------------------------
    const revealElements = document.querySelectorAll("[data-reveal]");
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const delay = parseInt(el.getAttribute("data-delay") || "0", 10);
                
                setTimeout(() => {
                    el.classList.add("revealed");
                }, delay);
                
                // Stop observing once revealed
                revealObserver.unobserve(el);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // ---------------------------------------------------------
    // 11. Header Shrink on Scroll
    // ---------------------------------------------------------
    const header = document.querySelector(".main-header");
    let lastScrollY = 0;

    window.addEventListener("scroll", () => {
        const scrollY = window.scrollY;
        
        if (scrollY > 100) {
            header.style.padding = "8px 0";
            header.style.boxShadow = "0 4px 20px rgba(0,0,0,0.1)";
        } else {
            header.style.padding = "15px 0";
            header.style.boxShadow = "none";
        }
        
        lastScrollY = scrollY;
    }, { passive: true });
});


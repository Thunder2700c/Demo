/**
 * SINGH STUDIO RECORDS - UI Interactions & Animations
 * File: js/ui-interactions.js
 * Purpose: Handle loading screen, custom cursor, mobile navigation, and GSAP scroll animations.
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // ==========================================
    // 1. LOADING SCREEN LOGIC
    // ==========================================
    const loader = document.getElementById('loader');
    
    // Wait for all assets (images, fonts) to fully load
    window.addEventListener('load', () => {
        // Add a slight delay (800ms) so the user actually gets to see the premium loading animation
        setTimeout(() => {
            loader.classList.add('hidden');
            
            // Trigger hero animations after loader is gone
            initHeroAnimations();
        }, 800);
    });

    // ==========================================
    // 2. CUSTOM CURSOR (Desktop Only)
    // ==========================================
    const cursorDot = document.getElementById('custom-cursor');
    const cursorFollower = document.getElementById('custom-cursor-follower');
    
    // Only run cursor logic if it's a desktop device (supports hover)
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        let mouseX = 0, mouseY = 0;
        let followerX = 0, followerY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Dot follows instantly
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        });

        // Smooth follower animation using requestAnimationFrame
        function animateCursor() {
            // Linear interpolation (lerp) for smooth following effect
            followerX += (mouseX - followerX) * 0.15;
            followerY += (mouseY - followerY) * 0.15;
            
            cursorFollower.style.left = `${followerX}px`;
            cursorFollower.style.top = `${followerY}px`;
            
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Add hover effect to interactive elements
        const interactiveElements = document.querySelectorAll('a, button, input, textarea, .track-item');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => cursorFollower.classList.add('hovering'));
            el.addEventListener('mouseleave', () => cursorFollower.classList.remove('hovering'));
        });
    }

    // ==========================================
    // 3. MOBILE NAVIGATION TOGGLE
    // ==========================================
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close mobile menu when a link is clicked
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenuBtn.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // ==========================================
    // 4. GSAP SCROLL ANIMATIONS
    // ==========================================
    // Ensure GSAP and ScrollTrigger are loaded
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Animate text elements sliding up and fading in
        gsap.utils.toArray('.reveal-text').forEach(element => {
            gsap.fromTo(element, 
                { y: 50, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: element,
                        start: "top 85%", // Start when top of element hits 85% of viewport height
                        toggleActions: "play none none reverse"
                    }
                }
            );
        });

        // Animate images/cards scaling up and fading in
        gsap.utils.toArray('.reveal-image').forEach(element => {
            gsap.fromTo(element,
                { scale: 0.95, opacity: 0 },
                {
                    scale: 1,
                    opacity: 1,
                    duration: 1.2,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: element,
                        start: "top 85%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        });
    }

    // ==========================================
    // 5. DYNAMIC FOOTER YEAR
    // ==========================================
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // ==========================================
    // HELPER: Hero Specific Animations
    // ==========================================
    function initHeroAnimations() {
        if (typeof gsap !== 'undefined') {
            const heroElements = document.querySelectorAll('.hero-section .reveal-text, .hero-section .reveal-image');
            gsap.fromTo(heroElements,
                { y: 40, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    stagger: 0.15, // Animate one after another
                    ease: "power3.out"
                }
            );
        }
    }
});

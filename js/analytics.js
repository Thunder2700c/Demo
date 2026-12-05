/**
 * SINGH STUDIO RECORDS - Analytics & Feedback
 * File: js/analytics.js
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. ANIMATE HARD-CODED COUNTERS (YT & IG)
    // ==========================================
    const animatedCounters = document.querySelectorAll('.stat-number[data-target]');
    
    if (animatedCounters.length > 0 && typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.create({
            trigger: animatedCounters[0].closest('.contact-info'),
            start: "top 80%",
            onEnter: () => {
                animatedCounters.forEach(counter => {
                    const target = parseInt(counter.getAttribute('data-target'));
                    const duration = 1500;
                    const startTime = performance.now();

                    function update(currentTime) {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        const easeOut = 1 - Math.pow(1 - progress, 3);
                        const current = Math.floor(target * easeOut);
                        
                        counter.textContent = current;
                        
                        if (progress < 1) requestAnimationFrame(update);
                        else counter.textContent = target; // Ensure exact final number
                    }
                    requestAnimationFrame(update);
                });
            },
            once: true // Only animate once
        });
    }

    // ==========================================
    // 2. REAL FEEDBACK FORM (Formspree)
    // ==========================================
    const feedbackForm = document.getElementById('feedback-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn?.querySelector('.btn-text');
    const btnLoading = submitBtn?.querySelector('.btn-loading');
    const formStatus = document.getElementById('form-status');

    if (feedbackForm) {
        feedbackForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (submitBtn.disabled) return;
            
            setFormLoading(true);
            formStatus.textContent = '';
            formStatus.className = 'form-status';

            try {
                const formData = new FormData(feedbackForm);
                const response = await fetch(feedbackForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    formStatus.textContent = '✓ Thank you! Your feedback has been received.';
                    formStatus.classList.add('success');
                    feedbackForm.reset();
                    document.querySelectorAll('.star-rating input').forEach(input => input.checked = false);
                } else {
                    formStatus.textContent = '⚠ Something went wrong. Please try again.';
                    formStatus.classList.add('error');
                }
            } catch (error) {
                formStatus.textContent = '⚠ Network error. Please check your connection.';
                formStatus.classList.add('error');
            } finally {
                setFormLoading(false);
            }
        });
    }

    function setFormLoading(isLoading) {
        if (!submitBtn) return;
        submitBtn.disabled = isLoading;
        btnText.classList.toggle('hidden', isLoading);
        btnLoading.classList.toggle('hidden', !isLoading);
    }

    // ==========================================
    // 3. SMOOTH SCROLL & ACTIVE NAV
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                window.scrollTo({ top: target.offsetTop - 100, behavior: 'smooth' });
            }
        });
    });

    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function updateActiveNav() {
        const scrollPos = window.scrollY + 150;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) link.classList.add('active');
                });
            }
        });
    }
    window.addEventListener('scroll', updateActiveNav);
    updateActiveNav();

    // Dynamic Footer Year
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();
});

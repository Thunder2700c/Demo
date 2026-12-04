/**
 * SINGH STUDIO RECORDS - Analytics & Feedback
 * File: js/analytics.js
 * Purpose: Real visitor counting and feedback form submission.
 * Services: CountAPI (visitor counter), Formspree (feedback form)
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. REAL VISITOR COUNTER (CountAPI)
    // ==========================================
    const visitorCountEl = document.getElementById('visitor-count');
    
    async function fetchVisitorCount() {
        if (!visitorCountEl) return;

        try {
            // CountAPI endpoint - creates a unique counter for this namespace/key
            // IMPORTANT: Replace 'singh-studio-records' with your own unique namespace
            const namespace = 'singh-studio-records';
            const key = 'website-visitors';
            
            // Hit endpoint increments and returns the count
            const response = await fetch(`https://api.countapi.xyz/hit/${namespace}/${key}`);
            
            if (!response.ok) throw new Error('CountAPI request failed');
            
            const data = await response.json();
            
            // Animate the counter number
            animateCounter(visitorCountEl, data.value);
            
        } catch (error) {
            console.error('Visitor counter error:', error);
            visitorCountEl.textContent = '—';
        }
    }

    function animateCounter(element, target) {
        const duration = 1500;
        const start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (target - start) * easeOut);
            
            element.textContent = current.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    fetchVisitorCount();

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
            
            // Prevent duplicate submissions
            if (submitBtn.disabled) return;
            
            setFormLoading(true);
            formStatus.textContent = '';
            formStatus.className = 'form-status';

            try {
                const formData = new FormData(feedbackForm);
                
                // Submit to Formspree
                const response = await fetch(feedbackForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    // Success
                    formStatus.textContent = '✓ Thank you! Your feedback has been received.';
                    formStatus.classList.add('success');
                    feedbackForm.reset();
                    
                    // Reset star rating visual
                    document.querySelectorAll('.star-rating input').forEach(input => {
                        input.checked = false;
                    });
                } else {
                    const data = await response.json();
                    if (data.errors) {
                        formStatus.textContent = '⚠ ' + data.errors.map(e => e.message).join(', ');
                    } else {
                        formStatus.textContent = '⚠ Something went wrong. Please try again.';
                    }
                    formStatus.classList.add('error');
                }
            } catch (error) {
                console.error('Form submission error:', error);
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
    // 3. SMOOTH SCROLL FOR ANCHOR LINKS
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const offsetTop = target.offsetTop - 100; // Account for fixed nav
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ==========================================
    // 4. ACTIVE NAV LINK ON SCROLL
    // ==========================================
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
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav);
    updateActiveNav(); // Initial call
});

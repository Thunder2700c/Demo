/**
 * LIQUID GLASS RADIAL MENU v3 (TAP INTERACTION)
 * Tap Orb -> Open Wheel
 * Tap Item -> Navigate
 * Tap X or Backdrop -> Close
 */
document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.radial-container');
    const orb = document.getElementById('radial-trigger');
    const iconOpen = document.querySelector('.icon-open');
    const iconClose = document.querySelector('.icon-close');
    const items = document.querySelectorAll('.radial-item');
    const backdrop = document.querySelector('.radial-backdrop');
    const menu = document.querySelector('.radial-menu');

    if (!container || !orb || typeof gsap === 'undefined') return;

    let isOpen = false;

    // --- Toggle Function ---
    function toggleMenu() {
        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    }

    // --- Open Animation ---
    function openMenu() {
        isOpen = true;
        menu.classList.add('active');
        if (backdrop) backdrop.classList.add('show');

        // Icon Swap (Compass spins out, X spins in)
        gsap.to(iconOpen, { rotation: 180, opacity: 0, scale: 0.5, duration: 0.3, ease: 'back.in(2)' });
        gsap.to(iconClose, { rotation: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', delay: 0.1 });

        // Explode Items Outward
        const R = window.innerWidth < 768 ? 95 : 125; // Radius
        const n = items.length;
        
        items.forEach((item, i) => {
            const angle = (-90 + (360 / n) * i) * Math.PI / 180;
            const x = Math.cos(angle) * R;
            const y = Math.sin(angle) * R;
            
            gsap.fromTo(item,
                { x: 0, y: 0, scale: 0.2, opacity: 0, rotation: -45 },
                {
                    x, y, scale: 1, opacity: 1, rotation: 0,
                    duration: 0.6,
                    delay: i * 0.04, // Stagger effect
                    ease: 'elastic.out(1, 0.6)'
                }
            );
        });
    }

    // --- Close Animation ---
    function closeMenu() {
        if (!isOpen) return;
        isOpen = false;
        menu.classList.remove('active');
        if (backdrop) backdrop.classList.remove('show');

        // Icon Swap Back
        gsap.to(iconClose, { rotation: -180, opacity: 0, scale: 0.5, duration: 0.3, ease: 'back.in(2)' });
        gsap.to(iconOpen, { rotation: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', delay: 0.08 });

        // Collapse Items Inward
        items.forEach((item, i) => {
            gsap.to(item, {
                x: 0, y: 0, scale: 0.2, opacity: 0, rotation: 45,
                duration: 0.35,
                delay: (items.length - i) * 0.02, // Reverse stagger
                ease: 'back.in(2)'
            });
        });
    }

    // --- Event Listeners ---
    orb.addEventListener('click', toggleMenu);
    
    if (backdrop) {
        backdrop.addEventListener('click', closeMenu);
    }

    // Item Clicks (Navigate)
    items.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault(); // Stop default link jump
            
            const href = item.dataset.href;
            
            // Launch animation before navigating
            gsap.to(item, {
                scale: 1.5,
                opacity: 0,
                duration: 0.3,
                ease: 'power2.in',
                onComplete: () => {
                    window.location.href = href;
                }
            });
        });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) closeMenu();
    });

    // Idle floating animation for the orb
    gsap.to(container, { y: -6, duration: 2, ease: 'sine.inOut', repeat: -1, yoyo: true });
});

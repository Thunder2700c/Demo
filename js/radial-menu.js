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

    function toggleMenu() {
        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    }

    function openMenu() {
        isOpen = true;
        menu.classList.add('active');
        if (backdrop) backdrop.classList.add('show');

        gsap.to(iconOpen, { rotation: 180, opacity: 0, scale: 0.5, duration: 0.3, ease: 'back.in(2)' });
        gsap.to(iconClose, { rotation: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', delay: 0.1 });

        // Calculate radius based on screen size
        const R = window.innerWidth < 768 ? 100 : 130;
        const n = items.length;
        
        items.forEach((item, i) => {
            // Start from center (0, 0)
            const startAngle = -90; // Start from top
            const angleStep = 360 / n;
            const angle = (startAngle + angleStep * i) * Math.PI / 180;
            
            const x = Math.cos(angle) * R;
            const y = Math.sin(angle) * R;
            
            // Animate from center outward
            gsap.fromTo(item,
                { x: 0, y: 0, scale: 0.2, opacity: 0, rotation: 0 },
                {
                    x: x,
                    y: y,
                    scale: 1,
                    opacity: 1,
                    rotation: 0,
                    duration: 0.7,
                    delay: i * 0.05,
                    ease: 'elastic.out(1, 0.5)'
                }
            );
        });
    }

    function closeMenu() {
        if (!isOpen) return;
        isOpen = false;
        menu.classList.remove('active');
        if (backdrop) backdrop.classList.remove('show');

        gsap.to(iconClose, { rotation: -180, opacity: 0, scale: 0.5, duration: 0.3, ease: 'back.in(2)' });
        gsap.to(iconOpen, { rotation: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', delay: 0.08 });

        items.forEach((item, i) => {
            gsap.to(item, {
                x: 0,
                y: 0,
                scale: 0.2,
                opacity: 0,
                rotation: 0,
                duration: 0.4,
                delay: (items.length - i) * 0.02,
                ease: 'back.in(2)'
            });
        });
    }

    orb.addEventListener('click', toggleMenu);
    
    if (backdrop) {
        backdrop.addEventListener('click', closeMenu);
    }

    items.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const href = item.dataset.href;
            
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

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) closeMenu();
    });

    // Idle floating animation
    gsap.to(container, { y: -6, duration: 2, ease: 'sine.inOut', repeat: -1, yoyo: true });
});

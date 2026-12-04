document.addEventListener('DOMContentLoaded', function() {
    var container = document.querySelector('.radial-container');
    var orb = document.getElementById('radial-trigger');
    var items = document.querySelectorAll('.radial-item');
    var backdrop = document.querySelector('.radial-backdrop');
    var menu = document.querySelector('.radial-menu');

    if (!container || !orb || typeof gsap === 'undefined') return;

    var isOpen = false;

    function toggleMenu() {
        if (isOpen) closeMenu();
        else openMenu();
    }

    function openMenu() {
        isOpen = true;
        menu.classList.add('active');
        if (backdrop) backdrop.classList.add('show');

        // Spin the sticker
        gsap.to(orb, { rotation: 180, duration: 0.6, ease: 'back.out(2)' });

        // Bigger radius since it's in the center of the screen
        var R = 180; 
        var n = items.length;
        var angleStep = 360 / n;

        // Clear old transforms
        gsap.set(items, { clearProps: "all" });

        items.forEach(function(item, i) {
            var angleDeg = -90 + (angleStep * i);
            var angleRad = angleDeg * (Math.PI / 180);
            var x = Math.cos(angleRad) * R;
            var y = Math.sin(angleRad) * R;

            gsap.set(item, { x: 0, y: 0, scale: 0.2, opacity: 0 });

            gsap.to(item, {
                x: x,
                y: y,
                scale: 1,
                opacity: 1,
                duration: 0.8,
                delay: i * 0.05,
                ease: 'elastic.out(1, 0.6)',
                force3D: true
            });
        });
    }

    function closeMenu() {
        if (!isOpen) return;
        isOpen = false;
        menu.classList.remove('active');
        if (backdrop) backdrop.classList.remove('show');

        // Un-spin the sticker
        gsap.to(orb, { rotation: 0, duration: 0.6, ease: 'back.out(2)' });

        items.forEach(function(item, i) {
            gsap.to(item, {
                x: 0,
                y: 0,
                scale: 0.2,
                opacity: 0,
                duration: 0.4,
                delay: (items.length - i) * 0.02,
                ease: 'back.in(2)',
                force3D: true
            });
        });
    }

    orb.addEventListener('click', toggleMenu);
    if (backdrop) backdrop.addEventListener('click', closeMenu);

    items.forEach(function(item) {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            var href = item.getAttribute('data-href');
            gsap.to(item, {
                scale: 1.5,
                opacity: 0,
                duration: 0.3,
                ease: 'power2.in',
                onComplete: function() { window.location.href = href; }
            });
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && isOpen) closeMenu();
    });

    // Idle float animation for the sticker
    gsap.to(container, { y: -10, duration: 2.5, ease: 'sine.inOut', repeat: -1, yoyo: true });
});

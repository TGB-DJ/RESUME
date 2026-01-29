document.addEventListener('DOMContentLoaded', () => {

    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sectorSelect = document.getElementById('resume-sector');

    // Sidebar Logic
    function toggleSidebar() { sidebar.classList.toggle('open'); }
    menuToggle.addEventListener('click', toggleSidebar);
    closeSidebarBtn.addEventListener('click', toggleSidebar);

    // Theme Toggle Logic
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const icon = themeBtn.querySelector('i');

        if (document.body.classList.contains('dark-mode')) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
            themeBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
            themeBtn.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
        }
    });

    // Sector Filter Logic
    sectorSelect.addEventListener('change', (e) => applySectorFilter(e.target.value));

    function applySectorFilter(sector) {
        document.querySelectorAll('[data-sector]').forEach(el => {
            const sectors = el.getAttribute('data-sector').split(',');
            if (sectors.includes('all') && sector === 'all') {
                el.classList.remove('filter-hidden');
                if (el.tagName === 'P' || el.tagName === 'LI' || el.tagName === 'DIV' || el.tagName === 'SPAN') {
                    // Reset display for non-hidden items 
                    // (CSS class toggle is enough usually, but some had inline styles)
                    el.style.display = '';
                }
            } else if (sectors.includes(sector) || sector === 'all') {
                el.classList.remove('filter-hidden');
                el.style.display = '';
            } else {
                el.classList.add('filter-hidden');
            }
        });
    }

    // --- Navigation (Scroll to Anchor) ---
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Keep default anchor behavior for scrolling
            // Just close the sidebar
            sidebar.classList.remove('open');
        });
    });

    // Highlight Sidebar Links on Scroll
    const observerOptions = {
        threshold: 0.2, // Trigger when 20% of section is visible
        rootMargin: "-10% 0px -70% 0px" // Active zone in top part of screen
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    document.querySelectorAll('.page-section').forEach(section => {
        observer.observe(section);
    });

    function switchSection(targetId) {
        // Legacy function removed - standard scrolling used
    }

    // PDF Generation
    document.getElementById('download-btn').addEventListener('click', () => {
        const btn = document.getElementById('download-btn');
        const oldText = btn.innerText;
        btn.innerText = "Generating...";

        // AUTO-SWITCH TO LIGHT MODE FOR PRINT
        const wasDarkMode = document.body.classList.contains('dark-mode');
        if (wasDarkMode) {
            document.body.classList.remove('dark-mode');
        }

        document.body.classList.add('pdf-generating');

        const element = document.getElementById('resume-content');

        // Ensure proper sector filtering is visible
        const outputSections = [];
        document.querySelectorAll('.page-section').forEach(s => {
            if (s.classList.contains('hidden-section')) {
                s.classList.remove('hidden-section');
                outputSections.push(s);
            }
        });

        html2pdf().set({
            margin: [0.3, 0.4], /* Slightly tighter margins for 4-page fit */
            filename: 'Chirenjeevi_Resume_Bright.pdf',
            image: { type: 'jpeg', quality: 1.0 }, /* Max quality */
            html2canvas: { scale: 3, useCORS: true, letterRendering: true }, /* Higher scale for sharp text */
            jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
        }).from(element).save().then(() => {
            btn.innerText = oldText;
            document.body.classList.remove('pdf-generating');

            // Revert state
            outputSections.forEach(s => s.classList.add('hidden-section'));
            if (wasDarkMode) {
                document.body.classList.add('dark-mode');
            }
        });
    });

    // Remove old Matter.js canvas references if any
    // (We removed the container in HTML, so no JS needed)
});

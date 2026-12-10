(function () {
    "use strict";

    var nav = document.querySelector(".main-nav");
    var menuButton = document.querySelector(".menu-toggle");
    var menu = document.getElementById("nav-links");

    // Light/dark switch. The inline script in <head> applies the saved
    // choice before the first paint; this keeps the button in step.
    var root = document.documentElement;
    var themeButton = document.querySelector(".theme-toggle");

    function setTheme(theme, remember) {
        var dark = theme === "dark";
        root.setAttribute("data-theme", dark ? "dark" : "light");
        if (themeButton) {
            themeButton.setAttribute("aria-pressed", dark ? "true" : "false");
            themeButton.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
            themeButton.setAttribute("title", dark ? "Light mode" : "Dark mode");
        }
        if (remember) {
            try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
        }
    }

    setTheme(root.getAttribute("data-theme"), false);

    if (themeButton) {
        themeButton.addEventListener("click", function () {
            setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
        });
    }

    function setMenu(open) {
        if (!menuButton || !menu) return;
        menuButton.setAttribute("aria-expanded", open ? "true" : "false");
        menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
        menu.classList.toggle("open", open);
        document.body.classList.toggle("menu-open", open);
    }

    if (menuButton && menu) {
        menuButton.addEventListener("click", function () {
            setMenu(menuButton.getAttribute("aria-expanded") !== "true");
        });

        menu.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                setMenu(false);
            });
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
                setMenu(false);
                menuButton.focus();
            }
        });

        window.addEventListener("resize", function () {
            if (window.innerWidth > 960) setMenu(false);
        });
    }

    document.querySelectorAll("[data-accordion-toggle]").forEach(function (button) {
        var panelId = button.getAttribute("aria-controls");
        var panel = panelId ? document.getElementById(panelId) : null;
        var symbol = button.querySelector(".accordion-symbol");
        var accessibleLabel = button.getAttribute("aria-label") || "Show details";
        var labelSubject = accessibleLabel.replace(/^(Show|Hide)\s+/, "");

        if (!panel) return;

        button.addEventListener("click", function () {
            var open = button.getAttribute("aria-expanded") === "true";
            button.setAttribute("aria-expanded", open ? "false" : "true");
            panel.hidden = open;

            if (symbol) symbol.textContent = open ? "+" : "−";
            button.setAttribute("aria-label", (open ? "Show " : "Hide ") + labelSubject);
        });
    });

    // A menu link turns blue while its section crosses the middle of the
    // viewport, whether the visitor scrolls there or clicks the link.
    var sectionLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'))
        .map(function (link) {
            var section = document.getElementById(link.getAttribute("href").slice(1));
            return section ? { link: link, section: section } : null;
        })
        .filter(Boolean);

    function updateCurrentSection() {
        var middle = window.innerHeight / 2;
        var active = null;
        sectionLinks.forEach(function (item) {
            var rect = item.section.getBoundingClientRect();
            if (rect.top <= middle && rect.bottom >= middle) active = item;
        });
        // A short last section (Teaching) never reaches the middle line:
        // at the very bottom of the page, the last visible section wins.
        var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (atBottom) {
            for (var i = sectionLinks.length - 1; i >= 0; i--) {
                if (sectionLinks[i].section.getBoundingClientRect().top < window.innerHeight) {
                    active = sectionLinks[i];
                    break;
                }
            }
        }
        sectionLinks.forEach(function (item) {
            var current = item === active;
            item.link.classList.toggle("is-current", current);
            if (current) {
                item.link.setAttribute("aria-current", "location");
            } else {
                item.link.removeAttribute("aria-current");
            }
        });
    }

    var ticking = false;

    function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
            ticking = false;
            if (nav) nav.classList.toggle("scrolled", window.scrollY > 12);
            updateCurrentSection();
        });
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
})();

// work with menu
const openMenuBtn = document.querySelector(".js-open-menu");
const closeMenuBtn = document.querySelector(".js-close-menu");
const menu = document.querySelector(".js-menu");

openMenuBtn.addEventListener("click", () => {
    menu.classList.add("active");
});

closeMenuBtn.addEventListener("click", () => {
    menu.classList.remove("active");
});

// work with anchors link
function scrollToAnchor(anchorId) {
    const targetElement = document.getElementById(anchorId);
    if (targetElement) {
        const offsetTop = targetElement.offsetTop - 50;
        window.scrollTo({
            top: offsetTop,
            behavior: "smooth",
        });
    }
}

const anchorLinks = document.querySelectorAll('a[href^="/#"]');
anchorLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
        e.preventDefault();
        const anchorId = this.getAttribute("href").substring(1);
        scrollToAnchor(anchorId);
        menu.classList.remove("active");
    });
});



var swiper = new Swiper(".swiper", {
    pagination: {
        el: ".swiper-pagination",
        clickable: "true",
    },
    navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
    },
    lazyLoading: true,
});
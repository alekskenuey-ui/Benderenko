
document.querySelectorAll('.fixed-order-button').forEach(button => {
    button.addEventListener('click', () => {
        window.scrollTo({ top: document.querySelector('form').offsetTop - 20, behavior: 'smooth' });
    });
});


function updateCountdown() {
    // Текущее время
    const now = new Date();

    // Время до конца дня (23:59:59)
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);  // Устанавливаем конец дня (23:59:59)

    // Разница между текущим временем и концом дня в миллисекундах
    let remainingTime = endOfDay - now;

    // Преобразуем миллисекунды в секунды
    remainingTime = Math.floor(remainingTime / 1000);

    // Получаем часы, минуты и секунды
    const hours = String(Math.floor(remainingTime / 3600)).padStart(2, '0');
    remainingTime -= hours * 3600;
    const minutes = String(Math.floor(remainingTime / 60)).padStart(2, '0');
    const seconds = String(remainingTime % 60).padStart(2, '0');

    // Обновляем элементы с таймером на странице
    const countdownElems = document.querySelectorAll('.countdown');
    countdownElems.forEach((elem) => {
        elem.textContent = `${hours}:${minutes}:${seconds}`;
    });

    // Обновляем таймер каждую секунду
    setTimeout(updateCountdown, 1000);
}

// Инициализация таймера
updateCountdown();



$(document).ready(function () {
    // Инициализация основного слайдера с изображениями
    $(".owl-carousel.main-slider").owlCarousel({
        items: 1,  // Показываем 1 слайд за раз
        loop: true,  // Зацикливаем слайдер
        margin: 10,  // Отступы между слайдами
        nav: false,  // Навигационные кнопки (влево/вправо)
        dots: false,  // Убираем точки навигации
    });

    // Связываем миниатюры с основным слайдером
    $(".thumbnail").click(function () {
        var index = $(this).index(); // Получаем индекс нажатой миниатюры
        $(".owl-carousel.main-slider").trigger('to.owl.carousel', [index, 300]); // Переключаем слайд на основной карусели
        $(".thumbnail").removeClass('active'); // Убираем активный класс с предыдущей миниатюры
        $(this).addClass('active'); // Добавляем активный класс к текущей миниатюре
    });
});


$(document).ready(function () {
    $(".owl-carousel.riview-slider").owlCarousel({
        items: 1,  // Показывать 1 отзыв за раз
        loop: true,  // Зацикливаем слайдер
        margin: 10,  // Отступы между слайдами
        nav: true,  // Добавить кнопки навигации
        autoplay: true,  // Включить автопрокрутку
        autoplayTimeout: 5000,  // Интервал автопрокрутки
        autoplayHoverPause: true  // Остановить прокрутку при наведении
    });
});

$(document).ready(function () {
    const sections = $('section');  // Все секции
    const links = $('.tab-link');  // Все ссылки в панели навигации

    // Функция для обновления активной вкладки
    function updateActiveTab() {
        let currentSection = null;

        sections.each(function () {
            const sectionTop = $(this).offset().top;  // Верхняя позиция секции
            const sectionBottom = sectionTop + $(this).outerHeight();  // Нижняя позиция секции
            const scrollPosition = $(window).scrollTop() + $(window).height() / 3;  // Средина экрана

            // Если секция в области видимости
            if (scrollPosition >= sectionTop && scrollPosition <= sectionBottom) {
                currentSection = $(this).attr('id');
            }
        });

        // Если currentSection пустой (например, если не скроллим), проверяем хеш в URL
        if (!currentSection) {
            currentSection = window.location.hash.replace(/^\/#/, '').replace('#', '');  // Получаем хеш из URL
        }

        // Снимаем класс с всех вкладок и ставим активную на текущую
        links.removeClass('active');
        if (currentSection) {
            $(`.tab-link[data-target="#${currentSection}"]`).addClass('active');
        }
    }

    // Включаем подсветку при прокрутке страницы
    $(window).on('scroll', function () {
        updateActiveTab();
    });

    // Подсвечиваем вкладку при клике
    links.on('click', function (e) {
        e.preventDefault();

        // Получаем href, с учётом слэша
        const target = $(this).attr('href').replace(/^\/#/, '');  // Убираем слэш из href, если он есть
        const targetOffset = $('#' + target).offset().top - 50;  // Отступ, чтобы не перекрывать фиксированные элементы

        // Прокручиваем к соответствующему разделу с небольшим отступом
        $('html, body').animate({
            scrollTop: targetOffset
        }, 500);

        // Обновляем активную вкладку
        updateActiveTab();

        // Обновляем хеш в URL
        window.location.hash = target;
    });

    // Инициализация активной вкладки при загрузке страницы
    updateActiveTab();
});

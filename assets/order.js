// Доповнює форму тим, що раніше робив PHP: параметри з URL, sub1, реферер, час візиту.
(function () {
  var q = new URLSearchParams(location.search);
  var started = Math.floor(Date.now() / 1000);
  try {
    started = +sessionStorage.getItem('time_vizit') || started;
    sessionStorage.setItem('time_vizit', started);
  } catch (e) {}

  document.querySelectorAll('form[action*="/order?landing="]').forEach(function (form) {
    var action = new URL(form.action);
    q.forEach(function (v, k) { if (k !== 'landing') action.searchParams.append(k, v); });
    form.action = action.toString();

    function hidden(name, value) {
      var el = form.querySelector('input[name="' + name + '"]');
      if (!el) {
        el = document.createElement('input');
        el.type = 'hidden'; el.name = name; form.appendChild(el);
      }
      el.value = value;
    }
    hidden('sub1', q.get('sub1') || '');
    hidden('referrer', document.referrer);
    hidden('url_vizit', location.href);
    hidden('time_vizit', started);

    form.addEventListener('submit', function () {
      try {
        sessionStorage.setItem('order', JSON.stringify({
          name: form.elements.name.value, phone: form.elements.phone.value }));
      } catch (e) {}
    });
  });
})();

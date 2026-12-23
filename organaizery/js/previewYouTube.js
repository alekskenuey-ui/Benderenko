var i, c, y, v, s, n;
v = document.getElementsByClassName("youtube");
if (v.length > 0) {
    s = document.createElement("style");
    s.type = "text/css";
    s.innerHTML = '.youtube{background-color:#000;max-width:100%;height:inherit;overflow:hidden;position:relative;cursor:hand;cursor:pointer}.youtube .thumb{bottom:0;display:block;left:0;margin:auto;max-width:100%;position:relative;right:0;top:0;width:100%;height:auto}';
    document.body.appendChild(s)
}
for (n = 0; n < v.length; n++) {
    y = v[n];
    i = document.createElement("img");
    i.setAttribute("src", "img/bg-preview.png");
    i.setAttribute("class", "thumb");
    c = document.createElement("div");
    c.setAttribute("class", "play");
    y.appendChild(i);
    y.appendChild(c);
    y.onclick = function() {
        var a = document.createElement("iframe");
        const ywidth = document.querySelector('.youtube').offsetWidth;
        const yheight = document.querySelector('.youtube').offsetHeight;
        a.setAttribute("src", "https://www.youtube.com/embed/" + this.id + "?autoplay=1&mute=0&autohide=1&border=0&wmode=opaque&enablejsapi=1&rel=0&showinfo=0");
        a.setAttribute("allowfullscreen","");
        a.style.width = ywidth + 'px';
        a.style.height = yheight + 'px';
        this.parentNode.replaceChild(a, this)
    }
};
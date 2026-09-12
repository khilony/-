n = Date.now().toString()


function get(t) {
    var e, n = new RegExp("(^| )" + t + "=([^;]*)(;|$)");
    return (e = document.cookie.match(n)) ? unescape(e[2]) : null
}

c = get("__zp_sseed__")

r = (new t).z(e, parseInt(n))

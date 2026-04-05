function renderProxyHint() {
var host = document.createElement("div");
host.id = "__PROXY_HINT_HOST__";
host.style.position = "fixed";
host.style.top = "18px";
host.style.right = "18px";
host.style.zIndex = "2147483647";
host.style.pointerEvents = "auto";

var root = host;
var shadow = null;

if (host.attachShadow) {
shadow = host.attachShadow({ mode: "open" });
root = shadow;
}

var wrapper = document.createElement("div");
wrapper.innerHTML =
  '<style>' +
  ':host{all:initial}' +
  '.proxy-hint{width:min(420px,calc(100vw - 28px));border-radius:22px;overflow:hidden;background:linear-gradient(135deg,rgba(120,16,21,.96),rgba(62,11,14,.98));box-shadow:0 20px 48px rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.12);color:#fff6e8;font-family:"Trebuchet MS","Segoe UI",sans-serif;line-height:1.5;backdrop-filter:blur(10px)}' +
  '.proxy-hint__body{padding:16px 18px 14px}' +
  '.proxy-hint__top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px}' +
  '.proxy-hint__tag{display:inline-flex;align-items:center;gap:8px;padding:6px 10px;border-radius:999px;background:rgba(255,244,230,.12);font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:700}' +
  '.proxy-hint__tag::before{content:"";width:8px;height:8px;border-radius:999px;background:#ffd166;box-shadow:0 0 0 4px rgba(255,209,102,.16)}' +
  '.proxy-hint__close{appearance:none;border:none;background:rgba(255,255,255,.08);color:#fff6e8;width:34px;height:34px;border-radius:999px;font-size:18px;cursor:pointer;transition:background .2s ease,transform .2s ease}' +
  '.proxy-hint__close:hover{background:rgba(255,255,255,.16);transform:translateY(-1px)}' +
  '.proxy-hint__title{margin:0 0 8px;font-size:18px;font-weight:700;letter-spacing:-.02em}' +
  '.proxy-hint__text{margin:0;color:rgba(255,244,230,.88);font-size:13px}' +
  '.proxy-hint__footer{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.1)}' +
  '.proxy-hint__link{color:#ffe19c;text-decoration:none;font-size:12px;font-weight:700;border-bottom:1px solid rgba(255,225,156,.3)}' +
  '.proxy-hint__link:hover{border-bottom-color:rgba(255,225,156,.75)}' +
  '.proxy-hint__tip{font-size:12px;color:rgba(255,244,230,.7)}' +
  '@media (max-width:520px){.proxy-hint{width:calc(100vw - 16px)}.proxy-hint__body{padding:14px}.proxy-hint__title{font-size:16px}}' +
  "</style>" +
  '<section class="proxy-hint" role="dialog" aria-live="polite" aria-label="Proxy warning">' +
    '<div class="proxy-hint__body">' +
      '<div class="proxy-hint__top">' +
        '<span class="proxy-hint__tag">Proxy Warning</span>' +
        '<button class="proxy-hint__close" type="button" aria-label="Close">×</button>' +
      "</div>" +
      '<h2 class="proxy-hint__title">Do not log in through this mirrored page.</h2>' +
      '<p class="proxy-hint__text">当前页面正在通过网络代理访问。请不要在此输入账号、密码、验证码、支付信息或任何敏感数据。</p>' +
      '<div class="proxy-hint__footer">' +
        '<a class="proxy-hint__link" href="https://github.com/HwlloChen/go-proxy-ex" target="_blank" rel="noopener noreferrer">Project Reference</a>' +
        '<span class="proxy-hint__tip">Click × to dismiss</span>' +
      "</div>" +
    "</div>" +
  "</section>";

root.appendChild(wrapper);
document.documentElement.appendChild(host);

var closeButton = (shadow || host).querySelector(".proxy-hint__close");
if (closeButton) {
closeButton.addEventListener("click", function () {
host.remove();
});
}
}

setTimeout(function () {
if (document.body || document.documentElement) {
renderProxyHint();
return;
}
alert("Warning: You are currently using a web proxy. Do not log in to any website. Details: https://github.com/HwlloChen/go-proxy-ex");
}, 5000);

(function () {
  var cfg = window.SITE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // 방문 통계
  var gc = /^[a-z0-9-]+$/i.test(cfg.goatcounter || "") ? cfg.goatcounter : "";
  var ga = /^G-[A-Z0-9]+$/i.test(cfg.ga4 || "") ? cfg.ga4 : "";
  function load(src, data) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    if (data) s.setAttribute("data-goatcounter", data);
    document.head.appendChild(s);
  }
  if (gc) {
    load("https://gc.zgo.at/count.js", "https://" + gc + ".goatcounter.com/count");
    fetch("https://" + gc + ".goatcounter.com/counter/TOTAL.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.count) return;
        $(".count b").textContent = d.count;
        $(".count").hidden = false;
      }).catch(function () {});
  }
  if (ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ga);
    load("https://www.googletagmanager.com/gtag/js?id=" + ga);
  }
  function track(name) {
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true });
    if (window.gtag) window.gtag("event", name.replace(/-/g, "_"));
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-track]");
    if (a) track(a.dataset.track);
  });

  // 영상: 하나를 재생하면 나머지는 멈춤
  var videos = $$("video");
  videos.forEach(function (v) {
    var counted = false;
    v.addEventListener("play", function () {
      videos.forEach(function (o) { if (o !== v) o.pause(); });
      if (!counted) { counted = true; track(v.dataset.track); }
    });
  });

  // 앨범 슬라이드
  $$("[data-album]").forEach(function (al) {
    var tr = $(".track", al), items = $$(".slide", al), thumbs = $$(".thumb", al);
    var prev = $(".prev", al), next = $(".next", al);
    var calm = matchMedia("(prefers-reduced-motion: reduce)");
    function pos(i) { return items[i].offsetLeft - items[0].offsetLeft; }
    function cur() {
      var best = 0;
      items.forEach(function (_, i) { if (Math.abs(pos(i) - tr.scrollLeft) < Math.abs(pos(best) - tr.scrollLeft)) best = i; });
      return best;
    }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      tr.scrollTo({ left: pos(i), behavior: calm.matches ? "auto" : "smooth" });
    }
    function sync() {
      var c = cur();
      prev.disabled = tr.scrollLeft < 4;
      next.disabled = tr.scrollLeft > tr.scrollWidth - tr.clientWidth - 4;
      thumbs.forEach(function (t, i) { t.setAttribute("aria-current", i === c ? "true" : "false"); });
    }
    prev.onclick = function () { go(cur() - 1); };
    next.onclick = function () { go(cur() + 1); };
    thumbs.forEach(function (t, i) { t.onclick = function () { go(i); }; });
    tr.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(cur() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(cur() - 1); }
    });
    tr.addEventListener("scroll", sync, { passive: true });
    addEventListener("resize", sync); addEventListener("load", sync); sync();
  });

  // 크게 보기
  var dlg = $("dialog"), big = $("dialog img");
  $$(".zoom").forEach(function (b) {
    b.onclick = function () { big.src = b.dataset.zoom; big.alt = b.dataset.alt; dlg.showModal(); };
  });
  $(".close").onclick = function () { dlg.close(); };
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  // 공유
  $(".share").onclick = function () {
    var url = location.href.split("#")[0].split("?")[0], toast = $(".toast");
    track("share");
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      navigator.share({ title: document.title, url: url }).catch(function () {});
      return;
    }
    var say = function (m) { toast.textContent = m; toast.classList.add("on"); setTimeout(function () { toast.classList.remove("on"); }, 2500); };
    if (!navigator.clipboard) { say("주소창의 링크를 복사해 주세요"); return; }
    navigator.clipboard.writeText(url).then(function () { say("링크를 복사했습니다"); }, function () { say("주소창의 링크를 복사해 주세요"); });
  };
})();

// Recover from a stale cached entry point: when a chunk fails to load after a
// deploy, reload once. Kept in its own file so the page needs no inline script
// and the content policy can forbid one.
(function () {
  var key = "wasalni-chunk-reload";
  function recover() {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    location.reload();
  }
  window.addEventListener(
    "error",
    function (event) {
      var target = event.target;
      if (target && target.tagName === "SCRIPT") recover();
    },
    true,
  );
  window.addEventListener("unhandledrejection", function (event) {
    var reason = String((event.reason && event.reason.message) || event.reason || "");
    if (reason.indexOf("dynamically imported module") >= 0) recover();
  });
  window.addEventListener("load", function () {
    sessionStorage.removeItem(key);
  });
})();

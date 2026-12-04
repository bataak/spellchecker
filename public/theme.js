(function () {
  var key = "mn-spell:theme";
  var reset = "mn-spell:preferences-reset";
  var media = matchMedia("(prefers-color-scheme: dark)");
  function pendingWipe() {
    try {
      return sessionStorage.getItem("mn-spell:wipe");
    } catch (e) {
      return false;
    }
  }
  function apply() {
    var saved;
    try {
      if (!pendingWipe()) {
        saved = localStorage.getItem(key);
        if (saved === null && !localStorage.getItem(reset))
          saved = localStorage.getItem("theme");
      }
    } catch (e) {}
    var theme = saved === "light" || saved === "dark"
      ? saved
      : media.matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
  }
  apply();
  media.addEventListener("change", apply);
  window.addEventListener("storage", function (event) {
    if (
      event.key === null || event.key === key ||
      event.key === reset || event.key === "theme"
    )
      apply();
  });
})();

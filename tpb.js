(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nodes = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    nodes.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      });
    }, { threshold: 0.08 });
    nodes.forEach(function (el) { io.observe(el); });
  }

  var form = document.getElementById("apply-form");
  if (!form) return;
  var status = form.querySelector(".apply__status");
  var button = form.querySelector("button[type=submit]");
  var done = document.querySelector(".apply__done");
  var CAL = "https://calendar.app.google/eemjkbJ16PxCYG9R7";

  function setStatus(html, isError) {
    status.innerHTML = html;
    status.classList.toggle("is-error", !!isError);
  }

  form.addEventListener("input", function (e) {
    var f = e.target.closest(".field");
    if (f && e.target.checkValidity()) f.classList.remove("is-invalid");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    form.querySelectorAll("input[required], textarea[required]").forEach(function (el) {
      if (el.type !== "email" && el.type !== "url") el.value = el.value.trim();
      var ok = el.checkValidity();
      el.closest(".field").classList.toggle("is-invalid", !ok);
      if (!ok && !firstBad) firstBad = el;
    });
    if (firstBad) {
      setStatus("A few fields still need you.", true);
      firstBad.focus();
      return;
    }

    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });

    button.disabled = true;
    button.textContent = "Sending...";
    setStatus("", false);

    fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error((res.j && res.j.error) || "failed");
        form.hidden = true;
        document.querySelector(".apply__intro").hidden = true;
        document.getElementById("apply-title").hidden = true;
        var n = done.querySelector(".apply__done-name");
        if (data.first_name) n.textContent = ", " + data.first_name;
        done.hidden = false;
        done.focus();
        done.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      })
      .catch(function () {
        button.disabled = false;
        button.textContent = "Send application";
        setStatus('That did not go through. Try again, or <a href="' + CAL + '" target="_blank" rel="noopener">book a call</a> directly.', true);
      });
  });
})();

window.__legacyInit = function () {
  try {
  // Tab groups (dataset sources, World Signals steps)
  [].forEach.call(document.querySelectorAll("[data-tabs]"), function (g) {
    var tabs = [].slice.call(g.querySelectorAll("[role=tab]"));
    function pick(t) {
      tabs.forEach(function (b) {
        var on = b === t;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
      });
    }
    tabs.forEach(function (b, i) {
      b.addEventListener("click", function () { pick(b); });
      b.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        var n = tabs[(i + d + tabs.length) % tabs.length];
        n.focus(); pick(n); e.preventDefault();
      });
    });
    pick(tabs[0]);
  });

  } catch (e) { /* this page does not contain that widget */ }
  try {
  // Translator route explorer
  var tx = document.getElementById("tx");
  if (tx) {
    var st = { mode: "direct", pair: "en" };
    var flow = document.getElementById("tx-flow"), note = document.getElementById("tx-text");
    var MODE = {
      direct: { api: "API: waits for the result", out: "Whole translation",
        txt: "A bounded synchronous request: the API waits, then returns the whole translation." },
      stream: { api: "API: checks the route first", out: "Sentences, one at a time",
        txt: "The API validates the route before streaming, then sends each sentence as soon as its translation is complete, followed by a completion event." },
      batch: { api: "API: creates a job", out: "",
        txt: "The job leaves the web request. A Redis-brokered Celery worker runs it and PostgreSQL keeps the job state. A signed callback runs as its own retried task, so a failed callback never repeats the translation." }
    };
    var PAIR = {
      en: { models: ["OPUS-MT model"], txt: "OPUS-MT has a dedicated model for this pair." },
      pivot: { models: ["OPUS-MT: into English", "OPUS-MT: out of English"], txt: "With no direct OPUS-MT model, the text pivots through English: one model into English, another out of it." },
      cjk: { models: ["NLLB model (600M)"], txt: "Japanese and Korean paths use the shared 600M-parameter NLLB model directly, where the available OPUS models performed poorly." }
    };
    var selA = document.getElementById("tx-from"), selB = document.getElementById("tx-to");
    function routeOf(a, b) {
      if (a === "ja" || a === "ko" || b === "ja" || b === "ko") return "cjk";
      return (a === "en" || b === "en") ? "en" : "pivot";
    }
    function drawTx() {
      if (selA.value === selB.value) { flow.innerHTML = ""; note.textContent = "Choose two different languages."; return; }
      st.pair = routeOf(selA.value, selB.value);
      var m = MODE[st.mode], pr = PAIR[st.pair], nodes = [["Request", 0], [m.api, 0]];
      if (st.mode === "batch") nodes.push(["Redis queue", 0], ["Celery worker", 0]);
      nodes.push(["Sentence cache", 0]);
      pr.models.forEach(function (x) { nodes.push([x, 1]); });
      if (st.mode === "batch") nodes.push(["PostgreSQL job state", 0], ["Signed callback", 0]);
      else nodes.push([m.out, 0]);
      flow.innerHTML = "";
      nodes.forEach(function (n, i) {
        var w = document.createElement("span"); w.className = "s";
        var c = document.createElement("span");
        c.className = "n" + (n[1] ? " key-n" : "");
        c.style.animationDelay = (i * 70) + "ms";
        c.textContent = n[0]; w.appendChild(c);
        if (i < nodes.length - 1) { var a = document.createElement("span"); a.className = "a"; a.textContent = "\u2192"; w.appendChild(a); }
        flow.appendChild(w);
      });
      note.textContent = m.txt + " " + pr.txt + " Sentences already in the cache skip the model.";
    }
    [].forEach.call(tx.querySelectorAll("[data-group]"), function (g) {
      var btns = [].slice.call(g.querySelectorAll("button"));
      btns.forEach(function (b) {
        b.addEventListener("click", function () {
          st[g.dataset.group] = b.dataset.v;
          btns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          drawTx();
        });
      });
    });
    selA.addEventListener("change", drawTx); selB.addEventListener("change", drawTx);
    drawTx();
    var txd = tx.closest("details");
    if (txd) txd.addEventListener("toggle", function () { if (txd.open) drawTx(); });
  }

  } catch (e) { /* this page does not contain that widget */ }
  try {
  // Token boundary demo (illustration)
  var tokEl = document.getElementById("tok-bar");
  if (tokEl) {
    var start = [3, 5, 2, 9, 4, 2, 6, 3], bk, round = 0, flags = {};
    var ttxt = document.getElementById("tok-text");
    function resetTok() {
      bk = start.map(function (e) { return { w: 1, e: e }; }); round = 0; flags = {}; drawTok();
    }
    function drawTok() {
      var mx = Math.max.apply(null, bk.map(function (b) { return b.e; }));
      tokEl.innerHTML = "";
      bk.forEach(function (b, i) {
        var d = document.createElement("div"); d.className = "tk" + (flags[i] ? " " + flags[i] : "");
        d.style.flexGrow = b.w;
        var bar = document.createElement("i"); bar.style.height = Math.max(6, b.e / mx * 100) + "%";
        d.appendChild(bar); tokEl.appendChild(d);
      });
      ttxt.textContent = round === 0
        ? "Tokens: " + bk.length + ". Eight equal buckets split the value range. Press the button to refine them."
        : "Tokens: " + bk.length + ". Round " + round + ": the bucket with the highest error was split in two (teal), and two quiet neighbors were merged (ochre). The vocabulary size stays the same.";
    }
    function adapt() {
      var n = bk.length, hi = 0, k;
      for (k = 1; k < n; k++) if (bk[k].e > bk[hi].e) hi = k;
      var best = -1, bs = 1e9;
      for (k = 0; k < n - 1; k++) {
        if (k === hi || k + 1 === hi) continue;
        var sc = bk[k].e + bk[k + 1].e;
        if (sc < bs) { bs = sc; best = k; }
      }
      var out = [], fl = {};
      for (k = 0; k < n; k++) {
        if (k === hi) {
          fl[out.length] = "sp"; fl[out.length + 1] = "sp";
          out.push({ w: bk[k].w / 2, e: bk[k].e * 0.6 }, { w: bk[k].w / 2, e: bk[k].e * 0.6 });
        } else if (k === best) {
          fl[out.length] = "mg";
          out.push({ w: bk[k].w + bk[k + 1].w, e: Math.max(bk[k].e, bk[k + 1].e) * 1.1 }); k++;
        } else out.push(bk[k]);
      }
      bk = out; flags = fl; round++; drawTok();
    }
    document.getElementById("tok-go").addEventListener("click", adapt);
    document.getElementById("tok-reset").addEventListener("click", resetTok);
    resetTok();
  }

  } catch (e) { /* this page does not contain that widget */ }
  try {
  // World map
  var wm = document.getElementById("wm");
  if (wm) {
    var cn = [].slice.call(wm.querySelectorAll("path.on")), tip = document.getElementById("wm-tip"), winfo = document.getElementById("wm-info"), box = wm.querySelector(".map-wrap");
    function showInfo(p) {
      cn.forEach(function (x) { x.classList.toggle("sel", x === p); });
      winfo.innerHTML = "";
      var b = document.createElement("b"); b.textContent = p.dataset.n; winfo.appendChild(b);
      winfo.appendChild(document.createTextNode(" (" + p.dataset.r + "). The live demo shows this country’s top news story and a piece of its internet culture, explained for outsiders. "));
      var a = document.createElement("a"); a.href = "https://bartonhou.github.io/world_news/"; a.textContent = "Open the live demo"; winfo.appendChild(a);
      winfo.appendChild(document.createTextNode("."));
    }
    cn.forEach(function (p) {
      p.addEventListener("mousemove", function (e) {
        var r = box.getBoundingClientRect(); tip.style.display = "block"; tip.textContent = p.dataset.n;
        tip.style.left = (e.clientX - r.left) + "px"; tip.style.top = (e.clientY - r.top) + "px";
      });
      p.addEventListener("mouseleave", function () { tip.style.display = "none"; });
      p.addEventListener("click", function () { showInfo(p); });
      p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showInfo(p); } });
    });
    var rb = [].slice.call(wm.querySelectorAll("#wm-regions button"));
    rb.forEach(function (b) {
      b.addEventListener("click", function () {
        rb.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        var all = b.dataset.region === "All", n = 0;
        cn.forEach(function (p) { var hit = all || p.dataset.r === b.dataset.region; p.classList.toggle("out", !hit); if (hit) n++; });
        winfo.innerHTML = "";
        var t = document.createElement("b"); t.textContent = all ? "36 countries." : b.dataset.region + ": " + n + " countries.";
        winfo.appendChild(t); winfo.appendChild(document.createTextNode(" Click a highlighted country."));
      });
    });
  }

  } catch (e) { /* this page does not contain that widget */ }
  try {
  // Soil moisture picture
  var sm = document.getElementById("sm");
  if (sm) {
    var INFO = {
      radar: ["Sentinel-1 radar", "1.44M radar acquisitions, aligned to each satellite pass. The radar’s sensitivity to soil moisture is correct (13.1 dB per m³/m³), but one image has a signal-to-noise variance ratio of 0.414, which caps it near R² 0.29."],
      optical: ["Sentinel-2 optical and MODIS", "Sentinel-2 optical indices and MODIS land-surface temperature, joined to the same satellite pass."],
      rain: ["Rain", "Precipitation from CHIRPS, with IMERG and PRISM also integrated. Adding precipitation was one of the two biggest gains: +0.098 R², more than any architecture change. Swapping model rainfall for a station’s own rain gauge was the biggest gain I found."],
      evap: ["Evaporation and weather", "Water leaves the soil by evaporation, which depends on the weather. ERA5-Land weather is one of the model’s inputs, and only past weather is used."],
      terrain: ["Terrain and land cover", "SRTM terrain and ESA WorldCover land cover describe the surface above each station, such as the crop field in the picture."],
      soil: ["Soil properties", "SoilGrids soil properties describe what the ground is made of at each station."],
      sensor: ["Ground sensors", "ISMN stations give the measured moisture: 3.06M station-days from 1,599 stations in 56 networks. The model is scored on stations it never trained on."]
    };
    var info = document.getElementById("sm-info"), hots = [].slice.call(sm.querySelectorAll(".hot"));
    function pickSm(h) {
      hots.forEach(function (x) { x.classList.toggle("sel", x === h); });
      var d = INFO[h.dataset.k]; info.innerHTML = "";
      var b = document.createElement("b"); b.textContent = d[0] + ". "; info.appendChild(b);
      info.appendChild(document.createTextNode(d[1]));
    }
    hots.forEach(function (h) {
      h.addEventListener("click", function () { pickSm(h); });
      h.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickSm(h); } });
    });
  }

  } catch (e) { /* this page does not contain that widget */ }
  try {
  // Tool filter
  var chips = [].slice.call(document.querySelectorAll("button.chip"));
  var projs = [].slice.call(document.querySelectorAll("[data-tags]"));
  var out = document.getElementById("skill-out"), cur = null;
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      cur = cur === c ? null : c;
      chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === cur)); });
      if (!cur) {
        projs.forEach(function (p) { p.classList.remove("dim", "hit"); });
        out.textContent = "Click an outlined skill to see where I used it.";
        return;
      }
      var hits = [];
      projs.forEach(function (p) {
        var ok = p.dataset.tags.split(";").indexOf(cur.dataset.skill) > -1;
        p.classList.toggle("hit", ok); p.classList.toggle("dim", !ok);
        if (ok) hits.push(p);
      });
      out.innerHTML = "";
      var b = document.createElement("b"); b.textContent = cur.dataset.skill; out.appendChild(b);
      out.appendChild(document.createTextNode(" is used in: "));
      hits.forEach(function (p, i) {
        var a = document.createElement("a"); a.href = "#" + p.id; a.textContent = p.querySelector("h3").textContent;
        if (i) out.appendChild(document.createTextNode(", "));
        out.appendChild(a);
      });
      out.appendChild(document.createTextNode("."));
    });
  });

  } catch (e) { /* this page does not contain that widget */ }
};

/* app.js: Mosaic portfolio.
   This first block does three jobs: (2) building the project tiles from PROJECTS,
   (3) showing a project's case study in a <dialog> and keeping it in step with the web address,
   (4) showing [TODO: ...] text highlighted so a missing fact cannot go live unnoticed.
   Plain JavaScript, no libraries. PROJECTS comes from projects.js, which loads first.

   The hero does NOT need this file: the name, the one-line value and the two buttons are plain HTML.
   The tiles DO need it (Day 8): they are built from projects.js, so there is one list to edit.
   Without JavaScript the Projects section shows a note with a link to GitHub.

   Day 9, the idea in one sentence: THE WEB ADDRESS IS THE SINGLE SOURCE OF TRUTH.
   A tile's "Case study" is a normal link to  #project-id.  Nothing opens a case study directly.
   The page only looks at location.hash and shows or hides the case study to match (the function route()).
   Because of that, Back, Forward, a shared link, a reload and a link opened in a new tab all work the same way. */

(function () {
  "use strict";

  var root = document.documentElement;
  var baseTitle = document.title; // put back when the case study closes

  /* ---------- 1. Theme button: see initTheme() below. ---------- */

  /* ---------- 2. Helpers to build elements safely ----------
     We build elements with createElement and textContent, never innerHTML,
     so text from projects.js can never be read as HTML. */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // Puts text in a parent. Any "[TODO: ...]" part goes in a highlighted <mark class="todo">.
  function addText(parent, text) {
    var parts = text.split(/(\[TODO[^\]]*\])/);
    parts.forEach(function (part) {
      if (!part) return;
      if (part.indexOf("[TODO") === 0) {
        parent.appendChild(el("mark", "todo", part));
      } else {
        parent.appendChild(document.createTextNode(part));
      }
    });
  }

  // Text for screen readers only, so "Code on GitHub" links and "Case study" links say which project.
  function hiddenText(text) {
    return el("span", "sr-only", text);
  }

  function chipList(items, className) {
    var list = el("ul", className);
    items.forEach(function (item) {
      var li = el("li");
      addText(li, item);
      list.appendChild(li);
    });
    return list;
  }

  function findProject(id) {
    for (var i = 0; i < PROJECTS.length; i++) {
      if (PROJECTS[i].id === id) return PROJECTS[i];
    }
    return null;
  }

  function findRepoLink(project) {
    for (var i = 0; i < project.links.length; i++) {
      if (project.links[i].repo) return project.links[i];
    }
    return null;
  }

  /* ---------- 3. Build the tiles ----------
     One <li> per project that has no "tile: false". The order of PROJECTS is the order of the tiles.
     A tile holds: heading, one line, stack tags, the GitHub link and a "Case study" link.
     "Case study" is an <a href="#id">, not a button: it goes to an address, so a link is the right element.
     That also gives right-click "copy link" and open-in-new-tab for free.
     The tile ids below (tileById) are kept so focus can go back to the right tile when the case study closes. */
  var mosaic = document.getElementById("mosaic");
  var tileById = {}; // project id -> { tile: the <li>, link: the Case study <a> }

  function buildTile(project) {
    var tile = el("li", "tile tile--" + (project.tone || "deep"));
    if (project.featured) tile.classList.add("tile--featured");

    tile.appendChild(el("h3", "tile__name", project.name));
    tile.appendChild(el("p", "tile__line", project.line));
    tile.appendChild(chipList(project.stack, "chips tile__stack"));

    var actions = el("div", "tile__actions");

    var repo = findRepoLink(project);
    if (repo && repo.href) {
      var a = el("a", "tile__link", "Code on GitHub");
      a.href = repo.href;
      a.appendChild(hiddenText(" for " + project.name));
      actions.appendChild(a);
    } else {
      var missing = el("span", "tile__missing");
      missing.appendChild(document.createTextNode("Code on GitHub: "));
      addText(missing, (repo && repo.todo) || "[TODO: no link]");
      actions.appendChild(missing);
    }

    var more = el("a", "tile__btn", "Case study");
    more.href = "#" + project.id;
    more.appendChild(hiddenText(" for " + project.name));
    actions.appendChild(more);

    tile.appendChild(actions);
    tileById[project.id] = { tile: tile, link: more };
    return tile;
  }

  PROJECTS.forEach(function (project) {
    if (project.tile === false) return;
    mosaic.appendChild(buildTile(project));
  });

  /* ---------- 4. The case-study page (a <dialog>) ----------
     A <dialog> opened with showModal() gives us, built into the browser: the page behind it cannot be
     clicked or tabbed into, keyboard focus stays inside, and Escape asks to close it. */
  var dialog = document.getElementById("case");

  // One section: a heading and content. "build" fills the section.
  function section(heading, build) {
    var s = el("section", "case__section");
    s.appendChild(el("h3", "case__h", heading));
    build(s);
    return s;
  }

  function paragraph(text) {
    var p = el("p");
    addText(p, text);
    return p;
  }

  /* The architecture diagram. It is plain HTML and CSS (not an image), so it reflows on a phone, follows the
     light and dark theme, and can be read by a screen reader. The stages are an ordered list.
     The arrows between stages are drawn by CSS and are decoration only. */
  function diagram(arch) {
    var figure = el("figure", "diagram");

    var flow = el("ol", "flow");
    flow.style.setProperty("--n", arch.stages.length); // how many columns on wide screens
    arch.stages.forEach(function (stage) {
      var li = el("li", "flow__stage");
      li.appendChild(el("p", "flow__name", stage.name));
      li.appendChild(chipList(stage.items, "flow__items"));
      flow.appendChild(li);
    });
    figure.appendChild(flow);

    if (arch.across && arch.across.length) {
      var across = el("ul", "flow__across");
      arch.across.forEach(function (group) {
        var li = el("li", "flow__group");
        li.appendChild(el("p", "flow__name", group.name + ", across the whole flow"));
        li.appendChild(chipList(group.items, "flow__items"));
        across.appendChild(li);
      });
      figure.appendChild(across);
    }

    // The same thing in plain words: this is also the text alternative for the diagram.
    var caption = el("figcaption", "diagram__caption");
    addText(caption, arch.summary + (arch.note ? " " + arch.note : ""));
    figure.appendChild(caption);
    return figure;
  }

  function linksList(links) {
    var list = el("ul", "case__links");
    links.forEach(function (link) {
      var li = el("li");
      if (link.href) {
        var a = el("a", "", link.label);
        a.href = link.href;
        li.appendChild(a);
      } else {
        li.appendChild(document.createTextNode(link.label + ": "));
        addText(li, link.todo || "[TODO: no link]");
      }
      list.appendChild(li);
    });
    return list;
  }

  // Builds the whole page for one project and puts it in the dialog. Returns the title so focus can go to it.
  function render(project) {
    dialog.textContent = ""; // clears the old content
    dialog.className = "case case--" + (project.tone || "deep");

    // Top bar in the tile's own colour: the tile "opened up". It stays at the top while the page scrolls,
    // so the Close button is always reachable.
    var bar = el("div", "case__bar");
    bar.appendChild(el("p", "case__crumb", "Case study"));
    var close = el("button", "case__close", "Close");
    close.type = "button";
    close.appendChild(hiddenText(" case study for " + project.name));
    close.addEventListener("click", requestClose);
    bar.appendChild(close);
    dialog.appendChild(bar);

    var inner = el("div", "case__inner");

    var head = el("header", "case__head");
    var title = el("h2", "case__title", project.title);
    title.id = "case-title";
    title.tabIndex = -1; // lets us move focus here from script
    head.appendChild(title);
    head.appendChild(chipList(project.stack, "chips"));
    inner.appendChild(head);

    inner.appendChild(section("Problem", function (s) { s.appendChild(paragraph(project.problem)); }));
    inner.appendChild(section("Approach", function (s) { s.appendChild(paragraph(project.did)); }));

    if (project.architecture) {
      inner.appendChild(section("Architecture", function (s) { s.appendChild(diagram(project.architecture)); }));
    }

    // Result and Limits sit together, so the best number always has its limit right beside it.
    inner.appendChild(section("Result", function (s) {
      s.appendChild(paragraph(project.result));
      var limits = el("div", "case__limits");
      limits.appendChild(el("h4", "label", "Limits"));
      limits.appendChild(paragraph(project.limits));
      s.appendChild(limits);
    }));

    inner.appendChild(section("What I would improve", function (s) { s.appendChild(paragraph(project.improve)); }));
    inner.appendChild(section("Links", function (s) { s.appendChild(linksList(project.links)); }));

    dialog.appendChild(inner);
    return title;
  }

  /* ---------- 5. The router: the web address decides what is on screen ----------
     currentId: the project whose case study is showing now, or null.
     canGoBack: true only when we KNOW the history entry just before this one is this same page without a
                case study (the visitor clicked a tile). Then Close can safely use the browser's Back.
                If the visitor landed on a shared link, or edited the address, we do not know what is
                behind us (it could be another website), so Close just removes the #part from the address. */
  var currentId = null;
  var canGoBack = false;
  var started = false;   // false until route() has run once (the first run is the page load)
  var lastOpenId = null; // so focus can go back to that tile
  var closing = false;   // true while a Back we asked for has not been answered yet (stops a second Back)

  // The project named by the address, or null. Only projects with a tile have a case study.
  function projectFromHash() {
    var id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return null; }
    var project = findProject(id);
    return project && project.tile !== false ? project : null;
  }

  function route() {
    var project = projectFromHash();
    var nextId = project ? project.id : null;
    if (nextId === currentId) return; // nothing changed: this makes route() safe to call more than once

    var previousId = currentId;
    currentId = nextId;
    closing = false; // the address changed, so any Back we asked for has been answered

    if (project) {
      // closed -> open after the page loaded means a tile was clicked, so the entry behind us is the page.
      // open -> open (the address was edited) or the first run (a shared link): we do not know.
      canGoBack = started && previousId === null;
      show(project);
    } else {
      canGoBack = false;
      hide(previousId);
    }
    started = true;
  }

  function show(project) {
    var title = render(project);
    if (!dialog.open) {
      dialog.showModal();
      root.classList.add("is-locked"); // stops the page behind from scrolling (see styles.css)
    }
    dialog.scrollTop = 0;
    title.focus(); // keyboard and screen reader users land on the heading

    // mark its tile as selected
    Object.keys(tileById).forEach(function (id) {
      tileById[id].tile.classList.toggle("is-selected", id === project.id);
    });
    lastOpenId = project.id;
    document.title = project.title + " | " + baseTitle; // the tab and a shared link say which project it is
  }

  function hide(previousId) {
    if (dialog.open) dialog.close();
    root.classList.remove("is-locked");
    dialog.textContent = "";
    Object.keys(tileById).forEach(function (id) {
      tileById[id].tile.classList.remove("is-selected");
    });
    document.title = baseTitle;

    // Focus goes back to the tile's Case study link (or to the Projects heading if there is none).
    // preventScroll: focus() would otherwise scroll the page to the tile. The page must stay exactly where the
    // browser puts it (restored by Back, or where it was left), so only the focus moves, not the scroll.
    var back = previousId && tileById[previousId];
    if (back) {
      back.link.focus({ preventScroll: true });
    } else {
      var projects = document.getElementById("projects");
      if (projects) projects.focus({ preventScroll: true });
    }
  }

  // Everything that wants to close the case study calls this: the Close button, Escape, a click outside.
  function requestClose() {
    if (currentId === null || closing) return; // closing: a second Close or Escape must not send a second Back
    if (canGoBack) {
      closing = true;
      setTimeout(function () { closing = false; }, 500); // safety: never leave Close stuck if the browser ignores Back
      history.back(); // the address changes, "hashchange" fires, route() hides the dialog
    } else {
      // remove the #part without adding a history entry, then update the page ourselves
      history.replaceState(null, "", location.pathname + location.search);
      route();
    }
  }

  // Back, Forward, a clicked link, an edited address: all of them end up here.
  // popstate and hashchange can both fire for one change; route() ignores the second one.
  window.addEventListener("hashchange", route);
  window.addEventListener("popstate", route);

  // Escape: the browser sends "cancel". We stop its own close and go through requestClose, so the address changes too.
  dialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    requestClose();
  });

  // Safety net: a browser may close a dialog on a second Escape even though we stopped the first.
  // If that happens while the address still names a project, bring the address back in step.
  dialog.addEventListener("close", function () {
    if (currentId !== null) requestClose();
  });

  // A click on the dimmed area outside the page closes it. The dialog has no padding of its own,
  // so a click whose target is the dialog itself can only be a click on the backdrop.
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) requestClose();
  });

  route(); // run once for the address the page was opened with (a shared link opens the case study at once)
})();

/* ---------- Light and dark theme ----------
   The <head> script sets the theme before first paint. This handles the button and system changes.
   Only the visitor's own pick is saved; storage calls are in try/catch because browsers can block storage. */
function initTheme() {
  var KEY = "theme";
  var BAR = { light: "#F3F0E9", dark: "#10151B" };            // same as --bg in design.md
  var root = document.documentElement;
  var button = document.querySelector("[data-theme-toggle]");
  if (!button) return;
  if (button.dataset.themeReady) return;     // calling initTheme() twice must not add a second click handler
  button.dataset.themeReady = "1";

  var query = window.matchMedia("(prefers-color-scheme: dark)");

  function systemTheme() { return query.matches ? "dark" : "light"; }

  function readSaved() {
    try {
      var value = localStorage.getItem(KEY);
      return value === "light" || value === "dark" ? value : null;  // accept only two exact values
    } catch (e) { return null; }
  }

  function writeSaved(value) {
    try {
      if (value === null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, value);
    } catch (e) { /* blocked: fine, not remembered */ }
  }

  function apply(theme) {
    root.dataset.theme = theme;
    button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    var bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.content = BAR[theme];
  }

  var choice = readSaved();            // null = follow the system
  apply(choice || systemTheme());      // same result as the <head> script; fixes the button state
  button.hidden = false;

  button.addEventListener("click", function () {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    choice = next === systemTheme() ? null : next;
    writeSaved(choice);
    apply(next);
  });

  function onSystemChange() { if (!choice) apply(systemTheme()); }
  if (query.addEventListener) query.addEventListener("change", onSystemChange);
  else if (query.addListener) query.addListener(onSystemChange);   // old Safari
}

/* ---------- Copy email button ----------
   Hidden in the HTML, shown here. Reads the address from the mailto link, so it exists in one place. */
(function () {
  "use strict";

  var button = document.getElementById("copy-email");
  var status = document.getElementById("copy-status");
  var mailLink = document.querySelector('#contact a[href^="mailto:"]');
  if (!button || !status || !mailLink) return;

  var address = mailLink.getAttribute("href").replace(/^mailto:/i, "");
  var timer = null;

  function say(message) {
    status.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(function () { status.textContent = ""; }, 5000);
  }

  // Older way: put the address in an invisible text box, select it, run the browser's copy command.
  function copyWithTextBox(text) {
    var box = document.createElement("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.top = "0";
    box.style.opacity = "0";
    document.body.appendChild(box);
    box.select();
    box.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(box);
    button.focus(); // selecting the box moved focus; put it back on the button
    return ok;
  }

  function done(ok) {
    say(ok ? "Email address copied." : "Could not copy. Select the address and copy it yourself.");
  }

  button.hidden = false;
  button.addEventListener("click", function () {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(address).then(
        function () { done(true); },
        function () { done(copyWithTextBox(address)); }
      );
    } else {
      done(copyWithTextBox(address));
    }
  });
})();

/* ---------- Skill filter ----------
   Lights the tiles that use ALL chosen skills and dims the rest. The choice is kept in ?skills= so it can be shared. */
function initSkillFilter(projects) {
  "use strict";
  var mosaic = document.querySelector(".mosaic");
  if (!mosaic || document.querySelector(".skillfilter")) return;

  var PARAM = "skills";

  /* "Next.js 14" and "Next.js" count as one skill: a trailing version number is dropped. */
  function clean(label) { return String(label).trim().replace(/\s+\d+(\.\d+)*$/, ""); }
  function slug(label) { return clean(label).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }

  /* 1. Collect the tiled projects, their tile elements and their skills. */
  var items = [];
  projects.forEach(function (p) {
    if (p.tile === false) return;
    var link = mosaic.querySelector('a[href="#' + p.id + '"]');
    var tile = link && link.closest(".tile");
    if (!tile) return;
    var set = {};
    (p.stack || []).concat(p.skills || []).forEach(function (s) { if (slug(s)) set[slug(s)] = true; });
    items.push({ tile: tile, skills: set });
  });
  if (!items.length) return;

  var skills = {};   /* slug -> { slug, label, count } */
  projects.forEach(function (p) {
    if (p.tile === false) return;
    var seen = {};
    (p.stack || []).concat(p.skills || []).forEach(function (s) {
      var k = slug(s);
      if (!k || seen[k]) return;
      seen[k] = true;
      if (!skills[k]) skills[k] = { slug: k, label: clean(s), count: 0 };
      skills[k].count++;
    });
  });
  var list = Object.keys(skills).map(function (k) { return skills[k]; })
    .sort(function (a, b) { return b.count - a.count || a.label.localeCompare(b.label); });

  /* 2. Build the controls (JavaScript only, like the tiles). */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  var root = el("section", "skillfilter");
  root.setAttribute("aria-label", "Filter projects by skill");
  var details = el("details", "skillfilter__details");
  var summary = el("summary", "skillfilter__summary", "Filter projects by skill");
  var sum = el("span", "skillfilter__sum");
  summary.appendChild(sum);
  details.appendChild(summary);
  details.appendChild(el("p", "skillfilter__help",
    "Choose one or more skills. Projects that use all of them stay lit and the others dim."));
  var ul = el("ul", "skillfilter__chips");
  var chips = {};
  list.forEach(function (s) {
    var li = el("li");
    var b = el("button", "chip", s.label);
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    b.dataset.skill = s.slug;
    li.appendChild(b);
    ul.appendChild(li);
    chips[s.slug] = b;
  });
  details.appendChild(ul);
  var bar = el("div", "skillfilter__bar");
  var clear = el("button", "btn btn--secondary skillfilter__clear", "Clear filter");
  clear.type = "button";
  clear.hidden = true;
  var status = el("p", "skillfilter__status");
  status.setAttribute("role", "status");
  bar.appendChild(clear);
  bar.appendChild(status);
  root.appendChild(details);
  root.appendChild(bar);
  mosaic.parentNode.insertBefore(root, mosaic);
  /* Open on wide screens only, so on phones the mosaic stays near the top (Day 7 decision). */
  try { details.open = matchMedia("(min-width: 900px)").matches; } catch (e) {}

  /* 3. State. The address is read at start and on Back/Forward, and written on every change. */
  var selected = [];   /* slugs, in chip order */

  function readURL() {
    var raw = new URLSearchParams(location.search).get(PARAM) || "";
    var want = {};
    raw.split(",").forEach(function (k) { if (chips[k]) want[k] = true; });
    selected = list.map(function (s) { return s.slug; }).filter(function (k) { return want[k]; });
  }
  function writeURL() {
    var url = new URL(location.href);
    var params = new URLSearchParams(url.search);
    params.delete(PARAM);
    var rest = params.toString();
    var q = selected.length ? PARAM + "=" + selected.join(",") : "";
    url.search = (q || rest) ? "?" + [q, rest].filter(Boolean).join("&") : "";
    /* replaceState, not pushState: the case-study Close button uses Back, so history must not grow. */
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  }

  function names(arr) {
    var n = arr.map(function (k) { return skills[k].label; });
    if (n.length < 2) return n.join("");
    return n.slice(0, -1).join(", ") + " and " + n[n.length - 1];
  }

  function render() {
    var on = {};
    selected.forEach(function (k) { on[k] = true; });
    list.forEach(function (s) { chips[s.slug].setAttribute("aria-pressed", on[s.slug] ? "true" : "false"); });

    var hits = 0;
    items.forEach(function (it) {
      var lit = selected.every(function (k) { return it.skills[k]; });
      if (selected.length && lit) hits++;
      it.tile.classList.toggle("is-lit", !!selected.length && lit);
      it.tile.classList.toggle("is-dim", !!selected.length && !lit);
    });
    if (selected.length) mosaic.setAttribute("data-filtering", ""); else mosaic.removeAttribute("data-filtering");

    clear.hidden = !selected.length;
    if (!selected.length) {
      status.textContent = "Showing all " + items.length + " projects.";
      sum.textContent = "";
    } else if (hits === 0) {
      status.textContent = "No project uses " + (selected.length > 1 ? "all of " : "") + names(selected) +
        ". Remove a skill or clear the filter.";
      sum.textContent = ": " + names(selected) + " (0 of " + items.length + ")";
    } else {
      status.textContent = hits + " of " + items.length + (hits === 1 ? " projects uses " : " projects use ") +
        names(selected) + ".";
      sum.textContent = ": " + names(selected) + " (" + hits + " of " + items.length + ")";
    }
  }

  ul.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-skill]");
    if (!b) return;
    var k = b.dataset.skill;
    var i = selected.indexOf(k);
    if (i < 0) selected.push(k); else selected.splice(i, 1);
    selected = list.map(function (s) { return s.slug; }).filter(function (x) { return selected.indexOf(x) >= 0; });
    render();
    writeURL();
  });
  clear.addEventListener("click", function () {
    selected = [];
    render();
    writeURL();
    /* The Clear button hides itself, so move focus to the first skill button: focus is never lost. */
    var first = ul.querySelector("button");
    if (first) first.focus();
  });
  window.addEventListener("popstate", function () { readURL(); render(); });

  readURL();
  render();
  if (selected.length) writeURL();   /* tidies an address that had unknown skills in it */
}

/* ---------- 30-second view ----------
   A printable summary built each time it opens from PROJECTS and the page text, so nothing is typed twice. */
/* ---- 1. Settings: how many to show, and where to read from. */
const QV = {
  projectCount: 3,    // first 3 projects that have a tile, in mosaic order
  stackMax: 5,        // tags shown per project
  skillsPerGroup: 5,  // skills shown per group, then "+N more"
  fields: {           // names of the fields inside each projects.js entry
    title: 'name',    // the tile heading
    line: 'line',     // the one line shown on the tile
    stack: 'stack'    // array of strings
  },
  src: {              // where to read the page text from
    name: '[data-qv="name"], header .brand, header .site-title',
    headline: '[data-qv="headline"], #top h1',
    lead: '[data-qv="lead"], #top p',
    education: '[data-qv="education"], #education',
    skills: '[data-qv="skills"], #skills',
    contact: '[data-qv="contact"], #contact'
  }
};

/* ---- 2. Small helpers ------------------------------------------------------ */

// Make one element. Text goes in with textContent, never innerHTML, so a "<"
// or "&" in your data can never break the page or run as code.
function qvEl(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function qvText(node) {
  return node ? node.textContent.replace(/\s+/g, ' ').trim() : '';
}

// Highlighted [TODO] marks must never reach paper.
function qvClean(text) {
  return text && !/TODO/i.test(text) ? text : '';
}

function qvFind(key) {
  const node = document.querySelector(QV.src[key]);
  if (!node) console.warn('30-second view: nothing found for "' + key + '" (' + QV.src[key] + ')');
  return node;
}

// Lines of text inside a block: headings, paragraphs and list items that do
// not contain another one (so nothing is counted twice).
function qvLines(root) {
  const parts = Array.from(root.querySelectorAll('h3, h4, p, li'))
    .filter(n => !n.querySelector('h3, h4, p, li'));
  const lines = (parts.length ? parts.map(qvText) : [qvText(root)])
    .map(qvClean)
    .filter(t => t && !/^education$/i.test(t));
  return lines;
}

function qvLabel(url) {                  // "https://github.com/a/b/" -> "github.com/a/b"
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

/* ---- 3. Read the data ------------------------------------------------------ */

function qvProjects(projects) {
  const f = QV.fields;
  return (projects || [])
    .filter(p => p && p.tile !== false)          // tile:false = no tile (Day 8)
    .slice(0, QV.projectCount)
    .map(p => {
      const stack = Array.isArray(p[f.stack]) ? p[f.stack] : String(p[f.stack] || '').split(',');
      const repo = (p.links || []).find(l => l.repo);   // same link the tile uses
      const code = String((repo && repo.href) || '');
      return {
        title: qvClean(String(p[f.title] || '').trim()),
        line: qvClean(String(p[f.line] || '').trim()),
        stack: stack.map(s => String(s).trim()).filter(Boolean).slice(0, QV.stackMax),
        code: /^https:\/\//i.test(code) ? code : ''   // only real https links
      };
    })
    .filter(p => {
      if (!p.title) console.warn('30-second view: a project has no "' + f.title + '" field; skipped.');
      return p.title;
    });
}

function qvSkills(root) {
  const groups = [];
  root.querySelectorAll('.skill-group h3').forEach(h => {   // not the certifications list
    const next = h.nextElementSibling;
    const list = next && next.matches('ul, ol') ? next : h.parentElement && h.parentElement.querySelector('ul, ol');
    const name = qvClean(qvText(h));
    if (!list || !name) return;
    const items = Array.from(list.querySelectorAll('li'))
      .map(li => qvText(li.querySelector('.skill__name') || li))   // the name only, not its proof link.map(qvClean).filter(Boolean);
    if (items.length) groups.push({ name: name, items: items });
  });
  return groups;
}

function qvContact(root) {
  const seen = new Set();
  const out = [];
  root.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    let label = '';
    if (/^mailto:/i.test(href)) {
      try { label = decodeURIComponent(href.slice(7).split('?')[0]); } catch (e) { label = href.slice(7).split('?')[0]; }
    } else {
      try {
        const u = new URL(a.href);
        if (u.protocol !== 'https:' || !/(^|\.)(github|linkedin)\.com$/.test(u.hostname)) return;
        label = qvLabel(u.href);
      } catch (e) { return; }
    }
    if (!label || seen.has(href)) return;
    seen.add(href);
    out.push({ href: /^mailto:/i.test(href) ? href : a.href, label: label });
  });
  return out;
}

/* ---- 4. Build the sheet (one block of DOM, used on screen and on paper) ---- */

function qvBuild(projects) {
  const sheet = qvEl('article', 'quick__sheet');

  // who I am
  const nameNode = qvFind('name'), headNode = qvFind('headline'), leadNode = qvFind('lead');
  const name = qvClean(qvText(nameNode));
  const headline = qvClean(qvText(headNode));
  const lead = qvClean(qvText(leadNode));
  if (name) {
    const h = qvEl('h2', 'quick__name', name);
    h.tabIndex = -1;                       // so we can move focus here when it opens
    sheet.appendChild(h);
  }
  if (headline) sheet.appendChild(qvEl('p', 'quick__headline', headline));
  if (lead) sheet.appendChild(qvEl('p', 'quick__lead', lead));

  // top projects
  const top = qvProjects(projects);
  if (top.length) {
    const sec = qvEl('section', 'quick__section');
    sec.appendChild(qvEl('h3', 'quick__h', 'Top projects'));
    const ol = qvEl('ol', 'quick__projects');
    top.forEach(p => {
      const li = qvEl('li', 'quick__project');
      li.appendChild(qvEl('p', 'quick__ptitle', p.title));
      if (p.line) li.appendChild(qvEl('p', 'quick__pline', p.line));
      if (p.stack.length) li.appendChild(qvEl('p', 'quick__stack', p.stack.join(' · ')));
      if (p.code) {
        const a = qvEl('a', null, qvLabel(p.code));
        a.href = p.code;
        const para = qvEl('p', 'quick__plink');
        para.appendChild(a);
        li.appendChild(para);
      }
      ol.appendChild(li);
    });
    sec.appendChild(ol);
    sheet.appendChild(sec);
  }

  const cols = qvEl('div', 'quick__cols');
  const left = qvEl('div', 'quick__col');
  const right = qvEl('div', 'quick__col');

  // skills (same lists as the Skills section)
  const skillsNode = qvFind('skills');
  const groups = skillsNode ? qvSkills(skillsNode) : [];
  if (groups.length) {
    const sec = qvEl('section', 'quick__section');
    sec.appendChild(qvEl('h3', 'quick__h', 'Skills'));
    const dl = qvEl('dl', 'quick__skills');
    groups.forEach(g => {
      const shown = g.items.slice(0, QV.skillsPerGroup);
      const more = g.items.length - shown.length;
      dl.appendChild(qvEl('dt', null, g.name));
      dl.appendChild(qvEl('dd', null, shown.join(', ') + (more > 0 ? ' +' + more + ' more' : '')));
    });
    sec.appendChild(dl);
    left.appendChild(sec);
  }

  // education
  const eduNode = qvFind('education');
  const edu = eduNode ? qvLines(eduNode) : [];
  if (edu.length) {
    const sec = qvEl('section', 'quick__section');
    sec.appendChild(qvEl('h3', 'quick__h', 'Education'));
    edu.forEach(line => sec.appendChild(qvEl('p', 'quick__edu', line)));
    right.appendChild(sec);
  }

  // contact (links only, read from the Contact section)
  const contactNode = qvFind('contact');
  const contact = contactNode ? qvContact(contactNode) : [];
  if (contact.length) {
    const sec = qvEl('section', 'quick__section');
    sec.appendChild(qvEl('h3', 'quick__h', 'Contact'));
    const ul = qvEl('ul', 'quick__contact');
    contact.forEach(c => {
      const li = qvEl('li');
      const a = qvEl('a', null, c.label);
      a.href = c.href;
      li.appendChild(a);
      ul.appendChild(li);
    });
    sec.appendChild(ul);
    right.appendChild(sec);
  }

  if (left.childNodes.length) cols.appendChild(left);
  if (right.childNodes.length) cols.appendChild(right);
  if (cols.childNodes.length) sheet.appendChild(cols);
  return sheet;
}

/* ---- 5. The dialog, the button, and printing ------------------------------- */

function initQuickView(projects) {
  const button = document.getElementById('quick-open');
  // No button, or a browser without <dialog>: leave the button hidden, do nothing.
  if (!button || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  if (button.dataset.quickReady) return;          // guard: calling twice must not add two handlers (Day 12 lesson)
  button.dataset.quickReady = '1';

  const dialog = qvEl('dialog', 'quick');
  dialog.setAttribute('aria-label', '30-second view');

  const bar = qvEl('div', 'quick__bar');
  bar.appendChild(qvEl('span', 'quick__label', '30-second view'));
  const printBtn = qvEl('button', 'btn btn--primary', 'Print');
  printBtn.type = 'button';
  const closeBtn = qvEl('button', 'btn btn--secondary', 'Close');
  closeBtn.type = 'button';
  bar.append(printBtn, closeBtn);

  const body = qvEl('div', 'quick__body');
  dialog.append(bar, body);

  // A second, plain copy for printing. A dialog sits in the browser's "top layer",
  // and some browsers print that badly; a normal block prints the same everywhere.
  // It is display:none on screen, so screen readers and Find never see it twice.
  const printRoot = qvEl('div', 'quick-print');
  printRoot.setAttribute('aria-hidden', 'true');

  document.body.append(dialog, printRoot);

  let opener = null;

  function open() {
    opener = document.activeElement;
    const sheet = qvBuild(projects);               // built fresh: always the current data
    body.replaceChildren(sheet);
    printRoot.replaceChildren(sheet.cloneNode(true));
    document.documentElement.classList.add('has-quick');
    dialog.showModal();
    dialog.scrollTop = 0;
    const heading = sheet.querySelector('h2');
    (heading || closeBtn).focus({ preventScroll: true });
  }

  button.addEventListener('click', open);
  printBtn.addEventListener('click', () => window.print());
  closeBtn.addEventListener('click', () => dialog.close());

  // Click on the dimmed area closes. Only if the press AND the release were there,
  // so selecting text and letting go outside does not close it.
  let pressedOnBackdrop = false;
  dialog.addEventListener('pointerdown', e => { pressedOnBackdrop = e.target === dialog; });
  dialog.addEventListener('click', e => {
    if (pressedOnBackdrop && e.target === dialog) dialog.close();
    pressedOnBackdrop = false;
  });

  // Escape closes (native). Keep it from also reaching other Escape handlers on
  // the page, such as the case-study one.
  dialog.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('has-quick');
    printRoot.replaceChildren();
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  });

  button.hidden = false;                           // only now: it needs JavaScript
}

/* ---------- Section reveal ----------
   Hides only sections that start below the screen, then fades each in once. Nothing is hidden with
   JavaScript off, with reduced motion, or without IntersectionObserver. */
function initMotion() {
  if (initMotion.done) return;            // calling twice does nothing
  initMotion.done = true;

  // The hero (#top) and the
  // mosaic (#projects) are left out on purpose: the tiles have their own intro.
  const REVEAL_SELECTOR = '#experience, #skills, #about, #contact';

  const reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (!reduce || reduce.matches || !('IntersectionObserver' in window)) return;

  let io;
  try {
    // -48px: a section counts as "in view" once its top edge is 48px up from the
    // bottom of the screen, so you see it arrive. A fixed 48px (not a percentage)
    // so a short last section can still reveal when you reach the end of the page.
    io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute('data-reveal', 'shown');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -48px 0px', threshold: 0 });
  } catch (err) {
    return;                                // observer failed: leave everything visible
  }

  document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
    // fully below the screen only; on screen or scrolled past stays visible
    if (el.getBoundingClientRect().top >= window.innerHeight) {
      el.setAttribute('data-reveal', 'hidden');
      io.observe(el);
    }
  });

  function showAll() {
    document.querySelectorAll('[data-reveal="hidden"]').forEach((el) => {
      el.setAttribute('data-reveal', 'shown');
    });
    io.disconnect();
  }

  // Visitor switches reduced motion on while the page is open: show everything now.
  const onChange = (e) => { if (e.matches) showAll(); };
  if (reduce.addEventListener) reduce.addEventListener('change', onChange);
  else if (reduce.addListener) reduce.addListener(onChange);   // old Safari

  // Printing: show everything first (CSS also forces it).
  window.addEventListener('beforeprint', showAll);
}

/* ---------- Start ---------- projects.js and the first block above have already run, so the tiles exist. */
initTheme();
initSkillFilter(PROJECTS);
initQuickView(PROJECTS);
initMotion();

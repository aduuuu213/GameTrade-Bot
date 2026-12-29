(function () {
  "use strict";

  /* ── 1. Popover API 按需特性检测降级（仅在不支持原生 Popover 时加载） ── */
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    var polyfill = document.createElement("script");
    polyfill.src = "https://unpkg.com/@oddbird/popover-polyfill@0.7.0/dist/popover.min.js";
    polyfill.defer = true;
    document.head.appendChild(polyfill);
  }

  /* ── 2. 单一语义导航树自适应测量（遵循 modern-web-guidance navbar 规范） ── */
  var header = document.querySelector("[data-site-header]");
  var headerInner = document.querySelector("[data-header-inner]");
  var menu = document.getElementById("site-menu");
  var menuBtn = document.querySelector("[data-menu-btn]");
  var lastHeaderWidth = 0;

  function syncNavLayout(forceMeasure) {
    if (!header || !headerInner || !menu) return;
    var currentWidth = headerInner.clientWidth;
    var isCurrentlyWide = header.classList.contains("is-wide");

    /* 折叠状态下仅当宽度变宽或强制初始化时才重新测量，避免缩放抖动 */
    if (!forceMeasure && !isCurrentlyWide && currentWidth <= lastHeaderWidth) {
      lastHeaderWidth = currentWidth;
      return;
    }
    lastHeaderWidth = currentWidth;

    var wasOpen = false;
    try {
      wasOpen = menu.matches(":popover-open");
    } catch (_) {
      wasOpen = menu.classList.contains(":popover-open");
    }

    header.classList.add("is-measuring");
    header.classList.add("is-wide");
    menu.removeAttribute("popover");

    var fitsInline = headerInner.scrollWidth <= headerInner.clientWidth + 1;

    if (fitsInline) {
      header.classList.add("is-wide");
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    } else {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      if (wasOpen && typeof menu.showPopover === "function") {
        try {
          menu.showPopover();
        } catch (_) {}
      }
    }

    requestAnimationFrame(function () {
      header.classList.remove("is-measuring");
    });
  }

  if (header && headerInner && menu) {
    syncNavLayout(true);
    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function () {
        syncNavLayout(false);
      });
      ro.observe(header);
      ro.observe(menu);
    } else {
      window.addEventListener("resize", function () {
        syncNavLayout(true);
      });
    }

    menu.addEventListener("toggle", function (event) {
      if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", String(event.newState === "open"));
      }
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (!header.classList.contains("is-wide") && typeof menu.hidePopover === "function") {
          try {
            menu.hidePopover();
          } catch (_) {}
        }
      });
    });
  }

  /* ── 3. 首屏 16:9 宣传片剧场交互（未播放时隐藏原生底栏免遮挡封面，点击后开启完整控件播放） ── */
  var video = document.querySelector("[data-promo-video]");
  var playOverlay = document.querySelector("[data-promo-play]");

  if (video && playOverlay) {
    video.controls = false;

    playOverlay.addEventListener("click", function () {
      playOverlay.hidden = true;
      video.controls = true;
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          playOverlay.hidden = false;
        });
      }
    });

    video.addEventListener("play", function () {
      playOverlay.hidden = true;
      video.controls = true;
    });

    video.addEventListener("ended", function () {
      video.controls = false;
      playOverlay.hidden = false;
    });
  }

  /* ── 4. 账号数量实时价格计算器（完整沿用最新点数规则 + 快捷预设芯片） ── */
  var form = document.querySelector("[data-pricing-form]");
  if (form) {
    var input = form.querySelector("[data-accounts]");
    var yearly = form.querySelector("[data-yearly]");
    var result = form.querySelector("[data-result]");
    var priceEl = form.querySelector("[data-price]");
    var periodEl = form.querySelector("[data-period]");
    var codeEl = form.querySelector("[data-codes]");
    var saveEl = form.querySelector("[data-save]");
    var bonusEl = form.querySelector("[data-bonus]");
    var errorEl = form.querySelector("[data-error]");
    var presets = form.querySelectorAll("[data-preset]");

    function quote(accountNum, isYearly) {
      var monthly;
      if (accountNum <= 2) monthly = 100;
      else if (accountNum <= 5) monthly = 200;
      else if (accountNum <= 199) monthly = 200 + (accountNum - 5) * 10;
      else if (accountNum <= 499) monthly = 2000 + (accountNum - 200) * 6;
      else if (accountNum <= 999) monthly = 2000 + 300 * 6 + (accountNum - 500) * 5;
      else return { contact: true };

      var price = isYearly ? Math.round(monthly * 12 * 0.85) : monthly;
      return {
        price: price,
        codes: Math.round((price * 0.2) / 0.005),
        savings: isYearly ? monthly * 12 - price : 0,
        yearly: isYearly
      };
    }

    function syncPresetState(val) {
      presets.forEach(function (btn) {
        var matched = String(val) === btn.getAttribute("data-preset");
        btn.setAttribute("aria-pressed", String(matched));
      });
    }

    function renderQuote(showEmptyError) {
      var raw = input.value.trim();
      var accountNum = parseInt(raw, 10);
      syncPresetState(raw);
      errorEl.hidden = true;

      if (!raw || isNaN(accountNum) || accountNum < 1) {
        result.hidden = true;
        if (showEmptyError) {
          errorEl.textContent = "请输入大于 0 的账号数量。";
          errorEl.hidden = false;
          input.focus();
        }
        return;
      }

      var quoted = quote(accountNum, yearly.checked);
      result.hidden = false;

      if (quoted.contact) {
        periodEl.textContent = "1000 个及以上账号";
        priceEl.textContent = "联系客服定制";
        codeEl.textContent = "按实付金额 1 元赠 40 点计算";
        saveEl.hidden = true;
        if (bonusEl) bonusEl.hidden = true;
        return;
      }

      periodEl.textContent = quoted.yearly ? "12 个月 · 年付 85 折" : "30 天 · 按月授权";
      priceEl.textContent = "¥ " + quoted.price.toLocaleString("zh-CN") + " 元";
      codeEl.textContent = quoted.codes.toLocaleString("zh-CN") + " 点";

      if (quoted.yearly) {
        saveEl.hidden = false;
        saveEl.textContent = "相比按月支付节省 " + quoted.savings.toLocaleString("zh-CN") + " 元";
        if (bonusEl) bonusEl.hidden = true;
      } else {
        saveEl.hidden = true;
        if (bonusEl) {
          bonusEl.hidden = false;
          bonusEl.textContent = "v2.0 升级回馈：2027 年 1 月续费享买 1 月送 1 月，畅享至 2027 年 2 月底（每账号限 1 次）";
        }
      }
    }

    presets.forEach(function (btn) {
      btn.addEventListener("click", function () {
        input.value = btn.getAttribute("data-preset");
        renderQuote(false);
      });
    });

    input.addEventListener("input", function () {
      renderQuote(false);
    });

    yearly.addEventListener("change", function () {
      renderQuote(false);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      renderQuote(true);
    });

    /* 首屏即展示 5 账号默认测算结果，减少认知负担 */
    if (!input.value) {
      input.value = "5";
    }
    renderQuote(false);
  }

  /* ── 5. 微信号一键复制 ── */
  var copyBtn = document.querySelector("[data-copy-wx]");
  var copyFeedback = document.querySelector("[data-copy-feedback]");
  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener("click", function () {
      var wx = copyBtn.getAttribute("data-copy-wx") || "Shuai__D";
      function onDone() {
        copyFeedback.textContent = "已复制微信号 " + wx + "，添加时请备注 bot";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(wx).then(onDone, function () {
          copyFeedback.textContent = "请手动复制微信号：" + wx;
        });
      } else {
        copyFeedback.textContent = "请手动复制微信号：" + wx;
      }
    });
  }
})();

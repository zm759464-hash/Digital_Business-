document.addEventListener("DOMContentLoaded", () => {
  const profileImage = document.getElementById("profileImage");
  const galleryItems = [...document.querySelectorAll(".gallery-item")];
  const galleryImages = galleryItems.map((item) => item.querySelector("img"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const qrModal = document.getElementById("qrModal");
  const qrImage = document.getElementById("qrImage");
  const qrUrl = document.getElementById("qrUrl");
  const quote = document.querySelector(".quote");
  const quoteCopy = document.querySelector(".quote-copy");
  let currentIndex = 0;
  let quoteTimer;
  let quoteAnimationId = 0;

  const translations = {
    my: {
      roleBadge: "မူလတန်းဆရာမ",
      name: "ဒေါ်အေးသဇင်",
      credentials: "မူလတန်းပြ · B.Sc (Bio Chemistry)",
      school: "ထ(ခွဲ)လ(၈) မရမ်းကုန်း",
      subjectLabel: "သင်ကြားသည့် ဘာသာရပ်များ",
      subject: "ဘာသာစုံ",
      quote: "ပညာသည် မိမိဘဝကို တည်ဆောက်ပေးသော အုတ်မြစ်ဖြစ်ပြီး အောင်မြင်မှုဆီသို့ ပို့ဆောင်ပေးသော လမ်းပြကြယ်တစ်ပွင့် ဖြစ်သည်။",
      phoneLabel: "ဖုန်း",
      addressLabel: "လိပ်စာ",
      galleryTitle: "အမှတ်တရ ပုံရိပ်များ",
      saveContact: "Save Contact",
      showQr: "Show QR Code",
      share: "Share",
      downloadQr: "Download QR",
      qrTitle: "Website QR Code",
      qrDescription: "Scan to open this website"
    },
    en: {
      roleBadge: "Primary Teacher",
      name: "Daw Aye Thazin",
      credentials: "Primary Teacher · B.Sc (Bio Chemistry)",
      school: "Th(khwe) L(8), Mayangone",
      subjectLabel: "Subjects Taught",
      subject: "All Subjects",
      quote: "Education is the foundation that builds our lives and a guiding star leading us toward success.",
      phoneLabel: "Phone",
      addressLabel: "Address",
      galleryTitle: "Memory Gallery",
      saveContact: "Save Contact",
      showQr: "Show QR Code",
      share: "Share",
      downloadQr: "Download QR",
      qrTitle: "Website QR Code",
      qrDescription: "Scan to open this website"
    }
  };

  function applyTheme(theme) {
    document.body.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "light" ? "#edf4fb" : "#081a33");
    localStorage.setItem("dbc-theme", theme);
  }

  function applyLanguage(language) {
    document.documentElement.lang = language === "en" ? "en" : "my";
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      if (key !== "quote" && translations[language][key]) {
        element.textContent = translations[language][key];
      }
    });
    animateQuoteText(translations[language].quote, language);
    document.getElementById("languageToggle").setAttribute(
      "aria-label",
      language === "en" ? "Switch to Myanmar" : "Switch to English"
    );
    localStorage.setItem("dbc-language", language);
  }

  function splitGraphemes(text) {
    if (typeof Intl.Segmenter === "function") {
      return [...new Intl.Segmenter(document.documentElement.lang, { granularity: "grapheme" }).segment(text)]
        .map((part) => part.segment);
    }
    return text.match(/\P{M}\p{M}*/gu) || Array.from(text);
  }

  function animateQuoteText(text, language) {
    quoteAnimationId += 1;
    const animationId = quoteAnimationId;
    clearTimeout(quoteTimer);
    quote.classList.remove("is-erasing");
    quoteCopy.classList.remove("is-erasing");
    quoteCopy.textContent = "";
    quote.setAttribute("aria-label", text);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      quoteCopy.textContent = text;
      return;
    }

    const graphemes = splitGraphemes(text);
    let index = 0;

    function typeNextGrapheme() {
      if (animationId !== quoteAnimationId) return;
      if (index < graphemes.length) {
        quoteCopy.textContent += graphemes[index++];
        quoteTimer = setTimeout(typeNextGrapheme, language === "my" ? 48 : 38);
        return;
      }

      quoteTimer = setTimeout(() => {
        if (animationId !== quoteAnimationId) return;
        quoteCopy.classList.add("is-erasing");
        quote.classList.add("is-erasing");
        quoteTimer = setTimeout(() => {
          if (animationId !== quoteAnimationId) return;
          quoteCopy.textContent = "";
          quoteCopy.classList.remove("is-erasing");
          quote.classList.remove("is-erasing");
          index = 0;
          quoteTimer = setTimeout(typeNextGrapheme, 160);
        }, 360);
      }, 2000);
    }

    typeNextGrapheme();
  }

  const savedTheme = localStorage.getItem("dbc-theme") || "dark";
  const savedLanguage = localStorage.getItem("dbc-language") || "my";
  applyTheme(savedTheme);
  applyLanguage(savedLanguage);

  document.getElementById("themeToggle").addEventListener("click", () => {
    applyTheme(document.body.dataset.theme === "light" ? "dark" : "light");
  });

  document.getElementById("languageToggle").addEventListener("click", () => {
    applyLanguage(document.documentElement.lang === "en" ? "my" : "en");
  });

  const backToTop = document.getElementById("backToTop");

  function updateBackToTop() {
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    backToTop.classList.toggle("show", isMobile && window.scrollY > 200);
  }

  window.addEventListener("scroll", updateBackToTop, { passive: true });
  window.addEventListener("resize", updateBackToTop);
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  updateBackToTop();

  const toast = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => { toast.hidden = true; }, 250);
    }, 1800);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const input = document.createElement("textarea");
      input.value = text;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
  }

  document.querySelectorAll(".copy-button").forEach((button) => {
    button.addEventListener("click", async () => {
      await copyText(button.dataset.copy);
      showToast(document.documentElement.lang === "en" ? "Copied!" : "Copied!");
    });
  });

  document.querySelector(".contact-link.viber").addEventListener("click", () => {
    void copyText("0942100916");
    showToast("Viber နံပါတ် Copy ကူးပြီးပါပြီ");
  });

  document.getElementById("shareLink").addEventListener("click", async () => {
    const shareData = {
      title: "ဒေါ်အေးသဇင် | Digital Business Card",
      text: "ဒေါ်အေးသဇင်၏ Digital Business Card",
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        if (error.name !== "AbortError") showToast("Unable to share");
      }
    } else {
      await copyText(window.location.href);
      showToast(document.documentElement.lang === "en" ? "Link Copied!" : "Link Copied!");
    }
  });

  function resolveImage(image, baseName, extensions = ["png", "jpg", "jpeg", "webp"]) {
    let candidateIndex = 0;
    const tryNext = () => {
      if (candidateIndex >= extensions.length) return;
      const extension = extensions[candidateIndex++];
      image.src = `${baseName}.${extension}`;
    };

    image.addEventListener("error", () => {
      if (candidateIndex === 0) candidateIndex = 1;
      tryNext();
    });
  }

  resolveImage(profileImage, "profile");
  galleryImages.forEach((image, index) => resolveImage(image, `photo${index + 1}`));

  function makeFallbackSvg(label, width = 800, height = 600) {
    const safeLabel = String(label).replace(/[<>&"]/g, "");
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#17375f"/>
            <stop offset="1" stop-color="#071522"/>
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" rx="24" fill="url(#g)"/>
        <circle cx="${width / 2}" cy="${height * 0.42}" r="${Math.min(width, height) * 0.13}" fill="#d7b56d" opacity=".9"/>
        <text x="50%" y="${height * 0.68}" fill="#f1dda8" font-family="Arial, sans-serif" font-size="${Math.min(width, height) * 0.09}" font-weight="700" text-anchor="middle">${safeLabel}</text>
      </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function setImageFallback(image, label) {
    image.addEventListener("error", () => {
      if (!image.dataset.fallback) {
        image.dataset.fallback = "true";
        const ratio = image.closest(".profile-frame") ? [320, 320] : [800, 600];
        image.src = makeFallbackSvg(label, ratio[0], ratio[1]);
      }
    });
  }

  setImageFallback(profileImage, "ဒေါ်အေးသဇင်");
  galleryImages.forEach((image, index) => setImageFallback(image, `အမှတ်တရ ${index + 1}`));

  galleryItems.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.transitionDelay = `${Math.min(index % 2, 1) * 90}ms`;
  });

  if ("IntersectionObserver" in window) {
    const galleryObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const itemIndex = galleryItems.indexOf(entry.target);
          entry.target.style.transitionDelay = `${(itemIndex % 2) * 90 + Math.floor(itemIndex / 2) * 75}ms`;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px" });

    galleryItems.forEach((item) => galleryObserver.observe(item));
  } else {
    galleryItems.forEach((item) => item.classList.add("is-visible"));
  }

  function openModal(modal) {
    modal.hidden = false;
    document.body.classList.add("modal-open");
  }

  function closeModal(modal) {
    modal.hidden = true;
    if (document.querySelector(".modal:not([hidden])") === null) {
      document.body.classList.remove("modal-open");
    }
  }

  function showLightbox(index) {
    currentIndex = (index + galleryImages.length) % galleryImages.length;
    const source = galleryImages[currentIndex];
    lightboxImage.src = source.dataset.fallback ? source.src : source.getAttribute("src");
    lightboxImage.alt = source.alt;
    lightbox.classList.remove("is-opening");
    openModal(lightbox);
    void lightbox.offsetWidth;
    lightbox.classList.add("is-opening");
  }

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => showLightbox(Number(item.dataset.index)));
  });

  document.querySelector(".lightbox .modal-close").addEventListener("click", () => closeModal(lightbox));
  document.querySelector(".lightbox .prev").addEventListener("click", () => showLightbox(currentIndex - 1));
  document.querySelector(".lightbox .next").addEventListener("click", () => showLightbox(currentIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeModal(lightbox);
  });

  document.getElementById("saveContact").addEventListener("click", () => {
    const vcf = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "FN:Daw Aye Thazin",
      "N:Thazin;Aye;Daw;;;",
      "ORG:ထ(ခွဲ)လ(၈) မရမ်းကုန်း",
      "TITLE:မူလတန်းပြ",
      "TEL;TYPE=CELL,VOICE:0942100916",
      "EMAIL;TYPE=INTERNET:tz61778@gmail.com",
      "ADR;TYPE=WORK:;;ထ(ခွဲ)လ(၈) မရမ်းကုန်း;;;;",
      "END:VCARD"
    ].join("\r\n");

    const blob = new Blob(["\ufeff", vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Daw_Aye_Thazin.vcf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  document.getElementById("showQr").addEventListener("click", () => {
    const currentUrl = "https://daw-aye-thazin.vercel.app";
    qrUrl.textContent = currentUrl;
    qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=224x224&margin=12&data=${encodeURIComponent(currentUrl)}`;
    openModal(qrModal);
  });

  document.getElementById("downloadQr").addEventListener("click", async () => {
    const qrSource = qrImage.src;
    try {
      const response = await fetch(qrSource);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "Daw_Aye_Thazin_QR.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      showToast(document.documentElement.lang === "en" ? "QR Downloaded!" : "QR Downloaded!");
    } catch {
      const link = document.createElement("a");
      link.href = qrSource;
      link.download = "Daw_Aye_Thazin_QR.png";
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  });

  document.querySelector(".qr-close").addEventListener("click", () => closeModal(qrModal));
  qrModal.addEventListener("click", (event) => {
    if (event.target === qrModal) closeModal(qrModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!lightbox.hidden) closeModal(lightbox);
      if (!qrModal.hidden) closeModal(qrModal);
    }
    if (!lightbox.hidden && event.key === "ArrowLeft") showLightbox(currentIndex - 1);
    if (!lightbox.hidden && event.key === "ArrowRight") showLightbox(currentIndex + 1);
  });

  let touchStartX = 0;
  lightbox.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener("touchend", (event) => {
    const delta = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(delta) > 45) {
      showLightbox(delta > 0 ? currentIndex - 1 : currentIndex + 1);
    }
  }, { passive: true });
});

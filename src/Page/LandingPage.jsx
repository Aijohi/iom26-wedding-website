import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import "./LandingPage.css";

const WEDDING_DATE = new Date("2026-12-12T13:00:00+01:00");
const MEMORIES_DRIVE_URL = "https://drive.google.com/drive/folders/1OtZWn0l94uiA3zv0uprX22LVrccKKYna";
const MAP_URL = "https://www.google.com/maps/search/?api=1&query=Emi%27s+Event+Center%2C+INEC+Road%2C+Yenagoa%2C+Bayelsa+State";
const CALENDAR_URL = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Omonzele%20%26%20Ikponmwenosa%27s%20Wedding&dates=20261212T120000Z%2F20261212T180000Z&details=Join%20us%20as%20we%20celebrate%20the%20beginning%20of%20Omonzele%20and%20Ikponmwenosa%27s%20life%20together.&location=Emi%27s%20Event%20Center%2C%20INEC%20Road%2C%20Yenagoa%2C%20Bayelsa%20State";
const MAX_WISH_WORDS = 80;
const MIN_WISH_WORDS = 5;
const GALLERY_PAGE_SIZE = 6;
const WISHES_PAGE_SIZE = 6;
const WISH_REACTION_KEY = "iom26-wish-reaction-id";

function getWishReactionId() {
  try {
    const saved = window.localStorage.getItem(WISH_REACTION_KEY);
    if (saved && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(saved)) {
      return saved;
    }

    const id = window.crypto.randomUUID();
    window.localStorage.setItem(WISH_REACTION_KEY, id);
    return id;
  } catch {
    return null;
  }
}

const galleryImages = [
  { src: "/images/iom26-prewedding-01.jpg", alt: "Omonzele and Ikponmwenosa together" },
  { src: "/images/iom26-prewedding-02.jpg", alt: "The couple sharing a joyful moment" },
  { src: "/images/iom26-prewedding-03.jpg", alt: "A pre-wedding portrait of the couple" },
  { src: "/images/iom26-prewedding-04.jpg", alt: "The couple walking together" },
  { src: "/images/iom26-prewedding-05.jpg", alt: "A quiet moment between the couple" },
  { src: "/images/iom26-prewedding-06.jpg", alt: "The couple smiling together" },
  { src: "/images/iom26-prewedding-07.jpg", alt: "An elegant portrait of the couple" },
  { src: "/images/iom26-prewedding-08.jpg", alt: "The couple sharing an intimate moment" },
  { src: "/images/iom26-prewedding-09.jpg", alt: "A timeless pre-wedding photograph" },
  { src: "/images/iom26-prewedding-10.jpg", alt: "The couple celebrating their love" },
  { src: "/images/iom26-prewedding-11.jpg", alt: "A joyful portrait before forever" },
  { src: "/images/iom26-prewedding-12.jpg", alt: "Omonzele and Ikponmwenosa before their wedding" },
  { src: "/images/iom26-prewedding-13.jpg", alt: "Pre-wedding photograph of Omonzele and Ikponmwenosa" },
  { src: "/images/iom26-prewedding-14.jpg", alt: "Pre-wedding photograph of Omonzele and Ikponmwenosa" },
  { src: "/images/iom26-prewedding-15.jpg", alt: "Pre-wedding photograph of Omonzele and Ikponmwenosa" },
  { src: "/images/iom26-prewedding-16.jpg", alt: "Pre-wedding photograph of Omonzele and Ikponmwenosa, photo 16" },
  { src: "/images/iom26-prewedding-17.jpg", alt: "Pre-wedding photograph of Omonzele and Ikponmwenosa, photo 17" },
  { src: "/images/iom26-prewedding-18.jpg", alt: "Pre-wedding photograph of Omonzele and Ikponmwenosa, photo 18" },
  { src: "/images/iom26-prewedding-19.jpg", alt: "Pre-wedding photograph of Omonzele and Ikponmwenosa, photo 19" },
];

const orderOfDay = [
  { title: "Hall Reveal" },
  { title: "Guest Arrival" },
  { title: "Order of Photographs" },
  { title: "Groom’s Family Entrance" },
  { title: "Bride’s Family Entrance" },
  { title: "Opening Prayer", note: "Breaking of Kola Nut" },
  { title: "Couple’s Entrance" },
  { title: "Recognition of Guests / Members of the High Table" },
  { title: "Chairman’s Opening Remarks" },
  { title: "Couple’s First Dance" },
  { title: "MC Engages Guests" },
  { title: "Groom’s Entrance" },
  { title: "Bride’s Entrance" },
  { title: "Cutting of the Cake" },
  { title: "Toast" },
  { title: "More Games" },
  { title: "Dance Dance" },
  { title: "Vote of Thanks" },
  { title: "After Party", note: "Stay as long as you like" },
];

const vendors = [
  {
    category: "Wedding Creative Director & Designer",
    name: "Aijohi",
    socials: [
      { label: "@aijohicreates", url: "https://www.instagram.com/aijohicreates/" },
      { label: "@iamaijohi", url: "https://www.instagram.com/iamaijohi/" },
    ],
    initials: "WD",
    featured: true,
  },
  {
    category: "Event Planner & Coordinator",
    name: "Roses and Trims Events",
    socials: [
      { label: "@roses_and_trims_events", url: "https://www.instagram.com/roses_and_trims_events/" },
    ],
    initials: "EP",
  },
  {
    category: "Photography",
    name: "Idon Studios",
    socials: [
      { label: "@idonstudios", url: "https://www.instagram.com/idonstudios/" },
    ],
    phone: { label: "0706 902 0529", url: "tel:+2347069020529" },
    initials: "PH",
  },
  {
    category: "Makeup Artistry",
    name: "Veestudio",
    socials: [
      { label: "@veestudio5", url: "https://www.tiktok.com/@veestudio5" },
    ],
    initials: "MA",
  },
  {
    category: "Bridal Hair",
    name: "The Celebrity Stylist",
    socials: [
      { label: "@thecelebritystylist_", url: "https://www.instagram.com/thecelebritystylist_/" },
    ],
    initials: "BH",
  },
  {
    category: "Event Decorator",
    name: "Nengi Yebbi",
    socials: [
      { label: "@nengiyebbi", url: "https://www.instagram.com/nengiyebbi/" },
    ],
    initials: "ED",
  },
  {
    category: "DJ",
    name: "DJ Fifty",
    socials: [
      { label: "@realvdj50", url: "https://www.instagram.com/realvdj50/" },
    ],
    initials: "DJ",
  },
  {
    category: "Cake",
    name: "Forever Cakes",
    socials: [
      { label: "@forevercakes__", url: "https://www.instagram.com/forevercakes__/" },
    ],
    initials: "CK",
  },
  {
    category: "Bridal Hand Fan",
    name: "Biras Fine Jewelry",
    socials: [
      { label: "@birasfinejewelry", url: "https://www.instagram.com/birasfinejewelry/" },
    ],
    initials: "BF",
  },
  {
    category: "Aso-ebi Hand Fan",
    name: "Junies Bridals",
    socials: [
      { label: "@juniesbridals", url: "https://www.instagram.com/juniesbridals/" },
    ],
    initials: "AF",
  },
  {
    category: "Catering",
    name: "Mel Beauty Place",
    socials: [
      { label: "@melbeautyplace", url: "https://www.instagram.com/melbeautyplace/" },
    ],
    initials: "CT",
  },
  {
    category: "Corporate & Civil Outfit Tailor",
    name: "Aybee Styling",
    socials: [
      { label: "@aybeestyling", url: "https://www.instagram.com/aybeestyling/" },
    ],
    initials: "TL",
  },
  {
    category: "Native Outfits",
    name: "Sarafyn Stitches",
    socials: [
      { label: "@sarafynstitches", url: "https://www.instagram.com/sarafynstitches/" },
    ],
    initials: "NO",
  },
  {
    category: "Groom’s Outfit",
    name: "Eddy Fash",
    socials: [
      { label: "@eddy_fash", url: "https://www.instagram.com/eddy_fash/" },
    ],
    initials: "GO",
  },
];

const faqItems = [
  {
    question: "When is the wedding celebration?",
    answer: "Saturday, 12 December 2026. The celebration begins at 1:00 PM.",
  },
  {
    question: "Where is the venue?",
    answer: "Emi’s Event Center, INEC Road, Yenagoa, Bayelsa State.",
    action: "map",
  },
  {
    question: "What are the colours of the day?",
    answer: "Burgundy, beige and olive green. Guests are welcome to dress elegantly within this palette.",
  },
  {
    question: "How do I RSVP?",
    answer: "For attendance questions or changes, contact Omorede on 0802 850 9311, Aijohi on 0703 978 4348, or Isoken on 0703 246 2632.",
  },
  {
    question: "Can I leave a message for the couple?",
    answer: "Yes. Use the Wedding Wishes section to leave a prayer, memory or loving note for Omonzele and Ikponmwenosa.",
  },
];

const getCountdown = () => {
  const distance = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  return {
    days: Math.floor(distance / 86400000),
    hours: Math.floor((distance / 3600000) % 24),
    minutes: Math.floor((distance / 60000) % 60),
    seconds: Math.floor((distance / 1000) % 60),
  };
};

const countWords = (value) => {
  const cleaned = value.trim();
  return cleaned ? cleaned.split(/\s+/).length : 0;
};

const formatWishDate = (value) =>
  new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));

function Modal({ label, title, children, onClose, className = "", fitVisualViewport = false }) {
  const overlayRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const closeWithEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", closeWithEscape);
    document.body.classList.add("modal-is-open");
    closeButtonRef.current?.focus({ preventScroll: true });

    return () => {
      document.removeEventListener("keydown", closeWithEscape);
      document.body.classList.remove("modal-is-open");
    };
  }, [onClose]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const overlay = overlayRef.current;
    if (!fitVisualViewport || !viewport || !overlay) return;

    const updateViewport = () => {
      overlay.style.setProperty("--modal-top", `${Math.round(viewport.offsetTop)}px`);
      overlay.style.setProperty("--modal-height", `${Math.floor(viewport.height)}px`);
    };

    updateViewport();
    viewport.addEventListener("resize", updateViewport);
    viewport.addEventListener("scroll", updateViewport);
    return () => {
      viewport.removeEventListener("resize", updateViewport);
      viewport.removeEventListener("scroll", updateViewport);
      overlay.style.removeProperty("--modal-top");
      overlay.style.removeProperty("--modal-height");
    };
  }, [fitVisualViewport]);

  return (
    <div
      ref={overlayRef}
      className={fitVisualViewport ? "wedding-modal wedding-modal--wish" : "wedding-modal"}
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className={`wedding-modal__card ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wedding-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          className="wedding-modal__close"
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <span aria-hidden="true">×</span>
        </button>
        <p className="section-eyebrow">{label}</p>
        <h2 id="wedding-modal-title">{title}</h2>
        {children}
      </section>
    </div>
  );
}

function LandingPage() {
  const [countdown, setCountdown] = useState(getCountdown);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [modal, setModal] = useState(null);
  const [activePhoto, setActivePhoto] = useState(null);
  const [galleryPage, setGalleryPage] = useState(1);
  const [wishes, setWishes] = useState([]);
  const [wishesLoading, setWishesLoading] = useState(true);
  const [wishesPage, setWishesPage] = useState(1);
  const [wishesTotal, setWishesTotal] = useState(0);
  const [wishesRefresh, setWishesRefresh] = useState(0);
  const [wishesLoadError, setWishesLoadError] = useState("");
  const [reactionError, setReactionError] = useState("");
  const [pendingLikes, setPendingLikes] = useState({});
  const likesInFlight = useRef(new Set());
  const wishesHeadingRef = useRef(null);
  const [reactionId] = useState(getWishReactionId);
  const [wishName, setWishName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [wishStatus, setWishStatus] = useState("idle");
  const [wishError, setWishError] = useState("");

  const wishWordCount = useMemo(() => countWords(wishMessage), [wishMessage]);
  const wishesPageCount = Math.max(1, Math.ceil(
    (supabase ? wishesTotal : wishes.length) / WISHES_PAGE_SIZE,
  ));
  const visibleWishes = supabase ? wishes : wishes.slice(
    (wishesPage - 1) * WISHES_PAGE_SIZE,
    wishesPage * WISHES_PAGE_SIZE,
  );
  const galleryPageCount = Math.ceil(galleryImages.length / GALLERY_PAGE_SIZE);
  const visibleGalleryImages = galleryImages.slice(
    (galleryPage - 1) * GALLERY_PAGE_SIZE,
    galleryPage * GALLERY_PAGE_SIZE,
  );
  const activePhotoIndex = activePhoto
    ? galleryImages.findIndex((image) => image.src === activePhoto.src)
    : -1;

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(getCountdown()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const updateNavigation = () => setNavScrolled(window.scrollY > 48);
    updateNavigation();
    window.addEventListener("scroll", updateNavigation, { passive: true });
    return () => window.removeEventListener("scroll", updateNavigation);
  }, []);

  useEffect(() => {
    const sectionIds = ["story", "details", "programme", "moments", "wishes", "faq", "vendors", "memories"];

    const updateActiveSection = () => {
      const marker = Math.min(window.innerHeight * 0.45, 420);
      let currentSection = "";

      sectionIds.forEach((sectionId) => {
        const section = document.getElementById(sectionId);
        if (!section) return;
        const bounds = section.getBoundingClientRect();
        if (bounds.top <= marker && bounds.bottom > marker) currentSection = sectionId;
      });

      setActiveSection(currentSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [wishesLoading, visibleWishes.length, wishesPage]);

  useEffect(() => {
    document.body.classList.toggle("menu-is-open", menuOpen);
    return () => document.body.classList.remove("menu-is-open");
  }, [menuOpen]);

  useEffect(() => {
    if (!activePhoto) return undefined;

    const navigateLightbox = (event) => {
      if (event.key === "ArrowLeft") {
        setActivePhoto(galleryImages[(activePhotoIndex - 1 + galleryImages.length) % galleryImages.length]);
      }
      if (event.key === "ArrowRight") {
        setActivePhoto(galleryImages[(activePhotoIndex + 1) % galleryImages.length]);
      }
    };

    document.addEventListener("keydown", navigateLightbox);
    return () => document.removeEventListener("keydown", navigateLightbox);
  }, [activePhoto, activePhotoIndex]);

  useEffect(() => {
    if (!supabase) {
      setWishesLoading(false);
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const loadWishes = async () => {
      setWishesLoading(true);
      setWishesLoadError("");
      setReactionError("");

      const start = (wishesPage - 1) * WISHES_PAGE_SIZE;
      const { data, count, error, status } = await supabase
        .from("wedding_wishes")
        .select("id, name, message, created_at", { count: "exact" })
        .eq("is_visible", true)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(start, start + WISHES_PAGE_SIZE - 1)
        .abortSignal(signal);

      if (signal.aborted) return;

      if (status === 416 && wishesPage > 1) {
        setWishesPage(1);
        return;
      }

      if (error) {
        setWishesLoadError("We could not load the wedding wishes right now.");
        setWishesLoading(false);
        return;
      }

      const page = data ?? [];
      const total = count ?? 0;
      setWishesTotal(total);
      const lastPage = Math.max(1, Math.ceil(total / WISHES_PAGE_SIZE));
      if (wishesPage > lastPage) {
        setWishesPage(lastPage);
        return;
      }

      if (!page.length) {
        setWishes([]);
        setWishesLoading(false);
        return;
      }

      const { data: reactions, error: reactionsError } = await supabase
        .rpc("get_wedding_wish_likes", {
          p_wish_ids: page.map((wish) => wish.id),
          p_browser_id: reactionId,
        })
        .abortSignal(signal);

      if (signal.aborted) return;

      const reactionsById = new Map((reactions ?? []).map((reaction) => [
        reaction.wish_id,
        reaction,
      ]));
      setWishes(page.map((wish) => ({
        ...wish,
        reaction: reactionsById.get(wish.id),
      })));
      if (reactionsError) {
        setReactionError("Likes are unavailable right now.");
      } else if (!reactionId) {
        setReactionError("Allow site storage in your browser to like a wish.");
      }
      setWishesLoading(false);
    };

    loadWishes();
    return () => controller.abort();
  }, [reactionId, wishesPage, wishesRefresh]);

  const goToWishesPage = (page) => {
    if (likesInFlight.current.size) return;
    if (supabase) setWishesLoading(true);
    setWishesPage(page);
    wishesHeadingRef.current?.focus({ preventScroll: true });
    wishesHeadingRef.current?.scrollIntoView({ block: "start" });
  };

  const toggleWishLike = async (wish) => {
    if (!supabase || !wish.reaction || !reactionId || likesInFlight.current.has(wish.id)) return;

    likesInFlight.current.add(wish.id);
    setPendingLikes((current) => ({ ...current, [wish.id]: true }));
    setReactionError("");

    try {
      const { data, error } = await supabase.rpc("set_wedding_wish_like", {
        p_wish_id: wish.id,
        p_browser_id: reactionId,
        p_liked: !wish.reaction.liked,
      }).single();

      if (error || !data) {
        setReactionError("Your like could not be saved. Please try again.");
        return;
      }

      setWishes((current) => current.map((item) => (
        item.id === wish.id ? { ...item, reaction: data } : item
      )));
    } catch {
      setReactionError("Your like could not be saved. Please try again.");
    } finally {
      likesInFlight.current.delete(wish.id);
      setPendingLikes((current) => {
        const next = { ...current };
        delete next[wish.id];
        return next;
      });
    }
  };

  const closeMenu = () => setMenuOpen(false);
  const closeModal = useCallback(() => setModal(null), []);
  const closePhoto = useCallback(() => setActivePhoto(null), []);

  const openWishModal = () => {
    setWishStatus("idle");
    setWishError("");
    setWishName("");
    setWishMessage("");
    setModal("wish");
  };

  const submitWish = async (event) => {
    event.preventDefault();
    setWishError("");

    const cleanName = wishName.trim();
    const cleanMessage = wishMessage.trim();

    if (!cleanName) {
      setWishError("Please enter your name.");
      return;
    }

    if (wishWordCount < MIN_WISH_WORDS) {
      setWishError(`Please write at least ${MIN_WISH_WORDS} words.`);
      return;
    }

    if (wishWordCount > MAX_WISH_WORDS) {
      setWishError(`Please keep your message within ${MAX_WISH_WORDS} words.`);
      return;
    }

    setWishStatus("posting");

    if (!supabase) {
      const localWish = {
        id: crypto.randomUUID(),
        name: cleanName,
        message: cleanMessage,
        created_at: new Date().toISOString(),
      };
      setWishes((current) => [localWish, ...current]);
      setWishesPage(1);
      setWishStatus("success");
      return;
    }

    const { error } = await supabase
      .from("wedding_wishes")
      .insert({ name: cleanName, message: cleanMessage });

    if (error) {
      setWishStatus("idle");
      setWishError("Your wish could not be posted. Please try again.");
      return;
    }

    setWishesLoading(true);
    setWishesPage(1);
    setWishesRefresh((current) => current + 1);
    setWishStatus("success");
  };

  return (
    <main className="wedding-page">
      <header className="hero" id="home">
        <div className="hero__shade" aria-hidden="true" />
        <nav className={`hero__nav ${navScrolled ? "is-scrolled" : ""}`} aria-label="Main navigation">
          <a className="hero__logo" href="#home" onClick={closeMenu}>
            IOM<span>’26</span>
          </a>
          <button
            className={`hero__menu-button ${menuOpen ? "is-open" : ""}`}
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((current) => !current)}
          >
            <span /><span /><span />
          </button>
          <button
            className={`hero__menu-overlay ${menuOpen ? "is-open" : ""}`}
            type="button"
            aria-label="Close navigation"
            onClick={closeMenu}
          />
          <div className={`hero__links ${menuOpen ? "hero__links--open" : ""}`}>
            <a className={activeSection === "story" ? "is-active" : ""} href="#story" onClick={closeMenu} aria-current={activeSection === "story" ? "page" : undefined}>Story</a>
            <a className={activeSection === "details" ? "is-active" : ""} href="#details" onClick={closeMenu} aria-current={activeSection === "details" ? "page" : undefined}>Day</a>
            <a className={activeSection === "programme" ? "is-active" : ""} href="#programme" onClick={closeMenu} aria-current={activeSection === "programme" ? "page" : undefined}>Programme</a>
            <a className={activeSection === "moments" ? "is-active" : ""} href="#moments" onClick={closeMenu} aria-current={activeSection === "moments" ? "page" : undefined}>Gallery</a>
            <a className={activeSection === "wishes" ? "is-active" : ""} href="#wishes" onClick={closeMenu} aria-current={activeSection === "wishes" ? "page" : undefined}>Wishes</a>
            <a className={activeSection === "faq" ? "is-active" : ""} href="#faq" onClick={closeMenu} aria-current={activeSection === "faq" ? "page" : undefined}>FAQ</a>
            <a className={activeSection === "vendors" ? "is-active" : ""} href="#vendors" onClick={closeMenu} aria-current={activeSection === "vendors" ? "page" : undefined}>Vendors</a>
            <a className={activeSection === "memories" ? "is-active" : ""} href="#memories" onClick={closeMenu} aria-current={activeSection === "memories" ? "page" : undefined}>Memories</a>
            <a
              className="hero__reservation-link"
              href="#wishes"
              onClick={(event) => {
                event.preventDefault();
                closeMenu();
                openWishModal();
              }}
            >
              Message
            </a>
          </div>
        </nav>

        <div className="hero__content">
          <p className="hero__kicker">Together with our families</p>
          <h1>Omonzele <span>&amp;</span> Ikponmwenosa</h1>
          <p className="hero__promise">Together, by grace, forever.</p>
          <p className="hero__date">12 · 12 · 2026</p>
          <div className="hero__countdown" aria-label="Countdown to the wedding">
            {Object.entries(countdown).map(([label, value]) => (
              <div className="countdown-item" key={label}>
                <strong>{String(value).padStart(2, "0")}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <a
            className="button button--ivory"
            href="#wishes"
            onClick={(event) => {
              event.preventDefault();
              openWishModal();
            }}
          >
            Leave a message
          </a>
        </div>
        <a className="hero__scroll" href="#welcome" aria-label="Continue to the welcome message">
          <span>Explore our story</span><i aria-hidden="true" />
        </a>
      </header>

      <section className="welcome-letter" id="welcome" data-reveal>
        <div className="welcome-letter__paper">
          <span className="welcome-letter__seal" aria-hidden="true">I&amp;O</span>
          <p className="section-eyebrow">A note from our hearts</p>
          <h2>To everyone who has cheered us on</h2>
          <p>
            To our families, friends and everyone who has prayed for us, encouraged us and
            shared in our journey, thank you. Your love has carried us through every season
            and helped shape the story that brings us here. As we step into this beautiful
            new chapter, our hearts are full of gratitude. Whether you celebrate with us in
            person or from afar, we are honoured to have you as part of our story.
          </p>
          <strong>With love, Omonzele &amp; Ikponmwenosa</strong>
        </div>
      </section>

      <section className="story section" id="story">
        <div className="story__image-wrap" data-reveal>
          <img src="/images/iom26-story.png" alt="An intimate wedding editorial representing Omonzele and Ikponmwenosa's story" />
          <div className="story__frame-label"><span>Our story</span><small>IOM’26</small></div>
        </div>
        <div className="story__content" data-reveal>
          <p className="section-eyebrow">A friendship written with grace</p>
          <h2>One beautiful meeting.<br />One lifelong promise.</h2>
          <p>
            What began as a simple meeting grew into a love rooted in friendship, faith,
            laughter and a shared desire to build a beautiful life together.
          </p>
          <p>
            Through every season, they found home in one another. Now they are ready to begin
            their favourite chapter, surrounded by the people they love.
          </p>
          <button className="text-button" type="button" onClick={() => setModal("story")}>
            Read their full story <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      <section className="family-banner" data-reveal>
        <div className="family-banner__ornament" aria-hidden="true" />
        <p className="section-eyebrow">Two families, one promise</p>
        <h2>With joyful hearts</h2>
        <div className="family-banner__names">
          <div><span>The family of</span><strong>Mr. &amp; Mrs. Daniel Ohani<br />Ihimire</strong></div>
          <div className="family-banner__and">&amp;</div>
          <div><span>The family of</span><strong>Late Mr. &amp; Mrs. Benson Erhunse Ediagbonya</strong></div>
        </div>
        <p>celebrate the marriage of</p>
        <h3>Omonzele <small>and</small> Ikponmwenosa</h3>
      </section>

      <section className="date-keepsake section" aria-labelledby="date-keepsake-title">
        <div className="date-keepsake__pearls" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, index) => <i key={index} />)}
        </div>
        <div className="date-keepsake__card" data-reveal>
          <span className="date-keepsake__corner date-keepsake__corner--one" aria-hidden="true" />
          <span className="date-keepsake__corner date-keepsake__corner--two" aria-hidden="true" />
          <p className="section-eyebrow">Save our date</p>
          <span className="date-keepsake__month">December</span>
          <strong>12</strong>
          <span className="date-keepsake__year">Saturday · 2026</span>
        </div>
        <div className="date-keepsake__copy" data-reveal>
          <p className="section-eyebrow">A date written in time</p>
          <h2 id="date-keepsake-title">A December day,<br />chosen for forever.</h2>
          <p>
            Save this day for love, laughter and the beginning of a beautiful new chapter.
            We cannot wait to share it with the people who have shaped our story.
          </p>
          <a className="text-button" href={CALENDAR_URL} target="_blank" rel="noreferrer">
            Add wedding to calendar <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <section className="details section" id="details">
        <div className="section-heading" data-reveal>
          <p className="section-eyebrow">The wedding</p>
          <h2>A day held close to our hearts</h2>
          <p>The day begins with a private white wedding ceremony for both families, followed by the wider celebration.</p>
        </div>
        <div className="details__cards">
          <article className="detail-card detail-card--private" data-reveal>
            <span className="detail-card__number">01</span>
            <p className="detail-card__label">Private family ceremony</p>
            <h3>Private White Ceremony</h3>
            <p>An intimate exchange of vows in the presence of the couple’s families.</p>
            <strong>Listed in the programme below</strong>
          </article>
          <article className="detail-card detail-card--feature" data-reveal>
            <span className="detail-card__number">02</span>
            <p className="detail-card__label">The celebration</p>
            <h3>Celebrate With Us</h3>
            <p>Find the confirmed venue, time, colours and helpful information for the celebration.</p>
            <a className="button button--burgundy" href="#faq">
              View guest information
            </a>
          </article>
          <article className="detail-card detail-card--palette" data-reveal>
            <span className="detail-card__number">03</span>
            <p className="detail-card__label">Dress palette</p>
            <h3>Rich, Warm &amp; Elegant</h3>
            <div className="colour-dots" aria-label="Burgundy, beige and olive green">
              <i /><i /><i />
            </div>
            <strong>Burgundy · Beige · Olive Green</strong>
            <span className="detail-card__note">The official colours of the day.</span>
          </article>
        </div>
      </section>

      <section className="reception-editorial" data-reveal>
        <div className="reception-editorial__image">
          <img src="/images/iom26-reception.png" alt="An elegant burgundy and ivory wedding reception setting" />
          <span className="reception-editorial__lace" aria-hidden="true" />
        </div>
        <div className="reception-editorial__copy">
          <p className="section-eyebrow">The celebration</p>
          <h2>A room dressed for<br />joyful hearts</h2>
          <p>Join us at Emi’s Event Center, INEC Road, Yenagoa, Bayelsa State. The celebration begins at 1:00 PM.</p>
          <div className="reception-editorial__actions">
            <a className="button button--burgundy" href={MAP_URL} target="_blank" rel="noreferrer">Get directions</a>
            <a className="text-button" href={CALENDAR_URL} target="_blank" rel="noreferrer">Add to calendar <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>

      <section className="programme" id="programme" data-reveal>
        <div className="programme__editorial">
          <span className="programme__flourish" aria-hidden="true">✦</span>
          <div className="programme__crest" aria-hidden="true"><span>I&amp;O</span></div>
          <p className="section-eyebrow">The reception programme</p>
          <h2>Order <em>of the</em> day</h2>
          <p className="programme__script">A celebration told in beautiful moments.</p>
          <div className="programme__information">
            <span>Saturday</span>
            <i aria-hidden="true" />
            <strong>12 December 2026</strong>
          </div>
          <div className="programme__downloads" aria-label="Download the reception programme">
            <a className="button button--ivory" href="/downloads/wedding-programme.png" download>
              Save programme image
            </a>
            <a className="button button--outline" href="/downloads/wedding-programme.pdf" download>
              Download programme PDF
            </a>
          </div>
        </div>
        <div className="programme__paper">
          <span className="programme__corner programme__corner--one" aria-hidden="true" />
          <span className="programme__corner programme__corner--two" aria-hidden="true" />
          <span className="programme__corner programme__corner--three" aria-hidden="true" />
          <span className="programme__corner programme__corner--four" aria-hidden="true" />
          <div className="programme__label-wrap">
            <span aria-hidden="true" />
            <p className="programme__label">The celebration unfolds</p>
            <span aria-hidden="true" />
          </div>
          <div className="programme__items">
            {orderOfDay.map((item, index) => (
              <article className={index === orderOfDay.length - 1 ? "programme__item--finale" : ""} key={`${item.title}-${index}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{item.title}</h3>
                  {item.note && <p>{item.note}</p>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="promise-letter section" data-reveal>
        <div className="promise-letter__lace" aria-hidden="true" />
        <article className="promise-letter__paper">
          <span className="promise-letter__seal" aria-hidden="true">I&amp;O</span>
          <p className="section-eyebrow">A promise we carry</p>
          <h2>To choose one another,<br />in every season.</h2>
          <p>
            May the home we build be filled with grace, laughter and a love that keeps choosing.
            May friendship remain at the heart of our marriage, and may every chapter bring us
            closer to the life we have prayed for.
          </p>
          <strong>Omonzele &amp; Ikponmwenosa</strong>
        </article>
        <div className="promise-letter__pearls" aria-hidden="true">
          {Array.from({ length: 22 }).map((_, index) => <i key={index} />)}
        </div>
      </section>

      <section className="moments section" id="moments">
        <div className="section-heading" data-reveal>
          <p className="section-eyebrow">Before forever</p>
          <h2>Our moments</h2>
          <p>A few glimpses of the friendship, laughter and love that brought us here.</p>
        </div>
        <div className="moments__editorial">
          {galleryImages.slice(0, 5).map((image, index) => (
            <button
              className={`moments__photo moments__photo--${index + 1}`}
              type="button"
              key={image.src}
              onClick={() => setActivePhoto(image)}
              data-reveal
              aria-label={`Open photograph ${index + 1}`}
            >
              <img src={image.src} alt={image.alt} />
              <span>View</span>
            </button>
          ))}
          <blockquote className="moments__quote" data-reveal>
            <span aria-hidden="true">“</span>
            In every lifetime, I would still choose you.
          </blockquote>
        </div>
        <div className="moments__more" data-reveal>
          <button
            className="button button--burgundy"
            type="button"
            onClick={() => {
              setGalleryPage(1);
              setModal("gallery");
            }}
          >
            View full gallery
          </button>
          <span>{galleryImages.length} photographs</span>
        </div>
      </section>

      <section className="voices">
        <article className="voices__person voices__person--groom">
          <div className="voices__photo">
            <img
              src="/images/iom26-groom-quote.jpg"
              alt="An intimate portrait of Ikponmwenosa with Omonzele"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = "/images/iom26-prewedding-03.jpg";
              }}
            />
          </div>
          <div className="voices__words" data-reveal>
            <p className="section-eyebrow">In his words</p>
            <blockquote>“In her, I found friendship, peace and a love that feels like home.”</blockquote>
            <p>Ikponmwenosa</p>
          </div>
        </article>
        <article className="voices__person voices__person--bride">
          <div className="voices__photo">
            <img
              src="/images/iom26-bride-quote.jpg"
              alt="An intimate portrait of Omonzele with Ikponmwenosa"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = "/images/iom26-prewedding-04.jpg";
              }}
            />
          </div>
          <div className="voices__words" data-reveal>
            <p className="section-eyebrow">In her words</p>
            <blockquote>“With him, love feels gentle, joyful and full of possibility.”</blockquote>
            <p>Omonzele</p>
          </div>
        </article>
      </section>

      <section className="wishes section" id="wishes">
        <div className="wishes__heading" data-reveal>
          <div>
            <p className="section-eyebrow">From your heart to ours</p>
            <h2 ref={wishesHeadingRef} tabIndex={-1}>Wedding wishes</h2>
            <p>Leave a prayer, memory or loving note for the couple as they begin forever.</p>
          </div>
          <button className="button button--burgundy" type="button" onClick={openWishModal}>
            Leave a wedding wish
          </button>
        </div>

        <div className="wishes__content" aria-live="polite">
          {wishesLoading ? (
            <div className="wishes__state"><span className="wishes__loader" /><p>Opening the book of wishes…</p></div>
          ) : wishesLoadError ? (
            <div className="wishes__state">
              <p role="alert">{wishesLoadError}</p>
              <button className="text-button" type="button" onClick={() => {
                setWishesLoading(true);
                setWishesRefresh((current) => current + 1);
              }}>
                Try again
              </button>
            </div>
          ) : visibleWishes.length === 0 ? (
            <div className="wishes__state wishes__state--empty" data-reveal>
              <span className="wishes__heart" aria-hidden="true">♡</span>
              <h3>Their book of wishes is waiting for its first message</h3>
              <p>Your words could be the beautiful beginning.</p>
              <button className="text-button" type="button" onClick={openWishModal}>Write the first wish <span>→</span></button>
            </div>
          ) : (
            <>
              <div className="wishes__grid">
                {visibleWishes.map((wish) => (
                  <article className="wish-card" key={wish.id} data-reveal>
                    <span className="wish-card__quote" aria-hidden="true">“</span>
                    <p>{wish.message}</p>
                    <footer>
                      <div className="wish-card__author">
                        <strong>{wish.name}</strong>
                        <time dateTime={wish.created_at}>{formatWishDate(wish.created_at)}</time>
                      </div>
                      {wish.reaction && (
                        <button
                          className="wish-card__like"
                          type="button"
                          aria-label={`Like wish from ${wish.name} (${wish.reaction.like_count})`}
                          aria-pressed={wish.reaction.liked}
                          disabled={!reactionId || pendingLikes[wish.id]}
                          onClick={() => toggleWishLike(wish)}
                        >
                          <span className="wish-card__like-icon" aria-hidden="true">
                            {wish.reaction.liked ? "♥" : "♡"}
                          </span>
                          {wish.reaction.like_count > 0 && (
                            <span className="wish-card__like-count" aria-hidden="true">
                              {wish.reaction.like_count}
                            </span>
                          )}
                        </button>
                      )}
                    </footer>
                  </article>
                ))}
              </div>
              {reactionError && <p className="wishes__notice" role="status">{reactionError}</p>}
              {wishesPageCount > 1 && (
                <nav className="wishes__pagination" aria-label="Wedding wishes pages">
                  <button
                    className="button button--outline-dark"
                    type="button"
                    disabled={wishesPage === 1 || Object.keys(pendingLikes).length > 0}
                    onClick={() => goToWishesPage(wishesPage - 1)}
                  >
                    Previous
                  </button>
                  <span>Page {wishesPage} of {wishesPageCount}</span>
                  <button
                    className="button button--outline-dark"
                    type="button"
                    disabled={wishesPage === wishesPageCount || Object.keys(pendingLikes).length > 0}
                    onClick={() => goToWishesPage(wishesPage + 1)}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </section>

      <section className="reservation-callout" data-reveal>
        <div>
          <p className="section-eyebrow">Plan your day</p>
          <h2>Everything you need, in one place</h2>
          <p>Find the venue, save the date and review helpful guest information before the celebration.</p>
        </div>
        <a className="button button--ivory" href="#faq">
          View guest information
        </a>
      </section>

      <section className="faq section" id="faq">
        <div className="faq__intro" data-reveal>
          <p className="section-eyebrow">Before the day</p>
          <h2>Everything you may wish to know</h2>
          <p>Helpful details for celebrating with Omonzele and Ikponmwenosa.</p>
          <div className="faq__quick-actions">
            <a className="button button--burgundy" href={MAP_URL} target="_blank" rel="noreferrer">Open directions</a>
            <a className="button button--outline-dark" href={CALENDAR_URL} target="_blank" rel="noreferrer">Add to calendar</a>
          </div>
        </div>
        <div className="faq__letter">
          <span className="faq__seal" aria-hidden="true">I&amp;O</span>
          <div className="faq__list">
            {faqItems.map((item, index) => {
              const isOpen = openFaq === index;

              return (
              <article className={`faq__item ${isOpen ? "is-open" : ""}`} key={item.question}>
                <button
                  className="faq__question"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {item.question}
                  <i aria-hidden="true" />
                </button>
                <div
                  className="faq__answer"
                  id={`faq-answer-${index}`}
                  hidden={!isOpen}
                >
                  <p>{item.answer}</p>
                  {item.action === "map" && <a href={MAP_URL} target="_blank" rel="noreferrer">View on Google Maps →</a>}
                </div>
              </article>
              );
            })}
          </div>
          <div className="faq__contacts">
            <p className="section-eyebrow">RSVP contacts</p>
            <a href="tel:+2348028509311">Omorede · 0802 850 9311</a>
            <a href="tel:+2347039784348">Aijohi · 0703 978 4348</a>
            <a href="tel:+2347032462632">Isoken · 0703 246 2632</a>
            <a href="tel:+2348026855713">Oke · 0802 685 5713</a>
          </div>
        </div>
      </section>

      <section className="memories section" id="memories">
        <div className="section-heading" data-reveal>
          <p className="section-eyebrow">After the celebration</p>
          <h2>Keep every beautiful moment</h2>
          <p>Two clear places to relive the day and share what you captured.</p>
        </div>
        <div className="memories__choices">
          <article className="memory-card memory-card--view" data-reveal>
            <span>01</span>
            <div><p className="section-eyebrow">For viewing</p><h3>Relive the celebration</h3><p>Find official photographs, videos and moments you may have missed.</p><a className="button button--ivory" href={MEMORIES_DRIVE_URL} target="_blank" rel="noreferrer">View wedding memories</a></div>
          </article>
          <article className="memory-card memory-card--upload" data-reveal>
            <span>02</span>
            <div><p className="section-eyebrow">For sharing</p><h3>Add what you captured</h3><p>Share your photographs and videos so everyone can enjoy the day through your eyes.</p><a className="button button--outline" href={MEMORIES_DRIVE_URL} target="_blank" rel="noreferrer">Upload photos &amp; videos</a><small>Google Drive access is required to upload files.</small></div>
          </article>
        </div>
      </section>

      <section className="vendors section" id="vendors">
        <div className="vendors__heading" data-reveal>
          <div>
            <p className="section-eyebrow">The people behind the celebration</p>
            <h2>Our wedding vendors</h2>
          </div>
          <p>Meet the creative partners bringing every detail of the celebration to life.</p>
        </div>
        <div className="vendors__grid">
          {vendors.map((vendor, index) => (
            <article className={`vendor-card${vendor.featured ? " vendor-card--featured" : ""}`} key={vendor.category} data-reveal>
              <span className="vendor-card__number">{String(index + 1).padStart(2, "0")}</span>
              <div className={`vendor-card__image${vendor.isLogo ? " vendor-card__image--logo" : ""}`}>
                <span aria-hidden="true">{vendor.initials}</span>
                {vendor.image && (
                  <img
                    src={vendor.image}
                    alt={`${vendor.category} by ${vendor.name}`}
                    onError={(event) => { event.currentTarget.style.display = "none"; }}
                  />
                )}
              </div>
              <p>{vendor.category}</p>
              <h3>{vendor.name}</h3>
              {(vendor.socials?.length > 0 || vendor.phone) && (
                <div className="vendor-card__socials">
                  {vendor.socials?.map((social) => (
                    <a className="vendor-card__handle" href={social.url} target="_blank" rel="noreferrer" key={social.label}>
                      {social.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                  {vendor.phone && (
                    <a
                      className="vendor-card__handle"
                      href={vendor.phone.url}
                      aria-label={`Call ${vendor.name} at ${vendor.phone.label}`}
                    >
                      {vendor.phone.label}
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <a className="footer__logo" href="#home">IOM<span>’26</span></a>
        <p>Two hearts. One promise. A lifetime of grace.</p>
        <small>Omonzele &amp; Ikponmwenosa · 12 December 2026</small>
      </footer>

      {modal === "story" && (
        <Modal
          label="Our story"
          title="The story that brought us here."
          onClose={closeModal}
          className="wedding-modal__card--story"
        >
          <div className="modal-story">
            <div className="modal-story__visual">
              <img src="/images/iom26-story.png" alt="An intimate moment between Omonzele and Ikponmwenosa" />
              <div>
                <span>IOM’26</span>
                <small>A friendship written with grace</small>
              </div>
            </div>
            <div
              className="modal-story__content"
              role="region"
              aria-labelledby="full-story-title"
              tabIndex={0}
            >
              <p className="section-eyebrow">Our story</p>
              <h2 id="full-story-title">The story that brought us here.</h2>

              <h3>I. WHERE IT ALL BEGAN</h3>
              <p>It all started with a simple “Hello” and gradually grew into a friendship.</p>
              <p>There was nothing attached to it, no strings, no expectations. At the time, we weren’t looking forward to anything beyond friendship. Sometimes we went months without talking, and that was perfectly fine.</p>
              <p>But as time went by, or rather, as God would have it, what started as a simple friendship gradually developed into a stronger bond.</p>
              <p>It was like a knot and a bow, just perfectly fitting into each other. Everything happened naturally. There was no struggle or force. We simply got along, and things just flowed. I honestly don’t think there was ever a point where we had to struggle to make things work.</p>

              <h3>II. TAKING IT TO THE NEXT LEVEL</h3>
              <p>As time went on, we began to realise that it wouldn’t be a bad idea to take things to the next level. And so, friendship gradually became a relationship.</p>
              <p>Sometimes, it can be difficult for friends to transition into a romantic relationship, but in our case, the friendship actually made things better. It gave us a foundation that helped us communicate more openly and understand each other better.</p>
              <p>Even when we have our banter and playful exchanges, nobody gets unnecessarily upset because we understand that it’s just two friends having fun with each other. That friendship made the relationship easier and more enjoyable.</p>

              <h3>III. DISTANCE, FAITH, AND MAKING IT HAPPEN</h3>
              <p>So, that was it. When I was travelling, I told her, “I’ll come back for you.”</p>
              <p>Of course, there were uncertainties. You know how travelling can be; sometimes, what you hope for isn’t necessarily what you get. There were no guarantees about how things would turn out, but the intention was always there, and so was the assurance.</p>
              <p>Even in the face of difficulties and uncertainties, we held on to the belief that things would work out. There were moments when we wondered, “Are we sure this is actually going to happen?” But even then, we never really doubted ourselves or what we believed we had together. We simply kept believing that it would happen.</p>
              <p>As we started this year, one of the things we discussed was our determination to make it happen. We told ourselves, “We are going to make this happen this year.”</p>
              <p>And so, we made conscious efforts towards achieving that. Even when obstacles came and we experienced a few ups and downs, we remained committed to the goal. We knew that, no matter what happened, we wanted to make it happen this year.</p>
              <p>And here we are today. It’s happening!</p>

              <p>On 12 December 2026, surrounded by God and the people they love, Omonzele and Ikponmwenosa will begin their favourite chapter yet.</p>
              <div className="modal-story__ending">
                <span>12 · 12 · 2026</span>
                <strong>Together, by grace, forever.</strong>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {modal === "gallery" && !activePhoto && (
        <Modal
          label="Before forever"
          title="Our pre-wedding gallery"
          onClose={closeModal}
          className="wedding-modal__card--gallery"
        >
          <div className="gallery-modal__grid">
            {visibleGalleryImages.map((image, index) => {
              const photoNumber = (galleryPage - 1) * GALLERY_PAGE_SIZE + index + 1;
              return (
                <article className="gallery-modal__item" key={image.src}>
                  <button type="button" onClick={() => setActivePhoto(image)} aria-label={`Open photograph ${photoNumber}`}>
                    <img src={image.src} alt={image.alt} />
                    <span>View photo</span>
                  </button>
                  <a href={image.src} download={`iom26-prewedding-${String(photoNumber).padStart(2, "0")}.jpg`}>
                    Download
                  </a>
                </article>
              );
            })}
          </div>
          <div className="gallery-modal__pagination" aria-label="Gallery pages">
            <button type="button" onClick={() => setGalleryPage((page) => Math.max(1, page - 1))} disabled={galleryPage === 1}>Previous</button>
            <span>Page {galleryPage} of {galleryPageCount}</span>
            <button type="button" onClick={() => setGalleryPage((page) => Math.min(galleryPageCount, page + 1))} disabled={galleryPage === galleryPageCount}>Next</button>
          </div>
        </Modal>
      )}

      {modal === "wish" && (
        <Modal
          label="Wedding wishes"
          title="Leave a note for the couple"
          onClose={closeModal}
          className="wedding-modal__card--wish"
          fitVisualViewport
        >
          {wishStatus === "success" ? (
            <div className="form-success" aria-live="polite">
              <span aria-hidden="true">✓</span><h3>Your wish has been posted</h3><p>Thank you for adding your words to their story.</p><button className="button button--burgundy" type="button" onClick={closeModal}>View the wishes</button>
            </div>
          ) : (
            <form className="wish-form" onSubmit={submitWish} noValidate>
              <p className="wish-form__intro">A few sincere words can become a memory the couple keeps forever.</p>
              <label>Your name<input type="text" value={wishName} onChange={(event) => setWishName(event.target.value)} maxLength="50" autoComplete="name" required /></label>
              <label>Your message<textarea value={wishMessage} onChange={(event) => setWishMessage(event.target.value)} rows="6" required /></label>
              <div className={`wish-form__count ${wishWordCount > MAX_WISH_WORDS ? "is-over" : ""}`}>
                <span>Minimum {MIN_WISH_WORDS} words</span><strong>{wishWordCount} / {MAX_WISH_WORDS} words</strong>
              </div>
              {wishError && <p className="wish-form__error" role="alert">{wishError}</p>}
              <button className="button button--burgundy" type="submit" disabled={wishStatus === "posting"}>{wishStatus === "posting" ? "Posting…" : "Post wish"}</button>
            </form>
          )}
        </Modal>
      )}

      {activePhoto && (
        <Modal label="Our moments" title="A glimpse of our story" onClose={closePhoto} className="wedding-modal__card--photo">
          <div className="lightbox">
            <button className="lightbox__arrow lightbox__arrow--previous" type="button" onClick={() => setActivePhoto(galleryImages[(activePhotoIndex - 1 + galleryImages.length) % galleryImages.length])} aria-label="Previous photograph">‹</button>
            <img className="lightbox-image" src={activePhoto.src} alt={activePhoto.alt} />
            <button className="lightbox__arrow lightbox__arrow--next" type="button" onClick={() => setActivePhoto(galleryImages[(activePhotoIndex + 1) % galleryImages.length])} aria-label="Next photograph">›</button>
            <div className="lightbox__footer">
              <span>{activePhotoIndex + 1} / {galleryImages.length}</span>
              <a className="button button--ivory" href={activePhoto.src} download={`iom26-prewedding-${String(activePhotoIndex + 1).padStart(2, "0")}.jpg`}>Download photograph</a>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}

export default LandingPage;

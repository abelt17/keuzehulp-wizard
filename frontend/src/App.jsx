import { useState, useEffect, useRef } from "react";
import "./App.css";

const API_BASE = "http://localhost/wizard%20keuzehulp/backend";
const LIMIT = 10;

const QUESTIONS = [
    {
        id: "skill",
        title: "Op welk platform wil je de website bouwen?",
        options: [
            { value: "WordPress", label: "WordPress" },
            { value: "Webflow",   label: "Webflow" },
            { value: "Shopify",   label: "Shopify" },
            { value: "Framer",    label: "Framer" },
            { value: "all",       label: "Geen voorkeur" },
        ],
    },
    {
        id: "budget",
        title: "Wat is je budget?",
        options: [
            { value: "lt5k", label: "Onder €5.000", desc: "Laat freelancers zien" },
            { value: "gt5k", label: "Boven €5.000", desc: "Laat agencies zien" },
        ],
    },
];

const EMPTY_ANSWERS = { skill: "", budget: "" };

export default function App() {
    const [step, setStep]             = useState(0);
    const [answers, setAnswers]       = useState(EMPTY_ANSWERS);
    const [companies, setCompanies]   = useState([]);
    const [total, setTotal]           = useState(0);
    const [offset, setOffset]         = useState(0);
    const [hasMore, setHasMore]       = useState(true);
    const [loading, setLoading]       = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    const sentinelRef   = useRef(null);
    const loadMoreRef   = useRef(null); // always points to latest loadMore fn

    // ── Fetch helper ──
    const fetchPage = (currentAnswers, currentOffset, append) => {
        if (append) setLoadingMore(true);
        else setLoading(true);

        const params = new URLSearchParams({
            skill:  currentAnswers.skill  || "",
            budget: currentAnswers.budget || "",
            offset: currentOffset,
            limit:  LIMIT,
        });

        fetch(`${API_BASE}/filterCompanies.php?${params}`)
            .then(res => res.json())
            .then(data => {
                setCompanies(prev => append ? [...prev, ...data.companies] : data.companies);
                setTotal(data.total);
                setOffset(currentOffset + data.companies.length);
                setHasMore(data.companies.length === LIMIT);
            })
            .finally(() => {
                setLoading(false);
                setLoadingMore(false);
            });
    };

    // Keep loadMoreRef current on every render so the observer never goes stale
    loadMoreRef.current = () => {
        if (!hasMore || loadingMore || loading) return;
        fetchPage(answers, offset, true);
    };

    // Initial load
    useEffect(() => {
        fetchPage(EMPTY_ANSWERS, 0, false);
    }, []);

    // IntersectionObserver — set up once, reads via ref
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel) return;
        const observer = new IntersectionObserver(
            entries => { if (entries[0].isIntersecting) loadMoreRef.current?.(); },
            { rootMargin: "200px" }
        );
        observer.observe(sentinel);
        return () => observer.disconnect();
    }, []);

    // ── Select answer ──
    const handleSelect = (q, value) => {
        const newAnswers = { ...answers, [q.id]: value };
        setAnswers(newAnswers);
        setOffset(0);
        fetchPage(newAnswers, 0, false);

        if (step < QUESTIONS.length - 1) {
            setTimeout(() => setStep(s => s + 1), 320);
        }
    };

    // ── Reset ──
    const handleReset = () => {
        setStep(0);
        setAnswers(EMPTY_ANSWERS);
        setOffset(0);
        fetchPage(EMPTY_ANSWERS, 0, false);
    };

    // ── Count label ──
    const countLabel = (() => {
        const { skill, budget } = answers;
        const s = skill && skill !== "all" ? `${skill} ` : "";
        if (budget === "lt5k") return `${total} ${s}freelancers`;
        if (budget === "gt5k") return `${total} ${s}agencies`;
        if (s)                 return `${total} ${s}specialisten`;
        return `${total} bureaus & freelancers`;
    })();

    const hasFilters = answers.skill !== "" || answers.budget !== "";

    return (
        <div className="app-layout">

            {/* ── LEFT PANEL ── */}
            <div className="left-panel">
                <div className="left-inner">
                    <header className="page-header">
                        <p className="header-label">Keuzehulp</p>
                        <h1 className="header-title">Vind de beste webdesigner voor jouw project</h1>
                        <p className="header-sub">Beantwoord de vragen en ontdek welke partij het beste bij jou past.</p>
                    </header>

                    <div className="slider-wrapper">
                        <div
                            className="questions-track"
                            style={{ transform: `translateX(-${step * 100}%)` }}
                        >
                            {QUESTIONS.map((q, qi) => (
                                <div key={q.id} className="question-slide">
                                    <div className="question-meta">
                                        <span className="q-number">Vraag {qi + 1} / {QUESTIONS.length}</span>
                                        <h2 className="q-title">{q.title}</h2>
                                    </div>
                                    <div className={`options ${q.options.length === 2 ? "options-col" : "options-grid"}`}>
                                        {q.options.map(opt => (
                                            <button
                                                key={opt.value}
                                                className={`option-btn${answers[q.id] === opt.value ? " selected" : ""}`}
                                                onClick={() => handleSelect(q, opt.value)}
                                            >
                                                <span className="option-label">{opt.label}</span>
                                                {opt.desc && <span className="option-desc">{opt.desc}</span>}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="progress-row">
                        <div className="progress-dots">
                            {QUESTIONS.map((_, i) => (
                                <button
                                    key={i}
                                    className={`dot${i === step ? " dot-active" : ""}${answers[QUESTIONS[i].id] !== "" ? " dot-done" : ""}`}
                                    onClick={() => setStep(i)}
                                    aria-label={`Ga naar vraag ${i + 1}`}
                                />
                            ))}
                        </div>
                        {step > 0 && (
                            <button className="btn-back" onClick={() => setStep(s => s - 1)}>← Vorige</button>
                        )}
                    </div>
                </div>
            </div>

            {/* ── RIGHT PANEL ── */}
            <div className="right-panel">
                <div className="right-header">
                    {loading
                        ? <span className="count-skeleton" />
                        : <h2 className="count-label">{countLabel}</h2>
                    }
                    {hasFilters && (
                        <button className="btn-reset" onClick={handleReset}>Filters wissen</button>
                    )}
                </div>

                <div className="company-list">
                    {loading && (
                        <>
                            <div className="card-skeleton" />
                            <div className="card-skeleton" />
                            <div className="card-skeleton" />
                        </>
                    )}

                    {!loading && companies.map(c => (
                        <div key={c.id} className="company-card">
                            <div className="card-top">
                                <div>
                                    <h3 className="card-name">{c.name}</h3>
                                    <span className="type-pill">{c.type}</span>
                                </div>
                                <span className="score-chip">{c.score} / 100</span>
                            </div>
                            <p className="card-desc">{c.description}</p>
                            <div className="tags">
                                {c.skills && <span className="tag">{c.skills}</span>}
                            </div>
                            <div className="card-footer">
                                {c.website && (
                                    <a
                                        className="card-link"
                                        href={c.website.startsWith("http") ? c.website : `https://${c.website}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Bekijk website →
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Infinite scroll trigger */}
                    <div ref={sentinelRef} className="sentinel" />

                    {loadingMore && (
                        <div className="load-more-spinner">
                            <div className="spinner" />
                        </div>
                    )}

                    {!hasMore && !loading && companies.length > 0 && (
                        <p className="list-end">Alle {total} resultaten geladen</p>
                    )}
                </div>
            </div>

        </div>
    );
}

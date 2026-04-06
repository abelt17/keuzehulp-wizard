import { useState } from "react";
import "./App.css";

const API_BASE = "http://localhost/wizard%20keuzehulp/backend";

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
            { value: "lt5k", label: "Onder €5.000", desc: "Freelancer aanbevolen" },
            { value: "gt5k", label: "Boven €5.000", desc: "Agency aanbevolen" },
        ],
    },
];

export default function App() {
    const [step, setStep]       = useState(0);
    const [answers, setAnswers] = useState({ skill: "", budget: "" });
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError]     = useState(false);

    const answeredCount = Object.values(answers).filter(v => v !== "").length;

    const handleSelect = (q, value) => {
        const newAnswers = { ...answers, [q.id]: value };
        setAnswers(newAnswers);

        if (step < QUESTIONS.length - 1) {
            setTimeout(() => setStep(s => s + 1), 320);
        } else {
            fetchResults(newAnswers);
        }
    };

    const fetchResults = (finalAnswers) => {
        setLoading(true);
        setError(false);
        setResults(null);
        const params = new URLSearchParams({
            skill:  finalAnswers.skill,
            budget: finalAnswers.budget,
        });
        fetch(`${API_BASE}/filterCompanies.php?${params}`)
            .then(res => res.json())
            .then(data => setResults(data))
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    };

    const handleReset = () => {
        setStep(0);
        setAnswers({ skill: "", budget: "" });
        setResults(null);
        setError(false);
    };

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
                            <button className="btn-back" onClick={() => setStep(s => s - 1)}>
                                ← Vorige
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ── RIGHT PANEL ── */}
            <div className="right-panel">
                {loading && (
                    <div className="panel-state">
                        <div className="spinner" />
                        <p className="panel-state-text">Resultaten laden…</p>
                    </div>
                )}

                {error && !loading && (
                    <div className="panel-state">
                        <p className="panel-state-text">Kon geen verbinding maken met de server.</p>
                        <button className="btn-secondary" onClick={handleReset}>Probeer opnieuw</button>
                    </div>
                )}

                {results && !loading && (
                    <Results data={results} onReset={handleReset} />
                )}

                {!results && !loading && !error && (
                    <div className="panel-state">
                        <div className="panel-progress-dots">
                            {QUESTIONS.map((_, i) => (
                                <div key={i} className={`panel-dot${answers[QUESTIONS[i].id] !== "" ? " panel-dot-done" : ""}`} />
                            ))}
                        </div>
                        <p className="panel-state-text">
                            {answeredCount === 0
                                ? "Beantwoord de vragen om je top 5 te zien"
                                : `Nog ${QUESTIONS.length - answeredCount} vraag${QUESTIONS.length - answeredCount !== 1 ? "en" : ""} te gaan…`}
                        </p>
                    </div>
                )}
            </div>

        </div>
    );
}

function Results({ data, onReset }) {
    const { companies, recommendedType } = data;
    const typeLabel = {
        freelancer: "een freelancer",
        agency:     "een agency",
    }[recommendedType] ?? "een specialist";

    return (
        <div className="results-inner">
            <div className="results-header">
                <div>
                    <h2 className="results-title">Jouw top 5</h2>
                    <p className="rec-notice">Op basis van je budget raden wij <strong>{typeLabel}</strong> aan.</p>
                </div>
                <button className="btn-secondary" onClick={onReset}>Opnieuw</button>
            </div>

            <div className="company-list">
                {companies.map((c, i) => (
                    <div key={c.id} className={`company-card${i === 0 ? " best-match" : ""}`}>
                        {i === 0 && <div className="best-badge">Beste match</div>}
                        <div className="card-top">
                            <div>
                                <h3 className="card-name">{c.name}</h3>
                                <span className="type-pill">{c.type}</span>
                            </div>
                        </div>
                        <p className="card-desc">{c.description}</p>
                        <div className="tags">
                            {c.skills && <span className="tag">{c.skills}</span>}
                            {c.projects && <span className="tag tag-service">{c.projects}</span>}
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
            </div>
        </div>
    );
}

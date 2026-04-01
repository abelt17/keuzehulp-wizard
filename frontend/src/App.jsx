import {useState, useRef} from "react";
import "./App.css";

const API_BASE = "http://localhost/wizard%20keuzehulp/backend";

const QUESTIONS = [
    {
        id: "skill",
        title: "Op welk platform wil je de website bouwen?",
        options: [
            {value: "WordPress", label: "WordPress"},
            {value: "Webflow",   label: "Webflow"},
            {value: "Shopify",   label: "Shopify"},
            {value: "Framer",    label: "Framer"},
            {value: "all",       label: "Geen voorkeur"},
        ],
    },
    {
        id: "budget",
        title: "Wat is je budget?",
        options: [
            {value: "lt5k", label: "Onder €5.000",  desc: "Freelancer aanbevolen"},
            {value: "gt5k", label: "Boven €5.000",  desc: "Agency aanbevolen"},
        ],
    },
];

const EMPTY = {skill: "", budget: ""};

function App() {
    const [answers, setAnswers]   = useState(EMPTY);
    const [results, setResults]   = useState(null);
    const [loading, setLoading]   = useState(false);
    const [error, setError]       = useState(false);
    const resultsRef              = useRef(null);

    const requiredFilled = QUESTIONS.every(q => answers[q.id] !== "");

    const toggle = (q, value) => setAnswers(prev => ({...prev, [q.id]: value}));

    const isSelected = (q, value) => answers[q.id] === value;

    const handleSubmit = () => {
        setLoading(true);
        setError(false);
        setResults(null);

        const params = new URLSearchParams({
            skill:  answers.skill,
            budget: answers.budget,
        });

        fetch(`${API_BASE}/filterCompanies.php?${params}`)
            .then(res => res.json())
            .then(data => {
                setResults(data);
                setTimeout(() => resultsRef.current?.scrollIntoView({behavior: "smooth"}), 50);
            })
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    };

    const handleReset = () => {
        setAnswers(EMPTY);
        setResults(null);
        window.scrollTo({top: 0, behavior: "smooth"});
    };

    return (
        <div className="page">
            <header className="page-header">
                <p className="header-label">Keuzehulp</p>
                <h1 className="header-title">Vind de beste webdesigner voor jouw project</h1>
                <p className="header-sub">Beantwoord de vragen hieronder en ontdek welke partij het beste bij jou past.</p>
            </header>

            <main className="form-section">
                {QUESTIONS.map((q, qi) => (
                    <div key={q.id} className="question-block">
                        <div className="question-meta">
                            <span className="q-number">{qi + 1}</span>
                            <h2 className="q-title">{q.title}</h2>
                        </div>
                        <div className={`options ${q.options.length === 2 ? "options-col" : "options-grid"}`}>
                            {q.options.map(opt => (
                                <button
                                    key={opt.value}
                                    className={`option-btn${isSelected(q, opt.value) ? " selected" : ""}`}
                                    onClick={() => toggle(q, opt.value)}
                                >
                                    <span className="option-label">{opt.label}</span>
                                    {opt.desc && <span className="option-desc">{opt.desc}</span>}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}

                <div className="submit-row">
                    <button
                        className="btn-primary"
                        onClick={handleSubmit}
                        disabled={!requiredFilled || loading}
                    >
                        {loading ? "Laden..." : "Bekijk resultaten"}
                    </button>
                    {!requiredFilled && (
                        <p className="submit-hint">Beantwoord alle vragen om verder te gaan.</p>
                    )}
                    {error && (
                        <p className="submit-error">Kon geen verbinding maken met de server.</p>
                    )}
                </div>
            </main>

            {results && (
                <section className="results-section" ref={resultsRef}>
                    <Results data={results} onReset={handleReset}/>
                </section>
            )}
        </div>
    );
}

function Results({data, onReset}) {
    const {companies, recommendedType} = data;

    const typeLabel = {
        freelancer: "een freelancer",
        agency:     "een agency",
    }[recommendedType] ?? "een specialist";

    return (
        <>
            <div className="results-header">
                <div>
                    <h2 className="results-title">Jouw resultaten</h2>
                    <p className="rec-notice">Op basis van jouw budget raden wij <strong>{typeLabel}</strong> aan.</p>
                </div>
                <button className="btn-secondary" onClick={onReset}>Opnieuw beginnen</button>
            </div>

            <div className="company-grid">
                {companies.map((c, i) => (
                    <div key={c.id} className={`company-card${i === 0 ? " best-match" : ""}`}>
                        {i === 0 && <div className="best-badge">Beste match</div>}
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
                            {c.projects && (
                                <span className="tag tag-service">{c.projects}</span>
                            )}
                        </div>
                        <div className="card-footer">
                            {c.website && (
                                <a
                                    className="card-link"
                                    href={c.website.startsWith('http') ? c.website : `https://${c.website}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Bekijk website
                                </a>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}

export default App;

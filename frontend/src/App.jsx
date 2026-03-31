import {useState, useEffect, useRef} from "react";
import "./App.css";

const API_BASE = "http://localhost/wizard%20keuzehulp/backend";

const QUESTIONS = [
    {
        id: "website type",
        title: "Welk type website wil je laten maken?",
        multiple: false,
        options: [
            {value: "bedrijfswebsite", label: "Bedrijfswebsite"},
            {value: "webshop", label: "Webshop"},
            {value: "portfolio", label: "Portfolio"},
            {value: "maatwerk", label: "Maatwerk platform"},
        ],
    },
    {
        id: "budget",
        title: "Wat is je budget?",
        multiple: false,
        options: [
            {value: "lt1000", label: "< €1.000"},
            {value: "1k-5k", label: "€1.000 – €5.000"},
            {value: "5k-10k", label: "€5.000 – €10.000"},
            {value: "gt10k", label: "> €10.000"},
        ],
    },
    {
        id: "project grote",
        title: "Hoe groot is je project?",
        multiple: false,
        options: [
            {value: "klein", label: "Klein"},
            {value: "middel", label: "Middel"},
            {value: "groot", label: "Groot"},
        ],
    },
    {
        id: "complexiteit",
        title: "Hoe complex is je project?",
        multiple: false,
        options: [
            {value: "simpel", label: "Simpel", desc: "Standaard website"},
            {value: "gemiddeld", label: "Gemiddeld"},
            {value: "complex", label: "Complex", desc: "Maatwerk functionaliteiten"},
        ],
    },
    {
        id: "services",
        title: "Welke extra wensen heb je?",
        multiple: true,
        options: [
            {value: "seo", label: "SEO inbegrepen"},
            {value: "design", label: "Design focus"},
            {value: "snelle_oplevering", label: "Snelle oplevering"},
            {value: "onderhoud", label: "Onderhoud & support"},
        ],
    },
    {
        id: "doelgroep",
        title: "Voor welke doelgroep is de website?",
        multiple: false,
        options: [
            {value: "kleine_bedrijven", label: "Kleine bedrijven"},
            {value: "startups", label: "Startups"},
            {value: "ecommerce", label: "E-commerce"},
            {value: "corporate", label: "Corporate"},
            {value: "", label: "geen bepaalde doelgroep"},
        ],
    },
];

const EMPTY = {
    websiteType: "",
    budget: "",
    projectSize: "",
    complexity: "",
    services: [],
    targetAudience: "",
};

function App() {
    const [answers, setAnswers] = useState(EMPTY);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const resultsRef = useRef(null);

    const requiredFilled = QUESTIONS
        .filter(q => !q.multiple)
        .every(q => answers[q.id] !== "");
    const toggle = (q, value) => {
        if (q.multiple) {
            setAnswers(prev => {
                const arr = prev.services;
                return {
                    ...prev,
                    services: arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value],
                };
            });
        } else {
            setAnswers(prev => ({...prev, [q.id]: value}));
        }
    };

    const isSelected = (q, value) =>
        q.multiple ? answers.services.includes(value) : answers[q.id] === value;

    const handleSubmit = () => {
        setLoading(true);
        setError(false);
        setResults(null);

        const params = new URLSearchParams({
            websiteType: answers.websiteType,
            budget: answers.budget,
            projectSize: answers.projectSize,
            complexity: answers.complexity,
            services: answers.services.join(","),
            targetAudience: answers.targetAudience,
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
                <p className="header-sub">Beantwoord de vragen hieronder en ontdek welke partij het beste bij jou
                    past.</p>
            </header>

            <main className="form-section">
                {QUESTIONS.map((q, qi) => (
                    <div key={q.id} className="question-block">
                        <div className="question-meta">
                            <span className="q-number">{qi + 1}</span>
                            <h2 className="q-title">{q.title}</h2>
                            {q.multiple && <p className="q-hint">Meerdere keuzes mogelijk</p>}
                        </div>
                        <div className={`options ${q.options.length === 3 ? "options-col" : "options-grid"}`}>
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
                        <p className="submit-hint">Beantwoord alle verplichte vragen om verder te gaan.</p>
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
        agency: "een agency",
        both: "zowel een freelancer als een agency",
    }[recommendedType];

    return (
        <>
            <div className="results-header">
                <div>
                    <h2 className="results-title">Jouw resultaten</h2>
                    <p className="rec-notice">Op basis van jouw antwoorden raden wij <strong>{typeLabel}</strong> aan.
                    </p>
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
                            <span className="score-chip">{c.score}pt</span>
                        </div>
                        <p className="card-desc">{c.description}</p>
                        <div className="tags">
                            {c.specializations.map(s => (
                                <span key={s} className="tag">{s.replace(/_/g, " ")}</span>
                            ))}
                            {c.services.map(s => (
                                <span key={s} className="tag tag-service">{s.replace(/_/g, " ")}</span>
                            ))}
                        </div>
                        <div className="card-footer">
                            <span className="price">{c.price_indication}</span>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}

export default App;

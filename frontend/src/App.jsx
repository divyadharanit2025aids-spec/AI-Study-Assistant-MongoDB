
import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Upload,
  FileText,
  ClipboardList,
  MessageCircle,
  GraduationCap,
  Leaf,
  Sparkles,
  Trash2,
  CheckCircle2,
  Send,
  Menu,
  X
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const saved = () => {
  try {
    return JSON.parse(localStorage.getItem('sn-notes') || '[]');
  } catch {
    return [];
  }
};

export default function App() {
  const [tab, T] = useState('Dashboard');
  const [mobile, M] = useState(false);
  const [health, H] = useState('checking');
  const [material, S] = useState('');
  const [filename, F] = useState('');
  const [err, E] = useState('');
  const [loading, L] = useState(false);
  const [title, ST] = useState('');
  const [notes, N] = useState(saved);
  const [generated, G] = useState('');
  const [question, Q] = useState('');
  const [answer, A] = useState('');
  const [quiz, Z] = useState([]);
  const [choices, C] = useState({});
  const [score, SC] = useState(null);

  const [scores, SS] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sn-scores') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    fetch(API + '/api/health')
      .then(res => {
        if (!res.ok) throw new Error('API unavailable');
        return res.json();
      })
      .then(data => H(data.mode))
      .catch(() => H('offline'));
  }, []);

  useEffect(() => {
    localStorage.setItem('sn-notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('sn-scores', JSON.stringify(scores));
  }, [scores]);

  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    L(true);
    E('');

    const formData = new FormData();
    formData.append('material', file);

    try {
      const res = await fetch(API + '/api/materials/upload', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      S(data.text);
      F(data.filename);
      Z([]);
      C({});
      SC(null);
      A('');
      G('');
      T('Dashboard');
    } catch (error) {
      E(error.message);
    } finally {
      L(false);
      e.target.value = '';
    }
  }

  async function post(path, body) {
    const res = await fetch(API + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Request failed');
    }

    return data;
  }

  async function createNote(e) {
    e.preventDefault();

    L(true);
    E('');
    G('');

    try {
      const data = await post('/api/study/notes', {
        topic: title,
        material
      });

      G(data.notes);

      N(previous => [
        {
          id: Date.now(),
          title,
          content: data.notes,
          source: filename
        },
        ...previous
      ]);

      ST('');
    } catch (error) {
      E(error.message);
    } finally {
      L(false);
    }
  }

  async function ask(e) {
    e.preventDefault();

    L(true);
    E('');
    A('');

    try {
      const data = await post('/api/assistant/chat', {
        question,
        material
      });

      A(data.answer);
    } catch (error) {
      E(error.message);
    } finally {
      L(false);
    }
  }

  async function makeQuiz() {
    L(true);
    E('');
    Z([]);
    C({});
    SC(null);

    try {
      const data = await post('/api/study/quiz', {
        material
      });

      Z(data.questions || []);
    } catch (error) {
      E(error.message);
    } finally {
      L(false);
    }
  }

  function submit() {
    const total = quiz.reduce(
      (count, item, index) =>
        count + (choices[index] === item.answer ? 1 : 0),
      0
    );

    SC(total);

    SS(previous => [
      {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        score: total,
        total: quiz.length,
        source: filename
      },
      ...previous
    ]);
  }

  const nav = [
    ['Dashboard', BookOpen],
    ['Organise Notes', FileText],
    ['Quiz Maker', ClipboardList],
    ['Ask AI', MessageCircle],
    ['Score Tracker', GraduationCap]
  ];

  return (
    <div className="app">

      <aside className={'side ' + (mobile ? 'show' : '')}>
        <div className="brand">
          <Leaf /> StudyNest<span>.</span>
          <button
            onClick={() => M(false)}
            className="close"
          >
            <X />
          </button>
        </div>

        <small className="label">STUDY SPACE</small>

        {nav.map(([name, Icon]) => (
          <button
            key={name}
            className={'nav ' + (tab === name ? 'active' : '')}
            onClick={() => {
              T(name);
              M(false);
            }}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}

        <div className="tip">
          <Sparkles />
          <b>Learn from your own material.</b>
          <p>
            Upload once. Revise, practise and ask questions from it.
          </p>
        </div>
      </aside>

      {mobile && (
        <div
          className="shade"
          onClick={() => M(false)}
        />
      )}

      <main>
        <header>
          <button
            className="hamb"
            onClick={() => M(true)}
          >
            <Menu />
          </button>

          <span>
            Study space / <b>{tab}</b>
          </span>

          <small className="mode">
            ● {
              health === 'live-ai'
                ? 'AI connected'
                : health === 'offline'
                  ? 'API offline'
                  : 'Demo mode'
            }
          </small>
        </header>

        <div className="content">

          {tab === 'Dashboard' && (
            <>
              <div className="hero">
                <div>
                  <small className="label">
                    YOUR MATERIAL. YOUR LEARNING.
                  </small>

                  <h1>
                    Make every study<br />
                    <em>session count.</em>
                  </h1>

                  <p>
                    Upload your notes and turn them into organised
                    revision, quizzes and answers.
                  </p>
                </div>

                <div className="heroicon">
                  <BookOpen size={54} />
                </div>
              </div>

              <div className="upload">
                <Upload />

                <div>
                  <b>{filename || 'Start with your study material'}</b>
                  <p>
                    {material
                      ? `${material.length.toLocaleString()} characters ready`
                      : 'Upload a text-based PDF, TXT or MD file (max 10 MB).'}
                  </p>
                </div>

                <label className="btn">
                  {loading
                    ? 'Uploading…'
                    : material
                      ? 'Replace file'
                      : 'Upload material'}

                  <input
                    type="file"
                    accept=".pdf,.txt,.md"
                    onChange={upload}
                  />
                </label>
              </div>

              {material && (
                <p className="success">
                  <CheckCircle2 size={15} />
                  Material loaded. All study tools use this document.
                </p>
              )}

              {err && <p className="error">{err}</p>}

              <h2>What would you like to do?</h2>

              <div className="tiles">
                {[
                  ['Organise Notes', 'Create and save revision notes.', FileText],
                  ['Quiz Maker', 'Generate questions from your material.', ClipboardList],
                  ['Ask AI', 'Get answers grounded in your document.', MessageCircle],
                  ['Score Tracker', 'Review your quiz performance.', GraduationCap]
                ].map(([name, description, Icon]) => (
                  <button
                    key={name}
                    onClick={() => T(name)}
                  >
                    <Icon />
                    <h3>{name}</h3>
                    <p>{description}</p>
                    <b>Open tool ↗</b>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'Organise Notes' && (
            <>
              <Heading
                title="Notes, neatly organised."
                sub="Generate and save revision notes using your uploaded study material."
              />

              <div className="panel">
                <form onSubmit={createNote}>
                  <label>NOTE TITLE</label>

                  <input
                    value={title}
                    onChange={e => ST(e.target.value)}
                    placeholder="e.g. Unit 1 — Introduction to AI"
                  />

                  <button
                    className="btn"
                    disabled={!material || !title.trim() || loading}
                  >
                    {loading ? 'Creating…' : 'Generate & save note'}
                  </button>
                </form>
              </div>

              {err && <p className="error">{err}</p>}

              {generated && (
                <pre className="output">{generated}</pre>
              )}

              <h2>Saved notes ({notes.length})</h2>

              {notes.map(note => (
                <div className="saved" key={note.id}>
                  <div>
                    <b>{note.title}</b>
                    <small>{note.source}</small>

                    <details>
                      <summary>View note</summary>
                      <pre>{note.content}</pre>
                    </details>
                  </div>

                  <button
                    onClick={() =>
                      N(previous =>
                        previous.filter(item => item.id !== note.id)
                      )
                    }
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
            </>
          )}

          {tab === 'Quiz Maker' && (
            <>
              <Heading
                title="Your material. Your quiz."
                sub="Create multiple-choice questions directly from your uploaded study content and track your result."
              />

              <div className="panel row">
                <div>
                  <b>{filename || 'No material uploaded'}</b>
                  <p>
                    Questions are generated from the uploaded document only.
                  </p>
                </div>

                <button
                  className="btn"
                  disabled={!material || loading}
                  onClick={makeQuiz}
                >
                  {loading ? 'Generating…' : 'Generate quiz'}
                </button>
              </div>

              {err && <p className="error">{err}</p>}

              {quiz.map((item, index) => (
                <div className="question" key={index}>
                  <small>QUESTION {index + 1}</small>
                  <h3>{item.question}</h3>

                  <div className="options">
                    {item.options.map((option, optionIndex) => (
                      <button
                        key={optionIndex}
                        disabled={score !== null}
                        className={
                          (choices[index] === optionIndex ? 'picked ' : '') +
                          (score !== null && item.answer === optionIndex ? 'correct ' : '') +
                          (score !== null &&
                          choices[index] === optionIndex &&
                          optionIndex !== item.answer
                            ? 'wrong'
                            : '')
                        }
                        onClick={() =>
                          C(previous => ({
                            ...previous,
                            [index]: optionIndex
                          }))
                        }
                      >
                        {String.fromCharCode(65 + optionIndex)}. {option}
                      </button>
                    ))}
                  </div>

                  {score !== null && (
                    <p>{item.explanation}</p>
                  )}
                </div>
              ))}

              {quiz.length > 0 && (
                <div className="submit">
                  {score === null ? (
                    <button
                      className="btn"
                      disabled={
                        Object.keys(choices).length !== quiz.length
                      }
                      onClick={submit}
                    >
                      Submit answers & save score
                    </button>
                  ) : (
                    <b>Your score: {score}/{quiz.length}</b>
                  )}
                </div>
              )}
            </>
          )}

          {tab === 'Ask AI' && (
            <>
              <Heading
                title="Ask questions from your notes."
                sub="Answers are based only on your uploaded study material. If the answer is absent, the assistant will say so."
              />

              <div className="source">
                📖 {filename || 'Upload material from Dashboard first'}
              </div>

              <div className="panel">
                <form onSubmit={ask}>
                  <label>YOUR QUESTION</label>

                  <textarea
                    value={question}
                    onChange={e => Q(e.target.value)}
                    placeholder="Ask a question about your uploaded material…"
                  />

                  <button
                    className="btn"
                    disabled={!material || !question.trim() || loading}
                  >
                    {loading ? 'Thinking…' : 'Ask from material'}
                    <Send size={15} />
                  </button>
                </form>
              </div>

              {err && <p className="error">{err}</p>}

              {answer && (
                <div className="output">
                  <b>ANSWER FROM YOUR STUDY MATERIAL</b>
                  <p>{answer}</p>
                </div>
              )}
            </>
          )}

          {tab === 'Score Tracker' && (
            <>
              <Heading
                title="Every attempt counts."
                sub="Your quiz scores are saved in this browser so you can track your progress."
              />

              <div className="stats">
                <div>
                  <small>QUIZZES COMPLETED</small>
                  <b>{scores.length}</b>
                </div>

                <div>
                  <small>AVERAGE SCORE</small>
                  <b>
                    {scores.length
                      ? Math.round(
                          scores.reduce(
                            (total, item) => total + item.score / item.total * 100,
                            0
                          ) / scores.length
                        ) + '%'
                      : '—'}
                  </b>
                </div>

                <div>
                  <small>BEST SCORE</small>
                  <b>
                    {scores.length
                      ? Math.max(
                          ...scores.map(item =>
                            Math.round(item.score / item.total * 100)
                          )
                        ) + '%'
                      : '—'}
                  </b>
                </div>
              </div>

              <h2>Quiz history</h2>

              {scores.map(item => (
                <div className="saved" key={item.id}>
                  <div>
                    <b>{item.source || 'Study quiz'}</b>
                    <small>{item.date}</small>
                  </div>

                  <strong>
                    {item.score}/{item.total} · {
                      Math.round(item.score / item.total * 100)
                    }%
                  </strong>
                </div>
              ))}
            </>
          )}

        </div>

        <footer>
          <b>StudyNest.</b>
          <span>Learn from what you have. Grow with what you learn. 🌱</span>
        </footer>
      </main>
    </div>
  );
}

function Heading({ title, sub }) {
  return (
    <div className="heading">
      <small className="label">STUDY SMARTER</small>
      <h1>{title}</h1>
      <p>{sub}</p>
    </div>
  );
}

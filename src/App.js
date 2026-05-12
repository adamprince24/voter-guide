import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { generateGuide } from './utils/generateGuide';
import './App.css';

function App() {
  const [city, setCity] = useState('');
  const [guide, setGuide] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!city.trim()) return;
    setLoading(true);
    setGuide('');
    setError('');
    try {
      const result = await generateGuide(city);
      setGuide(result);
    } catch (err) {
      console.error('generateGuide failed:', err);
      setError(`Failed to generate guide: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Local Election Voter Guide</h1>
      </header>
      <main>
        <div className="input-section">
          <input
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            disabled={loading}
          />
          <button onClick={handleGenerate} disabled={loading}>
            {loading ? 'Generating...' : 'Generate Guide'}
          </button>
        </div>
        {loading && <p className="loading">Generating your voter guide, please wait...</p>}
        {error && <p className="error">{error}</p>}
        {guide && (
          <div className="guide-output">
            <h2>Voter Guide for {city}</h2>
            <div className="disclaimer">
              ⚠️ This guide may not list all candidates. It is based on publicly available online information and may miss candidates with limited media coverage. For a complete list of candidates on your ballot, visit your official city or county elections website.
            </div>
            <ReactMarkdown>{guide}</ReactMarkdown>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

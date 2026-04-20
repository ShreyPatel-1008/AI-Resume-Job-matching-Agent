import { useState } from "react";
import UploadResume from "./components/UploadResume";
import JobInput from "./components/JobInput";
import Results from "./components/Results";

const API_BASE = "http://localhost:5000/api";

function App() {
  const [resumeText, setResumeText] = useState("");
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResumeUploaded = (text) => {
    setResumeText(text);
    setResumeUploaded(true);
    setError("");
    setResults(null);
  };

  const handleAnalyze = async (jobUrl) => {
    if (!resumeText) {
      setError("Please upload your resume first.");
      return;
    }

    setLoading(true);
    setError("");
    setResults(null);

    try {
      const response = await fetch(`${API_BASE}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jobUrl })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze resume.");
      }

      setResults(data);
    } catch (requestError) {
      setError(requestError.message || "AI analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="text-center">
          <h1 className="text-3xl font-bold text-slate-900">AI Resume Job Matcher</h1>
          <p className="mt-2 text-slate-600">
            Upload your resume, paste a job link, and get ATS-focused insights.
          </p>
        </header>

        <div className="rounded-xl bg-white p-6 shadow-md space-y-6">
          <UploadResume onUploaded={handleResumeUploaded} apiBase={API_BASE} />
          {resumeUploaded && (
            <p className="rounded-md bg-emerald-50 px-4 py-2 text-emerald-700">
              Resume uploaded ✓
            </p>
          )}
          <JobInput onAnalyze={handleAnalyze} loading={loading} />
          {error && <p className="rounded-md bg-red-50 px-4 py-2 text-red-700">{error}</p>}
        </div>

        {loading && (
          <div className="rounded-xl bg-white p-10 shadow-md text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
            <p className="mt-4 text-slate-600">Analyzing with AI...</p>
          </div>
        )}

        {results && <Results data={results} />}
      </div>
    </div>
  );
}

export default App;

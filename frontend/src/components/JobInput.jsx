import { useState } from "react";

function JobInput({ onAnalyze, loading }) {
  const [jobUrl, setJobUrl] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!jobUrl.trim()) {
      return;
    }
    onAnalyze(jobUrl.trim());
  };

  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-900">Step 2: Paste Job URL</h2>
      <form className="mt-3 flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
        <input
          type="url"
          value={jobUrl}
          onChange={(e) => setJobUrl(e.target.value)}
          placeholder="https://company.com/careers/job-123"
          className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </form>
    </section>
  );
}

export default JobInput;

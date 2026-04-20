function SkillBadge({ skill, color }) {
  const classes =
    color === "green"
      ? "bg-emerald-100 text-emerald-800"
      : "bg-red-100 text-red-800";
  return <span className={`rounded-full px-3 py-1 text-sm font-medium ${classes}`}>{skill}</span>;
}

function CircularProgress({ value }) {
  const score = Number.isFinite(Number(value)) ? Math.max(0, Math.min(100, Number(value))) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width="140" height="140" className="-rotate-90">
        <circle cx="70" cy="70" r={radius} stroke="#e2e8f0" strokeWidth="12" fill="none" />
        <circle
          cx="70"
          cy="70"
          r={radius}
          stroke="#2563eb"
          strokeWidth="12"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <p className="-mt-20 text-3xl font-bold text-slate-900">{score}%</p>
      <p className="mt-10 text-slate-600">Match Score</p>
    </div>
  );
}

function Results({ data }) {
  const {
    matchScore = 0,
    matchedSkills = [],
    missingSkills = [],
    coverLetter = "",
    improvements = [],
    atsTips = []
  } = data;

  const copyCoverLetter = async () => {
    await navigator.clipboard.writeText(coverLetter);
    alert("Cover letter copied!");
  };

  const downloadCoverLetter = () => {
    const blob = new Blob([coverLetter], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "cover-letter.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6 rounded-xl bg-white p-6 shadow-md">
      <h2 className="text-xl font-semibold text-slate-900">Step 3: Results</h2>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 p-4">
          <CircularProgress value={matchScore} />
        </div>

        <div className="rounded-lg border border-slate-200 p-4">
          <h3 className="text-lg font-medium text-slate-900">Matched Skills</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {matchedSkills.length ? matchedSkills.map((skill) => <SkillBadge key={skill} skill={skill} color="green" />) : <p className="text-slate-500">No matched skills found.</p>}
          </div>

          <h3 className="mt-5 text-lg font-medium text-slate-900">Missing Skills</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {missingSkills.length ? missingSkills.map((skill) => <SkillBadge key={skill} skill={skill} color="red" />) : <p className="text-slate-500">No missing skills.</p>}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-medium text-slate-900">Cover Letter</h3>
          <div className="flex gap-2">
            <button onClick={copyCoverLetter} className="rounded-md bg-slate-800 px-3 py-1.5 text-sm text-white">
              Copy
            </button>
            <button
              onClick={downloadCoverLetter}
              className="rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white"
            >
              Download .txt
            </button>
          </div>
        </div>
        <textarea
          readOnly
          value={coverLetter}
          className="h-56 w-full rounded-md border border-slate-300 p-3 text-sm text-slate-700"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 p-4">
          <h3 className="text-lg font-medium text-slate-900">Improvements</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-700">
            {improvements.length ? improvements.map((tip, idx) => <li key={`${tip}-${idx}`}>{tip}</li>) : <li>No suggestions returned.</li>}
          </ol>
        </div>

        <div className="rounded-lg border border-slate-200 p-4">
          <h3 className="text-lg font-medium text-slate-900">ATS Tips</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
            {atsTips.length ? atsTips.map((tip, idx) => <li key={`${tip}-${idx}`}>{tip}</li>) : <li>No ATS tips returned.</li>}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Results;

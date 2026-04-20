import { useState } from "react";

function UploadResume({ onUploaded, apiBase }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("resume", file);
    setUploading(true);

    try {
      const response = await fetch(`${apiBase}/upload`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Upload failed.");
      }

      onUploaded(data.text || "");
    } catch (error) {
      alert(error.message || "Failed to upload resume.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-900">Step 1: Upload Resume (PDF)</h2>
      <label className="mt-3 flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-slate-600 hover:bg-slate-100">
        <input type="file" accept="application/pdf" className="hidden" onChange={handleFileChange} />
        {uploading ? "Uploading..." : "Click to upload your resume PDF"}
      </label>
    </section>
  );
}

export default UploadResume;

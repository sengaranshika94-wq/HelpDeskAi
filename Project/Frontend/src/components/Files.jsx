import { Paperclip } from "lucide-react";
import { useState } from "react";

export function FilePicker({ file, onChange }) {
  const [error, setError] = useState("");
  async function choose(event) {
    const selected = event.target.files[0];
    event.target.value = "";
    if (!selected) return;
    if (selected.size > 2097152 || !selected.size || !/\.(png|jpe?g|pdf|txt)$/i.test(selected.name)) {
      setError("Choose a PNG, JPG, PDF or TXT file up to 2 MB.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => onChange({ name: selected.name, data: reader.result.split(",")[1] });
    reader.onerror = () => setError("Could not read this file.");
    reader.readAsDataURL(selected);
  }
  return <div className="flex flex-wrap items-center gap-2 text-xs">
    <label className="cursor-pointer flex items-center gap-2 rounded-lg app-card-soft px-3 py-2 focus-within:ring-2">
      <Paperclip size={14}/> Attach file
      <input className="sr-only" type="file" accept=".png,.jpg,.jpeg,.txt,.pdf" onChange={choose} />
    </label>
    {file && <button className="truncate max-w-48" type="button" onClick={() => onChange(null)}>Remove {file.name} ×</button>}
    {error && <span role="alert">{error}</span>}
  </div>;
}

export function Download({ file }) {
  if (!file?.data) return null;
  return <a className="block text-xs underline mt-1 break-all" download={file.name}
    href={"data:application/octet-stream;base64," + file.data}>Download {file.name}</a>;
}

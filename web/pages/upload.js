import { useState } from "react";
import axios from "axios";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [userId, setUserId] = useState("");
  const [resp, setResp] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Choose file");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("userId", userId);
    const r = await axios.post("/api/upload/csv", fd);
    setResp(r.data);
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold">Upload CSV</h2>
      <form onSubmit={onSubmit} className="mt-4">
        <label className="block">User ID (from Notion connect):</label>
        <input className="border px-2 py-1" value={userId} onChange={(e)=>setUserId(e.target.value)} />
        <input type="file" onChange={(e)=>setFile(e.target.files[0])} className="block mt-2" />
        <button className="mt-3 bg-green-600 text-white px-4 py-2 rounded">Upload</button>
      </form>
      {resp && <pre className="mt-4">{JSON.stringify(resp, null, 2)}</pre>}
    </div>
  );
}

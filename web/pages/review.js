import useSWR from "swr";
import axios from "axios";
import { useState } from "react";
const fetcher = (url) => axios.get(url).then(r=>r.data);

export default function Review() {
  const [userId, setUserId] = useState("");
  const { data } = useSWR(userId ? `/api/review/pending/${userId}` : null, fetcher);

  const approve = async (id) => {
    await axios.post(`/api/review/approve/${id}`);
    alert("Approved");
  };

  const reject = async (id) => {
    await axios.post(`/api/review/reject/${id}`);
    alert("Rejected");
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold">Review Queue</h2>
      <div className="mt-4">
        <label>User ID:</label>
        <input className="border px-2 py-1 ml-2" value={userId} onChange={(e)=>setUserId(e.target.value)} />
      </div>
      <div className="mt-4">
        {data ? data.map(tx => (
          <div key={tx.id} className="border p-3 mb-2">
            <div><strong>{tx.merchant}</strong> — ₹{tx.amount} on {new Date(tx.date).toLocaleDateString()}</div>
            <div className="mt-2">
              <button onClick={()=>approve(tx.id)} className="mr-2 bg-blue-600 text-white px-3 py-1 rounded">Approve</button>
              <button onClick={()=>reject(tx.id)} className="bg-gray-400 text-white px-3 py-1 rounded">Reject</button>
            </div>
          </div>
        )) : <p>No data</p>}
      </div>
    </div>
  );
}

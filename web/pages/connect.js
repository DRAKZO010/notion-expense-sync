import React from "react";

export default function Connect() {
  const onConnect = () => {
    window.location.href = "/api/notion/connect";
  };
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold">Connect Notion</h2>
      <p>Click to connect your Notion account via OAuth.</p>
      <button onClick={onConnect} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">Connect Notion</button>
    </div>
  );
}

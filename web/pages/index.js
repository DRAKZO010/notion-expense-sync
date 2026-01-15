import Link from "next/link";
export default function Home() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">Notion Expense Sync</h1>
      <p className="mt-4">Connect Notion, upload CSVs and review parsed transactions.</p>

      <div className="mt-6">
        <ul>
          <li><Link href="/connect"><a className="text-blue-600">Connect Notion</a></Link></li>
          <li><Link href="/upload"><a className="text-blue-600">Upload CSV</a></Link></li>
          <li><Link href="/review"><a className="text-blue-600">Review Queue</a></Link></li>
        </ul>
      </div>
    </div>
  );
}

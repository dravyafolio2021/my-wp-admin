// app/page.tsx
import React from 'react';

// --- 1. TYPES (Normally in types/wordpress.ts) ---
interface WPPost {
  id: number;
  date: string;
  status: 'publish' | 'future' | 'draft' | 'pending' | 'private';
  title: { rendered: string };
  excerpt: { rendered: string };
}

// --- 2. DATA FETCHER (Normally in lib/api.ts) ---
async function getData() {
  const API_URL = process.env.NEXT_PUBLIC_WP_API_URL;
  const USER = process.env.WP_USER;
  const PASS = process.env.WP_APP_PASSWORD;

  if (!API_URL || !USER || !PASS) return [];

  const token = Buffer.from(`${USER}:${PASS}`).toString('base64');
  
  try {
    const res = await fetch(`${API_URL}/posts?per_page=10&_embed`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${token}`,
      },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return await res.json() as WPPost[];
  } catch (error) {
    return [];
  }
}

// --- 3. UI COMPONENTS (Visuals) ---

function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`
      flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors
      ${active ? 'bg-gray-200 text-gray-900' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'}
    `}>
      <span className="w-5 h-5">{icon}</span>
      {label}
    </div>
  );
}

function Badge({ status }: { status: string }) {
  const styles = {
    publish: 'bg-green-100 text-green-800 border-green-200',
    draft: 'bg-gray-100 text-gray-800 border-gray-200',
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  };
  
  const activeStyle = styles[status as keyof typeof styles] || styles.draft;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${activeStyle} capitalize`}>
      {status}
    </span>
  );
}

// --- 4. MAIN PAGE ---

export default async function Dashboard() {
  const posts = await getData();

  return (
    <div className="min-h-screen bg-[#f1f2f4] flex font-sans text-gray-900">
      
      {/* LEFT SIDEBAR (Shopify Style) */}
      <aside className="w-60 bg-[#ebebeb] border-r border-gray-300 flex-shrink-0 hidden md:flex flex-col">
        <div className="h-14 flex items-center px-4 font-bold text-gray-700">
          Claraverse
        </div>
        
        <div className="flex-1 px-2 py-4 space-y-1">
          <SidebarItem active label="Content" icon={<HomeIcon />} />
          <SidebarItem label="Media" icon={<PhotoIcon />} />
          <SidebarItem label="Users" icon={<UsersIcon />} />
          <SidebarItem label="Settings" icon={<SettingsIcon />} />
        </div>

        <div className="p-4 border-t border-gray-300">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gray-400 flex items-center justify-center text-white text-xs font-bold">
              JS
            </div>
            <div className="text-sm">
              <p className="font-medium">Jane Doe</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* TOP HEADER */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
            <h1 className="text-sm font-semibold text-gray-500">Dashboard / Posts</h1>
            <button className="text-sm text-gray-500 hover:text-black">View Site ↗</button>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-6 md:p-8 max-w-6xl mx-auto w-full">
          
          {/* Action Header */}
          <div className="flex justify-between items-end mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Posts</h1>
            <div className="flex gap-3">
                <button className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded shadow-sm hover:bg-gray-50">
                    Export
                </button>
                <button className="px-3 py-1.5 text-sm font-medium text-white bg-black rounded shadow-sm hover:bg-gray-800">
                    Create Post
                </button>
            </div>
          </div>

          {/* MAIN CARD (The "Shopify" Table) */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            
            {/* Table Filters / Tabs */}
            <div className="border-b border-gray-200 px-4 py-3 flex gap-4 text-sm text-gray-500">
                <button className="text-gray-900 font-medium border-b-2 border-black -mb-3.5 pb-3">All</button>
                <button className="hover:text-gray-700 -mb-3.5 pb-3">Published</button>
                <button className="hover:text-gray-700 -mb-3.5 pb-3">Drafts</button>
            </div>

            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <div className="col-span-1">
                    <input type="checkbox" className="rounded border-gray-300" />
                </div>
                <div className="col-span-6">Title</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-3 text-right">Date</div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-gray-100">
              {posts.map((post) => (
                <div key={post.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-gray-50 transition group">
                    
                    {/* Checkbox */}
                    <div className="col-span-1 flex items-center">
                        <input type="checkbox" className="rounded border-gray-300 text-black focus:ring-black" />
                    </div>

                    {/* Title */}
                    <div className="col-span-6">
                        <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 cursor-pointer truncate">
                            {post.title.rendered || '(Untitled)'}
                        </p>
                    </div>

                    {/* Status */}
                    <div className="col-span-2">
                        <Badge status={post.status} />
                    </div>

                    {/* Date */}
                    <div className="col-span-3 text-right text-sm text-gray-500">
                        {new Date(post.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                </div>
              ))}

              {posts.length === 0 && (
                 <div className="p-12 text-center text-gray-500">
                    No posts found.
                 </div>
              )}
            </div>
          </div>
          
          <div className="mt-4 text-center text-xs text-gray-400">
            Showing {posts.length} posts
          </div>

        </div>
      </main>
    </div>
  );
}

// --- ICONS (Simple SVGs) ---

function HomeIcon() {
  return <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
}
function PhotoIcon() {
  return <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
}
function UsersIcon() {
  return <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
}
function SettingsIcon() {
  return <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
}
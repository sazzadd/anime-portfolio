"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Project = { id: string; slug: string; title: string; category: string; summary: string; details: string[]; stack: string[]; cover_url: string | null; live_url: string | null; github_url: string | null; featured: boolean; published: boolean; sort_order: number };
type Message = { id: string; name: string; email: string; subject: string | null; message: string; status: "new" | "read" | "archived"; created_at: string };
type Data = { projects: Project[]; messages: Message[]; pageViews: number; settings: Record<string, string> };
type Tab = "overview" | "projects" | "messages" | "settings";

async function api(path: string, init?: RequestInit) {
  const response = await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

function ProjectRow({ project, refresh }: { project: Project; refresh: () => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      await api("/api/admin/projects", { method: "PATCH", body: JSON.stringify({
        id: project.id,
        title: payload.title,
        category: payload.category,
        summary: payload.summary,
        stack: String(payload.stack || "").split(",").map((item) => item.trim()).filter(Boolean),
        published: payload.published === "on",
      }) });
      setMessage("Saved"); refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save."); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm(`Delete “${project.title}”?`)) return;
    try { await api("/api/admin/projects", { method: "DELETE", body: JSON.stringify({ id: project.id }) }); refresh(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not delete."); }
  }
  return <form className="admin-project-row" onSubmit={save}>
    <div className="admin-project-row-head"><b>{project.slug}</b><span>{project.published ? "PUBLISHED" : "DRAFT"}</span></div>
    <div className="admin-form-grid"><label>Title<input name="title" defaultValue={project.title} required /></label><label>Category<input name="category" defaultValue={project.category} /></label></div>
    <label>Summary<input name="summary" defaultValue={project.summary} /></label>
    <label>Stack (comma separated)<input name="stack" defaultValue={project.stack?.join(", ")} /></label>
    <div className="admin-actions"><label className="admin-checkbox"><input name="published" type="checkbox" defaultChecked={project.published} /> Published on site</label><button className="admin-button" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button><button className="admin-button admin-danger" type="button" onClick={remove}>Delete</button><span>{message}</span></div>
  </form>;
}

export default function AdminConsole({ initiallyAuthed }: { initiallyAuthed: boolean }) {
  const [authenticated, setAuthenticated] = useState(initiallyAuthed);
  const [password, setPassword] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);

  async function refresh() {
    try { setData(await api("/api/admin/dashboard", { headers: {} })); setError(""); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not load dashboard."); }
  }
  useEffect(() => { if (authenticated) void refresh(); }, [authenticated]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try { await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) }); setAuthenticated(true); setPassword(""); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not sign in."); }
    finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false); setData(null); setTab("overview");
  }

  async function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const values = Object.fromEntries(form.entries());
    try {
      let cover_url: string | null = null;
      if (coverFile) {
        const upload = new FormData(); upload.set("file", coverFile);
        const uploaded = await fetch("/api/admin/upload", { method: "POST", body: upload });
        const uploadData = await uploaded.json();
        if (!uploaded.ok) throw new Error(uploadData.error || "Upload failed.");
        cover_url = uploadData.url;
      }
      await api("/api/admin/projects", { method: "POST", body: JSON.stringify({
        title: values.title, slug: values.slug, category: values.category, summary: values.summary,
        details: String(values.details || "").split("\n").map((line) => line.trim()).filter(Boolean),
        stack: String(values.stack || "").split(",").map((line) => line.trim()).filter(Boolean),
        live_url: values.live_url, github_url: values.github_url, cover_url,
        featured: values.featured === "on", published: values.published === "on", sort_order: Number(values.sort_order || 99),
      }) });
      formElement.reset(); setCoverFile(null); setNotice("Project added."); await refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not add project."); }
    finally { setBusy(false); }
  }

  async function updateMessage(message: Message, status: Message["status"]) {
    try { await api("/api/admin/messages", { method: "PATCH", body: JSON.stringify({ id: message.id, status }) }); await refresh(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not update message."); }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try { await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(values) }); setNotice("Settings saved."); await refresh(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not save settings."); }
    finally { setBusy(false); }
  }

  if (!authenticated) return <main className="admin-shell admin-login-shell"><a className="admin-back" href="/">← Back to portfolio</a><section className="admin-login-card"><span>SA / PRIVATE OFFICE</span><h1>ADMIN<br />ACCESS</h1><p>Sign in to manage projects, messages, and site settings.</p><form onSubmit={login}><label>Password<input type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label><button className="admin-button" disabled={busy}>{busy ? "Checking…" : "Unlock dashboard"}</button></form>{error ? <p className="admin-error">{error}</p> : null}<small>Set ADMIN_PASSWORD in your server environment.</small></section></main>;

  return <main className="admin-shell">
    <header className="admin-header"><a href="/" className="admin-mark">SA / PORTFOLIO OFFICE</a><div><a href="/" className="admin-back">View site</a><button className="admin-button admin-quiet" onClick={logout}>Log out</button></div></header>
    <section className="admin-welcome"><div><span>VOL. 01 / CONTROL ROOM</span><h1>Good morning,<br /><em>Sazzad.</em></h1></div><div className="admin-view-counter"><small>ALL-TIME PAGE VIEWS</small><strong>{data?.pageViews ?? "—"}</strong></div></section>
    <nav className="admin-tabs">{(["overview", "projects", "messages", "settings"] as Tab[]).map((item) => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>)}</nav>
    {error ? <p className="admin-error admin-banner">{error}</p> : null}{notice ? <p className="admin-notice">{notice}</p> : null}
    {tab === "overview" ? <div className="admin-overview"><article><small>PROJECTS</small><b>{data?.projects.length ?? "—"}</b><p>Builds in the portfolio database.</p></article><article><small>NEW MESSAGES</small><b>{data?.messages.filter((message) => message.status === "new").length ?? "—"}</b><p>Contact notes waiting in the inbox.</p></article><article><small>SITE SETTINGS</small><b>{data ? "CONNECTED" : "WAITING"}</b><p>Supabase stores the live portfolio data.</p></article><p className="admin-hint">Use the tabs above to update what appears on the public page. Database tables and the storage bucket are prepared in <code>supabase/schema.sql</code>.</p></div> : null}
    {tab === "projects" ? <div className="admin-content"><section><div className="admin-section-title"><h2>Projects</h2><span>{data?.projects.length ?? 0} records</span></div>{data?.projects.map((project) => <ProjectRow key={project.id} project={project} refresh={refresh} />)}</section><section className="admin-add-project"><div className="admin-section-title"><h2>Add a build</h2><span>Project details</span></div><form onSubmit={addProject} className="admin-editor-form"><div className="admin-form-grid"><label>Title<input name="title" required /></label><label>Slug<input name="slug" required placeholder="project-name" /></label></div><div className="admin-form-grid"><label>Category<input name="category" placeholder="Learning platform" /></label><label>Sort order<input name="sort_order" type="number" defaultValue="99" /></label></div><label>Summary<input name="summary" /></label><label>Details<textarea name="details" rows={4} placeholder="One detail per line" /></label><label>Stack<input name="stack" placeholder="React, JavaScript, Tailwind CSS" /></label><div className="admin-form-grid"><label>Live URL<input name="live_url" type="url" /></label><label>GitHub URL<input name="github_url" type="url" /></label></div><label>Cover image<input type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={(event) => setCoverFile(event.target.files?.[0] ?? null)} /></label><div className="admin-checks"><label><input type="checkbox" name="featured" /> Feature on home</label><label><input type="checkbox" name="published" defaultChecked /> Publish now</label></div><button className="admin-button" disabled={busy}>{busy ? "Saving…" : "Add project"}</button></form></section></div> : null}
    {tab === "messages" ? <section className="admin-content admin-messages"><div className="admin-section-title"><h2>Inbox</h2><span>{data?.messages.length ?? 0} latest</span></div>{data?.messages.length ? data.messages.map((message) => <article className="admin-message" key={message.id}><div className="admin-message-head"><div><small>{new Date(message.created_at).toLocaleString()}</small><h3>{message.name}</h3><a href={`mailto:${message.email}`}>{message.email}</a></div><span className={`message-status ${message.status}`}>{message.status}</span></div>{message.subject ? <b>{message.subject}</b> : null}<p>{message.message}</p><div className="admin-actions"><button className="admin-button admin-quiet" onClick={() => updateMessage(message, message.status === "new" ? "read" : "new")}>{message.status === "new" ? "Mark read" : "Mark new"}</button><button className="admin-button admin-quiet" onClick={() => updateMessage(message, "archived")}>Archive</button></div></article>) : <p className="admin-hint">No messages yet. New contact form submissions will appear here.</p>}</section> : null}
    {tab === "settings" ? <section className="admin-content admin-settings"><div className="admin-section-title"><h2>Site settings</h2><span>Public copy</span></div><form onSubmit={saveSettings} className="admin-editor-form"><label>Display name<input name="displayName" defaultValue={data?.settings.displayName || "Sazzad Hossain"} /></label><label>Hero line<input name="heroLine" defaultValue={data?.settings.heroLine || "Frontend developer · Dhaka, Bangladesh"} /></label><label>Hero introduction<textarea name="heroIntro" rows={3} defaultValue={data?.settings.heroIntro || ""} /></label><label>Availability message<input name="availability" defaultValue={data?.settings.availability || ""} /></label><label>Contact email<input name="email" type="email" defaultValue={data?.settings.email || "sazzadador@gmail.com"} /></label><button className="admin-button" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button></form></section> : null}
    <footer className="admin-footer"><span>SAZZAD / PRIVATE OFFICE</span><a href="/">Return to volume 01</a></footer>
  </main>;
}

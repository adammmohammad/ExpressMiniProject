import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import './App.css'

const API = 'http://localhost:3000'
type Role = 'admin' | 'manager' | 'staff'
type Page = 'inventory' | 'suppliers' | 'users' | 'purchases' | 'sales'
type User = { id: number; name: string; email: string; role: Role }
type Product = { category_id: number; product_id: number; warehouse_id: number; category_name: string; product_name: string; warehouse_name: string; unit_price: number; quantity: number; reorder_point: number; description: string }
type Pagination = { page: number; limit: number; total: number; totalPages: number }
type Supplier = { supplier_id: number; supplier_name: string; phone: string; email?: string; address?: string }
type UserRow = { user_id: number; name: string; email: string; role: Role; warehouse_id?: number }
type OrderItem = { productId: number; productName: string; quantity: number; unitCost?: number; unitPrice?: number }
type Purchase = { purchase_id: number; purchase_date: string; status: 'Pending' | 'Received' | 'Cancelled'; supplier_name: string; warehouse_name: string; items: OrderItem[] }
type Sale = { sale_id: number; sale_date: string; status: 'Pending' | 'Completed' | 'Cancelled'; customer_name: string; warehouse_name: string; items: OrderItem[] }

async function readResponse(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try { return JSON.parse(text) } catch { return text }
}

function errorMessage(body: unknown, fallback: string) {
  if (typeof body === 'string' && body.trim()) return body
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>
    for (const key of ['message', 'error', 'detail']) {
      if (typeof record[key] === 'string' && record[key]) return record[key] as string
    }
  }
  return fallback
}

async function api(path: string, options: RequestInit = {}): Promise<unknown> {
  const response = await fetch(`${API}${path}`, {
    ...options,
    credentials: 'include',
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
  })
  const body = await readResponse(response)
  if (!response.ok) throw new Error(errorMessage(body, `Request failed (${response.status})`))
  return body
}

function normalize(raw: Record<string, unknown>): User {
  return { id: Number(raw.id ?? raw.user_id), name: String(raw.name ?? ''), email: String(raw.email ?? ''), role: raw.role as Role }
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    box: <><path d="M3 7.5 12 3l9 4.5-9 4.5-9-4.5Z"/><path d="M3 7.5V17l9 4 9-4V7.5M12 12v9"/></>,
    truck: <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    cart: <><circle cx="9" cy="20" r="1"/><circle cx="20" cy="20" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6L23 6H6"/></>,
    receipt: <><path d="M4 2v20l2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2V2l-2 2-2-2-2 2-2-2-2 2-2-2-2 2-2-2Z"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3M14 3h7v18h-7"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    filter: <><path d="M3 5h18M6 12h12M10 19h4"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Loading() {
  return <div className="loading-state"><div className="spinner"/><span>Loading records…</span></div>
}

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setPending(true); setError(null); setNotice(null)
    try {
      if (mode === 'register') {
        await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) })
        setMode('login'); setPassword(''); setNotice('Account created. Sign in to continue.')
      } else {
        const body = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }) as { user: Record<string, unknown> }
        onLogin(normalize(body.user))
      }
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to continue.') }
    finally { setPending(false) }
  }

  return (
    <main className="login-layout">
      <section className="login-brand">
        <div className="brand-lockup"><div className="brand-mark"><Icon name="box" size={26}/></div><span>Warehouse</span></div>
        <div className="brand-message"><p className="eyebrow">WAREHOUSE OPERATIONS</p><h1>Inventory,<br/>under control.</h1><p>A clear operating view for stock, suppliers, and orders.</p></div>
      </section>
      <section className="login-panel">
        <form className="login-card" onSubmit={submit}>
          <p className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'CREATE ACCOUNT'}</p>
          <h2>{mode === 'login' ? 'Sign in' : 'Register'}</h2>
          {mode === 'register' && <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} required/></label>}
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required/></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required/></label>
          {notice && <div className="form-note">{notice}</div>}
          {error && <div className="form-error">{error}</div>}
          <button className="primary-button" disabled={pending}>{pending ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          <button type="button" className="text-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null); setNotice(null) }}>{mode === 'login' ? 'Need an account? Register' : 'Already registered? Sign in'}</button>
        </form>
      </section>
    </main>
  )
}

function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return <header className="page-header"><div><p className="eyebrow">WAREHOUSE OPERATIONS</p><h1>{title}</h1><p>{subtitle}</p></div></header>
}

function Inventory() {
  const [rows, setRows] = useState<Product[]>([])
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)
  const [search, setSearch] = useState('')
  const [lowStock, setLowStock] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true); setError(null)
      try {
        const params = new URLSearchParams({ page: String(pagination.page), limit: '10', lowStock: String(lowStock) })
        const body = await api(`/api/products?${params}`, { signal: controller.signal }) as { data: Product[]; pagination: Pagination }
        setRows(body.data); setPagination(body.pagination)
      } catch (caught) {
        if (!(caught instanceof DOMException && caught.name === 'AbortError')) setError(caught instanceof Error ? caught.message : 'Unable to load inventory.')
      } finally { if (!controller.signal.aborted) setLoading(false) }
    }
    void load()
    return () => controller.abort()
  }, [pagination.page, lowStock])

  const visible = rows.filter((row) => `${row.product_name} ${row.category_name}`.toLowerCase().includes(search.toLowerCase()))
  const lowCount = rows.filter((row) => row.quantity <= row.reorder_point).length

  return <>
    <PageHeader title="Inventory" subtitle="Monitor stock levels across all warehouses."/>
    <section className="metric-grid">
      <article className="metric-card"><span>Total SKUs</span><strong>{pagination.total}</strong><small>Across inventory</small></article>
      <article className="metric-card"><span>Low stock</span><strong>{lowCount}</strong><small>Requires attention</small></article>
      <article className="metric-card"><span>Warehouses</span><strong>{new Set(rows.map((row) => row.warehouse_id)).size}</strong><small>Active locations</small></article>
    </section>
    <section className="panel">
      <div className="table-toolbar">
        <div className="search-box"><Icon name="search"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products or categories"/></div>
        <button className={lowStock ? 'filter-button active' : 'filter-button'} onClick={() => { setPagination((value) => ({ ...value, page: 1 })); setLowStock((value) => !value) }}><Icon name="filter"/> Low stock</button>
      </div>
      {loading ? <Loading/> : error ? <div className="empty-state"><strong>Couldn’t load inventory</strong><p>{error}</p></div> : <>
        <div className="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Warehouse</th><th>On hand</th><th>Reorder point</th><th>Status</th></tr></thead><tbody>
          {visible.map((row) => {
            const low = row.quantity <= row.reorder_point
            return <tr key={`${row.product_id}-${row.warehouse_id}`}><td><div className="product-cell"><div className="product-icon"><Icon name="box" size={16}/></div><div><strong>{row.product_name}</strong><span>#{row.product_id}</span></div></div></td><td>{row.category_name}</td><td>{row.warehouse_name}</td><td><strong>{row.quantity}</strong></td><td>{row.reorder_point}</td><td><span className={low ? 'status-badge warning' : 'status-badge healthy'}>{low ? 'Low stock' : 'In stock'}</span></td></tr>
          })}
        </tbody></table></div>
        {visible.length === 0 && <div className="empty-state"><strong>No products found</strong><p>Try changing the search or stock filter.</p></div>}
        <div className="pagination"><span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</span><div><button disabled={pagination.page <= 1} onClick={() => setPagination((value) => ({ ...value, page: value.page - 1 }))}>Previous</button><button disabled={pagination.page >= pagination.totalPages} onClick={() => setPagination((value) => ({ ...value, page: value.page + 1 }))}>Next</button></div></div>
      </>}
    </section>
  </>
}

function Suppliers({ user }: { user: User }) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)
  const [editing, setEditing] = useState<Supplier|null>(null)
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true); setError(null)
    try { const body = await api('/api/suppliers') as { suppliers: Supplier[] }; setSuppliers(body.suppliers) }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to load suppliers.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])

  async function update(event: FormEvent) {
    event.preventDefault(); if (!editing) return
    setSaving(true); setError(null)
    try { await api(`/api/suppliers/${editing.supplier_id}`, { method: 'PATCH', body: JSON.stringify({ supplier_name: editing.supplier_name, phone: editing.phone, email: editing.email, address: editing.address }) }); setEditing(null); await load() }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to update supplier.') }
    finally { setSaving(false) }
  }

  return <>
    <PageHeader title="Suppliers" subtitle="Manage supplier details and contact information."/>
    <section className="panel">
      {loading ? <Loading/> : error ? <div className="empty-state"><strong>Couldn’t load suppliers</strong><p>{error}</p></div> : <div className="table-wrap"><table><thead><tr><th>Supplier</th><th>Phone</th><th>Email</th><th>Address</th>{user.role === 'admin' && <th></th>}</tr></thead><tbody>{suppliers.map((supplier) => <tr key={supplier.supplier_id}><td><strong>{supplier.supplier_name}</strong></td><td>{supplier.phone || '—'}</td><td>{supplier.email || '—'}</td><td>{supplier.address || '—'}</td>{user.role === 'admin' && <td><button className="table-button" onClick={() => setEditing(supplier)}>Edit</button></td>}</tr>)}</tbody></table></div>}
    </section>
    {editing && <div className="modal-backdrop" onMouseDown={() => setEditing(null)}><form className="modal" onSubmit={update} onMouseDown={(event) => event.stopPropagation()}><div className="modal-header"><div><p className="eyebrow">SUPPLIER</p><h2>Edit supplier</h2></div><button type="button" className="icon-button" onClick={() => setEditing(null)}>×</button></div><label>Supplier name<input value={editing.supplier_name} onChange={(event) => setEditing({ ...editing, supplier_name: event.target.value })} required/></label><label>Phone<input value={editing.phone} onChange={(event) => setEditing({ ...editing, phone: event.target.value })} required/></label><label>Email<input type="email" value={editing.email ?? ''} onChange={(event) => setEditing({ ...editing, email: event.target.value })}/></label><label>Address<input value={editing.address ?? ''} onChange={(event) => setEditing({ ...editing, address: event.target.value })}/></label>{error && <div className="form-error">{error}</div>}<button className="primary-button" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></form></div>}
  </>
}

function Users() {
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)
  useEffect(() => {
    const controller = new AbortController()
    async function load() { try { const body = await api('/api/users', { signal: controller.signal }) as { users: UserRow[] }; setUsers(body.users) } catch (caught) { if (!(caught instanceof DOMException && caught.name === 'AbortError')) setError(caught instanceof Error ? caught.message : 'Unable to load users.') } finally { if (!controller.signal.aborted) setLoading(false) } }
    void load(); return () => controller.abort()
  }, [])
  return <><PageHeader title="Users" subtitle="Review user access across the workspace."/><section className="panel">{loading ? <Loading/> : error ? <div className="empty-state"><strong>Couldn’t load users</strong><p>{error}</p></div> : <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>User ID</th></tr></thead><tbody>{users.map((row) => <tr key={row.user_id}><td><div className="product-cell"><div className="avatar">{row.name.slice(0,1).toUpperCase()}</div><strong>{row.name}</strong></div></td><td>{row.email}</td><td><span className="role-badge">{row.role}</span></td><td>#{row.user_id}</td></tr>)}</tbody></table></div>}</section></>
}

function Orders({ kind }: { kind: 'purchases' | 'sales' }) {
  const [rows, setRows] = useState<(Purchase | Sale)[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)
  async function load() {
    setLoading(true); setError(null)
    try { const body = await api(`/api/${kind}`) as Record<string, unknown>; setRows((kind === 'purchases' ? body.purchases : body.sales) as (Purchase | Sale)[]) }
    catch (caught) { setError(caught instanceof Error ? caught.message : `Unable to load ${kind}.`) }
    finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [kind])
  async function update(id: number, status: string) {
    try { await api(`/api/${kind}/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); await load() }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to update order.') }
  }
  const title = kind === 'purchases' ? 'Purchases' : 'Sales'
  const subtitle = kind === 'purchases' ? 'Track incoming stock and purchase orders.' : 'Review outbound orders and fulfillment.'
  return <>
    <PageHeader title={title} subtitle={subtitle}/>
    <section className="panel">{loading ? <Loading/> : error ? <div className="empty-state"><strong>Couldn’t load {kind}</strong><p>{error}</p></div> : <div className="order-list">{rows.map((order) => {
      const purchase = kind === 'purchases'
      const name = purchase ? (order as Purchase).supplier_name : (order as Sale).customer_name
      const date = (order as Purchase).purchase_date ?? (order as Sale).sale_date
      const id = purchase ? (order as Purchase).purchase_id : (order as Sale).sale_id
      return <article className="order-card" key={id}><div className="order-top"><div><p>{purchase ? 'Purchase' : 'Sale'} #{id}</p><h3>{name}</h3></div><span className={`status-badge ${order.status.toLowerCase()}`}>{order.status}</span></div><div className="order-details"><span>{order.warehouse_name}</span><span>{new Date(date).toLocaleDateString()}</span><span>{order.items.length} item(s)</span></div>{order.status === 'Pending' && <div className="order-actions"><button onClick={() => update(id, purchase ? 'Received' : 'Completed')}>{purchase ? 'Mark received' : 'Complete sale'}</button><button className="danger-button" onClick={() => update(id, 'Cancelled')}>Cancel</button></div>}</article>
    })}</div>}</section>
  </>
}

function App() {
  const [user, setUser] = useState<User|null>(null)
  const [checking, setChecking] = useState(true)
  const [page, setPage] = useState<Page>('inventory')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    async function restore() { try { const body = await api('/api/auth/me') as { user: Record<string, unknown> }; setUser(normalize(body.user)) } catch { setUser(null) } finally { setChecking(false) } }
    void restore()
  }, [])

  if (checking) return <main className="session-loading"><div className="brand-mark"><Icon name="box" size={26}/></div><Loading/></main>
  if (!user) return <Login onLogin={setUser}/>

  const nav: { id: Page; label: string; icon: string }[] = [
    { id: 'inventory', label: 'Inventory', icon: 'box' },
    { id: 'suppliers', label: 'Suppliers', icon: 'truck' },
    { id: 'users', label: 'Users', icon: 'users' },
    { id: 'purchases', label: 'Purchases', icon: 'receipt' },
    { id: 'sales', label: 'Sales', icon: 'cart' },
  ]
  const allowed = nav.filter((item) => item.id === 'users' ? user.role === 'admin' : item.id === 'suppliers' ? user.role === 'admin' || user.role === 'manager' : item.id === 'purchases' || item.id === 'sales' ? user.role === 'admin' || user.role === 'manager' : true)

  async function logout() { try { await api('/api/auth/logout', { method: 'POST' }) } finally { setUser(null) } }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand"><div className="brand-mark small"><Icon name="box" size={20}/></div><span>Warehouse</span></div>
        <nav><p className="nav-label">WORKSPACE</p>{allowed.map((item) => <button key={item.id} className={page === item.id ? 'nav-item active' : 'nav-item'} onClick={() => { setPage(item.id); setMobileOpen(false) }}><Icon name={item.icon}/><span>{item.label}</span></button>)}</nav>
        <div className="sidebar-footer"><div className="avatar">{user.name.slice(0,1).toUpperCase()}</div><div className="user-meta"><strong>{user.name}</strong><span>{user.role}</span></div><button className="icon-button" onClick={logout} title="Sign out" aria-label="Sign out"><Icon name="logout"/></button></div>
      </aside>
      <button className="mobile-menu" onClick={() => setMobileOpen((value) => !value)} aria-label="Toggle navigation">☰</button>
      <main className="main-content">
        {page === 'inventory' && <Inventory/>}
        {page === 'suppliers' && <Suppliers user={user}/>}
        {page === 'users' && <Users/>}
        {page === 'purchases' && <Orders kind="purchases"/>}
        {page === 'sales' && <Orders kind="sales"/>}
      </main>
    </div>
  )
}

export default App

/**
 * Admin Dashboard - Production Ready
 * With React Query, proper auth guard, and correct paginated data handling
 */
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import * as api from "../context/ApiContext"
import LoadingSpinner from "../components/LoadingSpinner"

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "blog", label: "Blog Posts" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "bookings", label: "Bookings" },
  { id: "messages", label: "Messages" },
]

const CATEGORIES = ["Frontend", "Backend", "Database", "DevOps", "Tools"]

export default function Dashboard() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState("projects")
  const [editingItem, setEditingItem] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  useEffect(() => {
    document.title = "Admin Dashboard | Kamesh Dali"
  }, [])

  // Auth check via useEffect (not useState)
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/admin")
    }
  }, [navigate])

  // Queries — extract .items from paginated response
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["admin", "projects"],
    queryFn: () => api.adminGetProjects().then(res => res.data?.items ?? res.data ?? []),
    enabled: activeTab === "projects",
  })

  const { data: blogs = [], isLoading: blogsLoading } = useQuery({
    queryKey: ["admin", "blogs"],
    queryFn: () => api.adminGetBlogs().then(res => res.data?.items ?? res.data ?? []),
    enabled: activeTab === "blog",
  })

  const { data: skills = [], isLoading: skillsLoading } = useQuery({
    queryKey: ["admin", "skills"],
    queryFn: () => api.adminGetSkills().then(res => res.data?.items ?? res.data ?? []),
    enabled: activeTab === "skills",
  })

  const { data: experience = [], isLoading: experienceLoading } = useQuery({
    queryKey: ["admin", "experience"],
    queryFn: () => api.adminGetExperience().then(res => res.data?.items ?? res.data ?? []),
    enabled: activeTab === "experience",
  })

  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ["admin", "bookings"],
    queryFn: () => api.adminGetBookings().then(res => res.data?.items ?? res.data ?? []),
    enabled: activeTab === "bookings",
  })

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["admin", "messages"],
    queryFn: () => api.adminGetMessages().then(res => res.data?.items ?? res.data ?? []),
    enabled: activeTab === "messages",
  })

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data) => {
      if (activeTab === "projects") return api.adminCreateProject(data)
      if (activeTab === "blog") return api.adminCreateBlog(data)
      if (activeTab === "skills") return api.adminCreateSkill(data)
      if (activeTab === "experience") return api.adminCreateExperience(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", activeTab] })
      toast.success("Created successfully!")
      setShowModal(false)
      setEditingItem(null)
    },
    onError: (err) => toast.error(err.response?.data?.detail || err.message),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => {
      if (activeTab === "projects") return api.adminUpdateProject(id, data)
      if (activeTab === "blog") return api.adminUpdateBlog(id, data)
      if (activeTab === "skills") return api.adminUpdateSkill(id, data)
      if (activeTab === "experience") return api.adminUpdateExperience(id, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", activeTab] })
      toast.success("Updated successfully!")
      setShowModal(false)
      setEditingItem(null)
    },
    onError: (err) => toast.error(err.response?.data?.detail || err.message),
  })

  const deleteMutation = useMutation({
    mutationFn: ({ type, id }) => {
      if (type === "projects") return api.adminDeleteProject(id)
      if (type === "blog") return api.adminDeleteBlog(id)
      if (type === "skills") return api.adminDeleteSkill(id)
      if (type === "experience") return api.adminDeleteExperience(id)
      if (type === "messages") return api.adminDeleteMessage(id)
      if (type === "bookings") return api.adminUpdateBooking(id, { status: "cancelled" })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", activeTab] })
      toast.success("Deleted successfully!")
      setDeleteConfirm(null)
    },
    onError: (err) => toast.error(err.response?.data?.detail || err.message),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.adminUpdateBooking(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] })
      toast.success("Status updated!")
    },
    onError: (err) => toast.error(err.response?.data?.detail || err.message),
  })

  const handleLogout = () => {
    localStorage.removeItem("token")
    navigate("/admin")
    toast.success("Logged out successfully")
  }

  const handleSave = (item) => {
    if (item.id) {
      updateMutation.mutate({ id: item.id, data: item })
    } else {
      createMutation.mutate(item)
    }
  }

  const handleDelete = (type, id) => {
    deleteMutation.mutate({ type, id })
  }

  const handleStatusChange = (id, status) => {
    statusMutation.mutate({ id, status })
  }

  const getEmptyItem = (type) => {
    if (type === "projects") {
      return { title: "", description: "", tech_stack: "[]", image_url: "", github_url: "", live_url: "", display_order: 0 }
    } else if (type === "blog") {
      return { title: "", content: "", excerpt: "", read_time_minutes: 5 }
    } else if (type === "skills") {
      return { name: "", category: "Frontend", icon: "", display_order: 0 }
    } else if (type === "experience") {
      return { company: "", role: "", start_date: "", end_date: "", description: "", display_order: 0 }
    }
    return {}
  }

  // Only show loading for the active tab
  const isActiveTabLoading =
    (activeTab === "projects" && projectsLoading) ||
    (activeTab === "blog" && blogsLoading) ||
    (activeTab === "skills" && skillsLoading) ||
    (activeTab === "experience" && experienceLoading) ||
    (activeTab === "bookings" && bookingsLoading) ||
    (activeTab === "messages" && messagesLoading)

  if (isActiveTabLoading) return <LoadingSpinner />

  const data = { projects, blogs, skills, experience, bookings, messages }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <a href="/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition text-sm">
              View Site →
            </a>
            <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-slate-800 border-b border-slate-700 px-6 sticky top-16 z-30">
        <nav className="flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition border-b-2 ${
                activeTab === tab.id
                  ? "text-indigo-400 border-indigo-400"
                  : "text-slate-400 border-transparent hover:text-white hover:border-slate-600"
              }`}
            >
              {tab.label}
              <span className="ml-2 bg-slate-700 px-2 py-0.5 rounded-full text-xs">
                {data[tab.id]?.length || 0}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <main className="p-6 max-w-7xl mx-auto">
        {/* Projects */}
        {activeTab === "projects" && (
          <SectionContainer title="Projects" onAdd={() => { setEditingItem(getEmptyItem("projects")); setShowModal(true) }}>
            {projects.length === 0 ? (
              <EmptyState message="No projects yet. Add your first project!" />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {projects.map((project) => (
                  <Card key={project.id}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-semibold truncate">{project.title}</h3>
                        <p className="text-slate-400 text-sm mt-1 line-clamp-2">{project.description}</p>
                        <div className="flex gap-3 mt-2">
                          {project.github_url && <ExternalLink href={project.github_url}>GitHub</ExternalLink>}
                          {project.live_url && <ExternalLink href={project.live_url}>Live</ExternalLink>}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <ActionBtn onClick={() => { setEditingItem(project); setShowModal(true) }}>Edit</ActionBtn>
                        <ActionBtn onClick={() => setDeleteConfirm({ type: "projects", id: project.id })} danger>Delete</ActionBtn>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </SectionContainer>
        )}

        {/* Blog */}
        {activeTab === "blog" && (
          <SectionContainer title="Blog Posts" onAdd={() => { setEditingItem(getEmptyItem("blog")); setShowModal(true) }}>
            {blogs.length === 0 ? (
              <EmptyState message="No blog posts yet." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {blogs.map((post) => (
                  <Card key={post.id}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-semibold truncate">{post.title}</h3>
                        <p className="text-slate-400 text-sm mt-1 line-clamp-2">{post.excerpt || post.content?.substring(0, 100)}...</p>
                        <p className="text-slate-500 text-xs mt-2">{post.read_time_minutes} min read</p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <ActionBtn onClick={() => { setEditingItem(post); setShowModal(true) }}>Edit</ActionBtn>
                        <ActionBtn onClick={() => setDeleteConfirm({ type: "blog", id: post.id })} danger>Delete</ActionBtn>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </SectionContainer>
        )}

        {/* Skills */}
        {activeTab === "skills" && (
          <SectionContainer title="Skills" onAdd={() => { setEditingItem(getEmptyItem("skills")); setShowModal(true) }}>
            {skills.length === 0 ? (
              <EmptyState message="No skills added yet." />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {skills.map((skill) => (
                  <Card key={skill.id}>
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-white font-medium">{skill.name}</h3>
                        <p className="text-slate-400 text-xs">{skill.category}</p>
                      </div>
                      <div className="flex gap-1">
                        <ActionBtn onClick={() => { setEditingItem(skill); setShowModal(true) }}>Edit</ActionBtn>
                        <ActionBtn onClick={() => setDeleteConfirm({ type: "skills", id: skill.id })} danger>×</ActionBtn>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </SectionContainer>
        )}

        {/* Experience */}
        {activeTab === "experience" && (
          <SectionContainer title="Experience" onAdd={() => { setEditingItem(getEmptyItem("experience")); setShowModal(true) }}>
            {experience.length === 0 ? (
              <EmptyState message="No experience added yet." />
            ) : (
              <div className="grid gap-4">
                {experience.map((exp) => (
                  <Card key={exp.id}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-white font-semibold">{exp.role}</h3>
                        <p className="text-indigo-400">{exp.company}</p>
                        <p className="text-slate-500 text-sm">{exp.start_date} - {exp.end_date || "Present"}</p>
                      </div>
                      <div className="flex gap-2">
                        <ActionBtn onClick={() => { setEditingItem(exp); setShowModal(true) }}>Edit</ActionBtn>
                        <ActionBtn onClick={() => setDeleteConfirm({ type: "experience", id: exp.id })} danger>Delete</ActionBtn>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </SectionContainer>
        )}

        {/* Bookings */}
        {activeTab === "bookings" && (
          <SectionContainer title="Bookings">
            {bookings.length === 0 ? (
              <EmptyState message="No bookings yet." />
            ) : (
              <div className="grid gap-4">
                {bookings.map((booking) => (
                  <Card key={booking.id}>
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                      <div>
                        <h3 className="text-white font-medium">{booking.name || "Anonymous"}</h3>
                        <p className="text-slate-400 text-sm">{booking.email}</p>
                        <p className="text-slate-400 text-sm">{booking.phone}</p>
                        <p className="text-indigo-400 mt-2">
                          {booking.session_type} - {booking.booking_date} at {booking.timeslot}
                        </p>
                        {booking.notes && <p className="text-slate-500 text-sm mt-1">Notes: {booking.notes}</p>}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <StatusBadge status={booking.status} />
                        {booking.status === "pending" && (
                          <div className="flex gap-2">
                            <ActionBtn onClick={() => handleStatusChange(booking.id, "confirmed")}>Confirm</ActionBtn>
                            <ActionBtn onClick={() => handleStatusChange(booking.id, "cancelled")} danger>Cancel</ActionBtn>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </SectionContainer>
        )}

        {/* Messages */}
        {activeTab === "messages" && (
          <SectionContainer title="Contact Messages">
            {messages.length === 0 ? (
              <EmptyState message="No messages yet." />
            ) : (
              <div className="grid gap-4">
                {messages.map((msg) => (
                  <Card key={msg.id}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-white font-medium">{msg.name || "Anonymous"}</h3>
                        <p className="text-indigo-400 text-sm">{msg.email}</p>
                        <p className="text-slate-300 mt-2">{msg.message}</p>
                        <p className="text-slate-500 text-xs mt-2">{new Date(msg.created_at).toLocaleString()}</p>
                      </div>
                      <ActionBtn onClick={() => setDeleteConfirm({ type: "messages", id: msg.id })} danger>Delete</ActionBtn>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </SectionContainer>
        )}
      </main>

      {/* Edit Modal */}
      {showModal && editingItem && (
        <Modal onClose={() => { setShowModal(false); setEditingItem(null) }}>
          <h2 className="text-xl font-semibold text-white mb-4">
            {editingItem.id ? "Edit" : "Add"} {activeTab.slice(0, -1)}
          </h2>
          <form onSubmit={(e) => { e.preventDefault(); handleSave(editingItem) }} className="space-y-4">
            {activeTab === "projects" && (
              <>
                <Input label="Title" value={editingItem.title} onChange={(v) => setEditingItem({ ...editingItem, title: v })} required />
                <Textarea label="Description" value={editingItem.description} onChange={(v) => setEditingItem({ ...editingItem, description: v })} required />
                <Input label="Tech Stack (comma separated)" value={safeJsonParse(editingItem.tech_stack).join(", ")} onChange={(v) => setEditingItem({ ...editingItem, tech_stack: JSON.stringify(v.split(",").map(s => s.trim()).filter(Boolean)) })} />
                <Input label="Image URL" value={editingItem.image_url || ""} onChange={(v) => setEditingItem({ ...editingItem, image_url: v })} />
                <Input label="GitHub URL" value={editingItem.github_url || ""} onChange={(v) => setEditingItem({ ...editingItem, github_url: v })} />
                <Input label="Live URL" value={editingItem.live_url || ""} onChange={(v) => setEditingItem({ ...editingItem, live_url: v })} />
                <Input label="Display Order" type="number" value={editingItem.display_order || 0} onChange={(v) => setEditingItem({ ...editingItem, display_order: parseInt(v) || 0 })} />
              </>
            )}
            {activeTab === "blog" && (
              <>
                <Input label="Title" value={editingItem.title} onChange={(v) => setEditingItem({ ...editingItem, title: v })} required />
                <Textarea label="Content" value={editingItem.content} onChange={(v) => setEditingItem({ ...editingItem, content: v })} required />
                <Textarea label="Excerpt" value={editingItem.excerpt || ""} onChange={(v) => setEditingItem({ ...editingItem, excerpt: v })} />
                <Input label="Read Time (minutes)" type="number" value={editingItem.read_time_minutes || 5} onChange={(v) => setEditingItem({ ...editingItem, read_time_minutes: parseInt(v) || 5 })} />
              </>
            )}
            {activeTab === "skills" && (
              <>
                <Input label="Skill Name" value={editingItem.name} onChange={(v) => setEditingItem({ ...editingItem, name: v })} required />
                <Select label="Category" value={editingItem.category} options={CATEGORIES} onChange={(v) => setEditingItem({ ...editingItem, category: v })} />
                <Input label="Icon (emoji)" value={editingItem.icon || ""} onChange={(v) => setEditingItem({ ...editingItem, icon: v })} />
                <Input label="Display Order" type="number" value={editingItem.display_order || 0} onChange={(v) => setEditingItem({ ...editingItem, display_order: parseInt(v) || 0 })} />
              </>
            )}
            {activeTab === "experience" && (
              <>
                <Input label="Company" value={editingItem.company} onChange={(v) => setEditingItem({ ...editingItem, company: v })} required />
                <Input label="Role" value={editingItem.role} onChange={(v) => setEditingItem({ ...editingItem, role: v })} required />
                <Input label="Start Date" type="date" value={editingItem.start_date || ""} onChange={(v) => setEditingItem({ ...editingItem, start_date: v })} required />
                <Input label="End Date" type="date" value={editingItem.end_date || ""} onChange={(v) => setEditingItem({ ...editingItem, end_date: v })} />
                <Textarea label="Description" value={editingItem.description || ""} onChange={(v) => setEditingItem({ ...editingItem, description: v })} />
                <Input label="Display Order" type="number" value={editingItem.display_order || 0} onChange={(v) => setEditingItem({ ...editingItem, display_order: parseInt(v) || 0 })} />
              </>
            )}
            <div className="flex gap-4 pt-4">
              <SubmitBtn loading={createMutation.isPending || updateMutation.isPending}>
                {editingItem.id ? "Update" : "Create"}
              </SubmitBtn>
              <button type="button" onClick={() => { setShowModal(false); setEditingItem(null) }} className="flex-1 bg-slate-600 hover:bg-slate-500 text-white px-4 py-2 rounded-lg transition">
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <Modal onClose={() => setDeleteConfirm(null)}>
          <h2 className="text-xl font-semibold text-white mb-4">Confirm Delete</h2>
          <p className="text-slate-300 mb-6">Are you sure? This cannot be undone.</p>
          <div className="flex gap-4">
            <button onClick={() => handleDelete(deleteConfirm.type, deleteConfirm.id)} disabled={deleteMutation.isPending} className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition">
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </button>
            <button onClick={() => setDeleteConfirm(null)} className="flex-1 bg-slate-600 hover:bg-slate-500 text-white px-4 py-2 rounded-lg transition">
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Utility ────────────────────────────────────────────
function safeJsonParse(str, fallback = []) {
  try {
    return JSON.parse(str || JSON.stringify(fallback))
  } catch {
    return fallback
  }
}

// ─── Reusable UI Components ─────────────────────────────
function SectionContainer({ title, onAdd, children }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-white">{title}</h2>
        {onAdd && (
          <button onClick={onAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium">
            + Add
          </button>
        )}
      </div>
      {children}
    </div>
  )
}

function Card({ children }) {
  return <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">{children}</div>
}

function ActionBtn({ children, onClick, danger }) {
  return (
    <button onClick={onClick} className={`text-sm px-2 py-1 rounded transition ${danger ? "text-red-400 hover:text-red-300" : "text-slate-400 hover:text-white"}`}>
      {children}
    </button>
  )
}

/** Renamed from "Link" to avoid conflict with react-router-dom Link */
function ExternalLink({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline text-sm">{children}</a>
}

function StatusBadge({ status }) {
  const colors = {
    confirmed: "bg-green-900 text-green-300",
    pending: "bg-yellow-900 text-yellow-300",
    cancelled: "bg-red-900 text-red-300",
  }
  return <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors[status] || "bg-slate-700 text-slate-300"}`}>{status}</span>
}

function EmptyState({ message }) {
  return <p className="text-slate-500 text-center py-8">{message}</p>
}

function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-slate-800 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

function Input({ label, type = "text", value, onChange, required }) {
  return (
    <div>
      <label className="block text-slate-400 text-sm mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-600 focus:border-indigo-500 focus:outline-none transition"
      />
    </div>
  )
}

function Textarea({ label, value, onChange, required }) {
  return (
    <div>
      <label className="block text-slate-400 text-sm mb-1">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-600 focus:border-indigo-500 focus:outline-none transition h-24"
      />
    </div>
  )
}

function Select({ label, value, options, onChange }) {
  return (
    <div>
      <label className="block text-slate-400 text-sm mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-600 focus:border-indigo-500 focus:outline-none transition"
      >
        {options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  )
}

function SubmitBtn({ children, loading }) {
  return (
    <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition font-medium">
      {loading ? "Saving..." : children}
    </button>
  )
}

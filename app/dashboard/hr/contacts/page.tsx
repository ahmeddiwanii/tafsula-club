"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { HRLayout } from "../../../../components/layout/hr-layout"
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/card"
import { Button } from "../../../../components/ui/button"
import { Badge } from "../../../../components/ui/badge"
import { Input } from "../../../../components/ui/input"
import { Label } from "../../../../components/ui/label"
import { Textarea } from "../../../../components/ui/textarea"
import {
    Search, Plus, Trash2, Edit, Users, Mail, Phone, Building2,
    Contact, X, CheckCircle2, ExternalLink, Filter
} from "lucide-react"

interface ContactItem {
    id: string
    name: string
    email?: string
    phone?: string
    organization?: string
    role?: string
    description?: string
    howMet?: string
    tags?: string[]
    isGeneral: boolean
    visibility?: "PRIVATE" | "ORG" | "MEMBERS"
    addedBy: { id: string; name: string; email: string }
    createdAt: string
}

export default function HRContactsPage() {
    const { data: session } = useSession()
    const [contacts, setContacts] = useState<ContactItem[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [filterType, setFilterType] = useState<"all" | "org" | "members" | "personal">("all")
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        name: "", email: "", phone: "", organization: "",
        role: "", description: "", howMet: "", visibility: "ORG" as "PRIVATE" | "ORG" | "MEMBERS",
    })

    const fetchContacts = async () => {
        try {
            setLoading(true)
            const res = await fetch(`/api/contacts?search=${search}`)
            if (res.ok) {
                const data = await res.json()
                setContacts(data.contacts || [])
            }
        } catch { } finally { setLoading(false) }
    }

    useEffect(() => { fetchContacts() }, [])

    useEffect(() => {
        const timer = setTimeout(() => fetchContacts(), 300)
        return () => clearTimeout(timer)
    }, [search])

    const handleSubmit = async () => {
        if (!formData.name.trim()) return
        try {
            if (editingId) {
                const res = await fetch("/api/contacts", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: editingId, ...formData }),
                })
                if (res.ok) {
                    const data = await res.json()
                    setContacts(contacts.map(c => c.id === editingId ? data.contact : c))
                }
            } else {
                const res = await fetch("/api/contacts", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData),
                })
                if (res.ok) {
                    const data = await res.json()
                    setContacts([data.contact, ...contacts])
                }
            }
            resetForm()
        } catch { }
    }

    const handleDelete = async (id: string) => {
        try {
            const res = await fetch(`/api/contacts?id=${id}`, { method: "DELETE" })
            if (res.ok) {
                setContacts(contacts.filter(c => c.id !== id))
                setDeleteConfirm(null)
            }
        } catch { }
    }

    const visibilityOf = (c: ContactItem) =>
        c.visibility || (c.isGeneral ? "ORG" : "PRIVATE")

    const startEdit = (contact: ContactItem) => {
        setEditingId(contact.id)
        setFormData({
            name: contact.name, email: contact.email || "", phone: contact.phone || "",
            organization: contact.organization || "", role: contact.role || "",
            description: contact.description || "", howMet: contact.howMet || "",
            visibility: visibilityOf(contact),
        })
        setShowForm(true)
    }

    const resetForm = () => {
        setShowForm(false)
        setEditingId(null)
        setFormData({ name: "", email: "", phone: "", organization: "", role: "", description: "", howMet: "", visibility: "ORG" })
    }

    const filtered = contacts.filter(c => {
        const v = visibilityOf(c)
        if (filterType === "org") return v === "ORG"
        if (filterType === "members") return v === "MEMBERS"
        if (filterType === "personal") return v === "PRIVATE"
        return true
    })

    const stats = {
        total: contacts.length,
        org: contacts.filter(c => visibilityOf(c) === "ORG").length,
        members: contacts.filter(c => visibilityOf(c) === "MEMBERS").length,
        personal: contacts.filter(c => visibilityOf(c) === "PRIVATE").length,
    }

    return (
        <HRLayout orgName={session?.user?.name || "Organization"}>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "Fraunces, serif" }}>Contacts</h1>
                        <p className="text-sm text-gray-500 mt-0.5">Club networking book — keep useful people for the future</p>
                    </div>
                    <Button onClick={() => { resetForm(); setShowForm(true) }} className="hr-on-dark bg-pomegranate text-white hover:bg-pomegranate/90 gap-1.5" size="sm">
                        <Plus className="w-4 h-4" /> Add Contact
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                        { label: "Total", value: stats.total, icon: Contact, iconClass: "text-tile" },
                        { label: "Org only", value: stats.org, icon: Building2, iconClass: "text-emerald-500" },
                        { label: "All members", value: stats.members, icon: Users, iconClass: "text-sky-500" },
                        { label: "Private", value: stats.personal, icon: Users, iconClass: "text-amber-500" },
                    ].map(s => (
                        <Card key={s.label} className="border-0 shadow-sm">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-500">{s.label}</span>
                                    <s.icon className={`w-4 h-4 ${s.iconClass}`} />
                                </div>
                                <div className="text-2xl font-bold text-gray-900" style={{ fontFamily: "Fraunces, serif" }}>{s.value}</div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 bg-white" />
                    </div>
                    <div className="flex gap-1.5">
                        {([
                            ["all", "All"],
                            ["org", "Org only"],
                            ["members", "All members"],
                            ["personal", "Private"],
                        ] as const).map(([f, label]) => (
                            <button key={f} onClick={() => setFilterType(f)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterType === f ? "hr-on-dark bg-pomegranate text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}>
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Add/Edit Form Modal */}
                {showForm && (
                    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-gray-900">{editingId ? "Edit Contact" : "Add New Contact"}</h3>
                                <button onClick={resetForm} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <Label className="text-sm font-medium">Name *</Label>
                                        <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Contact name" className="mt-1" />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Email</Label>
                                        <Input value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="email@example.com" className="mt-1" />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Phone</Label>
                                        <Input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="+1 234 567 890" className="mt-1" />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Organization</Label>
                                        <Input value={formData.organization} onChange={e => setFormData({ ...formData, organization: e.target.value })} placeholder="Company name" className="mt-1" />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Role/Title</Label>
                                        <Input value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} placeholder="e.g. CEO, Sponsor" className="mt-1" />
                                    </div>
                                    <div className="col-span-2">
                                        <Label className="text-sm font-medium">How did you meet?</Label>
                                        <Input value={formData.howMet} onChange={e => setFormData({ ...formData, howMet: e.target.value })} placeholder="e.g. Tech conference 2025, LinkedIn" className="mt-1" />
                                    </div>
                                    <div className="col-span-2">
                                        <Label className="text-sm font-medium">Description / Notes</Label>
                                        <Textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="What can this contact help with? Any important details..." rows={3} className="mt-1" />
                                    </div>
                                    <div className="col-span-2 space-y-2">
                                        <Label className="text-sm font-medium">Visibility</Label>
                                        <div className="grid gap-2">
                                            {([
                                                ["ORG", "Organization only (bureau / HR)"],
                                                ["MEMBERS", "Public to all club members"],
                                                ["PRIVATE", "Private (only you + HR management)"],
                                            ] as const).map(([value, label]) => (
                                                <label key={value} className="flex items-center gap-2 cursor-pointer rounded-lg border border-gray-200 px-3 py-2 hover:bg-gray-50">
                                                    <input
                                                        type="radio"
                                                        name="visibility"
                                                        checked={formData.visibility === value}
                                                        onChange={() => setFormData({ ...formData, visibility: value })}
                                                        className="w-4 h-4 border-gray-300 text-tile focus:ring-tile"
                                                    />
                                                    <span className="text-sm text-gray-700">{label}</span>
                                                </label>
                                            ))}
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            Use “Organization only” for sensitive partners. Use “Public to all club members” for shared networking leads.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="px-6 py-4 border-t border-gray-100 flex gap-3 justify-end">
                                <Button variant="ghost" onClick={resetForm}>Cancel</Button>
                                <Button onClick={handleSubmit} className="hr-on-dark bg-pomegranate text-white hover:bg-pomegranate/90" disabled={!formData.name.trim()}>
                                    {editingId ? "Save Changes" : "Add Contact"}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Contacts Grid */}
                {loading ? (
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, i) => <div key={i} className="h-40 rounded-xl bg-gray-100 animate-pulse" />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <Card className="border-0 shadow-sm">
                        <CardContent className="py-16 text-center">
                            <Contact className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                            <p className="text-sm font-medium text-gray-500">No contacts found</p>
                            <p className="text-xs text-gray-400 mt-1">{search ? "Try adjusting your search" : "Add your first contact"}</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {filtered.map(contact => (
                            <Card key={contact.id} className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white group">
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-jasmine to-plaster flex items-center justify-center flex-shrink-0">
                                            <span className="text-sm font-bold text-tile">{contact.name.charAt(0).toUpperCase()}</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-semibold text-sm text-gray-900 truncate">{contact.name}</h4>
                                                {visibilityOf(contact) === "ORG" && (
                                                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">Org only</Badge>
                                                )}
                                                {visibilityOf(contact) === "MEMBERS" && (
                                                    <Badge className="bg-sky-50 text-sky-700 border-sky-200 text-[10px]">All members</Badge>
                                                )}
                                                {visibilityOf(contact) === "PRIVATE" && (
                                                    <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]">Private</Badge>
                                                )}
                                            </div>
                                            {contact.organization && <p className="text-xs text-gray-600 flex items-center gap-1"><Building2 className="w-3 h-3" />{contact.organization}</p>}
                                            {contact.role && <p className="text-xs text-gray-400">{contact.role}</p>}
                                            <div className="flex flex-col gap-0.5 mt-1.5">
                                                {contact.email && <p className="text-xs text-gray-500 flex items-center gap-1"><Mail className="w-3 h-3 text-gray-400" />{contact.email}</p>}
                                                {contact.phone && <p className="text-xs text-gray-500 flex items-center gap-1"><Phone className="w-3 h-3 text-gray-400" />{contact.phone}</p>}
                                            </div>
                                            {contact.howMet && <p className="text-xs text-[#7ec4be] mt-1.5 italic">🤝 {contact.howMet}</p>}
                                            {contact.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{contact.description}</p>}
                                            <p className="text-[10px] text-gray-300 mt-2">Added by {contact.addedBy.name}</p>
                                        </div>
                                    </div>
                                    {/* Actions */}
                                    <div className="flex gap-1.5 mt-3 pt-2 border-t border-gray-50 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button variant="ghost" size="sm" className="flex-1 h-7 text-xs text-gray-500 hover:text-tile" onClick={() => startEdit(contact)}>
                                            <Edit className="w-3 h-3 mr-1" /> Edit
                                        </Button>
                                        <Button variant="ghost" size="sm" className="flex-1 h-7 text-xs text-gray-500 hover:text-red-600" onClick={() => setDeleteConfirm(contact.id)}>
                                            <Trash2 className="w-3 h-3 mr-1" /> Delete
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Delete confirm */}
                {deleteConfirm && (
                    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Contact?</h3>
                            <p className="text-sm text-gray-500 mb-6">This action cannot be undone.</p>
                            <div className="flex gap-3 justify-end">
                                <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(deleteConfirm)} className="gap-1.5">
                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </HRLayout>
    )
}

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_BASE = 'http://127.0.0.1:8000';

const Dashboard = () => {
    const { user, profile, updateProfile, refreshProfile } = useAuth();
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [formData, setFormData] = useState({
        full_name: profile?.full_name || '',
        bio: profile?.bio || '',
        image: profile?.image || null,
    });
    const [imagePreview, setImagePreview] = useState(null);

    // Sync form when editing starts
    const startEditing = () => {
        setFormData({
            full_name: profile?.full_name || '',
            bio: profile?.bio || '',
            image: null,
        });
        setImagePreview(null);
        setSaveError('');
        setSaveSuccess(false);
        setEditing(true);
    };

    const cancelEditing = () => {
        setEditing(false);
        setImagePreview(null);
        setSaveError('');
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setFormData({ ...formData, image: file });
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result);
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setSaveError('');
        setSaveSuccess(false);

        const data = new FormData();
        data.append('full_name', formData.full_name);
        data.append('bio', formData.bio);
        if (formData.image) data.append('image', formData.image);

        const result = await updateProfile(data);

        setSaving(false);
        if (result.success) {
            setSaveSuccess(true);
            setEditing(false);
            await refreshProfile();
            setTimeout(() => setSaveSuccess(false), 3000);
        } else {
            setSaveError(
                typeof result.error === 'string'
                    ? result.error
                    : JSON.stringify(result.error)
            );
        }
    };

    // Avatar src: prefer preview → profile image URL → null
    const avatarSrc =
        imagePreview ||
        (profile?.image
            ? profile.image.startsWith('http')
                ? profile.image
                : `${API_BASE}${profile.image}`
            : null);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 py-10 px-4">
            <div className="max-w-3xl mx-auto space-y-6">

                {/* ── Header card ───────────────────────────────────── */}
                <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl">
                    {/* gradient banner */}
                    <div className="h-32 bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600" />

                    <div className="px-6 pb-6">
                        {/* Avatar */}
                        <div className="flex items-end justify-between -mt-12 mb-4">
                            <div className="relative">
                                {avatarSrc ? (
                                    <img
                                        src={avatarSrc}
                                        alt="Profile"
                                        className="h-24 w-24 rounded-2xl object-cover border-4 border-slate-900 shadow-xl"
                                    />
                                ) : (
                                    <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border-4 border-slate-900 shadow-xl flex items-center justify-center">
                                        <span className="text-3xl font-bold text-white select-none">
                                            {(profile?.full_name || user?.username || 'U')[0].toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                {profile?.verified && (
                                    <span className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1 border-2 border-slate-900">
                                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                )}
                            </div>

                            {!editing && (
                                <button
                                    onClick={startEditing}
                                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        {/* Name & bio */}
                        <h1 className="text-2xl font-bold text-white">
                            {profile?.full_name || user?.username || 'Your Name'}
                        </h1>
                        <p className="text-slate-400 text-sm mt-1">
                            {profile?.bio || 'No bio yet.'}
                        </p>

                        {/* Status badges */}
                        <div className="flex flex-wrap gap-2 mt-3">
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold
                                ${profile?.verified
                                    ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                                    : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'}`}>
                                {profile?.verified ? '✅ Verified' : '⏳ Pending Verification'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* ── Success toast ──────────────────────────────────── */}
                {saveSuccess && (
                    <div className="flex items-center gap-3 px-5 py-4 rounded-xl bg-green-500/20 border border-green-500/30 text-green-300 text-sm font-medium">
                        <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Profile updated successfully!
                    </div>
                )}

                {/* ── View mode ──────────────────────────────────────── */}
                {!editing && (
                    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl divide-y divide-white/10">
                        <h2 className="px-6 py-4 text-sm font-semibold text-slate-400 uppercase tracking-widest">
                            Profile Details
                        </h2>

                        {[
                            { label: 'Full Name', value: profile?.full_name || '—' },
                            { label: 'Bio', value: profile?.bio || '—' },
                            { label: 'User ID', value: profile?.user ?? '—' },
                        ].map(({ label, value }) => (
                            <div key={label} className="flex items-center justify-between px-6 py-4">
                                <span className="text-sm text-slate-400">{label}</span>
                                <span className="text-sm text-white font-medium text-right max-w-xs truncate">{value}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── Edit mode ──────────────────────────────────────── */}
                {editing && (
                    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl">
                        <h2 className="px-6 pt-5 pb-4 text-sm font-semibold text-slate-400 uppercase tracking-widest border-b border-white/10">
                            Edit Profile
                        </h2>

                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                            {/* Error alert */}
                            {saveError && (
                                <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
                                    <svg className="w-5 h-5 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                    {saveError}
                                </div>
                            )}

                            {/* Avatar preview + upload */}
                            <div className="flex items-center gap-5">
                                {avatarSrc ? (
                                    <img src={avatarSrc} alt="Preview" className="h-20 w-20 rounded-2xl object-cover border-2 border-white/20 shadow-lg" />
                                ) : (
                                    <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border-2 border-white/20 flex items-center justify-center">
                                        <span className="text-2xl font-bold text-white">
                                            {(profile?.full_name || 'U')[0].toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Profile Photo</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="block w-full text-sm text-slate-400
                                            file:mr-3 file:py-2 file:px-4
                                            file:rounded-lg file:border-0
                                            file:text-sm file:font-semibold
                                            file:bg-indigo-600 file:text-white
                                            hover:file:bg-indigo-500 cursor-pointer"
                                    />
                                </div>
                            </div>

                            {/* Full Name */}
                            <div>
                                <label htmlFor="full_name" className="block text-sm font-medium text-slate-300 mb-1">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    id="full_name"
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    placeholder="Your full name"
                                    className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                                />
                            </div>

                            {/* Bio */}
                            <div>
                                <label htmlFor="bio" className="block text-sm font-medium text-slate-300 mb-1">
                                    Bio
                                </label>
                                <textarea
                                    id="bio"
                                    name="bio"
                                    rows={3}
                                    value={formData.bio}
                                    onChange={handleChange}
                                    placeholder="Tell people a bit about yourself…"
                                    className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none"
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={cancelEditing}
                                    className="px-5 py-2.5 rounded-xl border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/10 transition-all duration-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold shadow-lg hover:opacity-90 hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {saving && (
                                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                    )}
                                    {saving ? 'Saving…' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* ── Account info card ──────────────────────────────── */}
                <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl divide-y divide-white/10">
                    <h2 className="px-6 py-4 text-sm font-semibold text-slate-400 uppercase tracking-widest">
                        Account Info
                    </h2>
                    <div className="flex items-center justify-between px-6 py-4">
                        <span className="text-sm text-slate-400">Session</span>
                        <span className="text-sm text-green-400 font-medium flex items-center gap-1.5">
                            <span className="h-2 w-2 bg-green-400 rounded-full animate-pulse inline-block" />
                            Active
                        </span>
                    </div>
                    <div className="flex items-center justify-between px-6 py-4">
                        <span className="text-sm text-slate-400">Last refreshed</span>
                        <span className="text-sm text-white font-medium">{new Date().toLocaleString()}</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;

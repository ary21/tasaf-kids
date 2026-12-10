import { useState, useEffect } from 'react'
import { apiClient } from '@/services/api'

export default function AdminDashboard({ onClose }) {
  const [stats, setStats] = useState(null)
  const [levels, setLevels] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [editingLevel, setEditingLevel] = useState(null)
  const [worldId, setWorldId] = useState('')
  const [worldName, setWorldName] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [requiredTier, setRequiredTier] = useState('premium')
  const [contentJson, setContentJson] = useState(
    '{\n  "id": "world_7",\n  "name": "Dunia Baru",\n  "description": "Eksplorasi spesial",\n  "missions": []\n}'
  )

  const loadData = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const [statsRes, levelsRes] = await Promise.all([
        apiClient.adminGetStats(),
        apiClient.adminListLevels(),
      ])
      setStats(statsRes)
      setLevels(levelsRes.levels || [])
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat data Admin CMS')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSaveDraft = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      JSON.parse(contentJson)
    } catch {
      setErrorMsg('JSON konten misi tidak valid! Periksa tanda kurung/koma.')
      return
    }

    try {
      if (editingLevel) {
        await apiClient.adminUpdateLevel(editingLevel.id, {
          world_name: worldName,
          difficulty,
          required_tier: requiredTier,
          content: contentJson,
        })
      } else {
        await apiClient.adminCreateLevel({
          world_id: worldId,
          world_name: worldName,
          difficulty,
          required_tier: requiredTier,
          content: contentJson,
        })
      }
      setEditingLevel(null)
      setWorldId('')
      setWorldName('')
      await loadData()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handlePublishToggle = async (lvl) => {
    try {
      if (lvl.is_draft) {
        await apiClient.adminPublishLevel(lvl.id)
      } else {
        await apiClient.adminUnpublishLevel(lvl.id)
      }
      await loadData()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleRollback = async (lvl) => {
    if (lvl.version <= 1) return
    try {
      await apiClient.adminRollbackLevel(lvl.id, lvl.version - 1)
      await loadData()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  return (
    <div
      data-testid="admin-dashboard"
      className="fixed inset-0 bg-slate-900 text-white z-50 overflow-y-auto p-4 pb-16"
    >
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h2 className="text-xl font-extrabold">🛠️ Admin CMS Tasaf Kids</h2>
            <p className="text-xs text-slate-400">
              Kelola level, versi konten, dan statistik pendapatan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-xs font-bold"
          >
            ✕ Tutup
          </button>
        </div>

        {errorMsg && (
          <div className="bg-rose-500/20 border border-rose-400 text-rose-200 p-3 rounded-xl text-xs mb-4">
            {errorMsg}
          </div>
        )}

        {/* Stats Summary (US-024) */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[11px] text-slate-300">Total Akun</p>
              <p className="text-2xl font-extrabold">{stats.total_users}</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[11px] text-slate-300">DAU Hari Ini</p>
              <p className="text-2xl font-extrabold text-emerald-400">
                {stats.dau}
              </p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[11px] text-slate-300">Pelanggan Premium</p>
              <p className="text-2xl font-extrabold text-amber-400">
                {stats.premium_subscribers}
              </p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[11px] text-slate-300">MRR Bulan Ini</p>
              <p className="text-lg font-extrabold text-indigo-300">
                Rp {(stats.monthly_revenue_idr || 0).toLocaleString('id-ID')}
              </p>
            </div>
          </div>
        )}

        {/* Level List (US-022 & US-023) */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6">
          <h3 className="font-bold text-sm mb-3">📚 Daftar Level ({levels.length})</h3>
          {loading ? (
            <p className="text-xs text-slate-400">Memuat level...</p>
          ) : (
            <div className="space-y-2.5">
              {levels.map((lvl) => (
                <div
                  key={lvl.id}
                  className="bg-white/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-sm">
                      {lvl.world_name}{' '}
                      <span className="text-xs text-slate-400">
                        ({lvl.world_id} · v{lvl.version})
                      </span>
                    </p>
                    <div className="flex gap-2 mt-1">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          lvl.is_draft
                            ? 'bg-amber-500/30 text-amber-200'
                            : 'bg-emerald-500/30 text-emerald-200'
                        }`}
                      >
                        {lvl.is_draft ? 'DRAFT' : 'LIVE'}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 font-bold uppercase">
                        {lvl.required_tier}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLevel(lvl)
                        setWorldId(lvl.world_id)
                        setWorldName(lvl.world_name)
                        setDifficulty(lvl.difficulty)
                        setRequiredTier(lvl.required_tier)
                        setContentJson(lvl.content)
                      }}
                      className="bg-slate-700 hover:bg-slate-600 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePublishToggle(lvl)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                        lvl.is_draft
                          ? 'bg-emerald-600 hover:bg-emerald-500'
                          : 'bg-amber-600 hover:bg-amber-500'
                      }`}
                    >
                      {lvl.is_draft ? 'Publish' : 'Unpublish'}
                    </button>
                    {lvl.version > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRollback(lvl)}
                        className="bg-purple-700 hover:bg-purple-600 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                      >
                        Rollback v{lvl.version - 1}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create / Edit Level Form (US-021) */}
        <form
          onSubmit={handleSaveDraft}
          className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-3"
        >
          <h3 className="font-bold text-sm">
            {editingLevel
              ? `✏️ Edit Level: ${editingLevel.world_id}`
              : '➕ Buat Draft Level Baru'}
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              disabled={Boolean(editingLevel)}
              value={worldId}
              onChange={(e) => setWorldId(e.target.value)}
              placeholder="world_id (mis: world_7)"
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={worldName}
              onChange={(e) => setWorldName(e.target.value)}
              placeholder="Nama Dunia"
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <select
              value={requiredTier}
              onChange={(e) => setRequiredTier(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="free">Free</option>
              <option value="premium">Premium</option>
            </select>
          </div>

          <textarea
            rows={6}
            value={contentJson}
            onChange={(e) => setContentJson(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl p-3 font-mono text-xs text-emerald-300"
          />

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 font-bold py-2.5 rounded-xl text-xs"
            >
              💾 Simpan sebagai Draft
            </button>
            {editingLevel && (
              <button
                type="button"
                onClick={() => setEditingLevel(null)}
                className="bg-slate-700 px-4 py-2.5 rounded-xl text-xs font-semibold"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

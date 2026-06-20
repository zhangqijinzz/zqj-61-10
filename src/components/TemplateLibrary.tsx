import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, X, Bookmark, Trash2, Plus, Check } from "lucide-react"
import { presetTemplates, templateCategories } from "@/data/templates"
import { useGameStore } from "@/store/useGameStore"
import type { MissionTemplate, TemplateCategory, Mission } from "@/types"

interface TemplateLibraryProps {
  onClose: () => void
  onAdd: (mission: Mission) => void
}

const categoryAllKey = "全部" as const
type FilterKey = typeof categoryAllKey | TemplateCategory

export default function TemplateLibrary({ onClose, onAdd }: TemplateLibraryProps) {
  const personalTemplates = useGameStore((s) => s.personalTemplates)
  const removeTemplate = useGameStore((s) => s.removeTemplate)

  const [activeFilter, setActiveFilter] = useState<FilterKey>(categoryAllKey)
  const [searchQuery, setSearchQuery] = useState("")
  const [previewTemplate, setPreviewTemplate] = useState<MissionTemplate | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [editDesc, setEditDesc] = useState("")
  const [justAdded, setJustAdded] = useState<string | null>(null)

  const allTemplates = useMemo(() => {
    return [...presetTemplates, ...personalTemplates]
  }, [personalTemplates])

  const filteredTemplates = useMemo(() => {
    let result = allTemplates
    if (activeFilter !== categoryAllKey) {
      result = result.filter((t) => t.category === activeFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      )
    }
    return result
  }, [allTemplates, activeFilter, searchQuery])

  const handlePreview = (template: MissionTemplate) => {
    setPreviewTemplate(template)
    setEditTitle(template.title)
    setEditDesc(template.description)
  }

  const handleAddFromPreview = () => {
    if (!previewTemplate) return
    const mission: Mission = {
      id: `mission-${Date.now()}`,
      title: editTitle.trim() || previewTemplate.title,
      description: editDesc.trim() || previewTemplate.description,
      completed: false,
      weekStart: new Date().toISOString().split("T")[0],
      emoji: previewTemplate.emoji,
    }
    onAdd(mission)
    setJustAdded(previewTemplate.id)
    setPreviewTemplate(null)
    setTimeout(() => setJustAdded(null), 1500)
  }

  const handleQuickAdd = (template: MissionTemplate) => {
    const mission: Mission = {
      id: `mission-${Date.now()}`,
      title: template.title,
      description: template.description,
      completed: false,
      weekStart: new Date().toISOString().split("T")[0],
      emoji: template.emoji,
    }
    onAdd(mission)
    setJustAdded(template.id)
    setTimeout(() => setJustAdded(null), 1500)
  }

  const filterTabs: { key: FilterKey; emoji: string; label: string }[] = [
    { key: categoryAllKey, emoji: "📋", label: "全部" },
    ...templateCategories.map((c) => ({ key: c.key, emoji: c.emoji, label: c.key })),
  ]

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="bg-white rounded-t-3xl w-full max-w-lg max-h-[85vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-5 pb-3 border-b border-amber-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl text-adventure-blue">
                📚 契约模板库
              </h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-adventure-blue/50 hover:text-adventure-blue hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adventure-blue/30" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索模板..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border-2 border-amber-200 font-body text-sm text-adventure-blue focus:border-adventure-orange focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-adventure-blue/30 hover:text-adventure-blue cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {filterTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-display transition-all cursor-pointer ${
                    activeFilter === tab.key
                      ? "bg-adventure-orange text-white shadow-adventure"
                      : "bg-amber-50 text-adventure-blue/60 hover:bg-amber-100"
                  }`}
                >
                  {tab.emoji} {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 pt-3">
            {filteredTemplates.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-4xl block mb-3">📭</span>
                <p className="font-body text-adventure-blue/50">
                  {searchQuery ? "没有找到匹配的模板" : "该分类暂无模板"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTemplates.map((template) => (
                  <motion.div
                    key={template.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`bg-gradient-to-b from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 ${
                      justAdded === template.id ? "ring-2 ring-adventure-teal" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl shrink-0 mt-0.5">{template.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-display text-adventure-blue text-sm truncate">
                            {template.title}
                          </h4>
                          {template.isCustom && (
                            <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-adventure-teal/10 text-adventure-teal text-[10px] font-display flex items-center gap-0.5">
                              <Bookmark className="w-2.5 h-2.5" />
                              我的
                            </span>
                          )}
                        </div>
                        <p className="font-body text-xs text-adventure-blue/50 line-clamp-2">
                          {template.description}
                        </p>
                        <div className="flex items-center gap-1.5 mt-2">
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-adventure-blue/50 text-[10px] font-display">
                            {template.category}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          onClick={() => handlePreview(template)}
                          className="px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-xs font-display text-adventure-blue hover:border-adventure-orange hover:text-adventure-orange transition-colors cursor-pointer"
                        >
                          预览
                        </button>
                        <button
                          onClick={() => handleQuickAdd(template)}
                          className="px-3 py-1.5 rounded-xl bg-adventure-orange/10 text-xs font-display text-adventure-orange hover:bg-adventure-orange/20 transition-colors cursor-pointer flex items-center justify-center gap-1"
                        >
                          {justAdded === template.id ? (
                            <>
                              <Check className="w-3 h-3" />
                              已添加
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              添加
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    {template.isCustom && (
                      <div className="mt-2 pt-2 border-t border-amber-100 flex justify-end">
                        <button
                          onClick={() => removeTemplate(template.id)}
                          className="text-xs text-red-400 hover:text-red-500 flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          删除模板
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {previewTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4"
            onClick={() => setPreviewTemplate(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-4">
                <span className="text-4xl">{previewTemplate.emoji}</span>
              </div>

              <h3 className="font-display text-lg text-adventure-blue text-center mb-1">
                模板预览与微调
              </h3>
              <p className="font-body text-xs text-adventure-blue/40 text-center mb-4">
                可以修改标题和描述后再添加到本周契约
              </p>

              <div className="mb-3">
                <label className="font-body text-xs text-adventure-blue/60 mb-1 block">
                  契约标题
                </label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-amber-200 font-body text-sm text-adventure-blue focus:border-adventure-orange focus:outline-none transition-colors"
                />
              </div>

              <div className="mb-5">
                <label className="font-body text-xs text-adventure-blue/60 mb-1 block">
                  契约描述
                </label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-amber-200 font-body text-sm text-adventure-blue focus:border-adventure-orange focus:outline-none resize-none transition-colors"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setPreviewTemplate(null)}
                  className="btn-ghost flex-1"
                >
                  取消
                </button>
                <button
                  onClick={handleAddFromPreview}
                  className="btn-adventure flex-1"
                >
                  <Plus className="w-4 h-4" />
                  添加到契约
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  )
}

import { useState } from 'react';
import { Code2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { createId } from '@/services/profileService';
import type { SkillCategory, SkillEntry, SkillProficiency } from '@/types/profile';
import { ConfirmDialog } from './ConfirmDialog';
import { FormField, inputClassName } from './FormControls';

const CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'Frameworks and Libraries',
  'Databases',
  'Development Tools',
  'Core Computer Science Subjects',
  'Soft Skills',
];

const PROFICIENCIES: SkillProficiency[] = ['Beginner', 'Intermediate', 'Advanced'];

const proficiencyTone: Record<SkillProficiency, BadgeTone> = {
  Beginner: 'slate',
  Intermediate: 'navy',
  Advanced: 'purple',
};

interface SkillsSectionProps {
  skills: SkillEntry[];
  onChange: (next: SkillEntry[]) => void;
}

export function SkillsSection({ skills, onChange }: SkillsSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming Languages');
  const [proficiency, setProficiency] = useState<SkillProficiency>('Intermediate');
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<SkillEntry | null>(null);

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setCategory('Programming Languages');
    setProficiency('Intermediate');
    setError('');
    setFormOpen(true);
  };

  const openEdit = (skill: SkillEntry) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setProficiency(skill.proficiency);
    setError('');
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Skill name is required.');
      return;
    }

    const duplicate = skills.some(
      (s) => s.id !== editingId && s.name.toLowerCase() === trimmed.toLowerCase() && s.category === category,
    );
    if (duplicate) {
      setError('This skill already exists in the selected category.');
      return;
    }

    if (editingId) {
      onChange(skills.map((s) => (s.id === editingId ? { ...s, name: trimmed, category, proficiency } : s)));
    } else {
      onChange([...skills, { id: createId('sk'), name: trimmed, category, proficiency }]);
    }
    setFormOpen(false);
  };

  const grouped = CATEGORIES.map((cat) => ({
    category: cat,
    items: skills.filter((s) => s.category === cat),
  }));

  return (
    <Card>
      <SectionHeader
        title="Technical Skills"
        subtitle="Organize your technical stack and core competencies by category"
        action={
          <Button type="button" size="sm" onClick={openAdd}>
            <Plus size={15} /> Add Skill
          </Button>
        }
      />

      {formOpen && (
        <form onSubmit={handleSave} className="mb-6 rounded-xl border border-accent-200 bg-accent-50/40 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-navy-900">{editingId ? 'Edit Skill' : 'Add New Skill'}</h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-600"
              aria-label="Close skill form"
            >
              <X size={16} />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <FormField id="skill-name" label="Skill Name" required error={error}>
              <input
                id="skill-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="e.g., Spring Boot, Docker, DSA"
                className={inputClassName(Boolean(error))}
              />
            </FormField>

            <FormField id="skill-category" label="Category" required>
              <select
                id="skill-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className={inputClassName()}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField id="skill-proficiency" label="Proficiency Level" required>
              <select
                id="skill-proficiency"
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value as SkillProficiency)}
                className={inputClassName()}
              >
                {PROFICIENCIES.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              {editingId ? 'Update Skill' : 'Save Skill'}
            </Button>
          </div>
        </form>
      )}

      {skills.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
            <Code2 size={20} />
          </div>
          <p className="mt-3 text-sm font-medium text-navy-900">No skills added yet</p>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Add programming languages, frameworks, databases, and CS subjects to strengthen your resume.
          </p>
          <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={openAdd}>
            <Plus size={14} /> Add your first skill
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {grouped.map(({ category: cat, items }) => (
            <div key={cat} className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-navy-900">{cat}</h3>
                <span className="text-xs font-medium text-slate-500">{items.length}</span>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-slate-400">No skills in this category</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <div
                      key={skill.id}
                      className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm"
                    >
                      <span className="text-sm font-medium text-navy-900">{skill.name}</span>
                      <Badge tone={proficiencyTone[skill.proficiency]}>{skill.proficiency}</Badge>
                      <div className="ml-0.5 flex items-center gap-0.5 border-l border-slate-200 pl-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(skill)}
                          className="rounded p-1 text-slate-400 hover:bg-navy-50 hover:text-navy-700"
                          aria-label={`Edit ${skill.name}`}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(skill)}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${skill.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Skill"
        description={`Are you sure you want to remove "${deleteTarget?.name ?? ''}" from ${deleteTarget?.category ?? ''}?`}
        confirmLabel="Remove"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onChange(skills.filter((s) => s.id !== deleteTarget.id));
            setDeleteTarget(null);
          }
        }}
      />
    </Card>
  );
}

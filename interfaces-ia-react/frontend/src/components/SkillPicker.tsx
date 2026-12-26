import type { SkillSummary } from '../api/types'

interface Props {
  skills: SkillSummary[]
  value: string
  onChange: (name: string) => void
  disabled?: boolean
}

// Selector de skill con la descripción de la elegida debajo.
export function SkillPicker({ skills, value, onChange, disabled }: Props) {
  const selected = skills.find((s) => s.name === value)
  return (
    <div className="field">
      <label htmlFor="skill">Skill</label>
      <select id="skill" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        {skills.map((skill) => (
          <option key={skill.name} value={skill.name}>
            {skill.name}
          </option>
        ))}
      </select>
      {/* La descripción ayuda a elegir sin saberse pstack de memoria. */}
      {selected?.description && <p className="hint">{selected.description}</p>}
    </div>
  )
}

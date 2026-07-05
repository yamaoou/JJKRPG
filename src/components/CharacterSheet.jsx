import { useState, useEffect, useRef, useCallback } from 'react'
import { getCharacter, upsertCharacter, fileToDataUrl } from '../utils/storage.js'

function Field({ label, value, onChange, placeholder }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input
        className="field-input"
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

function TextAreaField({ label, value, onChange, rows = 3 }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <textarea
        className="field-textarea"
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

function StatBar({ icon, label, value, max, onChange, onMaxChange, colorClass }) {
  const pct = Math.max(0, Math.min(100, (Number(value) / Number(max || 100)) * 100))
  return (
    <div className="statbar-row">
      <span className="stat-icon">{icon}</span>
      <span className="stat-label">{label}</span>
      <div className={`statbar-track ${colorClass}`}>
        <div className="statbar-fill" style={{ width: `${pct}%` }} />
      </div>
      <input className="stat-num" type="number" value={value} onChange={(e) => onChange(e.target.value)} />
      <span className="stat-slash">/</span>
      <input className="stat-num stat-num-max" type="number" value={max} onChange={(e) => onMaxChange && onMaxChange(e.target.value)} />
    </div>
  )
}

function AttrRow({ icon, label, value, onChange }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <div className="attr-row">
      <span className="stat-icon">{icon}</span>
      <span className="stat-label">{label}</span>
      <div className="attr-track">
        <div className="attr-fill" style={{ width: `${pct}%` }} />
      </div>
      <input className="stat-num" type="number" min="0" max="100" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

export default function CharacterSheet({ characterId, onBack }) {
  const [character, setCharacter] = useState(null)
  const [saveState, setSaveState] = useState('saved')
  const fileInputRef = useRef(null)
  const saveTimeout = useRef(null)

  useEffect(() => {
    setCharacter(getCharacter(characterId))
  }, [characterId])

  useEffect(() => {
    if (!character) return
    setSaveState('saving')
    if (saveTimeout.current) clearTimeout(saveTimeout.current)
    saveTimeout.current = setTimeout(() => {
      upsertCharacter({ ...character, updatedAt: Date.now() })
      setSaveState('saved')
    }, 500)
    return () => clearTimeout(saveTimeout.current)
  }, [character])

  const update = useCallback((key, value) => {
    setCharacter((prev) => ({ ...prev, [key]: value }))
  }, [])

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1.5 * 1024 * 1024) {
      alert('Escolha uma imagem menor, até 1,5MB (o storage é local no navegador).')
      return
    }
    const dataUrl = await fileToDataUrl(file)
    update('foto', dataUrl)
  }

  if (!character) return <p className="loading-text">Carregando ficha...</p>

  return (
    <div className="sheet">
      <div className="sheet-topbar">
        <button className="btn-ghost" onClick={onBack}>← Voltar</button>
        <span className={`save-indicator ${saveState}`}>
          {saveState === 'saving' ? 'Salvando…' : 'Salvo ✓'}
        </span>
      </div>

      <section className="panel panel-personal">
        <div className="panel-photo-col">
          <div className="photo-frame" onClick={() => fileInputRef.current?.click()}>
            {character.foto ? (
              <img src={character.foto} alt="Foto do personagem" />
            ) : (
              <div className="photo-placeholder"><span>+ Adicionar foto</span></div>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoChange} />
          <span className="vertical-tag">領域展開</span>
        </div>

        <div className="panel-fields-col">
          <h2 className="panel-title"><span className="panel-title-jp">個人データ</span> Ficha Pessoal</h2>
          <Field label="Nome" value={character.nome} onChange={(v) => update('nome', v)} />
          <div className="field-grid-3">
            <Field label="Idade" value={character.idade} onChange={(v) => update('idade', v)} />
            <Field label="Peso" value={character.peso} onChange={(v) => update('peso', v)} />
            <Field label="Altura" value={character.altura} onChange={(v) => update('altura', v)} />
          </div>
          <Field label="Pronomes" value={character.pronomes} onChange={(v) => update('pronomes', v)} />
          <TextAreaField label="Personalidade" value={character.personalidade} onChange={(v) => update('personalidade', v)} />
          <Field label="Afiliação" value={character.afiliacao} onChange={(v) => update('afiliacao', v)} />
          <Field label="Grau" value={character.grau} onChange={(v) => update('grau', v)} />
        </div>
      </section>

      <section className="panel">
        <h2 className="panel-title panel-title-purple">Meu Combate</h2>
        <div className="field-grid-2">
          <Field label="🔥 Técnica Amaldiçoada" value={character.tecnicaAmaldicoada} onChange={(v) => update('tecnicaAmaldicoada', v)} />
          <Field label="🌙 Técnica Reversa" value={character.tecnicaReversa} onChange={(v) => update('tecnicaReversa', v)} />
          <Field label="✊ Expansão de Domínio" value={character.expansaoDominio} onChange={(v) => update('expansaoDominio', v)} />
          <Field label="🗡️ Arma Amaldiçoada" value={character.armaAmaldicoada} onChange={(v) => update('armaAmaldicoada', v)} />
          <Field label="⛓️ Pacto Vinculativo" value={character.pactoVinculativo} onChange={(v) => update('pactoVinculativo', v)} />
        </div>
        <TextAreaField label="➕ Pontos Fortes" value={character.pontosFortes} onChange={(v) => update('pontosFortes', v)} />
        <TextAreaField label="❗ Limitações" value={character.limitacoes} onChange={(v) => update('limitacoes', v)} />
      </section>

      <section className="panel">
        <h2 className="panel-title panel-title-purple">Bônus</h2>
        <div className="field-grid-2">
          <TextAreaField label="❔ Curiosidades" value={character.curiosidades} onChange={(v) => update('curiosidades', v)} rows={2} />
          <TextAreaField label="📖 Lore" value={character.lore} onChange={(v) => update('lore', v)} rows={2} />
          <TextAreaField label="👍 Gostos" value={character.gostos} onChange={(v) => update('gostos', v)} rows={2} />
          <TextAreaField label="💴 Monetários" value={character.monetarios} onChange={(v) => update('monetarios', v)} rows={2} />
          <TextAreaField label="👎 Desgostos" value={character.desgostos} onChange={(v) => update('desgostos', v)} rows={2} />
          <TextAreaField label="👤 Aparência" value={character.aparencia} onChange={(v) => update('aparencia', v)} rows={2} />
        </div>
      </section>

      <section className="panel panel-combat">
        <h2 className="panel-title"><span className="panel-title-jp">戦闘ステータス</span> Ficha de Combate</h2>

        <StatBar icon="⚡" label="Energia Amaldiçoada" value={character.energiaAmaldicoada} max={character.energiaAmaldicoadaMax || 100} onChange={(v) => update('energiaAmaldicoada', v)} onMaxChange={(v) => update('energiaAmaldicoadaMax', v)} colorClass="bar-purple" />
        <StatBar icon="❤️" label="HP" value={character.hp} max={character.hpMax} onChange={(v) => update('hp', v)} onMaxChange={(v) => update('hpMax', v)} colorClass="bar-red" />

        <div className="attr-grid">
          <AttrRow icon="💥" label="Força" value={character.forca} onChange={(v) => update('forca', v)} />
          <AttrRow icon="🛡️" label="Resistência" value={character.resistencia} onChange={(v) => update('resistencia', v)} />
          <AttrRow icon="🏃" label="Velocidade" value={character.velocidade} onChange={(v) => update('velocidade', v)} />
          <AttrRow icon="🌀" label="Mobilidade" value={character.mobilidade} onChange={(v) => update('mobilidade', v)} />
          <AttrRow icon="🎯" label="Precisão" value={character.precisao} onChange={(v) => update('precisao', v)} />
          <AttrRow icon="🧿" label="Controle da Energia" value={character.controleEnergia} onChange={(v) => update('controleEnergia', v)} />
          <AttrRow icon="🧠" label="Inteligência" value={character.inteligencia} onChange={(v) => update('inteligencia', v)} />
          <AttrRow icon="👁️" label="Percepção" value={character.percepcao} onChange={(v) => update('percepcao', v)} />
          <AttrRow icon="🥋" label="Combate Corpo a Corpo" value={character.combateCorpoACorpo} onChange={(v) => update('combateCorpoACorpo', v)} />
          <AttrRow icon="✨" label="Eficiência da Técnica" value={character.eficienciaTecnica} onChange={(v) => update('eficienciaTecnica', v)} />
          <AttrRow icon="🔷" label="Refinamento de Domínio" value={character.refinamentoDominio} onChange={(v) => update('refinamentoDominio', v)} />
          <AttrRow icon="💜" label="Carisma" value={character.carisma} onChange={(v) => update('carisma', v)} />
          <AttrRow icon="🌀" label="Sanidade" value={character.sanidade} onChange={(v) => update('sanidade', v)} />
        </div>

        <TextAreaField label="Anotações" value={character.anotacoes} onChange={(v) => update('anotacoes', v)} rows={4} />
      </section>
    </div>
  )
}

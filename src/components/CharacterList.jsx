import {
  createBlankCharacter,
  upsertCharacter,
  deleteCharacter,
} from '../utils/storage.js'

function CharacterCard({ character, onOpen, onDelete }) {
  return (
    <div className="char-card" onClick={() => onOpen(character.id)}>
      <div className="char-card-photo">
        {character.foto ? (
          <img src={character.foto} alt={character.nome || 'Personagem'} />
        ) : (
          <span className="char-card-photo-placeholder">術</span>
        )}
      </div>
      <div className="char-card-info">
        <h3>{character.nome || 'Sem nome'}</h3>
        <p>{character.grau ? `Grau ${character.grau}` : 'Grau não definido'}</p>
        <p className="char-card-affil">{character.afiliacao || '—'}</p>
      </div>
      <button
        className="char-card-delete"
        title="Excluir personagem"
        onClick={(e) => {
          e.stopPropagation()
          onDelete(character.id)
        }}
      >
        ✕
      </button>
    </div>
  )
}

export default function CharacterList({ characters, onOpen, onRefresh }) {
  function handleCreate() {
    const novo = createBlankCharacter()
    upsertCharacter(novo)
    onOpen(novo.id)
  }

  function handleDelete(id) {
    if (!confirm('Excluir este personagem permanentemente?')) return
    deleteCharacter(id)
    onRefresh()
  }

  return (
    <div className="char-list">
      <div className="char-list-header">
        <h2>Seus personagens</h2>
        <button className="btn-primary" onClick={handleCreate}>
          + Novo personagem
        </button>
      </div>

      {characters.length === 0 ? (
        <div className="char-list-empty">
          <p>領域展開</p>
          <p>Nenhum personagem criado ainda. Crie o primeiro registro.</p>
        </div>
      ) : (
        <div className="char-grid">
          {characters
            .slice()
            .sort((a, b) => b.updatedAt - a.updatedAt)
            .map((c) => (
              <CharacterCard
                key={c.id}
                character={c}
                onOpen={onOpen}
                onDelete={handleDelete}
              />
            ))}
        </div>
      )}
    </div>
  )
}
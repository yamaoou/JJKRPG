import { useState, useEffect } from 'react'
import CharacterList from './components/CharacterList.jsx'
import CharacterSheet from './components/CharacterSheet.jsx'
import { getAllCharacters } from './utils/storage.js'

export default function App() {
  const [characters, setCharacters] = useState([])
  const [activeId, setActiveId] = useState(null)

  useEffect(() => {
    setCharacters(getAllCharacters())
  }, [])

  function refreshList() {
    setCharacters(getAllCharacters())
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <span className="app-header-kanji">呪術廻戦</span>
          <div className="app-header-titles">
            <h1>FICHA DE FEITICEIRO</h1>
            <p>個人データ ― registro de exorcista</p>
          </div>
        </div>
      </header>

      <main className="app-main">
        {activeId === null ? (
          <CharacterList
            characters={characters}
            onOpen={(id) => setActiveId(id)}
            onRefresh={refreshList}
          />
        ) : (
          <CharacterSheet
            characterId={activeId}
            onBack={() => {
              setActiveId(null)
              refreshList()
            }}
          />
        )}
      </main>

      <footer className="app-footer">
        <span>Seus dados ficam salvos neste navegador ・ 東京呪術高等専門学校</span>
      </footer>
    </div>
  )
}
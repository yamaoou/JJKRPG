// storage.js
// Guarda TUDO (dados do personagem + foto em base64) no localStorage.
// Quando a pessoa voltar no site, os dados continuam lá, porque o navegador
// mantém o localStorage salvo até que a própria pessoa limpe os dados do site.

const STORAGE_KEY = 'jjk-fichas-personagens'

export function getAllCharacters() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    console.error('Erro ao ler personagens:', e)
    return []
  }
}

export function saveAllCharacters(characters) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(characters))
    return true
  } catch (e) {
    console.error('Erro ao salvar (localStorage cheio?):', e)
    return false
  }
}

export function getCharacter(id) {
  return getAllCharacters().find((c) => c.id === id) || null
}

export function upsertCharacter(character) {
  const all = getAllCharacters()
  const idx = all.findIndex((c) => c.id === character.id)
  if (idx >= 0) all[idx] = character
  else all.push(character)
  saveAllCharacters(all)
  return character
}

export function deleteCharacter(id) {
  saveAllCharacters(getAllCharacters().filter((c) => c.id !== id))
}

export function generateId() {
  return `char-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function createBlankCharacter() {
  return {
    id: generateId(),
    updatedAt: Date.now(),
    foto: null, // base64 da imagem

    nome: '', idade: '', peso: '', altura: '', pronomes: '',
    personalidade: '', afiliacao: '', grau: '',

    tecnicaAmaldicoada: '', tecnicaReversa: '', expansaoDominio: '',
    armaAmaldicoada: '', pactoVinculativo: '', pontosFortes: '', limitacoes: '',

    curiosidades: '', gostos: '', desgostos: '', lore: '', monetarios: '', aparencia: '',

    energiaAmaldicoada: 50, energiaAmaldicoadaMax: 100, hp: 50, hpMax: 100,
    forca: 0, resistencia: 0, velocidade: 0, mobilidade: 0, precisao: 0,
    controleEnergia: 0, inteligencia: 0, percepcao: 0, combateCorpoACorpo: 0,
    eficienciaTecnica: 0, refinamentoDominio: 0, carisma: 0, sanidade: 100,

    anotacoes: '',
  }
}

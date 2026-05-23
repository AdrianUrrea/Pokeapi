import { useEffect, useState } from 'react';
import { PokemonCard } from '../components/PokemonCard';
import { getPokemonDetails } from '../services/PokemonService';
import type { PokemonDetail } from '../types/Pokemon';

const GENERATIONS = [
  { id: 1, name: 'Gen 1', limit: 151, offset: 0 },
  { id: 2, name: 'Gen 2', limit: 100, offset: 151 },
  { id: 3, name: 'Gen 3', limit: 135, offset: 251 },
  { id: 4, name: 'Gen 4', limit: 107, offset: 386 },
  { id: 5, name: 'Gen 5', limit: 156, offset: 493 },
  { id: 6, name: 'Gen 6', limit: 72, offset: 649 },
  { id: 7, name: 'Gen 7', limit: 88, offset: 721 },
  { id: 8, name: 'Gen 8', limit: 96, offset: 809 },
  { id: 9, name: 'Gen 9', limit: 120, offset: 905 },
];

export const Home = () => {
  const [allPokemon, setAllPokemon] = useState<{ name: string; url: string }[]>([]);
  const [filteredPokemon, setFilteredPokemon] = useState<{ name: string; url: string }[]>([]);
  const [types, setTypes] = useState<{ name: string }[]>([]);
  const [currentGen, setCurrentGen] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [compareList, setCompareList] = useState<PokemonDetail[]>([]);

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('pokemon_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('pokemon_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    fetch('https://pokeapi.co/api/v2/type?limit=18')
      .then(res => res.json())
      .then(data => setTypes(data.results))
      .catch(err => console.error("Error cargando tipos", err));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const gen = GENERATIONS.find(g => g.id === currentGen) || GENERATIONS[0];

    fetch(`https://pokeapi.co/api/v2/pokemon?limit=${gen.limit}&offset=${gen.offset}`)
      .then(res => {
        if (!res.ok) throw new Error('Error al conectar con la PokéAPI');
        return res.json();
      })
      .then(data => {
        setAllPokemon(data.results);
        setFilteredPokemon(data.results);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [currentGen]);

  useEffect(() => {
    let result = allPokemon;

    if (searchTerm.trim() !== '') {
      result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    if (selectedType !== '') {
      setLoading(true);
      fetch(`https://pokeapi.co/api/v2/type/${selectedType}`)
        .then(res => res.json())
        .then(data => {
          const pokemonOfCurrentType = data.pokemon.map((p: any) => p.pokemon.name);
          const finalFilter = result.filter(p => pokemonOfCurrentType.includes(p.name));
          setFilteredPokemon(finalFilter);
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
        });
      return;
    }

    setFilteredPokemon(result);
  }, [searchTerm, selectedType, allPokemon]);

  const toggleFavorite = (name: string, e: React.MouseEvent) => {
    e.preventDefault();
    setFavorites(prev =>
      prev.includes(name) ? prev.filter(f => f !== name) : [...prev, name]
    );
  };

  const handleCompareSelect = (url: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    getPokemonDetails(url).then(details => {
      setCompareList(prev => {
        const isAlreadySelected = prev.some(p => p.id === details.id);
        if (isAlreadySelected) {
          return prev.filter(p => p.id !== details.id);
        }
        if (prev.length >= 2) {
          alert("Ya seleccionaste 2 Pokémon. Quita uno para agregar otro.");
          return prev;
        }
        return [...prev, details];
      });
    }).catch(err => console.error("Error al obtener detalles para comparar", err));
  };

  const getStatValue = (pokemon: PokemonDetail, statName: string) => {
    return pokemon.stats.find(s => s.stat.name === statName)?.base_stat || 0;
  };

  const statNames = ['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed'];

  return (
    <div className="container">
      <h1>Pokédex</h1>

      <div className="gen-tabs">
        {GENERATIONS.map(gen => (
          <button
            key={gen.id}
            className={`gen-tab-btn ${currentGen === gen.id ? 'active-tab' : ''}`}
            onClick={() => {
              setCurrentGen(gen.id);
              setSelectedType('');
            }}
          >
            {gen.name}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <input
          type="text"
          placeholder="Buscar por nombre"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="type-select"
        >
          <option value="">SELECCIONAR TIPO A BUSCAR</option>
          {types.map(t => (
            <option key={t.name} value={t.name}>
              {t.name.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {compareList.length > 0 && (
        <div className="compare-panel">
          <div className="compare-header">
            <h2>Comparador de Estadísticas Base</h2>
            <button className="clear-compare-btn" onClick={() => setCompareList([])}>Limpiar</button>
          </div>
          
          <div className="compare-grid">
            <div className="compare-pokemon-meta">
              <div className="p1-meta">
                <img src={compareList[0].sprites.front_default} alt={compareList[0].name} />
                <span className="p1-name">{compareList[0].name.toUpperCase()}</span>
              </div>
              <div className="vs-divider">VS</div>
              <div className="p2-meta">
                {compareList[1] ? (
                  <>
                    <img src={compareList[1].sprites.front_default} alt={compareList[1].name} />
                    <span className="p2-name">{compareList[1].name.toUpperCase()}</span>
                  </>
                ) : (
                  <span className="awaiting-text">Selecciona otro Pokémon de la lista...</span>
                )}
              </div>
            </div>

            {compareList[1] && statNames.map(stat => {
              const val1 = getStatValue(compareList[0], stat);
              const val2 = getStatValue(compareList[1], stat);
              const cleanName = stat.replace('special-', 'sp. ').toUpperCase();

              return (
                <div key={stat} className="compare-row">
                  <span className={`compare-num p1-num ${val1 > val2 ? 'stat-winner' : ''}`}>{val1}</span>
                  <div className="compare-bars-container">
                    <span className="compare-stat-label">{cleanName}</span>
                    <div className="dual-bar">
                      <div className="bar-p1" style={{ width: `${(val1 / 255) * 100}%` }}></div>
                      <div className="bar-p2" style={{ width: `${(val2 / 255) * 100}%` }}></div>
                    </div>
                  </div>
                  <span className={`compare-num p2-num ${val2 > val1 ? 'stat-winner' : ''}`}>{val2}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {loading && <h2 className="state-message">Cargando datos de la generación...</h2>}
      {error && <h2 className="state-message error-message">Error: {error}</h2>}

      {!loading && !error && (
        filteredPokemon.length === 0 ? (
          <h2 className="state-message">No se encontraron ningún Pokémon que coincida con el filtro.</h2>
        ) : (
          <div className="pokemon-grid">
            {filteredPokemon.map(p => {
              const isSelectedInCompare = compareList.some(item => item.name === p.name);
              return (
                <div key={p.name} style={{ position: 'relative' }}>
                  <PokemonCard url={p.url} />
                  
                  <button
                    onClick={(e) => toggleFavorite(p.name, e)}
                    className={`fav-button ${favorites.includes(p.name) ? 'is-fav' : ''}`}
                  >
                    {favorites.includes(p.name) ? '★' : '☆'}
                  </button>

                  <button 
                    onClick={(e) => handleCompareSelect(p.url, e)}
                    className={`compare-select-btn ${isSelectedInCompare ? 'in-compare' : ''}`}
                  >
                    {isSelectedInCompare ? 'Quitar' : '⚙ Comparar'}
                  </button>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
};
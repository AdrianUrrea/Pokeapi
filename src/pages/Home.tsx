import { useEffect, useState } from 'react';
import type { Pokemon } from '../types/Pokemon';
import { getPokemonList } from '../services/PokemonService';
import { PokemonCard } from '../components/PokemonCard';

export const Home = () => {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getPokemonList(151)
      .then(data => {
        setPokemons(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Cargando Pokédex...</p>;
  if (error) return <p>Hubo un error al conectar con el laboratorio del Prof. Oak.</p>;

  return (
    <div className="pokedex-grid">
      {pokemons.map(p => (
        <PokemonCard key={p.name} url={p.url} />
      ))}
    </div>
  );
};
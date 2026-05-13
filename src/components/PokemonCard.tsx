import { useEffect, useState } from 'react';
import type { PokemonDetail } from '../types/Pokemon';
import { getPokemonDetails } from '../services/PokemonService';

interface Props {
  url: string;
}

export const PokemonCard = ({ url }: Props) => {
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);

  useEffect(() => {
    getPokemonDetails(url)
      .then(setPokemon)
      .catch(err => console.error("Error loading pokemon", err));
  }, [url]);

  if (!pokemon) return <div className="card-skeleton">Loading...</div>;

  return (
    <div className="pokemon-card">
      <img 
        src={pokemon.sprites.other['official-artwork'].front_default} 
        alt={pokemon.name} 
      />
      <span>#{pokemon.id.toString().padStart(3, '0')}</span>
      <h3>{pokemon.name.toUpperCase()}</h3>
      <div className="types">
        {pokemon.types.map(t => (
          <span key={t.type.name} className={`type-${t.type.name}`}>
            {t.type.name}
          </span>
        ))}
      </div>
    </div>
  );
};
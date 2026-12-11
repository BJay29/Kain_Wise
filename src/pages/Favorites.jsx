import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { EmptyState, FavoriteButton, FoodArt, PageHeader } from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { costRecipe } from '../lib/engine.js';
import { formatPeso } from '../lib/format.js';

export default function Favorites() {
  const { favorites, recipeMap, menuItems, merchantMap, ingMap, pantry, prefs, user } = useApp();
  const items = favorites
    .map((f) => {
      if (f.type === 'recipe') {
        const r = recipeMap[f.id];
        if (!r) return null;
        const c = costRecipe(r, ingMap, pantry, prefs.people);
        return { key: `r-${f.id}`, type: f.type, id: f.id, to: `/recipe/${f.id}`, dish: f.id, emoji: r.emoji, hue: r.hue, name: r.name, sub: `Cook at Home · ${r.time} min`, price: c.missingCost, priceNote: 'to cook' };
      }
      const i = menuItems.find((x) => x.id === f.id);
      if (!i) return null;
      return { key: `m-${f.id}`, type: f.type, id: f.id, to: `/meal/${f.id}`, dish: i.dishId || i.id, emoji: i.emoji, hue: i.hue, name: i.name, sub: `${merchantMap[i.merchantId]?.name}${i.available ? '' : ' · Sold out today'}`, price: i.price * prefs.people, priceNote: 'to buy' };
    })
    .filter(Boolean);

  return (
    <div className="container section">
      <PageHeader eyebrow={`Hi, ${user.name.split(' ')[0]}!`} title="Your favorite meals">
        Prices update automatically as ingredient and menu prices change.
      </PageHeader>
      {items.length ? (
        <div className="menu-list">
          {items.map((it) => (
            <Link key={it.key} to={it.to} className="menu-row">
              <FoodArt dish={it.dish} emoji={it.emoji} hue={it.hue} size="sm" />
              <div className="menu-row__body">
                <b>{it.name}</b>
                <span className="caption">{it.sub}</span>
              </div>
              <span className="menu-row__price">
                <span className="price price--sm">{formatPeso(it.price)}</span>
                <span className="caption">{it.priceNote}</span>
              </span>
              <FavoriteButton type={it.type} id={it.id} />
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState icon="heart" title="No favorites yet" action={<Link to="/finder" className="btn btn--primary"><Icon name="search" size={16} /> Find meals</Link>}>
          Tap the heart on any recipe or meal to save it here.
        </EmptyState>
      )}
    </div>
  );
}

import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Badge, BudgetMeter, FavoriteButton, FoodArt, TagList } from './ui.jsx';
import { formatPeso, isStale, relativeDate } from '../lib/format.js';
import { useApp } from '../context/AppContext.jsx';

export function RecipeCard({ rec, rank }) {
  const { prefs } = useApp();
  const { recipe, cost, spend, reasons, tags } = rec;
  return (
    <article className="meal-card">
      <Link to={`/recipe/${recipe.id}`} className="meal-card__link" aria-label={`${recipe.name} recipe details`}>
        <div className="meal-card__media">
          <FoodArt dish={recipe.id} emoji={recipe.emoji} hue={recipe.hue} />
          <span className="meal-card__kind meal-card__kind--cook"><Icon name="pot" size={14} /> Cook at Home</span>
          {rank === 0 && <span className="meal-card__best"><Icon name="sparkle" size={14} /> Best match</span>}
        </div>
        <div className="meal-card__body">
          <h3 className="card-title">{recipe.name}</h3>
          <div className="meal-card__meta">
            <span><Icon name="clock" size={14} /> {recipe.time} min</span>
            <span><Icon name="flame" size={14} /> {recipe.nutrition.calories} kcal</span>
            <span><Icon name="users" size={14} /> {prefs.people} pax</span>
          </div>
          <div className="meal-card__price">
            <div>
              <span className="price">{formatPeso(spend)}</span>
              <span className="caption"> to buy missing items</span>
            </div>
            <span className="caption">{formatPeso(cost.perServing)}/serving</span>
          </div>
          <BudgetMeter spend={spend} budget={prefs.budget} />
          <div className="match">
            <span className="match__label">{cost.ownedCount}/{cost.lines.length} ingredients in your pantry</span>
          </div>
          <ul className="reasons">
            {reasons.slice(0, 3).map((r) => <li key={r}><Icon name="check" size={14} /> {r}</li>)}
          </ul>
          <TagList tags={tags} />
          {cost.stalePrices > 0 && <Badge tone="warning" icon="alert">{cost.stalePrices} price{cost.stalePrices > 1 ? 's' : ''} may be outdated</Badge>}
        </div>
      </Link>
      <FavoriteButton type="recipe" id={recipe.id} />
    </article>
  );
}

export function MenuCard({ rec, rank, showMerchant = true }) {
  const { prefs } = useApp();
  const { item, merchant, spend, reasons, tags } = rec;
  const stale = isStale(item.updatedAt);
  return (
    <article className="meal-card">
      <Link to={`/meal/${item.id}`} className="meal-card__link" aria-label={`${item.name} from ${merchant.name}`}>
        <div className="meal-card__media">
          <FoodArt dish={item.dishId || item.id} emoji={item.emoji} hue={item.hue} />
          <span className="meal-card__kind meal-card__kind--buy"><Icon name="store" size={14} /> Buy a Meal</span>
          {rank === 0 && <span className="meal-card__best"><Icon name="sparkle" size={14} /> Best match</span>}
        </div>
        <div className="meal-card__body">
          <h3 className="card-title">{item.name}</h3>
          {showMerchant && (
            <p className="meal-card__merchant"><Icon name="pin" size={14} /> {merchant.name} · {merchant.walkMinutes} min walk</p>
          )}
          <div className="meal-card__price">
            <div>
              <span className="price">{formatPeso(spend)}</span>
              {prefs.people > 1 && <span className="caption"> for {prefs.people} ({formatPeso(item.price)} each)</span>}
            </div>
            <span className="caption">{stale ? <span className="text-warning">Updated {relativeDate(item.updatedAt)}</span> : `Updated ${relativeDate(item.updatedAt)}`}</span>
          </div>
          <BudgetMeter spend={spend} budget={prefs.budget} />
          <ul className="reasons">
            {reasons.slice(0, 3).map((r) => <li key={r}><Icon name="check" size={14} /> {r}</li>)}
          </ul>
          <div className="tag-list">
            {item.limited && <Badge tone="warning" icon="alert">Limited</Badge>}
            {stale && <Badge tone="warning" icon="alert">Price may be outdated</Badge>}
            <TagList tags={tags} max={2} />
          </div>
        </div>
      </Link>
      <FavoriteButton type="menu" id={item.id} />
    </article>
  );
}

export function CardSkeleton() {
  return (
    <div className="meal-card meal-card--skeleton" aria-hidden="true">
      <div className="meal-card__media skeleton" />
      <div className="meal-card__body">
        <div className="skeleton skeleton--line" style={{ width: '70%' }} />
        <div className="skeleton skeleton--line" style={{ width: '45%' }} />
        <div className="skeleton skeleton--line" style={{ width: '90%' }} />
      </div>
    </div>
  );
}

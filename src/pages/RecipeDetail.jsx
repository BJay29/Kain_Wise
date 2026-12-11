import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import {
  AllergenList, Badge, EmptyState, FavoriteButton, FeedbackButton, FoodArt, NutritionPanel, PriceSource, Stepper, TagList,
} from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { costRecipe, recipeAllergens, recipeTags } from '../lib/engine.js';
import { cx, formatPeso, formatPesoExact, formatQty, isStale } from '../lib/format.js';

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { recipeMap, ingMap, pantry, togglePantry, prefs, menuItems, merchantMap } = useApp();
  const recipe = recipeMap[id];
  const [people, setPeople] = useState(prefs.people);
  const [done, setDone] = useState([]);

  const cost = useMemo(() => recipe && costRecipe(recipe, ingMap, pantry, people), [recipe, ingMap, pantry, people]);
  if (!recipe) {
    return <div className="container section"><EmptyState title="Recipe not found" action={<Link to="/cook" className="btn btn--primary">Browse recipes</Link>} /></div>;
  }
  const allergens = recipeAllergens(recipe, ingMap);
  const tags = recipeTags(recipe);
  const within = cost.missingCost <= prefs.budget;
  const buyOffers = menuItems
    .filter((i) => i.dishId === recipe.id && i.available && merchantMap[i.merchantId]?.status === 'verified')
    .sort((a, b) => a.price - b.price);
  const newest = cost.lines.reduce((m, l) => (l.ingredient && (!m || l.ingredient.updatedAt > m) ? l.ingredient.updatedAt : m), null);
  const oldest = cost.lines.reduce((m, l) => (l.ingredient && (!m || l.ingredient.updatedAt < m) ? l.ingredient.updatedAt : m), null);

  return (
    <div className="container section detail">
      <button type="button" className="back-link" onClick={() => navigate(-1)}><Icon name="chevronLeft" size={18} /> Back</button>

      <div className="detail__hero">
        <FoodArt dish={recipe.id} emoji={recipe.emoji} hue={recipe.hue} size="lg" />
        <div className="detail__intro">
          <div className="tag-list">
            <Badge tone="primary" icon="pot">Cook at Home</Badge>
            <Badge tone="neutral">{recipe.difficulty}</Badge>
          </div>
          <h1 className="page-title">{recipe.name}</h1>
          <p className="page-sub">{recipe.description}</p>
          <div className="detail__facts">
            <span><Icon name="clock" size={18} /> {recipe.time} min</span>
            <span><Icon name="users" size={18} /> Serves {recipe.servings}</span>
            <span><Icon name="flame" size={18} /> {recipe.nutrition.calories} kcal/serving</span>
          </div>
          <TagList tags={tags} max={5} />
          <div className="btn-row">
            <FavoriteButton type="recipe" id={recipe.id} label />
            <FeedbackButton targetType="recipe" targetId={recipe.id} label="Feedback" />
          </div>
        </div>
      </div>

      <div className="detail__grid">
        <div className="detail__main">
          {/* Ingredients & cost */}
          <section className="card">
            <div className="card__head">
              <h2 className="section-heading">Ingredients & estimated cost</h2>
              <div className="inline-field">
                <span className="label">Cooking for</span>
                <Stepper value={people} onChange={setPeople} label="People" />
              </div>
            </div>
            <p className="caption">Tap an ingredient to mark it as already in your pantry. Quantities are scaled for {people} {people > 1 ? 'people' : 'person'}.</p>
            <ul className="ing-list">
              {cost.lines.map((l) => (
                <li key={l.id} className={cx('ing-row', l.owned && 'ing-row--owned')}>
                  <button type="button" className="ing-row__toggle" onClick={() => togglePantry(l.id)} aria-pressed={l.owned} aria-label={`${l.ingredient?.name}: ${l.owned ? 'in pantry' : 'need to buy'}`}>
                    <span className="ing-row__check"><Icon name="check" size={14} /></span>
                  </button>
                  <div className="ing-row__name">
                    <b>{l.ingredient?.name || l.id}</b>
                    <span className="caption">{formatQty(l.qty, l.ingredient?.unit)}{l.ingredient && isStale(l.ingredient.updatedAt) && <span className="text-warning"> · price may be outdated</span>}</span>
                  </div>
                  <span className={cx('ing-row__cost', l.owned && 'strike')}>
                    {l.cost == null ? <span className="text-warning">Price unavailable</span> : formatPesoExact(l.cost)}
                  </span>
                  {l.owned ? <Badge tone="success">Have</Badge> : <Badge tone="orange">Buy</Badge>}
                </li>
              ))}
            </ul>
            <div className="cost-summary">
              <div><span>Full recipe cost</span><b>{formatPeso(cost.total)}</b></div>
              <div><span>Already in pantry</span><b className="text-success">− {formatPeso(cost.total - cost.missingCost)}</b></div>
              <div className="cost-summary__total"><span>You need to spend</span><b>{formatPeso(cost.missingCost)}</b></div>
              <div><span>Per serving</span><b>{formatPeso(cost.perServing)}</b></div>
            </div>
            <div className={cx('budget-status', within ? 'budget-status--ok' : 'budget-status--over')}>
              <Icon name={within ? 'check' : 'alert'} size={18} />
              {within
                ? <>Within your {formatPeso(prefs.budget)} budget — {formatPeso(prefs.budget - cost.missingCost)} left over.</>
                : <>{formatPeso(cost.missingCost - prefs.budget)} over your {formatPeso(prefs.budget)} budget.</>}
            </div>
            {oldest && <PriceSource updatedAt={oldest} source="DA Bantay Presyo, DTI SRP & market surveys" location="Naga City markets" />}
            {newest && oldest !== newest && <p className="caption">Most recent price update: {new Date(newest).toLocaleDateString('en-PH')}</p>}
            {cost.unknownPrices > 0 && <p className="text-warning caption">{cost.unknownPrices} ingredient price(s) unavailable — total may be higher.</p>}
          </section>

          {/* Steps */}
          <section className="card">
            <h2 className="section-heading">Cooking instructions</h2>
            <ol className="cook-steps">
              {recipe.steps.map((s, i) => (
                <li key={i} className={cx(done.includes(i) && 'is-done')}>
                  <button type="button" onClick={() => setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]))} aria-pressed={done.includes(i)}>
                    <span className="cook-steps__num">{done.includes(i) ? <Icon name="check" size={16} /> : i + 1}</span>
                    <span>{s}</span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="detail__side">
          <section className="card">
            <h2 className="section-heading">Nutrition per serving</h2>
            <NutritionPanel nutrition={recipe.nutrition} />
          </section>
          <section className="card">
            <h2 className="section-heading">Allergens</h2>
            <AllergenList allergens={allergens} />
          </section>
          {buyOffers.length > 0 && (
            <section className="card card--mint">
              <h2 className="section-heading"><Icon name="scale" size={18} /> Cook or buy?</h2>
              <p className="caption">Cheapest ready-to-eat version nearby:</p>
              <Link to={`/meal/${buyOffers[0].id}`} className="offer">
                <span>{buyOffers[0].emoji}</span>
                <div>
                  <b>{merchantMap[buyOffers[0].merchantId].name}</b>
                  <span className="caption">{formatPeso(buyOffers[0].price)} per order</span>
                </div>
                <Icon name="chevronRight" size={16} />
              </Link>
              <div className="vs-mini">
                <div><span className="caption">Cook ({people})</span><b>{formatPeso(cost.missingCost)}</b></div>
                <div><span className="caption">Buy ({people})</span><b>{formatPeso(buyOffers[0].price * people)}</b></div>
              </div>
              <p className={cx('caption', cost.missingCost <= buyOffers[0].price * people ? 'text-success' : 'text-orange')}>
                {cost.missingCost <= buyOffers[0].price * people
                  ? `Cooking saves you about ${formatPeso(buyOffers[0].price * people - cost.missingCost)}.`
                  : `Buying saves you about ${formatPeso(cost.missingCost - buyOffers[0].price * people)} and ${recipe.time} minutes.`}
              </p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

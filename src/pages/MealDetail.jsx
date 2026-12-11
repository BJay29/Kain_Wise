import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import {
  AllergenList, Badge, EmptyState, FavoriteButton, FeedbackButton, FoodArt, NutritionPanel, PriceSource, TagList,
} from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { AREAS } from '../data/merchants.js';
import { costRecipe, itemTags } from '../lib/engine.js';
import { cx, formatPeso } from '../lib/format.js';

export default function MealDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { menuItems, merchantMap, prefs, recipeMap, ingMap, pantry } = useApp();
  const item = menuItems.find((i) => i.id === id);
  const merchant = item && merchantMap[item.merchantId];
  if (!item || !merchant) {
    return <div className="container section"><EmptyState title="Meal not found" action={<Link to="/buy" className="btn btn--primary">Browse meals</Link>} /></div>;
  }
  const total = item.price * prefs.people;
  const within = total <= prefs.budget;
  const recipe = item.dishId && recipeMap[item.dishId];
  const cookCost = recipe && costRecipe(recipe, ingMap, pantry, prefs.people);
  const area = AREAS.find((a) => a.id === merchant.area)?.label;

  return (
    <div className="container section detail">
      <button type="button" className="back-link" onClick={() => navigate(-1)}><Icon name="chevronLeft" size={18} /> Back</button>
      <div className="detail__hero">
        <FoodArt dish={item.dishId || item.id} emoji={item.emoji} hue={item.hue} size="lg" />
        <div className="detail__intro">
          <div className="tag-list">
            <Badge tone="orange" icon="store">Buy a Meal</Badge>
            {item.available ? <Badge tone="success" icon="check">Available today</Badge> : <Badge tone="error" icon="x">Sold out</Badge>}
            {item.limited && item.available && <Badge tone="warning" icon="alert">Limited servings</Badge>}
          </div>
          <h1 className="page-title">{item.name}</h1>
          <Link to={`/carinderia/${merchant.id}`} className="merchant-link"><Icon name="store" size={18} /> {merchant.name}</Link>
          <div className="detail__price">
            <span className="price price--xl">{formatPeso(item.price)}</span>
            <span className="caption">per order</span>
          </div>
          <PriceSource updatedAt={item.updatedAt} source={merchant.name} kind="merchant" />
          <TagList tags={itemTags(item)} max={5} />
          <div className="btn-row">
            <FavoriteButton type="menu" id={item.id} label />
            <FeedbackButton targetType="menu" targetId={item.id} />
          </div>
        </div>
      </div>

      <div className="detail__grid">
        <div className="detail__main">
          <section className="card">
            <h2 className="section-heading">Your budget</h2>
            <div className="cost-summary">
              <div><span>{prefs.people} × {formatPeso(item.price)}</span><b>{formatPeso(total)}</b></div>
              <div className="cost-summary__total"><span>Your budget</span><b>{formatPeso(prefs.budget)}</b></div>
            </div>
            <div className={cx('budget-status', within ? 'budget-status--ok' : 'budget-status--over')}>
              <Icon name={within ? 'check' : 'alert'} size={18} />
              {within ? <>Within budget — {formatPeso(prefs.budget - total)} left over.</> : <>{formatPeso(total - prefs.budget)} over your budget.</>}
            </div>
            <p className="caption">KainWise does not process orders or payments. Visit or contact the carinderia directly.</p>
          </section>

          <section className="card">
            <h2 className="section-heading">Where to get it</h2>
            <div className="where">
              <div className="where__map" aria-hidden="true">
                <span className="where__pin"><Icon name="pin" size={28} fill="#C74848" /></span>
              </div>
              <ul className="where__info">
                <li><Icon name="pin" size={16} /> {merchant.address}, {area}</li>
                <li><Icon name="clock" size={16} /> {merchant.hours}</li>
                <li><Icon name="users" size={16} /> About {merchant.walkMinutes} min walk from the town center</li>
                <li><Icon name="star" size={16} /> {merchant.rating || 'New'} rating · {merchant.reviews} reviews</li>
              </ul>
            </div>
          </section>
        </div>
        <aside className="detail__side">
          <section className="card">
            <h2 className="section-heading">Nutrition (estimate)</h2>
            <NutritionPanel nutrition={item.nutrition} />
          </section>
          <section className="card">
            <h2 className="section-heading">Allergens</h2>
            <AllergenList allergens={item.allergens} />
          </section>
          {recipe && (
            <section className="card card--mint">
              <h2 className="section-heading"><Icon name="pot" size={18} /> Cook it yourself?</h2>
              <p className="caption">Estimated cost to cook {recipe.name} for {prefs.people}: </p>
              <p><span className="price">{formatPeso(cookCost.missingCost)}</span> <span className="caption">· {recipe.time} min</span></p>
              <p className={cx('caption', cookCost.missingCost < total ? 'text-success' : 'text-orange')}>
                {cookCost.missingCost < total ? `Save about ${formatPeso(total - cookCost.missingCost)} by cooking.` : `Buying is ${formatPeso(cookCost.missingCost - total)} cheaper.`}
              </p>
              <Link to={`/recipe/${recipe.id}`} className="btn btn--outline btn--block btn--sm">View recipe</Link>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

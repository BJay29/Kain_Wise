import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { FoodArt } from '../components/ui.jsx';
import HeroMeal3D from '../components/HeroMeal3D.jsx';
import { useApp } from '../context/AppContext.jsx';
import { costRecipe } from '../lib/engine.js';
import { cx, formatPeso } from '../lib/format.js';

export default function Home() {
  const { prefs, updatePrefs, recipes, ingMap, menuItems, merchants, merchantMap, pantry } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState('cook');
  const [budget, setBudget] = useState(prefs.budget);

  const budgetEats = useMemo(() => {
    const ok = new Set(merchants.filter((m) => m.status === 'verified').map((m) => m.id));
    return menuItems.filter((i) => i.available && ok.has(i.merchantId) && i.price <= 60).sort((a, b) => a.price - b.price).slice(0, 4);
  }, [menuItems, merchants]);

  const popular = useMemo(() => ['chicken-adobo', 'ginisang-monggo', 'sinigang-bangus', 'adobong-kangkong']
    .map((id) => recipes.find((r) => r.id === id))
    .filter(Boolean)
    .filter(Boolean)
    .map((r) => ({ r, cost: costRecipe(r, ingMap, pantry, 1) })), [recipes, ingMap, pantry]);

  const submit = (e) => {
    e.preventDefault();
    updatePrefs({ budget: Number(budget) || 0 });
    navigate(`/finder?mode=${mode}`);
  };

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="pill"><Icon name="pin" size={14} /> Now serving Naga City, Camarines Sur</span>
            <h1 className="hero__title">Masarap na pagkain, <span className="text-gradient">swak sa budget.</span></h1>
            <p className="hero__lead">
              Tell KainWise how much you can spend. We'll suggest Filipino meals you can <b>cook at home</b> with what's in your kitchen —
              or <b>buy ready-to-eat</b> from carinderias around Naga City.
            </p>

            <form className="hero-search" onSubmit={submit}>
              <div className="segmented segmented--lg" role="radiogroup" aria-label="Meal option">
                <button type="button" role="radio" aria-checked={mode === 'cook'} className={cx(mode === 'cook' && 'is-active')} onClick={() => setMode('cook')}>
                  <Icon name="pot" size={18} /> Cook at Home
                </button>
                <button type="button" role="radio" aria-checked={mode === 'buy'} className={cx(mode === 'buy' && 'is-active')} onClick={() => setMode('buy')}>
                  <Icon name="store" size={18} /> Buy a Meal
                </button>
              </div>
              <div className="hero-search__row">
                <label className="hero-search__budget">
                  <span className="label">My budget</span>
                  <span className="hero-search__input">
                    <b aria-hidden="true">₱</b>
                    <input type="number" min="0" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="Budget in pesos" />
                  </span>
                </label>
                <button type="submit" className="btn btn--primary btn--lg">
                  <Icon name="search" size={18} /> Find meals
                </button>
              </div>
              <p className="caption">No account needed to search. Prices shown in Philippine pesos (₱).</p>
            </form>

            <ul className="hero__stats">
              <li><b>{recipes.length}+</b><span>Filipino recipes</span></li>
              <li><b>{merchants.filter((m) => m.status === 'verified').length}</b><span>Partner carinderias</span></li>
              <li><b>{formatPeso(25)}</b><span>Meals from</span></li>
            </ul>
          </div>

          <div className="hero__visual">
            <div className="hero-plate">
              <HeroMeal3D />
              <div className="float-card float-card--1">
                <span className="float-card__icon float-card__icon--gold">₱</span>
                <div><b>₱38 saved</b><small>Cooking vs buying</small></div>
              </div>
              <div className="float-card float-card--2">
                <span className="float-card__icon"><Icon name="leaf" size={16} /></span>
                <div><b>30g protein</b><small>Tinolang Manok</small></div>
              </div>
              <div className="float-card float-card--3">
                <span className="float-card__icon float-card__icon--blue"><Icon name="pin" size={16} /></span>
                <div><b>5 min walk</b><small>Aling Nena's</small></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TWO MODULES */}
      <section className="section container">
        <div className="section-head">
          <h2 className="section-title">Two ways to eat wise</h2>
          <p>Choose what fits your day — your time, your wallet, your kitchen.</p>
        </div>
        <div className="module-grid">
          <Link to="/cook" className="module-card module-card--cook">
            <div className="module-card__icon"><Icon name="pot" size={28} /></div>
            <h3>Cook at Home</h3>
            <p>Tick the ingredients you already have. We'll match recipes, list what's missing, and estimate how much you'll spend at the palengke.</p>
            <ul>
              <li><Icon name="check" size={16} /> Pantry-based recipe matching</li>
              <li><Icon name="check" size={16} /> Missing-ingredient cost calculator</li>
              <li><Icon name="check" size={16} /> Step-by-step cooking guide</li>
            </ul>
            <span className="module-card__cta">Start cooking <Icon name="chevronRight" size={18} /></span>
          </Link>
          <Link to="/buy" className="module-card module-card--buy">
            <div className="module-card__icon"><Icon name="store" size={28} /></div>
            <h3>Buy a Meal</h3>
            <p>Discover affordable ulam from participating carinderias around Naga City, with up-to-date menu prices and availability.</p>
            <ul>
              <li><Icon name="check" size={16} /> Nearby carinderia listings</li>
              <li><Icon name="check" size={16} /> Merchant-updated prices & availability</li>
              <li><Icon name="check" size={16} /> Allergen & nutrition info when available</li>
            </ul>
            <span className="module-card__cta">Find a carinderia <Icon name="chevronRight" size={18} /></span>
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section section--mint">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">How KainWise works</h2>
            <p>Smart recommendations in three simple steps.</p>
          </div>
          <ol className="steps">
            <li>
              <span className="steps__num">1</span>
              <Icon name="wallet" size={28} />
              <h3>Set your budget</h3>
              <p>Enter how much you can spend, how many people are eating, and any allergies or diet preferences.</p>
            </li>
            <li>
              <span className="steps__num">2</span>
              <Icon name="filter" size={28} />
              <h3>We filter & rank</h3>
              <p>Meals over budget or unsuitable for your diet are removed first. The rest are ranked by price, nutrition and convenience.</p>
            </li>
            <li>
              <span className="steps__num">3</span>
              <Icon name="utensils" size={28} />
              <h3>Cook or buy</h3>
              <p>See why each meal was suggested, compare cooking vs buying, and save your favorites.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* BUDGET EATS */}
      <section className="section container">
        <div className="section-head section-head--row">
          <div>
            <h2 className="section-title">Sulit meals under ₱60</h2>
            <p>Ready-to-eat picks from partner carinderias today.</p>
          </div>
          <Link to="/buy" className="btn btn--ghost">See all <Icon name="chevronRight" size={16} /></Link>
        </div>
        <div className="mini-grid">
          {budgetEats.map((i) => (
            <Link key={i.id} to={`/meal/${i.id}`} className="mini-card">
              <FoodArt dish={i.dishId || i.id} emoji={i.emoji} hue={i.hue} size="sm" />
              <div className="mini-card__body">
                <h3>{i.name}</h3>
                <p className="caption"><Icon name="pin" size={12} /> {merchantMap[i.merchantId]?.name}</p>
              </div>
              <span className="price price--sm">{formatPeso(i.price)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* POPULAR RECIPES */}
      <section className="section container">
        <div className="section-head section-head--row">
          <div>
            <h2 className="section-title">Popular lutong bahay</h2>
            <p>Estimated cost per serving based on current market prices and your pantry.</p>
          </div>
          <Link to="/cook" className="btn btn--ghost">All recipes <Icon name="chevronRight" size={16} /></Link>
        </div>
        <div className="recipe-strip">
          {popular.map(({ r, cost }) => (
            <Link key={r.id} to={`/recipe/${r.id}`} className="recipe-tile">
              <FoodArt dish={r.id} emoji={r.emoji} hue={r.hue} />
              <div className="recipe-tile__body">
                <h3 className="card-title">{r.name}</h3>
                <div className="meal-card__meta">
                  <span><Icon name="clock" size={14} /> {r.time} min</span>
                  <span><Icon name="flame" size={14} /> {r.nutrition.calories} kcal</span>
                </div>
                <p><span className="price price--sm">{formatPeso(cost.total)}</span> <span className="caption">per serving (est.)</span></p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* COMPARE TEASER */}
      <section className="section container">
        <div className="cta-banner">
          <div>
            <span className="pill pill--gold"><Icon name="scale" size={14} /> Cook vs Buy</span>
            <h2>Is it cheaper to cook or to buy today?</h2>
            <p>Compare the estimated cost of cooking a dish at home against the cheapest carinderia price — including your time.</p>
          </div>
          <Link to="/compare" className="btn btn--gold btn--lg">Compare now <Icon name="chevronRight" size={18} /></Link>
        </div>
      </section>

      {/* MERCHANT CTA */}
      <section className="section container">
        <div className="partner">
          <div className="partner__art" aria-hidden="true">🏪</div>
          <div>
            <h2 className="section-title">Own a carinderia?</h2>
            <p>List your menu on KainWise for free. Update prices and availability anytime so budget-conscious customers can find you.</p>
            <div className="btn-row">
              <Link to="/register?role=merchant" className="btn btn--primary">Register your carinderia</Link>
              <Link to="/login" className="btn btn--ghost">Merchant log in</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

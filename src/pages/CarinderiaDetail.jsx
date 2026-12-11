import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { Badge, EmptyState, FavoriteButton, FeedbackButton, FoodArt, PriceSource } from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { AREAS } from '../data/merchants.js';
import { cx, formatPeso } from '../lib/format.js';

export default function CarinderiaDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { merchantMap, menuItems, feedback } = useApp();
  const m = merchantMap[id];
  if (!m || m.status !== 'verified') {
    return <div className="container section"><EmptyState icon="store" title="Carinderia not found" action={<Link to="/buy" className="btn btn--primary">Browse carinderias</Link>}>It may not be verified yet.</EmptyState></div>;
  }
  const items = menuItems.filter((i) => i.merchantId === id).sort((a, b) => Number(b.available) - Number(a.available) || a.price - b.price);
  const latest = items.reduce((mx, i) => (!mx || i.updatedAt > mx ? i.updatedAt : mx), null);
  const reviews = feedback.filter((f) => f.type === 'review' && f.targetType === 'menu' && items.some((i) => i.id === f.targetId));

  return (
    <div className="container section detail">
      <button type="button" className="back-link" onClick={() => navigate(-1)}><Icon name="chevronLeft" size={18} /> Back</button>
      <div className="store-hero">
        <div className="store-hero__art" aria-hidden="true">{m.emoji}</div>
        <div>
          <div className="tag-list"><Badge tone="success" icon="shield">Verified partner</Badge></div>
          <h1 className="page-title">{m.name}</h1>
          <p className="page-sub">{m.description}</p>
          <div className="detail__facts">
            <span><Icon name="pin" size={18} /> {m.address}, {AREAS.find((a) => a.id === m.area)?.label}</span>
            <span><Icon name="clock" size={18} /> {m.hours}</span>
            <span><Icon name="star" size={18} /> {m.rating} ({m.reviews} reviews)</span>
          </div>
          {latest && <PriceSource updatedAt={latest} source="Menu updated by merchant" kind="merchant" />}
        </div>
      </div>

      <h2 className="section-heading">Menu today</h2>
      <div className="menu-list">
        {items.map((i) => (
          <Link key={i.id} to={`/meal/${i.id}`} className={cx('menu-row', !i.available && 'menu-row--off')}>
            <FoodArt dish={i.dishId || i.id} emoji={i.emoji} hue={i.hue} size="sm" />
            <div className="menu-row__body">
              <b>{i.name}</b>
              <div className="tag-list">
                {!i.available && <Badge tone="error">Sold out</Badge>}
                {i.available && i.limited && <Badge tone="warning">Limited</Badge>}
                {i.nutrition && <span className="caption">{i.nutrition.calories} kcal</span>}
              </div>
            </div>
            <span className="price price--sm">{formatPeso(i.price)}</span>
            <FavoriteButton type="menu" id={i.id} />
          </Link>
        ))}
      </div>

      <div className="section-head section-head--row" style={{ marginTop: 32 }}>
        <h2 className="section-heading">Customer feedback</h2>
        <FeedbackButton targetType="menu" targetId={items[0]?.id} label="Write a review" />
      </div>
      {reviews.length ? (
        <ul className="reviews">
          {reviews.map((r) => (
            <li key={r.id} className="card">
              <div className="stars stars--sm">{[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" size={14} fill={n <= r.rating ? 'currentColor' : 'none'} />)}</div>
              <p>{r.message}</p>
              <p className="caption">{r.user === 'guest' ? 'Guest' : r.user.split('@')[0]} · {new Date(r.createdAt).toLocaleDateString('en-PH')}</p>
            </li>
          ))}
        </ul>
      ) : <p className="caption">No reviews yet. Be the first!</p>}
    </div>
  );
}

import { motionEnabled } from './interface-motion.mjs';

// Sample by distance so the nose follows the tangent even through tight turns.
function flyLeg(button, path, outbound) {
  const distance = innerWidth / 2 + 90;
  const lift = Math.min(125, innerHeight * .14, distance * .32);
  path.setAttribute('d', outbound
    ? `M0 0 C${distance*.16} ${-lift} ${distance*.36} ${lift*.34} ${distance} ${-lift*1.6}`
    : `M${-distance} ${lift*.56} C${-distance*.58} ${-lift*1.5} ${-distance*.27} ${lift*.42} 0 0`);
  const length = path.getTotalLength();
  const frames = [], trail = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const progress = outbound ? t*t : 1 - (1-t)**2;
    const s = progress * length;
    const { x, y } = path.getPointAtLength(s);
    const prev = path.getPointAtLength(Math.max(0,s-1));
    const next = path.getPointAtLength(Math.min(length,s+1));
    const angle = Math.atan2(next.y-prev.y,next.x-prev.x) * 180/Math.PI;
    const away = outbound ? progress : 1-progress;
    const turn = (angle + 39) * Math.min(1,away*6);
    frames.push({transform:`translate(${x}px,${y}px) rotate(${turn}deg) scale(${1-.54*away})`});
    trail.push({strokeDashoffset: String(length-s+24), opacity: Math.sin(Math.PI*t)*.64});
  }
  path.style.strokeDasharray = `${length} ${length+30}`;
  const duration = outbound ? 1050 : 1550;
  path.animate(trail, duration);
  return button.animate(frames, duration).finished;
}

export function mountFlight(flight) {
  const button = flight.querySelector('button');
  const path = flight.querySelector('.flight-track path');
  async function launch(roundTrip) {
    if (flight.dataset.flying || !motionEnabled()) return;
    flight.dataset.flying = roundTrip ? 'away' : 'arrival';
    try {
      if (roundTrip) await flyLeg(button, path, true);
      if (!flight.isConnected || !motionEnabled()) return;
      flight.dataset.flying = 'arrival';
      await flyLeg(button, path, false);
    } finally {
      delete flight.dataset.flying;
    }
  }
  // Remember a click during the first approach, but never stack round trips.
  const arrival = document.documentElement.hasAttribute('data-light-effects') ? null : launch(false);
  button.addEventListener('click', async () => {
    await arrival;
    if (flight.isConnected) launch(true);
  });
}

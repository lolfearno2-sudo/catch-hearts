export const phrases = [
  'Я люблю тебя',
  'Ты молодец',
  'В следующий раз сможешь больше',
  'У тебя всё получится',
  'Ты золотце',
  'Пусть у тебя будет хороший день',
  'Твои глаза как океан, и я в них утопаю'
];

export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

// Coordinates in the simulation describe the available track and fall distance.
// A resize changes only the projection, so nothing teleports over the basket.
export function freshRound() {
  return { x:.5, time:0, lives:3, score:0, items:[], next:0, last:.5,
    spawned:0, caught:0, combo:0, goldAt:5, lastArrival:0 };
}

export function nextNote(seen, random=Math.random) {
  const deck=phrases.map((_,n)=>n).filter(n=>!seen.includes(n));
  const previous=seen.at(-1);
  if (!deck.length) {
    seen.length=0;
    phrases.forEach((_,i)=>{ if(i!==previous) deck.push(i); });
  }
  const id = deck[Math.floor(random()*deck.length)];
  seen.push(id);
  return phrases[id];
}

function spawn(s, random) {
  const speed = Math.min(1, s.time/60);
  const duration = 3.05 - speed*1.53;
  let x=.5;
  if (s.spawned) {
    // Every next landing is reachable even at the maximum fall speed.
    const gap = Math.max(.4, s.time+duration-s.lastArrival);
    const distance = .17 + random() * (Math.min(.56,.69*gap)-.17);
    let direction = random()>.5 ? 1 : -1;
    if (s.last + direction*distance < 0 || s.last + direction*distance > 1) direction *= -1;
    x = clamp(s.last+direction*distance,0,1);
  }
  const gold = ++s.spawned === s.goldAt;
  if (gold) s.goldAt += 5 + Math.floor(random()*4);
  s.items.push({ x, t:0, duration, gold });
  s.last=x;
  s.lastArrival=s.time+duration;
  s.next=s.time+1.29-.67*speed+random()*.14;
}

// Called at small time steps. Feedback is emitted once per resolved object.
export function advance(s, dt, input, radius, onEvent, random=Math.random) {
  if (!s.lives) return;
  s.time+=dt;
  if (s.time>=s.next) spawn(s,random);
  if (input.direction) s.x=clamp(s.x+input.direction*dt*1.03,0,1);
  else if (input.target!=null) s.x=clamp(s.x+clamp(input.target-s.x,-1.9*dt,1.9*dt),0,1);
  for (let i=s.items.length-1;i>=0;i--) {
    const item=s.items[i];
    item.t+=dt/item.duration;
    const catchable=item.t>=.962 && item.t<=1.045;
    const hit=catchable && Math.abs(s.x-item.x)<=radius;
    if (hit) {
      s.caught++;
      s.combo++;
      s.score+=item.gold?3:1;
    } else if (item.t>1.045) {
      s.lives--;
      s.combo=0;
    } else continue;
    s.items.splice(i,1);
    onEvent(item,hit);
    if (!s.lives) break;
  }
}


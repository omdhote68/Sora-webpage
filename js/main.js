// All market figures here are sample data, not live prices.
const $ = id => document.getElementById(id);
const money = n => (n < 0 ? '-$' : '$') + Math.abs(n).toFixed(2);
const pct = n => (n > 0 ? '+' : '') + n.toFixed(2) + '%';
const FEES = { trading: 0.002, withdrawal: 1, network: 0.8 };

/* Theme */
const root = document.documentElement, themeBtn = $('theme');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const labelTheme = () => themeBtn.textContent = isDark() ? 'Light theme' : 'Dark theme';
themeBtn.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  labelTheme();
});
labelTheme();

/* Mobile menu */
const menu = document.querySelector('.menu-btn'), nav = $('nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

/* Hero calculator */
function calc() {
  const size = +$('size').value, gap = +$('gap').value;
  const gross = size * gap / 100, trade = size * FEES.trading;
  const fees = trade + FEES.withdrawal + FEES.network, net = gross - fees;
  $('size-o').textContent = '$' + size.toLocaleString('en-US');
  $('gap-o').textContent = gap.toFixed(2) + '%';
  $('gross').textContent = money(gross);
  $('f-trade').textContent = money(-trade);
  $('f-wd').textContent = money(-FEES.withdrawal);
  $('f-net').textContent = money(-FEES.network);
  $('net').textContent = money(net);
  $('net').className = net > 0 ? 'pos' : 'neg';
  const eaten = Math.min(100, fees / gross * 100);
  $('eaten').style.width = eaten + '%';
  $('kept').style.width = (100 - eaten) + '%';
  $('verdict').textContent = net > 0
    ? `Yes. Fees take ${eaten.toFixed(0)}% of the gap.`
    : 'No. Fees are larger than the gap at this size.';
  $('verdict').className = 'verdict ' + (net > 0 ? 'pos' : 'neg');
}
['size', 'gap'].forEach(id => $(id).addEventListener('input', calc));
calc();

/* Sample scanner */
const DATA = [
  { coin: 'SOL', type: 'CEX', buy: 'KuCoin', sell: 'Bybit', price: 142.3, gross: 1.01, cost: .30, net_: 'Solana' },
  { coin: 'ARB', type: 'DEX', buy: 'DEX (Arbitrum)', sell: 'OKX', price: .812, gross: 1.64, cost: .72, net_: 'Arbitrum' },
  { coin: 'LINK', type: 'CEX', buy: 'MEXC', sell: 'Binance', price: 14.72, gross: .66, cost: .41, net_: 'Ethereum' },
  { coin: 'TON', type: 'CEX', buy: 'Gate.io', sell: 'OKX', price: 5.41, gross: .48, cost: .35, net_: 'TON' },
  { coin: 'CAKE', type: 'DEX', buy: 'Binance', sell: 'DEX (BNB Chain)', price: 2.36, gross: .52, cost: .69, net_: 'BNB Smart Chain' },
  { coin: 'AVAX', type: 'CEX', buy: 'Bybit', sell: 'KuCoin', price: 27.9, gross: .39, cost: .33, net_: 'Avalanche C-Chain' }
].map(d => ({ ...d, net: d.gross - d.cost }));
let selected = DATA[0];
const watched = new Set(['SOL']);

function visible() {
  const q = $('q').value.trim().toLowerCase(), type = $('type').value, key = $('sort').value;
  return DATA.filter(d => d.coin.toLowerCase().includes(q) && (!type || d.type === type) && (!$('only').checked || watched.has(d.coin)))
    .sort((a, b) => key === 'coin' ? a.coin.localeCompare(b.coin) : b[key] - a[key]);
}
function renderRows() {
  const list = visible();
  $('rows').innerHTML = list.map(d => `<tr data-coin="${d.coin}" class="${d === selected ? 'on' : ''}">
    <td><button class="star" aria-label="Watch ${d.coin}" aria-pressed="${watched.has(d.coin)}">★</button></td>
    <td><button class="pick" aria-label="Open ${d.coin} details">${d.coin}</button></td>
    <td>${d.buy}, ${d.sell}</td><td class="num">${pct(d.gross)}</td>
    <td class="num ${d.net > 0 ? 'pos' : 'neg'}"><b>${pct(d.net)}</b></td></tr>`).join('');
  $('empty').hidden = list.length > 0;
}
function plan() {
  const amt = Math.max(0, +$('amt').value || 0);
  // Simple slippage model: larger orders walk further into the book.
  const slip = amt / 100000 * 2, net = selected.net - slip, out = amt * net / 100;
  $('plan').innerHTML = `1. Buy ${(amt / selected.price).toFixed(3)} ${selected.coin} on ${selected.buy}.<br>
    2. Transfer on ${selected.net_}.<br>3. Sell on ${selected.sell}.<br>
    Estimated slippage ${slip.toFixed(2)}%. <b class="${out > 0 ? 'pos' : 'neg'}">Estimated result ${money(out)}</b>`;
}
function renderDetail() {
  $('d-title').textContent = selected.coin + '/USDT';
  $('d-route').textContent = `Buy on ${selected.buy}, sell on ${selected.sell}. Network: ${selected.net_}. Net ${pct(selected.net)} before slippage.`;
  const level = (cls, price, size) => `<div class="${cls}"><span>${price.toPrecision(5)}</span><span class="track"><i style="width:${size}%"></i></span><span>${cls === 'ask' ? 'ask' : 'bid'}</span></div>`;
  const sellAt = selected.price * (1 + selected.gross / 100);
  $('book').innerHTML = `<p class="fine">Asks on ${selected.buy}</p>` + [80, 55, 30].map((s, i) => level('ask', selected.price * (1 + (2 - i) * .001), s)).join('')
    + `<p class="fine">Bids on ${selected.sell}</p>` + [40, 65, 90].map((s, i) => level('bid', sellAt * (1 - i * .001), s)).join('');
  const pts = Array.from({ length: 30 }, (_, i) => selected.gross + Math.sin(i * .7 + selected.price) * .12 + Math.sin(i * .23) * .1);
  pts[29] = selected.gross;
  const min = Math.min(...pts), max = Math.max(...pts);
  $('spark').innerHTML = `<polyline fill="none" stroke="var(--blue)" stroke-width="2.5" vector-effect="non-scaling-stroke" points="${pts.map((v, i) => `${i * 300 / 29},${74 - (v - min) / (max - min) * 68}`).join(' ')}"/>`;
  $('spark').setAttribute('aria-label', `Gross gap moved between ${min.toFixed(2)}% and ${max.toFixed(2)}%`);
  plan();
}
$('rows').addEventListener('click', e => {
  const row = e.target.closest('tr'); if (!row) return;
  const d = DATA.find(x => x.coin === row.dataset.coin);
  const star = e.target.closest('.star');
  if (star) watched.has(d.coin) ? watched.delete(d.coin) : watched.add(d.coin);
  else { selected = d; renderDetail(); }
  renderRows();
  document.querySelector(`tr[data-coin="${d.coin}"] ${star ? '.star' : '.pick'}`)?.focus({ preventScroll: true });
  if (!star && innerWidth <= 960) document.querySelector('.detail').scrollIntoView();
});
['q', 'type', 'sort', 'only'].forEach(id => $(id).addEventListener('input', renderRows));
$('amt').addEventListener('input', plan);
renderRows();
renderDetail();

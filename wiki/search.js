/* Shared search index for the public wiki. */
window.VSEARCH = (() => {
  const text = value => Array.isArray(value) ? value.map(text).join(' ') : value && typeof value === 'object' ? Object.values(value).map(text).join(' ') : String(value ?? '');
  const normalize = value => text(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '').trim();
  const decode = value => { try { return decodeURIComponent(value || ''); } catch { return value || ''; } };
  const entries = [];
  const add = (kind, title, href, description, keywords = '') => {
    if (!title) return;
    entries.push({ kind, title, href, description: text(description), name: normalize(title), terms: normalize([title, description, keywords]) });
  };
  const link = (view, name) => '#/' + view + '/' + encodeURIComponent(name);
  window.VDEX.DEX.filter(d => !d.undiscovered && d.name !== '???').forEach(d => add('Pokémon', d.name, link('pokemon', d.dex), ['No.' + d.dex, d.category, (d.types || []).join(' / ')].filter(Boolean).join(' · '), [d.dex, d.flavor, d.abilities, d.hidden]));
  const { MOVES, ABILITIES, ITEMS, ROUTES } = window.VGAME;
  const seenMoves = new Set();
  MOVES.flat().forEach(m => { if (!seenMoves.has(m.name)) { seenMoves.add(m.name); add('Moves', m.name, link('moves', m.name), m.desc, [m.type, m.cls]); } });
  ABILITIES.forEach(a => add('Abilities', a.name, link('abilities', a.name), a.desc));
  ITEMS.forEach(i => add('Items', i.name, link('items', i.name), i.desc, [i.cat, i.find, i.move]));
  ROUTES.forEach(r => {
    const href = link('location', r.slug);
    add('Locations', r.name, href, r.desc, [r.kind, r.notes, r.items, r.exits]);
    (r.questGuide || []).forEach(q => add('Quests', q.title, href + '?section=quests&quest=' + encodeURIComponent(q.title), r.name + ' · ' + q.description, [q.giver, q.report, q.reward, q.requires]));
    (r.npcs || []).forEach(n => add('People', n.name, href + '?section=people', [r.name, n.role, n.line].filter(Boolean).join(' · ')));
  });
  (window.VSYSTEMS || []).forEach(s => add('Void Systems', s.name, link('systems', s.id), s.intro, [s.title, s.facts, s.steps, s.note]));
  (window.VDEVLOG?.ENTRIES || []).forEach(e => add('Dev Log', e.title, link('devlog', e.version || ''), e.summary, [e.version, e.sections, e.known, e.upcoming]));
  [
    ['Pokédex', 'pokedex', 'Browse Pokémon and filter by type.'],
    ['Interactable Map', 'locations', 'Explore Drapalla, routes, towns and item pickups.'],
    ['Trainer Card', 'team', 'Customise your character, build a team and display badges.'],
    ['Living Dex', 'living', 'Track caught Pokémon and collection progress.'],
    ['Type Calculator', 'types', 'Check type weaknesses and resistances.'],
    ['Damage Calculator', 'damage', 'Calculate battle damage.'],
    ['Compare', 'compare', 'Compare Pokémon stats.'],
    ['Nuzlocke Randomizer', 'nuzlocke', 'Generate challenge rules for Normal or Hard Mode.']
  ].forEach(([title, view, desc]) => add('Pages & tools', title, '#/' + view, desc));
  function search(query) {
    const q = normalize(query);
    if (!q) return [];
    const words = q.split(/\s+/);
    return entries.filter(e => words.every(w => e.terms.includes(w))).map(e => ({ ...e, rank: e.name === q ? 0 : e.name.startsWith(q) ? 1 : e.name.includes(q) ? 2 : 3 })).sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title));
  }
  return { search, decode };
})();

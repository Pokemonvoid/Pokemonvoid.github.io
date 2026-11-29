window.VIEWS = window.VIEWS || {};
window.VIEWS.Search = function Search({ query }) {
  const [kind, setKind] = React.useState('All');
  const [limit, setLimit] = React.useState(40);
  React.useEffect(() => { setKind('All'); setLimit(40); }, [query]);
  const results = React.useMemo(() => window.VSEARCH.search(query), [query]);
  const kinds = [...new Set(results.map(r => r.kind))];
  const filtered = kind === 'All' ? results : results.filter(r => r.kind === kind);
  const { PageHead, Empty } = window.VUI;
  return <div className="wiki-search">
    <PageHead kicker="VOIDDEX ARCHIVE" title="Search the wiki" sub="Pokémon, items, moves, places, quests and more." />
    <style>{`
      .wiki-search-filters { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:20px; }
      .wiki-search button { border:1px solid #3b3056; border-radius:8px; padding:8px 12px; color:#c8bedf; background:#151025; font:inherit; cursor:pointer; }
      .wiki-search button[aria-pressed=true] { background:#30224e; border-color:#9872d4; color:#fff; }
      .wiki-search-list { display:grid; gap:8px; margin:16px 0; padding:0; list-style:none; }
      .wiki-search-result { display:block; padding:16px 20px; background:#100c20; border:1px solid #2c2344; border-radius:10px; text-decoration:none; }
      .wiki-search-result:hover { background:#1c1430; border-color:#8160b4; }
      .wiki-search-result strong { color:#eee5ff; font-size:18px; }
      .wiki-search-result small { color:#b59ad9; margin-left:12px; font-size:12px; }
      .wiki-search-result p { color:#a9a0be; font-size:14px; line-height:1.6; margin:6px 0 0; }
      .wiki-search-result:focus-visible,.wiki-search button:focus-visible { outline:2px solid #c4a1ff; outline-offset:3px; }
    `}</style>
    {!query.trim() ? <Empty label="Use the search bar above to find anything in the wiki." /> : <>
      <div className="wiki-search-filters" aria-label="Result categories">{['All', ...kinds].map(k => <button key={k} aria-pressed={kind === k} onClick={() => { setKind(k); setLimit(40); }}>{k} · {k === 'All' ? results.length : results.filter(r => r.kind === k).length}</button>)}</div>
      <div role="status" style={{color:'#a99fc0',fontSize:14}}>{filtered.length} results for “{query.trim()}”</div>
      {!filtered.length ? <Empty label="No matches. Try a Pokémon, item, place or mechanic name." /> : <ul className="wiki-search-list">{filtered.slice(0, limit).map(r => <li key={r.kind + r.href + r.title}><a className="wiki-search-result" href={r.href}><strong>{r.title}</strong><small>{r.kind}</small><p>{r.description}</p></a></li>)}</ul>}
      {filtered.length > limit && <button onClick={() => setLimit(n => n + 40)}>Show more results</button>}
    </>}
  </div>;
};

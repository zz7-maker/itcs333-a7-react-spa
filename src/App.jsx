import { useEffect, useState } from 'react';
function ItemList({
  items,
  onSelect
}) {
  return <ul>
    {items.map(item => <li key={item.id}><button type="button" onClick={() => onSelect(item)}>{item.name}</button></li>)}
    </ul>;
}
function ItemDetail({
  item,
  onBack
}) {
  return <section><h2>{item.name}</h2><p>Price: {item.price ?? 'Not provided'}</p><button type="button" onClick={onBack}>Back to list</button></section>;
}
function ItemForm({
  onAdd,
  saving
}) {
  const [name, setName] = useState('');
  const [validation, setValidation] = useState('');
  async function submit(event) {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setValidation('Name is required.');
      return;
    }
    setValidation('');
    if (await onAdd(clean)) setName('');
  }
  return <form onSubmit={submit} noValidate><label htmlFor="item-name">Name</label><input id="item-name" value={name} onChange={event => setName(event.target.value)} />{validation && <p role="alert">{validation}</p>}<button type="submit" disabled={saving}>Add item</button></form>;
}
export default function App() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    fetch('/api/items').then(response => {
      if (!response.ok) throw new Error('Failed to load items');
      return response.json();
    }).then(data => {
      if (active) setItems(data);
    }).catch(() => {
      if (active) setError('Failed to load items.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  async function addItem(name) {
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name
        })
      });
      if (!response.ok) throw new Error('Failed to add item');
      const created = await response.json();
      setItems(current => [...current, created]);
      return true;
    } catch {
      setError('Failed to add item.');
      return false;
    } finally {
      setSaving(false);
    }
  }
  return (
    <main>
      <h1>Items</h1>
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && (selected ? (
        <ItemDetail item={selected} onBack={() => setSelected(null)} />
      ) : (
        <ItemList items={items} onSelect={setSelected} />
      ))}
      <ItemForm onAdd={addItem} saving={saving} />
      </main>
  );
}

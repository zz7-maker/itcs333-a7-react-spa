import { http, HttpResponse } from 'msw';
import { setupWorker } from 'msw/browser';

let items = [
  { id: 1, name: 'Notebook', price: 3.5 },
  { id: 2, name: 'Pen', price: 1.25 },
];
let nextId = 3;

export const worker = setupWorker(
  http.get('/api/items', () => HttpResponse.json(items)),
  http.post('/api/items', async ({ request }) => {
    const { name } = await request.json();
    const item = { id: nextId++, name };
    items.push(item);
    return HttpResponse.json(item, { status: 201 });
  }),
);

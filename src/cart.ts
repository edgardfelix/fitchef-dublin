export type CartItem = { id: string; name: string; price?: number; qty: number };

export function addItem(items: CartItem[], item: Omit<CartItem, 'qty'>): CartItem[] {
  const found = items.find((i) => i.id === item.id);
  if (found) return items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
  return [...items, { ...item, qty: 1 }];
}

export function changeQty(items: CartItem[], id: string, delta: number): CartItem[] {
  return items
    .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
    .filter((i) => i.qty > 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.qty, 0);
}

export function knownTotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + (i.price ?? 0) * i.qty, 0);
}

export function buildOrderMessage(
  items: CartItem[],
  name: string,
  address: string,
  note: string,
): string {
  const lines = ['Olá, FitChef! Quero fazer um pedido pelo site:', ''];
  for (const i of items) {
    lines.push(`${i.qty}x ${i.name}${i.price ? ` (€${i.price * i.qty})` : ''}`);
  }
  const total = knownTotal(items);
  if (total > 0) lines.push('', `Total dos itens com preço: €${total}`);
  if (name.trim()) lines.push('', `Nome: ${name.trim()}`);
  if (address.trim()) lines.push(`Endereço de entrega: ${address.trim()}`);
  if (note.trim()) lines.push(`Observação: ${note.trim()}`);
  lines.push('', 'Pode me confirmar o cardápio da semana, os valores e a entrega? Obrigado!');
  return lines.join('\n');
}

// src/__tests__/cart.test.ts
// Tests du store panier Zustand

import { useCartStore } from '../store/cart';

// Reset du store entre chaque test
beforeEach(() => {
  useCartStore.setState({ items: [], vendorId: null });
});

const sampleItem = {
  dishId: 'dish-1',
  dishTitle: 'Poulet Moambé',
  dishImage: null,
  vendorId: 'vendor-1',
  vendorName: "Chez Mama Célestine",
  price: 12.50,
  quantity: 1,
};

describe('useCartStore', () => {
  it('ajoute un article au panier', () => {
    useCartStore.getState().addItem(sampleItem);
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0].dishId).toBe('dish-1');
  });

  it('cumule la quantité si le même plat est ajouté', () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().addItem(sampleItem);
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it('supprime un article du panier', () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().removeItem('dish-1');
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().vendorId).toBeNull();
  });

  it('met à jour la quantité', () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().updateQuantity('dish-1', 3);
    expect(useCartStore.getState().items[0].quantity).toBe(3);
  });

  it('supprime l\'article si quantité mise à 0', () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().updateQuantity('dish-1', 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('calcule le sous-total correctement', () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().addItem({ ...sampleItem, dishId: 'dish-2', price: 7.50 });
    expect(useCartStore.getState().getSubtotal()).toBe(20);
  });

  it('compte le nombre total d\'articles', () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().addItem({ ...sampleItem, quantity: 3 });
    // Le même plat → cumul → quantity = 4
    expect(useCartStore.getState().getCount()).toBe(4);
  });

  it('vide le panier', () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().vendorId).toBeNull();
  });

  it('n\'ajoute pas depuis un autre vendeur sans forcer', () => {
    useCartStore.getState().addItem(sampleItem);
    // Ajouter un plat d'un autre vendeur
    useCartStore.getState().addItem({ ...sampleItem, dishId: 'dish-3', vendorId: 'vendor-2' });
    // Le panier ne doit pas contenir l'article d'un autre vendeur
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().vendorId).toBe('vendor-1');
  });
});

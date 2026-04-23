import { useMemo, useState } from 'react';
import { Minus, Plus, Printer, ShoppingCart } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import SearchInput from '@/components/ui/SearchInput';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import FormField from '@/components/forms/FormField';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { paymentMethods } from '@/data/mockData';
import { filterCollection, formatCurrency } from '@/lib/utils';

export default function SalesPage() {
  const { pushToast } = useToast();
  const { products, checkoutSale } = useAppData();
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [discount, setDiscount] = useState(0);

  const filteredProducts = useMemo(
    () =>
      filterCollection(
        products.filter((product) => Number(product.stock || 0) > 0),
        query,
        ['name', 'category', 'brand'],
      ),
    [products, query],
  );

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (id) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0);
  const discountValue = Number(discount) || 0;
  const total = Math.max(0, subtotal - discountValue);

  const handleCheckout = async () => {
    if (!cart.length) {
      pushToast({
        title: 'Cart is empty',
        description: 'Add products to the cart before checkout.',
        tone: 'warning',
      });
      return;
    }

    try {
      await checkoutSale({
        cartItems: cart,
        customerName,
        customerMobile,
        paymentMethod,
        discount,
      });

      pushToast({
        title: 'Checkout complete',
        description: `${cart.length} items billed via ${paymentMethod}.`,
        tone: 'success',
      });

      setCart([]);
      setCustomerName('');
      setCustomerMobile('');
      setDiscount(0);
    } catch (error) {
      pushToast({
        title: 'Checkout failed',
        description: error.message || 'Unable to complete the sale.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales / POS"
        description="Run live billing, build a cart, apply discount, assign customer details, and prepare a printable invoice."
      />

      <div className="grid gap-6 xl:grid-cols-[1.12fr_0.88fr]">
        <Card className="space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-lg flex-1">
              <SearchInput value={query} onChange={setQuery} placeholder="Search products for checkout" />
            </div>
            <Badge tone="info">{filteredProducts.length} products</Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="group rounded-[28px] border border-ink-200/70 bg-white/75 p-4 transition hover:-translate-y-1 hover:shadow-soft dark:border-ink-800 dark:bg-ink-900/60"
              >
                <img src={product.image} alt={product.name} className="h-36 w-full rounded-3xl object-cover" />
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink-900 dark:text-white">{product.name}</p>
                    <p className="mt-1 text-sm text-[var(--text-soft)]">{product.category}</p>
                  </div>
                  <Badge>{product.status}</Badge>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-soft)]">Sale Price</p>
                    <p className="mt-1 text-lg font-semibold text-ink-900 dark:text-white">
                      {formatCurrency(product.salePrice)}
                    </p>
                  </div>
                  <Button variant="secondary" onClick={() => addToCart(product)}>
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="h-fit xl:sticky xl:top-28">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-brand-500/10 p-3 text-brand-700 dark:text-brand-200">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <h2 className="section-title">Current Cart</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Build the invoice on the right side</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {cart.length ? (
              cart.map((item) => (
                <div key={item.id} className="rounded-3xl border border-ink-200/70 p-4 dark:border-ink-800">
                  <div className="flex items-start gap-3">
                    <img src={item.image} alt={item.name} className="h-14 w-14 rounded-2xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ink-900 dark:text-white">{item.name}</p>
                      <p className="text-sm text-[var(--text-soft)]">{formatCurrency(item.salePrice)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-sm font-medium text-red-500"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="rounded-xl border border-ink-200 p-2 dark:border-ink-700"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="rounded-xl border border-ink-200 p-2 dark:border-ink-700"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="font-semibold text-ink-900 dark:text-white">
                      {formatCurrency(item.salePrice * item.quantity)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="Cart is empty"
                description="Tap any product card on the left to start a new invoice."
              />
            )}
          </div>

          <div className="mt-6 space-y-4">
            <FormField label="Customer name">
              <input
                className="input-base"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Walk-in Customer"
              />
            </FormField>

            <FormField label="Customer mobile">
              <input
                className="input-base"
                value={customerMobile}
                onChange={(event) => setCustomerMobile(event.target.value)}
                placeholder="03001234567"
              />
            </FormField>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Discount">
                <input
                  type="number"
                  className="input-base"
                  value={discount}
                  onChange={(event) => setDiscount(event.target.value)}
                  placeholder="0"
                />
              </FormField>

              <FormField label="Payment method">
                <select
                  className="input-base"
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                >
                  {paymentMethods.map((method) => (
                    <option key={method}>{method}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="rounded-[28px] bg-gradient-to-r from-ink-900 to-ink-800 p-5 text-white">
              <div className="flex items-center justify-between text-sm text-white/70">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-white/70">
                <span>Discount</span>
                <span>- {formatCurrency(discountValue)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-sm font-medium text-white/80">Total Amount</span>
                <span className="text-2xl font-semibold">{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="secondary" onClick={handleCheckout}>
                Checkout
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  pushToast({
                    title: 'Print queued',
                    description: 'Invoice print preview would open here after backend integration.',
                    tone: 'info',
                  })
                }
              >
                <Printer className="h-4 w-4" />
                Print Invoice
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function SupplierFlow() {
  const { data } = useStore();
  const low = data.products.filter((product) => product.qty <= product.low);
  return <ScrollView contentContainerStyle={styles.scroll}><Header title="SupplierFlow" sub="Turn low stock into a ready order" />
    <ModuleIntro icon="shopping-bag" title="Purchase-order helper" text="Suggested products are pulled from your live StockPulse alerts." />
    <Text style={styles.section}>Suggested order</Text>
    <View style={styles.card}>{low.length ? low.map((product) => <View style={styles.row} key={product.id}><View style={styles.rowIcon}><AppIcon name="package" size={16} color={C.primary} /></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{product.name}</Text><Text style={styles.rowSub}>Current {product.qty} · reorder at {product.low}</Text></View><Text style={styles.balance}>{Math.max(product.low * 2 - product.qty, product.low)} units</Text></View>) : <Text style={styles.rowSub}>Everything is stocked. No order suggestions right now.</Text>}</View>
    <Text style={styles.section}>Purchase-order summary</Text><View style={styles.card}><Text style={styles.rowTitle}>Ramesh Kirana Store</Text><Text style={styles.rowSub}>{low.length} products · Suggested restock quantity</Text><View style={styles.billTotal}><Text style={styles.rowSub}>Estimated items</Text><Text style={styles.total}>{low.reduce((sum, product) => sum + Math.max(product.low * 2 - product.qty, product.low), 0)}</Text></View><Button label="Share on WhatsApp" onPress={() => Alert.alert('Order summary ready', 'The supplier order summary is ready to share on WhatsApp.')} /></View>
  </ScrollView>;
}

export type Product = { id: string; name: string; category: string; sell: number; qty: number; low: number };
export type Customer = { id: string; name: string; phone: string; balance: number };
export type Sale = { id: string; total: number; method: string; date: string; items: string[] };
export type AppData = { products: Product[]; customers: Customer[]; sales: Sale[] };

type Store = {
  data: AppData;
  reset: () => void;
  addCustomer: (name: string, phone: string) => void;
  adjustCredit: (customerId: string, amount: number) => void;
  adjustInventory: (productId: string, amount: number) => void;
  addProduct: (name: string, category: string, price: number, qty: number, low: number) => void;
  completeSale: (productId: string, qty: number, method: string, customerId?: string) => void;
};

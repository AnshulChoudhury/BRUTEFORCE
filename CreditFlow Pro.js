import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '@/constants/colors';
import { AppIcon, IconName } from '@/components/AppIcon';
import { Customer, Product, Sale, useStore } from '@/lib/store';

const C = colors.light;
const money = (value: number) => '₹' + Math.round(value).toLocaleString('en-IN');
type ModalName = 'bill' | 'credit' | 'inventory' | 'customer' | 'product' | null;

function Header({ title, sub, action, onAction }: { title: string; sub: string; action?: IconName; onAction?: () => void }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
    <View><Text style={styles.brand}>Dukaan<Text style={{ color: C.primary }}>Sathi</Text></Text><Text style={styles.title}>{title}</Text><Text style={styles.sub}>{sub}</Text></View>
    {action && <Pressable style={styles.headerAction} onPress={onAction}><AppIcon name={action} size={22} color={C.primary} /></Pressable>}
  </View>;
}

function Button({ label, onPress, secondary = false }: { label: string; onPress: () => void; secondary?: boolean }) {
  return <Pressable style={[styles.button, secondary && styles.secondaryButton]} onPress={onPress}><Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>{label}</Text></Pressable>;
}

function Stat({ icon, label, value, color }: { icon: IconName; label: string; value: string; color: string }) {
  return <View style={styles.stat}><View style={[styles.statIcon, { backgroundColor: color + '18' }]}><AppIcon name={icon} size={18} color={color} /></View><Text style={styles.statLabel}>{label}</Text><Text style={styles.statValue}>{value}</Text></View>;
}

function Home({ open }: { open: (modal: ModalName) => void }) {
  const { data } = useStore();
  const due = data.customers.reduce((sum, customer) => sum + customer.balance, 0);
  const low = data.products.filter((product) => product.qty <= product.low);
  const sales = data.sales.filter((sale) => sale.date.startsWith('Today')).reduce((sum, sale) => sum + sale.total, 0);
  return <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    <Header title="Good morning, Ramesh" sub="Friday, 21 August 2026" action="bell" onAction={() => Alert.alert('You’re all caught up', 'No new shop alerts right now.')} />
    <View style={styles.offline}><View style={styles.dot} /><Text style={styles.offlineText}>Offline Mode</Text><Text style={styles.offlineSub}>Data saved locally</Text><AppIcon name="shield" size={15} color={C.green} /></View>
    <View style={styles.hero}><Text style={styles.eyebrow}>TODAY AT A GLANCE</Text><Text style={styles.heroValue}>{money(sales)}</Text><Text style={styles.heroSub}>sales so far today</Text><View style={styles.ring}><AppIcon name="trending-up" size={22} color="#A9DDB8" /><Text style={styles.ringText}>+12%</Text></View></View>
    <View style={styles.stats}><Stat icon="credit-card" label="Credit due" value={money(due)} color={C.primary} /><Stat icon="package" label="Low stock" value={String(low.length)} color={C.destructive} /><Stat icon="bar-chart-2" label="Profit estimate" value={money(12650)} color={C.green} /></View>
    <Text style={styles.section}>Quick actions</Text><View style={styles.actions}>
      <QuickAction featured icon="file-plus" label="New bill" color={C.primary} onPress={() => open('bill')} />
      <View style={styles.quickColumn}>
        <QuickAction icon="user-plus" label="Add credit" color={C.navy} onPress={() => open('customer')} />
        <QuickAction icon="box" label="Add stock" color={C.green} onPress={() => open('inventory')} />
      </View>
    </View>
    <Text style={styles.section}>Needs your attention</Text><View style={styles.card}>{low.slice(0, 3).map((product) => <ProductRow key={product.id} product={product} />)}</View>
    <Text style={styles.section}>Recent sales</Text><View style={styles.card}>{data.sales.slice(0, 3).map((sale) => <SaleRow key={sale.id} sale={sale} />)}</View>
  </ScrollView>;
}

function QuickAction({ icon, label, color, onPress, featured = false }: { icon: IconName; label: string; color: string; onPress: () => void; featured?: boolean }) {
  return <Pressable onPress={onPress} style={[styles.quick, featured && styles.quickFeatured, featured && { backgroundColor: color }]}><View style={[styles.quickIcon, { backgroundColor: featured ? '#FFFFFF26' : color }]}><AppIcon name={icon} size={19} color={featured ? '#fff' : '#fff'} /></View><Text style={[styles.quickText, featured && styles.quickFeaturedText]}>{label}</Text>{featured && <AppIcon name="trending-up" size={17} color="#fff" />}</Pressable>;
}
function ProductRow({ product, onPress }: { product: Product; onPress?: () => void }) {
  return <Pressable onPress={onPress} style={styles.row}><View style={styles.rowIcon}><AppIcon name="package" size={16} color={product.qty <= product.low ? C.primary : C.green} /></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{product.name}</Text><Text style={styles.rowSub}>{product.category} · {product.qty} in stock</Text></View>{product.qty <= product.low && <Text style={styles.alert}>{product.qty === 0 ? 'Out' : 'Low'}</Text>}</Pressable>;
}
function SaleRow({ sale }: { sale: Sale }) {
  return <View style={styles.row}><View style={[styles.rowIcon, { backgroundColor: C.accent }]}><AppIcon name="check-circle" size={16} color={C.green} /></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{sale.items[0]}</Text><Text style={styles.rowSub}>{sale.date} · {sale.method}</Text></View><Text style={styles.amount}>{money(sale.total)}</Text></View>;
}

function Khata({ open }: { open: (modal: ModalName, customer?: Customer) => void }) {
  const { data } = useStore();
  const due = data.customers.reduce((sum, customer) => sum + customer.balance, 0);
  return <ScrollView contentContainerStyle={styles.scroll}><Header title="CreditKhata" sub={`${data.customers.length} customers · ${money(due)} outstanding`} action="user-plus" onAction={() => open('customer')} />
    <ModuleIntro icon="book-open" title="Customer credit ledger" text="Add credit when a customer takes goods, or record payment when they settle." />
    <View style={styles.card}>{data.customers.map((customer) => <Pressable key={customer.id} onPress={() => open('credit', customer)} style={styles.customer}><View style={styles.avatar}><Text style={styles.avatarText}>{customer.name.slice(0, 2).toUpperCase()}</Text></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{customer.name}</Text><Text style={styles.rowSub}>{customer.phone} · Tap to change ledger</Text></View><Text style={[styles.balance, { color: customer.balance > 1000 ? C.destructive : customer.balance ? C.primary : C.green }]}>{customer.balance ? money(customer.balance) : 'Settled'}</Text></Pressable>)}</View>
  </ScrollView>;
}

function Inventory({ open }: { open: (modal: ModalName) => void }) {
  const { data, adjustInventory } = useStore();
  return <ScrollView contentContainerStyle={styles.scroll}><Header title="StockPulse" sub={`${data.products.length} products · live inventory`} action="plus" onAction={() => open('product')} />
    <ModuleIntro icon="package" title="Inventory manager" text="Use + or − to update stock instantly. Changes remain saved offline." />
    <View style={styles.card}>{data.products.map((product) => <View style={styles.inventoryRow} key={product.id}><View style={styles.rowIcon}><AppIcon name="box" size={16} color={product.qty <= product.low ? C.primary : C.green} /></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{product.name}</Text><Text style={styles.rowSub}>{product.category} · Sell {money(product.sell)} · Limit {product.low}</Text></View><Pressable style={styles.stepper} onPress={() => adjustInventory(product.id, -1)}><AppIcon name="minus" size={16} color={C.primary} /></Pressable><Text style={[styles.stockNumber, { color: product.qty <= product.low ? C.primary : C.green }]}>{product.qty}</Text><Pressable style={styles.stepper} onPress={() => adjustInventory(product.id, 1)}><AppIcon name="plus" size={16} color={C.green} /></Pressable></View>)}</View>
  </ScrollView>;
}

function Billing({ open }: { open: (modal: ModalName) => void }) {
  const { data, completeSale } = useStore();
  const [productId, setProductId] = useState(data.products.find((product) => product.qty > 0)?.id ?? '');
  const [qty, setQty] = useState('1');
  const [method, setMethod] = useState('Cash');
  const [customerId, setCustomerId] = useState('');
  const product = data.products.find((item) => item.id === productId);
  const finish = () => {
    const quantity = Number(qty);
    if (!product || !quantity || quantity < 1 || quantity > product.qty) return Alert.alert('Check bill', 'Choose an in-stock product and valid quantity.');
    if (method === 'Credit' && !customerId) return Alert.alert('Choose customer', 'Credit bills need a customer from CreditKhata.');
    completeSale(product.id, quantity, method, customerId);
    Alert.alert('Bill created', `${product.name} × ${quantity} added to today’s sales. Stock reduced automatically.`);
    open(null);
  };
  return <ScrollView contentContainerStyle={styles.scroll}><Header title="BillSnap" sub="Create a new bill with demo products" />
    <ModuleIntro icon="file-text" title="New bill" text="Select a demo product, choose payment method, and save the sale locally." />
    <Text style={styles.fieldLabel}>Product</Text><View style={styles.selectList}>{data.products.filter((item) => item.qty > 0).map((item) => <Pressable key={item.id} onPress={() => setProductId(item.id)} style={[styles.selectItem, item.id === productId && styles.selectedItem]}><Text style={styles.rowTitle}>{item.name}</Text><Text style={styles.rowSub}>{money(item.sell)} · {item.qty} available</Text></Pressable>)}</View>
    <Text style={styles.fieldLabel}>Quantity</Text><TextInput value={qty} onChangeText={setQty} keyboardType="numeric" style={styles.input} placeholder="1" placeholderTextColor={C.mutedForeground} />
    <Text style={styles.fieldLabel}>Payment method</Text><View style={styles.methodRow}>{['Cash', 'UPI', 'Credit'].map((item) => <Pressable key={item} onPress={() => setMethod(item)} style={[styles.method, method === item && styles.methodActive]}><Text style={[styles.methodText, method === item && styles.methodActiveText]}>{item}</Text></Pressable>)}</View>
    {method === 'Credit' && <><Text style={styles.fieldLabel}>Customer</Text><View style={styles.methodRow}>{data.customers.map((customer) => <Pressable key={customer.id} onPress={() => setCustomerId(customer.id)} style={[styles.customerPill, customerId === customer.id && styles.methodActive]}><Text style={styles.methodText}>{customer.name.split(' ')[0]}</Text></Pressable>)}</View></>}
    <View style={styles.billTotal}><Text style={styles.rowSub}>Bill total</Text><Text style={styles.total}>{money((product?.sell ?? 0) * (Number(qty) || 0))}</Text></View><Button label="Create bill" onPress={finish} />
  </ScrollView>;
}

function ModuleIntro({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return <View style={styles.moduleIntro}><View style={styles.moduleBadge}><AppIcon name={icon} size={21} color={C.primary} /></View><View style={{ flex: 1 }}><Text style={styles.moduleName}>{title}</Text><Text style={styles.moduleDesc}>{text}</Text></View></View>;
}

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

function Insights() {
  const { data } = useStore();
  const todaySales = data.sales.filter((sale) => sale.date.startsWith('Today')).reduce((sum, sale) => sum + sale.total, 0);
  const due = data.customers.reduce((sum, customer) => sum + customer.balance, 0);
  const low = data.products.filter((product) => product.qty <= product.low).length;
  return <ScrollView contentContainerStyle={styles.scroll}><Header title="Insights" sub="Practical numbers for better shop decisions" />
    <View style={styles.stats}><Stat icon="bar-chart-2" label="Today sales" value={money(todaySales)} color={C.primary} /><Stat icon="credit-card" label="Credit due" value={money(due)} color={C.navy} /><Stat icon="package" label="Low stock" value={String(low)} color={C.destructive} /></View>
    <Text style={styles.section}>Monthly sales</Text><View style={styles.card}><Text style={styles.chartValue}>{money(38450)}</Text><Text style={styles.rowSub}>estimated sales this month</Text><View style={styles.chart}>{[38, 54, 44, 72, 61, 82, 67].map((height, index) => <View key={index} style={[styles.bar, { height, backgroundColor: index === 5 ? C.primary : '#CFE5D5' }]} />)}</View><Text style={styles.rowTitle}>Best seller · Parle-G Biscuits</Text><Text style={styles.rowSub}>86 units sold in demo data</Text></View>
    <Text style={styles.section}>Payment methods</Text><View style={styles.card}>{['Cash', 'UPI', 'Credit'].map((method) => <View key={method} style={styles.row}><Text style={styles.rowTitle}>{method}</Text><View style={styles.progressTrack}><View style={[styles.progress, { width: method === 'UPI' ? '68%' : method === 'Cash' ? '48%' : '28%', backgroundColor: method === 'Credit' ? C.primary : C.green }]} /></View><Text style={styles.rowSub}>{method === 'UPI' ? '42%' : method === 'Cash' ? '35%' : '23%'}</Text></View>)}</View>
  </ScrollView>;
}

function More({ openModule, reset }: { openModule: (name: string) => void; reset: () => void }) {
  const modules = [
    ['CreditKhata', 'Standalone customer-credit ledger', 'book-open'],
    ['StockPulse', 'Standalone inventory manager', 'package'],
    ['BillSnap', 'Standalone billing and bill-digitisation', 'file-text'],
    ['SupplierFlow', 'Purchase-order helper from low stock', 'shopping-bag'],
    ['Insights', 'Practical sales and profit analytics', 'bar-chart-2'],
  ] as [string, string, IconName][];
  return <ScrollView contentContainerStyle={styles.scroll}><Header title="More" sub="Independent tools for your shop" /><Text style={styles.section}>Independent modules</Text>{modules.map(([name, text, icon]) => <Pressable key={name} style={styles.moduleCard} onPress={() => openModule(name)}><View style={styles.moduleBadge}><AppIcon name={icon} size={20} color={C.primary} /></View><View style={{ flex: 1 }}><Text style={styles.moduleName}>{name}</Text><Text style={styles.moduleDesc}>{text}</Text></View><Text style={styles.openText}>Open ›</Text></Pressable>)}<Text style={styles.section}>Presentation</Text><Button label="Reset Demo Data" secondary onPress={() => Alert.alert('Reset demo data?', 'Restore all original grocery-store records?', [{ text: 'Cancel' }, { text: 'Reset', style: 'destructive', onPress: reset }])} /></ScrollView>;
}

function CustomerModal({ visible, customer, close }: { visible: boolean; customer?: Customer; close: () => void }) {
  const { addCustomer, adjustCredit } = useStore();
  const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [amount, setAmount] = useState(''); const [mode, setMode] = useState<'add' | 'subtract'>('add');
  const save = () => { const value = Number(amount); if (customer) { if (!value) return Alert.alert('Enter amount', 'Enter a credit or payment amount.'); adjustCredit(customer.id, mode === 'add' ? value : -value); close(); } else { if (!name.trim() || phone.length < 5) return Alert.alert('Check customer', 'Name and phone number are required.'); addCustomer(name.trim(), phone.trim()); setName(''); setPhone(''); close(); } };
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={close}><View style={styles.modalShade}><View style={styles.modal}><View style={styles.modalHeader}><Text style={styles.modalTitle}>{customer ? customer.name : 'Add customer'}</Text><Pressable onPress={close}><AppIcon name="x" size={24} color={C.navy} /></Pressable></View>{customer ? <><Text style={styles.modalSub}>Current outstanding: {money(customer.balance)}</Text><View style={styles.methodRow}><Pressable onPress={() => setMode('add')} style={[styles.method, mode === 'add' && styles.methodActive]}><Text style={styles.methodText}>Add credit</Text></Pressable><Pressable onPress={() => setMode('subtract')} style={[styles.method, mode === 'subtract' && styles.methodActive]}><Text style={styles.methodText}>Record payment</Text></Pressable></View><TextInput value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="Amount in rupees" placeholderTextColor={C.mutedForeground} style={styles.input} /><Button label={mode === 'add' ? 'Add to ledger' : 'Save payment'} onPress={save} /></> : <><Text style={styles.fieldLabel}>Customer name</Text><TextInput value={name} onChangeText={setName} placeholder="e.g. Rajesh Kumar" placeholderTextColor={C.mutedForeground} style={styles.input} /><Text style={styles.fieldLabel}>Phone number</Text><TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="10 digit number" placeholderTextColor={C.mutedForeground} style={styles.input} /><Button label="Add customer" onPress={save} /></>}</View></View></Modal>;
}

function ProductModal({ visible, close }: { visible: boolean; close: () => void }) {
  const { addProduct } = useStore();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('');
  const [low, setLow] = useState('');
  const save = () => {
    const parsedPrice = Number(price);
    const parsedQty = Number(qty);
    const parsedLow = Number(low);
    if (!name.trim() || !category.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0 || !Number.isFinite(parsedQty) || parsedQty < 0 || !Number.isFinite(parsedLow) || parsedLow < 0) {
      return Alert.alert('Check product', 'Add the item name, type, selling price, starting quantity, and stock limit.');
    }
    addProduct(name.trim(), category.trim(), parsedPrice, parsedQty, parsedLow);
    setName(''); setCategory(''); setPrice(''); setQty(''); setLow('');
    close();
  };
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={close}><View style={styles.modalShade}><View style={styles.modal}><View style={styles.modalHeader}><Text style={styles.modalTitle}>Add inventory item</Text><Pressable onPress={close}><AppIcon name="x" size={24} color={C.navy} /></Pressable></View><Text style={styles.fieldLabel}>Product name</Text><TextInput value={name} onChangeText={setName} placeholder="e.g. Toor Dal 1kg" placeholderTextColor={C.mutedForeground} style={styles.input} /><Text style={styles.fieldLabel}>Type of item</Text><TextInput value={category} onChangeText={setCategory} placeholder="e.g. Staples, Snacks, Dairy" placeholderTextColor={C.mutedForeground} style={styles.input} /><Text style={styles.fieldLabel}>Selling price</Text><TextInput value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="₹ price" placeholderTextColor={C.mutedForeground} style={styles.input} /><View style={styles.formColumns}><View style={styles.formColumn}><Text style={styles.fieldLabel}>Starting quantity</Text><TextInput value={qty} onChangeText={setQty} keyboardType="numeric" placeholder="0" placeholderTextColor={C.mutedForeground} style={styles.input} /></View><View style={styles.formColumn}><Text style={styles.fieldLabel}>Low-stock limit</Text><TextInput value={low} onChangeText={setLow} keyboardType="numeric" placeholder="e.g. 5" placeholderTextColor={C.mutedForeground} style={styles.input} /></View></View><Button label="Add to inventory" onPress={save} /></View></View></Modal>;
}

export default function App() {
  const [tab, setTab] = useState('Home'); const [modal, setModal] = useState<ModalName>(null); const [selectedCustomer, setSelectedCustomer] = useState<Customer>(); const { reset } = useStore();
  const open = (next: ModalName, customer?: Customer) => {
    setSelectedCustomer(customer);
    if (next === 'bill') {
      setTab('Billing');
      setModal(null);
      return;
    }
    setModal(next);
  };
  const content = tab === 'Home' ? <Home open={open} /> : tab === 'Khata' ? <Khata open={open} /> : tab === 'Billing' ? <Billing open={setModal} /> : tab === 'Inventory' ? <Inventory open={open} /> : tab === 'CreditKhata' ? <Khata open={open} /> : tab === 'StockPulse' ? <Inventory open={open} /> : tab === 'BillSnap' ? <Billing open={setModal} /> : tab === 'SupplierFlow' ? <SupplierFlow /> : tab === 'Insights' ? <Insights /> : <More openModule={setTab} reset={reset} />;
  const nav = [['Home', 'home'], ['Khata', 'book-open'], ['Billing', 'file-text'], ['Inventory', 'package'], ['More', 'more-horizontal']] as [string, IconName][];
  return <View style={styles.root}>{content}<View style={styles.nav}>{nav.map(([label, icon]) => <Pressable key={label} onPress={() => setTab(label)} style={styles.navItem}><AppIcon name={icon} size={20} color={tab === label ? C.primary : C.mutedForeground} /><Text style={[styles.navText, tab === label && { color: C.primary, fontWeight: '700' }]}>{label}</Text></Pressable>)}</View><CustomerModal visible={modal === 'customer' || modal === 'credit'} customer={modal === 'credit' ? selectedCustomer : undefined} close={() => setModal(null)} /><ProductModal visible={modal === 'product' || modal === 'inventory'} close={() => setModal(null)} /></View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.background }, scroll: { paddingHorizontal: 18, paddingBottom: 105 },
  header: { paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between' }, brand: { color: C.navy, fontSize: 17, fontFamily: 'Inter_700Bold', marginBottom: 14 }, title: { color: C.navy, fontSize: 26, fontFamily: 'Inter_700Bold' }, sub: { color: C.mutedForeground, fontSize: 13, marginTop: 4 }, headerAction: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  offline: { backgroundColor: C.accent, borderRadius: 12, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 7 }, dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.green }, offlineText: { color: C.green, fontFamily: 'Inter_600SemiBold', fontSize: 12 }, offlineSub: { flex: 1, color: C.mutedForeground, fontSize: 12 },
  hero: { backgroundColor: C.navy, borderRadius: 22, padding: 20, marginTop: 14, position: 'relative' }, eyebrow: { color: '#AAB8CA', fontSize: 11, fontFamily: 'Inter_700Bold', letterSpacing: 1 }, heroValue: { color: '#fff', fontSize: 34, fontFamily: 'Inter_700Bold', marginTop: 8 }, heroSub: { color: '#CBD5E2', fontSize: 13 }, ring: { position: 'absolute', right: 20, top: 25, width: 68, height: 68, borderRadius: 34, borderWidth: 1, borderColor: '#4A617F', justifyContent: 'center', alignItems: 'center' }, ringText: { color: '#A9DDB8', fontFamily: 'Inter_700Bold', fontSize: 12 },
  stats: { flexDirection: 'row', gap: 9, marginTop: 12 }, stat: { flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: C.border }, statIcon: { width: 31, height: 31, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, statLabel: { color: C.mutedForeground, fontSize: 11, marginTop: 10 }, statValue: { color: C.navy, fontFamily: 'Inter_700Bold', fontSize: 15, marginTop: 3 },
  section: { color: C.navy, fontFamily: 'Inter_700Bold', fontSize: 17, marginTop: 24, marginBottom: 11 }, actions: { flexDirection: 'row', gap: 10, alignItems: 'stretch' }, quickColumn: { flex: 0.8, gap: 10 }, quick: { flex: 1, backgroundColor: C.card, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }, quickFeatured: { flex: 1.2, alignItems: 'stretch', justifyContent: 'space-between', minHeight: 136, borderWidth: 0, borderColor: 'transparent', elevation: 3, shadowColor: C.primary, shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 5 } }, quickIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 }, quickText: { color: C.navy, fontFamily: 'Inter_700Bold', fontSize: 12 }, quickFeaturedText: { color: '#fff', fontSize: 13 },
  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 14 }, row: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 8 }, rowIcon: { width: 35, height: 35, borderRadius: 12, backgroundColor: '#FFF1E6', alignItems: 'center', justifyContent: 'center' }, rowTitle: { color: C.navy, fontFamily: 'Inter_600SemiBold', fontSize: 14 }, rowSub: { color: C.mutedForeground, fontSize: 12, marginTop: 3 }, alert: { backgroundColor: '#FDEBEC', color: C.destructive, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10, fontSize: 11, fontWeight: '700' }, amount: { color: C.navy, fontFamily: 'Inter_700Bold', fontSize: 14 },
  nav: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 78, paddingBottom: 10, backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }, navItem: { alignItems: 'center', gap: 4, minWidth: 58 }, navText: { color: C.mutedForeground, fontSize: 10 },
  moduleIntro: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, padding: 14, borderRadius: 18, marginTop: 16, marginBottom: 12 }, moduleBadge: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFF1E6', alignItems: 'center', justifyContent: 'center' }, moduleName: { color: C.navy, fontFamily: 'Inter_700Bold', fontSize: 15 }, moduleDesc: { color: C.mutedForeground, fontSize: 12, marginTop: 3 },
  customer: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.muted }, avatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: '#E9EFF7', alignItems: 'center', justifyContent: 'center' }, avatarText: { color: C.navy, fontFamily: 'Inter_700Bold', fontSize: 13 }, balance: { fontFamily: 'Inter_700Bold', fontSize: 15 },
  inventoryRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.muted }, stepper: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#FFF1E6', alignItems: 'center', justifyContent: 'center' }, stockNumber: { width: 25, textAlign: 'center', fontFamily: 'Inter_700Bold' },
  fieldLabel: { color: C.navy, fontFamily: 'Inter_600SemiBold', fontSize: 12, marginTop: 14, marginBottom: 6 }, input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.input, borderRadius: 12, paddingHorizontal: 13, height: 46, color: C.navy, fontSize: 14 }, formColumns: { flexDirection: 'row', gap: 10 }, formColumn: { flex: 1 }, selectList: { gap: 7 }, selectItem: { padding: 12, borderWidth: 1, borderColor: C.border, borderRadius: 12, backgroundColor: C.card }, selectedItem: { borderColor: C.primary, backgroundColor: '#FFF1E6' }, methodRow: { flexDirection: 'row', gap: 8, marginTop: 6 }, method: { flex: 1, borderWidth: 1, borderColor: C.border, borderRadius: 10, alignItems: 'center', paddingVertical: 10, backgroundColor: C.card }, methodActive: { borderColor: C.primary, backgroundColor: '#FFF1E6' }, methodText: { color: C.mutedForeground, fontFamily: 'Inter_600SemiBold', fontSize: 12 }, methodActiveText: { color: C.primary }, customerPill: { borderWidth: 1, borderColor: C.border, borderRadius: 10, alignItems: 'center', padding: 10, flex: 1 }, billTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, marginBottom: 8 }, total: { color: C.navy, fontFamily: 'Inter_700Bold', fontSize: 22 },
  button: { backgroundColor: C.primary, borderRadius: 13, alignItems: 'center', paddingVertical: 14, marginTop: 14 }, buttonText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 15 }, secondaryButton: { backgroundColor: '#FFF7F7', borderWidth: 1, borderColor: '#F2C7C7' }, secondaryButtonText: { color: C.destructive }, demoButton: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#FFF1E6' }, demoText: { color: C.primary, fontSize: 12, fontFamily: 'Inter_700Bold' }, moduleCard: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9 }, openText: { color: C.primary, fontSize: 12, fontFamily: 'Inter_700Bold' },
  chartValue: { color: C.navy, fontSize: 26, fontFamily: 'Inter_700Bold', marginTop: 5 }, chart: { height: 110, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', paddingTop: 15, borderBottomWidth: 1, borderBottomColor: C.border, marginVertical: 14 }, bar: { width: 22, borderRadius: 7, minHeight: 12 }, progressTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: C.muted, overflow: 'hidden', marginHorizontal: 10 }, progress: { height: 8, borderRadius: 4 },
  modalShade: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#10233F66' }, modal: { backgroundColor: C.background, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 28, maxHeight: '92%' }, modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }, modalTitle: { color: C.navy, fontFamily: 'Inter_700Bold', fontSize: 21 }, modalSub: { color: C.mutedForeground, fontSize: 13, marginBottom: 10 }, demoHero: { alignItems: 'center', backgroundColor: C.accent, borderRadius: 16, padding: 18, marginVertical: 12, gap: 8 }, demoReady: { color: C.green, fontFamily: 'Inter_700Bold', fontSize: 15 }, demoBody: { color: C.navy, fontSize: 15, lineHeight: 23, textAlign: 'center', marginBottom: 8 },
});

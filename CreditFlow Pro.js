const low = data.products.filter((product) => product.qty <= product.low);
  const sales = data.sales.filter((sale) => sale.date.startsWith('Today')).reduce((sum, sale) => sum + sale.total, 0);
  return <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    <Header title="Good morning, Ramesh" sub="Friday, 21 August 2026" action="bell" onAction={() => Alert.alert('You’re all caught up', 'No new shop alerts right now.')} />
    <View style={styles.offline}><View style={styles.dot} /><Text style={styles.offlineText}>Offline Mode</Text><Text style={styles.offlineSub}>Data saved locally</Text><AppIcon name="shield" size={15} color={C.green} /></View>
    <View style={styles.hero}><Text style={styles.eyebrow}>TODAY AT A GLANCE</Text><Text style={styles.heroValue}>{money(sales)}</Text><Text style={styles.heroSub}>sales so far today</Text><View style={styles.ring}><AppIcon name="trending-up" size={22} color="#A9DDB8" /><Text style={styles.ringText}>+12%</Text></View></View>
    <View style={styles.stats}><Stat icon="credit-card" label="Credit due" value={money(due)} color={C.primary} /><Stat icon="package" label="Low stock" value={String(low.length)} color={C.destructive} /><Stat icon="bar-chart-2" label="Profit estimate" value={money(12650)} color={C.green} /></View>
    <Text style={styles.section}>Quick actions</Text><View style={styles.actions}>
      <QuickAction featured icon="file-plus" label="New bill" color={C.primary} onPress={() => open('bill')} />
    
function Khata({ open }: { open: (modal: ModalName, customer?: Customer) => void }) {
  const { data } = useStore();
  const due = data.customers.reduce((sum, customer) => sum + customer.balance, 0);
  return <ScrollView contentContainerStyle={styles.scroll}><Header title="CreditKhata" sub={`${data.customers.length} customers · ${money(due)} outstanding`} action="user-plus" onAction={() => open('customer')} />
    <ModuleIntro icon="book-open" title="Customer credit ledger" text="Add credit when a customer takes goods, or record payment when they settle." />
    <View style={styles.card}>{data.customers.map((customer) => <Pressable key={customer.id} onPress={() => open('credit', customer)} style={styles.customer}><View style={styles.avatar}><Text style={styles.avatarText}>{customer.name.slice(0, 2).toUpperCase()}</Text></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{customer.name}</Text><Text style={styles.rowSub}>{customer.phone} · Tap to change ledger</Text></View><Text style={[styles.balance, { color: customer.balance > 1000 ? C.destructive : customer.balance ? C.primary : C.green }]}>{customer.balance ? money(customer.balance) : 'Settled'}</Text></Pressable>)}</View>
  </ScrollView>;
}

const { addCustomer, adjustCredit } = useStore();
  const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [amount, setAmount] = useState(''); const [mode, setMode] = useState<'add' | 'subtract'>('add');
  const save = () => { const value = Number(amount); if (customer) { if (!value) return Alert.alert('Enter amount', 'Enter a credit or payment amount.'); adjustCredit(customer.id, mode === 'add' ? value : -value); close(); } else { if (!name.trim() || phone.length < 5) return Alert.alert('Check customer', 'Name and phone number are required.'); addCustomer(name.trim(), phone.trim()); setName(''); setPhone(''); close(); } };
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={close}><View style={styles.modalShade}><View style={styles.modal}><View style={styles.modalHeader}><Text style={styles.modalTitle}>{customer ? customer.name : 'Add customer'}</Text><Pressable onPress={close}><AppIcon name="x" size={24} color={C.navy} /></Pressable></View>{customer ? <><Text style={styles.modalSub}>Current outstanding: {money(customer.balance)}</Text><View style={styles.methodRow}><Pressable onPress={() => setMode('add')} style={[styles.method, mode === 'add' && styles.methodActive]}><Text style={styles.methodText}>Add credit</Text></Pressable><Pressable onPress={() => setMode('subtract')} style={[styles.method, mode === 'subtract' && styles.methodActive]}><Text style={styles.methodText}>Record payment</Text></Pressable></View><TextInput value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="Amount in rupees" placeholderTextColor={C.mutedForeground} style={styles.input} /><Button label={mode === 'add' ? 'Add to ledger' : 'Save payment'} onPress={save} /></> : <><Text style={styles.fieldLabel}>Customer name</Text><TextInput value={name} onChangeText={setName} placeholder="e.g. Rajesh Kumar" placeholderTextColor={C.mutedForeground} style={styles.input} /><Text style={styles.fieldLabel}>Phone number</Text><TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="10 digit number" placeholderTextColor={C.mutedForeground} style={styles.input} /><Button label="Add customer" onPress={save} /></>}</View></View></Modal>;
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

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(copyDemo);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(storageKey).then((saved) => {
      if (saved) setData(JSON.parse(saved) as AppData);
      setReady(true);
    });
  }, []);
  useEffect(() => {
    if (ready) AsyncStorage.setItem(storageKey, JSON.stringify(data));
  }, [data, ready]);
  const value = useMemo(() => ({
    data,
    reset: () => setData(copyDemo()),
    addCustomer: (name: string, phone: string) => setData((current) => ({
      ...current,
      customers: [{ id: Date.now().toString(), name, phone, balance: 0 }, ...current.customers],
    })),
    adjustCredit: (customerId: string, amount: number) => setData((current) => ({
      ...current,
      customers: current.customers.map((customer) => customer.id === customerId
        ? { ...customer, balance: Math.max(0, customer.balance + amount) }
        : customer),
    })),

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

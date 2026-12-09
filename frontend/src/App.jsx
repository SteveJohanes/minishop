import { useEffect, useState } from 'react';
import { api } from './services/api';
import './App.css';
import AdminDashboard from './components/AdminDashboard';

function readCart() {
    try {
        return JSON.parse(localStorage.getItem('minishop_cart')) || [];
    } catch {
        return [];
    }
}

function formatPrice(price) {
    return `Rp ${Number(price).toLocaleString('id-ID')}`;
}

function App() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [cart, setCart] = useState(readCart);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showCart, setShowCart] = useState(false);
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');
    const [completedOrder, setCompletedOrder] = useState(null);
    const [showAdmin, setShowAdmin] = useState(false);

    useEffect(() => {
        localStorage.setItem('minishop_cart', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        api.getCategories()
            .then((result) => setCategories(result.data))
            .catch((err) => setError(err.message));
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(true);
            setError('');

            api.getProducts({ search, category })
                .then((result) => setProducts(result.data))
                .catch((err) => setError(err.message))
                .finally(() => setLoading(false));
        }, 300);

        return () => clearTimeout(timer);
    }, [search, category]);

    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const cartTotal = cart.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0
    );

    function addToCart(product) {
        if (product.stock < 1) {
            alert('Produk sedang habis.');
            return;
        }

        setCart((current) => {
            const existing = current.find((item) => item.id === product.id);

            if (existing) {
                if (existing.quantity >= product.stock) {
                    alert('Jumlah melebihi stok yang tersedia.');
                    return current;
                }

                return current.map((item) =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [
                ...current,
                {
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    stock: product.stock,
                    quantity: 1,
                },
            ];
        });

        setSelectedProduct(null);
    }

    function updateQuantity(id, quantity) {
        const item = cart.find((product) => product.id === id);
        if (!item) return;

        if (quantity < 1 || quantity > item.stock) return;

        setCart((current) =>
            current.map((product) =>
                product.id === id
                    ? { ...product, quantity }
                    : product
            )
        );
    }

    function removeFromCart(id) {
        setCart((current) => current.filter((item) => item.id !== id));
    }

    async function showProduct(id) {
        try {
            const result = await api.getProduct(id);
            setSelectedProduct(result.data);
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleCheckout(event) {
        event.preventDefault();
        setCheckoutError('');

        if (cart.length === 0) {
            setCheckoutError('Keranjang masih kosong.');
            return;
        }

        setCheckoutLoading(true);

        try {
            const result = await api.checkout({
                customer_name: customerName,
                customer_email: customerEmail,
                items: cart.map((item) => ({
                    product_id: item.id,
                    quantity: item.quantity,
                })),
            });

            setCompletedOrder(result.data);
            setCart([]);
            setCustomerName('');
            setCustomerEmail('');
            setShowCart(false);
        } catch (err) {
            const validationErrors = err.errors
                ? Object.values(err.errors).flat().join(' ')
                : '';

            setCheckoutError(validationErrors || err.message);
        } finally {
            setCheckoutLoading(false);
        }
    }

    if (showAdmin) {
        return <AdminDashboard onBack={() => setShowAdmin(false)} />;
    }

    return (
        <div className="app">
            <header className="navbar">
                <div className="container navbar-content">
                    <a href="/" className="logo">
                        Mini<span>Shop</span>.
                    </a>

                    <nav>
                        <a href="#products">Produk</a>
                        <a href="#categories">Kategori</a>
                        <button
                            className="admin-nav-button"
                            onClick={() => setShowAdmin(true)}
                            type="button"
                        >
                            Admin
                        </button>
                    </nav>

                    <button
                        className="cart-button"
                        onClick={() => setShowCart(true)}
                    >
                        Keranjang ({cartCount})
                    </button>
                </div>
            </header>

            <main>
                <section className="hero container">
                    <div className="hero-content">
                        <span className="eyebrow">SELAMAT DATANG DI MINISHOP</span>
                        <h1>Temukan produk favoritmu.</h1>
                        <p>
                            Berbagai pilihan produk berkualitas untuk
                            melengkapi kebutuhan sehari-harimu.
                        </p>
                        <a href="#products" className="primary-button">
                            Belanja Sekarang
                        </a>
                    </div>
                </section>

                <section className="container products-section" id="products">
                    <div className="section-heading">
                        <div>
                            <span className="eyebrow">KOLEKSI KAMI</span>
                            <h2>Jelajahi Produk</h2>
                            <p>Temukan produk yang sesuai dengan kebutuhanmu.</p>
                        </div>
                        <span className="product-count">
                            {products.length} produk
                        </span>
                    </div>

                    <div className="filters" id="categories">
                        <div className="search-box">
                            <span>⌕</span>
                            <input
                                type="search"
                                placeholder="Cari nama produk..."
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                            />
                        </div>

                        <select
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
                        >
                            <option value="">Semua Kategori</option>
                            {categories.map((item) => (
                                <option key={item.id} value={item.slug}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    {loading ? (
                        <div className="empty-state">Memuat produk...</div>
                    ) : products.length === 0 ? (
                        <div className="empty-state">Produk tidak ditemukan.</div>
                    ) : (
                        <div className="product-grid">
                            {products.map((product) => (
                                <article className="product-card" key={product.id}>
                                    <button
                                        className="product-image"
                                        onClick={() => showProduct(product.id)}
                                        type="button"
                                    >
                                        <img
                                            src={product.image || 'https://placehold.co/600x450?text=MiniShop'}
                                            alt={product.name}
                                        />
                                    </button>

                                    <div className="product-info">
                                        <span className="product-category">
                                            {product.category?.name || 'Umum'}
                                        </span>
                                        <h3>{product.name}</h3>
                                        <p className="product-description">
                                            {product.description || 'Tidak ada deskripsi.'}
                                        </p>

                                        <div className="product-bottom">
                                            <div>
                                                <strong>{formatPrice(product.price)}</strong>
                                                <small>Stok: {product.stock}</small>
                                            </div>

                                            <button
                                                className="detail-button"
                                                onClick={() => addToCart(product)}
                                                disabled={product.stock < 1}
                                            >
                                                {product.stock < 1 ? 'Habis' : '+ Keranjang'}
                                            </button>
                                        </div>

                                        <button
                                            className="text-button"
                                            onClick={() => showProduct(product.id)}
                                        >
                                            Lihat detail
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <footer className="footer">
                <div className="container">
                    <p>© 2026 MiniShop. All rights reserved.</p>
                </div>
            </footer>

            {selectedProduct && (
                <div
                    className="modal-backdrop"
                    onClick={() => setSelectedProduct(null)}
                >
                    <div
                        className="product-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            className="modal-close"
                            onClick={() => setSelectedProduct(null)}
                        >
                            ×
                        </button>

                        <img
                            src={selectedProduct.image || 'https://placehold.co/600x450?text=MiniShop'}
                            alt={selectedProduct.name}
                        />

                        <div className="modal-info">
                            <span className="product-category">
                                {selectedProduct.category?.name || 'Umum'}
                            </span>
                            <h2>{selectedProduct.name}</h2>
                            <p>{selectedProduct.description}</p>
                            <strong>{formatPrice(selectedProduct.price)}</strong>
                            <small>Stok tersedia: {selectedProduct.stock}</small>

                            <button
                                className="primary-button"
                                disabled={selectedProduct.stock < 1}
                                onClick={() => addToCart(selectedProduct)}
                            >
                                Tambah ke Keranjang
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showCart && (
                <div
                    className="modal-backdrop"
                    onClick={() => setShowCart(false)}
                >
                    <div
                        className="cart-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="cart-header">
                            <h2>Keranjang Belanja</h2>
                            <button onClick={() => setShowCart(false)}>×</button>
                        </div>

                        {cart.length === 0 ? (
                            <div className="empty-state">
                                Keranjang belanjamu masih kosong.
                            </div>
                        ) : (
                            <>
                                <div className="cart-items">
                                    {cart.map((item) => (
                                        <div className="cart-item" key={item.id}>
                                            <img
                                                src={item.image || 'https://placehold.co/100x100'}
                                                alt={item.name}
                                            />

                                            <div className="cart-item-info">
                                                <strong>{item.name}</strong>
                                                <span>{formatPrice(item.price)}</span>

                                                <div className="quantity-control">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        disabled={item.quantity <= 1}
                                                    >
                                                        −
                                                    </button>
                                                    <span>{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        disabled={item.quantity >= item.stock}
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>

                                            <button
                                                className="remove-button"
                                                onClick={() => removeFromCart(item.id)}
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="cart-total">
                                    <span>Total Belanja</span>
                                    <strong>{formatPrice(cartTotal)}</strong>
                                </div>

                                <form className="checkout-form" onSubmit={handleCheckout}>
                                    <h3>Informasi Pelanggan</h3>

                                    <label>Nama Lengkap</label>
                                    <input
                                        type="text"
                                        value={customerName}
                                        onChange={(event) => setCustomerName(event.target.value)}
                                        placeholder="Masukkan nama lengkap"
                                        required
                                    />

                                    <label>Email</label>
                                    <input
                                        type="email"
                                        value={customerEmail}
                                        onChange={(event) => setCustomerEmail(event.target.value)}
                                        placeholder="nama@email.com"
                                        required
                                    />

                                    {checkoutError && (
                                        <div className="error-message">
                                            {checkoutError}
                                        </div>
                                    )}

                                    <button
                                        className="primary-button checkout-button"
                                        type="submit"
                                        disabled={checkoutLoading}
                                    >
                                        {checkoutLoading ? 'Memproses...' : 'Buat Pesanan'}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}

            {completedOrder && (
                <div className="modal-backdrop">
                    <div className="success-modal">
                        <div className="success-icon">✓</div>
                        <h2>Pesanan Berhasil!</h2>
                        <p>Terima kasih telah berbelanja di MiniShop.</p>

                        <div className="order-summary">
                            <span>Nomor Pesanan</span>
                            <strong>{completedOrder.order_number}</strong>

                            <span>Nama Pelanggan</span>
                            <strong>{completedOrder.customer_name}</strong>

                            <span>Total Pembayaran</span>
                            <strong>{formatPrice(completedOrder.total)}</strong>

                            <span>Status</span>
                            <strong>{completedOrder.status}</strong>
                        </div>

                        <button
                            className="primary-button checkout-button"
                            onClick={() => setCompletedOrder(null)}
                        >
                            Kembali Belanja
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;

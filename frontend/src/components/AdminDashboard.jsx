import { useEffect, useState } from 'react';
import { api } from '../services/api';

const formatPrice = (price) =>
    `Rp ${Number(price).toLocaleString('id-ID')}`;

const emptyForm = {
    name: '',
    category_id: '',
    description: '',
    price: '',
    image: '',
    stock: '',
};

export default function AdminDashboard({ onBack }) {
    const [activeTab, setActiveTab] = useState('products');
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    async function loadProducts() {
        const result = await api.getProducts();
        setProducts(result.data);
    }

    useEffect(() => {
        let cancelled = false;

        async function fetchInitialData() {
            try {
                const [categoryResult, productResult, orderResult] =
                    await Promise.all([
                        api.getCategories(),
                        api.getProducts(),
                        api.getOrders(),
                    ]);

                if (cancelled) return;

                setCategories(categoryResult.data);
                setProducts(productResult.data);
                setOrders(orderResult.data);
            } catch (err) {
                if (!cancelled) setError(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        fetchInitialData();

        return () => {
            cancelled = true;
        };
    }, []);

    function openCreateForm() {
        setEditingId(null);
        setForm(emptyForm);
        setError('');
        setShowForm(true);
    }

    function openEditForm(product) {
        setEditingId(product.id);
        setForm({
            name: product.name,
            category_id: product.category_id || '',
            description: product.description || '',
            price: product.price,
            image: product.image || '',
            stock: product.stock,
        });
        setError('');
        setShowForm(true);
    }

    function updateField(event) {
        const { name, value } = event.target;
        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    }

    async function handleSave(event) {
        event.preventDefault();
        setSaving(true);
        setError('');

        const payload = {
            name: form.name.trim(),
            category_id: form.category_id
                ? Number(form.category_id)
                : null,
            description: form.description.trim() || null,
            price: Number(form.price),
            image: form.image.trim() || null,
            stock: Number(form.stock),
        };

        try {
            if (editingId) {
                await api.updateProduct(editingId, payload);
            } else {
                await api.createProduct(payload);
            }

            await loadProducts();
            setShowForm(false);
            setForm(emptyForm);
            setEditingId(null);
        } catch (err) {
            const validationErrors = err.errors
                ? Object.values(err.errors).flat().join(' ')
                : '';

            setError(validationErrors || err.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(product) {
        const confirmed = window.confirm(
            `Hapus produk "${product.name}"?`
        );

        if (!confirmed) return;

        try {
            await api.deleteProduct(product.id);
            await loadProducts();
        } catch (err) {
            setError(err.message);
        }
    }

    async function openOrderDetail(order) {
        try {
            const result = await api.getOrder(order.id);
            setSelectedOrder(result.data);
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) {
        return <div className="admin-loading">Memuat dashboard...</div>;
    }

    return (
        <div className="admin-page">
            <header className="admin-navbar">
                <div className="container admin-navbar-content">
                    <div>
                        <strong className="logo">
                            Mini<span>Shop</span>.
                        </strong>
                        <span className="admin-label">ADMIN PANEL</span>
                    </div>

                    <button className="admin-back" onClick={onBack}>
                        ← Kembali ke Toko
                    </button>
                </div>
            </header>

            <main className="container admin-main">
                <div className="admin-heading">
                    <div>
                        <span className="eyebrow">MANAGEMENT</span>
                        <h1>Dashboard Admin</h1>
                        <p>Kelola produk dan pesanan MiniShop.</p>
                    </div>
                </div>

                <div className="admin-stats">
                    <div className="admin-stat">
                        <span>Total Produk</span>
                        <strong>{products.length}</strong>
                    </div>

                    <div className="admin-stat">
                        <span>Total Pesanan</span>
                        <strong>{orders.length}</strong>
                    </div>

                    <div className="admin-stat">
                        <span>Total Kategori</span>
                        <strong>{categories.length}</strong>
                    </div>
                </div>

                <div className="admin-tabs">
                    <button
                        className={activeTab === 'products' ? 'active' : ''}
                        onClick={() => {
                            setActiveTab('products');
                            setSelectedOrder(null);
                            setError('');
                        }}
                    >
                        Kelola Produk
                    </button>

                    <button
                        className={activeTab === 'orders' ? 'active' : ''}
                        onClick={() => {
                            setActiveTab('orders');
                            setSelectedOrder(null);
                            setError('');
                        }}
                    >
                        Daftar Pesanan
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}

                {activeTab === 'products' && (
                    <section className="admin-panel">
                        <div className="admin-panel-heading">
                            <div>
                                <h2>Daftar Produk</h2>
                                <p>Tambah, ubah, atau hapus produk toko.</p>
                            </div>

                            <button
                                className="primary-button"
                                onClick={openCreateForm}
                            >
                                + Tambah Produk
                            </button>
                        </div>

                        <div className="admin-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Produk</th>
                                        <th>Kategori</th>
                                        <th>Harga</th>
                                        <th>Stok</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {products.map((product) => (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="admin-product">
                                                    <img
                                                        src={
                                                            product.image ||
                                                            'https://placehold.co/80x80'
                                                        }
                                                        alt={product.name}
                                                    />
                                                    <strong>{product.name}</strong>
                                                </div>
                                            </td>
                                            <td>
                                                {product.category?.name || '-'}
                                            </td>
                                            <td>{formatPrice(product.price)}</td>
                                            <td>{product.stock}</td>
                                            <td>
                                                <div className="admin-actions">
                                                    <button
                                                        className="edit-button"
                                                        onClick={() => openEditForm(product)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="delete-button"
                                                        onClick={() => handleDelete(product)}
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {products.length === 0 && (
                            <div className="empty-state">
                                Belum ada produk.
                            </div>
                        )}
                    </section>
                )}

                {activeTab === 'orders' && (
                    <section className="admin-panel">
                        <div className="admin-panel-heading">
                            <div>
                                <h2>Daftar Pesanan</h2>
                                <p>Riwayat transaksi pelanggan.</p>
                            </div>
                        </div>

                        {selectedOrder ? (
                            <div className="order-detail">
                                <button
                                    className="admin-back"
                                    onClick={() => setSelectedOrder(null)}
                                >
                                    ← Kembali ke daftar pesanan
                                </button>

                                <h3>Detail Pesanan</h3>

                                <div className="order-info-grid">
                                    <div>
                                        <span>Nomor Pesanan</span>
                                        <strong>{selectedOrder.order_number}</strong>
                                    </div>
                                    <div>
                                        <span>Nama Pelanggan</span>
                                        <strong>{selectedOrder.customer_name}</strong>
                                    </div>
                                    <div>
                                        <span>Email</span>
                                        <strong>{selectedOrder.customer_email}</strong>
                                    </div>
                                    <div>
                                        <span>Status</span>
                                        <strong>{selectedOrder.status}</strong>
                                    </div>
                                </div>

                                <h4>Produk yang Dipesan</h4>

                                <div className="admin-table-wrapper">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>Produk</th>
                                                <th>Harga</th>
                                                <th>Jumlah</th>
                                                <th>Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedOrder.items?.map((item) => (
                                                <tr key={item.id}>
                                                    <td>{item.product_name}</td>
                                                    <td>{formatPrice(item.price)}</td>
                                                    <td>{item.quantity}</td>
                                                    <td>{formatPrice(item.subtotal)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="order-grand-total">
                                    Total Pesanan:
                                    <strong>{formatPrice(selectedOrder.total)}</strong>
                                </div>
                            </div>
                        ) : (
                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Nomor Pesanan</th>
                                            <th>Pelanggan</th>
                                            <th>Total</th>
                                            <th>Status</th>
                                            <th>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map((order) => (
                                            <tr key={order.id}>
                                                <td>{order.order_number}</td>
                                                <td>
                                                    <strong>{order.customer_name}</strong>
                                                    <small className="table-email">
                                                        {order.customer_email}
                                                    </small>
                                                </td>
                                                <td>{formatPrice(order.total)}</td>
                                                <td>
                                                    <span className="status-badge">
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button
                                                        className="edit-button"
                                                        onClick={() => openOrderDetail(order)}
                                                    >
                                                        Detail
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {orders.length === 0 && (
                                    <div className="empty-state">
                                        Belum ada pesanan.
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                )}
            </main>

            {showForm && (
                <div
                    className="modal-backdrop"
                    onClick={() => setShowForm(false)}
                >
                    <form
                        className="admin-form-modal"
                        onSubmit={handleSave}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="cart-header">
                            <h2>
                                {editingId ? 'Edit Produk' : 'Tambah Produk'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                            >
                                ×
                            </button>
                        </div>

                        <label>Nama Produk</label>
                        <input
                            name="name"
                            value={form.name}
                            onChange={updateField}
                            maxLength={255}
                            required
                        />

                        <label>Kategori</label>
                        <select
                            name="category_id"
                            value={form.category_id}
                            onChange={updateField}
                        >
                            <option value="">Tanpa Kategori</option>
                            {categories.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>

                        <label>Deskripsi</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={updateField}
                            rows="3"
                        />

                        <label>Harga (Rupiah)</label>
                        <input
                            name="price"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.price}
                            onChange={updateField}
                            required
                        />

                        <label>URL Gambar</label>
                        <input
                            name="image"
                            type="url"
                            value={form.image}
                            onChange={updateField}
                            placeholder="https://example.com/image.jpg"
                        />

                        <label>Stok</label>
                        <input
                            name="stock"
                            type="number"
                            min="0"
                            step="1"
                            value={form.stock}
                            onChange={updateField}
                            required
                        />

                        {error && <div className="error-message">{error}</div>}

                        <button
                            className="primary-button checkout-button"
                            type="submit"
                            disabled={saving}
                        >
                            {saving ? 'Menyimpan...' : 'Simpan Produk'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}

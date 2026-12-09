
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api/products";

function App() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");

  const [form, setForm] = useState({
    product_id: "",
    product_name: "",
    category: "",
    unit_price: "",
    quantity: ""
  });

  const [editId, setEditId] = useState(null);

  // Fetch all products
  const fetchProducts = async () => {
    try {
      const res = await axios.get(API);
      setProducts(res.data);
    } catch (error) {
      console.error("Fetch error:", error);
      alert("Unable to fetch products");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Reset form
  const resetForm = () => {
    setForm({
      product_id: "",
      product_name: "",
      category: "",
      unit_price: "",
      quantity: ""
    });
    setEditId(null);
  };

  // Add and Update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const productData = {
        product_name: form.product_name,
        category: form.category,
        unit_price: Number(form.unit_price),
        quantity: Number(form.quantity)
      };

      if (editId !== null) {
        await axios.put(`${API}/${editId}`, productData);
        alert("Product updated successfully!");
      } else {
        await axios.post(API, {
          ...productData,
          product_id: form.product_id
        });
        alert("Product added successfully!");
      }

      resetForm();
      await fetchProducts();

    } catch (error) {
      console.error("Submit error:", error.response?.data || error);
      alert(
        error.response?.data?.message ||
        error.response?.data?.sqlMessage ||
        "Operation failed"
      );
    }
  };

  // Edit product
  const handleEdit = (p) => {
    setForm({
      product_id: p.product_id,
      product_name: p.product_name,
      category: p.category,
      unit_price: p.unit_price,
      quantity: p.quantity
    });

    setEditId(p.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete product
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await axios.delete(`${API}/${id}`);
        alert("Product deleted successfully!");
        await fetchProducts();

        if (editId === id) {
          resetForm();
        }
      } catch (error) {
        console.error("Delete error:", error);
        alert("Unable to delete product");
      }
    }
  };

  // Filter products by category
  const filteredProducts =
    category === "All"
      ? products
      : products.filter((p) => p.category === category);

  // Calculate inventory value
  const totalValue = products.reduce(
    (total, p) =>
      total + Number(p.unit_price) * Number(p.quantity),
    0
  );

  // Count low stock products
  const lowStock = products.filter(
    (p) => Number(p.quantity) < 5
  ).length;

  return (
    <div className="container">

      <h1>Inventory Management System</h1>
      <p>Manage your products and stock efficiently.</p>

      {/* Dashboard */}
      <div className="stats">

        <div className="card">
          <h3>Total Products</h3>
          <h2>{products.length}</h2>
        </div>

        <div className="card">
          <h3>Inventory Value</h3>
          <h2>₹{totalValue.toLocaleString("en-IN")}</h2>
        </div>

        <div className="card">
          <h3>Low Stock Items</h3>
          <h2>{lowStock}</h2>
        </div>

      </div>

      {/* Product Form */}
      <div className="form-section">

        <h2>{editId !== null ? "Update Product" : "Add Product"}</h2>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            name="product_id"
            placeholder="Product ID"
            value={form.product_id}
            onChange={handleChange}
            required
            disabled={editId !== null}
          />

          <input
            type="text"
            name="product_name"
            placeholder="Product Name"
            value={form.product_name}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="unit_price"
            placeholder="Unit Price"
            value={form.unit_price}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            required
          />

          <input
            type="number"
            name="quantity"
            placeholder="Quantity"
            value={form.quantity}
            onChange={handleChange}
            min="0"
            required
          />

          <button type="submit">
            {editId !== null ? "Update Product" : "Add Product"}
          </button>

          {editId !== null && (
            <button
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}

        </form>
      </div>

      {/* Product Table */}
      <div className="table-section">

        <h2>Product List</h2>

        {/* Category Filter */}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All Categories</option>

          {[...new Set(products.map((p) => p.category))].map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}

        </select>

        <table>

          <thead>
            <tr>
              <th>ID</th>
              <th>Product ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {filteredProducts.map((p) => (

              <tr
                key={p.id}
                className={
                  Number(p.quantity) < 5 ? "low-stock" : ""
                }
              >

                <td>{p.id}</td>
                <td>{p.product_id}</td>
                <td>{p.product_name}</td>
                <td>{p.category}</td>
                <td>₹{p.unit_price}</td>
                <td>{p.quantity}</td>

                <td>

                  <button
                    type="button"
                    onClick={() => handleEdit(p)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))}

            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan="7">No products found</td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default App;

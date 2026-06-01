import { useEffect, useState } from "react";
import FormCard from "../components/FormCard";
import api from "../services/api";

const empty = { productName: "", category: "", quantity: "", price: "" };

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState("");

  const loadProducts = () => api.get("/products").then((res) => setProducts(res.data));

  useEffect(() => {
    loadProducts();
  }, []);

  const validate = () => {
    const next = {};
    if (!form.productName.trim()) next.productName = "Product name is required.";
    if (!form.category.trim()) next.category = "Category is required.";
    if (!form.quantity || Number(form.quantity) < 0) {
      next.quantity = "Quantity must be 0 or greater.";
    }
    if (!form.price || Number(form.price) <= 0) {
      next.price = "Price must be greater than 0.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormMessage("");
    if (!validate()) return;
    try {
      if (editId) await api.put(`/products/${editId}`, form);
      else await api.post("/products", form);
      setFormMessage(editId ? "Product updated successfully." : "Product saved successfully.");
      setForm(empty);
      setEditId(null);
      setErrors({});
      loadProducts();
    } catch (error) {
      setFormMessage(error.response?.data?.message || "Unable to save product.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <FormCard title={editId ? "Edit Product" : "Add Product"}>
        <form onSubmit={submit} className="space-y-2">
          <input
            placeholder="Product Name"
            value={form.productName}
            onChange={(e) => setForm({ ...form, productName: e.target.value })}
            className="w-full border border-brand-100 bg-white p-2.5 text-brand-900"
          />
          {errors.productName && <p className="text-sm text-red-600">{errors.productName}</p>}
          <input
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border border-brand-100 bg-white p-2.5 text-brand-900"
          />
          {errors.category && <p className="text-sm text-red-600">{errors.category}</p>}
          <input
            type="number"
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            className="w-full border border-brand-100 bg-white p-2.5 text-brand-900"
          />
          {errors.quantity && <p className="text-sm text-red-600">{errors.quantity}</p>}
          <input
            type="number"
            placeholder="Price (RWF)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full border border-brand-100 bg-white p-2.5 text-brand-900"
          />
          {errors.price && <p className="text-sm text-red-600">{errors.price}</p>}
          {formMessage && <p className="text-sm text-brand-800">{formMessage}</p>}
          <button className="w-full border border-brand-700 bg-brand-800 p-2.5 font-semibold text-white">
            {editId ? "Update" : "Save"} Product
          </button>
        </form>
      </FormCard>

      <section className="border border-brand-100 bg-white p-5 shadow-sm lg:col-span-2 md:p-6">
        <h2 className="mb-4 border-l-4 border-accent-500 pl-3 text-lg font-semibold text-brand-900">
          All Products
        </h2>
        <div className="overflow-auto">
          <table className="w-full text-sm text-brand-900">
            <thead>
              <tr className="text-left">
                <th>Name</th>
                <th>Category</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.product_id} className="border-t border-brand-100">
                  <td>{p.product_name}</td>
                  <td>{p.category}</td>
                  <td>{p.quantity}</td>
                  <td>{p.price}</td>
                  <td className="space-x-2 py-2">
                    <button
                      onClick={() => {
                        setEditId(p.product_id);
                        setForm({
                          productName: p.product_name,
                          category: p.category,
                          quantity: p.quantity,
                          price: p.price,
                        });
                      }}
                      className="border border-brand-700 px-2 py-1 text-brand-900"
                    >
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          await api.delete(`/products/${p.product_id}`);
                          loadProducts();
                        } catch (error) {
                          alert(error.response?.data?.message || "Delete failed.");
                        }
                      }}
                      className="border border-red-500 bg-red-500 px-2 py-1 text-white"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default ProductsPage;

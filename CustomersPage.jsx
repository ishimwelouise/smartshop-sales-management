import { useEffect, useState } from "react";
import FormCard from "../components/FormCard";
import api from "../services/api";

const empty = { fullName: "", phoneNumber: "", email: "", address: "" };

function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(empty);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState("");

  const loadCustomers = () =>
    api.get("/customers", { params: { q: search } }).then((res) => setCustomers(res.data));

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Full name is required.";
    if (!/^[0-9]{9,15}$/.test(form.phoneNumber.trim())) {
      next.phoneNumber = "Phone number must be 9-15 digits.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!form.address.trim()) next.address = "Address is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormMessage("");
    if (!validate()) return;
    try {
      if (editId) await api.put(`/customers/${editId}`, form);
      else await api.post("/customers", form);
      setFormMessage(editId ? "Customer updated successfully." : "Customer saved successfully.");
      setForm(empty);
      setEditId(null);
      setErrors({});
      loadCustomers();
    } catch (error) {
      setFormMessage(error.response?.data?.message || "Unable to save customer.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <FormCard title={editId ? "Edit Customer" : "Add Customer"}>
        <form onSubmit={submit} className="space-y-2">
          <input
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full border border-brand-100 bg-white p-2.5 text-brand-900"
          />
          {errors.fullName && <p className="text-sm text-red-600">{errors.fullName}</p>}
          <input
            placeholder="Phone Number"
            value={form.phoneNumber}
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            className="w-full border border-brand-100 bg-white p-2.5 text-brand-900"
          />
          {errors.phoneNumber && <p className="text-sm text-red-600">{errors.phoneNumber}</p>}
          <input
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-brand-100 bg-white p-2.5 text-brand-900"
          />
          {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
          <input
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full border border-brand-100 bg-white p-2.5 text-brand-900"
          />
          {errors.address && <p className="text-sm text-red-600">{errors.address}</p>}
          {formMessage && <p className="text-sm text-brand-800">{formMessage}</p>}
          <button className="w-full border border-brand-700 bg-brand-800 p-2.5 font-semibold text-white">
            {editId ? "Update Customer" : "Save Customer"}
          </button>
        </form>
      </FormCard>

      <section className="border border-brand-100 bg-white p-5 shadow-sm lg:col-span-2 md:p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="border-l-4 border-accent-500 pl-3 text-lg font-semibold text-brand-900">
            Customers
          </h2>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer"
            className="border border-brand-100 bg-white p-2 text-sm text-brand-900"
          />
        </div>
        <div className="overflow-auto">
          <table className="w-full text-sm text-brand-900">
            <thead>
              <tr className="text-left">
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.customer_id} className="border-t border-brand-100">
                  <td>{c.full_name}</td>
                  <td>{c.phone_number}</td>
                  <td>{c.email}</td>
                  <td>{c.address}</td>
                  <td className="space-x-2 py-2">
                    <button
                      onClick={() => {
                        setEditId(c.customer_id);
                        setForm({
                          fullName: c.full_name,
                          phoneNumber: c.phone_number,
                          email: c.email,
                          address: c.address,
                        });
                      }}
                      className="border border-brand-700 px-2 py-1 text-brand-900"
                    >
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          await api.delete(`/customers/${c.customer_id}`);
                          loadCustomers();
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

export default CustomersPage;

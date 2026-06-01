import { useState } from "react";
import api from "../services/api";

function ReportsPage() {
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({
    date: "",
    startDate: "",
    endDate: "",
    customerName: "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const fetchDaily = async () => {
    setMessage("");
    if (!filters.date) {
      setErrors({ date: "Please select a date for daily sales report." });
      return;
    }
    setErrors({});
    const { data } = await api.get("/reports/daily-sales", { params: { date: filters.date } });
    setRows(data);
    if (!data.length) setMessage("No data found for selected daily date.");
  };

  const fetchMonthly = async () => {
    setMessage("");
    if (!filters.startDate || !filters.endDate) {
      setErrors({ monthly: "Please select both start date and end date." });
      return;
    }
    if (filters.startDate > filters.endDate) {
      setErrors({ monthly: "Start date cannot be after end date." });
      return;
    }
    setErrors({});
    const { data } = await api.get("/reports/monthly-sales", {
      params: { startDate: filters.startDate, endDate: filters.endDate },
    });
    setRows(data);
    if (!data.length) setMessage("No data found for selected monthly range.");
  };

  const fetchStock = async () => {
    setErrors({});
    setMessage("");
    const { data } = await api.get("/reports/product-stock");
    setRows(data);
    if (!data.length) setMessage("No stock report data found.");
  };

  const fetchCustomerPurchases = async () => {
    setMessage("");
    if (!filters.customerName.trim()) {
      setErrors({ customerName: "Please enter customer name." });
      return;
    }
    setErrors({});
    const { data } = await api.get("/reports/customer-purchases", {
      params: { customerName: filters.customerName },
    });
    setRows(data);
    if (!data.length) setMessage("No purchases found for that customer.");
  };

  return (
    <div className="space-y-6">
      <section className="border border-brand-100 bg-linear-to-r from-brand-900 to-brand-800 px-5 py-6 text-white shadow-sm md:px-6">
        <h2 className="text-2xl font-bold">Reports & Analytics</h2>
        <p className="mt-1 text-sm text-brand-100">
          Generate daily, monthly, customer, and stock reports.
        </p>
      </section>

      <section className="grid gap-4 border border-brand-100 bg-white p-5 shadow-sm md:grid-cols-2 lg:grid-cols-4 md:p-6">
        <div className="space-y-2 border border-brand-100 p-3">
          <label className="mb-1 block text-sm">Daily Date</label>
          <input
            type="date"
            className="w-full border border-brand-100 bg-white p-2 text-brand-900"
            onChange={(e) => setFilters({ ...filters, date: e.target.value })}
          />
          <button
            onClick={fetchDaily}
            className="mt-2 w-full border border-brand-900 bg-brand-900 p-2 text-sm font-semibold text-white"
          >
            Daily Sales
          </button>
          {errors.date && <p className="mt-2 text-sm text-red-600">{errors.date}</p>}
        </div>
        <div className="space-y-2 border border-brand-100 p-3">
          <label className="mb-1 block text-sm">Start - End</label>
          <input
            type="date"
            className="mb-2 w-full border border-brand-100 bg-white p-2 text-brand-900"
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
          <input
            type="date"
            className="w-full border border-brand-100 bg-white p-2 text-brand-900"
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
          <button
            onClick={fetchMonthly}
            className="mt-2 w-full border border-brand-900 bg-brand-900 p-2 text-sm font-semibold text-white"
          >
            Monthly Sales
          </button>
          {errors.monthly && <p className="mt-2 text-sm text-red-600">{errors.monthly}</p>}
        </div>
        <div className="space-y-2 border border-brand-100 p-3">
          <label className="mb-1 block text-sm">Customer Name</label>
          <input
            className="w-full border border-brand-100 bg-white p-2 text-brand-900"
            placeholder="Enter customer name"
            onChange={(e) => setFilters({ ...filters, customerName: e.target.value })}
          />
          <button
            onClick={fetchCustomerPurchases}
            className="mt-2 w-full border border-brand-900 bg-brand-900 p-2 text-sm font-semibold text-white"
          >
            Customer Purchases
          </button>
          {errors.customerName && <p className="mt-2 text-sm text-red-600">{errors.customerName}</p>}
        </div>
        <div className="flex items-end border border-brand-100 p-3">
          <button
            onClick={fetchStock}
            className="w-full border border-brand-900 bg-brand-900 p-2 text-sm font-semibold text-white"
          >
            Product Stock Report
          </button>
        </div>
      </section>
      {message && <p className="text-sm text-brand-800">{message}</p>}
      <section className="border border-brand-100 bg-white p-5 shadow-sm md:p-6">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-brand-900">
            <thead>
              <tr className="bg-brand-900 text-left text-white">
                {rows[0] &&
                  Object.keys(rows[0]).map((key) => (
                    <th key={key} className="px-3 py-3 font-semibold">
                      {key}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={idx}
                  className={`${idx % 2 === 0 ? "bg-white" : "bg-brand-50"} border-t border-brand-100`}
                >
                  {Object.values(row).map((value, i) => (
                    <td key={i} className="px-3 py-2.5">
                      {String(value)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default ReportsPage;

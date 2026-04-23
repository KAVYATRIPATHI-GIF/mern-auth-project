import React, { useEffect, useState } from "react";
import axios from "axios";

function Dashboard() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    itemName: "",
    description: "",
    type: "Lost",
    location: "",
    date: "",
    contactInfo: "",
  });
  const [editId, setEditId] = useState(null);

  const token = localStorage.getItem("token");

  const fetchItems = async () => {
    const res = await axios.get("[localhost](http://localhost:5000/api/items)");
    setItems(res.data);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addOrUpdateItem = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await axios.put(`[localhost](http://localhost:5000/api/items/${editId})`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("Item updated");
      } else {
        await axios.post("[localhost](http://localhost:5000/api/items)", form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("Item added");
      }

      setForm({
        itemName: "",
        description: "",
        type: "Lost",
        location: "",
        date: "",
        contactInfo: "",
      });
      setEditId(null);
      fetchItems();
    } catch (error) {
      alert(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (item) => {
    setForm({
      itemName: item.itemName,
      description: item.description,
      type: item.type,
      location: item.location,
      date: item.date ? item.date.substring(0, 10) : "",
      contactInfo: item.contactInfo,
    });
    setEditId(item._id);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`[localhost](http://localhost:5000/api/items/${id})`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Item deleted");
      fetchItems();
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  const handleSearch = async () => {
    try {
      const res = await axios.get(`[localhost](http://localhost:5000/api/items/search?name=${search})`);
      setItems(res.data);
    } catch (error) {
      alert("Search failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center">
        <h2>Dashboard</h2>
        <button className="btn btn-danger" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <form onSubmit={addOrUpdateItem} className="mt-4">
        <input
          type="text"
          name="itemName"
          placeholder="Item Name"
          className="form-control mb-2"
          value={form.itemName}
          onChange={handleChange}
        />
        <textarea
          name="description"
          placeholder="Description"
          className="form-control mb-2"
          value={form.description}
          onChange={handleChange}
        />
        <select
          name="type"
          className="form-control mb-2"
          value={form.type}
          onChange={handleChange}
        >
          <option value="Lost">Lost</option>
          <option value="Found">Found</option>
        </select>
        <input
          type="text"
          name="location"
          placeholder="Location"
          className="form-control mb-2"
          value={form.location}
          onChange={handleChange}
        />
        <input
          type="date"
          name="date"
          className="form-control mb-2"
          value={form.date}
          onChange={handleChange}
        />
        <input
          type="text"
          name="contactInfo"
          placeholder="Contact Info"
          className="form-control mb-2"
          value={form.contactInfo}
          onChange={handleChange}
        />
        <button className="btn btn-primary">
          {editId ? "Update Item" : "Add Item"}
        </button>
      </form>

      <div className="mt-4">
        <input
          type="text"
          placeholder="Search by item name"
          className="form-control mb-2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-info" onClick={handleSearch}>
          Search
        </button>
        <button className="btn btn-secondary ms-2" onClick={fetchItems}>
          Show All
        </button>
      </div>

      <div className="row mt-4">
        {items.map((item) => (
          <div className="col-md-4 mb-3" key={item._id}>
            <div className="card p-3">
              <h5>{item.itemName}</h5>
              <p>{item.description}</p>
              <p><strong>Type:</strong> {item.type}</p>
              <p><strong>Location:</strong> {item.location}</p>
              <p><strong>Date:</strong> {new Date(item.date).toLocaleDateString()}</p>
              <p><strong>Contact:</strong> {item.contactInfo}</p>
              <button className="btn btn-warning me-2" onClick={() => handleEdit(item)}>
                Edit
              </button>
              <button className="btn btn-danger" onClick={() => handleDelete(item._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;

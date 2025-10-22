import React, { useState, useEffect } from 'react';
import '../styles/CredentialManager.css';

const CredentialManager = () => {
  const [credentials, setCredentials] = useState([]);
  const [newCredential, setNewCredential] = useState({ name: '', type: '', data: '' });

  useEffect(() => {
    fetchCredentials();
  }, []);

  const fetchCredentials = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/credentials');
      const data = await response.json();
      setCredentials(data);
    } catch (error) {
      console.error('Error fetching credentials:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewCredential({ ...newCredential, [name]: value });
  };

  const handleAddCredential = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3001/api/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCredential),
      });
      if (response.ok) {
        fetchCredentials();
        setNewCredential({ name: '', type: '', data: '' });
      } else {
        console.error('Error adding credential:', await response.text());
      }
    } catch (error) {
      console.error('Error adding credential:', error);
    }
  };

  const handleDeleteCredential = async (id) => {
    try {
      const response = await fetch(`http://localhost:3001/api/credentials/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchCredentials();
      } else {
        console.error('Error deleting credential:', await response.text());
      }
    } catch (error) {
      console.error('Error deleting credential:', error);
    }
  };

  return (
    <div className="credential-manager">
      <h3>Credential Manager</h3>
      <form onSubmit={handleAddCredential} className="credential-form">
        <input
          type="text"
          name="name"
          value={newCredential.name}
          onChange={handleInputChange}
          placeholder="Credential Name"
          required
        />
        <input
          type="text"
          name="type"
          value={newCredential.type}
          onChange={handleInputChange}
          placeholder="Credential Type (e.g., API_KEY)"
          required
        />
        <input
          type="password"
          name="data"
          value={newCredential.data}
          onChange={handleInputChange}
          placeholder="Secret Key"
          required
        />
        <button type="submit">Add Credential</button>
      </form>
      <div className="credential-list">
        <h4>Saved Credentials</h4>
        {credentials.length === 0 ? (
          <p>No credentials saved.</p>
        ) : (
          <ul>
            {credentials.map((cred) => (
              <li key={cred.id}>
                <span>{cred.name} ({cred.type})</span>
                <button onClick={() => handleDeleteCredential(cred.id)}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default CredentialManager;

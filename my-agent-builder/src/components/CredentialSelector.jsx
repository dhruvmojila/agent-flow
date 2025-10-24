import React, { useState, useEffect } from "react";
import useStore from "../store/useStore";

const CredentialSelector = ({ setting }) => {
  const { selectedNode, updateNodeData } = useStore();
  const [credentials, setCredentials] = useState([]);
  const [localData, setLocalData] = useState({});

  useEffect(() => {
    if (selectedNode) {
      setLocalData(selectedNode.data || {});
    }
  }, [selectedNode?.id]);

  useEffect(() => {
    const fetchCredentials = async () => {
      try {
        const response = await fetch("http://localhost:3001/api/credentials");
        const data = await response.json();
        setCredentials(data);
      } catch (error) {
        console.error("Error fetching credentials:", error);
      }
    };
    fetchCredentials();
  }, []);

  const handleCredentialChange = (e) => {
    const { name, value } = e.target;
    const newData = { ...localData, [name]: value };
    setLocalData(newData);
    updateNodeData(selectedNode.id, { [name]: value });
  };

  return (
    <select
      name={setting.name}
      value={localData[setting.name]}
      onChange={handleCredentialChange}
    >
      <option value="">Select a credential</option>
      {credentials.map((cred) => (
        <option key={cred.id} value={cred.id}>
          {cred.name}
        </option>
      ))}
    </select>
  );
};

export default CredentialSelector;

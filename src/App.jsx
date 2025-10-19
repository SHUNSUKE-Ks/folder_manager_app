import React from "react";
import FolderManagementScreen1 from "./01_Screens/main/FolderManagementScreen1";
import Header from "./components/Header";

export default function App() {
  return (
    <div className="app-root">
      <Header title="Folder Manager App" onSettings={() => alert('Settings clicked!')} />
      <FolderManagementScreen1 />
    </div>
  );
}

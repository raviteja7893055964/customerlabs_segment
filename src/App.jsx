import React, { useState } from "react";
import SaveSegmentModal from "./components/SaveSegmentModal";

export default function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="app-root ">
      <header className="my-button">
        <h1>View Audience</h1>
      </header>

      <main>
        <button className="main-button" onClick={() => setIsOpen(true)}>
          Save segment
        </button>
      </main>

      {isOpen && <SaveSegmentModal onClose={() => setIsOpen(false)} />}
    </div>
  );
}

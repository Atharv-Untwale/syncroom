import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

export default function Home() {
  const navigate = useNavigate();
  const [joinId, setJoinId] = useState("");
  const [userName, setUserName] = useState("");
  const [error, setError] = useState("");

  const handleCreate = () => {
    const name = userName.trim() || `Dev${Math.floor(Math.random() * 999)}`;
    const roomId = uuidv4().slice(0, 8);
    navigate(`/room/${roomId}?name=${encodeURIComponent(name)}`);
  };

  const handleJoin = () => {
    if (!joinId.trim()) {
      setError("Enter a room ID");
      return;
    }
    const name = userName.trim() || `Dev${Math.floor(Math.random() * 999)}`;
    navigate(`/room/${joinId.trim()}?name=${encodeURIComponent(name)}`);
  };

  return (
    <div className="home">
      <div className="home-bg">
        <div className="grid-overlay" />
        <div className="glow glow-1" />
        <div className="glow glow-2" />
      </div>

      <div className="home-content">
        <div className="logo-area">
          <div className="logo-icon">⟨/⟩</div>
          <h1 className="logo-text">SyncRoom</h1>
          <p className="logo-sub">Real-time pair programming · AI mediated</p>
        </div>

        <div className="home-card">
          <div className="input-group">
            <label>Your Name</label>
            <input
              type="text"
              placeholder="e.g. Atharv"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              maxLength={20}
            />
          </div>

          <button className="btn-primary" onClick={handleCreate}>
            <span className="btn-icon">+</span>
            Create New Room
          </button>

          <div className="divider">
            <span>or join existing</span>
          </div>

          <div className="join-row">
            <input
              type="text"
              placeholder="Room ID (e.g. a1b2c3d4)"
              value={joinId}
              onChange={(e) => { setJoinId(e.target.value); setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            />
            <button className="btn-secondary" onClick={handleJoin}>Join</button>
          </div>

          {error && <p className="error-msg">{error}</p>}
        </div>

        <div className="features">
          <div className="feature">
            <span className="feat-icon">⚡</span>
            <span>Real-time sync</span>
          </div>
          <div className="feature">
            <span className="feat-icon">🤖</span>
            <span>AI mediator</span>
          </div>
          <div className="feature">
            <span className="feat-icon">🔥</span>
            <span>Conflict detection</span>
          </div>
          <div className="feature">
            <span className="feat-icon">💬</span>
            <span>Live chat</span>
          </div>
        </div>
      </div>
    </div>
  );
}
import React, { Component } from "react";

class App extends Component {
  state = {
    seedInput: "",
    publicIp: "",
    ipStatus: "loading",
  };

  componentDidMount() {
    this.fetchPublicIp();
  }

  fetchPublicIp = async () => {
    try {
      const response = await fetch("https://api.ipify.org?format=json");
      if (!response.ok) {
        throw new Error("Unable to look up IP address");
      }
      const data = await response.json();
      this.setState({ publicIp: data.ip || "", ipStatus: "ready" });
    } catch (error) {
      console.error(error);
      this.setState({ publicIp: "", ipStatus: "unavailable" });
    }
  };

  handleMaskedKeyDown = (event) => {
    const { key, metaKey, ctrlKey, altKey } = event;
    const navigationKeys = [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
      "Tab",
      "Escape",
      "Enter",
    ];
    if (navigationKeys.includes(key)) return;
    if (key && key.length === 1 && !metaKey && !ctrlKey && !altKey) {
      this.setState(({ seedInput }) => ({ seedInput: seedInput + key }));
      event.preventDefault();
      return;
    }
    if (key === "Backspace") {
      this.setState(({ seedInput }) => ({ seedInput: seedInput.slice(0, -1) }));
      event.preventDefault();
      return;
    }

    if (key === "Delete") {
      this.setState(({ seedInput }) => ({ seedInput: seedInput.slice(0, -1) }));
      event.preventDefault();
    }
  };

  handleMaskedPaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData?.getData("text") || "";
    if (!pasted) return;
    this.setState(({ seedInput }) => ({ seedInput: seedInput + pasted }));
  };

  applyPublicIp = () => {
    const { publicIp } = this.state;
    if (!publicIp) return;
    this.setState({ seedInput: publicIp });
  };

  copyPublicIp = async () => {
    const { publicIp } = this.state;
    if (!publicIp) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(publicIp);
      } else {
        const input = document.createElement("textarea");
        input.value = publicIp;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
    } catch (error) {
      console.error("Unable to copy IP address", error);
    }
  };

  render() {
    const { actions } = this.props;
    const { seedInput, publicIp, ipStatus } = this.state;
    const currentSeed = seedInput.trim() || publicIp;

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          fontFamily: "sans-serif",
          color: "#eee",
          background: "radial-gradient(circle, #14222d 0%, #05060a 100%)",
        }}
      >
        <main>
          <img
            src={
              "https://media.istockphoto.com/id/106466797/photo/a-blank-brass-key-against-a-white-background.jpg?s=612x612&w=0&k=20&c=LM8xXe7B0A8UQX5--Wy8JJ_BoY0coMIyiEwIL3Kmgi4="
            }
            alt="a golden key"
            style={{
              width: "auto",
              height: 100,
              display: "block",
              margin: "0 auto",
              marginBottom: 28,
            }}
          />
          <section
            style={{
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 10,
              padding: 24,
              background: "rgba(255,255,255,0.04)",
              minWidth: 420,
            }}
          >
            <div style={{ marginBottom: 12 }}>
              <label
                htmlFor="ipDisplay"
                style={{ display: "block", fontSize: 12, letterSpacing: 2, marginBottom: 8 }}
              >
                YOUR PUBLIC IP
              </label>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  id="ipDisplay"
                  type="text"
                  readOnly
                  value={publicIp || (ipStatus === "loading" ? "looking up..." : "not available")}
                  style={{ flex: 1, minWidth: 260 }}
                />
                <button type="button" onClick={this.copyPublicIp}>
                  copy
                </button>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <input
                type="text"
                placeholder="Put your IP address here!"
                value={seedInput}
                onChange={() => {}}
                onKeyDown={this.handleMaskedKeyDown}
                onPaste={this.handleMaskedPaste}
                style={{ minWidth: 260 }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                inputMode="text"
              />
              <button type="button" onClick={this.applyPublicIp}>
                use IP
              </button>
              <button type="button" onClick={() => actions.fromSeed(currentSeed)}>
                play
              </button>
              <button type="button" onClick={actions.togglePlay}>
                pause
              </button>
            </div>
          </section>
        </main>
        <footer></footer>
      </div>
    );
  }
}
export default App;
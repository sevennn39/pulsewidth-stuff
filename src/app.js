import React, { Component } from "react";

class App extends Component {
  state = { seedInput: "" };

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

  render() {
    const { actions } = this.props;
    const { seedInput } = this.state;
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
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
              marginBottom: 50,
            }}
          />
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
              value={"*".repeat(seedInput.length)}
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
            <button type="button" onClick={() => actions.fromSeed(seedInput)}>
              play
            </button>
            <button type="button" onClick={actions.togglePlay}>
              pause
            </button>
          </div>
        </main>
        <footer></footer>
      </div>
    );
  }
}
export default App;
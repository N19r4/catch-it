// PasswordModal.jsx
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useState, useEffect } from "react";

export const PasswordModal = ({
  visible,
  mode = "enter", // "enter" | "set"
  onSubmit,
  onHide,
  initialValue = "",
}) => {
  const [tempPasswd, setTempPasswd] = useState("");

  useEffect(() => {
    if (visible) {
      setTempPasswd(initialValue);
    }
  }, [visible, initialValue]);

  const headerText = mode === "set" ? "Set password" : "Enter password";
  const buttonLabel = mode === "set" ? "Set" : "Confirm";

  return (
    <Dialog
      header={headerText}
      visible={visible}
      onHide={onHide}
      style={{ width: "350px" }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input
          type="password"
          placeholder="Password..."
          value={tempPasswd}
          onChange={(e) => setTempPasswd(e.target.value)}
          className="p-inputtext p-component"
        />

        <Button
          label={buttonLabel}
          onClick={() => onSubmit(tempPasswd)}
          disabled={!tempPasswd.trim()}
        />
      </div>
    </Dialog>
  );
};

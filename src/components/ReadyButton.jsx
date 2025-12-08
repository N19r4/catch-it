import { useState } from "react";
import { ToggleButton } from "primereact/togglebutton";

export const ReadyButton = ({ onClick }) => {
  const [checked, setChecked] = useState(false);

  return (
    <div className="card flex justify-content-center">
      <ToggleButton
        onClick={onClick}
        onLabel="I am ready"
        offLabel="I'm not ready"
        onIcon="pi pi-check"
        offIcon="pi pi-times"
        checked={checked}
        onChange={(e) => setChecked(e.value)}
        className="w-9rem"
      />
    </div>
  );
};

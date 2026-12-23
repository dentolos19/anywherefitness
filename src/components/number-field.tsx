import { Add, Remove } from "@mui/icons-material";
import { Box, IconButton, TextField } from "@mui/material";

type NumberFieldProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
};

const MAX = 9999;

/** A count with buttons large enough to use between sets. Zero shows as empty, since it means nothing was entered. */
export default function NumberField({ label, onChange, value }: NumberFieldProps) {
  const handleChange = (value: number) => {
    if (Number.isFinite(value)) onChange(Math.min(MAX, Math.max(0, Math.round(value))));
  };

  const buttonStyle = {
    border: 1,
    borderColor: "divider",
    borderRadius: 1,
    color: "primary.main",
    height: 56,
    width: 56,
  };

  return (
    <Box sx={{ alignItems: "center", display: "flex", flex: "1 1 220px", gap: 1 }}>
      <IconButton
        aria-label={`Fewer ${label}`}
        sx={buttonStyle}
        disabled={value === 0}
        onClick={() => handleChange(value - 1)}
      >
        <Remove />
      </IconButton>
      <TextField
        label={label}
        value={value || ""}
        onChange={(event) => handleChange(Number(event.target.value))}
        slotProps={{ htmlInput: { inputMode: "numeric", style: { textAlign: "center" } } }}
      />
      <IconButton
        aria-label={`More ${label}`}
        sx={buttonStyle}
        disabled={value === MAX}
        onClick={() => handleChange(value + 1)}
      >
        <Add />
      </IconButton>
    </Box>
  );
}

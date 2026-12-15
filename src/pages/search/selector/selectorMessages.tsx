import WarningIcon from "@mui/icons-material/Warning";
import PendingIcon from "@mui/icons-material/Pending";

export function LoadingMessage() {
  return (
    <div style={{ display: "flex" }}>
      <PendingIcon style={{ color: "#e84a5f" }} />
      <span style={{ paddingLeft: 10, alignSelf: "center" }}>
        Cargando información...
      </span>
    </div>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <div style={{ display: "flex" }}>
      <WarningIcon style={{ color: "#e84a5f" }} />
      <span style={{ paddingLeft: 10, alignSelf: "center" }}>{message}</span>
    </div>
  );
}

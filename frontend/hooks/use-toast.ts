import { toast as sonnerToast } from "sonner";

type Variant = "default" | "destructive" | "success" | "info" | "warning";

type LegacyToastArgs = {
  title: string;
  description?: string;
  variant?: Variant;
};

function mapVariant(variant?: Variant):
  | "message"
  | "success"
  | "error"
  | "info"
  | "warning" {
  switch (variant) {
    case "success":
      return "success";
    case "destructive":
      return "error";
    case "info":
      return "info";
    case "warning":
      return "warning";
    default:
      return "message";
  }
}

export function toast(arg: string | LegacyToastArgs): string | number {
  if (typeof arg === "string") {
    return sonnerToast(arg);
  }

  const { title, description, variant } = arg;
  const kind = mapVariant(variant);

  if (kind === "success") return sonnerToast.success(title, { description });
  if (kind === "error") return sonnerToast.error(title, { description });
  if (kind === "info") return sonnerToast.info(title, { description });
  if (kind === "warning") return sonnerToast.warning(title, { description });
  return sonnerToast(title, { description });
}

export default toast;



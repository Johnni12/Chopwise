import clsx from "clsx";

export default function Button({
  children,
  variant = "primary",
  loading = false,
  className,
  ...props
}) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={clsx(
        "rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" &&
          "bg-slate-900 text-white hover:bg-slate-800",
        variant === "secondary" &&
          "border border-slate-300 text-slate-700 hover:bg-slate-50",
        className
      )}
    >
      {loading ? "Please wait..." : children}
    </button>
  );
}
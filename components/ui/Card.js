import clsx from "clsx";

export default function Card({ children, className, ...props }) {
  return (
    <div
      {...props}
      className={clsx(
        "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm",
        className
      )}
    >
      {children}
    </div>
  );
}
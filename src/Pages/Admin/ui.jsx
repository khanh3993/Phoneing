/* eslint-disable react/prop-types */
// Thành phần giao diện dùng chung cho trang quản trị
export const inputCls =
  "rounded border border-gray-300 bg-white px-3 py-2 text-sm w-full outline-none focus:border-red-400";

export const Field = ({ label, children, hint }) => (
  <label className="flex flex-col gap-1 text-sm">
    <span className="text-gray-600">{label}</span>
    {children}
    {hint && <span className="text-xs text-gray-400">{hint}</span>}
  </label>
);

export const Btn = ({ variant = "primary", className = "", ...props }) => (
  <button
    {...props}
    className={`px-4 py-2 rounded text-sm disabled:opacity-50 ${
      variant === "primary"
        ? "bg-red-600 text-white hover:bg-red-500"
        : variant === "danger"
        ? "border border-red-500 text-red-500 hover:bg-red-50"
        : "border border-gray-300 hover:bg-gray-100"
    } ${className}`}
  />
);

export const PageTitle = ({ title, children }) => (
  <div className="flex justify-between items-center mb-6 gap-3 flex-wrap">
    <h1 className="text-2xl font-semibold">{title}</h1>
    <div className="flex gap-2">{children}</div>
  </div>
);

export const Table = ({ head, children }) => (
  <div className="overflow-x-auto bg-white rounded border border-gray-200">
    <table className="w-full text-sm min-w-[640px]">
      <thead className="bg-zinc-100 text-left">
        <tr>{head.map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-gray-100">{children}</tbody>
    </table>
  </div>
);

export const Msg = ({ msg }) =>
  msg?.text ? (
    <p className={`text-sm mb-4 ${msg.type === "error" ? "text-red-500" : "text-green"}`}>{msg.text}</p>
  ) : null;

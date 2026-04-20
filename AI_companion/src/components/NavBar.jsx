import { NavLink } from "react-router-dom";

function Navbar() {
  const links = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/subjects", label: "Subjects" },
    { to: "/tasks", label: "Tasks" },
    { to: "/revision", label: "Revision" },
    { to: "/ai-tools", label: "AI Tools" },
  ];

  return (
    <div className="sticky top-0 z-20 bg-white/90 px-4 py-3 shadow-sm backdrop-blur ring-1 ring-slate-200">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap justify-center gap-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `rounded-full px-4 py-1.5 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-700 hover:bg-slate-100"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default Navbar;
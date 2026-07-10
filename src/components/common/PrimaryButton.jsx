import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const buttonClasses =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-slate-950 px-6 text-button text-white shadow-soft transition duration-300 hover:scale-[1.03] hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-cyan-200";

function PrimaryButton({ children, to }) {
  const content = (
    <>
      <span>{children}</span>
      <ArrowRight
        aria-hidden="true"
        className="h-4 w-4 transition duration-300 group-hover:translate-x-0.5"
      />
    </>
  );

  if (to) {
    return (
      <Link className={buttonClasses} to={to}>
        {content}
      </Link>
    );
  }

  return (
    <button className={buttonClasses} type="button">
      {content}
    </button>
  );
}

export default PrimaryButton;
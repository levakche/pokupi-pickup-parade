import { Link } from "@tanstack/react-router";

export function AuthLegalBanner() {
  return (
    <footer className="mt-auto border-t border-border bg-secondary/60 px-6 py-7">
      <p className="mx-auto max-w-md text-center text-xs leading-6 text-muted-foreground">
        Prije korištenja Pokupija pročitajte naše{" "}
        <Link to="/uvjeti-koristenja" className="font-medium underline underline-offset-4">
          Uvjeti korištenja
        </Link>
        ,{" "}
        <Link to="/pravila-privatnosti" className="font-medium underline underline-offset-4">
          Pravila privatnosti
        </Link>{" "}
        i{" "}
        <Link to="/pravila-kolacica" className="font-medium underline underline-offset-4">
          Pravila kolačića
        </Link>
        .
      </p>
      <p className="mt-2 text-center text-xs leading-6 text-muted-foreground">
        <Link to="/impressum" className="font-medium underline underline-offset-4">
          Impressum
        </Link>
      </p>
    </footer>
  );
}

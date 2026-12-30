import { Link } from "@tanstack/react-router";

export default function CTA() {
  return (
    <div className="mt-2 flex flex-col md:flex-row items-center gap-2">
      <Link to="/" className="p-2 rounded-lg text-white bg-foreground hover:bg-background hover:text-black hover:border hover:border-black duration-300 transition-colors">Ver todas as Vagas</Link>
      <Link to="/" className="p-2 rounded-lg text-white hover:bg-background hover:border hover:border-green-600 hover:text-green-600 bg-green-600 duration-300 transition-colors">Ser Membro</Link>
    </div>
  );
}

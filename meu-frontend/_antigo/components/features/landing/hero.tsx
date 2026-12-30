import CTA from "./cta";

export default function Hero() {
  return (
    <div className="max-w-6xl mx-auto py-27 border-green-300 border-b" id="about">
      <div className="flex flex-col gap-4 justify-center items-center text-center">
        <h1 className="text-3xl md:text-4xl animate-bounce font-medium leading-12 tracking-tight text-green-500">Encontre aqui o seu primeiro ou próximo trabalho</h1>
        <p className="text-xl tracking-tight mx-2">
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Magni rem ea
          corrupti ad nihil in iusto autem iste nostrum maxime repudiandae ex,
          eligendi obcaecati, labore at a incidunt architecto. Laborum!
        </p>
        <CTA />
      </div>
      
    </div>
  );
}

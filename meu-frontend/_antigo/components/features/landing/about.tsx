import { BoxesIcon, BoxIcon } from "lucide-react";
import CardAbout from "./card";

export default function About() {
  return (
    <div className="max-w-6xl mx-auto py-22 border-b border-b-green-400">
      <div className="flex flex-col justify-center items-center text-center tracking-tight mx-10">
        <div className="flex flex-col gap-2 items-center">
          <h1 className="flex items-center gap-2 text-2xl sm:text-3xl font-medium">
           Sobre o <span className="flex items-center gap-2 text-green-500 font-medium"><BoxesIcon /> Find My Job</span>
          </h1>
          <p className="tracking-tight mb-4">
            Lorem ipsum, dolor sit amet consectetur adipisicing elit. Eius
            tempore iusto architecto. Soluta dicta sit numquam ratione quia
            corporis maiores culpa tempora ullam, esse accusantium quae qui
            iste! Amet, aut?
          </p>
        </div>        

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-2">
          <CardAbout
            title="DSsd"
            description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi ea magnam ipsa veniam tempore quasi nostrum accusamus animi similique dignissimos reiciendis libero molestiae corporis qui odio adipisci, provident harum eaque?"
            icon={BoxIcon}
          />
          <CardAbout
            title="DSsd"
            description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Cum reprehenderit facere, repellendus iure laboriosam labore, qui eaque nobis incidunt illum dignissimos voluptates pariatur corporis vero quam asperiores ratione praesentium cupiditate."
            icon={BoxIcon}
          />
          <CardAbout
            title="DSsd"
            description="Lorem ipsum dolor sit, amet consectetur adipisicing elit. Inventore sit beatae enim, tempora ad placeat error consequatur quam sequi exercitationem, perferendis laborum sed sapiente ex dicta labore consequuntur veniam a."
            icon={BoxIcon}
          />
          <CardAbout
            title="DSsd"
            description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi ea magnam ipsa veniam tempore quasi nostrum accusamus animi similique dignissimos reiciendis libero molestiae corporis qui odio adipisci, provident harum eaque?"
            icon={BoxIcon}
          />
          <CardAbout
            title="DSsd"
            description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Sunt in, sit eius amet, perspiciatis ad ratione numquam voluptate consectetur, doloremque nihil ex reiciendis. Dignissimos, debitis deleniti dolorum quis atque voluptates!"
            icon={BoxIcon}
          />
        </div>
      </div>
    </div>
  );
}

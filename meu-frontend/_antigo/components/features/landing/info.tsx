import CTA from "./cta";

export default function Info() {
    return (
        <div className="max-w-6xl mx-auto py-16 border-b border-b-green-400">
            <div className="flex flex-col items-center gap-2">
                <div className="text-center mx-10">
                    <h1 className="text-3xl font-medium">O que achou ?</h1>
                    <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Vel ut dignissimos, excepturi adipisci molestiae neque voluptas at porro qui aliquam, quis vero blanditiis totam natus laborum dolorem illo eius eaque!</p>
                </div>
                <CTA />
            </div>
        </div>
    )
}
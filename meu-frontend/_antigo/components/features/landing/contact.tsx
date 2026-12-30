import ContactForm from "./contact.form";

export default function Contact() {
    return (
        <div className="max-w-6xl mx-auto py-22 border-b border-b-green-400">
            <div className=" mx-10">
                <div className="text-center tracking-tight mb-5 flex flex-col gap-2">
                    <h1 className="text-center gap-2 text-2xl sm:text-3xl font-medium">
                        Contactos
                    </h1>
                    <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit. Officiis, et! Impedit, quaerat quasi tempora temporibus est commodi accusantium, eveniet molestiae officia esse incidunt voluptatibus labore laboriosam atque distinctio aspernatur consequatur!</p>
                </div>

                <div className="flex flex-col md:flex-row justify-center items-center gap-10">
                    <ContactForm />
                    <Info />
                </div>

            </div>
        </div>
    );
}

function Info() {
    return (
        <div className="flex flex-col items-center gap-1">
            <span>E-mail: findmyjob@gmail.com</span>
            <span>WhatsApp: 942225275 / 954705361</span>
            <span>Facebook: @findmyjob302</span>
            <span>Instagram: @findmyjob302</span>
        </div>
    );
}

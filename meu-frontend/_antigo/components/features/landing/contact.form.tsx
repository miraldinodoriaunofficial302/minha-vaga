import { Button } from "#/components/ui/button.tsx";
import { Field, FieldGroup, FieldLabel } from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { SendIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";


const schema = z.object({
    email: z.email(),
    telefone: z.number(),
    mensagem: z.string(),
})

type SchemaInput = z.infer<typeof schema>

export default function ContactForm() {

    const form = useForm<SchemaInput>({
        resolver: zodResolver(schema),
        mode: "onBlur"
    })

    return (
        <div className="w-full max-w-lg border p-4 rounded-sm">
            <div className="w-full max-w-sm">
                            <form>
                <FieldGroup>
                    <Controller
                        name="email"
                        control={form.control}
                        render={({ field, fieldState }) => (

                            <Field>
                                <FieldLabel>Email</FieldLabel>
                                <Input {...field} />
                            </Field>
                        )}
                    />
                                        <Controller
                        name="telefone"
                        control={form.control}
                        render={({ field, fieldState }) => (

                            <Field>
                                <FieldLabel>Telefone</FieldLabel>
                                <Input {...field} />
                            </Field>
                        )}
                    />
                                        <Controller
                        name="mensagem"
                        control={form.control}
                        render={({ field, fieldState }) => (

                            <Field>
                                <FieldLabel>Email</FieldLabel>
                                <Textarea { ...field } />
                            </Field>
                        )}
                    />
                </FieldGroup>
                <Button className="mt-2 cursor-pointer flex items-center gap-2">
                    <SendIcon />
                    <span>Enviar</span>
                </Button>
            </form>
            </div>
        </div>
    );
}

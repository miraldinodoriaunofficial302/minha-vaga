import { Button } from "#/components/ui/button.tsx";
import { Field, FieldGroup, FieldLabel } from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import axios, { AxiosError } from "axios";
import { EyeIcon, EyeOff, Loader, LockIcon, Mail } from "lucide-react";
import { startTransition, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
    email: z.string(),
    senha: z.string(),
})

type SchemaInput = z.infer<typeof schema>

type Login = {
    email: string;
    senha: string;
}

async function login(data: Login) {
    return await axios.post("https://minha-vaga-backend.vercel.appauth", data)
}

function useLogin() {
    return useMutation({
        mutationFn: login,
    })
}

export default function LoginForm() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const form = useForm<SchemaInput>({
        resolver: zodResolver(schema),
        mode: "onBlur"
    })

    const mutation = useLogin();

    const onSubmit = async (data: SchemaInput) => {
        try {
                
            /*
            const response = await mutation.mutateAsync(data);
            if (response.status === 200) {
                const dados = response.data.data as { token: string, refresh: string };
                console.log(dados.token)
                

                toast.success(response.data.message);
            }
            */
        } catch (error) {
            if (error instanceof AxiosError) {
                if (error.response?.status === 401) {
                    toast.error(error.response.data.message);
                }
            }
        }
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FieldGroup>
                <Controller
                    name="email"
                    control={form.control}
                    render={({ field }) => (
                        <Field>
                            <FieldLabel>E-mail</FieldLabel>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <Input {...field} className="h-11 w-full pl-10 pr-10" />
                            </div>
                        </Field>
                    )}
                />
                <Controller
                    name="senha"
                    control={form.control}
                    render={({ field }) => (
                        <Field>

                            <FieldLabel>Senha</FieldLabel>
                            <div className="relative">
                                <LockIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <Input {...field}
                                    type={showPassword ? "text" : "password"}
                                    className="h-11 w-full pl-10 pr-10" />
                                <div
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 cursor-pointer"
                                >
                                    <EyeIcon
                                        className={`w-full h-full ${showPassword ? "hidden" : "block"}`}
                                    />
                                    <EyeOff
                                        className={`w-full h-full ${showPassword ? "block" : "hidden"}`}
                                    />
                                </div>
                            </div>
                        </Field>
                    )}
                />
            </FieldGroup>
            <Button className="w-full cursor-pointer" disabled={form.formState.isLoading}>
                {
                    form.formState.isLoading ? <Loader className="animate-spin" /> : <span>Entrar</span>
                }
            </Button>
        </form>
    )
}


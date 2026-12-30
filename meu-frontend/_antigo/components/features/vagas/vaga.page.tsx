import axios from "axios";
import VagaCard from "./vaga.card";
import { useQuery } from "@tanstack/react-query";
import { Loader } from "lucide-react";
import type { Vaga } from "./vaga.type";
import { useMemo, useState } from "react";
import { Input } from "#/components/ui/input.tsx";
import VagaFilter from "./vaga.form";

async function getVagas() {
    return await axios.get("https://minha-vaga-backend.vercel.appvagas")
}

function useGetVagas() {
    return useQuery({
        queryKey: ["vagas"],
        queryFn: async () => getVagas()
    })
}

export default function VagaPage() {

    const { data, isLoading } = useGetVagas();

    if (isLoading) {
        return <div><Loader className="animate-spin" /></div>
    }
    const vagas: Vaga[] = data?.data.data;

    return (
        <div className="max-w-6xl mx-auto flex flex-col justify-center items-center px-3">
            {
                vagas.length === 0 || vagas === undefined ? <span>Loading...</span> : <VagaFilter vagas={vagas} />
            }

        </div>
    )
}
//
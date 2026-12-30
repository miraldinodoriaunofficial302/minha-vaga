import { useMemo, useState } from "react";
import type { Vaga } from "./vaga.type";
import { Input } from "#/components/ui/input.tsx";
import VagaCard from "./vaga.card";

type VagaFilterProps = {
    vagas: Vaga[]
}

export default function VagaFilter({ vagas }: VagaFilterProps) {
    const [query, setQuery] = useState<string>("");

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return vagas;
        const filter = vagas.filter(
            (v) =>
                v.titulo.toLowerCase().includes(q) || v.empresa.localidade.toLowerCase().includes(q)
        );
        return filter;
    }, [query]);

    return (
        <>
            <div className="my-5 max-w-sm">
                <form>
                    <Input placeholder="Buscar por..." value={query} onChange={(e) => setQuery(e.target.value)} />
                </form>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-2">
                {
                    Object.keys(filtered).length < 1 ? <span>Nenhuma vaga corresponde...</span> : (
                        filtered.map((v) => (
                            <VagaCard key={v.id} id={v.id} titulo={v.titulo} descricao={v.descricao} status={v.status} empresa={v.empresa} requisitos={v.requisitos} />
                        ))
                    )
                }
            </div>
        </>
    )
}
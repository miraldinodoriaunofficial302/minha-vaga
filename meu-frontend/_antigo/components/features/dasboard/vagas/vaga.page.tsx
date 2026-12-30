import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Loader } from "lucide-react";

import type { Vaga } from "../../vagas/vaga.type";

import {
    tableFeatures,
    useTable,
    type ColumnDef
} from "@tanstack/react-table";

// Query

function useGetVagas() {
    return useQuery<Vaga[]>({
        queryKey: ["vagas"],
        queryFn: async () => {
            const response = await axios.get<{ data: Vaga[] }>(
                "https://minha-vaga-backend.vercel.appvagas"
            );

            return response.data.data;
        }
    });
}

// Features

const features = tableFeatures({});

// Columns

const columns: Array<ColumnDef<typeof features, Vaga>> = [
    {
        accessorKey: "id",
        header: "#ID",
        cell: (info) => info.getValue<number>()
    },
    {
        accessorKey: "titulo",
        header: "Título da vaga"
    },
    {
        accessorFn: (row) => row.empresa.nome,
        id: "empresa",
        header: "Empresa",
        cell: (info) => info.getValue<string>()
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: (info) => {
            const status = info.getValue<Vaga["status"]>();

            return status === "DISPONIVEL"
                ? "Disponível"
                : "Preenchida";
        }
    }
];

const EMPTY_VAGAS: Vaga[] = [];

// Component

export default function DashboardVagas() {
    const {
        data: vagas = EMPTY_VAGAS,
        isLoading,
        isError
    } = useGetVagas();

    const table = useTable({
        key: "vaga-table",
        features,
        columns,
        data: vagas
    });

    if (isLoading) {
        return <Loader className="animate-spin" />;
    }

    if (isError) {
        return <p>Erro ao carregar vagas.</p>;
    }

    return (
        <>
            <h1>Vagas publicadas</h1>

            <div className="mt-10 w-full max-w-6xl">
                <table className="w-full text-center">
                    <thead>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <th key={header.id}>
                                        {header.isPlaceholder ? null : (
                                            <table.FlexRender header={header} />
                                        )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>

                    <tbody>
                        {table.getRowModel().rows.map((row) => (
                            <tr key={row.id}>
                                {row.getAllCells().map((cell) => (
                                    <td key={cell.id}>
                                        <table.FlexRender cell={cell} />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
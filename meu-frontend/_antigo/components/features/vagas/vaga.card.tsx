//import { Button } from "#/components/ui/button.tsx";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "#/components/ui/card.tsx";
import type { Vaga } from "./vaga.type";
//import { useState } from "react";
//import VagaModal from "./vaga.modal";
import { Link } from "@tanstack/react-router";

export default function VagaCard(vagaData: Vaga) {
    /*
    const [showModal, setShowModal] = useState<boolean>(false);
    const [vaga, setVaga] = useState<Vaga | null>(null);
    */

    /*
    const handleModal = (vaga: Vaga) => {
        setVaga(vaga);
        setShowModal(true);
    }
    */

    return (
        <div>
            <Card>
                <CardHeader>
                    <CardTitle>{vagaData.titulo}</CardTitle>
                </CardHeader>
                <CardContent>
                    <span>{vagaData.descricao}</span>
                </CardContent>
                <CardFooter>
                    <Link to={String(`/vagas/${vagaData.id}`)} className="p-1.5 bg-primary rounded-sm text-background">Ver mais</Link>
                </CardFooter>
            </Card>

            {
                /*
                showModal !== false && vaga !== null && <VagaModal v={setShowModal} vaga={vaga} value={showModal} />
                */
            }
        </div>
    )
}
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "#/components/ui/dialog.tsx";
import type { Vaga } from "./vaga.type";

type VagaProps = {
    v: (newState: boolean) => void;
    value: boolean;
    vaga: Vaga
}

export default function VagaModal({ v, value, vaga }: VagaProps) {
    return (
        <Dialog open={value} onOpenChange={v}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-center">{vaga.titulo}</DialogTitle>
                    <DialogDescription>{vaga.descricao}</DialogDescription>
                </DialogHeader>
                <span className="text-xl font-medium">Requisitos</span>
                {
                    vaga.requisitos.map((r, i) => (
                        <span key={i}>{i + 1}. {r.requisito}</span>
                    ))
                }
            </DialogContent>
        </Dialog>
    )
}
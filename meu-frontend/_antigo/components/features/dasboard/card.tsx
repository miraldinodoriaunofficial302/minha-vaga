import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card.tsx";

type CardProps = {
    title: string;
    total: number;
}

export default function CardLayout({ title, total }: CardProps){
    return(
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <span>{total}</span>
            </CardContent>
        </Card>
    )
}
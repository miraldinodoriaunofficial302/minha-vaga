import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "#/components/ui/card.tsx";
import type { LucideIcon } from "lucide-react";

type CardProps = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export default function CardAbout(item: CardProps) {
  return (
    <Card>
      <CardHeader className="border-b border-b-green-500">
        <CardTitle className="flex items-center text-     xl gap-2">
          <item.icon className="text-green-600" />
          {item.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center">
        <span>{item.description}</span>
      </CardContent>
    </Card>
  );
}

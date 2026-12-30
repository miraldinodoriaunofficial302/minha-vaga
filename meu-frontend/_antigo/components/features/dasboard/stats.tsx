import CardLayout from "./card";

export default function StatsLayout() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-2">
      <CardLayout title="Vendas" total={200} />
      <CardLayout title="Vendas" total={200} />
      <CardLayout title="Vendas" total={200} />
      <CardLayout title="Vendas" total={200} />
      <CardLayout title="Vendas" total={200} />
      <CardLayout title="Vendas" total={200} />
    </div>
  );
}

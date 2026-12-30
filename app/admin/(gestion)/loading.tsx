import { AdminPage } from "@/components/admin/AdminPage";
import { Container } from "@/components/ui/Container";

export default function Chargement() {
  return (
    <AdminPage title="Un instant">
      <Container className="grid gap-4 pt-6 pb-28 lg:grid-cols-2 lg:pt-10">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-44 animate-pulse rounded-xl bg-white ring-1 ring-ligne" />
        ))}
      </Container>
    </AdminPage>
  );
}

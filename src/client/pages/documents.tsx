import { useApi } from "../lib";
import { Badge, Chip, Empty, Note, Table, TableSkeleton, Td, Th, Toolbar, Tr } from "../ui";

interface Doc {
  id: string;
  kind: string;
  name: string;
  issuer: string | null;
  reference: string | null;
  expiry_date: string | null;
  status: string;
}

const KIND: Record<string, string> = {
  license: "License",
  permit: "Permit",
  lease: "Lease",
  certificate: "Certificate",
  haccp: "HACCP",
  insurance: "Insurance",
  other: "Other",
};

export function statusBadge(status: string) {
  if (status === "expired") return <Badge tone="danger">Expired</Badge>;
  if (status === "expiring") return <Badge tone="warning">Expiring</Badge>;
  return <Badge tone="success">Valid</Badge>;
}

export function DocumentsPage() {
  const { data, loading } = useApi<Doc[]>("/api/documents");
  const rows = data ?? [];
  return (
    <>
      <Toolbar title="Documents" count={loading ? undefined : rows.length} />
      {loading ? (
        <TableSkeleton columns={5} />
      ) : rows.length === 0 ? (
        <Empty title="No documents tracked yet">
          Add a license, permit or HACCP certificate.
        </Empty>
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Kind</Th>
                <Th>Issuer</Th>
                <Th>Expiry</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <Tr key={d.id}>
                  <Td>
                    {d.name}
                    {d.reference && <span className="ml-2 text-muted">{d.reference}</span>}
                  </Td>
                  <Td>
                    <Chip>{KIND[d.kind] ?? d.kind}</Chip>
                  </Td>
                  <Td muted>{d.issuer ?? "—"}</Td>
                  <Td muted className="tnum">{d.expiry_date ?? "—"}</Td>
                  <Td>{statusBadge(d.status)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Note>Licenses, permits, leases and HACCP certificates. Your agent watches the expiries.</Note>
        </>
      )}
    </>
  );
}

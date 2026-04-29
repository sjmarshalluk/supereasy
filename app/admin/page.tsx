import { cookies } from "next/headers";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client.ts";
import { projects, concepts as conceptsTable } from "@/lib/db/schema.ts";
import { presignGet } from "@/lib/r2.ts";
import { AdminLogin } from "@/components/AdminLogin.tsx";

export const dynamic = "force-dynamic";

const COOKIE_NAME = "admin_pass";

async function checkAuth(): Promise<boolean> {
  const expected = process.env.ADMIN_PASSCODE;
  if (!expected) return false;
  const c = await cookies();
  return c.get(COOKIE_NAME)?.value === expected;
}

export default async function AdminPage() {
  const authed = await checkAuth();
  if (!authed) {
    return (
      <main className="admin-page">
        <h1>Admin</h1>
        <AdminLogin />
      </main>
    );
  }

  const rows = await db
    .select()
    .from(projects)
    .orderBy(desc(projects.createdAt))
    .limit(100);

  const pickedConceptIds = rows
    .map((r) => r.pickedConceptId)
    .filter((id): id is string => Boolean(id));

  const pickedConceptMap = new Map<
    string,
    { kitId: string; conceptName: string; bundleZipR2Key: string | null }
  >();
  if (pickedConceptIds.length > 0) {
    const conceptRows = await db.select().from(conceptsTable);
    for (const c of conceptRows) {
      if (pickedConceptIds.includes(c.id)) {
        pickedConceptMap.set(c.id, {
          kitId: c.kitId,
          conceptName: c.conceptName,
          bundleZipR2Key: c.bundleZipR2Key,
        });
      }
    }
  }

  const enriched = await Promise.all(
    rows.map(async (r) => {
      const pickedConcept = r.pickedConceptId ? pickedConceptMap.get(r.pickedConceptId) : null;
      const bundleUrl = pickedConcept?.bundleZipR2Key
        ? await presignGet(pickedConcept.bundleZipR2Key, 60 * 60 * 24)
        : null;
      return { project: r, pickedConcept, bundleUrl };
    }),
  );

  return (
    <main className="admin-page">
      <h1>Admin · {rows.length} projects</h1>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Created</th>
            <th>Status</th>
            <th>Business</th>
            <th>Email</th>
            <th>Picked</th>
            <th>Bundle</th>
            <th>Open</th>
          </tr>
        </thead>
        <tbody>
          {enriched.map(({ project, pickedConcept, bundleUrl }) => (
            <tr key={project.id}>
              <td>{project.createdAt?.toISOString().slice(0, 16).replace("T", " ")}</td>
              <td>
                <span className={`pill pill--${project.status}`}>{project.status}</span>
              </td>
              <td>
                <strong>{project.businessName}</strong>
                <br />
                <small>{project.location}</small>
              </td>
              <td>{project.email}</td>
              <td>{pickedConcept ? `${pickedConcept.conceptName} (${pickedConcept.kitId})` : "—"}</td>
              <td>{bundleUrl ? <a href={bundleUrl}>ZIP</a> : "—"}</td>
              <td>
                <a href={`/p/${project.token}`}>customer view</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
